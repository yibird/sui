import { createEffect, createMemo, createSignal, For, onSettled, untrack } from "solid-js";
import type { JSX } from "@solidjs/web";
import { resolveSemantic, type SemanticProps } from "_utils/index";
import { RESPONSIVE_ARRAY, useBreakpoint, type Breakpoint } from "_hooks/useBreakpoint";
import { useComponentConfig, useConfig } from "_hooks/useConfig";
import { useResizeObserver } from "_hooks/useResizeObserver";
import "./style/index.less";

export type MasonrySlots = "root" | "item";

export interface MasonryItemType<T = unknown> {
  key: string | number;
  data: T;
  column?: number;
  height?: number;
  children?: JSX.Element;
}

export type MasonryGutter = number | Partial<Record<Breakpoint, number>>;

export interface MasonryProps<T = unknown> extends SemanticProps<MasonrySlots> {
  prefixCls?: string;
  items: MasonryItemType<T>[];
  columns?: number | Partial<Record<Breakpoint, number>>;
  gutter?: MasonryGutter | [MasonryGutter, MasonryGutter];
  sequential?: boolean;
  fresh?: boolean;
  itemRender?: (item: MasonryItemType<T> & { index: number }) => JSX.Element;
  onLayoutChange?: (sortInfo: Array<{ key: string | number; column: number }>) => void;
}

function resolveResponsiveValue(
  val: MasonryGutter | undefined,
  screens: Partial<Record<Breakpoint, boolean>>,
  fallback: number
): number {
  if (val === undefined) return fallback;
  if (typeof val === "number") return val;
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
  const [hasLaidOut, setHasLaidOut] = createSignal(false);
  const [layoutMap, setLayoutMap] = createSignal<
    Record<string, { x: number; y: number; width: number; column: number }>
  >({});
  const [totalHeight, setTotalHeight] = createSignal(0);

  const itemEls = new Map<string | number, HTMLDivElement>();
  const columnCache = new Map<string | number, number>();
  let lastCols = -1;
  let prevSortSig = "";
  let pendingWidth: number | undefined;
  let itemRo: ResizeObserver | undefined;
  let rafId: number | undefined;

  const colCount = createMemo(() => {
    const c = props.columns ?? 3;
    if (typeof c === "number") return Math.max(1, c);
    const sc = screens();
    for (const bp of RESPONSIVE_ARRAY) {
      if (sc[bp] && c[bp] !== undefined) return Math.max(1, c[bp]!);
    }
    return c.xs !== undefined ? Math.max(1, c.xs) : 1;
  });

  const gapX = createMemo(() => {
    const g = props.gutter;
    const raw = Array.isArray(g) ? g[0] : g;
    return resolveResponsiveValue(raw, screens(), 16);
  });
  const gapY = createMemo(() => {
    const g = props.gutter;
    const raw = Array.isArray(g) ? g[1] : g;
    return resolveResponsiveValue(raw, screens(), 16);
  });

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
    const nextMap: Record<string, { x: number; y: number; width: number; column: number }> = {};
    const sortInfo: Array<{ key: string | number; column: number }> = [];
    const activeKeys = new Set<string | number>();

    const list = props.items;
    for (let i = 0; i < list.length; i++) {
      const item = list[i];
      activeKeys.add(item.key);
      let col = 0;
      if (item.column !== undefined && item.column >= 0 && item.column < cols) {
        col = item.column;
      } else if (props.sequential) {
        col = i % cols;
      } else if (!props.fresh && columnCache.has(item.key)) {
        const cached = columnCache.get(item.key)!;
        col = cached >= 0 && cached < cols ? cached : 0;
      } else {
        let minH = heights[0];
        for (let c = 1; c < cols; c++) {
          if (heights[c] < minH) {
            minH = heights[c];
            col = c;
          }
        }
      }

      if (!props.fresh) {
        columnCache.set(item.key, col);
      }

      const rawX = col * (itemWidth + gx);
      const x = isRtl ? -rawX : rawX;
      const y = heights[col];
      nextMap[String(item.key)] = { x, y, width: itemWidth, column: col };
      sortInfo.push({ key: item.key, column: col });

      const el = itemEls.get(item.key);
      const h = el ? el.offsetHeight : (item.height ?? 100);
      heights[col] += h + gy;
    }

    for (const k of Array.from(columnCache.keys())) {
      if (!activeKeys.has(k)) columnCache.delete(k);
    }

    const maxH = Math.max(0, ...heights.map((h) => (h > 0 ? h - gy : 0)));
    const prevMap = untrack(layoutMap);
    const prevKeys = Object.keys(prevMap);
    const nextKeys = Object.keys(nextMap);
    let mapChanged = prevKeys.length !== nextKeys.length;
    if (!mapChanged) {
      for (const k of nextKeys) {
        const a = prevMap[k];
        const b = nextMap[k];
        if (
          !a ||
          a.column !== b.column ||
          Math.abs(a.x - b.x) >= 0.5 ||
          Math.abs(a.y - b.y) >= 0.5 ||
          Math.abs(a.width - b.width) >= 0.5
        ) {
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
    if (!untrack(hasLaidOut)) {
      requestAnimationFrame(() => setHasLaidOut(true));
    }

    const sortSig = sortInfo.map((s) => `${s.key}:${s.column}`).join("|");
    if (sortSig !== prevSortSig) {
      prevSortSig = sortSig;
      props.onLayoutChange?.(sortInfo);
    }
  };

  const scheduleLayout = (explicitWidth?: number) => {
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

  onSettled(() => {
    if (typeof ResizeObserver !== "undefined") {
      itemRo = new ResizeObserver(() => scheduleLayout());
      for (const el of itemEls.values()) itemRo.observe(el);
    }
    return () => {
      if (rafId !== undefined) window.cancelAnimationFrame(rafId);
      itemRo?.disconnect();
      itemEls.clear();
      columnCache.clear();
    };
  });

  const itemKeys = createMemo(() => props.items.map((i) => i.key));

  createEffect(
    () => ({
      sig: props.items.map((i) => `${i.key}:${i.column ?? ""}:${i.height ?? ""}`).join("|"),
      cols: colCount(),
      gx: gapX(),
      gy: gapY(),
      seq: props.sequential,
      fresh: Boolean(props.fresh),
      w: containerWidth(),
      dir: config().direction,
    }),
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
        hasLaidOut() && `${prefix()}-ready`
      )}
      style={semantic.sty("root", { height: totalHeight() > 0 ? `${totalHeight()}px` : undefined })}
    >
      <For each={itemKeys()}>
        {(key) => {
          const itemInfo = createMemo(() => {
            const idx = props.items.findIndex((x) => x.key === key);
            return { item: props.items[idx], idx };
          });
          const pos = () => layoutMap()[String(key)];
          const itemStyle = (): JSX.CSSProperties => {
            const p = pos();
            const cols = colCount();
            const gx = gapX();
            const width =
              p && p.width > 0 ? `${p.width}px` : `calc((100% - ${gx * (cols - 1)}px) / ${cols})`;
            return {
              width,
              transform: p ? `translate3d(${p.x}px, ${p.y}px, 0)` : undefined,
              opacity: p ? 1 : 0,
              transition: hasLaidOut() ? undefined : "none",
            };
          };
          return (
            <div
              ref={(el) => {
                itemEls.set(key, el);
                itemRo?.observe(el);
                return () => {
                  itemRo?.unobserve(el);
                  if (itemEls.get(key) === el) itemEls.delete(key);
                };
              }}
              class={semantic.cls("item", `${prefix()}-item`)}
              style={semantic.sty("item", itemStyle())}
            >
              {itemInfo().item
                ? itemInfo().item!.children !== undefined
                  ? itemInfo().item!.children
                  : props.itemRender
                    ? props.itemRender({ ...itemInfo().item!, index: itemInfo().idx })
                    : null
                : null}
            </div>
          );
        }}
      </For>
    </div>
  );
}

export default Masonry;
