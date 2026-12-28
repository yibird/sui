import type { Accessor } from "solid-js";
import type { JSX } from "@solidjs/web";

export type VirtualKey = string | number;
export type VirtualScrollAlign = "top" | "bottom" | "auto";

export type VirtualScrollTarget =
  | number
  | { top?: number; left?: number }
  | { index: number; align?: VirtualScrollAlign; offset?: number }
  | { key: VirtualKey; align?: VirtualScrollAlign; offset?: number };

export interface VirtualRangeWindow {
  isVirtual: boolean;
  startIndex: number;
  endIndex: number;
  offsetTop: number;
  bottomPad: number;
  totalHeight: number | undefined;
}

export interface VirtualRangeOptions<T> {
  items: Accessor<readonly T[]>;
  scrollTop: Accessor<number>;
  viewportHeight: Accessor<number | undefined>;
  itemHeight: Accessor<number>;
  getItemHeight?: (item: T, index: number) => number;
  getItemKey?: (item: T, index: number) => VirtualKey;
  enabled?: Accessor<boolean>;
  threshold?: Accessor<number>;
  overscan?: Accessor<number>;
}

export interface VirtualRangeResult<T> {
  isVirtual: Accessor<boolean>;
  range: Accessor<VirtualRangeWindow>;
  visibleItems: Accessor<readonly T[]>;
  totalHeight: Accessor<number>;
  getItemOffset: (index: number) => { top: number; height: number };
  measureSize: (key: VirtualKey, height: number) => void;
  clearMeasured: () => void;
  resolveScrollTop: (
    index: number,
    currentTop: number,
    viewportHeight: number,
    align?: VirtualScrollAlign,
    offset?: number
  ) => number;
}

export interface VirtualListRef {
  scrollTo: (target?: VirtualScrollTarget) => void;
  getScrollElement: () => HTMLDivElement | undefined;
  getScrollTop: () => number;
}

export interface VirtualListProps<T> {
  items: readonly T[];
  itemKey: (item: T) => VirtualKey;
  itemHeight: number;
  getItemHeight?: (item: T, index: number) => number;
  height?: number | string;
  maxHeight?: number | string;
  scrollWidth?: number | string;
  virtual?: boolean;
  threshold?: number;
  overscan?: number;
  measure?: boolean;
  children: (
    item: Accessor<T>,
    index: Accessor<number>,
    itemRef: (el: HTMLElement | undefined) => void
  ) => JSX.Element;
  overlay?: JSX.Element;
  id?: string;
  role?: JSX.AriaAttributes["role"];
  "aria-multiselectable"?: "true" | "false";
  "aria-label"?: string;
  class?: string;
  style?: JSX.CSSProperties;
  spacerClass?: string;
  spacerStyle?: JSX.CSSProperties;
  innerClass?: string;
  innerStyle?: JSX.CSSProperties;
  onScroll?: (e: Event, scrollTop: number) => void;
  ref?: (api: VirtualListRef) => void;
}
