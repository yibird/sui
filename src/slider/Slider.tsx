import { createMemo, createSignal, For, onSettled, Show, untrack } from "solid-js";
import type { JSX } from "@solidjs/web";
import { clamp, isObject, resolveSemantic, startPointerDrag } from "_utils/index";
import { useComponentConfig, useConfig } from "_hooks/useConfig";
import { useControlledState } from "_hooks/useControlledState";
import { useFormItemControl } from "../form/useFormItem";
import { Tooltip } from "../tooltip";
import {
  arraysEqual,
  clientPosToSliderValue,
  computeRangeBounds,
  computeRangeMinMax,
  computeRangeSegments,
  findClosestEnabledHandle,
  getMarkEntryParts,
  getSliderDotKeys,
  getSortedMarkKeys,
  hasAnySliderHandleDisabled,
  isAllSliderDisabled,
  isOutOfSliderDeleteRange,
  isSliderHandleDisabled,
  normalizeSliderValues,
  pickIndexed,
  snapSliderValue,
  valueToPct,
} from "./helpers";
import type { SliderProps, SliderRef, SliderValue } from "./types";
import "./style/index.less";

export function Slider(props: SliderProps) {
  const config = useConfig();
  const cfgPart = useComponentConfig("slider");
  const formItem = useFormItemControl({
    disabled: () => (Array.isArray(props.disabled) ? false : props.disabled),
    id: () => props.id,
  });
  const semantic = resolveSemantic(cfgPart, () => props);
  const prefix = () => config().getPrefixCls("slider", props.prefixCls);
  const isVertical = () =>
    props.orientation ? props.orientation === "vertical" : !!props.vertical;
  const isRTL = () => config().direction === "rtl";
  const effectiveReverse = () => (isRTL() && !isVertical() ? !props.reverse : !!props.reverse);

  const rangeConfig = () => (isObject(props.range) ? props.range : null);
  const isRange = () => !!props.range;
  const isDraggableTrack = () => !!rangeConfig()?.draggableTrack && !rangeConfig()?.editable;
  const isEditable = () => !!rangeConfig()?.editable;
  const minCount = () => rangeConfig()?.minCount ?? 0;
  const maxCount = () => rangeConfig()?.maxCount ?? Infinity;

  const min = () => props.min ?? 0;
  const max = () => props.max ?? 100;
  const step = () => (props.step === null ? null : (props.step ?? 1));

  const [value, setValue] = useControlledState<SliderValue>({
    value: () => formItem.getValue<SliderValue>(props.value),
    isControlled: () => formItem.isControlled(props.value),
    defaultValue: untrack(() => props.defaultValue ?? (isRange() ? [min(), min()] : min())),
    onChange: (next) => props.onChange?.(next),
  });

  const [activeHandle, setActiveHandle] = createSignal<number | null>(null);
  const [draggingDelete, setDraggingDelete] = createSignal<boolean>(false);
  const [draggingTrack, setDraggingTrack] = createSignal<boolean>(false);
  const [focusedHandle, setFocusedHandle] = createSignal<number | null>(null);
  const [hoveredHandle, setHoveredHandle] = createSignal<number | null>(null);
  let railRef: HTMLDivElement | undefined;
  let primaryHandleRef: HTMLDivElement | undefined;
  const handleRefs: Array<HTMLDivElement | undefined> = [];
  let dragCleanup: (() => void) | undefined;

  const handleApi: SliderRef = {
    focus: () => primaryHandleRef?.focus(),
    blur: () => primaryHandleRef?.blur(),
  };

  onSettled(() => {
    if (typeof props.ref === "function") props.ref(handleApi);
    return () => dragCleanup?.();
  });

  const vals = createMemo<number[]>(() => normalizeSliderValues(value(), isRange(), min()));

  const isHandleDisabled = (idx: number) =>
    isSliderHandleDisabled(props.disabled, !!formItem.disabled(), idx);
  const isAllDisabled = () => isAllSliderDisabled(props.disabled, !!formItem.disabled(), vals());
  const hasAnyHandleDisabled = () =>
    hasAnySliderHandleDisabled(props.disabled, !!formItem.disabled(), vals());

  const posPct = (num: number) => valueToPct(num, min(), max(), !!props.reverse);
  const snapValue = (raw: number) => snapSliderValue(raw, min(), max(), step(), props.marks);
  const clientPosToValue = (e: PointerEvent | MouseEvent, cachedRect?: DOMRect) =>
    clientPosToSliderValue(
      e,
      railRef,
      {
        min: min(),
        max: max(),
        step: step(),
        marks: props.marks,
        isVertical: isVertical(),
        reverse: effectiveReverse(),
      },
      cachedRect
    );
  const isOutOfDeleteRange = (e: PointerEvent | MouseEvent, cachedRect?: DOMRect) =>
    isOutOfSliderDeleteRange(e, railRef, isEditable(), isVertical(), cachedRect);

  const emitVal = (nextArr: number[], complete = false, activeIdx?: number): number => {
    let trackedIdx = activeIdx ?? 0;
    let out: SliderValue;
    if (isRange()) {
      const indexed = nextArr.map((v, i) => ({ v, i }));
      indexed.sort((a, b) => a.v - b.v);
      const sorted = indexed.map((item) => item.v);
      if (activeIdx !== undefined) {
        const found = indexed.findIndex((item) => item.i === activeIdx);
        trackedIdx = found >= 0 ? found : activeIdx;
      }
      out = sorted;
      const prev = value();
      if (!(Array.isArray(prev) && arraysEqual(prev, sorted))) {
        setValue(out);
        formItem.emitChange(out);
      }
    } else {
      out = nextArr[0] ?? min();
      if (value() !== out) {
        setValue(out);
        formItem.emitChange(out);
      }
    }
    if (complete) props.onChangeComplete?.(out);
    return trackedIdx;
  };

  const startHandleDrag = (e: PointerEvent, initialIdx: number, seedArr?: number[]) => {
    let trackedIdx = initialIdx;
    let workingArr = seedArr ? [...seedArr] : [...vals()];
    const canDelete = () => isEditable() && workingArr.length > minCount();
    setActiveHandle(trackedIdx);
    setDraggingDelete(false);

    dragCleanup?.();
    const stop = startPointerDrag({
      event: e,
      target: railRef,
      eventMode: "pointer",
      measureRect: true,
      throttle: true,
      onMove: (ev, rect) => {
        if (canDelete() && isOutOfDeleteRange(ev, rect)) {
          setDraggingDelete(true);
          return;
        }
        setDraggingDelete(false);
        const nextVal = clientPosToValue(ev, rect);
        const next = [...workingArr];
        next[trackedIdx] = nextVal;
        const newIdx = emitVal(next, false, trackedIdx);
        workingArr = isRange() ? [...vals()] : [nextVal];
        trackedIdx = newIdx;
        setActiveHandle(trackedIdx);
      },
      onEnd: (ev, canceled, rect) => {
        dragCleanup = undefined;
        const shouldDelete =
          !canceled && ev !== undefined && canDelete() && isOutOfDeleteRange(ev, rect);
        setDraggingDelete(false);
        setActiveHandle(null);
        if (shouldDelete) {
          emitVal(
            workingArr.filter((_, i) => i !== trackedIdx),
            true
          );
        } else {
          if (!canceled && ev !== undefined) {
            const nextVal = clientPosToValue(ev, rect);
            const next = [...workingArr];
            next[trackedIdx] = nextVal;
            emitVal(next, true, trackedIdx);
          } else {
            emitVal(vals(), true);
          }
        }
      },
    });
    dragCleanup = () => {
      dragCleanup = undefined;
      stop();
    };
  };

  const handlePointerDown = (e: PointerEvent) => {
    if (isAllDisabled()) return;
    const target = e.target as HTMLElement | null;
    const clickedHandleEl = target?.closest?.(`.${prefix()}-handle`) as HTMLElement | null;
    const clickedHandleIdxAttr = clickedHandleEl?.getAttribute("data-handle-index");
    if (clickedHandleIdxAttr !== null && clickedHandleIdxAttr !== undefined) {
      const hIdx = Number(clickedHandleIdxAttr);
      if (isHandleDisabled(hIdx)) return;
      e.preventDefault();
      handleRefs[hIdx]?.focus({ preventScroll: true });
      startHandleDrag(e, hIdx);
      return;
    }

    e.preventDefault();
    const clickedVal = clientPosToValue(e);
    const cur = [...vals()];

    if (isRange() && isEditable() && cur.length < maxCount()) {
      const nextArr = [...cur, clickedVal];
      const newIdx = emitVal(nextArr, false, cur.length);
      handleRefs[newIdx]?.focus({ preventScroll: true });
      startHandleDrag(e, newIdx, isRange() ? [...vals()] : nextArr);
      return;
    }

    let idx = 0;
    if (isRange() && cur.length >= 2) {
      const found = findClosestEnabledHandle(cur, clickedVal, isHandleDisabled);
      if (found < 0) return;
      idx = found;
    } else if (isHandleDisabled(0)) {
      return;
    }
    cur[idx] = clickedVal;
    const newActive = emitVal(cur, false, idx);
    handleRefs[newActive]?.focus({ preventScroll: true });
    startHandleDrag(e, newActive, isRange() ? [...vals()] : cur);
  };

  const handleTrackPointerDown = (e: PointerEvent) => {
    if (!isRange() || !isDraggableTrack() || hasAnyHandleDisabled()) return;
    e.preventDefault();
    e.stopPropagation();
    const cachedRect = railRef?.getBoundingClientRect();
    const startVal = clientPosToValue(e, cachedRect);
    const startArr = [...vals()];
    const minV = Math.min(...startArr);
    const maxV = Math.max(...startArr);
    setDraggingTrack(true);

    dragCleanup?.();
    const stop = startPointerDrag({
      event: e,
      target: railRef,
      eventMode: "pointer",
      measureRect: true,
      throttle: true,
      onMove: (ev, rect) => {
        const delta = clamp(clientPosToValue(ev, rect) - startVal, min() - minV, max() - maxV);
        emitVal(
          startArr.map((v) => snapValue(v + delta)),
          false
        );
      },
      onEnd: (ev, canceled, rect) => {
        dragCleanup = undefined;
        setDraggingTrack(false);
        if (!canceled && ev !== undefined) {
          const delta = clamp(clientPosToValue(ev, rect) - startVal, min() - minV, max() - maxV);
          emitVal(
            startArr.map((v) => snapValue(v + delta)),
            true
          );
        } else {
          emitVal(vals(), true);
        }
      },
    });
    dragCleanup = () => {
      dragCleanup = undefined;
      stop();
    };
  };

  const markKeys = createMemo(() => getSortedMarkKeys(props.marks));
  const rangeBounds = createMemo(() => computeRangeBounds(vals(), posPct));
  const rangeSegments = createMemo(() => computeRangeSegments(vals(), rangeBounds(), posPct));
  const rangeMinMax = createMemo(() =>
    computeRangeMinMax(vals(), isRange(), min(), props.startPoint)
  );

  const singleTrackStyle = createMemo<JSX.CSSProperties>(() => {
    if (props.included === false) return { display: "none" };
    const valPct = posPct(vals()[0] ?? min());
    const startOrigin =
      props.startPoint !== undefined ? posPct(props.startPoint) : props.reverse ? 100 : 0;
    const startPct = Math.min(startOrigin, valPct);
    const size = Math.max(0, Math.max(startOrigin, valPct) - startPct);
    if (isVertical()) return { bottom: `${startPct}%`, height: `${size}%` };
    return isRTL()
      ? { right: `${startPct}%`, width: `${size}%` }
      : { left: `${startPct}%`, width: `${size}%` };
  });

  const tracksWrapperStyle = createMemo<JSX.CSSProperties>(() => {
    if (props.included === false) return { display: "none" };
    const { startPct, size } = rangeBounds();
    if (isVertical()) return { bottom: `${startPct}%`, height: `${size}%` };
    return isRTL()
      ? { right: `${startPct}%`, width: `${size}%` }
      : { left: `${startPct}%`, width: `${size}%` };
  });

  const isInRange = (num: number) => {
    if (props.included === false) return false;
    const [lo, hi] = rangeMinMax();
    return num >= lo && num <= hi;
  };

  const formatTooltip = (v: number) => {
    const fn = props.tooltip?.formatter;
    if (fn === null) return undefined;
    return fn ? fn(v) : String(v);
  };

  const handleIndices = createMemo(() => Array.from({ length: vals().length }, (_, i) => i));
  const dotKeys = createMemo(() => getSliderDotKeys(markKeys(), props.dots, min(), max(), step()));

  const renderHandle = (idx: number) => {
    const v = () => vals()[idx] ?? min();
    const disabled = () => isHandleDisabled(idx);
    const handleStyle = (): JSX.CSSProperties => {
      const pct = `${posPct(v())}%`;
      if (isVertical()) return { bottom: pct };
      return isRTL() ? { right: pct } : { left: pct };
    };
    const ariaValText = () => {
      const fmt = pickIndexed(props.ariaValueTextFormatterForHandle, idx);
      return fmt ? fmt(v()) : undefined;
    };
    const baseHandle = (
      <div
        ref={(el) => {
          handleRefs[idx] = el;
          if (idx === 0) primaryHandleRef = el;
        }}
        id={idx === 0 ? formItem.id() : undefined}
        data-handle-index={idx}
        role="slider"
        tabindex={disabled() ? -1 : (pickIndexed(props.tabIndex, idx) ?? 0)}
        autofocus={idx === 0 ? props.autoFocus : undefined}
        aria-valuemin={min()}
        aria-valuemax={max()}
        aria-valuenow={v()}
        aria-valuetext={ariaValText()}
        aria-label={pickIndexed(props.ariaLabelForHandle, idx)}
        aria-labelledby={pickIndexed(props.ariaLabelledByForHandle, idx)}
        aria-describedby={
          pickIndexed(props.ariaDescribedByForHandle, idx) ?? formItem.ariaDescribedBy()
        }
        aria-required={props.ariaRequired ? "true" : undefined}
        aria-disabled={disabled() ? "true" : undefined}
        aria-invalid={formItem.ariaInvalid()}
        aria-orientation={isVertical() ? "vertical" : "horizontal"}
        class={semantic.cls(
          "handle",
          `${prefix()}-handle`,
          activeHandle() === idx && `${prefix()}-handle-dragging`,
          activeHandle() === idx && draggingDelete() && `${prefix()}-handle-dragging-delete`,
          disabled() && `${prefix()}-handle-disabled`
        )}
        style={semantic.sty("handle")}
        onMouseEnter={() => {
          if (!disabled()) setHoveredHandle(idx);
        }}
        onMouseLeave={() => {
          if (hoveredHandle() === idx) setHoveredHandle(null);
        }}
        onFocus={() => setFocusedHandle(idx)}
        onBlur={() => {
          if (focusedHandle() === idx) setFocusedHandle(null);
          formItem.emitBlur();
        }}
        onKeyDown={(e) => {
          if (disabled() || props.keyboard === false) return;
          if (isRange() && isEditable() && (e.key === "Delete" || e.key === "Backspace")) {
            const cur = vals();
            if (cur.length > minCount()) {
              e.preventDefault();
              emitVal(
                cur.filter((_, i) => i !== idx),
                true
              );
            }
            return;
          }
          if (e.key === "Home") {
            e.preventDefault();
            const next = [...vals()];
            next[idx] = min();
            emitVal(next, true, idx);
            return;
          } else if (e.key === "End") {
            e.preventDefault();
            const next = [...vals()];
            next[idx] = max();
            emitVal(next, true, idx);
            return;
          }
          if (step() === null) {
            const keys = markKeys();
            if (keys.length === 0) return;
            const curVal = vals()[idx];
            let nearestIdx = 0;
            let bestDiff = Infinity;
            for (let i = 0; i < keys.length; i++) {
              const diff = Math.abs(keys[i] - curVal);
              if (diff < bestDiff) {
                bestDiff = diff;
                nearestIdx = i;
              }
            }
            const horizRev = effectiveReverse();
            const vertRev = !!props.reverse;
            let dir = 0;
            if (e.key === "ArrowRight") dir = horizRev ? -1 : 1;
            else if (e.key === "ArrowLeft") dir = horizRev ? 1 : -1;
            else if (e.key === "ArrowUp" || e.key === "PageUp") dir = vertRev ? -1 : 1;
            else if (e.key === "ArrowDown" || e.key === "PageDown") dir = vertRev ? 1 : -1;
            if (dir !== 0) {
              e.preventDefault();
              const targetIdx = clamp(nearestIdx + dir, 0, keys.length - 1);
              const next = [...vals()];
              next[idx] = keys[targetIdx];
              emitVal(next, true, idx);
            }
            return;
          }
          const st = step() ?? 1;
          const horizRevMul = effectiveReverse() ? -1 : 1;
          const vertRevMul = props.reverse ? -1 : 1;
          let delta = 0;
          if (e.key === "ArrowRight") delta = st * horizRevMul;
          else if (e.key === "ArrowLeft") delta = -st * horizRevMul;
          else if (e.key === "ArrowUp") delta = st * vertRevMul;
          else if (e.key === "ArrowDown") delta = -st * vertRevMul;
          else if (e.key === "PageUp") delta = st * 10 * vertRevMul;
          else if (e.key === "PageDown") delta = -st * 10 * vertRevMul;
          if (delta !== 0) {
            e.preventDefault();
            const next = [...vals()];
            next[idx] = snapValue(next[idx] + delta);
            emitVal(next, true, idx);
          }
        }}
      />
    );

    const handleEl = (
      <Show when={Boolean(props.handleRender)} fallback={baseHandle}>
        {props.handleRender?.(baseHandle, {
          value: v(),
          dragging: activeHandle() === idx,
          index: idx,
        })}
      </Show>
    );

    const tipText = () => formatTooltip(v());
    const tipOpen = () =>
      props.tooltip?.open !== undefined
        ? props.tooltip.open
        : activeHandle() === idx || focusedHandle() === idx || hoveredHandle() === idx;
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
          open={tipOpen()}
          trigger={[]}
          mouseEnterDelay={0}
          mouseLeaveDelay={0}
          placement={
            props.tooltip?.placement ?? (isVertical() ? (isRTL() ? "left" : "right") : "top")
          }
          getPopupContainer={props.tooltip?.getPopupContainer}
          autoAdjustOverflow={props.tooltip?.autoAdjustOverflow}
          wrapperClass={`${prefix()}-handle-wrap`}
          wrapperStyle={handleStyle()}
        >
          {handleEl}
        </Tooltip>
      </Show>
    );
  };

  return (
    <div
      ref={(el) => {
        railRef = el;
      }}
      class={semantic.cls(
        "root",
        prefix(),
        isVertical() ? `${prefix()}-vertical` : `${prefix()}-horizontal`,
        isRTL() && `${prefix()}-rtl`,
        (activeHandle() !== null || draggingTrack()) && `${prefix()}-lock`,
        markKeys().length > 0 && `${prefix()}-with-marks`,
        isAllDisabled() && `${prefix()}-disabled`
      )}
      style={semantic.sty("root")}
      onPointerDown={handlePointerDown}
    >
      <div class={semantic.cls("rail", `${prefix()}-rail`)} style={semantic.sty("rail")} />
      <Show when={props.included !== false}>
        <Show
          when={isRange()}
          fallback={
            <div
              class={semantic.cls("track", `${prefix()}-track`)}
              style={semantic.sty("track", singleTrackStyle())}
            />
          }
        >
          <div
            class={semantic.cls("tracks", `${prefix()}-tracks`)}
            style={semantic.sty("tracks", tracksWrapperStyle())}
          >
            <For each={rangeSegments()}>
              {(seg) => (
                <div
                  class={semantic.cls(
                    "track",
                    `${prefix()}-track`,
                    isDraggableTrack() && !hasAnyHandleDisabled() && `${prefix()}-track-draggable`
                  )}
                  style={semantic.sty(
                    "track",
                    isVertical()
                      ? { bottom: `${seg.start}%`, height: `${seg.size}%` }
                      : isRTL()
                        ? { right: `${seg.start}%`, width: `${seg.size}%` }
                        : { left: `${seg.start}%`, width: `${seg.size}%` }
                  )}
                  onPointerDown={handleTrackPointerDown}
                />
              )}
            </For>
          </div>
        </Show>
      </Show>

      <Show when={props.dots || markKeys().length > 0}>
        <For each={dotKeys()}>
          {(mk) => (
            <span
              class={{
                [`${prefix()}-dot`]: true,
                [`${prefix()}-dot-active`]: isInRange(mk),
              }}
              style={
                isVertical()
                  ? { bottom: `${posPct(mk)}%` }
                  : isRTL()
                    ? { right: `${posPct(mk)}%` }
                    : { left: `${posPct(mk)}%` }
              }
            />
          )}
        </For>
      </Show>

      <For each={handleIndices()}>{(idx) => renderHandle(idx)}</For>

      <Show when={markKeys().length > 0}>
        <div class={`${prefix()}-mark`}>
          <For each={markKeys()}>
            {(mk) => {
              const parts = () => getMarkEntryParts(props.marks?.[mk]);
              const label = () =>
                props.mark ? props.mark({ point: mk, label: parts().rawLabel }) : parts().rawLabel;
              return (
                <span
                  class={{
                    [`${prefix()}-mark-text`]: true,
                    [`${prefix()}-mark-text-active`]: isInRange(mk),
                  }}
                  style={{
                    ...(isVertical()
                      ? { bottom: `${posPct(mk)}%` }
                      : isRTL()
                        ? { right: `${posPct(mk)}%` }
                        : { left: `${posPct(mk)}%` }),
                    ...parts().style,
                  }}
                  onPointerDown={(e) => e.stopPropagation()}
                  onClick={(e) => {
                    e.stopPropagation();
                    if (isAllDisabled()) return;
                    const cur = [...vals()];
                    if (isRange() && cur.length >= 2) {
                      const idx = findClosestEnabledHandle(cur, mk, isHandleDisabled);
                      if (idx < 0) return;
                      cur[idx] = mk;
                    } else if (!isHandleDisabled(0)) {
                      cur[0] = mk;
                    } else {
                      return;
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
