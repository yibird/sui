import { createSignal, type Accessor } from "solid-js";

export interface UseControlledStateOptions<T> {
  value: Accessor<T | undefined>;
  defaultValue: T;
  onChange?: (val: T) => void;
}

export function useControlledState<T>(
  options: UseControlledStateOptions<T>
): [Accessor<T>, (next: T | ((prev: T) => T)) => void] {
  const [inner, setInner] = createSignal<T>(options.defaultValue as Exclude<T, Function>);

  const current: Accessor<T> = () => {
    const controlled = options.value();
    return controlled !== undefined ? controlled : inner();
  };

  const setValue = (next: T | ((prev: T) => T)) => {
    const prev = current();
    const resolved = typeof next === "function" ? (next as (p: T) => T)(prev) : next;
    if (options.value() === undefined) {
      setInner(() => resolved);
    }
    if (!Object.is(prev, resolved)) {
      options.onChange?.(resolved);
    }
  };

  return [current, setValue];
}
