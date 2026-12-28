import type { JSX } from "@solidjs/web";
import type { SemanticProps } from "_utils/index";
import type { SizeType } from "../config-provider/types";
import type { TooltipProps } from "../tooltip/types";

export type SegmentedSlots = "root" | "group" | "thumb" | "item" | "icon" | "label";
export type SegmentedValue = string | number;
export type SegmentedOrientation = "horizontal" | "vertical";

export interface SegmentedLabeledOption<T extends SegmentedValue = SegmentedValue> {
  label?: JSX.Element;
  value: T;
  icon?: JSX.Element;
  disabled?: boolean;
  class?: string;
  title?: string;
  tooltip?: JSX.Element | Omit<TooltipProps, "children">;
}

export type SegmentedOption<T extends SegmentedValue = SegmentedValue> =
  | T
  | SegmentedLabeledOption<T>;

export interface SegmentedProps<T extends SegmentedValue = SegmentedValue> extends SemanticProps<
  SegmentedSlots,
  SegmentedProps<T>
> {
  options: SegmentedOption<T>[];
  value?: T;
  defaultValue?: T;
  onChange?: (value: T) => void;
  block?: boolean;
  disabled?: boolean;
  size?: SizeType;
  vertical?: boolean;
  orientation?: SegmentedOrientation;
  shape?: "default" | "round";
  name?: string;
  iconRender?: (option: SegmentedLabeledOption<T>) => JSX.Element;
  labelRender?: (option: SegmentedLabeledOption<T>) => JSX.Element;
}
