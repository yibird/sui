import { createMemo, omit, type ParentProps } from "solid-js";
import type { JSX } from "@solidjs/web";
import { resolveSemantic, type SemanticProps } from "_utils/index";
import { RESPONSIVE_ARRAY, useBreakpoint, type Breakpoint } from "_hooks/useBreakpoint";
import { useComponentConfig, useConfig } from "_hooks/useConfig";
import { GridContext } from "./context";
import "./style/index.less";

export type Gutter = number | Partial<Record<Breakpoint, number>>;
type AlignType = "top" | "middle" | "bottom" | "stretch";
type JustifyType = "start" | "end" | "center" | "space-around" | "space-between" | "space-evenly";

export interface RowProps
  extends
    ParentProps,
    SemanticProps<"root">,
    Omit<JSX.HTMLAttributes<HTMLDivElement>, "style" | "class" | "children"> {
  prefixCls?: string;
  gutter?: Gutter | [Gutter, Gutter];
  align?: AlignType | Partial<Record<Breakpoint, AlignType>>;
  justify?: JustifyType | Partial<Record<Breakpoint, JustifyType>>;
  wrap?: boolean;
}

function resolveResponsiveProp<T extends string>(
  val: T | Partial<Record<Breakpoint, T>> | undefined,
  screens: Partial<Record<Breakpoint, boolean>>
): T | undefined {
  if (!val) return undefined;
  if (typeof val === "string") return val;
  for (const bp of RESPONSIVE_ARRAY) {
    if (screens[bp] && val[bp] !== undefined) return val[bp];
  }
  return val.xs;
}

function resolveGutterValue(
  g: Gutter | undefined,
  screens: Partial<Record<Breakpoint, boolean>>
): number {
  if (typeof g === "number") return g;
  if (g && typeof g === "object") {
    for (const bp of RESPONSIVE_ARRAY) {
      if (screens[bp] && g[bp] !== undefined) {
        return g[bp] as number;
      }
    }
    if (g.xs !== undefined) {
      return g.xs;
    }
  }
  return 0;
}

export function Row(props: RowProps) {
  const config = useConfig();
  const cfgPart = useComponentConfig("grid");
  const semantic = resolveSemantic(cfgPart, () => props);
  const screens = useBreakpoint();
  const prefix = () => config().getPrefixCls("row", props.prefixCls);

  const gutterPair = createMemo<[number, number]>(() => {
    const g = props.gutter;
    if (Array.isArray(g)) {
      return [resolveGutterValue(g[0], screens()), resolveGutterValue(g[1], screens())];
    }
    return [resolveGutterValue(g, screens()), 0];
  });

  const rowStyle = createMemo<JSX.CSSProperties>(() => {
    const [gx, gy] = gutterPair();
    const s: JSX.CSSProperties = {};
    if (gx > 0) {
      s["margin-inline"] = `${-gx / 2}px`;
    }
    if (gy > 0) {
      s["row-gap"] = `${gy}px`;
    }
    return s;
  });

  const alignVal = () => resolveResponsiveProp(props.align, screens());
  const justifyVal = () => resolveResponsiveProp(props.justify, screens());

  const rest = omit(
    props,
    "prefixCls",
    "gutter",
    "align",
    "justify",
    "wrap",
    "class",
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
