import type { Component } from "solid-js";
import type { JSX } from "@solidjs/web";
import { isArray, isNullish, isObject, type SemanticProps } from "_utils/index";
import type { PaginationProps } from "../pagination";
import type { Breakpoint } from "_hooks/useBreakpoint";

export type TableSlots =
  | "root"
  | "title"
  | "header"
  | "body"
  | "row"
  | "cell"
  | "footer"
  | "pagination"
  | "section"
  | "content";

export interface TableNestedClasses {
  header?: string | { table?: string; wrapper?: string; row?: string; cell?: string };
  body?: string | { wrapper?: string; row?: string; cell?: string };
  pagination?: string | { root?: string; item?: string };
}

export interface TableNestedStyles {
  header?:
    | JSX.CSSProperties
    | {
        table?: JSX.CSSProperties;
        wrapper?: JSX.CSSProperties;
        row?: JSX.CSSProperties;
        cell?: JSX.CSSProperties;
      };
  body?:
    | JSX.CSSProperties
    | { wrapper?: JSX.CSSProperties; row?: JSX.CSSProperties; cell?: JSX.CSSProperties };
  pagination?: JSX.CSSProperties | { root?: JSX.CSSProperties; item?: JSX.CSSProperties };
}

export interface TableExpandIconComponentProps<T = Record<string, unknown>> {
  type: "row" | "all";
  prefixCls: string;
  record?: T;
  expanded: boolean;
  expandable: boolean;
  onClick: (e: MouseEvent) => void;
}

export interface TableComponents<T = Record<string, unknown>> {
  table?: Component<any>;
  header?: {
    table?: Component<any>;
    wrapper?: Component<any>;
    row?: Component<any>;
    cell?: Component<any>;
  };
  body?:
    | ((data: readonly T[], info: { scrollbarSize: number }) => JSX.Element)
    | {
        wrapper?: Component<any>;
        row?: Component<any>;
        cell?: Component<any>;
      };
  ExpandIcon?: Component<TableExpandIconComponentProps<T>>;
}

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
  responsive?: Breakpoint[];
  colSpan?: number;
  rowScope?: "row" | "col";
  class?: string;
  className?: string;
  render?: (value: unknown, record: T, index: number) => JSX.Element | RenderedCell;
  // Sorting
  sorter?: boolean | CompareFn<T> | { compare?: CompareFn<T>; multiple?: number };
  sortOrder?: SortOrder;
  defaultSortOrder?: SortOrder;
  sortDirections?: SortOrder[];
  sortIcon?: (props: { sortOrder: SortOrder }) => JSX.Element;
  showSorterTooltip?: boolean | { title?: JSX.Element };
  // Filtering
  filters?: ColumnFilterItem[];
  filtered?: boolean;
  filteredValue?: FilterValue;
  defaultFilteredValue?: FilterValue;
  filterMultiple?: boolean;
  filterMode?: "menu" | "tree";
  filterSearch?: boolean | ((input: string, record: ColumnFilterItem) => boolean);
  filterIcon?: JSX.Element | ((filtered: boolean) => JSX.Element);
  filterOnClose?: boolean;
  filterResetToDefaultFilteredValue?: boolean;
  filterDropdownProps?: {
    open?: boolean;
    onOpenChange?: (open: boolean) => void;
    placement?: "bottomLeft" | "bottomRight" | "topLeft" | "topRight";
    getPopupContainer?: (triggerNode?: HTMLElement) => HTMLElement;
    overlayClassName?: string;
    overlayStyle?: JSX.CSSProperties;
  };
  filterDropdown?: (props: {
    selectedKeys: Array<TableKey | boolean>;
    setSelectedKeys: (keys: Array<TableKey | boolean>) => void;
    confirm: (param?: { closeDropdown?: boolean }) => void;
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
  columnTitle?: JSX.Element | ((checkboxNode: JSX.Element) => JSX.Element);
  hideSelectAll?: boolean;
  checkStrictly?: boolean;
  selections?:
    | boolean
    | Array<typeof SELECTION_ALL | typeof SELECTION_INVERT | typeof SELECTION_NONE | SelectionItem>;
  getCheckboxProps?: (record: T) => { disabled?: boolean; name?: string };
  getTitleCheckboxProps?: () => { disabled?: boolean };
  renderCell?: (
    value: boolean,
    record: T,
    index: number,
    originNode: JSX.Element
  ) => JSX.Element | RenderedCell;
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
  columnTitle?: JSX.Element | ((props: { expandIcon: JSX.Element }) => JSX.Element);
  fixed?: FixedType;
  showExpandColumn?: boolean;
  showExpandAll?: boolean;
  expandedRowClassName?: string | ((record: T, index: number, indent: number) => string);
  rowExpandable?: (record: T) => boolean;
  expandedRowRender?: (record: T, index: number, indent: number, expanded: boolean) => JSX.Element;
  expandIcon?: (props: {
    expanded: boolean;
    onExpand: (record: T, e: MouseEvent) => void;
    record: T;
    expandable: boolean;
  }) => JSX.Element;
  onExpand?: (expanded: boolean, record: T) => void;
  onExpandAll?: (expanded: boolean) => void;
  onExpandedRowsChange?: (expandedKeys: TableKey[]) => void;
}

export type TablePaginationPlacement =
  | "topStart"
  | "topCenter"
  | "topEnd"
  | "bottomStart"
  | "bottomCenter"
  | "bottomEnd"
  | "none";

export interface TablePaginationConfig extends PaginationProps {
  placement?: TablePaginationPlacement[];
  position?: Array<
    "topLeft" | "topCenter" | "topRight" | "bottomLeft" | "bottomCenter" | "bottomRight" | "none"
  >;
}

export interface TableCurrentDataSource<T = Record<string, unknown>> {
  currentDataSource: T[];
  action: "paginate" | "sort" | "filter";
}

export interface TableProps<T = Record<string, unknown>> extends SemanticProps<
  Exclude<TableSlots, "header" | "body" | "pagination">,
  TableProps<T>,
  TableNestedClasses,
  TableNestedStyles
> {
  dataSource?: T[];
  columns?: ColumnsType<T>;
  rowKey?: string | ((record: T, index?: number) => TableKey);
  bordered?: boolean;
  loading?: boolean;
  rowHoverable?: boolean;
  size?: "large" | "middle" | "medium" | "small";
  tableLayout?: "auto" | "fixed";
  showHeader?: boolean;
  dropdownPrefixCls?: string;
  components?: TableComponents<T>;
  getPopupContainer?: (triggerNode?: HTMLElement) => HTMLElement;
  pagination?: false | TablePaginationConfig;
  rowSelection?: TableRowSelection<T>;
  expandable?: ExpandableConfig<T>;
  scroll?: { x?: number | string | true; y?: number | string; scrollToFirstRowOnChange?: boolean };
  sticky?:
    | boolean
    | { offsetHeader?: number; offsetScroll?: number; getContainer?: () => Window | HTMLElement };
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
  ) => JSX.HTMLAttributes<HTMLTableRowElement> & {
    onClick?: (e: MouseEvent) => void;
    onDoubleClick?: (e: MouseEvent) => void;
    onContextMenu?: (e: MouseEvent) => void;
    onMouseEnter?: (e: MouseEvent) => void;
    onMouseLeave?: (e: MouseEvent) => void;
    [key: string]: unknown;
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
  if (!dataIndex || !isObject(record)) return undefined;
  const path = Array.isArray(dataIndex) ? dataIndex : [dataIndex];
  let cur: unknown = record;
  for (const seg of path) {
    if (!isObject(cur)) return undefined;
    cur = (cur as Record<string, unknown>)[seg];
  }
  return cur;
}

export function getColumnKey<T>(col: ColumnType<T>, fallbackIdx?: number): TableKey {
  if (col.key !== undefined) return col.key;
  if (col.dataIndex !== undefined) {
    return isArray(col.dataIndex) ? col.dataIndex.join(".") : col.dataIndex;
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
  if (isObject(record) && keyField in (record as Record<string, unknown>)) {
    const val = (record as Record<string, unknown>)[keyField];
    if (!isNullish(val)) return val as TableKey;
  }
  return index;
}
