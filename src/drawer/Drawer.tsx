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
  isHTMLElement,
  isNumber,
  isObject,
  isTopOverlayLayer,
  observeDocumentEvent,
  prefersReducedMotion,
  registerOverlayLayer,
  resolveSemantic,
  startPointerDrag,
  toPx,
} from "_utils/index";
import { Close } from "_icon";
import { useComponentConfig, useConfig } from "_hooks/useConfig";
import { useLocale } from "_hooks/useLocale";
import { getPortalScopeAttrs, mergePortalScopeStyle } from "../config-provider/context";
import { NoFormStyle } from "../form/context";
import { Skeleton } from "../skeleton";
import { Watermark, WatermarkContext } from "../watermark";
import type { DrawerPlacement, DrawerProps } from "./types";
import "./style/index.less";

interface DrawerContextValue {
  depth: number;
  zIndex: number;
  push: () => void;
  pull: () => void;
}

const DrawerContext = createContext<DrawerContextValue | null>(null);

const FOCUSABLE_SELECTOR = [
  'a[href]:not([tabindex="-1"])',
  'button:not([disabled]):not([tabindex="-1"])',
  'input:not([disabled]):not([type="hidden"]):not([tabindex="-1"])',
  'select:not([disabled]):not([tabindex="-1"])',
  'textarea:not([disabled]):not([tabindex="-1"])',
  '[tabindex]:not([tabindex="-1"])',
].join(",");

function getFocusableElements(container: HTMLElement): HTMLElement[] {
  return Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter(
    (el) => !el.hasAttribute("inert") && el.getAttribute("aria-hidden") !== "true"
  );
}

const MOTION_DURATION_MS = 300;

export function Drawer(props: DrawerProps) {
  const config = useConfig();
  const cfgPart = useComponentConfig("drawer");
  const locale = useLocale("Drawer");
  const parentDrawer = useContext(DrawerContext);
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
  const resolvedZIndex = () => props.zIndex ?? (parentDrawer ? parentDrawer.zIndex + 200 : 1000);

  const [rendered, setRendered] = createSignal(
    untrack(() => Boolean(props.open || props.forceRender))
  );
  const [entering, setEntering] = createSignal(false);
  const [closing, setClosing] = createSignal(false);
  const [pushedCount, setPushedCount] = createSignal(0);
  const [draggedSize, setDraggedSize] = createSignal<number | undefined>(undefined);
  const [dragging, setDragging] = createSignal(false);

  let rootRef: HTMLDivElement | undefined;
  let wrapperRef: HTMLDivElement | undefined;
  let sectionRef: HTMLDivElement | undefined;
  let lastFocused: HTMLElement | null = null;
  let mouseDownInsidePanel = false;
  let cleanupDrag: (() => void) | null = null;
  let enterRaf1: number | undefined;
  let enterRaf2: number | undefined;
  let afterOpenTimer: number | undefined;
  let closeTimer: number | undefined;
  let disposed = false;
  let closeGen = 0;
  let releaseScrollLock: (() => void) | null = null;
  let holdsParentPush = false;
  let wasOpen = false;

  const lockScroll = () => {
    if (releaseScrollLock || !maskEnabled() || isInlineContainer()) return;
    releaseScrollLock = acquireUnifiedScrollLock("data-s-drawer-scroll-lock");
  };

  const unlockScroll = () => {
    if (!releaseScrollLock) return;
    const release = releaseScrollLock;
    releaseScrollLock = null;
    release();
  };

  const pushParent = () => {
    if (holdsParentPush || !parentDrawer || !isPushEnabled()) return;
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
    push: () => {
      setPushedCount((c) => c + 1);
      parentDrawer?.push();
    },
    pull: () => {
      setPushedCount((c) => Math.max(0, c - 1));
      parentDrawer?.pull();
    },
  };

  onSettled(() => () => {
    disposed = true;
    closeGen++;
    cancelEnterRafs();
    cancelCloseTimer();
    cleanupDrag?.();
    pullParent();
    unlockScroll();
    lastFocused = null;
  });

  const startResize = (e: PointerEvent) => {
    if (!isBrowser || !props.resizable || !wrapperRef) return;
    e.preventDefault();
    cleanupDrag?.();
    const p = placement();
    const rect = wrapperRef.getBoundingClientRect();
    const startX = e.clientX;
    const startY = e.clientY;
    const startDim = isHorizontal() ? rect.width : rect.height;
    const maxDim = isHorizontal() ? window.innerWidth : window.innerHeight;
    const minDim = Math.min(180, maxDim);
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
    const rawSize = props.size;
    const dimProp = isHorizontal() ? props.width : props.height;
    const resolvedDim =
      draggedSize() ??
      (rawSize === undefined
        ? (dimProp ?? props.defaultSize ?? 378)
        : rawSize === "large"
          ? (dimProp ?? 736)
          : rawSize === "default"
            ? (dimProp ?? 378)
            : (dimProp ?? rawSize));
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
        lastFocused = isHTMLElement(document.activeElement) ? document.activeElement : null;
        wasOpen = true;
        setRendered(true);
        setClosing(false);
        setEntering(true);

        if (rootRef) {
          rootRef.removeAttribute("data-closing");
          rootRef.setAttribute("data-entering", "");
          void (wrapperRef ?? rootRef).offsetWidth;
        }

        // Double rAF guarantees frame 0 paints off-screen before CSS slide+opacity transition starts
        enterRaf1 = window.requestAnimationFrame(() => {
          enterRaf1 = undefined;
          if (disposed || !untrack(() => Boolean(props.open))) return;
          if (rootRef) {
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
          unlockScroll();
          return;
        }

        if (!wasOpen && !untrack(() => closing())) {
          setClosing(false);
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
          unlockScroll();
          const prev = lastFocused;
          lastFocused = null;
          if (shouldRestoreFocus()) prev?.focus?.({ preventScroll: true });
          if (shouldDestroy() && !props.forceRender) setRendered(false);
          props.afterOpenChange?.(false);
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
    if (e.key === "Tab" && maskEnabled() && shouldTrapFocus() && sectionRef) {
      const focusables = getFocusableElements(sectionRef);
      if (focusables.length === 0) {
        e.preventDefault();
        rootRef?.focus({ preventScroll: true });
        return;
      }
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      const active = document.activeElement as HTMLElement | null;
      if (e.shiftKey) {
        if (!active || active === rootRef || active === first || !sectionRef.contains(active)) {
          e.preventDefault();
          last.focus();
        }
      } else if (!active || active === last || !sectionRef.contains(active)) {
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
    return config().getPopupContainer?.() ?? document.body;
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
      const base = semantic.sty("root", rootZStyle(), props.rootStyle);
      return !isInlineContainer() ? mergePortalScopeStyle(config(), base) : base;
    };

    return (
      <div
        ref={(el) => {
          rootRef = el;
        }}
        {...(!isInlineContainer() ? getPortalScopeAttrs(config()) : {})}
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
              aria-orientation={isHorizontal() ? "vertical" : "horizontal"}
              aria-label="Resize drawer"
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
