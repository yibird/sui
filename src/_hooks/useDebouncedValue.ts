import { createEffect, createSignal, onSettled, untrack, type Accessor } from "solid-js";
import { debounce, type DebounceOptions } from "_utils/debounce";

/**
 * Returns a reactive accessor whose updates lag behind `source` using `debounce`.
 * Pending updates are cancelled automatically when the owning scope is disposed.
 */
export function useDebouncedValue<T>(
  source: Accessor<T>,
  wait = 0,
  options?: DebounceOptions
): Accessor<T> {
  const [value, setValue] = createSignal<T>(untrack(source) as Exclude<T, Function>);
  const debouncedSet = debounce(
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
        debouncedSet.cancel();
        setValue(() => next);
        return;
      }
      debouncedSet(next);
    },
    { defer: true }
  );

  onSettled(() => () => {
    debouncedSet.cancel();
  });

  return value;
}
