import { createEffect, createMemo, createSignal, omit, Show, useContext, type ParentProps } from "solid-js";
import type { JSX } from "@solidjs/web";
import {
  ANTD_PRESET_COLORS,
  LoaderIcon,
  resolveSemantic,
  triggerWave,
  type AntdPresetColorKey,
  type SemanticProps,
} from "_utils/index";
import { useComponentConfig, useConfig } from "_hooks/useConfig";
import { useResolvedDark } from "_hooks/useTheme";
import type { SizeType } from "../config-provider/context";
import { SpaceCompactContext } from "../space/context";
import "./style/index.less";

export type ButtonSlots = "root" | "icon" | "content";
export type ButtonType = "primary" | "default" | "dashed" | "text" | "link" | "secondary" | "ghost";
export type ButtonVariant = "solid" | "outlined" | "dashed" | "filled" | "text" | "link";
export type ButtonColor = "default" | "primary" | "danger" | "success" | "warning" | AntdPresetColorKey;
export type ButtonShape = "default" | "circle" | "round";
export type ButtonHTMLType = "submit" | "button" | "reset";

export type ButtonLoadingConfig = {
  delay?: number;
  icon?: JSX.Element;
};

export interface ButtonProps extends ParentProps, SemanticProps<ButtonSlots> {
  prefixCls?: string;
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
  const isDark = useResolvedDark(() => config().theme?.mode);
  const semantic = resolveSemantic(cfgPart, () => props);
  const prefix = () => config().getPrefixCls("btn", props.prefixCls);

  const [innerLoading, setInnerLoading] = createSignal(false);
  let btnRef: HTMLButtonElement | HTMLAnchorElement | undefined;

  const loadingDelay = createMemo(() => {
    if (typeof props.loading === "object" && props.loading?.delay) {
      return props.loading.delay;
    }
    return 0;
  });

  createEffect(
    () => ({ loading: Boolean(props.loading), delay: loadingDelay() }),
    ({ loading, delay }) => {
      if (!loading) {
        setInnerLoading(false);
        return;
      }
      if (delay > 0) {
        const timer = window.setTimeout(() => setInnerLoading(true), delay);
        return () => window.clearTimeout(timer);
      }
      setInnerLoading(true);
    }
  );

  const resolvedSize = createMemo<SizeType>(
    () => props.size ?? compact().compactSize ?? config().componentSize ?? "middle"
  );

  const resolvedDisabled = createMemo(
    () => Boolean(props.disabled ?? config().componentDisabled)
  );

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
    } as JSX.CSSProperties;
  });

  const loadingIcon = createMemo(() => {
    if (typeof props.loading === "object" && props.loading?.icon) {
      return props.loading.icon;
    }
    return <LoaderIcon class={`${prefix()}-spin`} />;
  });

  const isIconOnly = createMemo(
    () =>
      (props.children === undefined || props.children === null || props.children === "") &&
      Boolean(props.icon || innerLoading())
  );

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
      props.ghost && `${prefix()}-background-ghost`,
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
      const { color } = resolvedVisual();
      const waveColor =
        color === "danger"
          ? "var(--sui-error)"
          : color === "success"
            ? "var(--sui-success)"
            : color === "warning"
              ? "var(--sui-warning)"
              : color in ANTD_PRESET_COLORS
                ? ANTD_PRESET_COLORS[color as AntdPresetColorKey][isDark() ? "dark" : "light"].solid
                : "var(--sui-primary)";
      triggerWave(btnRef, waveColor);
    }
    if (props.onClick) {
      (props.onClick as (ev: MouseEvent) => void)(e);
    }
  };

  const renderIcon = () => (
    <Show when={innerLoading() || props.icon}>
      <span class={semantic.cls("icon", `${prefix()}-icon`)} style={semantic.sty("icon")}>
        {innerLoading() ? loadingIcon() : props.icon}
      </span>
    </Show>
  );

  const formattedChildren = createMemo(() => {
    if (props.icon || innerLoading()) return props.children;
    return formatTwoCnChars(props.children, autoInsertSpace());
  });

  const renderContent = () => (
    <>
      <Show when={iconPos() === "start"}>{renderIcon()}</Show>
      <Show when={props.children !== undefined && props.children !== null && props.children !== ""}>
        <span class={semantic.cls("content", `${prefix()}-content`)} style={semantic.sty("content")}>
          {formattedChildren()}
        </span>
      </Show>
      <Show when={iconPos() === "end"}>{renderIcon()}</Show>
    </>
  );

  const rest = omit(
    props,
    "prefixCls",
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
      when={props.href !== undefined && !resolvedDisabled()}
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
        href={props.href}
        target={props.target}
        rel={props.target === "_blank" ? "noopener noreferrer" : undefined}
        class={rootClass()}
        style={semantic.sty("root", presetVars())}
        aria-busy={innerLoading() ? "true" : undefined}
        onClick={handleClick}
      >
        {renderContent()}
      </a>
    </Show>
  );
}

export default Button;
