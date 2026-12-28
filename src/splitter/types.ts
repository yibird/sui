import type { ParentProps } from "solid-js";
import type { JSX } from "@solidjs/web";
import type { SemanticProps } from "_utils/index";

export type SplitterSlots = "root" | "panel" | "bar" | "dragger";
export type SplitterSemanticName = "root" | "panel";
export type DraggerSemantic = "default" | "active";

export type CollapsibleConfig =
  | boolean
  | { start?: boolean; end?: boolean; showCollapsibleIcon?: boolean | "auto" };

export interface SplitterPanelProps extends ParentProps, SemanticProps<"root", SplitterPanelProps> {
  defaultSize?: number | string;
  size?: number | string;
  min?: number | string;
  max?: number | string;
  resizable?: boolean;
  collapsible?: CollapsibleConfig;
  destroyOnHidden?: boolean;
}

export interface SplitterDraggerSemanticClasses {
  default?: string;
  active?: string;
}

export interface SplitterDraggerSemanticStyles {
  default?: JSX.CSSProperties;
  active?: JSX.CSSProperties;
}

export interface SplitterProps
  extends
    ParentProps,
    SemanticProps<
      "root" | "panel" | "bar",
      SplitterProps,
      { dragger?: string | SplitterDraggerSemanticClasses },
      { dragger?: JSX.CSSProperties | SplitterDraggerSemanticStyles }
    > {
  layout?: "horizontal" | "vertical";
  /** Ant Design 6 alias for layout */
  orientation?: "horizontal" | "vertical";
  /** Ant Design 6 shorthand for vertical orientation */
  vertical?: boolean;
  lazy?: boolean;
  destroyOnHidden?: boolean;
  draggerIcon?: JSX.Element;
  collapsible?: {
    motion?: boolean;
    icon?: {
      start?: JSX.Element;
      end?: JSX.Element;
    };
    ariaLabel?: {
      start?: string;
      end?: string;
    };
  };
  collapsibleIcon?: {
    start?: JSX.Element;
    end?: JSX.Element;
  };
  showCollapsibleIcon?: boolean | "auto";
  onResizeStart?: (sizes: number[]) => void;
  onResize?: (sizes: number[]) => void;
  onResizeEnd?: (sizes: number[]) => void;
  onCollapse?: (collapsed: boolean[], sizes: number[]) => void;
  onDraggerDoubleClick?: (index: number) => void;
}
