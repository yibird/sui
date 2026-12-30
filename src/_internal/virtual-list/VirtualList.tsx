import { createEffect, createMemo, createSignal, For, onSettled, untrack } from "solid-js";
import type { JSX } from "@solidjs/web";
import { isBrowser, isNumber, mergeStyle, toPx } from "_utils/index";
import { useRafFn } from "_hooks/useRafFn";
import { observeResize } from "_hooks/useResizeObserver";
import { resolveVirtualScrollTop, useVirtualRange } from "./useVirtualRange";
import type { VirtualKey, VirtualListProps, VirtualListRef, VirtualScrollAlign } from "./types";

function readElementHeight(el: HTMLElement): number {
  const rectH =
    typeof el.getBoundingClientRect === "function" ? el.getBoundingClientRect().height : 0;
  return rectH > 0 ? rectH : el.offsetHeight;
}

export function VirtualList<T>(props: VirtualListProps<T>) {
  const [scrollTop, setScrollTop] = createSignal(0);
  const scheduleScrollTop = useRafFn((top: number) => setScrollTop(top), { leading: true });
  const [measuredViewportHeight, setMeasuredViewportHeight] = createSignal(0);
  let holderRef: HTMLDivElement | undefined;
  let innerRef: HTMLDivElement | undefined;

  const rowElements = new Map<VirtualKey, HTMLElement>();
  const resizeUnsubs = new Map<VirtualKey, () => void>();
  let holderResizeUnsub: (() => void) | undefined;

  // Lazy key -> index cache, built only when scrollTo({ key }) is invoked
  let cachedItemsRef: readonly T[] | undefined;
  let cachedKeyMap: Map<VirtualKey, number> | undefined;

  const getKeyIndexMap = (): Map<VirtualKey, number> => {
    const list = props.items;
    if (cachedItemsRef !== list || !cachedKeyMap) {
      cachedItemsRef = list;
      const map = new Map<VirtualKey, number>();
      for (let i = 0; i < list.length; i++) {
        const key = props.itemKey(list[i]);
        if (!map.has(key)) map.set(key, i);
      }
      cachedKeyMap = map;
    }
    return cachedKeyMap;
  };

  const numericViewportHeight = (): number | undefined => {
    if (isNumber(props.height) && props.height > 0) return props.height;
    if (isNumber(props.maxHeight) && props.maxHeight > 0) return props.maxHeight;
    return undefined;
  };

  const needsViewportObserver = () =>
    numericViewportHeight() === undefined &&
    props.virtual !== false &&
    (props.height !== undefined || props.maxHeight !== undefined);

  const effectiveViewportHeight = (): number | undefined => {
    const numeric = numericViewportHeight();
    if (numeric !== undefined) return numeric;
    const measured = measuredViewportHeight();
    return measured > 0 ? measured : undefined;
  };

  const vr = useVirtualRange<T>({
    items: () => props.items,
    scrollTop,
    viewportHeight: effectiveViewportHeight,
    itemHeight: () => props.itemHeight,
    getItemHeight: props.getItemHeight,
    getItemKey: (item) => props.itemKey(item),
    enabled: () => props.virtual !== false,
    threshold: () => props.threshold ?? 0,
    overscan: () => props.overscan ?? 4,
  });

  const detachRow = (key: VirtualKey) => {
    rowElements.delete(key);
    const unsub = resizeUnsubs.get(key);
    if (unsub) {
      unsub();
      resizeUnsubs.delete(key);
    }
  };

  const attachRow = (key: VirtualKey, el: HTMLElement | undefined) => {
    if (!props.measure && untrack(vr.isVirtual)) return;
    const prevEl = rowElements.get(key);
    if (prevEl === el) return;
    if (prevEl) detachRow(key);
    if (!el) return;
    rowElements.set(key, el);
    if (props.measure) {
      const initialH = readElementHeight(el);
      if (initialH > 0) vr.measureSize(key, initialH);
      const unsub = observeResize(el, (entry) => {
        const h =
          entry.borderBoxSize?.[0]?.blockSize ||
          readElementHeight(el) ||
          entry.contentRect?.height ||
          0;
        if (h > 0) vr.measureSize(key, h);
      });
      resizeUnsubs.set(key, unsub);
    }
  };

  createEffect(
    () => needsViewportObserver(),
    (shouldObserve) => {
      holderResizeUnsub?.();
      holderResizeUnsub = undefined;
      if (!shouldObserve || !holderRef) return;
      const initial = holderRef.clientHeight;
      if (initial > 0) setMeasuredViewportHeight(initial);
      holderResizeUnsub = observeResize(holderRef, (entry) => {
        const next = entry.contentRect?.height || holderRef?.clientHeight || 0;
        if (next > 0) setMeasuredViewportHeight(next);
      });
      return () => {
        holderResizeUnsub?.();
        holderResizeUnsub = undefined;
      };
    }
  );

  onSettled(() => () => {
    scheduleScrollTop.cancel();
    holderResizeUnsub?.();
    holderResizeUnsub = undefined;
    for (const unsub of resizeUnsubs.values()) unsub();
    resizeUnsubs.clear();
    rowElements.clear();
    cachedItemsRef = undefined;
    cachedKeyMap = undefined;
    holderRef = undefined;
    innerRef = undefined;
  });

  const scrollToIndex = (
    index: number,
    key: VirtualKey,
    align: VirtualScrollAlign = "auto",
    offset = 0
  ) => {
    if (!holderRef) return;
    const list = props.items;
    if (index < 0 || index >= list.length) return;
    let { top: itemTop, height: itemH } = vr.getItemOffset(index);
    if (!untrack(vr.isVirtual)) {
      const el = rowElements.get(key) ?? (innerRef?.children[index] as HTMLElement | undefined);
      if (el && el.offsetHeight > 0) {
        itemTop = el.offsetTop;
        itemH = el.offsetHeight;
      }
    }
    const viewH = effectiveViewportHeight() ?? (holderRef.clientHeight || itemH);
    const nextTop = resolveVirtualScrollTop(
      itemTop,
      itemH,
      holderRef.scrollTop,
      viewH,
      align,
      offset
    );
    scheduleScrollTop.cancel();
    holderRef.scrollTop = nextTop;
    setScrollTop(nextTop);
  };

  const api: VirtualListRef = {
    getScrollElement: () => holderRef,
    getScrollTop: () => holderRef?.scrollTop ?? untrack(scrollTop),
    scrollTo: (target) => {
      if (!holderRef || target === undefined) return;
      if (isNumber(target)) {
        const clamped = Math.max(0, target);
        scheduleScrollTop.cancel();
        holderRef.scrollTop = clamped;
        setScrollTop(clamped);
        return;
      }
      if ("key" in target) {
        const idx = getKeyIndexMap().get(target.key);
        if (idx !== undefined) {
          scrollToIndex(idx, target.key, target.align, target.offset);
        }
        return;
      }
      if ("index" in target) {
        const list = props.items;
        if (target.index >= 0 && target.index < list.length) {
          const key = props.itemKey(list[target.index]);
          scrollToIndex(target.index, key, target.align, target.offset);
        }
        return;
      }
      if (target.top !== undefined) {
        const clamped = Math.max(0, target.top);
        scheduleScrollTop.cancel();
        holderRef.scrollTop = clamped;
        setScrollTop(clamped);
      }
      if (target.left !== undefined) {
        const isRtl =
          isBrowser &&
          typeof getComputedStyle === "function" &&
          getComputedStyle(holderRef).direction === "rtl";
        holderRef.scrollLeft = isRtl ? target.left : Math.max(0, target.left);
      }
    },
  };

  props.ref?.(api);

  const handleScroll = (e: Event) => {
    const el = e.currentTarget as HTMLDivElement | null;
    const nextTop = el ? el.scrollTop : 0;
    scheduleScrollTop(nextTop);
    props.onScroll?.(e, nextTop);
  };

  const holderStyle = (): JSX.CSSProperties =>
    mergeStyle(
      {
        height: toPx(props.height),
        "max-height": toPx(props.maxHeight),
        "overflow-y":
          props.height !== undefined || props.maxHeight !== undefined ? "auto" : undefined,
        "overflow-x": props.scrollWidth !== undefined ? "auto" : undefined,
      },
      props.style
    ) ?? {};

  const spacerStyle = (): JSX.CSSProperties | undefined => {
    const total = vr.range().totalHeight;
    const minW = toPx(props.scrollWidth);
    const base: JSX.CSSProperties | undefined =
      total !== undefined || minW !== undefined
        ? {
            height: total !== undefined ? `${total}px` : undefined,
            position: total !== undefined ? "relative" : undefined,
            "min-width": minW,
          }
        : undefined;
    return mergeStyle(base, props.spacerStyle);
  };

  const innerStyle = (): JSX.CSSProperties | undefined => {
    const r = vr.range();
    if (r.totalHeight === undefined && !props.innerStyle) return undefined;
    const base: JSX.CSSProperties | undefined =
      r.totalHeight !== undefined
        ? {
            transform: `translateY(${r.offsetTop}px)`,
            "will-change": "transform",
          }
        : undefined;
    return mergeStyle(base, props.innerStyle);
  };

  return (
    <div
      id={props.id}
      ref={(el) => {
        holderRef = el;
      }}
      role={props.role}
      aria-multiselectable={props["aria-multiselectable"]}
      aria-label={props["aria-label"]}
      class={props.class}
      style={holderStyle()}
      onScroll={handleScroll}
    >
      {props.overlay}
      <div class={props.spacerClass} style={spacerStyle()}>
        <div
          ref={(el) => {
            innerRef = el;
          }}
          class={props.innerClass}
          style={innerStyle()}
        >
          <For each={vr.visibleItems()} keyed={(item) => props.itemKey(item)}>
            {(item, localIdx) => {
              const absIndex = createMemo(() => vr.range().startIndex + localIdx());
              const key = untrack(() => props.itemKey(item()));
              const itemRef = (el: HTMLElement | undefined) => {
                attachRow(key, el);
              };
              onSettled(() => () => {
                detachRow(key);
              });
              return props.children(item, absIndex, itemRef);
            }}
          </For>
        </div>
      </div>
    </div>
  );
}
