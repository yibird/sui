import type { JSX } from "@solidjs/web";
import type { SemanticProps } from "_utils/index";

export type ListySlots = "root" | "item" | "groupHeader";
export type ListyScrollAlign = "top" | "bottom" | "auto";

export type ListyScrollConfig =
  | number
  | { top?: number; left?: number }
  | { key: string | number; align?: ListyScrollAlign; offset?: number }
  | { groupKey: string | number; align?: ListyScrollAlign; offset?: number };

export interface ListyRef {
  scrollTo: (arg?: ListyScrollConfig) => void;
}

export interface ListyGroupConfig<T> {
  key: (item: T, index: number) => string | number;
  title?: (groupKey: string | number, items: T[]) => JSX.Element;
}

export interface ListyProps<T = unknown> extends SemanticProps<ListySlots, ListyProps<T>> {
  items?: T[];
  rowKey?: keyof T | ((item: T, index: number) => string | number);
  itemRender: (item: T, index: number) => JSX.Element;
  height?: number | string;
  itemHeight?: number;
  virtual?: boolean;
  scrollWidth?: number | string;
  group?: ListyGroupConfig<T>;
  sticky?: boolean;
  rowHoverable?: boolean;
  onScroll?: (e: Event) => void;
  ref?: (api: ListyRef) => void;
}
