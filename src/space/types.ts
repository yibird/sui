import type { ParentProps } from "solid-js";
import type { JSX } from "@solidjs/web";
import type { SemanticProps } from "_utils/index";
import type { SizeType, VariantType } from "../config-provider/types";

export type SpaceSlots = "root" | "item" | "separator";
export type SpaceSemanticName = SpaceSlots;
export type SpaceSize = SizeType | number;

export interface SpaceProps extends ParentProps, SemanticProps<SpaceSlots, SpaceProps> {
  align?: "start" | "end" | "center" | "baseline" | "stretch";
  direction?: "horizontal" | "vertical";
  /** Ant Design 6 alias for direction */
  orientation?: "horizontal" | "vertical";
  /** Ant Design 6 shorthand for vertical orientation */
  vertical?: boolean;
  size?: SpaceSize | [SpaceSize, SpaceSize];
  split?: JSX.Element;
  /** Ant Design 6 / antdv-next alias for split */
  separator?: JSX.Element;
  wrap?: boolean;
}

export interface SpaceCompactProps extends ParentProps, SemanticProps<"root", SpaceCompactProps> {
  block?: boolean;
  direction?: "horizontal" | "vertical";
  /** Ant Design 6 alias for direction */
  orientation?: "horizontal" | "vertical";
  /** Ant Design 6 shorthand for vertical orientation */
  vertical?: boolean;
  size?: SizeType;
}

export interface SpaceAddonProps extends ParentProps, SemanticProps<"root", SpaceAddonProps> {
  variant?: VariantType;
  disabled?: boolean;
  status?: "error" | "warning";
}
