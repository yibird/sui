import type { JSX } from "@solidjs/web";
import type { SemanticProps } from "_utils/index";
import type { InputStatus } from "../form/useFormItem";
import type { SizeType, VariantType } from "../config-provider/types";
import type { PopupPlacement } from "../_internal/types";

export type MentionsSlots = "root" | "textarea" | "popup" | "suffix";

export interface MentionsOptionProps {
  value: string;
  label?: JSX.Element;
  disabled?: boolean;
  class?: string;
  style?: JSX.CSSProperties;
}

export interface MentionsEntity {
  prefix: string;
  value: string;
}

export interface MentionsConfig {
  prefix?: string | string[];
  split?: string;
}

export interface MentionsRef {
  focus: () => void;
  blur: () => void;
  textarea: HTMLTextAreaElement | undefined;
  nativeElement: HTMLDivElement | undefined;
}

export interface MentionsProps extends SemanticProps<MentionsSlots, MentionsProps> {
  id?: string;
  value?: string;
  defaultValue?: string;
  options?: MentionsOptionProps[];
  prefix?: string | string[];
  split?: string;
  placeholder?: string;
  rows?: number;
  autoSize?: boolean | { minRows?: number; maxRows?: number };
  autoFocus?: boolean;
  tabIndex?: number;
  placement?: PopupPlacement;
  popupClassName?: string;
  popupRender?: (menu: JSX.Element) => JSX.Element;
  getPopupContainer?: (triggerNode?: HTMLElement) => HTMLElement;
  allowClear?:
    | boolean
    | { clearIcon?: JSX.Element; disabled?: boolean; tabIndex?: number; label?: string };
  clearIcon?: JSX.Element;
  suffix?: JSX.Element;
  loading?: boolean;
  notFoundContent?: JSX.Element;
  size?: SizeType;
  variant?: VariantType;
  status?: InputStatus;
  disabled?: boolean;
  readOnly?: boolean;
  filterOption?: false | ((input: string, option: MentionsOptionProps) => boolean);
  validateSearch?: (text: string, props: MentionsProps) => boolean;
  labelRender?: (ctx: { option: MentionsOptionProps; index: number }) => JSX.Element;
  onChange?: (text: string) => void;
  onClear?: () => void;
  onSelect?: (option: MentionsOptionProps, prefix: string) => void;
  onSearch?: (text: string, prefix: string) => void;
  onPressEnter?: (e: KeyboardEvent) => void;
  onKeyDown?: (e: KeyboardEvent) => void;
  onKeyUp?: (e: KeyboardEvent) => void;
  onPopupScroll?: (e: Event) => void;
  onResize?: (info: { width: number; height: number }) => void;
  onBlur?: (e: FocusEvent) => void;
  onFocus?: (e: FocusEvent) => void;
  ref?: (instance: MentionsRef) => void;
}
