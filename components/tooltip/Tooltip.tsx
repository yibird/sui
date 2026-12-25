import {
  createEffect,
  createMemo,
  createUniqueId,
  onSettled,
  untrack,
  type ParentProps,
} from "solid-js";
import type { JSX } from "@solidjs/web";
import {
  ANTD_PRESET_COLOR_HEX,
  computeContrastForeground,
  parseColorToRgb,
  resolveSemantic,
  type AntdPresetColorKey,
  type SemanticProps,
} from "_utils/index";
import { useComponentConfig, useConfig } from "_hooks/useConfig";
import { useControlledState } from "_hooks/useControlledState";
import { isBrowser } from "_utils/dom";
import { Popup, type PopupPlacement, type PopupTrigger } from "../_internal/Popup";
import "./style/index.less";

interface ActiveTooltipEntry {
  getTrigger: () => HTMLElement | undefined;
  dismiss: () => void;
}

let activeTooltip: ActiveTooltipEntry | null = null;

function toLinearChannel(v: number): number {
  const s = v / 255;
  return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
}

function computeTooltipForeground(color: string): string {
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

export type TooltipSlots = "root" | "body" | "arrow";
export type TooltipPlacement = PopupPlacement;

export interface TooltipProps extends ParentProps, SemanticProps<TooltipSlots> {
  prefixCls?: string;
  title?: JSX.Element | (() => JSX.Element);
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  placement?: TooltipPlacement;
  trigger?: PopupTrigger | PopupTrigger[];
  color?: AntdPresetColorKey | (string & {});
  arrow?: boolean | { pointAtCenter?: boolean };
  mouseEnterDelay?: number;
  mouseLeaveDelay?: number;
  destroyOnHidden?: boolean;
  destroyTooltipOnHide?: boolean;
  zIndex?: number;
  getPopupContainer?: (triggerNode?: HTMLElement) => HTMLElement;
  overlayClassName?: string;
  overlayStyle?: JSX.CSSProperties;
  wrapperClass?: string;
  wrapperStyle?: JSX.CSSProperties;
}

export function Tooltip(props: TooltipProps) {
  const config = useConfig();
  const cfgPart = useComponentConfig("tooltip");
  const semantic = resolveSemantic(cfgPart, () => props);
  const prefix = () => config().getPrefixCls("tooltip", props.prefixCls);
  const tooltipId = createUniqueId();

  let triggerRef: HTMLSpanElement | undefined;
  let innerRef: HTMLDivElement | undefined;

  const resolvedTitle = createMemo(() => {
    const t = props.title;
    return typeof t === "function" ? (t as () => JSX.Element)() : t;
  });

  const hasContent = createMemo(() => {
    const t = resolvedTitle();
    return t !== undefined && t !== null && t !== "" && t !== false;
  });

  const [innerOpen, setInnerOpen] = useControlledState<boolean>({
    value: () => props.open,
    defaultValue: untrack(() => Boolean(props.defaultOpen)),
    onChange: (next) => props.onOpenChange?.(next),
  });

  const effectiveOpen = () => hasContent() && innerOpen();

  const hasClickTrigger = createMemo(() => {
    const t = props.trigger ?? ["hover", "focus"];
    return Array.isArray(t) ? t.includes("click") : t === "click";
  });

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
      document.addEventListener("mousedown", handleOutsideClick, true);
      document.addEventListener("click", handleOutsideClick, true);
      return () => {
        document.removeEventListener("mousedown", handleOutsideClick, true);
        document.removeEventListener("click", handleOutsideClick, true);
      };
    }
  );

  // Coordinate initially open uncontrolled tooltip (e.g. defaultOpen)
  createEffect(
    () => effectiveOpen() && props.open === undefined,
    (isOpen) => {
      if (isOpen) {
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
  });

  const colorInfo = createMemo(() => {
    const c = props.color;
    if (!c) return { bg: undefined, fg: undefined };
    const hex = c in ANTD_PRESET_COLOR_HEX ? ANTD_PRESET_COLOR_HEX[c as AntdPresetColorKey] : c;
    const fg = computeTooltipForeground(hex);
    return { bg: hex, fg };
  });

  return (
    <Popup
      open={effectiveOpen()}
      onOpenChange={handleOpenChange}
      placement={props.placement ?? "top"}
      trigger={props.trigger ?? ["hover", "focus"]}
      arrow={props.arrow !== false ? (typeof props.arrow === "object" ? props.arrow : true) : false}
      arrowClass={semantic.cls("arrow", `${prefix()}-arrow`)}
      arrowStyle={semantic.sty("arrow")}
      arrowBg={colorInfo().bg ?? "var(--s-color-bg-spotlight)"}
      mouseEnterDelay={props.mouseEnterDelay ?? 0.1}
      mouseLeaveDelay={props.mouseLeaveDelay ?? 0.1}
      destroyOnHidden={props.destroyOnHidden ?? props.destroyTooltipOnHide}
      zIndex={props.zIndex}
      getPopupContainer={props.getPopupContainer}
      disabled={!hasContent()}
      role="tooltip"
      overlayId={tooltipId}
      overlayClass={semantic.cls("root", prefix(), props.overlayClassName)}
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
      wrapperClass={props.wrapperClass}
      wrapperStyle={props.wrapperStyle}
      overlay={() => (
        <div
          ref={(el) => {
            innerRef = el;
          }}
          class={semantic.cls("body", `${prefix()}-inner`)}
          style={semantic.sty("body", colorInfo().fg ? { color: colorInfo().fg } : undefined)}
        >
          {resolvedTitle()}
        </div>
      )}
    >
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
        aria-describedby={hasContent() ? tooltipId : undefined}
      >
        {props.children}
      </span>
    </Popup>
  );
}

export default Tooltip;
