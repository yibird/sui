import { createMemo, isStatic, omit, type ParentProps } from "solid-js";
import { dynamic, type JSX, type ValidComponent } from "@solidjs/web";
import { resolveSemantic, toPx, type SemanticProps } from "_utils/index";
import { useComponentConfig, useConfig } from "_hooks/useConfig";
import type { SizeType } from "../config-provider/context";
import "./style/index.less";

export type FlexSlots = "root";

export interface FlexProps
  extends
    ParentProps,
    SemanticProps<FlexSlots>,
    Omit<JSX.HTMLAttributes<HTMLElement>, "style" | "class" | "children"> {
  prefixCls?: string;
  vertical?: boolean;
  /** Ant Design v6 orientation alias */
  orientation?: "horizontal" | "vertical";
  wrap?: boolean | "wrap" | "nowrap" | "wrap-reverse";
  justify?: JSX.CSSProperties["justify-content"];
  align?: JSX.CSSProperties["align-items"];
  flex?: JSX.CSSProperties["flex"];
  gap?: SizeType | number | string;
  component?: ValidComponent;
}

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

  const isVertical = () => props.vertical ?? props.orientation === "vertical";

  const rest = omit(
    props,
    "prefixCls",
    "vertical",
    "orientation",
    "wrap",
    "justify",
    "align",
    "flex",
    "gap",
    "component",
    "class",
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
