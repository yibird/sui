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
  CloseIcon,
  cx,
  isBrowser,
  prefersReducedMotion,
  resolveSemantic,
  type SemanticProps,
} from "_utils/index";
import { useComponentConfig, useConfig } from "_hooks/useConfig";
import { useControlledState } from "_hooks/useControlledState";
import { useLocale } from "_hooks/useLocale";
import { Button } from "../button";
import "./style/index.less";

export type TourSlots =
  | "root"
  | "mask"
  | "section"
  | "header"
  | "title"
  | "description"
  | "cover"
  | "footer"
  | "indicators"
  | "actions";

export type TourPlacement =
  | "top"
  | "topLeft"
  | "topRight"
  | "bottom"
  | "bottomLeft"
  | "bottomRight"
  | "left"
  | "leftTop"
  | "leftBottom"
  | "right"
  | "rightTop"
  | "rightBottom"
  | "center";

export interface TourStepProps {
  target?: (() => HTMLElement | null | undefined) | null;
  title?: JSX.Element;
  description?: JSX.Element;
  cover?: JSX.Element;
  placement?: TourPlacement;
  type?: "default" | "primary";
  mask?: boolean | { color?: string };
  arrow?: boolean;
  nextButtonProps?: { children?: JSX.Element; onClick?: () => void };
  prevButtonProps?: { children?: JSX.Element; onClick?: () => void };
  closeIcon?: JSX.Element;
}

export interface TourProps extends SemanticProps<TourSlots> {
  open?: boolean;
  current?: number;
  defaultCurrent?: number;
  steps?: TourStepProps[];
  type?: "default" | "primary";
  mask?: boolean | { color?: string };
  placement?: TourPlacement;
  gap?: { offset?: number; radius?: number };
  scrollIntoViewOptions?: boolean | ScrollIntoViewOptions;
  indicatorsRender?: (current: number, total: number) => JSX.Element;
  closeIcon?: JSX.Element;
  disabledInteraction?: boolean;
  zIndex?: number;
  onChange?: (current: number) => void;
  onClose?: (current: number) => void;
  onFinish?: () => void;
}

export function Tour(props: TourProps) {
  const config = useConfig();
  const cfgPart = useComponentConfig("tour");
  const locale = useLocale("Tour");
  const semantic = resolveSemantic(cfgPart, () => props);
  const prefix = () => config().getPrefixCls("tour");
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

  onSettled(() => () => {
    if (exitTimer !== undefined) {
      window.clearTimeout(exitTimer);
      exitTimer = undefined;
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
    if (typeof m === "object" && m.color) return m.color;
    return "rgba(0, 0, 0, 0.5)";
  };

  const gapOffset = () => props.gap?.offset ?? 6;
  const gapRadius = () => props.gap?.radius ?? 4;

  const centerPanelPos = () => {
    const vw = isBrowser ? window.innerWidth : 1024;
    const vh = isBrowser ? window.innerHeight : 768;
    const pRect = panelRef?.getBoundingClientRect();
    const pw = pRect && pRect.width > 0 ? pRect.width : Math.min(420, vw - 24);
    const ph = pRect && pRect.height > 0 ? pRect.height : 200;
    return {
      top: Math.max(12, Math.round((vh - ph) / 2)),
      left: Math.max(12, Math.round((vw - pw) / 2)),
      centered: true,
      side: "bottom" as const,
      arrowStyle: {} as JSX.CSSProperties,
    };
  };

  const updateRect = (markReady = true) => {
    if (!isBrowser || !props.open) return;
    const s = activeStep();
    const el = s?.target ? s.target() : null;
    if (!el) {
      setTargetRect(null);
      setPanelPos(centerPanelPos());
      if (markReady) setPositioned(true);
      return;
    }

    const rect = el.getBoundingClientRect();
    setTargetRect(rect);

    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const pRect = panelRef?.getBoundingClientRect();
    const hasPanelBox = Boolean(pRect && pRect.width > 0);
    const pw = hasPanelBox ? pRect!.width : Math.min(320, vw - 24);
    const ph = pRect && pRect.height > 0 ? pRect.height : 200;
    const placement = s?.placement ?? props.placement ?? "bottom";
    const gap = gapOffset() + 10;

    if (placement === "center") {
      setPanelPos(centerPanelPos());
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

    top = Math.max(12, Math.min(top, Math.max(12, vh - ph - 12)));
    left = Math.max(12, Math.min(left, Math.max(12, vw - pw - 12)));

    // Offset by 1px panel border so arrow center aligns directly with target center
    const borderOffset = 1;
    const arrowStyle: JSX.CSSProperties = {};
    if (side === "top" || side === "bottom") {
      const targetCenter = rect.left + rect.width / 2;
      const arrowLeft = Math.max(
        16,
        Math.min(targetCenter - left - 5 - borderOffset, Math.max(16, pw - 26))
      );
      arrowStyle.left = `${arrowLeft}px`;
    } else {
      const targetCenter = rect.top + rect.height / 2;
      const arrowTop = Math.max(
        16,
        Math.min(targetCenter - top - 5 - borderOffset, Math.max(16, ph - 26))
      );
      arrowStyle.top = `${arrowTop}px`;
    }

    setPanelPos({ top, left, centered: false, side, arrowStyle });
    if (markReady && hasPanelBox) setPositioned(true);
  };

  const handleWindowResize = () => updateRect(true);

  createEffect(
    () => ({
      open: Boolean(props.open),
      cur: current(),
      len: total(),
      targetEl: activeStep()?.target ? activeStep()!.target!() : null,
    }),
    ({ open, targetEl }) => {
      if (exitTimer !== undefined) {
        window.clearTimeout(exitTimer);
        exitTimer = undefined;
      }
      if (!isBrowser) return;
      if (!open) {
        if (untrack(mounted)) {
          setClosing(true);
          setEntered(false);
          const delay = prefersReducedMotion() || rootRef?.closest('[data-motion="off"]') ? 0 : 220;
          exitTimer = window.setTimeout(() => {
            exitTimer = undefined;
            if (!untrack(() => props.open)) {
              setMounted(false);
              setClosing(false);
              setPositioned(false);
              setTargetRect(null);
            }
          }, delay);
        } else {
          setPositioned(false);
          setTargetRect(null);
        }
        return;
      }

      setLastStep(untrack(activeStep));
      setClosing(false);
      setMounted(true);

      if (targetEl && props.scrollIntoViewOptions !== false) {
        const opts =
          typeof props.scrollIntoViewOptions === "object"
            ? props.scrollIntoViewOptions
            : { block: "center" as const, inline: "nearest" as const };
        targetEl.scrollIntoView?.(opts);
      }
      let ro: ResizeObserver | undefined;
      const observed = new Set<Element>();
      const ensureObserve = () => {
        if (!ro) return;
        if (targetEl && !observed.has(targetEl)) {
          observed.add(targetEl);
          ro.observe(targetEl);
        }
        if (panelRef && !observed.has(panelRef)) {
          observed.add(panelRef);
          ro.observe(panelRef);
        }
      };
      if (typeof ResizeObserver !== "undefined") {
        ro = new ResizeObserver(() => updateRect(true));
        ensureObserve();
      }
      const alreadyPositioned = untrack(positioned);
      let raf1 = 0;
      let raf2 = 0;
      if (alreadyPositioned) {
        // Keep current position & smoothly glide spotlight + panel between steps!
        untrack(() => updateRect(true));
        raf1 = requestAnimationFrame(() => {
          ensureObserve();
          untrack(() => updateRect(true));
        });
      } else {
        // Initial open: pre-measure without glide, then fade in after portal paint
        untrack(() => updateRect(false));
        raf1 = requestAnimationFrame(() => {
          ensureObserve();
          untrack(() => updateRect(false));
          raf2 = requestAnimationFrame(() => {
            ensureObserve();
            untrack(() => updateRect(true));
            setEntered(true);
          });
        });
      }
      const onKey = (e: KeyboardEvent) => {
        if (e.key === "Escape") {
          e.preventDefault();
          props.onClose?.(current());
        } else if (e.key === "ArrowRight" && current() < total() - 1) {
          e.preventDefault();
          setCurrent(current() + 1);
        } else if (e.key === "ArrowLeft" && current() > 0) {
          e.preventDefault();
          setCurrent(current() - 1);
        }
      };
      window.addEventListener("resize", handleWindowResize);
      window.addEventListener("scroll", handleWindowResize, true);
      document.addEventListener("keydown", onKey);
      return () => {
        cancelAnimationFrame(raf1);
        cancelAnimationFrame(raf2);
        ro?.disconnect();
        window.removeEventListener("resize", handleWindowResize);
        window.removeEventListener("scroll", handleWindowResize, true);
        document.removeEventListener("keydown", onKey);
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
      if (props.current === undefined) setCurrent(0);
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
    const g = gapOffset();
    const x = Math.max(0, r.left - g);
    const y = Math.max(0, r.top - g);
    const w = Math.max(0, r.width + g * 2);
    const h = Math.max(0, r.height + g * 2);
    const rad = Math.min(gapRadius(), w / 2, h / 2);
    return { x, y, w, h, r: rad };
  });

  const stepIndices = createMemo(() => steps().map((_, i) => i));

  return (
    <Show when={(props.open || mounted()) && step()}>
      {(s) => (
        <Portal>
          <div
            ref={(el) => {
              rootRef = el;
            }}
            class={semantic.cls(
              "root",
              prefix(),
              entered() && !closing() && `${prefix()}-open`,
              closing() && `${prefix()}-closing`
            )}
            style={semantic.sty(
              "root",
              props.zIndex !== undefined ? { "z-index": props.zIndex } : undefined
            )}
            role="dialog"
            aria-modal={resolvedMask() ? "true" : undefined}
            aria-labelledby={s().title ? titleId : undefined}
          >
            <Show when={resolvedMask()}>
              <svg class={semantic.cls("mask", `${prefix()}-mask`)} style={semantic.sty("mask")}>
                <defs>
                  <mask id={maskId}>
                    <rect x="0" y="0" width="100%" height="100%" fill="white" />
                    <rect
                      class={cx(
                        `${prefix()}-mask-cutout`,
                        positioned() && `${prefix()}-mask-cutout-ready`
                      )}
                      x={cutoutRect().x}
                      y={cutoutRect().y}
                      width={cutoutRect().w}
                      height={cutoutRect().h}
                      rx={cutoutRect().r}
                      ry={cutoutRect().r}
                      fill="black"
                      style={
                        {
                          x: `${cutoutRect().x}px`,
                          y: `${cutoutRect().y}px`,
                          width: `${cutoutRect().w}px`,
                          height: `${cutoutRect().h}px`,
                          rx: `${cutoutRect().r}px`,
                          ry: `${cutoutRect().r}px`,
                        } as JSX.CSSProperties
                      }
                    />
                  </mask>
                </defs>
                <rect
                  x="0"
                  y="0"
                  width="100%"
                  height="100%"
                  fill={maskColor()}
                  mask={`url(#${maskId})`}
                  style={{ "pointer-events": "none" }}
                />
                {/* Hit-test rects around the cutout so clicks pass through to target in Chromium */}
                <Show
                  when={targetRect()}
                  fallback={
                    <rect
                      class={`${prefix()}-mask-hit`}
                      x="0"
                      y="0"
                      width="100%"
                      height="100%"
                      fill="transparent"
                      style={{ "pointer-events": "auto" }}
                      onClick={handleClose}
                    />
                  }
                >
                  <>
                    <rect
                      class={`${prefix()}-mask-hit`}
                      x="0"
                      y="0"
                      width="100%"
                      height={Math.max(0, cutoutRect().y)}
                      fill="transparent"
                      style={{ "pointer-events": "auto" }}
                      onClick={handleClose}
                    />
                    <rect
                      class={`${prefix()}-mask-hit`}
                      x="0"
                      y={cutoutRect().y + cutoutRect().h}
                      width="100%"
                      height="100%"
                      fill="transparent"
                      style={{ "pointer-events": "auto" }}
                      onClick={handleClose}
                    />
                    <rect
                      class={`${prefix()}-mask-hit`}
                      x="0"
                      y={cutoutRect().y}
                      width={Math.max(0, cutoutRect().x)}
                      height={cutoutRect().h}
                      fill="transparent"
                      style={{ "pointer-events": "auto" }}
                      onClick={handleClose}
                    />
                    <rect
                      class={`${prefix()}-mask-hit`}
                      x={cutoutRect().x + cutoutRect().w}
                      y={cutoutRect().y}
                      width="100%"
                      height={cutoutRect().h}
                      fill="transparent"
                      style={{ "pointer-events": "auto" }}
                      onClick={handleClose}
                    />
                  </>
                </Show>
                <Show when={props.disabledInteraction && targetRect()}>
                  {(r) => (
                    <rect
                      x={r().left - gapOffset()}
                      y={r().top - gapOffset()}
                      width={r().width + gapOffset() * 2}
                      height={r().height + gapOffset() * 2}
                      rx={gapRadius()}
                      ry={gapRadius()}
                      fill="transparent"
                      style={{ "pointer-events": "auto" }}
                    />
                  )}
                </Show>
              </svg>
            </Show>

            <div
              ref={(el) => {
                panelRef = el;
              }}
              class={semantic.cls(
                "section",
                `${prefix()}-panel`,
                `${prefix()}-panel-${panelPos().side}`,
                positioned() && `${prefix()}-panel-ready`,
                entered() && !closing() && `${prefix()}-panel-open`,
                resolvedType() === "primary" && `${prefix()}-panel-primary`
              )}
              style={semantic.sty("section", panelStyle())}
              onClick={(e) => e.stopPropagation()}
            >
              <Show when={s().arrow !== false && targetRect() && !panelPos().centered}>
                <span
                  class={`${prefix()}-arrow`}
                  style={panelPos().arrowStyle}
                  aria-hidden="true"
                />
              </Show>
              <Show when={s().cover}>
                <div
                  class={semantic.cls("cover", `${prefix()}-cover`)}
                  style={semantic.sty("cover")}
                >
                  {s().cover}
                </div>
              </Show>

              <div
                class={semantic.cls("header", `${prefix()}-header`)}
                style={semantic.sty("header")}
              >
                <h3
                  id={titleId}
                  class={semantic.cls("title", `${prefix()}-title`)}
                  style={semantic.sty("title")}
                >
                  {s().title}
                </h3>
                <button
                  type="button"
                  class={`${prefix()}-close`}
                  aria-label="Close"
                  onClick={handleClose}
                >
                  {s().closeIcon ?? props.closeIcon ?? <CloseIcon size={14} />}
                </button>
              </div>

              <Show when={s().description !== undefined}>
                <div
                  class={semantic.cls("description", `${prefix()}-description`)}
                  style={semantic.sty("description")}
                >
                  {s().description}
                </div>
              </Show>

              <div
                class={semantic.cls("footer", `${prefix()}-footer`)}
                style={semantic.sty("footer")}
              >
                <div
                  class={semantic.cls("indicators", `${prefix()}-indicators`)}
                  style={semantic.sty("indicators")}
                >
                  <Show
                    when={props.indicatorsRender}
                    fallback={
                      <For each={stepIndices()} keyed={(i) => i}>
                        {(idx) => (
                          <span
                            class={{
                              [`${prefix()}-indicator`]: true,
                              [`${prefix()}-indicator-active`]: idx() === current(),
                            }}
                          />
                        )}
                      </For>
                    }
                  >
                    {props.indicatorsRender!(current(), total())}
                  </Show>
                </div>

                <div
                  class={semantic.cls("actions", `${prefix()}-buttons`)}
                  style={semantic.sty("actions")}
                >
                  <Show when={current() > 0}>
                    <Button size="small" ghost={resolvedType() === "primary"} onClick={handlePrev}>
                      {s().prevButtonProps?.children ?? locale().Previous}
                    </Button>
                  </Show>
                  <Button
                    size="small"
                    type={resolvedType() === "primary" ? "default" : "primary"}
                    onClick={handleNext}
                  >
                    {s().nextButtonProps?.children ??
                      (current() === total() - 1 ? locale().Finish : locale().Next)}
                  </Button>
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
