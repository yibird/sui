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
import type { JSX } from "@solidjs/web";
import {
  ArrowUpIcon,
  CloseIcon,
  cx,
  FileTextIcon,
  getScrollTop,
  isBrowser,
  PlusIcon,
  prefersReducedMotion,
  resolveSemantic,
  scrollToTarget,
  triggerWave,
  type SemanticProps,
} from "_utils/index";
import { useComponentConfig, useConfig } from "_hooks/useConfig";
import { useControlledState } from "_hooks/useControlledState";
import { useLocale } from "_hooks/useLocale";
import { Popup } from "../_internal/Popup";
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
  const prefix = () => config().getPrefixCls("float-btn");

  const shape = () => props.shape ?? groupCtx().shape ?? "circle";
  const type = () => props.type ?? "default";
  const resolvedIcon = resolveChildren(() => props.icon);
  const resolvedDesc = resolveChildren(() => props.description);
  const resolvedTip = resolveChildren(() => props.tooltip);
  const tipId = `s-fb-tip-${createUniqueId()}`;

  const [hovered, setHovered] = createSignal(false);
  const [btnEl, setBtnEl] = createSignal<HTMLButtonElement | HTMLAnchorElement | null>(null);

  const hasTip = () => resolvedTip() !== undefined && resolvedTip() !== null;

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

  const showTooltip = () => {
    if (!hasTip()) return;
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
    const el = btnEl();
    if (!config().wave?.disabled && el) {
      triggerWave(el, "var(--s-primary)", config().prefixCls);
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
    "aria-describedby": hovered() && hasTip() ? tipId : undefined,
  });

  return (
    <>
      <Show
        when={props.href !== undefined}
        fallback={
          <button
            {...sharedProps()}
            ref={setBtnEl}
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
          ref={setBtnEl}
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
      <Popup
        open={hovered() && hasTip()}
        onOpenChange={setHovered}
        motion="zoom"
        externalTrigger={btnEl}
        placement={props.tooltipPlacement ?? "left"}
        trigger={[]}
        arrow
        arrowClass={`${prefix()}-tooltip-arrow`}
        arrowBg="var(--s-color-bg-spotlight)"
        role="tooltip"
        overlayId={tipId}
        overlayClass={`${prefix()}-tooltip`}
        overlay={() => <div class={`${prefix()}-tooltip-inner`}>{resolvedTip()}</div>}
      />
    </>
  );
}

function FloatButtonGroup(props: FloatButtonGroupProps) {
  const config = useConfig();
  const cfgPart = useComponentConfig("floatButton");
  const locale = useLocale("FloatButton");
  const semantic = resolveSemantic(cfgPart as never, () => props);
  const prefix = () => config().getPrefixCls("float-btn-group");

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

  const shape = () => props.shape ?? "circle";
  const placement = () => props.placement ?? "top";
  const isTriggerMode = () => props.trigger === "click" || props.trigger === "hover";
  const groupCtxValue = createMemo(() => ({ inGroup: true, shape: shape() }));

  const [listMounted, setListMounted] = createSignal(untrack(() => !isTriggerMode() || open()));
  const [listClosing, setListClosing] = createSignal(false);
  let listExitTimer: number | undefined;

  createEffect(
    () => ({ isOpen: open(), triggerMode: isTriggerMode() }),
    ({ isOpen, triggerMode }) => {
      if (listExitTimer !== undefined) {
        window.clearTimeout(listExitTimer);
        listExitTimer = undefined;
      }
      if (!triggerMode || isOpen) {
        setListClosing(false);
        setListMounted(true);
        return;
      }
      if (!untrack(listMounted)) return;
      if (prefersReducedMotion()) {
        setListClosing(false);
        setListMounted(false);
        return;
      }
      setListClosing(true);
      listExitTimer = window.setTimeout(() => {
        listExitTimer = undefined;
        setListClosing(false);
        setListMounted(false);
      }, 180);
    }
  );

  onSettled(() => () => {
    if (leaveTimer !== undefined) window.clearTimeout(leaveTimer);
    if (listExitTimer !== undefined) window.clearTimeout(listExitTimer);
  });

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
        <Show when={!isTriggerMode() || listMounted()}>
          <div
            class={semantic.cls(
              "list",
              `${prefix()}-list`,
              listClosing() && `${prefix()}-list-closing`
            )}
            style={semantic.sty("list")}
          >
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
  const config = useConfig();
  const locale = useLocale("FloatButton");
  const visibilityHeight = () => props.visibilityHeight ?? 400;
  const [visible, setVisible] = createSignal(false);
  const [mounted, setMounted] = createSignal(false);
  const [closing, setClosing] = createSignal(false);
  let exitTimer: number | undefined;

  const getTarget = () => (props.target ? props.target() : window);
  const rest = omit(props, "target", "visibilityHeight", "duration", "class");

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

  createEffect(visible, (isVis) => {
    if (exitTimer !== undefined) {
      window.clearTimeout(exitTimer);
      exitTimer = undefined;
    }
    if (isVis) {
      setClosing(false);
      setMounted(true);
      return;
    }
    if (!untrack(mounted)) return;
    if (prefersReducedMotion()) {
      setClosing(false);
      setMounted(false);
      return;
    }
    setClosing(true);
    exitTimer = window.setTimeout(() => {
      exitTimer = undefined;
      setClosing(false);
      setMounted(false);
    }, 180);
  });

  onSettled(() => () => {
    if (exitTimer !== undefined) window.clearTimeout(exitTimer);
  });

  const handleClick = (e: MouseEvent) => {
    const target = getTarget();
    if (target) {
      scrollToTarget(target, 0, props.duration ?? 450);
    }
    (props.onClick as ((ev: MouseEvent) => void) | undefined)?.(e);
  };

  return (
    <Show when={mounted()}>
      <FloatButtonBase
        {...rest}
        class={cx(props.class, closing() && `${config().getPrefixCls("float-btn")}-closing`)}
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
