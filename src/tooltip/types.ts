import type { ParentProps } from "solid-js";
import type { JSX } from "@solidjs/web";
import type { AntdPresetColorKey, SemanticProps } from "_utils/index";
import type { PopupPlacement, PopupTrigger } from "../_internal/types";

export type TooltipSlots = "root" | "body" | "container" | "arrow";
export type TooltipPlacement = PopupPlacement;

export interface TooltipRef {
  forceAlign: () => void;
  /** @deprecated Please use `forceAlign` instead */
  forcePopupAlign: () => void;
  nativeElement: HTMLElement | undefined;
  popupElement: HTMLDivElement | undefined;
}

export interface TooltipProps extends ParentProps, SemanticProps<TooltipSlots, TooltipProps> {
  ref?: (api: TooltipRef) => void;
  title?: JSX.Element | (() => JSX.Element);
  overlay?: JSX.Element | (() => JSX.Element);
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  afterOpenChange?: (open: boolean) => void;
  placement?: TooltipPlacement;
  trigger?: PopupTrigger | PopupTrigger[];
  color?: AntdPresetColorKey | (string & {});
  arrow?: boolean | { pointAtCenter?: boolean };
  autoAdjustOverflow?: boolean | Record<string, any>;
  align?: Record<string, any>;
  builtinPlacements?: Record<string, any>;
  fresh?: boolean;
  unique?: boolean;
  motion?: "zoom" | "slide";
  mouseEnterDelay?: number;
  mouseLeaveDelay?: number;
  destroyOnHidden?: boolean;
  destroyTooltipOnHide?: boolean;
  zIndex?: number;
  getPopupContainer?: (triggerNode?: HTMLElement) => HTMLElement;
  getTooltipContainer?: (triggerNode?: HTMLElement) => HTMLElement;
  openClass?: string;
  overlayClassName?: string;
  overlayStyle?: JSX.CSSProperties;
  wrapperClass?: string;
  wrapperStyle?: JSX.CSSProperties;
}
