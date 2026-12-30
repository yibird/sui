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
} from "solid-js";
import {
  clamp,
  cx,
  getScrollTop,
  isArray,
  isBrowser,
  isNode,
  isNullish,
  isObject,
  isString,
  observeDocumentEvent,
  observeWindowEvent,
  prefersReducedMotion,
  resolveSemantic,
  scrollToTarget,
  triggerWave,
} from "_utils/index";
import { ArrowUp, Close, FileText, Plus } from "_icon";
import { useComponentConfig, useConfig } from "_hooks/useConfig";
import { useControlledState } from "_hooks/useControlledState";
import { useLocale } from "_hooks/useLocale";
import { useRafFn } from "_hooks/useRafFn";
import { Popup } from "../_internal/Popup";
import type { JSX } from "@solidjs/web";
import type {
  BackTopProps,
  FloatButtonGroupProps,
  FloatButtonProps,
  FloatButtonShape,
} from "./types";
import type { TooltipProps } from "../tooltip/types";
import "./style/index.less";

function resolveFloatTooltip(
  raw: FloatButtonProps["tooltip"]
): Omit<TooltipProps, "children"> | undefined {
  if (isNullish(raw) || raw === false || raw === "") return undefined;
  if (isObject(raw) && !isNode(raw) && !isArray(raw) && "title" in raw) {
    return raw as Omit<TooltipProps, "children">;
  }
  return { title: raw as JSX.Element };
}

interface GroupCtxValue {
  inGroup: boolean;
  shape?: FloatButtonShape;
  itemClass?: () => string;
  itemStyle?: () => JSX.CSSProperties | undefined;
  itemIconClass?: () => string;
  itemIconStyle?: () => JSX.CSSProperties | undefined;
  itemContentClass?: () => string;
  itemContentStyle?: () => JSX.CSSProperties | undefined;
}

const FloatButtonGroupContext = createContext<Accessor<GroupCtxValue>>(() => ({
  inGroup: false,
}));

function FloatButtonCore(
  props: FloatButtonProps & {
    onEl?: (el: HTMLButtonElement | HTMLAnchorElement | null) => void;
  }
) {
  const config = useConfig();
  const cfgPart = useComponentConfig("floatButton");
  const groupCtx = useContext(FloatButtonGroupContext);
  const semantic = resolveSemantic(cfgPart, () => props);
  const prefix = () => config().getPrefixCls("float-btn", props.prefixCls);

  const shape = () => props.shape ?? groupCtx().shape ?? "circle";
  const type = () => props.type ?? "default";
  const resolvedIcon = resolveChildren(() => props.icon);
  const resolvedDesc = resolveChildren(() => props.content ?? props.description);
  const tipConfig = createMemo(() => resolveFloatTooltip(props.tooltip));
  const resolvedTip = resolveChildren(() => {
    const t = tipConfig()?.title;
    return typeof t === "function" ? (t as () => JSX.Element)() : t;
  });
  const tipId = `s-fb-tip-${createUniqueId()}`;

  const [hovered, setHovered] = createSignal(false);
  const [btnEl, setBtnEl] = createSignal<HTMLButtonElement | HTMLAnchorElement | null>(null);
  const assignBtnEl = (el: HTMLButtonElement | HTMLAnchorElement | null) => {
    setBtnEl(el);
    props.onEl?.(el);
  };
  onSettled(() => () => {
    props.onEl?.(null);
  });

  const hasTip = () => Boolean(tipConfig()) && !isNullish(resolvedTip());

  const rootClass = () =>
    semantic.cls(
      "root",
      prefix(),
      `${prefix()}-${type()}`,
      `${prefix()}-${shape()}`,
      resolvedDesc() !== undefined && `${prefix()}-with-description`,
      groupCtx().inGroup && `${prefix()}-in-group`,
      props.disabled && `${prefix()}-disabled`,
      config().direction === "rtl" && `${prefix()}-rtl`,
      groupCtx().itemClass?.()
    );

  const titleStr = () => {
    const t = resolvedTip();
    return isString(t) ? t : undefined;
  };

  const showTooltip = () => {
    if (!hasTip()) return;
    setHovered(true);
  };

  const hideTooltip = () => {
    setHovered(false);
  };

  const badgeText = () => {
    const b = props.badge;
    if (!b || b.dot) return null;
    const count = b.count ?? 0;
    const overflow = b.overflowCount ?? 99;
    return count > overflow ? `${overflow}+` : count;
  };

  const renderBadge = () => (
    <Show when={props.badge && (props.badge.dot || (props.badge.count ?? 0) > 0)}>
      <span
        class={cx(
          `${prefix()}-badge`,
          props.badge?.dot && `${prefix()}-badge-dot`,
          props.badge?.class
        )}
        style={props.badge?.color ? { background: props.badge.color } : undefined}
      >
        {badgeText()}
      </span>
    </Show>
  );

  const renderInner = () => (
    <>
      <span class={semantic.cls("body", `${prefix()}-body`)} style={semantic.sty("body")}>
        <span
          class={semantic.cls("content", `${prefix()}-content`, groupCtx().itemContentClass?.())}
          style={semantic.sty("content", groupCtx().itemContentStyle?.())}
        >
          <Show when={resolvedIcon() !== undefined || resolvedDesc() === undefined}>
            <span
              class={semantic.cls("icon", `${prefix()}-icon`, groupCtx().itemIconClass?.())}
              style={semantic.sty("icon", groupCtx().itemIconStyle?.())}
            >
              {resolvedIcon() ?? <FileText size={18} />}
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
      </span>
      {renderBadge()}
    </>
  );

  const handleClick = (e: MouseEvent) => {
    if (props.disabled) {
      e.preventDefault();
      return;
    }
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
    style: semantic.sty("root", groupCtx().itemStyle?.()),
    "aria-label": props["aria-label"] ?? props.ariaLabel ?? titleStr(),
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
            ref={assignBtnEl}
            type={props.htmlType ?? "button"}
            disabled={props.disabled}
            onMouseEnter={(e) => {
              showTooltip();
              (props.onMouseEnter as ((ev: MouseEvent) => void) | undefined)?.(e);
            }}
            onMouseLeave={(e) => {
              hideTooltip();
              (props.onMouseLeave as ((ev: MouseEvent) => void) | undefined)?.(e);
            }}
            onFocus={(e) => {
              showTooltip();
              (props.onFocus as ((ev: FocusEvent) => void) | undefined)?.(e);
            }}
            onBlur={(e) => {
              hideTooltip();
              (props.onBlur as ((ev: FocusEvent) => void) | undefined)?.(e);
            }}
            onClick={handleClick}
          >
            {renderInner()}
          </button>
        }
      >
        <a
          {...sharedProps()}
          ref={assignBtnEl}
          href={props.disabled ? undefined : props.href}
          target={props.target}
          rel={props.target === "_blank" ? "noopener noreferrer" : undefined}
          aria-disabled={props.disabled ? "true" : undefined}
          tabindex={props.disabled ? -1 : undefined}
          onMouseEnter={(e) => {
            showTooltip();
            (props.onMouseEnter as ((ev: MouseEvent) => void) | undefined)?.(e);
          }}
          onMouseLeave={(e) => {
            hideTooltip();
            (props.onMouseLeave as ((ev: MouseEvent) => void) | undefined)?.(e);
          }}
          onFocus={(e) => {
            showTooltip();
            (props.onFocus as ((ev: FocusEvent) => void) | undefined)?.(e);
          }}
          onBlur={(e) => {
            hideTooltip();
            (props.onBlur as ((ev: FocusEvent) => void) | undefined)?.(e);
          }}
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
        placement={tipConfig()?.placement ?? props.tooltipPlacement ?? "left"}
        trigger={[]}
        arrow
        arrowClass={`${prefix()}-tooltip-arrow`}
        arrowBg={tipConfig()?.color ?? "var(--s-color-bg-spotlight)"}
        role="tooltip"
        overlayId={tipId}
        overlayClass={cx(`${prefix()}-tooltip`, tipConfig()?.overlayClassName)}
        overlayStyle={
          tipConfig()?.color || tipConfig()?.overlayStyle
            ? ({
                ...tipConfig()?.overlayStyle,
                ...(tipConfig()?.color ? { "--s-tooltip-bg": tipConfig()!.color } : {}),
              } as JSX.CSSProperties)
            : undefined
        }
        overlay={() => <div class={`${prefix()}-tooltip-inner`}>{resolvedTip()}</div>}
      />
    </>
  );
}

function FloatButtonBase(props: FloatButtonProps) {
  return <FloatButtonCore {...props} />;
}

function FloatButtonGroup(props: FloatButtonGroupProps) {
  const config = useConfig();
  const cfgPart = useComponentConfig("floatButtonGroup");
  const locale = useLocale("FloatButton");
  const semantic = resolveSemantic(cfgPart, () => props);
  const prefix = () => config().getPrefixCls("float-btn-group", props.prefixCls);

  const [open, setOpen] = useControlledState<boolean>({
    value: () => props.open,
    defaultValue: untrack(() => props.defaultOpen ?? false),
    onChange: (next) => props.onOpenChange?.(next),
  });

  let groupRef: HTMLDivElement | undefined;
  let leaveTimer: number | undefined;

  // Outside click & Escape dismiss for trigger modes
  const onKey = (e: KeyboardEvent) => {
    if (e.key === "Escape") setOpen(false);
  };

  createEffect(
    () => ({ isOpen: open(), trigger: props.trigger }),
    ({ isOpen, trigger }) => {
      if (!isBrowser || !isOpen) return;
      const onDocClick = (e: MouseEvent) => {
        if (trigger === "click" && groupRef && !groupRef.contains(e.target as Node)) {
          setOpen(false);
        }
      };
      const unsubMouseDown = observeDocumentEvent("mousedown", onDocClick);
      const unsubKeyDown = observeDocumentEvent("keydown", onKey);
      return () => {
        unsubMouseDown();
        unsubKeyDown();
      };
    }
  );

  const shape = () => props.shape ?? "circle";
  const placement = () => props.placement ?? "top";
  const isTriggerMode = () => props.trigger === "click" || props.trigger === "hover";
  const groupCtxValue = createMemo<GroupCtxValue>(() => ({
    inGroup: true,
    shape: shape(),
    itemClass: () => semantic.cls("item"),
    itemStyle: () => semantic.sty("item"),
    itemIconClass: () => semantic.cls("itemIcon"),
    itemIconStyle: () => semantic.sty("itemIcon"),
    itemContentClass: () => semantic.cls("itemContent"),
    itemContentStyle: () => semantic.sty("itemContent"),
  }));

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
      if (
        prefersReducedMotion() ||
        Boolean(groupRef?.closest('[data-motion="off"]')) ||
        (isBrowser && Boolean(document.documentElement.closest('[data-motion="off"]')))
      ) {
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
          open() && `${prefix()}-open`,
          config().direction === "rtl" && `${prefix()}-rtl`
        )}
        style={semantic.sty("root")}
        onMouseEnter={() => {
          if (leaveTimer !== undefined) {
            window.clearTimeout(leaveTimer);
            leaveTimer = undefined;
          }
          if (props.trigger === "hover") setOpen(true);
        }}
        onMouseLeave={(e) => {
          const rel = e.relatedTarget as Node | null;
          if (rel && groupRef?.contains(rel)) return;
          if (props.trigger === "hover") {
            leaveTimer = window.setTimeout(() => {
              leaveTimer = undefined;
              setOpen(false);
            }, 120);
          }
        }}
        onFocusIn={() => {
          if (leaveTimer !== undefined) {
            window.clearTimeout(leaveTimer);
            leaveTimer = undefined;
          }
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
            disabled={props.disabled}
            class={semantic.cls("trigger", `${prefix()}-trigger`)}
            style={semantic.sty("trigger")}
            classes={{
              icon: semantic.cls("triggerIcon"),
              content: semantic.cls("triggerContent"),
            }}
            styles={{
              icon: semantic.sty("triggerIcon"),
              content: semantic.sty("triggerContent"),
            }}
            aria-label={open() ? locale().closeMenu : locale().openMenu}
            aria-expanded={open() ? "true" : "false"}
            icon={
              open()
                ? (props.closeIcon ?? cfgPart()?.closeIcon ?? <Close size={18} />)
                : (props.icon ?? <Plus size={18} />)
            }
            onClick={(e) => {
              props.onClick?.(e as MouseEvent);
              if (props.trigger === "click") setOpen((prev) => !prev);
            }}
          />
        </Show>
      </div>
    </FloatButtonGroupContext>
  );
}

function getMaxScroll(target: HTMLElement | Window | Document): number {
  if (target === window || target === document) {
    const docEl = document.documentElement;
    return Math.max(0, docEl.scrollHeight - window.innerHeight);
  }
  const el = target as HTMLElement;
  return Math.max(0, el.scrollHeight - el.clientHeight);
}

function BackTop(props: BackTopProps) {
  const config = useConfig();
  const cfgPart = useComponentConfig("floatButton");
  const locale = useLocale("FloatButton");
  const visibilityHeight = () => props.visibilityHeight ?? 400;
  const [visible, setVisible] = createSignal(false);
  const [progress, setProgress] = createSignal(0);
  const [mounted, setMounted] = createSignal(false);
  const [closing, setClosing] = createSignal(false);
  let exitTimer: number | undefined;
  let backTopEl: HTMLButtonElement | HTMLAnchorElement | null = null;

  const getTarget = () => (props.target ? props.target() : isBrowser ? window : undefined);
  const rest = omit(
    props,
    "target",
    "visibilityHeight",
    "duration",
    "showProgress",
    "class",
    "style"
  );

  let activeScrollTarget: HTMLElement | Window | Document | undefined;
  let activeThreshold = 400;
  let activeShowProg = false;
  const updateBackTopScroll = () => {
    const target = activeScrollTarget;
    if (!target) return;
    const top = getScrollTop(target);
    setVisible(top >= activeThreshold);
    if (activeShowProg) {
      const max = getMaxScroll(target);
      const raw = max > 0 ? clamp(top / max, 0, 1) : 0;
      setProgress(Math.round(raw * 10000) / 10000);
    }
  };
  const scheduleScrollUpdate = useRafFn(updateBackTopScroll, { leading: true });
  const onBackTopScroll = () => scheduleScrollUpdate();

  const bindScroll = (
    threshold: number,
    showProg: boolean,
    target: HTMLElement | Window | Document | undefined
  ) => {
    if (!isBrowser) return;
    if (!target) {
      activeScrollTarget = undefined;
      setVisible(false);
      setProgress(0);
      return;
    }
    activeScrollTarget = target;
    activeThreshold = threshold;
    activeShowProg = showProg;
    updateBackTopScroll();
    let unsubWin: (() => void) | undefined;
    if (target === window) {
      unsubWin = observeWindowEvent("scroll", onBackTopScroll, { passive: true });
    } else {
      target.addEventListener("scroll", onBackTopScroll, { passive: true });
    }
    return () => {
      scheduleScrollUpdate.cancel();
      if (unsubWin) unsubWin();
      else target.removeEventListener("scroll", onBackTopScroll);
    };
  };

  createEffect(
    () => ({
      threshold: visibilityHeight(),
      showProg: Boolean(props.showProgress),
      target: isBrowser ? (props.target ? props.target() : window) : undefined,
    }),
    ({ threshold, showProg, target }) => bindScroll(threshold, showProg, target)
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
    if (
      prefersReducedMotion() ||
      Boolean(backTopEl?.closest('[data-motion="off"]')) ||
      (isBrowser && Boolean(document.documentElement.closest('[data-motion="off"]')))
    ) {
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
    if (props.disabled) {
      e.preventDefault();
      return;
    }
    const target = getTarget();
    if (target) {
      scrollToTarget(target, 0, props.duration ?? 450);
    }
    (props.onClick as ((ev: MouseEvent) => void) | undefined)?.(e);
  };

  const btStyle = (): JSX.CSSProperties | string | undefined => {
    if (!props.showProgress) return props.style;
    const progVar = { "--s-float-btn-progress": `${progress()}turn` } as JSX.CSSProperties;
    if (isString(props.style)) {
      return `${props.style}; --s-float-btn-progress: ${progress()}turn`;
    }
    return { ...props.style, ...progVar };
  };

  return (
    <Show when={mounted()}>
      <FloatButtonCore
        {...rest}
        onEl={(el) => {
          backTopEl = el;
        }}
        class={cx(
          props.class,
          props.showProgress && `${config().getPrefixCls("float-btn", props.prefixCls)}-progress`,
          closing() && `${config().getPrefixCls("float-btn", props.prefixCls)}-closing`
        )}
        style={btStyle()}
        icon={props.icon ?? cfgPart()?.backTopIcon ?? <ArrowUp size={18} />}
        tooltip={props.tooltip ?? locale().backTop}
        aria-label={props["aria-label"] ?? props.ariaLabel ?? locale().backTop}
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
