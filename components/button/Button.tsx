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
  type ParentProps,
} from "solid-js";
import type { JSX } from "@solidjs/web";
import {
  ANTD_PRESET_COLORS,
  computeContrastForeground,
  LoaderIcon,
  prefersReducedMotion,
  resolveSemantic,
  triggerWave,
  type AntdPresetColorKey,
  type SemanticProps,
} from "_utils/index";
import { useComponentConfig, useConfig } from "_hooks/useConfig";
import { useResolvedDarkFromTheme } from "_hooks/useTheme";
import { normalizeSize, type SizeType } from "../config-provider/context";
import { SpaceCompactContext } from "../space/context";
import "./style/index.less";

export type ButtonSlots = "root" | "icon" | "content";
export type ButtonType = "primary" | "default" | "dashed" | "text" | "link" | "secondary" | "ghost";
export type ButtonVariant = "solid" | "outlined" | "dashed" | "filled" | "text" | "link";
export type ButtonColor =
  | "default"
  | "primary"
  | "danger"
  | "success"
  | "warning"
  | AntdPresetColorKey;
export type ButtonShape = "default" | "circle" | "round" | "square";
export type ButtonHTMLType = "submit" | "button" | "reset";

export type ButtonLoadingConfig = {
  delay?: number;
  icon?: JSX.Element;
};

export interface ButtonProps extends ParentProps, SemanticProps<ButtonSlots> {
  type?: ButtonType;
  variant?: ButtonVariant;
  color?: ButtonColor;
  danger?: boolean;
  ghost?: boolean;
  size?: SizeType;
  shape?: ButtonShape;
  icon?: JSX.Element;
  iconPosition?: "start" | "end";
  /** Alias for iconPosition (Ant Design 5/6) */
  iconPlacement?: "start" | "end";
  loading?: boolean | ButtonLoadingConfig;
  disabled?: boolean;
  block?: boolean;
  autoInsertSpace?: boolean;
  href?: string;
  target?: string;
  htmlType?: ButtonHTMLType;
  title?: string;
  tabindex?: number;
  "aria-label"?: string;
  "aria-expanded"?: "true" | "false";
  "aria-controls"?: string;
  "aria-pressed"?: "true" | "false";
  onClick?: JSX.EventHandler<HTMLButtonElement | HTMLAnchorElement, MouseEvent>;
  ref?: (el: HTMLButtonElement | HTMLAnchorElement) => void;
}

const TWO_CN_CHAR_RE = /^[\u4E00-\u9FA5]{2}$/;

function formatTwoCnChars(content: JSX.Element, autoSpace: boolean): JSX.Element {
  if (!autoSpace || typeof content !== "string") return content;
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
  const prefix = () => config().getPrefixCls("btn");

  const resolvedKids = resolveChildren(() => props.children);
  const resolvedIcon = resolveChildren(() => props.icon);

  const loadingDelay = createMemo(() => {
    if (typeof props.loading === "object" && props.loading?.delay) {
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
      if (loading) {
        if (prev === "visible") return;
        if (prev === "leaving" || prefersReducedMotion()) {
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
        if (prefersReducedMotion()) {
          setLoadingIconPhase("hidden");
          return;
        }
        setLoadingIconPhase("leaving");
        leaveTimer = window.setTimeout(() => {
          leaveTimer = undefined;
          setLoadingIconPhase("hidden");
        }, 300);
      }
    }
  );

  onSettled(() => () => clearLoadingTimers());

  const resolvedSize = createMemo(() =>
    normalizeSize(props.size ?? compact().compactSize ?? config().componentSize)
  );

  const resolvedDisabled = createMemo(() => Boolean(props.disabled ?? config().componentDisabled));

  const autoInsertSpace = createMemo(
    () => props.autoInsertSpace ?? cfgPart()?.autoInsertSpace ?? true
  );

  const resolvedVisual = createMemo<{ variant: ButtonVariant; color: ButtonColor }>(() => {
    const t = props.type;
    let variant: ButtonVariant = props.variant ?? "outlined";
    let color: ButtonColor = props.color ?? "default";

    if (!props.variant) {
      switch (t) {
        case "primary":
          variant = "solid";
          color = props.color ?? "primary";
          break;
        case "secondary":
          variant = "filled";
          color = props.color ?? "default";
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
          color = props.color ?? "primary";
          break;
        case "default":
        default:
          variant = "outlined";
          break;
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

  const loadingIcon = createMemo(() => {
    if (typeof props.loading === "object" && props.loading?.icon) {
      lastCustomLoadingIcon = props.loading.icon;
      return props.loading.icon;
    }
    if (!innerLoading() && lastCustomLoadingIcon) {
      return lastCustomLoadingIcon;
    }
    if (innerLoading()) {
      lastCustomLoadingIcon = undefined;
    }
    return <LoaderIcon class={`${prefix()}-spin`} />;
  });

  const hasLabel = createMemo(() => {
    const c = resolvedKids();
    return c !== undefined && c !== null && c !== "" && c !== false;
  });

  const showLoadingSlot = createMemo(() => loadingIconPhase() !== "hidden");
  const hasIcon = createMemo(() => hasStaticIcon() || showLoadingSlot());

  const isIconOnly = createMemo(() => !hasLabel() && hasIcon());

  const iconPos = () => props.iconPlacement ?? props.iconPosition ?? "start";
  const hasWave = () => {
    const v = resolvedVisual().variant;
    return v !== "text" && v !== "link" && !config().wave?.disabled;
  };

  const rootClass = () => {
    const { variant, color } = resolvedVisual();
    const isPreset = color in ANTD_PRESET_COLORS;
    return semantic.cls(
      "root",
      prefix(),
      `${prefix()}-variant-${variant}`,
      isPreset ? `${prefix()}-color-preset` : `${prefix()}-color-${color}`,
      `${prefix()}-${resolvedSize()}`,
      props.shape && props.shape !== "default" && `${prefix()}-${props.shape}`,
      props.block && `${prefix()}-block`,
      (props.ghost || props.type === "ghost") && `${prefix()}-background-ghost`,
      innerLoading() && `${prefix()}-loading`,
      resolvedDisabled() && `${prefix()}-disabled`,
      isIconOnly() && `${prefix()}-icon-only`,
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
    "disabled",
    "block",
    "autoInsertSpace",
    "href",
    "target",
    "htmlType",
    "class",
    "style",
    "classes",
    "styles",
    "children",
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
