import {
  createEffect,
  createMemo,
  createUniqueId,
  For,
  Match,
  Show,
  Switch,
  useContext,
} from "solid-js";
import type { JSX } from "@solidjs/web";
import {
  cx,
  isBrowser,
  isFunc,
  isObject,
  isString,
  mergeStyle,
  observeWindowEvent,
} from "_utils/index";
import { ChevronDown, ChevronRight } from "_icon";
import { useRafFn } from "_hooks/useRafFn";
import { Popup } from "../_internal/Popup";
import { Tooltip } from "../tooltip";
import { MenuContext, type MenuContextValue } from "./context";
import {
  getMenuItemKey,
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
            const isSelected = () =>
              ctx().selectedKeySet.has(getLeafItemKey(entry().item as MenuItemType));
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
                aria-selected={ctx().selectable ? (isSelected() ? "true" : "false") : undefined}
                title={
                  ctx().tooltip === false
                    ? undefined
                    : ((entry().item as MenuItemType).title ??
                      (ctx().inlineCollapsed && isString((entry().item as MenuItemType).label)
                        ? ((entry().item as MenuItemType).label as string)
                        : undefined))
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
            {(grp) => (
              <li
                role="presentation"
                class={cx(`${ctx().prefixCls}-item-group`, grp().class)}
                style={grp().style}
              >
                <div class={`${ctx().prefixCls}-item-group-title`}>{grp().label}</div>
                <ul role="group" class={`${ctx().prefixCls}-item-group-list`}>
                  <MenuItemsRenderer
                    items={grp().children ?? []}
                    level={props.level}
                    keyPath={props.keyPath}
                    inPopup={props.inPopup}
                  />
                </ul>
              </li>
            )}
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
  const subListId = `${createUniqueId()}-popup`;
  const subKey = () => String(props.item.key);
  const path = () => [subKey(), ...props.keyPath];
  const isInline = () => ctx().mode === "inline" && !ctx().inlineCollapsed && !props.inPopup;
  const isOpen = () => ctx().openKeySet.has(subKey());
  const subTheme = () => props.item.theme ?? ctx().theme;
  const inSub = () => props.level > 0 || props.inPopup || Boolean(ctx().inSubMenu);
  const subCtx = createMemo<MenuContextValue>(() => ({
    ...ctx(),
    theme: subTheme(),
    inSubMenu: true,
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

  const renderExpandIcon = () => {
    const custom = ctx().expandIcon;
    if (typeof custom === "function") return custom({ isOpen: isOpen(), isSubMenu: true });
    if (custom !== undefined) return custom;
    if (isInline()) {
      return <ChevronDown size={13} />;
    }
    if (ctx().mode === "horizontal" && props.level === 0 && !props.inPopup) {
      return <ChevronDown size={12} />;
    }
    return <ChevronRight size={13} />;
  };

  const titleNode = (onClickHandler?: (e: MouseEvent) => void) => (
    <div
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
        } else {
          onClickHandler?.(e);
        }
      }}
      onKeyDown={(e) => {
        if (props.item.disabled) return;
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          ctx().onToggleOpen(subKey());
        } else if (e.key === "Escape" && isOpen()) {
          e.preventDefault();
          e.stopPropagation();
          ctx().onToggleOpen(subKey(), false);
        }
      }}
    >
      <Show when={props.item.icon !== undefined}>
        <span class={ctx().itemIconCls(inSub())} style={ctx().itemIconStyle(inSub())}>
          {props.item.icon}
        </span>
      </Show>
      <span class={ctx().itemContentCls(inSub())} style={ctx().itemContentStyle(inSub())}>
        {props.item.label}
      </span>
      <span
        class={cx(
          `${ctx().prefixCls}-submenu-arrow`,
          isInline() && isOpen() && `${ctx().prefixCls}-submenu-arrow-open`
        )}
      >
        {renderExpandIcon()}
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
      >
        <MenuContext value={subCtx}>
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
            onOpenChange={(next) => ctx().onToggleOpen(subKey(), next)}
            motion="slide"
            placement={
              ctx().mode === "horizontal" && props.level === 0 && !props.inPopup
                ? "bottomLeft"
                : "rightTop"
            }
            trigger={ctx().triggerSubMenuAction}
            mouseEnterDelay={ctx().subMenuOpenDelay}
            mouseLeaveDelay={ctx().subMenuCloseDelay}
            disabled={props.item.disabled}
            offset={
              ctx().mode === "horizontal" && props.level === 0 && !props.inPopup
                ? (props.item.popupOffset?.[1] ?? 4)
                : (props.item.popupOffset?.[0] ?? 16)
            }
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
          <ul
            id={subListId}
            role="menu"
            class={ctx().subMenuListCls(`${ctx().prefixCls}-sub`)}
            style={ctx().subMenuListStyle()}
          >
            <MenuItemsRenderer
              items={props.item.children ?? []}
              level={props.level + 1}
              keyPath={path()}
            />
          </ul>
        </div>
      </li>
    </Show>
  );
}

// Declarative subcomponents for JSX composition
export function MenuItem(props: MenuItemType & { children?: JSX.Element }) {
  const ctx = useContext(MenuContext);
  if (!ctx) return null;
  const itemKey = () => String(props.key);
  const isSelected = () => ctx().selectedKeySet.has(itemKey());
  const inSub = () => Boolean(ctx().inSubMenu);
  const showCollapsedTooltip = () => ctx().inlineCollapsed && !inSub() && ctx().tooltip !== false;
  const ttCfg = () =>
    isObject(ctx().tooltip) ? (ctx().tooltip as Record<string, any>) : undefined;
  const handleSelect = (domEvent: MouseEvent | KeyboardEvent) => {
    if (props.disabled) return;
    const k = itemKey();
    ctx().onItemClick({ key: k, keyPath: [k], domEvent }, props.onClick);
  };
  const itemNode = () => (
    <li
      role="menuitem"
      tabindex={props.disabled ? -1 : 0}
      aria-disabled={props.disabled ? "true" : undefined}
      aria-selected={ctx().selectable ? (isSelected() ? "true" : "false") : undefined}
      title={ctx().tooltip === false ? undefined : props.title}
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
      style={ctx().itemStyle(props.style, inSub())}
      onClick={handleSelect}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          handleSelect(e);
        }
      }}
    >
      <Show when={props.icon !== undefined}>
        <span class={ctx().itemIconCls(inSub())} style={ctx().itemIconStyle(inSub())}>
          {props.icon}
        </span>
      </Show>
      <span
        class={cx(ctx().itemContentCls(inSub()), ctx().itemTitleCls(undefined, inSub()))}
        style={mergeStyle(
          ctx().itemContentStyle(inSub()),
          ctx().itemTitleStyle(undefined, inSub())
        )}
      >
        {props.children ?? props.label}
      </span>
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
  const subKey = () => String(props.key);
  const isOpen = () => ctx().openKeySet.has(subKey());
  const subTheme = () => props.theme ?? ctx().theme;
  const subCtx = createMemo<MenuContextValue>(() => ({
    ...ctx(),
    theme: subTheme(),
    inSubMenu: true,
  }));
  return (
    <li
      role="none"
      class={ctx().subMenuCls(
        cx(
          `${ctx().prefixCls}-submenu`,
          isOpen() && `${ctx().prefixCls}-submenu-open`,
          props.disabled && `${ctx().prefixCls}-submenu-disabled`,
          props.danger && `${ctx().prefixCls}-submenu-danger`,
          props.rootClass,
          props.class
        )
      )}
      style={ctx().subMenuStyle(props.style)}
    >
      <div
        role="menuitem"
        tabindex={props.disabled ? -1 : 0}
        aria-haspopup="menu"
        aria-expanded={isOpen() ? "true" : "false"}
        aria-disabled={props.disabled ? "true" : undefined}
        class={ctx().itemTitleCls(`${ctx().prefixCls}-submenu-title`, Boolean(ctx().inSubMenu))}
        style={ctx().itemTitleStyle(undefined, Boolean(ctx().inSubMenu))}
        onClick={() => !props.disabled && ctx().onToggleOpen(subKey())}
        onKeyDown={(e) => {
          if (props.disabled) return;
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            ctx().onToggleOpen(subKey());
          } else if (e.key === "Escape" && isOpen()) {
            e.preventDefault();
            e.stopPropagation();
            ctx().onToggleOpen(subKey(), false);
          }
        }}
      >
        <Show when={props.icon !== undefined}>
          <span
            class={ctx().itemIconCls(Boolean(ctx().inSubMenu))}
            style={ctx().itemIconStyle(Boolean(ctx().inSubMenu))}
          >
            {props.icon}
          </span>
        </Show>
        <span
          class={ctx().itemContentCls(Boolean(ctx().inSubMenu))}
          style={ctx().itemContentStyle(Boolean(ctx().inSubMenu))}
        >
          {props.title ?? props.label}
        </span>
        <span
          class={cx(
            `${ctx().prefixCls}-submenu-arrow`,
            isOpen() && `${ctx().prefixCls}-submenu-arrow-open`
          )}
        >
          <ChevronDown size={13} />
        </span>
      </div>
      <div
        class={cx(
          `${ctx().prefixCls}-sub-motion`,
          isOpen() && `${ctx().prefixCls}-sub-motion-open`
        )}
        inert={!isOpen() || undefined}
      >
        <MenuContext value={subCtx}>
          <ul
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
        </MenuContext>
      </div>
    </li>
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
  return (
    <li
      role="presentation"
      class={cx(`${ctx().prefixCls}-item-group`, props.class)}
      style={props.style}
    >
      <div class={`${ctx().prefixCls}-item-group-title`}>{props.title ?? props.label}</div>
      <ul role="group" class={`${ctx().prefixCls}-item-group-list`}>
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
