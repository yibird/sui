export type RafThrottledFunction<T extends (...args: any[]) => any> = ((
  ...args: Parameters<T>
) => void) & {
  cancel: () => void;
  flush: () => void;
  pending: () => boolean;
};

/**
 * Coalesces repeated calls into at most one invocation per animation frame,
 * passing the most recent arguments. Falls back to synchronous execution when
 * `requestAnimationFrame` is unavailable.
 */
export function rafThrottle<T extends (...args: any[]) => any>(fn: T): RafThrottledFunction<T> {
  let rafId: number | undefined;
  let lastArgs: Parameters<T> | undefined;
  let lastThis: unknown;

  const run = () => {
    rafId = undefined;
    const args = lastArgs;
    const thisArg = lastThis;
    lastArgs = undefined;
    lastThis = undefined;
    if (args) {
      fn.apply(thisArg, args);
    }
  };

  const saveCall = (thisArg: unknown, args: Parameters<T>): void => {
    lastThis = thisArg;
    lastArgs = args;
  };

  const throttled = function (this: unknown, ...args: Parameters<T>): void {
    saveCall(this, args);
    if (typeof requestAnimationFrame !== "function") {
      run();
      return;
    }
    if (rafId !== undefined) return;
    rafId = requestAnimationFrame(run);
  } as RafThrottledFunction<T>;

  throttled.cancel = () => {
    if (rafId !== undefined && typeof cancelAnimationFrame === "function") {
      cancelAnimationFrame(rafId);
    }
    rafId = undefined;
    lastArgs = undefined;
    lastThis = undefined;
  };

  throttled.flush = () => {
    if (rafId === undefined) return;
    if (typeof cancelAnimationFrame === "function") {
      cancelAnimationFrame(rafId);
    }
    run();
  };

  throttled.pending = () => rafId !== undefined;

  return throttled;
}
