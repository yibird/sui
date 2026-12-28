export interface DebounceOptions {
  /** Invoke on the leading edge of the timeout. Defaults to `false`. */
  leading?: boolean;
  /** Invoke on the trailing edge of the timeout. Defaults to `true`. */
  trailing?: boolean;
  /** Maximum time (ms) `fn` is allowed to be delayed before it is invoked. */
  maxWait?: number;
}

export type DebouncedFunction<T extends (...args: any[]) => any> = ((
  ...args: Parameters<T>
) => ReturnType<T> | undefined) & {
  cancel: () => void;
  flush: () => ReturnType<T> | undefined;
  pending: () => boolean;
};

/**
 * Creates a debounced function that delays invoking `fn` until after `wait`
 * milliseconds have elapsed since the last time the debounced function was called.
 */
export function debounce<T extends (...args: any[]) => any>(
  fn: T,
  wait = 0,
  options: DebounceOptions = {}
): DebouncedFunction<T> {
  const waitMs = Math.max(0, wait);
  const leading = Boolean(options.leading);
  const trailing = options.trailing !== false;
  const hasMaxWait = options.maxWait !== undefined;
  const maxWait = hasMaxWait ? Math.max(options.maxWait!, waitMs) : 0;

  let timerId: ReturnType<typeof setTimeout> | undefined;
  let lastArgs: Parameters<T> | undefined;
  let lastThis: unknown;
  let lastCallTime: number | undefined;
  let lastInvokeTime = 0;
  let result: ReturnType<T> | undefined;

  const invoke = (time: number): ReturnType<T> | undefined => {
    const args = lastArgs;
    const thisArg = lastThis;
    lastArgs = undefined;
    lastThis = undefined;
    lastInvokeTime = time;
    if (args) {
      result = fn.apply(thisArg, args) as ReturnType<T>;
    }
    return result;
  };

  const remainingWait = (time: number): number => {
    const timeSinceLastCall = time - (lastCallTime ?? 0);
    const timeSinceLastInvoke = time - lastInvokeTime;
    const timeWaiting = waitMs - timeSinceLastCall;
    return hasMaxWait ? Math.min(timeWaiting, maxWait - timeSinceLastInvoke) : timeWaiting;
  };

  const shouldInvoke = (time: number): boolean => {
    if (lastCallTime === undefined) return true;
    const timeSinceLastCall = time - lastCallTime;
    const timeSinceLastInvoke = time - lastInvokeTime;
    return (
      timeSinceLastCall >= waitMs ||
      timeSinceLastCall < 0 ||
      (hasMaxWait && timeSinceLastInvoke >= maxWait)
    );
  };

  const trailingEdge = (time: number): ReturnType<T> | undefined => {
    timerId = undefined;
    if (trailing && lastArgs) {
      return invoke(time);
    }
    lastArgs = undefined;
    lastThis = undefined;
    return result;
  };

  const timerExpired = (): void => {
    const time = Date.now();
    if (shouldInvoke(time)) {
      trailingEdge(time);
      return;
    }
    timerId = setTimeout(timerExpired, Math.max(0, remainingWait(time)));
  };

  const leadingEdge = (time: number): ReturnType<T> | undefined => {
    lastInvokeTime = time;
    timerId = setTimeout(timerExpired, waitMs);
    return leading ? invoke(time) : result;
  };

  const saveCall = (thisArg: unknown, args: Parameters<T>): void => {
    lastThis = thisArg;
    lastArgs = args;
  };

  const debounced = function (this: unknown, ...args: Parameters<T>): ReturnType<T> | undefined {
    const time = Date.now();
    const isInvoking = shouldInvoke(time);

    saveCall(this, args);
    lastCallTime = time;

    if (isInvoking) {
      if (timerId === undefined) {
        return leadingEdge(time);
      }
      if (hasMaxWait) {
        clearTimeout(timerId);
        timerId = setTimeout(timerExpired, waitMs);
        return invoke(time);
      }
    }

    if (timerId === undefined) {
      timerId = setTimeout(timerExpired, hasMaxWait ? Math.max(0, remainingWait(time)) : waitMs);
    }
    return result;
  } as DebouncedFunction<T>;

  debounced.cancel = () => {
    if (timerId !== undefined) {
      clearTimeout(timerId);
      timerId = undefined;
    }
    lastInvokeTime = 0;
    lastCallTime = undefined;
    lastArgs = undefined;
    lastThis = undefined;
  };

  debounced.flush = () => {
    if (timerId === undefined) return result;
    clearTimeout(timerId);
    return trailingEdge(Date.now());
  };

  debounced.pending = () => timerId !== undefined;

  return debounced;
}
