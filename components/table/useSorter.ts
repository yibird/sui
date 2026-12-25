import { createMemo, createSignal, untrack } from "solid-js";
import type { ColumnType, CompareFn, SorterResult, SortOrder, TableKey } from "./types";
import { getColumnKey, getRecordValue } from "./types";

export interface SortState<T> {
  columnKey: TableKey;
  order: SortOrder;
  column: ColumnType<T>;
  multiple?: number;
}

function getCompare<T>(col: ColumnType<T>): CompareFn<T> | null {
  if (typeof col.sorter === "function") return col.sorter;
  if (typeof col.sorter === "object" && col.sorter?.compare) return col.sorter.compare;
  if (col.sorter === true) {
    return (a, b) => {
      const av = getRecordValue(a, col.dataIndex);
      const bv = getRecordValue(b, col.dataIndex);
      if (typeof av === "number" && typeof bv === "number") return av - bv;
      return String(av ?? "").localeCompare(String(bv ?? ""));
    };
  }
  return null;
}

function getMultiple<T>(col: ColumnType<T>): number | undefined {
  if (typeof col.sorter === "object" && col.sorter?.multiple !== undefined) {
    return col.sorter.multiple;
  }
  return undefined;
}

export function useTableSorter<T>(
  getLeafColumns: () => ColumnType<T>[],
  getGlobalDirs: () => SortOrder[] | undefined
) {
  const [innerStates, setInnerStates] = createSignal<SortState<T>[]>(
    untrack(() => {
      const init: SortState<T>[] = [];
      for (const col of getLeafColumns()) {
        if (col.defaultSortOrder) {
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
    const controlled = cols.filter((c) => c.sortOrder !== undefined);
    if (controlled.length > 0) {
      return controlled
        .filter((c) => c.sortOrder !== null)
        .map((c) => ({
          columnKey: getColumnKey(c),
          order: c.sortOrder!,
          column: c,
          multiple: getMultiple(c),
        }));
    }
    return innerStates();
  });

  const getOrder = (col: ColumnType<T>): SortOrder => {
    const key = getColumnKey(col);
    return activeStates().find((s) => s.columnKey === key)?.order ?? null;
  };

  const toggleSort = (col: ColumnType<T>): SorterResult<T> | SorterResult<T>[] => {
    const dirs = col.sortDirections ?? getGlobalDirs() ?? ["ascend", "descend"];
    const cycle: SortOrder[] = [...dirs, null];
    const current = getOrder(col);
    const nextIdx = (cycle.indexOf(current) + 1) % cycle.length;
    const nextOrder = cycle[nextIdx];
    const key = getColumnKey(col);
    const mult = getMultiple(col);

    let nextList: SortState<T>[];
    if (mult !== undefined) {
      const filtered = activeStates().filter((s) => s.columnKey !== key);
      if (nextOrder) {
        filtered.push({ columnKey: key, order: nextOrder, column: col, multiple: mult });
      }
      filtered.sort((a, b) => (b.multiple ?? 0) - (a.multiple ?? 0));
      nextList = filtered;
    } else {
      nextList = nextOrder ? [{ columnKey: key, order: nextOrder, column: col }] : [];
    }

    if (col.sortOrder === undefined) {
      setInnerStates(nextList);
    }

    if (mult !== undefined) {
      return nextList.map((s) => ({
        column: s.column,
        order: s.order,
        field: s.column.dataIndex,
        columnKey: s.columnKey,
      }));
    }
    return {
      column: col,
      order: nextOrder,
      field: col.dataIndex,
      columnKey: key,
    };
  };

  const sortData = (data: T[]): T[] => {
    const states = activeStates();
    if (states.length === 0) return data;
    const sorted = [...data];
    const ordered = [...states].sort((a, b) => (b.multiple ?? 0) - (a.multiple ?? 0));
    sorted.sort((a, b) => {
      for (const s of ordered) {
        const cmp = getCompare(s.column);
        if (!cmp || !s.order) continue;
        const diff = cmp(a, b, s.order);
        if (diff !== 0) {
          return s.order === "ascend" ? diff : -diff;
        }
      }
      return 0;
    });
    return sorted;
  };

  const getSorterResult = (): SorterResult<T> | SorterResult<T>[] => {
    const states = activeStates();
    if (states.length > 1) {
      return states.map((s) => ({
        column: s.column,
        order: s.order,
        field: s.column.dataIndex,
        columnKey: s.columnKey,
      }));
    }
    const first = states[0];
    return first
      ? {
          column: first.column,
          order: first.order,
          field: first.column.dataIndex,
          columnKey: first.columnKey,
        }
      : {};
  };

  return { getOrder, toggleSort, sortData, getSorterResult };
}
