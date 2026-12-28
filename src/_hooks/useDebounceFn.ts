import { onSettled } from "solid-js";
import { debounce, type DebouncedFunction, type DebounceOptions } from "_utils/debounce";

/**
 * Creates a debounced version of `fn` that automatically cancels any pending
 * invocation when the owning Solid scope is disposed.
 */
export function useDebounceFn<T extends (...args: any[]) => any>(
  fn: T,
  wait = 0,
  options?: DebounceOptions
): DebouncedFunction<T> {
  const debounced = debounce(fn, wait, options);
  onSettled(() => () => {
    debounced.cancel();
  });
  return debounced;
}
