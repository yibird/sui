import {
  createContext,
  createEffect,
  createMemo,
  createSignal,
  For,
  onSettled,
  Show,
  untrack,
  useContext,
  type ParentProps,
} from "solid-js";
import type { JSX } from "@solidjs/web";
import {
  ChevronDownIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  ChevronUpIcon,
  clamp,
  cx,
  mergeStyle,
  resolveSemantic,
  type SemanticProps,
} from "_utils/index";
import { useComponentConfig, useConfig } from "_hooks/useConfig";
import { useLocale } from "_hooks/useLocale";
import { useResizeObserver } from "_hooks/useResizeObserver";
import "./style/index.less";

export type SplitterSlots = "root" | "bar" | "dragger";
export type CollapsibleConfig =
  | boolean
  | { start?: boolean; end?: boolean; showCollapsibleIcon?: boolean | "auto" };

export interface SplitterPanelProps extends ParentProps, SemanticProps<"root"> {
  defaultSize?: number | string;
  size?: number | string;
  min?: number | string;
  max?: number | string;
  resizable?: boolean;
  collapsible?: CollapsibleConfig;
}

interface RegisteredPanel {
  id: number;
  props: SplitterPanelProps;
}

interface SplitterContextValue {
  registerPanel: (id: number, props: SplitterPanelProps) => void;
  unregisterPanel: (id: number) => void;
  getPanelIndex: (id: number) => number;
  getPanelSize: (index: number) => number | undefined;
  layout: () => "horizontal" | "vertical";
}

const SplitterContext = createContext<SplitterContextValue>({
  registerPanel: () => {},
  unregisterPanel: () => {},
  getPanelIndex: () => 0,
  getPanelSize: () => undefined,
  layout: () => "horizontal",
});

let panelSeq = 0;

function parseSizeToPx(val: number | string | undefined, total: number): number | undefined {
  if (val === undefined) return undefined;
  if (typeof val === "number") return val;
  const trimmed = val.trim();
  if (trimmed.endsWith("%")) {
    const pct = parseFloat(trimmed);
    return Number.isFinite(pct) ? (pct / 100) * total : undefined;
  }
  if (trimmed.endsWith("px")) {
    const px = parseFloat(trimmed);
    return Number.isFinite(px) ? px : undefined;
  }
  const num = parseFloat(trimmed);
  return Number.isFinite(num) ? num : undefined;
}

export interface SplitterProps extends ParentProps, SemanticProps<SplitterSlots> {
  prefixCls?: string;
  layout?: "horizontal" | "vertical";
  /** Ant Design 6 alias for layout */
  orientation?: "horizontal" | "vertical";
  /** Ant Design 6 shorthand for vertical orientation */
  vertical?: boolean;
  lazy?: boolean;
  showCollapsibleIcon?: boolean | "auto";
  onResizeStart?: (sizes: number[]) => void;
  onResize?: (sizes: number[]) => void;
  onResizeEnd?: (sizes: number[]) => void;
  onCollapse?: (collapsed: boolean[], sizes: number[]) => void;
  onDraggerDoubleClick?: (index: number) => void;
}

function SplitterPanel(props: SplitterPanelProps) {
  const ctx = useContext(SplitterContext);
  const config = useConfig();
  const id = ++panelSeq;

  createEffect(
    () => id,
    (panelId) => {
      ctx.registerPanel(panelId, props);
      return () => ctx.unregisterPanel(panelId);
    }
  );

  const index = () => ctx.getPanelIndex(id);
  const pxSize = () => ctx.getPanelSize(index());

  const panelStyle = createMemo<JSX.CSSProperties>(() => {
    const s = pxSize();
    if (s === undefined) return { flex: "1 1 0%" };
    return { "flex-basis": `${s}px`, "flex-grow": 0, "flex-shrink": 0 };
  });

  const prefix = () => `${config().prefixCls}-splitter-panel`;

  return (
    <div
      class={`${prefix()} ${props.class ?? ""} ${props.classes?.root ?? ""}`.trim()}
      style={mergeStyle(panelStyle(), props.style, props.styles?.root)}
      data-panel-index={index()}
    >
      {props.children}
    </div>
  );
}

function SplitterBase(props: SplitterProps) {
  const config = useConfig();
  const cfgPart = useComponentConfig("splitter");
  const locale = useLocale("Splitter");
  const semantic = resolveSemantic(cfgPart, () => props);
  const prefix = () => config().getPrefixCls("splitter", props.prefixCls);

  const layout = () =>
    props.vertical ? "vertical" : (props.orientation ?? props.layout ?? "horizontal");
  const [panels, setPanels] = createSignal<RegisteredPanel[]>([]);
  const [sizes, setSizes] = createSignal<number[]>([]);
  const [draggingIdx, setDraggingIdx] = createSignal<number | null>(null);
  const [lazyOffset, setLazyOffset] = createSignal(0);
  const [collapsedBefore, setCollapsedBefore] = createSignal<Record<number, number>>({});
  const [containerEl, setContainerEl] = createSignal<HTMLDivElement | null>(null);

  const getContainerExtent = () => {
    const el = untrack(() => containerEl());
    if (!el) return 600;
    return untrack(() => layout()) === "horizontal"
      ? el.clientWidth || 600
      : el.clientHeight || 400;
  };

  const computeInitialSizes = (list: RegisteredPanel[]): number[] => {
    const total = getContainerExtent();
    const resolved: (number | undefined)[] = list.map((p) => {
      const target = untrack(() => p.props.size ?? p.props.defaultSize);
      return parseSizeToPx(target, total);
    });
    const fixedSum = resolved.reduce<number>((acc, v) => acc + (v ?? 0), 0);
    const flexCount = resolved.filter((v) => v === undefined).length;
    const flexSize = flexCount > 0 ? Math.max(0, (total - fixedSum) / flexCount) : 0;
    return resolved.map((v) => v ?? flexSize);
  };

  const initializeSizes = (list: RegisteredPanel[]) => {
    if (list.length === 0) return;
    setSizes(computeInitialSizes(list));
  };

  createEffect(
    () => panels(),
    (list) => {
      initializeSizes(list);
    }
  );

  // Sync proportionally on container resize (Antd ResizeObserver sync)
  useResizeObserver(containerEl, () => {
    const list = panels();
    if (list.length === 0) return;
    const cur = sizes();
    const prevSum = cur.reduce((a, b) => a + b, 0);
    const nextTotal = getContainerExtent();
    if (prevSum <= 0 || nextTotal <= 0 || Math.abs(prevSum - nextTotal) < 1) {
      initializeSizes(list);
      return;
    }
    const ratio = nextTotal / prevSum;
    setSizes(cur.map((v) => v * ratio));
  });

  // Sync controlled sizes when provided — recalculate uncontrolled siblings from remaining space
  createEffect(
    () => panels().map((p) => p.props.size),
    (controlledList) => {
      if (controlledList.every((s) => s === undefined)) return;
      const total = getContainerExtent();
      const parsed = controlledList.map((s) => parseSizeToPx(s, total));
      const controlledSum = parsed.reduce<number>((acc, v) => acc + (v ?? 0), 0);
      const flexCount = parsed.filter((v) => v === undefined).length;
      const flexEach = flexCount > 0 ? Math.max(0, (total - controlledSum) / flexCount) : 0;
      setSizes(parsed.map((v) => v ?? flexEach));
    }
  );

  const registerPanel = (id: number, panelProps: SplitterPanelProps) => {
    setPanels((prev) => [...prev, { id, props: panelProps }].toSorted((a, b) => a.id - b.id));
  };

  const unregisterPanel = (id: number) => {
    setPanels((prev) => prev.filter((p) => p.id !== id));
  };

  const ctx: SplitterContextValue = {
    registerPanel,
    unregisterPanel,
    getPanelIndex: (id) =>
      Math.max(
        0,
        panels().findIndex((p) => p.id === id)
      ),
    getPanelSize: (index) => sizes()[index],
    layout,
  };

  const applyDelta = (barIdx: number, startSizes: number[], delta: number): number[] => {
    const total = getContainerExtent();
    const next = [...startSizes];
    const leftPanel = panels()[barIdx]?.props;
    const rightPanel = panels()[barIdx + 1]?.props;

    const minL = parseSizeToPx(leftPanel?.min, total) ?? 0;
    const maxL = parseSizeToPx(leftPanel?.max, total) ?? total;
    const minR = parseSizeToPx(rightPanel?.min, total) ?? 0;
    const maxR = parseSizeToPx(rightPanel?.max, total) ?? total;

    const pairTotal = startSizes[barIdx] + startSizes[barIdx + 1];
    const newL = clamp(
      startSizes[barIdx] + delta,
      Math.max(minL, pairTotal - maxR),
      Math.min(maxL, pairTotal - minR)
    );
    const newR = pairTotal - newL;
    next[barIdx] = newL;
    next[barIdx + 1] = newR;
    return next;
  };

  const isResizable = (barIdx: number) => {
    const p1 = panels()[barIdx]?.props;
    const p2 = panels()[barIdx + 1]?.props;
    return p1?.resizable !== false && p2?.resizable !== false;
  };

  const getCollapseFlags = (barIdx: number) => {
    const p1 = panels()[barIdx]?.props.collapsible;
    const p2 = panels()[barIdx + 1]?.props.collapsible;
    const start = Boolean(p1 === true || (typeof p1 === "object" && p1.start));
    const end = Boolean(p2 === true || (typeof p2 === "object" && p2.end));
    const startIcon =
      typeof p1 === "object" && p1.showCollapsibleIcon !== undefined
        ? p1.showCollapsibleIcon
        : (props.showCollapsibleIcon ?? "auto");
    const endIcon =
      typeof p2 === "object" && p2.showCollapsibleIcon !== undefined
        ? p2.showCollapsibleIcon
        : (props.showCollapsibleIcon ?? "auto");
    return { start, end, startIcon, endIcon };
  };

  const handleToggleCollapse = (barIdx: number, side: "start" | "end") => {
    const cur = [...sizes()];
    const targetIdx = side === "start" ? barIdx : barIdx + 1;
    const siblingIdx = side === "start" ? barIdx + 1 : barIdx;
    const saved = collapsedBefore()[targetIdx];

    if (cur[targetIdx] <= 1 && saved !== undefined) {
      const restore = Math.min(saved, cur[siblingIdx] + cur[targetIdx]);
      const pairTotal = cur[targetIdx] + cur[siblingIdx];
      cur[targetIdx] = restore;
      cur[siblingIdx] = pairTotal - restore;
      setCollapsedBefore((prev) => {
        const copy = { ...prev };
        delete copy[targetIdx];
        return copy;
      });
    } else if (cur[targetIdx] > 1) {
      setCollapsedBefore((prev) => ({ ...prev, [targetIdx]: cur[targetIdx] }));
      cur[siblingIdx] += cur[targetIdx];
      cur[targetIdx] = 0;
    } else {
      return;
    }
    setSizes(cur);
    props.onCollapse?.(
      cur.map((s) => s <= 1),
      cur
    );
    props.onResize?.(cur);
    props.onResizeEnd?.(cur);
  };

  const handleDoubleClick = (barIdx: number, e: MouseEvent) => {
    if ((e.target as HTMLElement).closest(`.${prefix()}-bar-collapse`)) return;
    if (!isResizable(barIdx)) return;
    const initial = computeInitialSizes(panels());
    if (initial.length > 0) {
      setCollapsedBefore({});
      setSizes(initial);
      props.onResize?.(initial);
      props.onResizeEnd?.(initial);
    }
    props.onDraggerDoubleClick?.(barIdx);
  };

  const handlePointerDown = (barIdx: number, e: PointerEvent) => {
    if (!isResizable(barIdx)) return;
    if ((e.target as HTMLElement).closest(`.${prefix()}-bar-collapse`)) return;
    e.preventDefault();

    const isRtl = () => config().direction === "rtl";
    const startPos = layout() === "horizontal" ? e.clientX : e.clientY;
    const startSizes = [...sizes()];
    setDraggingIdx(barIdx);
    setLazyOffset(0);
    props.onResizeStart?.(startSizes);

    const calcDelta = (ev: PointerEvent) => {
      const currentPos = layout() === "horizontal" ? ev.clientX : ev.clientY;
      const raw = currentPos - startPos;
      return layout() === "horizontal" && isRtl() ? -raw : raw;
    };

    const cleanupDrag = () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onCancel);
      window.removeEventListener("blur", onCancel);
      activeDragCleanup = undefined;
    };

    const onMove = (ev: PointerEvent) => {
      const delta = calcDelta(ev);
      const next = applyDelta(barIdx, startSizes, delta);
      if (props.lazy) {
        setLazyOffset(next[barIdx] - startSizes[barIdx]);
      } else {
        setSizes(next);
        props.onResize?.(next);
      }
    };

    const onUp = (ev: PointerEvent) => {
      cleanupDrag();
      const delta = calcDelta(ev);
      const finalSizes = applyDelta(barIdx, startSizes, delta);
      setSizes(finalSizes);
      setDraggingIdx(null);
      setLazyOffset(0);
      props.onResize?.(finalSizes);
      props.onResizeEnd?.(finalSizes);
    };

    const onCancel = () => {
      cleanupDrag();
      setDraggingIdx(null);
      setLazyOffset(0);
    };

    activeDragCleanup?.();
    activeDragCleanup = cleanupDrag;
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onCancel);
    window.addEventListener("blur", onCancel);
  };

  let activeDragCleanup: (() => void) | undefined;
  onSettled(() => () => activeDragCleanup?.());

  const handleKeyDown = (barIdx: number, e: KeyboardEvent) => {
    if (!isResizable(barIdx)) return;
    const step = e.shiftKey ? 40 : 12;
    const rtlMul = config().direction === "rtl" ? -1 : 1;
    let delta = 0;
    if (layout() === "horizontal") {
      if (e.key === "ArrowLeft") delta = -step * rtlMul;
      if (e.key === "ArrowRight") delta = step * rtlMul;
    } else {
      if (e.key === "ArrowUp") delta = -step;
      if (e.key === "ArrowDown") delta = step;
    }
    if (delta === 0) return;
    e.preventDefault();
    const next = applyDelta(barIdx, sizes(), delta);
    setSizes(next);
    props.onResize?.(next);
    props.onResizeEnd?.(next);
  };

  // Use stable bar indices so dragging/keyboard resizing never unmounts the focused separator DOM node
  const barIndices = createMemo(() => {
    const count = Math.max(0, sizes().length - 1);
    return Array.from({ length: count }, (_, i) => i);
  });

  const getBarPos = (barIdx: number) => {
    const list = sizes();
    let acc = 0;
    for (let i = 0; i <= barIdx && i < list.length; i++) {
      acc += list[i];
    }
    return acc;
  };

  return (
    <SplitterContext value={ctx}>
      <div
        ref={setContainerEl}
        class={semantic.cls(
          "root",
          prefix(),
          `${prefix()}-${layout()}`,
          draggingIdx() !== null && `${prefix()}-dragging`
        )}
        style={semantic.sty("root")}
      >
        {props.children}
        <For each={barIndices()}>
          {(barIdxVal) => {
            const barIdx = () => barIdxVal;
            const pos = () => getBarPos(barIdxVal);
            const flags = () => getCollapseFlags(barIdxVal);
            const horiz = () => layout() === "horizontal";
            const total = () => getContainerExtent();
            const startCollapsed = () => (sizes()[barIdxVal] ?? 0) <= 1;
            const endCollapsed = () => (sizes()[barIdxVal + 1] ?? 0) <= 1;
            const nearStart = () => pos() <= 6;
            const nearEnd = () => total() - pos() <= 6;
            const isRtl = () => config().direction === "rtl";
            const barStyle = (): JSX.CSSProperties =>
              horiz()
                ? isRtl()
                  ? { right: `${pos()}px` }
                  : { left: `${pos()}px` }
                : { top: `${pos()}px` };

            const draggerStyle = (): JSX.CSSProperties | undefined => {
              if (!props.lazy || draggingIdx() !== barIdxVal) return undefined;
              const off = isRtl() && horiz() ? -lazyOffset() : lazyOffset();
              return horiz()
                ? { transform: `translateX(${off}px)` }
                : { transform: `translateY(${lazyOffset()}px)` };
            };

            return (
              <div
                class={semantic.cls(
                  "bar",
                  `${prefix()}-bar`,
                  !isResizable(barIdx()) && `${prefix()}-bar-disabled`,
                  draggingIdx() === barIdx() && `${prefix()}-bar-active`,
                  nearStart() && `${prefix()}-bar-at-start`,
                  nearEnd() && `${prefix()}-bar-at-end`
                )}
                style={semantic.sty("bar", barStyle())}
                role="separator"
                tabindex={isResizable(barIdx()) ? 0 : -1}
                aria-orientation={horiz() ? "vertical" : "horizontal"}
                aria-label={locale().resize}
                aria-valuenow={Math.round(((sizes()[barIdx()] ?? 0) / Math.max(1, total())) * 100)}
                aria-valuemin={0}
                aria-valuemax={100}
                onPointerDown={(e) => handlePointerDown(barIdx(), e)}
                onDblClick={(e) => handleDoubleClick(barIdx(), e)}
                onKeyDown={(e) => handleKeyDown(barIdx(), e)}
              >
                <div
                  class={semantic.cls("dragger", `${prefix()}-bar-dragger`)}
                  style={semantic.sty("dragger", draggerStyle())}
                >
                  <span class={`${prefix()}-bar-grip`} aria-hidden="true" />
                </div>
                <Show when={flags().start && !endCollapsed() && flags().startIcon !== false}>
                  <button
                    type="button"
                    class={cx(
                      `${prefix()}-bar-collapse`,
                      `${prefix()}-bar-collapse-start`,
                      flags().startIcon === true && `${prefix()}-bar-collapse-visible`
                    )}
                    aria-label={startCollapsed() ? locale().expand : locale().collapse}
                    onClick={() => handleToggleCollapse(barIdx(), "start")}
                  >
                    {horiz() ? (
                      startCollapsed() ? (
                        <ChevronRightIcon size={10} />
                      ) : (
                        <ChevronLeftIcon size={10} />
                      )
                    ) : startCollapsed() ? (
                      <ChevronDownIcon size={10} />
                    ) : (
                      <ChevronUpIcon size={10} />
                    )}
                  </button>
                </Show>
                <Show when={flags().end && !startCollapsed() && flags().endIcon !== false}>
                  <button
                    type="button"
                    class={cx(
                      `${prefix()}-bar-collapse`,
                      `${prefix()}-bar-collapse-end`,
                      flags().endIcon === true && `${prefix()}-bar-collapse-visible`
                    )}
                    aria-label={endCollapsed() ? locale().expand : locale().collapse}
                    onClick={() => handleToggleCollapse(barIdx(), "end")}
                  >
                    {horiz() ? (
                      endCollapsed() ? (
                        <ChevronLeftIcon size={10} />
                      ) : (
                        <ChevronRightIcon size={10} />
                      )
                    ) : endCollapsed() ? (
                      <ChevronUpIcon size={10} />
                    ) : (
                      <ChevronDownIcon size={10} />
                    )}
                  </button>
                </Show>
              </div>
            );
          }}
        </For>
      </div>
    </SplitterContext>
  );
}

export const Splitter = Object.assign(SplitterBase, { Panel: SplitterPanel });
export { SplitterPanel };
export default Splitter;
