import type { ParentProps } from "solid-js";
import type { SemanticProps } from "_utils/index";

export type BorderBeamSlots = "root" | "track";

export interface BorderBeamColorStop {
  color: string;
  percent: number;
}

export type BorderBeamColor = string;
export type BorderBeamGradient = BorderBeamColorStop[];

export interface BorderBeamItem {
  color?: string | BorderBeamColorStop[];
  count?: number;
  duration?: number;
  lineWidth?: string | number;
  outset?: string | number;
  size?: string | number;
}

export interface BorderBeamProps
  extends ParentProps, SemanticProps<BorderBeamSlots, BorderBeamProps> {
  color?: string | BorderBeamColorStop[];
  count?: number;
  duration?: number;
  items?: BorderBeamItem[];
  lineWidth?: string | number;
  outset?: string | number;
  size?: string | number;
}
