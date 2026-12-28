import { createMemo, isStatic, omit } from "solid-js";
import { dynamic, type JSX } from "@solidjs/web";
import { resolveSemantic, toPx } from "_utils/index";
import { useComponentConfig, useConfig } from "_hooks/useConfig";
import type { SizeType } from "../config-provider/types";
import type { FlexProps } from "./types";
import "./style/index.less";

const GAP_MAP: Record<SizeType, string> = {
  small: "8px",
  middle: "16px",
  medium: "16px",
  large: "24px",
};

export function Flex(props: FlexProps) {
  const config = useConfig();
  const cfgPart = useComponentConfig("flex");
  const semantic = resolveSemantic(cfgPart, () => props);
  const prefix = () => config().getPrefixCls("flex", props.prefixCls);

  const Tag = dynamic(() => props.component ?? "div", {
    static: isStatic(props, "component"),
  });

  const computedStyle = createMemo<JSX.CSSProperties>(() => {
    const s: JSX.CSSProperties = {};
    if (props.justify) s["justify-content"] = props.justify;
    if (props.align) s["align-items"] = props.align;
    if (props.flex !== undefined) s.flex = props.flex;
    if (props.wrap === true) s["flex-wrap"] = "wrap";
    else if (props.wrap === false) s["flex-wrap"] = "nowrap";
    else if (props.wrap) s["flex-wrap"] = props.wrap;
    if (props.gap !== undefined) {
      s.gap =
        typeof props.gap === "string" && props.gap in GAP_MAP
          ? GAP_MAP[props.gap as SizeType]
          : toPx(props.gap);
    }
    return s;
  });

  const isVertical = () =>
    props.orientation !== undefined
      ? props.orientation === "vertical"
      : (props.vertical ?? cfgPart()?.vertical);

  const rest = omit(
    props,
    "vertical",
    "orientation",
    "wrap",
    "justify",
    "align",
    "flex",
    "gap",
    "component",
    "class",
    "rootClass",
    "prefixCls",
    "style",
    "classes",
    "styles",
    "children"
  );

  return (
    <Tag
      {...rest}
      class={semantic.cls(
        "root",
        prefix(),
        isVertical() && `${prefix()}-vertical`,
        config().direction === "rtl" && `${prefix()}-rtl`
      )}
      style={semantic.sty("root", computedStyle())}
    >
      {props.children}
    </Tag>
  );
}

export default Flex;
