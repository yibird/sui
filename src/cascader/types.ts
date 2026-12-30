import type { JSX } from "@solidjs/web";
import type { SemanticProps } from "_utils/index";
import type { InputStatus } from "../form/useFormItem";
import type { SizeType, VariantType } from "../config-provider/types";
import type { PopupPlacement } from "../_internal/types";

export type CascaderSlots =
  | "root"
  | "prefix"
  | "suffix"
  | "input"
  | "placeholder"
  | "content"
  | "item"
  | "itemContent"
  | "itemRemove"
  | "clear"
  | "column"
  | "option";
export type CascaderValue = Array<string | number>;

export interface CascaderOption {
  value?: string | number;
  label?: JSX.Element;
  disabled?: boolean;
  disableCheckbox?: boolean;
  isLeaf?: boolean;
  loading?: boolean;
  children?: CascaderOption[];
  [key: string]: unknown;
}

export interface CascaderFieldNames {
  label?: string;
  value?: string;
  children?: string;
}

export type CascaderCheckedStrategy = "SHOW_PARENT" | "SHOW_CHILD";

export interface CascaderAllowClearConfig {
  clearIcon?: JSX.Element;
  disabled?: boolean;
  label?: string;
  tabIndex?: number;
}

export interface CascaderSearchConfig {
  autoClearSearchValue?: boolean;
  filter?: (inputValue: string, path: CascaderOption[]) => boolean;
  limit?: number | false;
  matchInputWidth?: boolean;
  render?: (inputValue: string, path: CascaderOption[]) => JSX.Element;
  sort?: (a: CascaderOption[], b: CascaderOption[], inputValue: string) => number;
  searchValue?: string;
  onSearch?: (value: string) => void;
  searchIcon?: JSX.Element;
}

export interface CascaderRef {
  focus: () => void;
  blur: () => void;
}

export interface CascaderProps extends SemanticProps<
  CascaderSlots,
  CascaderProps,
  { popup?: string | { root?: string; list?: string; listItem?: string } },
  {
    popup?:
      | JSX.CSSProperties
      | { root?: JSX.CSSProperties; list?: JSX.CSSProperties; listItem?: JSX.CSSProperties };
  }
> {
  id?: string;
  ref?: CascaderRef | ((instance: CascaderRef) => void);
  options?: CascaderOption[];
  fieldNames?: CascaderFieldNames;
  value?: CascaderValue | CascaderValue[];
  defaultValue?: CascaderValue | CascaderValue[];
  multiple?: boolean;
  showCheckedStrategy?: CascaderCheckedStrategy;
  expandTrigger?: "click" | "hover";
  changeOnSelect?: boolean;
  showSearch?: boolean | CascaderSearchConfig;
  autoClearSearchValue?: boolean;
  searchValue?: string;
  allowClear?: boolean | CascaderAllowClearConfig;
  clearIcon?: JSX.Element;
  loadingIcon?: JSX.Element;
  notFoundContent?: JSX.Element;
  placeholder?: JSX.Element;
  size?: SizeType;
  variant?: VariantType;
  status?: InputStatus;
  disabled?: boolean;
  tabIndex?: number;
  maxTagCount?: number | "responsive";
  maxTagPlaceholder?: JSX.Element | ((omittedValues: CascaderOption[]) => JSX.Element);
  maxTagTextLength?: number;
  maxCount?: number;
  placement?: PopupPlacement;
  getPopupContainer?: (triggerNode?: HTMLElement) => HTMLElement;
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
  removeIcon?: JSX.Element;
  expandIcon?: JSX.Element;
  optionRender?: (option: CascaderOption) => JSX.Element;
  tagRender?: (props: {
    label: JSX.Element;
    value: string;
    closable: boolean;
    onClose: () => void;
  }) => JSX.Element;
  popupRender?: (menus: JSX.Element) => JSX.Element;
  dropdownRender?: (menus: JSX.Element) => JSX.Element;
  open?: boolean;
  defaultOpen?: boolean;
  displayRender?: (labels: JSX.Element[], selectedOptions?: CascaderOption[]) => JSX.Element;
  loadData?: (selectedOptions: CascaderOption[]) => void;
  children?: JSX.Element;
  onChange?: (value: unknown, selectedOptions?: CascaderOption[] | CascaderOption[][]) => void;
  onClear?: () => void;
  onSearch?: (value: string) => void;
  onOpenChange?: (open: boolean) => void;
}
