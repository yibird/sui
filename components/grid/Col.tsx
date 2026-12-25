import { createMemo, useContext, type ParentProps } from "solid-js";
import type { JSX } from "@solidjs/web";
import { resolveSemantic, type SemanticProps } from "_utils/index";
import { RESPONSIVE_ARRAY, useBreakpoint, type Breakpoint } from "_hooks/useBreakpoint";
import { useComponentConfig, useConfig } from "_hooks/useConfig";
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

export interface ColProps extends ParentProps, SemanticProps<"root"> {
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
  if (/^\d+(\.\d+)?(px|em|rem|%|vw|vh)$/.test(flex)) return `0 0 ${flex}`;
  return flex;
}

export function Col(props: ColProps) {
  const config = useConfig();
  const cfgPart = useComponentConfig("grid");
  const semantic = resolveSemantic(cfgPart, () => props);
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
    // Apply responsive breakpoints from smallest matching up to largest matching
    const asc: Breakpoint[] = [...RESPONSIVE_ARRAY].reverse();
    for (const bp of asc) {
      if (!currentScreens[bp]) continue;
      const bpVal = props[bp];
      if (bpVal === undefined) continue;
      if (typeof bpVal === "number") {
        span = bpVal;
      } else {
        if (bpVal.span !== undefined) span = bpVal.span;
        if (bpVal.offset !== undefined) offset = bpVal.offset;
        if (bpVal.order !== undefined) order = bpVal.order;
        if (bpVal.pull !== undefined) pull = bpVal.pull;
        if (bpVal.push !== undefined) push = bpVal.push;
        if (bpVal.flex !== undefined) flex = bpVal.flex;
      }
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
    if (sz.push) {
      s["inset-inline-start"] = `${(sz.push / 24) * 100}%`;
    }
    if (sz.pull) {
      s["inset-inline-end"] = `${(sz.pull / 24) * 100}%`;
    }
    if (sz.flex !== undefined) {
      s.flex = parseFlex(sz.flex);
    }
    return s;
  });

  return (
    <div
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
