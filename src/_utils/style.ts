import { isFiniteNumber, isNullish, isNumber } from "./is";

export function toPx(value: number | string | undefined): string | undefined {
  if (isNullish(value) || value === "") return undefined;
  return isNumber(value) ? `${value}px` : value;
}

export function isNumeric(value: unknown): value is number {
  return isFiniteNumber(value);
}

export function clamp(val: number, min: number, max: number): number {
  return Math.min(Math.max(val, min), max);
}
