import { onSettled } from "solid-js";
import { rafThrottle, type RafThrottledFunction } from "_utils/rafThrottle";

/**
 * Coalesces repeated calls into at most one invocation per animation frame and
 * automatically cancels any pending frame when the owning Solid scope is disposed.
 */
export function useRafFn<T extends (...args: any[]) => any>(fn: T): RafThrottledFunction<T> {
  const scheduled = rafThrottle(fn);
  onSettled(() => () => {
    scheduled.cancel();
  });
  return scheduled;
}
