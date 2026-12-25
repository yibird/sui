import { children as resolveChildren, omit, Show, type ParentProps } from "solid-js";
import type { JSX } from "@solidjs/web";
import { resolveSemantic, toPx, type SemanticProps } from "_utils/index";
import { useComponentConfig, useConfig } from "_hooks/useConfig";
import { normalizeSize, type SizeType } from "../config-provider/context";
import "./style/index.less";

export type DividerSlots = "root" | "rail" | "content";

export interface DividerProps extends ParentProps, SemanticProps<DividerSlots> {
  prefixCls?: string;
  type?: "horizontal" | "vertical";
  orientation?: "horizontal" | "vertical" | "left" | "right" | "center";
  /** Ant Design 6 shorthand for vertical orientation */
  vertical?: boolean;
  /** Title alignment (Ant Design 5/6) */
  titlePlacement?: "left" | "right" | "center" | "start" | "end";
  orientationMargin?: number | string;
  dashed?: boolean;
  variant?: "solid" | "dashed" | "dotted";
  plain?: boolean;
  size?: SizeType;
  id?: string;
  "aria-label"?: string;
}

export function Divider(props: DividerProps) {
  const config = useConfig();
  const cfgPart = useComponentConfig("divider");
  const semantic = resolveSemantic(cfgPart, () => props);
  const prefix = () => config().getPrefixCls("divider", props.prefixCls);

  const kids = resolveChildren(() => props.children);
  const layoutType = (): "horizontal" | "vertical" => {
    if (props.vertical) return "vertical";
    if (props.orientation === "vertical" || props.orientation === "horizontal") {
      return props.orientation;
    }
    return props.type ?? "horizontal";
  };
  const textPlacement = (): "left" | "right" | "center" => {
    const raw =
      props.titlePlacement ??
      (props.orientation === "left" ||
      props.orientation === "right" ||
      props.orientation === "center"
        ? props.orientation
        : undefined) ??
      "center";
    if (raw === "start") return "left";
    if (raw === "end") return "right";
    return raw;
  };
  const variant = () => (props.dashed ? "dashed" : (props.variant ?? "solid"));
  const size = () => (props.size ? normalizeSize(props.size) : "large");
  const hasChildren = () => {
    const c = kids();
    return c !== undefined && c !== null && c !== "" && c !== false;
  };

  const startRailStyle = (): JSX.CSSProperties | undefined => {
    if (textPlacement() === "left" && props.orientationMargin !== undefined) {
      return { flex: "0 0 0", width: 0 };
    }
    return undefined;
  };

  const endRailStyle = (): JSX.CSSProperties | undefined => {
    if (textPlacement() === "right" && props.orientationMargin !== undefined) {
      return { flex: "0 0 0", width: 0 };
    }
    return undefined;
  };

  const contentMarginStyle = (): JSX.CSSProperties | undefined => {
    if (props.orientationMargin === undefined) return undefined;
    const m = toPx(props.orientationMargin);
    if (textPlacement() === "left") {
      return { "margin-inline-start": m, "padding-inline-start": 0 };
    }
    if (textPlacement() === "right") {
      return { "margin-inline-end": m, "padding-inline-end": 0 };
    }
    return undefined;
  };

  const rest = omit(
    props,
    "prefixCls",
    "type",
    "orientation",
    "vertical",
    "titlePlacement",
    "orientationMargin",
    "dashed",
    "variant",
    "plain",
    "size",
    "class",
    "style",
    "classes",
    "styles",
    "children"
  );

  return (
    <div
      {...(rest as JSX.HTMLAttributes<HTMLDivElement>)}
      class={semantic.cls(
        "root",
        prefix(),
        `${prefix()}-${layoutType()}`,
        `${prefix()}-${variant()}`,
        `${prefix()}-size-${size()}`,
        hasChildren() && layoutType() === "horizontal" && `${prefix()}-with-text`,
        hasChildren() &&
          layoutType() === "horizontal" &&
          `${prefix()}-with-text-${textPlacement()}`,
        props.plain && `${prefix()}-plain`,
        config().direction === "rtl" && `${prefix()}-rtl`
      )}
      style={semantic.sty("root")}
      role="separator"
      aria-orientation={layoutType()}
    >
      <Show when={layoutType() === "horizontal" && hasChildren()}>
        <span
          class={semantic.cls("rail", `${prefix()}-rail`, `${prefix()}-rail-start`)}
          style={semantic.sty("rail", startRailStyle())}
          aria-hidden="true"
        />
        <span
          class={semantic.cls("content", `${prefix()}-inner-text`)}
          style={semantic.sty("content", contentMarginStyle())}
        >
          {kids()}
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
