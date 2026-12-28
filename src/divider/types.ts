import type { ParentProps } from "solid-js";
import type { SemanticProps } from "_utils/index";
import type { SizeType } from "../config-provider/types";

export type DividerSlots = "root" | "rail" | "content";
export type DividerSemanticName = DividerSlots;
export type TitlePlacement = "left" | "right" | "center" | "start" | "end";

export interface DividerProps extends ParentProps, SemanticProps<DividerSlots, DividerProps> {
  type?: "horizontal" | "vertical";
  orientation?: "horizontal" | "vertical" | "left" | "right" | "center";
  /** Ant Design 6 shorthand for vertical orientation */
  vertical?: boolean;
  /** Title alignment (Ant Design 5/6 & antdv-next) */
  titlePlacement?: TitlePlacement;
  orientationMargin?: number | string;
  dashed?: boolean;
  variant?: "solid" | "dashed" | "dotted";
  plain?: boolean;
  size?: SizeType;
  id?: string;
  "aria-label"?: string;
}
