import { clamp, isFunc, isString } from "_utils/index";
import type { GradientStop } from "./types";

export function parseGradientInput(raw: unknown): GradientStop[] | null {
  if (Array.isArray(raw) && raw.length >= 2) {
    return raw.map((s) => ({
      color: isString(s.color) ? s.color : String(s.color),
      percent: Number(s.percent ?? 0),
    }));
  }
  return null;
}

export function formatGradientCss(stops: GradientStop[]): string {
  const sorted = stops.toSorted((a, b) => a.percent - b.percent);
  return `linear-gradient(90deg, ${sorted.map((s) => `${s.color} ${s.percent}%`).join(", ")})`;
}

export function bindColorPickerDrag(
  el: HTMLElement,
  onMove: (xRatio: number, yRatio: number) => void,
  onEnd: () => void,
  cleanups: Set<() => void>
) {
  let lastPointerTime = 0;
  let activeCleanup: (() => void) | undefined;
  const calc = (e: PointerEvent | MouseEvent) => {
    const rect = el.getBoundingClientRect();
    const xr = rect.width > 0 ? clamp((e.clientX - rect.left) / rect.width, 0, 1) : 0;
    const yr = rect.height > 0 ? clamp((e.clientY - rect.top) / rect.height, 0, 1) : 0;
    onMove(xr, yr);
  };
  const startDrag = (e: PointerEvent | MouseEvent, isPointer: boolean) => {
    e.preventDefault();
    el.focus({ preventScroll: true });
    const pointerId = isPointer && "pointerId" in e ? e.pointerId : undefined;
    if (pointerId !== undefined && isFunc(el.setPointerCapture)) {
      try {
        el.setPointerCapture(pointerId);
      } catch {
        // Ignore capture errors in synthetic test environments
      }
    }
    calc(e);
    let ended = false;
    const moveEvent = isPointer ? "pointermove" : "mousemove";
    const upEvent = isPointer ? "pointerup" : "mouseup";
    const move = (ev: Event) => calc(ev as PointerEvent | MouseEvent);
    const cleanup = () => {
      window.removeEventListener(moveEvent, move);
      window.removeEventListener(upEvent, finish);
      window.removeEventListener("pointercancel", finish);
      window.removeEventListener("blur", finish);
      cleanups.delete(cleanup);
      if (activeCleanup === cleanup) activeCleanup = undefined;
    };
    const finish = () => {
      if (ended) return;
      ended = true;
      if (pointerId !== undefined && isFunc(el.releasePointerCapture)) {
        try {
          el.releasePointerCapture(pointerId);
        } catch {
          // Ignore release errors
        }
      }
      cleanup();
      onEnd();
    };
    activeCleanup?.();
    activeCleanup = cleanup;
    window.addEventListener(moveEvent, move, { passive: true });
    window.addEventListener(upEvent, finish);
    if (isPointer) window.addEventListener("pointercancel", finish);
    window.addEventListener("blur", finish);
    cleanups.add(cleanup);
  };
  const handlePointerDown = (e: PointerEvent) => {
    lastPointerTime = Date.now();
    startDrag(e, true);
  };
  const handleMouseDown = (e: MouseEvent) => {
    if (Date.now() - lastPointerTime < 500) return;
    startDrag(e, false);
  };
  el.addEventListener("pointerdown", handlePointerDown);
  el.addEventListener("mousedown", handleMouseDown);
  const unbindEl = () => {
    activeCleanup?.();
    el.removeEventListener("pointerdown", handlePointerDown);
    el.removeEventListener("mousedown", handleMouseDown);
    cleanups.delete(unbindEl);
  };
  cleanups.add(unbindEl);
}
