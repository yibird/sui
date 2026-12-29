import type { JSX } from "@solidjs/web";

/**
 * Zero-allocation shallow equality check for plain objects using `Object.is`.
 */
export function shallowEqualObj<T extends Record<string, any>>(
  a: T | undefined | null,
  b: T | undefined | null
): boolean {
  if (a === b) return true;
  if (!a || !b) return false;
  let countA = 0;
  for (const key in a) {
    if (!Object.hasOwn(a, key)) continue;
    countA += 1;
    if (!Object.hasOwn(b, key) || !Object.is(a[key], b[key])) {
      return false;
    }
  }
  let countB = 0;
  for (const key in b) {
    if (!Object.hasOwn(b, key)) continue;
    countB += 1;
    if (countB > countA) return false;
  }
  return countA === countB;
}

export function shallowEqualStyle(
  a: JSX.CSSProperties | undefined,
  b: JSX.CSSProperties | undefined
): boolean {
  return shallowEqualObj(
    a as Record<string, unknown> | undefined,
    b as Record<string, unknown> | undefined
  );
}
