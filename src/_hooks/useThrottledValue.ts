import { createEffect, createSignal, onSettled, untrack, type Accessor } from "solid-js";
import { throttle, type ThrottleOptions } from "_utils/throttle";

/**
 * Returns a reactive accessor whose updates are throttled behind `source`.
 * Pending trailing updates are cancelled automatically when the owning scope is disposed.
 */
export function useThrottledValue<T>(
  source: Accessor<T>,
  wait = 0,
  options?: ThrottleOptions
): Accessor<T> {
  const [value, setValue] = createSignal<T>(untrack(source) as Exclude<T, Function>);
  const throttledSet = throttle(
    (next: T) => {
      setValue(() => next);
    },
    wait,
    options
  );

  createEffect(
    source,
    (next) => {
      if (wait <= 0) {
        throttledSet.cancel();
        setValue(() => next);
        return;
      }
      throttledSet(next);
    },
    { defer: true }
  );

  onSettled(() => () => {
    throttledSet.cancel();
  });

  return value;
}
