import type { ParentProps } from "solid-js";
import type { JSX } from "@solidjs/web";
import type { SemanticProps } from "_utils/index";

export type CheckboxSlots = "root" | "icon" | "label";
export type CheckboxGroupSlots = "root" | "item" | "itemIcon" | "itemLabel";
export type CheckboxValueType = string | number | boolean;

export interface CheckboxChangeEvent {
  target: { checked: boolean; value?: CheckboxValueType };
  nativeEvent: Event;
}

export interface CheckboxRef {
  focus: () => void;
  blur: () => void;
  input: HTMLInputElement | undefined;
}

export interface CheckboxProps extends ParentProps, SemanticProps<CheckboxSlots, CheckboxProps> {
  id?: string;
  name?: string;
  checked?: boolean;
  defaultChecked?: boolean;
  checkedValue?: CheckboxValueType;
  unCheckedValue?: CheckboxValueType;
  indeterminate?: boolean;
  disabled?: boolean;
  required?: boolean;
  skipGroup?: boolean;
  value?: CheckboxValueType;
  autoFocus?: boolean;
  title?: string;
  tabIndex?: number;
  onChange?: (e: CheckboxChangeEvent) => void;
  onFocus?: JSX.EventHandler<HTMLInputElement, FocusEvent>;
  onBlur?: JSX.EventHandler<HTMLInputElement, FocusEvent>;
  onClick?: JSX.EventHandler<HTMLInputElement, MouseEvent>;
  onKeyDown?: JSX.EventHandler<HTMLInputElement, KeyboardEvent>;
  onKeyPress?: JSX.EventHandler<HTMLInputElement, KeyboardEvent>;
  onMouseEnter?: JSX.EventHandler<HTMLLabelElement, MouseEvent>;
  onMouseLeave?: JSX.EventHandler<HTMLLabelElement, MouseEvent>;
  ref?: (instance: CheckboxRef) => void;
}

export interface CheckboxOptionType {
  label: JSX.Element;
  value: CheckboxValueType;
  disabled?: boolean;
  title?: string;
  id?: string;
  required?: boolean;
  class?: string;
  style?: JSX.CSSProperties;
  onChange?: (e: CheckboxChangeEvent) => void;
}

export interface CheckboxGroupProps
  extends ParentProps, SemanticProps<CheckboxGroupSlots, CheckboxGroupProps> {
  name?: string;
  role?: string;
  options?: Array<CheckboxOptionType | string | number>;
  value?: CheckboxValueType[];
  defaultValue?: CheckboxValueType[];
  disabled?: boolean;
  labelRender?: (params: { item: CheckboxOptionType; index: number }) => JSX.Element;
  onChange?: (checkedValues: CheckboxValueType[]) => void;
}
