import type { JSX } from "@solidjs/web";
import type { SemanticProps } from "_utils/index";
import type { InputStatus } from "../form/useFormItem";
import type { SizeType, VariantType } from "../config-provider/types";
import type { PopupPlacement } from "../_internal/types";

export type SelectSlots =
  | "root"
  | "prefix"
  | "suffix"
  | "input"
  | "placeholder"
  | "content"
  | "item"
  | "itemContent"
  | "itemRemove"
  | "clear";
export type SelectValueRaw = string | number;

export interface LabeledValue {
  value: SelectValueRaw;
  label?: JSX.Element;
  disabled?: boolean;
}

export interface SelectOptionType {
  value?: SelectValueRaw;
  label?: JSX.Element;
  disabled?: boolean;
  title?: string;
  key?: string | number;
  options?: SelectOptionType[];
  [key: string]: unknown;
}

export interface SelectFieldNames {
  label?: string;
  value?: string;
  options?: string;
  groupLabel?: string;
}

export interface SelectPopupSemanticClasses {
  root?: string;
  list?: string;
  listItem?: string;
}

export interface SelectPopupSemanticStyles {
  root?: JSX.CSSProperties;
  list?: JSX.CSSProperties;
  listItem?: JSX.CSSProperties;
}

export interface SelectAllowClearConfig {
  clearIcon?: JSX.Element;
  disabled?: boolean;
  label?: string;
  tabIndex?: number;
}

export interface SelectSearchConfig {
  autoClearSearchValue?: boolean;
  filterOption?: boolean | ((input: string, option: SelectOptionType) => boolean);
  filterSort?: (
    optionA: SelectOptionType,
    optionB: SelectOptionType,
    info: { searchValue: string }
  ) => number;
  optionFilterProp?: string | string[];
  searchValue?: string;
  onSearch?: (value: string) => void;
  searchIcon?: JSX.Element;
}

export interface SelectRef {
  focus: () => void;
  blur: () => void;
  scrollTo: (target?: number | { index: number; align?: "top" | "bottom" | "auto" }) => void;
}

export interface SelectProps extends SemanticProps<
  SelectSlots,
  SelectProps,
  { popup?: string | SelectPopupSemanticClasses },
  { popup?: JSX.CSSProperties | SelectPopupSemanticStyles }
> {
  id?: string;
  ref?: SelectRef | ((instance: SelectRef) => void);
  mode?: "multiple" | "tags";
  value?: SelectValueRaw | SelectValueRaw[] | LabeledValue | LabeledValue[] | null;
  defaultValue?: SelectValueRaw | SelectValueRaw[] | LabeledValue | LabeledValue[] | null;
  options?: SelectOptionType[];
  fieldNames?: SelectFieldNames;
  labelInValue?: boolean;
  placeholder?: JSX.Element;
  size?: SizeType;
  variant?: VariantType;
  status?: InputStatus;
  disabled?: boolean;
  loading?: boolean;
  allowClear?: boolean | SelectAllowClearConfig;
  autoFocus?: boolean;
  autoClearSearchValue?: boolean;
  autoComplete?: string;
  defaultActiveFirstOption?: boolean;
  showSearch?: boolean | SelectSearchConfig;
  filterOption?: boolean | ((input: string, option: SelectOptionType) => boolean);
  filterSort?: (
    optionA: SelectOptionType,
    optionB: SelectOptionType,
    info: { searchValue: string }
  ) => number;
  optionFilterProp?: string | string[];
  optionLabelProp?: string;
  searchValue?: string;
  searchIcon?: JSX.Element;
  tabIndex?: number;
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
  clearIcon?: JSX.Element;
  menuItemSelectedIcon?: JSX.Element;
  notFoundContent?: JSX.Element;
  maxTagCount?: number | "responsive";
  maxTagPlaceholder?: JSX.Element | ((omitted: SelectOptionType[]) => JSX.Element);
  maxTagTextLength?: number;
  maxCount?: number;
  popupMatchSelectWidth?: boolean | number;
  dropdownMatchSelectWidth?: boolean | number;
  popupClassName?: string;
  dropdownClassName?: string;
  dropdownStyle?: JSX.CSSProperties;
  placement?: PopupPlacement;
  listHeight?: number;
  listItemHeight?: number;
  virtual?: boolean;
  tokenSeparators?: string[];
  open?: boolean;
  defaultOpen?: boolean;
  getPopupContainer?: (triggerNode?: HTMLElement) => HTMLElement;
  optionRender?: (option: SelectOptionType, info: { index: number }) => JSX.Element;
  labelRender?: (props: { label: JSX.Element; value: SelectValueRaw }) => JSX.Element;
  tagRender?: (props: {
    label: JSX.Element;
    value: SelectValueRaw;
    closable: boolean;
    onClose: () => void;
  }) => JSX.Element;
  popupRender?: (menu: JSX.Element) => JSX.Element;
  dropdownRender?: (menu: JSX.Element) => JSX.Element;
  onChange?: (value: unknown, option?: SelectOptionType | SelectOptionType[]) => void;
  onSelect?: (value: SelectValueRaw, option: SelectOptionType) => void;
  onDeselect?: (value: SelectValueRaw, option: SelectOptionType) => void;
  onSearch?: (value: string) => void;
  onOpenChange?: (open: boolean) => void;
  onDropdownVisibleChange?: (open: boolean) => void;
  onClear?: () => void;
  onActive?: (value: SelectValueRaw) => void;
  onPopupScroll?: (e: Event) => void;
  onInputKeydown?: (e: KeyboardEvent) => void;
  onBlur?: (e: FocusEvent) => void;
  onFocus?: (e: FocusEvent) => void;
}
