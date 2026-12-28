import type { ParentProps } from "solid-js";
import type { JSX } from "@solidjs/web";
import type { SemanticProps } from "_utils/index";

export type EmptySlots = "root" | "image" | "description" | "footer";

export interface EmptyProps extends ParentProps, SemanticProps<EmptySlots, EmptyProps> {
  image?: JSX.Element;
  imageStyle?: JSX.CSSProperties;
  description?: JSX.Element | false | null;
}
