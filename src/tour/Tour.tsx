import {
  createEffect,
  createMemo,
  createSignal,
  createUniqueId,
  For,
  onSettled,
  Show,
  untrack,
} from "solid-js";
import { Portal, type JSX } from "@solidjs/web";
import {
  clamp,
  hasActivePopupOverlay,
  isBrowser,
  isObject,
  isTopOverlayLayer,
  mergeStyle,
  nextFrame,
  observeDocumentEvent,
  observeWindowEvent,
  prefersReducedMotion,
  registerOverlayLayer,
  resolveSemantic,
  shallowEqualStyle,
} from "_utils/index";
import { Close as CloseIcon } from "_icon";
import { useComponentConfig, useConfig } from "_hooks/useConfig";
import { useControlledState } from "_hooks/useControlledState";
import { useLocale } from "_hooks/useLocale";
import { useRafFn } from "_hooks/useRafFn";
import { observeResize } from "_hooks/useResizeObserver";
import { Button } from "../button";
import { getPortalScopeAttrs, mergePortalScopeStyle } from "../config-provider/context";
import { TourMask } from "./TourMask";
import type { TourPlacement, TourProps, TourSlots, TourStepProps } from "./types";
import "./style/index.less";

const RTL_PLACEMENT_MAP: Partial<Record<TourPlacement, TourPlacement>> = {
  topLeft: "topRight",
  topRight: "topLeft",
  bottomLeft: "bottomRight",
  bottomRight: "bottomLeft",
  left: "right",
  leftTop: "rightTop",
  leftBottom: "rightBottom",
  right: "left",
  rightTop: "leftTop",
  rightBottom: "leftBottom",
};

export function Tour(props: TourProps) {
  const config = useConfig();
  const cfgPart = useComponentConfig("tour");
  const locale = useLocale("Tour");
  const commonLocale = useLocale("Common");
  const semantic = resolveSemantic(cfgPart, () => props);
  const prefix = () => config().getPrefixCls("tour", props.prefixCls);
  const maskId = `s-tour-mask-${createUniqueId()}`;

  const [current, setCurrent] = useControlledState<number>({
    value: () => props.current,
    defaultValue: untrack(() => props.defaultCurrent ?? 0),
    onChange: (next) => props.onChange?.(next),
  });

  const [targetRect, setTargetRect] = createSignal<DOMRect | null>(null);
  const [positioned, setPositioned] = createSignal(false);
  const [mounted, setMounted] = createSignal(untrack(() => Boolean(props.open)));
  const [entered, setEntered] = createSignal(false);
  const [closing, setClosing] = createSignal(false);
  const [lastStep, setLastStep] = createSignal<TourStepProps | undefined>(undefined);
  const titleId = `${maskId}-title`;
  const descId = `${maskId}-desc`;
  const [panelPos, setPanelPos] = createSignal<{
    top: number;
    left: number;
    centered: boolean;
    side: "top" | "bottom" | "left" | "right";
    arrowStyle: JSX.CSSProperties;
  }>({
    top: 0,
    left: 0,
    centered: true,
    side: "bottom",
    arrowStyle: {},
  });
  let rootRef: HTMLDivElement | undefined;
  let panelRef: HTMLDivElement | undefined;
  let exitTimer: number | undefined;
  let openerEl: HTMLElement | null = null;
  let wasOpen = false;
  let resetOnClose = false;

  onSettled(() => () => {
    if (exitTimer !== undefined) {
      window.clearTimeout(exitTimer);
      exitTimer = undefined;
    }
    if (wasOpen) {
      wasOpen = false;
      const toRestore = openerEl;
      openerEl = null;
      if (toRestore?.isConnected) {
        toRestore.focus({ preventScroll: true });
      }
    } else {
      openerEl = null;
    }
  });

  const steps = createMemo(() => props.steps ?? []);
  const activeStep = createMemo(() => steps()[current()]);
  const step = createMemo(() => (props.open ? activeStep() : (lastStep() ?? activeStep())));
  const total = () => steps().length;
  const resolvedType = () => step()?.type ?? props.type ?? "default";
  const resolvedMask = () => (step()?.mask !== undefined ? step()!.mask : (props.mask ?? true));
  const maskColor = () => {
    const m = resolvedMask();
    if (isObject(m) && m.color) return m.color;
    return "rgba(0, 0, 0, 0.5)";
  };
  const maskCustomStyle = () => {
    const m = resolvedMask();
    return isObject(m) ? m.style : undefined;
  };
  const stepCls = (slot: TourSlots, ...extras: (string | false | undefined)[]) =>
    semantic.cls(slot, ...extras, step()?.classes?.[slot]);
  const stepSty = (slot: TourSlots, extra?: JSX.CSSProperties) =>
    semantic.sty(slot, mergeStyle(step()?.styles?.[slot], extra));

  const resolvedGap = () => step()?.gap ?? props.gap;
  const gapOffsetX = () => {
    const off = resolvedGap()?.offset;
    return Array.isArray(off) ? off[0] : (off ?? 6);
  };
  const gapOffsetY = () => {
    const off = resolvedGap()?.offset;
    return Array.isArray(off) ? off[1] : (off ?? 6);
  };
  const gapOffset = () => Math.max(gapOffsetX(), gapOffsetY());
  const gapRadius = () => resolvedGap()?.radius ?? 2;

  const centerPanelPos = () => {
    const vw = isBrowser ? window.innerWidth : 1024;
    const vh = isBrowser ? window.innerHeight : 768;
    const pRect = panelRef?.getBoundingClientRect();
    const pw = pRect && pRect.width > 0 ? pRect.width : Math.min(320, vw - 24);
    const ph = pRect && pRect.height > 0 ? pRect.height : 200;
    return {
      top: Math.max(12, Math.round((vh - ph) / 2)),
      left: Math.max(12, Math.round((vw - pw) / 2)),
      centered: true,
      side: "bottom" as const,
      arrowStyle: {} as JSX.CSSProperties,
    };
  };

  const setTargetRectDedup = (next: DOMRect | null) => {
    const prev = untrack(targetRect);
    if (prev === next) return;
    if (
      prev &&
      next &&
      Math.abs(prev.left - next.left) < 0.5 &&
      Math.abs(prev.top - next.top) < 0.5 &&
      Math.abs(prev.width - next.width) < 0.5 &&
      Math.abs(prev.height - next.height) < 0.5
    ) {
      return;
    }
    setTargetRect(next);
  };

  const setPanelPosDedup = (next: {
    top: number;
    left: number;
    centered: boolean;
    side: "top" | "bottom" | "left" | "right";
    arrowStyle: JSX.CSSProperties;
  }) => {
    const prev = untrack(panelPos);
    if (
      prev.centered === next.centered &&
      prev.side === next.side &&
      Math.abs(prev.top - next.top) < 0.5 &&
      Math.abs(prev.left - next.left) < 0.5 &&
      shallowEqualStyle(prev.arrowStyle, next.arrowStyle)
    ) {
      return;
    }
    setPanelPos(next);
  };

  const updateRect = (markReady = true) => {
    if (!isBrowser || !props.open) return;
    const s = activeStep();
    const el = s?.target ? s.target() : null;
    if (!el) {
      setTargetRectDedup(null);
      setPanelPosDedup(centerPanelPos());
      if (markReady) setPositioned(true);
      return;
    }

    const rect = el.getBoundingClientRect();
    setTargetRectDedup(rect);

    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const pRect = panelRef?.getBoundingClientRect();
    const hasPanelBox = Boolean(pRect && pRect.width > 0);
    const pw = hasPanelBox ? pRect!.width : Math.min(320, vw - 24);
    const ph = pRect && pRect.height > 0 ? pRect.height : 200;
    const rawPlacement = s?.placement ?? props.placement ?? "bottom";
    const placement =
      untrack(() => config().direction) === "rtl"
        ? (RTL_PLACEMENT_MAP[rawPlacement] ?? rawPlacement)
        : rawPlacement;
    const gap = gapOffset() + 10;

    if (placement === "center") {
      setPanelPosDedup(centerPanelPos());
      if (markReady) setPositioned(true);
      return;
    }

    let side: "top" | "bottom" | "left" | "right" = placement.startsWith("top")
      ? "top"
      : placement.startsWith("left")
        ? "left"
        : placement.startsWith("right")
          ? "right"
          : "bottom";

    let top = rect.bottom + gap;
    let left = rect.left + rect.width / 2 - pw / 2;

    if (side === "top") {
      top = rect.top - ph - gap;
    } else if (side === "left") {
      left = rect.left - pw - gap;
      top = rect.top + rect.height / 2 - ph / 2;
    } else if (side === "right") {
      left = rect.right + gap;
      top = rect.top + rect.height / 2 - ph / 2;
    }

    if (placement.endsWith("Left")) left = rect.left;
    if (placement.endsWith("Right")) left = rect.right - pw;
    if (placement.endsWith("Top")) top = rect.top;
    if (placement.endsWith("Bottom")) top = rect.bottom - ph;

    // Flip if overflowing vertically or horizontally
    if (side === "bottom" && top + ph > vh - 12 && rect.top - ph - gap > 12) {
      top = rect.top - ph - gap;
      side = "top";
    } else if (side === "top" && top < 12 && rect.bottom + gap + ph < vh - 12) {
      top = rect.bottom + gap;
      side = "bottom";
    } else if (side === "right" && left + pw > vw - 12 && rect.left - pw - gap > 12) {
      left = rect.left - pw - gap;
      side = "left";
    } else if (side === "left" && left < 12 && rect.right + gap + pw < vw - 12) {
      left = rect.right + gap;
      side = "right";
    }

    top = clamp(top, 12, Math.max(12, vh - ph - 12));
    left = clamp(left, 12, Math.max(12, vw - pw - 12));

    // Offset by 1px panel border so arrow center aligns directly with target center
    const borderOffset = 1;
    const arrowStyle: JSX.CSSProperties = {};
    if (side === "top" || side === "bottom") {
      const targetCenter = rect.left + rect.width / 2;
      const arrowLeft = clamp(targetCenter - left - 5 - borderOffset, 16, Math.max(16, pw - 26));
      arrowStyle.left = `${arrowLeft}px`;
    } else {
      const targetCenter = rect.top + rect.height / 2;
      const arrowTop = clamp(targetCenter - top - 5 - borderOffset, 16, Math.max(16, ph - 26));
      arrowStyle.top = `${arrowTop}px`;
    }

    setPanelPosDedup({ top, left, centered: false, side, arrowStyle });
    if (markReady && hasPanelBox) setPositioned(true);
  };

  const scheduleUpdateRect = useRafFn(() => updateRect(true));
  const handleWindowResize = () => scheduleUpdateRect();
  const handleTargetResize = () => scheduleUpdateRect();

  createEffect(
    () => ({
      open: Boolean(props.open),
      cur: current(),
      len: total(),
      targetEl: activeStep()?.target ? activeStep()!.target!() : null,
      stepScrollOpts: activeStep()?.scrollIntoViewOptions,
      dir: config().direction,
    }),
    ({ open, targetEl, stepScrollOpts }) => {
      if (exitTimer !== undefined) {
        window.clearTimeout(exitTimer);
        exitTimer = undefined;
      }
      if (!isBrowser) return;
      if (!open) {
        if (wasOpen) {
          wasOpen = false;
          const toRestore = openerEl;
          openerEl = null;
          if (toRestore?.isConnected) {
            toRestore.focus({ preventScroll: true });
          }
        }
        if (untrack(mounted)) {
          setClosing(true);
          setEntered(false);
          const delay = prefersReducedMotion() || rootRef?.closest('[data-motion="off"]') ? 0 : 220;
          exitTimer = window.setTimeout(() => {
            exitTimer = undefined;
            if (!untrack(() => props.open)) {
              if (resetOnClose) {
                resetOnClose = false;
                if (untrack(() => props.current === undefined)) setCurrent(0);
              }
              setMounted(false);
              setClosing(false);
              setPositioned(false);
              setTargetRect(null);
            }
          }, delay);
        } else {
          if (resetOnClose) {
            resetOnClose = false;
            if (untrack(() => props.current === undefined)) setCurrent(0);
          }
          setPositioned(false);
          setTargetRect(null);
        }
        return;
      }

      if (resetOnClose) {
        resetOnClose = false;
        if (untrack(() => props.current === undefined)) setCurrent(0);
      }

      const shouldFocusPanel = !wasOpen;
      if (shouldFocusPanel) {
        wasOpen = true;
        openerEl = document.activeElement instanceof HTMLElement ? document.activeElement : null;
      }

      const unregisterLayer = registerOverlayLayer(maskId, "tour");
      setLastStep(untrack(activeStep));
      setClosing(false);
      setMounted(true);

      const scrollOpts =
        stepScrollOpts !== undefined ? stepScrollOpts : untrack(() => props.scrollIntoViewOptions);
      if (targetEl && scrollOpts !== false) {
        const opts = isObject(scrollOpts)
          ? scrollOpts
          : { block: "center" as const, inline: "nearest" as const };
        targetEl.scrollIntoView?.(opts);
      }
      let unsubTarget: (() => void) | undefined;
      let unsubPanel: (() => void) | undefined;
      let observedPanel: Element | null = null;
      if (targetEl) {
        unsubTarget = observeResize(targetEl, handleTargetResize);
      }
      const ensureObserve = () => {
        if (panelRef && panelRef !== observedPanel) {
          unsubPanel?.();
          observedPanel = panelRef;
          unsubPanel = observeResize(panelRef, handleTargetResize);
        }
      };
      ensureObserve();
      const alreadyPositioned = untrack(positioned);
      let cancelFrames: () => void;
      if (alreadyPositioned) {
        untrack(() => updateRect(true));
        if (shouldFocusPanel) {
          panelRef?.focus({ preventScroll: true });
        }
        cancelFrames = nextFrame(() => {
          ensureObserve();
          untrack(() => updateRect(true));
          if (shouldFocusPanel && document.activeElement !== panelRef) {
            panelRef?.focus({ preventScroll: true });
          }
        }, 1);
      } else {
        untrack(() => updateRect(false));
        const cancel1 = nextFrame(() => {
          ensureObserve();
          untrack(() => updateRect(false));
          cancelFrames = nextFrame(() => {
            ensureObserve();
            untrack(() => updateRect(true));
            setEntered(true);
            if (shouldFocusPanel) {
              panelRef?.focus({ preventScroll: true });
            }
          }, 1);
        }, 1);
        cancelFrames = cancel1;
      }
      const onKey = (e: KeyboardEvent) => {
        if (e.key === "Tab" && resolvedMask() && panelRef && isTopOverlayLayer(maskId)) {
          const focusable = Array.from(
            panelRef.querySelectorAll<HTMLElement>(
              'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'
            )
          ).filter(
            (el) =>
              !el.hasAttribute("disabled") &&
              el.getAttribute("aria-hidden") !== "true" &&
              !el.closest("[hidden], [inert]")
          );
          if (focusable.length === 0) {
            e.preventDefault();
            panelRef.focus({ preventScroll: true });
            return;
          }
          const first = focusable[0];
          const last = focusable[focusable.length - 1];
          const active = document.activeElement;
          if (e.shiftKey) {
            if (active === first || active === panelRef || !panelRef.contains(active)) {
              e.preventDefault();
              last.focus({ preventScroll: true });
            }
          } else if (active === last || !panelRef.contains(active)) {
            e.preventDefault();
            first.focus({ preventScroll: true });
          }
          return;
        }
        if (props.keyboard === false) return;
        if (e.key === "Escape") {
          if (e.defaultPrevented || hasActivePopupOverlay() || !isTopOverlayLayer(maskId)) {
            return;
          }
          e.preventDefault();
          props.onClose?.(current());
          return;
        }
        if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
        const target = e.target;
        if (
          target instanceof Element &&
          target.closest("input, textarea, select, [contenteditable='true'], [contenteditable='']")
        ) {
          return;
        }
        const isRtl = untrack(() => config().direction) === "rtl";
        const moveNext = isRtl ? e.key === "ArrowLeft" : e.key === "ArrowRight";
        if (moveNext && current() < total() - 1) {
          e.preventDefault();
          setCurrent(current() + 1);
        } else if (!moveNext && current() > 0) {
          e.preventDefault();
          setCurrent(current() - 1);
        }
      };
      const unsubWinResize = observeWindowEvent("resize", handleWindowResize, { passive: true });
      const unsubWinScroll = observeWindowEvent("scroll", handleWindowResize, {
        capture: true,
        passive: true,
      });
      const unsubKey = observeDocumentEvent("keydown", onKey);
      return () => {
        unregisterLayer();
        cancelFrames();
        scheduleUpdateRect.cancel();
        unsubTarget?.();
        unsubPanel?.();
        unsubTarget = undefined;
        unsubPanel = undefined;
        observedPanel = null;
        unsubWinResize();
        unsubWinScroll();
        unsubKey();
      };
    }
  );

  const panelStyle = createMemo<JSX.CSSProperties>(() => {
    const p = panelPos();
    const ready = positioned();
    return {
      top: "0px",
      left: "0px",
      transform: `translate3d(${p.left}px, ${p.top}px, 0)`,
      visibility: ready ? undefined : "hidden",
    };
  });

  const handleClose = () => {
    props.onClose?.(current());
  };

  const handlePrev = () => {
    step()?.prevButtonProps?.onClick?.();
    if (current() > 0) setCurrent(current() - 1);
  };

  const handleNext = () => {
    step()?.nextButtonProps?.onClick?.();
    if (current() < total() - 1) {
      setCurrent(current() + 1);
    } else {
      const last = current();
      props.onFinish?.();
      if (props.current === undefined) resetOnClose = true;
      props.onClose?.(last);
    }
  };

  const cutoutRect = createMemo(() => {
    const r = targetRect();
    if (!r) {
      return {
        x: isBrowser ? window.innerWidth / 2 : 0,
        y: isBrowser ? window.innerHeight / 2 : 0,
        w: 0,
        h: 0,
        r: 0,
      };
    }
    const gx = gapOffsetX();
    const gy = gapOffsetY();
    const x = Math.max(0, r.left - gx);
    const y = Math.max(0, r.top - gy);
    const w = Math.max(0, r.width + gx * 2);
    const h = Math.max(0, r.height + gy * 2);
    const rad = Math.min(gapRadius(), w / 2, h / 2);
    return { x, y, w, h, r: rad };
  });

  const stepIndices = createMemo(() => steps().map((_, i) => i));
  const resolvedCloseIcon = createMemo(() => {
    const s = step();
    if (s?.closeIcon !== undefined) return s.closeIcon;
    if (props.closeIcon !== undefined) return props.closeIcon;
    return cfgPart()?.closeIcon;
  });
  const renderOriginActions = (s: TourStepProps) => (
    <>
      <Show when={current() > 0}>
        <Button
          size="small"
          ghost={resolvedType() === "primary"}
          disabled={s.prevButtonProps?.disabled}
          class={s.prevButtonProps?.class}
          style={s.prevButtonProps?.style}
          onClick={handlePrev}
        >
          {s.prevButtonProps?.children ?? locale().Previous}
        </Button>
      </Show>
      <Button
        size="small"
        type={resolvedType() === "primary" ? "default" : "primary"}
        disabled={s.nextButtonProps?.disabled}
        class={s.nextButtonProps?.class}
        style={s.nextButtonProps?.style}
        onClick={handleNext}
      >
        {s.nextButtonProps?.children ??
          (current() === total() - 1 ? locale().Finish : locale().Next)}
      </Button>
    </>
  );
  const renderActions = (s: TourStepProps) => {
    const originNode = renderOriginActions(s);
    return props.actionsRender
      ? props.actionsRender(originNode, { current: current(), total: total() })
      : originNode;
  };
  const portalMount = () =>
    props.getPopupContainer?.() ?? config().getPopupContainer?.() ?? undefined;

  return (
    <Show when={(props.open || mounted()) && step()}>
      {(s) => (
        <Portal mount={portalMount()}>
          <div
            {...getPortalScopeAttrs(config())}
            ref={(el) => {
              rootRef = el;
            }}
            class={stepCls(
              "root",
              prefix(),
              config().direction === "rtl" && `${prefix()}-rtl`,
              entered() && !closing() && `${prefix()}-open`,
              closing() && `${prefix()}-closing`
            )}
            style={mergePortalScopeStyle(
              config(),
              stepSty("root", props.zIndex !== undefined ? { "z-index": props.zIndex } : undefined)
            )}
            role="dialog"
            aria-modal={resolvedMask() ? "true" : undefined}
            aria-labelledby={s().title ? titleId : undefined}
            aria-describedby={s().description !== undefined ? descId : undefined}
          >
            <Show when={resolvedMask()}>
              <TourMask
                maskId={maskId}
                prefix={prefix()}
                class={stepCls("mask", `${prefix()}-mask`)}
                style={stepSty("mask", maskCustomStyle())}
                maskColor={maskColor()}
                cutoutRect={cutoutRect()}
                targetRect={targetRect()}
                positioned={positioned()}
                disabledInteraction={props.disabledInteraction}
                gapOffsetX={gapOffsetX()}
                gapOffsetY={gapOffsetY()}
                gapRadius={gapRadius()}
                onClose={handleClose}
              />
            </Show>

            <div
              ref={(el) => {
                panelRef = el;
              }}
              tabindex={-1}
              class={stepCls(
                "section",
                `${prefix()}-panel`,
                `${prefix()}-panel-${panelPos().side}`,
                positioned() && `${prefix()}-panel-ready`,
                entered() && !closing() && `${prefix()}-panel-open`,
                resolvedType() === "primary" && `${prefix()}-panel-primary`,
                s().class
              )}
              style={stepSty("section", mergeStyle(s().style, panelStyle()))}
              onClick={(e) => e.stopPropagation()}
            >
              <Show
                when={
                  (s().arrow !== undefined ? s().arrow : props.arrow) !== false &&
                  targetRect() &&
                  !panelPos().centered
                }
              >
                <span
                  class={`${prefix()}-arrow`}
                  style={panelPos().arrowStyle}
                  aria-hidden="true"
                />
              </Show>
              <Show when={s().cover}>
                <div class={stepCls("cover", `${prefix()}-cover`)} style={stepSty("cover")}>
                  {s().cover}
                </div>
              </Show>

              <div class={stepCls("header", `${prefix()}-header`)} style={stepSty("header")}>
                <h3
                  id={titleId}
                  class={stepCls("title", `${prefix()}-title`)}
                  style={stepSty("title")}
                >
                  {s().title}
                </h3>
                <Show when={resolvedCloseIcon() !== false && resolvedCloseIcon() !== null}>
                  <button
                    type="button"
                    class={stepCls("close", `${prefix()}-close`)}
                    style={stepSty("close")}
                    aria-label={commonLocale().close}
                    onClick={handleClose}
                  >
                    {resolvedCloseIcon() === true || resolvedCloseIcon() === undefined ? (
                      <CloseIcon size={14} />
                    ) : (
                      resolvedCloseIcon()
                    )}
                  </button>
                </Show>
              </div>

              <Show when={s().description !== undefined}>
                <div
                  id={descId}
                  class={stepCls("description", `${prefix()}-description`)}
                  style={stepSty("description")}
                >
                  {s().description}
                </div>
              </Show>

              <div class={stepCls("footer", `${prefix()}-footer`)} style={stepSty("footer")}>
                <div
                  class={stepCls("indicators", `${prefix()}-indicators`)}
                  style={stepSty("indicators")}
                >
                  <Show
                    when={props.indicatorsRender}
                    fallback={
                      <For each={stepIndices()} keyed={(i) => i}>
                        {(idx) => (
                          <span
                            class={stepCls(
                              "indicator",
                              `${prefix()}-indicator`,
                              idx() === current() && `${prefix()}-indicator-active`
                            )}
                            style={stepSty("indicator")}
                          />
                        )}
                      </For>
                    }
                  >
                    {props.indicatorsRender!(current(), total())}
                  </Show>
                </div>

                <div class={stepCls("actions", `${prefix()}-buttons`)} style={stepSty("actions")}>
                  {renderActions(s())}
                </div>
              </div>
            </div>
          </div>
        </Portal>
      )}
    </Show>
  );
}

export default Tour;
