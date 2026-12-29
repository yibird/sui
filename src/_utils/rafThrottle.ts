export interface RafThrottleOptions {
  /**
   * When true, fires immediately on the first call in a frame and coalesces any
   * subsequent calls during that frame into a single trailing call on the next frame.
   * Defaults to false (trailing-only).
   */
  leading?: boolean;
}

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
export function rafThrottle<T extends (...args: any[]) => any>(
  fn: T,
  options?: RafThrottleOptions
): RafThrottledFunction<T> {
  const leading = Boolean(options?.leading);
  let rafId: number | undefined;
  let gen = 0;
  let hasPending = false;
  let lastArgs: Parameters<T> | undefined;
  let lastThis: unknown;

  const scheduleFrame = (cb: () => void) => {
    const myGen = ++gen;
    rafId = -1;
    const id = requestAnimationFrame(() => {
      if (gen === myGen) cb();
    });
    // Avoid overwriting rafId if requestAnimationFrame invoked cb synchronously.
    if (gen === myGen && rafId === -1) {
      rafId = id;
    }
  };

  const cancelFrame = () => {
    gen += 1;
    if (rafId !== undefined && rafId !== -1 && typeof cancelAnimationFrame === "function") {
      cancelAnimationFrame(rafId);
    }
    rafId = undefined;
  };

  const invokeSaved = () => {
    const args = lastArgs;
    const thisArg = lastThis;
    lastArgs = undefined;
    lastThis = undefined;
    hasPending = false;
    if (args) {
      fn.apply(thisArg, args);
    }
  };

  const runTrailing = () => {
    rafId = undefined;
    invokeSaved();
  };

  const onCooldown = () => {
    rafId = undefined;
    if (!hasPending) return;
    invokeSaved();
    if (typeof requestAnimationFrame === "function") {
      scheduleFrame(onCooldown);
    }
  };

  const saveCall = (thisArg: unknown, args: Parameters<T>): void => {
    lastThis = thisArg;
    lastArgs = args;
    hasPending = true;
  };

  const throttled = function (this: unknown, ...args: Parameters<T>): void {
    if (typeof requestAnimationFrame !== "function") {
      saveCall(this, args);
      invokeSaved();
      return;
    }
    if (leading) {
      if (rafId === undefined) {
        hasPending = false;
        lastArgs = undefined;
        lastThis = undefined;
        scheduleFrame(onCooldown);
        fn.apply(this, args);
        return;
      }
      saveCall(this, args);
      return;
    }
    saveCall(this, args);
    if (rafId !== undefined) return;
    scheduleFrame(runTrailing);
  } as RafThrottledFunction<T>;

  throttled.cancel = () => {
    cancelFrame();
    hasPending = false;
    lastArgs = undefined;
    lastThis = undefined;
  };

  throttled.flush = () => {
    if (leading) {
      if (!hasPending) return;
      cancelFrame();
      invokeSaved();
      return;
    }
    if (rafId === undefined) return;
    cancelFrame();
    invokeSaved();
  };

  throttled.pending = () => (leading ? hasPending : rafId !== undefined);

  return throttled;
}
