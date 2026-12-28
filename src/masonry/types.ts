import type { JSX } from "@solidjs/web";
import type { SemanticProps } from "_utils/index";
import type { Breakpoint } from "_hooks/useBreakpoint";

export type MasonrySlots = "root" | "item";
export type MasonrySemanticName = MasonrySlots;

export interface MasonryItemType<T = unknown> {
  key: string | number;
  data: T;
  column?: number;
  height?: number;
  children?: JSX.Element;
}

export type MasonryGutter = number | Partial<Record<Breakpoint, number>>;

export interface MasonryProps<T = unknown> extends SemanticProps<MasonrySlots, MasonryProps<T>> {
  items: MasonryItemType<T>[];
  columns?: number | Partial<Record<Breakpoint, number>>;
  gutter?: MasonryGutter | [MasonryGutter, MasonryGutter];
  sequential?: boolean;
  fresh?: boolean;
  itemRender?: (item: MasonryItemType<T> & { index: number }) => JSX.Element;
  onLayoutChange?: (sortInfo: Array<{ key: string | number; column: number }>) => void;
}
