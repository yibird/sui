import { createContext, type Accessor } from "solid-js";
import type { JSX } from "@solidjs/web";
import type { ItemType, MenuInfo, MenuMode, MenuTheme, SubMenuType } from "./types";

export interface MenuContextValue {
  prefixCls: string;
  mode: MenuMode;
  theme: MenuTheme;
  isRtl?: boolean;
  inPopup?: boolean;
  depth?: number;
  inSubMenu?: boolean;
  selectedKeys: string[];
  selectedKeySet: ReadonlySet<string>;
  openKeys: string[];
  openKeySet: ReadonlySet<string>;
  inlineCollapsed: boolean;
  inlineIndent: number;
  selectable: boolean;
  triggerSubMenuAction: "hover" | "click";
  subMenuOpenDelay: number;
  subMenuCloseDelay: number;
  forceSubMenuRender?: boolean;
  tooltip?: false | Record<string, any>;
  getPopupContainer?: (triggerNode?: HTMLElement) => HTMLElement;
  expandIcon?: JSX.Element | ((props: { isOpen: boolean; isSubMenu?: boolean }) => JSX.Element);
  itemIcon?: JSX.Element | ((item: ItemType) => JSX.Element);
  labelRender?: (item: ItemType) => JSX.Element;
  iconRender?: (item: ItemType) => JSX.Element;
  extraRender?: (item: ItemType) => JSX.Element;
  popupRender?: (node: JSX.Element, info: { item: SubMenuType; keys: string[] }) => JSX.Element;
  listCls: (extra?: string | false) => string;
  listStyle: (extra?: JSX.CSSProperties) => JSX.CSSProperties | undefined;
  itemCls: (extra?: string | false, inSub?: boolean) => string;
  itemStyle: (extra?: JSX.CSSProperties, inSub?: boolean) => JSX.CSSProperties | undefined;
  itemIconCls: (inSub?: boolean) => string;
  itemIconStyle: (inSub?: boolean) => JSX.CSSProperties | undefined;
  itemContentCls: (inSub?: boolean) => string;
  itemContentStyle: (inSub?: boolean) => JSX.CSSProperties | undefined;
  itemTitleCls: (extra?: string | false, inSub?: boolean) => string;
  itemTitleStyle: (extra?: JSX.CSSProperties, inSub?: boolean) => JSX.CSSProperties | undefined;
  subMenuCls: (extra?: string | false) => string;
  subMenuStyle: (extra?: JSX.CSSProperties) => JSX.CSSProperties | undefined;
  subMenuListCls: (extra?: string | false) => string;
  subMenuListStyle: (extra?: JSX.CSSProperties) => JSX.CSSProperties | undefined;
  popupCls: () => string;
  popupStyle: () => JSX.CSSProperties | undefined;
  onItemClick: (info: MenuInfo, itemClick?: (info: MenuInfo) => void) => void;
  onToggleOpen: (key: string, force?: boolean) => void;
}

export interface MenuOverrideContextValue {
  prefixCls?: string;
  mode?: MenuMode;
  selectable?: boolean;
  onClick?: (info: MenuInfo) => void;
}

export const MenuContext = createContext<Accessor<MenuContextValue> | null>(null);
export const MenuOverrideContext = createContext<Accessor<MenuOverrideContextValue> | null>(null);
