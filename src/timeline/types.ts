import type { JSX } from "@solidjs/web";
import type { SemanticProps } from "_utils/index";

export type TimelineSlots =
  | "root"
  | "item"
  | "itemWrapper"
  | "itemIcon"
  | "itemSection"
  | "itemHeader"
  | "itemTitle"
  | "itemContent"
  | "itemRail";

export type TimelineItemSlotAlias = TimelineSlots | "root" | "rail" | "content";
export type TimelineMode = "left" | "alternate" | "right" | "start" | "end";
export type TimelineOrientation = "vertical" | "horizontal";
export type TimelineVariant = "outlined" | "filled";

export interface TimelineItemType {
  key?: string | number;
  color?: string;
  content?: JSX.Element;
  children?: JSX.Element;
  title?: JSX.Element;
  label?: JSX.Element;
  icon?: JSX.Element;
  dot?: JSX.Element;
  loading?: boolean;
  pending?: boolean;
  placement?: "start" | "end" | "left" | "right";
  position?: "start" | "end" | "left" | "right";
  class?: string;
  className?: string;
  style?: JSX.CSSProperties;
  classes?: Partial<Record<TimelineItemSlotAlias, string>>;
  styles?: Partial<Record<TimelineItemSlotAlias, JSX.CSSProperties>>;
}

export interface TimelineProps extends SemanticProps<TimelineSlots, TimelineProps> {
  items?: TimelineItemType[];
  mode?: TimelineMode;
  orientation?: TimelineOrientation;
  variant?: TimelineVariant;
  reverse?: boolean;
  titleSpan?: string | number;
  pending?: JSX.Element | boolean;
  pendingDot?: JSX.Element;
  dotRender?: (params: { item: TimelineItemType; index: number }) => JSX.Element;
  labelRender?: (params: { item: TimelineItemType; index: number }) => JSX.Element;
  contentRender?: (params: { item: TimelineItemType; index: number }) => JSX.Element;
  children?: JSX.Element;
}
