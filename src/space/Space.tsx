import { children, createMemo, For, omit, Show, useContext } from "solid-js";
import type { JSX } from "@solidjs/web";
import { isArray, isNullish, isNumber, resolveSemantic, toPx } from "_utils/index";
import { useComponentConfig, useConfig } from "_hooks/useConfig";
import { normalizeSize } from "../config-provider/context";
import type { SizeType } from "../config-provider/types";
import { SpaceCompactContext } from "./context";
import type { SpaceAddonProps, SpaceCompactProps, SpaceProps, SpaceSize } from "./types";
import "./style/index.less";

const SIZE_MAP: Record<SizeType, number> = {
  small: 8,
  middle: 16,
  medium: 16,
  large: 24,
};

function resolveGap(s: SpaceSize | undefined): string {
  if (isNumber(s)) return `${s}px`;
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
      .filter((item) => !isNullish(item) && item !== false && item !== true && item !== "")
  );

  const gapStyle = createMemo<JSX.CSSProperties>(() => {
    const s = props.size ?? cfgPart()?.size ?? "small";
    if (isArray(s)) {
      return {
        "column-gap": resolveGap(s[0]),
        "row-gap": resolveGap(s[1]),
      };
    }
    const g = resolveGap(s);
    return { gap: g };
  });

  const sep = () => props.separator ?? props.split;

  const dir = () =>
    props.orientation ?? (props.vertical ? "vertical" : (props.direction ?? "horizontal"));
  const align = () => props.align ?? (dir() === "horizontal" ? "center" : undefined);

  const rest = omit(
    props,
    "align",
    "direction",
    "orientation",
    "vertical",
    "size",
    "split",
    "separator",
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
    <div
      {...(rest as JSX.HTMLAttributes<HTMLDivElement>)}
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
            <Show when={sep() !== undefined && index() < childList().length - 1}>
              <span
                class={semantic.cls(
                  "separator",
                  `${prefix()}-item-split`,
                  `${prefix()}-item-separator`
                )}
                style={semantic.sty("separator")}
                aria-hidden="true"
              >
                {sep()}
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
  const semantic = resolveSemantic(
    () => undefined,
    () => props
  );
  const prefix = () => config().getPrefixCls("space-compact", props.prefixCls);
  const direction = () =>
    props.orientation ?? (props.vertical ? "vertical" : (props.direction ?? "horizontal"));

  const ctxValue = createMemo(() => ({
    isCompact: true,
    compactSize: props.size ? normalizeSize(props.size) : config().componentSize,
    compactDirection: direction(),
  }));

  const rest = omit(
    props,
    "block",
    "direction",
    "orientation",
    "vertical",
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
    <SpaceCompactContext value={ctxValue}>
      <div
        {...(rest as JSX.HTMLAttributes<HTMLDivElement>)}
        class={semantic.cls(
          "root",
          prefix(),
          direction() === "vertical" && `${prefix()}-vertical`,
          props.block && `${prefix()}-block`,
          config().direction === "rtl" && `${prefix()}-rtl`
        )}
        style={semantic.sty("root")}
        role="group"
      >
        {props.children}
      </div>
    </SpaceCompactContext>
  );
}

/** Space.Addon matching antdv-next's `SpaceAddon` for compact input addons. */
function Addon(props: SpaceAddonProps) {
  const config = useConfig();
  const compact = useContext(SpaceCompactContext);
  const semantic = resolveSemantic(
    () => undefined,
    () => props
  );
  const prefix = () => config().getPrefixCls("space-addon", props.prefixCls);
  const variant = () => props.variant ?? "outlined";
  const compactSize = () =>
    compact().isCompact ? normalizeSize(compact().compactSize) : undefined;

  const rest = omit(
    props,
    "variant",
    "disabled",
    "status",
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
        `${prefix()}-variant-${variant()}`,
        props.status && `${prefix()}-status-${props.status}`,
        compactSize() && `${prefix()}-${compactSize()}`,
        props.disabled && `${prefix()}-disabled`,
        compact().isCompact && `${prefix()}-compact-item`,
        config().direction === "rtl" && `${prefix()}-rtl`
      )}
      style={semantic.sty("root")}
    >
      {props.children}
    </div>
  );
}

export const Space = Object.assign(SpaceBase, { Compact, Addon });
export { Compact as SpaceCompact, Addon as SpaceAddon };
export { toPx };
export default Space;
