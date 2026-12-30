import type { ParentProps } from "solid-js";
import type { JSX } from "@solidjs/web";
import type { SemanticProps } from "_utils/index";
import type { PopupPlacement, PopupTrigger } from "../_internal/types";
import type { MenuProps } from "../menu/types";
import type { ButtonType } from "../button/types";
import type { SizeType } from "../config-provider/types";

export type DropdownSlots = "root" | "menu" | "item" | "itemTitle" | "itemIcon" | "itemContent";

export type DropdownTrigger = PopupTrigger | "contextmenu";

export interface DropdownArrowOptions {
  pointAtCenter?: boolean;
}

export interface DropdownProps extends ParentProps, SemanticProps<DropdownSlots, DropdownProps> {
  menu?: MenuProps;
  popupRender?: (menuNode: JSX.Element) => JSX.Element;
  dropdownRender?: (menuNode: JSX.Element) => JSX.Element;
  trigger?: DropdownTrigger | DropdownTrigger[];
  placement?: PopupPlacement;
  arrow?: boolean | DropdownArrowOptions;
  align?: Record<string, any>;
  autoAdjustOverflow?: boolean | { adjustX?: boolean; adjustY?: boolean };
  forceRender?: boolean;
  transitionName?: string;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean, info?: { source: "trigger" | "menu" }) => void;
  onMenuClick?: MenuProps["onClick"];
  disabled?: boolean;
  autoFocus?: boolean;
  mouseEnterDelay?: number;
  mouseLeaveDelay?: number;
  openClassName?: string;
  destroyOnHidden?: boolean;
  destroyPopupOnHide?: boolean;
  zIndex?: number;
  getPopupContainer?: (triggerNode?: HTMLElement) => HTMLElement;
  overlayClassName?: string;
  overlayStyle?: JSX.CSSProperties;
}

export interface DropdownButtonProps extends Omit<DropdownProps, "children"> {
  type?: ButtonType;
  danger?: boolean;
  size?: SizeType;
  loading?: boolean;
  icon?: JSX.Element;
  href?: string;
  target?: string;
  htmlType?: "button" | "submit" | "reset";
  buttonsRender?: (buttons: [JSX.Element, JSX.Element]) => [JSX.Element, JSX.Element];
  onClick?: JSX.EventHandler<HTMLButtonElement | HTMLAnchorElement, MouseEvent>;
  children?: JSX.Element;
}
