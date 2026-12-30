import type { JSX } from "@solidjs/web";
import type { SemanticProps } from "_utils/index";

export type MessageSlots =
  | "root"
  | "list"
  | "listContent"
  | "wrapper"
  | "icon"
  | "title"
  | "content"
  | "text";
export type MessageType = "info" | "success" | "warning" | "error" | "loading";

export interface MessageArgsProps extends SemanticProps<MessageSlots, MessageArgsProps> {
  key?: string | number;
  content: JSX.Element;
  duration?: number;
  type?: MessageType;
  icon?: JSX.Element;
  closable?: boolean;
  closeIcon?: JSX.Element;
  showProgress?: boolean;
  pauseOnHover?: boolean;
  onClose?: () => void;
  onClick?: (e: MouseEvent) => void;
}

export interface MessageConfigOptions {
  top?: number | string;
  duration?: number;
  maxCount?: number;
  prefixCls?: string;
  pauseOnHover?: boolean;
  rtl?: boolean;
  stack?: boolean | { threshold?: number };
  getContainer?: () => HTMLElement;
  transitionName?: string;
  classes?: MessageArgsProps["classes"];
  styles?: MessageArgsProps["styles"];
}

export interface MessageTypeHandle {
  (): void;
  then: Promise<void>["then"];
}

export interface MessageInstance {
  open: (args: MessageArgsProps) => MessageTypeHandle;
  info: (
    content: JSX.Element | MessageArgsProps,
    duration?: number | (() => void),
    onClose?: () => void
  ) => MessageTypeHandle;
  success: (
    content: JSX.Element | MessageArgsProps,
    duration?: number | (() => void),
    onClose?: () => void
  ) => MessageTypeHandle;
  warning: (
    content: JSX.Element | MessageArgsProps,
    duration?: number | (() => void),
    onClose?: () => void
  ) => MessageTypeHandle;
  error: (
    content: JSX.Element | MessageArgsProps,
    duration?: number | (() => void),
    onClose?: () => void
  ) => MessageTypeHandle;
  loading: (
    content: JSX.Element | MessageArgsProps,
    duration?: number | (() => void),
    onClose?: () => void
  ) => MessageTypeHandle;
  destroy: (key?: string | number) => void;
}
