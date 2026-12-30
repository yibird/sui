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
import { isObject, isString, resolveSemantic } from "_utils/index";
import { useComponentConfig, useConfig } from "_hooks/useConfig";
import { useControlledState } from "_hooks/useControlledState";
import { useRafFn } from "_hooks/useRafFn";
import { useResizeObserver } from "_hooks/useResizeObserver";
import { normalizeSize } from "../config-provider/context";
import {
  computeInkBarMetrics,
  computeOverflowState,
  nextPaneId,
  nextTabsId,
  normalizePlacement,
  scrollTabIntoView,
  scrollTabStrip,
  TabsContext,
  type InkBarState,
  type OverflowState,
  type TabsPaneRegistry,
} from "./helpers";
import { TabNavList } from "./TabNavList";
import type { TabItemType, TabPaneProps, TabsProps } from "./types";
import "./style/index.less";

function TabPane(props: TabPaneProps) {
  const ctx = useContext(TabsContext);
  const id = nextPaneId();

  createEffect(
    () => ({
      key: String(props.key),
      label: props.tab,
      icon: props.icon,
      children: props.children,
      disabled: props.disabled,
      closable: props.closable,
      closeIcon: props.closeIcon,
      forceRender: props.forceRender,
      destroyOnHidden: props.destroyOnHidden,
      class: props.class,
      style: isString(props.style) ? undefined : props.style,
    }),
    (item) => {
      ctx.register(id, item);
      return () => ctx.unregister(id);
    }
  );

  return null;
}

function TabsBase(props: TabsProps) {
  const config = useConfig();
  const cfgPart = useComponentConfig("tabs");
  const semantic = resolveSemantic(cfgPart, () => props);
  const prefix = () => config().getPrefixCls("tabs", props.prefixCls);
  const instanceId = nextTabsId();

  const [paneItems, setPaneItems] = createSignal<Array<{ id: number; item: TabItemType }>>([]);

  const registry: TabsPaneRegistry = {
    register: (id, item) =>
      setPaneItems((prev) => {
        const idx = prev.findIndex((p) => p.id === id);
        if (idx === -1) return [...prev, { id, item }];
        const copy = [...prev];
        copy[idx] = { id, item };
        return copy;
      }),
    unregister: (id) => setPaneItems((prev) => prev.filter((p) => p.id !== id)),
  };

  const resolvedItems = createMemo(() =>
    props.items !== undefined ? props.items : paneItems().map((p) => p.item)
  );
  const itemsByKey = createMemo(() => {
    const map = new Map<string, TabItemType>();
    const list = resolvedItems();
    for (let i = 0; i < list.length; i++) {
      map.set(list[i].key, list[i]);
    }
    return map;
  });
  const itemKeys = createMemo(() => resolvedItems().map((i) => i.key));
  const itemKeysSig = createMemo(() => itemKeys().join("|"));

  const [activeKeyState, setActiveKeyState] = useControlledState<string>({
    value: () => props.activeKey,
    defaultValue: untrack(() => props.defaultActiveKey ?? props.items?.[0]?.key ?? ""),
    onChange: (next) => props.onChange?.(next),
  });

  const activeKey = createMemo(() => {
    if (props.activeKey !== undefined) return props.activeKey;
    const cur = activeKeyState();
    const list = resolvedItems();
    if (cur !== "" && (list.length === 0 || list.some((item) => item.key === cur))) {
      return cur;
    }
    return list[0]?.key ?? cur;
  });

  const [visitedKeys, setVisitedKeys] = createSignal<Set<string>>(
    untrack(() => {
      const initial = activeKey();
      return initial ? new Set([initial]) : new Set();
    })
  );

  createEffect(
    () => activeKey(),
    (key) => {
      if (!key) return;
      setVisitedKeys((prev) => {
        if (prev.has(key)) return prev;
        const next = new Set(prev);
        next.add(key);
        return next;
      });
    }
  );

  const tabType = () => props.type ?? "line";
  const size = () => normalizeSize(props.size ?? config().componentSize);
  const placement = () => normalizePlacement(props.tabPlacement, props.tabPosition);
  const isVertical = () => placement() === "start" || placement() === "end";
  const isRtl = () => config().direction === "rtl";

  const inkBarAnimated = () => {
    const a = props.animated;
    if (isObject(a)) return a.inkBar !== false;
    return a !== false;
  };

  const tabPaneAnimated = () => {
    const a = props.animated;
    if (isObject(a)) return Boolean(a.tabPane);
    return a === true;
  };

  const [navWrapEl, setNavWrapEl] = createSignal<HTMLDivElement | null>(null);
  const [navListEl, setNavListEl] = createSignal<HTMLDivElement | null>(null);
  let rootRef: HTMLDivElement | null = null;
  const tabRefs = new Map<string, HTMLElement>();

  const [inkBar, setInkBar] = createSignal<InkBarState>({
    offset: 0,
    size: 0,
    ready: false,
    animate: false,
  });

  let hasMeasuredInk = false;
  let lastInkKey: string | undefined;
  let lastInkVertical = untrack(isVertical);
  let lastInkDir = untrack(() => config().direction);
  let inkAnimUntil = 0;
  let pendingRemovedActiveKey: string | null = null;
  let pendingRemoveResetRaf: number | undefined;

  const [overflowState, setOverflowState] = createSignal<OverflowState>({
    hasOverflow: false,
    canScrollPrev: false,
    canScrollNext: false,
    hiddenKeys: [],
  });

  const [moreOpen, setMoreOpen] = createSignal(false);

  const updateInkBar = (targetKey?: string, fromResize = false) => {
    if (untrack(tabType) !== "line") {
      setInkBar((prev) => (prev.ready ? { ...prev, ready: false, animate: false } : prev));
      return;
    }
    const key = targetKey !== undefined ? targetKey : untrack(() => activeKey());
    const el = tabRefs.get(key);
    if (!el) {
      setInkBar((prev) => (prev.ready ? { ...prev, ready: false, animate: false } : prev));
      return;
    }

    const vertical = untrack(isVertical);
    const dir = untrack(() => config().direction);
    const { indicator, indicatorSizeProp } = untrack(() => {
      const cfg = cfgPart();
      return {
        indicator: props.indicator ?? cfg?.indicator,
        indicatorSizeProp: props.indicatorSize ?? cfg?.indicatorSize,
      };
    });
    const {
      offset,
      size: resolvedLen,
      ready,
    } = computeInkBarMetrics(el, vertical, indicator, indicatorSizeProp);

    const prev = untrack(() => inkBar());
    const layoutChanged = vertical !== lastInkVertical || dir !== lastInkDir;
    const keyChanged = key !== lastInkKey;

    if (prev.ready === ready && prev.offset === offset && prev.size === resolvedLen) {
      if (ready) {
        hasMeasuredInk = true;
        lastInkKey = key;
        lastInkVertical = vertical;
        lastInkDir = dir;
      }
      return;
    }

    let animate = false;
    if (hasMeasuredInk && ready && untrack(inkBarAnimated) && !layoutChanged) {
      if (keyChanged && !fromResize) {
        animate = true;
        inkAnimUntil = Date.now() + 260;
      } else if (Date.now() < inkAnimUntil) {
        animate = true;
      }
    }

    if (ready) {
      hasMeasuredInk = true;
      lastInkKey = key;
      lastInkVertical = vertical;
      lastInkDir = dir;
    }
    setInkBar({ offset, size: resolvedLen, ready, animate });
  };

  const updateOverflow = () => {
    const next = computeOverflowState(
      untrack(navWrapEl),
      untrack(isVertical),
      untrack(resolvedItems),
      tabRefs
    );
    setOverflowState((prev) => {
      if (
        prev.hasOverflow === next.hasOverflow &&
        prev.canScrollPrev === next.canScrollPrev &&
        prev.canScrollNext === next.canScrollNext &&
        prev.hiddenKeys.length === next.hiddenKeys.length &&
        prev.hiddenKeys.every((k, i) => k === next.hiddenKeys[i])
      ) {
        return prev;
      }
      return next;
    });
  };

  const scrollActiveTabIntoView = (key: string) => {
    const pos = untrack(
      () =>
        (props.scrollPosition ?? cfgPart()?.scrollPosition ?? "auto") as TabsProps["scrollPosition"]
    );
    scrollTabIntoView(
      untrack(navWrapEl),
      tabRefs.get(key),
      untrack(isVertical),
      pos ?? "auto",
      untrack(isRtl)
    );
  };

  const scrollTabs = (dir: "prev" | "next") => {
    scrollTabStrip(untrack(navWrapEl), dir, untrack(isVertical), untrack(isRtl), props.onTabScroll);
  };

  const focusTabElement = (key: string) => {
    const targetEl = tabRefs.get(key);
    const focusEl =
      targetEl?.querySelector<HTMLElement>('[role="tab"]') ??
      targetEl ??
      (typeof document !== "undefined" ? document.getElementById(tabId(key)) : null);
    focusEl?.focus();
  };

  const handleTabRemove = (key: string) => {
    const currentActive = untrack(activeKey);
    const removedEl = tabRefs.get(key);
    const activeEl = typeof document !== "undefined" ? document.activeElement : null;
    const focusWasInside = Boolean(removedEl && activeEl && removedEl.contains(activeEl));
    if (key === currentActive && focusWasInside) {
      pendingRemovedActiveKey = key;
      if (pendingRemoveResetRaf !== undefined) {
        window.cancelAnimationFrame(pendingRemoveResetRaf);
      }
      if (typeof window !== "undefined") {
        pendingRemoveResetRaf = window.requestAnimationFrame(() => {
          pendingRemoveResetRaf = undefined;
          pendingRemovedActiveKey = null;
        });
      }
    }
    props.onEdit?.(key, "remove");
  };

  createEffect(
    () => {
      const cfg = cfgPart();
      const indicator = props.indicator ?? cfg?.indicator;
      const indicatorSize = props.indicatorSize ?? cfg?.indicatorSize;
      return {
        key: activeKey(),
        keys: itemKeysSig(),
        placement: placement(),
        type: tabType(),
        size: size(),
        centered: props.centered,
        gutter: props.tabBarGutter,
        dir: config().direction,
        indAlign: indicator?.align,
        indSize: indicator?.size,
        indSizeProp: indicatorSize,
      };
    },
    ({ key }) => {
      if (
        pendingRemovedActiveKey !== null &&
        key &&
        key !== pendingRemovedActiveKey &&
        !untrack(itemsByKey).has(pendingRemovedActiveKey)
      ) {
        pendingRemovedActiveKey = null;
        if (pendingRemoveResetRaf !== undefined) {
          window.cancelAnimationFrame(pendingRemoveResetRaf);
          pendingRemoveResetRaf = undefined;
        }
        focusTabElement(key);
      }
      updateInkBar(key);
      updateOverflow();
      const raf = requestAnimationFrame(() => {
        updateInkBar(key);
        updateOverflow();
        if (key) scrollActiveTabIntoView(key);
      });
      return () => cancelAnimationFrame(raf);
    }
  );

  const onNavResize = useRafFn(
    () => {
      updateInkBar(undefined, true);
      updateOverflow();
    },
    { leading: true }
  );
  const scheduleUpdateOverflow = useRafFn(updateOverflow, { leading: true });

  useResizeObserver(navWrapEl, onNavResize);
  useResizeObserver(navListEl, onNavResize);

  createEffect(itemKeys, (keys) => {
    const keep = new Set(keys);
    for (const k of tabRefs.keys()) {
      if (!keep.has(k)) tabRefs.delete(k);
    }
  });

  onSettled(() => {
    props.ref?.({ nativeElement: rootRef });
    updateInkBar(undefined, true);
    updateOverflow();
    return () => {
      if (pendingRemoveResetRaf !== undefined) {
        window.cancelAnimationFrame(pendingRemoveResetRaf);
        pendingRemoveResetRaf = undefined;
      }
      pendingRemovedActiveKey = null;
      tabRefs.clear();
    };
  });

  const handleTabClick = (key: string, e: MouseEvent | KeyboardEvent) => {
    const item = itemsByKey().get(key);
    if (!item || item.disabled) return;
    props.onTabClick?.(key, e);
    if (key !== activeKey()) {
      setActiveKeyState(key);
    }
  };

  const focusTabByOffset = (
    currentKey: string,
    step: 1 | -1 | "first" | "last",
    e: KeyboardEvent
  ) => {
    const enabled = resolvedItems().filter((item) => !item.disabled);
    if (enabled.length === 0) return;

    let nextItem: TabItemType | undefined;
    if (step === "first") {
      nextItem = enabled[0];
    } else if (step === "last") {
      nextItem = enabled[enabled.length - 1];
    } else {
      const curIdx = enabled.findIndex((item) => item.key === currentKey);
      const nextIdx = (curIdx + step + enabled.length) % enabled.length;
      nextItem = enabled[nextIdx];
    }

    if (!nextItem) return;
    e.preventDefault();
    props.onTabClick?.(nextItem.key, e);
    if (nextItem.key !== activeKey()) {
      setActiveKeyState(nextItem.key);
    }
    const targetEl = tabRefs.get(nextItem.key);
    const focusEl = targetEl?.querySelector<HTMLElement>('[role="tab"]') ?? targetEl;
    focusEl?.focus();
    scrollActiveTabIntoView(nextItem.key);
  };

  const handleTabKeyDown = (key: string, e: KeyboardEvent) => {
    const vertical = isVertical();
    const rtl = isRtl();

    if (vertical) {
      if (e.key === "ArrowDown") {
        focusTabByOffset(key, 1, e);
      } else if (e.key === "ArrowUp") {
        focusTabByOffset(key, -1, e);
      }
    } else if (e.key === "ArrowRight") {
      focusTabByOffset(key, rtl ? -1 : 1, e);
    } else if (e.key === "ArrowLeft") {
      focusTabByOffset(key, rtl ? 1 : -1, e);
    }

    if (e.key === "Home") {
      focusTabByOffset(key, "first", e);
    } else if (e.key === "End") {
      focusTabByOffset(key, "last", e);
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      handleTabClick(key, e);
    }
  };

  const handleNavWheel = (e: WheelEvent) => {
    const wrap = navWrapEl();
    if (!wrap || !overflowState().hasOverflow) return;
    const absX = Math.abs(e.deltaX);
    const absY = Math.abs(e.deltaY);
    if (absY <= absX || absY === 0) return;
    e.preventDefault();
    if (isVertical()) {
      wrap.scrollTop += e.deltaY;
      props.onTabScroll?.({
        direction: e.deltaY > 0 ? "bottom" : "top",
      });
      scheduleUpdateOverflow();
      return;
    }
    const rtl = isRtl();
    wrap.scrollLeft += rtl ? -e.deltaY : e.deltaY;
    props.onTabScroll?.({
      direction: e.deltaY > 0 ? (rtl ? "left" : "right") : rtl ? "right" : "left",
    });
    scheduleUpdateOverflow();
  };

  const inkBarStyle = createMemo<JSX.CSSProperties>(() => {
    const state = inkBar();
    if (!state.ready || tabType() !== "line") {
      return { opacity: 0, transition: "none" };
    }
    if (isVertical()) {
      return {
        opacity: 1,
        width: undefined,
        height: `${state.size}px`,
        transform: `translate3d(0, ${state.offset}px, 0)`,
        transition: state.animate ? undefined : "none",
        "will-change": state.animate ? "transform" : undefined,
      };
    }
    return {
      opacity: 1,
      height: undefined,
      width: `${state.size}px`,
      transform: `translate3d(${state.offset}px, 0, 0)`,
      transition: state.animate ? undefined : "none",
      "will-change": state.animate ? "transform" : undefined,
    };
  });

  const tabId = (key: string) => `${prefix()}-${instanceId}-tab-${key}`;
  const panelId = (key: string) => `${prefix()}-${instanceId}-panel-${key}`;

  const renderNavBar = () => (
    <TabNavList
      prefix={prefix}
      semantic={semantic}
      tabsProps={props}
      cfgAddIcon={() => cfgPart()?.addIcon}
      cfgRemoveIcon={() => cfgPart()?.removeIcon}
      cfgMoreIcon={() => cfgPart()?.moreIcon}
      cfgMore={() => cfgPart()?.more as TabsProps["more"]}
      items={resolvedItems}
      activeKey={activeKey}
      tabType={tabType}
      placement={placement}
      isVertical={isVertical}
      inkBarAnimated={inkBarAnimated}
      inkBarStyle={inkBarStyle}
      overflowState={overflowState}
      moreOpen={moreOpen}
      setMoreOpen={setMoreOpen}
      setNavWrapEl={setNavWrapEl}
      setNavListEl={setNavListEl}
      tabRefs={tabRefs}
      tabId={tabId}
      panelId={panelId}
      onNavResize={onNavResize}
      onUpdateOverflow={scheduleUpdateOverflow}
      onNavWheel={handleNavWheel}
      onScrollTabs={scrollTabs}
      onTabClick={handleTabClick}
      onTabKeyDown={handleTabKeyDown}
      onTabRemove={handleTabRemove}
    />
  );

  const renderTabBarNode = () =>
    props.renderTabBar
      ? props.renderTabBar(
          {
            activeKey: activeKey(),
            placement: placement(),
            type: tabType(),
            size: size(),
            onTabClick: handleTabClick,
          },
          renderNavBar
        )
      : renderNavBar();

  return (
    <TabsContext value={registry}>
      <Show when={props.items === undefined}>
        <div style={{ display: "none" }}>{props.children}</div>
      </Show>

      <div
        ref={(el) => {
          rootRef = el;
        }}
        class={semantic.cls(
          "root",
          prefix(),
          `${prefix()}-${placement()}`,
          `${prefix()}-${tabType()}`,
          `${prefix()}-${size()}`,
          isRtl() && `${prefix()}-rtl`
        )}
        style={semantic.sty("root")}
      >
        {renderTabBarNode()}

        <div
          class={semantic.cls("body", `${prefix()}-content-holder`)}
          style={semantic.sty("body")}
        >
          <div
            class={`${prefix()}-content ${prefix()}-content-${placement()} ${tabPaneAnimated() ? `${prefix()}-content-animated` : ""}`}
          >
            <For each={resolvedItems()} keyed={(item) => item.key}>
              {(item, index) => {
                const isActive = createMemo(() => item().key === activeKey());
                const shouldDestroy = () =>
                  item().destroyOnHidden ?? props.destroyOnHidden ?? false;
                const shouldRender = createMemo(() => {
                  if (isActive()) return true;
                  if (shouldDestroy()) return false;
                  if (item().forceRender) return true;
                  return visitedKeys().has(item().key);
                });

                return (
                  <div
                    id={panelId(item().key)}
                    role="tabpanel"
                    tabindex={isActive() ? 0 : -1}
                    aria-labelledby={tabId(item().key)}
                    aria-hidden={!isActive() ? "true" : "false"}
                    hidden={!isActive()}
                    class={semantic.cls(
                      "content",
                      `${prefix()}-tabpane`,
                      isActive() && `${prefix()}-tabpane-active`
                    )}
                    style={semantic.sty("content")}
                  >
                    <Show when={shouldRender()}>
                      {props.contentRender
                        ? props.contentRender({ item: item(), index: index() })
                        : (item().content ?? item().children)}
                    </Show>
                  </div>
                );
              }}
            </For>
          </div>
        </div>
      </div>
    </TabsContext>
  );
}

export const Tabs = Object.assign(TabsBase, { TabPane });
export { TabPane };
export default Tabs;
