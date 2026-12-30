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
  acquireUnifiedScrollLock,
  cx,
  hasActivePopupOverlay,
  isBrowser,
  isFunc,
  isHTMLElement,
  isNumber,
  isObject,
  isTopOverlayLayer,
  observeDocumentEvent,
  prefersReducedMotion,
  registerOverlayLayer,
  resolveSemantic,
  startPointerDrag,
  supportsPopover,
  toPx,
} from "_utils/index";
import { Close } from "_icon";
import { useComponentConfig, useConfig } from "_hooks/useConfig";
import { useLocale } from "_hooks/useLocale";
import { getPortalScopeAttrs, mergePortalScopeStyle } from "../config-provider/context";
import { NoFormStyle } from "../form/context";
import { ModalDialogContext } from "../modal/Modal";
import { Skeleton } from "../skeleton";
import { Watermark, WatermarkContext } from "../watermark";
import type { DrawerPlacement, DrawerProps } from "./types";
import "./style/index.less";

interface DrawerContextValue {
  depth: number;
  zIndex: number;
  placement: () => DrawerPlacement;
  push: () => void;
  pull: () => void;
}

const DrawerContext = createContext<DrawerContextValue | null>(null);

const TOP_LAYER_POPOVER_STYLE: JSX.CSSProperties = {
  border: "0",
  padding: "0",
  margin: "0",
  background: "transparent",
  "max-width": "none",
  "max-height": "none",
  width: "100%",
  height: "100%",
};

const FOCUSABLE_SELECTOR = [
  'a[href]:not([tabindex="-1"])',
  'button:not([disabled]):not([tabindex="-1"])',
  'input:not([disabled]):not([type="hidden"]):not([tabindex="-1"])',
  'select:not([disabled]):not([tabindex="-1"])',
  'textarea:not([disabled]):not([tabindex="-1"])',
  '[tabindex]:not([tabindex="-1"])',
].join(",");

function isElementVisible(el: HTMLElement, boundary: HTMLElement): boolean {
  if (el.closest("[inert], [hidden], [aria-hidden='true']")) return false;
  if (typeof getComputedStyle === "function") {
    const style = getComputedStyle(el);
    if (style.display === "none" || style.visibility === "hidden") return false;
    let cur: HTMLElement | null = el.parentElement;
    while (cur && cur !== boundary) {
      if (getComputedStyle(cur).display === "none") return false;
      cur = cur.parentElement;
    }
  } else if (el.style.display === "none" || el.style.visibility === "hidden") {
    return false;
  }
  return true;
}

function getFocusableElements(container: HTMLElement): HTMLElement[] {
  return Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter((el) =>
    isElementVisible(el, container)
  );
}

function isPopoverOpen(el: HTMLElement): boolean {
  try {
    return isFunc(el.matches) && el.matches(":popover-open");
  } catch {
    return false;
  }
}

function findTopmostOpenDialog(): HTMLDialogElement | undefined {
  if (!isBrowser) return undefined;
  const dialogs = document.querySelectorAll<HTMLDialogElement>("dialog[open]");
  for (let i = dialogs.length - 1; i >= 0; i--) {
    const dlg = dialogs[i];
    if (dlg.isConnected) return dlg;
  }
  return undefined;
}

function promoteTopLayerPopover(el: HTMLElement | undefined): void {
  if (!el || !el.isConnected || !supportsPopover()) return;
  try {
    el.setAttribute("popover", "manual");
    if (isFunc(el.showPopover) && !isPopoverOpen(el)) {
      el.showPopover();
    }
  } catch {
    // Fallback to fixed z-index portal
  }
}

function hideTopLayerPopover(el: HTMLElement | undefined): void {
  if (!el) return;
  try {
    if (isFunc(el.hidePopover) && isPopoverOpen(el)) {
      el.hidePopover();
    }
  } catch {
    // ignore
  }
  if (el.hasAttribute("popover")) {
    el.removeAttribute("popover");
  }
}

const MOTION_DURATION_MS = 300;

export function Drawer(props: DrawerProps) {
  const config = useConfig();
  const cfgPart = useComponentConfig("drawer");
  const locale = useLocale("Drawer");
  const parentDrawer = useContext(DrawerContext);
  const parentModalDialog = useContext(ModalDialogContext);
  const watermarkCtx = useContext(WatermarkContext);
  const semantic = resolveSemantic(cfgPart, () => props);
  const prefix = () => config().getPrefixCls("drawer", props.prefixCls);
  const drawerId = createUniqueId();
  const titleId = `${drawerId}-title`;

  const placement = (): DrawerPlacement => props.placement ?? "right";
  const isHorizontal = () => placement() === "left" || placement() === "right";
  const effectiveMask = () => (props.mask !== undefined ? props.mask : cfgPart()?.mask);
  const maskEnabled = () => {
    const m = effectiveMask();
    if (m === false) return false;
    if (isObject(m) && m.enabled === false) return false;
    return true;
  };
  // Align with Antdv Next: backdrop blur is opt-in via mask={{ blur: true }}
  const maskBlur = () => {
    const m = effectiveMask();
    return isObject(m) && m.blur === true;
  };
  const maskClosable = () => {
    const m = effectiveMask();
    if (isObject(m) && m.closable !== undefined) {
      return m.closable;
    }
    return props.maskClosable !== false;
  };
  const keyboard = () => props.keyboard !== false;
  const effectiveClosable = () =>
    props.closable !== undefined ? props.closable : cfgPart()?.closable;
  const effectiveCloseIcon = () =>
    props.closeIcon !== undefined ? props.closeIcon : cfgPart()?.closeIcon;
  const closable = () => effectiveClosable() !== false && effectiveCloseIcon() !== null;
  const closeDisabled = () => {
    const c = effectiveClosable();
    return isObject(c) && Boolean(c.disabled);
  };
  // Authentic Ant Design 6 / Antdv Next default: close × button placed at START before title
  const closePlacement = () => {
    const c = effectiveClosable();
    return isObject(c) && c.placement ? c.placement : "start";
  };
  const closeIconNode = () => {
    const ci = effectiveCloseIcon();
    if (ci !== undefined) return ci;
    const c = effectiveClosable();
    if (isObject(c) && c.closeIcon !== undefined) {
      return c.closeIcon;
    }
    return <Close size={16} />;
  };
  const shouldDestroy = () => Boolean(props.destroyOnHidden ?? props.destroyOnClose);
  const pushDistance = (): number | string => {
    if (props.push === false) return 0;
    if (isObject(props.push) && props.push.distance !== undefined) {
      return props.push.distance;
    }
    return 180;
  };
  const isPushEnabled = () => {
    const d = pushDistance();
    return isNumber(d) ? d > 0 : parseFloat(d) > 0;
  };
  const shouldRestoreFocus = () =>
    props.focusable?.focusTriggerAfterClose ??
    props.focusTriggerAfterClose ??
    (cfgPart()?.focusable as { focusTriggerAfterClose?: boolean } | undefined)
      ?.focusTriggerAfterClose ??
    true;
  const shouldTrapFocus = () =>
    props.focusable?.trap ?? (cfgPart()?.focusable as { trap?: boolean } | undefined)?.trap ?? true;

  const isInlineContainer = () => props.getContainer === false;
  const isCustomContainer = () => Boolean(props.getContainer);
  const resolvedZIndex = () => props.zIndex ?? (parentDrawer ? parentDrawer.zIndex + 200 : 1000);

  const [rendered, setRendered] = createSignal(
    untrack(() => Boolean(props.open || props.forceRender))
  );
  const [entering, setEntering] = createSignal(false);
  const [closing, setClosing] = createSignal(false);
  const [pushedCount, setPushedCount] = createSignal(0);
  const [draggedSize, setDraggedSize] = createSignal<number | undefined>(undefined);
  const [dragging, setDragging] = createSignal(false);
  const [promotedTopLayer, setPromotedTopLayer] = createSignal(false);
  const [hostDialog, setHostDialog] = createSignal<HTMLDialogElement | undefined>(undefined);
  const [rootEl, setRootEl] = createSignal<HTMLDivElement | undefined>(undefined);

  let rootRef: HTMLDivElement | undefined;
  let wrapperRef: HTMLDivElement | undefined;
  let sectionRef: HTMLDivElement | undefined;
  let lastFocused: HTMLElement | null = null;
  let mouseDownInsidePanel = false;
  let cleanupDrag: (() => void) | null = null;
  let cleanupHostDialogWatch: (() => void) | null = null;
  let enterRaf1: number | undefined;
  let enterRaf2: number | undefined;
  let afterOpenTimer: number | undefined;
  let closeTimer: number | undefined;
  let disposed = false;
  let closeGen = 0;
  let releaseScrollLock: (() => void) | null = null;
  let holdsParentPush = false;
  let forwardedPushes = 0;
  let wasOpen = false;

  const clearHostDialogWatch = () => {
    cleanupHostDialogWatch?.();
    cleanupHostDialogWatch = null;
  };

  const watchHostDialog = (dlg: HTMLDialogElement | undefined) => {
    clearHostDialogWatch();
    if (!dlg) {
      setHostDialog(undefined);
      return;
    }
    setHostDialog(dlg);
    const onDialogGone = () => {
      if (!dlg.isConnected || !dlg.open) {
        clearHostDialogWatch();
        setHostDialog(undefined);
      }
    };
    dlg.addEventListener("close", onDialogGone);
    let mo: MutationObserver | undefined;
    if (typeof MutationObserver === "function" && dlg.parentNode) {
      mo = new MutationObserver(onDialogGone);
      mo.observe(dlg.parentNode, { childList: true });
    }
    cleanupHostDialogWatch = () => {
      dlg.removeEventListener("close", onDialogGone);
      mo?.disconnect();
    };
  };

  const lockScroll = () => {
    if (releaseScrollLock || !untrack(maskEnabled) || untrack(isInlineContainer)) return;
    releaseScrollLock = acquireUnifiedScrollLock("data-s-drawer-scroll-lock");
  };

  const unlockScroll = () => {
    if (!releaseScrollLock) return;
    const release = releaseScrollLock;
    releaseScrollLock = null;
    release();
  };

  const pushParent = () => {
    if (
      holdsParentPush ||
      !parentDrawer ||
      !untrack(isPushEnabled) ||
      untrack(parentDrawer.placement) !== untrack(placement)
    ) {
      return;
    }
    holdsParentPush = true;
    parentDrawer.push();
  };

  const pullParent = () => {
    if (!holdsParentPush) return;
    holdsParentPush = false;
    parentDrawer?.pull();
  };

  const cancelEnterRafs = () => {
    if (enterRaf1 !== undefined) {
      window.cancelAnimationFrame(enterRaf1);
      enterRaf1 = undefined;
    }
    if (enterRaf2 !== undefined) {
      window.cancelAnimationFrame(enterRaf2);
      enterRaf2 = undefined;
    }
    if (afterOpenTimer !== undefined) {
      window.clearTimeout(afterOpenTimer);
      afterOpenTimer = undefined;
    }
  };

  const cancelCloseTimer = () => {
    if (closeTimer !== undefined) {
      window.clearTimeout(closeTimer);
      closeTimer = undefined;
    }
  };

  const isMotionOff = () =>
    prefersReducedMotion() ||
    Boolean((rootRef ?? wrapperRef ?? sectionRef)?.closest('[data-motion="off"]'));

  let sizeDepsInitialized = false;
  createEffect(
    () => ({ size: props.size, width: props.width, height: props.height }),
    () => {
      if (!sizeDepsInitialized) {
        sizeDepsInitialized = true;
        return;
      }
      setDraggedSize(undefined);
    }
  );

  const drawerCtx: DrawerContextValue = {
    depth: parentDrawer ? parentDrawer.depth + 1 : 0,
    get zIndex() {
      return resolvedZIndex();
    },
    placement,
    push: () => {
      setPushedCount((c) => c + 1);
      if (parentDrawer && untrack(parentDrawer.placement) === untrack(placement)) {
        forwardedPushes += 1;
        parentDrawer.push();
      }
    },
    pull: () => {
      setPushedCount((c) => Math.max(0, c - 1));
      if (forwardedPushes > 0) {
        forwardedPushes -= 1;
        parentDrawer?.pull();
      }
    },
  };

  onSettled(() => () => {
    disposed = true;
    closeGen++;
    cancelEnterRafs();
    cancelCloseTimer();
    cleanupDrag?.();
    clearHostDialogWatch();
    hideTopLayerPopover(rootRef);
    pullParent();
    unlockScroll();
    lastFocused = null;
  });

  const getResizeBounds = () => {
    const maxDim = isBrowser ? (isHorizontal() ? window.innerWidth : window.innerHeight) : 1024;
    const minDim = Math.min(180, maxDim);
    return { minDim, maxDim };
  };

  const resolvedSizeValue = createMemo(() => {
    const rawSize = props.size;
    const dimProp = isHorizontal() ? props.width : props.height;
    return (
      draggedSize() ??
      (rawSize === undefined
        ? (dimProp ?? props.defaultSize ?? 378)
        : rawSize === "large"
          ? (dimProp ?? 736)
          : rawSize === "default"
            ? (dimProp ?? 378)
            : (dimProp ?? rawSize))
    );
  });

  const currentAriaSize = () => {
    const d = draggedSize();
    if (d !== undefined) return Math.round(d);
    const val = resolvedSizeValue();
    if (isNumber(val)) return Math.round(val);
    if (typeof val === "string") {
      const parsed = parseFloat(val);
      if (Number.isFinite(parsed) && val.trim().endsWith("px")) return Math.round(parsed);
    }
    if (wrapperRef) {
      const rect = wrapperRef.getBoundingClientRect();
      const dim = isHorizontal() ? rect.width : rect.height;
      if (dim > 0) return Math.round(dim);
    }
    return 378;
  };

  const resizeAriaLabel = () => {
    const loc = config().locale.locale ?? "";
    return loc.toLowerCase().startsWith("zh") ? "调整抽屉尺寸" : "Resize drawer";
  };

  const handleDraggerKeyDown = (e: KeyboardEvent) => {
    if (!props.resizable) return;
    const p = placement();
    const step = e.shiftKey ? 40 : 12;
    let delta = 0;
    if (isHorizontal()) {
      if (e.key === "ArrowLeft") delta = p === "right" ? step : -step;
      else if (e.key === "ArrowRight") delta = p === "right" ? -step : step;
      else return;
    } else {
      if (e.key === "ArrowUp") delta = p === "bottom" ? step : -step;
      else if (e.key === "ArrowDown") delta = p === "bottom" ? -step : step;
      else return;
    }
    e.preventDefault();
    e.stopPropagation();
    const { minDim, maxDim } = getResizeBounds();
    const rectDim = wrapperRef
      ? isHorizontal()
        ? wrapperRef.getBoundingClientRect().width
        : wrapperRef.getBoundingClientRect().height
      : 0;
    const baseDim = draggedSize() ?? (rectDim > 0 ? rectDim : currentAriaSize());
    const clamped = Math.min(maxDim, Math.max(minDim, Math.round(baseDim + delta)));
    setDraggedSize(clamped);
    const resizableCfg = isObject(props.resizable) ? props.resizable : undefined;
    resizableCfg?.onResize?.(clamped);
    resizableCfg?.onResizeEnd?.();
  };

  const startResize = (e: PointerEvent) => {
    if (!isBrowser || !props.resizable || !wrapperRef) return;
    e.preventDefault();
    cleanupDrag?.();
    const p = placement();
    const rect = wrapperRef.getBoundingClientRect();
    const startX = e.clientX;
    const startY = e.clientY;
    const startDim = isHorizontal() ? rect.width : rect.height;
    const { minDim, maxDim } = getResizeBounds();
    const resizableCfg = isObject(props.resizable) ? props.resizable : undefined;
    setDragging(true);
    resizableCfg?.onResizeStart?.();

    const calcClamped = (ev: PointerEvent | MouseEvent) => {
      let next = startDim;
      if (p === "right") next = startDim + (startX - ev.clientX);
      else if (p === "left") next = startDim + (ev.clientX - startX);
      else if (p === "bottom") next = startDim + (startY - ev.clientY);
      else next = startDim + (ev.clientY - startY);
      return Math.min(maxDim, Math.max(minDim, Math.round(next)));
    };

    let resizeEnded = false;
    const finishResize = () => {
      if (resizeEnded) return;
      resizeEnded = true;
      setDragging(false);
      resizableCfg?.onResizeEnd?.();
    };

    const stop = startPointerDrag({
      event: e,
      eventMode: "pointer",
      throttle: true,
      onMove: (ev) => {
        const clamped = calcClamped(ev);
        setDraggedSize(clamped);
        resizableCfg?.onResize?.(clamped);
      },
      onEnd: (ev, canceled) => {
        cleanupDrag = null;
        if (!canceled && ev) {
          const clamped = calcClamped(ev);
          setDraggedSize(clamped);
          resizableCfg?.onResize?.(clamped);
        }
        finishResize();
      },
    });
    cleanupDrag = () => {
      cleanupDrag = null;
      stop();
      finishResize();
    };
  };

  // Authentic Ant Design 6 / Antdv Next sizes: 378px default, 736px large, or custom width/height/size/defaultSize
  const wrapperStyle = createMemo<JSX.CSSProperties>(() => {
    const resolvedDim = resolvedSizeValue();
    const dist = pushDistance();
    const distNum = isNumber(dist) ? dist : parseFloat(dist);
    const activeCount = closing() ? 0 : pushedCount();
    let pushTransform: string | undefined;
    if (activeCount > 0 && distNum > 0) {
      const negAmount = isNumber(dist)
        ? `${-activeCount * dist}px`
        : activeCount === 1
          ? `-${dist}`
          : `calc(${-activeCount} * ${dist})`;
      const posAmount = isNumber(dist)
        ? `${activeCount * dist}px`
        : activeCount === 1
          ? dist
          : `calc(${activeCount} * ${dist})`;
      if (placement() === "right") pushTransform = `translateX(${negAmount})`;
      else if (placement() === "left") pushTransform = `translateX(${posAmount})`;
      else if (placement() === "bottom") pushTransform = `translateY(${negAmount})`;
      else pushTransform = `translateY(${posAmount})`;
    }
    if (isHorizontal()) {
      return {
        width: toPx(resolvedDim),
        "max-width": "min(100vw, 100%)",
        ...(pushTransform ? { transform: pushTransform } : {}),
      };
    }
    return {
      height: toPx(resolvedDim),
      "max-height": "min(100vh, 100%)",
      ...(pushTransform ? { transform: pushTransform } : {}),
    };
  });

  // Promote Drawer root to Browser Top Layer when opened while a native <dialog open> exists
  createEffect(
    () => ({
      open: Boolean(props.open),
      promote: promotedTopLayer(),
      el: rootEl(),
    }),
    ({ open, promote, el }) => {
      if (!isBrowser || !el || !open || !promote) return;
      const parentDlg = untrack(() => parentModalDialog?.());
      if (el.isConnected && (!parentDlg || parentDlg.open)) {
        promoteTopLayerPopover(el);
      }
      queueMicrotask(() => {
        if (
          !disposed &&
          el.isConnected &&
          untrack(() => Boolean(props.open) && promotedTopLayer())
        ) {
          promoteTopLayerPopover(el);
        }
      });
    }
  );

  createEffect(
    () => Boolean(props.open),
    (open) => {
      if (!isBrowser) return;
      if (open) {
        closeGen++;
        cancelEnterRafs();
        cancelCloseTimer();
        pushParent();
        lockScroll();
        if (!lastFocused) {
          lastFocused = isHTMLElement(document.activeElement) ? document.activeElement : null;
        }
        const canTopLayer = !untrack(isInlineContainer) && !untrack(isCustomContainer);
        const parentDlg = canTopLayer ? untrack(() => parentModalDialog?.()) : undefined;
        const activeDlg = canTopLayer
          ? parentDlg?.isConnected
            ? parentDlg
            : findTopmostOpenDialog()
          : undefined;
        const shouldPromote = Boolean(activeDlg) && supportsPopover();
        setPromotedTopLayer(shouldPromote);
        if (activeDlg && !parentDlg?.isConnected) {
          watchHostDialog(activeDlg);
        } else {
          clearHostDialogWatch();
          setHostDialog(undefined);
        }
        wasOpen = true;
        setRendered(true);
        setClosing(false);
        setEntering(true);

        if (rootRef) {
          rootRef.removeAttribute("data-closing");
          rootRef.setAttribute("data-entering", "");
          if (shouldPromote && (!parentDlg || parentDlg.open)) {
            promoteTopLayerPopover(rootRef);
          }
          void (wrapperRef ?? rootRef).offsetWidth;
        }

        // Double rAF guarantees frame 0 paints off-screen before CSS slide+opacity transition starts
        enterRaf1 = window.requestAnimationFrame(() => {
          enterRaf1 = undefined;
          if (disposed || !untrack(() => Boolean(props.open))) return;
          if (rootRef) {
            if (untrack(promotedTopLayer)) {
              promoteTopLayerPopover(rootRef);
            }
            rootRef.removeAttribute("data-closing");
            rootRef.setAttribute("data-entering", "");
            void (wrapperRef ?? rootRef).offsetWidth;
            if (!sectionRef?.querySelector("[autofocus]")) {
              rootRef.focus({ preventScroll: true });
            }
          }
          enterRaf2 = window.requestAnimationFrame(() => {
            enterRaf2 = undefined;
            if (disposed || !untrack(() => Boolean(props.open))) return;
            rootRef?.removeAttribute("data-entering");
            setEntering(false);
            if (isMotionOff()) {
              props.afterOpenChange?.(true);
            } else {
              afterOpenTimer = window.setTimeout(() => {
                afterOpenTimer = undefined;
                if (!disposed && untrack(() => Boolean(props.open))) {
                  props.afterOpenChange?.(true);
                }
              }, MOTION_DURATION_MS);
            }
          });
        });
      } else {
        cancelEnterRafs();
        cancelCloseTimer();
        setEntering(false);
        pullParent();

        if (!untrack(() => rendered())) {
          setClosing(false);
          hideTopLayerPopover(rootRef);
          setPromotedTopLayer(false);
          clearHostDialogWatch();
          setHostDialog(undefined);
          unlockScroll();
          return;
        }

        if (!wasOpen && !untrack(() => closing())) {
          setClosing(false);
          hideTopLayerPopover(rootRef);
          setPromotedTopLayer(false);
          clearHostDialogWatch();
          setHostDialog(undefined);
          unlockScroll();
          return;
        }
        wasOpen = false;

        setClosing(true);
        const gen = ++closeGen;
        const finishClose = () => {
          closeTimer = undefined;
          if (disposed || gen !== closeGen || untrack(() => Boolean(props.open))) return;
          setClosing(false);
          hideTopLayerPopover(rootRef);
          setPromotedTopLayer(false);
          clearHostDialogWatch();
          setHostDialog(undefined);
          unlockScroll();
          const prev = lastFocused;
          lastFocused = null;
          if (untrack(shouldRestoreFocus)) prev?.focus?.({ preventScroll: true });
          if (untrack(() => shouldDestroy() && !props.forceRender)) {
            setRendered(false);
            setRootEl(undefined);
          }
          untrack(() => props.afterOpenChange)?.(false);
        };

        if (isMotionOff()) {
          finishClose();
        } else {
          closeTimer = window.setTimeout(finishClose, MOTION_DURATION_MS);
        }
      }
    }
  );

  // Keep body scroll-lock active through the entire leave transition until closing() resets to false
  createEffect(
    () => ({
      visible: Boolean(props.open || closing()),
      masked: maskEnabled(),
      inline: isInlineContainer(),
    }),
    ({ visible, masked, inline }) => {
      if (!isBrowser) return;
      if (visible && masked && !inline) {
        lockScroll();
      } else {
        unlockScroll();
      }
    }
  );

  // Global keyboard handler: Escape closes topmost drawer (after popups); Tab cycles within topmost masked drawer
  const onDocumentKeyDown = (e: KeyboardEvent) => {
    if (!isTopOverlayLayer(drawerId)) return;
    if (e.key === "Escape") {
      if (e.defaultPrevented || hasActivePopupOverlay()) return;
      if (keyboard()) {
        e.preventDefault();
        e.stopPropagation();
        props.onClose?.(e);
      }
      return;
    }
    if (e.key === "Tab" && maskEnabled() && shouldTrapFocus() && wrapperRef) {
      const focusables = getFocusableElements(wrapperRef);
      if (focusables.length === 0) {
        e.preventDefault();
        rootRef?.focus({ preventScroll: true });
        return;
      }
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      const active = document.activeElement as HTMLElement | null;
      if (e.shiftKey) {
        if (!active || active === rootRef || active === first || !wrapperRef.contains(active)) {
          e.preventDefault();
          last.focus();
        }
      } else if (!active || active === last || !wrapperRef.contains(active)) {
        e.preventDefault();
        first.focus();
      }
    }
  };

  createEffect(
    () => Boolean(props.open),
    (open) => {
      if (!isBrowser || !open) return;
      const unregister = registerOverlayLayer(drawerId, "drawer");
      const stopKey = observeDocumentEvent("keydown", onDocumentKeyDown);
      return () => {
        stopKey();
        unregister();
      };
    }
  );

  const closeAriaLabel = () => {
    const c = effectiveClosable();
    if (isObject(c) && c["aria-label"]) {
      return c["aria-label"];
    }
    return locale().close;
  };

  const renderCloseBtn = () => (
    <Show when={closable()}>
      <button
        type="button"
        disabled={closeDisabled()}
        class={semantic.cls(
          "close",
          `${prefix()}-close`,
          closePlacement() === "end" && `${prefix()}-close-end`,
          closeDisabled() && `${prefix()}-close-disabled`
        )}
        style={semantic.sty("close")}
        aria-label={closeAriaLabel()}
        onClick={(e) => {
          if (!closeDisabled()) props.onClose?.(e);
        }}
      >
        {closeIconNode()}
      </button>
    </Show>
  );

  const handleMaskMouseDown = () => {
    mouseDownInsidePanel = false;
  };

  const handlePanelMouseDown = () => {
    mouseDownInsidePanel = true;
  };

  const handleMaskClick = (e: MouseEvent) => {
    const blocked = mouseDownInsidePanel;
    mouseDownInsidePanel = false;
    if (blocked || !maskClosable()) return;
    props.onClose?.(e);
  };

  const isVisible = () => Boolean(props.open || closing());
  const isRtl = () => config().direction === "rtl";

  const rootZStyle = (): JSX.CSSProperties | undefined =>
    props.zIndex !== undefined || parentDrawer ? { "z-index": resolvedZIndex() } : undefined;

  const portalMount = () => {
    if (typeof props.getContainer === "function") return props.getContainer();
    if (props.getContainer) return props.getContainer;
    const globalContainer = config().getPopupContainer?.();
    if (globalContainer) return globalContainer;
    const parentDlg = parentModalDialog?.();
    if (parentDlg?.isConnected) return parentDlg;
    const dlg = hostDialog();
    if (dlg?.isConnected && dlg.open) return dlg;
    return document.body;
  };

  const renderDrawerTree = () => {
    const panelInner = () => (
      <>
        <Show when={props.title !== undefined || props.extra !== undefined || closable()}>
          <div class={semantic.cls("header", `${prefix()}-header`)} style={semantic.sty("header")}>
            <div class={`${prefix()}-header-title`}>
              <Show when={closePlacement() === "start"}>{renderCloseBtn()}</Show>
              <Show when={props.title !== undefined}>
                <h2
                  id={titleId}
                  class={semantic.cls("title", `${prefix()}-title`)}
                  style={semantic.sty("title")}
                >
                  {props.title}
                </h2>
              </Show>
            </div>
            <Show when={props.extra !== undefined}>
              <div class={semantic.cls("extra", `${prefix()}-extra`)} style={semantic.sty("extra")}>
                {props.extra}
              </div>
            </Show>
            <Show when={closePlacement() === "end"}>{renderCloseBtn()}</Show>
          </div>
        </Show>

        <div class={semantic.cls("body", `${prefix()}-body`)} style={semantic.sty("body")}>
          <Show
            when={!props.loading}
            fallback={
              <Skeleton
                active
                title={false}
                paragraph={{ rows: 5 }}
                class={`${prefix()}-body-skeleton`}
              />
            }
          >
            {!shouldDestroy() || rendered() ? props.children : null}
          </Show>
        </div>

        <Show when={props.footer !== undefined}>
          <div class={semantic.cls("footer", `${prefix()}-footer`)} style={semantic.sty("footer")}>
            {props.footer}
          </div>
        </Show>
      </>
    );

    const rootStyle = () => {
      const base = semantic.sty(
        "root",
        promotedTopLayer() ? TOP_LAYER_POPOVER_STYLE : undefined,
        rootZStyle(),
        props.rootStyle
      );
      return !isInlineContainer() ? mergePortalScopeStyle(config(), base) : base;
    };

    return (
      <div
        ref={(el) => {
          rootRef = el;
          setRootEl(el);
        }}
        {...(!isInlineContainer() ? getPortalScopeAttrs(config()) : {})}
        popover={promotedTopLayer() ? "manual" : undefined}
        tabindex={-1}
        data-entering={entering() ? "" : undefined}
        data-closing={closing() ? "" : undefined}
        class={semantic.cls(
          "root",
          prefix(),
          `${prefix()}-${placement()}`,
          isVisible() && `${prefix()}-open`,
          !isVisible() && `${prefix()}-hidden`,
          isInlineContainer() && `${prefix()}-inline`,
          !maskEnabled() && `${prefix()}-no-mask`,
          parentDrawer && `${prefix()}-nested`,
          maskBlur() && `${prefix()}-mask-blur`,
          isRtl() && `${prefix()}-rtl`,
          props.rootClass
        )}
        style={rootStyle()}
        inert={!props.open && !closing() ? true : undefined}
      >
        <Show when={maskEnabled() && isVisible()}>
          <div
            class={semantic.cls("mask", `${prefix()}-mask`, maskBlur() && `${prefix()}-mask-blur`)}
            style={semantic.sty("mask")}
            onMouseDown={handleMaskMouseDown}
            onClick={handleMaskClick}
          />
        </Show>

        <div
          ref={(el) => {
            wrapperRef = el;
          }}
          class={semantic.cls(
            "wrapper",
            `${prefix()}-content-wrapper`,
            dragging() && `${prefix()}-content-wrapper-dragging`,
            !isVisible() && `${prefix()}-content-wrapper-hidden`
          )}
          style={semantic.sty("wrapper", wrapperStyle())}
        >
          <Show when={props.resizable}>
            <div
              role="separator"
              tabindex={0}
              aria-orientation={isHorizontal() ? "vertical" : "horizontal"}
              aria-label={resizeAriaLabel()}
              aria-valuemin={getResizeBounds().minDim}
              aria-valuemax={getResizeBounds().maxDim}
              aria-valuenow={Math.min(
                getResizeBounds().maxDim,
                Math.max(getResizeBounds().minDim, currentAriaSize())
              )}
              class={semantic.cls(
                "dragger",
                `${prefix()}-dragger`,
                `${prefix()}-resizable-dragger`,
                `${prefix()}-resizable-dragger-${placement()}`,
                `${prefix()}-resizable-dragger-${isHorizontal() ? "horizontal" : "vertical"}`,
                dragging() && `${prefix()}-dragger-dragging`,
                dragging() && `${prefix()}-resizable-dragger-dragging`
              )}
              style={semantic.sty("dragger")}
              onPointerDown={startResize}
              onKeyDown={handleDraggerKeyDown}
            />
          </Show>

          <NoFormStyle override status>
            <div
              ref={(el) => {
                sectionRef = el;
              }}
              role="dialog"
              aria-modal={maskEnabled() ? "true" : undefined}
              aria-labelledby={props.title !== undefined ? titleId : undefined}
              aria-label={props.title === undefined ? locale().ariaLabel : undefined}
              class={cx(
                semantic.cls(
                  "content",
                  `${prefix()}-section`,
                  `${prefix()}-content`,
                  `${prefix()}-content-${placement()}`
                ),
                semantic.cls("section")
              )}
              style={{ ...semantic.sty("content"), ...semantic.sty("section") }}
              onMouseDown={handlePanelMouseDown}
            >
              {panelInner()}
              <Show when={watermarkCtx()}>
                {(wm) => (
                  <Watermark
                    {...wm()}
                    inherit={false}
                    style={{
                      position: "absolute",
                      inset: "0",
                      "pointer-events": "none",
                    }}
                  />
                )}
              </Show>
            </div>
          </NoFormStyle>
        </div>
      </div>
    );
  };

  return (
    <DrawerContext value={drawerCtx}>
      <Show when={rendered() || props.open || props.forceRender}>
        <Show when={!isInlineContainer()} fallback={renderDrawerTree()}>
          <Portal mount={portalMount()}>{renderDrawerTree()}</Portal>
        </Show>
      </Show>
    </DrawerContext>
  );
}

export default Drawer;
