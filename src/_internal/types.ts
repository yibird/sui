import type { ParentProps } from "solid-js";
import type { JSX } from "@solidjs/web";

export type PopupPlacement =
  | "top"
  | "topLeft"
  | "topRight"
  | "topCenter"
  | "bottom"
  | "bottomLeft"
  | "bottomRight"
  | "bottomCenter"
  | "left"
  | "leftTop"
  | "leftBottom"
  | "right"
  | "rightTop"
  | "rightBottom";

export type PopupTrigger = "hover" | "click" | "focus" | "contextMenu";

export interface PopupRef {
  forceAlign: () => void;
  getElement: () => HTMLDivElement | undefined;
  getTriggerElement: () => HTMLElement | undefined;
}

export interface PopupProps extends ParentProps {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  placement?: PopupPlacement;
  trigger?: PopupTrigger | PopupTrigger[];
  overlay: () => JSX.Element;
  arrow?: boolean | { pointAtCenter?: boolean };
  arrowClass?: string;
  arrowStyle?: JSX.CSSProperties;
  arrowBg?: string;
  offset?: number;
  motion?: "zoom" | "slide";
  mouseEnterDelay?: number;
  mouseLeaveDelay?: number;
  disabled?: boolean;
  destroyOnHidden?: boolean;
  /** Pre-render popup content in DOM before first open (kept hidden while closed). */
  forceRender?: boolean;
  /** Whether to automatically flip/clamp popup when overflowing viewport edges. Defaults to true. */
  autoAdjustOverflow?: boolean | { adjustX?: boolean; adjustY?: boolean };
  getPopupContainer?: (triggerNode?: HTMLElement) => HTMLElement;
  zIndex?: number;
  role?: JSX.AriaAttributes["role"];
  overlayId?: string;
  overlayClass?: string;
  overlayStyle?: JSX.CSSProperties;
  matchTriggerWidth?: boolean | number | "min";
  closeOnOutsideClick?: boolean;
  closeOnEscape?: boolean;
  /** When false, clicking inside the trigger wrapper opens (instead of toggling closed). Ideal for input-based pickers. */
  toggleOnTriggerClick?: boolean;
  wrapperClass?: string;
  wrapperStyle?: JSX.CSSProperties;
  /** Render trigger as block element (useful for Select, Input, etc.) */
  block?: boolean;
  /** Optional external trigger element accessor (when trigger is rendered outside Popup wrapper) */
  externalTrigger?: () => HTMLElement | null | undefined;
  /** Keep popover rendered inline in DOM instead of Portal (e.g. for custom containers) */
  inline?: boolean;
  onOverlayMouseEnter?: (e: MouseEvent) => void;
  onOverlayMouseLeave?: (e: MouseEvent) => void;
  ref?: (api: PopupRef) => void;
}
