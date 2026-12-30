import {
  children,
  createEffect,
  createMemo,
  createSignal,
  For,
  onSettled,
  Show,
  untrack,
} from "solid-js";
import type { JSX } from "@solidjs/web";
import {
  ANTD_PRESET_COLORS,
  colorRgbToHex,
  computeOverlayForeground,
  isNullish,
  isNumber,
  isString,
  prefersReducedMotion,
  resolveSemantic,
  type AntdPresetColorKey,
} from "_utils/index";
import { useComponentConfig, useConfig } from "_hooks/useConfig";
import { useResolvedDarkFromTheme } from "_hooks/useTheme";
import type { BadgeProps, RibbonProps } from "./types";
import "./style/index.less";

function resolveBadgeColor(color: string | undefined, isDark: boolean): string | undefined {
  if (!color) return undefined;
  if (color in ANTD_PRESET_COLORS) {
    return ANTD_PRESET_COLORS[color as AntdPresetColorKey][isDark ? "dark" : "light"].solid;
  }
  return color;
}

const NAMED_LIGHT_COLOR_HEX: Record<string, string> = {
  white: "#ffffff",
  ivory: "#fffff0",
  snow: "#fffafa",
  honeydew: "#f0fff0",
  mintcream: "#f5fffa",
  azure: "#f0ffff",
  aliceblue: "#f0f8ff",
  ghostwhite: "#f8f8ff",
  whitesmoke: "#f5f5f5",
  seashell: "#fff5ee",
  beige: "#f5f5dc",
  oldlace: "#fdf5e6",
  floralwhite: "#fffaf0",
  linen: "#faf0e6",
  antiquewhite: "#faebd7",
  cornsilk: "#fff8dc",
  lemonchiffon: "#fffacd",
  lightyellow: "#ffffe0",
  lightcyan: "#e0ffff",
  lavender: "#e6e6fa",
  lavenderblush: "#fff0f5",
  mistyrose: "#ffe4e1",
  papayawhip: "#ffefd5",
  blanchedalmond: "#ffebcd",
  bisque: "#ffe4c4",
  peachpuff: "#ffdab9",
  moccasin: "#ffe4b5",
  navajowhite: "#ffdead",
  wheat: "#f5deb3",
  khaki: "#f0e68c",
  palegoldenrod: "#eee8aa",
  yellow: "#ffff00",
  gold: "#ffd700",
  orange: "#ffa500",
  lime: "#00ff00",
  chartreuse: "#7fff00",
  greenyellow: "#adff2f",
  lawngreen: "#7cfc00",
  palegreen: "#98fb98",
  lightgreen: "#90ee90",
  springgreen: "#00ff7f",
  mediumspringgreen: "#00fa9a",
  cyan: "#00ffff",
  aqua: "#00ffff",
  aquamarine: "#7fffd4",
  turquoise: "#40e0d0",
  paleturquoise: "#afeeee",
  powderblue: "#b0e0e6",
  lightblue: "#add8e6",
  skyblue: "#87ceeb",
  lightskyblue: "#87cefa",
  pink: "#ffc0cb",
  lightpink: "#ffb6c1",
  thistle: "#d8bfd8",
  plum: "#dda0dd",
  violet: "#ee82ee",
  gainsboro: "#dcdcdc",
  lightgray: "#d3d3d3",
  lightgrey: "#d3d3d3",
  silver: "#c0c0c0",
};

function hslToRgbHex(h: number, s: number, l: number): string {
  const hn = ((h % 360) + 360) % 360;
  const sn = Math.min(Math.max(s, 0), 1);
  const ln = Math.min(Math.max(l, 0), 1);
  const c = (1 - Math.abs(2 * ln - 1)) * sn;
  const x = c * (1 - Math.abs(((hn / 60) % 2) - 1));
  const m = ln - c / 2;
  let r = 0;
  let g = 0;
  let b = 0;
  if (hn < 60) [r, g, b] = [c, x, 0];
  else if (hn < 120) [r, g, b] = [x, c, 0];
  else if (hn < 180) [r, g, b] = [0, c, x];
  else if (hn < 240) [r, g, b] = [0, x, c];
  else if (hn < 300) [r, g, b] = [x, 0, c];
  else [r, g, b] = [c, 0, x];
  return colorRgbToHex((r + m) * 255, (g + m) * 255, (b + m) * 255);
}

function resolveBadgeForeground(color: string): string {
  const s = color.trim().toLowerCase();
  if (s in NAMED_LIGHT_COLOR_HEX) {
    return computeOverlayForeground(NAMED_LIGHT_COLOR_HEX[s]);
  }
  const hslMatch = s.match(
    /^hsla?\(\s*(-?[\d.]+)(?:deg)?[\s,]+([\d.]+)%[\s,]+([\d.]+)%(?:[\s,/]+[\d.]+%?)?\s*\)$/
  );
  if (hslMatch) {
    const hex = hslToRgbHex(
      parseFloat(hslMatch[1]),
      parseFloat(hslMatch[2]) / 100,
      parseFloat(hslMatch[3]) / 100
    );
    return computeOverlayForeground(hex);
  }
  const rgbSpaceMatch = s.match(
    /^rgba?\(\s*([\d.]+)\s+([\d.]+)\s+([\d.]+)(?:\s*\/\s*[\d.]+%?)?\s*\)$/
  );
  if (rgbSpaceMatch) {
    return computeOverlayForeground(
      `rgb(${rgbSpaceMatch[1]}, ${rgbSpaceMatch[2]}, ${rgbSpaceMatch[3]})`
    );
  }
  return computeOverlayForeground(color);
}

const SCROLL_DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
const isNumericString = (val: JSX.Element): val is string => isString(val) && /^\d+\+?$/.test(val);

function ScrollNumberDigit(props: { digit: number; prefix: string }) {
  let prev = untrack(() => props.digit);
  let slotRef: HTMLSpanElement | undefined;
  const [rolling, setRolling] = createSignal<{ from: number; to: number } | null>(null);
  const [active, setActive] = createSignal(false);
  let timer: number | undefined;
  let raf = 0;

  createEffect(
    () => props.digit,
    (next) => {
      if (next === prev) return;
      const from = prev;
      prev = next;
      if (timer !== undefined) {
        window.clearTimeout(timer);
        timer = undefined;
      }
      if (raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
      if (prefersReducedMotion() || slotRef?.closest('[data-motion="off"]')) {
        setRolling(null);
        setActive(false);
        return;
      }
      setRolling({ from, to: next });
      setActive(false);
      raf = requestAnimationFrame(() => {
        raf = 0;
        setActive(true);
      });
      timer = window.setTimeout(() => {
        timer = undefined;
        setRolling(null);
        setActive(false);
      }, 320);
    }
  );

  onSettled(() => () => {
    if (timer !== undefined) window.clearTimeout(timer);
    if (raf) cancelAnimationFrame(raf);
    slotRef = undefined;
  });

  return (
    <span
      ref={(el) => {
        slotRef = el;
      }}
      class={`${props.prefix}-only`}
    >
      <Show
        when={rolling()}
        fallback={<span class={`${props.prefix}-symbol`}>{String(props.digit)}</span>}
      >
        {(r) => (
          <span
            class={`${props.prefix}-only-unit`}
            style={{ transform: `translateY(${-(active() ? r().to : r().from) * 10}%)` }}
          >
            {SCROLL_DIGITS.map((d) => (
              <span class={`${props.prefix}-symbol`}>{String(d)}</span>
            ))}
          </span>
        )}
      </Show>
    </span>
  );
}

function ScrollNumberText(props: { value: string; prefix: string }) {
  const tokens = createMemo(() => {
    const chars = props.value.split("");
    return chars.map((char, idx) => {
      const code = char.charCodeAt(0) - 48;
      const isDigit = code >= 0 && code <= 9;
      const posFromRight = chars.length - 1 - idx;
      return {
        key: isDigit ? `d:${posFromRight}` : `s:${posFromRight}:${char}`,
        char,
        isDigit,
        digit: isDigit ? code : 0,
      };
    });
  });

  return (
    <span class={props.prefix} aria-hidden="true">
      <For each={tokens()} keyed={(t) => t.key}>
        {(token) => (
          <Show
            when={token().isDigit}
            fallback={<span class={`${props.prefix}-symbol`}>{token().char}</span>}
          >
            <ScrollNumberDigit digit={token().digit} prefix={props.prefix} />
          </Show>
        )}
      </For>
    </span>
  );
}

function toBadgeCssOffset(v: number | string) {
  return isNumber(v) ? `${v}px` : v;
}

function toBadgeNegCssOffset(v: number | string) {
  if (isNumber(v)) return `${-v}px`;
  const num = Number.parseFloat(v);
  if (!Number.isNaN(num) && String(num) === v.trim()) return `${-num}px`;
  return `calc(-1 * (${v}))`;
}

function BadgeBase(props: BadgeProps) {
  const config = useConfig();
  const cfgPart = useComponentConfig("badge");
  const isDark = useResolvedDarkFromTheme(() => config().theme);
  const semantic = resolveSemantic(cfgPart, () => props);
  const prefix = () => config().getPrefixCls("badge", props.prefixCls);
  const scrollPrefix = () => config().getPrefixCls("scroll-number", props.scrollNumberPrefixCls);
  const isRtl = () => config().direction === "rtl";
  const isPresetColor = () => Boolean(props.color && props.color in ANTD_PRESET_COLORS);

  const resolvedChildren = children(() => props.children);
  const resolvedCount = children(() => props.count);

  const hasChildren = () => {
    const v = resolvedChildren();
    return !isNullish(v) && v !== "" && !(Array.isArray(v) && v.length === 0);
  };

  const isStatusOnly = () =>
    !hasChildren() &&
    resolvedCount() === undefined &&
    !props.dot &&
    (props.status !== undefined || props.color !== undefined);

  const isCustomCount = () => {
    const c = resolvedCount();
    return !props.dot && !isNullish(c) && c !== false && !isNumber(c) && !isString(c);
  };

  const displayCount = createMemo(() => {
    const c = resolvedCount();
    if (props.dot) return null;
    if (isNumber(c)) {
      const max = props.overflowCount ?? 99;
      return c > max ? `${max}+` : String(c);
    }
    return c;
  });

  const isMultiDigit = createMemo(() => {
    const d = displayCount();
    return isString(d) && d.length > 1;
  });

  const isHidden = createMemo(() => {
    const c = resolvedCount();
    if (isNumber(c) && c <= 0 && !props.showZero) return true;
    if (props.dot) return false;
    if (isNullish(c) || c === false) return true;
    return false;
  });

  let rootRef: HTMLSpanElement | undefined;
  let exitTimer: number | undefined;
  let enterTimer: number | undefined;
  let prevHidden = untrack(isHidden);

  const motionOff = () =>
    prefersReducedMotion() || Boolean(rootRef?.closest('[data-motion="off"]'));

  const [mounted, setMounted] = createSignal(!prevHidden);
  const [leaving, setLeaving] = createSignal(false);
  const [entering, setEntering] = createSignal(false);
  const [frozenCount, setFrozenCount] = createSignal<JSX.Element>(untrack(displayCount));

  createEffect(
    () => ({ hidden: isHidden(), count: displayCount() }),
    ({ hidden, count }) => {
      if (!hidden) {
        setFrozenCount(() => count);
      }
      if (hidden === prevHidden) return;
      const wasHidden = prevHidden;
      prevHidden = hidden;

      if (exitTimer !== undefined) {
        window.clearTimeout(exitTimer);
        exitTimer = undefined;
      }
      if (enterTimer !== undefined) {
        window.clearTimeout(enterTimer);
        enterTimer = undefined;
      }

      if (!hidden && wasHidden) {
        setLeaving(false);
        setMounted(true);
        if (!motionOff()) {
          setEntering(true);
          enterTimer = window.setTimeout(() => {
            enterTimer = undefined;
            setEntering(false);
          }, 320);
        }
      } else if (hidden && !wasHidden) {
        setEntering(false);
        if (motionOff()) {
          setLeaving(false);
          setMounted(false);
        } else {
          setLeaving(true);
          exitTimer = window.setTimeout(() => {
            exitTimer = undefined;
            if (untrack(isHidden)) {
              setLeaving(false);
              setMounted(false);
            }
          }, 260);
        }
      }
    }
  );

  onSettled(() => () => {
    if (exitTimer !== undefined) window.clearTimeout(exitTimer);
    if (enterTimer !== undefined) window.clearTimeout(enterTimer);
    rootRef = undefined;
  });

  const shownCount = () => (leaving() ? frozenCount() : displayCount());
  const useScrollNumber = () => !props.dot && !isCustomCount() && isNumericString(shownCount());

  const bgColor = createMemo(() => resolveBadgeColor(props.color, isDark()));

  const toCssOffset = toBadgeCssOffset;
  const toNegCssOffset = toBadgeNegCssOffset;

  const indicatorStyle = createMemo<JSX.CSSProperties>(() => {
    const s: JSX.CSSProperties = {};
    const bg = bgColor();
    if (bg) {
      s.background = bg;
      s.color = resolveBadgeForeground(bg);
    }
    if (props.offset) {
      s["margin-top"] = toCssOffset(props.offset[1]);
      s["margin-inline-end"] = toNegCssOffset(props.offset[0]);
    }
    return s;
  });

  const resolvedTitle = () => {
    if (props.title === null || props.title === false) return undefined;
    if (props.title !== undefined) return props.title;
    const c = resolvedCount();
    return isNumber(c) ? String(c) : undefined;
  };

  return (
    <Show
      when={!isStatusOnly()}
      fallback={
        <span
          class={semantic.cls(
            "root",
            prefix(),
            `${prefix()}-status`,
            isRtl() && `${prefix()}-rtl`,
            props.rootClass
          )}
          style={semantic.sty("root")}
        >
          <span
            class={semantic.cls(
              "indicator",
              `${prefix()}-status-dot`,
              props.status && `${prefix()}-status-${props.status}`,
              isPresetColor() && `${prefix()}-color-${props.color}`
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
        ref={(el) => {
          rootRef = el;
        }}
        class={semantic.cls(
          "root",
          prefix(),
          !hasChildren() && `${prefix()}-not-a-wrapper`,
          isRtl() && `${prefix()}-rtl`,
          props.rootClass
        )}
        style={semantic.sty("root")}
      >
        {resolvedChildren()}
        <Show when={mounted()}>
          <sup
            data-show={!leaving() ? "true" : "false"}
            class={semantic.cls(
              "indicator",
              props.dot
                ? `${prefix()}-dot`
                : isCustomCount()
                  ? `${prefix()}-custom-component`
                  : `${prefix()}-count`,
              !props.dot && !isCustomCount() && isMultiDigit() && `${prefix()}-multiple-words`,
              props.size === "small" && `${prefix()}-sm`,
              props.size === "small" && `${prefix()}-count-sm`,
              props.status && `${prefix()}-status-${props.status}`,
              isPresetColor() && `${prefix()}-color-${props.color}`,
              !hasChildren() && `${prefix()}-standalone`,
              entering() && `${prefix()}-zoom-enter`,
              leaving() && `${prefix()}-zoom-leave`
            )}
            style={semantic.sty("indicator", indicatorStyle())}
            aria-label={useScrollNumber() ? (shownCount() as string) : undefined}
            title={resolvedTitle()}
          >
            <Show when={useScrollNumber()} fallback={shownCount()}>
              <ScrollNumberText value={shownCount() as string} prefix={scrollPrefix()} />
            </Show>
          </sup>
        </Show>
      </span>
    </Show>
  );
}

function Ribbon(props: RibbonProps) {
  const config = useConfig();
  const cfgPart = useComponentConfig("ribbon");
  const isDark = useResolvedDarkFromTheme(() => config().theme);
  const semantic = resolveSemantic(cfgPart, () => props);
  const prefix = () => config().getPrefixCls("ribbon", props.prefixCls);
  const placement = () => props.placement ?? "end";
  const isRtl = () => config().direction === "rtl";
  const isPresetColor = () => Boolean(props.color && props.color in ANTD_PRESET_COLORS);

  const resolvedColor = createMemo(() => resolveBadgeColor(props.color, isDark()));
  const ribbonTextColor = createMemo(() => {
    const c = resolvedColor();
    return c ? resolveBadgeForeground(c) : "#ffffff";
  });
  const ribbonStyle = createMemo<JSX.CSSProperties | undefined>(() => {
    const c = resolvedColor();
    if (!c) return undefined;
    return { background: c, color: c } as JSX.CSSProperties;
  });

  return (
    <div
      class={semantic.cls("root", `${prefix()}-wrapper`, isRtl() && `${prefix()}-wrapper-rtl`)}
      style={semantic.sty("root")}
    >
      <div class={semantic.cls("content", `${prefix()}-content`)} style={semantic.sty("content")}>
        {props.children}
      </div>
      <div
        class={semantic.cls(
          "indicator",
          prefix(),
          `${prefix()}-placement-${placement()}`,
          isRtl() && `${prefix()}-rtl`,
          isPresetColor() && `${prefix()}-color-${props.color}`,
          semantic.cls("ribbon")
        )}
        style={semantic.sty("indicator", ribbonStyle(), semantic.sty("ribbon"))}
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
