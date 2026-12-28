import type { JSX } from "@solidjs/web";
import type { SemanticProps } from "_utils/index";

export type NotificationSlots =
  | "root"
  | "wrapper"
  | "icon"
  | "section"
  | "title"
  | "description"
  | "close"
  | "actions"
  | "progress"
  | "list"
  | "listContent";

export type NotificationType = "info" | "success" | "warning" | "error";

export type NotificationPlacement =
  | "top"
  | "topLeft"
  | "topRight"
  | "bottom"
  | "bottomLeft"
  | "bottomRight";

export interface NotificationArgsProps extends SemanticProps<
  NotificationSlots,
  NotificationArgsProps
> {
  key?: string | number;
  title?: JSX.Element;
  /** Alias for title */
  message?: JSX.Element;
  description?: JSX.Element;
  actions?: JSX.Element;
  /** Alias for actions */
  btn?: JSX.Element;
  icon?: JSX.Element;
  type?: NotificationType;
  placement?: NotificationPlacement;
  duration?: number | false | null;
  showProgress?: boolean;
  pauseOnHover?: boolean;
  closable?: boolean | { closeIcon?: JSX.Element; disabled?: boolean; onClose?: () => void };
  closeIcon?: JSX.Element;
  role?: "alert" | "status";
  props?: JSX.HTMLAttributes<HTMLDivElement>;
  onClose?: () => void;
  onClick?: () => void;
}

export interface NotificationConfigOptions {
  placement?: NotificationPlacement;
  top?: number | string;
  bottom?: number | string;
  duration?: number | false | null;
  showProgress?: boolean;
  maxCount?: number;
  stack?: boolean | { threshold?: number };
  pauseOnHover?: boolean;
  closeIcon?: JSX.Element;
  rtl?: boolean;
  prefixCls?: string;
  classes?: NotificationArgsProps["classes"];
  styles?: NotificationArgsProps["styles"];
  getContainer?: () => HTMLElement;
}

export interface NotificationInstance {
  open: (args: NotificationArgsProps) => void;
  info: (args: NotificationArgsProps) => void;
  success: (args: NotificationArgsProps) => void;
  warning: (args: NotificationArgsProps) => void;
  error: (args: NotificationArgsProps) => void;
  destroy: (key?: string | number) => void;
}
