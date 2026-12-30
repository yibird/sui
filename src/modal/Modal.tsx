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
  cancelTopLayerClose,
  closeTopLayer,
  closeTopLayerPopover,
  cx,
  hasActivePopupOverlay,
  isBrowser,
  isFunc,
  isHTMLElement,
  isNumber,
  isObject,
  isString,
  isTopOverlayLayer,
  observeDocumentEvent,
  observeWindowEvent,
  prefersReducedMotion,
  registerOverlayLayer,
  resolveSemantic,
  supportsPopover,
  toPx,
  wasOverlayEscapeRecentlyHandled,
} from "_utils/index";
import { Close } from "_icon";
import { useComponentConfig, useConfig } from "_hooks/useConfig";
import { useLocale } from "_hooks/useLocale";
import { Button } from "../button";
import type { ButtonProps } from "../button/types";
import { getPortalScopeAttrs, mergePortalScopeStyle } from "../config-provider/context";
import { NoFormStyle } from "../form/context";
import { Skeleton } from "../skeleton";
import { Watermark, WatermarkContext } from "../watermark";
import type { ModalBreakpoint, ModalProps, ModalWidth } from "./types";
import "./style/index.less";

const BREAKPOINT_MIN_WIDTHS: Array<[ModalBreakpoint, number]> = [
  ["xxxl", 1920],
  ["xxl", 1600],
  ["xl", 1200],
  ["lg", 992],
  ["md", 768],
  ["sm", 576],
  ["xs", 0],
];

interface MousePosition {
  x: number;
  y: number;
}

export const ModalDialogContext = createContext<(() => HTMLDialogElement | undefined) | null>(null);

const TOP_LAYER_POPOVER_STYLE: JSX.CSSProperties = {
  border: "0",
  padding: "0",
  margin: "0",
  background: "transparent",
  "max-width": "none",
  "max-height": "none",
  width: "100%",
  height: "100%",
  overflow: "visible",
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

function openPortalPopover(el: HTMLElement): void {
  if (!el.isConnected || !supportsPopover()) return;
  cancelTopLayerClose(el);
  el.removeAttribute("data-closing");
  try {
    el.setAttribute("popover", "manual");
    if (isFunc(el.showPopover) && !isPopoverOpen(el)) {
      el.showPopover();
    }
  } catch {
    // Fallback to fixed z-index portal
  }
}

function hidePortalPopover(el: HTMLElement | undefined): void {
  if (!el) return;
  cancelTopLayerClose(el);
  el.removeAttribute("data-closing");
  try {
    if (isFunc(el.hidePopover) && isPopoverOpen(el)) {
      el.hidePopover();
    }
  } catch {
    // ignore
  }
}

let mousePosition: MousePosition | null = null;
let mousePosTimer: number | undefined;

export function getModalMousePosition(): MousePosition | null {
  return mousePosition;
}

if (isBrowser) {
  document.addEventListener(
    "click",
    (e: MouseEvent) => {
      if (e.detail === 0 && e.clientX === 0 && e.clientY === 0) return;
      mousePosition = { x: e.pageX, y: e.pageY };
      if (mousePosTimer !== undefined) window.clearTimeout(mousePosTimer);
      mousePosTimer = window.setTimeout(() => {
        mousePosition = null;
        mousePosTimer = undefined;
      }, 100);
    },
    { capture: true, passive: true }
  );
}

function resolveResponsiveWidth(width: ModalWidth | undefined, vw: number): string {
  if (width === undefined) return "520px";
  if (isNumber(width) || isString(width)) {
    return toPx(width) ?? "520px";
  }
  for (const [bp, minW] of BREAKPOINT_MIN_WIDTHS) {
    if (vw >= minW && width[bp] !== undefined) {
      return toPx(width[bp]) ?? "520px";
    }
  }
  for (let i = BREAKPOINT_MIN_WIDTHS.length - 1; i >= 0; i--) {
    const bp = BREAKPOINT_MIN_WIDTHS[i][0];
    if (width[bp] !== undefined) {
      return toPx(width[bp]) ?? "520px";
    }
  }
  return "520px";
}

function callButtonOnClick(handler: ButtonProps["onClick"] | undefined, e: MouseEvent) {
  if (isFunc(handler)) {
    (handler as (ev: MouseEvent) => void)(e);
  }
}

function openNativeDialog(el: HTMLDialogElement) {
  cancelTopLayerClose(el);
  el.setAttribute("data-entering", "");
  el.removeAttribute("data-closing");
  if (!el.open && isFunc(el.showModal)) {
    el.showModal();
  } else if (!el.open) {
    el.setAttribute("open", "");
  }
}

export function ModalBase(props: ModalProps) {
  const config = useConfig();
  const cfgPart = useComponentConfig("modal");
  const locale = useLocale("Modal");
  const parentModalDialog = useContext(ModalDialogContext);
  const watermarkCtx = useContext(WatermarkContext);
  const semantic = resolveSemantic(cfgPart, () => props);
  const prefix = () => config().getPrefixCls("modal", props.prefixCls);
  const modalId = createUniqueId();
  const titleId = `${modalId}-title`;

  const effectiveMask = () => (props.mask !== undefined ? props.mask : cfgPart()?.mask);
  const maskEnabled = () => {
    const m = effectiveMask();
    if (m === false) return false;
    if (isObject(m) && m.enabled === false) return false;
    return true;
  };
  // Align with Antdv Next, Drawer, and Image: backdrop blur is opt-in via mask={{ blur: true }}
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
  const closeAriaLabel = () => {
    const c = effectiveClosable();
    if (isObject(c) && (c as Record<string, unknown>)["aria-label"]) {
      return String((c as Record<string, unknown>)["aria-label"]);
    }
    return locale().close;
  };
  const closeIconNode = () => {
    const ci = effectiveCloseIcon();
    if (ci !== undefined) return ci;
    const c = effectiveClosable();
    if (isObject(c) && (c as Record<string, unknown>).closeIcon !== undefined) {
      return (c as Record<string, unknown>).closeIcon as JSX.Element;
    }
    return <Close size={16} />;
  };
  const isCentered = () => props.centered ?? cfgPart()?.centered ?? false;

  const isInlineContainer = () => props.getContainer === false;
  const isCustomContainer = () => Boolean(props.getContainer);
  const useNativeDialog = () => maskEnabled() && !isInlineContainer() && !isCustomContainer();
  const usePortalPopover = () =>
    !useNativeDialog() && !isInlineContainer() && !isCustomContainer() && supportsPopover();
  const shouldScrollLock = () =>
    props.scrollLock !== false && maskEnabled() && !isInlineContainer() && !isCustomContainer();
  const shouldTrapFocus = () =>
    props.focusable?.trap ??
    (cfgPart()?.focusable as { trap?: boolean } | undefined)?.trap ??
    maskEnabled();

  const [rendered, setRendered] = createSignal(
    untrack(() => Boolean(props.open || props.forceRender))
  );
  const [entering, setEntering] = createSignal(false);
  const [exiting, setExiting] = createSignal(false);
  const [transformOrigin, setTransformOrigin] = createSignal<string | undefined>(undefined);
  const [viewportWidth, setViewportWidth] = createSignal(isBrowser ? window.innerWidth : 1024);
  const [dialogEl, setDialogEl] = createSignal<HTMLDialogElement | undefined>(undefined);
  const [portalRootEl, setPortalRootEl] = createSignal<HTMLDivElement | undefined>(undefined);
  const [hostDialog, setHostDialog] = createSignal<HTMLDialogElement | undefined>(undefined);

  let dialogRef: HTMLDialogElement | undefined;
  let portalRootRef: HTMLDivElement | undefined;
  let wrapperRef: HTMLDivElement | undefined;
  let containerRef: HTMLDivElement | undefined;
  let lastFocused: HTMLElement | null = null;
  let releaseScrollLock: (() => void) | null = null;
  let cleanupHostDialogWatch: (() => void) | null = null;
  let mouseDownOnBackdrop = false;
  let wasOpen = untrack(() => Boolean(props.open));
  let enterRaf1: number | undefined;
  let enterRaf2: number | undefined;
  let afterOpenTimer: number | undefined;
  let disposed = false;
  let closeGen = 0;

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

  const cancelEnterTimers = () => {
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

  const isResponsiveWidth = createMemo(() => isObject(props.width));

  createEffect(
    () => isResponsiveWidth(),
    (responsive) => {
      if (!isBrowser || !responsive) return;
      const onResize = () => setViewportWidth(window.innerWidth);
      setViewportWidth(window.innerWidth);
      return observeWindowEvent("resize", onResize, { passive: true });
    }
  );

  const resolvedWidth = createMemo(() => resolveResponsiveWidth(props.width, viewportWidth()));

  const unlockScroll = () => {
    if (!releaseScrollLock) return;
    const release = releaseScrollLock;
    releaseScrollLock = null;
    release();
  };

  onSettled(() => () => {
    disposed = true;
    closeGen++;
    cancelEnterTimers();
    clearHostDialogWatch();
    hidePortalPopover(portalRootRef);
    unlockScroll();
    lastFocused = null;
  });

  const finishClose = () => {
    if (disposed || untrack(() => props.open)) return;
    setExiting(false);
    hidePortalPopover(portalRootRef);
    clearHostDialogWatch();
    setHostDialog(undefined);
    unlockScroll();
    untrack(() => props.afterOpenChange)?.(false);
    untrack(() => props.afterClose)?.();
    const c = untrack(effectiveClosable);
    if (isObject(c)) c.afterClose?.();
    untrack(() => props.onClose)?.();
    if (untrack(() => (props.destroyOnHidden ?? props.destroyOnClose) && !props.forceRender)) {
      setRendered(false);
      setDialogEl(undefined);
      setPortalRootEl(undefined);
    }
    setTransformOrigin(undefined);
    const shouldRestoreFocus = untrack(
      () => props.focusable?.focusTriggerAfterClose ?? props.focusTriggerAfterClose ?? true
    );
    const prev = lastFocused;
    lastFocused = null;
    if (shouldRestoreFocus) prev?.focus?.();
  };

  // Promote non-native portal Modal (e.g. mask={false} Nested Modal) into the Browser Top Layer
  createEffect(
    () => ({
      open: Boolean(props.open),
      promote: usePortalPopover(),
      el: portalRootEl(),
    }),
    ({ open, promote, el }) => {
      if (!isBrowser || !el) return;
      if (open && promote) {
        const parentDlg = untrack(() => parentModalDialog?.());
        if (el.isConnected && (!parentDlg || parentDlg.open)) {
          openPortalPopover(el);
        }
        queueMicrotask(() => {
          if (
            !disposed &&
            el.isConnected &&
            untrack(() => Boolean(props.open) && usePortalPopover())
          ) {
            openPortalPopover(el);
          }
        });
      } else if (!promote) {
        hidePortalPopover(el);
        el.removeAttribute("popover");
      }
    }
  );

  createEffect(
    () => ({ open: Boolean(props.open), native: useNativeDialog(), lock: shouldScrollLock() }),
    ({ open, native, lock }) => {
      if (!isBrowser) return;
      if (open) {
        wasOpen = true;
        setExiting(false);
        closeGen++;
        cancelEnterTimers();
        const propClickPos = untrack(() => props.mousePosition);
        const clickPos = propClickPos !== undefined ? propClickPos : mousePosition;
        if (lock && !releaseScrollLock) {
          releaseScrollLock = acquireUnifiedScrollLock("data-s-modal-scroll-lock", {
            inlineOverflow: true,
          });
        }
        if (!lastFocused) {
          lastFocused = isHTMLElement(document.activeElement) ? document.activeElement : null;
        }
        if (!native && !untrack(isInlineContainer) && !untrack(isCustomContainer)) {
          const parentDlg = untrack(() => parentModalDialog?.());
          if (!parentDlg?.isConnected) {
            watchHostDialog(findTopmostOpenDialog());
          } else {
            clearHostDialogWatch();
            setHostDialog(undefined);
          }
        }
        setTransformOrigin(undefined);
        setEntering(true);
        setRendered(true);
        if (native) {
          if (dialogRef) {
            openNativeDialog(dialogRef);
            void (containerRef ?? dialogRef).offsetWidth;
          } else {
            queueMicrotask(() => {
              if (!disposed && untrack(() => props.open) && dialogRef) {
                openNativeDialog(dialogRef);
                void (containerRef ?? dialogRef).offsetWidth;
              }
            });
          }
        }
        enterRaf1 = window.requestAnimationFrame(() => {
          enterRaf1 = undefined;
          if (!untrack(() => Boolean(props.open))) return;
          if (native && dialogRef && !dialogRef.open) {
            openNativeDialog(dialogRef);
          } else if (!native) {
            if (untrack(usePortalPopover) && portalRootRef?.isConnected) {
              openPortalPopover(portalRootRef);
            }
            if (containerRef && !containerRef.contains(document.activeElement)) {
              const autoEl = containerRef.querySelector<HTMLElement>("[autofocus]");
              if (autoEl) autoEl.focus({ preventScroll: true });
              else containerRef.focus({ preventScroll: true });
            }
          }
          if (clickPos && containerRef && containerRef.offsetWidth > 0) {
            const rect = containerRef.getBoundingClientRect();
            const unscaledLeft =
              rect.left + rect.width / 2 - containerRef.offsetWidth / 2 + window.scrollX;
            const unscaledTop =
              rect.top + rect.height / 2 - containerRef.offsetHeight / 2 + window.scrollY;
            const originX = Math.round(clickPos.x - unscaledLeft);
            const originY = Math.round(clickPos.y - unscaledTop);
            setTransformOrigin(`${originX}px ${originY}px`);
          } else {
            setTransformOrigin(undefined);
          }
          enterRaf2 = window.requestAnimationFrame(() => {
            enterRaf2 = undefined;
            if (!untrack(() => Boolean(props.open))) return;
            dialogRef?.removeAttribute("data-entering");
            setEntering(false);
            const motionOff =
              prefersReducedMotion() ||
              Boolean((dialogRef ?? containerRef)?.closest('[data-motion="off"]'));
            if (motionOff) {
              props.afterOpenChange?.(true);
            } else {
              afterOpenTimer = window.setTimeout(() => {
                afterOpenTimer = undefined;
                if (untrack(() => Boolean(props.open))) {
                  props.afterOpenChange?.(true);
                }
              }, 300);
            }
          });
        });
        return () => {
          cancelEnterTimers();
        };
      }

      cancelEnterTimers();
      setEntering(false);

      if (!wasOpen) {
        unlockScroll();
        return;
      }
      wasOpen = false;

      if (native && dialogRef && dialogRef.open) {
        if (isFunc(dialogRef.close)) {
          setExiting(true);
          const gen = ++closeGen;
          void closeTopLayer(dialogRef).then(() => {
            if (disposed || gen !== closeGen || untrack(() => props.open)) return;
            finishClose();
          });
        } else {
          dialogRef.removeAttribute("open");
          finishClose();
        }
      } else if (untrack(() => rendered())) {
        const portalEl = portalRootRef;
        if (portalEl && untrack(usePortalPopover) && isPopoverOpen(portalEl)) {
          setExiting(true);
          const gen = ++closeGen;
          void closeTopLayerPopover(portalEl).then(() => {
            if (disposed || gen !== closeGen || untrack(() => props.open)) return;
            finishClose();
          });
          return;
        }
        const motionOff =
          prefersReducedMotion() ||
          Boolean((containerRef ?? wrapperRef ?? portalEl)?.closest('[data-motion="off"]'));
        if (motionOff) {
          finishClose();
          return;
        }
        setExiting(true);
        const timer = window.setTimeout(finishClose, 200);
        return () => window.clearTimeout(timer);
      } else {
        unlockScroll();
      }
    }
  );

  // Shared overlay stack registration so Escape only closes the topmost overlay (popups win over modals)
  createEffect(
    () => Boolean(props.open),
    (open) => {
      if (!isBrowser || !open) return;
      return registerOverlayLayer(modalId, "modal");
    }
  );

  const onNonNativeKeyDown = (e: KeyboardEvent) => {
    if (!isTopOverlayLayer(modalId)) return;
    if (e.key === "Escape") {
      if (e.defaultPrevented || hasActivePopupOverlay()) return;
      if (keyboard()) {
        e.preventDefault();
        e.stopPropagation();
        props.onCancel?.(e);
      }
      return;
    }
    if (e.key === "Tab" && shouldTrapFocus() && containerRef) {
      const focusables = getFocusableElements(containerRef);
      if (focusables.length === 0) {
        e.preventDefault();
        containerRef.focus({ preventScroll: true });
        return;
      }
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      const active = document.activeElement as HTMLElement | null;
      if (e.shiftKey) {
        if (
          !active ||
          active === containerRef ||
          active === first ||
          !containerRef.contains(active)
        ) {
          e.preventDefault();
          last.focus();
        }
      } else if (!active || active === last || !containerRef.contains(active)) {
        e.preventDefault();
        first.focus();
      }
    }
  };

  // Bubble-phase Escape & focus-trap handler for non-native (inline / custom container / maskless) modals
  createEffect(
    () => ({ open: Boolean(props.open), native: useNativeDialog() }),
    ({ open, native }) => {
      if (!isBrowser || !open || native) return;
      return observeDocumentEvent("keydown", onNonNativeKeyDown);
    }
  );

  const handleDialogCancel = (e: Event) => {
    if (
      hasActivePopupOverlay() ||
      wasOverlayEscapeRecentlyHandled() ||
      !isTopOverlayLayer(modalId)
    ) {
      e.preventDefault();
      return;
    }
    e.preventDefault();
    if (!keyboard()) return;
    props.onCancel?.(e as KeyboardEvent);
  };

  const handleBackdropMouseDown = (e: MouseEvent) => {
    mouseDownOnBackdrop = e.target === e.currentTarget || e.target === wrapperRef;
  };

  const handleBackdropClick = (e: MouseEvent) => {
    const clickedBackdrop = e.target === e.currentTarget || e.target === wrapperRef;
    const valid = clickedBackdrop && mouseDownOnBackdrop;
    mouseDownOnBackdrop = false;
    if (!valid || !maskClosable()) return;
    props.onCancel?.(e);
  };

  const mergedCancelProps = () => ({ ...cfgPart()?.cancelButtonProps, ...props.cancelButtonProps });
  const mergedOkProps = () => ({ ...cfgPart()?.okButtonProps, ...props.okButtonProps });

  const CancelBtn = () => (
    <Button
      {...mergedCancelProps()}
      onClick={(e) => {
        callButtonOnClick(mergedCancelProps().onClick, e);
        props.onCancel?.(e);
      }}
    >
      {props.cancelText ?? locale().cancelText}
    </Button>
  );

  const OkBtn = () => (
    <Button
      {...mergedOkProps()}
      type={mergedOkProps().type ?? props.okType ?? "primary"}
      loading={Boolean(props.confirmLoading || mergedOkProps().loading)}
      onClick={(e) => {
        callButtonOnClick(mergedOkProps().onClick, e);
        props.onOk?.(e);
      }}
    >
      {props.okText ?? locale().okText}
    </Button>
  );

  const renderContainer = () => {
    const footerContent = createMemo(() => {
      const f = props.footer;
      if (f === null || f === false) return null;
      const defaultFooter = (
        <>
          <CancelBtn />
          <OkBtn />
        </>
      );
      if (f === undefined) return defaultFooter;
      if (typeof f === "function") {
        const out = f(defaultFooter, { OkBtn, CancelBtn });
        return out === null || out === undefined || out === false ? null : out;
      }
      return f;
    });

    const innerContent = () => (
      <>
        <Show when={closable()}>
          <button
            type="button"
            disabled={closeDisabled()}
            class={semantic.cls(
              "close",
              `${prefix()}-close`,
              closeDisabled() && `${prefix()}-close-disabled`
            )}
            style={semantic.sty("close")}
            aria-label={closeAriaLabel()}
            onClick={(e) => {
              if (!closeDisabled()) {
                const c = effectiveClosable();
                if (isObject(c)) c.onClose?.();
                props.onCancel?.(e);
              }
            }}
          >
            {closeIconNode()}
          </button>
        </Show>

        <Show when={props.title !== undefined}>
          <div class={semantic.cls("header", `${prefix()}-header`)} style={semantic.sty("header")}>
            <h2
              id={titleId}
              class={semantic.cls("title", `${prefix()}-title`)}
              style={semantic.sty("title")}
            >
              {props.title}
            </h2>
          </div>
        </Show>

        <div class={semantic.cls("body", `${prefix()}-body`)} style={semantic.sty("body")}>
          <Show
            when={!props.loading}
            fallback={<Skeleton active title={false} paragraph={{ rows: 4 }} />}
          >
            {!props.destroyOnHidden || rendered() ? props.children : null}
          </Show>
        </div>

        <Show when={footerContent() !== null}>
          <div class={semantic.cls("footer", `${prefix()}-footer`)} style={semantic.sty("footer")}>
            {footerContent()}
          </div>
        </Show>
      </>
    );

    const node = (
      <div
        ref={(el) => {
          containerRef = el;
        }}
        tabindex={-1}
        class={semantic.cls("container", `${prefix()}-container`)}
        style={semantic.sty("container", {
          width: resolvedWidth(),
          ...(transformOrigin() ? { "transform-origin": transformOrigin() } : {}),
        })}
      >
        {innerContent()}
        <Show when={watermarkCtx()}>
          {(wm) => (
            <Watermark
              {...wm()}
              inherit={false}
              style={{
                position: "absolute",
                inset: "0",
                "pointer-events": "none",
                "border-radius": "inherit",
              }}
            />
          )}
        </Show>
      </div>
    );
    return (
      <NoFormStyle override status>
        {props.modalRender ? props.modalRender(node) : node}
      </NoFormStyle>
    );
  };

  const renderMaskAndWrapper = () => (
    <>
      <Show when={maskEnabled()}>
        <div
          class={semantic.cls("mask", `${prefix()}-mask`, maskBlur() && `${prefix()}-mask-blur`)}
          style={semantic.sty("mask")}
          onMouseDown={handleBackdropMouseDown}
          onClick={handleBackdropClick}
        />
      </Show>
      <div
        {...props.wrapProps}
        ref={(el) => {
          wrapperRef = el;
        }}
        class={cx(
          semantic.cls(
            "wrapper",
            `${prefix()}-wrapper`,
            isCentered() && `${prefix()}-wrapper-centered`
          ),
          props.wrapClassName,
          props.wrapProps?.class
        )}
        style={semantic.sty("wrapper", props.wrapProps?.style)}
        onMouseDown={(e) => {
          (props.wrapProps?.onMouseDown as ((ev: MouseEvent) => void) | undefined)?.(e);
          handleBackdropMouseDown(e);
        }}
        onClick={(e) => {
          (props.wrapProps?.onClick as ((ev: MouseEvent) => void) | undefined)?.(e);
          handleBackdropClick(e);
        }}
      >
        {renderContainer()}
      </div>
    </>
  );

  const zStyle = (): JSX.CSSProperties => ({
    "z-index": props.zIndex ?? 1000,
  });

  const isRtl = () => config().direction === "rtl";
  const ariaDescribedBy = () =>
    (props as ModalProps & { "aria-describedby"?: string })["aria-describedby"];

  const portalMount = () => {
    if (typeof props.getContainer === "function") return props.getContainer();
    if (props.getContainer) return props.getContainer;
    const popupContainer = config().getPopupContainer?.();
    if (popupContainer) return popupContainer;
    const parentDlg = parentModalDialog?.();
    if (parentDlg?.isConnected) return parentDlg;
    const dlg = hostDialog();
    if (dlg?.isConnected && dlg.open) return dlg;
    return undefined;
  };

  return (
    <Show when={rendered() || props.open || props.forceRender}>
      <Show
        when={useNativeDialog()}
        fallback={
          <Show
            when={!isInlineContainer()}
            fallback={
              <div
                data-entering={entering() ? "" : undefined}
                class={semantic.cls(
                  "root",
                  prefix(),
                  `${prefix()}-inline`,
                  props.open && `${prefix()}-open`,
                  !props.open && !exiting() && `${prefix()}-hidden`,
                  !maskEnabled() && `${prefix()}-no-mask`,
                  isRtl() && `${prefix()}-rtl`,
                  props.rootClass
                )}
                style={semantic.sty("root", zStyle(), props.rootStyle)}
                role="dialog"
                aria-modal={maskEnabled() ? "true" : undefined}
                aria-label={props["aria-label"]}
                aria-labelledby={
                  props["aria-labelledby"] ?? (props.title !== undefined ? titleId : undefined)
                }
                aria-describedby={ariaDescribedBy()}
                inert={!props.open ? true : undefined}
              >
                {renderMaskAndWrapper()}
              </div>
            }
          >
            <Portal mount={portalMount()}>
              <div
                ref={(el) => {
                  portalRootRef = el;
                  setPortalRootEl(el);
                }}
                {...getPortalScopeAttrs(config())}
                popover={usePortalPopover() ? "manual" : undefined}
                data-entering={entering() ? "" : undefined}
                class={semantic.cls(
                  "root",
                  prefix(),
                  `${prefix()}-portal`,
                  isCustomContainer() && `${prefix()}-inline`,
                  props.open && `${prefix()}-open`,
                  !props.open && !exiting() && `${prefix()}-hidden`,
                  !maskEnabled() && `${prefix()}-no-mask`,
                  isRtl() && `${prefix()}-rtl`,
                  props.rootClass
                )}
                style={mergePortalScopeStyle(
                  config(),
                  semantic.sty(
                    "root",
                    usePortalPopover() ? TOP_LAYER_POPOVER_STYLE : undefined,
                    zStyle(),
                    props.rootStyle
                  )
                )}
                role="dialog"
                aria-modal={maskEnabled() ? "true" : undefined}
                aria-label={props["aria-label"]}
                aria-labelledby={
                  props["aria-labelledby"] ?? (props.title !== undefined ? titleId : undefined)
                }
                aria-describedby={ariaDescribedBy()}
                inert={!props.open ? true : undefined}
              >
                {renderMaskAndWrapper()}
              </div>
            </Portal>
          </Show>
        }
      >
        <dialog
          ref={(el) => {
            dialogRef = el;
            setDialogEl(el);
          }}
          {...getPortalScopeAttrs(config())}
          data-entering={entering() ? "" : undefined}
          role="dialog"
          aria-modal="true"
          class={semantic.cls(
            "root",
            prefix(),
            `${prefix()}-dialog`,
            props.open && `${prefix()}-open`,
            isRtl() && `${prefix()}-rtl`,
            props.rootClass
          )}
          style={mergePortalScopeStyle(config(), semantic.sty("root", zStyle(), props.rootStyle))}
          aria-label={props["aria-label"]}
          aria-labelledby={
            props["aria-labelledby"] ?? (props.title !== undefined ? titleId : undefined)
          }
          aria-describedby={ariaDescribedBy()}
          onCancel={handleDialogCancel}
        >
          <ModalDialogContext value={dialogEl}>{renderMaskAndWrapper()}</ModalDialogContext>
        </dialog>
      </Show>
    </Show>
  );
}
