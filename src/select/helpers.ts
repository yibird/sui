import type { JSX } from "@solidjs/web";
import { createLruCache, isArray, isNumber, isString } from "_utils/index";
import type { SelectOptionType, SelectValueRaw } from "./types";

export const SELECT_ITEM_HEIGHT = 32;

export interface FlatSelectItem {
  kind: "group" | "option";
  label?: JSX.Element;
  value?: SelectValueRaw;
  disabled?: boolean;
  raw: SelectOptionType;
}

export function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function flattenSelectOptions(
  options: SelectOptionType[] | undefined,
  lk: string,
  glk: string,
  vk: string,
  ok: string
): FlatSelectItem[] {
  const out: FlatSelectItem[] = [];
  for (const item of options ?? []) {
    const sub = item[ok];
    if (isArray(sub)) {
      out.push({ kind: "group", label: (item[glk] ?? item[lk]) as JSX.Element, raw: item });
      for (const child of sub as SelectOptionType[]) {
        out.push({
          kind: "option",
          label: child[lk] as JSX.Element,
          value: child[vk] as SelectValueRaw,
          disabled: Boolean(child.disabled),
          raw: child,
        });
      }
    } else {
      out.push({
        kind: "option",
        label: item[lk] as JSX.Element,
        value: item[vk] as SelectValueRaw,
        disabled: Boolean(item.disabled),
        raw: item,
      });
    }
  }
  return out;
}

export function filterSelectOptions(
  list: FlatSelectItem[],
  query: string,
  opts: {
    mode?: "multiple" | "tags";
    filterOption?: boolean | ((input: string, option: SelectOptionType) => boolean);
    filterSort?: (
      optionA: SelectOptionType,
      optionB: SelectOptionType,
      info: { searchValue: string }
    ) => number;
    optionFilterProp?: string | string[];
  }
): FlatSelectItem[] {
  const q = query.trim();
  const { filterOption: fOpt, filterSort: fSort, optionFilterProp: filterProp } = opts;
  let result: FlatSelectItem[];

  if (!q || fOpt === false) {
    result = !fSort && !(opts.mode === "tags" && q) ? list : [...list];
  } else {
    const ql = q.toLowerCase();
    result = [];
    let pendingGroup: FlatSelectItem | null = null;
    for (const item of list) {
      if (item.kind === "group") {
        pendingGroup = item;
        continue;
      }
      let match = false;
      if (typeof fOpt === "function") {
        match = fOpt(q, item.raw);
      } else if (filterProp) {
        const keys = Array.isArray(filterProp) ? filterProp : [filterProp];
        match = keys.some((k) =>
          String(item.raw[k] ?? "")
            .toLowerCase()
            .includes(ql)
        );
      } else {
        match =
          String(item.label ?? item.value ?? "")
            .toLowerCase()
            .includes(ql) ||
          String(item.value ?? "")
            .toLowerCase()
            .includes(ql);
      }
      if (match) {
        if (pendingGroup) {
          result.push(pendingGroup);
          pendingGroup = null;
        }
        result.push(item);
      }
    }
  }

  if (fSort) {
    const hasGroup = result.some((it) => it.kind === "group");
    if (!hasGroup) {
      result.sort((a, b) => fSort(a.raw, b.raw, { searchValue: q }));
    } else {
      let start = 0;
      while (start < result.length) {
        if (result[start].kind === "group") {
          start++;
          continue;
        }
        let end = start;
        while (end < result.length && result[end].kind === "option") end++;
        if (end - start > 1) {
          const slice = result.slice(start, end);
          slice.sort((a, b) => fSort(a.raw, b.raw, { searchValue: q }));
          for (let i = 0; i < slice.length; i++) result[start + i] = slice[i];
        }
        start = end;
      }
    }
  }

  if (
    opts.mode === "tags" &&
    q &&
    !result.some(
      (it) =>
        it.kind === "option" &&
        (String(it.value) === q ||
          ((isString(it.label) || isNumber(it.label)) && String(it.label) === q))
    )
  ) {
    result.unshift({
      kind: "option",
      value: q,
      label: q,
      raw: { value: q, label: q },
    });
  }
  return result;
}

const tokenSeparatorRegexCache = createLruCache<string, RegExp>(32);

export function splitSelectTokens(
  input: string,
  mode: "multiple" | "tags" | undefined,
  tokenSeparators: string[] | undefined
): string[] | null {
  if ((mode !== "tags" && mode !== "multiple") || !tokenSeparators || tokenSeparators.length === 0)
    return null;
  const valid = tokenSeparators.filter((sep) => sep.length > 0);
  if (valid.length === 0 || !valid.some((sep) => input.includes(sep))) return null;
  const cacheKey = valid.join("\u0000");
  let pattern = tokenSeparatorRegexCache.get(cacheKey);
  if (!pattern) {
    pattern = new RegExp(valid.map(escapeRegExp).join("|"), "g");
    tokenSeparatorRegexCache.set(cacheKey, pattern);
  }
  return input.split(pattern);
}

export function formatSelectTagLabel(
  label: JSX.Element,
  maxTagTextLength: number | undefined
): JSX.Element {
  if (maxTagTextLength !== undefined && (isString(label) || isNumber(label))) {
    const str = String(label);
    return str.length > maxTagTextLength ? `${str.slice(0, maxTagTextLength)}...` : str;
  }
  return label;
}

const RESPONSIVE_TAG_GAP = 4;
const RESPONSIVE_REST_WIDTH = 52;
const RESPONSIVE_SEARCH_MIN_WIDTH = 12;

export function estimateTagWidth(label: unknown): number {
  if (isString(label) || isNumber(label)) {
    const str = String(label);
    let textW = 0;
    for (let i = 0; i < str.length; i++) {
      textW += str.charCodeAt(i) > 0x7f ? 14 : 8;
    }
    return Math.max(40, textW + 28);
  }
  return 72;
}

/**
 * Compute how many tags fit cleanly inside `containerWidth` before overflowing into `+N ...`.
 * Returns `undefined` when `containerWidth <= 0` so environments like happy-dom fall back safely.
 */
export function computeResponsiveTagCount(
  containerWidth: number,
  labels: readonly unknown[],
  opts?: { hasSearch?: boolean; measuredWidths?: readonly (number | undefined)[] }
): number | undefined {
  if (containerWidth <= 0) return undefined;
  const n = labels.length;
  if (n === 0) return undefined;
  const searchReserve = opts?.hasSearch ? RESPONSIVE_SEARCH_MIN_WIDTH : 0;
  const measured = opts?.measuredWidths;
  const widths: number[] = [];
  let totalAll = searchReserve;
  for (let i = 0; i < n; i++) {
    const mw = measured?.[i];
    const w = mw && mw > 0 ? mw : estimateTagWidth(labels[i]);
    widths.push(w);
    totalAll += w + (i > 0 ? RESPONSIVE_TAG_GAP : 0);
  }
  if (totalAll <= containerWidth) return n;

  const budget = containerWidth - RESPONSIVE_REST_WIDTH - searchReserve;
  let used = 0;
  let count = 0;
  for (let i = 0; i < n; i++) {
    const cost = widths[i] + (i > 0 ? RESPONSIVE_TAG_GAP : 0);
    if (used + cost > budget) break;
    used += cost;
    count++;
  }
  return count;
}

export function measureTagChildren(
  selectorEl: HTMLElement | undefined,
  shownKeys: readonly string[],
  cache: Map<string, number>
): boolean {
  if (!selectorEl || shownKeys.length === 0) return false;
  let changed = false;
  const children = selectorEl.children;
  for (let i = 0; i < shownKeys.length && i < children.length; i++) {
    const child = children[i] as HTMLElement;
    if (child.tagName === "INPUT") break;
    const w = child.offsetWidth;
    if (w > 0 && cache.get(shownKeys[i]) !== w) {
      cache.set(shownKeys[i], w);
      changed = true;
    }
  }
  return changed;
}
