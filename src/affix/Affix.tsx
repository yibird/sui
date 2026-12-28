import { createEffect, createSignal, onSettled } from "solid-js";
import type { JSX } from "@solidjs/web";
import { cx, isBrowser, resolveSemantic } from "_utils/index";
import { useComponentConfig, useConfig } from "_hooks/useConfig";
import { observeResize } from "_hooks/useResizeObserver";
import type { AffixProps } from "./types";
import "./style/index.less";

function getTargetRect(target: HTMLElement | Window): { top: number; bottom: number } {
  if (target === window) {
    return { top: 0, bottom: window.innerHeight };
  }
  const rect = (target as HTMLElement).getBoundingClientRect();
  return { top: rect.top, bottom: rect.bottom };
}

export function Affix(props: AffixProps) {
  const config = useConfig();
  const cfgPart = useComponentConfig("affix");
  const semantic = resolveSemantic(cfgPart, () => props);
  const prefix = () => config().getPrefixCls("affix", props.prefixCls);

  const [affixed, setAffixed] = createSignal(false);
  const [affixStyle, setAffixStyle] = createSignal<JSX.CSSProperties | undefined>(undefined);
  const [placeholderStyle, setPlaceholderStyle] = createSignal<JSX.CSSProperties | undefined>(
    undefined
  );

  let placeholderRef: HTMLDivElement | undefined;
  let fixedRef: HTMLDivElement | undefined;
  let rafId = 0;

  const getOffsetTop = () => {
    if (props.offsetBottom === undefined && props.offsetTop === undefined) {
      return 0;
    }
    return props.offsetTop;
  };

  const getTargetNode = (): HTMLElement | Window | null => {
    if (!isBrowser) return null;
    if (props.target) return props.target();
    if (config().getTargetContainer) return config().getTargetContainer!();
    return window;
  };

  const updatePosition = () => {
    if (!isBrowser || !placeholderRef) return;
    const targetNode = getTargetNode();
    if (!targetNode) return;

    const placeholderRect = placeholderRef.getBoundingClientRect();
    const targetRect = getTargetRect(targetNode);
    const offsetTop = getOffsetTop();
    const offsetBottom = props.offsetBottom;

    // Skip when element is not laid out (e.g. display: none)
    if (
      placeholderRect.width === 0 &&
      placeholderRect.height === 0 &&
      placeholderRect.top === 0 &&
      placeholderRect.left === 0
    ) {
      if (affixed()) {
        setAffixed(false);
        setAffixStyle(undefined);
        setPlaceholderStyle(undefined);
        props.onChange?.(false);
      }
      return;
    }

    const prevAffixed = affixed();
    let nextAffixed = false;
    let nextAffixStyle: JSX.CSSProperties | undefined;
    let nextPlaceholderStyle: JSX.CSSProperties | undefined;

    if (offsetTop !== undefined) {
      const fixedTop = targetRect.top + offsetTop;
      if (placeholderRect.top <= fixedTop) {
        nextAffixed = true;
        nextAffixStyle = {
          position: "fixed",
          top: `${fixedTop}px`,
          left: `${placeholderRect.left}px`,
          width: `${placeholderRect.width}px`,
          height: `${placeholderRect.height}px`,
        };
        nextPlaceholderStyle = {
          width: `${placeholderRect.width}px`,
          height: `${placeholderRect.height}px`,
        };
      }
    } else if (offsetBottom !== undefined) {
      const fixedBottom = window.innerHeight - targetRect.bottom + offsetBottom;
      const targetVisible =
        targetNode === window ||
        (targetRect.bottom > 0 && targetRect.top < window.innerHeight && fixedBottom >= 0);
      if (targetVisible && targetRect.bottom - offsetBottom <= placeholderRect.bottom) {
        nextAffixed = true;
        nextAffixStyle = {
          position: "fixed",
          bottom: `${fixedBottom}px`,
          left: `${placeholderRect.left}px`,
          width: `${placeholderRect.width}px`,
          height: `${placeholderRect.height}px`,
        };
        nextPlaceholderStyle = {
          width: `${placeholderRect.width}px`,
          height: `${placeholderRect.height}px`,
        };
      }
    }

    setAffixed(nextAffixed);
    setAffixStyle(nextAffixStyle);
    setPlaceholderStyle(nextPlaceholderStyle);

    if (prevAffixed !== nextAffixed) {
      props.onChange?.(nextAffixed);
    }
  };

  const scheduleUpdate = () => {
    if (!isBrowser || rafId) return;
    rafId = requestAnimationFrame(() => {
      rafId = 0;
      updatePosition();
    });
  };

  const cancelScheduled = () => {
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
  };

  createEffect(
    () =>
      props.target
        ? props.target()
        : (config().getTargetContainer?.() ?? (isBrowser ? window : null)),
    (target) => {
      if (!isBrowser || !target) return;

      const onEvent = () => scheduleUpdate();
      target.addEventListener("scroll", onEvent, { passive: true });
      if (target !== window) {
        window.addEventListener("scroll", onEvent, { passive: true });
      }
      window.addEventListener("resize", onEvent, { passive: true });

      const unsubFixed = fixedRef ? observeResize(fixedRef, () => scheduleUpdate()) : undefined;
      const unsubPlaceholder = placeholderRef
        ? observeResize(placeholderRef, () => scheduleUpdate())
        : undefined;

      scheduleUpdate();

      return () => {
        cancelScheduled();
        target.removeEventListener("scroll", onEvent);
        if (target !== window) {
          window.removeEventListener("scroll", onEvent);
        }
        window.removeEventListener("resize", onEvent);
        unsubFixed?.();
        unsubPlaceholder?.();
      };
    }
  );

  createEffect(
    () => ({ offsetTop: props.offsetTop, offsetBottom: props.offsetBottom }),
    () => {
      scheduleUpdate();
    }
  );

  onSettled(() => {
    props.ref?.({ updatePosition });
    updatePosition();
    return () => cancelScheduled();
  });

  return (
    <div
      ref={placeholderRef}
      class={semantic.cls("root")}
      style={semantic.sty("root", placeholderStyle())}
    >
      <div ref={fixedRef} class={cx(affixed() && prefix())} style={affixStyle()}>
        {props.children}
      </div>
    </div>
  );
}

export default Affix;
