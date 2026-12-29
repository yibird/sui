import type { JSX } from "@solidjs/web";
import { cx, isFunc, isNumber, isObject, isString, mergeStyle } from "_utils/index";
import type { RenderedCell, TableKey, TablePaginationConfig } from "./types";

export interface FlatRow<T> {
  record: T;
  index: number;
  key: TableKey;
  indent: number;
  hasChildren: boolean;
}

export function isRenderedCell(val: unknown): val is RenderedCell {
  return (
    isObject(val) &&
    "props" in val &&
    ("children" in val || Object.keys(val).every((k) => k === "children" || k === "props"))
  );
}

export function fixedStyle(info: {
  fixedLeft?: number;
  fixedRight?: number;
}): JSX.CSSProperties | undefined {
  if (info.fixedLeft === undefined && info.fixedRight === undefined) return undefined;
  const s: JSX.CSSProperties = {};
  if (info.fixedLeft !== undefined) s["inset-inline-start"] = `${info.fixedLeft}px`;
  if (info.fixedRight !== undefined) s["inset-inline-end"] = `${info.fixedRight}px`;
  return s;
}

export function resolveColumnWidthPx(w: number | string | undefined, fallback = 48): number {
  if (isNumber(w)) return w;
  if (isString(w)) return parseFloat(w) || fallback;
  return fallback;
}

export function mergePaginationClasses(
  cfgClasses: TablePaginationConfig["classes"],
  itemCls: string | undefined
): TablePaginationConfig["classes"] {
  if (!itemCls) return cfgClasses;
  if (isFunc(cfgClasses)) {
    return (info: { props: any }) => {
      const res = cfgClasses(info);
      return { ...res, item: cx(res?.item, itemCls) };
    };
  }
  return { ...cfgClasses, item: cx(cfgClasses?.item, itemCls) };
}

export function mergePaginationStyles(
  cfgStyles: TablePaginationConfig["styles"],
  itemSty: JSX.CSSProperties | undefined
): TablePaginationConfig["styles"] {
  if (!itemSty) return cfgStyles;
  if (isFunc(cfgStyles)) {
    return (info: { props: any }) => {
      const res = cfgStyles(info);
      return { ...res, item: mergeStyle(res?.item, itemSty) };
    };
  }
  return { ...cfgStyles, item: mergeStyle(cfgStyles?.item, itemSty) };
}
