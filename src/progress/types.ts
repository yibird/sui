import type { JSX } from "@solidjs/web";
import type { SemanticProps } from "_utils/index";
import type { SizeType } from "../config-provider/types";

export type ProgressSlots = "root" | "body" | "rail" | "track" | "indicator";
export type ProgressType = "line" | "circle" | "dashboard";
export type ProgressStatus = "normal" | "exception" | "active" | "success";
export type ProgressGapPlacement = "top" | "bottom" | "start" | "end";
export type ProgressGapPosition = "top" | "bottom" | "left" | "right";
export type ProgressSize =
  | SizeType
  | number
  | [number | string, number]
  | { width?: number | string; height?: number };

export interface ProgressGradient {
  from?: string;
  to?: string;
  direction?: string;
  [percent: string]: string | undefined;
}

export type StringGradients = Record<string, string | undefined>;
export type ProgressStrokeColor = string | string[] | ProgressGradient;

export interface SuccessProps {
  percent?: number;
  strokeColor?: string;
}

export interface ProgressStepsConfig {
  count: number;
  gap: number;
}

export interface PercentPositionType {
  align?: "start" | "center" | "end";
  type?: "inner" | "outer";
}

export interface ProgressProps extends SemanticProps<ProgressSlots, ProgressProps> {
  type?: ProgressType;
  percent?: number;
  format?: (percent?: number, successPercent?: number) => JSX.Element;
  status?: ProgressStatus;
  showInfo?: boolean;
  strokeWidth?: number;
  strokeLinecap?: "round" | "butt" | "square";
  strokeColor?: ProgressStrokeColor;
  railColor?: string;
  /** Ant Design v5 alias for railColor */
  trailColor?: string;
  success?: SuccessProps;
  size?: ProgressSize;
  steps?: number | ProgressStepsConfig;
  rounding?: (step: number) => number;
  percentPosition?: PercentPositionType;
  gapDegree?: number;
  gapPlacement?: ProgressGapPlacement;
  /** Ant Design v5 alias for gapPlacement */
  gapPosition?: ProgressGapPosition;
  title?: string;
}
