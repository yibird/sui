import { createMemo, type ParentProps } from "solid-js";
import type { JSX } from "@solidjs/web";
import { resolveSemantic, type SemanticProps } from "_utils/index";
import { RESPONSIVE_ARRAY, useBreakpoint, type Breakpoint } from "_hooks/useBreakpoint";
import { useComponentConfig, useConfig } from "_hooks/useConfig";
import { GridContext } from "./context";
import "./style/index.less";

export type Gutter = number | Partial<Record<Breakpoint, number>>;

export interface RowProps extends ParentProps, SemanticProps<"root"> {
  prefixCls?: string;
  gutter?: Gutter | [Gutter, Gutter];
  align?: "top" | "middle" | "bottom" | "stretch";
  justify?: "start" | "end" | "center" | "space-around" | "space-between" | "space-evenly";
  wrap?: boolean;
}

function resolveGutterValue(g: Gutter | undefined, screens: Partial<Record<Breakpoint, boolean>>): number {
  if (typeof g === "number") return g;
  if (g && typeof g === "object") {
    for (const bp of RESPONSIVE_ARRAY) {
      if (screens[bp] && g[bp] !== undefined) {
        return g[bp] as number;
      }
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

  return (
    <GridContext value={() => ({ gutter: gutterPair() })}>
      <div
        class={semantic.cls(
          "root",
          prefix(),
          props.align && `${prefix()}-${props.align}`,
          props.justify && `${prefix()}-${props.justify}`,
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
