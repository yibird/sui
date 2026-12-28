import type { JSX } from "@solidjs/web";
import type { SemanticProps } from "_utils/index";

export type SwitchSlots = "root" | "handle" | "indicator" | "content";
export type SwitchSize = "default" | "small" | "middle" | "medium";
export type SwitchCheckedValue = boolean | string | number;

export interface SwitchRef {
  nativeElement: HTMLButtonElement | undefined;
  focus: () => void;
  blur: () => void;
}

export interface SwitchProps<T extends SwitchCheckedValue = boolean> extends SemanticProps<
  SwitchSlots,
  SwitchProps<T>
> {
  id?: string;
  checked?: T;
  defaultChecked?: T;
  value?: T;
  defaultValue?: T;
  checkedValue?: T;
  unCheckedValue?: T;
  loading?: boolean;
  disabled?: boolean;
  size?: SwitchSize;
  title?: string;
  tabIndex?: number;
  checkedChildren?: JSX.Element;
  unCheckedChildren?: JSX.Element;
  autoFocus?: boolean;
  "aria-label"?: string;
  onChange?: (checked: T, event: MouseEvent) => void;
  onClick?: (checked: T, event: MouseEvent) => void;
  onFocus?: JSX.EventHandler<HTMLButtonElement, FocusEvent>;
  onBlur?: JSX.EventHandler<HTMLButtonElement, FocusEvent>;
  ref?: (instance: SwitchRef) => void;
}
