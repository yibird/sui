import {
  createEffect,
  createMemo,
  createSignal,
  onSettled,
  Show,
  untrack,
  useContext,
} from "solid-js";
import {
  cx,
  isBrowser,
  mergeStyle,
  resolveSemantic,
  type ComponentStyleConfig,
} from "_utils/index";
import { Ellipsis } from "_icon";
import { useComponentConfig, useConfig } from "_hooks/useConfig";
import { useControlledState } from "_hooks/useControlledState";
import { useRafFn } from "_hooks/useRafFn";
import { observeResize } from "_hooks/useResizeObserver";
import { useLayoutSider } from "../layout";
import { MenuContext, MenuOverrideContext, type MenuContextValue } from "./context";
import { getMenuItemKey, getNextMenuFocusIndex } from "./helpers";
import {
  MenuDivider,
  MenuItem,
  MenuItemGroup,
  MenuItemsRenderer,
  MenuSubMenu,
  SubMenuNode,
} from "./MenuNodes";
import type { MenuInfo, MenuMode, MenuProps, MenuSlots, SubMenuType } from "./types";
import "./style/index.less";

const OVERFLOW_KEY = "__menu_overflow__";
const DEFAULT_OVERFLOW_WIDTH = 48;
const EMPTY_KEY_SET: ReadonlySet<string> = new Set();

function MenuBase(props: MenuProps) {
  const config = useConfig();
  const cfgPart = useComponentConfig("menu");
  const override = useContext(MenuOverrideContext);
  const siderCtx = useLayoutSider();
  const semantic = resolveSemantic<MenuSlots>(
    () => cfgPart() as ComponentStyleConfig<MenuSlots> | undefined,
    () => props
  );
  const prefix = () => config().getPrefixCls("menu", props.prefixCls ?? override?.().prefixCls);

  const resolvedMode = (): MenuMode => props.mode ?? override?.().mode ?? "vertical";
  const resolvedInlineCollapsed = () => {
    if (resolvedMode() === "horizontal" || override?.()) return false;
    if (props.inlineCollapsed !== undefined) return Boolean(props.inlineCollapsed);
    return resolvedMode() === "inline" ? siderCtx.siderCollapsed() : false;
  };
  const resolvedSelectable = () =>
    props.selectable !== undefined
      ? props.selectable
      : override?.().selectable !== undefined
        ? override()!.selectable!
        : true;
  const resolvedTheme = () => props.theme ?? "light";

  const [selectedKeys, setSelectedKeys] = useControlledState<string[]>({
    value: () => props.selectedKeys,
    defaultValue: untrack(() => props.defaultSelectedKeys ?? []),
  });

  const [openKeys, setOpenKeys] = useControlledState<string[]>({
    value: () => props.openKeys,
    defaultValue: untrack(() => props.defaultOpenKeys ?? []),
    onChange: (next) => props.onOpenChange?.(next),
  });

  const [rootEl, setRootEl] = createSignal<HTMLUListElement | null>(null);
  let savedOpenKeys: string[] = [];
  let prevCollapsedMemo = untrack(resolvedInlineCollapsed);
  let preCollapseOpenKeys: ReadonlySet<string> = EMPTY_KEY_SET;
  const [openedWhileCollapsed, setOpenedWhileCollapsed] =
    createSignal<ReadonlySet<string>>(EMPTY_KEY_SET);
  const [visibleCount, setVisibleCount] = createSignal<number | null>(null);
  const [overflowOpen, setOverflowOpen] = createSignal(false);
  const itemWidths = new Map<string, number>();
  let lastVisibleCount: number | null = null;
  let overflowFollowUpRaf: number | undefined;

  const cancelOverflowFollowUp = () => {
    if (overflowFollowUpRaf !== undefined) {
      window.cancelAnimationFrame(overflowFollowUpRaf);
      overflowFollowUpRaf = undefined;
    }
  };

  const overflowEnabled = () =>
    resolvedMode() === "horizontal" &&
    !props.disabledOverflow &&
    Boolean(props.items && props.items.length > 0);

  const measureOverflow = (isFollowUp = false) => {
    const el = untrack(rootEl);
    if (!isBrowser || !el || !untrack(overflowEnabled)) {
      cancelOverflowFollowUp();
      lastVisibleCount = null;
      setVisibleCount(null);
      setOverflowOpen(false);
      return;
    }
    const items = untrack(() => props.items ?? []);
    const containerWidth = el.clientWidth;
    if (containerWidth <= 0 || items.length === 0) {
      cancelOverflowFollowUp();
      lastVisibleCount = null;
      setVisibleCount(null);
      return;
    }
    const pfx = untrack(prefix);
    const overflowCls = `${pfx}-overflowed-submenu`;
    const directItems = Array.from(el.children).filter(
      (child): child is HTMLElement =>
        child.tagName === "LI" && !child.classList.contains(overflowCls)
    );
    for (let i = 0; i < directItems.length && i < items.length; i++) {
      const key = getMenuItemKey(items[i], i);
      const rectW = directItems[i].getBoundingClientRect().width;
      const w = rectW > 0 ? rectW : directItems[i].offsetWidth;
      if (w > 0) itemWidths.set(key, w);
    }

    const activeKeys = new Set(items.map((it, i) => getMenuItemKey(it, i)));
    for (const k of itemWidths.keys()) {
      if (!activeKeys.has(k)) itemWidths.delete(k);
    }

    let total = 0;
    for (let i = 0; i < items.length; i++) {
      total += itemWidths.get(getMenuItemKey(items[i], i)) ?? 0;
    }
    if (total <= 0) {
      cancelOverflowFollowUp();
      lastVisibleCount = null;
      setVisibleCount(null);
      return;
    }
    if (total <= containerWidth + 0.5) {
      cancelOverflowFollowUp();
      lastVisibleCount = null;
      setVisibleCount(null);
      setOverflowOpen(false);
      return;
    }

    const overflowEl = el.querySelector<HTMLElement>(`:scope > .${overflowCls}`);
    const overflowRectW = overflowEl?.getBoundingClientRect().width ?? 0;
    const overflowWidth =
      overflowRectW > 0 ? overflowRectW : overflowEl?.offsetWidth || DEFAULT_OVERFLOW_WIDTH;

    let acc = 0;
    let count = 0;
    for (let i = 0; i < items.length; i++) {
      const w = itemWidths.get(getMenuItemKey(items[i], i)) ?? 0;
      if (acc + w + overflowWidth <= containerWidth + 0.5) {
        acc += w;
        count = i + 1;
      } else {
        break;
      }
    }
    const wasNull = lastVisibleCount === null;
    lastVisibleCount = count;
    setVisibleCount(count);
    if (wasNull && !isFollowUp && count < items.length) {
      cancelOverflowFollowUp();
      overflowFollowUpRaf = window.requestAnimationFrame(() => {
        overflowFollowUpRaf = undefined;
        measureOverflow(true);
      });
    }
  };

  createEffect(
    () => ({
      enabled: overflowEnabled(),
      len: props.items?.length ?? 0,
      keys: (props.items ?? []).map((it, i) => getMenuItemKey(it, i)).join("\0"),
    }),
    ({ enabled }) => {
      if (!enabled) {
        cancelOverflowFollowUp();
        lastVisibleCount = null;
        setVisibleCount(null);
        setOverflowOpen(false);
        return;
      }
      if (!isBrowser) return;
      const raf = window.requestAnimationFrame(() => measureOverflow());
      return () => window.cancelAnimationFrame(raf);
    }
  );

  const scheduleMeasureOverflow = useRafFn(() => measureOverflow(), { leading: true });

  createEffect(
    () => (overflowEnabled() ? rootEl() : null),
    (el) => {
      if (!el || !isBrowser) return;
      return observeResize(el, scheduleMeasureOverflow);
    }
  );

  onSettled(() => {
    props.ref?.({
      focus: (options?: FocusOptions) => untrack(rootEl)?.focus(options),
    });
    return () => {
      cancelOverflowFollowUp();
      scheduleMeasureOverflow.cancel();
      itemWidths.clear();
    };
  });

  // Close open inline submenus when collapsing so they don't immediately pop out as floating overlays
  let prevCollapsed = untrack(resolvedInlineCollapsed);
  createEffect(resolvedInlineCollapsed, (collapsed) => {
    if (collapsed && !prevCollapsed) {
      savedOpenKeys = untrack(openKeys);
      setOpenedWhileCollapsed(EMPTY_KEY_SET);
      if (savedOpenKeys.length > 0) untrack(() => setOpenKeys([]));
    } else if (!collapsed && prevCollapsed) {
      setOpenedWhileCollapsed(EMPTY_KEY_SET);
      if (savedOpenKeys.length > 0) {
        untrack(() => setOpenKeys(savedOpenKeys));
        savedOpenKeys = [];
      }
    }
    prevCollapsed = collapsed;
  });

  const handleKeyDown = (e: KeyboardEvent) => {
    const el = untrack(rootEl);
    if (!isBrowser || !el) return;
    const isHoriz = resolvedMode() === "horizontal";
    const isRtl = config().direction === "rtl";
    const items = Array.from(
      el.querySelectorAll<HTMLElement>('[role="menuitem"]:not([aria-disabled="true"])')
    ).filter((item) => item.offsetParent !== null && !item.closest("[inert], [hidden]"));
    if (items.length === 0) return;

    const idx = items.indexOf(document.activeElement as HTMLElement);
    const nextIdx = getNextMenuFocusIndex(idx, items.length, e.key, isHoriz, isRtl);
    if (nextIdx !== null) {
      e.preventDefault();
      items[nextIdx]?.focus();
    }
  };

  const handleItemClick = (info: MenuInfo, itemClick?: (info: MenuInfo) => void) => {
    itemClick?.(info);
    props.onClick?.(info);
    override?.().onClick?.(info);

    if (resolvedSelectable()) {
      const cur = selectedKeys();
      const exists = selectedKeySet().has(info.key);
      if (props.multiple) {
        const next = exists ? cur.filter((k) => k !== info.key) : [...cur, info.key];
        setSelectedKeys(next);
        if (exists) props.onDeselect?.({ ...info, selectedKeys: next });
        else props.onSelect?.({ ...info, selectedKeys: next });
      } else {
        const next = [info.key];
        setSelectedKeys(next);
        if (!exists) props.onSelect?.({ ...info, selectedKeys: next });
      }
    }

    // Close popup submenus after leaf click in vertical/horizontal/collapsed modes
    if (resolvedMode() !== "inline" || resolvedInlineCollapsed()) {
      if (openKeys().length > 0) setOpenKeys([]);
      if (overflowOpen()) setOverflowOpen(false);
    }
  };

  const activeSuppressedKeys = createMemo<ReadonlySet<string>>(() => {
    const collapsed = resolvedInlineCollapsed();
    if (collapsed && !prevCollapsedMemo) {
      const cur = untrack(openKeys);
      preCollapseOpenKeys = cur.length > 0 ? new Set(cur) : EMPTY_KEY_SET;
    } else if (!collapsed && prevCollapsedMemo) {
      preCollapseOpenKeys = EMPTY_KEY_SET;
    }
    prevCollapsedMemo = collapsed;
    if (!collapsed || preCollapseOpenKeys.size === 0) return EMPTY_KEY_SET;
    const allowed = openedWhileCollapsed();
    if (allowed.size === 0) return preCollapseOpenKeys;
    const next = new Set<string>();
    for (const k of preCollapseOpenKeys) {
      if (!allowed.has(k)) next.add(k);
    }
    return next;
  });

  const handleToggleOpen = (key: string, force?: boolean) => {
    if (key === OVERFLOW_KEY) {
      setOverflowOpen((prev) => (force !== undefined ? force : !prev));
      return;
    }
    const cur = openKeys();
    const isVisibleOpen = openKeySet().has(key);
    const shouldOpen = force !== undefined ? force : !isVisibleOpen;
    if (activeSuppressedKeys().has(key)) {
      const nextAllowed = new Set(openedWhileCollapsed());
      nextAllowed.add(key);
      setOpenedWhileCollapsed(nextAllowed);
    }
    const inCur = cur.includes(key);
    if (shouldOpen && !inCur) {
      setOpenKeys([...cur, key]);
    } else if (!shouldOpen && inCur) {
      setOpenKeys(cur.filter((k) => k !== key));
    }
  };

  const selectedKeySet = createMemo<ReadonlySet<string>>(() => new Set(selectedKeys()));
  const openKeySet = createMemo<ReadonlySet<string>>(() => {
    const suppressed = activeSuppressedKeys();
    const set = new Set<string>();
    for (const k of openKeys()) {
      if (!suppressed.has(k)) set.add(k);
    }
    if (overflowOpen()) set.add(OVERFLOW_KEY);
    return set;
  });

  const visibleItems = createMemo(() => {
    const list = props.items ?? [];
    const vc = visibleCount();
    if (!overflowEnabled() || vc === null || vc >= list.length) return list;
    return list.slice(0, vc);
  });

  const overflowedItems = createMemo(() => {
    const list = props.items ?? [];
    const vc = visibleCount();
    if (!overflowEnabled() || vc === null || vc >= list.length) return [];
    return list.slice(vc);
  });

  const overflowSubMenu = createMemo<SubMenuType>(() => ({
    key: OVERFLOW_KEY,
    label: props.overflowedIndicator ?? <Ellipsis size={16} />,
    class: cx(`${prefix()}-overflowed-submenu`, `${prefix()}-overflow-item-rest`),
    children: overflowedItems(),
  }));

  const ctx = createMemo<MenuContextValue>(() => ({
    prefixCls: prefix(),
    mode: resolvedMode(),
    theme: resolvedTheme(),
    isRtl: config().direction === "rtl",
    inPopup: false,
    depth: 0,
    selectedKeys: selectedKeys(),
    selectedKeySet: selectedKeySet(),
    openKeys: openKeys(),
    openKeySet: openKeySet(),
    inlineCollapsed: resolvedInlineCollapsed(),
    inlineIndent: props.inlineIndent ?? 24,
    selectable: resolvedSelectable(),
    triggerSubMenuAction: props.triggerSubMenuAction ?? "hover",
    subMenuOpenDelay: props.subMenuOpenDelay ?? 0,
    subMenuCloseDelay: props.subMenuCloseDelay ?? 0.1,
    forceSubMenuRender: props.forceSubMenuRender,
    tooltip: props.tooltip,
    getPopupContainer: props.getPopupContainer,
    expandIcon: props.expandIcon ?? cfgPart()?.expandIcon,
    itemIcon: props.itemIcon,
    labelRender: props.labelRender,
    iconRender: props.iconRender,
    extraRender: props.extraRender,
    popupRender: props.popupRender,
    listCls: (extra) => semantic.cls("list", extra),
    listStyle: (extra) => semantic.sty("list", extra),
    itemCls: (extra, inSub) =>
      inSub
        ? cx(semantic.cls("item", extra), semantic.cls("subMenu.item"))
        : semantic.cls("item", extra),
    itemStyle: (extra, inSub) =>
      inSub
        ? mergeStyle(semantic.sty("item", extra), semantic.sty("subMenu.item"))
        : semantic.sty("item", extra),
    itemIconCls: (inSub) =>
      inSub
        ? cx(semantic.cls("itemIcon", `${prefix()}-item-icon`), semantic.cls("subMenu.itemIcon"))
        : semantic.cls("itemIcon", `${prefix()}-item-icon`),
    itemIconStyle: (inSub) =>
      inSub
        ? mergeStyle(semantic.sty("itemIcon"), semantic.sty("subMenu.itemIcon"))
        : semantic.sty("itemIcon"),
    itemContentCls: (inSub) =>
      inSub
        ? cx(
            semantic.cls("itemContent", `${prefix()}-title-content`),
            semantic.cls("subMenu.itemContent")
          )
        : semantic.cls("itemContent", `${prefix()}-title-content`),
    itemContentStyle: (inSub) =>
      inSub
        ? mergeStyle(semantic.sty("itemContent"), semantic.sty("subMenu.itemContent"))
        : semantic.sty("itemContent"),
    itemTitleCls: (extra, inSub) =>
      inSub
        ? cx(semantic.cls("itemTitle", extra), semantic.cls("subMenu.itemTitle"))
        : semantic.cls("itemTitle", extra),
    itemTitleStyle: (extra, inSub) =>
      inSub
        ? mergeStyle(semantic.sty("itemTitle", extra), semantic.sty("subMenu.itemTitle"))
        : semantic.sty("itemTitle", extra),
    subMenuCls: (extra) => semantic.cls("subMenu", extra),
    subMenuStyle: (extra) => semantic.sty("subMenu", extra),
    subMenuListCls: (extra) => semantic.cls("subMenu.list", extra),
    subMenuListStyle: (extra) => semantic.sty("subMenu.list", extra),
    popupCls: () => semantic.cls("popup.root"),
    popupStyle: () => semantic.sty("popup.root"),
    onItemClick: handleItemClick,
    onToggleOpen: handleToggleOpen,
  }));

  return (
    <MenuContext value={ctx}>
      <ul
        ref={setRootEl}
        role="menu"
        tabindex={0}
        data-menu-list="true"
        class={semantic.cls(
          "root",
          semantic.cls("list"),
          prefix(),
          `${prefix()}-${resolvedMode()}`,
          `${prefix()}-${resolvedTheme()}`,
          resolvedInlineCollapsed() && `${prefix()}-inline-collapsed`,
          config().direction === "rtl" && `${prefix()}-rtl`
        )}
        style={mergeStyle(semantic.sty("list"), semantic.sty("root"))}
        onKeyDown={handleKeyDown}
      >
        <Show when={props.items && props.items.length > 0} fallback={props.children}>
          <MenuItemsRenderer items={visibleItems()} level={0} keyPath={[]} />
          <Show when={overflowedItems().length > 0}>
            <SubMenuNode item={overflowSubMenu()} level={0} keyPath={[]} />
          </Show>
        </Show>
      </ul>
    </MenuContext>
  );
}

export const Menu = Object.assign(MenuBase, {
  Item: MenuItem,
  SubMenu: MenuSubMenu,
  ItemGroup: MenuItemGroup,
  Divider: MenuDivider,
});

export { MenuItem, MenuSubMenu, MenuItemGroup, MenuDivider };
export default Menu;
