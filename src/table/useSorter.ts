import { createMemo, createSignal, untrack } from "solid-js";
import { isObject } from "_utils/index";
import type { ColumnType, CompareFn, SorterResult, SortOrder, TableKey } from "./types";
import { getColumnKey } from "./types";

export interface SortState<T> {
  columnKey: TableKey;
  order: SortOrder;
  column: ColumnType<T>;
  multiple?: number;
}

function getCompare<T>(col: ColumnType<T>): CompareFn<T> | null {
  if (typeof col.sorter === "function") return col.sorter;
  if (isObject(col.sorter) && col.sorter?.compare) return col.sorter.compare;
  return null;
}

function getMultiple<T>(col: ColumnType<T>): number | undefined {
  if (typeof col.sorter === "object" && col.sorter !== null && col.sorter.multiple !== undefined) {
    return col.sorter.multiple;
  }
  return undefined;
}

export function getNextSortOrder(
  sortDirections: SortOrder[] | undefined,
  currentOrder: SortOrder
): SortOrder {
  const dirs = sortDirections ?? ["ascend", "descend"];
  const cycle: SortOrder[] = dirs.includes(null) ? dirs : [...dirs, null];
  if (cycle.length === 0) return null;
  const nextIdx = (cycle.indexOf(currentOrder) + 1) % cycle.length;
  return cycle[nextIdx];
}

function compareMultiplePriority<T>(a: SortState<T>, b: SortState<T>): number {
  const am = a.multiple;
  const bm = b.multiple;
  if (am === bm) return 0;
  if (am === undefined) return 1;
  if (bm === undefined) return -1;
  return bm - am;
}

function toSorterResult<T>(s: SortState<T>): SorterResult<T> {
  return {
    column: s.column,
    order: s.order,
    field: s.column.dataIndex,
    columnKey: s.columnKey,
  };
}

function formatSorterResult<T>(
  states: SortState<T>[],
  triggerCol?: ColumnType<T>
): SorterResult<T> | SorterResult<T>[] {
  if (states.length > 1) {
    return states.map(toSorterResult);
  }
  if (states.length === 1) {
    return toSorterResult(states[0]);
  }
  if (triggerCol) {
    return {
      column: triggerCol,
      order: null,
      field: triggerCol.dataIndex,
      columnKey: getColumnKey(triggerCol),
    };
  }
  return {};
}

export function useTableSorter<T>(
  getLeafColumns: () => ColumnType<T>[],
  getGlobalDirs: () => SortOrder[] | undefined
) {
  const [innerStates, setInnerStates] = createSignal<SortState<T>[]>(
    untrack(() => {
      const init: SortState<T>[] = [];
      for (const col of getLeafColumns()) {
        if (col.sortOrder === undefined && col.defaultSortOrder) {
          init.push({
            columnKey: getColumnKey(col),
            order: col.defaultSortOrder,
            column: col,
            multiple: getMultiple(col),
          });
        }
      }
      return init;
    })
  );

  const activeStates = createMemo<SortState<T>[]>(() => {
    const cols = getLeafColumns();
    const colByKey = new Map<TableKey, ColumnType<T>>();
    const controlledKeys = new Set<TableKey>();
    const merged: SortState<T>[] = [];

    for (let i = 0; i < cols.length; i++) {
      const col = cols[i];
      const key = getColumnKey(col);
      colByKey.set(key, col);
      if (col.sortOrder !== undefined) {
        controlledKeys.add(key);
        if (col.sortOrder !== null) {
          merged.push({
            columnKey: key,
            order: col.sortOrder,
            column: col,
            multiple: getMultiple(col),
          });
        }
      }
    }

    const inner = innerStates();
    for (let i = 0; i < inner.length; i++) {
      const s = inner[i];
      if (controlledKeys.has(s.columnKey) || !s.order) continue;
      const latestCol = colByKey.get(s.columnKey);
      if (!latestCol) continue;
      merged.push({
        columnKey: s.columnKey,
        order: s.order,
        column: latestCol,
        multiple: getMultiple(latestCol),
      });
    }

    return merged.length > 1 ? merged.toSorted(compareMultiplePriority) : merged;
  });

  const activeOrderMap = createMemo(() => {
    const map = new Map<TableKey, SortOrder>();
    for (const s of activeStates()) {
      map.set(s.columnKey, s.order);
    }
    return map;
  });

  const getOrder = (col: ColumnType<T>): SortOrder => {
    return activeOrderMap().get(getColumnKey(col)) ?? null;
  };

  const toggleSort = (col: ColumnType<T>): SorterResult<T> | SorterResult<T>[] => {
    const current = getOrder(col);
    const nextOrder = getNextSortOrder(col.sortDirections ?? getGlobalDirs(), current);
    const key = getColumnKey(col);
    const mult = getMultiple(col);

    let nextList: SortState<T>[];
    if (mult !== undefined) {
      const filtered = activeStates().filter(
        (s) => s.multiple !== undefined && s.columnKey !== key
      );
      if (nextOrder) {
        filtered.push({ columnKey: key, order: nextOrder, column: col, multiple: mult });
      }
      nextList = filtered.length > 1 ? filtered.toSorted(compareMultiplePriority) : filtered;
    } else {
      nextList = nextOrder ? [{ columnKey: key, order: nextOrder, column: col }] : [];
    }

    setInnerStates(nextList.filter((s) => s.column.sortOrder === undefined));

    return formatSorterResult(nextList, col);
  };

  const sortData = (data: T[]): T[] => {
    const states = activeStates();
    if (states.length === 0) return data;
    const comparators: Array<{ cmp: CompareFn<T>; order: Exclude<SortOrder, null> }> = [];
    for (const s of states) {
      const cmp = getCompare(s.column);
      if (cmp && s.order) comparators.push({ cmp, order: s.order });
    }
    if (comparators.length === 0) return data;
    return data.toSorted((a, b) => {
      for (const { cmp, order } of comparators) {
        const diff = cmp(a, b, order);
        if (diff !== 0) {
          return order === "ascend" ? diff : -diff;
        }
      }
      return 0;
    });
  };

  const getSorterResult = (): SorterResult<T> | SorterResult<T>[] => {
    return formatSorterResult(activeStates());
  };

  return { getOrder, toggleSort, sortData, getSorterResult };
}
