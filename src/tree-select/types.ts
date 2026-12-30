import type { JSX } from "@solidjs/web";
import type { CheckedStrategy, SemanticProps, TreeFieldNames, TreeKey } from "_utils/index";
import type { InputStatus } from "../form/useFormItem";
import type { SizeType, VariantType } from "../config-provider/types";
import type { PopupPlacement } from "../_internal/types";
import type { DataNode } from "../tree/types";

export type TreeSelectSlots =
  | "root"
  | "prefix"
  | "input"
  | "suffix"
  | "content"
  | "placeholder"
  | "item"
  | "itemContent"
  | "itemRemove";

export interface TreeSelectAllowClearConfig {
  clearIcon?: JSX.Element;
  disabled?: boolean;
  label?: string;
  tabIndex?: number;
}

export interface TreeSelectSearchConfig {
  autoClearSearchValue?: boolean;
  filterTreeNode?: boolean | ((inputValue: string, treeNode: DataNode) => boolean);
  searchValue?: string;
  treeNodeFilterProp?: string;
  onSearch?: (value: string) => void;
}

export interface TreeSelectRef {
  focus: () => void;
  blur: () => void;
}

export interface TreeSelectLabeledValue {
  value: TreeKey;
  label?: JSX.Element;
}

export interface TreeSelectChangeExtra {
  triggerValue?: TreeKey;
  triggerNode?: DataNode;
  selected?: boolean;
  checked?: boolean;
  clear?: boolean;
  allCheckedNodes?: DataNode[];
}

export type TreeSelectValue =
  | TreeKey
  | TreeKey[]
  | TreeSelectLabeledValue
  | TreeSelectLabeledValue[];

export interface TreeSelectNode extends Omit<DataNode, "key" | "children"> {
  key?: TreeKey;
  value?: TreeKey;
  title?: JSX.Element;
  label?: JSX.Element;
  disabled?: boolean;
  disableCheckbox?: boolean;
  checkable?: boolean;
  selectable?: boolean;
  isLeaf?: boolean;
  children?: TreeSelectNode[];
  [key: string]: unknown;
}

export interface TreeSelectProps extends SemanticProps<
  TreeSelectSlots,
  TreeSelectProps,
  { popup?: string | { root?: string; item?: string; itemTitle?: string; itemSwitcher?: string } },
  {
    popup?:
      | JSX.CSSProperties
      | {
          root?: JSX.CSSProperties;
          item?: JSX.CSSProperties;
          itemTitle?: JSX.CSSProperties;
          itemSwitcher?: JSX.CSSProperties;
        };
  }
> {
  id?: string;
  ref?: TreeSelectRef | ((instance: TreeSelectRef) => void);
  treeData?: TreeSelectNode[];
  treeDataSimpleMode?: boolean | { id?: string; pId?: string; rootPId?: TreeKey | null };
  fieldNames?: TreeFieldNames & { value?: string; label?: string };
  value?: TreeSelectValue;
  defaultValue?: TreeSelectValue;
  labelInValue?: boolean;
  multiple?: boolean;
  treeCheckable?: boolean;
  treeCheckStrictly?: boolean;
  showCheckedStrategy?: CheckedStrategy;
  treeDefaultExpandAll?: boolean;
  treeDefaultExpandedKeys?: TreeKey[];
  treeExpandedKeys?: TreeKey[];
  treeLoadedKeys?: TreeKey[];
  treeExpandAction?: false | "click" | "doubleClick";
  treeLine?: boolean | { showLeafIcon?: boolean };
  treeIcon?: boolean;
  treeTitleRender?: (nodeData: DataNode) => JSX.Element;
  treeNodeFilterProp?: string;
  treeNodeLabelProp?: string;
  filterTreeNode?: boolean | ((inputValue: string, treeNode: DataNode) => boolean);
  showSearch?: boolean | TreeSelectSearchConfig;
  autoClearSearchValue?: boolean;
  searchValue?: string;
  placeholder?: JSX.Element;
  notFoundContent?: JSX.Element;
  allowClear?: boolean | TreeSelectAllowClearConfig;
  clearIcon?: JSX.Element;
  showArrow?: boolean;
  bordered?: boolean;
  size?: SizeType;
  variant?: VariantType;
  status?: InputStatus;
  disabled?: boolean;
  tabIndex?: number;
  maxCount?: number;
  maxTagCount?: number | "responsive";
  maxTagPlaceholder?: JSX.Element | ((omittedValues: DataNode[]) => JSX.Element);
  maxTagTextLength?: number;
  listHeight?: number;
  virtual?: boolean;
  popupMatchSelectWidth?: boolean | number;
  placement?: PopupPlacement;
  prefix?: JSX.Element;
  suffix?:
    | JSX.Element
    | ((info: {
        open: boolean;
        searchValue: string;
        focused: boolean;
        showSearch?: boolean;
        loading?: boolean;
      }) => JSX.Element);
  suffixIcon?: JSX.Element;
  switcherIcon?: JSX.Element | ((props: { expanded: boolean }) => JSX.Element);
  tagRender?: (props: {
    label: JSX.Element;
    value: TreeKey;
    closable: boolean;
    onClose: () => void;
  }) => JSX.Element;
  popupRender?: (menu: JSX.Element) => JSX.Element;
  dropdownRender?: (menu: JSX.Element) => JSX.Element;
  getPopupContainer?: (triggerNode?: HTMLElement) => HTMLElement;
  open?: boolean;
  defaultOpen?: boolean;
  loadData?: (node: DataNode) => Promise<void>;
  onChange?: (
    value: TreeSelectValue | undefined,
    labelList?: JSX.Element[],
    extra?: TreeSelectChangeExtra
  ) => void;
  onSelect?: (value: TreeKey, node: DataNode) => void;
  onSearch?: (value: string) => void;
  onClear?: () => void;
  onPopupScroll?: (e: Event) => void;
  onTreeExpand?: (expandedKeys: TreeKey[]) => void;
  onOpenChange?: (open: boolean) => void;
}
