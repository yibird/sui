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
import { isArray, isNode, isNullish, isObject, resolveSemantic } from "_utils/index";
import { useComponentConfig, useConfig } from "_hooks/useConfig";
import { useControlledState } from "_hooks/useControlledState";
import { useRafFn } from "_hooks/useRafFn";
import { observeResize, useResizeObserver } from "_hooks/useResizeObserver";
import { useResolvedDarkFromTheme } from "_hooks/useTheme";
import { normalizeSize } from "../config-provider/context";
import { useFormItemControl } from "../form/useFormItem";
import { Tooltip } from "../tooltip/Tooltip";
import type { TooltipProps } from "../tooltip/types";
import type {
  SegmentedLabeledOption,
  SegmentedOption,
  SegmentedProps,
  SegmentedValue,
} from "./types";
import "./style/index.less";

function normalizeOption<T extends SegmentedValue>(
  opt: SegmentedOption<T>
): SegmentedLabeledOption<T> {
  if (isObject(opt) && "value" in opt) {
    return opt;
  }
  return { label: String(opt), value: opt };
}

function resolveOptionTooltip(
  tooltip: SegmentedLabeledOption["tooltip"]
): Omit<TooltipProps, "children"> | undefined {
  if (isNullish(tooltip) || tooltip === false || tooltip === "") {
    return undefined;
  }
  if (isObject(tooltip) && !isNode(tooltip) && !isArray(tooltip) && "title" in tooltip) {
    return tooltip as Omit<TooltipProps, "children">;
  }
  return { title: tooltip as JSX.Element };
}

export function Segmented<T extends SegmentedValue = SegmentedValue>(props: SegmentedProps<T>) {
  const config = useConfig();
  const cfgPart = useComponentConfig("segmented");
  const isDark = useResolvedDarkFromTheme(() => config().theme);
  const semantic = resolveSemantic(cfgPart, () => props);
  const prefix = () => config().getPrefixCls("segmented", props.prefixCls);
  const isZh = () => config().locale?.locale?.toLowerCase().startsWith("zh") ?? false;
  const autoName = createUniqueId();
  const radioName = () => props.name ?? autoName;

  const formItem = useFormItemControl({
    size: () => props.size,
    disabled: () => props.disabled,
    propName: "value",
  });

  const normalizedOptions = createMemo(() => props.options.map(normalizeOption));

  const [activeValue, setActiveValue] = useControlledState<T>({
    value: () => formItem.getValue(props.value),
    defaultValue: untrack(() => (props.defaultValue ?? normalizedOptions()[0]?.value) as T),
    isControlled: () => formItem.isControlled(props.value),
    onChange: (next) => {
      formItem.emitChange(next);
      props.onChange?.(next);
    },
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
    const gEl = untrack(groupEl);
    if (!itemEl) {
      hasMeasuredThumb = false;
      setThumbRect((prev) => ({ ...prev, ready: false, animate: false }));
      return;
    }
    let x = itemEl.offsetLeft;
    let y = itemEl.offsetTop;
    let width = itemEl.offsetWidth;
    let height = itemEl.offsetHeight;
    if (gEl) {
      const gRect = gEl.getBoundingClientRect();
      const iRect = itemEl.getBoundingClientRect();
      if (iRect.width > 0 && iRect.height > 0 && gRect.width > 0 && gRect.height > 0) {
        const scaleX = gEl.offsetWidth > 0 ? gRect.width / gEl.offsetWidth : 1;
        const scaleY = gEl.offsetHeight > 0 ? gRect.height / gEl.offsetHeight : 1;
        if (scaleX >= 0.01 && scaleY >= 0.01) {
          x = (iRect.left - gRect.left) / scaleX;
          y = (iRect.top - gRect.top) / scaleY;
          width = iRect.width / scaleX;
          height = iRect.height / scaleY;
        }
      }
    }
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
  const resolvedSize = () => normalizeSize(formItem.size());
  const resolvedDisabled = () => formItem.disabled();

  const tabbableValue = createMemo<T | undefined>(() => {
    if (resolvedDisabled()) return undefined;
    const opts = normalizedOptions();
    const cur = activeValue();
    const matched = opts.find((o) => !o.disabled && o.value === cur);
    if (matched) return matched.value;
    return opts.find((o) => !o.disabled)?.value;
  });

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

  const scheduleUpdateThumb = useRafFn(() => updateThumb(), { leading: true });
  onSettled(() => updateThumb());
  useResizeObserver(groupEl, scheduleUpdateThumb);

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

  onSettled(() => {
    const raf =
      typeof requestAnimationFrame !== "undefined"
        ? requestAnimationFrame(() => updateThumb())
        : undefined;
    return () => {
      if (raf !== undefined && typeof cancelAnimationFrame !== "undefined") {
        cancelAnimationFrame(raf);
      }
      itemRefs.clear();
    };
  });

  return (
    <div
      class={semantic.cls(
        "root",
        prefix(),
        `${prefix()}-${resolvedSize()}`,
        resolvedSize() === "small" && `${prefix()}-sm`,
        resolvedSize() === "large" && `${prefix()}-lg`,
        props.block && `${prefix()}-block`,
        isVertical() && `${prefix()}-vertical`,
        props.shape === "round" && `${prefix()}-round`,
        props.shape === "round" && `${prefix()}-shape-round`,
        isDark() && `${prefix()}-dark`,
        resolvedDisabled() && `${prefix()}-disabled`,
        config().direction === "rtl" && `${prefix()}-rtl`
      )}
      style={semantic.sty("root")}
    >
      <div
        ref={setGroupEl}
        class={semantic.cls("group", `${prefix()}-group`)}
        style={semantic.sty("group")}
        role="radiogroup"
        aria-label={
          (props as { "aria-label"?: string })["aria-label"] ??
          (isZh() ? "分段控制器" : "Segmented control")
        }
        aria-orientation={isVertical() ? "vertical" : "horizontal"}
        aria-invalid={formItem.ariaInvalid()}
        aria-describedby={formItem.ariaDescribedBy()}
        onFocusOut={(e) => {
          const nextTarget = e.relatedTarget as Node | null;
          if (!nextTarget || !e.currentTarget.contains(nextTarget)) {
            formItem.emitBlur();
          }
        }}
      >
        <div
          class={semantic.cls("thumb", `${prefix()}-thumb`)}
          style={semantic.sty("thumb", thumbStyle())}
          aria-hidden="true"
        />
        <For each={normalizedOptions()} keyed={(opt) => opt.value}>
          {(opt) => {
            const isSelected = createMemo(() => opt().value === activeValue());
            const isDisabled = () => Boolean(resolvedDisabled() || opt().disabled);
            const tooltipProps = () => resolveOptionTooltip(opt().tooltip);

            const renderItem = () => {
              let labelEl: HTMLLabelElement | undefined;
              const iconNode = () => (props.iconRender ? props.iconRender(opt()) : opt().icon);
              const labelNode = () => (props.labelRender ? props.labelRender(opt()) : opt().label);
              onSettled(() => {
                if (!labelEl) return;
                const el = labelEl;
                const val = untrack(() => opt().value);
                itemRefs.set(val, el);
                updateThumb();
                const unsub = observeResize(el, scheduleUpdateThumb);
                return () => {
                  unsub();
                  if (itemRefs.get(val) === el) itemRefs.delete(val);
                };
              });
              return (
                <label
                  ref={(el) => {
                    labelEl = el;
                    itemRefs.set(opt().value, el);
                  }}
                  title={
                    opt().title ??
                    (typeof opt().label === "string" ? (opt().label as string) : undefined)
                  }
                  class={semantic.cls(
                    "item",
                    `${prefix()}-item`,
                    isSelected() && `${prefix()}-item-selected`,
                    isDisabled() && `${prefix()}-item-disabled`,
                    opt().class
                  )}
                  style={semantic.sty("item")}
                  onKeyDown={(e) => {
                    if (e.key === "Home" || e.key === "End") {
                      const list = normalizedOptions().filter(
                        (o) => !o.disabled && !resolvedDisabled()
                      );
                      const target = e.key === "Home" ? list[0] : list[list.length - 1];
                      if (target) {
                        e.preventDefault();
                        setActiveValue(target.value);
                        itemRefs.get(target.value)?.querySelector("input")?.focus();
                      }
                      return;
                    }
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
                    tabindex={!isDisabled() && opt().value === tabbableValue() ? 0 : -1}
                    onChange={() => {
                      if (!isDisabled()) setActiveValue(opt().value);
                    }}
                  />
                  <Show when={iconNode() !== undefined}>
                    <span
                      class={semantic.cls("icon", `${prefix()}-item-icon`)}
                      style={semantic.sty("icon")}
                    >
                      {iconNode()}
                    </span>
                  </Show>
                  <Show when={labelNode() !== undefined}>
                    <span
                      class={semantic.cls("label", `${prefix()}-item-label`)}
                      style={semantic.sty("label")}
                    >
                      {labelNode()}
                    </span>
                  </Show>
                </label>
              );
            };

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
