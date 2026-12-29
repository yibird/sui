import { isBrowser } from "./dom";
import { isFunc } from "./is";
import { rafThrottle } from "./rafThrottle";

export interface PointerDragOptions {
  event: PointerEvent | MouseEvent;
  target?: HTMLElement | null;
  eventMode?: "pointer" | "mouse";
  capturePointer?: boolean;
  measureRect?: boolean;
  throttle?: boolean;
  onMove: (ev: PointerEvent | MouseEvent, rect: DOMRect | undefined) => void;
  onEnd?: (
    ev: PointerEvent | MouseEvent | undefined,
    canceled: boolean,
    rect: DOMRect | undefined
  ) => void;
}

/**
 * Starts a pointer/mouse drag session with passive move handling, optional pointer capture,
 * single-shot bounding-rect caching on drag start, leading+trailing rAF throttling,
 * blur/cancel safety, and an idempotent `stop()` cleanup that does not trigger `onEnd`.
 */
export function startPointerDrag(options: PointerDragOptions): () => void {
  if (!isBrowser) return () => {};

  const { event, target, capturePointer = false, measureRect = false, throttle = true } = options;
  const isPointer =
    options.eventMode !== undefined ? options.eventMode === "pointer" : "pointerId" in event;
  const pointerId = isPointer && "pointerId" in event ? event.pointerId : undefined;
  const rect = measureRect && target ? target.getBoundingClientRect() : undefined;

  if (capturePointer && target && pointerId !== undefined && isFunc(target.setPointerCapture)) {
    try {
      target.setPointerCapture(pointerId);
    } catch {
      // Ignore capture errors in synthetic test environments
    }
  }

  const moveEvent = isPointer ? "pointermove" : "mousemove";
  const upEvent = isPointer ? "pointerup" : "mouseup";

  const invokeMove = (ev: PointerEvent | MouseEvent) => {
    options.onMove(ev, rect);
  };
  const throttledMove = throttle ? rafThrottle(invokeMove, { leading: true }) : null;
  const onMove = (ev: Event) => {
    if (throttledMove) throttledMove(ev as PointerEvent | MouseEvent);
    else invokeMove(ev as PointerEvent | MouseEvent);
  };

  let stopped = false;

  const cleanup = () => {
    if (stopped) return false;
    stopped = true;
    throttledMove?.cancel();
    window.removeEventListener(moveEvent, onMove);
    window.removeEventListener(upEvent, onUp);
    if (isPointer) window.removeEventListener("pointercancel", onCancel);
    window.removeEventListener("blur", onBlur);
    if (
      capturePointer &&
      target &&
      pointerId !== undefined &&
      isFunc(target.releasePointerCapture)
    ) {
      try {
        target.releasePointerCapture(pointerId);
      } catch {
        // Ignore release errors
      }
    }
    return true;
  };

  const onUp = (ev: Event) => {
    if (!cleanup()) return;
    options.onEnd?.(ev as PointerEvent | MouseEvent, false, rect);
  };

  const onCancel = (ev: Event) => {
    if (!cleanup()) return;
    options.onEnd?.(ev as PointerEvent | MouseEvent, true, rect);
  };

  const onBlur = () => {
    if (!cleanup()) return;
    options.onEnd?.(undefined, true, rect);
  };

  window.addEventListener(moveEvent, onMove, { passive: true });
  window.addEventListener(upEvent, onUp);
  if (isPointer) window.addEventListener("pointercancel", onCancel);
  window.addEventListener("blur", onBlur);

  return () => {
    cleanup();
  };
}
