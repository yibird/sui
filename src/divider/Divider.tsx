import { children as resolveChildren, omit, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import { resolveSemantic, toPx } from "_utils/index";
import { useComponentConfig, useConfig } from "_hooks/useConfig";
import { normalizeSize } from "../config-provider/context";
import type { DividerProps } from "./types";
import "./style/index.less";

export function Divider(props: DividerProps) {
  const config = useConfig();
  const cfgPart = useComponentConfig("divider");
  const semantic = resolveSemantic(cfgPart, () => props);
  const prefix = () => config().getPrefixCls("divider", props.prefixCls);

  const kids = resolveChildren(() => props.children);
  const layoutType = (): "horizontal" | "vertical" => {
    if (props.orientation === "vertical" || props.orientation === "horizontal") {
      return props.orientation;
    }
    if (props.vertical) return "vertical";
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
  const variant = () =>
    props.dashed ? "dashed" : (props.variant ?? cfgPart()?.variant ?? "solid");
  const size = () =>
    props.size ? normalizeSize(props.size) : layoutType() === "vertical" ? "middle" : "large";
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
    "rootClass",
    "prefixCls",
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
        !hasChildren() && `${prefix()}-rail`,
        !hasChildren() && semantic.cls("rail"),
        config().direction === "rtl" && `${prefix()}-rtl`
      )}
      style={semantic.sty("root", !hasChildren() ? semantic.sty("rail") : undefined)}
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
