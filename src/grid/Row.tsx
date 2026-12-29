import { createMemo, omit } from "solid-js";
import type { JSX } from "@solidjs/web";
import { isNumber, isObject, isString, resolveSemantic } from "_utils/index";
import { RESPONSIVE_ARRAY, useBreakpoint, type Breakpoint } from "_hooks/useBreakpoint";
import { useComponentConfig, useConfig } from "_hooks/useConfig";
import { GridContext } from "./context";
import type { Gutter, RowProps } from "./types";
import "./style/index.less";

function resolveResponsiveProp<T extends string>(
  val: T | Partial<Record<Breakpoint, T>> | undefined,
  screens: Partial<Record<Breakpoint, boolean>>
): T | undefined {
  if (!val) return undefined;
  if (isString(val)) return val;
  for (const bp of RESPONSIVE_ARRAY) {
    if (screens[bp] && val[bp] !== undefined) return val[bp];
  }
  return val.xs;
}

function resolveGutterValue(
  g: Gutter | undefined,
  screens: Partial<Record<Breakpoint, boolean>>
): number | string {
  if (isNumber(g) || isString(g)) return g;
  if (isObject(g)) {
    for (const bp of RESPONSIVE_ARRAY) {
      if (screens[bp] && g[bp] !== undefined) {
        return g[bp] as number | string;
      }
    }
    if (g.xs !== undefined) {
      return g.xs;
    }
  }
  return 0;
}

function isPositiveGutter(g: number | string): boolean {
  if (isNumber(g)) return g > 0;
  const trimmed = g.trim();
  return Boolean(trimmed) && trimmed !== "0" && trimmed !== "0px";
}

export function Row(props: RowProps) {
  const config = useConfig();
  const cfgPart = useComponentConfig("grid");
  const semantic = resolveSemantic(cfgPart, () => props);
  const hasResponsive = () =>
    isObject(props.align) ||
    isObject(props.justify) ||
    (Array.isArray(props.gutter)
      ? isObject(props.gutter[0]) || isObject(props.gutter[1])
      : isObject(props.gutter));
  const screens = useBreakpoint(hasResponsive);
  const prefix = () => config().getPrefixCls("row", props.prefixCls);

  const gutterPair = createMemo<[number | string, number | string]>(() => {
    const g = props.gutter;
    if (Array.isArray(g)) {
      return [resolveGutterValue(g[0], screens()), resolveGutterValue(g[1], screens())];
    }
    return [resolveGutterValue(g, screens()), 0];
  });

  const rowStyle = createMemo<JSX.CSSProperties>(() => {
    const [gx, gy] = gutterPair();
    const s: JSX.CSSProperties = {};
    if (isPositiveGutter(gx)) {
      s["margin-inline"] = isNumber(gx) ? `${-gx / 2}px` : `calc(${gx} / -2)`;
    }
    if (isPositiveGutter(gy)) {
      s["row-gap"] = isNumber(gy) ? `${gy}px` : gy;
    }
    return s;
  });

  const alignVal = () => resolveResponsiveProp(props.align, screens());
  const justifyVal = () => resolveResponsiveProp(props.justify, screens());

  const rest = omit(
    props,
    "gutter",
    "align",
    "justify",
    "wrap",
    "class",
    "rootClass",
    "prefixCls",
    "style",
    "classes",
    "styles",
    "children"
  );

  return (
    <GridContext value={() => ({ gutter: gutterPair() })}>
      <div
        {...(rest as JSX.HTMLAttributes<HTMLDivElement>)}
        class={semantic.cls(
          "root",
          prefix(),
          alignVal() && `${prefix()}-${alignVal()}`,
          justifyVal() && `${prefix()}-${justifyVal()}`,
          props.wrap === false && `${prefix()}-no-wrap`,
          config().direction === "rtl" && `${prefix()}-rtl`
        )}
        style={semantic.sty("root", rowStyle())}
      >
        {props.children}
      </div>
    </GridContext>
  );
}

export default Row;
