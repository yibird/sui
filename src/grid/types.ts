import type { ParentProps } from "solid-js";
import type { JSX } from "@solidjs/web";
import type { SemanticProps } from "_utils/index";
import type { Breakpoint } from "_hooks/useBreakpoint";

export type Gutter = number | string | Partial<Record<Breakpoint, number | string>>;
export type RowAlign = "top" | "middle" | "bottom" | "stretch";
export type RowJustify =
  | "start"
  | "end"
  | "center"
  | "space-around"
  | "space-between"
  | "space-evenly";

export interface GridContextValue {
  gutter: [number | string, number | string];
}

export interface RowProps
  extends
    ParentProps,
    SemanticProps<"root", RowProps>,
    Omit<JSX.HTMLAttributes<HTMLDivElement>, "style" | "class" | "children"> {
  gutter?: Gutter | [Gutter, Gutter];
  align?: RowAlign | Partial<Record<Breakpoint, RowAlign>>;
  justify?: RowJustify | Partial<Record<Breakpoint, RowJustify>>;
  wrap?: boolean;
}

export interface ColSize {
  span?: number;
  offset?: number;
  order?: number;
  pull?: number;
  push?: number;
  flex?: string | number;
}

export interface ColProps
  extends
    ParentProps,
    SemanticProps<"root", ColProps>,
    Omit<JSX.HTMLAttributes<HTMLDivElement>, "style" | "class" | "children"> {
  span?: number;
  offset?: number;
  order?: number;
  pull?: number;
  push?: number;
  flex?: string | number;
  xs?: number | ColSize;
  sm?: number | ColSize;
  md?: number | ColSize;
  lg?: number | ColSize;
  xl?: number | ColSize;
  xxl?: number | ColSize;
  xxxl?: number | ColSize;
}
