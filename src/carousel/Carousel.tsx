import {
  children,
  createEffect,
  createMemo,
  createSignal,
  For,
  onSettled,
  Show,
  untrack,
} from "solid-js";
import type { JSX } from "@solidjs/web";
import {
  clamp,
  isBrowser,
  isHTMLElement,
  isNullish,
  isObject,
  resolveSemantic,
} from "_utils/index";
import { ChevronDown, ChevronLeft, ChevronRight, ChevronUp } from "_icon";
import { useComponentConfig, useConfig } from "_hooks/useConfig";
import { useRafFn } from "_hooks/useRafFn";
import { observeResize } from "_hooks/useResizeObserver";
import type { CarouselProps, DotPlacement } from "./types";
import "./style/index.less";

function normalizeDotPlacement(
  dotPlacement?: DotPlacement,
  dotPosition?: "top" | "bottom" | "left" | "right"
): DotPlacement {
  if (dotPlacement) return dotPlacement;
  if (dotPosition === "left") return "start";
  if (dotPosition === "right") return "end";
  if (dotPosition === "top") return "top";
  return "bottom";
}

function isInteractiveTarget(target: EventTarget | null): boolean {
  if (!isHTMLElement(target)) return false;
  return Boolean(target.closest("button, a, input, textarea, select, [contenteditable='true']"));
}

export function Carousel(props: CarouselProps) {
  const config = useConfig();
  const cfgPart = useComponentConfig("carousel");
  const semantic = resolveSemantic(cfgPart, () => props);
  const prefix = () => config().getPrefixCls("carousel", props.prefixCls);

  const resolvedChildren = children(() => props.children);
  const slides = createMemo(() =>
    resolvedChildren
      .toArray()
      .filter((item) => !isNullish(item) && item !== false && item !== true && item !== "")
  );
  const slideCount = () => slides().length;

  const [current, setCurrent] = createSignal(
    untrack(() => {
      const count = slideCount();
      if (count <= 0) return 0;
      return clamp(props.initialSlide ?? 0, 0, count - 1);
    })
  );
  const [noAnim, setNoAnim] = createSignal(false);
  const [hovered, setHovered] = createSignal(false);
  const [isDragging, setIsDragging] = createSignal(false);
  const [dragOffset, setDragOffset] = createSignal(0);
  const scheduleDragOffset = useRafFn(setDragOffset, { leading: true });
  const [listEl, setListEl] = createSignal<HTMLDivElement | null>(null);
  const [activeHeight, setActiveHeight] = createSignal<number | undefined>(undefined);

  let rootEl: HTMLDivElement | undefined;
  const slideRefs = new Map<number, HTMLDivElement>();
  let isAnimating = false;
  let afterTimer: number | undefined;
  let activePointerId: number | null = null;
  let dragStartX = 0;

  const effect = () => props.effect ?? "scrollx";
  const speed = () => Math.max(0, props.speed ?? 500);
  const infinite = () => props.infinite !== false;
  const placement = () => normalizeDotPlacement(props.dotPlacement, props.dotPosition);
  const isVerticalDots = () => props.vertical ?? (placement() === "start" || placement() === "end");
  const isRtl = () => Boolean(props.rtl ?? config().direction === "rtl") && !isVerticalDots();
  const showDots = () => props.dots !== false && slideCount() > 1;
  const dotsExtraClass = () =>
    isObject(props.dots) ? (props.dots.class ?? props.dots.className) : undefined;
  const autoplayEnabled = () => Boolean(props.autoplay) && slideCount() > 1;
  const autoplaySpeed = () => Math.max(100, props.autoplaySpeed ?? 3000);
  const showDotDuration = () =>
    isObject(props.autoplay) && Boolean(props.autoplay.dotDuration) && autoplayEnabled();
  const showArrows = () => Boolean(props.arrows) && slideCount() > 1;

  const clearAfterTimer = () => {
    if (afterTimer !== undefined) {
      window.clearTimeout(afterTimer);
      afterTimer = undefined;
    }
  };

  const goTo = (rawTarget: number, dontAnimate = false) => {
    const count = slideCount();
    if (count <= 0) return;
    if (props.waitForAnimate && isAnimating) return;

    const target = infinite()
      ? ((rawTarget % count) + count) % count
      : clamp(rawTarget, 0, count - 1);
    const prev = current();
    if (target === prev && !dontAnimate) return;

    props.beforeChange?.(prev, target);
    setNoAnim(Boolean(dontAnimate));
    setCurrent(target);
    clearAfterTimer();

    if (dontAnimate || speed() === 0 || !isBrowser) {
      isAnimating = false;
      props.afterChange?.(target);
    } else {
      isAnimating = true;
      afterTimer = window.setTimeout(() => {
        isAnimating = false;
        afterTimer = undefined;
        props.afterChange?.(target);
      }, speed());
    }
  };

  const next = () => goTo(current() + 1);
  const prev = () => goTo(current() - 1);

  props.ref?.({
    get nativeElement() {
      return rootEl ?? null;
    },
    goTo,
    next,
    prev,
    autoPlay: (playType) => {
      if (playType === "leave" || playType === "update") setHovered(false);
      else if (playType === "blur") setHovered(true);
    },
  });

  createEffect(
    () => props.slickGoTo,
    (target) => {
      if (target !== undefined) untrack(() => goTo(target, false));
    }
  );

  // Clamp current index when dynamic slide list shrinks
  createEffect(
    () => slideCount(),
    (count) => {
      const keep = new Set<number>();
      for (let i = 0; i < count; i++) keep.add(i);
      for (const k of slideRefs.keys()) {
        if (!keep.has(k)) slideRefs.delete(k);
      }
      if (count > 0 && untrack(current) >= count) {
        setCurrent(count - 1);
      } else if (count === 0 && untrack(current) !== 0) {
        setCurrent(0);
      }
    }
  );

  // Autoplay loop, paused on pointer hover or dragging
  createEffect(
    () => ({
      enabled: autoplayEnabled(),
      paused: hovered() || isDragging(),
      delay: autoplaySpeed(),
      idx: current(),
    }),
    ({ enabled, paused, delay }) => {
      if (!isBrowser || !enabled || paused) return;
      const timer = window.setTimeout(() => {
        goTo(current() + 1);
      }, delay);
      return () => window.clearTimeout(timer);
    }
  );

  const measureActiveHeight = () => {
    if (!untrack(() => Boolean(props.adaptiveHeight))) {
      setActiveHeight(undefined);
      return;
    }
    const el = slideRefs.get(untrack(current));
    setActiveHeight(el ? el.offsetHeight : undefined);
  };

  createEffect(
    () => ({
      adaptive: Boolean(props.adaptiveHeight),
      idx: current(),
      count: slideCount(),
    }),
    ({ adaptive }) => {
      if (!adaptive) {
        setActiveHeight(undefined);
        return;
      }
      measureActiveHeight();
      const el = slideRefs.get(untrack(current));
      if (!el) return;
      return observeResize(el, () => measureActiveHeight());
    }
  );

  // Cancel any in-flight drag if draggable is disabled dynamically
  createEffect(
    () => Boolean(props.draggable),
    (draggable) => {
      if (!draggable && activePointerId !== null) {
        activePointerId = null;
        scheduleDragOffset.cancel();
        setIsDragging(false);
        setDragOffset(0);
      }
    }
  );

  onSettled(() => {
    measureActiveHeight();
    return () => {
      scheduleDragOffset.cancel();
      clearAfterTimer();
      activePointerId = null;
      slideRefs.clear();
      rootEl = undefined;
    };
  });

  const handlePointerDown = (e: PointerEvent) => {
    if (!props.draggable || slideCount() <= 1 || e.button !== 0) return;
    if (isInteractiveTarget(e.target)) return;
    activePointerId = e.pointerId;
    dragStartX = e.clientX;
    scheduleDragOffset.cancel();
    setDragOffset(0);
  };

  const handlePointerMove = (e: PointerEvent) => {
    if (activePointerId === null || e.pointerId !== activePointerId) return;
    const dx = e.clientX - dragStartX;
    if (!isDragging() && Math.abs(dx) > 4) {
      setIsDragging(true);
      try {
        listEl()?.setPointerCapture?.(e.pointerId);
      } catch {
        // Ignore if pointer was already released/canceled
      }
    }
    if (isDragging()) {
      scheduleDragOffset(dx);
    }
  };

  const handlePointerEnd = (e: PointerEvent) => {
    if (activePointerId === null || e.pointerId !== activePointerId) return;
    const wasDragging = isDragging();
    const dx = e.clientX - dragStartX;
    const width = listEl()?.clientWidth ?? 0;
    const threshold = Math.min(80, Math.max(30, width * 0.2));

    scheduleDragOffset.cancel();
    activePointerId = null;
    setIsDragging(false);
    setDragOffset(0);

    if (wasDragging && Math.abs(dx) >= threshold) {
      const goNext = isRtl() ? dx > 0 : dx < 0;
      if (goNext) {
        next();
      } else {
        prev();
      }
    }
  };

  const handleKeyDown = (e: KeyboardEvent) => {
    if (slideCount() <= 1) return;
    const target = e.target as HTMLElement | null;
    if (target && target.closest("input, textarea, select, [contenteditable='true']")) {
      return;
    }
    if (e.key === "ArrowLeft" || (isVerticalDots() && e.key === "ArrowUp")) {
      e.preventDefault();
      if (!isVerticalDots() && isRtl()) next();
      else prev();
    } else if (e.key === "ArrowRight" || (isVerticalDots() && e.key === "ArrowDown")) {
      e.preventDefault();
      if (!isVerticalDots() && isRtl()) prev();
      else next();
    } else if (e.key === "Home") {
      e.preventDefault();
      goTo(0);
    } else if (e.key === "End") {
      e.preventDefault();
      goTo(slideCount() - 1);
    }
  };

  const trackStyle = createMemo<JSX.CSSProperties>(() => {
    if (effect() === "fade") return {};
    const sign = isRtl() ? 1 : -1;
    const base = `${sign * current() * 100}%`;
    const offset = isDragging() ? dragOffset() : 0;
    const transform =
      offset !== 0
        ? `translate3d(calc(${base} + ${offset}px), 0, 0)`
        : `translate3d(${base}, 0, 0)`;
    const transition =
      noAnim() || isDragging() || speed() === 0
        ? "none"
        : `transform ${speed()}ms var(--s-motion-ease-out)`;
    return { transform, transition };
  });

  const listStyle = createMemo<JSX.CSSProperties>(() => {
    if (!props.adaptiveHeight || activeHeight() === undefined) return {};
    return {
      height: `${activeHeight()}px`,
      transition: noAnim() ? "none" : `height ${speed()}ms var(--s-motion-ease-out)`,
    };
  });

  const rootStyle = createMemo<JSX.CSSProperties>(() => ({
    "--s-carousel-dot-duration": `${autoplaySpeed()}ms`,
  }));

  const prevDisabled = () => !infinite() && current() === 0;
  const nextDisabled = () => !infinite() && current() >= slideCount() - 1;

  return (
    <div
      ref={(el) => {
        rootEl = el;
      }}
      id={props.id}
      role="region"
      aria-roledescription="carousel"
      tabindex={0}
      class={semantic.cls(
        "root",
        prefix(),
        `${prefix()}-effect-${effect()}`,
        `${prefix()}-dots-${placement()}`,
        isVerticalDots() && `${prefix()}-vertical`,
        props.draggable && `${prefix()}-draggable`,
        isDragging() && `${prefix()}-dragging`,
        (hovered() || isDragging()) && `${prefix()}-paused`,
        isRtl() && `${prefix()}-rtl`
      )}
      style={semantic.sty("root", rootStyle())}
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      onKeyDown={handleKeyDown}
    >
      <div
        ref={setListEl}
        class={semantic.cls("list", `${prefix()}-list`)}
        style={semantic.sty("list", listStyle())}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerEnd}
        onPointerCancel={handlePointerEnd}
      >
        <div
          class={semantic.cls("track", `${prefix()}-track`)}
          style={semantic.sty("track", trackStyle())}
        >
          <For each={slides()}>
            {(slide, idx) => {
              const isActive = () => idx() === current();
              const slideStyle = (): JSX.CSSProperties | undefined => {
                if (effect() !== "fade") return undefined;
                return {
                  opacity: isActive() ? 1 : 0,
                  "z-index": isActive() ? 1 : 0,
                  "pointer-events": isActive() ? "auto" : "none",
                  transition:
                    noAnim() || speed() === 0
                      ? "none"
                      : `opacity ${speed()}ms var(--s-motion-ease-in-out)`,
                };
              };

              return (
                <div
                  ref={(el) => {
                    slideRefs.set(idx(), el);
                  }}
                  role="group"
                  aria-roledescription="slide"
                  aria-label={`${idx() + 1} of ${slideCount()}`}
                  aria-hidden={!isActive() ? "true" : undefined}
                  inert={!isActive() ? true : undefined}
                  class={semantic.cls(
                    "slide",
                    `${prefix()}-slide`,
                    isActive() && `${prefix()}-slide-active`
                  )}
                  style={semantic.sty("slide", slideStyle())}
                >
                  {slide}
                </div>
              );
            }}
          </For>
        </div>
      </div>

      <Show when={showArrows()}>
        <button
          type="button"
          class={semantic.cls("arrow", `${prefix()}-arrow`, `${prefix()}-prev`)}
          style={semantic.sty("arrow")}
          disabled={prevDisabled()}
          aria-label="Previous slide"
          onClick={() => prev()}
        >
          <Show
            when={props.prevArrow !== undefined}
            fallback={
              isVerticalDots() ? (
                <ChevronUp size={16} />
              ) : isRtl() ? (
                <ChevronRight size={16} />
              ) : (
                <ChevronLeft size={16} />
              )
            }
          >
            {props.prevArrow}
          </Show>
        </button>

        <button
          type="button"
          class={semantic.cls("arrow", `${prefix()}-arrow`, `${prefix()}-next`)}
          style={semantic.sty("arrow")}
          disabled={nextDisabled()}
          aria-label="Next slide"
          onClick={() => next()}
        >
          <Show
            when={props.nextArrow !== undefined}
            fallback={
              isVerticalDots() ? (
                <ChevronDown size={16} />
              ) : isRtl() ? (
                <ChevronLeft size={16} />
              ) : (
                <ChevronRight size={16} />
              )
            }
          >
            {props.nextArrow}
          </Show>
        </button>
      </Show>

      <Show when={showDots()}>
        <ul
          class={semantic.cls(
            "dots",
            `${prefix()}-dots`,
            `${prefix()}-dots-pos-${placement()}`,
            dotsExtraClass()
          )}
          style={semantic.sty("dots")}
        >
          <For each={slides()}>
            {(_, idx) => {
              const isActive = () => idx() === current();
              return (
                <li
                  class={semantic.cls(
                    "dot",
                    `${prefix()}-dot`,
                    isActive() && `${prefix()}-dot-active`
                  )}
                  style={semantic.sty("dot")}
                >
                  <button
                    type="button"
                    aria-label={`Go to slide ${idx() + 1}`}
                    aria-current={isActive() ? "true" : undefined}
                    onClick={() => goTo(idx())}
                  >
                    <Show when={isActive() && showDotDuration()}>
                      <span class={`${prefix()}-dot-progress`} aria-hidden="true" />
                    </Show>
                  </button>
                </li>
              );
            }}
          </For>
        </ul>
      </Show>
    </div>
  );
}

export default Carousel;
