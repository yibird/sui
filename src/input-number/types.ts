import type { JSX } from "@solidjs/web";
import type { SemanticProps } from "_utils/index";
import type { InputStatus } from "../form/useFormItem";
import type { SizeType, VariantType } from "../config-provider/types";

export type InputNumberSlots =
  | "root"
  | "input"
  | "prefix"
  | "suffix"
  | "clear"
  | "actions"
  | "action";

export interface InputNumberRef {
  focus: (options?: FocusOptions) => void;
  blur: () => void;
  nativeElement: HTMLElement | undefined;
  input: HTMLInputElement | undefined;
}

export interface InputNumberProps extends SemanticProps<InputNumberSlots, InputNumberProps> {
  id?: string;
  name?: string;
  type?: "text" | "number";
  inputMode?: string;
  pattern?: string;
  autoFocus?: boolean;
  tabIndex?: number;
  label?: JSX.Element;
  value?: number | string | null;
  defaultValue?: number | string | null;
  min?: number | string;
  max?: number | string;
  step?: number | string;
  precision?: number;
  stringMode?: boolean;
  mode?: "input" | "spinner";
  controls?: boolean | { upIcon?: JSX.Element; downIcon?: JSX.Element };
  allowClear?: boolean | { clearIcon?: JSX.Element; label?: string };
  clearIcon?: JSX.Element;
  bordered?: boolean;
  keyboard?: boolean;
  changeOnWheel?: boolean;
  changeOnBlur?: boolean;
  placeholder?: string;
  size?: SizeType;
  variant?: VariantType;
  status?: InputStatus;
  disabled?: boolean;
  readOnly?: boolean;
  prefix?: JSX.Element;
  suffix?: JSX.Element;
  addonBefore?: JSX.Element;
  addonAfter?: JSX.Element;
  formatter?: (
    value: string | number | undefined,
    info: { userTyping: boolean; input: string }
  ) => string;
  parser?: (displayValue: string | undefined) => string | number;
  onChange?: (value: number | string | null) => void;
  onInput?: (text: string) => void;
  onClear?: () => void;
  onStep?: (value: number | string, info: { offset: number; type: "up" | "down" }) => void;
  onPressEnter?: (e: KeyboardEvent) => void;
  onKeyDown?: (e: KeyboardEvent) => void;
  onKeyUp?: (e: KeyboardEvent) => void;
  onClick?: (e: MouseEvent) => void;
  onMouseEnter?: (e: MouseEvent) => void;
  onMouseLeave?: (e: MouseEvent) => void;
  onMouseDown?: (e: MouseEvent) => void;
  onMouseUp?: (e: MouseEvent) => void;
  onBlur?: (e: FocusEvent) => void;
  onFocus?: (e: FocusEvent) => void;
  ref?: (instance: InputNumberRef) => void;
}
