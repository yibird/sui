import { clamp, isString, startPointerDrag } from "_utils/index";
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
  const calc = (e: PointerEvent | MouseEvent, rect: DOMRect | undefined) => {
    const r = rect ?? el.getBoundingClientRect();
    const xr = r.width > 0 ? clamp((e.clientX - r.left) / r.width, 0, 1) : 0;
    const yr = r.height > 0 ? clamp((e.clientY - r.top) / r.height, 0, 1) : 0;
    onMove(xr, yr);
  };
  const startDrag = (e: PointerEvent | MouseEvent, isPointer: boolean) => {
    e.preventDefault();
    el.focus({ preventScroll: true });
    activeCleanup?.();
    let stop: (() => void) | undefined;
    const cleanup = () => {
      stop?.();
      cleanups.delete(cleanup);
      if (activeCleanup === cleanup) activeCleanup = undefined;
    };
    activeCleanup = cleanup;
    cleanups.add(cleanup);
    stop = startPointerDrag({
      event: e,
      target: el,
      eventMode: isPointer ? "pointer" : "mouse",
      capturePointer: isPointer,
      measureRect: true,
      throttle: true,
      onMove: (ev, rect) => calc(ev, rect),
      onEnd: (ev, canceled, rect) => {
        cleanups.delete(cleanup);
        if (activeCleanup === cleanup) activeCleanup = undefined;
        if (!canceled && ev) calc(ev, rect);
        onEnd();
      },
    });
    // Emit initial down position using cached rect from drag start
    calc(e, undefined);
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
