import { createEffect, createMemo, createUniqueId, onSettled, untrack } from "solid-js";
import {
  conductCheck,
  getDescendantKeys,
  isArray,
  isObject,
  type TreeKey,
  type TreeKeyMaps,
} from "_utils/index";
import { useControlledState } from "_hooks/useControlledState";
import { resolveRowKey, type TableKey, type TableRowSelection } from "./types";

interface RowTreeInfo<T> {
  maps: TreeKeyMaps;
  rowByKey: Map<TableKey, T>;
  checkboxPropsMap: Map<TableKey, { disabled?: boolean; name?: string }>;
  hasTree: boolean;
}

const EMPTY_CB_PROPS: { disabled?: boolean; name?: string } = {};
const EMPTY_KEY_SET = new Set<TableKey>();
const EMPTY_KEY_ARRAY: TableKey[] = [];
const EMPTY_RECORD_INDEX_MAP = new Map<unknown, number>();
const EMPTY_ROW_TREE: RowTreeInfo<unknown> = {
  maps: {
    nodeMap: new Map<TreeKey, Record<string, unknown>>(),
    parentMap: new Map<TreeKey, TreeKey | null>(),
    childrenMap: new Map<TreeKey, TreeKey[]>(),
    disabledMap: new Map<TreeKey, boolean>(),
    allKeys: [],
  },
  rowByKey: new Map<TableKey, unknown>(),
  checkboxPropsMap: new Map<TableKey, { disabled?: boolean; name?: string }>(),
  hasTree: false,
};
const EMPTY_CHECK_STATE = {
  checkedKeys: EMPTY_KEY_ARRAY,
  halfCheckedKeys: EMPTY_KEY_ARRAY,
  checkedSet: EMPTY_KEY_SET,
  halfCheckedSet: EMPTY_KEY_SET,
};
const EMPTY_HEADER_STATE = {
  allChecked: false,
  indeterminate: false,
  selectableKeys: EMPTY_KEY_ARRAY,
};

function buildRowTreeInfo<T>(
  data: T[],
  rowKey: string | ((record: T, index?: number) => TableKey) | undefined,
  childColName: string,
  getCheckboxProps?: (record: T) => { disabled?: boolean; name?: string }
): RowTreeInfo<T> {
  const nodeMap = new Map<TreeKey, Record<string, unknown>>();
  const rowByKey = new Map<TableKey, T>();
  const checkboxPropsMap = new Map<TableKey, { disabled?: boolean; name?: string }>();
  const parentMap = new Map<TreeKey, TreeKey | null>();
  const childrenMap = new Map<TreeKey, TreeKey[]>();
  const disabledMap = new Map<TreeKey, boolean>();
  const allKeys: TreeKey[] = [];
  let hasTree = false;

  const visit = (list: T[], parentKey: TreeKey | null) => {
    for (let i = 0; i < list.length; i++) {
      const rec = list[i];
      const key = resolveRowKey(rec, rowKey, i);
      const kidsRaw = isObject(rec) ? (rec as Record<string, unknown>)[childColName] : undefined;
      const kids = isArray(kidsRaw) ? (kidsRaw as T[]) : [];
      if (kids.length > 0) hasTree = true;
      const childKeys = kids.map((c, idx) => resolveRowKey(c, rowKey, idx));
      const cbProps = getCheckboxProps?.(rec);
      const isDis = Boolean(cbProps?.disabled);

      nodeMap.set(key, rec as Record<string, unknown>);
      rowByKey.set(key, rec);
      if (cbProps) checkboxPropsMap.set(key, cbProps);
      parentMap.set(key, parentKey);
      childrenMap.set(key, childKeys);
      disabledMap.set(key, isDis);
      allKeys.push(key);

      if (kids.length > 0) visit(kids, key);
    }
  };

  visit(data, null);
  return {
    maps: { nodeMap, parentMap, childrenMap, disabledMap, allKeys },
    rowByKey,
    checkboxPropsMap,
    hasTree,
  };
}

export function useTableSelection<T>(
  getConfig: () => TableRowSelection<T> | undefined,
  getAllData: () => T[],
  getPageData: () => T[],
  getRowKeyProp: () => string | ((record: T, index?: number) => TableKey) | undefined,
  getChildColName: () => string = () => "children"
) {
  const radioName = `s-table-radio-${createUniqueId()}`;
  const [selectedKeys, setSelectedKeys] = useControlledState<TableKey[]>({
    value: () => getConfig()?.selectedRowKeys,
    defaultValue: untrack(() => getConfig()?.defaultSelectedRowKeys ?? []),
  });

  const preservedRowMap = new Map<TableKey, T>();

  const rowTree = createMemo<RowTreeInfo<T>>(() => {
    const cfg = getConfig();
    if (!cfg) return EMPTY_ROW_TREE as RowTreeInfo<T>;
    const info = buildRowTreeInfo(
      getAllData(),
      getRowKeyProp(),
      getChildColName(),
      cfg.getCheckboxProps
    );
    for (const [k, rec] of info.rowByKey) {
      preservedRowMap.set(k, rec);
    }
    return info;
  });

  let prevRowByKey: Map<TableKey, T> | null = null;
  createEffect(
    () => {
      const cfg = getConfig();
      if (!cfg) return null;
      return {
        preserve: Boolean(cfg.preserveSelectedRowKeys),
        isControlled: cfg.selectedRowKeys !== undefined,
        rowByKey: rowTree().rowByKey,
      };
    },
    (state) => {
      if (!state) {
        prevRowByKey = null;
        return;
      }
      const { preserve, isControlled, rowByKey } = state;
      const prev = prevRowByKey;
      prevRowByKey = rowByKey;
      if (!prev || prev === rowByKey || preserve || isControlled) return;

      const curKeys = untrack(selectedKeys) ?? EMPTY_KEY_ARRAY;
      if (curKeys.length === 0) return;

      let changed = false;
      const nextKeys: TableKey[] = [];
      for (let i = 0; i < curKeys.length; i++) {
        const k = curKeys[i];
        if (!rowByKey.has(k) && prev.has(k)) {
          changed = true;
        } else {
          nextKeys.push(k);
        }
      }
      if (changed) {
        setSelectedKeys(nextKeys);
      }
    }
  );

  onSettled(() => () => {
    preservedRowMap.clear();
    prevRowByKey = null;
  });

  const shouldCascade = () => {
    const cfg = getConfig();
    return Boolean(cfg && cfg.type !== "radio" && cfg.checkStrictly !== true && rowTree().hasTree);
  };

  const checkState = createMemo(() => {
    const cfg = getConfig();
    if (!cfg) return EMPTY_CHECK_STATE;
    const ck = selectedKeys() ?? EMPTY_KEY_ARRAY;
    if (ck.length === 0 && !shouldCascade()) {
      return EMPTY_CHECK_STATE;
    }
    if (!shouldCascade()) {
      return {
        checkedKeys: ck,
        halfCheckedKeys: EMPTY_KEY_ARRAY,
        checkedSet: new Set<TableKey>(ck),
        halfCheckedSet: EMPTY_KEY_SET,
      };
    }
    const maps = rowTree().maps;
    const res = conductCheck(ck, maps);
    let checkedKeys = res.checkedKeys;
    if (cfg.preserveSelectedRowKeys) {
      const offTree = ck.filter((k) => !maps.nodeMap.has(k));
      if (offTree.length > 0) {
        checkedKeys = [...offTree, ...res.checkedKeys];
      }
    }
    return {
      checkedKeys,
      halfCheckedKeys: res.halfCheckedKeys,
      checkedSet: new Set<TableKey>(checkedKeys),
      halfCheckedSet: new Set<TableKey>(res.halfCheckedKeys),
    };
  });

  const selectedSet = () => checkState().checkedSet;
  const indeterminateSet = () => checkState().halfCheckedSet;

  const getRowsByKeys = (keys: TableKey[]): T[] => {
    const byKey = rowTree().rowByKey;
    const preserve = Boolean(getConfig()?.preserveSelectedRowKeys);
    const out: T[] = [];
    for (const k of keys) {
      const rec = byKey.get(k) ?? (preserve ? preservedRowMap.get(k) : undefined);
      if (rec !== undefined) out.push(rec);
    }
    return out;
  };

  const commit = (nextKeys: TableKey[]) => {
    const cfg = getConfig();
    if (!cfg) return;
    setSelectedKeys(nextKeys);
    cfg.onChange?.(nextKeys, getRowsByKeys(nextKeys));
  };

  const recordIndexMap = createMemo(() => {
    if (!getConfig()) return EMPTY_RECORD_INDEX_MAP as Map<T, number>;
    const map = new Map<T, number>();
    const all = getAllData();
    for (let i = 0; i < all.length; i++) {
      if (!map.has(all[i])) map.set(all[i], i);
    }
    return map;
  });

  const resolveKey = (record: T, pageIndex: number): TableKey => {
    const allIdx = recordIndexMap().get(record);
    return resolveRowKey(record, getRowKeyProp(), allIdx !== undefined ? allIdx : pageIndex);
  };

  const toggleRow = (record: T, index: number, checked: boolean, ev: Event) => {
    const cfg = getConfig();
    if (!cfg) return;
    const key = resolveKey(record, index);
    if (cfg.type === "radio") {
      const next = [key];
      commit(next);
      cfg.onSelect?.(record, true, [record], ev);
      return;
    }
    if (shouldCascade()) {
      const maps = rowTree().maps;
      const curChecked = checkState().checkedKeys;
      const res = conductCheck(curChecked, maps, { key, checked });
      const nextKeys = cfg.preserveSelectedRowKeys
        ? [...curChecked.filter((k) => !maps.nodeMap.has(k)), ...res.checkedKeys]
        : res.checkedKeys;
      commit(nextKeys);
      cfg.onSelect?.(record, checked, getRowsByKeys(nextKeys), ev);
      return;
    }
    const cur = selectedKeys() ?? [];
    const hasKey = selectedSet().has(key);
    const next = checked ? (hasKey ? cur : [...cur, key]) : cur.filter((k) => k !== key);
    commit(next);
    cfg.onSelect?.(record, checked, getRowsByKeys(next), ev);
  };

  const getSelectablePageKeys = (): { keys: TableKey[]; rows: T[] } => {
    const disMap = rowTree().maps.disabledMap;
    const keys: TableKey[] = [];
    const rows: T[] = [];
    const page = getPageData();
    for (let i = 0; i < page.length; i++) {
      const rec = page[i];
      const key = resolveKey(rec, i);
      if (disMap.get(key)) continue;
      keys.push(key);
      rows.push(rec);
    }
    return { keys, rows };
  };

  const toggleAll = (checked: boolean) => {
    const cfg = getConfig();
    if (!cfg) return;
    const { keys: pageKeys, rows: pageRows } = getSelectablePageKeys();

    if (shouldCascade()) {
      const maps = rowTree().maps;
      const cur = new Set<TableKey>(checkState().checkedKeys);
      const prevSet = new Set(cur);
      if (checked) {
        for (const k of pageKeys) {
          if (!maps.disabledMap.get(k)) cur.add(k);
        }
      } else {
        for (const k of pageKeys) {
          if (!maps.disabledMap.get(k)) cur.delete(k);
          for (const desc of getDescendantKeys(maps, k)) {
            if (!maps.disabledMap.get(desc)) cur.delete(desc);
          }
        }
      }
      const curArr = Array.from(cur);
      const res = conductCheck(curArr, maps);
      const nextKeys = cfg.preserveSelectedRowKeys
        ? [...curArr.filter((k) => !maps.nodeMap.has(k)), ...res.checkedKeys]
        : res.checkedKeys;
      const nextSet = new Set(res.checkedKeys);
      const changed: T[] = [];
      const byKey = rowTree().rowByKey;
      for (const k of maps.allKeys) {
        if (prevSet.has(k) !== nextSet.has(k)) {
          const rec = byKey.get(k);
          if (rec !== undefined) changed.push(rec);
        }
      }
      commit(nextKeys);
      cfg.onSelectAll?.(checked, getRowsByKeys(nextKeys), changed);
      return;
    }

    const cur = new Set(selectedKeys() ?? []);
    const changed: T[] = [];

    if (checked) {
      pageKeys.forEach((k, i) => {
        if (!cur.has(k)) {
          cur.add(k);
          changed.push(pageRows[i]);
        }
      });
    } else {
      pageKeys.forEach((k, i) => {
        if (cur.has(k)) {
          cur.delete(k);
          changed.push(pageRows[i]);
        }
      });
    }

    const next = Array.from(cur);
    commit(next);
    cfg.onSelectAll?.(checked, getRowsByKeys(next), changed);
  };

  const invertPage = () => {
    const { keys: pageKeys } = getSelectablePageKeys();
    const cur = new Set(checkState().checkedKeys);
    for (const k of pageKeys) {
      if (cur.has(k)) cur.delete(k);
      else cur.add(k);
    }
    if (shouldCascade()) {
      const maps = rowTree().maps;
      const curArr = Array.from(cur);
      const res = conductCheck(curArr, maps);
      const nextKeys = getConfig()?.preserveSelectedRowKeys
        ? [...curArr.filter((k) => !maps.nodeMap.has(k)), ...res.checkedKeys]
        : res.checkedKeys;
      commit(nextKeys);
      return;
    }
    commit(Array.from(cur));
  };

  const clearAll = () => commit([]);

  const headerState = createMemo(() => {
    if (!getConfig()) return EMPTY_HEADER_STATE;
    const { keys } = getSelectablePageKeys();
    const set = selectedSet();
    const half = indeterminateSet();
    let checkedCount = 0;
    let halfCount = 0;
    for (let i = 0; i < keys.length; i++) {
      const k = keys[i];
      if (set.has(k)) checkedCount++;
      if (half.has(k)) halfCount++;
    }
    return {
      allChecked: keys.length > 0 && checkedCount === keys.length,
      indeterminate: (checkedCount > 0 && checkedCount < keys.length) || halfCount > 0,
      selectableKeys: keys,
    };
  });

  const getRowCheckboxProps = (key: TableKey) =>
    rowTree().checkboxPropsMap.get(key) ?? EMPTY_CB_PROPS;

  return {
    selectedSet,
    indeterminateSet,
    toggleRow,
    toggleAll,
    invertPage,
    clearAll,
    headerState,
    getRowCheckboxProps,
    radioName,
  };
}
