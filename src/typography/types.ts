import type { ParentProps } from "solid-js";
import type { JSX } from "@solidjs/web";
import type { SemanticProps } from "_utils/index";
import type { TooltipProps } from "../tooltip/types";

export type TypographySlots =
  | "root"
  | "copy"
  | "edit"
  | "expand"
  | "actions"
  | "action"
  | "textarea";
export type TypographyType = "secondary" | "success" | "warning" | "danger";

export interface CopyConfig {
  text?: string | (() => Promise<string> | string);
  onCopy?: (e?: MouseEvent) => void;
  icon?: [JSX.Element, JSX.Element] | JSX.Element;
  tooltips?: boolean | [JSX.Element, JSX.Element];
  format?: "text/plain" | "text/html";
  tabIndex?: number;
}

export interface EditConfig {
  editing?: boolean;
  icon?: JSX.Element;
  tooltip?: boolean | JSX.Element;
  text?: string;
  maxLength?: number;
  autoSize?: boolean | { minRows?: number; maxRows?: number };
  triggerType?: Array<"icon" | "text">;
  enterIcon?: JSX.Element;
  tabIndex?: number;
  onStart?: () => void;
  onChange?: (value: string) => void;
  onCancel?: () => void;
  onEnd?: () => void;
}

export interface EllipsisConfig {
  rows?: number;
  expandable?: boolean | "collapsible";
  expanded?: boolean;
  defaultExpanded?: boolean;
  suffix?: string;
  symbol?: JSX.Element | ((expanded: boolean) => JSX.Element);
  tooltip?: boolean | JSX.Element | Omit<TooltipProps, "children">;
  onExpand?: (e: MouseEvent, info: { expanded: boolean }) => void;
  onEllipsis?: (ellipsis: boolean) => void;
}

export interface ActionsConfig {
  placement?: "start" | "end";
}

export interface ShimmerConfig {
  duration?: number | [motionTime: number, waitTime: number];
}

export interface BaseTypographyProps
  extends ParentProps, SemanticProps<TypographySlots, BaseTypographyProps> {
  type?: TypographyType;
  disabled?: boolean;
  mark?: boolean;
  code?: boolean;
  keyboard?: boolean;
  underline?: boolean;
  delete?: boolean;
  strong?: boolean;
  italic?: boolean;
  copyable?: boolean | CopyConfig;
  editable?: boolean | EditConfig;
  ellipsis?: boolean | EllipsisConfig;
  shimmer?: boolean | ShimmerConfig;
  actions?: ActionsConfig;
  direction?: "ltr" | "rtl";
  title?: string;
  id?: string;
}

export interface TypographyTitleProps extends BaseTypographyProps {
  level?: 1 | 2 | 3 | 4 | 5;
}

export interface TypographyLinkProps extends BaseTypographyProps {
  href?: string;
  target?: string;
  rel?: string;
  onClick?: JSX.EventHandler<HTMLAnchorElement, MouseEvent>;
}

export type TypographyTextProps = BaseTypographyProps;
export type TypographyParagraphProps = BaseTypographyProps;
