import { createContext, untrack } from "solid-js";
import type { JSX } from "@solidjs/web";
import { clamp, isFiniteNumber, isNumber, isObject } from "_utils/index";
import type { SplitterPanelProps } from "./types";

export const DOUBLE_CLICK_TIME_GAP = 300;

export interface RegisteredPanel {
  id: number;
  props: SplitterPanelProps;
}

export interface SplitterContextValue {
  registerPanel: (id: number, props: SplitterPanelProps) => void;
  unregisterPanel: (id: number) => void;
  getPanelIndex: (id: number) => number;
  getPanelSize: (index: number) => number | undefined;
  layout: () => "horizontal" | "vertical";
  panelClass: () => string;
  panelStyle: () => JSX.CSSProperties | undefined;
  destroyOnHidden: () => boolean;
  collapsing: () => boolean;
}

export const SplitterContext = createContext<SplitterContextValue>({
  registerPanel: () => {},
  unregisterPanel: () => {},
  getPanelIndex: () => 0,
  getPanelSize: () => undefined,
  layout: () => "horizontal",
  panelClass: () => "",
  panelStyle: () => undefined,
  destroyOnHidden: () => false,
  collapsing: () => false,
});

let panelSeq = 0;

export function nextPanelId(): number {
  return ++panelSeq;
}

export function isNestedDraggerStyle(
  val: unknown
): val is { default?: JSX.CSSProperties; active?: JSX.CSSProperties } {
  return isObject(val) && ("default" in val || "active" in val);
}

export function parseSizeToPx(val: number | string | undefined, total: number): number | undefined {
  if (val === undefined) return undefined;
  if (isNumber(val)) return val;
  const trimmed = val.trim();
  if (trimmed.endsWith("%")) {
    const pct = parseFloat(trimmed);
    return isFiniteNumber(pct) ? (pct / 100) * total : undefined;
  }
  if (trimmed.endsWith("px")) {
    const px = parseFloat(trimmed);
    return isFiniteNumber(px) ? px : undefined;
  }
  const num = parseFloat(trimmed);
  return isFiniteNumber(num) ? num : undefined;
}

export function computeInitialPanelSizes(list: RegisteredPanel[], total: number): number[] {
  const resolved: (number | undefined)[] = list.map((p) => {
    const target = untrack(() => p.props.size ?? p.props.defaultSize);
    return parseSizeToPx(target, total);
  });
  const fixedSum = resolved.reduce<number>((acc, v) => acc + (v ?? 0), 0);
  const flexCount = resolved.filter((v) => v === undefined).length;
  const flexSize = flexCount > 0 ? Math.max(0, (total - fixedSum) / flexCount) : 0;
  return resolved.map((v) => v ?? flexSize);
}

export function computeControlledPanelSizes(
  controlledList: Array<number | string | undefined>,
  total: number
): number[] {
  const parsed = controlledList.map((s) => parseSizeToPx(s, total));
  const controlledSum = parsed.reduce<number>((acc, v) => acc + (v ?? 0), 0);
  const flexCount = parsed.filter((v) => v === undefined).length;
  const flexEach = flexCount > 0 ? Math.max(0, (total - controlledSum) / flexCount) : 0;
  return parsed.map((v) => v ?? flexEach);
}

export function applyPairDelta(
  barIdx: number,
  startSizes: number[],
  delta: number,
  panels: RegisteredPanel[],
  total: number
): number[] {
  const next = [...startSizes];
  const leftPanel = panels[barIdx]?.props;
  const rightPanel = panels[barIdx + 1]?.props;

  const minL = parseSizeToPx(leftPanel?.min, total) ?? 0;
  const maxL = parseSizeToPx(leftPanel?.max, total) ?? total;
  const minR = parseSizeToPx(rightPanel?.min, total) ?? 0;
  const maxR = parseSizeToPx(rightPanel?.max, total) ?? total;

  const pairTotal = startSizes[barIdx] + startSizes[barIdx + 1];
  const newL = clamp(
    startSizes[barIdx] + delta,
    Math.max(minL, pairTotal - maxR),
    Math.min(maxL, pairTotal - minR)
  );
  next[barIdx] = newL;
  next[barIdx + 1] = pairTotal - newL;
  return next;
}

export function computeBarAriaBounds(
  barIdx: number,
  sizes: number[],
  panels: RegisteredPanel[],
  total: number
): { ariaNow: number; ariaMin: number; ariaMax: number } {
  const safeTotal = Math.max(1, total);
  const leftPanel = panels[barIdx]?.props;
  const rightPanel = panels[barIdx + 1]?.props;
  const pairTotal = (sizes[barIdx] ?? 0) + (sizes[barIdx + 1] ?? 0);

  const minL = parseSizeToPx(leftPanel?.min, safeTotal) ?? 0;
  const maxL = parseSizeToPx(leftPanel?.max, safeTotal) ?? safeTotal;
  const minR = parseSizeToPx(rightPanel?.min, safeTotal) ?? 0;
  const maxR = parseSizeToPx(rightPanel?.max, safeTotal) ?? safeTotal;

  const lowerPx = Math.max(minL, pairTotal - maxR);
  const upperPx = Math.min(maxL, pairTotal - minR);

  const ariaNow = Math.round(((sizes[barIdx] ?? 0) / safeTotal) * 100);
  const ariaMin = Math.round(clamp((lowerPx / safeTotal) * 100, 0, 100));
  const ariaMax = Math.round(clamp((upperPx / safeTotal) * 100, ariaMin, 100));
  return { ariaNow, ariaMin, ariaMax };
}
