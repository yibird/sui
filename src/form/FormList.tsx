import { createEffect, createMemo, createSignal, onSettled, untrack, useContext } from "solid-js";
import type { JSX } from "@solidjs/web";
import { isArray, isBrowser, isHTMLElement } from "_utils/index";
import {
  FormContext,
  FormListPrefixContext,
  INTERNAL_HOOK_KEY,
  toArrayPath,
  type NamePath,
  type Rule,
} from "./context";
import type { ExtendedFormInternalHooks } from "./useForm";

export interface FormListFieldData {
  name: number;
  key: number;
}

export interface FormListOperation {
  add: (defaultValue?: unknown, insertIndex?: number) => void;
  remove: (index: number | number[]) => void;
  move: (from: number, to: number) => void;
}

export interface FormListProps {
  name: NamePath;
  initialValue?: unknown[];
  rules?: Rule[];
  children: (
    fields: FormListFieldData[],
    operation: FormListOperation,
    meta: { errors: string[]; warnings: string[] }
  ) => JSX.Element;
}

const EMPTY_LIST_META: { errors: string[]; warnings: string[] } = { errors: [], warnings: [] };
const FOCUSABLE_SELECTOR =
  "input:not([type=hidden]):not(:disabled), textarea:not(:disabled), select:not(:disabled), [tabindex='0']";

function findFirstElementBetween(start: Comment | null, end: Comment | null): HTMLElement | null {
  if (!start || !end) return null;
  let node: Node | null = start.nextSibling;
  while (node && node !== end) {
    if (isHTMLElement(node)) return node;
    node = node.nextSibling;
  }
  return null;
}

function findFirstFocusableBetween(start: Comment | null, end: Comment | null): HTMLElement | null {
  if (!start || !end) return null;
  let node: Node | null = start.nextSibling;
  while (node && node !== end) {
    if (isHTMLElement(node)) {
      if (node.matches(FOCUSABLE_SELECTOR)) return node;
      const focusable = node.querySelector<HTMLElement>(FOCUSABLE_SELECTOR);
      if (focusable) return focusable;
    }
    node = node.nextSibling;
  }
  return null;
}

function arraysStrEqual(a: string[], b: string[]): boolean {
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i++) {
    if (a[i] !== b[i]) return false;
  }
  return true;
}

export function FormList(props: FormListProps) {
  const formCtx = useContext(FormContext);
  const parentPrefix = useContext(FormListPrefixContext);
  let keyCounter = 1000;
  const [metaTick, setMetaTick] = createSignal(0);

  const listPath = createMemo(() => [
    ...(parentPrefix?.().prefixPath ?? []),
    ...toArrayPath(props.name),
  ]);

  const startAnchor = isBrowser ? document.createComment("") : null;
  const endAnchor = isBrowser ? document.createComment("") : null;
  let needsInitNotify = false;

  // Seed Form.List initialValue silently before child items mount (avoid signal write inside render scope)
  untrack(() => {
    const form = formCtx?.().form;
    const init = props.initialValue;
    if (form && init !== undefined) {
      const hooks = form.getInternalHooks(INTERNAL_HOOK_KEY) as ExtendedFormInternalHooks | null;
      const path = listPath();
      if (hooks && form.getFieldValue(path) === undefined) {
        hooks.setFieldInitialValue?.(path, [...init], true);
        needsInitNotify = true;
      }
    }
  });

  // Register Form.List as a field entity so rules validate and block submit
  createEffect(
    () => ({
      form: formCtx?.().form,
      path: listPath(),
      pathKey: listPath().join("."),
    }),
    ({ form, path }) => {
      if (!form) return;
      const hooks = form.getInternalHooks(INTERNAL_HOOK_KEY) as ExtendedFormInternalHooks | null;
      if (!hooks) return;
      if (needsInitNotify) {
        needsInitNotify = false;
        const init = untrack(() => props.initialValue);
        if (init !== undefined) {
          hooks.setFieldInitialValue?.(path, [...init], false);
        }
      }
      const unregister = hooks.registerField({
        id: `s-list-${path.join("_")}`,
        namePath: path,
        rules: () => props.rules ?? [],
        validateTrigger: () => {
          const vt = untrack(() => formCtx?.().validateTrigger ?? "onChange");
          if (vt === false) return [];
          return Array.isArray(vt) ? vt : [vt];
        },
        validateFirst: () => false,
        preserve: () => untrack(() => formCtx?.().preserve ?? true),
        initialValue: () => props.initialValue,
        getLabel: () => String(path[path.length - 1] ?? ""),
        getElement: () => findFirstElementBetween(startAnchor, endAnchor),
        focus: () => {
          findFirstFocusableBetween(startAnchor, endAnchor)?.focus();
        },
      });
      const unsub = hooks.subscribeField(path, () => setMetaTick((t) => t + 1));
      return () => {
        unsub();
        unregister();
      };
    }
  );

  onSettled(() => {
    setMetaTick((t) => t + 1);
  });

  const getListValues = (): unknown[] => {
    const form = formCtx?.().form;
    if (!form) return [];
    const hooks = form.getInternalHooks(INTERNAL_HOOK_KEY);
    const val = hooks ? hooks.getFieldValueReactive(listPath()) : form.getFieldValue(listPath());
    return isArray(val) ? val : [];
  };

  let keyPool: number[] = untrack(() => getListValues().map(() => keyCounter++));
  const [keys, setKeys] = createSignal<number[]>([...keyPool]);

  // Only re-create fields array when length or key order actually changes — NEVER on sibling field keystrokes!
  const fieldKeySignature = createMemo(() => {
    const arr = getListValues();
    const curKeys = keys();
    const resolved: number[] = [];
    for (let i = 0; i < arr.length; i++) {
      if (curKeys[i] !== undefined) {
        resolved.push(curKeys[i]);
      } else {
        if (keyPool[i] === undefined) keyPool[i] = keyCounter++;
        resolved.push(keyPool[i]);
      }
    }
    return resolved.join(",");
  });

  const fieldCache = new Map<number, FormListFieldData>();

  const fields = createMemo<FormListFieldData[]>(() => {
    const sig = fieldKeySignature();
    if (!sig) {
      fieldCache.clear();
      return [];
    }
    const parsed = sig.split(",").map(Number);
    const activeKeys = new Set<number>(parsed);
    for (const k of fieldCache.keys()) {
      if (!activeKeys.has(k)) fieldCache.delete(k);
    }
    return parsed.map((key, index) => {
      const cached = fieldCache.get(key);
      if (cached && cached.name === index) return cached;
      const next: FormListFieldData = { name: index, key };
      fieldCache.set(key, next);
      return next;
    });
  });

  const listMeta = createMemo(
    () => {
      metaTick();
      const hooks = formCtx?.().form.getInternalHooks(INTERNAL_HOOK_KEY);
      if (!hooks) return EMPTY_LIST_META;
      const m = hooks.getFieldMeta(listPath());
      if (m.errors.length === 0 && m.warnings.length === 0) return EMPTY_LIST_META;
      return { errors: m.errors, warnings: m.warnings };
    },
    {
      equals: (prev, next) =>
        prev === next ||
        (arraysStrEqual(prev.errors, next.errors) && arraysStrEqual(prev.warnings, next.warnings)),
    }
  );

  const meta = {
    get errors() {
      return listMeta().errors;
    },
    get warnings() {
      return listMeta().warnings;
    },
  };

  let reindexing = false;

  const syncList = (nextValues: unknown[], nextKeys: number[]) => {
    reindexing = true;
    keyPool = [...nextKeys];
    setKeys(nextKeys);
    const form = formCtx?.().form;
    const hooks = form?.getInternalHooks(INTERNAL_HOOK_KEY);
    hooks?.dispatchValueChange(listPath(), nextValues);
  };

  createEffect(
    () => fields(),
    () => {
      reindexing = false;
    }
  );

  const operation: FormListOperation = {
    add: (defaultValue = undefined, insertIndex?: number) => {
      const arr = [...getListValues()];
      const curKeys = arr.map((_, i) => keys()[i] ?? keyPool[i] ?? keyCounter++);
      const newKey = keyCounter++;
      if (insertIndex !== undefined && insertIndex >= 0 && insertIndex <= arr.length) {
        if (insertIndex < arr.length) {
          formCtx?.()
            .form.getInternalHooks(INTERNAL_HOOK_KEY)
            ?.shiftListMeta(listPath(), { type: "add", index: insertIndex });
        }
        arr.splice(insertIndex, 0, defaultValue);
        curKeys.splice(insertIndex, 0, newKey);
      } else {
        arr.push(defaultValue);
        curKeys.push(newKey);
      }
      syncList(arr, curKeys);
    },
    remove: (index) => {
      const arr = getListValues();
      const validIndexes = (Array.isArray(index) ? index : [index]).filter(
        (i) => i >= 0 && i < arr.length
      );
      if (validIndexes.length === 0) return;
      const toRemove = new Set(validIndexes);
      const curKeys = arr.map((_, i) => keys()[i] ?? keyPool[i] ?? keyCounter++);
      const nextArr = arr.filter((_, i) => !toRemove.has(i));
      const nextKeys = curKeys.filter((_, i) => !toRemove.has(i));
      formCtx?.()
        .form.getInternalHooks(INTERNAL_HOOK_KEY)
        ?.shiftListMeta(listPath(), { type: "remove", indexes: validIndexes });
      syncList(nextArr, nextKeys);
    },
    move: (from, to) => {
      const arr = [...getListValues()];
      if (from === to || from < 0 || to < 0 || from >= arr.length || to >= arr.length) return;
      const curKeys = arr.map((_, i) => keys()[i] ?? keyPool[i] ?? keyCounter++);
      const [item] = arr.splice(from, 1);
      const [k] = curKeys.splice(from, 1);
      arr.splice(to, 0, item);
      curKeys.splice(to, 0, k);
      formCtx?.()
        .form.getInternalHooks(INTERNAL_HOOK_KEY)
        ?.shiftListMeta(listPath(), { type: "move", from, to });
      syncList(arr, curKeys);
    },
  };

  const prefixCtx = createMemo(() => ({
    prefixPath: listPath(),
    isReindexing: () => reindexing,
  }));

  return (
    <FormListPrefixContext value={prefixCtx}>
      {startAnchor}
      {props.children(fields(), operation, meta)}
      {endAnchor}
    </FormListPrefixContext>
  );
}

export default FormList;
