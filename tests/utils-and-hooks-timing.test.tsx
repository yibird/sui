import { afterEach, describe, expect, it, vi } from "vitest";
import { render } from "@solidjs/web";
import { createSignal, flush, type Accessor } from "solid-js";
import {
  clamp,
  debounce,
  nextFrame,
  once,
  rafThrottle,
  throttle,
  useDebouncedValue,
  useDebounceFn,
  useRafFn,
  useThrottledValue,
  useThrottleFn,
  type DebouncedFunction,
  type RafThrottledFunction,
} from "@sui";

const cleanups: Array<() => void> = [];

function mount(fn: () => unknown) {
  const container = document.createElement("div");
  document.body.appendChild(container);
  const dispose = render(fn as never, container);
  flush();
  let disposed = false;
  const destroy = () => {
    if (disposed) return;
    disposed = true;
    dispose();
    container.remove();
  };
  cleanups.push(destroy);
  return { container, dispose: destroy };
}

function createFakeRaf() {
  let seq = 0;
  const queue = new Map<number, FrameRequestCallback>();
  const origRaf = globalThis.requestAnimationFrame;
  const origCancel = globalThis.cancelAnimationFrame;

  globalThis.requestAnimationFrame = (cb: FrameRequestCallback) => {
    const id = ++seq;
    queue.set(id, cb);
    return id;
  };
  globalThis.cancelAnimationFrame = (id: number) => {
    queue.delete(id);
  };

  return {
    pendingCount: () => queue.size,
    flushFrame: (ts = 16) => {
      const entries = Array.from(queue.entries());
      queue.clear();
      for (const [, cb] of entries) cb(ts);
    },
    restore: () => {
      globalThis.requestAnimationFrame = origRaf;
      globalThis.cancelAnimationFrame = origCancel;
    },
  };
}

function DebounceFnHost(props: {
  spy: (v: string) => void;
  onReady: (fn: DebouncedFunction<(v: string) => void>) => void;
}) {
  const fn = useDebounceFn(props.spy, 100);
  props.onReady(fn);
  return null;
}

function ThrottleFnHost(props: {
  spy: (v: string) => void;
  onReady: (fn: DebouncedFunction<(v: string) => void>) => void;
}) {
  const fn = useThrottleFn(props.spy, 100);
  props.onReady(fn);
  return null;
}

function RafFnHost(props: {
  spy: (v: number) => void;
  onReady: (fn: RafThrottledFunction<(v: number) => void>) => void;
}) {
  const fn = useRafFn(props.spy);
  props.onReady(fn);
  return null;
}

function DebouncedValueHost(props: {
  source: Accessor<string>;
  onReady: (val: Accessor<string>) => void;
}) {
  const val = useDebouncedValue(props.source, 100);
  props.onReady(val);
  return <span>{val()}</span>;
}

function ThrottledValueHost(props: {
  source: Accessor<number>;
  onReady: (val: Accessor<number>) => void;
}) {
  const val = useThrottledValue(props.source, 100);
  props.onReady(val);
  return <span>{String(val())}</span>;
}

afterEach(() => {
  while (cleanups.length > 0) {
    cleanups.pop()?.();
  }
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe("_utils timing and helper functions", () => {
  it("clamp bounds values within [min, max]", () => {
    expect(clamp(5, 0, 10)).toBe(5);
    expect(clamp(-3, 0, 10)).toBe(0);
    expect(clamp(42, 0, 10)).toBe(10);
    expect(clamp(0, 0, 10)).toBe(0);
    expect(clamp(10, 0, 10)).toBe(10);
  });

  it("once invokes fn only once and caches falsy/undefined results", () => {
    const spy = vi.fn((x: number) => (x === 0 ? undefined : x * 2));
    const run = once(spy);
    expect(run(0)).toBeUndefined();
    expect(run(5)).toBeUndefined();
    expect(spy).toHaveBeenCalledTimes(1);
    expect(spy).toHaveBeenCalledWith(0);

    const spyFalse = vi.fn(() => false);
    const runFalse = once(spyFalse);
    expect(runFalse()).toBe(false);
    expect(runFalse()).toBe(false);
    expect(spyFalse).toHaveBeenCalledTimes(1);
  });

  it("debounce supports trailing, leading, maxWait, pending, cancel, and flush", () => {
    vi.useFakeTimers();
    const spy = vi.fn((v: string) => v.toUpperCase());
    const debounced = debounce(spy, 100);

    debounced("a");
    vi.advanceTimersByTime(60);
    debounced("b");
    expect(spy).not.toHaveBeenCalled();
    expect(debounced.pending()).toBe(true);

    vi.advanceTimersByTime(99);
    expect(spy).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    expect(spy).toHaveBeenCalledTimes(1);
    expect(spy).toHaveBeenLastCalledWith("b");
    expect(debounced.pending()).toBe(false);

    // flush invokes immediately
    debounced("c");
    expect(debounced.flush()).toBe("C");
    expect(spy).toHaveBeenCalledTimes(2);
    expect(debounced.pending()).toBe(false);

    // cancel drops pending call
    debounced("d");
    debounced.cancel();
    expect(debounced.pending()).toBe(false);
    vi.advanceTimersByTime(200);
    expect(spy).toHaveBeenCalledTimes(2);

    // leading only
    const leadSpy = vi.fn();
    const lead = debounce(leadSpy, 100, { leading: true, trailing: false });
    lead("x");
    lead("y");
    expect(leadSpy).toHaveBeenCalledTimes(1);
    expect(leadSpy).toHaveBeenLastCalledWith("x");
    vi.advanceTimersByTime(100);
    expect(leadSpy).toHaveBeenCalledTimes(1);

    // maxWait forces periodic invocation under continuous burst
    const maxSpy = vi.fn();
    const withMax = debounce(maxSpy, 100, { maxWait: 200 });
    withMax(1);
    vi.advanceTimersByTime(80);
    withMax(2);
    vi.advanceTimersByTime(80);
    withMax(3);
    vi.advanceTimersByTime(40);
    expect(maxSpy).toHaveBeenCalledTimes(1);
    expect(maxSpy).toHaveBeenLastCalledWith(3);
    vi.advanceTimersByTime(100);
    expect(maxSpy).toHaveBeenCalledTimes(1);
  });

  it("throttle limits invocations with leading and trailing options", () => {
    vi.useFakeTimers();
    vi.setSystemTime(0);
    const spy = vi.fn();
    const throttled = throttle(spy, 100);

    throttled("a");
    expect(spy).toHaveBeenCalledTimes(1);
    expect(spy).toHaveBeenLastCalledWith("a");

    vi.advanceTimersByTime(30);
    throttled("b");
    vi.advanceTimersByTime(30);
    throttled("c");
    expect(spy).toHaveBeenCalledTimes(1);

    vi.advanceTimersByTime(40);
    expect(spy).toHaveBeenCalledTimes(2);
    expect(spy).toHaveBeenLastCalledWith("c");

    vi.advanceTimersByTime(10);
    throttled("d");
    expect(spy).toHaveBeenCalledTimes(2);
    vi.advanceTimersByTime(90);
    expect(spy).toHaveBeenCalledTimes(3);
    expect(spy).toHaveBeenLastCalledWith("d");

    // trailing: false drops intermediate calls
    const noTrailSpy = vi.fn();
    const noTrail = throttle(noTrailSpy, 100, { leading: true, trailing: false });
    noTrail(1);
    noTrail(2);
    expect(noTrailSpy).toHaveBeenCalledTimes(1);
    vi.advanceTimersByTime(100);
    expect(noTrailSpy).toHaveBeenCalledTimes(1);

    // leading: false invokes only on trailing edge
    const noLeadSpy = vi.fn();
    const noLead = throttle(noLeadSpy, 100, { leading: false, trailing: true });
    noLead("first");
    noLead("second");
    expect(noLeadSpy).not.toHaveBeenCalled();
    vi.advanceTimersByTime(100);
    expect(noLeadSpy).toHaveBeenCalledTimes(1);
    expect(noLeadSpy).toHaveBeenLastCalledWith("second");
  });

  it("rafThrottle coalesces calls to one frame and supports cancel/flush", () => {
    const fakeRaf = createFakeRaf();
    try {
      const spy = vi.fn();
      const fn = rafThrottle(spy);

      fn(1);
      fn(2);
      fn(3);
      expect(fn.pending()).toBe(true);
      expect(fakeRaf.pendingCount()).toBe(1);
      expect(spy).not.toHaveBeenCalled();

      fakeRaf.flushFrame();
      expect(fn.pending()).toBe(false);
      expect(spy).toHaveBeenCalledTimes(1);
      expect(spy).toHaveBeenLastCalledWith(3);

      fn(4);
      fn.cancel();
      expect(fn.pending()).toBe(false);
      expect(fakeRaf.pendingCount()).toBe(0);
      fakeRaf.flushFrame();
      expect(spy).toHaveBeenCalledTimes(1);

      fn(5);
      fn(6);
      fn.flush();
      expect(spy).toHaveBeenCalledTimes(2);
      expect(spy).toHaveBeenLastCalledWith(6);
      expect(fakeRaf.pendingCount()).toBe(0);
    } finally {
      fakeRaf.restore();
    }
  });

  it("nextFrame supports multi-frame scheduling and cancellation", () => {
    const fakeRaf = createFakeRaf();
    try {
      const spy = vi.fn();
      const cancel = nextFrame(spy, 2);
      expect(spy).not.toHaveBeenCalled();
      fakeRaf.flushFrame();
      expect(spy).not.toHaveBeenCalled();
      expect(fakeRaf.pendingCount()).toBe(1);
      fakeRaf.flushFrame();
      expect(spy).toHaveBeenCalledTimes(1);

      const cancelledSpy = vi.fn();
      const cancelMid = nextFrame(cancelledSpy, 2);
      fakeRaf.flushFrame();
      cancelMid();
      fakeRaf.flushFrame();
      expect(cancelledSpy).not.toHaveBeenCalled();

      cancel();
      const immSpy = vi.fn();
      nextFrame(immSpy, 0);
      expect(immSpy).toHaveBeenCalledTimes(1);
    } finally {
      fakeRaf.restore();
    }
  });
});

describe("_hooks timing hooks", () => {
  it("useDebounceFn, useThrottleFn, and useRafFn auto-cancel on unmount", () => {
    vi.useFakeTimers();
    const fakeRaf = createFakeRaf();
    try {
      const dSpy = vi.fn();
      let dFn!: DebouncedFunction<(v: string) => void>;
      const m1 = mount(() => (
        <DebounceFnHost
          spy={dSpy}
          onReady={(fn) => {
            dFn = fn;
          }}
        />
      ));
      dFn("pending");
      m1.dispose();
      vi.advanceTimersByTime(200);
      expect(dSpy).not.toHaveBeenCalled();

      const tSpy = vi.fn();
      let tFn!: DebouncedFunction<(v: string) => void>;
      const m2 = mount(() => (
        <ThrottleFnHost
          spy={tSpy}
          onReady={(fn) => {
            tFn = fn;
          }}
        />
      ));
      tFn("lead");
      tFn("trail");
      m2.dispose();
      vi.advanceTimersByTime(200);
      expect(tSpy).toHaveBeenCalledTimes(1);
      expect(tSpy).toHaveBeenCalledWith("lead");

      const rSpy = vi.fn();
      let rFn!: RafThrottledFunction<(v: number) => void>;
      const m3 = mount(() => (
        <RafFnHost
          spy={rSpy}
          onReady={(fn) => {
            rFn = fn;
          }}
        />
      ));
      rFn(1);
      rFn(2);
      m3.dispose();
      fakeRaf.flushFrame();
      expect(rSpy).not.toHaveBeenCalled();
    } finally {
      fakeRaf.restore();
    }
  });

  it("useDebouncedValue and useThrottledValue track reactive signals and cancel on unmount", () => {
    vi.useFakeTimers();
    vi.setSystemTime(0);

    const [query, setQuery] = createSignal("init");
    let debounced!: Accessor<string>;
    const m1 = mount(() => (
      <DebouncedValueHost
        source={query}
        onReady={(v) => {
          debounced = v;
        }}
      />
    ));
    expect(debounced()).toBe("init");

    setQuery("a");
    flush();
    setQuery("ab");
    flush();
    expect(debounced()).toBe("init");
    vi.advanceTimersByTime(100);
    flush();
    expect(debounced()).toBe("ab");

    setQuery("disposed");
    flush();
    m1.dispose();
    vi.advanceTimersByTime(200);
    flush();
    expect(debounced()).toBe("ab");

    const [scroll, setScroll] = createSignal(0);
    let throttled!: Accessor<number>;
    mount(() => (
      <ThrottledValueHost
        source={scroll}
        onReady={(v) => {
          throttled = v;
        }}
      />
    ));
    expect(throttled()).toBe(0);

    setScroll(10);
    flush();
    expect(throttled()).toBe(10);

    setScroll(20);
    flush();
    setScroll(30);
    flush();
    expect(throttled()).toBe(10);

    vi.advanceTimersByTime(100);
    flush();
    expect(throttled()).toBe(30);
  });
});
