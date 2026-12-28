import type { ParentProps } from "solid-js";
import type { JSX } from "@solidjs/web";
import type { SemanticProps } from "_utils/index";
import type { ButtonHTMLType } from "../button/types";
import type { TooltipProps } from "../tooltip/types";

export type FloatButtonSlots = "root" | "body" | "content" | "icon" | "description";
export type FloatButtonGroupSlots =
  | "root"
  | "list"
  | "item"
  | "itemIcon"
  | "itemContent"
  | "trigger"
  | "triggerIcon"
  | "triggerContent";
export type FloatButtonShape = "circle" | "square";
export type FloatButtonType = "default" | "primary";
export type FloatButtonGroupTrigger = "click" | "hover";

export interface FloatButtonBadgeProps {
  dot?: boolean;
  count?: number;
  overflowCount?: number;
  color?: string;
  class?: string;
}

export interface FloatButtonProps extends SemanticProps<FloatButtonSlots, FloatButtonProps> {
  icon?: JSX.Element;
  description?: JSX.Element;
  /** Antdv-next alias for description */
  content?: JSX.Element;
  tooltip?: JSX.Element | Omit<TooltipProps, "children">;
  tooltipPlacement?: "top" | "bottom" | "left" | "right";
  type?: FloatButtonType;
  shape?: FloatButtonShape;
  badge?: FloatButtonBadgeProps;
  disabled?: boolean;
  htmlType?: ButtonHTMLType;
  href?: string;
  target?: string;
  ariaLabel?: string;
  "aria-label"?: string;
  "aria-expanded"?: "true" | "false";
  onClick?: JSX.EventHandler<HTMLButtonElement | HTMLAnchorElement, MouseEvent>;
  onMouseEnter?: JSX.EventHandler<HTMLButtonElement | HTMLAnchorElement, MouseEvent>;
  onMouseLeave?: JSX.EventHandler<HTMLButtonElement | HTMLAnchorElement, MouseEvent>;
  onFocus?: JSX.EventHandler<HTMLButtonElement | HTMLAnchorElement, FocusEvent>;
  onBlur?: JSX.EventHandler<HTMLButtonElement | HTMLAnchorElement, FocusEvent>;
}

export interface FloatButtonGroupProps
  extends ParentProps, SemanticProps<FloatButtonGroupSlots, FloatButtonGroupProps> {
  shape?: FloatButtonShape;
  type?: FloatButtonType;
  trigger?: FloatButtonGroupTrigger;
  open?: boolean;
  defaultOpen?: boolean;
  placement?: "top" | "bottom" | "left" | "right";
  icon?: JSX.Element;
  closeIcon?: JSX.Element;
  disabled?: boolean;
  onOpenChange?: (open: boolean) => void;
  onClick?: (e: MouseEvent) => void;
}

export interface BackTopProps extends Omit<FloatButtonProps, "target"> {
  visibilityHeight?: number;
  target?: () => HTMLElement | Window | Document;
  duration?: number;
  /** Display current scroll progress ring around the BackTop button */
  showProgress?: boolean;
}
