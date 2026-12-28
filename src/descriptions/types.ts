import type { ParentProps } from "solid-js";
import type { JSX } from "@solidjs/web";
import type { SemanticProps } from "_utils/index";
import type { Breakpoint } from "_hooks/useBreakpoint";

export type DescriptionsSlots =
  | "root"
  | "header"
  | "title"
  | "extra"
  | "view"
  | "row"
  | "label"
  | "content";

export type DescriptionsSpanType =
  | number
  | "filled"
  | Partial<Record<Breakpoint, number | "filled">>;

export interface DescriptionsItemType {
  key?: string | number;
  label?: JSX.Element;
  children?: JSX.Element;
  /** Antdv Next alias for children */
  content?: JSX.Element;
  span?: DescriptionsSpanType;
  labelStyle?: JSX.CSSProperties;
  contentStyle?: JSX.CSSProperties;
  class?: string;
  style?: JSX.CSSProperties;
}

export interface DescriptionsItemProps extends ParentProps {
  key?: string | number;
  label?: JSX.Element;
  content?: JSX.Element;
  span?: DescriptionsSpanType;
  labelStyle?: JSX.CSSProperties;
  contentStyle?: JSX.CSSProperties;
  class?: string;
  style?: JSX.CSSProperties;
}

export type DescriptionsRenderItem = (params: {
  item: DescriptionsItemType;
  index: number;
  value: any;
}) => JSX.Element;

export interface DescriptionsProps
  extends ParentProps, SemanticProps<DescriptionsSlots, DescriptionsProps> {
  id?: string;
  title?: JSX.Element;
  extra?: JSX.Element;
  bordered?: boolean;
  column?: number | Partial<Record<Breakpoint, number>>;
  size?: "large" | "medium" | "small" | "default" | "middle";
  layout?: "horizontal" | "vertical";
  colon?: boolean;
  items?: DescriptionsItemType[];
  labelRender?: DescriptionsRenderItem;
  contentRender?: DescriptionsRenderItem;
}
