import { createEffect, createMemo, For, Match, Show, Switch, untrack, useContext } from "solid-js";
import type { JSX } from "@solidjs/web";
import {
  ChevronDownIcon,
  ChevronRightIcon,
  cx,
  isBrowser,
  mergeStyle,
  resolveSemantic,
  type ComponentStyleConfig,
} from "_utils/index";
import { useComponentConfig, useConfig } from "_hooks/useConfig";
import { useControlledState } from "_hooks/useControlledState";
import { Popup } from "../_internal/Popup";
import { MenuContext, MenuOverrideContext, type MenuContextValue } from "./context";
import type {
  ItemType,
  MenuDividerType,
  MenuInfo,
  MenuItemGroupType,
  MenuItemType,
  MenuMode,
  MenuProps,
  MenuSlots,
  SubMenuType,
} from "./types";
import "./style/index.less";

function isDivider(item: ItemType): item is MenuDividerType {
  return (item as MenuDividerType).type === "divider";
}
function isGroup(item: ItemType): item is MenuItemGroupType {
  return (item as MenuItemGroupType).type === "group";
}
function isSubMenu(item: ItemType): item is SubMenuType {
  return !isDivider(item) && !isGroup(item) && Array.isArray((item as SubMenuType).children);
}

function collectSubKeys(items: ItemType[] | undefined): Set<string> {
  const keys = new Set<string>();
  const walk = (list: ItemType[] | undefined) => {
    if (!list) return;
    for (const item of list) {
      if (isSubMenu(item)) {
        keys.add(String(item.key));
        walk(item.children);
      } else if (isGroup(item)) {
        walk(item.children);
      }
    }
  };
  walk(items);
  return keys;
}

function MenuItemsRenderer(props: {
  items: ItemType[];
  level: number;
  keyPath: string[];
  inPopup?: boolean;
}) {
  const ctx = useContext(MenuContext);
  if (!ctx) return null;

  const keyedItems = createMemo(() =>
    props.items.map((item, idx) => ({
      k:
        item.key !== undefined
          ? String(item.key)
          : `__${(item as MenuDividerType | MenuItemGroupType).type ?? "item"}_${idx}`,
      item,
    }))
  );

  return (
    <For each={keyedItems()} keyed={(entry) => entry.k}>
      {(entry) => (
        <Switch
          fallback={(() => {
            const item = () => entry().item as MenuItemType;
            const itemKey = () => String(item().key);
            const path = () => [itemKey(), ...props.keyPath];
            const isSelected = () => ctx().selectedKeys.includes(itemKey());
            const indentStyle = (): JSX.CSSProperties | undefined => {
              if (ctx().mode === "inline" && !ctx().inlineCollapsed && !props.inPopup) {
                return { "padding-inline-start": `${props.level * ctx().inlineIndent + 16}px` };
              }
              return undefined;
            };
            const handleSelect = (domEvent: MouseEvent | KeyboardEvent) => {
              if (item().disabled) return;
              const info: MenuInfo = { key: itemKey(), keyPath: path(), domEvent };
              ctx().onItemClick(info, item().onClick);
            };
            return (
              <li
                role="menuitem"
                tabindex={item().disabled ? -1 : 0}
                aria-disabled={item().disabled ? "true" : undefined}
                aria-selected={ctx().selectable ? (isSelected() ? "true" : "false") : undefined}
                title={
                  item().title ??
                  (ctx().inlineCollapsed && typeof item().label === "string"
                    ? (item().label as string)
                    : undefined)
                }
                data-menu-key={itemKey()}
                class={ctx().itemCls(
                  cx(
                    `${ctx().prefixCls}-item`,
                    isSelected() && `${ctx().prefixCls}-item-selected`,
                    item().disabled && `${ctx().prefixCls}-item-disabled`,
                    item().danger && `${ctx().prefixCls}-item-danger`,
                    item().class
                  )
                )}
                style={{ ...indentStyle(), ...ctx().itemStyle(item().style) }}
                onClick={handleSelect}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    handleSelect(e);
                  }
                }}
              >
                <Show when={item().icon !== undefined}>
                  <span class={ctx().itemIconCls()} style={ctx().itemIconStyle()}>
                    {item().icon}
                  </span>
                </Show>
                <span
                  class={cx(ctx().itemContentCls(), ctx().itemTitleCls())}
                  style={mergeStyle(ctx().itemContentStyle(), ctx().itemTitleStyle())}
                >
                  {item().label}
                </span>
                <Show when={item().extra !== undefined}>
                  <span class={`${ctx().prefixCls}-item-extra`}>{item().extra}</span>
                </Show>
              </li>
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

function SubMenuNode(props: {
  item: SubMenuType;
  level: number;
  keyPath: string[];
  inPopup?: boolean;
}) {
  const ctx = useContext(MenuContext);
  if (!ctx) return null;

  let triggerItemRef: HTMLLIElement | undefined;
  const subKey = () => String(props.item.key);
  const path = () => [subKey(), ...props.keyPath];
  const isInline = () => ctx().mode === "inline" && !ctx().inlineCollapsed && !props.inPopup;
  const isOpen = () => ctx().openKeys.includes(subKey());
  const subTheme = () => props.item.theme ?? ctx().theme;
  const subCtx = createMemo<MenuContextValue>(() => ({ ...ctx(), theme: subTheme() }));

  const handleHorizontalScroll = () => {
    if (!triggerItemRef) return;
    const rect = triggerItemRef.getBoundingClientRect();
    const vh = window.innerHeight;
    const vw = window.innerWidth;
    let outOfView = rect.bottom <= 0 || rect.top >= vh || rect.right <= 0 || rect.left >= vw;
    if (!outOfView) {
      let parent = triggerItemRef.parentElement;
      while (parent && parent !== document.body && parent !== document.documentElement) {
        const cs = getComputedStyle(parent);
        if (/(auto|scroll|clip|hidden)/.test(cs.overflowY + cs.overflowX)) {
          const pr = parent.getBoundingClientRect();
          if (
            rect.bottom <= pr.top ||
            rect.top >= pr.bottom ||
            rect.right <= pr.left ||
            rect.left >= pr.right
          ) {
            outOfView = true;
            break;
          }
        }
        parent = parent.parentElement;
      }
    }
    if (outOfView) {
      ctx().onToggleOpen(subKey(), false);
    }
  };

  // Close horizontal submenu popups cleanly when their trigger scrolls out of view
  createEffect(
    () => isOpen() && !isInline() && ctx().mode === "horizontal",
    (active) => {
      if (!isBrowser || !active) return;
      window.addEventListener("scroll", handleHorizontalScroll, { passive: true, capture: true });
      return () => window.removeEventListener("scroll", handleHorizontalScroll, true);
    }
  );
  const hasSelectedDescendant = createMemo(() => {
    const selected = new Set(ctx().selectedKeys);
    const check = (list: ItemType[] | undefined): boolean => {
      if (!list) return false;
      for (const c of list) {
        if (isDivider(c)) continue;
        if (isGroup(c)) {
          if (check(c.children)) return true;
        } else if (isSubMenu(c)) {
          if (check(c.children)) return true;
        } else if (selected.has(String(c.key))) {
          return true;
        }
      }
      return false;
    };
    return check(props.item.children);
  });

  const indentStyle = (): JSX.CSSProperties | undefined => {
    if (isInline()) {
      return { "padding-inline-start": `${props.level * ctx().inlineIndent + 16}px` };
    }
    return undefined;
  };

  const renderExpandIcon = () => {
    const custom = ctx().expandIcon;
    if (typeof custom === "function") return custom({ isOpen: isOpen() });
    if (custom !== undefined) return custom;
    if (isInline()) {
      return <ChevronDownIcon size={13} />;
    }
    if (ctx().mode === "horizontal" && props.level === 0 && !props.inPopup) {
      return <ChevronDownIcon size={12} />;
    }
    return <ChevronRightIcon size={13} />;
  };

  const titleNode = (onClickHandler?: (e: MouseEvent) => void) => (
    <div
      role="menuitem"
      tabindex={props.item.disabled ? -1 : 0}
      aria-haspopup="menu"
      aria-expanded={isOpen() ? "true" : "false"}
      aria-disabled={props.item.disabled ? "true" : undefined}
      class={ctx().itemTitleCls(`${ctx().prefixCls}-submenu-title`)}
      style={ctx().itemTitleStyle(indentStyle())}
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
        }
      }}
    >
      <Show when={props.item.icon !== undefined}>
        <span class={ctx().itemIconCls()} style={ctx().itemIconStyle()}>
          {props.item.icon}
        </span>
      </Show>
      <span class={ctx().itemContentCls()} style={ctx().itemContentStyle()}>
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
        role="menu"
        class={cx(
          ctx().popupCls(),
          `${ctx().prefixCls}-popup`,
          subTheme() === "dark" ? `${ctx().prefixCls}-dark` : `${ctx().prefixCls}-light`,
          props.item.popupClassName
        )}
        style={ctx().popupStyle()}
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
    return props.item.popupRender
      ? props.item.popupRender(list, { item: props.item, keys: path() })
      : list;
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
              hasSelectedDescendant() && `${ctx().prefixCls}-submenu-selected`,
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
            offset={4}
            getPopupContainer={props.item.getPopupContainer}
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
            hasSelectedDescendant() && `${ctx().prefixCls}-submenu-selected`,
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
          <ul role="menu" class={`${ctx().prefixCls}-sub`}>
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

function MenuBase(props: MenuProps) {
  const config = useConfig();
  const cfgPart = useComponentConfig("menu");
  const override = useContext(MenuOverrideContext);
  const semantic = resolveSemantic<MenuSlots>(
    () => cfgPart() as ComponentStyleConfig<MenuSlots> | undefined,
    () => props
  );
  const prefix = () => config().getPrefixCls("menu", override?.().prefixCls);

  const resolvedMode = (): MenuMode => props.mode ?? override?.().mode ?? "vertical";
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

  let rootRef: HTMLUListElement | undefined;
  let savedOpenKeys: string[] = [];

  // Close open inline submenus when collapsing so they don't immediately pop out as floating overlays
  let prevCollapsed = untrack(() => Boolean(props.inlineCollapsed));
  createEffect(
    () => Boolean(props.inlineCollapsed && resolvedMode() !== "horizontal"),
    (collapsed) => {
      if (collapsed && !prevCollapsed) {
        savedOpenKeys = openKeys();
        if (savedOpenKeys.length > 0) setOpenKeys([]);
      } else if (!collapsed && prevCollapsed && savedOpenKeys.length > 0) {
        setOpenKeys(savedOpenKeys);
        savedOpenKeys = [];
      }
      prevCollapsed = collapsed;
    }
  );

  const handleKeyDown = (e: KeyboardEvent) => {
    if (!isBrowser || !rootRef) return;
    const isHoriz = resolvedMode() === "horizontal";
    const items = Array.from(
      rootRef.querySelectorAll<HTMLElement>('[role="menuitem"]:not([aria-disabled="true"])')
    ).filter((el) => el.offsetParent !== null);
    if (items.length === 0) return;

    const idx = items.indexOf(document.activeElement as HTMLElement);
    const nextKey = isHoriz ? "ArrowRight" : "ArrowDown";
    const prevKey = isHoriz ? "ArrowLeft" : "ArrowUp";

    if (e.key === nextKey) {
      e.preventDefault();
      items[(idx + 1) % items.length]?.focus();
    } else if (e.key === prevKey) {
      e.preventDefault();
      items[(idx - 1 + items.length) % items.length]?.focus();
    } else if (e.key === "Home") {
      e.preventDefault();
      items[0]?.focus();
    } else if (e.key === "End") {
      e.preventDefault();
      items[items.length - 1]?.focus();
    }
  };

  const handleItemClick = (info: MenuInfo, itemClick?: (info: MenuInfo) => void) => {
    itemClick?.(info);
    props.onClick?.(info);
    override?.().onClick?.(info);

    if (resolvedSelectable()) {
      const cur = selectedKeys();
      const exists = cur.includes(info.key);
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
    if (resolvedMode() !== "inline" || props.inlineCollapsed) {
      if (openKeys().length > 0) setOpenKeys([]);
    }
  };

  const handleToggleOpen = (key: string, force?: boolean) => {
    const cur = openKeys();
    const exists = cur.includes(key);
    const shouldOpen = force !== undefined ? force : !exists;
    if (shouldOpen && !exists) {
      setOpenKeys([...cur, key]);
    } else if (!shouldOpen && exists) {
      setOpenKeys(cur.filter((k) => k !== key));
    }
  };

  const ctx = createMemo<MenuContextValue>(() => ({
    prefixCls: prefix(),
    mode: resolvedMode(),
    theme: resolvedTheme(),
    selectedKeys: selectedKeys(),
    openKeys: openKeys(),
    inlineCollapsed: Boolean(props.inlineCollapsed && resolvedMode() !== "horizontal"),
    inlineIndent: props.inlineIndent ?? 24,
    selectable: resolvedSelectable(),
    triggerSubMenuAction: props.triggerSubMenuAction ?? "hover",
    subMenuOpenDelay: props.subMenuOpenDelay ?? 0.1,
    subMenuCloseDelay: props.subMenuCloseDelay ?? 0.1,
    expandIcon: props.expandIcon,
    itemCls: (extra) => semantic.cls("item", extra),
    itemStyle: (extra) => semantic.sty("item", extra),
    itemIconCls: () => semantic.cls("itemIcon", `${prefix()}-item-icon`),
    itemIconStyle: () => semantic.sty("itemIcon"),
    itemContentCls: () => semantic.cls("itemContent", `${prefix()}-title-content`),
    itemContentStyle: () => semantic.sty("itemContent"),
    itemTitleCls: (extra) => semantic.cls("itemTitle", extra),
    itemTitleStyle: (extra) => semantic.sty("itemTitle", extra),
    subMenuCls: (extra) => semantic.cls("subMenu", extra),
    subMenuStyle: (extra) => semantic.sty("subMenu", extra),
    popupCls: () => semantic.cls("popup"),
    popupStyle: () => semantic.sty("popup"),
    onItemClick: handleItemClick,
    onToggleOpen: handleToggleOpen,
  }));

  // Keep valid check reference for linting
  void collectSubKeys;

  return (
    <MenuContext value={ctx}>
      <ul
        ref={(el) => {
          rootRef = el;
        }}
        role="menu"
        class={semantic.cls(
          "root",
          prefix(),
          `${prefix()}-${resolvedMode()}`,
          `${prefix()}-${resolvedTheme()}`,
          props.inlineCollapsed &&
            resolvedMode() !== "horizontal" &&
            `${prefix()}-inline-collapsed`,
          config().direction === "rtl" && `${prefix()}-rtl`
        )}
        style={semantic.sty("root")}
        onKeyDown={handleKeyDown}
      >
        <Show when={props.items && props.items.length > 0} fallback={props.children}>
          <MenuItemsRenderer items={props.items ?? []} level={0} keyPath={[]} />
        </Show>
      </ul>
    </MenuContext>
  );
}

// Declarative subcomponents for JSX composition
function MenuItem(props: MenuItemType & { children?: JSX.Element }) {
  const ctx = useContext(MenuContext);
  if (!ctx) return null;
  const itemKey = String(props.key);
  const isSelected = () => ctx().selectedKeys.includes(itemKey);
  return (
    <li
      role="menuitem"
      tabindex={props.disabled ? -1 : 0}
      aria-disabled={props.disabled ? "true" : undefined}
      class={ctx().itemCls(
        cx(
          `${ctx().prefixCls}-item`,
          isSelected() && `${ctx().prefixCls}-item-selected`,
          props.disabled && `${ctx().prefixCls}-item-disabled`,
          props.danger && `${ctx().prefixCls}-item-danger`,
          props.class
        )
      )}
      style={ctx().itemStyle(props.style)}
      onClick={(e) => {
        if (props.disabled) return;
        ctx().onItemClick({ key: itemKey, keyPath: [itemKey], domEvent: e }, props.onClick);
      }}
    >
      <Show when={props.icon !== undefined}>
        <span class={ctx().itemIconCls()} style={ctx().itemIconStyle()}>
          {props.icon}
        </span>
      </Show>
      <span
        class={cx(ctx().itemContentCls(), ctx().itemTitleCls())}
        style={mergeStyle(ctx().itemContentStyle(), ctx().itemTitleStyle())}
      >
        {props.children ?? props.label}
      </span>
    </li>
  );
}

function MenuSubMenu(
  props: Omit<SubMenuType, "children"> & { title?: JSX.Element; children?: JSX.Element }
) {
  const ctx = useContext(MenuContext);
  if (!ctx) return null;
  const subKey = String(props.key);
  const isOpen = () => ctx().openKeys.includes(subKey);
  const subTheme = () => props.theme ?? ctx().theme;
  const subCtx = createMemo<MenuContextValue>(() => ({ ...ctx(), theme: subTheme() }));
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
        class={ctx().itemTitleCls(`${ctx().prefixCls}-submenu-title`)}
        style={ctx().itemTitleStyle()}
        onClick={() => !props.disabled && ctx().onToggleOpen(subKey)}
      >
        <Show when={props.icon !== undefined}>
          <span class={ctx().itemIconCls()} style={ctx().itemIconStyle()}>
            {props.icon}
          </span>
        </Show>
        <span class={ctx().itemContentCls()} style={ctx().itemContentStyle()}>
          {props.title ?? props.label}
        </span>
        <span
          class={cx(
            `${ctx().prefixCls}-submenu-arrow`,
            isOpen() && `${ctx().prefixCls}-submenu-arrow-open`
          )}
        >
          <ChevronDownIcon size={13} />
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
            class={cx(
              `${ctx().prefixCls}-sub`,
              props.theme === "dark" && `${ctx().prefixCls}-dark`,
              props.theme === "light" && `${ctx().prefixCls}-light`
            )}
          >
            {props.children}
          </ul>
        </MenuContext>
      </div>
    </li>
  );
}

function MenuItemGroup(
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

function MenuDivider(props: { dashed?: boolean; class?: string; style?: JSX.CSSProperties }) {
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

export const Menu = Object.assign(MenuBase, {
  Item: MenuItem,
  SubMenu: MenuSubMenu,
  ItemGroup: MenuItemGroup,
  Divider: MenuDivider,
});

export { MenuItem, MenuSubMenu, MenuItemGroup, MenuDivider };
export default Menu;
