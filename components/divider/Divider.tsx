import { Show, type ParentProps } from "solid-js";
import type { JSX } from "@solidjs/web";
import { resolveSemantic, toPx, type SemanticProps } from "_utils/index";
import { useComponentConfig, useConfig } from "_hooks/useConfig";
import "./style/index.less";

export type DividerSlots = "root" | "rail" | "content";

export interface DividerProps extends ParentProps, SemanticProps<DividerSlots> {
  prefixCls?: string;
  type?: "horizontal" | "vertical";
  orientation?: "left" | "right" | "center";
  /** Alias for orientation (Ant Design 5/6) */
  titlePlacement?: "left" | "right" | "center" | "start" | "end";
  orientationMargin?: number | string;
  dashed?: boolean;
  variant?: "solid" | "dashed" | "dotted";
  plain?: boolean;
  size?: "small" | "middle" | "large";
}

export function Divider(props: DividerProps) {
  const config = useConfig();
  const cfgPart = useComponentConfig("divider");
  const semantic = resolveSemantic(cfgPart, () => props);
  const prefix = () => config().getPrefixCls("divider", props.prefixCls);

  const type = () => props.type ?? "horizontal";
  const orientation = () => {
    const raw = props.titlePlacement ?? props.orientation ?? "center";
    if (raw === "start") return "left";
    if (raw === "end") return "right";
    return raw;
  };
  const variant = () => (props.dashed ? "dashed" : props.variant ?? "solid");
  const size = () => props.size ?? "large";
  const hasChildren = () =>
    props.children !== undefined && props.children !== null && props.children !== "";

  const startRailStyle = (): JSX.CSSProperties | undefined => {
    if (orientation() === "left" && props.orientationMargin !== undefined) {
      return { flex: "0 0 0", width: 0 };
    }
    return undefined;
  };

  const endRailStyle = (): JSX.CSSProperties | undefined => {
    if (orientation() === "right" && props.orientationMargin !== undefined) {
      return { flex: "0 0 0", width: 0 };
    }
    return undefined;
  };

  const contentMarginStyle = (): JSX.CSSProperties | undefined => {
    if (props.orientationMargin === undefined) return undefined;
    const m = toPx(props.orientationMargin);
    if (orientation() === "left") return { "margin-inline-start": m };
    if (orientation() === "right") return { "margin-inline-end": m };
    return undefined;
  };

  return (
    <div
      class={semantic.cls(
        "root",
        prefix(),
        `${prefix()}-${type()}`,
        `${prefix()}-${variant()}`,
        `${prefix()}-size-${size()}`,
        hasChildren() && type() === "horizontal" && `${prefix()}-with-text`,
        hasChildren() && type() === "horizontal" && `${prefix()}-with-text-${orientation()}`,
        props.plain && `${prefix()}-plain`,
        config().direction === "rtl" && `${prefix()}-rtl`
      )}
      style={semantic.sty("root")}
      role="separator"
      aria-orientation={type()}
    >
      <Show when={type() === "horizontal" && hasChildren()}>
        <span
          class={semantic.cls("rail", `${prefix()}-rail`, `${prefix()}-rail-start`)}
          style={semantic.sty("rail", startRailStyle())}
          aria-hidden="true"
        />
        <span
          class={semantic.cls("content", `${prefix()}-inner-text`)}
          style={semantic.sty("content", contentMarginStyle())}
        >
          {props.children}
        </span>
        <span
          class={semantic.cls("rail", `${prefix()}-rail`, `${prefix()}-rail-end`)}
          style={semantic.sty("rail", endRailStyle())}
          aria-hidden="true"
        />
      </Show>
    </div>
  );
}

export default Divider;
