import type { JSX } from "@solidjs/web";
import type { SemanticProps } from "_utils/index";
import type { PaginationProps } from "../pagination";

export type TableSlots =
  | "root"
  | "title"
  | "header"
  | "body"
  | "row"
  | "cell"
  | "footer"
  | "pagination";

export type TableKey = string | number;
export type SortOrder = "ascend" | "descend" | null;
export type FilterValue = Array<TableKey | boolean> | null;
export type AlignType = "left" | "center" | "right" | "start" | "end";
export type FixedType = "left" | "right" | "start" | "end" | boolean;

export const SELECTION_ALL = "SELECT_ALL" as const;
export const SELECTION_INVERT = "SELECT_INVERT" as const;
export const SELECTION_NONE = "SELECT_NONE" as const;
export const EXPAND_COLUMN = { __suiType: "EXPAND_COLUMN" } as const;
export const SELECTION_COLUMN = { __suiType: "SELECTION_COLUMN" } as const;

export interface ColumnFilterItem {
  text: JSX.Element;
  value: TableKey | boolean;
  children?: ColumnFilterItem[];
}

export interface RenderedCell {
  children?: JSX.Element;
  props?: {
    colSpan?: number;
    rowSpan?: number;
    class?: string;
    style?: JSX.CSSProperties;
  };
}

export type CompareFn<T> = (a: T, b: T, sortOrder?: SortOrder) => number;

export interface ColumnType<T = Record<string, unknown>> {
  key?: TableKey;
  title?: JSX.Element | ((props: { sortOrder?: SortOrder }) => JSX.Element);
  dataIndex?: string | string[];
  width?: number | string;
  minWidth?: number;
  align?: AlignType;
  fixed?: FixedType;
  ellipsis?: boolean | { showTitle?: boolean };
  hidden?: boolean;
  colSpan?: number;
  class?: string;
  render?: (value: unknown, record: T, index: number) => JSX.Element | RenderedCell;
  // Sorting
  sorter?: boolean | CompareFn<T> | { compare?: CompareFn<T>; multiple?: number };
  sortOrder?: SortOrder;
  defaultSortOrder?: SortOrder;
  sortDirections?: SortOrder[];
  showSorterTooltip?: boolean | { title?: JSX.Element };
  // Filtering
  filters?: ColumnFilterItem[];
  filteredValue?: FilterValue;
  defaultFilteredValue?: FilterValue;
  filterMultiple?: boolean;
  filterMode?: "menu" | "tree";
  filterSearch?: boolean;
  filterDropdown?: (props: {
    selectedKeys: Array<TableKey | boolean>;
    setSelectedKeys: (keys: Array<TableKey | boolean>) => void;
    confirm: () => void;
    clearFilters: () => void;
    close: () => void;
  }) => JSX.Element;
  onFilter?: (value: TableKey | boolean, record: T) => boolean;
  // Events
  onCell?: (record: T, index: number) => Record<string, unknown>;
  onHeaderCell?: (column: ColumnType<T>) => Record<string, unknown>;
}

export interface ColumnGroupType<T = Record<string, unknown>> extends Omit<
  ColumnType<T>,
  "dataIndex"
> {
  children: ColumnsType<T>;
}

export type ColumnsType<T = Record<string, unknown>> = Array<ColumnType<T> | ColumnGroupType<T>>;

export interface SorterResult<T = Record<string, unknown>> {
  column?: ColumnType<T>;
  order?: SortOrder;
  field?: string | string[];
  columnKey?: TableKey;
}

export interface SelectionItem {
  key: string;
  text: JSX.Element;
  onSelect?: (changeableRowKeys: TableKey[]) => void;
}

export interface TableRowSelection<T = Record<string, unknown>> {
  type?: "checkbox" | "radio";
  selectedRowKeys?: TableKey[];
  defaultSelectedRowKeys?: TableKey[];
  preserveSelectedRowKeys?: boolean;
  fixed?: FixedType;
  columnWidth?: number | string;
  columnTitle?: JSX.Element;
  hideSelectAll?: boolean;
  checkStrictly?: boolean;
  selections?:
    | boolean
    | Array<typeof SELECTION_ALL | typeof SELECTION_INVERT | typeof SELECTION_NONE | SelectionItem>;
  getCheckboxProps?: (record: T) => { disabled?: boolean; name?: string };
  onChange?: (selectedRowKeys: TableKey[], selectedRows: T[]) => void;
  onSelect?: (record: T, selected: boolean, selectedRows: T[], nativeEvent: Event) => void;
  onSelectAll?: (selected: boolean, selectedRows: T[], changeRows: T[]) => void;
}

export interface ExpandableConfig<T = Record<string, unknown>> {
  expandedRowKeys?: TableKey[];
  defaultExpandedRowKeys?: TableKey[];
  defaultExpandAllRows?: boolean;
  expandRowByClick?: boolean;
  childrenColumnName?: string;
  indentSize?: number;
  columnWidth?: number | string;
  fixed?: FixedType;
  rowExpandable?: (record: T) => boolean;
  expandedRowRender?: (record: T, index: number, indent: number, expanded: boolean) => JSX.Element;
  expandIcon?: (props: {
    expanded: boolean;
    onExpand: (record: T, e: MouseEvent) => void;
    record: T;
    expandable: boolean;
  }) => JSX.Element;
  onExpand?: (expanded: boolean, record: T) => void;
  onExpandedRowsChange?: (expandedKeys: TableKey[]) => void;
}

export interface TablePaginationConfig extends PaginationProps {
  position?: Array<
    "topLeft" | "topCenter" | "topRight" | "bottomLeft" | "bottomCenter" | "bottomRight"
  >;
}

export interface TableCurrentDataSource<T = Record<string, unknown>> {
  currentDataSource: T[];
  action: "paginate" | "sort" | "filter";
}

export interface TableProps<T = Record<string, unknown>> extends SemanticProps<TableSlots> {
  prefixCls?: string;
  dataSource?: T[];
  columns?: ColumnsType<T>;
  rowKey?: string | ((record: T, index?: number) => TableKey);
  bordered?: boolean;
  loading?: boolean;
  size?: "large" | "middle" | "small";
  tableLayout?: "auto" | "fixed";
  showHeader?: boolean;
  pagination?: false | TablePaginationConfig;
  rowSelection?: TableRowSelection<T>;
  expandable?: ExpandableConfig<T>;
  scroll?: { x?: number | string | true; y?: number | string; scrollToFirstRowOnChange?: boolean };
  sticky?: boolean | { offsetHeader?: number };
  virtual?: boolean;
  rowHeight?: number;
  sortDirections?: SortOrder[];
  showSorterTooltip?: boolean | { title?: JSX.Element };
  title?: (data: T[]) => JSX.Element;
  footer?: (data: T[]) => JSX.Element;
  summary?: (data: T[]) => JSX.Element;
  locale?: { emptyText?: JSX.Element };
  rowClassName?: string | ((record: T, index: number) => string);
  onRow?: (
    record: T,
    index: number
  ) => {
    onClick?: (e: MouseEvent) => void;
    onDoubleClick?: (e: MouseEvent) => void;
    onContextMenu?: (e: MouseEvent) => void;
    onMouseEnter?: (e: MouseEvent) => void;
    onMouseLeave?: (e: MouseEvent) => void;
  };
  onHeaderRow?: (columns: ColumnType<T>[], index: number) => Record<string, unknown>;
  onChange?: (
    pagination: TablePaginationConfig,
    filters: Record<string, FilterValue>,
    sorter: SorterResult<T> | SorterResult<T>[],
    extra: TableCurrentDataSource<T>
  ) => void;
}

export function getRecordValue(record: unknown, dataIndex: string | string[] | undefined): unknown {
  if (!dataIndex || !record || typeof record !== "object") return undefined;
  const path = Array.isArray(dataIndex) ? dataIndex : [dataIndex];
  let cur: unknown = record;
  for (const seg of path) {
    if (cur === null || cur === undefined || typeof cur !== "object") return undefined;
    cur = (cur as Record<string, unknown>)[seg];
  }
  return cur;
}

export function getColumnKey<T>(col: ColumnType<T>, fallbackIdx?: number): TableKey {
  if (col.key !== undefined) return col.key;
  if (col.dataIndex !== undefined) {
    return Array.isArray(col.dataIndex) ? col.dataIndex.join(".") : col.dataIndex;
  }
  return fallbackIdx ?? "";
}

export function resolveRowKey<T>(
  record: T,
  rowKey: string | ((record: T, index?: number) => TableKey) | undefined,
  index: number
): TableKey {
  if (typeof rowKey === "function") return rowKey(record, index);
  const keyField = rowKey ?? "key";
  if (record && typeof record === "object" && keyField in (record as Record<string, unknown>)) {
    const val = (record as Record<string, unknown>)[keyField];
    if (val !== undefined && val !== null) return val as TableKey;
  }
  return index;
}
