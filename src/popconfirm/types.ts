import type { ParentProps } from "solid-js";
import type { JSX } from "@solidjs/web";
import type { AntdPresetColorKey, SemanticProps } from "_utils/index";
import type { PopupPlacement, PopupTrigger } from "../_internal/types";
import type { ButtonProps, ButtonType } from "../button/types";

export type PopconfirmSlots = "root" | "container" | "title" | "content" | "icon" | "arrow";

export interface PopconfirmProps
  extends ParentProps, SemanticProps<PopconfirmSlots, PopconfirmProps> {
  title?: JSX.Element | (() => JSX.Element);
  description?: JSX.Element | (() => JSX.Element);
  icon?: JSX.Element | null;
  okText?: JSX.Element;
  okType?: ButtonType;
  okButtonProps?: ButtonProps;
  cancelText?: JSX.Element;
  cancelButtonProps?: ButtonProps;
  showCancel?: boolean;
  disabled?: boolean;
  onConfirm?: (e?: MouseEvent) => void | Promise<unknown>;
  onCancel?: (e?: MouseEvent) => void;
  onOpenChange?: (open: boolean) => void;
  afterOpenChange?: (open: boolean) => void;
  onPopupClick?: (e: MouseEvent) => void;
  open?: boolean;
  defaultOpen?: boolean;
  placement?: PopupPlacement;
  trigger?: PopupTrigger | PopupTrigger[];
  arrow?: boolean | { pointAtCenter?: boolean };
  autoAdjustOverflow?: boolean | Record<string, any>;
  color?: AntdPresetColorKey | (string & {});
  mouseEnterDelay?: number;
  mouseLeaveDelay?: number;
  zIndex?: number;
  getPopupContainer?: (el: HTMLElement) => HTMLElement;
  destroyOnHidden?: boolean;
  overlayClassName?: string;
  overlayStyle?: JSX.CSSProperties;
}
