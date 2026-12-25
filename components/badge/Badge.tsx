import { createMemo, Show, type ParentProps } from "solid-js";
import type { JSX } from "@solidjs/web";
import {
  ANTD_PRESET_COLORS,
  computeContrastForeground,
  resolveSemantic,
  type AntdPresetColorKey,
  type SemanticProps,
} from "_utils/index";
import { useComponentConfig, useConfig } from "_hooks/useConfig";
import { useResolvedDarkFromTheme } from "_hooks/useTheme";
import "./style/index.less";

export type BadgeSlots = "root" | "indicator" | "text";
export type BadgeStatus = "success" | "processing" | "default" | "error" | "warning";

export interface BadgeProps extends ParentProps, SemanticProps<BadgeSlots> {
  prefixCls?: string;
  count?: JSX.Element;
  showZero?: boolean;
  overflowCount?: number;
  dot?: boolean;
  status?: BadgeStatus;
  text?: JSX.Element;
  color?: AntdPresetColorKey | (string & {});
  size?: "default" | "small";
  offset?: [number, number];
  title?: string;
  rootClass?: string;
}

export interface RibbonProps extends ParentProps, SemanticProps<"root" | "ribbon" | "content"> {
  prefixCls?: string;
  text?: JSX.Element;
  color?: AntdPresetColorKey | (string & {});
  placement?: "start" | "end";
}

function resolveBadgeColor(color: string | undefined, isDark: boolean): string | undefined {
  if (!color) return undefined;
  if (color in ANTD_PRESET_COLORS) {
    return ANTD_PRESET_COLORS[color as AntdPresetColorKey][isDark ? "dark" : "light"].solid;
  }
  return color;
}

function BadgeBase(props: BadgeProps) {
  const config = useConfig();
  const cfgPart = useComponentConfig("badge");
  const isDark = useResolvedDarkFromTheme(() => config().theme);
  const semantic = resolveSemantic(cfgPart, () => props);
  const prefix = () => config().getPrefixCls("badge", props.prefixCls);

  const hasChildren = () =>
    props.children !== undefined && props.children !== null && props.children !== "";

  const isStatusOnly = () =>
    !hasChildren() &&
    props.count === undefined &&
    !props.dot &&
    (props.status !== undefined || props.color !== undefined);

  const isCustomCount = () => {
    const c = props.count;
    return (
      !props.dot &&
      c !== undefined &&
      c !== null &&
      c !== false &&
      typeof c !== "number" &&
      typeof c !== "string"
    );
  };

  const displayCount = createMemo(() => {
    const c = props.count;
    if (props.dot) return null;
    if (typeof c === "number") {
      const max = props.overflowCount ?? 99;
      return c > max ? `${max}+` : String(c);
    }
    return c;
  });

  const isMultiDigit = createMemo(() => {
    const d = displayCount();
    return typeof d === "string" && d.length > 1;
  });

  const isHidden = createMemo(() => {
    if (props.dot) return false;
    const c = props.count;
    if (c === undefined || c === null || c === false) return true;
    if (typeof c === "number" && c === 0 && !props.showZero) return true;
    return false;
  });

  const bgColor = createMemo(() => resolveBadgeColor(props.color, isDark()));

  const indicatorStyle = createMemo<JSX.CSSProperties>(() => {
    const s: JSX.CSSProperties = {};
    const bg = bgColor();
    if (bg) {
      s.background = bg;
      if (bg.startsWith("#")) s.color = computeContrastForeground(bg);
    }
    if (props.offset) {
      s["margin-top"] = `${props.offset[1]}px`;
      s["margin-inline-end"] = `${-props.offset[0]}px`;
    }
    return s;
  });

  return (
    <Show
      when={!isStatusOnly()}
      fallback={
        <span
          class={semantic.cls("root", prefix(), `${prefix()}-status`, props.rootClass)}
          style={semantic.sty("root")}
        >
          <span
            class={semantic.cls(
              "indicator",
              `${prefix()}-status-dot`,
              props.status && `${prefix()}-status-${props.status}`
            )}
            style={semantic.sty("indicator", bgColor() ? { background: bgColor() } : undefined)}
          />
          <Show when={props.text !== undefined}>
            <span
              class={semantic.cls("text", `${prefix()}-status-text`)}
              style={semantic.sty("text")}
            >
              {props.text}
            </span>
          </Show>
        </span>
      }
    >
      <span
        class={semantic.cls(
          "root",
          prefix(),
          !hasChildren() && `${prefix()}-not-a-wrapper`,
          props.rootClass
        )}
        style={semantic.sty("root")}
      >
        {props.children}
        <Show when={!isHidden()}>
          <sup
            class={semantic.cls(
              "indicator",
              props.dot
                ? `${prefix()}-dot`
                : isCustomCount()
                  ? `${prefix()}-custom-component`
                  : `${prefix()}-count`,
              !props.dot && !isCustomCount() && isMultiDigit() && `${prefix()}-multiple-words`,
              props.size === "small" && `${prefix()}-sm`,
              props.status && `${prefix()}-status-${props.status}`,
              !hasChildren() && `${prefix()}-standalone`
            )}
            style={semantic.sty("indicator", indicatorStyle())}
            title={
              props.title ?? (typeof props.count === "number" ? String(props.count) : undefined)
            }
          >
            {displayCount()}
          </sup>
        </Show>
      </span>
    </Show>
  );
}

function Ribbon(props: RibbonProps) {
  const config = useConfig();
  const isDark = useResolvedDarkFromTheme(() => config().theme);
  const semantic = resolveSemantic(
    () => undefined,
    () => props
  );
  const prefix = () => config().getPrefixCls("ribbon", props.prefixCls);
  const placement = () => props.placement ?? "end";

  const resolvedColor = createMemo(() => resolveBadgeColor(props.color, isDark()));
  const ribbonTextColor = createMemo(() => {
    const c = resolvedColor();
    return c && c.startsWith("#") ? computeContrastForeground(c) : "#ffffff";
  });
  const ribbonStyle = createMemo<JSX.CSSProperties | undefined>(() => {
    const c = resolvedColor();
    if (!c) return undefined;
    return { background: c, color: c } as JSX.CSSProperties;
  });

  return (
    <div class={semantic.cls("root", `${prefix()}-wrapper`)} style={semantic.sty("root")}>
      <div class={semantic.cls("content", `${prefix()}-content`)} style={semantic.sty("content")}>
        {props.children}
      </div>
      <div
        class={semantic.cls("ribbon", prefix(), `${prefix()}-placement-${placement()}`)}
        style={semantic.sty("ribbon", ribbonStyle())}
      >
        <span class={`${prefix()}-text`} style={{ color: ribbonTextColor() }}>
          {props.text}
        </span>
        <div class={`${prefix()}-corner`} aria-hidden="true" />
      </div>
    </div>
  );
}

export const Badge = Object.assign(BadgeBase, { Ribbon });
export { Ribbon as BadgeRibbon };
export default Badge;
