import type { ParentProps } from "solid-js";
import type { JSX } from "@solidjs/web";
import type { SemanticProps } from "_utils/index";
import type { NormalizedSizeType, SizeType } from "../config-provider/types";

export type TabsSlots = "root" | "header" | "item" | "remove" | "indicator" | "body" | "content";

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

export interface TabsMoreProps {
  icon?: JSX.Element;
  trigger?: "hover" | "click";
  popupRender?: (
    menu: JSX.Element,
    info: { restTabs: TabItemType[]; onClose: () => void }
  ) => JSX.Element;
  overlayClassName?: string;
  overlayStyle?: JSX.CSSProperties;
}

export interface TabsRef {
  nativeElement: HTMLDivElement | null;
}

export interface TabsProps extends SemanticProps<
  TabsSlots,
  TabsProps,
  { popup?: string | { root?: string } },
  { popup?: JSX.CSSProperties | { root?: JSX.CSSProperties } }
> {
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
  more?: TabsMoreProps;
  scrollPosition?: "auto" | "start" | "center" | "end" | number;
  indicator?: {
    size?: number | ((origin: number) => number);
    align?: "start" | "center" | "end";
  };
  indicatorSize?: number | ((origin: number) => number);
  tabBarExtraContent?: JSX.Element | { left?: JSX.Element; right?: JSX.Element };
  tabBarGutter?: number;
  tabBarStyle?: JSX.CSSProperties;
  renderTabBar?: (props: TabBarRenderProps, DefaultTabBar: () => JSX.Element) => JSX.Element;
  labelRender?: (args: { item: TabItemType; index: number }) => JSX.Element;
  contentRender?: (args: { item: TabItemType; index: number }) => JSX.Element;
  onChange?: (activeKey: string) => void;
  onEdit?: (targetKey: string | MouseEvent | KeyboardEvent, action: "add" | "remove") => void;
  onTabClick?: (key: string, e: MouseEvent | KeyboardEvent) => void;
  onTabScroll?: (info: { direction: "left" | "right" | "top" | "bottom" }) => void;
  ref?: (api: TabsRef) => void;
  children?: JSX.Element;
}

export interface TabPaneProps extends ParentProps, SemanticProps<"root", TabPaneProps> {
  key: string;
  tab?: JSX.Element;
  icon?: JSX.Element;
  disabled?: boolean;
  closable?: boolean;
  closeIcon?: JSX.Element;
  forceRender?: boolean;
  destroyOnHidden?: boolean;
}
