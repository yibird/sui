import type { ParentProps } from "solid-js";
import type { JSX } from "@solidjs/web";
import type { AntdPresetColorKey, SemanticProps } from "_utils/index";
import type { SizeType } from "../config-provider/types";

export type ButtonSlots = "root" | "icon" | "content";
export type ButtonSemanticName = ButtonSlots;
export type ButtonType = "primary" | "default" | "dashed" | "text" | "link" | "secondary" | "ghost";
export type LegacyButtonType = ButtonType | "danger";
export type ButtonVariant = "solid" | "outlined" | "dashed" | "filled" | "text" | "link";
export type ButtonVariantType = ButtonVariant;
export type ButtonColor =
  | "default"
  | "primary"
  | "danger"
  | "success"
  | "warning"
  | AntdPresetColorKey;
export type ButtonColorType = ButtonColor;
export type ButtonShape = "default" | "circle" | "round" | "square";
export type ButtonHTMLType = "submit" | "button" | "reset";

export type ButtonLoadingConfig = {
  delay?: number;
  icon?: JSX.Element;
};

export interface ButtonProps extends ParentProps, SemanticProps<ButtonSlots, ButtonProps> {
  type?: ButtonType;
  variant?: ButtonVariant;
  color?: ButtonColor;
  danger?: boolean;
  ghost?: boolean;
  size?: SizeType;
  shape?: ButtonShape;
  icon?: JSX.Element;
  iconPosition?: "start" | "end";
  /** Alias for iconPosition (Ant Design 5/6 & antdv-next) */
  iconPlacement?: "start" | "end";
  loading?: boolean | ButtonLoadingConfig;
  loadingIcon?: JSX.Element;
  disabled?: boolean;
  block?: boolean;
  autoFocus?: boolean;
  autoInsertSpace?: boolean;
  href?: string;
  target?: string;
  htmlType?: ButtonHTMLType;
  id?: string;
  title?: string;
  tabindex?: number;
  "aria-label"?: string;
  "aria-expanded"?: "true" | "false";
  "aria-controls"?: string;
  "aria-pressed"?: "true" | "false";
  onClick?: JSX.EventHandler<HTMLButtonElement | HTMLAnchorElement, MouseEvent>;
  onMouseDown?: JSX.EventHandler<HTMLButtonElement | HTMLAnchorElement, MouseEvent>;
  onMouseEnter?: JSX.EventHandler<HTMLButtonElement | HTMLAnchorElement, MouseEvent>;
  onMouseLeave?: JSX.EventHandler<HTMLButtonElement | HTMLAnchorElement, MouseEvent>;
  onFocus?: JSX.EventHandler<HTMLButtonElement | HTMLAnchorElement, FocusEvent>;
  onBlur?: JSX.EventHandler<HTMLButtonElement | HTMLAnchorElement, FocusEvent>;
  ref?: (el: HTMLButtonElement | HTMLAnchorElement) => void;
}
