import type { Accessor, ParentProps } from "solid-js";
import type { JSX } from "@solidjs/web";
import type { SemanticProps } from "_utils/index";
import type { Breakpoint } from "_hooks/useBreakpoint";

export type SiderTheme = "light" | "dark";
export type CollapseType = "clickTrigger" | "responsive";

export interface SiderContextValue {
  siderCollapsed: Accessor<boolean>;
}

export interface BasicLayoutProps extends ParentProps, SemanticProps<"root", BasicLayoutProps> {
  hasSider?: boolean;
}

export interface SiderProps
  extends ParentProps, SemanticProps<"root" | "body" | "children" | "trigger", SiderProps> {
  collapsible?: boolean;
  collapsed?: boolean;
  defaultCollapsed?: boolean;
  onCollapse?: (collapsed: boolean, type: CollapseType) => void;
  width?: number | string;
  collapsedWidth?: number | string;
  breakpoint?: Breakpoint;
  onBreakpoint?: (broken: boolean) => void;
  reverseArrow?: boolean;
  trigger?: JSX.Element | null;
  zeroWidthTriggerStyle?: JSX.CSSProperties;
  theme?: SiderTheme;
}
