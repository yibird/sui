import { createEffect, createSignal, Show, untrack, type ParentProps } from "solid-js";
import { Portal, type JSX } from "@solidjs/web";
import { resolveSemantic, type SemanticProps } from "_utils/index";
import { useComponentConfig, useConfig } from "_hooks/useConfig";
import { useLocale } from "_hooks/useLocale";
import "./style/index.less";

export type SpinSlots = "root" | "wrapper" | "indicator" | "dot" | "tip" | "container";

export interface SpinProps extends ParentProps, SemanticProps<SpinSlots> {
  prefixCls?: string;
  spinning?: boolean;
  size?: "small" | "default" | "large";
  tip?: JSX.Element;
  delay?: number;
  indicator?: JSX.Element;
  fullscreen?: boolean;
  percent?: number | "auto";
}

export function Spin(props: SpinProps) {
  const config = useConfig();
  const cfgPart = useComponentConfig("spin");
  const locale = useLocale("Spin");
  const semantic = resolveSemantic(cfgPart, () => props);
  const prefix = () => config().getPrefixCls("spin", props.prefixCls);

  const [active, setActive] = createSignal(
    untrack(() => Boolean(props.spinning ?? true) && !props.delay)
  );
  const [autoPercent, setAutoPercent] = createSignal(0);

  createEffect(
    () => ({ spinning: props.spinning ?? true, delay: props.delay ?? 0 }),
    ({ spinning, delay }) => {
      if (!spinning) {
        setActive(false);
        return;
      }
      if (delay > 0) {
        const timer = window.setTimeout(() => setActive(true), delay);
        return () => window.clearTimeout(timer);
      }
      setActive(true);
    }
  );

  // Authentic Ant Design 5 percent="auto" smooth asymptotic progress ring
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

  const size = () => props.size ?? "default";
  const hasChildren = () =>
    props.children !== undefined && props.children !== null && props.children !== "";

  const displayPercent = () => {
    if (props.percent === "auto") return autoPercent();
    if (typeof props.percent === "number") return Math.min(100, Math.max(0, props.percent));
    return undefined;
  };

  const indicatorSize = () => (size() === "small" ? 14 : size() === "large" ? 32 : 20);

  const renderIndicator = () => (
    <Show when={props.indicator === undefined} fallback={props.indicator}>
      <Show
        when={displayPercent() !== undefined}
        fallback={
          // Iconic Ant Design 5 4-dot rotating pulsing indicator!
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
          width={indicatorSize() + 4}
          height={indicatorSize() + 4}
          viewBox="0 0 100 100"
          aria-hidden="true"
        >
          <circle
            cx="50"
            cy="50"
            r="42"
            fill="none"
            stroke="var(--sui-color-fill-secondary)"
            stroke-width="10"
          />
          <circle
            cx="50"
            cy="50"
            r="42"
            fill="none"
            stroke="currentColor"
            stroke-width="10"
            stroke-linecap="round"
            stroke-dasharray="263.89"
            stroke-dashoffset={263.89 - ((displayPercent() ?? 0) / 100) * 263.89}
          />
        </svg>
      </Show>
    </Show>
  );

  const spinElement = () => (
    <div
      class={semantic.cls(
        "root",
        prefix(),
        `${prefix()}-${size()}`,
        active() && `${prefix()}-spinning`,
        props.fullscreen && `${prefix()}-fullscreen`
      )}
      style={semantic.sty("root")}
      role="status"
      aria-live="polite"
      aria-label={typeof props.tip === "string" ? props.tip : locale().loading}
    >
      <span
        class={semantic.cls("indicator", `${prefix()}-indicator`)}
        style={semantic.sty("indicator")}
      >
        {renderIndicator()}
      </span>
      <Show when={props.tip !== undefined}>
        <div class={semantic.cls("tip", `${prefix()}-text`)} style={semantic.sty("tip")}>
          {props.tip}
        </div>
      </Show>
    </div>
  );

  return (
    <Show
      when={!props.fullscreen}
      fallback={
        <Show when={active()}>
          <Portal>{spinElement()}</Portal>
        </Show>
      }
    >
      <Show when={hasChildren()} fallback={<Show when={active()}>{spinElement()}</Show>}>
        <div
          class={semantic.cls("wrapper", `${prefix()}-nested-loading`)}
          style={semantic.sty("wrapper")}
        >
          <Show when={active()}>
            <div class={`${prefix()}-overlay`}>{spinElement()}</div>
          </Show>
          <div
            class={semantic.cls(
              "container",
              `${prefix()}-container`,
              active() && `${prefix()}-blur`
            )}
            style={semantic.sty("container")}
          >
            {props.children}
          </div>
        </div>
      </Show>
    </Show>
  );
}

export default Spin;
