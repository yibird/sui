/**
 * Returns a wrapper that invokes `fn` at most once and caches its return value
 * for all subsequent calls.
 */
export function once<T extends (...args: any[]) => any>(fn: T): T {
  let called = false;
  let value: ReturnType<T>;
  return function (this: unknown, ...args: Parameters<T>): ReturnType<T> {
    if (!called) {
      called = true;
      value = fn.apply(this, args) as ReturnType<T>;
    }
    return value;
  } as T;
}
