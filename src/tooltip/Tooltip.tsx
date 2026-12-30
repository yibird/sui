import {
  createContext,
  createEffect,
  createMemo,
  createUniqueId,
  onSettled,
  untrack,
  useContext,
  type ParentProps,
} from "solid-js";
import type { JSX } from "@solidjs/web";
import {
  ANTD_PRESET_COLORS,
  computeOverlayForeground,
  cx,
  isArray,
  isFunc,
  isNullish,
  isObject,
  observeDocumentEvent,
  resolveSemantic,
  type AntdPresetColorKey,
} from "_utils/index";
import { useComponentConfig, useConfig } from "_hooks/useConfig";
import { useControlledState } from "_hooks/useControlledState";
import { useResolvedDarkFromTheme } from "_hooks/useTheme";
import { isBrowser } from "_utils/dom";
import { Popup, type PopupRef } from "../_internal/Popup";
import type { TooltipProps, TooltipRef } from "./types";
import "./style/index.less";

const UniqueTooltipContext = createContext<{ enabled: boolean }>({ enabled: false });

export function UniqueProvider(props: ParentProps) {
  return <UniqueTooltipContext value={{ enabled: true }}>{props.children}</UniqueTooltipContext>;
}

interface ActiveTooltipEntry {
  getTrigger: () => HTMLElement | undefined;
  dismiss: () => void;
}

let activeTooltip: ActiveTooltipEntry | null = null;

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

function TooltipBase(props: TooltipProps) {
  const config = useConfig();
  const cfgPart = useComponentConfig("tooltip");
  const isDark = useResolvedDarkFromTheme(() => config().theme);
  const uniqueCtx = useContext(UniqueTooltipContext);
  const semantic = resolveSemantic(cfgPart, () => props);
  const prefix = () => config().getPrefixCls("tooltip", props.prefixCls);
  const tooltipId = createUniqueId();

  let triggerRef: HTMLSpanElement | undefined;
  let innerRef: HTMLDivElement | undefined;
  let popupApi: PopupRef | undefined;

  const forceAlign = () => {
    if (isBrowser && untrack(effectiveOpen)) {
      popupApi?.forceAlign();
    }
  };

  createEffect(
    () => props.ref,
    (refFn) => {
      if (!refFn) return;
      const api: TooltipRef = {
        forceAlign,
        forcePopupAlign: forceAlign,
        get nativeElement() {
          return triggerRef;
        },
        get popupElement() {
          const popupEl = popupApi?.getElement();
          if (popupEl) return popupEl;
          const popupCls = untrack(() => config().getPrefixCls("popup"));
          return (innerRef?.closest(`.${popupCls}`) as HTMLDivElement | null) ?? innerRef;
        },
      };
      refFn(api);
    }
  );

  const rawTitle = () => (props.title !== undefined ? props.title : props.overlay);
  const renderTitle = () => {
    const t = rawTitle();
    return isFunc(t) ? (t as () => JSX.Element)() : t;
  };

  const hasContent = createMemo(() => {
    const raw = rawTitle();
    const t = isFunc(raw) ? (raw as () => JSX.Element)() : raw;
    return !isNullish(t) && t !== "" && t !== false;
  });

  const [innerOpen, setInnerOpen] = useControlledState<boolean>({
    value: () => props.open,
    defaultValue: untrack(() => Boolean(props.defaultOpen)),
    onChange: (next) => props.onOpenChange?.(next),
  });

  const effectiveOpen = () => hasContent() && innerOpen();
  const isUnique = () => props.unique ?? cfgPart()?.unique ?? uniqueCtx.enabled;

  const resolvedTrigger = createMemo(() => {
    return (props.trigger ?? cfgPart()?.trigger ?? ["hover", "focus"]) as TooltipProps["trigger"];
  });

  const resolvedArrow = createMemo(() => {
    const a = props.arrow !== undefined ? props.arrow : cfgPart()?.arrow;
    if (a === false) return false;
    if (isObject(a)) return a;
    return true;
  });

  const hasClickTrigger = createMemo(() => {
    const t = resolvedTrigger() ?? ["hover", "focus"];
    return isArray(t) ? t.includes("click") : t === "click";
  });

  createEffect(
    () => effectiveOpen(),
    (isOpen) => {
      if (isOpen && isBrowser && innerRef) {
        const raw = untrack(rawTitle);
        if (
          !isFunc(raw) &&
          typeof Node !== "undefined" &&
          raw instanceof Node &&
          !innerRef.contains(raw)
        ) {
          innerRef.replaceChildren(raw);
        }
      }
      const cb = untrack(() => props.afterOpenChange);
      if (cb) {
        const id = window.setTimeout(() => cb(isOpen), 0);
        return () => window.clearTimeout(id);
      }
    },
    { defer: true }
  );

  const entry: ActiveTooltipEntry = {
    getTrigger: () => triggerRef,
    dismiss: () => {
      if (props.open === undefined && innerOpen()) {
        setInnerOpen(false);
      }
    },
  };

  const handleOpenChange = (next: boolean) => {
    if (next && props.open === undefined) {
      if (activeTooltip && activeTooltip !== entry) {
        const otherEl = activeTooltip.getTrigger();
        const nested =
          otherEl && triggerRef && (otherEl.contains(triggerRef) || triggerRef.contains(otherEl));
        if (!nested) {
          activeTooltip.dismiss();
        }
      }
      activeTooltip = entry;
    } else if (!next && activeTooltip === entry) {
      activeTooltip = null;
    }
    setInnerOpen(next);
  };

  const handleOutsideClick = (e: MouseEvent) => {
    const target = e.target as Node | null;
    if (!target) return;
    const popupCls = config().getPrefixCls("popup");
    const trigContainer = triggerRef?.closest(`.${popupCls}-trigger-wrap`) ?? triggerRef;
    const overlayContainer = innerRef?.closest(`.${popupCls}`) ?? innerRef;
    if (trigContainer?.contains(target) || overlayContainer?.contains(target)) return;
    if (activeTooltip === entry) activeTooltip = null;
    setInnerOpen(false);
  };

  // Fallback outside click dismissal for click-triggered tooltips (handles synthetic mousedown/click too)
  createEffect(
    () => ({ open: effectiveOpen(), click: hasClickTrigger() }),
    ({ open, click }) => {
      if (!isBrowser || !open || !click) return;
      const unsubMouseDown = observeDocumentEvent("mousedown", handleOutsideClick, {
        capture: true,
      });
      const unsubClick = observeDocumentEvent("click", handleOutsideClick, { capture: true });
      return () => {
        unsubMouseDown();
        unsubClick();
      };
    }
  );

  // Coordinate initially open uncontrolled tooltip (e.g. defaultOpen)
  createEffect(
    () => ({ isOpen: effectiveOpen(), uncontrolled: props.open === undefined }),
    ({ isOpen, uncontrolled }) => {
      if (isOpen && uncontrolled) {
        if (activeTooltip && activeTooltip !== entry) {
          const otherEl = activeTooltip.getTrigger();
          const nested =
            otherEl && triggerRef && (otherEl.contains(triggerRef) || triggerRef.contains(otherEl));
          if (!nested) activeTooltip.dismiss();
        }
        activeTooltip = entry;
      } else if (activeTooltip === entry) {
        activeTooltip = null;
      }
    }
  );

  onSettled(() => () => {
    if (activeTooltip === entry) activeTooltip = null;
    popupApi = undefined;
    triggerRef = undefined;
    innerRef = undefined;
  });

  const colorInfo = createMemo(() => {
    const c = props.color;
    if (!c) return { bg: undefined, fg: undefined };
    const hex =
      c in ANTD_PRESET_COLORS
        ? ANTD_PRESET_COLORS[c as AntdPresetColorKey][isDark() ? "dark" : "light"].solid
        : c;
    const fg = computeOverlayForeground(hex);
    return { bg: hex, fg };
  });

  const isFullWidth = () => {
    const ws = props.wrapperStyle as Record<string, unknown> | string | undefined;
    if (!ws) return false;
    if (typeof ws === "string") return /(?:width|inline-size)\s*:\s*100%/i.test(ws);
    return ws.width === "100%" || ws["inline-size"] === "100%" || ws.inlineSize === "100%";
  };

  const isBlockWrapper = () => {
    const ws = props.wrapperStyle as Record<string, unknown> | string | undefined;
    if (!ws) return false;
    if (typeof ws === "string") return /display\s*:\s*(?:block|flex|grid)\b/i.test(ws);
    return ws.display === "block" || ws.display === "flex" || ws.display === "grid";
  };

  return (
    <Popup
      ref={(api) => {
        popupApi = api;
      }}
      open={effectiveOpen()}
      onOpenChange={handleOpenChange}
      placement={props.placement ?? "top"}
      motion={props.motion ?? "zoom"}
      trigger={resolvedTrigger()}
      arrow={resolvedArrow()}
      arrowClass={semantic.cls("arrow", `${prefix()}-arrow`)}
      arrowStyle={normalizeArrowStyle(semantic.sty("arrow"))}
      arrowBg={colorInfo().bg ?? "var(--s-color-bg-spotlight)"}
      autoAdjustOverflow={props.autoAdjustOverflow}
      mouseEnterDelay={props.mouseEnterDelay ?? cfgPart()?.mouseEnterDelay ?? 0.1}
      mouseLeaveDelay={props.mouseLeaveDelay ?? cfgPart()?.mouseLeaveDelay ?? 0.1}
      destroyOnHidden={props.destroyOnHidden ?? props.destroyTooltipOnHide}
      zIndex={props.zIndex}
      getPopupContainer={props.getPopupContainer ?? props.getTooltipContainer}
      disabled={!hasContent()}
      role="tooltip"
      overlayId={tooltipId}
      overlayClass={semantic.cls(
        "root",
        prefix(),
        config().direction === "rtl" && `${prefix()}-rtl`,
        isUnique() && `${prefix()}-unique`,
        props.overlayClassName
      )}
      overlayStyle={semantic.sty(
        "root",
        colorInfo().bg
          ? ({
              "--s-tooltip-bg": colorInfo().bg,
              "--s-tooltip-fg": colorInfo().fg,
            } as JSX.CSSProperties)
          : undefined,
        props.overlayStyle
      )}
      wrapperClass={cx(
        props.wrapperClass,
        effectiveOpen() && `${prefix()}-open`,
        effectiveOpen() && props.openClass
      )}
      wrapperStyle={props.wrapperStyle}
      overlay={() => (
        <div
          ref={(el) => {
            innerRef = el;
          }}
          class={semantic.cls("body", `${prefix()}-inner`, semantic.cls("container"))}
          style={semantic.sty(
            "body",
            semantic.sty("container"),
            colorInfo().fg ? { color: colorInfo().fg } : undefined
          )}
        >
          {renderTitle()}
        </div>
      )}
    >
      <span
        ref={(el) => {
          triggerRef = el;
        }}
        style={{
          display: isBlockWrapper() ? "flex" : "inline-flex",
          "align-items": "center",
          "max-width": "100%",
          "min-width": 0,
          width: isFullWidth() || isBlockWrapper() ? "100%" : undefined,
        }}
        aria-describedby={hasContent() ? tooltipId : undefined}
      >
        {props.children}
      </span>
    </Popup>
  );
}

export const Tooltip = Object.assign(TooltipBase, { UniqueProvider });
export default Tooltip;
