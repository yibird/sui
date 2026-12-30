import type { JSX } from "@solidjs/web";
import { clamp, isObject } from "_utils/index";
import type { SliderMarks, SliderValue } from "./types";

export const arraysEqual = (a: number[], b: number[]) =>
  a.length === b.length && a.every((v, i) => v === b[i]);

export const pickIndexed = <T>(prop: T | T[] | undefined, idx: number): T | undefined =>
  Array.isArray(prop) ? prop[idx] : prop;

export function normalizeSliderValues(
  value: SliderValue | undefined,
  isRange: boolean,
  min: number
): number[] {
  if (isRange) {
    if (Array.isArray(value)) return value.length > 0 ? [...value] : [min];
    return [min, Number(value) || min];
  }
  return [Array.isArray(value) ? (value[0] ?? min) : Number(value ?? min)];
}

export function isSliderHandleDisabled(
  disabledProp: boolean | boolean[] | undefined,
  formDisabled: boolean,
  idx: number
): boolean {
  if (Array.isArray(disabledProp)) return !!disabledProp[idx];
  return formDisabled;
}

export function isAllSliderDisabled(
  disabledProp: boolean | boolean[] | undefined,
  formDisabled: boolean,
  vals: number[]
): boolean {
  if (Array.isArray(disabledProp)) {
    if (vals.length === 0) return false;
    for (let i = 0; i < vals.length; i++) {
      if (!disabledProp[i]) return false;
    }
    return true;
  }
  return formDisabled;
}

export function hasAnySliderHandleDisabled(
  disabledProp: boolean | boolean[] | undefined,
  formDisabled: boolean,
  vals: number[]
): boolean {
  if (Array.isArray(disabledProp)) {
    return vals.some((_, i) => !!(disabledProp as boolean[])[i]);
  }
  return formDisabled;
}

export function valueToPct(num: number, min: number, max: number, reverse: boolean): number {
  const span = max - min;
  if (span <= 0) return 0;
  const pct = clamp(((num - min) / span) * 100, 0, 100);
  return reverse ? 100 - pct : pct;
}

export function snapSliderValue(
  raw: number,
  min: number,
  max: number,
  step: number | null,
  marks: SliderMarks | undefined
): number {
  const clamped = clamp(raw, min, max);
  if (step === null) {
    const markNums = Object.keys(marks ?? {}).map(Number);
    if (markNums.length === 0) return clamped;
    let best = markNums[0];
    for (const m of markNums) {
      if (Math.abs(m - clamped) < Math.abs(best - clamped)) best = m;
    }
    return best;
  }
  const decimals = (String(step).split(".")[1] ?? "").length;
  const stepped = Math.round((clamped - min) / step) * step + min;
  return Number(clamp(stepped, min, max).toFixed(decimals));
}

export function clientPosToSliderValue(
  e: PointerEvent | MouseEvent,
  railEl: HTMLDivElement | undefined,
  opts: {
    min: number;
    max: number;
    step: number | null;
    marks: SliderMarks | undefined;
    isVertical: boolean;
    reverse: boolean;
  },
  cachedRect?: DOMRect
): number {
  if (!railEl && !cachedRect) return opts.min;
  const rect = cachedRect ?? railEl!.getBoundingClientRect();
  let ratio: number;
  if (opts.isVertical) {
    ratio = rect.height > 0 ? (rect.bottom - e.clientY) / rect.height : 0;
  } else {
    ratio = rect.width > 0 ? (e.clientX - rect.left) / rect.width : 0;
  }
  if (opts.reverse) ratio = 1 - ratio;
  ratio = clamp(ratio, 0, 1);
  return snapSliderValue(
    opts.min + ratio * (opts.max - opts.min),
    opts.min,
    opts.max,
    opts.step,
    opts.marks
  );
}

export function isOutOfSliderDeleteRange(
  e: PointerEvent | MouseEvent,
  railEl: HTMLDivElement | undefined,
  isEditable: boolean,
  isVertical: boolean,
  cachedRect?: DOMRect
): boolean {
  if ((!railEl && !cachedRect) || !isEditable) return false;
  const rect = cachedRect ?? railEl!.getBoundingClientRect();
  if (isVertical) {
    const cx = rect.left + rect.width / 2;
    return Math.abs(e.clientX - cx) > 50;
  }
  const cy = rect.top + rect.height / 2;
  return Math.abs(e.clientY - cy) > 50;
}

export function getSortedMarkKeys(marks: SliderMarks | undefined): number[] {
  return Object.keys(marks ?? {})
    .map(Number)
    .filter((n) => Number.isFinite(n))
    .toSorted((a, b) => a - b);
}

export function getSliderDotKeys(
  markKeys: number[],
  dots: boolean | undefined,
  min: number,
  max: number,
  step: number | null
): number[] {
  if (!dots) return markKeys;
  const st = step ?? 1;
  if (st <= 0) return markKeys;
  const span = max - min;
  const count = Math.floor(span / st);
  const set = new Set<number>(markKeys);
  if (count > 100) {
    set.add(min);
    set.add(max);
  } else {
    for (let i = 0; i <= count; i++) {
      set.add(Number((min + i * st).toFixed(6)));
    }
  }
  return Array.from(set).toSorted((a, b) => a - b);
}

export function computeRangeBounds(vals: number[], toPct: (n: number) => number) {
  const pcts = vals.map(toPct);
  const startPct = Math.min(...pcts);
  const endPct = Math.max(...pcts);
  return { startPct, endPct, size: Math.max(0, endPct - startPct) };
}

export function computeRangeSegments(
  vals: number[],
  bounds: { startPct: number; size: number },
  toPct: (n: number) => number
): Array<{ start: number; size: number }> {
  const arr = [...vals].toSorted((a, b) => a - b);
  if (arr.length < 2) return [{ start: 0, size: 100 }];
  const segments: Array<{ start: number; size: number }> = [];
  for (let i = 0; i < arr.length - 1; i++) {
    const p1 = toPct(arr[i]);
    const p2 = toPct(arr[i + 1]);
    const segMin = Math.min(p1, p2);
    const segMax = Math.max(p1, p2);
    const relStart = bounds.size > 0 ? ((segMin - bounds.startPct) / bounds.size) * 100 : 0;
    const relSize = bounds.size > 0 ? ((segMax - segMin) / bounds.size) * 100 : 100;
    segments.push({ start: relStart, size: relSize });
  }
  return segments;
}

export function computeRangeMinMax(
  vals: number[],
  isRange: boolean,
  min: number,
  startPoint?: number
): [number, number] {
  if (isRange) {
    let lo = Infinity;
    let hi = -Infinity;
    for (const v of vals) {
      if (v < lo) lo = v;
      if (v > hi) hi = v;
    }
    return [lo, hi];
  }
  const anchor = startPoint ?? min;
  const first = vals[0] ?? min;
  return anchor <= first ? [anchor, first] : [first, anchor];
}

export function findClosestEnabledHandle(
  cur: number[],
  targetVal: number,
  isHandleDisabled: (idx: number) => boolean
): number {
  let bestDist = Infinity;
  let found = -1;
  for (let i = 0; i < cur.length; i++) {
    if (isHandleDisabled(i)) continue;
    const d = Math.abs(targetVal - cur[i]);
    if (d < bestDist) {
      bestDist = d;
      found = i;
    }
  }
  return found;
}

export function getMarkEntryParts(entry: SliderMarks[number] | undefined): {
  rawLabel: JSX.Element;
  style?: JSX.CSSProperties;
} {
  const isObj = isObject(entry);
  const rawLabel =
    isObj && "label" in (entry as Record<string, unknown>)
      ? (entry as { label?: JSX.Element }).label
      : (entry as JSX.Element);
  const style =
    isObj && "style" in (entry as Record<string, unknown>)
      ? (entry as { style?: JSX.CSSProperties }).style
      : undefined;
  return { rawLabel, style };
}
