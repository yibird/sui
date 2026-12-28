import type { ParentProps } from "solid-js";
import type { JSX } from "@solidjs/web";
import type { AntdPresetColorKey, SemanticProps } from "_utils/index";

export type BadgeSlots = "root" | "indicator" | "text" | "content";
export type BadgeStatus = "success" | "processing" | "default" | "error" | "warning";

export interface BadgeProps extends ParentProps, SemanticProps<BadgeSlots, BadgeProps> {
  count?: JSX.Element;
  showZero?: boolean;
  overflowCount?: number;
  dot?: boolean;
  scrollNumberPrefixCls?: string;
  status?: BadgeStatus;
  text?: JSX.Element;
  color?: AntdPresetColorKey | (string & {});
  size?: "default" | "medium" | "small";
  offset?: [number | string, number | string];
  title?: string | null | false;
}

export interface RibbonProps
  extends ParentProps, SemanticProps<"root" | "ribbon" | "indicator" | "content", RibbonProps> {
  text?: JSX.Element;
  color?: AntdPresetColorKey | (string & {});
  placement?: "start" | "end";
}
