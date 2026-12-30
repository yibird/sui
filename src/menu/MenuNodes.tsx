import {
  createContext,
  createEffect,
  createMemo,
  createSignal,
  createUniqueId,
  For,
  Match,
  omit,
  onSettled,
  Show,
  Switch,
  untrack,
  useContext,
} from "solid-js";
import type { JSX } from "@solidjs/web";
import { cx, isBrowser, isFunc, isObject, mergeStyle, observeWindowEvent } from "_utils/index";
import { useRafFn } from "_hooks/useRafFn";
import { Popup } from "../_internal/Popup";
import { Tooltip } from "../tooltip";
import { MenuContext, type MenuContextValue } from "./context";
import {
  getMenuItemKey,
  getNextMenuFocusIndex,
  hasSelectedDescendant,
  isDivider,
  isElementOutOfScrollView,
  isGroup,
  isSubMenu,
} from "./helpers";
import type {
  ItemType,
  MenuDividerType,
  MenuInfo,
  MenuItemGroupType,
  MenuItemType,
  SubMenuType,
} from "./types";

const getLeafItemKey = (item: MenuItemType) => String(item.key);
const getLeafTooltipTitle = (item: MenuItemType) => item.title ?? item.label;
interface MenuPathContextValue {
  path: () => string[];
  registerDescendant: (key: string) => () => void;
}

const MenuPathContext = createContext<MenuPathContextValue>({
  path: () => [],
  registerDescendant: () => () => {},
});

function focusFirstPopupItem(listId: string, isStillOpen?: () => boolean): () => void {
  if (!isBrowser) return () => {};
  let raf1: number | undefined;
  let raf2: number | undefined;
  let cancelled = false;
  raf1 = window.requestAnimationFrame(() => {
    raf1 = undefined;
    if (cancelled) return;
    raf2 = window.requestAnimationFrame(() => {
      raf2 = undefined;
      if (cancelled || (isStillOpen && !isStillOpen())) return;
      const first = document
        .getElementById(listId)
        ?.querySelector<HTMLElement>('[role="menuitem"]:not([aria-disabled="true"])');
      first?.focus();
    });
  });
  return () => {
    cancelled = true;
    if (raf1 !== undefined) {
      window.cancelAnimationFrame(raf1);
      raf1 = undefined;
    }
    if (raf2 !== undefined) {
      window.cancelAnimationFrame(raf2);
      raf2 = undefined;
    }
  };
}

function handleSubMenuPopupKeyDown(
  e: KeyboardEvent,
  listEl: HTMLUListElement,
  isRtl: boolean,
  closeSubMenu: () => void
) {
  const closeKey = isRtl ? "ArrowRight" : "ArrowLeft";
  if (e.key === closeKey || e.key === "Escape") {
    e.preventDefault();
    e.stopPropagation();
    closeSubMenu();
    return;
  }
  const items = Array.from(
    listEl.querySelectorAll<HTMLElement>('[role="menuitem"]:not([aria-disabled="true"])')
  ).filter(
    (item) =>
      item.closest('[role="menu"]') === listEl &&
      item.offsetParent !== null &&
      !item.closest("[inert], [hidden]")
  );
  if (items.length === 0) return;
  const idx = items.indexOf(document.activeElement as HTMLElement);
  const nextIdx = getNextMenuFocusIndex(idx, items.length, e.key, false, isRtl);
  if (nextIdx !== null) {
    e.preventDefault();
    e.stopPropagation();
    items[nextIdx]?.focus();
  }
}

function getSubMenuTitleKeyAction(
  key: string,
  isHorizTop: boolean,
  isInline: boolean,
  isRtl: boolean,
  isOpen: boolean
): "toggle" | "open-focus" | "close" | null {
  if (key === "Enter" || key === " ") return "toggle";
  if (key === "Escape" && isOpen) return "close";
  if (isHorizTop) {
    if (key === "ArrowDown") return "open-focus";
    return null;
  }
  const openKey = isRtl ? "ArrowLeft" : "ArrowRight";
  const closeKey = isRtl ? "ArrowRight" : "ArrowLeft";
  if (key === openKey) return isInline ? (isOpen ? null : "open-focus") : "open-focus";
  if (key === closeKey && isOpen) return "close";
  return null;
}

export function MenuItemsRenderer(props: {
  items: ItemType[];
  level: number;
  keyPath: string[];
  inPopup?: boolean;
}) {
  const ctx = useContext(MenuContext);
  if (!ctx) return null;

  const keyedItems = createMemo(() =>
    props.items.map((item, idx) => ({
      k: getMenuItemKey(item, idx),
      item,
    }))
  );

  return (
    <For each={keyedItems()} keyed={(entry) => entry.k}>
      {(entry) => (
        <Switch
          fallback={(() => {
            const path = () => [getLeafItemKey(entry().item as MenuItemType), ...props.keyPath];
            const isSelected = createMemo(() =>
              ctx().selectedKeySet.has(getLeafItemKey(entry().item as MenuItemType))
            );
            const indentStyle = (): JSX.CSSProperties | undefined => {
              if (ctx().mode === "inline" && !ctx().inlineCollapsed && !props.inPopup) {
                return { "padding-inline-start": `${props.level * ctx().inlineIndent + 16}px` };
              }
              return undefined;
            };
            const inSub = () => props.level > 0 || props.inPopup || Boolean(ctx().inSubMenu);
            const showCollapsedTooltip = () =>
              ctx().inlineCollapsed && !props.inPopup && ctx().tooltip !== false;
            const ttCfg = () =>
              isObject(ctx().tooltip) ? (ctx().tooltip as Record<string, any>) : undefined;
            const handleSelect = (domEvent: MouseEvent | KeyboardEvent) => {
              const cur = entry().item as MenuItemType;
              if (cur.disabled) return;
              const info: MenuInfo = { key: getLeafItemKey(cur), keyPath: path(), domEvent };
              ctx().onItemClick(info, cur.onClick);
            };
            const itemNode = () => (
              <li
                role="menuitem"
                tabindex={(entry().item as MenuItemType).disabled ? -1 : 0}
                aria-disabled={(entry().item as MenuItemType).disabled ? "true" : undefined}
                aria-current={ctx().selectable && isSelected() ? "page" : undefined}
                title={
                  ctx().tooltip === false || showCollapsedTooltip()
                    ? undefined
                    : (entry().item as MenuItemType).title
                }
                data-menu-key={getLeafItemKey(entry().item as MenuItemType)}
                class={ctx().itemCls(
                  cx(
                    `${ctx().prefixCls}-item`,
                    isSelected() && `${ctx().prefixCls}-item-selected`,
                    (entry().item as MenuItemType).disabled && `${ctx().prefixCls}-item-disabled`,
                    (entry().item as MenuItemType).danger && `${ctx().prefixCls}-item-danger`,
                    (entry().item as MenuItemType).class
                  ),
                  inSub()
                )}
                style={{
                  ...indentStyle(),
                  ...ctx().itemStyle((entry().item as MenuItemType).style, inSub()),
                }}
                onClick={handleSelect}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    handleSelect(e);
                  }
                }}
              >
                <Show
                  when={
                    ctx().iconRender !== undefined ||
                    ctx().itemIcon !== undefined ||
                    (entry().item as MenuItemType).icon !== undefined
                  }
                >
                  <span class={ctx().itemIconCls(inSub())} style={ctx().itemIconStyle(inSub())}>
                    {ctx().iconRender
                      ? ctx().iconRender!(entry().item)
                      : isFunc(ctx().itemIcon)
                        ? (ctx().itemIcon as (it: ItemType) => JSX.Element)(entry().item)
                        : ((entry().item as MenuItemType).icon ??
                          (ctx().itemIcon as JSX.Element | undefined))}
                  </span>
                </Show>
                <span
                  class={cx(ctx().itemContentCls(inSub()), ctx().itemTitleCls(undefined, inSub()))}
                  style={mergeStyle(
                    ctx().itemContentStyle(inSub()),
                    ctx().itemTitleStyle(undefined, inSub())
                  )}
                >
                  {ctx().labelRender
                    ? ctx().labelRender!(entry().item)
                    : (entry().item as MenuItemType).label}
                </span>
                <Show
                  when={
                    ctx().extraRender !== undefined ||
                    (entry().item as MenuItemType).extra !== undefined
                  }
                >
                  <span class={`${ctx().prefixCls}-item-extra`}>
                    {ctx().extraRender
                      ? ctx().extraRender!(entry().item)
                      : (entry().item as MenuItemType).extra}
                  </span>
                </Show>
              </li>
            );
            return (
              <Show when={showCollapsedTooltip()} fallback={itemNode()}>
                <Tooltip
                  title={getLeafTooltipTitle(entry().item as MenuItemType)}
                  placement={ttCfg()?.placement ?? "right"}
                  color={ttCfg()?.color}
                  mouseEnterDelay={ttCfg()?.mouseEnterDelay}
                  mouseLeaveDelay={ttCfg()?.mouseLeaveDelay}
                  wrapperClass={`${ctx().prefixCls}-item-tooltip-wrap`}
                >
                  {itemNode()}
                </Tooltip>
              </Show>
            );
          })()}
        >
          <Match when={isDivider(entry().item) ? (entry().item as MenuDividerType) : undefined}>
            {(div) => (
              <li
                role="separator"
                class={cx(
                  `${ctx().prefixCls}-item-divider`,
                  div().dashed && `${ctx().prefixCls}-item-divider-dashed`,
                  div().class
                )}
                style={div().style}
              />
            )}
          </Match>
          <Match when={isGroup(entry().item) ? (entry().item as MenuItemGroupType) : undefined}>
            {(grp) => {
              const groupTitleId = `${createUniqueId()}-group-title`;
              return (
                <li
                  role="presentation"
                  class={cx(`${ctx().prefixCls}-item-group`, grp().class)}
                  style={grp().style}
                >
                  <div id={groupTitleId} class={`${ctx().prefixCls}-item-group-title`}>
                    {grp().label}
                  </div>
                  <ul
                    role="group"
                    aria-labelledby={groupTitleId}
                    class={`${ctx().prefixCls}-item-group-list`}
                  >
                    <MenuItemsRenderer
                      items={grp().children ?? []}
                      level={props.level}
                      keyPath={props.keyPath}
                      inPopup={props.inPopup}
                    />
                  </ul>
                </li>
              );
            }}
          </Match>
          <Match when={isSubMenu(entry().item) ? (entry().item as SubMenuType) : undefined}>
            {(sub) => (
              <SubMenuNode
                item={sub()}
                level={props.level}
                keyPath={props.keyPath}
                inPopup={props.inPopup}
              />
            )}
          </Match>
        </Switch>
      )}
    </For>
  );
}

export function SubMenuNode(props: {
  item: SubMenuType;
  level: number;
  keyPath: string[];
  inPopup?: boolean;
}) {
  const ctx = useContext(MenuContext);
  if (!ctx) return null;

  let triggerItemRef: HTMLLIElement | undefined;
  let titleRef: HTMLDivElement | undefined;
  let cancelFocus: (() => void) | undefined;
  const subListId = `${createUniqueId()}-popup`;
  const subKey = () => String(props.item.key);
  const path = () => [subKey(), ...props.keyPath];
  const isInline = () => ctx().mode === "inline" && !ctx().inlineCollapsed && !props.inPopup;
  const isHorizTop = () => ctx().mode === "horizontal" && props.level === 0 && !props.inPopup;
  const isOpen = createMemo(() => ctx().openKeySet.has(subKey()));

  const cancelPendingFocus = () => {
    cancelFocus?.();
    cancelFocus = undefined;
  };

  createEffect(
    () => isOpen(),
    (open) => {
      if (!open) cancelPendingFocus();
    }
  );

  onSettled(() => () => {
    cancelPendingFocus();
    triggerItemRef = undefined;
    titleRef = undefined;
  });
  const subTheme = () => props.item.theme ?? ctx().theme;
  const inSub = () => props.level > 0 || props.inPopup || Boolean(ctx().inSubMenu);
  const inlineSubCtx = createMemo<MenuContextValue>(() => ({
    ...ctx(),
    theme: subTheme(),
    inSubMenu: true,
    inPopup: false,
    depth: props.level + 1,
  }));
  const popupSubCtx = createMemo<MenuContextValue>(() => ({
    ...ctx(),
    theme: subTheme(),
    inSubMenu: true,
    inPopup: true,
    depth: props.level + 1,
  }));

  const handleHorizontalScroll = useRafFn(() => {
    if (!triggerItemRef) return;
    if (isElementOutOfScrollView(triggerItemRef)) {
      ctx().onToggleOpen(subKey(), false);
    }
  });

  // Close horizontal submenu popups cleanly when their trigger scrolls out of view
  createEffect(
    () => isOpen() && !isInline() && ctx().mode === "horizontal",
    (active) => {
      if (!isBrowser || !active) return;
      const unsubScroll = observeWindowEvent("scroll", handleHorizontalScroll, {
        passive: true,
        capture: true,
      });
      return () => {
        handleHorizontalScroll.cancel();
        unsubScroll();
      };
    }
  );

  const selectedDescendant = createMemo(() =>
    hasSelectedDescendant(props.item.children, ctx().selectedKeySet)
  );

  const indentStyle = (): JSX.CSSProperties | undefined => {
    if (isInline()) {
      return { "padding-inline-start": `${props.level * ctx().inlineIndent + 16}px` };
    }
    return undefined;
  };

  const hasCustomExpandIcon = () => ctx().expandIcon !== undefined;
  const renderCustomExpandIcon = () => {
    const custom = ctx().expandIcon;
    return typeof custom === "function" ? custom({ isOpen: isOpen(), isSubMenu: true }) : custom;
  };

  const titleNode = () => (
    <div
      ref={(el) => {
        titleRef = el;
      }}
      role="menuitem"
      tabindex={props.item.disabled ? -1 : 0}
      aria-haspopup="menu"
      aria-expanded={isOpen() ? "true" : "false"}
      aria-controls={isOpen() ? subListId : undefined}
      aria-disabled={props.item.disabled ? "true" : undefined}
      class={ctx().itemTitleCls(`${ctx().prefixCls}-submenu-title`, inSub())}
      style={ctx().itemTitleStyle(indentStyle(), inSub())}
      onClick={(e) => {
        if (props.item.disabled) return;
        props.item.onTitleClick?.({ key: subKey(), domEvent: e });
        if (isInline()) {
          ctx().onToggleOpen(subKey());
        }
      }}
      onKeyDown={(e) => {
        if (props.item.disabled) return;
        const action = getSubMenuTitleKeyAction(
          e.key,
          isHorizTop(),
          isInline(),
          Boolean(ctx().isRtl),
          isOpen()
        );
        if (action === "toggle") {
          e.preventDefault();
          if (isOpen()) cancelPendingFocus();
          ctx().onToggleOpen(subKey());
        } else if (action === "open-focus") {
          e.preventDefault();
          e.stopPropagation();
          cancelPendingFocus();
          ctx().onToggleOpen(subKey(), true);
          cancelFocus = focusFirstPopupItem(subListId, () => untrack(isOpen));
        } else if (action === "close") {
          e.preventDefault();
          e.stopPropagation();
          cancelPendingFocus();
          ctx().onToggleOpen(subKey(), false);
        }
      }}
    >
      <Show when={ctx().iconRender !== undefined || props.item.icon !== undefined}>
        <span class={ctx().itemIconCls(inSub())} style={ctx().itemIconStyle(inSub())}>
          {ctx().iconRender ? ctx().iconRender!(props.item) : props.item.icon}
        </span>
      </Show>
      <span class={ctx().itemContentCls(inSub())} style={ctx().itemContentStyle(inSub())}>
        {ctx().labelRender ? ctx().labelRender!(props.item) : props.item.label}
      </span>
      <Show when={ctx().extraRender !== undefined}>
        <span class={`${ctx().prefixCls}-item-extra`}>{ctx().extraRender!(props.item)}</span>
      </Show>
      <span
        class={cx(
          `${ctx().prefixCls}-submenu-arrow`,
          hasCustomExpandIcon()
            ? `${ctx().prefixCls}-submenu-arrow-custom`
            : isInline() || isHorizTop()
              ? `${ctx().prefixCls}-submenu-arrow-inline`
              : ctx().isRtl
                ? `${ctx().prefixCls}-submenu-arrow-vertical-rtl`
                : `${ctx().prefixCls}-submenu-arrow-vertical`,
          (isInline() || isHorizTop()) && isOpen() && `${ctx().prefixCls}-submenu-arrow-open`
        )}
        aria-hidden={hasCustomExpandIcon() ? undefined : "true"}
      >
        <Show when={hasCustomExpandIcon()}>{renderCustomExpandIcon()}</Show>
      </span>
    </div>
  );

  const renderPopupOverlay = () => {
    const list = (
      <ul
        id={subListId}
        role="menu"
        class={cx(
          ctx().popupCls(),
          ctx().subMenuListCls(),
          `${ctx().prefixCls}-popup`,
          subTheme() === "dark" ? `${ctx().prefixCls}-dark` : `${ctx().prefixCls}-light`,
          props.item.popupClassName
        )}
        style={mergeStyle(ctx().subMenuListStyle(), ctx().popupStyle())}
        onKeyDown={(e) =>
          handleSubMenuPopupKeyDown(e, e.currentTarget, Boolean(ctx().isRtl), () => {
            cancelPendingFocus();
            ctx().onToggleOpen(subKey(), false);
            titleRef?.focus();
          })
        }
      >
        <MenuContext value={popupSubCtx}>
          <MenuItemsRenderer
            items={props.item.children ?? []}
            level={props.level + 1}
            keyPath={path()}
            inPopup
          />
        </MenuContext>
      </ul>
    );
    const renderer = props.item.popupRender ?? ctx().popupRender;
    return renderer ? renderer(list, { item: props.item, keys: path() }) : list;
  };

  return (
    <Show
      when={isInline()}
      fallback={
        <li
          ref={(el) => {
            triggerItemRef = el;
          }}
          role="none"
          class={ctx().subMenuCls(
            cx(
              `${ctx().prefixCls}-submenu`,
              isOpen() && `${ctx().prefixCls}-submenu-open`,
              selectedDescendant() && `${ctx().prefixCls}-submenu-selected`,
              props.item.disabled && `${ctx().prefixCls}-submenu-disabled`,
              props.item.danger && `${ctx().prefixCls}-submenu-danger`,
              props.item.class
            )
          )}
          style={ctx().subMenuStyle(props.item.style)}
        >
          <Popup
            open={isOpen()}
            onOpenChange={(next) => {
              if (!next) cancelPendingFocus();
              ctx().onToggleOpen(subKey(), next);
            }}
            motion="slide"
            placement={isHorizTop() ? "bottomLeft" : "rightTop"}
            trigger={ctx().triggerSubMenuAction}
            mouseEnterDelay={ctx().subMenuOpenDelay}
            mouseLeaveDelay={ctx().subMenuCloseDelay}
            disabled={props.item.disabled}
            offset={
              isHorizTop()
                ? (props.item.popupOffset?.[1] ?? 4)
                : (props.item.popupOffset?.[0] ?? (props.inPopup || ctx().inPopup ? 4 : 8))
            }
            forceRender={ctx().forceSubMenuRender}
            destroyOnHidden={ctx().forceSubMenuRender ? false : undefined}
            getPopupContainer={props.item.getPopupContainer ?? ctx().getPopupContainer}
            overlayClass={props.item.rootClass}
            overlay={renderPopupOverlay}
            block
          >
            {titleNode()}
          </Popup>
        </li>
      }
    >
      <li
        role="none"
        class={ctx().subMenuCls(
          cx(
            `${ctx().prefixCls}-submenu`,
            isOpen() && `${ctx().prefixCls}-submenu-open`,
            selectedDescendant() && `${ctx().prefixCls}-submenu-selected`,
            props.item.disabled && `${ctx().prefixCls}-submenu-disabled`,
            props.item.danger && `${ctx().prefixCls}-submenu-danger`,
            props.item.rootClass,
            props.item.class
          )
        )}
        style={ctx().subMenuStyle(props.item.style)}
      >
        {titleNode()}
        <div
          class={cx(
            `${ctx().prefixCls}-sub-motion`,
            isOpen() && `${ctx().prefixCls}-sub-motion-open`
          )}
          inert={!isOpen() || undefined}
        >
          <MenuContext value={inlineSubCtx}>
            <ul
              id={subListId}
              role="menu"
              class={ctx().subMenuListCls(
                cx(
                  `${ctx().prefixCls}-sub`,
                  props.item.theme === "dark" && `${ctx().prefixCls}-dark`,
                  props.item.theme === "light" && `${ctx().prefixCls}-light`
                )
              )}
              style={ctx().subMenuListStyle()}
            >
              <MenuItemsRenderer
                items={props.item.children ?? []}
                level={props.level + 1}
                keyPath={path()}
              />
            </ul>
          </MenuContext>
        </div>
      </li>
    </Show>
  );
}

// Declarative subcomponents for JSX composition
export function MenuItem(props: MenuItemType & { children?: JSX.Element }) {
  const ctx = useContext(MenuContext);
  if (!ctx) return null;
  const parentPathCtx = useContext(MenuPathContext);
  const itemKey = () => String(props.key);
  createEffect(itemKey, (k) => parentPathCtx.registerDescendant(k));
  const isSelected = () => ctx().selectedKeySet.has(itemKey());
  const inSub = () => Boolean(ctx().inSubMenu);
  const showCollapsedTooltip = () => ctx().inlineCollapsed && !inSub() && ctx().tooltip !== false;
  const ttCfg = () =>
    isObject(ctx().tooltip) ? (ctx().tooltip as Record<string, any>) : undefined;
  const itemDescriptor = (): MenuItemType => ({
    key: itemKey(),
    label: props.children ?? props.label,
    icon: props.icon,
    extra: props.extra,
    disabled: props.disabled,
    danger: props.danger,
    title: props.title,
  });
  const handleSelect = (domEvent: MouseEvent | KeyboardEvent) => {
    if (props.disabled) return;
    const k = itemKey();
    ctx().onItemClick({ key: k, keyPath: [k, ...parentPathCtx.path()], domEvent }, props.onClick);
  };
  const itemNode = () => (
    <li
      role="menuitem"
      tabindex={props.disabled ? -1 : 0}
      aria-disabled={props.disabled ? "true" : undefined}
      aria-current={ctx().selectable && isSelected() ? "page" : undefined}
      title={ctx().tooltip === false || showCollapsedTooltip() ? undefined : props.title}
      data-menu-key={itemKey()}
      class={ctx().itemCls(
        cx(
          `${ctx().prefixCls}-item`,
          isSelected() && `${ctx().prefixCls}-item-selected`,
          props.disabled && `${ctx().prefixCls}-item-disabled`,
          props.danger && `${ctx().prefixCls}-item-danger`,
          props.class
        ),
        inSub()
      )}
      style={{
        ...(ctx().mode === "inline" && !ctx().inlineCollapsed && !ctx().inPopup
          ? { "padding-inline-start": `${(ctx().depth ?? 0) * ctx().inlineIndent + 16}px` }
          : undefined),
        ...ctx().itemStyle(props.style, inSub()),
      }}
      onClick={handleSelect}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          handleSelect(e);
        }
      }}
    >
      <Show
        when={
          ctx().iconRender !== undefined || ctx().itemIcon !== undefined || props.icon !== undefined
        }
      >
        <span class={ctx().itemIconCls(inSub())} style={ctx().itemIconStyle(inSub())}>
          {ctx().iconRender
            ? ctx().iconRender!(itemDescriptor())
            : isFunc(ctx().itemIcon)
              ? (ctx().itemIcon as (it: ItemType) => JSX.Element)(itemDescriptor())
              : (props.icon ?? (ctx().itemIcon as JSX.Element | undefined))}
        </span>
      </Show>
      <span
        class={cx(ctx().itemContentCls(inSub()), ctx().itemTitleCls(undefined, inSub()))}
        style={mergeStyle(
          ctx().itemContentStyle(inSub()),
          ctx().itemTitleStyle(undefined, inSub())
        )}
      >
        {ctx().labelRender ? ctx().labelRender!(itemDescriptor()) : (props.children ?? props.label)}
      </span>
      <Show when={ctx().extraRender !== undefined || props.extra !== undefined}>
        <span class={`${ctx().prefixCls}-item-extra`}>
          {ctx().extraRender ? ctx().extraRender!(itemDescriptor()) : props.extra}
        </span>
      </Show>
    </li>
  );
  return (
    <Show when={showCollapsedTooltip()} fallback={itemNode()}>
      <Tooltip
        title={props.title ?? props.children ?? props.label}
        placement={ttCfg()?.placement ?? "right"}
        color={ttCfg()?.color}
        mouseEnterDelay={ttCfg()?.mouseEnterDelay}
        mouseLeaveDelay={ttCfg()?.mouseLeaveDelay}
        wrapperClass={`${ctx().prefixCls}-item-tooltip-wrap`}
      >
        {itemNode()}
      </Tooltip>
    </Show>
  );
}

export function MenuSubMenu(
  props: Omit<SubMenuType, "children"> & { title?: JSX.Element; children?: JSX.Element }
) {
  const ctx = useContext(MenuContext);
  if (!ctx) return null;
  const parentPathCtx = useContext(MenuPathContext);
  let triggerItemRef: HTMLLIElement | undefined;
  let titleRef: HTMLDivElement | undefined;
  let cancelFocus: (() => void) | undefined;
  const subListId = `${createUniqueId()}-popup`;
  const subKey = () => String(props.key);
  const path = () => [subKey(), ...parentPathCtx.path()];
  const subDescriptor = (): SubMenuType => ({
    key: subKey(),
    label: props.title ?? props.label,
    icon: props.icon,
    disabled: props.disabled,
    danger: props.danger,
    theme: props.theme,
  });
  const level = () => ctx().depth ?? 0;
  const isInline = () => ctx().mode === "inline" && !ctx().inlineCollapsed && !ctx().inPopup;
  const isHorizTop = () => ctx().mode === "horizontal" && level() === 0 && !ctx().inPopup;
  const isOpen = createMemo(() => ctx().openKeySet.has(subKey()));

  const cancelPendingFocus = () => {
    cancelFocus?.();
    cancelFocus = undefined;
  };

  createEffect(
    () => isOpen(),
    (open) => {
      if (!open) cancelPendingFocus();
    }
  );

  onSettled(() => () => {
    cancelPendingFocus();
    triggerItemRef = undefined;
    titleRef = undefined;
  });

  const descendantCounts = new Map<string, number>();
  let cachedDescendants: ReadonlySet<string> = new Set();
  const [descendantVersion, setDescendantVersion] = createSignal(0);

  const registerDescendant = (key: string) => {
    descendantCounts.set(key, (descendantCounts.get(key) ?? 0) + 1);
    cachedDescendants = new Set(descendantCounts.keys());
    setDescendantVersion((v) => v + 1);
    const unregParent = parentPathCtx.registerDescendant(key);
    return () => {
      const next = (descendantCounts.get(key) ?? 1) - 1;
      if (next <= 0) descendantCounts.delete(key);
      else descendantCounts.set(key, next);
      if (untrack(isInline) || untrack(isOpen)) {
        cachedDescendants = new Set(descendantCounts.keys());
      }
      setDescendantVersion((v) => v + 1);
      unregParent();
    };
  };

  const selectedDescendant = createMemo(() => {
    descendantVersion();
    const selected = ctx().selectedKeySet;
    if (selected.size === 0) return false;
    const activeKeys: ReadonlyMap<string, number> | ReadonlySet<string> =
      descendantCounts.size > 0
        ? descendantCounts
        : !isInline() && !isOpen()
          ? cachedDescendants
          : descendantCounts;
    if (activeKeys.size === 0) return false;
    for (const k of selected) {
      if (activeKeys.has(k)) return true;
    }
    return false;
  });

  const pathCtxValue: MenuPathContextValue = {
    path,
    registerDescendant,
  };
  const subTheme = () => props.theme ?? ctx().theme;
  const inSub = () => level() > 0 || Boolean(ctx().inPopup) || Boolean(ctx().inSubMenu);
  const inlineSubCtx = createMemo<MenuContextValue>(() => ({
    ...ctx(),
    theme: subTheme(),
    inSubMenu: true,
    inPopup: false,
    depth: level() + 1,
  }));
  const popupSubCtx = createMemo<MenuContextValue>(() => ({
    ...ctx(),
    theme: subTheme(),
    inSubMenu: true,
    inPopup: true,
    depth: level() + 1,
  }));

  const handleHorizontalScroll = useRafFn(() => {
    if (!triggerItemRef) return;
    if (isElementOutOfScrollView(triggerItemRef)) {
      ctx().onToggleOpen(subKey(), false);
    }
  });

  createEffect(
    () => isOpen() && !isInline() && ctx().mode === "horizontal",
    (active) => {
      if (!isBrowser || !active) return;
      const unsubScroll = observeWindowEvent("scroll", handleHorizontalScroll, {
        passive: true,
        capture: true,
      });
      return () => {
        handleHorizontalScroll.cancel();
        unsubScroll();
      };
    }
  );

  const indentStyle = (): JSX.CSSProperties | undefined => {
    if (isInline()) {
      return { "padding-inline-start": `${level() * ctx().inlineIndent + 16}px` };
    }
    return undefined;
  };

  const hasCustomExpandIcon = () => ctx().expandIcon !== undefined;
  const renderCustomExpandIcon = () => {
    const custom = ctx().expandIcon;
    return typeof custom === "function" ? custom({ isOpen: isOpen(), isSubMenu: true }) : custom;
  };

  const titleNode = () => (
    <div
      ref={(el) => {
        titleRef = el;
      }}
      role="menuitem"
      tabindex={props.disabled ? -1 : 0}
      aria-haspopup="menu"
      aria-expanded={isOpen() ? "true" : "false"}
      aria-controls={isOpen() ? subListId : undefined}
      aria-disabled={props.disabled ? "true" : undefined}
      class={ctx().itemTitleCls(`${ctx().prefixCls}-submenu-title`, inSub())}
      style={ctx().itemTitleStyle(indentStyle(), inSub())}
      onClick={(e) => {
        if (props.disabled) return;
        props.onTitleClick?.({ key: subKey(), domEvent: e });
        if (isInline()) ctx().onToggleOpen(subKey());
      }}
      onKeyDown={(e) => {
        if (props.disabled) return;
        const action = getSubMenuTitleKeyAction(
          e.key,
          isHorizTop(),
          isInline(),
          Boolean(ctx().isRtl),
          isOpen()
        );
        if (action === "toggle") {
          e.preventDefault();
          if (isOpen()) cancelPendingFocus();
          ctx().onToggleOpen(subKey());
        } else if (action === "open-focus") {
          e.preventDefault();
          e.stopPropagation();
          cancelPendingFocus();
          ctx().onToggleOpen(subKey(), true);
          cancelFocus = focusFirstPopupItem(subListId, () => untrack(isOpen));
        } else if (action === "close") {
          e.preventDefault();
          e.stopPropagation();
          cancelPendingFocus();
          ctx().onToggleOpen(subKey(), false);
        }
      }}
    >
      <Show when={ctx().iconRender !== undefined || props.icon !== undefined}>
        <span class={ctx().itemIconCls(inSub())} style={ctx().itemIconStyle(inSub())}>
          {ctx().iconRender ? ctx().iconRender!(subDescriptor()) : props.icon}
        </span>
      </Show>
      <span class={ctx().itemContentCls(inSub())} style={ctx().itemContentStyle(inSub())}>
        {ctx().labelRender ? ctx().labelRender!(subDescriptor()) : (props.title ?? props.label)}
      </span>
      <Show when={ctx().extraRender !== undefined}>
        <span class={`${ctx().prefixCls}-item-extra`}>{ctx().extraRender!(subDescriptor())}</span>
      </Show>
      <span
        class={cx(
          `${ctx().prefixCls}-submenu-arrow`,
          hasCustomExpandIcon()
            ? `${ctx().prefixCls}-submenu-arrow-custom`
            : isInline() || isHorizTop()
              ? `${ctx().prefixCls}-submenu-arrow-inline`
              : ctx().isRtl
                ? `${ctx().prefixCls}-submenu-arrow-vertical-rtl`
                : `${ctx().prefixCls}-submenu-arrow-vertical`,
          (isInline() || isHorizTop()) && isOpen() && `${ctx().prefixCls}-submenu-arrow-open`
        )}
        aria-hidden={hasCustomExpandIcon() ? undefined : "true"}
      >
        <Show when={hasCustomExpandIcon()}>{renderCustomExpandIcon()}</Show>
      </span>
    </div>
  );

  const renderPopupOverlay = () => {
    const list = (
      <ul
        id={subListId}
        role="menu"
        class={cx(
          ctx().popupCls(),
          ctx().subMenuListCls(),
          `${ctx().prefixCls}-popup`,
          subTheme() === "dark" ? `${ctx().prefixCls}-dark` : `${ctx().prefixCls}-light`,
          props.popupClassName
        )}
        style={mergeStyle(ctx().subMenuListStyle(), ctx().popupStyle())}
        onKeyDown={(e) =>
          handleSubMenuPopupKeyDown(e, e.currentTarget, Boolean(ctx().isRtl), () => {
            cancelPendingFocus();
            ctx().onToggleOpen(subKey(), false);
            titleRef?.focus();
          })
        }
      >
        <MenuContext value={popupSubCtx}>
          <MenuPathContext value={pathCtxValue}>{props.children}</MenuPathContext>
        </MenuContext>
      </ul>
    );
    const renderer = props.popupRender ?? ctx().popupRender;
    return renderer ? renderer(list, { item: omit(props, "children"), keys: path() }) : list;
  };

  return (
    <Show
      when={isInline()}
      fallback={
        <li
          ref={(el) => {
            triggerItemRef = el;
          }}
          role="none"
          class={ctx().subMenuCls(
            cx(
              `${ctx().prefixCls}-submenu`,
              isOpen() && `${ctx().prefixCls}-submenu-open`,
              selectedDescendant() && `${ctx().prefixCls}-submenu-selected`,
              props.disabled && `${ctx().prefixCls}-submenu-disabled`,
              props.danger && `${ctx().prefixCls}-submenu-danger`,
              props.rootClass,
              props.class
            )
          )}
          style={ctx().subMenuStyle(props.style)}
        >
          <Popup
            open={isOpen()}
            onOpenChange={(next) => {
              if (!next) cancelPendingFocus();
              ctx().onToggleOpen(subKey(), next);
            }}
            motion="slide"
            placement={isHorizTop() ? "bottomLeft" : "rightTop"}
            trigger={ctx().triggerSubMenuAction}
            mouseEnterDelay={ctx().subMenuOpenDelay}
            mouseLeaveDelay={ctx().subMenuCloseDelay}
            disabled={props.disabled}
            offset={
              isHorizTop()
                ? (props.popupOffset?.[1] ?? 4)
                : (props.popupOffset?.[0] ?? (ctx().inPopup ? 4 : 8))
            }
            forceRender={ctx().forceSubMenuRender}
            destroyOnHidden={ctx().forceSubMenuRender ? false : undefined}
            getPopupContainer={props.getPopupContainer ?? ctx().getPopupContainer}
            overlayClass={props.rootClass}
            overlay={renderPopupOverlay}
            block
          >
            {titleNode()}
          </Popup>
        </li>
      }
    >
      <li
        role="none"
        class={ctx().subMenuCls(
          cx(
            `${ctx().prefixCls}-submenu`,
            isOpen() && `${ctx().prefixCls}-submenu-open`,
            selectedDescendant() && `${ctx().prefixCls}-submenu-selected`,
            props.disabled && `${ctx().prefixCls}-submenu-disabled`,
            props.danger && `${ctx().prefixCls}-submenu-danger`,
            props.rootClass,
            props.class
          )
        )}
        style={ctx().subMenuStyle(props.style)}
      >
        {titleNode()}
        <div
          class={cx(
            `${ctx().prefixCls}-sub-motion`,
            isOpen() && `${ctx().prefixCls}-sub-motion-open`
          )}
          inert={!isOpen() || undefined}
        >
          <MenuContext value={inlineSubCtx}>
            <MenuPathContext value={pathCtxValue}>
              <ul
                id={subListId}
                role="menu"
                class={ctx().subMenuListCls(
                  cx(
                    `${ctx().prefixCls}-sub`,
                    props.theme === "dark" && `${ctx().prefixCls}-dark`,
                    props.theme === "light" && `${ctx().prefixCls}-light`
                  )
                )}
                style={ctx().subMenuListStyle()}
              >
                {props.children}
              </ul>
            </MenuPathContext>
          </MenuContext>
        </div>
      </li>
    </Show>
  );
}

export function MenuItemGroup(
  props: Omit<MenuItemGroupType, "type" | "children"> & {
    title?: JSX.Element;
    children?: JSX.Element;
  }
) {
  const ctx = useContext(MenuContext);
  if (!ctx) return null;
  const groupTitleId = `${createUniqueId()}-group-title`;
  return (
    <li
      role="presentation"
      class={cx(`${ctx().prefixCls}-item-group`, props.class)}
      style={props.style}
    >
      <div id={groupTitleId} class={`${ctx().prefixCls}-item-group-title`}>
        {props.title ?? props.label}
      </div>
      <ul role="group" aria-labelledby={groupTitleId} class={`${ctx().prefixCls}-item-group-list`}>
        {props.children}
      </ul>
    </li>
  );
}

export function MenuDivider(props: {
  dashed?: boolean;
  class?: string;
  style?: JSX.CSSProperties;
}) {
  const ctx = useContext(MenuContext);
  if (!ctx) return null;
  return (
    <li
      role="separator"
      class={cx(
        `${ctx().prefixCls}-item-divider`,
        props.dashed && `${ctx().prefixCls}-item-divider-dashed`,
        props.class
      )}
      style={props.style}
    />
  );
}
