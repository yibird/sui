import type { ParentProps } from "solid-js";
import type { JSX, ValidComponent } from "@solidjs/web";
import type { SemanticProps } from "_utils/index";
import type { SizeType } from "../config-provider/types";

export type FlexSlots = "root";

export interface FlexProps
  extends
    ParentProps,
    SemanticProps<FlexSlots, FlexProps>,
    Omit<JSX.HTMLAttributes<HTMLElement>, "style" | "class" | "children"> {
  vertical?: boolean;
  /** Ant Design v6 orientation alias */
  orientation?: "horizontal" | "vertical";
  wrap?: boolean | "wrap" | "nowrap" | "wrap-reverse";
  justify?: JSX.CSSProperties["justify-content"];
  align?: JSX.CSSProperties["align-items"];
  flex?: JSX.CSSProperties["flex"];
  gap?: SizeType | number | string;
  component?: ValidComponent;
}
