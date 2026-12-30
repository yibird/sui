import {
  createContext,
  createEffect,
  createMemo,
  createSignal,
  createUniqueId,
  onSettled,
  Show,
  untrack,
  useContext,
} from "solid-js";
import { Portal, type JSX } from "@solidjs/web";
import {
  cancelTopLayerClose,
  closeTopLayerPopover,
  cx,
  isBrowser,
  isFunc,
  isHTMLElement,
  isNumber,
  isObject,
  isTopOverlayLayer,
  markOverlayEscapeHandled,
  mergeStyle,
  observeDocumentEvent,
  observeWindowEvent,
  prefersReducedMotion,
  registerOverlayLayer,
  supportsPopover,
  supportsTopLayerExit,
} from "_utils/index";
import { useConfig } from "_hooks/useConfig";
import { useControlledState } from "_hooks/useControlledState";
import { useClickOutside } from "_hooks/useClickOutside";
import { useRafFn } from "_hooks/useRafFn";
import { observeResize } from "_hooks/useResizeObserver";
import { getPortalScopeAttrs, mergePortalScopeStyle } from "../config-provider/context";
import { NoFormStyle } from "../form/context";
import type { PopupPlacement, PopupProps, PopupRef, PopupTrigger } from "./types";
import "./style/popup.less";

export type { PopupPlacement, PopupProps, PopupRef, PopupTrigger };

export type PopupCloseReason = "trigger" | "hover" | "focus" | "outside" | "escape";

let activeCloseReason: PopupCloseReason | null = null;

/** Internal helper allowing overlay wrappers (e.g. multi-trigger Popover) to distinguish close causes. */
export function getPopupCloseReason(): PopupCloseReason | null {
  return activeCloseReason;
}

type NormalizedPlacement = Exclude<PopupPlacement, "topCenter" | "bottomCenter">;

interface PopupParentContextValue {
  registerChildOverlay: (el: HTMLElement) => () => void;
  cancelClose: () => void;
  scheduleClose: (relatedTarget?: Node | null) => void;
  containsElement: (target: Node) => boolean;
}

const PopupParentContext = createContext<PopupParentContextValue | null>(null);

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

function mirrorPlacementRtl(p: NormalizedPlacement): NormalizedPlacement {
  const map: Record<NormalizedPlacement, NormalizedPlacement> = {
    top: "top",
    topLeft: "topRight",
    topRight: "topLeft",
    bottom: "bottom",
    bottomLeft: "bottomRight",
    bottomRight: "bottomLeft",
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
  pointAtCenter: boolean,
  isRtl = false,
  autoAdjustOverflow: boolean | { adjustX?: boolean; adjustY?: boolean } = true
): {
  top: number;
  left: number;
  placement: NormalizedPlacement;
  arrowStyle: JSX.CSSProperties;
  arrowX: string;
  arrowY: string;
} {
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

  let placement = isRtl ? mirrorPlacementRtl(preferred) : preferred;
  let pos = calc(placement);

  const allowX =
    autoAdjustOverflow === false
      ? false
      : isObject(autoAdjustOverflow)
        ? autoAdjustOverflow.adjustX !== false
        : true;
  const allowY =
    autoAdjustOverflow === false
      ? false
      : isObject(autoAdjustOverflow)
        ? autoAdjustOverflow.adjustY !== false
        : true;

  const availTop = Math.max(0, triggerRect.top - offset - margin);
  const availBottom = Math.max(0, vh - triggerRect.bottom - offset - margin);
  const availLeft = Math.max(0, triggerRect.left - offset - margin);
  const availRight = Math.max(0, vw - triggerRect.right - offset - margin);

  const needsFlip =
    (allowY && placement.startsWith("top") && pos.top < margin) ||
    (allowY && placement.startsWith("bottom") && pos.top + popupRect.height > vh - margin) ||
    (allowX && placement.startsWith("left") && pos.left < margin) ||
    (allowX && placement.startsWith("right") && pos.left + popupRect.width > vw - margin);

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

  // Clamp within viewport when overflow adjustment is enabled on the corresponding axis
  const left = allowX
    ? Math.max(margin, Math.min(pos.left, Math.max(margin, vw - popupRect.width - margin)))
    : pos.left;
  const top = allowY
    ? Math.max(margin, Math.min(pos.top, Math.max(margin, vh - popupRect.height - margin)))
    : pos.top;

  // Arrow pointing toward trigger center (16x16 box, clamped safely inside rounded corners)
  const arrowPadding = 12;
  const arrowStyle: JSX.CSSProperties = {};
  let arrowX = "50%";
  let arrowY = "50%";
  if (placement.startsWith("top") || placement.startsWith("bottom")) {
    const edgePad = popupRect.width >= 40 ? arrowPadding : Math.max(0, (popupRect.width - 16) / 2);
    const triggerCenter = triggerRect.left + triggerRect.width / 2;
    const raw = triggerCenter - left - 8;
    const clamped = Math.max(
      edgePad,
      Math.min(raw, Math.max(edgePad, popupRect.width - 16 - edgePad))
    );
    arrowStyle.left = `${clamped}px`;
    arrowX = `${clamped + 8}px`;
    arrowY = placement.startsWith("top") ? "100%" : "0%";
  } else {
    const edgePad =
      popupRect.height >= 40 ? arrowPadding : Math.max(0, (popupRect.height - 16) / 2);
    const triggerCenter = triggerRect.top + triggerRect.height / 2;
    const raw = triggerCenter - top - 8;
    const clamped = Math.max(
      edgePad,
      Math.min(raw, Math.max(edgePad, popupRect.height - 16 - edgePad))
    );
    arrowStyle.top = `${clamped}px`;
    arrowX = placement.startsWith("left") ? "100%" : "0%";
    arrowY = `${clamped + 8}px`;
  }

  return { top, left, placement, arrowStyle, arrowX, arrowY };
}

export function Popup(props: PopupProps) {
  const config = useConfig();
  const parentCtx = useContext(PopupParentContext);
  const popupId = createUniqueId();

  const [open, setOpen] = useControlledState<boolean>({
    value: () => props.open,
    defaultValue: untrack(() => Boolean(props.defaultOpen)),
    onChange: (next) => props.onOpenChange?.(next),
  });

  const [mounted, setMounted] = createSignal(
    untrack(() => Boolean(props.forceRender || props.open || props.defaultOpen))
  );
  const [positioned, setPositioned] = createSignal(false);
  const [entering, setEntering] = createSignal(false);
  const [measuring, setMeasuring] = createSignal(false);
  const [closing, setClosing] = createSignal(false);
  const [placed, setPlaced] = createSignal<NormalizedPlacement>(
    untrack(() => normalizePlacement(props.placement))
  );
  const [offscreen, setOffscreen] = createSignal(false);
  const [coords, setCoords] = createSignal<{
    top: number;
    left: number;
    arrow: JSX.CSSProperties;
    arrowX: string;
    arrowY: string;
    width?: number;
    exactWidth?: boolean;
  }>({
    top: -9999,
    left: -9999,
    arrow: {},
    arrowX: "50%",
    arrowY: "50%",
  });

  const childOverlays = new Set<HTMLElement>();
  let triggerWrapRef: HTMLElement | undefined;
  let overlayRef: HTMLDivElement | undefined;
  let arrowRef: HTMLSpanElement | undefined;
  let observedOverlayEl: HTMLDivElement | undefined;
  let unobserveOverlay: (() => void) | undefined;
  let enterTimer: number | undefined;
  let leaveTimer: number | undefined;
  let exitTimer: number | undefined;
  let focusOutTimer: number | undefined;
  let rafId: number | undefined;
  let enterRafId: number | undefined;
  let contextPoint: DOMRect | null = null;
  let unregisterFromParent: (() => void) | undefined;
  let wasOpen = untrack(() => Boolean(props.open ?? props.defaultOpen));
  let disposed = false;

  const motion = () => props.motion ?? "zoom";

  const triggers = createMemo<PopupTrigger[]>(() => {
    const t = props.trigger ?? "hover";
    return Array.isArray(t) ? t : [t];
  });

  const hasTrigger = (t: PopupTrigger) => triggers().includes(t);
  const showArrow = () => Boolean(props.arrow);
  const pointAtCenter = () => isObject(props.arrow) && Boolean(props.arrow.pointAtCenter);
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
    if (focusOutTimer !== undefined) {
      window.clearTimeout(focusOutTimer);
      focusOutTimer = undefined;
    }
    if (rafId !== undefined) {
      window.cancelAnimationFrame(rafId);
      rafId = undefined;
    }
    if (enterRafId !== undefined) {
      window.cancelAnimationFrame(enterRafId);
      enterRafId = undefined;
    }
  };

  const getTriggerEl = (): HTMLElement | null => {
    if (props.externalTrigger) return props.externalTrigger() ?? null;
    if (!triggerWrapRef) return null;
    if (
      props.block &&
      triggerWrapRef.childElementCount === 1 &&
      isHTMLElement(triggerWrapRef.firstElementChild)
    ) {
      return triggerWrapRef.firstElementChild;
    }
    return triggerWrapRef;
  };

  const updatePosition = () => {
    if (!isBrowser || !overlayRef) return;
    const triggerEl = getTriggerEl();
    if (!triggerEl && !contextPoint) return;

    const rawTriggerRect = contextPoint ?? triggerEl!.getBoundingClientRect();
    if (rawTriggerRect.width === 0 && rawTriggerRect.height === 0 && !contextPoint) return;

    const preferredPlacement = normalizePlacement(props.placement);
    let triggerRect = rawTriggerRect;
    let effectiveOffset = offsetVal();
    // Nested side submenus inside a parent menu popup anchor horizontally to the full menu edge with a crisp 4px gap
    if (
      !contextPoint &&
      parentCtx &&
      triggerEl &&
      (preferredPlacement.startsWith("right") || preferredPlacement.startsWith("left"))
    ) {
      const parentMenu = triggerEl.closest('[role="menu"]');
      if (parentMenu) {
        const menuRect = parentMenu.getBoundingClientRect();
        if (menuRect.width > 0) {
          triggerRect = {
            x: menuRect.left,
            y: rawTriggerRect.top,
            top: rawTriggerRect.top,
            bottom: rawTriggerRect.bottom,
            left: menuRect.left,
            right: menuRect.right,
            width: menuRect.width,
            height: rawTriggerRect.height,
            toJSON: () => rawTriggerRect.toJSON?.(),
          } as DOMRect;
          effectiveOffset = 4;
        }
      }
    }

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
    if (isNumber(props.matchTriggerWidth)) {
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

    const rawRect = overlayRef.getBoundingClientRect();
    const popupRect = {
      width: overlayRef.offsetWidth > 0 ? overlayRef.offsetWidth : rawRect.width,
      height: overlayRef.offsetHeight > 0 ? overlayRef.offsetHeight : rawRect.height,
      top: rawRect.top,
      left: rawRect.left,
      right: rawRect.right,
      bottom: rawRect.bottom,
      x: rawRect.x,
      y: rawRect.y,
      toJSON: () => rawRect.toJSON?.(),
    } as DOMRect;
    const isRtl = untrack(() => config().direction) === "rtl";
    const adjustOverflow = untrack(
      () => props.autoAdjustOverflow ?? config().popupOverflow !== "scroll"
    );
    let result = computeCoords(
      triggerRect,
      popupRect,
      preferredPlacement,
      effectiveOffset,
      pointAtCenter(),
      isRtl,
      adjustOverflow
    );

    overlayRef.style.top = `${result.top}px`;
    overlayRef.style.left = `${result.left}px`;

    // Re-measure once after committing final left/top in case text wrapping changed height at viewport edge
    const postW = overlayRef.offsetWidth;
    const postH = overlayRef.offsetHeight;
    if (
      postW > 0 &&
      postH > 0 &&
      (Math.abs(postW - popupRect.width) > 0.5 || Math.abs(postH - popupRect.height) > 0.5)
    ) {
      const postRect = {
        ...popupRect,
        width: postW,
        height: postH,
      } as DOMRect;
      result = computeCoords(
        triggerRect,
        postRect,
        preferredPlacement,
        effectiveOffset,
        pointAtCenter(),
        isRtl,
        adjustOverflow
      );
      overlayRef.style.top = `${result.top}px`;
      overlayRef.style.left = `${result.left}px`;
    }

    overlayRef.style.setProperty("--arrow-x", result.arrowX);
    overlayRef.style.setProperty("--arrow-y", result.arrowY);
    if (arrowRef) {
      arrowRef.style.left = result.arrowStyle.left != null ? String(result.arrowStyle.left) : "";
      arrowRef.style.top = result.arrowStyle.top != null ? String(result.arrowStyle.top) : "";
    }
    setPlaced(result.placement);
    const prevCoords = untrack(coords);
    if (
      Math.abs(prevCoords.top - result.top) >= 0.5 ||
      Math.abs(prevCoords.left - result.left) >= 0.5 ||
      prevCoords.width !== width ||
      prevCoords.exactWidth !== exactWidth ||
      prevCoords.arrowX !== result.arrowX ||
      prevCoords.arrowY !== result.arrowY ||
      prevCoords.arrow.left !== result.arrowStyle.left ||
      prevCoords.arrow.top !== result.arrowStyle.top
    ) {
      setCoords({
        top: result.top,
        left: result.left,
        arrow: result.arrowStyle,
        arrowX: result.arrowX,
        arrowY: result.arrowY,
        width,
        exactWidth,
      });
    }
    setPositioned(true);
  };

  const closeWithReason = (reason: PopupCloseReason) => {
    activeCloseReason = reason;
    try {
      setOpen(false);
    } finally {
      activeCloseReason = null;
    }
  };

  const syncParentOverlayRegistration = () => {
    if (!overlayRef || !parentCtx) return;
    unregisterFromParent?.();
    unregisterFromParent = parentCtx.registerChildOverlay(overlayRef);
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
      if (next) setOpen(true);
      else closeWithReason("hover");
      return;
    }
    const id = window.setTimeout(() => {
      if (next) setOpen(true);
      else closeWithReason("hover");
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
    scheduleClose: (relatedTarget?: Node | null) => {
      if (hasTrigger("hover")) scheduleOpen(false);
      if (!relatedTarget || !parentCtx?.containsElement(relatedTarget)) {
        parentCtx?.scheduleClose(relatedTarget);
      }
    },
    containsElement: containsInTree,
  };

  const scheduleReposition = useRafFn(
    () => {
      if (untrack(open)) updatePosition();
    },
    { leading: true }
  );
  const onWindowScroll = (e: Event) => {
    if (!untrack(open)) return;
    const target = e.target;
    if (overlayRef && target instanceof Node && overlayRef.contains(target)) return;
    scheduleReposition();
  };
  const onWindowResize = () => {
    if (untrack(open)) scheduleReposition();
  };
  const onEscapeKey = (e: KeyboardEvent) => {
    if (e.defaultPrevented) return;
    if (e.key === "Escape" && isTopOverlayLayer(popupId)) {
      e.preventDefault();
      e.stopPropagation();
      markOverlayEscapeHandled();
      closeWithReason("escape");
    }
  };

  createEffect(
    () => props.ref,
    (refFn) => {
      refFn?.({
        forceAlign: () => updatePosition(),
        getElement: () => overlayRef,
        getTriggerElement: () => getTriggerEl() ?? undefined,
      });
    }
  );

  // Sync top-layer popover API + viewport positioning + ResizeObserver + clean exit motion
  createEffect(
    () => ({
      isOpen: open(),
      placement: props.placement,
      matchW: props.matchTriggerWidth,
      dir: config().direction,
      adjust: props.autoAdjustOverflow,
      overflow: config().popupOverflow,
    }),
    ({ isOpen }) => {
      if (!isBrowser) return;

      if (rafId !== undefined) {
        window.cancelAnimationFrame(rafId);
        rafId = undefined;
      }
      if (enterRafId !== undefined) {
        window.cancelAnimationFrame(enterRafId);
        enterRafId = undefined;
      }
      if (exitTimer !== undefined) {
        window.clearTimeout(exitTimer);
        exitTimer = undefined;
      }

      if (!isOpen) {
        contextPoint = null;
        setEntering(false);
        setMeasuring(false);
        const el = overlayRef;
        if (el) {
          const isPopoverOpen = (() => {
            try {
              return isFunc(el.matches) && el.matches(":popover-open");
            } catch {
              return false;
            }
          })();
          const needsClose = wasOpen || isPopoverOpen || untrack(positioned) || untrack(closing);
          wasOpen = false;
          if (!needsClose) {
            if (untrack(() => props.destroyOnHidden)) setMounted(false);
            return;
          }
          if (supportsPopover() && !untrack(() => props.inline)) {
            setClosing(true);
            void closeTopLayerPopover(el).then(() => {
              if (!untrack(open)) {
                setClosing(false);
                setPositioned(false);
                if (untrack(() => props.destroyOnHidden)) {
                  setMounted(false);
                  if (overlayRef && !overlayRef.isConnected) overlayRef = undefined;
                }
                unregisterFromParent?.();
                unregisterFromParent = undefined;
              }
            });
          } else {
            setClosing(true);
            const motionOff = prefersReducedMotion() || Boolean(el.closest('[data-motion="off"]'));
            const delay = motionOff ? 0 : untrack(motion) === "slide" ? 220 : 140;
            exitTimer = window.setTimeout(() => {
              exitTimer = undefined;
              if (!untrack(open)) {
                setClosing(false);
                setPositioned(false);
                if (untrack(() => props.destroyOnHidden)) {
                  setMounted(false);
                  if (overlayRef && !overlayRef.isConnected) overlayRef = undefined;
                }
                unregisterFromParent?.();
                unregisterFromParent = undefined;
              }
            }, delay);
          }
        } else {
          setClosing(false);
          setPositioned(false);
          if (untrack(() => props.destroyOnHidden)) setMounted(false);
        }
        return;
      }

      // Opening
      const wasClosing = untrack(closing);
      const needsEnterMotion = !wasClosing && (!untrack(positioned) || untrack(entering));
      wasOpen = true;
      if (overlayRef) {
        cancelTopLayerClose(overlayRef);
        overlayRef.removeAttribute("data-closing");
      }
      setClosing(false);
      setMounted(true);
      syncParentOverlayRegistration();
      if (needsEnterMotion) {
        setMeasuring(true);
        setEntering(true);
      }

      const sync = () => {
        if (!untrack(open) || !overlayRef) return;
        cancelTopLayerClose(overlayRef);
        overlayRef.removeAttribute("data-closing");
        if (supportsPopover() && !untrack(() => props.inline)) {
          try {
            overlayRef.setAttribute("popover", "manual");
            if (isFunc(overlayRef.showPopover) && !overlayRef.matches(":popover-open")) {
              overlayRef.showPopover();
            }
          } catch {
            // Fallback to fixed z-index portal
          }
        }
        syncParentOverlayRegistration();
        if (observedOverlayEl !== overlayRef) {
          unobserveOverlay?.();
          observedOverlayEl = overlayRef;
          unobserveOverlay = observeResize(overlayRef, () => {
            if (untrack(open)) scheduleReposition();
          });
        }
        updatePosition();
        if (needsEnterMotion) {
          // Frame 1: re-measure after layout/font settle & flush data-measuring removal while data-entering holds start scale/opacity
          enterRafId = window.requestAnimationFrame(() => {
            if (!untrack(open) || !overlayRef) return;
            updatePosition();
            setMeasuring(false);
            // Frame 2: remove data-entering so enter transition animates smoothly from frame 1
            enterRafId = window.requestAnimationFrame(() => {
              enterRafId = undefined;
              if (untrack(open)) setEntering(false);
            });
          });
        }
      };

      rafId = window.requestAnimationFrame(sync);

      const unobserveList: Array<() => void> = [];
      const trig = untrack(getTriggerEl);
      if (trig) {
        unobserveList.push(
          observeResize(trig, () => {
            if (untrack(open)) scheduleReposition();
          })
        );
      }
      if (overlayRef && observedOverlayEl !== overlayRef) {
        unobserveOverlay?.();
        observedOverlayEl = overlayRef;
        unobserveOverlay = observeResize(overlayRef, () => {
          if (untrack(open)) scheduleReposition();
        });
      }

      const unsubScroll = observeWindowEvent("scroll", onWindowScroll, {
        passive: true,
        capture: true,
      });
      const unsubResize = observeWindowEvent("resize", onWindowResize, { passive: true });
      return () => {
        if (rafId !== undefined) {
          window.cancelAnimationFrame(rafId);
          rafId = undefined;
        }
        if (enterRafId !== undefined) {
          window.cancelAnimationFrame(enterRafId);
          enterRafId = undefined;
        }
        scheduleReposition.cancel();
        for (const unsub of unobserveList) unsub();
        unobserveOverlay?.();
        unobserveOverlay = undefined;
        observedOverlayEl = undefined;
        unsubScroll();
        unsubResize();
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
    () => {
      const dismissOnTriggerClick = hasTrigger("contextMenu") && !hasTrigger("click");
      return dismissOnTriggerClick
        ? [overlayRef, ...Array.from(childOverlays)]
        : [getTriggerEl(), overlayRef, ...Array.from(childOverlays)];
    },
    (e) => {
      if (
        hasTrigger("contextMenu") &&
        ((e as MouseEvent).button === 2 || e.type === "contextmenu")
      ) {
        const trig = getTriggerEl();
        const target = e.target as Node | null;
        if (
          target &&
          ((trig && (trig === target || trig.contains(target))) ||
            (triggerWrapRef && (triggerWrapRef === target || triggerWrapRef.contains(target))))
        ) {
          return;
        }
      }
      if (open()) closeWithReason("outside");
    }
  );

  // Register open popup in shared overlay stack so Escape only closes the topmost layer
  createEffect(
    () => open(),
    (isOpen) => {
      if (!isBrowser || !isOpen) return;
      return registerOverlayLayer(popupId, "popup");
    }
  );

  // Escape dismissal (WCAG 1.4.13)
  createEffect(
    () => ({ isOpen: open(), esc: props.closeOnEscape !== false }),
    ({ isOpen, esc }) => {
      if (!isBrowser || !isOpen || !esc) return;
      return observeDocumentEvent("keydown", onEscapeKey);
    }
  );

  onSettled(() => () => {
    disposed = true;
    clearTimers();
    scheduleReposition.cancel();
    unobserveOverlay?.();
    unobserveOverlay = undefined;
    observedOverlayEl = undefined;
    if (overlayRef) cancelTopLayerClose(overlayRef);
    unregisterFromParent?.();
    unregisterFromParent = undefined;
    arrowRef = undefined;
  });

  const portalMount = () => {
    if (props.getPopupContainer) return props.getPopupContainer(getTriggerEl() ?? undefined);
    const globalContainer = config().getPopupContainer;
    if (globalContainer) return globalContainer(getTriggerEl() ?? undefined);
    return undefined;
  };

  const shouldRenderOverlay = () => {
    if (props.forceRender) return true;
    if (props.destroyOnHidden) return mounted() || open() || closing();
    return mounted() || open();
  };

  const isVisibleState = () => open() && !closing();
  const usePopover = () => supportsPopover() && !props.inline;
  const popupPrefix = () => config().getPrefixCls("popup");
  const portalScopeAttrs = createMemo(() =>
    props.inline ? undefined : getPortalScopeAttrs(config())
  );

  const overlayNode = () => (
    <PopupParentContext value={myParentCtx}>
      <Show when={shouldRenderOverlay()}>
        <div
          ref={(el) => {
            overlayRef = el;
            if (wasOpen) syncParentOverlayRegistration();
          }}
          id={props.overlayId}
          role={props.role}
          data-theme={portalScopeAttrs()?.["data-theme"]}
          data-compact={portalScopeAttrs()?.["data-compact"]}
          data-motion={portalScopeAttrs()?.["data-motion"] ?? motion()}
          dir={portalScopeAttrs()?.dir}
          data-placement={placed()}
          data-entering={entering() ? "" : undefined}
          data-measuring={measuring() ? "" : undefined}
          data-closing={closing() ? "" : undefined}
          data-positioned={positioned() ? "true" : "false"}
          hidden={!open() && !closing() && (!usePopover() || !supportsTopLayerExit())}
          class={cx(
            popupPrefix(),
            `${popupPrefix()}-placed-${placed()}`,
            !hasTrigger("hover") && `${popupPrefix()}-no-bridge`,
            isVisibleState() && positioned() && !offscreen() && `${popupPrefix()}-open`,
            props.overlayClass
          )}
          style={mergeStyle(
            (() => {
              const base: JSX.CSSProperties = {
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
                "--arrow-x": coords().arrowX,
                "--arrow-y": coords().arrowY,
                visibility: (!positioned() || offscreen()) && open() ? "hidden" : undefined,
                "pointer-events": offscreen() ? "none" : undefined,
              };
              return props.inline ? base : mergePortalScopeStyle(config(), base);
            })(),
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
            if (!rel || !parentCtx?.containsElement(rel)) parentCtx?.scheduleClose(rel);
            props.onOverlayMouseLeave?.(e);
          }}
        >
          <Show when={showArrow()}>
            <span
              ref={(el) => {
                arrowRef = el;
              }}
              class={cx(`${popupPrefix()}-arrow`, props.arrowClass)}
              style={mergeStyle(coords().arrow, props.arrowStyle)}
              aria-hidden="true"
            />
          </Show>
          <div class={`${popupPrefix()}-inner`}>
            <NoFormStyle override status>
              {props.overlay()}
            </NoFormStyle>
          </div>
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
              } else if (open()) {
                closeWithReason("trigger");
              } else {
                setOpen(true);
              }
            }
          }}
          onFocusIn={() => {
            if (focusOutTimer !== undefined) {
              window.clearTimeout(focusOutTimer);
              focusOutTimer = undefined;
            }
            if (hasTrigger("focus") && !props.disabled) setOpen(true);
          }}
          onFocusOut={(e) => {
            if (!hasTrigger("focus")) return;
            const rel = e.relatedTarget as Node | null;
            if (rel && containsInTree(rel)) return;
            if (focusOutTimer !== undefined) {
              window.clearTimeout(focusOutTimer);
              focusOutTimer = undefined;
            }
            focusOutTimer = window.setTimeout(() => {
              focusOutTimer = undefined;
              if (disposed) return;
              const active = document.activeElement;
              if (active && containsInTree(active)) return;
              closeWithReason("focus");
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
