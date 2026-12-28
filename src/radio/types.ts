import type { ParentProps } from "solid-js";
import type { JSX } from "@solidjs/web";
import type { SemanticProps } from "_utils/index";
import type { SizeType } from "../config-provider/types";

export type RadioSlots = "root" | "icon" | "label";
export type RadioGroupSlots = "root" | "item" | "itemIcon" | "itemLabel";
export type RadioValueType = string | number | boolean;

export interface RadioChangeEvent {
  target: { checked?: boolean; value?: RadioValueType };
  nativeEvent?: Event;
}

export interface RadioOptionType {
  label: JSX.Element;
  value: RadioValueType;
  disabled?: boolean;
  title?: string;
  id?: string;
  required?: boolean;
  class?: string;
  style?: JSX.CSSProperties;
  onChange?: (e: {
    target: { checked: boolean; value?: RadioValueType };
    nativeEvent: Event;
  }) => void;
}

export interface RadioRef {
  focus: () => void;
  blur: () => void;
  input: HTMLInputElement | undefined;
}

export interface RadioProps extends ParentProps, SemanticProps<RadioSlots, RadioProps> {
  id?: string;
  name?: string;
  checked?: boolean;
  defaultChecked?: boolean;
  disabled?: boolean;
  required?: boolean;
  tabIndex?: number;
  value?: RadioValueType;
  title?: string;
  autoFocus?: boolean;
  onChange?: (e: {
    target: { checked: boolean; value?: RadioValueType };
    nativeEvent: Event;
  }) => void;
  onFocus?: JSX.EventHandler<HTMLInputElement, FocusEvent>;
  onBlur?: JSX.EventHandler<HTMLInputElement, FocusEvent>;
  onClick?: JSX.EventHandler<HTMLInputElement, MouseEvent>;
  onKeyDown?: JSX.EventHandler<HTMLInputElement, KeyboardEvent>;
  onKeyPress?: JSX.EventHandler<HTMLInputElement, KeyboardEvent>;
  onMouseEnter?: JSX.EventHandler<HTMLLabelElement, MouseEvent>;
  onMouseLeave?: JSX.EventHandler<HTMLLabelElement, MouseEvent>;
  ref?: (instance: RadioRef) => void;
}

export interface RadioGroupProps
  extends ParentProps, SemanticProps<RadioGroupSlots, RadioGroupProps> {
  id?: string;
  name?: string;
  options?: Array<RadioOptionType | string | number>;
  optionType?: "default" | "button";
  buttonStyle?: "outline" | "solid";
  orientation?: "horizontal" | "vertical";
  vertical?: boolean;
  size?: SizeType;
  block?: boolean;
  disabled?: boolean;
  value?: RadioValueType;
  defaultValue?: RadioValueType;
  labelRender?: (params: { item: RadioOptionType; index: number }) => JSX.Element;
  onChange?: (e: { target: { value: RadioValueType }; nativeEvent?: Event }) => void;
  onMouseEnter?: JSX.EventHandler<HTMLDivElement, MouseEvent>;
  onMouseLeave?: JSX.EventHandler<HTMLDivElement, MouseEvent>;
  onFocus?: JSX.EventHandler<HTMLDivElement, FocusEvent>;
  onBlur?: JSX.EventHandler<HTMLDivElement, FocusEvent>;
}
