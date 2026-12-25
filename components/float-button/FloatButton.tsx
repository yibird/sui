import { createContext, createEffect, createSignal, onSettled, Show, useContext, type ParentProps } from "solid-js";
import type { JSX } from "@solidjs/web";
import {
  ArrowUpIcon,
  CloseIcon,
  FileTextIcon,
  getScrollTop,
  isBrowser,
  PlusIcon,
  resolveSemantic,
  scrollToTarget,
  triggerWave,
  type SemanticProps,
} from "_utils/index";
import { useComponentConfig, useConfig } from "_hooks/useConfig";
import { useControlledState } from "_hooks/useControlledState";
import { useLocale } from "_hooks/useLocale";
import "./style/index.less";

export type FloatButtonSlots = "root" | "body" | "content" | "icon" | "description";
export type FloatButtonShape = "circle" | "square";
export type FloatButtonType = "default" | "primary";

export interface FloatButtonBadgeProps {
  dot?: boolean;
  count?: number;
  color?: string;
}

export interface FloatButtonProps extends SemanticProps<FloatButtonSlots> {
  prefixCls?: string;
  icon?: JSX.Element;
  description?: JSX.Element;
  tooltip?: JSX.Element;
  type?: FloatButtonType;
  shape?: FloatButtonShape;
  badge?: FloatButtonBadgeProps;
  href?: string;
  target?: string;
  "aria-label"?: string;
  onClick?: JSX.EventHandler<HTMLButtonElement | HTMLAnchorElement, MouseEvent>;
}

export interface FloatButtonGroupProps
  extends ParentProps,
    SemanticProps<"root" | "list" | "trigger"> {
  prefixCls?: string;
  shape?: FloatButtonShape;
  type?: FloatButtonType;
  trigger?: "click" | "hover";
  open?: boolean;
  defaultOpen?: boolean;
  placement?: "top" | "bottom" | "left" | "right";
  icon?: JSX.Element;
  closeIcon?: JSX.Element;
  onOpenChange?: (open: boolean) => void;
}

export interface BackTopProps extends Omit<FloatButtonProps, "target"> {
  visibilityHeight?: number;
  target?: () => HTMLElement | Window | Document;
  duration?: number;
}

const FloatButtonGroupContext = createContext<{ inGroup: boolean; shape?: FloatButtonShape }>({
  inGroup: false,
});

function FloatButtonBase(props: FloatButtonProps) {
  const config = useConfig();
  const cfgPart = useComponentConfig("floatButton");
  const groupCtx = useContext(FloatButtonGroupContext);
  const semantic = resolveSemantic(cfgPart, () => props);
  const prefix = () => config().getPrefixCls("float-btn", props.prefixCls);

  const shape = () => props.shape ?? groupCtx.shape ?? "circle";
  const type = () => props.type ?? "default";
  const [hovered, setHovered] = createSignal(false);
  let btnEl: HTMLButtonElement | HTMLAnchorElement | undefined;

  const rootClass = () =>
    semantic.cls(
      "root",
      prefix(),
      `${prefix()}-${type()}`,
      `${prefix()}-${shape()}`,
      groupCtx.inGroup && `${prefix()}-in-group`
    );

  const titleStr = () => (typeof props.tooltip === "string" ? props.tooltip : undefined);

  const renderInner = () => (
    <div class={semantic.cls("body", `${prefix()}-body`)} style={semantic.sty("body")}>
      <div class={semantic.cls("content", `${prefix()}-content`)} style={semantic.sty("content")}>
        <Show when={props.icon !== undefined || props.description === undefined}>
          <span class={semantic.cls("icon", `${prefix()}-icon`)} style={semantic.sty("icon")}>
            {props.icon ?? <FileTextIcon size={18} />}
          </span>
        </Show>
        <Show when={props.description !== undefined}>
          <span
            class={semantic.cls("description", `${prefix()}-description`)}
            style={semantic.sty("description")}
          >
            {props.description}
          </span>
        </Show>
      </div>
      <Show when={props.badge && (props.badge.dot || (props.badge.count ?? 0) > 0)}>
        <span
          class={`${prefix()}-badge ${props.badge?.dot ? `${prefix()}-badge-dot` : ""}`}
          style={props.badge?.color ? { background: props.badge.color } : undefined}
        >
          {props.badge?.dot ? null : props.badge?.count}
        </span>
      </Show>
      <Show when={props.tooltip !== undefined && hovered()}>
        <span class={`${prefix()}-tooltip`} role="tooltip">
          {props.tooltip}
        </span>
      </Show>
    </div>
  );

  const handleClick = (e: MouseEvent) => {
    if (!config().wave?.disabled && btnEl) {
      triggerWave(btnEl, type() === "primary" ? "var(--sui-primary)" : undefined);
    }
    (props.onClick as ((ev: MouseEvent) => void) | undefined)?.(e);
  };

  return (
    <Show
      when={props.href !== undefined}
      fallback={
        <button
          ref={(el) => {
            btnEl = el;
          }}
          type="button"
          class={rootClass()}
          style={semantic.sty("root")}
          aria-label={props["aria-label"] ?? titleStr()}
          onMouseEnter={() => setHovered(true)}
          onMouseLeave={() => setHovered(false)}
          onFocus={() => setHovered(true)}
          onBlur={() => setHovered(false)}
          onClick={handleClick}
        >
          {renderInner()}
        </button>
      }
    >
      <a
        ref={(el) => {
          btnEl = el;
        }}
        href={props.href}
        target={props.target}
        rel={props.target === "_blank" ? "noopener noreferrer" : undefined}
        class={rootClass()}
        style={semantic.sty("root")}
        aria-label={props["aria-label"] ?? titleStr()}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        onClick={handleClick}
      >
        {renderInner()}
      </a>
    </Show>
  );
}

function FloatButtonGroup(props: FloatButtonGroupProps) {
  const config = useConfig();
  const locale = useLocale("FloatButton");
  const semantic = resolveSemantic(() => undefined, () => props);
  const prefix = () => config().getPrefixCls("float-btn-group", props.prefixCls);

  const [open, setOpen] = useControlledState<boolean>({
    value: () => props.open,
    defaultValue: props.defaultOpen ?? false,
    onChange: (next) => props.onOpenChange?.(next),
  });

  let groupRef: HTMLDivElement | undefined;

  // Outside click dismiss for trigger="click" (Antd behavior)
  createEffect(
    () => ({ isOpen: open(), trigger: props.trigger }),
    ({ isOpen, trigger }) => {
      if (!isBrowser || !isOpen || trigger !== "click") return;
      const onDocClick = (e: MouseEvent) => {
        if (groupRef && !groupRef.contains(e.target as Node)) {
          setOpen(false);
        }
      };
      document.addEventListener("mousedown", onDocClick);
      return () => document.removeEventListener("mousedown", onDocClick);
    }
  );

  const shape = () => props.shape ?? "circle";
  const placement = () => props.placement ?? "top";
  const isTriggerMode = () => props.trigger === "click" || props.trigger === "hover";

  return (
    <FloatButtonGroupContext value={{ inGroup: true, shape: shape() }}>
      <div
        ref={groupRef}
        class={semantic.cls(
          "root",
          prefix(),
          `${prefix()}-${shape()}`,
          `${prefix()}-placement-${placement()}`,
          isTriggerMode() && `${prefix()}-trigger-mode`,
          open() && `${prefix()}-open`
        )}
        style={semantic.sty("root")}
        onMouseEnter={() => {
          if (props.trigger === "hover") setOpen(true);
        }}
        onMouseLeave={() => {
          if (props.trigger === "hover") setOpen(false);
        }}
      >
        <Show when={!isTriggerMode() || open()}>
          <div class={semantic.cls("list", `${prefix()}-list`)} style={semantic.sty("list")}>
            {props.children}
          </div>
        </Show>
        <Show when={isTriggerMode()}>
          <FloatButtonBase
            type={props.type ?? "primary"}
            shape={shape()}
            class={semantic.cls("trigger", `${prefix()}-trigger`)}
            style={semantic.sty("trigger")}
            aria-label={open() ? locale().closeMenu : locale().openMenu}
            icon={
              open()
                ? (props.closeIcon ?? <CloseIcon size={18} />)
                : (props.icon ?? <PlusIcon size={18} />)
            }
            onClick={() => {
              if (props.trigger === "click") setOpen((prev) => !prev);
            }}
          />
        </Show>
      </div>
    </FloatButtonGroupContext>
  );
}

function BackTop(props: BackTopProps) {
  const locale = useLocale("FloatButton");
  const visibilityHeight = () => props.visibilityHeight ?? 400;
  const [visible, setVisible] = createSignal(false);

  const getTarget = () => (props.target ? props.target() : window);
  const omitTarget = () => {
    const { target: _, visibilityHeight: __, duration: ___, ...rest } = props;
    return rest;
  };

  createEffect(
    () => visibilityHeight(),
    (threshold) => {
      if (!isBrowser) return;
      const target = getTarget();
      const onScroll = () => setVisible(getScrollTop(target) >= threshold);
      onScroll();
      target.addEventListener("scroll", onScroll, { passive: true });
      return () => target.removeEventListener("scroll", onScroll);
    }
  );

  onSettled(() => {
    if (!isBrowser) return;
    setVisible(getScrollTop(getTarget()) >= visibilityHeight());
  });

  const handleClick = (e: MouseEvent) => {
    scrollToTarget(getTarget(), 0, props.duration ?? 450);
    (props.onClick as ((ev: MouseEvent) => void) | undefined)?.(e);
  };

  return (
    <Show when={visible()}>
      <FloatButtonBase
        {...omitTarget()}
        icon={props.icon ?? <ArrowUpIcon size={18} />}
        tooltip={props.tooltip ?? locale().backTop}
        aria-label={props["aria-label"] ?? locale().backTop}
        onClick={handleClick}
      />
    </Show>
  );
}

export const FloatButton = Object.assign(FloatButtonBase, {
  Group: FloatButtonGroup,
  BackTop,
});
export { FloatButtonGroup, BackTop };
export default FloatButton;
