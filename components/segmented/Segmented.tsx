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
import type { JSX } from "@solidjs/web";
import { isBrowser, resolveSemantic, type SemanticProps } from "_utils/index";
import { useComponentConfig, useConfig } from "_hooks/useConfig";
import { useControlledState } from "_hooks/useControlledState";
import { useResizeObserver } from "_hooks/useResizeObserver";
import { useResolvedDarkFromTheme } from "_hooks/useTheme";
import { normalizeSize, type SizeType } from "../config-provider/context";
import { Tooltip, type TooltipProps } from "../tooltip/Tooltip";
import "./style/index.less";

export type SegmentedSlots = "root" | "group" | "thumb" | "item" | "icon" | "label";
export type SegmentedValue = string | number;
export type SegmentedOrientation = "horizontal" | "vertical";

export interface SegmentedLabeledOption<T extends SegmentedValue = SegmentedValue> {
  label?: JSX.Element;
  value: T;
  icon?: JSX.Element;
  disabled?: boolean;
  class?: string;
  title?: string;
  tooltip?: JSX.Element | Omit<TooltipProps, "children">;
}

export type SegmentedOption<T extends SegmentedValue = SegmentedValue> =
  | T
  | SegmentedLabeledOption<T>;

export interface SegmentedProps<
  T extends SegmentedValue = SegmentedValue,
> extends SemanticProps<SegmentedSlots> {
  options: SegmentedOption<T>[];
  value?: T;
  defaultValue?: T;
  onChange?: (value: T) => void;
  block?: boolean;
  disabled?: boolean;
  size?: SizeType;
  vertical?: boolean;
  orientation?: SegmentedOrientation;
  shape?: "default" | "round";
  name?: string;
}

function normalizeOption<T extends SegmentedValue>(
  opt: SegmentedOption<T>
): SegmentedLabeledOption<T> {
  if (typeof opt === "object" && opt !== null && "value" in opt) {
    return opt;
  }
  return { label: String(opt), value: opt };
}

function resolveOptionTooltip(
  tooltip: SegmentedLabeledOption["tooltip"]
): Omit<TooltipProps, "children"> | undefined {
  if (tooltip === undefined || tooltip === null || tooltip === false || tooltip === "") {
    return undefined;
  }
  if (
    typeof tooltip === "object" &&
    !(typeof Node !== "undefined" && tooltip instanceof Node) &&
    !Array.isArray(tooltip) &&
    "title" in tooltip
  ) {
    return tooltip as Omit<TooltipProps, "children">;
  }
  return { title: tooltip as JSX.Element };
}

export function Segmented<T extends SegmentedValue = SegmentedValue>(props: SegmentedProps<T>) {
  const config = useConfig();
  const cfgPart = useComponentConfig("segmented");
  const isDark = useResolvedDarkFromTheme(() => config().theme);
  const semantic = resolveSemantic(cfgPart, () => props);
  const prefix = () => config().getPrefixCls("segmented");
  const autoName = createUniqueId();
  const radioName = () => props.name ?? autoName;

  const normalizedOptions = createMemo(() => props.options.map(normalizeOption));

  const [activeValue, setActiveValue] = useControlledState<T>({
    value: () => props.value,
    defaultValue: untrack(() => (props.defaultValue ?? normalizedOptions()[0]?.value) as T),
    onChange: (next) => props.onChange?.(next),
  });

  const [groupEl, setGroupEl] = createSignal<HTMLDivElement | null>(null);
  const [thumbRect, setThumbRect] = createSignal<{
    x: number;
    y: number;
    width: number;
    height: number;
    ready: boolean;
    animate: boolean;
  }>({ x: 0, y: 0, width: 0, height: 0, ready: false, animate: false });

  const itemRefs = new Map<SegmentedValue, HTMLLabelElement>();
  let hasMeasuredThumb = false;

  const updateThumb = (val?: T) => {
    const targetVal = val !== undefined ? val : untrack(() => activeValue());
    const itemEl = itemRefs.get(targetVal);
    if (!itemEl) {
      hasMeasuredThumb = false;
      setThumbRect((prev) => ({ ...prev, ready: false, animate: false }));
      return;
    }
    const x = itemEl.offsetLeft;
    const y = itemEl.offsetTop;
    const width = itemEl.offsetWidth;
    const height = itemEl.offsetHeight;
    const prev = untrack(() => thumbRect());
    const hasSize = width > 0 && height > 0;
    const sameRect =
      prev.ready === hasSize &&
      prev.x === x &&
      prev.y === y &&
      prev.width === width &&
      prev.height === height;
    const shouldAnimate = hasMeasuredThumb && hasSize;
    if (sameRect && prev.animate === shouldAnimate) return;

    if (hasSize) {
      hasMeasuredThumb = true;
    }
    setThumbRect({
      x,
      y,
      width,
      height,
      ready: hasSize,
      animate: shouldAnimate,
    });
  };

  const isVertical = () =>
    props.orientation === "vertical" ||
    (props.orientation === undefined && Boolean(props.vertical));
  const resolvedSize = () => normalizeSize(props.size ?? config().componentSize);
  const resolvedDisabled = () => Boolean(props.disabled ?? config().componentDisabled);

  createEffect(
    () => ({
      val: activeValue(),
      opts: normalizedOptions()
        .map((o) => `${String(o.value)}:${typeof o.label === "string" ? o.label : ""}`)
        .join("|"),
      vertical: isVertical(),
      size: resolvedSize(),
      block: props.block,
      shape: props.shape,
      dir: config().direction,
    }),
    ({ val }) => {
      updateThumb(val);
      const raf = requestAnimationFrame(() => updateThumb(val));
      return () => cancelAnimationFrame(raf);
    }
  );

  onSettled(() => updateThumb());
  useResizeObserver(groupEl, () => updateThumb());

  // Observe every option element so embedded Segmented thumbs re-measure when items or ancestors resize
  createEffect(
    () => ({
      group: groupEl(),
      optKeys: normalizedOptions()
        .map((o) => String(o.value))
        .join("|"),
    }),
    ({ group }) => {
      if (!isBrowser || !group || typeof ResizeObserver === "undefined") return;
      const observer = new ResizeObserver(() => updateThumb());
      observer.observe(group);
      for (const el of itemRefs.values()) {
        observer.observe(el);
      }
      return () => observer.disconnect();
    }
  );

  const moveSelection = (dir: 1 | -1) => {
    const list = normalizedOptions();
    const curIdx = list.findIndex((o) => o.value === activeValue());
    for (let step = 1; step <= list.length; step++) {
      const idx = (curIdx + dir * step + list.length) % list.length;
      const opt = list[idx];
      if (opt && !opt.disabled && !resolvedDisabled()) {
        setActiveValue(opt.value);
        itemRefs.get(opt.value)?.querySelector("input")?.focus();
        break;
      }
    }
  };

  const thumbStyle = createMemo<JSX.CSSProperties>(() => {
    const r = thumbRect();
    if (!r.ready) return { opacity: 0, transition: "none" };
    return {
      opacity: 1,
      width: `${r.width}px`,
      height: `${r.height}px`,
      transform: `translate(${r.x}px, ${r.y}px)`,
      transition: r.animate ? undefined : "none",
    };
  });

  createEffect(
    () => normalizedOptions().map((o) => o.value),
    (vals) => {
      const keep = new Set<SegmentedValue>(vals);
      for (const k of itemRefs.keys()) {
        if (!keep.has(k)) itemRefs.delete(k);
      }
    }
  );

  onSettled(() => () => itemRefs.clear());

  return (
    <div
      class={semantic.cls(
        "root",
        prefix(),
        `${prefix()}-${resolvedSize()}`,
        props.block && `${prefix()}-block`,
        isVertical() && `${prefix()}-vertical`,
        props.shape === "round" && `${prefix()}-round`,
        isDark() && `${prefix()}-dark`,
        resolvedDisabled() && `${prefix()}-disabled`
      )}
      style={semantic.sty("root")}
    >
      <div
        ref={setGroupEl}
        class={semantic.cls("group", `${prefix()}-group`)}
        style={semantic.sty("group")}
        role="radiogroup"
        aria-orientation={isVertical() ? "vertical" : "horizontal"}
      >
        <div
          class={semantic.cls("thumb", `${prefix()}-thumb`)}
          style={semantic.sty("thumb", thumbStyle())}
          aria-hidden="true"
        />
        <For each={normalizedOptions()} keyed={(opt) => opt.value}>
          {(opt) => {
            const isSelected = () => opt().value === activeValue();
            const isDisabled = () => Boolean(resolvedDisabled() || opt().disabled);
            const tooltipProps = () => resolveOptionTooltip(opt().tooltip);

            const renderItem = () => (
              <label
                ref={(el) => {
                  itemRefs.set(opt().value, el);
                }}
                title={opt().title}
                class={semantic.cls(
                  "item",
                  `${prefix()}-item`,
                  isSelected() && `${prefix()}-item-selected`,
                  isDisabled() && `${prefix()}-item-disabled`,
                  opt().class
                )}
                style={semantic.sty("item")}
                onKeyDown={(e) => {
                  if (isVertical()) {
                    if (e.key === "ArrowDown") {
                      e.preventDefault();
                      moveSelection(1);
                    } else if (e.key === "ArrowUp") {
                      e.preventDefault();
                      moveSelection(-1);
                    }
                  } else {
                    const isRtl = config().direction === "rtl";
                    if (e.key === "ArrowRight") {
                      e.preventDefault();
                      moveSelection(isRtl ? -1 : 1);
                    } else if (e.key === "ArrowLeft") {
                      e.preventDefault();
                      moveSelection(isRtl ? 1 : -1);
                    }
                  }
                }}
              >
                <input
                  type="radio"
                  class={`${prefix()}-item-input`}
                  name={radioName()}
                  value={String(opt().value)}
                  checked={isSelected()}
                  disabled={isDisabled()}
                  tabindex={isSelected() ? 0 : -1}
                  onChange={() => {
                    if (!isDisabled()) setActiveValue(opt().value);
                  }}
                />
                <Show when={opt().icon !== undefined}>
                  <span
                    class={semantic.cls("icon", `${prefix()}-item-icon`)}
                    style={semantic.sty("icon")}
                  >
                    {opt().icon}
                  </span>
                </Show>
                <Show when={opt().label !== undefined}>
                  <span
                    class={semantic.cls("label", `${prefix()}-item-label`)}
                    style={semantic.sty("label")}
                  >
                    {opt().label}
                  </span>
                </Show>
              </label>
            );

            return (
              <Show when={tooltipProps()} fallback={renderItem()}>
                {(tp) => <Tooltip {...tp()}>{renderItem()}</Tooltip>}
              </Show>
            );
          }}
        </For>
      </div>
    </div>
  );
}

export default Segmented;
