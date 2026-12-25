import { createMemo, createSignal, For, onSettled, Show, untrack } from "solid-js";
import type { JSX } from "@solidjs/web";
import { clamp, resolveSemantic, type SemanticProps } from "_utils/index";
import { useComponentConfig, useConfig } from "_hooks/useConfig";
import { useControlledState } from "_hooks/useControlledState";
import { useFormItemControl } from "../form/useFormItem";
import { Tooltip } from "../tooltip";
import "./style/index.less";

export type SliderSlots = "root" | "rail" | "track" | "tracks" | "handle";

export type SliderMarks = Record<
  number,
  JSX.Element | { style?: JSX.CSSProperties; label?: JSX.Element }
>;

export interface SliderProps extends SemanticProps<SliderSlots> {
  prefixCls?: string;
  id?: string;
  min?: number;
  max?: number;
  step?: number | null;
  value?: number | [number, number];
  defaultValue?: number | [number, number];
  range?: boolean;
  disabled?: boolean;
  dots?: boolean;
  included?: boolean;
  marks?: SliderMarks;
  vertical?: boolean;
  reverse?: boolean;
  keyboard?: boolean;
  tooltip?: {
    open?: boolean;
    formatter?: null | ((value?: number) => JSX.Element);
    placement?: "top" | "bottom" | "left" | "right";
  };
  onChange?: (value: number | [number, number]) => void;
  onChangeComplete?: (value: number | [number, number]) => void;
}

export function Slider(props: SliderProps) {
  const config = useConfig();
  const cfgPart = useComponentConfig("slider");
  const formItem = useFormItemControl({ disabled: () => props.disabled, id: () => props.id });
  const semantic = resolveSemantic(cfgPart, () => props);
  const prefix = () => config().getPrefixCls("slider", props.prefixCls);

  const min = () => props.min ?? 0;
  const max = () => props.max ?? 100;
  const step = () => (props.step === null ? null : (props.step ?? 1));

  const [value, setValue] = useControlledState<number | [number, number]>({
    value: () => formItem.getValue<number | [number, number]>(props.value),
    isControlled: () => formItem.isControlled(props.value),
    defaultValue: untrack(() => props.defaultValue ?? (props.range ? [min(), min()] : min())),
    onChange: (next) => props.onChange?.(next),
  });

  const [activeHandle, setActiveHandle] = createSignal<number | null>(null);
  const [focusedHandle, setFocusedHandle] = createSignal<number | null>(null);
  let railRef: HTMLDivElement | undefined;
  let dragCleanup: (() => void) | undefined;

  onSettled(() => () => dragCleanup?.());

  const vals = createMemo<number[]>(() => {
    const v = value();
    if (props.range) {
      return Array.isArray(v) ? [v[0], v[1]] : [min(), Number(v) || min()];
    }
    return [Array.isArray(v) ? v[0] : Number(v ?? min())];
  });

  const toPct = (num: number) => {
    const span = max() - min();
    if (span <= 0) return 0;
    const pct = clamp(((num - min()) / span) * 100, 0, 100);
    return props.reverse ? 100 - pct : pct;
  };

  const snapValue = (raw: number): number => {
    const clamped = clamp(raw, min(), max());
    const st = step();
    if (st === null) {
      const markNums = Object.keys(props.marks ?? {}).map(Number);
      if (markNums.length === 0) return clamped;
      let best = markNums[0];
      for (const m of markNums) {
        if (Math.abs(m - clamped) < Math.abs(best - clamped)) best = m;
      }
      return best;
    }
    const decimals = (String(st).split(".")[1] ?? "").length;
    const stepped = Math.round((clamped - min()) / st) * st + min();
    return Number(clamp(stepped, min(), max()).toFixed(decimals));
  };

  const clientPosToValue = (e: PointerEvent | MouseEvent): number => {
    if (!railRef) return min();
    const rect = railRef.getBoundingClientRect();
    let ratio: number;
    if (props.vertical) {
      ratio = rect.height > 0 ? (rect.bottom - e.clientY) / rect.height : 0;
    } else {
      ratio = rect.width > 0 ? (e.clientX - rect.left) / rect.width : 0;
    }
    if (props.reverse) ratio = 1 - ratio;
    ratio = clamp(ratio, 0, 1);
    return snapValue(min() + ratio * (max() - min()));
  };

  const emitVal = (nextArr: number[], complete = false): number => {
    let trackedIdx = 0;
    let out: number | [number, number];
    if (props.range) {
      const a = nextArr[0];
      const b = nextArr[1];
      if (a <= b) {
        out = [a, b];
        trackedIdx = 0;
      } else {
        out = [b, a];
        trackedIdx = 1;
      }
      const prev = value();
      const unchanged = Array.isArray(prev) && prev[0] === out[0] && prev[1] === out[1];
      if (!unchanged) {
        setValue(out);
        formItem.emitChange(out);
      }
    } else {
      out = nextArr[0];
      if (value() !== out) {
        setValue(out);
        formItem.emitChange(out);
      }
    }
    if (complete) props.onChangeComplete?.(out);
    return trackedIdx;
  };

  const handlePointerDown = (e: PointerEvent) => {
    if (formItem.disabled()) return;
    e.preventDefault();
    const clickedVal = clientPosToValue(e);
    const cur = [...vals()];
    let idx = 0;
    if (props.range && cur.length === 2) {
      idx = Math.abs(clickedVal - cur[0]) <= Math.abs(clickedVal - cur[1]) ? 0 : 1;
    }
    const prevOther = props.range ? cur[1 - idx] : undefined;
    cur[idx] = clickedVal;
    let newActive = idx;
    if (props.range && prevOther !== undefined) {
      newActive =
        cur[idx] > prevOther && idx === 0 ? 1 : cur[idx] < prevOther && idx === 1 ? 0 : idx;
    }
    setActiveHandle(newActive);
    emitVal(cur, false);

    const cleanup = () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      dragCleanup = undefined;
    };

    const onMove = (ev: PointerEvent) => {
      const nextVal = clientPosToValue(ev);
      if (props.range && prevOther !== undefined) {
        const pair = [nextVal, prevOther];
        const flipped = nextVal > prevOther ? 1 : 0;
        setActiveHandle(flipped);
        emitVal(pair, false);
      } else {
        emitVal([nextVal], false);
      }
    };
    const onUp = () => {
      cleanup();
      setActiveHandle(null);
      emitVal(vals(), true);
    };
    dragCleanup?.();
    dragCleanup = cleanup;
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
  };

  const markKeys = createMemo(() =>
    Object.keys(props.marks ?? {})
      .map(Number)
      .filter((n) => Number.isFinite(n))
      .toSorted((a, b) => a - b)
  );

  const trackStyle = createMemo<JSX.CSSProperties>(() => {
    if (props.included === false) return { display: "none" };
    const arr = vals();
    const startPct = props.range
      ? Math.min(toPct(arr[0]), toPct(arr[1]))
      : props.reverse
        ? toPct(arr[0])
        : 0;
    const endPct = props.range
      ? Math.max(toPct(arr[0]), toPct(arr[1]))
      : props.reverse
        ? 100
        : toPct(arr[0]);
    const size = Math.max(0, endPct - startPct);
    if (props.vertical) {
      return { bottom: `${startPct}%`, height: `${size}%` };
    }
    return { left: `${startPct}%`, width: `${size}%` };
  });

  const isInRange = (num: number) => {
    const arr = vals();
    if (props.range) return num >= Math.min(arr[0], arr[1]) && num <= Math.max(arr[0], arr[1]);
    return props.reverse ? num >= arr[0] : num <= arr[0];
  };

  const formatTooltip = (v: number) => {
    const fn = props.tooltip?.formatter;
    if (fn === null) return undefined;
    if (fn) return fn(v);
    return String(v);
  };

  // Stable handle indices so dragging/arrow keys NEVER destroy/remount handle DOM or lose focus!
  const handleIndices = createMemo(() => (props.range ? [0, 1] : [0]));

  const dotKeys = createMemo(() => {
    const marks = markKeys();
    if (marks.length > 0 || !props.dots) return marks;
    const st = step() ?? 1;
    if (st <= 0) return [];
    const span = max() - min();
    const count = Math.floor(span / st);
    if (count > 100) return [min(), max()];
    const arr: number[] = [];
    for (let i = 0; i <= count; i++) {
      arr.push(Number((min() + i * st).toFixed(6)));
    }
    return arr;
  });

  return (
    <div
      ref={(el) => {
        railRef = el;
      }}
      class={semantic.cls(
        "root",
        prefix(),
        props.vertical && `${prefix()}-vertical`,
        markKeys().length > 0 && `${prefix()}-with-marks`,
        formItem.disabled() && `${prefix()}-disabled`
      )}
      style={semantic.sty("root")}
      onPointerDown={handlePointerDown}
    >
      <div class={semantic.cls("rail", `${prefix()}-rail`)} style={semantic.sty("rail")} />
      <Show
        when={props.range}
        fallback={
          <div
            class={semantic.cls("track", `${prefix()}-track`)}
            style={semantic.sty("track", trackStyle())}
          />
        }
      >
        <div class={semantic.cls("tracks", `${prefix()}-tracks`)} style={semantic.sty("tracks")}>
          <div
            class={semantic.cls("track", `${prefix()}-track`)}
            style={semantic.sty("track", trackStyle())}
          />
        </div>
      </Show>

      <Show when={props.dots || markKeys().length > 0}>
        <For each={dotKeys()}>
          {(mk) => (
            <span
              class={{
                [`${prefix()}-dot`]: true,
                [`${prefix()}-dot-active`]: isInRange(mk),
              }}
              style={props.vertical ? { bottom: `${toPct(mk)}%` } : { left: `${toPct(mk)}%` }}
            />
          )}
        </For>
      </Show>

      <For each={handleIndices()}>
        {(idx) => {
          const v = () => vals()[idx] ?? min();
          const handleStyle = (): JSX.CSSProperties =>
            props.vertical ? { bottom: `${toPct(v())}%` } : { left: `${toPct(v())}%` };
          const handleEl = (
            <div
              id={idx === 0 ? formItem.id() : undefined}
              role="slider"
              tabindex={formItem.disabled() ? -1 : 0}
              aria-valuemin={min()}
              aria-valuemax={max()}
              aria-valuenow={v()}
              aria-disabled={formItem.disabled() ? "true" : undefined}
              aria-invalid={formItem.ariaInvalid()}
              aria-describedby={formItem.ariaDescribedBy()}
              aria-orientation={props.vertical ? "vertical" : "horizontal"}
              class={semantic.cls(
                "handle",
                `${prefix()}-handle`,
                activeHandle() === idx && `${prefix()}-handle-dragging`
              )}
              style={semantic.sty("handle")}
              onFocus={() => setFocusedHandle(idx)}
              onBlur={() => {
                if (focusedHandle() === idx) setFocusedHandle(null);
                formItem.emitBlur();
              }}
              onKeyDown={(e) => {
                if (formItem.disabled() || props.keyboard === false) return;
                const st = step() ?? 1;
                const revMul = props.reverse ? -1 : 1;
                let delta = 0;
                if (e.key === "ArrowRight" || e.key === "ArrowUp") delta = st * revMul;
                else if (e.key === "ArrowLeft" || e.key === "ArrowDown") delta = -st * revMul;
                else if (e.key === "PageUp") delta = st * 10 * revMul;
                else if (e.key === "PageDown") delta = -st * 10 * revMul;
                else if (e.key === "Home") {
                  e.preventDefault();
                  const next = [...vals()];
                  next[idx] = min();
                  emitVal(next, true);
                  return;
                } else if (e.key === "End") {
                  e.preventDefault();
                  const next = [...vals()];
                  next[idx] = max();
                  emitVal(next, true);
                  return;
                }
                if (delta !== 0) {
                  e.preventDefault();
                  const next = [...vals()];
                  next[idx] = snapValue(next[idx] + delta);
                  emitVal(next, true);
                }
              }}
            />
          );

          const tipText = () => formatTooltip(v());
          return (
            <Show
              when={tipText() !== undefined}
              fallback={
                <span class={`${prefix()}-handle-wrap`} style={handleStyle()}>
                  {handleEl}
                </span>
              }
            >
              <Tooltip
                title={tipText()}
                open={
                  props.tooltip?.open !== undefined
                    ? props.tooltip.open
                    : activeHandle() === idx || focusedHandle() === idx
                      ? true
                      : undefined
                }
                placement={props.tooltip?.placement ?? (props.vertical ? "right" : "top")}
                wrapperClass={`${prefix()}-handle-wrap`}
                wrapperStyle={handleStyle()}
              >
                {handleEl}
              </Tooltip>
            </Show>
          );
        }}
      </For>

      <Show when={markKeys().length > 0}>
        <div class={`${prefix()}-mark`}>
          <For each={markKeys()}>
            {(mk) => {
              const entry = () => props.marks?.[mk];
              const label = () =>
                typeof entry() === "object" &&
                entry() !== null &&
                "label" in (entry() as Record<string, unknown>)
                  ? (entry() as { label?: JSX.Element }).label
                  : (entry() as JSX.Element);
              const style = () =>
                typeof entry() === "object" &&
                entry() !== null &&
                "style" in (entry() as Record<string, unknown>)
                  ? (entry() as { style?: JSX.CSSProperties }).style
                  : undefined;
              return (
                <span
                  class={{
                    [`${prefix()}-mark-text`]: true,
                    [`${prefix()}-mark-text-active`]: isInRange(mk),
                  }}
                  style={{
                    ...(props.vertical ? { bottom: `${toPct(mk)}%` } : { left: `${toPct(mk)}%` }),
                    ...style(),
                  }}
                  onPointerDown={(e) => e.stopPropagation()}
                  onClick={(e) => {
                    e.stopPropagation();
                    if (formItem.disabled()) return;
                    const cur = [...vals()];
                    if (props.range && cur.length === 2) {
                      const idx = Math.abs(mk - cur[0]) <= Math.abs(mk - cur[1]) ? 0 : 1;
                      cur[idx] = mk;
                    } else {
                      cur[0] = mk;
                    }
                    emitVal(cur, true);
                  }}
                >
                  {label()}
                </span>
              );
            }}
          </For>
        </div>
      </Show>
    </div>
  );
}

export default Slider;
