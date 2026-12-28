import type { JSX } from "@solidjs/web";
import { isArray, isNumber, isString } from "_utils/index";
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
    result = [...list];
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

  if (fSort && !result.some((it) => it.kind === "group")) {
    result.sort((a, b) => fSort(a.raw, b.raw, { searchValue: q }));
  }

  if (
    opts.mode === "tags" &&
    q &&
    !result.some((it) => it.kind === "option" && String(it.value) === q)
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

export function splitSelectTokens(
  input: string,
  mode: "multiple" | "tags" | undefined,
  tokenSeparators: string[] | undefined
): string[] | null {
  if (mode !== "tags" || !tokenSeparators || tokenSeparators.length === 0) return null;
  const valid = tokenSeparators.filter((sep) => sep.length > 0);
  if (valid.length === 0 || !valid.some((sep) => input.includes(sep))) return null;
  const pattern = new RegExp(valid.map(escapeRegExp).join("|"), "g");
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

export function computeSelectVisibleSlice(
  items: FlatSelectItem[],
  useVirtual: boolean,
  scrollTop: number,
  listHeight: number
) {
  if (!useVirtual) return { items, offsetTop: 0, totalHeight: undefined };
  const start = Math.max(0, Math.floor(scrollTop / SELECT_ITEM_HEIGHT) - 4);
  const count = Math.ceil(listHeight / SELECT_ITEM_HEIGHT) + 8;
  const end = Math.min(items.length, start + count);
  return {
    items: items.slice(start, end),
    offsetTop: start * SELECT_ITEM_HEIGHT,
    totalHeight: items.length * SELECT_ITEM_HEIGHT,
  };
}
