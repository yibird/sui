import type { JSX } from "@solidjs/web";

export interface IconProps {
  size?: number | string;
  strokeWidth?: number;
  class?: string;
  style?: JSX.CSSProperties;
}

export const baseProps = (props: IconProps) => ({
  width: props.size ?? "1em",
  height: props.size ?? "1em",
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  "stroke-width": props.strokeWidth ?? 2,
  "stroke-linecap": "round" as const,
  "stroke-linejoin": "round" as const,
  "aria-hidden": "true" as const,
  class: props.class,
  style: props.style,
});

export const filledProps = (props: IconProps) => ({
  width: props.size ?? "1em",
  height: props.size ?? "1em",
  viewBox: "64 64 896 896",
  fill: "currentColor",
  "aria-hidden": "true" as const,
  class: props.class,
  style: props.style,
});
