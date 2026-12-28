import { debounce, type DebouncedFunction } from "./debounce";

export interface ThrottleOptions {
  /** Invoke on the leading edge of the timeout. Defaults to `true`. */
  leading?: boolean;
  /** Invoke on the trailing edge of the timeout. Defaults to `true`. */
  trailing?: boolean;
}

/**
 * Creates a throttled function that invokes `fn` at most once per `wait` milliseconds.
 */
export function throttle<T extends (...args: any[]) => any>(
  fn: T,
  wait = 0,
  options: ThrottleOptions = {}
): DebouncedFunction<T> {
  const leading = options.leading !== false;
  const trailing = options.trailing !== false;
  return debounce(fn, wait, {
    leading,
    trailing,
    maxWait: wait,
  });
}
