import { onSettled } from "solid-js";
import {
  rafThrottle,
  type RafThrottledFunction,
  type RafThrottleOptions,
} from "_utils/rafThrottle";

/**
 * Coalesces repeated calls into at most one invocation per animation frame and
 * automatically cancels any pending frame when the owning Solid scope is disposed.
 */
export function useRafFn<T extends (...args: any[]) => any>(
  fn: T,
  options?: RafThrottleOptions
): RafThrottledFunction<T> {
  const scheduled = rafThrottle(fn, options);
  onSettled(() => () => {
    scheduled.cancel();
  });
  return scheduled;
}
