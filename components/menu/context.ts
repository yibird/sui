import { createContext, type Accessor } from "solid-js";
import type { JSX } from "@solidjs/web";
import type { MenuInfo, MenuMode, MenuTheme } from "./types";

export interface MenuContextValue {
  prefixCls: string;
  mode: MenuMode;
  theme: MenuTheme;
  selectedKeys: string[];
  openKeys: string[];
  inlineCollapsed: boolean;
  inlineIndent: number;
  selectable: boolean;
  triggerSubMenuAction: "hover" | "click";
  subMenuOpenDelay: number;
  subMenuCloseDelay: number;
  expandIcon?: JSX.Element | ((props: { isOpen: boolean }) => JSX.Element);
  itemCls: (extra?: string | false) => string;
  itemStyle: (extra?: JSX.CSSProperties) => JSX.CSSProperties | undefined;
  itemIconCls: () => string;
  itemIconStyle: () => JSX.CSSProperties | undefined;
  itemContentCls: () => string;
  itemContentStyle: () => JSX.CSSProperties | undefined;
  itemTitleCls: (extra?: string | false) => string;
  itemTitleStyle: (extra?: JSX.CSSProperties) => JSX.CSSProperties | undefined;
  subMenuCls: (extra?: string | false) => string;
  subMenuStyle: (extra?: JSX.CSSProperties) => JSX.CSSProperties | undefined;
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
