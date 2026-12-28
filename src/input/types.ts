import type { JSX } from "@solidjs/web";
import type { SemanticProps } from "_utils/index";
import type { InputStatus } from "../form/useFormItem";
import type { SizeType, VariantType } from "../config-provider/types";

export type InputSlots = "root" | "input" | "prefix" | "suffix" | "clear" | "count";
export type TextAreaSlots = "root" | "textarea" | "count" | "clear";
export type OTPSlots = "root" | "input" | "separator";

export interface InputCountConfig {
  max?: number;
  strategy?: (value: string) => number;
  show?: boolean | ((info: { value: string; count: number; maxLength?: number }) => JSX.Element);
  exceedFormatter?: (value: string, config: { max: number }) => string;
}

export interface InputProps extends SemanticProps<InputSlots, InputProps> {
  id?: string;
  name?: string;
  type?: string;
  value?: string;
  defaultValue?: string;
  placeholder?: string;
  size?: SizeType;
  variant?: VariantType;
  status?: InputStatus;
  disabled?: boolean;
  readOnly?: boolean;
  maxLength?: number;
  allowClear?:
    | boolean
    | { clearIcon?: JSX.Element; disabled?: boolean; tabIndex?: number; label?: string };
  clearIcon?: JSX.Element;
  showCount?:
    | boolean
    | { formatter?: (info: { value: string; count: number; maxLength?: number }) => JSX.Element };
  count?: InputCountConfig;
  prefix?: JSX.Element;
  suffix?: JSX.Element;
  addonBefore?: JSX.Element;
  addonAfter?: JSX.Element;
  autoComplete?: string;
  autocomplete?: string;
  changeOnComposing?: boolean;
  inputMode?: JSX.HTMLAttributes<HTMLInputElement>["inputmode"];
  autoFocus?: boolean;
  tabindex?: number;
  "aria-label"?: string;
  "aria-autocomplete"?: "none" | "inline" | "list" | "both";
  "aria-expanded"?: "true" | "false";
  "aria-haspopup"?: JSX.AriaAttributes["aria-haspopup"];
  "aria-controls"?: string;
  "aria-activedescendant"?: string;
  role?: string;
  onChange?: (e: Event & { currentTarget: HTMLInputElement }) => void;
  onInput?: (e: InputEvent & { currentTarget: HTMLInputElement }) => void;
  onPressEnter?: (e: KeyboardEvent & { currentTarget: HTMLInputElement }) => void;
  onClear?: () => void;
  onFocus?: (e: FocusEvent & { currentTarget: HTMLInputElement }) => void;
  onBlur?: (e: FocusEvent & { currentTarget: HTMLInputElement }) => void;
  onKeyDown?: (e: KeyboardEvent & { currentTarget: HTMLInputElement }) => void;
  onKeyUp?: (e: KeyboardEvent & { currentTarget: HTMLInputElement }) => void;
  onCompositionStart?: (e: CompositionEvent & { currentTarget: HTMLInputElement }) => void;
  onCompositionEnd?: (e: CompositionEvent & { currentTarget: HTMLInputElement }) => void;
  ref?: (el: HTMLInputElement) => void;
}

export interface TextAreaProps extends SemanticProps<TextAreaSlots, TextAreaProps> {
  id?: string;
  name?: string;
  value?: string;
  defaultValue?: string;
  placeholder?: string;
  rows?: number;
  autoSize?: boolean | { minRows?: number; maxRows?: number };
  maxLength?: number;
  showCount?:
    | boolean
    | { formatter?: (info: { value: string; count: number; maxLength?: number }) => JSX.Element };
  count?: InputCountConfig;
  allowClear?:
    | boolean
    | { clearIcon?: JSX.Element; disabled?: boolean; tabIndex?: number; label?: string };
  clearIcon?: JSX.Element;
  size?: SizeType;
  variant?: VariantType;
  status?: InputStatus;
  disabled?: boolean;
  readOnly?: boolean;
  autoFocus?: boolean;
  tabIndex?: number;
  onChange?: (e: Event & { currentTarget: HTMLTextAreaElement }) => void;
  onInput?: (e: InputEvent & { currentTarget: HTMLTextAreaElement }) => void;
  onPressEnter?: (e: KeyboardEvent & { currentTarget: HTMLTextAreaElement }) => void;
  onKeyDown?: (e: KeyboardEvent & { currentTarget: HTMLTextAreaElement }) => void;
  onClear?: () => void;
  onBlur?: (e: FocusEvent & { currentTarget: HTMLTextAreaElement }) => void;
  onFocus?: (e: FocusEvent & { currentTarget: HTMLTextAreaElement }) => void;
  ref?: (el: HTMLTextAreaElement) => void;
}

export interface PasswordProps extends InputProps {
  visibilityToggle?:
    | boolean
    | { visible?: boolean; onVisibleChange?: (visible: boolean) => void; tabIndex?: number };
  iconVisible?: boolean;
  iconRender?: (visible: boolean) => JSX.Element;
}

export interface SearchProps
  extends
    Omit<InputProps, "classes" | "styles">,
    SemanticProps<
      InputSlots,
      SearchProps,
      { button?: string | { root?: string; icon?: string; content?: string } },
      {
        button?:
          | JSX.CSSProperties
          | { root?: JSX.CSSProperties; icon?: JSX.CSSProperties; content?: JSX.CSSProperties };
      }
    > {
  enterButton?: boolean | JSX.Element;
  loading?: boolean;
  searchIcon?: JSX.Element;
  onSearch?: (
    value: string,
    e?: MouseEvent | KeyboardEvent,
    info?: { source?: "clear" | "input" }
  ) => void;
}

export interface OTPRef {
  focus: () => void;
  blur: () => void;
  nativeElement: HTMLDivElement | undefined;
}

export interface OTPProps extends SemanticProps<OTPSlots, OTPProps> {
  id?: string;
  length?: number;
  type?: string;
  value?: string;
  defaultValue?: string;
  mask?: boolean | string;
  autoFocus?: boolean;
  autoComplete?: string;
  readOnly?: boolean;
  formatter?: (val: string) => string;
  separator?: JSX.Element | ((index: number) => JSX.Element);
  size?: SizeType;
  variant?: VariantType;
  status?: InputStatus;
  disabled?: boolean;
  onChange?: (val: string) => void;
  onInput?: (vals: string[]) => void;
  onFocus?: (e: FocusEvent) => void;
  ref?: (instance: OTPRef) => void;
}
