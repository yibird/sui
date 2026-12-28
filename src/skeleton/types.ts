import type { ParentProps } from "solid-js";
import type { SemanticProps } from "_utils/index";

export type SkeletonSlots =
  | "root"
  | "content"
  | "header"
  | "section"
  | "avatar"
  | "title"
  | "paragraph";

export interface SkeletonAvatarProps extends SemanticProps<
  "root" | "content",
  SkeletonAvatarProps
> {
  active?: boolean;
  shape?: "circle" | "square";
  size?: "small" | "default" | "medium" | "large" | number;
}

export interface SkeletonTitleProps {
  width?: number | string;
}

export interface SkeletonParagraphProps {
  rows?: number;
  width?: number | string | Array<number | string>;
}

export interface SkeletonProps extends ParentProps, SemanticProps<SkeletonSlots, SkeletonProps> {
  active?: boolean;
  loading?: boolean;
  round?: boolean;
  avatar?: boolean | SkeletonAvatarProps;
  title?: boolean | SkeletonTitleProps;
  paragraph?: boolean | SkeletonParagraphProps;
}

export interface SkeletonButtonProps extends SemanticProps<
  "root" | "content",
  SkeletonButtonProps
> {
  active?: boolean;
  block?: boolean;
  size?: "small" | "default" | "medium" | "large";
  shape?: "default" | "circle" | "round" | "square";
}

export interface SkeletonInputProps extends SemanticProps<"root" | "content", SkeletonInputProps> {
  active?: boolean;
  block?: boolean;
  size?: "small" | "default" | "medium" | "large";
}

export interface SkeletonImageProps extends SemanticProps<"root" | "content", SkeletonImageProps> {
  active?: boolean;
}

export interface SkeletonNodeProps
  extends ParentProps, SemanticProps<"root" | "content", SkeletonNodeProps> {
  active?: boolean;
  fullSize?: boolean;
}
