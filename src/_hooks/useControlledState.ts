import { createSignal, untrack, type Accessor } from "solid-js";
import { isFunc } from "_utils/is";

export interface UseControlledStateOptions<T> {
  value: Accessor<T | undefined>;
  defaultValue: T;
  /** Optional explicit controlled flag (e.g. Form-bound control whose value may legitimately reset to undefined). */
  isControlled?: Accessor<boolean>;
  onChange?: (val: T) => void;
}

export function useControlledState<T>(
  options: UseControlledStateOptions<T>
): [Accessor<T>, (next: T | ((prev: T) => T)) => void] {
  const [inner, setInner] = createSignal<T>(options.defaultValue as Exclude<T, Function>);

  const current: Accessor<T> = () => {
    const controlled = options.value();
    if (options.isControlled?.()) {
      return controlled !== undefined ? controlled : (undefined as T);
    }
    return controlled !== undefined ? controlled : inner();
  };

  const setValue = (next: T | ((prev: T) => T)) => {
    const prev = untrack(current);
    const resolved = isFunc(next) ? (next as (p: T) => T)(prev) : next;
    const controlledNow = untrack(() =>
      options.isControlled ? options.isControlled() : options.value() !== undefined
    );
    if (!controlledNow || resolved === undefined) {
      setInner(() => (resolved === undefined ? (options.defaultValue as T) : resolved));
    }
    if (!Object.is(prev, resolved)) {
      options.onChange?.(resolved);
    }
  };

  return [current, setValue];
}
