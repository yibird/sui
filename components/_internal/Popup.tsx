import {
  createContext,
  createEffect,
  createMemo,
  createSignal,
  onSettled,
  Show,
  untrack,
  useContext,
  type ParentProps,
} from "solid-js";
import { Portal, type JSX } from "@solidjs/web";
import {
  closeTopLayerPopover,
  cx,
  isBrowser,
  mergeStyle,
  prefersReducedMotion,
  supportsPopover,
  supportsTopLayerExit,
} from "_utils/index";
import { useConfig } from "_hooks/useConfig";
import { useControlledState } from "_hooks/useControlledState";
import { useClickOutside } from "_hooks/useClickOutside";
import "./style/popup.less";

export type PopupPlacement =
  | "top"
  | "topLeft"
  | "topRight"
  | "topCenter"
  | "bottom"
  | "bottomLeft"
  | "bottomRight"
  | "bottomCenter"
  | "left"
  | "leftTop"
  | "leftBottom"
  | "right"
  | "rightTop"
  | "rightBottom";

type NormalizedPlacement = Exclude<PopupPlacement, "topCenter" | "bottomCenter">;

export type PopupTrigger = "hover" | "click" | "focus" | "contextMenu";

interface PopupParentContextValue {
  registerChildOverlay: (el: HTMLElement) => () => void;
  cancelClose: () => void;
  scheduleClose: () => void;
  containsElement: (target: Node) => boolean;
}

const PopupParentContext = createContext<PopupParentContextValue | null>(null);

export interface PopupProps extends ParentProps {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  placement?: PopupPlacement;
  trigger?: PopupTrigger | PopupTrigger[];
  overlay: () => JSX.Element;
  arrow?: boolean | { pointAtCenter?: boolean };
  arrowClass?: string;
  arrowStyle?: JSX.CSSProperties;
  arrowBg?: string;
  offset?: number;
  mouseEnterDelay?: number;
  mouseLeaveDelay?: number;
  disabled?: boolean;
  destroyOnHidden?: boolean;
  getPopupContainer?: (triggerNode?: HTMLElement) => HTMLElement;
  zIndex?: number;
  role?: JSX.AriaAttributes["role"];
  overlayId?: string;
  overlayClass?: string;
  overlayStyle?: JSX.CSSProperties;
  matchTriggerWidth?: boolean | number | "min";
  closeOnOutsideClick?: boolean;
  closeOnEscape?: boolean;
  /** When false, clicking inside the trigger wrapper opens (instead of toggling closed). Ideal for input-based pickers. */
  toggleOnTriggerClick?: boolean;
  wrapperClass?: string;
  wrapperStyle?: JSX.CSSProperties;
  /** Render trigger as block element (useful for Select, Input, etc.) */
  block?: boolean;
  /** Optional external trigger element accessor (when trigger is rendered outside Popup wrapper) */
  externalTrigger?: () => HTMLElement | null | undefined;
  /** Keep popover rendered inline in DOM instead of Portal (e.g. for custom containers) */
  inline?: boolean;
  onOverlayMouseEnter?: (e: MouseEvent) => void;
  onOverlayMouseLeave?: (e: MouseEvent) => void;
}

function normalizePlacement(p: PopupPlacement | undefined): NormalizedPlacement {
  if (!p) return "bottomLeft";
  if (p === "topCenter") return "top";
  if (p === "bottomCenter") return "bottom";
  return p;
}

function flipPlacement(p: NormalizedPlacement): NormalizedPlacement {
  const map: Record<NormalizedPlacement, NormalizedPlacement> = {
    top: "bottom",
    topLeft: "bottomLeft",
    topRight: "bottomRight",
    bottom: "top",
    bottomLeft: "topLeft",
    bottomRight: "topRight",
    left: "right",
    leftTop: "rightTop",
    leftBottom: "rightBottom",
    right: "left",
    rightTop: "leftTop",
    rightBottom: "leftBottom",
  };
  return map[p];
}

function computeCoords(
  triggerRect: DOMRect,
  popupRect: DOMRect,
  preferred: NormalizedPlacement,
  offset: number,
  pointAtCenter: boolean
): { top: number; left: number; placement: NormalizedPlacement; arrowStyle: JSX.CSSProperties } {
  const vw = isBrowser ? window.innerWidth : 1024;
  const vh = isBrowser ? window.innerHeight : 768;
  const margin = 4;

  const calc = (pl: NormalizedPlacement) => {
    let top = 0;
    let left = 0;
    if (pl.startsWith("top")) {
      top = triggerRect.top - popupRect.height - offset;
    } else if (pl.startsWith("bottom")) {
      top = triggerRect.bottom + offset;
    } else if (pl.startsWith("left")) {
      left = triggerRect.left - popupRect.width - offset;
    } else {
      left = triggerRect.right + offset;
    }

    const triggerCX = triggerRect.left + triggerRect.width / 2;
    const triggerCY = triggerRect.top + triggerRect.height / 2;

    if (pl === "top" || pl === "bottom") {
      left = triggerCX - popupRect.width / 2;
    } else if (pl.endsWith("Left")) {
      left = pointAtCenter ? triggerCX - Math.min(20, popupRect.width / 2) : triggerRect.left;
    } else if (pl.endsWith("Right")) {
      left = pointAtCenter
        ? triggerCX - popupRect.width + Math.min(20, popupRect.width / 2)
        : triggerRect.right - popupRect.width;
    } else if (pl === "left" || pl === "right") {
      top = triggerCY - popupRect.height / 2;
    } else if (pl.endsWith("Top")) {
      top = pointAtCenter ? triggerCY - Math.min(18, popupRect.height / 2) : triggerRect.top;
    } else if (pl.endsWith("Bottom")) {
      top = pointAtCenter
        ? triggerCY - popupRect.height + Math.min(18, popupRect.height / 2)
        : triggerRect.bottom - popupRect.height;
    }
    return { top, left };
  };

  let placement = preferred;
  let pos = calc(placement);

  const availTop = Math.max(0, triggerRect.top - offset - margin);
  const availBottom = Math.max(0, vh - triggerRect.bottom - offset - margin);
  const availLeft = Math.max(0, triggerRect.left - offset - margin);
  const availRight = Math.max(0, vw - triggerRect.right - offset - margin);

  const needsFlip =
    (placement.startsWith("top") && pos.top < margin) ||
    (placement.startsWith("bottom") && pos.top + popupRect.height > vh - margin) ||
    (placement.startsWith("left") && pos.left < margin) ||
    (placement.startsWith("right") && pos.left + popupRect.width > vw - margin);

  if (needsFlip) {
    const flipped = flipPlacement(placement);
    const fPos = calc(flipped);
    const fitsFully =
      (flipped.startsWith("bottom") && fPos.top + popupRect.height <= vh - margin) ||
      (flipped.startsWith("top") && fPos.top >= margin) ||
      (flipped.startsWith("right") && fPos.left + popupRect.width <= vw - margin) ||
      (flipped.startsWith("left") && fPos.left >= margin);
    const moreSpace =
      (flipped.startsWith("bottom") && availBottom > availTop) ||
      (flipped.startsWith("top") && availTop > availBottom) ||
      (flipped.startsWith("right") && availRight > availLeft) ||
      (flipped.startsWith("left") && availLeft > availRight);
    if (fitsFully || moreSpace) {
      placement = flipped;
      pos = fPos;
    }
  }

  // Clamp within viewport
  const left = Math.max(
    margin,
    Math.min(pos.left, Math.max(margin, vw - popupRect.width - margin))
  );
  const top = Math.max(margin, Math.min(pos.top, Math.max(margin, vh - popupRect.height - margin)));

  // Arrow pointing toward trigger center
  const arrowStyle: JSX.CSSProperties = {};
  if (placement.startsWith("top") || placement.startsWith("bottom")) {
    const triggerCenter = triggerRect.left + triggerRect.width / 2;
    const raw = triggerCenter - left - 4;
    const clamped = Math.max(10, Math.min(raw, Math.max(10, popupRect.width - 18)));
    arrowStyle.left = `${clamped}px`;
  } else {
    const triggerCenter = triggerRect.top + triggerRect.height / 2;
    const raw = triggerCenter - top - 4;
    const clamped = Math.max(8, Math.min(raw, Math.max(8, popupRect.height - 16)));
    arrowStyle.top = `${clamped}px`;
  }

  return { top, left, placement, arrowStyle };
}

export function Popup(props: PopupProps) {
  const config = useConfig();
  const parentCtx = useContext(PopupParentContext);

  const [open, setOpen] = useControlledState<boolean>({
    value: () => props.open,
    defaultValue: untrack(() => Boolean(props.defaultOpen)),
    onChange: (next) => props.onOpenChange?.(next),
  });

  const [mounted, setMounted] = createSignal(
    untrack(() => Boolean(props.open ?? props.defaultOpen))
  );
  const [positioned, setPositioned] = createSignal(false);
  const [closing, setClosing] = createSignal(false);
  const [placed, setPlaced] = createSignal<NormalizedPlacement>(
    untrack(() => normalizePlacement(props.placement))
  );
  const [offscreen, setOffscreen] = createSignal(false);
  const [coords, setCoords] = createSignal<{
    top: number;
    left: number;
    arrow: JSX.CSSProperties;
    width?: number;
    exactWidth?: boolean;
  }>({
    top: -9999,
    left: -9999,
    arrow: {},
  });

  const childOverlays = new Set<HTMLElement>();
  let triggerWrapRef: HTMLElement | undefined;
  let overlayRef: HTMLDivElement | undefined;
  let enterTimer: number | undefined;
  let leaveTimer: number | undefined;
  let exitTimer: number | undefined;
  let rafId: number | undefined;
  let contextPoint: DOMRect | null = null;
  let unregisterFromParent: (() => void) | undefined;

  const triggers = createMemo<PopupTrigger[]>(() => {
    const t = props.trigger ?? "hover";
    return Array.isArray(t) ? t : [t];
  });

  const hasTrigger = (t: PopupTrigger) => triggers().includes(t);
  const showArrow = () => Boolean(props.arrow);
  const pointAtCenter = () => typeof props.arrow === "object" && Boolean(props.arrow.pointAtCenter);
  const offsetVal = () => props.offset ?? (showArrow() ? 10 : 6);

  const clearTimers = () => {
    if (enterTimer !== undefined) {
      window.clearTimeout(enterTimer);
      enterTimer = undefined;
    }
    if (leaveTimer !== undefined) {
      window.clearTimeout(leaveTimer);
      leaveTimer = undefined;
    }
    if (exitTimer !== undefined) {
      window.clearTimeout(exitTimer);
      exitTimer = undefined;
    }
    if (rafId !== undefined) {
      window.cancelAnimationFrame(rafId);
      rafId = undefined;
    }
  };

  const getTriggerEl = (): HTMLElement | null => {
    if (props.externalTrigger) return props.externalTrigger() ?? null;
    if (!triggerWrapRef) return null;
    if (
      props.block &&
      triggerWrapRef.childElementCount === 1 &&
      triggerWrapRef.firstElementChild instanceof HTMLElement
    ) {
      return triggerWrapRef.firstElementChild;
    }
    return triggerWrapRef;
  };

  const updatePosition = () => {
    if (!isBrowser || !overlayRef) return;
    const triggerEl = getTriggerEl();
    if (!triggerEl && !contextPoint) return;

    const triggerRect = contextPoint ?? triggerEl!.getBoundingClientRect();
    if (triggerRect.width === 0 && triggerRect.height === 0 && !contextPoint) return;

    const vh = window.innerHeight;
    const vw = window.innerWidth;
    const outOfView =
      !contextPoint &&
      (triggerRect.bottom < 0 ||
        triggerRect.top > vh ||
        triggerRect.right < 0 ||
        triggerRect.left > vw);
    setOffscreen(outOfView);
    if (outOfView) return;

    let width: number | undefined;
    let exactWidth = false;
    if (typeof props.matchTriggerWidth === "number") {
      width = props.matchTriggerWidth;
      exactWidth = true;
      overlayRef.style.minWidth = `${width}px`;
      overlayRef.style.width = `${width}px`;
    } else if (props.matchTriggerWidth === "min" && triggerRect.width > 0) {
      width = triggerRect.width;
      overlayRef.style.minWidth = `${width}px`;
      overlayRef.style.width = "";
    } else if (props.matchTriggerWidth === true && triggerRect.width > 0) {
      width = triggerRect.width;
      exactWidth = true;
      overlayRef.style.minWidth = `${width}px`;
      overlayRef.style.width = `${width}px`;
    } else {
      overlayRef.style.width = "";
      overlayRef.style.minWidth = "";
    }

    const popupRect = overlayRef.getBoundingClientRect();
    const result = computeCoords(
      triggerRect,
      popupRect,
      normalizePlacement(props.placement),
      offsetVal(),
      pointAtCenter()
    );

    overlayRef.style.top = `${result.top}px`;
    overlayRef.style.left = `${result.left}px`;
    setPlaced(result.placement);
    setCoords({ top: result.top, left: result.left, arrow: result.arrowStyle, width, exactWidth });
    setPositioned(true);
  };

  const scheduleOpen = (next: boolean) => {
    if (props.disabled && next) return;
    if (enterTimer !== undefined) {
      window.clearTimeout(enterTimer);
      enterTimer = undefined;
    }
    if (leaveTimer !== undefined) {
      window.clearTimeout(leaveTimer);
      leaveTimer = undefined;
    }
    if (next) {
      parentCtx?.cancelClose();
    }
    const delayMs = (next ? (props.mouseEnterDelay ?? 0.1) : (props.mouseLeaveDelay ?? 0.1)) * 1000;
    if (delayMs <= 0) {
      setOpen(next);
      return;
    }
    const id = window.setTimeout(() => {
      setOpen(next);
    }, delayMs);
    if (next) enterTimer = id;
    else leaveTimer = id;
  };

  const containsInTree = (target: Node): boolean => {
    if (overlayRef && overlayRef.contains(target)) return true;
    if (triggerWrapRef && triggerWrapRef.contains(target)) return true;
    const trig = getTriggerEl();
    if (trig && trig.contains(target)) return true;
    for (const childEl of childOverlays) {
      if (childEl.contains(target)) return true;
    }
    return false;
  };

  const myParentCtx: PopupParentContextValue = {
    registerChildOverlay: (el) => {
      childOverlays.add(el);
      const unregGrand = parentCtx?.registerChildOverlay(el);
      return () => {
        childOverlays.delete(el);
        unregGrand?.();
      };
    },
    cancelClose: () => {
      if (leaveTimer !== undefined) {
        window.clearTimeout(leaveTimer);
        leaveTimer = undefined;
      }
      parentCtx?.cancelClose();
    },
    scheduleClose: () => {
      if (hasTrigger("hover")) scheduleOpen(false);
      parentCtx?.scheduleClose();
    },
    containsElement: containsInTree,
  };

  // Sync top-layer popover API + viewport positioning + ResizeObserver + clean exit motion
  createEffect(
    () => ({ isOpen: open(), placement: props.placement, matchW: props.matchTriggerWidth }),
    ({ isOpen }) => {
      if (!isBrowser) return;

      if (rafId !== undefined) {
        window.cancelAnimationFrame(rafId);
        rafId = undefined;
      }
      if (exitTimer !== undefined) {
        window.clearTimeout(exitTimer);
        exitTimer = undefined;
      }

      if (!isOpen) {
        contextPoint = null;
        setPositioned(false);
        const el = overlayRef;
        if (el) {
          if (supportsPopover() && !props.inline) {
            setClosing(true);
            void closeTopLayerPopover(el).then(() => {
              if (!untrack(open)) {
                setClosing(false);
                if (props.destroyOnHidden) setMounted(false);
                unregisterFromParent?.();
                unregisterFromParent = undefined;
              }
            });
          } else {
            setClosing(true);
            const delay = prefersReducedMotion() || el.closest('[data-motion="off"]') ? 0 : 140;
            exitTimer = window.setTimeout(() => {
              if (!untrack(open)) {
                setClosing(false);
                if (props.destroyOnHidden) setMounted(false);
                unregisterFromParent?.();
                unregisterFromParent = undefined;
              }
            }, delay);
          }
        } else {
          setClosing(false);
          if (props.destroyOnHidden) setMounted(false);
        }
        return;
      }

      // Opening
      setClosing(false);
      setMounted(true);

      const sync = () => {
        if (!untrack(open) || !overlayRef) return;
        overlayRef.removeAttribute("data-closing");
        if (supportsPopover() && !props.inline) {
          try {
            overlayRef.setAttribute("popover", "manual");
            if (
              typeof overlayRef.showPopover === "function" &&
              !overlayRef.matches(":popover-open")
            ) {
              overlayRef.showPopover();
            }
          } catch {
            // Fallback to fixed z-index portal
          }
        }
        unregisterFromParent?.();
        unregisterFromParent = parentCtx?.registerChildOverlay(overlayRef);
        updatePosition();
      };

      rafId = window.requestAnimationFrame(sync);

      let ro: ResizeObserver | undefined;
      if (typeof ResizeObserver !== "undefined") {
        ro = new ResizeObserver(() => {
          if (untrack(open)) updatePosition();
        });
        const trig = getTriggerEl();
        if (trig) ro.observe(trig);
        if (overlayRef) ro.observe(overlayRef);
      }

      const onScrollOrResize = () => updatePosition();
      window.addEventListener("scroll", onScrollOrResize, true);
      window.addEventListener("resize", onScrollOrResize);
      return () => {
        if (rafId !== undefined) {
          window.cancelAnimationFrame(rafId);
          rafId = undefined;
        }
        ro?.disconnect();
        window.removeEventListener("scroll", onScrollOrResize, true);
        window.removeEventListener("resize", onScrollOrResize);
      };
    }
  );

  // Reposition when trigger wrapper style moves (e.g. Slider handle left/bottom %)
  createEffect(
    () => props.wrapperStyle,
    () => {
      if (!isBrowser || !untrack(open)) return;
      if (rafId !== undefined) window.cancelAnimationFrame(rafId);
      rafId = window.requestAnimationFrame(() => {
        rafId = undefined;
        if (untrack(open)) updatePosition();
      });
    },
    { defer: true }
  );

  // Outside click dismissal (treats nested child Popups as INSIDE)
  useClickOutside(
    () => open() && props.closeOnOutsideClick !== false,
    () => [getTriggerEl(), overlayRef, ...Array.from(childOverlays)],
    () => {
      if (open()) setOpen(false);
    }
  );

  // Escape dismissal (WCAG 1.4.13)
  createEffect(
    () => ({ isOpen: open(), esc: props.closeOnEscape !== false }),
    ({ isOpen, esc }) => {
      if (!isBrowser || !isOpen || !esc) return;
      const onKey = (e: KeyboardEvent) => {
        if (e.key === "Escape") {
          setOpen(false);
        }
      };
      document.addEventListener("keydown", onKey);
      return () => document.removeEventListener("keydown", onKey);
    }
  );

  onSettled(() => () => {
    clearTimers();
    unregisterFromParent?.();
    unregisterFromParent = undefined;
  });

  const portalMount = () => {
    if (props.getPopupContainer) return props.getPopupContainer(getTriggerEl() ?? undefined);
    const globalContainer = config().getPopupContainer;
    if (globalContainer) return globalContainer(getTriggerEl() ?? undefined);
    return undefined;
  };

  const shouldRenderOverlay = () => {
    if (props.destroyOnHidden) return mounted() || open() || closing();
    return mounted() || open();
  };

  const isVisibleState = () => open() && !closing();
  const popupPrefix = () => config().getPrefixCls("popup");

  const overlayNode = () => (
    <PopupParentContext value={myParentCtx}>
      <Show when={shouldRenderOverlay()}>
        <div
          ref={(el) => {
            overlayRef = el;
          }}
          id={props.overlayId}
          role={props.role}
          data-closing={closing() ? "" : undefined}
          data-positioned={positioned() ? "true" : "false"}
          hidden={!open() && !closing() && !supportsTopLayerExit()}
          class={cx(
            popupPrefix(),
            `${popupPrefix()}-placed-${placed()}`,
            !hasTrigger("hover") && `${popupPrefix()}-no-bridge`,
            isVisibleState() && positioned() && !offscreen() && `${popupPrefix()}-open`,
            props.overlayClass
          )}
          style={mergeStyle(
            {
              top: `${coords().top}px`,
              left: `${coords().left}px`,
              "min-width": coords().width !== undefined ? `${coords().width}px` : undefined,
              width:
                coords().exactWidth && coords().width !== undefined
                  ? `${coords().width}px`
                  : undefined,
              "z-index": props.zIndex,
              "--s-popup-offset": `${offsetVal()}px`,
              "--s-popup-arrow-bg": props.arrowBg,
              visibility: (!positioned() || offscreen()) && open() ? "hidden" : undefined,
              "pointer-events": offscreen() ? "none" : undefined,
            } as JSX.CSSProperties,
            props.overlayStyle
          )}
          onMouseEnter={(e) => {
            if (hasTrigger("hover")) {
              if (leaveTimer !== undefined) {
                window.clearTimeout(leaveTimer);
                leaveTimer = undefined;
              }
              parentCtx?.cancelClose();
            }
            props.onOverlayMouseEnter?.(e);
          }}
          onMouseLeave={(e) => {
            const rel = e.relatedTarget as Node | null;
            if (rel && containsInTree(rel)) return;
            if (hasTrigger("hover")) scheduleOpen(false);
            parentCtx?.scheduleClose();
            props.onOverlayMouseLeave?.(e);
          }}
        >
          <Show when={showArrow()}>
            <span
              class={cx(`${popupPrefix()}-arrow`, props.arrowClass)}
              style={mergeStyle(coords().arrow, props.arrowStyle)}
              aria-hidden="true"
            />
          </Show>
          <div class={`${popupPrefix()}-inner`}>{props.overlay()}</div>
        </div>
      </Show>
    </PopupParentContext>
  );

  return (
    <>
      <Show when={!props.externalTrigger}>
        <span
          ref={(el) => {
            triggerWrapRef = el;
          }}
          class={cx(`${popupPrefix()}-trigger-wrap`, props.wrapperClass)}
          style={mergeStyle(
            props.block ? { display: "flex", width: "100%" } : undefined,
            props.wrapperStyle
          )}
          onMouseEnter={() => {
            if (hasTrigger("hover")) scheduleOpen(true);
          }}
          onMouseLeave={(e) => {
            const rel = e.relatedTarget as Node | null;
            if (rel && containsInTree(rel)) return;
            if (hasTrigger("hover")) scheduleOpen(false);
          }}
          onClick={() => {
            if (props.disabled) return;
            if (hasTrigger("click")) {
              if (props.toggleOnTriggerClick === false) {
                if (!open()) setOpen(true);
              } else {
                setOpen(!open());
              }
            }
          }}
          onFocusIn={() => {
            if (hasTrigger("focus") && !props.disabled) setOpen(true);
          }}
          onFocusOut={(e) => {
            if (!hasTrigger("focus")) return;
            const rel = e.relatedTarget as Node | null;
            if (rel && containsInTree(rel)) return;
            window.setTimeout(() => {
              const active = document.activeElement;
              if (active && containsInTree(active)) return;
              setOpen(false);
            }, 0);
          }}
          onContextMenu={(e) => {
            if (props.disabled || !hasTrigger("contextMenu")) return;
            e.preventDefault();
            contextPoint = {
              x: e.clientX,
              y: e.clientY,
              top: e.clientY,
              bottom: e.clientY,
              left: e.clientX,
              right: e.clientX,
              width: 0,
              height: 0,
              toJSON: () => ({}),
            } as DOMRect;
            setOpen(true);
            if (rafId !== undefined) window.cancelAnimationFrame(rafId);
            rafId = window.requestAnimationFrame(updatePosition);
          }}
        >
          {props.children}
        </span>
      </Show>
      <Show when={props.inline} fallback={<Portal mount={portalMount()}>{overlayNode()}</Portal>}>
        {overlayNode()}
      </Show>
    </>
  );
}

export default Popup;
