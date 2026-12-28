import type { JSX } from "@solidjs/web";
import { cx, type ClassValue } from "./classNames";
import { isArray, isFunc, isNullish, isObject, isString } from "./is";

export interface ComponentBaseProps {
  rootClass?: string;
  prefixCls?: string;
}

export type Resolvable<T, P = Record<string, any>> = T | ((info: { props: P }) => T);

export type SemanticClassNames<Slots extends string> = Partial<Record<Slots, string>>;
export type SemanticStyles<Slots extends string> = Partial<Record<Slots, JSX.CSSProperties>>;

export type SemanticClassNamesType<
  P = Record<string, any>,
  ClassNames = Partial<Record<string, any>>,
  Nested = object,
> = Resolvable<Readonly<ClassNames> & Nested, P>;

export type SemanticStylesType<
  P = Record<string, any>,
  Styles = Partial<Record<string, any>>,
  Nested = object,
> = Resolvable<Readonly<Styles> & Nested, P>;

export interface SemanticProps<
  Slots extends string,
  P = Record<string, any>,
  NestedClasses = object,
  NestedStyles = object,
> extends ComponentBaseProps {
  class?: string;
  style?: JSX.CSSProperties | string;
  classes?: Resolvable<SemanticClassNames<Slots> & NestedClasses, P>;
  styles?: Resolvable<SemanticStyles<Slots> & NestedStyles, P>;
}

export interface ComponentStyleConfig<
  Slots extends string = string,
  P = Record<string, any>,
  NestedClasses = object,
  NestedStyles = object,
> {
  class?: string;
  style?: JSX.CSSProperties | string;
  classes?: Resolvable<SemanticClassNames<Slots> & NestedClasses, P>;
  styles?: Resolvable<SemanticStyles<Slots> & NestedStyles, P>;
}

function parseStyleString(style: string): JSX.CSSProperties {
  const result: Record<string, string> = {};
  for (const decl of style.split(";")) {
    const idx = decl.indexOf(":");
    if (idx === -1) continue;
    const key = decl.slice(0, idx).trim();
    const val = decl.slice(idx + 1).trim();
    if (key && val) {
      result[key] = val;
    }
  }
  return result as JSX.CSSProperties;
}

export function mergeStyle(
  ...styles: Array<JSX.CSSProperties | string | undefined | null | false>
): JSX.CSSProperties | undefined {
  let hasAny = false;
  const out: Record<string, string | number | undefined> = {};
  for (const s of styles) {
    if (!s) continue;
    hasAny = true;
    const obj = isString(s) ? parseStyleString(s) : s;
    for (const [k, v] of Object.entries(obj)) {
      if (!isNullish(v)) {
        out[k] = v as string | number;
      }
    }
  }
  return hasAny ? (out as JSX.CSSProperties) : undefined;
}

function resolveMaybeFn<T, P>(
  value: Resolvable<T, P> | undefined,
  props: P
): Record<string, unknown> | undefined {
  if (!value) return undefined;
  const resolved = isFunc(value) ? (value as (info: { props: P }) => T)({ props }) : value;
  return isObject(resolved) ? (resolved as Record<string, unknown>) : undefined;
}

function readSlotValue(obj: Record<string, unknown> | undefined, slot: string): unknown {
  if (!obj) return undefined;
  if (slot in obj) return obj[slot];
  if (!slot.includes(".")) return undefined;
  const parts = slot.split(".");
  let cur: unknown = obj;
  for (const part of parts) {
    if (isObject(cur) && part in (cur as Record<string, unknown>)) {
      cur = (cur as Record<string, unknown>)[part];
    } else {
      return undefined;
    }
  }
  return cur;
}

function readStringSlot(
  obj: Record<string, unknown> | undefined,
  slot: string
): string | undefined {
  const val = readSlotValue(obj, slot);
  if (isString(val)) return val;
  if (isObject(val) && "root" in val && isString((val as Record<string, unknown>).root)) {
    return (val as Record<string, unknown>).root as string;
  }
  if (val === undefined && slot.endsWith(".root")) {
    const parentVal = readSlotValue(obj, slot.slice(0, -5));
    if (isString(parentVal)) return parentVal;
  }
  return undefined;
}

function readStyleSlot(
  obj: Record<string, unknown> | undefined,
  slot: string
): JSX.CSSProperties | string | undefined {
  const val = readSlotValue(obj, slot);
  if (!val) {
    if (slot.endsWith(".root")) {
      const parentVal = readSlotValue(obj, slot.slice(0, -5));
      if (!parentVal) return undefined;
      if (isString(parentVal)) return parentVal;
      if (isObject(parentVal)) {
        const rec = parentVal as Record<string, unknown>;
        if ("root" in rec && isObject(rec.root)) {
          return rec.root as JSX.CSSProperties;
        }
        const flat: Record<string, unknown> = {};
        let hasFlat = false;
        for (const [k, v] of Object.entries(rec)) {
          if (v !== null && (!isObject(v) || isArray(v))) {
            flat[k] = v;
            hasFlat = true;
          }
        }
        return hasFlat ? (flat as JSX.CSSProperties) : undefined;
      }
    }
    return undefined;
  }
  if (isString(val)) return val;
  if (isObject(val)) {
    const rec = val as Record<string, unknown>;
    if ("root" in rec && isObject(rec.root)) {
      return rec.root as JSX.CSSProperties;
    }
    return rec as JSX.CSSProperties;
  }
  return undefined;
}

export function mergeSemanticObjects<T extends Record<string, any>>(
  base: T | undefined,
  override: T | undefined
): T | undefined {
  if (!base) return override;
  if (!override) return base;
  const out: Record<string, unknown> = { ...base };
  for (const [k, v] of Object.entries(override)) {
    const prev = out[k];
    if (isString(prev) && isString(v)) {
      out[k] = cx(prev, v);
    } else if (isObject(prev) && isObject(v) && !isArray(prev) && !isArray(v)) {
      out[k] = mergeSemanticObjects(prev as Record<string, unknown>, v as Record<string, unknown>);
    } else if (v !== undefined) {
      out[k] = v;
    }
  }
  return out as T;
}

export function resolveSemantic<
  Slots extends string,
  P extends SemanticProps<Slots, any, any, any> = SemanticProps<Slots, any, any, any>,
>(configPart: () => ComponentStyleConfig<string, any, any, any> | undefined, props: () => P) {
  return {
    cls(slot: Slots | (string & {}), ...extra: ClassValue[]): string {
      const cfg = configPart();
      const p = props();
      const cfgClasses = resolveMaybeFn(cfg?.classes, p);
      const pClasses = resolveMaybeFn(p.classes, p);
      if (slot === "root") {
        return cx(
          ...extra,
          cfg?.class,
          readStringSlot(cfgClasses, "root"),
          p.class,
          p.rootClass,
          readStringSlot(pClasses, "root")
        );
      }
      return cx(...extra, readStringSlot(cfgClasses, slot), readStringSlot(pClasses, slot));
    },
    sty(
      slot: Slots | (string & {}),
      ...extra: Array<JSX.CSSProperties | string | undefined | null | false>
    ): JSX.CSSProperties | undefined {
      const cfg = configPart();
      const p = props();
      const cfgStyles = resolveMaybeFn(cfg?.styles, p);
      const pStyles = resolveMaybeFn(p.styles, p);
      if (slot === "root") {
        return mergeStyle(
          ...extra,
          cfg?.style,
          readStyleSlot(cfgStyles, "root"),
          p.style,
          readStyleSlot(pStyles, "root")
        );
      }
      return mergeStyle(...extra, readStyleSlot(cfgStyles, slot), readStyleSlot(pStyles, slot));
    },
  };
}
