import { createMemo, omit, useContext, type ParentProps } from "solid-js";
import type { JSX } from "@solidjs/web";
import { resolveSemantic, type SemanticProps } from "_utils/index";
import { useBreakpoint, type Breakpoint } from "_hooks/useBreakpoint";
import { useConfig } from "_hooks/useConfig";
import { GridContext } from "./context";
import "./style/index.less";

export interface ColSize {
  span?: number;
  offset?: number;
  order?: number;
  pull?: number;
  push?: number;
  flex?: string | number;
}

export interface ColProps
  extends
    ParentProps,
    SemanticProps<"root">,
    Omit<JSX.HTMLAttributes<HTMLDivElement>, "style" | "class" | "children"> {
  prefixCls?: string;
  span?: number;
  offset?: number;
  order?: number;
  pull?: number;
  push?: number;
  flex?: string | number;
  xs?: number | ColSize;
  sm?: number | ColSize;
  md?: number | ColSize;
  lg?: number | ColSize;
  xl?: number | ColSize;
  xxl?: number | ColSize;
}

function parseFlex(flex: string | number | undefined): string | undefined {
  if (flex === undefined) return undefined;
  if (typeof flex === "number") return `${flex} ${flex} auto`;
  const trimmed = flex.trim();
  if (
    /^\d+(\.\d+)?(px|em|rem|%|vw|vh|dvw|dvh|svw|svh|ch)$/.test(trimmed) ||
    trimmed.startsWith("calc(")
  ) {
    return `0 0 ${trimmed}`;
  }
  return trimmed;
}

export function Col(props: ColProps) {
  const config = useConfig();
  const semantic = resolveSemantic(
    () => undefined,
    () => props
  );
  const grid = useContext(GridContext);
  const screens = useBreakpoint();
  const prefix = () => config().getPrefixCls("col", props.prefixCls);

  const resolvedSize = createMemo<ColSize>(() => {
    let span = props.span;
    let offset = props.offset;
    let order = props.order;
    let pull = props.pull;
    let push = props.push;
    let flex = props.flex;

    const currentScreens = screens();
    const applyColSize = (bpVal: number | ColSize | undefined) => {
      if (bpVal === undefined) return;
      if (typeof bpVal === "number") {
        span = bpVal;
        offset = props.offset;
        order = props.order;
        pull = props.pull;
        push = props.push;
        flex = props.flex;
      } else {
        span = bpVal.span !== undefined ? bpVal.span : span;
        offset = bpVal.offset !== undefined ? bpVal.offset : props.offset;
        order = bpVal.order !== undefined ? bpVal.order : props.order;
        pull = bpVal.pull !== undefined ? bpVal.pull : props.pull;
        push = bpVal.push !== undefined ? bpVal.push : props.push;
        flex = bpVal.flex !== undefined ? bpVal.flex : props.flex;
      }
    };
    // Mobile-first fallback: apply xs first, then override with matching sm..xxl
    applyColSize(props.xs);
    const asc: Breakpoint[] = ["sm", "md", "lg", "xl", "xxl"];
    for (const bp of asc) {
      if (!currentScreens[bp]) continue;
      applyColSize(props[bp]);
    }

    return { span, offset, order, pull, push, flex };
  });

  const colStyle = createMemo<JSX.CSSProperties>(() => {
    const [gx] = grid().gutter;
    const sz = resolvedSize();
    const s: JSX.CSSProperties = {};

    if (gx > 0) {
      s["padding-inline"] = `${gx / 2}px`;
    }
    if (sz.span !== undefined) {
      if (sz.span === 0) {
        s.display = "none";
      } else {
        const pct = `${(sz.span / 24) * 100}%`;
        s.flex = `0 0 ${pct}`;
        s["max-width"] = pct;
      }
    }
    if (sz.offset) {
      s["margin-inline-start"] = `${(sz.offset / 24) * 100}%`;
    }
    if (sz.order !== undefined) {
      s.order = sz.order;
    }
    if (sz.push || sz.pull) {
      const net = (sz.push ?? 0) - (sz.pull ?? 0);
      if (net > 0) s["inset-inline-start"] = `${(net / 24) * 100}%`;
      else if (net < 0) s["inset-inline-end"] = `${(-net / 24) * 100}%`;
    }
    if (sz.flex !== undefined) {
      s.flex = parseFlex(sz.flex);
      s["max-width"] = "none";
    }
    return s;
  });

  const rest = omit(
    props,
    "prefixCls",
    "span",
    "offset",
    "order",
    "pull",
    "push",
    "flex",
    "xs",
    "sm",
    "md",
    "lg",
    "xl",
    "xxl",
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
        resolvedSize().span !== undefined && `${prefix()}-${resolvedSize().span}`
      )}
      style={semantic.sty("root", colStyle())}
    >
      {props.children}
    </div>
  );
}

export default Col;
