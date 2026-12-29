import { For, onSettled } from "solid-js";
import { clamp, cx, startPointerDrag } from "_utils/index";
import { formatGradientCss } from "./helpers";
import type { GradientStop } from "./types";

export interface GradientBarProps {
  prefix: string;
  stops: GradientStop[];
  activeStopIdx: number;
  onSelectStop: (idx: number, stop: GradientStop) => void;
  onMoveStop?: (idx: number, percent: number) => void;
  onAddStop?: (percent: number) => void;
  onRemoveStop?: (idx: number) => void;
  onDragComplete?: () => void;
}

export function GradientBar(props: GradientBarProps) {
  let trackRef: HTMLDivElement | undefined;
  let dragCleanup: (() => void) | undefined;

  onSettled(() => () => {
    dragCleanup?.();
    dragCleanup = undefined;
  });

  const clientXToPercent = (clientX: number, cachedRect?: DOMRect): number => {
    const rect = cachedRect ?? trackRef?.getBoundingClientRect();
    if (!rect || rect.width <= 0) return 0;
    return Math.round(clamp((clientX - rect.left) / rect.width, 0, 1) * 100);
  };

  const handleStopPointerDown = (e: PointerEvent, idx: number, stop: GradientStop) => {
    e.preventDefault();
    e.stopPropagation();
    props.onSelectStop(idx, stop);
    if (!props.onMoveStop || !trackRef) return;
    dragCleanup?.();
    const stopDrag = startPointerDrag({
      event: e,
      target: trackRef,
      eventMode: "pointer",
      measureRect: true,
      throttle: true,
      onMove: (ev, rect) => {
        props.onMoveStop?.(idx, clientXToPercent(ev.clientX, rect));
      },
      onEnd: (ev, canceled, rect) => {
        dragCleanup = undefined;
        if (!canceled && ev) {
          props.onMoveStop?.(idx, clientXToPercent(ev.clientX, rect));
        }
        props.onDragComplete?.();
      },
    });
    dragCleanup = () => {
      dragCleanup = undefined;
      stopDrag();
    };
  };

  return (
    <div class={`${props.prefix}-gradient-bar-wrap`}>
      <div
        ref={(el) => {
          trackRef = el;
        }}
        class={`${props.prefix}-gradient-bar`}
        style={{ background: formatGradientCss(props.stops) }}
        onClick={(e) => {
          if (e.target !== e.currentTarget || !props.onAddStop) return;
          props.onAddStop(clientXToPercent(e.clientX));
        }}
      >
        <For each={props.stops}>
          {(stop, idx) => (
            <button
              type="button"
              class={cx(
                `${props.prefix}-gradient-stop`,
                props.activeStopIdx === idx() && `${props.prefix}-gradient-stop-active`
              )}
              style={{ left: `${stop.percent}%`, background: stop.color }}
              aria-label={`Stop ${stop.percent}%`}
              aria-pressed={props.activeStopIdx === idx() ? "true" : "false"}
              onPointerDown={(e) => handleStopPointerDown(e, idx(), stop)}
              onClick={(e) => {
                e.stopPropagation();
                props.onSelectStop(idx(), stop);
              }}
              onKeyDown={(e) => {
                if ((e.key === "Delete" || e.key === "Backspace") && props.stops.length > 2) {
                  e.preventDefault();
                  props.onRemoveStop?.(idx());
                }
              }}
            />
          )}
        </For>
      </div>
    </div>
  );
}
