import type { ParentProps } from "solid-js";
import type { JSX } from "@solidjs/web";
import type { SemanticProps } from "_utils/index";
import type { ButtonProps, ButtonType } from "../button/types";

export type ModalSlots =
  | "root"
  | "mask"
  | "container"
  | "wrapper"
  | "header"
  | "title"
  | "body"
  | "footer"
  | "close";

export type ModalBreakpoint = "xs" | "sm" | "md" | "lg" | "xl" | "xxl" | "xxxl";
export type ModalWidth = number | string | Partial<Record<ModalBreakpoint, number | string>>;

export type ModalClosableConfig =
  | boolean
  | {
      closeIcon?: JSX.Element;
      disabled?: boolean;
      "aria-label"?: string;
      onClose?: () => void;
      afterClose?: () => void;
    };

export type ModalMaskConfig =
  | boolean
  | {
      enabled?: boolean;
      blur?: boolean;
      closable?: boolean;
    };

export type ModalFooterExtra = {
  OkBtn: () => JSX.Element;
  CancelBtn: () => JSX.Element;
};

export interface ModalProps extends ParentProps, SemanticProps<ModalSlots, ModalProps> {
  open?: boolean;
  title?: JSX.Element;
  footer?: JSX.Element | null | ((originNode: JSX.Element, extra: ModalFooterExtra) => JSX.Element);
  width?: ModalWidth;
  centered?: boolean;
  closable?: ModalClosableConfig;
  closeIcon?: JSX.Element;
  okText?: JSX.Element;
  okType?: ButtonType;
  okButtonProps?: ButtonProps;
  confirmLoading?: boolean;
  cancelText?: JSX.Element;
  cancelButtonProps?: ButtonProps;
  mask?: ModalMaskConfig;
  maskClosable?: boolean;
  keyboard?: boolean;
  loading?: boolean;
  destroyOnHidden?: boolean;
  destroyOnClose?: boolean;
  forceRender?: boolean;
  scrollLock?: boolean;
  modalRender?: (node: JSX.Element) => JSX.Element;
  afterClose?: () => void;
  afterOpenChange?: (open: boolean) => void;
  zIndex?: number;
  getContainer?: false | HTMLElement | (() => HTMLElement);
  wrapClassName?: string;
  wrapProps?: JSX.HTMLAttributes<HTMLDivElement>;
  rootStyle?: JSX.CSSProperties;
  mousePosition?: { x: number; y: number } | null;
  focusTriggerAfterClose?: boolean;
  focusable?: { trap?: boolean; focusTriggerAfterClose?: boolean };
  transitionName?: string;
  maskTransitionName?: string;
  "aria-label"?: string;
  "aria-labelledby"?: string;
  onOk?: (e: MouseEvent) => void | Promise<unknown>;
  onCancel?: (e: MouseEvent | KeyboardEvent) => void;
  onClose?: () => void;
}

export type ModalConfirmType = "info" | "success" | "error" | "warning" | "warn" | "confirm";

export interface ModalFuncProps extends Omit<ModalProps, "open" | "children"> {
  type?: ModalConfirmType;
  content?: JSX.Element;
  icon?: JSX.Element | null;
  okCancel?: boolean;
  autoFocusButton?: null | "ok" | "cancel";
}

export type ModalConfigUpdate = ModalFuncProps | ((prevConfig: ModalFuncProps) => ModalFuncProps);

export interface ModalInstance {
  destroy: () => void;
  update: (configUpdate: ModalConfigUpdate) => void;
  then: Promise<boolean>["then"];
}

export type ModalStaticFunc = (props: ModalFuncProps) => ModalInstance;

export interface ModalStaticFunctions {
  info: ModalStaticFunc;
  success: ModalStaticFunc;
  error: ModalStaticFunc;
  warning: ModalStaticFunc;
  warn: ModalStaticFunc;
  confirm: ModalStaticFunc;
}

export interface ModalGlobalConfig {
  rootPrefixCls?: string;
}
