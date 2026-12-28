import { createMemo, untrack } from "solid-js";
import { isArray } from "_utils/index";
import { useControlledState } from "_hooks/useControlledState";
import { resolveRowKey, type ExpandableConfig, type TableKey } from "./types";

export function useTableExpand<T>(
  getConfig: () => ExpandableConfig<T> | undefined,
  getData: () => T[],
  getRowKeyProp: () => string | ((record: T, index?: number) => TableKey) | undefined
) {
  const collectAllKeys = (list: T[], childCol: string): TableKey[] => {
    const out: TableKey[] = [];
    const rk = getRowKeyProp();
    const walk = (arr: T[]) => {
      for (let i = 0; i < arr.length; i++) {
        const rec = arr[i];
        out.push(resolveRowKey(rec, rk, i));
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
        return collectAllKeys(getData(), cfg.childrenColumnName ?? "children");
      }
      return [];
    }),
  });

  const expandedSet = createMemo(() => new Set(expandedKeys() ?? []));

  const toggleExpand = (record: T, index: number) => {
    const cfg = getConfig();
    const key = resolveRowKey(record, getRowKeyProp(), index);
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
