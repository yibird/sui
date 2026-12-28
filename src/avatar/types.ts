import type { ParentProps } from "solid-js";
import type { JSX } from "@solidjs/web";
import type { SemanticProps } from "_utils/index";
import type { Breakpoint } from "_hooks/useBreakpoint";

export type AvatarSlots = "root" | "image" | "string" | "icon";
export type AvatarSize =
  | number
  | "small"
  | "default"
  | "middle"
  | "medium"
  | "large"
  | Partial<Record<Breakpoint, number>>;
export type AvatarShape = "circle" | "square";

export interface AvatarProps extends ParentProps, SemanticProps<AvatarSlots, AvatarProps> {
  src?: string | JSX.Element;
  srcSet?: string;
  alt?: string;
  icon?: JSX.Element;
  size?: AvatarSize;
  shape?: AvatarShape;
  gap?: number;
  draggable?: boolean | "true" | "false";
  crossOrigin?: "" | "anonymous" | "use-credentials";
  onError?: () => boolean | void;
  onClick?: (e: MouseEvent) => void;
  "aria-label"?: string;
}

export interface AvatarGroupProps
  extends ParentProps, SemanticProps<"root" | "excess", AvatarGroupProps> {
  size?: AvatarSize;
  shape?: AvatarShape;
  /** Legacy Antd v4/v5 shorthand */
  maxCount?: number;
  maxStyle?: JSX.CSSProperties;
  maxPopoverTrigger?: "hover" | "click";
  max?: {
    count?: number;
    style?: JSX.CSSProperties;
    class?: string;
    popover?: {
      trigger?: "hover" | "click";
      placement?: "top" | "bottom" | "topLeft" | "topRight" | "bottomLeft" | "bottomRight";
      title?: JSX.Element;
      content?: JSX.Element;
      rootClass?: string;
    };
  };
}
