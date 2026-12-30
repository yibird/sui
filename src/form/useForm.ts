import {
  createEffect,
  createMemo,
  createSignal,
  untrack,
  useContext,
  type Accessor,
  type Setter,
} from "solid-js";
import {
  debounce,
  isBool,
  isFunc,
  isObject,
  prefersReducedMotion,
  type DebouncedFunction,
} from "_utils/index";
import { useConfig } from "_hooks/useConfig";
import {
  cloneValue,
  deleteByPath,
  FormContext,
  getByPath,
  INTERNAL_HOOK_KEY,
  mergeObjects,
  pathsEqual,
  serializePath,
  setByPath,
  toArrayPath,
  type FieldData,
  type FieldError,
  type FormCallbacks,
  type FormFieldEntity,
  type FormInstance,
  type FormInternalHooks,
  type FormListMetaShiftOp,
  type NamePath,
  type RuleObject,
  type ValidateErrorEntity,
  type ValidateFieldsOptions,
} from "./context";
import { validateRules } from "./validator";

export interface ExtendedFormInternalHooks extends FormInternalHooks {
  setFieldInitialValue: (name: NamePath, value: unknown, silent?: boolean) => void;
}

interface FieldMetaState {
  errors: string[];
  warnings: string[];
  touched: boolean;
  validating: boolean;
  validated: boolean;
}

const DEFAULT_META: FieldMetaState = {
  errors: [],
  warnings: [],
  touched: false,
  validating: false,
  validated: false,
};

function ruleMatchesTrigger(rule: RuleObject, triggerName: string): boolean {
  if (!rule.validateTrigger) return false;
  const list = Array.isArray(rule.validateTrigger) ? rule.validateTrigger : [rule.validateTrigger];
  return list.includes(triggerName);
}

function parseListRowKey(
  key: string,
  listPrefix: string
): { rowIndex: number; rest: string } | null {
  if (!listPrefix || !key.startsWith(`${listPrefix}.`)) return null;
  const tail = key.slice(listPrefix.length + 1);
  const dotIdx = tail.indexOf(".");
  const idxStr = dotIdx === -1 ? tail : tail.slice(0, dotIdx);
  if (!/^\d+$/.test(idxStr)) return null;
  const rowIndex = Number.parseInt(idxStr, 10);
  const rest = dotIdx === -1 ? "" : tail.slice(dotIdx);
  return { rowIndex, rest };
}

function createFormInstance<Values = Record<string, unknown>>(): FormInstance<Values> {
  let store: Record<string, unknown> = {};
  let initialValues: Record<string, unknown> = {};
  let preserve = true;
  let callbacks: FormCallbacks<Values> = {};
  let customMessages: Record<string, string> | undefined;
  let validationSeq = 0;

  const entities = new Map<string, FormFieldEntity>();
  const metaMap = new Map<string, FieldMetaState>();
  const listeners = new Map<string, Set<() => void>>();
  const fieldSignals = new Map<string, [Accessor<number>, Setter<number>]>();

  const [storeVersion, setStoreVersion] = createSignal(0);

  const notifyVersion = () => setStoreVersion((v) => v + 1);

  const getFieldSignal = (key: string): [Accessor<number>, Setter<number>] => {
    let pair = fieldSignals.get(key);
    if (!pair) {
      pair = createSignal(0);
      fieldSignals.set(key, pair);
    }
    return pair;
  };

  const bumpFieldSignal = (key: string) => {
    for (const [k, [, setSig]] of fieldSignals) {
      if (k === key || k.startsWith(`${key}.`) || key.startsWith(`${k}.`)) {
        setSig((v) => v + 1);
      }
    }
  };

  const bumpAllFieldSignals = () => {
    for (const [, setSig] of fieldSignals.values()) {
      setSig((v) => v + 1);
    }
  };

  const notifyField = (key: string) => {
    const set = listeners.get(key);
    if (set) {
      for (const fn of set) fn();
    }
    bumpFieldSignal(key);
    notifyVersion();
  };

  const getFieldMeta = (name: NamePath): FieldMetaState => {
    const key = serializePath(toArrayPath(name));
    return metaMap.get(key) ?? { ...DEFAULT_META };
  };

  const setFieldMeta = (name: NamePath, patch: Partial<FieldMetaState>) => {
    const key = serializePath(toArrayPath(name));
    const cur = metaMap.get(key) ?? { ...DEFAULT_META };
    metaMap.set(key, { ...cur, ...patch });
    notifyField(key);
  };

  const getAllFieldsData = (): FieldData[] => {
    const keys = new Set<string>([...entities.keys(), ...metaMap.keys()]);
    const list: FieldData[] = [];
    for (const key of keys) {
      const ent = entities.get(key);
      const path = ent ? ent.namePath : key.split(".");
      const meta = metaMap.get(key) ?? DEFAULT_META;
      list.push({
        name: path,
        value: getByPath(store, path),
        touched: meta.touched,
        validating: meta.validating,
        errors: [...meta.errors],
        warnings: [...meta.warnings],
        validated: meta.validated,
      });
    }
    return list;
  };

  const getFieldValue = (name: NamePath): unknown => {
    return getByPath(store, toArrayPath(name));
  };

  const getFieldsValue = (nameList?: NamePath[] | true): Values => {
    if (nameList === true) {
      return cloneValue(store) as Values;
    }
    if (!nameList) {
      if (entities.size === 0) {
        return (preserve ? cloneValue(store) : {}) as Values;
      }
      let result: Record<string, unknown> = {};
      for (const ent of entities.values()) {
        const val = getByPath(store, ent.namePath);
        if (val !== undefined) {
          result = setByPath(result, ent.namePath, cloneValue(val));
        }
      }
      // Also preserve keys from store if preserve=true
      if (preserve) {
        return mergeObjects(store, result) as Values;
      }
      return result as Values;
    }
    let out: Record<string, unknown> = {};
    for (const name of nameList) {
      const path = toArrayPath(name);
      const val = getByPath(store, path);
      out = setByPath(out, path, cloneValue(val));
    }
    return out as Values;
  };

  const setFieldValue = (name: NamePath, value: unknown) => {
    const path = toArrayPath(name);
    store = setByPath(store, path, value);
    notifyField(serializePath(path));
  };

  const setFieldsValue = (values: Partial<Values>) => {
    if (!isObject(values)) return;
    store = mergeObjects(store, values as Record<string, unknown>);
    bumpAllFieldSignals();
    notifyVersion();
    for (const set of listeners.values()) {
      for (const fn of set) fn();
    }
  };

  const resetFields = (fields?: NamePath[]) => {
    if (!fields) {
      store = cloneValue(initialValues);
      // Apply field-level initialValue overrides
      for (const ent of entities.values()) {
        const fieldInit = ent.initialValue();
        if (fieldInit !== undefined) {
          store = setByPath(store, ent.namePath, cloneValue(fieldInit));
        }
      }
      metaMap.clear();
      bumpAllFieldSignals();
      notifyVersion();
      for (const set of listeners.values()) {
        for (const fn of set) fn();
      }
      return;
    }
    for (const name of fields) {
      const path = toArrayPath(name);
      const key = serializePath(path);
      const ent = entities.get(key);
      const initVal =
        ent?.initialValue() !== undefined ? ent.initialValue() : getByPath(initialValues, path);
      store = setByPath(store, path, cloneValue(initVal));
      metaMap.delete(key);
      notifyField(key);
    }
  };

  const fieldSeq = new Map<string, number>();
  const fieldDebouncers = new Map<
    string,
    { wait: number; fn: DebouncedFunction<(trig: string) => void> }
  >();
  const config = useConfig();
  const localeMessages = () => config().locale.Form.defaultValidateMessages;

  const validateSingleField = async (name: NamePath, triggerName?: string): Promise<void> => {
    const path = toArrayPath(name);
    const key = serializePath(path);
    const ent = entities.get(key);
    if (!ent) return;

    const rules = ent.rules();
    if (!rules || rules.length === 0) {
      setFieldMeta(path, { errors: [], warnings: [], validating: false, validated: true });
      callbacks.onValidate?.(path, true, null);
      return;
    }

    const triggers = ent.validateTrigger();
    let rulesToRun = rules;
    if (triggerName && triggers.length > 0 && !triggers.includes(triggerName)) {
      const ruleOnly = rules.filter((r) => {
        const obj = typeof r === "function" ? r(form as FormInstance) : r;
        return ruleMatchesTrigger(obj, triggerName);
      });
      if (ruleOnly.length === 0) return;
      rulesToRun = ruleOnly;
    }

    const seq = ++validationSeq;
    fieldSeq.set(key, seq);
    setFieldMeta(path, { validating: true });
    const value = getByPath(store, path);
    const label = ent.getLabel?.() || String(path[path.length - 1] ?? "");
    const result = await validateRules(
      rulesToRun,
      value,
      form as FormInstance,
      label,
      localeMessages(),
      customMessages,
      {
        validateFirst: ent.validateFirst(),
        triggerName,
        messageVariables: ent.messageVariables?.(),
      }
    );

    if (fieldSeq.get(key) !== seq) {
      return;
    }
    setFieldMeta(path, {
      errors: result.errors,
      warnings: result.warnings,
      validating: false,
      validated: true,
    });
    callbacks.onValidate?.(
      path,
      result.errors.length === 0,
      result.errors.length > 0 ? result.errors : null
    );
  };

  const validateFields = async (
    nameList?: NamePath[],
    options?: ValidateFieldsOptions
  ): Promise<Values> => {
    let targetEntities: FormFieldEntity[];
    if (nameList) {
      const seen = new Set<string>();
      targetEntities = [];
      for (const n of nameList) {
        const p = toArrayPath(n);
        const pk = serializePath(p);
        if (options?.recursive && pk) {
          for (const [k, ent] of entities) {
            if ((k === pk || k.startsWith(`${pk}.`)) && !seen.has(k)) {
              seen.add(k);
              targetEntities.push(ent);
            }
          }
        } else {
          const ent = entities.get(pk);
          if (ent && !seen.has(pk)) {
            seen.add(pk);
            targetEntities.push(ent);
          }
        }
      }
    } else {
      targetEntities = Array.from(entities.values());
    }

    const runSeq = new Map<string, number>();
    let outOfDate = false;
    for (const ent of targetEntities) {
      const k = serializePath(ent.namePath);
      if (options?.validateOnly) {
        runSeq.set(k, fieldSeq.get(k) ?? 0);
      } else {
        const seq = ++validationSeq;
        fieldSeq.set(k, seq);
        runSeq.set(k, seq);
      }
    }

    const fieldErrorsByIndex = await Promise.all(
      targetEntities.map(async (ent): Promise<FieldError | null> => {
        const k = serializePath(ent.namePath);
        const expectedSeq = runSeq.get(k) ?? 0;
        const rules = ent.rules();
        if (!rules || rules.length === 0) {
          if (!options?.validateOnly) {
            setFieldMeta(ent.namePath, {
              errors: [],
              warnings: [],
              validating: false,
              validated: true,
            });
          }
          return null;
        }
        if (!options?.validateOnly) {
          setFieldMeta(ent.namePath, { validating: true });
        }
        const value = getByPath(store, ent.namePath);
        const label = ent.getLabel?.() || String(ent.namePath[ent.namePath.length - 1] ?? "");
        const result = await validateRules(
          rules,
          value,
          form as FormInstance,
          label,
          localeMessages(),
          customMessages,
          {
            validateFirst: ent.validateFirst(),
            messageVariables: ent.messageVariables?.(),
          }
        );
        const currentSeq = options?.validateOnly ? (fieldSeq.get(k) ?? 0) : fieldSeq.get(k);
        if (currentSeq !== expectedSeq) {
          outOfDate = true;
          return null;
        }
        if (!options?.validateOnly) {
          setFieldMeta(ent.namePath, {
            errors: result.errors,
            warnings: result.warnings,
            validating: false,
            validated: true,
          });
        }
        callbacks.onValidate?.(
          ent.namePath,
          result.errors.length === 0,
          result.errors.length > 0 ? result.errors : null
        );
        if (result.errors.length > 0) {
          return {
            name: ent.namePath,
            errors: result.errors,
            warnings: result.warnings,
          };
        }
        return null;
      })
    );

    const errorFields: FieldError[] = [];
    for (const err of fieldErrorsByIndex) {
      if (err) errorFields.push(err);
    }

    const values = getFieldsValue(nameList);
    if (errorFields.length > 0 || outOfDate) {
      const entity: ValidateErrorEntity<Values> = {
        values,
        errorFields,
        outOfDate,
      };
      throw entity;
    }
    return values;
  };

  const submit = () => {
    validateFields()
      .then((values) => {
        callbacks.onFinish?.(values);
      })
      .catch((errorInfo: ValidateErrorEntity<Values>) => {
        callbacks.onFinishFailed?.(errorInfo);
      });
  };

  const dispatchValueChange = (name: NamePath, value: unknown) => {
    const path = toArrayPath(name);
    const key = serializePath(path);
    store = setByPath(store, path, value);
    const curMeta = metaMap.get(key) ?? { ...DEFAULT_META };
    metaMap.set(key, { ...curMeta, touched: true });
    notifyField(key);

    if (callbacks.onValuesChange) {
      const changedValues = setByPath({}, path, value);
      callbacks.onValuesChange(changedValues, getFieldsValue());
    }

    const meta = metaMap.get(key) ?? DEFAULT_META;
    callbacks.onFieldsChange?.(
      [
        {
          name: path,
          value,
          touched: true,
          validating: meta.validating,
          errors: meta.errors,
          warnings: meta.warnings,
        },
      ],
      getAllFieldsData()
    );

    // Clear error immediately on input/change if already validated, then re-validate if trigger includes onChange
    const ent = entities.get(key);
    if (ent) {
      const triggers = ent.validateTrigger();
      if (triggers.includes("onChange") || triggers.includes("onInput")) {
        const trig = triggers.includes("onChange") ? "onChange" : "onInput";
        const debounceMs = ent.validateDebounce?.() ?? 0;
        const existingDebouncer = fieldDebouncers.get(key);
        if (debounceMs > 0) {
          let entry = existingDebouncer;
          if (!entry || entry.wait !== debounceMs) {
            existingDebouncer?.fn.cancel();
            entry = {
              wait: debounceMs,
              fn: debounce((t: string) => {
                void validateSingleField(path, t);
              }, debounceMs),
            };
            fieldDebouncers.set(key, entry);
          }
          entry.fn(trig);
        } else {
          existingDebouncer?.fn.cancel();
          void validateSingleField(path, trig);
        }
      } else if (meta.errors.length > 0) {
        setFieldMeta(path, { errors: [], validated: false });
      }
    }
  };

  const dispatchFieldBlur = (name: NamePath) => {
    const path = toArrayPath(name);
    const key = serializePath(path);
    const ent = entities.get(key);
    if (!ent) return;
    const triggers = ent.validateTrigger();
    const hasRuleBlur = ent.rules().some((r) => {
      const obj = typeof r === "function" ? r(form as FormInstance) : r;
      return ruleMatchesTrigger(obj, "onBlur");
    });
    if (triggers.includes("onBlur") || hasRuleBlur) {
      void validateSingleField(path, "onBlur");
    }
  };

  const shiftListMeta = (listPath: NamePath, op: FormListMetaShiftOp) => {
    const listKey = serializePath(toArrayPath(listPath));
    if (!listKey) return;

    const remapIndex = (oldIdx: number): number | null => {
      if (op.type === "remove") {
        const sorted = op.indexes.toSorted((a, b) => a - b);
        const removed = new Set(sorted);
        if (removed.has(oldIdx)) return null;
        let shift = 0;
        for (const r of sorted) {
          if (r < oldIdx) shift += 1;
        }
        return oldIdx - shift;
      }
      if (op.type === "move") {
        const { from, to } = op;
        if (from === to) return oldIdx;
        if (oldIdx === from) return to;
        if (from < to) {
          return oldIdx > from && oldIdx <= to ? oldIdx - 1 : oldIdx;
        }
        return oldIdx >= to && oldIdx < from ? oldIdx + 1 : oldIdx;
      }
      return oldIdx >= op.index ? oldIdx + 1 : oldIdx;
    };

    const affectedKeys: string[] = [];
    const staged = new Map<string, FieldMetaState>();
    for (const [k, meta] of metaMap.entries()) {
      const parsed = parseListRowKey(k, listKey);
      if (!parsed) continue;
      affectedKeys.push(k);
      const nextIdx = remapIndex(parsed.rowIndex);
      if (nextIdx !== null) {
        staged.set(`${listKey}.${nextIdx}${parsed.rest}`, meta);
      }
    }

    for (const [k, entry] of fieldDebouncers.entries()) {
      if (parseListRowKey(k, listKey)) {
        entry.fn.cancel();
        fieldDebouncers.delete(k);
      }
    }
    for (const k of Array.from(fieldSeq.keys())) {
      if (parseListRowKey(k, listKey)) {
        fieldSeq.delete(k);
      }
    }

    for (const k of affectedKeys) {
      metaMap.delete(k);
    }
    for (const [k, meta] of staged.entries()) {
      metaMap.set(k, meta);
    }

    const notifyKeys = new Set<string>([...affectedKeys, ...staged.keys()]);
    for (const k of notifyKeys) {
      const set = listeners.get(k);
      if (set) {
        for (const fn of set) fn();
      }
      bumpFieldSignal(k);
    }
    if (notifyKeys.size > 0) {
      notifyVersion();
    }
  };

  const scrollToField = (name: NamePath, options?: ScrollIntoViewOptions & { focus?: boolean }) => {
    const key = serializePath(toArrayPath(name));
    const ent = entities.get(key);
    const el = ent?.getElement?.();
    if (el) {
      const opts = options as (ScrollIntoViewOptions & { focus?: boolean }) | undefined;
      const { focus, ...scrollOpts } = opts ?? {};
      const hasScrollOpts = Object.keys(scrollOpts).length > 0;
      el.scrollIntoView?.(
        hasScrollOpts
          ? scrollOpts
          : { behavior: prefersReducedMotion() ? "auto" : "smooth", block: "center" }
      );
      if (focus !== false) {
        ent?.focus?.();
      }
    }
  };

  const focusField = (name: NamePath) => {
    const key = serializePath(toArrayPath(name));
    entities.get(key)?.focus?.();
  };

  const clearValidate = (nameList?: NamePath[]) => {
    if (!nameList || nameList.length === 0) {
      for (const [k, meta] of metaMap.entries()) {
        metaMap.set(k, { ...meta, errors: [], warnings: [], validating: false, validated: false });
      }
      bumpAllFieldSignals();
      notifyVersion();
      for (const set of listeners.values()) {
        for (const fn of set) fn();
      }
      return;
    }
    for (const name of nameList) {
      const path = toArrayPath(name);
      const key = serializePath(path);
      const cur = metaMap.get(key);
      if (cur) {
        metaMap.set(key, { ...cur, errors: [], warnings: [], validating: false, validated: false });
      }
      notifyField(key);
    }
  };

  const setFields = (fields: FieldData[]) => {
    for (const f of fields) {
      const path = toArrayPath(f.name);
      const key = serializePath(path);
      if ("value" in f) {
        store = setByPath(store, path, f.value);
      }
      const cur = metaMap.get(key) ?? { ...DEFAULT_META };
      metaMap.set(key, {
        errors: f.errors ?? cur.errors,
        warnings: f.warnings ?? cur.warnings,
        touched: f.touched ?? cur.touched,
        validating: f.validating ?? cur.validating,
        validated: f.validated ?? cur.validated,
      });
      notifyField(key);
    }
  };

  const internalHooks: ExtendedFormInternalHooks = {
    registerField: (entity) => {
      const key = serializePath(entity.namePath);
      entities.set(key, entity);
      // Seed initial value if store doesn't have it yet
      const current = getByPath(store, entity.namePath);
      if (current === undefined) {
        const fieldInit = entity.initialValue();
        const formInit = getByPath(initialValues, entity.namePath);
        if (fieldInit !== undefined) {
          store = setByPath(store, entity.namePath, cloneValue(fieldInit));
        } else if (formInit !== undefined) {
          store = setByPath(store, entity.namePath, cloneValue(formInit));
        }
      }
      return () => {
        if (entities.get(key) === entity) {
          entities.delete(key);
          const pending = fieldDebouncers.get(key);
          if (pending) {
            pending.fn.cancel();
            fieldDebouncers.delete(key);
          }
          fieldSeq.delete(key);
          if (!entity.preserve()) {
            metaMap.delete(key);
            store = deleteByPath(store, entity.namePath);
            bumpFieldSignal(key);
            notifyVersion();
          }
        }
      };
    },
    setCallbacks: (cbs) => {
      callbacks = cbs as FormCallbacks<Values>;
    },
    setInitialValues: (values, init, silent = false) => {
      initialValues = cloneValue(values);
      if (init) {
        store = cloneValue(values);
        if (!silent) {
          bumpAllFieldSignals();
          notifyVersion();
        }
      }
    },
    setFieldInitialValue: (name, value, silent = false) => {
      const path = toArrayPath(name);
      if (path.length === 0) return;
      const cloned = cloneValue(value);
      initialValues = setByPath(initialValues, path, cloned);
      if (getByPath(store, path) === undefined) {
        store = setByPath(store, path, cloneValue(cloned));
      }
      if (!silent) {
        notifyField(serializePath(path));
      }
    },
    setValidateMessages: (msgs) => {
      customMessages = msgs;
    },
    setPreserve: (p) => {
      preserve = p;
    },
    clearAllFields: () => {
      for (const entry of fieldDebouncers.values()) {
        entry.fn.cancel();
      }
      fieldDebouncers.clear();
      fieldSeq.clear();
      store = {};
      metaMap.clear();
      bumpAllFieldSignals();
      notifyVersion();
    },
    getFieldMeta,
    dispatchValueChange,
    dispatchFieldBlur,
    validateSingleField,
    shiftListMeta,
    subscribeField: (name, listener) => {
      const key = serializePath(toArrayPath(name));
      let set = listeners.get(key);
      if (!set) {
        set = new Set();
        listeners.set(key, set);
      }
      set.add(listener);
      return () => {
        set?.delete(listener);
        if (set && set.size === 0) listeners.delete(key);
      };
    },
    getStoreVersion: storeVersion,
    notifyVersion,
    getFieldValueReactive: (name) => {
      const path = toArrayPath(name);
      const key = serializePath(path);
      const [sig] = getFieldSignal(key);
      sig(); // O(1) fine-grained per-field subscription
      return getByPath(store, path);
    },
  };

  const form: FormInstance<Values> = {
    getFieldValue,
    getFieldsValue,
    setFieldValue,
    setFieldsValue,
    resetFields,
    validateFields,
    submit,
    getFieldError: (name) => [...getFieldMeta(name).errors],
    getFieldWarning: (name) => [...getFieldMeta(name).warnings],
    getFieldsError: (nameList) => {
      const list = nameList
        ? nameList.map((n) => toArrayPath(n))
        : Array.from(entities.values()).map((e) => e.namePath);
      return list.map((path) => {
        const meta = getFieldMeta(path);
        return { name: path, errors: [...meta.errors], warnings: [...meta.warnings] };
      });
    },
    isFieldTouched: (name) => getFieldMeta(name).touched,
    isFieldsTouched: (nameList, allTouched) => {
      if (isBool(nameList)) {
        allTouched = nameList;
        nameList = undefined;
      }
      const list = nameList
        ? nameList.map((n) => toArrayPath(n))
        : Array.from(entities.values()).map((e) => e.namePath);
      if (list.length === 0) return false;
      return allTouched
        ? list.every((p) => getFieldMeta(p).touched)
        : list.some((p) => getFieldMeta(p).touched);
    },
    isFieldValidating: (name) => getFieldMeta(name).validating,
    scrollToField,
    focusField,
    clearValidate,
    setFields,
    getInternalHooks: (key) => (key === INTERNAL_HOOK_KEY ? internalHooks : null),
  };

  // Suppress unused warning on helper import
  void pathsEqual;

  return form;
}

export function useForm<Values = Record<string, unknown>>(
  existing?: FormInstance<Values>
): readonly [FormInstance<Values>] {
  const instance = existing ?? createFormInstance<Values>();
  return [instance] as const;
}

export function useFormInstance<Values = Record<string, unknown>>(): FormInstance<Values> {
  const ctx = useContext(FormContext);
  if (!ctx) {
    throw new Error("useFormInstance must be used inside a <Form> component");
  }
  return untrack(() => ctx().form) as FormInstance<Values>;
}

export function useWatch<T = unknown>(
  namePath: NamePath | ((values: Record<string, unknown>) => T) | undefined,
  formArg?: FormInstance
): Accessor<T> {
  const ctx = useContext(FormContext);
  const [tick, setTick] = createSignal(0);

  const getForm = () => formArg ?? ctx?.().form;

  createEffect(
    () => getForm(),
    (f) => {
      const hooks = f?.getInternalHooks(INTERNAL_HOOK_KEY);
      if (!hooks || namePath === undefined || isFunc(namePath)) return;
      setTick((t) => t + 1);
      return hooks.subscribeField(namePath, () => setTick((t) => t + 1));
    }
  );

  return createMemo(() => {
    tick();
    const f = getForm();
    if (!f || namePath === undefined) return undefined as T;
    const hooks = f.getInternalHooks(INTERNAL_HOOK_KEY);
    if (typeof namePath === "function") {
      hooks?.getStoreVersion();
      return namePath(f.getFieldsValue(true) as Record<string, unknown>);
    }
    if (hooks) return hooks.getFieldValueReactive(namePath) as T;
    return f.getFieldValue(namePath) as T;
  });
}
