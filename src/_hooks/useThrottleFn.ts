import { onSettled } from "solid-js";
import type { DebouncedFunction } from "_utils/debounce";
import { throttle, type ThrottleOptions } from "_utils/throttle";

/**
 * Creates a throttled version of `fn` that automatically cancels any pending
 * trailing invocation when the owning Solid scope is disposed.
 */
export function useThrottleFn<T extends (...args: any[]) => any>(
  fn: T,
  wait = 0,
  options?: ThrottleOptions
): DebouncedFunction<T> {
  const throttled = throttle(fn, wait, options);
  onSettled(() => () => {
    throttled.cancel();
  });
  return throttled;
}
