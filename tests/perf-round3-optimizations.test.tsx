import { afterEach, describe, expect, it, vi } from "vitest";
import { render } from "@solidjs/web";
import { createSignal, flush } from "solid-js";
import { getTextareaMetrics } from "_utils/index";
import {
  Checkbox,
  Collapse,
  Input,
  Mentions,
  Menu,
  QRCode,
  Radio,
  Segmented,
  Table,
  Tabs,
  TimePicker,
  TreeSelect,
} from "@sui";
import { TimePanel } from "../src/time-picker/TimePanel";
import { encodeQRCode } from "../src/qr-code/encoder";

const cleanups: Array<() => void> = [];

function mount(factory: () => unknown) {
  const container = document.createElement("div");
  document.body.appendChild(container);
  const dispose = render(factory as never, container);
  flush();
  let disposed = false;
  const destroy = () => {
    if (disposed) return;
    disposed = true;
    dispose();
    container.remove();
    flush();
  };
  cleanups.push(destroy);
  return { container, destroy };
}

class SpyResizeObserver {
  static instances: SpyResizeObserver[] = [];
  observed = new Set<Element>();
  callback: ResizeObserverCallback;

  constructor(cb: ResizeObserverCallback) {
    this.callback = cb;
    SpyResizeObserver.instances.push(this);
  }
  observe(el: Element) {
    this.observed.add(el);
  }
  unobserve(el: Element) {
    this.observed.delete(el);
  }
  disconnect() {
    this.observed.clear();
  }
  triggerAll() {
    const entries = Array.from(this.observed).map((target) => ({
      target,
      contentRect: {
        x: 0,
        y: 0,
        width: 240,
        height: 40,
        top: 0,
        right: 240,
        bottom: 40,
        left: 0,
        toJSON: () => ({}),
      },
      borderBoxSize: [],
      contentBoxSize: [],
      devicePixelContentBoxSize: [],
    })) as unknown as ResizeObserverEntry[];
    this.callback(entries, this as unknown as ResizeObserver);
  }
}

function createManualRaf() {
  let seq = 0;
  const queue = new Map<number, FrameRequestCallback>();
  const origRaf = window.requestAnimationFrame;
  const origCancel = window.cancelAnimationFrame;

  window.requestAnimationFrame = (cb: FrameRequestCallback) => {
    const id = ++seq;
    queue.set(id, cb);
    return id;
  };
  window.cancelAnimationFrame = (id: number) => {
    queue.delete(id);
  };

  return {
    flushFrames: () => {
      const pending = Array.from(queue.entries());
      queue.clear();
      for (const [, cb] of pending) cb(0);
    },
    pendingCount: () => queue.size,
    restore: () => {
      window.requestAnimationFrame = origRaf;
      window.cancelAnimationFrame = origCancel;
    },
  };
}

function mockElementRect(
  el: HTMLElement,
  rect: { left: number; top: number; width: number; height: number }
) {
  Object.defineProperty(el, "offsetLeft", { get: () => rect.left, configurable: true });
  Object.defineProperty(el, "offsetTop", { get: () => rect.top, configurable: true });
  Object.defineProperty(el, "offsetWidth", { get: () => rect.width, configurable: true });
  Object.defineProperty(el, "offsetHeight", { get: () => rect.height, configurable: true });
  vi.spyOn(el, "getBoundingClientRect").mockReturnValue(
    new DOMRect(rect.left, rect.top, rect.width, rect.height)
  );
}

afterEach(() => {
  while (cleanups.length > 0) {
    cleanups.pop()?.();
  }
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("Round 3 performance, memory & smoothness optimizations", () => {
  it("caches textarea metrics via WeakMap, avoids per-keystroke getComputedStyle, and gates Mentions ResizeObserver", () => {
    const origGcs = window.getComputedStyle;
    const gcsSpy = vi.fn(origGcs);
    window.getComputedStyle = gcsSpy;

    try {
      const el = document.createElement("textarea");
      document.body.appendChild(el);
      const first = getTextareaMetrics(el, "middle");
      const second = getTextareaMetrics(el, "middle");
      expect(second).toBe(first);
      expect(gcsSpy).toHaveBeenCalledTimes(1);

      getTextareaMetrics(el, "large");
      expect(gcsSpy).toHaveBeenCalledTimes(2);
      el.remove();

      gcsSpy.mockClear();
      const [text, setText] = createSignal("a");
      const taApp = mount(() => (
        <Input.TextArea value={text()} autoSize={{ minRows: 2, maxRows: 6 }} />
      ));
      const callsAfterMount = gcsSpy.mock.calls.length;
      expect(callsAfterMount).toBeGreaterThanOrEqual(1);
      setText("ab");
      flush();
      setText("abc");
      flush();
      setText("abcd");
      flush();
      expect(gcsSpy.mock.calls.length).toBe(callsAfterMount);
      taApp.destroy();
    } finally {
      window.getComputedStyle = origGcs;
    }

    SpyResizeObserver.instances = [];
    vi.stubGlobal("ResizeObserver", SpyResizeObserver);

    const idleApp = mount(() => <Mentions options={[{ value: "alice", label: "Alice" }]} />);
    const idleObservedCount = SpyResizeObserver.instances.reduce(
      (sum, inst) => sum + inst.observed.size,
      0
    );
    expect(idleObservedCount).toBe(0);
    idleApp.destroy();

    const resizeSpy = vi.fn();
    const activeApp = mount(() => (
      <Mentions options={[{ value: "alice", label: "Alice" }]} onResize={resizeSpy} />
    ));
    const activeObservedCount = SpyResizeObserver.instances.reduce(
      (sum, inst) => sum + inst.observed.size,
      0
    );
    expect(activeObservedCount).toBeGreaterThan(0);
    activeApp.destroy();
    const afterDestroyCount = SpyResizeObserver.instances.reduce(
      (sum, inst) => sum + inst.observed.size,
      0
    );
    expect(afterDestroyCount).toBe(0);
  });

  it("Tabs coalesces simultaneous ResizeObserver bursts and toggles ink-bar will-change only during animation", () => {
    SpyResizeObserver.instances = [];
    vi.stubGlobal("ResizeObserver", SpyResizeObserver);
    const raf = createManualRaf();

    try {
      const [active, setActive] = createSignal("1");
      const app = mount(() => (
        <Tabs
          activeKey={active()}
          onChange={setActive}
          items={[
            { key: "1", label: "One", children: "Panel 1" },
            { key: "2", label: "Two", children: "Panel 2" },
            { key: "3", label: "Three", children: "Panel 3" },
          ]}
        />
      ));

      const wrap = app.container.querySelector<HTMLElement>(".s-tabs-nav-wrap")!;
      const tabs = Array.from(app.container.querySelectorAll<HTMLElement>(".s-tabs-tab"));
      const wrapRectSpy = vi.spyOn(wrap, "scrollWidth", "get").mockReturnValue(300);
      Object.defineProperty(wrap, "clientWidth", { get: () => 300, configurable: true });
      tabs.forEach((el, idx) =>
        mockElementRect(el, { left: idx * 80, top: 0, width: 64, height: 40 })
      );

      raf.flushFrames();
      const ink = app.container.querySelector<HTMLElement>(".s-tabs-ink-bar")!;
      // Idle ink bar does not hold a permanent GPU layer
      expect(ink.style.willChange).toBe("");

      wrapRectSpy.mockClear();
      // Trigger all observed elements (wrap + list + 3 tabs) at once; should coalesce into leading + 1 trailing
      SpyResizeObserver.instances.forEach((inst) => inst.triggerAll());
      const callsImmediately = wrapRectSpy.mock.calls.length;
      expect(callsImmediately).toBeLessThanOrEqual(2);

      raf.flushFrames();
      expect(wrapRectSpy.mock.calls.length).toBeLessThanOrEqual(4);

      // Switching tabs triggers ink-bar animation with compositor hint
      setActive("2");
      flush();
      expect(ink.style.willChange).toBe("transform");
      expect(
        app.container.querySelectorAll('[role="tabpanel"]')[1].getAttribute("aria-hidden")
      ).toBe("false");
    } finally {
      raf.restore();
    }
  });

  it("Segmented coalesces simultaneous ResizeObserver notifications and keeps thumb aligned", () => {
    SpyResizeObserver.instances = [];
    vi.stubGlobal("ResizeObserver", SpyResizeObserver);
    const raf = createManualRaf();

    try {
      const [val, setVal] = createSignal("A");
      const app = mount(() => (
        <Segmented value={val()} onChange={setVal} options={["A", "B", "C"]} />
      ));

      const group = app.container.querySelector<HTMLElement>(".s-segmented-group")!;
      const items = Array.from(app.container.querySelectorAll<HTMLElement>(".s-segmented-item"));
      const groupRectSpy = vi
        .spyOn(group, "getBoundingClientRect")
        .mockReturnValue(new DOMRect(0, 0, 180, 32));
      items.forEach((el, idx) =>
        mockElementRect(el, { left: idx * 60, top: 0, width: 60, height: 32 })
      );

      raf.flushFrames();
      groupRectSpy.mockClear();
      SpyResizeObserver.instances.forEach((inst) => inst.triggerAll());
      expect(groupRectSpy.mock.calls.length).toBe(1);

      raf.flushFrames();
      expect(groupRectSpy.mock.calls.length).toBeLessThanOrEqual(2);

      setVal("C");
      flush();
      const thumb = app.container.querySelector<HTMLElement>(".s-segmented-thumb")!;
      expect(thumb.style.transform).toContain("120px");
    } finally {
      raf.restore();
    }
  });

  it("TableBody calls getCheckboxProps once per row and preserves tree row expansion", () => {
    const cbPropsSpy = vi.fn((record: { key: string; name: string }) => ({
      disabled: record.key === "2",
    }));
    const rowSelection = { getCheckboxProps: cbPropsSpy };
    const rows = [
      { key: "1", name: "Parent", children: [{ key: "1-1", name: "Child" }] },
      { key: "2", name: "Row 2" },
    ];
    const app = mount(() => (
      <Table
        rowKey="key"
        dataSource={rows}
        pagination={false}
        columns={[{ title: "Name", dataIndex: "name", key: "name" }]}
        rowSelection={rowSelection}
      />
    ));
    // All 3 records (Parent, Child, Row 2) cached once in rowTree and shared by headerState + TableBody
    expect(cbPropsSpy).toHaveBeenCalledTimes(3);
    const bodyCheckboxes = app.container.querySelectorAll<HTMLInputElement>(
      '.s-table-tbody input[type="checkbox"]'
    );
    expect(bodyCheckboxes[0].disabled).toBe(false);
    expect(bodyCheckboxes[1].disabled).toBe(true);

    const expandBtn = app.container.querySelector<HTMLButtonElement>(".s-table-row-expand-icon")!;
    expect(expandBtn.getAttribute("aria-expanded")).toBe("false");
    expandBtn.click();
    flush();
    expect(app.container.textContent).toContain("Child");
    expect(expandBtn.getAttribute("aria-expanded")).toBe("true");
  });

  it("Checkbox.Group, Radio.Group, Collapse, Menu, and TimePanel keep per-item states accurate", () => {
    const [chkVal, setChkVal] = createSignal<Array<string | number>>(["a"]);
    const [radVal, setRadVal] = createSignal<string | number>("r1");
    const [pickedTime, setPickedTime] = createSignal<Date | null>(null);

    const app = mount(() => (
      <div>
        <Checkbox.Group
          value={chkVal()}
          onChange={setChkVal}
          options={[
            { label: "A", value: "a" },
            { label: "B", value: "b" },
          ]}
        />
        <Radio.Group
          value={radVal()}
          onChange={(e) => setRadVal(e.target.value as string)}
          options={[
            { label: "R1", value: "r1" },
            { label: "R2", value: "r2" },
          ]}
        />
        <Collapse
          defaultActiveKey={["p1"]}
          items={[
            { key: "p1", label: "Panel 1", children: "Body 1" },
            { key: "p2", label: "Panel 2", children: "Body 2" },
          ]}
        />
        <Menu
          mode="inline"
          defaultOpenKeys={["sub1"]}
          selectedKeys={["m1"]}
          items={[
            {
              key: "sub1",
              label: "Sub 1",
              children: [
                { key: "m1", label: "Item 1" },
                { key: "m2", label: "Item 2" },
              ],
            },
          ]}
        />
        <TimePanel value={pickedTime()} onChange={setPickedTime} />
      </div>
    ));

    const checks = app.container.querySelectorAll<HTMLInputElement>('input[type="checkbox"]');
    expect(checks[0].checked).toBe(true);
    expect(checks[1].checked).toBe(false);
    checks[1].click();
    flush();
    expect(chkVal()).toEqual(["a", "b"]);

    const radios = app.container.querySelectorAll<HTMLInputElement>('input[type="radio"]');
    expect(radios[0].checked).toBe(true);
    radios[1].click();
    flush();
    expect(radVal()).toBe("r2");

    expect(app.container.querySelectorAll(".s-collapse-item-active").length).toBe(1);
    expect(
      app.container
        .querySelector('[data-menu-key="m1"]')
        ?.classList.contains("s-menu-item-selected")
    ).toBe(true);
    expect(app.container.querySelector(".s-menu-submenu-open")).toBeTruthy();

    // Selecting hour 09 when value is null produces today's date (not year 2000 sentinel)
    const hourOption = app.container.querySelector<HTMLElement>(
      '.s-picker-time-column[aria-label="时"] [data-value="9"]'
    )!;
    hourOption.click();
    flush();
    expect(pickedTime()).not.toBeNull();
    expect(pickedTime()!.getFullYear()).toBe(new Date().getFullYear());
    expect(pickedTime()!.getHours()).toBe(9);
  });

  it("TreeSelect single-pass search filtering expands matched branches and selects nodes", () => {
    const onChange = vi.fn();
    const app = mount(() => (
      <TreeSelect
        open
        showSearch
        searchValue="Leaf"
        onChange={onChange}
        treeData={[
          {
            title: "Branch A",
            value: "a",
            children: [{ title: "Target Leaf", value: "a-1" }],
          },
          {
            title: "Branch B",
            value: "b",
            children: [{ title: "Other Item", value: "b-1" }],
          },
        ]}
      />
    ));

    const popup = document.body.querySelector(".s-tree-select-dropdown")!;
    expect(popup.textContent).toContain("Branch A");
    expect(popup.textContent).toContain("Target Leaf");
    expect(popup.textContent).not.toContain("Branch B");
    const leafNode = Array.from(popup.querySelectorAll<HTMLElement>(".s-tree-treenode")).find(
      (el) => el.textContent?.includes("Target Leaf")
    )!;
    leafNode.querySelector<HTMLElement>(".s-tree-node-content-wrapper")?.click();
    flush();
    expect(onChange).toHaveBeenCalledWith("a-1", ["Target Leaf"], expect.any(Object));
    app.destroy();
  });

  it("QRCode merges consecutive horizontal dark modules in both SVG and Canvas modes", () => {
    const value = "https://sui.example/perf-round3";
    const matrix = encodeQRCode(value, "M", true);
    let totalDark = 0;
    for (const row of matrix) {
      for (const cell of row) {
        if (cell) totalDark += 1;
      }
    }

    const svgApp = mount(() => <QRCode type="svg" value={value} size={160} />);
    const pathEl = svgApp.container.querySelector<SVGPathElement>("path")!;
    const d = pathEl.getAttribute("d") ?? "";
    const segments = d.split("M").filter(Boolean);
    expect(segments.length).toBeGreaterThan(0);
    expect(segments.length).toBeLessThan(totalDark);
    expect(d).toMatch(/h[2-9]\d*v1h-[2-9]\d*z/);
    svgApp.destroy();

    const fillRectSpy = vi.fn();
    const fakeCtx = {
      setTransform: vi.fn(),
      clearRect: vi.fn(),
      fillRect: fillRectSpy,
      fillStyle: "",
    } as unknown as CanvasRenderingContext2D;
    const origGetContext = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = vi.fn(
      () => fakeCtx
    ) as unknown as typeof origGetContext;

    try {
      const canvasApp = mount(() => <QRCode type="canvas" value={value} size={160} />);
      expect(fillRectSpy.mock.calls.length).toBeGreaterThan(0);
      expect(fillRectSpy.mock.calls.length).toBeLessThan(totalDark);
      canvasApp.destroy();
    } finally {
      HTMLCanvasElement.prototype.getContext = origGetContext;
    }
  });

  it("TimeRangePicker deduplicates ResizeObserver active-bar updates and cleans up on unmount", () => {
    SpyResizeObserver.instances = [];
    vi.stubGlobal("ResizeObserver", SpyResizeObserver);
    const raf = createManualRaf();

    try {
      const app = mount(() => <TimePicker.RangePicker open />);
      const root = app.container.querySelector<HTMLElement>(".s-picker")!;
      mockElementRect(root, { left: 0, top: 0, width: 280, height: 32 });
      const activeCount = SpyResizeObserver.instances.reduce(
        (sum, inst) => sum + inst.observed.size,
        0
      );
      expect(activeCount).toBeGreaterThan(0);

      SpyResizeObserver.instances.forEach((inst) => inst.triggerAll());
      raf.flushFrames();
      app.destroy();
      const remaining = SpyResizeObserver.instances.reduce(
        (sum, inst) => sum + inst.observed.size,
        0
      );
      expect(remaining).toBe(0);
    } finally {
      raf.restore();
    }
  });
});
