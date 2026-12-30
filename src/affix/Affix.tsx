import { createEffect, createSignal, onSettled, untrack } from "solid-js";
import type { JSX } from "@solidjs/web";
import {
  cx,
  isBrowser,
  observeWindowEvent,
  resolveSemantic,
  shallowEqualStyle,
} from "_utils/index";
import { useComponentConfig, useConfig } from "_hooks/useConfig";
import { useRafFn } from "_hooks/useRafFn";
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
      const targetVisible =
        targetNode === window ||
        (targetRect.bottom > 0 && targetRect.top < window.innerHeight && fixedTop >= 0);
      if (targetVisible && placeholderRect.top <= fixedTop) {
        nextAffixed = true;
        nextAffixStyle = {
          position: "fixed",
          top: `${fixedTop}px`,
          left: `${placeholderRect.left}px`,
          width: `${placeholderRect.width}px`,
          height: `${placeholderRect.height}px`,
        };
        nextPlaceholderStyle = {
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
          height: `${placeholderRect.height}px`,
        };
      }
    }

    setAffixed(nextAffixed);
    if (!shallowEqualStyle(untrack(affixStyle), nextAffixStyle)) {
      setAffixStyle(nextAffixStyle);
    }
    if (!shallowEqualStyle(untrack(placeholderStyle), nextPlaceholderStyle)) {
      setPlaceholderStyle(nextPlaceholderStyle);
    }

    if (prevAffixed !== nextAffixed) {
      props.onChange?.(nextAffixed);
    }
  };

  const scheduleUpdate = useRafFn(updatePosition);

  createEffect(
    () =>
      props.target
        ? props.target()
        : (config().getTargetContainer?.() ?? (isBrowser ? window : null)),
    (target) => {
      if (!isBrowser || !target) return;

      const onEvent = () => scheduleUpdate();
      let unsubWinScroll: (() => void) | undefined;
      if (target === window) {
        unsubWinScroll = observeWindowEvent("scroll", onEvent, { passive: true });
      } else {
        target.addEventListener("scroll", onEvent, { passive: true });
        unsubWinScroll = observeWindowEvent("scroll", onEvent, { passive: true });
      }
      const unsubWinResize = observeWindowEvent("resize", onEvent, { passive: true });

      const unsubFixed = fixedRef ? observeResize(fixedRef, () => scheduleUpdate()) : undefined;
      const unsubPlaceholder = placeholderRef
        ? observeResize(placeholderRef, () => scheduleUpdate())
        : undefined;

      scheduleUpdate();

      return () => {
        scheduleUpdate.cancel();
        if (target !== window) {
          target.removeEventListener("scroll", onEvent);
        }
        unsubWinScroll?.();
        unsubWinResize();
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
