import { createEffect, createSignal, onSettled, Show, untrack } from "solid-js";
import type { JSX } from "@solidjs/web";
import { Portal } from "@solidjs/web";
import {
  clamp,
  cx,
  isNullish,
  isNumber,
  isString,
  prefersReducedMotion,
  resolveSemantic,
} from "_utils/index";
import { useComponentConfig, useConfig } from "_hooks/useConfig";
import { useLocale } from "_hooks/useLocale";
import { getPortalScopeAttrs, mergePortalScopeStyle } from "../config-provider/context";
import type { SpinProps } from "./types";
import "./style/index.less";

const PERCENT_RING_RADIUS = 40;
const PERCENT_RING_CIRCUMFERENCE = 2 * Math.PI * PERCENT_RING_RADIUS;

let globalDefaultIndicator: JSX.Element | undefined;

function SpinComponent(props: SpinProps) {
  const config = useConfig();
  const cfgPart = useComponentConfig("spin");
  const locale = useLocale("Spin");
  const semantic = resolveSemantic(cfgPart, () => props);
  const prefix = () => config().getPrefixCls("spin", props.prefixCls);

  const [active, setActive] = createSignal(
    untrack(() => Boolean(props.spinning ?? true) && !props.delay)
  );
  const [mounted, setMounted] = createSignal(
    untrack(() => Boolean(props.spinning ?? true) && !props.delay)
  );
  const [autoPercent, setAutoPercent] = createSignal(0);
  let rootRef: HTMLDivElement | undefined;
  let unmountTimer: number | undefined;

  const clearUnmountTimer = () => {
    if (unmountTimer !== undefined) {
      window.clearTimeout(unmountTimer);
      unmountTimer = undefined;
    }
  };

  onSettled(() => () => clearUnmountTimer());

  createEffect(
    () => ({ spinning: props.spinning ?? true, delay: props.delay ?? 0 }),
    ({ spinning, delay }) => {
      if (!spinning) {
        setActive(false);
        if (untrack(() => mounted())) {
          clearUnmountTimer();
          if (prefersReducedMotion() || Boolean(rootRef?.closest('[data-motion="off"]'))) {
            setMounted(false);
            return;
          }
          unmountTimer = window.setTimeout(() => {
            unmountTimer = undefined;
            setMounted(false);
          }, 200);
        }
        return;
      }
      clearUnmountTimer();
      if (delay > 0) {
        if (!untrack(() => active())) {
          setMounted(false);
        }
        const timer = window.setTimeout(() => {
          setMounted(true);
          setActive(true);
        }, delay);
        return () => window.clearTimeout(timer);
      }
      setMounted(true);
      setActive(true);
    }
  );

  // Authentic Ant Design 6 percent="auto" smooth asymptotic progress ring
  createEffect(
    () => ({ isAuto: props.percent === "auto", isActive: active() }),
    ({ isAuto, isActive }) => {
      if (!isAuto || !isActive) {
        if (!isActive) setAutoPercent(0);
        return;
      }
      setAutoPercent(0);
      const timer = window.setInterval(() => {
        setAutoPercent((prev) => {
          if (prev >= 99) return 99;
          const rest = 100 - prev;
          return Math.min(99, prev + Math.max(1, rest * 0.14));
        });
      }, 200);
      return () => window.clearInterval(timer);
    }
  );

  const size = () => {
    const s = props.size;
    if (s === "small" || s === "large") return s;
    return "default";
  };
  const description = () => props.description ?? props.tip;
  const hasChildren = () => !isNullish(props.children) && props.children !== "";

  const displayPercent = () => {
    if (props.percent === "auto") return autoPercent();
    if (isNumber(props.percent)) return clamp(props.percent, 0, 100);
    return undefined;
  };

  const indicatorSize = () => (size() === "small" ? 14 : size() === "large" ? 32 : 20);

  const effectiveIndicator = () =>
    props.indicator !== undefined
      ? props.indicator
      : cfgPart()?.indicator !== undefined
        ? cfgPart()?.indicator
        : globalDefaultIndicator;

  const renderIndicator = () => (
    <Show when={effectiveIndicator() === undefined} fallback={effectiveIndicator()}>
      <Show
        when={displayPercent() !== undefined}
        fallback={
          // Iconic Ant Design 6 4-dot rotating pulsing indicator!
          <span
            class={semantic.cls("dot", `${prefix()}-dot`, `${prefix()}-dot-spin`)}
            style={semantic.sty("dot")}
            aria-hidden="true"
          >
            <i class={`${prefix()}-dot-item`} />
            <i class={`${prefix()}-dot-item`} />
            <i class={`${prefix()}-dot-item`} />
            <i class={`${prefix()}-dot-item`} />
          </span>
        }
      >
        <svg
          class={semantic.cls("dot", `${prefix()}-percent-svg`)}
          style={semantic.sty("dot")}
          width={indicatorSize()}
          height={indicatorSize()}
          viewBox="0 0 100 100"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(displayPercent() ?? 0)}
        >
          <circle
            cx="50"
            cy="50"
            r={PERCENT_RING_RADIUS}
            fill="none"
            stroke={
              props.fullscreen ? "rgba(255, 255, 255, 0.25)" : "var(--s-color-fill-secondary)"
            }
            stroke-width="20"
          />
          <circle
            cx="50"
            cy="50"
            r={PERCENT_RING_RADIUS}
            fill="none"
            stroke="currentColor"
            stroke-width="20"
            stroke-linecap="round"
            stroke-opacity={(displayPercent() ?? 0) > 0 ? 1 : 0}
            stroke-dasharray={String(PERCENT_RING_CIRCUMFERENCE)}
            stroke-dashoffset={
              PERCENT_RING_CIRCUMFERENCE -
              ((displayPercent() ?? 0) / 100) * PERCENT_RING_CIRCUMFERENCE
            }
          />
        </svg>
      </Show>
    </Show>
  );

  const spinElement = () => {
    const baseStyle = { ...semantic.sty("root"), ...semantic.sty("mask") };
    return (
      <div
        ref={(el) => {
          rootRef = el;
          props.ref?.({ nativeElement: el });
        }}
        {...(props.fullscreen ? getPortalScopeAttrs(config()) : {})}
        class={cx(
          semantic.cls(
            "root",
            prefix(),
            `${prefix()}-${size()}`,
            active() && `${prefix()}-spinning`,
            props.fullscreen && `${prefix()}-fullscreen`,
            config().direction === "rtl" && `${prefix()}-rtl`
          ),
          semantic.cls("mask")
        )}
        style={props.fullscreen ? mergePortalScopeStyle(config(), baseStyle) : baseStyle}
        role="status"
        aria-live="polite"
        aria-busy={active() ? "true" : "false"}
        aria-label={isString(description()) ? (description() as string) : locale().loading}
      >
        <div
          class={cx(semantic.cls("section", `${prefix()}-section`))}
          style={semantic.sty("section")}
        >
          <span
            class={semantic.cls("indicator", `${prefix()}-indicator`)}
            style={semantic.sty("indicator")}
          >
            <span class={`${prefix()}-dot-holder`}>{renderIndicator()}</span>
          </span>
          <Show when={description() !== undefined}>
            <div
              class={cx(
                semantic.cls("tip", `${prefix()}-description`, `${prefix()}-text`),
                semantic.cls("description")
              )}
              style={{ ...semantic.sty("tip"), ...semantic.sty("description") }}
            >
              {description()}
            </div>
          </Show>
        </div>
      </div>
    );
  };

  return (
    <Show
      when={!props.fullscreen}
      fallback={
        <Show when={mounted()}>
          <Portal>{spinElement()}</Portal>
        </Show>
      }
    >
      <Show when={hasChildren()} fallback={<Show when={mounted()}>{spinElement()}</Show>}>
        <div
          class={semantic.cls("wrapper", `${prefix()}-nested-loading`, props.wrapperClassName)}
          style={semantic.sty("wrapper")}
        >
          <Show when={mounted()}>
            <div class={cx(`${prefix()}-overlay`, active() && `${prefix()}-overlay-active`)}>
              {spinElement()}
            </div>
          </Show>
          <div
            class={semantic.cls(
              "container",
              `${prefix()}-container`,
              active() && `${prefix()}-blur`
            )}
            style={semantic.sty("container")}
            inert={active() || undefined}
          >
            {props.children}
          </div>
        </div>
      </Show>
    </Show>
  );
}

export const Spin = Object.assign(SpinComponent, {
  setDefaultIndicator(indicator: JSX.Element | undefined) {
    globalDefaultIndicator = indicator;
  },
});

export default Spin;
