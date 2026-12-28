import type { JSX } from "@solidjs/web";
import type { SemanticProps } from "_utils/index";
import type { InputStatus } from "../form/useFormItem";

export type TransferSlots =
  | "root"
  | "section"
  | "header"
  | "title"
  | "body"
  | "list"
  | "item"
  | "itemIcon"
  | "itemContent"
  | "footer"
  | "actions"
  | "source"
  | "target";
export type TransferDirection = "left" | "right";

export interface TransferItem {
  key?: string;
  title?: string;
  description?: string;
  disabled?: boolean;
  [key: string]: unknown;
}

export interface TransferRenderResult {
  label: JSX.Element;
  value: string;
}

export interface TransferLocale {
  titles?: [string, string];
  notFoundContent?: JSX.Element;
  searchPlaceholder?: string;
  itemUnit?: string;
  itemsUnit?: string;
  remove?: string;
  selectAll?: string;
  selectCurrent?: string;
  selectInvert?: string;
  removeAll?: string;
  removeCurrent?: string;
}

export interface TransferListBodyProps<T extends TransferItem = TransferItem> {
  direction: TransferDirection;
  disabled?: boolean;
  filteredItems: T[];
  selectedKeys: string[];
  onItemSelect: (key: string, selected: boolean) => void;
  onItemSelectAll: (keys: string[], selected: boolean | "replace") => void;
}

export type TransferSearchConfig = {
  placeholder?: string;
  defaultValue?: string;
};

export type SelectAllLabel =
  | JSX.Element
  | ((info: { selectedCount: number; totalCount: number }) => JSX.Element);

export interface TransferProps<T extends TransferItem = TransferItem> extends SemanticProps<
  TransferSlots,
  TransferProps<T>
> {
  dataSource: T[];
  targetKeys?: string[];
  selectedKeys?: string[];
  titles?: [JSX.Element, JSX.Element];
  operations?: [string, string];
  actions?: JSX.Element[];
  rowKey?: (record: T) => string;
  locale?: Partial<TransferLocale>;
  selectAllLabels?: SelectAllLabel[];
  showSearch?: boolean | TransferSearchConfig;
  showSelectAll?: boolean;
  selectionsIcon?: JSX.Element;
  status?: InputStatus;
  listStyle?: JSX.CSSProperties | ((style: { direction: TransferDirection }) => JSX.CSSProperties);
  oneWay?: boolean;
  disabled?: boolean;
  pagination?:
    | boolean
    | {
        pageSize?: number;
        simple?: boolean;
        showSizeChanger?: boolean;
        showLessItems?: boolean;
      };
  render?: (item: T) => JSX.Element | TransferRenderResult;
  filterOption?: (inputValue: string, item: T, direction: TransferDirection) => boolean;
  footer?: (props: { direction: TransferDirection }) => JSX.Element;
  children?: (props: TransferListBodyProps<T>) => JSX.Element;
  onChange?: (targetKeys: string[], direction: TransferDirection, moveKeys: string[]) => void;
  onSelectChange?: (sourceSelectedKeys: string[], targetSelectedKeys: string[]) => void;
  onSearch?: (direction: TransferDirection, value: string) => void;
  onScroll?: (direction: TransferDirection, e: Event) => void;
}
