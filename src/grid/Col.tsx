import { createMemo, omit, useContext } from "solid-js";
import type { JSX } from "@solidjs/web";
import { isNumber, resolveSemantic } from "_utils/index";
import { useBreakpoint, type Breakpoint } from "_hooks/useBreakpoint";
import { useConfig } from "_hooks/useConfig";
import { GridContext } from "./context";
import type { ColProps, ColSize } from "./types";
import "./style/index.less";

const ASC_BREAKPOINTS: Breakpoint[] = ["sm", "md", "lg", "xl", "xxl", "xxxl"];
const FLEX_UNIT_RE = /^\d+(\.\d+)?(px|em|rem|%|vw|vh|dvw|dvh|svw|svh|ch)$/;

function parseFlex(flex: string | number | undefined): string | undefined {
  if (flex === undefined) return undefined;
  if (isNumber(flex)) return `${flex} ${flex} auto`;
  const trimmed = flex.trim();
  if (FLEX_UNIT_RE.test(trimmed) || trimmed.startsWith("calc(")) {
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
  const hasResponsive = () =>
    props.xs !== undefined ||
    props.sm !== undefined ||
    props.md !== undefined ||
    props.lg !== undefined ||
    props.xl !== undefined ||
    props.xxl !== undefined ||
    props.xxxl !== undefined;
  const screens = useBreakpoint(hasResponsive);
  const prefix = () => config().getPrefixCls("col", props.prefixCls);

  const resolvedSize = createMemo<ColSize>(() => {
    let span = props.span;
    let offset = props.offset;
    let order = props.order;
    let pull = props.pull;
    let push = props.push;
    let flex = props.flex;

    if (!hasResponsive()) {
      return { span, offset, order, pull, push, flex };
    }

    const currentScreens = screens();
    const applyColSize = (bpVal: number | ColSize | undefined) => {
      if (bpVal === undefined) return;
      if (isNumber(bpVal)) {
        span = bpVal;
      } else {
        if (bpVal.span !== undefined) span = bpVal.span;
        if (bpVal.offset !== undefined) offset = bpVal.offset;
        if (bpVal.order !== undefined) order = bpVal.order;
        if (bpVal.pull !== undefined) pull = bpVal.pull;
        if (bpVal.push !== undefined) push = bpVal.push;
        if (bpVal.flex !== undefined) flex = bpVal.flex;
      }
    };
    // Mobile-first fallback: apply xs first, then override with matching sm..xxxl
    applyColSize(props.xs);
    for (let i = 0; i < ASC_BREAKPOINTS.length; i++) {
      const bp = ASC_BREAKPOINTS[i];
      if (!currentScreens[bp]) continue;
      applyColSize(props[bp]);
    }

    return { span, offset, order, pull, push, flex };
  });

  const colStyle = createMemo<JSX.CSSProperties>(() => {
    const [gx] = grid().gutter;
    const sz = resolvedSize();
    const s: JSX.CSSProperties = {};

    if (isNumber(gx) ? gx > 0 : Boolean(gx && gx !== "0" && gx !== "0px")) {
      s["padding-inline"] = isNumber(gx) ? `${gx / 2}px` : `calc(${gx} / 2)`;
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
    "xxxl",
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
        resolvedSize().span !== undefined && `${prefix()}-${resolvedSize().span}`
      )}
      style={semantic.sty("root", colStyle())}
    >
      {props.children}
    </div>
  );
}

export default Col;
