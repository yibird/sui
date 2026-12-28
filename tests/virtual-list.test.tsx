import { afterEach, describe, expect, it, vi } from "vitest";
import { render } from "@solidjs/web";
import { createSignal, flush, untrack } from "solid-js";
import { AutoComplete, Select, Table, Tree, type TreeRef } from "@sui";
import type { SelectRef } from "../src/select/types";
import {
  buildPrefixOffsets,
  computeVirtualRange,
  findOffsetEndIndex,
  findOffsetIndex,
  resolveVirtualScrollTop,
  VirtualList,
  type VirtualListRef,
} from "../src/_internal/virtual-list";

interface TestRow {
  id: string;
  label: string;
  height?: number;
}

const cleanups: Array<() => void> = [];

function mount(fn: () => unknown) {
  const container = document.createElement("div");
  document.body.appendChild(container);
  const dispose = render(fn as never, container);
  flush();
  const cleanup = () => {
    dispose();
    container.remove();
  };
  cleanups.push(cleanup);
  return { container, dispose: cleanup };
}

function makeRows(count: number, heightFn?: (i: number) => number): TestRow[] {
  return Array.from({ length: count }, (_, i) => ({
    id: `row-${i}`,
    label: `Row ${i}`,
    height: heightFn ? heightFn(i) : undefined,
  }));
}

function dispatchScroll(el: HTMLElement, top: number) {
  el.scrollTop = top;
  el.dispatchEvent(new Event("scroll"));
  flush();
}

function makeResizeEntry(target: Element, height: number): ResizeObserverEntry {
  return {
    target,
    contentRect: {
      x: 0,
      y: 0,
      width: 300,
      height,
      top: 0,
      right: 300,
      bottom: height,
      left: 0,
      toJSON: () => ({}),
    },
    borderBoxSize: [],
    contentBoxSize: [],
    devicePixelContentBoxSize: [],
  } as ResizeObserverEntry;
}

function createMockResizeObserver() {
  const observed = new Set<Element>();
  let callback: ResizeObserverCallback | null = null;
  let disconnectCount = 0;

  class MockResizeObserver implements ResizeObserver {
    constructor(cb: ResizeObserverCallback) {
      callback = cb;
    }
    observe(target: Element) {
      observed.add(target);
    }
    unobserve(target: Element) {
      observed.delete(target);
    }
    disconnect() {
      disconnectCount += 1;
      observed.clear();
      callback = null;
    }
  }

  return {
    Ctor: MockResizeObserver,
    observed,
    getDisconnectCount: () => disconnectCount,
    trigger: (entries: ResizeObserverEntry[]) => {
      callback?.(entries, {} as ResizeObserver);
      flush();
    },
  };
}

function FixedVirtualHost(props: {
  items: TestRow[];
  height?: number;
  maxHeight?: number;
  itemHeight: number;
  overscan?: number;
  threshold?: number;
  virtual?: boolean;
  measure?: boolean;
  onRenderRow?: (id: string) => void;
  onRef?: (api: VirtualListRef) => void;
  overlay?: unknown;
}) {
  return (
    <VirtualList<TestRow>
      ref={props.onRef}
      items={props.items}
      itemKey={(row) => row.id}
      itemHeight={props.itemHeight}
      height={props.height}
      maxHeight={props.maxHeight}
      overscan={props.overscan}
      threshold={props.threshold}
      virtual={props.virtual}
      measure={props.measure}
      class="vl-holder"
      spacerClass="vl-spacer"
      innerClass="vl-inner"
      overlay={props.overlay as never}
    >
      {(row, idx, itemRef) => {
        props.onRenderRow?.(untrack(() => row().id));
        return (
          <div ref={itemRef} class="vl-item" data-id={row().id} data-index={String(idx())}>
            {`${row().label} (#${String(idx())})`}
          </div>
        );
      }}
    </VirtualList>
  );
}

function VariableVirtualHost(props: {
  items: TestRow[];
  height: number;
  onRef?: (api: VirtualListRef) => void;
}) {
  return (
    <VirtualList<TestRow>
      ref={props.onRef}
      items={props.items}
      itemKey={(row) => row.id}
      itemHeight={40}
      getItemHeight={(row) => row.height ?? 40}
      height={props.height}
      overscan={2}
      class="vl-holder"
      spacerClass="vl-spacer"
      innerClass="vl-inner"
    >
      {(row, idx, itemRef) => (
        <div
          ref={itemRef}
          class="vl-item"
          data-id={row().id}
          data-index={String(idx())}
          style={{ height: `${String(row().height ?? 40)}px` }}
        >
          {row().label}
        </div>
      )}
    </VirtualList>
  );
}

afterEach(() => {
  while (cleanups.length > 0) {
    cleanups.pop()?.();
  }
  vi.restoreAllMocks();
});

describe("virtual-list pure helpers", () => {
  it("computes fixed-height O(1) windows at top, middle, bottom, and overflow", () => {
    const top = computeVirtualRange({
      count: 1000,
      isVirtual: true,
      scrollTop: 0,
      viewportHeight: 200,
      itemHeight: 40,
      overscan: 2,
      prefixOffsets: null,
    });
    expect(top).toEqual({
      isVirtual: true,
      startIndex: 0,
      endIndex: 7,
      offsetTop: 0,
      bottomPad: (1000 - 7) * 40,
      totalHeight: 40000,
    });

    const middle = computeVirtualRange({
      count: 1000,
      isVirtual: true,
      scrollTop: 4000,
      viewportHeight: 200,
      itemHeight: 40,
      overscan: 2,
      prefixOffsets: null,
    });
    expect(middle).toEqual({
      isVirtual: true,
      startIndex: 98,
      endIndex: 107,
      offsetTop: 98 * 40,
      bottomPad: (1000 - 107) * 40,
      totalHeight: 40000,
    });

    // Overscrolled past totalHeight - viewportHeight clamps cleanly
    const clamped = computeVirtualRange({
      count: 100,
      isVirtual: true,
      scrollTop: 99999,
      viewportHeight: 200,
      itemHeight: 40,
      overscan: 2,
      prefixOffsets: null,
    });
    expect(clamped.startIndex).toBe(93);
    expect(clamped.endIndex).toBe(100);
    expect(clamped.bottomPad).toBe(0);
    expect(clamped.totalHeight).toBe(4000);

    // Non-virtual bypass
    const disabled = computeVirtualRange({
      count: 50,
      isVirtual: false,
      scrollTop: 500,
      viewportHeight: 200,
      itemHeight: 40,
      overscan: 2,
      prefixOffsets: null,
    });
    expect(disabled).toEqual({
      isVirtual: false,
      startIndex: 0,
      endIndex: 50,
      offsetTop: 0,
      bottomPad: 0,
      totalHeight: undefined,
    });
  });

  it("builds Float64Array prefix offsets, sanitizes invalid heights, and binary searches accurately", () => {
    const items = [
      { id: "a", height: 30 },
      { id: "b", height: 0 }, // invalid -> fallback 40
      { id: "c", height: Number.NaN }, // invalid -> fallback 40
      { id: "d", height: 70 },
      { id: "e", height: -10 }, // invalid -> fallback 40
    ];
    const measured = new Map<string | number, number>([["d", 100]]);
    const offsets = buildPrefixOffsets(
      items,
      40,
      (entry) => entry.height,
      (entry) => entry.id,
      measured
    );

    expect(offsets).toBeInstanceOf(Float64Array);
    expect(Array.from(offsets)).toEqual([0, 30, 70, 110, 210, 250]);

    expect(findOffsetIndex(offsets, items.length, -10)).toBe(0);
    expect(findOffsetIndex(offsets, items.length, 0)).toBe(0);
    expect(findOffsetIndex(offsets, items.length, 30)).toBe(1);
    expect(findOffsetIndex(offsets, items.length, 150)).toBe(3);
    expect(findOffsetIndex(offsets, items.length, 999)).toBe(5);

    expect(findOffsetEndIndex(offsets, items.length, 110, 0)).toBe(3);
    expect(findOffsetEndIndex(offsets, items.length, 111, 0)).toBe(4);
    expect(findOffsetEndIndex(offsets, items.length, 999, 0)).toBe(5);

    const win = computeVirtualRange({
      count: items.length,
      isVirtual: true,
      scrollTop: 50,
      viewportHeight: 100,
      itemHeight: 40,
      overscan: 0,
      prefixOffsets: offsets,
    });
    expect(win).toEqual({
      isVirtual: true,
      startIndex: 1,
      endIndex: 4,
      offsetTop: 30,
      bottomPad: 40,
      totalHeight: 250,
    });
  });

  it("resolves scrollTop for top, bottom, auto, offset, and clamping", () => {
    expect(resolveVirtualScrollTop(200, 40, 0, 120, "top")).toBe(200);
    expect(resolveVirtualScrollTop(200, 40, 0, 120, "top", -20)).toBe(180);
    expect(resolveVirtualScrollTop(20, 40, 0, 120, "top", -100)).toBe(0);

    expect(resolveVirtualScrollTop(200, 40, 0, 120, "bottom")).toBe(120);
    expect(resolveVirtualScrollTop(200, 40, 0, 120, "bottom", 10)).toBe(130);

    // auto: above viewport
    expect(resolveVirtualScrollTop(80, 40, 120, 120, "auto")).toBe(80);
    // auto: already inside viewport
    expect(resolveVirtualScrollTop(140, 40, 120, 120, "auto")).toBe(120);
    // auto: below viewport
    expect(resolveVirtualScrollTop(240, 40, 120, 120, "auto")).toBe(160);
  });
});

describe("VirtualList component", () => {
  it("virtualizes 10,000 fixed-height items, updates synchronously on scroll, and tracks absolute indices", () => {
    const items = makeRows(10_000);
    let api: VirtualListRef | undefined;

    const { container } = mount(() => (
      <FixedVirtualHost
        items={items}
        height={200}
        itemHeight={40}
        overscan={2}
        onRef={(ref) => {
          api = ref;
        }}
      />
    ));

    const holder = container.querySelector<HTMLDivElement>(".vl-holder")!;
    const spacer = container.querySelector<HTMLDivElement>(".vl-spacer")!;
    const inner = container.querySelector<HTMLDivElement>(".vl-inner")!;

    expect(spacer.style.height).toBe("400000px");
    expect(inner.style.transform).toBe("translateY(0px)");
    expect(container.querySelectorAll(".vl-item").length).toBeLessThan(25);
    expect(api?.getScrollElement()).toBe(holder);

    // Scroll to row 500 (top = 20000)
    dispatchScroll(holder, 20_000);
    expect(api?.getScrollTop()).toBe(20_000);
    expect(inner.style.transform).toBe(`translateY(${498 * 40}px)`);
    const targetRow = container.querySelector<HTMLDivElement>('[data-id="row-500"]');
    expect(targetRow).not.toBeNull();
    expect(targetRow?.getAttribute("data-index")).toBe("500");
  });

  it("virtualizes variable-height items via getItemHeight", () => {
    const items = makeRows(50, (i) => (i % 2 === 0 ? 30 : 50));
    const total = 25 * 30 + 25 * 50; // 2000

    const { container } = mount(() => <VariableVirtualHost items={items} height={160} />);

    const holder = container.querySelector<HTMLDivElement>(".vl-holder")!;
    const spacer = container.querySelector<HTMLDivElement>(".vl-spacer")!;
    const inner = container.querySelector<HTMLDivElement>(".vl-inner")!;

    expect(spacer.style.height).toBe(`${total}px`);
    expect(container.querySelectorAll(".vl-item").length).toBeLessThan(15);

    dispatchScroll(holder, 800);
    // Pair 10 starts at 800 (row 20: 30px, row 21: 50px ...), overscan=2 -> startIndex=18 (top=720)
    expect(inner.style.transform).toBe("translateY(720px)");
    expect(container.querySelector('[data-id="row-20"]')).not.toBeNull();
  });

  it("keeps rendered window stable during intra-row micro-scrolls", () => {
    const items = makeRows(200);
    let renderCalls = 0;

    const { container } = mount(() => (
      <FixedVirtualHost
        items={items}
        height={200}
        itemHeight={40}
        overscan={2}
        onRenderRow={() => {
          renderCalls += 1;
        }}
      />
    ));

    const holder = container.querySelector<HTMLDivElement>(".vl-holder")!;
    // At scrollTop = 5, viewport covers 5..205px (6 rows: 0..5) + overscan 2 -> 8 rows.
    // Further micro-scrolls staying within row 0 (5..39px) should trigger zero row re-renders.
    dispatchScroll(holder, 5);
    const baselineCalls = renderCalls;
    expect(baselineCalls).toBe(8);

    dispatchScroll(holder, 12);
    dispatchScroll(holder, 20);
    dispatchScroll(holder, 35);
    expect(renderCalls).toBe(baselineCalls);
  });

  it("bypasses virtualization below threshold and activates above threshold", () => {
    const [items, setItems] = createSignal(makeRows(10));

    const { container } = mount(() => (
      <FixedVirtualHost items={items()} height={120} itemHeight={40} threshold={10} overscan={1} />
    ));

    const spacer = container.querySelector<HTMLDivElement>(".vl-spacer")!;
    expect(spacer.style.height).toBe("");
    expect(container.querySelectorAll(".vl-item").length).toBe(10);

    setItems(makeRows(12));
    flush();
    expect(spacer.style.height).toBe("480px");
    expect(container.querySelectorAll(".vl-item").length).toBeLessThan(12);
  });

  it("supports scrollTo overloads, overlay slot, and real DOM measurement when non-virtual", () => {
    const items = makeRows(8);
    let api: VirtualListRef | undefined;

    const { container } = mount(() => (
      <FixedVirtualHost
        items={items}
        height={120}
        itemHeight={40}
        virtual={false}
        overlay={<div class="vl-overlay">Sticky Header</div>}
        onRef={(ref) => {
          api = ref;
        }}
      />
    ));

    const holder = container.querySelector<HTMLDivElement>(".vl-holder")!;
    const overlay = container.querySelector<HTMLDivElement>(".vl-overlay")!;
    const spacer = container.querySelector<HTMLDivElement>(".vl-spacer")!;

    expect(overlay.nextElementSibling).toBe(spacer);

    // Safe no-ops
    expect(() => api?.scrollTo()).not.toThrow();
    expect(() => api?.scrollTo({ key: "missing" })).not.toThrow();
    expect(() => api?.scrollTo({ index: 999 })).not.toThrow();

    // Numeric and { top, left }
    api?.scrollTo(75);
    expect(holder.scrollTop).toBe(75);
    api?.scrollTo({ top: 30, left: 15 });
    expect(holder.scrollTop).toBe(30);
    expect(holder.scrollLeft).toBe(15);

    // Non-virtual DOM offsetTop / offsetHeight read
    const row5 = container.querySelector<HTMLDivElement>('[data-id="row-5"]')!;
    Object.defineProperty(row5, "offsetTop", { value: 260, configurable: true });
    Object.defineProperty(row5, "offsetHeight", { value: 55, configurable: true });

    api?.scrollTo({ key: "row-5", align: "top" });
    expect(holder.scrollTop).toBe(260);
    api?.scrollTo({ index: 5, align: "bottom" });
    expect(holder.scrollTop).toBe(260 + 55 - 120);
  });

  it("measures dynamic row heights with ResizeObserver, ignores subpixel jitter, and cleans up on unmount", () => {
    const origRO = globalThis.ResizeObserver;
    const mockRO = createMockResizeObserver();
    globalThis.ResizeObserver = mockRO.Ctor;

    try {
      const items = makeRows(50);
      const { container, dispose } = mount(() => (
        <FixedVirtualHost items={items} height={160} itemHeight={40} overscan={1} measure />
      ));

      const holder = container.querySelector<HTMLDivElement>(".vl-holder")!;
      const spacer = container.querySelector<HTMLDivElement>(".vl-spacer")!;
      const row0 = container.querySelector<HTMLDivElement>('[data-id="row-0"]')!;

      expect(mockRO.observed.size).toBeGreaterThan(0);
      expect(spacer.style.height).toBe("2000px");

      // Row 0 expands from 40px -> 90px (+50px)
      mockRO.trigger([makeResizeEntry(row0, 90)]);
      expect(spacer.style.height).toBe("2050px");

      // Subpixel jitter < 0.5px is ignored
      mockRO.trigger([makeResizeEntry(row0, 90.3)]);
      expect(spacer.style.height).toBe("2050px");

      // Scrolling row 0 out of window unobserves it
      dispatchScroll(holder, 1000);
      expect(mockRO.observed.has(row0)).toBe(false);

      // Unmounting disconnects the shared observer completely
      dispose();
      expect(mockRO.observed.size).toBe(0);
      expect(mockRO.getDisconnectCount()).toBe(1);
    } finally {
      globalThis.ResizeObserver = origRO;
    }
  });
});

describe("virtual-list consumer integrations", () => {
  it("Select virtualizes 200 options and supports ref.scrollTo({ index, align })", () => {
    const options = Array.from({ length: 200 }, (_, i) => ({
      value: `opt-${i}`,
      label: `Option ${i}`,
    }));
    let selectRef: SelectRef | undefined;

    mount(() => (
      <Select
        open
        options={options}
        listHeight={256}
        ref={(api) => {
          selectRef = api;
        }}
      />
    ));

    const listbox = document.body.querySelector<HTMLDivElement>('[role="listbox"]')!;
    expect(listbox).not.toBeNull();
    const initialCount = listbox.querySelectorAll('[role="option"]').length;
    expect(initialCount).toBeGreaterThan(0);
    expect(initialCount).toBeLessThan(30);

    selectRef?.scrollTo({ index: 120, align: "top" });
    flush();
    expect(listbox.scrollTop).toBe(120 * 32);
    expect(listbox.querySelector('[data-option-index="120"]')).not.toBeNull();
  });

  it("AutoComplete virtualizes large option lists and respects virtual={false}", () => {
    const options = Array.from({ length: 200 }, (_, i) => ({
      value: `ac-${i}`,
      label: `Auto ${i}`,
    }));

    const { container } = mount(() => <AutoComplete open options={options} />);
    const listbox = document.body.querySelector<HTMLDivElement>(".s-auto-complete-list")!;
    expect(listbox).not.toBeNull();
    expect(listbox.querySelectorAll(".s-auto-complete-item").length).toBeLessThan(30);

    const input = container.querySelector<HTMLInputElement>("input")!;
    input.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true }));
    flush();
    expect(listbox.querySelector('[aria-selected="true"]')).not.toBeNull();

    // Non-virtual renders all 200 options
    mount(() => <AutoComplete open virtual={false} options={options} />);
    const allLists = document.body.querySelectorAll<HTMLDivElement>(".s-auto-complete-list");
    expect(allLists[1].querySelectorAll(".s-auto-complete-item").length).toBe(200);
  });

  it("Tree virtualizes 100 nodes and supports ref.scrollTo({ key, align: 'bottom' })", () => {
    const treeData = Array.from({ length: 100 }, (_, i) => ({
      key: `n-${i}`,
      title: `Node ${i}`,
    }));
    let treeRef: TreeRef | undefined;

    const { container } = mount(() => (
      <Tree
        treeData={treeData}
        height={200}
        ref={(api) => {
          treeRef = api;
        }}
      />
    ));

    const holder = container.querySelector<HTMLDivElement>(".s-tree-list-holder")!;
    expect(container.querySelectorAll(".s-tree-treenode").length).toBeLessThan(30);

    // ROW_HEIGHT = 28 -> item 50 bottom = 51 * 28 = 1428; viewport = 200 -> scrollTop = 1228
    treeRef?.scrollTo({ key: "n-50", align: "bottom" });
    flush();
    expect(holder.scrollTop).toBe(51 * 28 - 200);
  });

  it("Table virtualizes 100 rows with spacer rows and keeps slice stable on micro-scrolls", () => {
    const dataSource = Array.from({ length: 100 }, (_, i) => ({
      key: `r-${i}`,
      name: `Row ${i}`,
    }));
    const columns = [{ title: "Name", dataIndex: "name", key: "name" }];

    const { container } = mount(() => (
      <Table
        dataSource={dataSource}
        columns={columns}
        pagination={false}
        virtual
        scroll={{ y: 240 }}
        rowHeight={48}
      />
    ));

    const scroller = container.querySelector<HTMLDivElement>(".s-table-container")!;
    expect(container.querySelectorAll("tbody tr.s-table-row-virtual").length).toBeLessThan(25);
    expect(container.querySelectorAll("tbody tr.s-table-virtual-spacer").length).toBe(1);

    // Scroll to middle
    dispatchScroll(scroller, 1200);
    expect(container.querySelectorAll("tbody tr.s-table-virtual-spacer").length).toBe(2);
    const firstVisibleKey = container.querySelector("tbody tr.s-table-row-virtual")?.textContent;

    // Micro-scroll inside same row keeps identical first rendered row
    dispatchScroll(scroller, 1210);
    expect(container.querySelector("tbody tr.s-table-row-virtual")?.textContent).toBe(
      firstVisibleKey
    );
  });
});
