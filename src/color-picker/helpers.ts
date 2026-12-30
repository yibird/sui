import { clamp, isString, startPointerDrag } from "_utils/index";
import type { GradientStop } from "./types";

function splitTopLevelCommas(input: string): string[] {
  const parts: string[] = [];
  let depth = 0;
  let start = 0;
  for (let i = 0; i < input.length; i++) {
    const ch = input[i];
    if (ch === "(") depth += 1;
    else if (ch === ")") {
      depth -= 1;
      if (depth < 0) return [];
    } else if (ch === "," && depth === 0) {
      parts.push(input.slice(start, i).trim());
      start = i + 1;
    }
  }
  if (depth !== 0) return [];
  const tail = input.slice(start).trim();
  if (tail) parts.push(tail);
  return parts;
}

const GRADIENT_DIRECTION_RE =
  /^(?:to\s+(?:left|right|top|bottom)(?:\s+(?:left|right|top|bottom))?|[+-]?(?:\d+\.?\d*|\.\d+)(?:deg|rad|grad|turn)|0)$/i;
const GRADIENT_STOP_PCT_RE =
  /^(.*?)\s+([+-]?(?:\d+\.?\d*|\.\d+))%(?:\s+[+-]?(?:\d+\.?\d*|\.\d+)%)?$/;

function parseGradientCssString(raw: string): GradientStop[] | null {
  const trimmed = raw.trim();
  const match = /^linear-gradient\(([\s\S]+)\)$/i.exec(trimmed);
  if (!match) return null;
  const parts = splitTopLevelCommas(match[1]);
  if (parts.length < 2) return null;
  const stopParts = GRADIENT_DIRECTION_RE.test(parts[0]) ? parts.slice(1) : parts;
  if (stopParts.length < 2) return null;

  const parsed: Array<{ color: string; percent: number | null }> = [];
  for (const part of stopParts) {
    if (!part) return null;
    const pctMatch = GRADIENT_STOP_PCT_RE.exec(part);
    if (pctMatch) {
      const color = pctMatch[1].trim();
      const pct = Number(pctMatch[2]);
      if (!color || !Number.isFinite(pct)) return null;
      parsed.push({ color, percent: clamp(pct, 0, 100) });
    } else {
      parsed.push({ color: part, percent: null });
    }
  }

  return parsed.map((item, idx) => ({
    color: item.color,
    percent:
      item.percent !== null
        ? item.percent
        : idx === 0
          ? 0
          : idx === parsed.length - 1
            ? 100
            : Math.round((idx / (parsed.length - 1)) * 100),
  }));
}

export function parseGradientInput(raw: unknown): GradientStop[] | null {
  if (Array.isArray(raw) && raw.length >= 2) {
    return raw.map((s) => ({
      color: isString(s.color) ? s.color : String(s.color),
      percent: Number(s.percent ?? 0),
    }));
  }
  if (isString(raw)) {
    return parseGradientCssString(raw);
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
