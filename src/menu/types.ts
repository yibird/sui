import type { JSX } from "@solidjs/web";
import type { SemanticProps } from "_utils/index";

export type MenuSlots =
  | "root"
  | "list"
  | "item"
  | "itemIcon"
  | "itemContent"
  | "itemTitle"
  | "subMenu"
  | "popup";

export interface MenuNestedClasses {
  subMenu?:
    | string
    | {
        item?: string;
        itemIcon?: string;
        itemContent?: string;
        itemTitle?: string;
        list?: string;
      };
  popup?: string | { root?: string };
}

export interface MenuNestedStyles {
  subMenu?:
    | JSX.CSSProperties
    | {
        item?: JSX.CSSProperties;
        itemIcon?: JSX.CSSProperties;
        itemContent?: JSX.CSSProperties;
        itemTitle?: JSX.CSSProperties;
        list?: JSX.CSSProperties;
      };
  popup?: JSX.CSSProperties | { root?: JSX.CSSProperties };
}

export type MenuMode = "vertical" | "horizontal" | "inline";
export type MenuTheme = "light" | "dark";

export interface MenuRef {
  focus: (options?: FocusOptions) => void;
}

export interface MenuInfo {
  key: string;
  keyPath: string[];
  domEvent: MouseEvent | KeyboardEvent;
}

export interface SelectInfo extends MenuInfo {
  selectedKeys: string[];
}

export interface MenuItemType {
  type?: "item";
  key: string | number;
  label?: JSX.Element;
  icon?: JSX.Element;
  extra?: JSX.Element;
  disabled?: boolean;
  danger?: boolean;
  title?: string;
  class?: string;
  style?: JSX.CSSProperties;
  onClick?: (info: MenuInfo) => void;
}

export interface SubMenuType {
  key: string | number;
  label?: JSX.Element;
  icon?: JSX.Element;
  disabled?: boolean;
  danger?: boolean;
  theme?: MenuTheme;
  children?: ItemType[];
  popupClassName?: string;
  popupOffset?: [number, number];
  rootClass?: string;
  getPopupContainer?: (triggerNode?: HTMLElement) => HTMLElement;
  popupRender?: (node: JSX.Element, info: { item: SubMenuType; keys: string[] }) => JSX.Element;
  class?: string;
  style?: JSX.CSSProperties;
  onTitleClick?: (info: { key: string; domEvent: MouseEvent }) => void;
}

export interface MenuItemGroupType {
  type: "group";
  key?: string | number;
  label?: JSX.Element;
  children?: ItemType[];
  class?: string;
  style?: JSX.CSSProperties;
}

export interface MenuDividerType {
  type: "divider";
  key?: string | number;
  dashed?: boolean;
  class?: string;
  style?: JSX.CSSProperties;
}

export type ItemType = MenuItemType | SubMenuType | MenuItemGroupType | MenuDividerType;

export interface MenuProps extends SemanticProps<
  Exclude<MenuSlots, "subMenu" | "popup">,
  MenuProps,
  MenuNestedClasses,
  MenuNestedStyles
> {
  mode?: MenuMode;
  theme?: MenuTheme;
  items?: ItemType[];
  selectedKeys?: string[];
  defaultSelectedKeys?: string[];
  openKeys?: string[];
  defaultOpenKeys?: string[];
  selectable?: boolean;
  multiple?: boolean;
  inlineCollapsed?: boolean;
  inlineIndent?: number;
  triggerSubMenuAction?: "hover" | "click";
  expandIcon?: JSX.Element | ((props: { isOpen: boolean; isSubMenu?: boolean }) => JSX.Element);
  itemIcon?: JSX.Element | ((item: ItemType) => JSX.Element);
  labelRender?: (item: ItemType) => JSX.Element;
  iconRender?: (item: ItemType) => JSX.Element;
  extraRender?: (item: ItemType) => JSX.Element;
  popupRender?: (node: JSX.Element, info: { item: SubMenuType; keys: string[] }) => JSX.Element;
  overflowedIndicator?: JSX.Element;
  disabledOverflow?: boolean;
  forceSubMenuRender?: boolean;
  getPopupContainer?: (triggerNode?: HTMLElement) => HTMLElement;
  tooltip?: false | Record<string, any>;
  subMenuOpenDelay?: number;
  subMenuCloseDelay?: number;
  onClick?: (info: MenuInfo) => void;
  onSelect?: (info: SelectInfo) => void;
  onDeselect?: (info: SelectInfo) => void;
  onOpenChange?: (openKeys: string[]) => void;
  ref?: (api: MenuRef) => void;
  children?: JSX.Element;
}
