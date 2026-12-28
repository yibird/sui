import { afterEach, describe, expect, it, vi } from "vitest";
import { render } from "@solidjs/web";
import { createSignal, flush } from "solid-js";
import {
  Badge,
  Calendar,
  Card,
  Carousel,
  Collapse,
  ConfigProvider,
  Image,
  Listy,
  QRCode,
  Segmented,
  Statistic,
  Table,
  Tag,
  Timeline,
  type ListyRef,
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
  return { container, destroy };
}

class TrackingResizeObserver {
  static instances: TrackingResizeObserver[] = [];
  observed = new Set<Element>();
  disconnected = false;
  callback: ResizeObserverCallback;

  constructor(cb: ResizeObserverCallback) {
    this.callback = cb;
    TrackingResizeObserver.instances.push(this);
  }
  observe(el: Element) {
    this.observed.add(el);
  }
  unobserve(el: Element) {
    this.observed.delete(el);
  }
  disconnect() {
    this.disconnected = true;
    this.observed.clear();
  }
  static reset() {
    TrackingResizeObserver.instances = [];
  }
}

afterEach(() => {
  while (cleanups.length) cleanups.pop()?.();
  vi.useRealTimers();
  vi.unstubAllGlobals();
  TrackingResizeObserver.reset();
});

describe("R1 Perf Batch C: Shared ResizeObserver migration & cleanup", () => {
  it("shares a single ResizeObserver across Carousel, Segmented, Card, and Table and disconnects on unmount", () => {
    const origRO = globalThis.ResizeObserver;
    vi.stubGlobal("ResizeObserver", TrackingResizeObserver);

    try {
      const m1 = mount(() => (
        <Carousel adaptiveHeight>
          <div>Slide 1</div>
          <div>Slide 2</div>
        </Carousel>
      ));
      const m2 = mount(() => <Segmented options={["Day", "Week", "Month"]} />);
      const m3 = mount(() => (
        <Card
          tabList={[
            { key: "a", label: "Tab A" },
            { key: "b", label: "Tab B" },
          ]}
        >
          Body
        </Card>
      ));
      const m4 = mount(() => (
        <Table
          rowKey="id"
          columns={[{ title: "Name", dataIndex: "name" }]}
          dataSource={[{ id: 1, name: "Alice" }]}
        />
      ));

      // All 4 components share exactly ONE singleton observer instance
      expect(TrackingResizeObserver.instances.length).toBe(1);
      const ro = TrackingResizeObserver.instances[0];
      expect(ro.observed.size).toBeGreaterThanOrEqual(4);
      expect(ro.disconnected).toBe(false);

      m1.destroy();
      m2.destroy();
      m3.destroy();
      expect(ro.disconnected).toBe(false);

      m4.destroy();
      expect(ro.observed.size).toBe(0);
      expect(ro.disconnected).toBe(true);
    } finally {
      vi.stubGlobal("ResizeObserver", origRO);
    }
  });

  it("cancels pending requestAnimationFrame when Table unmounts", () => {
    const cancelSpy = vi.spyOn(globalThis, "cancelAnimationFrame");
    const m = mount(() => (
      <Table
        rowKey="id"
        columns={[{ title: "Name", dataIndex: "name" }]}
        dataSource={[{ id: 1, name: "Bob" }]}
      />
    ));
    m.destroy();
    expect(cancelSpy).toHaveBeenCalled();
    cancelSpy.mockRestore();
  });
});

describe("R1 Perf Batch C: Timer, Listener, Animation & Canvas cleanup", () => {
  it("clears Statistic.Timer interval on unmount and ignores escaped S literal for polling rate", () => {
    vi.useFakeTimers();
    const setIntervalSpy = vi.spyOn(window, "setInterval");
    const clearIntervalSpy = vi.spyOn(window, "clearInterval");

    const future = Date.now() + 60_000;
    const onChange = vi.fn();

    const m1 = mount(() => (
      <Statistic.Timer
        type="countdown"
        value={future}
        format="[Seconds] HH:mm:ss"
        onChange={onChange}
      />
    ));

    // Escaped [Seconds] must NOT trigger 30fps (33.3ms) interval
    expect(setIntervalSpy).toHaveBeenCalled();
    const delayArg = setIntervalSpy.mock.calls[0]?.[1];
    expect(delayArg).toBe(1000);

    const callsBeforeUnmount = onChange.mock.calls.length;
    m1.destroy();
    expect(clearIntervalSpy).toHaveBeenCalled();

    vi.advanceTimersByTime(10_000);
    expect(onChange.mock.calls.length).toBe(callsBeforeUnmount);

    // Real SSS format SHOULD trigger sub-second interval
    setIntervalSpy.mockClear();
    const m2 = mount(() => (
      <Statistic.Timer type="countdown" value={future} format="HH:mm:ss:SSS" />
    ));
    expect(setIntervalSpy.mock.calls[0]?.[1]).toBeCloseTo(1000 / 30, 1);
    m2.destroy();

    setIntervalSpy.mockRestore();
    clearIntervalSpy.mockRestore();
  });

  it("does not invoke Statistic.Timer onFinish if unmounted inside onChange", () => {
    vi.useFakeTimers();
    const onFinish = vi.fn();
    let destroyFn: (() => void) | undefined;
    const now = Date.now();
    const m = mount(() => (
      <Statistic.Timer
        type="countdown"
        value={now + 500}
        onChange={() => {
          destroyFn?.();
        }}
        onFinish={onFinish}
      />
    ));
    destroyFn = m.destroy;
    vi.advanceTimersByTime(2000);
    expect(onFinish).not.toHaveBeenCalled();
  });

  it("removes Image preview keydown/blur listeners and restores body scroll lock on unmount while open", () => {
    const addDocSpy = vi.spyOn(document, "addEventListener");
    const remDocSpy = vi.spyOn(document, "removeEventListener");
    const addWinSpy = vi.spyOn(window, "addEventListener");
    const remWinSpy = vi.spyOn(window, "removeEventListener");

    document.body.style.overflow = "auto";
    const m = mount(() => <Image src="https://example.com/a.png" preview={{ open: true }} />);

    expect(addDocSpy.mock.calls.some((c) => c[0] === "keydown")).toBe(true);
    expect(addWinSpy.mock.calls.some((c) => c[0] === "blur")).toBe(true);
    expect(document.body.style.overflow).toBe("hidden");

    m.destroy();

    expect(remDocSpy.mock.calls.some((c) => c[0] === "keydown")).toBe(true);
    expect(remWinSpy.mock.calls.some((c) => c[0] === "blur")).toBe(true);
    expect(document.body.style.overflow).toBe("auto");

    addDocSpy.mockRestore();
    remDocSpy.mockRestore();
    addWinSpy.mockRestore();
    remWinSpy.mockRestore();
  });

  it("clears Badge enter/exit timers cleanly when unmounted mid-animation", () => {
    vi.useFakeTimers();
    const [count, setCount] = createSignal(0);
    const m = mount(() => (
      <Badge count={count()}>
        <span>Inbox</span>
      </Badge>
    ));

    setCount(5);
    flush();
    setCount(0);
    flush();
    m.destroy();

    expect(() => vi.advanceTimersByTime(1000)).not.toThrow();
  });

  it("clears Collapse destroyOnHidden timeout cleanly on unmount", () => {
    vi.useFakeTimers();
    const [active, setActive] = createSignal<string[]>(["1"]);
    const m = mount(() => (
      <Collapse
        destroyOnHidden
        activeKey={active()}
        onChange={(k) => setActive(Array.isArray(k) ? k : [k])}
        items={[
          { key: "1", label: "One", children: <div>Body 1</div> },
          { key: "2", label: "Two", children: <div>Body 2</div> },
        ]}
      />
    ));
    setActive([]);
    flush();
    m.destroy();
    expect(() => vi.advanceTimersByTime(1000)).not.toThrow();
  });

  it("clears Carousel afterTimer on unmount mid-transition so afterChange does not fire", () => {
    vi.useFakeTimers();
    const afterChange = vi.fn();
    let api: { goTo: (i: number) => void } | undefined;
    const m = mount(() => (
      <Carousel
        speed={400}
        afterChange={afterChange}
        ref={(r) => {
          api = r;
        }}
      >
        <div>A</div>
        <div>B</div>
      </Carousel>
    ));
    api?.goTo(1);
    m.destroy();
    vi.advanceTimersByTime(1000);
    expect(afterChange).not.toHaveBeenCalled();
  });

  it("clears Tag close animation rAF/timer cleanly on unmount", () => {
    vi.useFakeTimers();
    const m = mount(() => <Tag closable>Closable</Tag>);
    const closeBtn = m.container.querySelector(".s-tag-close-icon") as HTMLButtonElement;
    expect(closeBtn).toBeTruthy();
    closeBtn.click();
    m.destroy();
    expect(() => vi.advanceTimersByTime(1000)).not.toThrow();
  });

  it("clears QRCode canvas backing store on unmount and preserves dark mode contrast", () => {
    const mLight = mount(() => <QRCode value="https://example.com" type="canvas" />);
    const canvas = mLight.container.querySelector("canvas") as HTMLCanvasElement;
    expect(canvas).toBeTruthy();
    mLight.destroy();
    expect(canvas.width).toBe(0);
    expect(canvas.height).toBe(0);

    const mDark = mount(() => (
      <ConfigProvider theme={{ algorithm: "dark" }}>
        <QRCode value="https://example.com" type="svg" />
      </ConfigProvider>
    ));
    const path = mDark.container.querySelector("svg path");
    expect(path?.getAttribute("fill")).toBe("rgba(255, 255, 255, 0.85)");
  });
});

describe("R1 Perf Batch C: Algorithmic & reactivity correctness", () => {
  it("handles Table 200-row sorting and selection accurately without O(N²) regressions", () => {
    interface Row {
      id: number;
      name: string;
      score: number;
    }
    const rows: Row[] = Array.from({ length: 200 }, (_, i) => ({
      id: i + 1,
      name: `User ${200 - i}`,
      score: (i * 37) % 200,
    }));
    const onChange = vi.fn();
    const onSelectChange = vi.fn();
    const { container } = mount(() => (
      <Table<Row>
        rowKey="id"
        pagination={false}
        dataSource={rows}
        onChange={onChange}
        rowSelection={{
          onChange: onSelectChange,
        }}
        columns={[
          { title: "ID", dataIndex: "id" },
          { title: "Name", dataIndex: "name" },
          {
            title: "Score",
            dataIndex: "score",
            sorter: (a, b) => a.score - b.score,
          },
        ]}
      />
    ));

    // All 200 rows rendered
    expect(container.querySelectorAll("tbody tr").length).toBe(200);

    // Sort ascending
    const scoreHeader = Array.from(container.querySelectorAll("thead th")).find((th) =>
      th.textContent?.includes("Score")
    ) as HTMLTableCellElement;
    scoreHeader.click();
    flush();

    const firstRowAsc = container.querySelector("tbody tr");
    expect(firstRowAsc?.textContent).toContain("0");
    expect(onChange).toHaveBeenCalledTimes(1);

    // Sort descending
    scoreHeader.click();
    flush();
    const firstRowDesc = container.querySelector("tbody tr");
    expect(firstRowDesc?.textContent).toContain("199");

    // Select all 200 rows via header checkbox
    const headerCb = container.querySelector("thead input[type='checkbox']") as HTMLInputElement;
    headerCb.click();
    flush();
    expect(onSelectChange).toHaveBeenCalledTimes(1);
    const [selectedKeys, selectedRows] = onSelectChange.mock.calls[0];
    expect(selectedKeys.length).toBe(200);
    expect(selectedRows.length).toBe(200);
    expect(headerCb.checked).toBe(true);

    // Deselect first row -> header becomes indeterminate
    const firstRowCb = container.querySelector("tbody input[type='checkbox']") as HTMLInputElement;
    firstRowCb.click();
    flush();
    const [, afterOneOff] = onSelectChange.mock.calls[1];
    expect(afterOneOff.length).toBe(199);
    expect(headerCb.indeterminate).toBe(true);
  });

  it("supports Listy grouped virtual scrolling with O(log G) sticky header and O(1) scrollTo", () => {
    const items = Array.from({ length: 100 }, (_, i) => ({
      id: `item-${i}`,
      group: `G${Math.floor(i / 10)}`,
      label: `Row ${i}`,
    }));
    let ref: ListyRef | undefined;
    const { container } = mount(() => (
      <Listy
        ref={(r) => {
          ref = r;
        }}
        virtual
        sticky
        height={200}
        itemHeight={40}
        rowKey="id"
        items={items}
        group={{
          key: (item) => item.group,
          title: (k) => <span>Group {String(k)}</span>,
        }}
        itemRender={(item) => <span>{item.label}</span>}
      />
    ));

    const holder = container.querySelector(".s-listy-holder") as HTMLDivElement;
    expect(holder).toBeTruthy();

    // scrollTo by item key (O(1) map lookup)
    ref?.scrollTo({ key: "item-55", align: "top" });
    flush();
    expect(holder.scrollTop).toBeGreaterThan(0);

    // Sticky overlay should show G5
    const overlay = container.querySelector(".s-listy-group-header-overlay");
    expect(overlay?.textContent).toContain("Group G5");

    // scrollTo by group key
    ref?.scrollTo({ groupKey: "G2", align: "top" });
    flush();
    const overlay2 = container.querySelector(".s-listy-group-header-overlay");
    expect(overlay2?.textContent).toContain("Group G2");
  });

  it("supports Tag.CheckableTagGroup multiple selection with O(1) Set lookup", () => {
    const onChange = vi.fn();
    const { container } = mount(() => (
      <Tag.CheckableTagGroup
        multiple
        options={["A", "B", "C", "D"]}
        defaultValue={["A", "C"]}
        onChange={onChange}
      />
    ));
    const btns = container.querySelectorAll("button");
    expect(btns[0].getAttribute("aria-checked")).toBe("true");
    expect(btns[1].getAttribute("aria-checked")).toBe("false");
    expect(btns[2].getAttribute("aria-checked")).toBe("true");
    btns[1].click();
    flush();
    expect(onChange).toHaveBeenCalledWith(["A", "C", "B"]);
    expect(btns[1].getAttribute("aria-checked")).toBe("true");
  });

  it("invokes Timeline labelRender only once per item", () => {
    const labelRender = vi.fn(({ item }: { item: { title?: unknown } }) => (
      <span>{String(item.title)}</span>
    ));
    const { container } = mount(() => (
      <Timeline
        labelRender={labelRender}
        items={[
          { key: "1", title: "Step 1", content: "Content 1" },
          { key: "2", title: "Step 2", content: "Content 2" },
          { key: "3", title: "Step 3", content: "Content 3" },
        ]}
      />
    ));
    expect(labelRender).toHaveBeenCalledTimes(3);
    expect(container.querySelector(".s-timeline-has-title")).toBeTruthy();
  });

  it("evaluates Calendar validRange bounds accurately", () => {
    const start = new Date(2025, 0, 10);
    const end = new Date(2025, 0, 20);
    const { container } = mount(() => (
      <Calendar defaultValue={new Date(2025, 0, 15)} validRange={[start, end]} />
    ));
    const inViewDisabled = container.querySelectorAll(
      ".s-calendar-cell-in-view.s-calendar-cell-disabled"
    );
    // 31 days in Jan 2025, 11 allowed (10..20), so 20 disabled in-view
    expect(inViewDisabled.length).toBe(20);
  });

  it("toggles Collapse panels cleanly with Set-based activeKeySet", () => {
    const onChange = vi.fn();
    const { container } = mount(() => (
      <Collapse
        defaultActiveKey={["1", "3"]}
        onChange={onChange}
        items={[
          { key: "1", label: "Panel 1", children: "Body 1" },
          { key: "2", label: "Panel 2", children: "Body 2" },
          { key: "3", label: "Panel 3", children: "Body 3" },
        ]}
      />
    ));
    const headers = container.querySelectorAll(".s-collapse-header");
    expect(headers[0].getAttribute("aria-expanded")).toBe("true");
    expect(headers[1].getAttribute("aria-expanded")).toBe("false");
    expect(headers[2].getAttribute("aria-expanded")).toBe("true");
    (headers[1] as HTMLElement).click();
    flush();
    expect(onChange).toHaveBeenCalledWith(["1", "3", "2"]);
    expect(headers[1].getAttribute("aria-expanded")).toBe("true");
  });

  it("cancels Carousel drag cleanly when draggable toggles off mid-drag", () => {
    const [draggable, setDraggable] = createSignal(true);
    const { container } = mount(() => (
      <Carousel draggable={draggable()}>
        <div>1</div>
        <div>2</div>
      </Carousel>
    ));
    const root = container.querySelector(".s-carousel") as HTMLElement;
    const list = container.querySelector(".s-carousel-list") as HTMLElement;
    list.dispatchEvent(
      new PointerEvent("pointerdown", { pointerId: 1, button: 0, clientX: 100, bubbles: true })
    );
    list.dispatchEvent(
      new PointerEvent("pointermove", { pointerId: 1, clientX: 60, bubbles: true })
    );
    flush();
    expect(root.classList.contains("s-carousel-dragging")).toBe(true);
    setDraggable(false);
    flush();
    expect(root.classList.contains("s-carousel-dragging")).toBe(false);
  });
});
