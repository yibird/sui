import type { JSX } from "@solidjs/web";
import type { SemanticProps } from "_utils/index";
import type { InputStatus } from "../form/useFormItem";
import type { SizeType, VariantType } from "../config-provider/types";
import type { PopupPlacement } from "../_internal/types";

export type AutoCompleteSlots = "root" | "prefix" | "input" | "placeholder" | "content" | "clear";

export interface AutoCompleteOption {
  value: string;
  label?: JSX.Element;
  disabled?: boolean;
}

export interface AutoCompleteRef {
  focus: () => void;
  blur: () => void;
}

export interface AutoCompleteProps extends SemanticProps<
  AutoCompleteSlots,
  AutoCompleteProps,
  { popup?: string | { root?: string; list?: string; listItem?: string } },
  {
    popup?:
      | JSX.CSSProperties
      | { root?: JSX.CSSProperties; list?: JSX.CSSProperties; listItem?: JSX.CSSProperties };
  }
> {
  id?: string;
  children?: JSX.Element;
  value?: string;
  defaultValue?: string;
  options?: AutoCompleteOption[];
  placeholder?: string;
  allowClear?:
    | boolean
    | { clearIcon?: JSX.Element; disabled?: boolean; tabIndex?: number; label?: string };
  clearIcon?: JSX.Element;
  backfill?: boolean;
  defaultActiveFirstOption?: boolean;
  showSearch?:
    | boolean
    | {
        filterOption?: boolean | ((inputValue: string, option: AutoCompleteOption) => boolean);
        onSearch?: (value: string) => void;
      };
  virtual?: boolean;
  prefix?: JSX.Element;
  suffix?: JSX.Element;
  suffixIcon?: JSX.Element;
  tabIndex?: number;
  autoFocus?: boolean;
  labelRender?: (option: { label?: JSX.Element; value: string }) => JSX.Element;
  optionRender?: (option: AutoCompleteOption, info: { index: number }) => JSX.Element;
  size?: SizeType;
  variant?: VariantType;
  status?: InputStatus;
  disabled?: boolean;
  filterOption?: boolean | ((inputValue: string, option: AutoCompleteOption) => boolean);
  notFoundContent?: JSX.Element;
  getPopupContainer?: (triggerNode?: HTMLElement) => HTMLElement;
  popupClassName?: string;
  dropdownClassName?: string;
  dropdownStyle?: JSX.CSSProperties;
  popupMatchSelectWidth?: boolean | number;
  dropdownMatchSelectWidth?: boolean | number;
  popupRender?: (menu: JSX.Element) => JSX.Element;
  dropdownRender?: (menu: JSX.Element) => JSX.Element;
  placement?: PopupPlacement;
  open?: boolean;
  defaultOpen?: boolean;
  onSearch?: (value: string) => void;
  onSelect?: (value: string, option: AutoCompleteOption) => void;
  onChange?: (value: string) => void;
  onClear?: () => void;
  onFocus?: (e: FocusEvent) => void;
  onBlur?: (e: FocusEvent) => void;
  onKeyDown?: (e: KeyboardEvent) => void;
  onKeyUp?: (e: KeyboardEvent) => void;
  onInputKeyDown?: (e: KeyboardEvent) => void;
  onPopupScroll?: (e: Event) => void;
  onOpenChange?: (open: boolean) => void;
  ref?: (instance: AutoCompleteRef) => void;
}
