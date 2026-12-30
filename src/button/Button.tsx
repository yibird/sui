import {
  children as resolveChildren,
  createEffect,
  createMemo,
  createSignal,
  omit,
  onSettled,
  Show,
  untrack,
  useContext,
} from "solid-js";
import type { JSX } from "@solidjs/web";
import {
  ANTD_PRESET_COLORS,
  computeContrastForeground,
  isNullish,
  isObject,
  isString,
  prefersReducedMotion,
  resolveSemantic,
  triggerWave,
  type AntdPresetColorKey,
} from "_utils/index";
import { Loader } from "_icon";
import { useComponentConfig, useConfig } from "_hooks/useConfig";
import { useResolvedDarkFromTheme } from "_hooks/useTheme";
import { normalizeSize } from "../config-provider/context";
import { SpaceCompactContext } from "../space/context";
import type { ButtonColor, ButtonProps, ButtonVariant } from "./types";
import "./style/index.less";

const TWO_CN_CHAR_RE = /^[\u4E00-\u9FA5]{2}$/;

function isTwoCnChars(content: JSX.Element): boolean {
  return isString(content) && TWO_CN_CHAR_RE.test(content.trim());
}

function formatTwoCnChars(content: JSX.Element, autoSpace: boolean): JSX.Element {
  if (!autoSpace || !isString(content)) return content;
  const trimmed = content.trim();
  if (TWO_CN_CHAR_RE.test(trimmed)) {
    return `${trimmed[0]} ${trimmed[1]}`;
  }
  return content;
}

export function Button(props: ButtonProps) {
  const config = useConfig();
  const cfgPart = useComponentConfig("button");
  const compact = useContext(SpaceCompactContext);
  const isDark = useResolvedDarkFromTheme(() => config().theme);
  const semantic = resolveSemantic(cfgPart, () => props);
  const prefix = () => config().getPrefixCls("btn", props.prefixCls);

  const resolvedKids = resolveChildren(() => props.children);
  const resolvedIcon = resolveChildren(() => props.icon);

  const loadingDelay = createMemo(() => {
    if (isObject(props.loading) && props.loading.delay) {
      return props.loading.delay;
    }
    return 0;
  });

  const [delayedLoading, setDelayedLoading] = createSignal(false);
  let btnRef: HTMLButtonElement | HTMLAnchorElement | undefined;

  createEffect(
    () => ({ loading: Boolean(props.loading), delay: loadingDelay() }),
    ({ loading, delay }) => {
      if (!loading || delay <= 0) {
        setDelayedLoading(false);
        return;
      }
      setDelayedLoading(false);
      const timer = window.setTimeout(() => setDelayedLoading(true), delay);
      return () => window.clearTimeout(timer);
    }
  );

  const innerLoading = createMemo(() => {
    if (!props.loading) return false;
    if (loadingDelay() <= 0) return true;
    return delayedLoading();
  });

  type LoadingIconPhase = "hidden" | "enter-start" | "visible" | "leaving";
  const hasStaticIcon = createMemo(() => Boolean(resolvedIcon()));
  const [loadingIconPhase, setLoadingIconPhase] = createSignal<LoadingIconPhase>(
    untrack(() => (innerLoading() ? "visible" : "hidden"))
  );
  let leaveTimer: number | undefined;
  let enterRaf1: number | undefined;
  let enterRaf2: number | undefined;
  let lastCustomLoadingIcon: JSX.Element | undefined;

  const clearLoadingTimers = () => {
    if (leaveTimer !== undefined) {
      window.clearTimeout(leaveTimer);
      leaveTimer = undefined;
    }
    if (enterRaf1 !== undefined) {
      window.cancelAnimationFrame(enterRaf1);
      enterRaf1 = undefined;
    }
    if (enterRaf2 !== undefined) {
      window.cancelAnimationFrame(enterRaf2);
      enterRaf2 = undefined;
    }
  };

  createEffect(
    () => ({ loading: innerLoading(), staticIcon: hasStaticIcon() }),
    ({ loading, staticIcon }) => {
      clearLoadingTimers();
      const prev = untrack(loadingIconPhase);
      if (staticIcon) {
        setLoadingIconPhase(loading ? "visible" : "hidden");
        return;
      }
      const noMotion = prefersReducedMotion() || Boolean(btnRef?.closest('[data-motion="off"]'));
      if (loading) {
        if (prev === "visible") return;
        if (prev === "leaving" || noMotion) {
          setLoadingIconPhase("visible");
          return;
        }
        setLoadingIconPhase("enter-start");
        enterRaf1 = window.requestAnimationFrame(() => {
          enterRaf1 = undefined;
          enterRaf2 = window.requestAnimationFrame(() => {
            enterRaf2 = undefined;
            setLoadingIconPhase("visible");
          });
        });
      } else {
        if (prev === "hidden") return;
        if (noMotion) {
          lastCustomLoadingIcon = undefined;
          setLoadingIconPhase("hidden");
          return;
        }
        setLoadingIconPhase("leaving");
        leaveTimer = window.setTimeout(() => {
          leaveTimer = undefined;
          lastCustomLoadingIcon = undefined;
          setLoadingIconPhase("hidden");
        }, 300);
      }
    }
  );

  onSettled(() => () => {
    clearLoadingTimers();
    lastCustomLoadingIcon = undefined;
  });

  const resolvedSize = createMemo(() =>
    normalizeSize(props.size ?? compact().compactSize ?? config().componentSize)
  );

  const resolvedDisabled = createMemo(() => Boolean(props.disabled ?? config().componentDisabled));

  const autoInsertSpace = createMemo(
    () => props.autoInsertSpace ?? cfgPart()?.autoInsertSpace ?? true
  );

  const resolvedVisual = createMemo<{ variant: ButtonVariant; color: ButtonColor }>(() => {
    const t = props.type;
    const cfg = cfgPart();
    let variant: ButtonVariant = props.variant ?? cfg?.variant ?? "outlined";
    const explicitColor = props.color ?? (cfg?.color as ButtonColor | undefined);
    let color: ButtonColor = explicitColor ?? "default";

    if (!props.variant) {
      switch (t) {
        case "primary":
          variant = "solid";
          break;
        case "secondary":
          variant = "filled";
          break;
        case "dashed":
          variant = "dashed";
          break;
        case "text":
        case "ghost":
          variant = "text";
          break;
        case "link":
          variant = "link";
          break;
        case "default":
          variant = "outlined";
          break;
        default:
          variant = cfg?.variant ?? "outlined";
          break;
      }
    }

    if (explicitColor === undefined) {
      if (t === "primary" || t === "link") {
        color = "primary";
      } else if (!t && variant === "solid") {
        color = "primary";
      }
    }

    if (props.danger) {
      color = "danger";
    }

    return { variant, color };
  });

  const presetVars = createMemo<JSX.CSSProperties | undefined>(() => {
    const c = resolvedVisual().color;
    if (!(c in ANTD_PRESET_COLORS)) return undefined;
    const pal = ANTD_PRESET_COLORS[c as AntdPresetColorKey];
    const mode = isDark() ? pal.dark : pal.light;
    return {
      "--btn-color": mode.solid,
      "--btn-hover": mode.hover,
      "--btn-active": mode.active,
      "--btn-bg": mode.bg,
      "--btn-border": mode.border,
      "--btn-text": mode.text,
      "--btn-solid-fg": computeContrastForeground(mode.solid),
    } as JSX.CSSProperties;
  });

  const resolvedShape = () => props.shape ?? cfgPart()?.shape;

  const loadingIcon = createMemo(() => {
    if (isObject(props.loading) && props.loading.icon) {
      lastCustomLoadingIcon = props.loading.icon;
      return props.loading.icon;
    }
    if (props.loadingIcon !== undefined) {
      lastCustomLoadingIcon = props.loadingIcon;
      return props.loadingIcon;
    }
    if (!innerLoading() && lastCustomLoadingIcon) {
      return lastCustomLoadingIcon;
    }
    if (innerLoading()) {
      lastCustomLoadingIcon = undefined;
    }
    return cfgPart()?.loadingIcon ?? <Loader class={`${prefix()}-spin`} />;
  });

  const hasLabel = createMemo(() => {
    const c = resolvedKids();
    return !isNullish(c) && c !== "" && c !== false;
  });

  const showLoadingSlot = createMemo(() => loadingIconPhase() !== "hidden");
  const hasIcon = createMemo(() => hasStaticIcon() || showLoadingSlot());

  const isIconOnly = createMemo(() => !hasLabel() && hasIcon());

  const iconPos = () => props.iconPlacement ?? props.iconPosition ?? "start";
  const hasWave = () => {
    const v = resolvedVisual().variant;
    return v !== "text" && v !== "link" && !config().wave?.disabled;
  };

  const hasTwoCnChars = createMemo(
    () =>
      autoInsertSpace() && !hasStaticIcon() && !showLoadingSlot() && isTwoCnChars(resolvedKids())
  );

  const rootClass = () => {
    const { variant, color } = resolvedVisual();
    const isPreset = color in ANTD_PRESET_COLORS;
    return semantic.cls(
      "root",
      prefix(),
      `${prefix()}-variant-${variant}`,
      isPreset ? `${prefix()}-color-preset` : `${prefix()}-color-${color}`,
      `${prefix()}-${resolvedSize()}`,
      resolvedShape() && resolvedShape() !== "default" && `${prefix()}-${resolvedShape()}`,
      props.block && `${prefix()}-block`,
      (props.ghost || props.type === "ghost") && `${prefix()}-background-ghost`,
      innerLoading() && `${prefix()}-loading`,
      resolvedDisabled() && `${prefix()}-disabled`,
      isIconOnly() && `${prefix()}-icon-only`,
      hasTwoCnChars() && `${prefix()}-two-chinese-chars`,
      compact().isCompact && `${prefix()}-compact-item`,
      compact().isCompact && variant === "solid" && `${prefix()}-compact-solid`,
      config().direction === "rtl" && `${prefix()}-rtl`
    );
  };

  const handleClick = (e: MouseEvent) => {
    if (resolvedDisabled() || innerLoading()) {
      e.preventDefault();
      return;
    }
    if (hasWave() && btnRef) {
      const { variant, color } = resolvedVisual();
      const waveColor =
        variant === "solid" && color === "default"
          ? "var(--s-color-text)"
          : color === "danger"
            ? "var(--s-error)"
            : color === "success"
              ? "var(--s-success)"
              : color === "warning"
                ? "var(--s-warning)"
                : color in ANTD_PRESET_COLORS
                  ? ANTD_PRESET_COLORS[color as AntdPresetColorKey][isDark() ? "dark" : "light"]
                      .solid
                  : "var(--s-primary)";
      triggerWave(btnRef, waveColor, config().prefixCls);
    }
    if (props.onClick) {
      (props.onClick as (ev: MouseEvent) => void)(e);
    }
  };

  const renderIcon = () => {
    const gapClass = () =>
      hasLabel() ? (iconPos() === "end" ? `${prefix()}-icon-end` : `${prefix()}-icon-start`) : "";

    return (
      <Show when={hasIcon()}>
        <Show
          when={hasStaticIcon()}
          fallback={
            <span
              class={semantic.cls(
                "icon",
                `${prefix()}-icon`,
                `${prefix()}-loading-icon`,
                `${prefix()}-loading-icon-${loadingIconPhase()}`,
                gapClass()
              )}
              style={semantic.sty("icon")}
            >
              {loadingIcon()}
            </span>
          }
        >
          <span
            class={semantic.cls(
              "icon",
              `${prefix()}-icon`,
              `${prefix()}-icon-swap`,
              innerLoading() && `${prefix()}-loading-icon`,
              gapClass()
            )}
            style={semantic.sty("icon")}
          >
            <span
              class={`${prefix()}-icon-layer ${!innerLoading() ? `${prefix()}-icon-layer-active` : `${prefix()}-icon-layer-inactive`}`}
            >
              {resolvedIcon()}
            </span>
            <Show when={innerLoading()}>
              <span class={`${prefix()}-icon-layer ${prefix()}-icon-layer-active`}>
                {loadingIcon()}
              </span>
            </Show>
          </span>
        </Show>
      </Show>
    );
  };

  const formattedChildren = createMemo(() => {
    const c = resolvedKids();
    if (hasStaticIcon() || showLoadingSlot()) return c;
    return formatTwoCnChars(c, autoInsertSpace());
  });

  const renderContent = () => (
    <>
      <Show when={iconPos() === "start"}>{renderIcon()}</Show>
      <Show when={hasLabel()}>
        <span
          class={semantic.cls("content", `${prefix()}-content`)}
          style={semantic.sty("content")}
        >
          {formattedChildren()}
        </span>
      </Show>
      <Show when={iconPos() === "end"}>{renderIcon()}</Show>
    </>
  );

  const rest = omit(
    props,
    "type",
    "variant",
    "color",
    "danger",
    "ghost",
    "size",
    "shape",
    "icon",
    "iconPosition",
    "iconPlacement",
    "loading",
    "loadingIcon",
    "disabled",
    "block",
    "autoInsertSpace",
    "href",
    "target",
    "htmlType",
    "class",
    "rootClass",
    "prefixCls",
    "style",
    "classes",
    "styles",
    "children",
    "autoFocus",
    "onClick",
    "ref"
  );

  return (
    <Show
      when={props.href !== undefined}
      fallback={
        <button
          {...(rest as JSX.ButtonHTMLAttributes<HTMLButtonElement>)}
          ref={(el) => {
            btnRef = el;
            props.ref?.(el);
          }}
          type={props.htmlType ?? "button"}
          autofocus={props.autoFocus}
          class={rootClass()}
          style={semantic.sty("root", presetVars())}
          disabled={resolvedDisabled()}
          aria-busy={innerLoading() ? "true" : undefined}
          onClick={handleClick}
        >
          {renderContent()}
        </button>
      }
    >
      <a
        {...(rest as JSX.AnchorHTMLAttributes<HTMLAnchorElement>)}
        ref={(el) => {
          btnRef = el;
          props.ref?.(el);
        }}
        href={resolvedDisabled() ? undefined : props.href}
        target={props.target}
        rel={props.target === "_blank" ? "noopener noreferrer" : undefined}
        class={rootClass()}
        style={semantic.sty("root", presetVars())}
        aria-disabled={resolvedDisabled() ? "true" : undefined}
        aria-busy={innerLoading() ? "true" : undefined}
        tabindex={resolvedDisabled() ? -1 : props.tabindex}
        onClick={handleClick}
      >
        {renderContent()}
      </a>
    </Show>
  );
}

export default Button;
