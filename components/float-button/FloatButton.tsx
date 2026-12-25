import {
  children as resolveChildren,
  createContext,
  createEffect,
  createMemo,
  createSignal,
  createUniqueId,
  omit,
  onSettled,
  Show,
  untrack,
  useContext,
  type Accessor,
  type ParentProps,
} from "solid-js";
import { Portal, type JSX } from "@solidjs/web";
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
  tooltipPlacement?: "top" | "bottom" | "left" | "right";
  type?: FloatButtonType;
  shape?: FloatButtonShape;
  badge?: FloatButtonBadgeProps;
  href?: string;
  target?: string;
  "aria-label"?: string;
  "aria-expanded"?: "true" | "false";
  onClick?: JSX.EventHandler<HTMLButtonElement | HTMLAnchorElement, MouseEvent>;
}

export interface FloatButtonGroupProps
  extends ParentProps, SemanticProps<"root" | "list" | "trigger"> {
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

const FloatButtonGroupContext = createContext<
  Accessor<{ inGroup: boolean; shape?: FloatButtonShape }>
>(() => ({ inGroup: false }));

function FloatButtonBase(props: FloatButtonProps) {
  const config = useConfig();
  const cfgPart = useComponentConfig("floatButton");
  const groupCtx = useContext(FloatButtonGroupContext);
  const semantic = resolveSemantic(cfgPart, () => props);
  const prefix = () => config().getPrefixCls("float-btn", props.prefixCls);

  const shape = () => props.shape ?? groupCtx().shape ?? "circle";
  const type = () => props.type ?? "default";
  const resolvedIcon = resolveChildren(() => props.icon);
  const resolvedDesc = resolveChildren(() => props.description);
  const resolvedTip = resolveChildren(() => props.tooltip);
  const tipId = `s-fb-tip-${createUniqueId()}`;

  const [hovered, setHovered] = createSignal(false);
  const [tooltipPos, setTooltipPos] = createSignal<{
    top: number;
    left: number;
    place: "top" | "bottom" | "left" | "right";
  }>({
    top: 0,
    left: 0,
    place: "left",
  });
  let btnEl: HTMLButtonElement | HTMLAnchorElement | undefined;

  const rootClass = () =>
    semantic.cls(
      "root",
      prefix(),
      `${prefix()}-${type()}`,
      `${prefix()}-${shape()}`,
      resolvedDesc() !== undefined && `${prefix()}-with-description`,
      groupCtx().inGroup && `${prefix()}-in-group`
    );

  const titleStr = () => {
    const t = resolvedTip();
    return typeof t === "string" ? t : undefined;
  };

  const updateTooltipPos = () => {
    if (!isBrowser || !btnEl) return;
    const rect = btnEl.getBoundingClientRect();
    let place = props.tooltipPlacement ?? "left";
    if (!props.tooltipPlacement) {
      if (rect.left < 110) place = "top";
    }
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    if (place === "top") {
      setTooltipPos({
        top: Math.max(8, rect.top - 10),
        left: Math.max(16, Math.min(vw - 16, rect.left + rect.width / 2)),
        place,
      });
    } else if (place === "bottom") {
      setTooltipPos({
        top: Math.min(vh - 8, rect.bottom + 10),
        left: Math.max(16, Math.min(vw - 16, rect.left + rect.width / 2)),
        place,
      });
    } else if (place === "right") {
      setTooltipPos({
        top: Math.max(16, Math.min(vh - 16, rect.top + rect.height / 2)),
        left: Math.min(vw - 16, rect.right + 10),
        place,
      });
    } else {
      setTooltipPos({
        top: Math.max(16, Math.min(vh - 16, rect.top + rect.height / 2)),
        left: Math.max(16, rect.left - 10),
        place: "left",
      });
    }
  };

  createEffect(hovered, (isHov) => {
    if (!isBrowser || !isHov) return;
    const onMove = () => updateTooltipPos();
    window.addEventListener("scroll", onMove, true);
    window.addEventListener("resize", onMove);
    return () => {
      window.removeEventListener("scroll", onMove, true);
      window.removeEventListener("resize", onMove);
    };
  });

  const showTooltip = () => {
    if (resolvedTip() === undefined || resolvedTip() === null) return;
    updateTooltipPos();
    setHovered(true);
  };

  const hideTooltip = () => {
    setHovered(false);
  };

  const renderInner = () => (
    <span class={semantic.cls("body", `${prefix()}-body`)} style={semantic.sty("body")}>
      <span class={semantic.cls("content", `${prefix()}-content`)} style={semantic.sty("content")}>
        <Show when={resolvedIcon() !== undefined || resolvedDesc() === undefined}>
          <span class={semantic.cls("icon", `${prefix()}-icon`)} style={semantic.sty("icon")}>
            {resolvedIcon() ?? <FileTextIcon size={18} />}
          </span>
        </Show>
        <Show when={resolvedDesc() !== undefined}>
          <span
            class={semantic.cls("description", `${prefix()}-description`)}
            style={semantic.sty("description")}
          >
            {resolvedDesc()}
          </span>
        </Show>
      </span>
      <Show when={props.badge && (props.badge.dot || (props.badge.count ?? 0) > 0)}>
        <span
          class={`${prefix()}-badge ${props.badge?.dot ? `${prefix()}-badge-dot` : ""}`}
          style={props.badge?.color ? { background: props.badge.color } : undefined}
        >
          {props.badge?.dot ? null : props.badge?.count}
        </span>
      </Show>
    </span>
  );

  const handleClick = (e: MouseEvent) => {
    if (!config().wave?.disabled && btnEl) {
      triggerWave(btnEl, "var(--s-primary)", config().prefixCls);
    }
    if (props.onClick) {
      (props.onClick as (ev: MouseEvent) => void)(e);
    }
  };

  const sharedProps = () => ({
    class: rootClass(),
    style: semantic.sty("root"),
    "aria-label": props["aria-label"] ?? titleStr(),
    "aria-expanded": props["aria-expanded"],
    "aria-describedby": hovered() && resolvedTip() !== undefined ? tipId : undefined,
  });

  return (
    <>
      <Show
        when={props.href !== undefined}
        fallback={
          <button
            {...sharedProps()}
            ref={(el) => {
              btnEl = el;
            }}
            type="button"
            onMouseEnter={showTooltip}
            onMouseLeave={hideTooltip}
            onFocus={showTooltip}
            onBlur={hideTooltip}
            onClick={handleClick}
          >
            {renderInner()}
          </button>
        }
      >
        <a
          {...sharedProps()}
          ref={(el) => {
            btnEl = el;
          }}
          href={props.href}
          target={props.target}
          rel={props.target === "_blank" ? "noopener noreferrer" : undefined}
          onMouseEnter={showTooltip}
          onMouseLeave={hideTooltip}
          onFocus={showTooltip}
          onBlur={hideTooltip}
          onClick={handleClick}
        >
          {renderInner()}
        </a>
      </Show>
      <Show when={resolvedTip() !== undefined && hovered()}>
        <Portal>
          <span
            id={tipId}
            class={`${prefix()}-tooltip ${prefix()}-tooltip-${tooltipPos().place}`}
            style={{ top: `${tooltipPos().top}px`, left: `${tooltipPos().left}px` }}
            role="tooltip"
          >
            {resolvedTip()}
          </span>
        </Portal>
      </Show>
    </>
  );
}

function FloatButtonGroup(props: FloatButtonGroupProps) {
  const config = useConfig();
  const cfgPart = useComponentConfig("floatButton");
  const locale = useLocale("FloatButton");
  const semantic = resolveSemantic(cfgPart as never, () => props);
  const prefix = () => config().getPrefixCls("float-btn-group", props.prefixCls);

  const [open, setOpen] = useControlledState<boolean>({
    value: () => props.open,
    defaultValue: untrack(() => props.defaultOpen ?? false),
    onChange: (next) => props.onOpenChange?.(next),
  });

  let groupRef: HTMLDivElement | undefined;
  let leaveTimer: number | undefined;

  // Outside click & Escape dismiss for trigger modes
  createEffect(
    () => ({ isOpen: open(), trigger: props.trigger }),
    ({ isOpen, trigger }) => {
      if (!isBrowser || !isOpen) return;
      const onDocClick = (e: MouseEvent) => {
        if (trigger === "click" && groupRef && !groupRef.contains(e.target as Node)) {
          setOpen(false);
        }
      };
      const onKey = (e: KeyboardEvent) => {
        if (e.key === "Escape") setOpen(false);
      };
      document.addEventListener("mousedown", onDocClick);
      document.addEventListener("keydown", onKey);
      return () => {
        document.removeEventListener("mousedown", onDocClick);
        document.removeEventListener("keydown", onKey);
      };
    }
  );

  onSettled(() => () => {
    if (leaveTimer !== undefined) window.clearTimeout(leaveTimer);
  });

  const shape = () => props.shape ?? "circle";
  const placement = () => props.placement ?? "top";
  const isTriggerMode = () => props.trigger === "click" || props.trigger === "hover";
  const groupCtxValue = createMemo(() => ({ inGroup: true, shape: shape() }));

  return (
    <FloatButtonGroupContext value={groupCtxValue}>
      <div
        ref={(el) => {
          groupRef = el;
        }}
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
          if (leaveTimer !== undefined) {
            window.clearTimeout(leaveTimer);
            leaveTimer = undefined;
          }
          if (props.trigger === "hover") setOpen(true);
        }}
        onMouseLeave={() => {
          if (props.trigger === "hover") {
            leaveTimer = window.setTimeout(() => setOpen(false), 120);
          }
        }}
        onFocusIn={() => {
          if (props.trigger === "hover") setOpen(true);
        }}
        onFocusOut={(e) => {
          if (
            props.trigger === "hover" &&
            !e.currentTarget.contains(e.relatedTarget as Node | null)
          ) {
            setOpen(false);
          }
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
            aria-expanded={open() ? "true" : "false"}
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
  const rest = omit(props, "target", "visibilityHeight", "duration");

  const bindScroll = (threshold: number, target: HTMLElement | Window | Document | undefined) => {
    if (!isBrowser) return;
    if (!target) {
      setVisible(false);
      return;
    }
    const onScroll = () => setVisible(getScrollTop(target) >= threshold);
    onScroll();
    target.addEventListener("scroll", onScroll, { passive: true });
    return () => target.removeEventListener("scroll", onScroll);
  };

  createEffect(
    () => ({ threshold: visibilityHeight(), target: props.target ? props.target() : window }),
    ({ threshold, target }) => bindScroll(threshold, target)
  );

  const handleClick = (e: MouseEvent) => {
    const target = getTarget();
    if (target) {
      scrollToTarget(target, 0, props.duration ?? 450);
    }
    (props.onClick as ((ev: MouseEvent) => void) | undefined)?.(e);
  };

  return (
    <Show when={visible()}>
      <FloatButtonBase
        {...rest}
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
