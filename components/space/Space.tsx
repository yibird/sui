import { children, createMemo, For, Show, type ParentProps } from "solid-js";
import type { JSX } from "@solidjs/web";
import { cx, mergeStyle, resolveSemantic, toPx, type SemanticProps } from "_utils/index";
import { useComponentConfig, useConfig } from "_hooks/useConfig";
import { normalizeSize, type SizeType } from "../config-provider/context";
import { SpaceCompactContext } from "./context";
import "./style/index.less";

export type SpaceSlots = "root" | "item" | "separator";
export type SpaceSize = SizeType | number;

export interface SpaceProps extends ParentProps, SemanticProps<SpaceSlots> {
  prefixCls?: string;
  align?: "start" | "end" | "center" | "baseline" | "stretch";
  direction?: "horizontal" | "vertical";
  /** Ant Design 6 alias for direction */
  orientation?: "horizontal" | "vertical";
  /** Ant Design 6 shorthand for vertical orientation */
  vertical?: boolean;
  size?: SpaceSize | [SpaceSize, SpaceSize];
  split?: JSX.Element;
  wrap?: boolean;
}

export interface SpaceCompactProps extends ParentProps, SemanticProps<"root"> {
  prefixCls?: string;
  block?: boolean;
  direction?: "horizontal" | "vertical";
  /** Ant Design 6 alias for direction */
  orientation?: "horizontal" | "vertical";
  /** Ant Design 6 shorthand for vertical orientation */
  vertical?: boolean;
  size?: SizeType;
}

const SIZE_MAP: Record<SizeType, number> = {
  small: 8,
  middle: 16,
  medium: 16,
  large: 24,
};

function resolveGap(s: SpaceSize | undefined): string {
  if (typeof s === "number") return `${s}px`;
  if (s && s in SIZE_MAP) return `${SIZE_MAP[s]}px`;
  return `${SIZE_MAP.small}px`;
}

function SpaceBase(props: SpaceProps) {
  const config = useConfig();
  const cfgPart = useComponentConfig("space");
  const semantic = resolveSemantic(cfgPart, () => props);
  const prefix = () => config().getPrefixCls("space", props.prefixCls);

  const resolvedChildren = children(() => props.children);
  const childList = createMemo(() =>
    resolvedChildren
      .toArray()
      .filter(
        (item) =>
          item !== null && item !== undefined && item !== false && item !== true && item !== ""
      )
  );

  const gapStyle = createMemo<JSX.CSSProperties>(() => {
    const s = props.size ?? "small";
    if (Array.isArray(s)) {
      return {
        "column-gap": resolveGap(s[0]),
        "row-gap": resolveGap(s[1]),
      };
    }
    const g = resolveGap(s);
    return { gap: g };
  });

  const dir = () =>
    props.vertical ? "vertical" : (props.orientation ?? props.direction ?? "horizontal");
  const align = () => props.align ?? (dir() === "horizontal" ? "center" : undefined);

  return (
    <div
      class={semantic.cls(
        "root",
        prefix(),
        `${prefix()}-${dir()}`,
        align() && `${prefix()}-align-${align()}`,
        props.wrap && `${prefix()}-wrap`,
        config().direction === "rtl" && `${prefix()}-rtl`
      )}
      style={semantic.sty("root", gapStyle())}
    >
      <For each={childList()}>
        {(child, index) => (
          <>
            <div class={semantic.cls("item", `${prefix()}-item`)} style={semantic.sty("item")}>
              {child}
            </div>
            <Show when={props.split !== undefined && index() < childList().length - 1}>
              <span
                class={semantic.cls("separator", `${prefix()}-item-split`)}
                style={semantic.sty("separator")}
                aria-hidden="true"
              >
                {props.split}
              </span>
            </Show>
          </>
        )}
      </For>
    </div>
  );
}

function Compact(props: SpaceCompactProps) {
  const config = useConfig();
  const prefix = () => config().getPrefixCls("space-compact", props.prefixCls);
  const direction = () =>
    props.vertical ? "vertical" : (props.orientation ?? props.direction ?? "horizontal");

  const ctxValue = createMemo(() => ({
    isCompact: true,
    compactSize: props.size ? normalizeSize(props.size) : config().componentSize,
    compactDirection: direction(),
  }));

  return (
    <SpaceCompactContext value={ctxValue}>
      <div
        class={cx(
          prefix(),
          direction() === "vertical" && `${prefix()}-vertical`,
          props.block && `${prefix()}-block`,
          props.class,
          props.classes?.root
        )}
        style={mergeStyle(props.style, props.styles?.root)}
        role="group"
      >
        {props.children}
      </div>
    </SpaceCompactContext>
  );
}

export const Space = Object.assign(SpaceBase, { Compact });
export { Compact as SpaceCompact };
export { toPx };
export default Space;
