import type { ParentProps } from "solid-js";
import type { SemanticProps } from "_utils/index";

export type WatermarkSlots = "root" | "layer";

export interface WatermarkFont {
  color?: CanvasFillStrokeStyles["fillStyle"];
  fontSize?: number | string;
  fontWeight?: "normal" | "light" | "lighter" | "bold" | "bolder" | "weight" | number;
  fontFamily?: string;
  fontStyle?: "none" | "normal" | "italic" | "oblique";
  textAlign?: CanvasTextAlign;
}

export interface WatermarkText {
  text: string;
  font?: WatermarkFont;
}

export type WatermarkContent = string | WatermarkText;

export interface WatermarkRef {
  nativeElement: HTMLDivElement | undefined;
}

export interface WatermarkProps extends ParentProps, SemanticProps<WatermarkSlots, WatermarkProps> {
  content?: WatermarkContent | WatermarkContent[];
  image?: string;
  width?: number;
  height?: number;
  rotate?: number;
  zIndex?: number;
  font?: WatermarkFont;
  gap?: [number, number];
  offset?: [number, number];
  inherit?: boolean;
  onRemove?: () => void;
  ref?: (api: WatermarkRef) => void;
}
