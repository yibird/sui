import type { JSX } from "@solidjs/web";
import type { SemanticProps } from "_utils/index";

export type AlertSlots =
  | "root"
  | "icon"
  | "section"
  | "content"
  | "title"
  | "description"
  | "actions"
  | "action"
  | "close";
export type AlertType = "success" | "info" | "warning" | "error";
export type AlertVariant = "outlined" | "filled" | "borderless";

export interface AlertClosableConfig {
  closeIcon?: JSX.Element | boolean;
  disabled?: boolean;
  afterClose?: () => void;
  onClose?: (e: MouseEvent) => void;
  "aria-label"?: string;
}

export interface AlertRef {
  nativeElement: HTMLDivElement | undefined;
}

export interface AlertProps extends SemanticProps<AlertSlots, AlertProps> {
  id?: string;
  type?: AlertType;
  variant?: AlertVariant;
  role?: JSX.HTMLAttributes<HTMLDivElement>["role"];
  message?: JSX.Element;
  title?: JSX.Element;
  description?: JSX.Element;
  showIcon?: boolean;
  icon?: JSX.Element;
  successIcon?: JSX.Element;
  infoIcon?: JSX.Element;
  warningIcon?: JSX.Element;
  errorIcon?: JSX.Element;
  closable?: boolean | AlertClosableConfig;
  closeIcon?: JSX.Element | boolean;
  closeText?: JSX.Element;
  banner?: boolean;
  action?: JSX.Element;
  onClose?: (e: MouseEvent) => void;
  afterClose?: () => void;
  onClick?: (e: MouseEvent) => void;
  onMouseEnter?: (e: MouseEvent) => void;
  onMouseLeave?: (e: MouseEvent) => void;
  ref?: (api: AlertRef) => void;
}
