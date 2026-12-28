import { createMemo, createSignal, onSettled, untrack } from "solid-js";
import { clamp, isNumber } from "_utils/index";
import type {
  VirtualKey,
  VirtualRangeOptions,
  VirtualRangeResult,
  VirtualRangeWindow,
  VirtualScrollAlign,
} from "./types";

const DEFAULT_FALLBACK_HEIGHT = 32;
const DEFAULT_OVERSCAN = 4;
const MIN_MEASURE_DELTA = 0.5;

function sanitizeHeight(value: number | undefined, fallback: number): number {
  return value !== undefined && Number.isFinite(value) && value > 0 ? value : fallback;
}

function isSameVirtualRangeWindow(a: VirtualRangeWindow, b: VirtualRangeWindow): boolean {
  return (
    a.isVirtual === b.isVirtual &&
    a.startIndex === b.startIndex &&
    a.endIndex === b.endIndex &&
    a.offsetTop === b.offsetTop &&
    a.bottomPad === b.bottomPad &&
    a.totalHeight === b.totalHeight
  );
}

/**
 * Build a compact prefix-sum offset table (`length + 1`) for variable-height rows.
 * `offsets[i]` is the top position of row `i`, and `offsets[length]` is total height.
 */
export function buildPrefixOffsets<T>(
  items: readonly T[],
  fallbackHeight: number,
  getItemHeight?: (item: T, index: number) => number,
  getItemKey?: (item: T, index: number) => VirtualKey,
  measured?: ReadonlyMap<VirtualKey, number>
): Float64Array {
  const count = items.length;
  const offsets = new Float64Array(count + 1);
  const safeFallback = sanitizeHeight(fallbackHeight, DEFAULT_FALLBACK_HEIGHT);
  const hasMeasured = Boolean(measured && measured.size > 0 && getItemKey);
  let sum = 0;

  for (let i = 0; i < count; i++) {
    const item = items[i];
    const measuredH = hasMeasured ? measured!.get(getItemKey!(item, i)) : undefined;
    const rawH =
      measuredH !== undefined ? measuredH : getItemHeight ? getItemHeight(item, i) : safeFallback;
    sum += sanitizeHeight(rawH, safeFallback);
    offsets[i + 1] = sum;
  }
  return offsets;
}

/**
 * Binary search the smallest item index whose bottom edge (`offsets[i + 1]`) exceeds `scrollTop`.
 */
export function findOffsetIndex(offsets: Float64Array, count: number, scrollTop: number): number {
  if (count <= 0 || scrollTop <= 0) return 0;
  if (scrollTop >= offsets[count]) return count;
  let lo = 0;
  let hi = count - 1;
  let ans = count;
  while (lo <= hi) {
    const mid = (lo + hi) >>> 1;
    if (offsets[mid + 1] > scrollTop) {
      ans = mid;
      hi = mid - 1;
    } else {
      lo = mid + 1;
    }
  }
  return ans;
}

/**
 * Binary search the smallest item index whose top edge (`offsets[i]`) is at or past `scrollBottom`.
 */
export function findOffsetEndIndex(
  offsets: Float64Array,
  count: number,
  scrollBottom: number,
  fromIndex = 0
): number {
  if (count <= 0) return 0;
  const start = Math.max(0, Math.min(count, fromIndex));
  if (start >= count) return count;
  let lo = start;
  let hi = count - 1;
  let ans = count;
  while (lo <= hi) {
    const mid = (lo + hi) >>> 1;
    if (offsets[mid] >= scrollBottom) {
      ans = mid;
      hi = mid - 1;
    } else {
      lo = mid + 1;
    }
  }
  return ans;
}

/**
 * Compute the visible virtual window using either O(1) uniform-height arithmetic
 * or O(log N) binary search over a `Float64Array` prefix-sum table.
 */
export function computeVirtualRange(params: {
  count: number;
  isVirtual: boolean;
  scrollTop: number;
  viewportHeight: number;
  itemHeight: number;
  overscan: number;
  prefixOffsets: Float64Array | null;
}): VirtualRangeWindow {
  const { count, isVirtual, scrollTop, viewportHeight, itemHeight, overscan, prefixOffsets } =
    params;

  if (!isVirtual) {
    return {
      isVirtual: false,
      startIndex: 0,
      endIndex: count,
      offsetTop: 0,
      bottomPad: 0,
      totalHeight: undefined,
    };
  }

  if (count <= 0) {
    return {
      isVirtual: true,
      startIndex: 0,
      endIndex: 0,
      offsetTop: 0,
      bottomPad: 0,
      totalHeight: 0,
    };
  }

  const baseH = itemHeight > 0 && Number.isFinite(itemHeight) ? itemHeight : 1;
  const viewH = viewportHeight > 0 && Number.isFinite(viewportHeight) ? viewportHeight : baseH;
  const over = Math.max(0, Math.floor(Number.isFinite(overscan) ? overscan : DEFAULT_OVERSCAN));

  if (prefixOffsets !== null) {
    const totalHeight = prefixOffsets[count];
    const clampedTop = clamp(scrollTop, 0, Math.max(0, totalHeight - viewH));
    const rawStart = findOffsetIndex(prefixOffsets, count, clampedTop);
    const rawEnd = findOffsetEndIndex(
      prefixOffsets,
      count,
      clampedTop + viewH,
      Math.min(rawStart, count)
    );
    const startIndex = Math.max(0, rawStart - over);
    const endIndex = Math.min(count, rawEnd + over);
    const offsetTop = prefixOffsets[startIndex];
    const bottomPad = Math.max(0, totalHeight - prefixOffsets[endIndex]);
    return {
      isVirtual: true,
      startIndex,
      endIndex,
      offsetTop,
      bottomPad,
      totalHeight,
    };
  }

  const totalHeight = count * baseH;
  const clampedTop = clamp(scrollTop, 0, Math.max(0, totalHeight - viewH));
  const rawStart = Math.min(count, Math.floor(clampedTop / baseH));
  const rawEnd = Math.min(count, Math.ceil((clampedTop + viewH) / baseH));
  const startIndex = Math.max(0, rawStart - over);
  const endIndex = Math.min(count, rawEnd + over);
  const offsetTop = startIndex * baseH;
  const bottomPad = Math.max(0, (count - endIndex) * baseH);
  return {
    isVirtual: true,
    startIndex,
    endIndex,
    offsetTop,
    bottomPad,
    totalHeight,
  };
}

/**
 * Compute target scrollTop to bring an item into view according to alignment and offset.
 */
export function resolveVirtualScrollTop(
  itemTop: number,
  itemHeight: number,
  currentTop: number,
  viewportHeight: number,
  align: VirtualScrollAlign = "auto",
  offset = 0
): number {
  let nextTop = currentTop;
  if (align === "top") {
    nextTop = itemTop + offset;
  } else if (align === "bottom") {
    nextTop = itemTop + itemHeight - viewportHeight + offset;
  } else if (itemTop < currentTop) {
    nextTop = itemTop + offset;
  } else if (itemTop + itemHeight > currentTop + viewportHeight) {
    nextTop = itemTop + itemHeight - viewportHeight + offset;
  } else {
    nextTop = currentTop + offset;
  }
  return Math.max(0, nextTop);
}

/**
 * Reactive virtualization engine with:
 * - O(1) fast path for fixed-height lists (zero prefix-sum allocation)
 * - O(log N) Float64Array prefix-sum binary search for variable/measured-height lists
 * - Structural range equality memo so intra-row micro-scrolls trigger zero list updates
 */
export function useVirtualRange<T>(options: VirtualRangeOptions<T>): VirtualRangeResult<T> {
  const measuredHeights = new Map<VirtualKey, number>();
  const [measureVersion, setMeasureVersion] = createSignal(0);

  onSettled(() => () => {
    measuredHeights.clear();
  });

  const safeItemHeight = () => sanitizeHeight(options.itemHeight(), DEFAULT_FALLBACK_HEIGHT);

  const isVirtual = createMemo(() => {
    if (options.enabled && !options.enabled()) return false;
    const vh = options.viewportHeight();
    if (!isNumber(vh) || vh <= 0) return false;
    const threshold = options.threshold ? options.threshold() : 0;
    if (threshold > 0) return options.items().length > threshold;
    return true;
  });

  const prefixOffsets = createMemo<Float64Array | null>(() => {
    measureVersion();
    const items = options.items();
    if (!options.getItemHeight && measuredHeights.size === 0) return null;
    return buildPrefixOffsets(
      items,
      safeItemHeight(),
      options.getItemHeight,
      options.getItemKey,
      measuredHeights
    );
  });

  const range = createMemo<VirtualRangeWindow>(
    () => {
      const active = isVirtual();
      const count = options.items().length;
      if (!active) {
        return {
          isVirtual: false,
          startIndex: 0,
          endIndex: count,
          offsetTop: 0,
          bottomPad: 0,
          totalHeight: undefined,
        };
      }
      return computeVirtualRange({
        count,
        isVirtual: true,
        scrollTop: options.scrollTop(),
        viewportHeight: options.viewportHeight() ?? 0,
        itemHeight: safeItemHeight(),
        overscan: options.overscan ? options.overscan() : DEFAULT_OVERSCAN,
        prefixOffsets: prefixOffsets(),
      });
    },
    { equals: isSameVirtualRangeWindow }
  );

  const visibleItems = createMemo<readonly T[]>(() => {
    const list = options.items();
    const w = range();
    if (!w.isVirtual) return list;
    if (w.startIndex === 0 && w.endIndex === list.length) return list;
    return list.slice(w.startIndex, w.endIndex);
  });

  const totalHeight = createMemo<number>(() => {
    const offsets = prefixOffsets();
    const len = options.items().length;
    return offsets ? offsets[len] : len * safeItemHeight();
  });

  const getItemOffset = (index: number): { top: number; height: number } =>
    untrack(() => {
      const items = options.items();
      const baseH = safeItemHeight();
      const clampedIdx = Math.max(0, Math.min(items.length - 1, index));
      if (items.length === 0) return { top: 0, height: baseH };
      const offsets = prefixOffsets();
      if (offsets) {
        const top = offsets[clampedIdx];
        const height = offsets[clampedIdx + 1] - top;
        return { top, height };
      }
      return { top: clampedIdx * baseH, height: baseH };
    });

  const measureSize = (key: VirtualKey, height: number): void => {
    if (!Number.isFinite(height) || height <= 0) return;
    const prev = measuredHeights.get(key);
    if (prev !== undefined && Math.abs(prev - height) < MIN_MEASURE_DELTA) return;
    measuredHeights.set(key, height);
    setMeasureVersion((v) => v + 1);
  };

  const clearMeasured = (): void => {
    if (measuredHeights.size === 0) return;
    measuredHeights.clear();
    setMeasureVersion((v) => v + 1);
  };

  const resolveScrollTop = (
    index: number,
    currentTop: number,
    viewportHeight: number,
    align: VirtualScrollAlign = "auto",
    offset = 0
  ): number => {
    const { top, height } = getItemOffset(index);
    return resolveVirtualScrollTop(top, height, currentTop, viewportHeight, align, offset);
  };

  return {
    isVirtual,
    range,
    visibleItems,
    totalHeight,
    getItemOffset,
    measureSize,
    clearMeasured,
    resolveScrollTop,
  };
}
