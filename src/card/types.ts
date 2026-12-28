import type { ParentProps } from "solid-js";
import type { JSX } from "@solidjs/web";
import type { SemanticProps } from "_utils/index";

export type CardSlots =
  | "root"
  | "header"
  | "title"
  | "extra"
  | "cover"
  | "body"
  | "actions"
  | "tabs";

export interface CardTabListType {
  key: string;
  label?: JSX.Element;
  /** @deprecated Please use `label` instead */
  tab?: JSX.Element;
  disabled?: boolean;
}

export type CardTabBarExtraContent = JSX.Element | { left?: JSX.Element; right?: JSX.Element };

export type CardSize = "default" | "medium" | "middle" | "small";

export interface CardProps extends ParentProps, SemanticProps<CardSlots, CardProps> {
  id?: string;
  title?: JSX.Element;
  extra?: JSX.Element;
  cover?: JSX.Element;
  actions?: JSX.Element[];
  size?: CardSize;
  variant?: "outlined" | "borderless";
  bordered?: boolean;
  /** @deprecated Please use `styles.header` instead */
  headStyle?: JSX.CSSProperties;
  /** @deprecated Please use `styles.body` instead */
  bodyStyle?: JSX.CSSProperties;
  hoverable?: boolean;
  loading?: boolean;
  type?: "inner";
  tabList?: CardTabListType[];
  tabProps?: Record<string, any>;
  activeTabKey?: string;
  defaultActiveTabKey?: string;
  tabBarExtraContent?: CardTabBarExtraContent;
  onTabChange?: (key: string) => void;
}

export interface CardMetaProps extends SemanticProps<
  "root" | "avatar" | "section" | "detail" | "title" | "description",
  CardMetaProps
> {
  avatar?: JSX.Element;
  title?: JSX.Element;
  description?: JSX.Element;
}

export interface CardGridProps extends ParentProps, SemanticProps<"root", CardGridProps> {
  hoverable?: boolean;
}
