import { createEffect, createMemo, createSignal, onSettled, Show, untrack } from "solid-js";
import type { JSX } from "@solidjs/web";
import {
  ANTD_PRESET_COLOR_HEX,
  computeContrastForeground,
  cx,
  isBrowser,
  isFunc,
  isNullish,
  isObject,
  parseColorToRgb,
  resolveSemantic,
  type AntdPresetColorKey,
} from "_utils/index";
import { useComponentConfig, useConfig } from "_hooks/useConfig";
import { Popup, type PopupTrigger } from "../_internal/Popup";
import type { PopoverProps } from "./types";
import "./style/index.less";

const isValidContent = (v: unknown) => !isNullish(v) && v !== "" && v !== false;

function toLinearChannel(v: number): number {
  const s = v / 255;
  return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
}

function computePopoverForeground(color: string): string {
  const trimmed = color.trim();
  if (trimmed.startsWith("#") || /^(rgba?|hsba?)\(/i.test(trimmed)) {
    const rgb = parseColorToRgb(trimmed);
    const lum =
      0.2126 * toLinearChannel(rgb.r) +
      0.7152 * toLinearChannel(rgb.g) +
      0.0722 * toLinearChannel(rgb.b);
    return lum > 0.45 ? "rgba(0, 0, 0, 0.88)" : "#ffffff";
  }
  return computeContrastForeground(trimmed);
}

function normalizeArrowStyle(raw: JSX.CSSProperties | undefined): JSX.CSSProperties | undefined {
  if (!raw) return undefined;
  const rec = raw as Record<string, unknown>;
  const bg = rec.background ?? rec["background-color"] ?? rec.backgroundColor;
  if (!bg) return raw;
  const { background: _b, "background-color": _bc, backgroundColor: _bcc, ...rest } = rec;
  return {
    ...rest,
    background: "transparent",
    "--s-popup-arrow-bg": String(bg),
  } as JSX.CSSProperties;
}

export function Popover(props: PopoverProps) {
  const config = useConfig();
  const cfgPart = useComponentConfig("popover");
  const semantic = resolveSemantic(cfgPart, () => props);
  const prefix = () => config().getPrefixCls("popover", props.prefixCls);

  let triggerRef: HTMLSpanElement | undefined;
  let innerRef: HTMLDivElement | undefined;
  let titleRef: HTMLDivElement | undefined;
  let contentRef: HTMLDivElement | undefined;
  let afterOpenTimer: number | undefined;
  let focusOutTimer: number | undefined;
  let disposed = false;

  const clearAfterOpenTimer = () => {
    if (afterOpenTimer !== undefined) {
      window.clearTimeout(afterOpenTimer);
      afterOpenTimer = undefined;
    }
  };

  const clearFocusOutTimer = () => {
    if (focusOutTimer !== undefined) {
      window.clearTimeout(focusOutTimer);
      focusOutTimer = undefined;
    }
  };

  onSettled(() => () => {
    disposed = true;
    clearAfterOpenTimer();
    clearFocusOutTimer();
    triggerRef = undefined;
    innerRef = undefined;
    titleRef = undefined;
    contentRef = undefined;
  });

  const rawTitle = () => props.title;
  const rawContent = () => props.content;
  const renderTitle = () => {
    const t = rawTitle();
    return isFunc(t) ? (t as () => JSX.Element)() : t;
  };
  const renderContent = () => {
    const c = rawContent();
    return isFunc(c) ? (c as () => JSX.Element)() : c;
  };

  const hasTitle = createMemo(() => {
    const raw = rawTitle();
    const t = isFunc(raw) ? (raw as () => JSX.Element)() : raw;
    return !isNullish(t);
  });
  const hasContentBody = createMemo(() => {
    const raw = rawContent();
    const c = isFunc(raw) ? (raw as () => JSX.Element)() : raw;
    return !isNullish(c);
  });

  const hasContent = createMemo(() => {
    const rt = rawTitle();
    const t = isFunc(rt) ? (rt as () => JSX.Element)() : rt;
    const rc = rawContent();
    const c = isFunc(rc) ? (rc as () => JSX.Element)() : rc;
    return isValidContent(t) || isValidContent(c);
  });

  const resolvedTrigger = createMemo<PopoverProps["trigger"]>(
    () => (props.trigger ?? cfgPart()?.trigger ?? "hover") as PopoverProps["trigger"]
  );
  const resolvedArrow = createMemo(() => {
    const a = props.arrow !== undefined ? props.arrow : cfgPart()?.arrow;
    if (a === false) return false;
    if (isObject(a)) return a;
    return true;
  });

  const triggerList = createMemo<PopupTrigger[]>(() => {
    const t = resolvedTrigger() ?? "hover";
    return Array.isArray(t) ? t : [t];
  });
  const hasHover = createMemo(() => triggerList().includes("hover"));
  const hasClick = createMemo(() => triggerList().includes("click"));
  const hasFocus = createMemo(() => triggerList().includes("focus"));
  const isMultiTrigger = createMemo(
    () => triggerList().length > 1 && !triggerList().includes("contextMenu")
  );

  // Separate sources so combined triggers like ["hover", "click"] let click pin open without closing on hover-leave
  const [clickOpen, setClickOpen] = createSignal(untrack(() => Boolean(props.defaultOpen)));
  const [hoverOpen, setHoverOpen] = createSignal(false);
  const [focusOpen, setFocusOpen] = createSignal(false);
  const [singleOpen, setSingleOpen] = createSignal(untrack(() => Boolean(props.defaultOpen)));

  const combinedOpen = createMemo(
    () => hasContent() && (clickOpen() || hoverOpen() || focusOpen())
  );

  const isPopoverOpen = () =>
    props.open !== undefined
      ? Boolean(props.open && hasContent())
      : isMultiTrigger()
        ? combinedOpen()
        : hasContent() && singleOpen();

  const colorInfo = createMemo(() => {
    const c = props.color;
    if (!c) return { bg: undefined, fg: undefined };
    const hex = c in ANTD_PRESET_COLOR_HEX ? ANTD_PRESET_COLOR_HEX[c as AntdPresetColorKey] : c;
    const fg = computePopoverForeground(hex);
    return { bg: hex, fg };
  });

  const popupOpen = () => {
    if (!hasContent()) return false;
    if (props.open !== undefined) return props.open;
    if (isMultiTrigger()) return combinedOpen();
    return undefined;
  };

  const closeAllSources = () => {
    setClickOpen(false);
    setHoverOpen(false);
    setFocusOpen(false);
  };

  createEffect(
    () => ({ next: combinedOpen(), multi: isMultiTrigger(), controlled: props.open !== undefined }),
    ({ next, multi, controlled }) => {
      if (multi && !controlled) {
        props.onOpenChange?.(next);
        if (props.afterOpenChange) {
          clearAfterOpenTimer();
          afterOpenTimer = window.setTimeout(() => {
            afterOpenTimer = undefined;
            if (!disposed) props.afterOpenChange?.(next);
          }, 0);
        }
      }
    },
    { defer: true }
  );

  const handleOutsidePointerDown = (e: Event) => {
    const target = e.target as Node | null;
    if (!target) return;
    const popupCls = config().getPrefixCls("popup");
    const trigContainer = triggerRef?.closest(`.${popupCls}-trigger-wrap`) ?? triggerRef;
    const overlayContainer = innerRef?.closest(`.${popupCls}`) ?? innerRef;
    if (trigContainer?.contains(target) || overlayContainer?.contains(target)) return;
    closeAllSources();
  };

  const handleMultiEscape = (e: KeyboardEvent) => {
    if (e.key === "Escape") closeAllSources();
  };

  createEffect(
    () => isMultiTrigger() && props.open === undefined && combinedOpen(),
    (active) => {
      if (!isBrowser || !active) return;
      document.addEventListener("pointerdown", handleOutsidePointerDown, true);
      document.addEventListener("mousedown", handleOutsidePointerDown, true);
      document.addEventListener("keydown", handleMultiEscape);
      return () => {
        document.removeEventListener("pointerdown", handleOutsidePointerDown, true);
        document.removeEventListener("mousedown", handleOutsidePointerDown, true);
        document.removeEventListener("keydown", handleMultiEscape);
      };
    }
  );

  const reattachSharedNodes = () => {
    if (!isBrowser || typeof Node === "undefined") return;
    const rt = untrack(rawTitle);
    if (!isFunc(rt) && rt instanceof Node && titleRef && !titleRef.contains(rt)) {
      titleRef.replaceChildren(rt);
    }
    const rc = untrack(rawContent);
    if (!isFunc(rc) && rc instanceof Node && contentRef && !contentRef.contains(rc)) {
      contentRef.replaceChildren(rc);
    }
  };

  const handlePopupOpenChange = (next: boolean) => {
    if (next) reattachSharedNodes();
    if (!isMultiTrigger() || props.open !== undefined) {
      if (!isMultiTrigger() && props.open === undefined) {
        setSingleOpen(next);
      }
      props.onOpenChange?.(next);
      if (props.afterOpenChange) {
        clearAfterOpenTimer();
        afterOpenTimer = window.setTimeout(() => {
          afterOpenTimer = undefined;
          if (!disposed) props.afterOpenChange?.(next);
        }, 0);
      }
      return;
    }
    if (hasHover()) {
      setHoverOpen(next);
    }
  };

  createEffect(
    () => Boolean(props.open ?? combinedOpen()),
    (isOpen) => {
      if (isOpen) reattachSharedNodes();
    },
    { defer: true }
  );

  const triggerNode = () => (
    <Show when={isMultiTrigger()} fallback={props.children}>
      <span
        ref={(el) => {
          triggerRef = el;
        }}
        style={{
          display: "inline-flex",
          "align-items": "center",
          "max-width": "100%",
          "min-width": 0,
        }}
        onClick={() => {
          if (!hasContent() || !hasClick()) return;
          if (props.open !== undefined) {
            props.onOpenChange?.(!props.open);
            return;
          }
          if (clickOpen()) {
            setClickOpen(false);
            setHoverOpen(false);
            setFocusOpen(false);
          } else {
            setClickOpen(true);
          }
        }}
        onFocusIn={() => {
          clearFocusOutTimer();
          if (!hasContent() || !hasFocus()) return;
          if (props.open !== undefined) {
            props.onOpenChange?.(true);
            return;
          }
          setFocusOpen(true);
        }}
        onFocusOut={(e) => {
          if (!hasFocus()) return;
          const rel = e.relatedTarget as Node | null;
          const popupCls = config().getPrefixCls("popup");
          const trigContainer = triggerRef?.closest(`.${popupCls}-trigger-wrap`) ?? triggerRef;
          const overlayContainer = innerRef?.closest(`.${popupCls}`) ?? innerRef;
          if (rel && (trigContainer?.contains(rel) || overlayContainer?.contains(rel))) return;
          clearFocusOutTimer();
          focusOutTimer = window.setTimeout(() => {
            focusOutTimer = undefined;
            if (disposed) return;
            const active = document.activeElement;
            if (active && (trigContainer?.contains(active) || overlayContainer?.contains(active))) {
              return;
            }
            if (props.open !== undefined) {
              props.onOpenChange?.(false);
            } else {
              setFocusOpen(false);
            }
          }, 0);
        }}
      >
        {props.children}
      </span>
    </Show>
  );

  return (
    <Popup
      open={popupOpen()}
      defaultOpen={isMultiTrigger() ? undefined : props.defaultOpen}
      onOpenChange={handlePopupOpenChange}
      placement={props.placement ?? "top"}
      motion={props.motion ?? "zoom"}
      trigger={isMultiTrigger() ? (hasHover() ? "hover" : "focus") : (resolvedTrigger() ?? "hover")}
      arrow={resolvedArrow()}
      arrowClass={semantic.cls("arrow", `${prefix()}-arrow`)}
      arrowStyle={normalizeArrowStyle(semantic.sty("arrow"))}
      arrowBg={colorInfo().bg ?? "var(--s-color-bg-elevated)"}
      mouseEnterDelay={props.mouseEnterDelay ?? cfgPart()?.mouseEnterDelay ?? 0.1}
      mouseLeaveDelay={props.mouseLeaveDelay ?? cfgPart()?.mouseLeaveDelay ?? 0.1}
      destroyOnHidden={props.destroyOnHidden ?? props.destroyTooltipOnHide}
      zIndex={props.zIndex}
      getPopupContainer={props.getPopupContainer}
      disabled={!hasContent()}
      role="dialog"
      wrapperClass={cx(
        props.wrapperClass,
        isPopoverOpen() && `${prefix()}-open`,
        isPopoverOpen() && props.openClass
      )}
      wrapperStyle={props.wrapperStyle}
      overlayClass={semantic.cls(
        "root",
        prefix(),
        config().direction === "rtl" && `${prefix()}-rtl`,
        props.overlayClassName
      )}
      overlayStyle={semantic.sty("root", props.overlayStyle)}
      overlay={() => (
        <div
          ref={(el) => {
            innerRef = el;
          }}
          class={semantic.cls("container", `${prefix()}-inner`)}
          style={semantic.sty(
            "container",
            colorInfo().bg ? { background: colorInfo().bg, color: colorInfo().fg } : undefined
          )}
        >
          <Show when={hasTitle()}>
            <div
              ref={(el) => {
                titleRef = el;
              }}
              class={semantic.cls("title", `${prefix()}-title`)}
              style={semantic.sty("title")}
            >
              {renderTitle()}
            </div>
          </Show>
          <Show when={hasContentBody()}>
            <div
              ref={(el) => {
                contentRef = el;
              }}
              class={semantic.cls("content", `${prefix()}-inner-content`)}
              style={semantic.sty("content")}
            >
              {renderContent()}
            </div>
          </Show>
        </div>
      )}
    >
      {triggerNode()}
    </Popup>
  );
}

export default Popover;
