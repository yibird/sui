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
  observeDocumentEvent,
  prefersReducedMotion,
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

function measureSlideContentHeight(el: HTMLDivElement): number {
  if (el.childElementCount === 1) {
    const childH = (el.firstElementChild as HTMLElement).getBoundingClientRect().height;
    if (childH > 0) return childH;
  }
  if (typeof document !== "undefined" && document.createRange) {
    const range = document.createRange();
    range.selectNodeContents(el);
    const rect = range.getBoundingClientRect();
    if (rect.height > 0) return rect.height;
  }
  return el.scrollHeight;
}

export function Carousel(props: CarouselProps) {
  const config = useConfig();
  const cfgPart = useComponentConfig("carousel");
  const semantic = resolveSemantic(cfgPart, () => props);
  const prefix = () => config().getPrefixCls("carousel", props.prefixCls);
  const isZh = () => config().locale?.locale?.toLowerCase().startsWith("zh") ?? false;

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
  const [focused, setFocused] = createSignal(false);
  const [docHidden, setDocHidden] = createSignal(
    untrack(() => (isBrowser ? Boolean(document.hidden) : false))
  );
  const [reducedMotion, setReducedMotion] = createSignal(untrack(() => prefersReducedMotion()));
  const [isDragging, setIsDragging] = createSignal(false);
  const [dragOffset, setDragOffset] = createSignal(0);
  const scheduleDragOffset = useRafFn(setDragOffset, { leading: true });
  const [listEl, setListEl] = createSignal<HTMLDivElement | null>(null);
  const [activeHeight, setActiveHeight] = createSignal<number | undefined>(undefined);
  const [mounted, setMounted] = createSignal(false);

  let rootRef: HTMLDivElement | undefined;
  const slideRefs = new Map<number, HTMLDivElement>();
  let isAnimating = false;
  let afterTimer: number | undefined;
  let activePointerId: number | null = null;
  let dragStartPos = 0;

  const effect = () => props.effect ?? "scrollx";
  const speed = () => Math.max(0, props.speed ?? 500);
  const infinite = () => props.infinite !== false;
  const placement = () => normalizeDotPlacement(props.dotPlacement, props.dotPosition);
  const isVerticalDots = () => props.vertical ?? (placement() === "start" || placement() === "end");
  const isRtl = () => Boolean(props.rtl ?? config().direction === "rtl");
  const motionOff = () => {
    mounted();
    return (
      reducedMotion() ||
      config().theme?.token?.motion === false ||
      Boolean(rootRef?.closest('[data-motion="off"]'))
    );
  };
  const showDots = () => props.dots !== false && slideCount() > 1;
  const dotsExtraClass = () =>
    isObject(props.dots) ? (props.dots.class ?? props.dots.className) : undefined;
  const autoplayEnabled = () => Boolean(props.autoplay) && slideCount() > 1 && !reducedMotion();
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

    if (dontAnimate || motionOff() || speed() === 0 || !isBrowser) {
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
      return rootRef ?? null;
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

  // Autoplay loop, paused on pointer hover, focus, hidden tab, or dragging
  createEffect(
    () => ({
      enabled: autoplayEnabled(),
      paused: hovered() || focused() || docHidden() || isDragging(),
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
    const adaptive = untrack(() => Boolean(props.adaptiveHeight));
    const verticalTrack = untrack(() => isVerticalDots() && effect() !== "fade");
    if (!adaptive && !verticalTrack) {
      setActiveHeight(undefined);
      return;
    }
    if (adaptive) {
      const el = slideRefs.get(untrack(current));
      const h = el ? (verticalTrack ? measureSlideContentHeight(el) : el.offsetHeight) : 0;
      setActiveHeight(h > 0 ? Math.ceil(h) : undefined);
      return;
    }
    let maxH = 0;
    for (const el of slideRefs.values()) {
      const h = measureSlideContentHeight(el);
      if (h > maxH) maxH = h;
    }
    setActiveHeight(maxH > 0 ? Math.ceil(maxH) : undefined);
  };

  createEffect(
    () => ({
      adaptive: Boolean(props.adaptiveHeight),
      verticalTrack: isVerticalDots() && effect() !== "fade",
      idx: current(),
      count: slideCount(),
    }),
    ({ adaptive, verticalTrack }) => {
      if (!adaptive && !verticalTrack) {
        setActiveHeight(undefined);
        return;
      }
      measureActiveHeight();
      if (adaptive) {
        const el = slideRefs.get(untrack(current));
        if (!el) return;
        return observeResize(el, () => measureActiveHeight());
      }
      const unsubs = Array.from(slideRefs.values(), (el) =>
        observeResize(el, () => measureActiveHeight())
      );
      return () => {
        for (const unsub of unsubs) unsub();
      };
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

  const onMotionChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);

  onSettled(() => {
    setMounted(true);
    measureActiveHeight();
    const unsubVis = isBrowser
      ? observeDocumentEvent("visibilitychange", () => setDocHidden(Boolean(document.hidden)))
      : undefined;
    let mql: MediaQueryList | undefined;
    if (isBrowser && window.matchMedia) {
      mql = window.matchMedia("(prefers-reduced-motion: reduce)");
      setReducedMotion(Boolean(mql.matches));
      mql.addEventListener?.("change", onMotionChange);
    }
    return () => {
      unsubVis?.();
      mql?.removeEventListener?.("change", onMotionChange);
      scheduleDragOffset.cancel();
      clearAfterTimer();
      activePointerId = null;
      slideRefs.clear();
      rootRef = undefined;
    };
  });

  const handlePointerDown = (e: PointerEvent) => {
    if (!props.draggable || slideCount() <= 1 || e.button !== 0) return;
    if (isInteractiveTarget(e.target)) return;
    activePointerId = e.pointerId;
    dragStartPos = isVerticalDots() ? e.clientY : e.clientX;
    scheduleDragOffset.cancel();
    setDragOffset(0);
  };

  const handlePointerMove = (e: PointerEvent) => {
    if (activePointerId === null || e.pointerId !== activePointerId) return;
    const delta = (isVerticalDots() ? e.clientY : e.clientX) - dragStartPos;
    if (!isDragging() && Math.abs(delta) > 4) {
      setIsDragging(true);
      try {
        listEl()?.setPointerCapture?.(e.pointerId);
      } catch {
        // Ignore if pointer was already released/canceled
      }
    }
    if (isDragging()) {
      scheduleDragOffset(delta);
    }
  };

  const handlePointerEnd = (e: PointerEvent) => {
    if (activePointerId === null || e.pointerId !== activePointerId) return;
    const wasDragging = isDragging();
    const isVert = isVerticalDots();
    const delta = (isVert ? e.clientY : e.clientX) - dragStartPos;
    const size = (isVert ? listEl()?.clientHeight : listEl()?.clientWidth) ?? 0;
    const threshold = Math.min(80, Math.max(30, size * 0.2));

    scheduleDragOffset.cancel();
    activePointerId = null;
    setIsDragging(false);
    setDragOffset(0);

    if (wasDragging && Math.abs(delta) >= threshold) {
      const goNext = !isVert && isRtl() ? delta > 0 : delta < 0;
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
    const isVert = isVerticalDots();
    const sign = !isVert && isRtl() ? 1 : -1;
    const base = `${sign * current() * 100}%`;
    const offset = isDragging() ? dragOffset() : 0;
    const transform = isVert
      ? offset !== 0
        ? `translate3d(0, calc(${base} + ${offset}px), 0)`
        : `translate3d(0, ${base}, 0)`
      : offset !== 0
        ? `translate3d(calc(${base} + ${offset}px), 0, 0)`
        : `translate3d(${base}, 0, 0)`;
    const transition =
      noAnim() || motionOff() || isDragging() || speed() === 0
        ? "none"
        : `transform ${speed()}ms var(--s-motion-ease-out)`;
    return { transform, transition };
  });

  const listStyle = createMemo<JSX.CSSProperties>(() => {
    const h = activeHeight();
    const useVerticalHeight = isVerticalDots() && effect() !== "fade";
    if ((!props.adaptiveHeight && !useVerticalHeight) || h === undefined) return {};
    return {
      height: `${h}px`,
      transition:
        !props.adaptiveHeight || noAnim() || motionOff() || speed() === 0
          ? "none"
          : `height ${speed()}ms var(--s-motion-ease-out)`,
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
        rootRef = el;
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
        (hovered() || focused() || docHidden() || isDragging()) && `${prefix()}-paused`,
        isRtl() && `${prefix()}-rtl`
      )}
      style={semantic.sty("root", rootStyle())}
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      onFocusIn={() => setFocused(true)}
      onFocusOut={(e) => {
        const nextTarget = e.relatedTarget as Node | null;
        if (!nextTarget || !e.currentTarget.contains(nextTarget)) {
          setFocused(false);
        }
      }}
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
                    noAnim() || motionOff() || speed() === 0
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
          aria-label={isZh() ? "上一张幻灯片" : "Previous slide"}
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
          aria-label={isZh() ? "下一张幻灯片" : "Next slide"}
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
