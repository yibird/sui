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
  CloseIcon,
  EllipsisIcon,
  isBrowser,
  PlusIcon,
  resolveSemantic,
  type ComponentStyleConfig,
  type SemanticProps,
} from "_utils/index";
import { useConfig } from "_hooks/useConfig";
import { useControlledState } from "_hooks/useControlledState";
import { normalizeSize, type NormalizedSizeType, type SizeType } from "../config-provider/context";
import { Popover } from "../popover";
import "./style/index.less";

export type TabsSlots =
  | "root"
  | "header"
  | "item"
  | "remove"
  | "indicator"
  | "body"
  | "content"
  | "popup";

export type TabsType = "line" | "card" | "editable-card";
export type TabPlacement = "top" | "end" | "bottom" | "start";
export type TabPosition = "top" | "right" | "bottom" | "left";

export interface TabItemType {
  key: string;
  label: JSX.Element;
  icon?: JSX.Element;
  content?: JSX.Element;
  children?: JSX.Element;
  disabled?: boolean;
  closable?: boolean;
  closeIcon?: JSX.Element;
  destroyOnHidden?: boolean;
  forceRender?: boolean;
  class?: string;
  style?: JSX.CSSProperties;
}

export interface TabBarRenderProps {
  activeKey: string;
  placement: TabPlacement;
  type: TabsType;
  size: NormalizedSizeType;
  onTabClick: (key: string, e: MouseEvent | KeyboardEvent) => void;
}

export interface TabsProps extends SemanticProps<TabsSlots> {
  activeKey?: string;
  defaultActiveKey?: string;
  items?: TabItemType[];
  type?: TabsType;
  size?: SizeType;
  tabPlacement?: TabPlacement;
  tabPosition?: TabPosition;
  centered?: boolean;
  animated?: boolean | { inkBar?: boolean; tabPane?: boolean };
  destroyOnHidden?: boolean;
  hideAdd?: boolean;
  addIcon?: JSX.Element;
  removeIcon?: JSX.Element;
  moreIcon?: JSX.Element;
  indicator?: {
    size?: number | ((origin: number) => number);
    align?: "start" | "center" | "end";
  };
  tabBarExtraContent?: JSX.Element | { left?: JSX.Element; right?: JSX.Element };
  tabBarGutter?: number;
  tabBarStyle?: JSX.CSSProperties;
  renderTabBar?: (props: TabBarRenderProps, DefaultTabBar: () => JSX.Element) => JSX.Element;
  onChange?: (activeKey: string) => void;
  onEdit?: (targetKey: string | MouseEvent | KeyboardEvent, action: "add" | "remove") => void;
  onTabClick?: (key: string, e: MouseEvent | KeyboardEvent) => void;
  onTabScroll?: (info: { direction: "left" | "right" | "top" | "bottom" }) => void;
  children?: JSX.Element;
}

export interface TabPaneProps extends ParentProps, SemanticProps<"root"> {
  key: string;
  tab?: JSX.Element;
  icon?: JSX.Element;
  disabled?: boolean;
  closable?: boolean;
  closeIcon?: JSX.Element;
  forceRender?: boolean;
  destroyOnHidden?: boolean;
}

interface TabsPaneRegistry {
  register: (id: number, item: TabItemType) => void;
  unregister: (id: number) => void;
}

const TabsContext = createContext<TabsPaneRegistry>({
  register: () => {},
  unregister: () => {},
});

let tabsSeq = 0;
let paneSeq = 0;

function normalizePlacement(placement?: TabPlacement, position?: TabPosition): TabPlacement {
  if (placement) return placement;
  if (position === "left") return "start";
  if (position === "right") return "end";
  if (position === "bottom") return "bottom";
  return "top";
}

function isExtraPair(
  val: TabsProps["tabBarExtraContent"]
): val is { left?: JSX.Element; right?: JSX.Element } {
  return (
    typeof val === "object" &&
    val !== null &&
    !Array.isArray(val) &&
    !(typeof Node !== "undefined" && val instanceof Node) &&
    ("left" in val || "right" in val)
  );
}

function TabPane(props: TabPaneProps) {
  const ctx = useContext(TabsContext);
  const id = ++paneSeq;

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
      style: typeof props.style === "string" ? undefined : props.style,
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
  const cfgPart = () =>
    (config().components as Record<string, ComponentStyleConfig<TabsSlots> | undefined>).tabs;
  const semantic = resolveSemantic(cfgPart, () => props);
  const prefix = () => config().getPrefixCls("tabs");
  const instanceId = ++tabsSeq;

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
    if (typeof a === "object") return a.inkBar !== false;
    return a !== false;
  };

  const tabPaneAnimated = () => {
    const a = props.animated;
    if (typeof a === "object") return Boolean(a.tabPane);
    return a === true;
  };

  const [navWrapEl, setNavWrapEl] = createSignal<HTMLDivElement | null>(null);
  const [navListEl, setNavListEl] = createSignal<HTMLDivElement | null>(null);
  const tabRefs = new Map<string, HTMLElement>();

  const [inkBar, setInkBar] = createSignal<{
    offset: number;
    size: number;
    ready: boolean;
    animate: boolean;
  }>({ offset: 0, size: 0, ready: false, animate: false });

  let hasMeasuredInk = false;
  let lastInkKey: string | undefined;
  let lastInkVertical = untrack(isVertical);
  let lastInkDir = untrack(() => config().direction);
  let inkAnimUntil = 0;

  const [overflowState, setOverflowState] = createSignal<{
    hasOverflow: boolean;
    canScrollPrev: boolean;
    canScrollNext: boolean;
    hiddenKeys: string[];
  }>({
    hasOverflow: false,
    canScrollPrev: false,
    canScrollNext: false,
    hiddenKeys: [],
  });

  const [moreOpen, setMoreOpen] = createSignal(false);

  const updateInkBar = (targetKey?: string, fromResize = false) => {
    if (tabType() !== "line") {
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
    const origin = vertical ? el.offsetHeight : el.offsetWidth;
    const baseOffset = vertical ? el.offsetTop : el.offsetLeft;
    const ind = props.indicator;
    let resolvedLen = origin;
    if (typeof ind?.size === "function") {
      resolvedLen = ind.size(origin);
    } else if (typeof ind?.size === "number") {
      resolvedLen = ind.size;
    }
    resolvedLen = Math.max(0, resolvedLen);

    const align = ind?.align ?? "center";
    let offset = baseOffset;
    if (align === "end") {
      offset = baseOffset + origin - resolvedLen;
    } else if (align === "center") {
      offset = baseOffset + (origin - resolvedLen) / 2;
    }

    const prev = untrack(() => inkBar());
    const ready = origin > 0;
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
    const wrap = untrack(navWrapEl);
    if (!wrap) {
      setOverflowState({
        hasOverflow: false,
        canScrollPrev: false,
        canScrollNext: false,
        hiddenKeys: [],
      });
      return;
    }

    const vertical = untrack(isVertical);
    const hasOverflow = vertical
      ? wrap.scrollHeight > wrap.clientHeight + 1
      : wrap.scrollWidth > wrap.clientWidth + 1;

    let canScrollPrev = false;
    let canScrollNext = false;
    const hiddenKeys: string[] = [];

    if (hasOverflow) {
      if (vertical) {
        const max = wrap.scrollHeight - wrap.clientHeight;
        canScrollPrev = wrap.scrollTop > 1;
        canScrollNext = wrap.scrollTop < max - 1;
      } else {
        const max = wrap.scrollWidth - wrap.clientWidth;
        const sl = Math.abs(wrap.scrollLeft);
        canScrollPrev = sl > 1;
        canScrollNext = sl < max - 1;
      }

      const wrapRect = wrap.getBoundingClientRect();
      for (const item of untrack(resolvedItems)) {
        const el = tabRefs.get(item.key);
        if (!el) continue;
        const r = el.getBoundingClientRect();
        const clipped = vertical
          ? r.top < wrapRect.top - 1 || r.bottom > wrapRect.bottom + 1
          : r.left < wrapRect.left - 1 || r.right > wrapRect.right + 1;
        if (clipped) hiddenKeys.push(item.key);
      }
    }

    setOverflowState((prev) => {
      if (
        prev.hasOverflow === hasOverflow &&
        prev.canScrollPrev === canScrollPrev &&
        prev.canScrollNext === canScrollNext &&
        prev.hiddenKeys.length === hiddenKeys.length &&
        prev.hiddenKeys.every((k, i) => k === hiddenKeys[i])
      ) {
        return prev;
      }
      return { hasOverflow, canScrollPrev, canScrollNext, hiddenKeys };
    });
  };

  const scrollActiveTabIntoView = (key: string) => {
    const wrap = untrack(navWrapEl);
    const el = tabRefs.get(key);
    if (!wrap || !el || !isBrowser) return;

    const vertical = untrack(isVertical);
    const wrapRect = wrap.getBoundingClientRect();
    const elRect = el.getBoundingClientRect();

    if (vertical) {
      if (elRect.top < wrapRect.top) {
        wrap.scrollTo({
          top: wrap.scrollTop - (wrapRect.top - elRect.top),
          behavior: "smooth",
        });
      } else if (elRect.bottom > wrapRect.bottom) {
        wrap.scrollTo({
          top: wrap.scrollTop + (elRect.bottom - wrapRect.bottom),
          behavior: "smooth",
        });
      }
    } else if (elRect.left < wrapRect.left) {
      wrap.scrollTo({
        left: wrap.scrollLeft - (wrapRect.left - elRect.left),
        behavior: "smooth",
      });
    } else if (elRect.right > wrapRect.right) {
      wrap.scrollTo({
        left: wrap.scrollLeft + (elRect.right - wrapRect.right),
        behavior: "smooth",
      });
    }
  };

  const scrollTabs = (dir: "prev" | "next") => {
    const wrap = untrack(navWrapEl);
    if (!wrap) return;
    const vertical = untrack(isVertical);
    const step = Math.max(80, Math.round((vertical ? wrap.clientHeight : wrap.clientWidth) * 0.8));

    if (vertical) {
      const delta = dir === "prev" ? -step : step;
      wrap.scrollBy({ top: delta, behavior: "smooth" });
      props.onTabScroll?.({ direction: dir === "prev" ? "top" : "bottom" });
    } else {
      const rtlSign = untrack(isRtl) ? -1 : 1;
      const delta = (dir === "prev" ? -step : step) * rtlSign;
      wrap.scrollBy({ left: delta, behavior: "smooth" });
      props.onTabScroll?.({ direction: dir === "prev" ? "left" : "right" });
    }
  };

  createEffect(
    () => ({
      key: activeKey(),
      keys: resolvedItems()
        .map((i) => i.key)
        .join("|"),
      placement: placement(),
      type: tabType(),
      size: size(),
      centered: props.centered,
      gutter: props.tabBarGutter,
      dir: config().direction,
      indAlign: props.indicator?.align,
      indSize: props.indicator?.size,
    }),
    ({ key }) => {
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

  createEffect(
    () => ({
      wrap: navWrapEl(),
      list: navListEl(),
      keys: resolvedItems()
        .map((i) => i.key)
        .join("|"),
    }),
    ({ wrap, list }) => {
      if (!isBrowser || typeof ResizeObserver === "undefined") return;
      if (!wrap && !list) return;
      const observer = new ResizeObserver(() => {
        updateInkBar(undefined, true);
        updateOverflow();
      });
      if (wrap) observer.observe(wrap);
      if (list) observer.observe(list);
      for (const el of tabRefs.values()) {
        observer.observe(el);
      }
      return () => observer.disconnect();
    }
  );

  createEffect(
    () => resolvedItems().map((i) => i.key),
    (keys) => {
      const keep = new Set(keys);
      for (const k of tabRefs.keys()) {
        if (!keep.has(k)) tabRefs.delete(k);
      }
    }
  );

  onSettled(() => {
    updateInkBar(undefined, true);
    updateOverflow();
    return () => tabRefs.clear();
  });

  const handleTabClick = (key: string, e: MouseEvent | KeyboardEvent) => {
    const item = resolvedItems().find((i) => i.key === key);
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
    } else {
      if (e.key === "ArrowRight") {
        focusTabByOffset(key, rtl ? -1 : 1, e);
      } else if (e.key === "ArrowLeft") {
        focusTabByOffset(key, rtl ? 1 : -1, e);
      }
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
    if (!wrap || !overflowState().hasOverflow || isVertical()) return;
    const absX = Math.abs(e.deltaX);
    const absY = Math.abs(e.deltaY);
    if (absY <= absX || absY === 0) return;
    e.preventDefault();
    wrap.scrollLeft += e.deltaY;
    props.onTabScroll?.({ direction: e.deltaY > 0 ? "right" : "left" });
    updateOverflow();
  };

  const inkBarStyle = createMemo<JSX.CSSProperties>(() => {
    const state = inkBar();
    if (!state.ready || tabType() !== "line") {
      return { opacity: 0, transition: "none" };
    }
    if (isVertical()) {
      return {
        opacity: 1,
        height: `${state.size}px`,
        transform: `translate3d(0, ${state.offset}px, 0)`,
        transition: state.animate ? undefined : "none",
      };
    }
    return {
      opacity: 1,
      width: `${state.size}px`,
      transform: `translate3d(${state.offset}px, 0, 0)`,
      transition: state.animate ? undefined : "none",
    };
  });

  const moreMenuItems = createMemo(() => {
    const list = resolvedItems();
    const hidden = overflowState().hiddenKeys;
    if (hidden.length > 0) {
      const hiddenSet = new Set(hidden);
      return list.filter((item) => hiddenSet.has(item.key));
    }
    return list;
  });

  const morePlacement = () => {
    const p = placement();
    if (p === "bottom") return "topRight";
    if (p === "start") return "rightTop";
    if (p === "end") return "leftTop";
    return "bottomRight";
  };

  const tabId = (key: string) => `${prefix()}-${instanceId}-tab-${key}`;
  const panelId = (key: string) => `${prefix()}-${instanceId}-panel-${key}`;

  const renderAddButton = () => (
    <Show when={tabType() === "editable-card" && !props.hideAdd}>
      <button
        type="button"
        class={`${prefix()}-nav-add`}
        aria-label="Add tab"
        onClick={(e) => props.onEdit?.(e, "add")}
      >
        <Show when={props.addIcon !== undefined} fallback={<PlusIcon size={14} />}>
          {props.addIcon}
        </Show>
      </button>
    </Show>
  );

  const renderNavBar = () => (
    <div
      role="none"
      class={semantic.cls(
        "header",
        `${prefix()}-nav`,
        props.centered && `${prefix()}-nav-centered`
      )}
      style={semantic.sty("header", props.tabBarStyle)}
    >
      <Show
        when={isExtraPair(props.tabBarExtraContent) && props.tabBarExtraContent.left !== undefined}
      >
        <div class={`${prefix()}-extra-content ${prefix()}-extra-content-left`}>
          {(props.tabBarExtraContent as { left?: JSX.Element }).left}
        </div>
      </Show>

      <Show when={overflowState().hasOverflow}>
        <button
          type="button"
          class={`${prefix()}-nav-scroll-btn ${prefix()}-nav-scroll-prev`}
          disabled={!overflowState().canScrollPrev}
          aria-label="Scroll previous tabs"
          onClick={() => scrollTabs("prev")}
        >
          <Show when={isVertical()} fallback={<ChevronLeftIcon size={14} />}>
            <ChevronUpIcon size={14} />
          </Show>
        </button>
      </Show>

      <div
        ref={setNavWrapEl}
        class={`${prefix()}-nav-wrap`}
        onScroll={() => updateOverflow()}
        onWheel={handleNavWheel}
      >
        <div
          ref={setNavListEl}
          role="tablist"
          aria-orientation={isVertical() ? "vertical" : "horizontal"}
          class={`${prefix()}-nav-list`}
          style={props.tabBarGutter !== undefined ? { gap: `${props.tabBarGutter}px` } : undefined}
        >
          <For each={resolvedItems()} keyed={(item) => item.key}>
            {(item) => {
              const isActive = () => item().key === activeKey();
              const isClosable = () => tabType() === "editable-card" && item().closable !== false;

              return (
                <div
                  ref={(el) => {
                    tabRefs.set(item().key, el);
                  }}
                  class={semantic.cls(
                    "item",
                    `${prefix()}-tab`,
                    isActive() && `${prefix()}-tab-active`,
                    item().disabled && `${prefix()}-tab-disabled`,
                    isClosable() && `${prefix()}-tab-with-remove`,
                    item().class
                  )}
                  style={semantic.sty("item", item().style)}
                  onClick={(e) => {
                    if (!item().disabled) handleTabClick(item().key, e);
                  }}
                >
                  <div
                    role="tab"
                    id={tabId(item().key)}
                    tabindex={item().disabled ? -1 : isActive() ? 0 : -1}
                    aria-selected={isActive() ? "true" : "false"}
                    aria-disabled={item().disabled ? "true" : undefined}
                    aria-controls={panelId(item().key)}
                    class={`${prefix()}-tab-btn`}
                    onKeyDown={(e) => {
                      if (!item().disabled) handleTabKeyDown(item().key, e);
                    }}
                  >
                    <Show when={item().icon !== undefined}>
                      <span class={`${prefix()}-tab-icon`}>{item().icon}</span>
                    </Show>
                    <span class={`${prefix()}-tab-label`}>{item().label}</span>
                  </div>

                  <Show when={isClosable()}>
                    <button
                      type="button"
                      class={semantic.cls("remove", `${prefix()}-tab-remove`)}
                      style={semantic.sty("remove")}
                      disabled={item().disabled}
                      aria-label="Remove tab"
                      onClick={(e) => {
                        e.stopPropagation();
                        if (!item().disabled) props.onEdit?.(item().key, "remove");
                      }}
                    >
                      <Show
                        when={item().closeIcon !== undefined || props.removeIcon !== undefined}
                        fallback={<CloseIcon size={12} />}
                      >
                        {item().closeIcon ?? props.removeIcon}
                      </Show>
                    </button>
                  </Show>
                </div>
              );
            }}
          </For>

          <Show when={!overflowState().hasOverflow}>{renderAddButton()}</Show>

          <Show when={tabType() === "line"}>
            <div
              class={semantic.cls(
                "indicator",
                `${prefix()}-ink-bar`,
                inkBarAnimated() && `${prefix()}-ink-bar-animated`
              )}
              style={semantic.sty("indicator", inkBarStyle())}
              aria-hidden="true"
            />
          </Show>
        </div>
      </div>

      <Show when={overflowState().hasOverflow}>
        <button
          type="button"
          class={`${prefix()}-nav-scroll-btn ${prefix()}-nav-scroll-next`}
          disabled={!overflowState().canScrollNext}
          aria-label="Scroll next tabs"
          onClick={() => scrollTabs("next")}
        >
          <Show when={isVertical()} fallback={<ChevronRightIcon size={14} />}>
            <ChevronDownIcon size={14} />
          </Show>
        </button>

        <Popover
          open={moreOpen()}
          onOpenChange={setMoreOpen}
          trigger="click"
          arrow={false}
          placement={morePlacement()}
          overlayClassName={semantic.cls("popup", `${prefix()}-dropdown`)}
          overlayStyle={semantic.sty("popup")}
          content={
            <div role="menu" class={`${prefix()}-dropdown-menu`}>
              <For each={moreMenuItems()} keyed={(item) => item.key}>
                {(item) => {
                  const isActive = () => item().key === activeKey();
                  return (
                    <button
                      type="button"
                      role="menuitem"
                      disabled={item().disabled}
                      class={`${prefix()}-dropdown-menu-item ${isActive() ? `${prefix()}-dropdown-menu-item-active` : ""} ${item().disabled ? `${prefix()}-dropdown-menu-item-disabled` : ""}`}
                      onClick={(e) => {
                        if (item().disabled) return;
                        handleTabClick(item().key, e);
                        setMoreOpen(false);
                      }}
                    >
                      <Show when={item().icon !== undefined}>
                        <span class={`${prefix()}-tab-icon`}>{item().icon}</span>
                      </Show>
                      <span class={`${prefix()}-dropdown-menu-label`}>{item().label}</span>
                    </button>
                  );
                }}
              </For>
            </div>
          }
        >
          <button
            type="button"
            class={`${prefix()}-nav-more`}
            aria-label="More tabs"
            aria-haspopup="menu"
            aria-expanded={moreOpen() ? "true" : "false"}
          >
            <Show when={props.moreIcon !== undefined} fallback={<EllipsisIcon size={16} />}>
              {props.moreIcon}
            </Show>
          </button>
        </Popover>
      </Show>

      <Show when={overflowState().hasOverflow}>{renderAddButton()}</Show>

      <Show
        when={
          isExtraPair(props.tabBarExtraContent)
            ? props.tabBarExtraContent.right !== undefined
            : props.tabBarExtraContent !== undefined
        }
      >
        <div class={`${prefix()}-extra-content ${prefix()}-extra-content-right`}>
          {isExtraPair(props.tabBarExtraContent)
            ? props.tabBarExtraContent.right
            : props.tabBarExtraContent}
        </div>
      </Show>
    </div>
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
              {(item) => {
                const isActive = () => item().key === activeKey();
                const shouldDestroy = () =>
                  item().destroyOnHidden ?? props.destroyOnHidden ?? false;
                const shouldRender = () => {
                  if (isActive()) return true;
                  if (shouldDestroy()) return false;
                  if (item().forceRender) return true;
                  return visitedKeys().has(item().key);
                };

                return (
                  <div
                    id={panelId(item().key)}
                    role="tabpanel"
                    tabindex={isActive() ? 0 : -1}
                    aria-labelledby={tabId(item().key)}
                    hidden={!isActive()}
                    class={semantic.cls(
                      "content",
                      `${prefix()}-tabpane`,
                      isActive() && `${prefix()}-tabpane-active`
                    )}
                    style={semantic.sty("content")}
                  >
                    <Show when={shouldRender()}>{item().content ?? item().children}</Show>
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
