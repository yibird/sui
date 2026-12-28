import type { ParentProps } from "solid-js";
import type { JSX } from "@solidjs/web";
import type { SemanticProps } from "_utils/index";

export type SpinSlots =
  | "root"
  | "wrapper"
  | "section"
  | "indicator"
  | "dot"
  | "tip"
  | "description"
  | "container"
  | "mask";

export interface SpinRef {
  nativeElement: HTMLDivElement | undefined;
}

export interface SpinProps extends ParentProps, SemanticProps<SpinSlots, SpinProps> {
  spinning?: boolean;
  size?: "small" | "default" | "middle" | "medium" | "large";
  tip?: JSX.Element;
  description?: JSX.Element;
  delay?: number;
  indicator?: JSX.Element;
  fullscreen?: boolean;
  percent?: number | "auto";
  wrapperClassName?: string;
  ref?: (api: SpinRef) => void;
}
