import { afterEach, describe, expect, it, vi } from "vitest";
import { render } from "@solidjs/web";
import { createSignal, flush } from "solid-js";
import {
  acquireBodyOverflowLock,
  acquireBodyStyleScrollLock,
  createLruCache,
  cx,
  mergeStyle,
  observeDocumentEvent,
  observeWindowEvent,
  prefersReducedMotion,
  rafThrottle,
  resolveSemantic,
  shallowEqualObj,
  shallowEqualStyle,
  startPointerDrag,
  triggerWave,
} from "_utils/index";
import { useRafFn } from "_hooks/useRafFn";
import { Affix, Anchor, ConfigProvider, Drawer, Image, Modal, Table, Watermark } from "@sui";
import { Popup } from "../src/_internal/Popup";

function mount(factory: () => unknown) {
  const container = document.createElement("div");
  document.body.appendChild(container);
  const dispose = render(factory as never, container);
  flush();
  return {
    container,
    destroy: () => {
      dispose();
      container.remove();
      flush();
    },
  };
}

function makeRect(top: number, left = 0, width = 100, height = 40): DOMRect {
  return {
    top,
    left,
    width,
    height,
    right: left + width,
    bottom: top + height,
    x: left,
    y: top,
    toJSON: () => ({}),
  };
}

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  document.body.style.overflow = "";
  document
    .querySelectorAll("style[data-s-drawer-scroll-lock],style[data-s-test-lock]")
    .forEach((el) => el.remove());
  document
    .querySelectorAll(".s-wave,.s-popup,.s-modal-root,.s-drawer")
    .forEach((el) => el.remove());
});

describe("Performance utilities & optimizations", () => {
  it("createLruCache promotes hits, evicts least-recently-used entries, and handles maxSize <= 0", () => {
    const zero = createLruCache<string, number>(0);
    zero.set("a", 1);
    expect(zero.size).toBe(0);
    expect(zero.get("a")).toBeUndefined();
    expect(zero.has("a")).toBe(false);

    const cache = createLruCache<string, number>(2);
    cache.set("a", 1);
    cache.set("b", 2);
    expect(cache.get("a")).toBe(1); // promotes "a"
    cache.set("c", 3); // evicts "b"
    expect(cache.has("b")).toBe(false);
    expect(cache.get("a")).toBe(1);
    expect(cache.get("c")).toBe(3);
    expect(cache.delete("a")).toBe(true);
    expect(cache.size).toBe(1);
    cache.clear();
    expect(cache.size).toBe(0);
  });

  it("shallowEqualObj and shallowEqualStyle compare own keys accurately including NaN", () => {
    expect(shallowEqualObj(undefined, undefined)).toBe(true);
    expect(shallowEqualObj(null, undefined)).toBe(false);
    expect(shallowEqualObj({ a: 1, b: NaN }, { a: 1, b: NaN })).toBe(true);
    expect(shallowEqualObj({ a: 1 }, { a: 1, b: 2 })).toBe(false);
    expect(shallowEqualObj({ a: 1, b: 2 }, { a: 1, b: 3 })).toBe(false);
    expect(shallowEqualStyle({ top: "10px", left: "20px" }, { top: "10px", left: "20px" })).toBe(
      true
    );
    expect(shallowEqualStyle({ top: "10px", left: "20px" }, { top: "12px", left: "20px" })).toBe(
      false
    );
  });

  it("observeWindowEvent and observeDocumentEvent share a single native listener per bucket and detach when idle", () => {
    const winAdd = vi.spyOn(window, "addEventListener");
    const winRem = vi.spyOn(window, "removeEventListener");
    const docAdd = vi.spyOn(document, "addEventListener");
    const docRem = vi.spyOn(document, "removeEventListener");

    const calls: string[] = [];
    let unsub1!: () => void;
    unsub1 = observeWindowEvent("scroll", () => {
      calls.push("w1");
      unsub1();
    });
    const unsub2 = observeWindowEvent("scroll", () => calls.push("w2"));

    const winScrollAdds = winAdd.mock.calls.filter(([type]) => type === "scroll");
    expect(winScrollAdds.length).toBe(1);
    expect((winScrollAdds[0][2] as AddEventListenerOptions)?.passive).toBe(true);

    window.dispatchEvent(new Event("scroll"));
    expect(calls).toEqual(["w1", "w2"]);

    // Idempotent unsubscribe removes native listener only after last subscriber leaves
    unsub1();
    expect(winRem.mock.calls.filter(([type]) => type === "scroll").length).toBe(0);
    unsub2();
    expect(winRem.mock.calls.filter(([type]) => type === "scroll").length).toBe(1);

    const dCalls: string[] = [];
    const d1 = observeDocumentEvent("keydown", () => dCalls.push("d1"), { capture: true });
    const d2 = observeDocumentEvent("keydown", () => dCalls.push("d2"), { capture: true });
    expect(docAdd.mock.calls.filter(([type]) => type === "keydown").length).toBe(1);
    document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));
    expect(dCalls).toEqual(["d1", "d2"]);
    d1();
    d2();
    expect(docRem.mock.calls.filter(([type]) => type === "keydown").length).toBe(1);
  });

  it("rafThrottle and useRafFn support leading+trailing coalescing and cancel()", () => {
    const rafQueue: FrameRequestCallback[] = [];
    vi.spyOn(globalThis, "requestAnimationFrame").mockImplementation((cb) => {
      rafQueue.push(cb);
      return rafQueue.length;
    });
    vi.spyOn(globalThis, "cancelAnimationFrame").mockImplementation(() => {});

    const spy = vi.fn();
    const fn = rafThrottle(spy, { leading: true });
    fn(1);
    expect(spy).toHaveBeenCalledTimes(1);
    expect(spy).toHaveBeenLastCalledWith(1);
    expect(fn.pending()).toBe(false);

    fn(2);
    fn(3);
    expect(spy).toHaveBeenCalledTimes(1);
    expect(fn.pending()).toBe(true);

    // First frame fires trailing call with latest args (3) and schedules cooldown frame
    const cb1 = rafQueue.shift()!;
    cb1(16);
    expect(spy).toHaveBeenCalledTimes(2);
    expect(spy).toHaveBeenLastCalledWith(3);
    expect(fn.pending()).toBe(false);

    fn(4);
    fn.cancel();
    expect(fn.pending()).toBe(false);
    while (rafQueue.length > 0) rafQueue.shift()!(32);
    expect(spy).toHaveBeenCalledTimes(2);

    const hookSpy = vi.fn();
    let hookFn!: ReturnType<typeof useRafFn<(v: number) => void>>;
    const app = mount(() => {
      hookFn = useRafFn(hookSpy, { leading: true });
      return <div />;
    });
    hookFn(10);
    hookFn(20);
    expect(hookSpy).toHaveBeenCalledTimes(1);
    app.destroy();
    expect(hookFn.pending()).toBe(false);
  });

  it("startPointerDrag caches target rect once, throttles pointermove, and cleans up on up/cancel/blur/stop", () => {
    const rafQueue: FrameRequestCallback[] = [];
    vi.spyOn(globalThis, "requestAnimationFrame").mockImplementation((cb) => {
      rafQueue.push(cb);
      return rafQueue.length;
    });
    vi.spyOn(globalThis, "cancelAnimationFrame").mockImplementation(() => {});

    const el = document.createElement("div");
    const rectSpy = vi.spyOn(el, "getBoundingClientRect").mockReturnValue(makeRect(0, 10, 200, 20));
    const onMove = vi.fn();
    const onEnd = vi.fn();

    const stop = startPointerDrag({
      event: new MouseEvent("pointerdown", { clientX: 20, clientY: 10 }),
      target: el,
      eventMode: "pointer",
      measureRect: true,
      throttle: true,
      onMove,
      onEnd,
    });
    expect(rectSpy).toHaveBeenCalledTimes(1);

    window.dispatchEvent(new MouseEvent("pointermove", { clientX: 40, clientY: 10 }));
    window.dispatchEvent(new MouseEvent("pointermove", { clientX: 80, clientY: 10 }));
    window.dispatchEvent(new MouseEvent("pointermove", { clientX: 120, clientY: 10 }));
    expect(rectSpy).toHaveBeenCalledTimes(1);
    expect(onMove).toHaveBeenCalledTimes(1);

    window.dispatchEvent(new MouseEvent("pointerup", { clientX: 150, clientY: 10 }));
    expect(onEnd).toHaveBeenCalledTimes(1);
    expect(onEnd.mock.calls[0][1]).toBe(false);
    // Calling stop after release is idempotent and does not invoke onEnd again
    stop();
    expect(onEnd).toHaveBeenCalledTimes(1);

    // Manual stop mid-drag suppresses onEnd and removes listeners
    const onEnd2 = vi.fn();
    const stop2 = startPointerDrag({
      event: new MouseEvent("pointerdown", { clientX: 20, clientY: 10 }),
      target: el,
      eventMode: "pointer",
      measureRect: true,
      onMove: () => {},
      onEnd: onEnd2,
    });
    stop2();
    window.dispatchEvent(new MouseEvent("pointerup", { clientX: 50, clientY: 10 }));
    expect(onEnd2).not.toHaveBeenCalled();

    // Blur cancels cleanly
    const onEnd3 = vi.fn();
    startPointerDrag({
      event: new MouseEvent("pointerdown", { clientX: 20, clientY: 10 }),
      eventMode: "pointer",
      onMove: () => {},
      onEnd: onEnd3,
    });
    window.dispatchEvent(new Event("blur"));
    expect(onEnd3).toHaveBeenCalledTimes(1);
    expect(onEnd3.mock.calls[0][1]).toBe(true);
  });

  it("acquireBodyOverflowLock and acquireBodyStyleScrollLock are ref-counted and idempotent", () => {
    document.body.style.overflow = "auto";
    const rel1 = acquireBodyOverflowLock();
    const rel2 = acquireBodyOverflowLock();
    expect(document.body.style.overflow).toBe("hidden");
    rel1();
    rel1(); // idempotent
    expect(document.body.style.overflow).toBe("hidden");
    rel2();
    expect(document.body.style.overflow).toBe("auto");

    const s1 = acquireBodyStyleScrollLock("data-s-test-lock");
    const s2 = acquireBodyStyleScrollLock("data-s-test-lock");
    expect(document.head.querySelectorAll('style[data-s-test-lock="true"]').length).toBe(1);
    s1();
    s1();
    expect(document.head.querySelectorAll('style[data-s-test-lock="true"]').length).toBe(1);
    s2();
    expect(document.head.querySelectorAll('style[data-s-test-lock="true"]').length).toBe(0);

    // Modal + Image Preview share overflow lock safely
    const app = mount(() => (
      <>
        <Modal open title="M">
          body
        </Modal>
        <Image
          src="data:image/gif;base64,R0lGODlhAQABAAAAACw="
          preview={{ open: true }}
          alt="img"
        />
      </>
    ));
    expect(document.body.style.overflow).toBe("hidden");
    app.destroy();
    expect(document.body.style.overflow).toBe("auto");

    // Drawer continues to use style tag lock without mutating body.style.overflow
    const dApp = mount(() => (
      <Drawer open title="D">
        drawer
      </Drawer>
    ));
    expect(document.body.style.overflow).toBe("auto");
    expect(document.head.querySelector('style[data-s-drawer-scroll-lock="true"]')).not.toBeNull();
    dApp.destroy();
    expect(document.head.querySelector('style[data-s-drawer-scroll-lock="true"]')).toBeNull();
  });

  it("prefersReducedMotion caches MediaQueryList, reacts to change events, and invalidates when matchMedia is replaced", () => {
    const origMM = window.matchMedia;
    let matches1 = false;
    const changeRef: { fn: ((e: MediaQueryListEvent) => void) | null } = { fn: null };
    const mm1 = vi.fn(() => ({
      get matches() {
        return matches1;
      },
      media: "(prefers-reduced-motion: reduce)",
      addEventListener: (_t: string, cb: (e: MediaQueryListEvent) => void) => {
        changeRef.fn = cb;
      },
      removeEventListener: vi.fn(),
    })) as unknown as typeof window.matchMedia;

    try {
      window.matchMedia = mm1;
      expect(prefersReducedMotion()).toBe(false);
      expect(prefersReducedMotion()).toBe(false);
      expect(mm1).toHaveBeenCalledTimes(1);

      matches1 = true;
      changeRef.fn?.({ matches: true } as MediaQueryListEvent);
      expect(prefersReducedMotion()).toBe(true);

      const mm2 = vi.fn(() => ({
        matches: false,
        media: "(prefers-reduced-motion: reduce)",
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
      })) as unknown as typeof window.matchMedia;
      window.matchMedia = mm2;
      expect(prefersReducedMotion()).toBe(false);
      expect(mm2).toHaveBeenCalledTimes(1);
    } finally {
      window.matchMedia = origMM;
    }
  });

  it("cx, mergeStyle, and resolveSemantic preserve behavior with zero-alloc single-object pass-through", () => {
    expect(cx("a", false, null, ["b", { c: true, d: false }], 2)).toBe("a b c 2");

    const single = { color: "red", padding: "4px" };
    expect(mergeStyle(single)).toBe(single);
    expect(mergeStyle("color: red; padding: 4px")).toEqual({ color: "red", padding: "4px" });
    expect(mergeStyle("color: red; padding: 4px", { padding: "8px" })).toEqual({
      color: "red",
      padding: "8px",
    });

    const sem = resolveSemantic(
      () => undefined,
      () => ({
        class: "user-root",
        style: { margin: "2px" },
        classes: ({ props }: { props: { tone: string } }) => ({
          "body.cell": `cell-${props.tone}`,
        }),
        styles: { body: { root: { color: "blue" } } },
        tone: "ok",
      })
    );
    expect(sem.cls("root", "base")).toBe("base user-root");
    expect(sem.cls("body.cell", "td")).toBe("td cell-ok");
    expect(sem.sty("body.root", { padding: "1px" })).toEqual({ padding: "1px", color: "blue" });
    expect(sem.sty("root", { display: "block" })).toEqual({ display: "block", margin: "2px" });
  });

  it("triggerWave clears fallback timeout immediately on transitionend", () => {
    vi.useFakeTimers();
    const clearSpy = vi.spyOn(window, "clearTimeout");
    const btn = document.createElement("button");
    vi.spyOn(btn, "getBoundingClientRect").mockReturnValue(makeRect(0, 0, 80, 32));
    btn.style.borderTopColor = "rgb(22, 119, 255)";
    document.body.appendChild(btn);

    triggerWave(btn, "rgb(22, 119, 255)", "s");
    const wave = document.querySelector(".s-wave") as HTMLDivElement;
    expect(wave).toBeTruthy();

    const ev = new Event("transitionend") as Event & { propertyName: string };
    Object.defineProperty(ev, "propertyName", { value: "opacity" });
    wave.dispatchEvent(ev);
    expect(document.querySelector(".s-wave")).toBeNull();
    expect(clearSpy).toHaveBeenCalledTimes(1);
    btn.remove();
  });

  it("Popup shares a single window scroll listener across open instances and ignores internal overlay scrolls", () => {
    const winAdd = vi.spyOn(window, "addEventListener");
    const app = mount(() => (
      <>
        <Popup open inline overlay={() => <div class="inner-scroll-a">A</div>}>
          <button type="button">A</button>
        </Popup>
        <Popup open inline overlay={() => <div class="inner-scroll-b">B</div>}>
          <button type="button">B</button>
        </Popup>
      </>
    ));
    const scrollAdds = winAdd.mock.calls.filter(([type]) => type === "scroll");
    expect(scrollAdds.length).toBe(1);

    const inner = app.container.querySelector(".inner-scroll-a") as HTMLElement;
    const rectSpy = vi.spyOn(inner, "getBoundingClientRect");
    inner.dispatchEvent(new Event("scroll", { bubbles: false }));
    expect(rectSpy).not.toHaveBeenCalled();
    app.destroy();
  });

  it("Watermark avoids subtree observation, reuses cached tile URL, and clears canvas backing store", () => {
    const origMO = globalThis.MutationObserver;
    const origGetContext = HTMLCanvasElement.prototype.getContext;
    const origToDataURL = HTMLCanvasElement.prototype.toDataURL;
    const observedCalls: Array<{ target: Node; opts?: MutationObserverInit }> = [];
    const createdCanvases: HTMLCanvasElement[] = [];

    class TrackingMO {
      cb: MutationCallback;
      constructor(cb: MutationCallback) {
        this.cb = cb;
      }
      observe(target: Node, opts?: MutationObserverInit) {
        observedCalls.push({ target, opts });
      }
      disconnect() {}
    }

    const toDataUrlMock = vi.fn(() => "data:image/png;base64,CACHED");
    const origCreateElement = document.createElement.bind(document);
    vi.spyOn(document, "createElement").mockImplementation((tagName: string, options?: any) => {
      const el = origCreateElement(tagName, options);
      if (tagName.toLowerCase() === "canvas") createdCanvases.push(el as HTMLCanvasElement);
      return el;
    });

    globalThis.MutationObserver = TrackingMO as unknown as typeof MutationObserver;
    HTMLCanvasElement.prototype.getContext = (() => ({
      font: "",
      textBaseline: "middle",
      textAlign: "center",
      fillStyle: "",
      measureText: (t: string) => ({ width: t.length * 10 }),
      setTransform: () => {},
      translate: () => {},
      rotate: () => {},
      fillText: () => {},
      drawImage: () => {},
    })) as unknown as typeof HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.toDataURL = toDataUrlMock;

    try {
      const app1 = mount(() => (
        <Watermark content="CACHE_KEY_TEST">
          <div>Protected 1</div>
        </Watermark>
      ));
      const app2 = mount(() => (
        <Watermark content="CACHE_KEY_TEST">
          <div>Protected 2</div>
        </Watermark>
      ));

      expect(toDataUrlMock).toHaveBeenCalledTimes(1);
      expect(createdCanvases[0].width).toBe(0);
      expect(createdCanvases[0].height).toBe(0);
      expect(observedCalls.some((c) => c.opts?.subtree === true)).toBe(false);
      expect(observedCalls.some((c) => c.opts?.childList === true)).toBe(true);
      expect(observedCalls.some((c) => c.opts?.attributes === true)).toBe(true);

      app1.destroy();
      app2.destroy();
    } finally {
      globalThis.MutationObserver = origMO;
      HTMLCanvasElement.prototype.getContext = origGetContext;
      HTMLCanvasElement.prototype.toDataURL = origToDataURL;
    }
  });

  it("Table renders without rowSelection cleanly without invoking unnecessary work", () => {
    const app = mount(() => (
      <Table
        dataSource={[
          { key: "1", name: "Alice" },
          { key: "2", name: "Bob" },
        ]}
        columns={[{ title: "Name", dataIndex: "name", key: "name" }]}
        pagination={false}
      />
    ));
    expect(app.container.querySelectorAll("tbody tr").length).toBe(2);
    expect(app.container.querySelector(".s-table-selection-column")).toBeNull();
    app.destroy();
  });

  it("ConfigProvider preserves parent components reference when no overrides exist and diffs global CSS vars", () => {
    let parentComponentsRef: unknown;
    let childComponentsRef: unknown;
    const setPropSpy = vi.spyOn(document.documentElement.style, "setProperty");
    const remPropSpy = vi.spyOn(document.documentElement.style, "removeProperty");
    const [radius, setRadius] = createSignal(6);

    const app = mount(() => (
      <ConfigProvider global theme={{ token: { colorPrimary: "#1677ff", borderRadius: radius() } }}>
        <ConfigProvider direction="ltr">
          {(() => {
            parentComponentsRef = ConfigProvider.useConfig()().components;
            return (
              <ConfigProvider componentSize="small">
                {(() => {
                  childComponentsRef = ConfigProvider.useConfig()().components;
                  return <div>ok</div>;
                })()}
              </ConfigProvider>
            );
          })()}
        </ConfigProvider>
      </ConfigProvider>
    ));

    expect(childComponentsRef).toBe(parentComponentsRef);
    setPropSpy.mockClear();
    remPropSpy.mockClear();

    setRadius(12);
    flush();
    expect(setPropSpy).toHaveBeenCalledWith("--s-radius", "12px");
    // Unchanged primary CSS vars must NOT be removed or rewritten
    expect(remPropSpy.mock.calls.some(([k]) => k === "--s-primary")).toBe(false);
    expect(setPropSpy.mock.calls.some(([k]) => k === "--s-primary")).toBe(false);

    app.destroy();
  });

  it("Affix skips redundant identical style updates and Anchor coalesces rapid scroll bursts", () => {
    const rafQueue: FrameRequestCallback[] = [];
    vi.spyOn(globalThis, "requestAnimationFrame").mockImplementation((cb) => {
      rafQueue.push(cb);
      return rafQueue.length;
    });
    vi.spyOn(globalThis, "cancelAnimationFrame").mockImplementation(() => {});
    const flushRaf = () => {
      while (rafQueue.length > 0) rafQueue.shift()!(16);
      flush();
    };

    const target = document.createElement("div");
    vi.spyOn(target, "getBoundingClientRect").mockReturnValue(makeRect(0, 0, 500, 400));
    const appAffix = mount(() => (
      <Affix target={() => target} offsetTop={10}>
        <div class="affix-inner">Sticky</div>
      </Affix>
    ));
    const root = appAffix.container.firstElementChild as HTMLElement;
    const fixed = root.firstElementChild as HTMLElement;
    vi.spyOn(root, "getBoundingClientRect").mockReturnValue(makeRect(-20, 0, 100, 40));
    target.dispatchEvent(new Event("scroll"));
    flushRaf();
    expect(root.style.height).toBe("40px");
    expect(fixed.style.width).toBe("100px");
    expect(fixed.style.position).toBe("fixed");

    const setStyleSpy = vi.spyOn(root.style, "setProperty");
    const fixedSetStyleSpy = vi.spyOn(fixed.style, "setProperty");
    target.dispatchEvent(new Event("scroll"));
    flushRaf();
    expect(root.style.height).toBe("40px");
    expect(fixed.style.width).toBe("100px");
    expect(setStyleSpy).not.toHaveBeenCalled();
    expect(fixedSetStyleSpy).not.toHaveBeenCalled();
    appAffix.destroy();

    const sec1 = document.createElement("div");
    sec1.id = "perf-sec-1";
    document.body.appendChild(sec1);
    const secRectSpy = vi
      .spyOn(sec1, "getBoundingClientRect")
      .mockReturnValue(makeRect(0, 0, 100, 200));
    const scrollBox = document.createElement("div");
    vi.spyOn(scrollBox, "getBoundingClientRect").mockReturnValue(makeRect(0, 0, 400, 400));
    document.body.appendChild(scrollBox);

    const appAnchor = mount(() => (
      <Anchor
        getContainer={() => scrollBox}
        items={[{ key: "1", href: "#perf-sec-1", title: "S1" }]}
      />
    ));
    flushRaf();
    secRectSpy.mockClear();
    scrollBox.dispatchEvent(new Event("scroll"));
    scrollBox.dispatchEvent(new Event("scroll"));
    scrollBox.dispatchEvent(new Event("scroll"));
    // Leading edge ran synchronously once; subsequent events coalesced into trailing frame
    expect(secRectSpy).toHaveBeenCalledTimes(1);
    flushRaf();
    expect(secRectSpy).toHaveBeenCalledTimes(2);
    appAnchor.destroy();
    sec1.remove();
    scrollBox.remove();
  });
});
