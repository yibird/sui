import type { ParentProps } from "solid-js";
import type { JSX } from "@solidjs/web";
import type { SemanticProps } from "_utils/index";

export type DrawerSlots =
  | "root"
  | "mask"
  | "wrapper"
  | "content"
  | "section"
  | "header"
  | "title"
  | "extra"
  | "body"
  | "footer"
  | "dragger"
  | "close";

export type DrawerPlacement = "top" | "right" | "bottom" | "left";

export type DrawerClosableConfig =
  | boolean
  | {
      placement?: "start" | "end";
      closeIcon?: JSX.Element;
      disabled?: boolean;
      "aria-label"?: string;
    };

export type DrawerMaskConfig =
  | boolean
  | {
      enabled?: boolean;
      blur?: boolean;
      closable?: boolean;
    };

export interface DrawerResizableConfig {
  onResize?: (size: number) => void;
  onResizeStart?: () => void;
  onResizeEnd?: () => void;
}

export interface DrawerProps extends ParentProps, SemanticProps<DrawerSlots, DrawerProps> {
  open?: boolean;
  title?: JSX.Element;
  extra?: JSX.Element;
  footer?: JSX.Element;
  placement?: DrawerPlacement;
  size?: "default" | "large" | number | string;
  defaultSize?: number | string;
  width?: number | string;
  height?: number | string;
  resizable?: boolean | DrawerResizableConfig;
  closable?: DrawerClosableConfig;
  closeIcon?: JSX.Element;
  mask?: DrawerMaskConfig;
  maskClosable?: boolean;
  keyboard?: boolean;
  push?: boolean | { distance?: number | string };
  focusTriggerAfterClose?: boolean;
  focusable?: { trap?: boolean; focusTriggerAfterClose?: boolean };
  zIndex?: number;
  forceRender?: boolean;
  destroyOnHidden?: boolean;
  destroyOnClose?: boolean;
  loading?: boolean;
  rootStyle?: JSX.CSSProperties | string;
  getContainer?: HTMLElement | (() => HTMLElement) | false;
  onClose?: (e: MouseEvent | KeyboardEvent | Event) => void;
  afterOpenChange?: (open: boolean) => void;
}
