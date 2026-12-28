import type { ParentProps } from "solid-js";
import type { JSX } from "@solidjs/web";
import type { AntdPresetColorKey, SemanticProps } from "_utils/index";
import type { PopupPlacement, PopupTrigger } from "../_internal/types";

export type PopoverSlots = "root" | "container" | "title" | "content" | "arrow";

export interface PopoverProps extends ParentProps, SemanticProps<PopoverSlots, PopoverProps> {
  title?: JSX.Element | (() => JSX.Element);
  content?: JSX.Element | (() => JSX.Element);
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  afterOpenChange?: (open: boolean) => void;
  placement?: PopupPlacement;
  motion?: "zoom" | "slide";
  trigger?: PopupTrigger | PopupTrigger[];
  arrow?: boolean | { pointAtCenter?: boolean };
  autoAdjustOverflow?: boolean | Record<string, any>;
  mouseEnterDelay?: number;
  mouseLeaveDelay?: number;
  destroyOnHidden?: boolean;
  destroyTooltipOnHide?: boolean;
  zIndex?: number;
  getPopupContainer?: (triggerNode?: HTMLElement) => HTMLElement;
  color?: AntdPresetColorKey | (string & {});
  openClass?: string;
  overlayClassName?: string;
  overlayStyle?: JSX.CSSProperties;
  wrapperClass?: string;
  wrapperStyle?: JSX.CSSProperties;
}
