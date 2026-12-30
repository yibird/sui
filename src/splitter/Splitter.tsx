import {
  createEffect,
  createMemo,
  createSignal,
  For,
  onSettled,
  Show,
  untrack,
  useContext,
} from "solid-js";
import type { JSX } from "@solidjs/web";
import { isObject, prefersReducedMotion, resolveSemantic, startPointerDrag } from "_utils/index";
import { useComponentConfig, useConfig } from "_hooks/useConfig";
import { useLocale } from "_hooks/useLocale";
import { useResizeObserver } from "_hooks/useResizeObserver";
import {
  applyPairDelta,
  computeBarAriaBounds,
  computeControlledPanelSizes,
  computeInitialPanelSizes,
  DOUBLE_CLICK_TIME_GAP,
  nextPanelId,
  SplitterContext,
  type RegisteredPanel,
  type SplitterContextValue,
} from "./helpers";
import { SplitterBar } from "./SplitterBar";
import type { SplitterPanelProps, SplitterProps } from "./types";
import "./style/index.less";

function SplitterPanel(props: SplitterPanelProps) {
  const ctx = useContext(SplitterContext);
  const config = useConfig();
  const semantic = resolveSemantic(
    () => undefined,
    () => props
  );
  const id = nextPanelId();

  createEffect(
    () => id,
    (panelId) => {
      ctx.registerPanel(panelId, props);
      return () => ctx.unregisterPanel(panelId);
    }
  );

  const index = () => ctx.getPanelIndex(id);
  const pxSize = () => ctx.getPanelSize(index());
  const isHidden = () => pxSize() !== undefined && (pxSize() ?? 0) <= 1;
  const shouldDestroy = () => Boolean(props.destroyOnHidden ?? ctx.destroyOnHidden()) && isHidden();

  const panelStyle = createMemo<JSX.CSSProperties>(() => {
    const s = pxSize();
    if (s === undefined) return { flex: "1 1 0%" };
    return { "flex-basis": `${s}px`, "flex-grow": 0, "flex-shrink": 0 };
  });

  const prefix = () => config().getPrefixCls("splitter-panel", props.prefixCls);

  return (
    <div
      class={semantic.cls(
        "root",
        prefix(),
        ctx.panelClass(),
        isHidden() && `${prefix()}-hidden`,
        ctx.collapsing() && `${prefix()}-transition`
      )}
      style={semantic.sty("root", ctx.panelStyle(), panelStyle())}
      data-panel-index={index()}
    >
      <Show when={!shouldDestroy()}>{props.children}</Show>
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
    props.orientation ?? (props.vertical ? "vertical" : (props.layout ?? "horizontal"));
  const [panels, setPanels] = createSignal<RegisteredPanel[]>([]);
  const [sizes, setSizes] = createSignal<number[]>([]);
  const [draggingIdx, setDraggingIdx] = createSignal<number | null>(null);
  const [collapsing, setCollapsing] = createSignal(false);
  let collapseTimer: number | undefined;
  let lastClickTime = 0;
  let activeDragCleanup: (() => void) | undefined;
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

  const initializeSizes = (list: RegisteredPanel[]) => {
    if (list.length === 0) return;
    setSizes(computeInitialPanelSizes(list, getContainerExtent()));
  };

  createEffect(
    () => panels(),
    (list) => {
      initializeSizes(list);
    }
  );

  // Sync proportionally on container resize (Antd ResizeObserver sync)
  useResizeObserver(containerEl, () => {
    const list = untrack(panels);
    if (list.length === 0) return;
    const cur = untrack(sizes);
    let prevSum = 0;
    for (let i = 0; i < cur.length; i++) prevSum += cur[i];
    const nextTotal = getContainerExtent();
    if (prevSum <= 0) {
      initializeSizes(list);
      return;
    }
    if (nextTotal <= 0 || Math.abs(prevSum - nextTotal) < 1) return;
    const ratio = nextTotal / prevSum;
    setSizes(cur.map((v) => v * ratio));
  });

  // Sync controlled sizes when provided — recalculate uncontrolled siblings from remaining space
  createEffect(
    () => panels().map((p) => p.props.size),
    (controlledList) => {
      if (controlledList.every((s) => s === undefined)) return;
      setSizes(computeControlledPanelSizes(controlledList, getContainerExtent()));
    }
  );

  const registerPanel = (id: number, panelProps: SplitterPanelProps) => {
    setPanels((prev) => [...prev, { id, props: panelProps }].toSorted((a, b) => a.id - b.id));
  };

  const unregisterPanel = (id: number) => {
    setPanels((prev) => prev.filter((p) => p.id !== id));
  };

  const panelIndexMap = createMemo(() => {
    const map = new Map<number, number>();
    const list = panels();
    for (let i = 0; i < list.length; i++) {
      map.set(list[i].id, i);
    }
    return map;
  });

  const ctx: SplitterContextValue = {
    registerPanel,
    unregisterPanel,
    getPanelIndex: (id) => panelIndexMap().get(id) ?? 0,
    getPanelSize: (index) => sizes()[index],
    layout,
    panelClass: () => semantic.cls("panel"),
    panelStyle: () => semantic.sty("panel"),
    destroyOnHidden: () => Boolean(props.destroyOnHidden),
    collapsing,
  };

  const applyDelta = (barIdx: number, startSizes: number[], delta: number) =>
    applyPairDelta(barIdx, startSizes, delta, panels(), getContainerExtent());

  const isResizable = (barIdx: number) => {
    const p1 = panels()[barIdx]?.props;
    const p2 = panels()[barIdx + 1]?.props;
    return p1?.resizable !== false && p2?.resizable !== false;
  };

  const getCollapseFlags = (barIdx: number) => {
    const p1 = panels()[barIdx]?.props.collapsible;
    const p2 = panels()[barIdx + 1]?.props.collapsible;
    const start = Boolean(p1 === true || (isObject(p1) && p1.start));
    const end = Boolean(p2 === true || (isObject(p2) && p2.end));
    const startIcon =
      isObject(p1) && p1.showCollapsibleIcon !== undefined
        ? p1.showCollapsibleIcon
        : (props.showCollapsibleIcon ?? "auto");
    const endIcon =
      isObject(p2) && p2.showCollapsibleIcon !== undefined
        ? p2.showCollapsibleIcon
        : (props.showCollapsibleIcon ?? "auto");
    return { start, end, startIcon, endIcon };
  };

  const handleToggleCollapse = (barIdx: number, side: "start" | "end") => {
    const cur = [...sizes()];
    const targetIdx = side === "start" ? barIdx : barIdx + 1;
    const siblingIdx = side === "start" ? barIdx + 1 : barIdx;
    const saved = collapsedBefore()[targetIdx];

    if (cur[targetIdx] <= 1) {
      const pairTotal = cur[targetIdx] + cur[siblingIdx];
      if (pairTotal <= 1) return;
      const fallbackRestore = Math.max(1, Math.round(pairTotal / 2));
      const restore = Math.min(saved ?? fallbackRestore, pairTotal);
      cur[targetIdx] = restore;
      cur[siblingIdx] = pairTotal - restore;
      setCollapsedBefore((prev) => {
        const copy = { ...prev };
        delete copy[targetIdx];
        return copy;
      });
    } else {
      setCollapsedBefore((prev) => ({ ...prev, [targetIdx]: cur[targetIdx] }));
      cur[siblingIdx] += cur[targetIdx];
      cur[targetIdx] = 0;
    }
    const motionOff =
      prefersReducedMotion() || Boolean(untrack(containerEl)?.closest('[data-motion="off"]'));
    if (props.collapsible?.motion !== false && !motionOff) {
      if (collapseTimer !== undefined) window.clearTimeout(collapseTimer);
      setCollapsing(true);
      collapseTimer = window.setTimeout(() => {
        collapseTimer = undefined;
        setCollapsing(false);
      }, 300);
    } else if (collapseTimer !== undefined) {
      window.clearTimeout(collapseTimer);
      collapseTimer = undefined;
      setCollapsing(false);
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
    const initial = computeInitialPanelSizes(panels(), getContainerExtent());
    if (initial.length > 0) {
      setCollapsedBefore({});
      setSizes(initial);
      props.onResize?.(initial);
      props.onResizeEnd?.(initial);
    }
    props.onDraggerDoubleClick?.(barIdx);
  };

  const isRtl = () => config().direction === "rtl";
  const isHoriz = () => layout() === "horizontal";

  let lastClickBar = -1;
  const handlePointerDown = (barIdx: number, e: PointerEvent) => {
    if (!isResizable(barIdx)) return;
    if ((e.target as HTMLElement).closest(`.${prefix()}-bar-collapse`)) return;

    // Antdv Next SplitBar guard: prevent drag start on the second click of a double-click on the same bar
    const now = Date.now();
    if (
      lastClickBar === barIdx &&
      now - lastClickTime > 0 &&
      now - lastClickTime < DOUBLE_CLICK_TIME_GAP
    ) {
      return;
    }
    lastClickBar = barIdx;
    lastClickTime = now;
    e.preventDefault();

    const startPos = layout() === "horizontal" ? e.clientX : e.clientY;
    const startSizes = [...sizes()];
    const cachedExtent = getContainerExtent();
    const startIsHoriz = layout() === "horizontal";
    const startIsRtl = isRtl();
    setDraggingIdx(barIdx);
    setLazyOffset(0);
    props.onResizeStart?.(startSizes);

    const calcDelta = (ev: PointerEvent | MouseEvent) => {
      const currentPos = startIsHoriz ? ev.clientX : ev.clientY;
      const raw = currentPos - startPos;
      return startIsHoriz && startIsRtl ? -raw : raw;
    };

    activeDragCleanup?.();
    const stop = startPointerDrag({
      event: e,
      eventMode: "pointer",
      throttle: true,
      onMove: (ev) => {
        const delta = calcDelta(ev);
        if (Math.abs(delta) > 2) lastClickBar = -1;
        const next = applyPairDelta(barIdx, startSizes, delta, panels(), cachedExtent);
        if (props.lazy) {
          setLazyOffset(next[barIdx] - startSizes[barIdx]);
        } else {
          setSizes(next);
          props.onResize?.(next);
        }
      },
      onEnd: (ev, canceled) => {
        activeDragCleanup = undefined;
        setDraggingIdx(null);
        setLazyOffset(0);
        if (canceled || !ev) return;
        const delta = calcDelta(ev);
        const finalSizes = applyPairDelta(barIdx, startSizes, delta, panels(), cachedExtent);
        setSizes(finalSizes);
        props.onResize?.(finalSizes);
        props.onResizeEnd?.(finalSizes);
      },
    });
    activeDragCleanup = () => {
      activeDragCleanup = undefined;
      stop();
    };
  };

  onSettled(() => () => {
    activeDragCleanup?.();
    if (collapseTimer !== undefined) window.clearTimeout(collapseTimer);
  });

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
    let next: number[] = [];
    setSizes((prev) => {
      next = applyDelta(barIdx, prev, delta);
      return next;
    });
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
          draggingIdx() !== null && `${prefix()}-dragging`,
          collapsing() && `${prefix()}-collapsing`,
          isRtl() && `${prefix()}-rtl`
        )}
        style={semantic.sty("root")}
      >
        {props.children}
        <For each={barIndices()}>
          {(barIdxVal) => (
            <SplitterBar
              barIdx={barIdxVal}
              prefix={prefix}
              semantic={semantic}
              horiz={isHoriz}
              isRtl={isRtl}
              pos={() => getBarPos(barIdxVal)}
              total={getContainerExtent}
              resizable={() => isResizable(barIdxVal)}
              active={() => draggingIdx() === barIdxVal}
              lazy={props.lazy}
              lazyOffset={lazyOffset}
              flags={() => getCollapseFlags(barIdxVal)}
              startCollapsed={() => (sizes()[barIdxVal] ?? 0) <= 1}
              endCollapsed={() => (sizes()[barIdxVal + 1] ?? 0) <= 1}
              ariaBounds={() =>
                computeBarAriaBounds(barIdxVal, sizes(), panels(), getContainerExtent())
              }
              resizeLabel={() => locale().resize}
              expandLabel={() => locale().expand}
              collapseLabel={() => locale().collapse}
              startAriaLabel={props.collapsible?.ariaLabel?.start}
              endAriaLabel={props.collapsible?.ariaLabel?.end}
              draggerIcon={props.draggerIcon}
              collapsibleIconStart={props.collapsible?.icon?.start ?? props.collapsibleIcon?.start}
              collapsibleIconEnd={props.collapsible?.icon?.end ?? props.collapsibleIcon?.end}
              onPointerDown={handlePointerDown}
              onDoubleClick={handleDoubleClick}
              onKeyDown={handleKeyDown}
              onToggleCollapse={handleToggleCollapse}
            />
          )}
        </For>
      </div>
    </SplitterContext>
  );
}

export const Splitter = Object.assign(SplitterBase, { Panel: SplitterPanel });
export { SplitterPanel };
export default Splitter;
