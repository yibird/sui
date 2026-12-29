import type { JSX } from "@solidjs/web";
import { isArray, isFiniteNumber, isNumber, isString } from "_utils/index";
import { fixedStyle } from "./helpers";
import type { ColumnGroupType, ColumnsType, ColumnType, TableKey } from "./types";
import { getColumnKey } from "./types";

export interface HeaderCell<T> {
  column: ColumnType<T> | ColumnGroupType<T>;
  key: TableKey;
  colSpan: number;
  rowSpan: number;
  fixedLeft?: number;
  fixedRight?: number;
  isLastFixedLeft?: boolean;
  isFirstFixedRight?: boolean;
  fixedStyle?: JSX.CSSProperties;
}

export interface LeafColumnInfo<T> {
  column: ColumnType<T>;
  key: TableKey;
  fixedLeft?: number;
  fixedRight?: number;
  isLastFixedLeft?: boolean;
  isFirstFixedRight?: boolean;
  fixedStyle?: JSX.CSSProperties;
}

function isGroup<T>(col: ColumnType<T> | ColumnGroupType<T>): col is ColumnGroupType<T> {
  return isArray((col as ColumnGroupType<T>).children);
}

function filterHidden<T>(cols: ColumnsType<T>): ColumnsType<T> {
  const out: ColumnsType<T> = [];
  for (const col of cols) {
    if (col.hidden) continue;
    if (isGroup(col)) {
      const kids = filterHidden(col.children);
      if (kids.length > 0) out.push({ ...col, children: kids });
    } else {
      out.push(col);
    }
  }
  return out;
}

function getMaxDepth<T>(cols: ColumnsType<T>): number {
  let max = 1;
  for (const col of cols) {
    if (isGroup(col) && col.children.length > 0) {
      max = Math.max(max, 1 + getMaxDepth(col.children));
    }
  }
  return max;
}

function countLeaves<T>(col: ColumnType<T> | ColumnGroupType<T>): number {
  if (!isGroup(col) || col.children.length === 0) return 1;
  return col.children.reduce((sum, c) => sum + countLeaves(c), 0);
}

function parseWidth(w: number | string | undefined): number {
  if (isNumber(w)) return w;
  if (isString(w)) {
    const n = parseFloat(w);
    if (isFiniteNumber(n)) return n;
  }
  return 120;
}

export function normalizeFixedSide(fixed: ColumnType["fixed"]): "left" | "right" | undefined {
  if (fixed === true || fixed === "left" || fixed === "start") return "left";
  if (fixed === "right" || fixed === "end") return "right";
  return undefined;
}

export function buildTableColumns<T>(
  rawColumns: ColumnsType<T>,
  leadingLeftOffset = 0
): {
  headerRows: HeaderCell<T>[][];
  leafColumns: LeafColumnInfo<T>[];
} {
  const visible = filterHidden(rawColumns);
  const maxDepth = getMaxDepth(visible);
  const headerRows: HeaderCell<T>[][] = Array.from({ length: maxDepth }, () => []);
  const leafList: ColumnType<T>[] = [];

  const fill = (cols: ColumnsType<T>, depth: number) => {
    for (let i = 0; i < cols.length; i++) {
      const col = cols[i];
      if (isGroup(col) && col.children.length > 0) {
        headerRows[depth].push({
          column: col,
          key: getColumnKey(col, i),
          colSpan: col.colSpan ?? countLeaves(col),
          rowSpan: 1,
        });
        fill(col.children, depth + 1);
      } else {
        headerRows[depth].push({
          column: col,
          key: getColumnKey(col, leafList.length),
          colSpan: col.colSpan ?? 1,
          rowSpan: maxDepth - depth,
        });
        leafList.push(col);
      }
    }
  };

  fill(visible, 0);

  // Compute sticky left/right offsets
  const leafColumns: LeafColumnInfo<T>[] = leafList.map((col, idx) => ({
    column: col,
    key: getColumnKey(col, idx),
  }));

  let leftOffset = leadingLeftOffset;
  let lastLeftIdx = -1;
  for (let i = 0; i < leafColumns.length; i++) {
    if (normalizeFixedSide(leafColumns[i].column.fixed) === "left") {
      leafColumns[i].fixedLeft = leftOffset;
      leftOffset += parseWidth(leafColumns[i].column.width);
      lastLeftIdx = i;
    }
  }
  if (lastLeftIdx >= 0) leafColumns[lastLeftIdx].isLastFixedLeft = true;

  let rightOffset = 0;
  let firstRightIdx = -1;
  for (let i = leafColumns.length - 1; i >= 0; i--) {
    if (normalizeFixedSide(leafColumns[i].column.fixed) === "right") {
      leafColumns[i].fixedRight = rightOffset;
      rightOffset += parseWidth(leafColumns[i].column.width);
      firstRightIdx = i;
    }
  }
  if (firstRightIdx >= 0) leafColumns[firstRightIdx].isFirstFixedRight = true;

  // Map fixed offsets back to single-row header cells AND grouped header parents
  const leafByKey = new Map(leafColumns.map((l) => [l.key, l]));
  const applyGroupFixed = (cell: HeaderCell<T>) => {
    const info = leafByKey.get(cell.key);
    if (info) {
      cell.fixedLeft = info.fixedLeft;
      cell.fixedRight = info.fixedRight;
      cell.isLastFixedLeft = info.isLastFixedLeft;
      cell.isFirstFixedRight = info.isFirstFixedRight;
      return;
    }
    if (isGroup(cell.column) && cell.column.children.length > 0) {
      const firstLeaf = (c: ColumnType<T> | ColumnGroupType<T>): ColumnType<T> =>
        isGroup(c) && c.children.length > 0 ? firstLeaf(c.children[0]) : (c as ColumnType<T>);
      const lastLeaf = (c: ColumnType<T> | ColumnGroupType<T>): ColumnType<T> =>
        isGroup(c) && c.children.length > 0
          ? lastLeaf(c.children[c.children.length - 1])
          : (c as ColumnType<T>);
      const fl = leafByKey.get(getColumnKey(firstLeaf(cell.column)));
      const ll = leafByKey.get(getColumnKey(lastLeaf(cell.column)));
      if (fl?.fixedLeft !== undefined && ll?.fixedLeft !== undefined) {
        cell.fixedLeft = fl.fixedLeft;
        cell.isLastFixedLeft = ll.isLastFixedLeft;
      }
      if (fl?.fixedRight !== undefined && ll?.fixedRight !== undefined) {
        cell.fixedRight = ll.fixedRight;
        cell.isFirstFixedRight = fl.isFirstFixedRight;
      }
    }
  };
  for (let i = 0; i < leafColumns.length; i++) {
    leafColumns[i].fixedStyle = fixedStyle(leafColumns[i]);
  }
  for (const row of headerRows) {
    for (const cell of row) {
      applyGroupFixed(cell);
      cell.fixedStyle = fixedStyle(cell);
    }
  }

  return { headerRows, leafColumns };
}
