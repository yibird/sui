import type { ParentProps } from "solid-js";
import type { JSX } from "@solidjs/web";
import type { SemanticProps } from "_utils/index";

export type CollapseSlots = "root" | "item" | "header" | "title" | "icon" | "extra" | "body";
export type CollapseCollapsibleType = "header" | "icon" | "disabled";

export interface CollapseItemType {
  key: string | number;
  label?: JSX.Element;
  children?: JSX.Element;
  /** Antdv Next alias for children */
  content?: JSX.Element;
  extra?: JSX.Element;
  showArrow?: boolean;
  forceRender?: boolean;
  collapsible?: CollapseCollapsibleType;
  class?: string;
  style?: JSX.CSSProperties;
  classes?: Partial<Record<CollapseSlots, string>>;
  styles?: Partial<Record<CollapseSlots, JSX.CSSProperties>>;
}

export interface CollapseProps extends ParentProps, SemanticProps<CollapseSlots, CollapseProps> {
  items?: CollapseItemType[];
  activeKey?: string | number | Array<string | number>;
  defaultActiveKey?: string | number | Array<string | number>;
  accordion?: boolean;
  bordered?: boolean;
  ghost?: boolean;
  size?: "small" | "middle" | "medium" | "large";
  expandIcon?: (panelProps: {
    isActive: boolean;
    collapsible?: CollapseCollapsibleType;
  }) => JSX.Element;
  expandIconPosition?: "start" | "end";
  expandIconPlacement?: "start" | "end";
  collapsible?: CollapseCollapsibleType;
  destroyOnHidden?: boolean;
  /** Alias for destroyOnHidden (Antd v4/v5) */
  destroyInactivePanel?: boolean;
  labelRender?: (params: { item: CollapseItemType; index: number }) => JSX.Element;
  contentRender?: (params: { item: CollapseItemType; index: number }) => JSX.Element;
  onChange?: (keys: string | string[]) => void;
}

export interface CollapsePanelProps extends ParentProps, SemanticProps<"root", CollapsePanelProps> {
  key: string | number;
  header?: JSX.Element;
  label?: JSX.Element;
  content?: JSX.Element;
  extra?: JSX.Element;
  showArrow?: boolean;
  forceRender?: boolean;
  collapsible?: CollapseCollapsibleType;
}
