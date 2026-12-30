import { createEffect, createMemo, untrack } from "solid-js";
import { isArray } from "_utils/index";
import { useControlledState } from "_hooks/useControlledState";
import { resolveRowKey, type ExpandableConfig, type TableKey } from "./types";

export function useTableExpand<T>(
  getConfig: () => ExpandableConfig<T> | undefined,
  getData: () => T[],
  getRowKeyProp: () => string | ((record: T, index?: number) => TableKey) | undefined
) {
  const collectAllKeys = (
    list: T[],
    childCol: string,
    rowExpandable?: (record: T) => boolean
  ): TableKey[] => {
    const out: TableKey[] = [];
    const rk = getRowKeyProp();
    const walk = (arr: T[]) => {
      for (let i = 0; i < arr.length; i++) {
        const rec = arr[i];
        if (!rowExpandable || rowExpandable(rec)) {
          out.push(resolveRowKey(rec, rk, i));
        }
        const kids = (rec as Record<string, unknown>)[childCol];
        if (isArray(kids) && kids.length > 0) walk(kids as T[]);
      }
    };
    walk(list);
    return out;
  };

  const [expandedKeys, setExpandedKeys] = useControlledState<TableKey[]>({
    value: () => getConfig()?.expandedRowKeys,
    defaultValue: untrack(() => {
      const cfg = getConfig();
      if (cfg?.defaultExpandedRowKeys) return cfg.defaultExpandedRowKeys;
      if (cfg?.defaultExpandAllRows) {
        return collectAllKeys(getData(), cfg.childrenColumnName ?? "children", cfg.rowExpandable);
      }
      return [];
    }),
  });

  // One-shot auto-expand when defaultExpandAllRows is enabled and async dataSource arrives from empty
  let hasAutoExpanded = untrack(() => getData().length > 0);
  createEffect(
    () => getData().length,
    (len) => {
      if (hasAutoExpanded || len === 0) return;
      const cfg = untrack(getConfig);
      if (
        cfg?.defaultExpandAllRows &&
        cfg.expandedRowKeys === undefined &&
        cfg.defaultExpandedRowKeys === undefined
      ) {
        hasAutoExpanded = true;
        setExpandedKeys(
          collectAllKeys(untrack(getData), cfg.childrenColumnName ?? "children", cfg.rowExpandable)
        );
      }
    }
  );

  const expandedSet = createMemo(() => new Set(expandedKeys() ?? []));

  const toggleExpand = (record: T, index: number, resolvedKey?: TableKey) => {
    const cfg = getConfig();
    const key =
      resolvedKey !== undefined ? resolvedKey : resolveRowKey(record, getRowKeyProp(), index);
    const cur = expandedKeys() ?? [];
    const isOpen = expandedSet().has(key);
    const next = isOpen ? cur.filter((k) => k !== key) : [...cur, key];
    setExpandedKeys(next);
    cfg?.onExpand?.(!isOpen, record);
    cfg?.onExpandedRowsChange?.(next);
  };

  const toggleExpandAll = (pageKeys: TableKey[], nextExpanded: boolean) => {
    const cfg = getConfig();
    const cur = new Set(expandedKeys() ?? []);
    if (nextExpanded) {
      for (const k of pageKeys) cur.add(k);
    } else {
      for (const k of pageKeys) cur.delete(k);
    }
    const next = Array.from(cur);
    setExpandedKeys(next);
    cfg?.onExpandAll?.(nextExpanded);
    cfg?.onExpandedRowsChange?.(next);
  };

  return { expandedSet, toggleExpand, toggleExpandAll };
}
