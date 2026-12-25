import { createEffect, createMemo, createSignal, For, onSettled, Show, untrack } from "solid-js";
import type { JSX } from "@solidjs/web";
import { resolveSemantic, type SemanticProps } from "_utils/index";
import { useComponentConfig, useConfig } from "_hooks/useConfig";
import { useControlledState } from "_hooks/useControlledState";
import { useResizeObserver } from "_hooks/useResizeObserver";
import type { SizeType } from "../config-provider/context";
import "./style/index.less";

export type SegmentedSlots = "root" | "group" | "thumb" | "item" | "icon" | "label";
export type SegmentedValue = string | number;

export interface SegmentedLabeledOption<T extends SegmentedValue = SegmentedValue> {
  label?: JSX.Element;
  value: T;
  icon?: JSX.Element;
  disabled?: boolean;
  class?: string;
  title?: string;
}

export type SegmentedOption<T extends SegmentedValue = SegmentedValue> =
  | T
  | SegmentedLabeledOption<T>;

export interface SegmentedProps<T extends SegmentedValue = SegmentedValue>
  extends SemanticProps<SegmentedSlots> {
  prefixCls?: string;
  options: SegmentedOption<T>[];
  value?: T;
  defaultValue?: T;
  onChange?: (value: T) => void;
  block?: boolean;
  disabled?: boolean;
  size?: SizeType;
  vertical?: boolean;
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

export function Segmented<T extends SegmentedValue = SegmentedValue>(props: SegmentedProps<T>) {
  const config = useConfig();
  const cfgPart = useComponentConfig("segmented");
  const semantic = resolveSemantic(cfgPart, () => props);
  const prefix = () => config().getPrefixCls("segmented", props.prefixCls);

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
  }>({ x: 0, y: 0, width: 0, height: 0, ready: false });

  const itemRefs = new Map<SegmentedValue, HTMLButtonElement>();

  const updateThumb = () => {
    const btn = itemRefs.get(activeValue());
    if (!btn) {
      setThumbRect((prev) => ({ ...prev, ready: false }));
      return;
    }
    setThumbRect({
      x: btn.offsetLeft,
      y: btn.offsetTop,
      width: btn.offsetWidth,
      height: btn.offsetHeight,
      ready: true,
    });
  };

  createEffect(
    () => ({
      val: activeValue(),
      len: normalizedOptions().length,
      vertical: props.vertical,
      size: props.size,
      block: props.block,
    }),
    () => {
      requestAnimationFrame(updateThumb);
    }
  );

  onSettled(() => updateThumb());
  useResizeObserver(groupEl, () => updateThumb());

  const resolvedSize = () => props.size ?? config().componentSize ?? "middle";
  const resolvedDisabled = () => Boolean(props.disabled ?? config().componentDisabled);

  const moveSelection = (dir: 1 | -1) => {
    const list = normalizedOptions();
    const curIdx = list.findIndex((o) => o.value === activeValue());
    for (let step = 1; step <= list.length; step++) {
      const idx = (curIdx + dir * step + list.length) % list.length;
      const opt = list[idx];
      if (opt && !opt.disabled && !resolvedDisabled()) {
        setActiveValue(opt.value);
        itemRefs.get(opt.value)?.focus();
        break;
      }
    }
  };

  const thumbStyle = createMemo<JSX.CSSProperties>(() => {
    const r = thumbRect();
    if (!r.ready) return { opacity: 0 };
    return {
      opacity: 1,
      width: `${r.width}px`,
      height: `${r.height}px`,
      transform: `translate(${r.x}px, ${r.y}px)`,
    };
  });

  return (
    <div
      class={semantic.cls(
        "root",
        prefix(),
        `${prefix()}-${resolvedSize()}`,
        props.block && `${prefix()}-block`,
        props.vertical && `${prefix()}-vertical`,
        props.shape === "round" && `${prefix()}-round`,
        resolvedDisabled() && `${prefix()}-disabled`
      )}
      style={semantic.sty("root")}
    >
      <div
        ref={setGroupEl}
        class={semantic.cls("group", `${prefix()}-group`)}
        style={semantic.sty("group")}
        role="radiogroup"
        aria-orientation={props.vertical ? "vertical" : "horizontal"}
      >
        <div
          class={semantic.cls("thumb", `${prefix()}-thumb`)}
          style={semantic.sty("thumb", thumbStyle())}
          aria-hidden="true"
        />
        <For each={normalizedOptions()}>
          {(opt) => {
            const isSelected = () => opt.value === activeValue();
            const isDisabled = () => Boolean(resolvedDisabled() || opt.disabled);

            return (
              <button
                ref={(el) => {
                  itemRefs.set(opt.value, el);
                }}
                type="button"
                role="radio"
                aria-checked={isSelected() ? "true" : "false"}
                disabled={isDisabled()}
                tabindex={isSelected() ? 0 : -1}
                title={opt.title}
                class={semantic.cls(
                  "item",
                  `${prefix()}-item`,
                  isSelected() && `${prefix()}-item-selected`,
                  isDisabled() && `${prefix()}-item-disabled`,
                  opt.class
                )}
                style={semantic.sty("item")}
                onClick={() => {
                  if (!isDisabled()) setActiveValue(opt.value);
                }}
                onKeyDown={(e) => {
                  if (props.vertical) {
                    if (e.key === "ArrowDown") {
                      e.preventDefault();
                      moveSelection(1);
                    } else if (e.key === "ArrowUp") {
                      e.preventDefault();
                      moveSelection(-1);
                    }
                  } else {
                    if (e.key === "ArrowRight") {
                      e.preventDefault();
                      moveSelection(1);
                    } else if (e.key === "ArrowLeft") {
                      e.preventDefault();
                      moveSelection(-1);
                    }
                  }
                }}
              >
                <Show when={opt.icon !== undefined}>
                  <span
                    class={semantic.cls("icon", `${prefix()}-item-icon`)}
                    style={semantic.sty("icon")}
                  >
                    {opt.icon}
                  </span>
                </Show>
                <Show when={opt.label !== undefined}>
                  <span
                    class={semantic.cls("label", `${prefix()}-item-label`)}
                    style={semantic.sty("label")}
                  >
                    {opt.label}
                  </span>
                </Show>
              </button>
            );
          }}
        </For>
      </div>
    </div>
  );
}

export default Segmented;
