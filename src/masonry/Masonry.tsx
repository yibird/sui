import { createEffect, createMemo, createSignal, For, onSettled, untrack } from "solid-js";
import type { JSX } from "@solidjs/web";
import { isBrowser, isNumber, prefersReducedMotion, resolveSemantic } from "_utils/index";
import { RESPONSIVE_ARRAY, useBreakpoint, type Breakpoint } from "_hooks/useBreakpoint";
import { useComponentConfig, useConfig } from "_hooks/useConfig";
import { observeResize, useResizeObserver } from "_hooks/useResizeObserver";
import type { MasonryGutter, MasonryItemType, MasonryProps } from "./types";
import "./style/index.less";

interface LayoutPos {
  x: number;
  y: number;
  width: number;
  column: number;
}

function posEquals(a: LayoutPos | undefined, b: LayoutPos | undefined): boolean {
  if (a === b) return true;
  if (!a || !b) return false;
  return (
    a.column === b.column &&
    Math.abs(a.x - b.x) < 0.5 &&
    Math.abs(a.y - b.y) < 0.5 &&
    Math.abs(a.width - b.width) < 0.5
  );
}

function resolveResponsiveValue(
  val: MasonryGutter | undefined,
  screens: Partial<Record<Breakpoint, boolean>>,
  fallback: number
): number {
  if (val === undefined) return fallback;
  if (isNumber(val)) return val;
  for (const bp of RESPONSIVE_ARRAY) {
    if (screens[bp] && val[bp] !== undefined) return val[bp]!;
  }
  return val.xs !== undefined ? val.xs : fallback;
}

export function Masonry<T = unknown>(props: MasonryProps<T>) {
  const config = useConfig();
  const cfgPart = useComponentConfig("masonry");
  const screens = useBreakpoint();
  const semantic = resolveSemantic(cfgPart, () => props);
  const prefix = () => config().getPrefixCls("masonry", props.prefixCls);

  const [containerEl, setContainerEl] = createSignal<HTMLDivElement | null>(null);
  const [containerWidth, setContainerWidth] = createSignal(0);
  const [layoutMap, setLayoutMap] = createSignal<Record<string, LayoutPos>>({});
  const [placedKeys, setPlacedKeys] = createSignal<Set<string>>(new Set());
  const [totalHeight, setTotalHeight] = createSignal(0);

  const itemEls = new Map<string, HTMLDivElement>();
  const itemUnsubs = new Map<string, () => void>();
  const columnCache = new Map<string, number>();
  const lastItemCache = new Map<
    string,
    { item: MasonryItemType<T>; idx: number; pos?: LayoutPos }
  >();
  const exitTimers = new Map<string, number>();
  const exitingKeys = new Set<string>();
  const pendingPlaceKeys = new Set<string>();
  const [exitTick, setExitTick] = createSignal(0);
  let lastCols = -1;
  let prevSortSig = "";
  let pendingWidth: number | undefined;
  let rafId: number | undefined;
  let placeRaf1: number | undefined;
  let placeRaf2: number | undefined;

  const colCount = createMemo(() => {
    const c = props.columns ?? 3;
    if (isNumber(c)) return Math.max(1, c);
    const sc = screens();
    for (const bp of RESPONSIVE_ARRAY) {
      if (sc[bp] && c[bp] !== undefined) return Math.max(1, c[bp]!);
    }
    return c.xs !== undefined ? Math.max(1, c.xs) : 1;
  });

  const gapX = createMemo(() => {
    const g = props.gutter;
    const raw = Array.isArray(g) ? g[0] : g;
    return resolveResponsiveValue(raw, screens(), 0);
  });
  const gapY = createMemo(() => {
    const g = props.gutter;
    const raw = Array.isArray(g) ? g[1] : g;
    return resolveResponsiveValue(raw, screens(), 0);
  });

  const flushPendingPlaced = () => {
    if (pendingPlaceKeys.size === 0) return;
    const toAdd = Array.from(pendingPlaceKeys);
    pendingPlaceKeys.clear();
    setPlacedKeys((prev) => {
      let changed = false;
      const next = new Set(prev);
      for (const k of toAdd) {
        if (!next.has(k)) {
          next.add(k);
          changed = true;
        }
      }
      return changed ? next : prev;
    });
  };

  const scheduleMarkPlaced = (keys: string[]) => {
    if (keys.length === 0) return;
    if (!isBrowser || prefersReducedMotion()) {
      for (const k of keys) pendingPlaceKeys.add(k);
      flushPendingPlaced();
      return;
    }
    for (const k of keys) pendingPlaceKeys.add(k);
    if (placeRaf1 !== undefined || placeRaf2 !== undefined) return;
    placeRaf1 = window.requestAnimationFrame(() => {
      placeRaf1 = undefined;
      placeRaf2 = window.requestAnimationFrame(() => {
        placeRaf2 = undefined;
        flushPendingPlaced();
      });
    });
  };

  const computeLayout = (explicitWidth?: number) => {
    const cols = colCount();
    const gx = gapX();
    const gy = gapY();
    const isRtl = config().direction === "rtl";
    const width =
      explicitWidth ?? (untrack(containerWidth) || untrack(containerEl)?.clientWidth || 0);
    const itemWidth = cols > 0 && width > 0 ? Math.max(0, (width - gx * (cols - 1)) / cols) : 0;

    if (cols !== lastCols || props.fresh) {
      columnCache.clear();
      lastCols = cols;
    }

    const heights = Array.from({ length: cols }, () => 0);
    const colCounts = Array.from({ length: cols }, () => 0);
    const prevMap = untrack(layoutMap);
    const nextMap: Record<string, LayoutPos> = {};
    const sortInfo: Array<{ key: string | number; column: number }> = [];
    let sortSig = "";
    const activeKeys = new Set<string>();
    const newlyPositioned: string[] = [];
    const curPlaced = untrack(placedKeys);

    const list = props.items;
    for (let i = 0; i < list.length; i++) {
      const item = list[i];
      const keyStr = String(item.key);
      activeKeys.add(keyStr);
      let col = 0;
      if (item.column !== undefined && item.column >= 0 && item.column < cols) {
        col = item.column;
      } else if (props.sequential) {
        col = i % cols;
      } else if (!props.fresh && columnCache.has(keyStr)) {
        const cached = columnCache.get(keyStr)!;
        col = cached >= 0 && cached < cols ? cached : 0;
      } else {
        let minH = heights[0];
        for (let c = 1; c < cols; c++) {
          if (heights[c] < minH || (heights[c] === minH && colCounts[c] < colCounts[col])) {
            minH = heights[c];
            col = c;
          }
        }
      }

      if (!props.fresh) {
        columnCache.set(keyStr, col);
      }

      const rawX = col * (itemWidth + gx);
      const x = isRtl ? -rawX : rawX;
      const y = heights[col];
      const candidate: LayoutPos = { x, y, width: itemWidth, column: col };
      const existing = prevMap[keyStr];
      nextMap[keyStr] = posEquals(existing, candidate) ? existing! : candidate;
      sortInfo.push({ key: item.key, column: col });
      sortSig = i === 0 ? `${item.key}:${col}` : `${sortSig}|${item.key}:${col}`;

      if (width > 0 && !curPlaced.has(keyStr) && !pendingPlaceKeys.has(keyStr)) {
        newlyPositioned.push(keyStr);
      }

      const el = itemEls.get(keyStr);
      const h = el ? el.offsetHeight : (item.height ?? 100);
      heights[col] += h + gy;
      colCounts[col] += 1;
    }

    for (const k of columnCache.keys()) {
      if (!activeKeys.has(k)) columnCache.delete(k);
    }

    let maxH = 0;
    for (let c = 0; c < heights.length; c++) {
      const colH = heights[c] > 0 ? heights[c] - gy : 0;
      if (colH > maxH) maxH = colH;
    }
    const prevKeys = Object.keys(prevMap);
    const nextKeys = Object.keys(nextMap);
    let mapChanged = prevKeys.length !== nextKeys.length;
    if (!mapChanged) {
      for (const k of nextKeys) {
        if (prevMap[k] !== nextMap[k]) {
          mapChanged = true;
          break;
        }
      }
    }

    if (mapChanged) {
      setLayoutMap(nextMap);
    }
    if (Math.abs(maxH - untrack(totalHeight)) >= 0.5) {
      setTotalHeight(maxH);
    }
    if (newlyPositioned.length > 0) {
      scheduleMarkPlaced(newlyPositioned);
    }

    if (sortSig !== prevSortSig) {
      prevSortSig = sortSig;
      props.onLayoutChange?.(sortInfo);
    }
  };

  const scheduleLayout = (explicitWidth?: number) => {
    if (!isBrowser) return;
    if (explicitWidth !== undefined) pendingWidth = explicitWidth;
    if (rafId !== undefined) window.cancelAnimationFrame(rafId);
    rafId = window.requestAnimationFrame(() => {
      rafId = undefined;
      const nextW = pendingWidth;
      pendingWidth = undefined;
      if (nextW !== undefined && Math.abs(nextW - untrack(containerWidth)) >= 0.5) {
        setContainerWidth(nextW);
      }
      computeLayout(nextW);
    });
  };

  useResizeObserver(containerEl, (entry) => {
    scheduleLayout(entry.contentRect.width);
  });

  onSettled(() => () => {
    if (rafId !== undefined) window.cancelAnimationFrame(rafId);
    if (placeRaf1 !== undefined) window.cancelAnimationFrame(placeRaf1);
    if (placeRaf2 !== undefined) window.cancelAnimationFrame(placeRaf2);
    for (const timer of exitTimers.values()) window.clearTimeout(timer);
    exitTimers.clear();
    exitingKeys.clear();
    pendingPlaceKeys.clear();
    for (const unsub of itemUnsubs.values()) unsub();
    itemUnsubs.clear();
    itemEls.clear();
    columnCache.clear();
    lastItemCache.clear();
  });

  const activeEntryMap = createMemo(() => {
    const map = new Map<string, { item: MasonryItemType<T>; idx: number }>();
    const list = props.items;
    for (let i = 0; i < list.length; i++) {
      const item = list[i];
      const k = String(item.key);
      map.set(k, { item, idx: i });
      const curPos = untrack(layoutMap)[k];
      lastItemCache.set(k, { item, idx: i, pos: curPos ?? lastItemCache.get(k)?.pos });
    }
    return map;
  });

  // Retain removed keys synchronously so the live DOM node fades out in place (opacity 1 -> 0) without unmount+remount
  const renderKeys = createMemo<string[]>((prev) => {
    void exitTick();
    const active = activeEntryMap();
    const curLayout = untrack(layoutMap);
    const allowExitFade = !untrack(() => Boolean(props.fresh)) && !prefersReducedMotion();
    const next: string[] = [];
    const seen = new Set<string>();

    for (const k of active.keys()) {
      if (exitingKeys.delete(k)) {
        const timer = exitTimers.get(k);
        if (timer !== undefined) {
          window.clearTimeout(timer);
          exitTimers.delete(k);
        }
      }
      seen.add(k);
      next.push(k);
    }

    if (prev && prev.length > 0) {
      for (const k of prev) {
        if (seen.has(k)) continue;
        const cached = lastItemCache.get(k);
        const pos = curLayout[k] ?? cached?.pos;
        if (exitingKeys.has(k)) {
          seen.add(k);
          next.push(k);
        } else if (allowExitFade && cached && pos) {
          cached.pos = pos;
          exitingKeys.add(k);
          pendingPlaceKeys.delete(k);
          seen.add(k);
          next.push(k);
          if (exitTimers.has(k)) window.clearTimeout(exitTimers.get(k)!);
          const timer = window.setTimeout(() => {
            exitTimers.delete(k);
            if (!exitingKeys.delete(k)) return;
            lastItemCache.delete(k);
            setPlacedKeys((p) => {
              if (!p.has(k)) return p;
              const copy = new Set(p);
              copy.delete(k);
              return copy;
            });
            setExitTick((n) => n + 1);
          }, 240);
          exitTimers.set(k, timer);
        } else {
          lastItemCache.delete(k);
          pendingPlaceKeys.delete(k);
        }
      }
    }

    return next;
  });

  createEffect(
    () => {
      let sig = "";
      const list = props.items;
      for (let i = 0; i < list.length; i++) {
        const item = list[i];
        const part = `${item.key}:${item.column ?? ""}:${item.height ?? ""}`;
        sig = i === 0 ? part : `${sig}|${part}`;
      }
      return {
        sig,
        cols: colCount(),
        gx: gapX(),
        gy: gapY(),
        seq: props.sequential,
        fresh: Boolean(props.fresh),
        w: containerWidth(),
        dir: config().direction,
      };
    },
    () => {
      scheduleLayout();
    }
  );

  return (
    <div
      ref={setContainerEl}
      class={semantic.cls(
        "root",
        prefix(),
        config().direction === "rtl" && `${prefix()}-rtl`,
        placedKeys().size > 0 && `${prefix()}-ready`
      )}
      style={semantic.sty("root", { height: totalHeight() > 0 ? `${totalHeight()}px` : undefined })}
    >
      <For each={renderKeys()} keyed>
        {(keyStr) => {
          const isExiting = () => !activeEntryMap().has(keyStr) && exitingKeys.has(keyStr);
          const itemInfo = createMemo<{ item: MasonryItemType<T>; idx: number } | undefined>(
            () => activeEntryMap().get(keyStr) ?? lastItemCache.get(keyStr),
            {
              equals: (prev, next) => {
                if (untrack(() => Boolean(props.fresh))) return false;
                if (prev === next) return true;
                if (!prev || !next) return false;
                return (
                  prev.idx === next.idx &&
                  prev.item.key === next.item.key &&
                  prev.item.column === next.item.column &&
                  prev.item.height === next.item.height &&
                  Object.is(prev.item.data, next.item.data) &&
                  Object.is(prev.item.children, next.item.children)
                );
              },
            }
          );
          const renderedContent = createMemo(() => {
            const info = itemInfo();
            if (!info) return null;
            if (info.item.children !== undefined) return info.item.children;
            return props.itemRender ? props.itemRender({ ...info.item, index: info.idx }) : null;
          });
          const pos = createMemo<LayoutPos | undefined>(
            () => (isExiting() ? lastItemCache.get(keyStr)?.pos : layoutMap()[keyStr]),
            { equals: posEquals }
          );
          const isPlaced = () => placedKeys().has(keyStr);
          const itemStyle = (): JSX.CSSProperties => {
            const p = pos();
            const cols = colCount();
            const gx = gapX();
            const width =
              p && p.width > 0 ? `${p.width}px` : `calc((100% - ${gx * (cols - 1)}px) / ${cols})`;
            return {
              width,
              transform: p ? `translate3d(${p.x}px, ${p.y}px, 0)` : undefined,
            };
          };
          let itemEl: HTMLDivElement | undefined;
          onSettled(() => {
            if (!itemEl) return;
            const el = itemEl;
            itemUnsubs.get(keyStr)?.();
            itemEls.set(keyStr, el);
            const unsub = observeResize(el, () => scheduleLayout());
            itemUnsubs.set(keyStr, unsub);
            return () => {
              unsub();
              if (itemUnsubs.get(keyStr) === unsub) itemUnsubs.delete(keyStr);
              if (itemEls.get(keyStr) === el) itemEls.delete(keyStr);
            };
          });
          return (
            <div
              ref={(el) => {
                itemEl = el;
              }}
              class={semantic.cls(
                "item",
                `${prefix()}-item`,
                isExiting()
                  ? `${prefix()}-item-exiting`
                  : isPlaced()
                    ? `${prefix()}-item-placed`
                    : `${prefix()}-item-entering`
              )}
              style={semantic.sty("item", itemStyle())}
            >
              {renderedContent()}
            </div>
          );
        }}
      </For>
    </div>
  );
}

export default Masonry;
