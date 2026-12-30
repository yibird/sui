import type { JSX } from "@solidjs/web";
import type { SemanticProps } from "_utils/index";

export type StepsSlots =
  | "root"
  | "item"
  | "icon"
  | "content"
  | "title"
  | "subtitle"
  | "description"
  | "rail"
  | "itemWrapper"
  | "itemIcon"
  | "itemSection"
  | "itemHeader"
  | "itemTitle"
  | "itemSubtitle"
  | "itemContent"
  | "itemRail";

export type StepStatus = "wait" | "process" | "finish" | "error";

export interface StepItem {
  key?: string | number;
  title?: JSX.Element;
  subTitle?: JSX.Element;
  description?: JSX.Element;
  content?: JSX.Element;
  icon?: JSX.Element;
  status?: StepStatus;
  disabled?: boolean;
  onClick?: (e: MouseEvent) => void;
}

export type StepsProgressDotRender = (
  iconDot: JSX.Element,
  info: {
    index: number;
    status: StepStatus;
    title?: JSX.Element;
    description?: JSX.Element;
    content?: JSX.Element;
  }
) => JSX.Element;

export interface StepsProps extends SemanticProps<StepsSlots, StepsProps> {
  current?: number;
  initial?: number;
  direction?: "horizontal" | "vertical";
  /** Ant Design 6 alias for direction */
  orientation?: "horizontal" | "vertical";
  labelPlacement?: "horizontal" | "vertical";
  /** Ant Design 6 alias for labelPlacement */
  titlePlacement?: "horizontal" | "vertical";
  size?: "default" | "medium" | "small";
  status?: StepStatus;
  type?: "default" | "navigation" | "inline" | "panel" | "dot";
  variant?: "filled" | "outlined";
  ellipsis?: boolean;
  progressDot?: boolean | StepsProgressDotRender;
  iconRender?: (
    oriNode: JSX.Element,
    info: { index: number; active: boolean; item: StepItem }
  ) => JSX.Element;
  maxCount?: number;
  offset?: number;
  percent?: number;
  responsive?: boolean;
  items?: StepItem[];
  onChange?: (current: number) => void;
}
