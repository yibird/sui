import {
  createEffect,
  createMemo,
  createSignal,
  untrack,
  useContext,
  type Accessor,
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
  type NamePath,
  type ValidateErrorEntity,
  type ValidateFieldsOptions,
} from "./context";
import { validateRules } from "./validator";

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

  const [storeVersion, setStoreVersion] = createSignal(0);

  const notifyVersion = () => setStoreVersion((v) => v + 1);

  const notifyField = (key: string) => {
    const set = listeners.get(key);
    if (set) {
      for (const fn of set) fn();
    }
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
      const out: Record<string, unknown> = {};
      if (entities.size === 0) {
        return cloneValue(store) as Values;
      }
      let result = out;
      for (const ent of entities.values()) {
        const val = getByPath(store, ent.namePath);
        if (val !== undefined || getByPath(store, ent.namePath) !== undefined) {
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
    if (triggerName && triggers.length > 0 && !triggers.includes(triggerName)) {
      return;
    }

    const seq = ++validationSeq;
    fieldSeq.set(key, seq);
    setFieldMeta(path, { validating: true });
    const value = getByPath(store, path);
    const label = ent.getLabel?.() || String(path[path.length - 1] ?? "");
    const result = await validateRules(
      rules,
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
    const targetEntities = nameList
      ? nameList
          .map((n) => {
            const p = toArrayPath(n);
            return entities.get(serializePath(p));
          })
          .filter((e): e is FormFieldEntity => Boolean(e))
      : Array.from(entities.values());

    const errorFields: FieldError[] = [];

    await Promise.all(
      targetEntities.map(async (ent) => {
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
          return;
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
          errorFields.push({
            name: ent.namePath,
            errors: result.errors,
            warnings: result.warnings,
          });
        }
      })
    );

    const values = getFieldsValue(nameList);
    if (errorFields.length > 0) {
      const entity: ValidateErrorEntity<Values> = {
        values,
        errorFields,
        outOfDate: false,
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

    const changedValues = setByPath({}, path, value);
    callbacks.onValuesChange?.(changedValues, getFieldsValue());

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
    if (triggers.includes("onBlur")) {
      void validateSingleField(path, "onBlur");
    }
  };

  const scrollToField = (name: NamePath, options?: ScrollIntoViewOptions) => {
    const key = serializePath(toArrayPath(name));
    const ent = entities.get(key);
    const el = ent?.getElement?.();
    if (el) {
      el.scrollIntoView?.(
        options ?? { behavior: prefersReducedMotion() ? "auto" : "smooth", block: "center" }
      );
      ent?.focus?.();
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

  const internalHooks: FormInternalHooks = {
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
          if (!entity.preserve() || !preserve) {
            metaMap.delete(key);
            store = deleteByPath(store, entity.namePath);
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
        if (!silent) notifyVersion();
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
      notifyVersion();
    },
    getFieldMeta,
    dispatchValueChange,
    dispatchFieldBlur,
    validateSingleField,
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
      storeVersion(); // subscribe reactively
      return getByPath(store, toArrayPath(name));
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
