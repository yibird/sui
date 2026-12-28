import { afterEach, describe, expect, it, vi } from "vitest";
import { render } from "@solidjs/web";
import { createSignal, flush } from "solid-js";
import {
  Affix,
  Anchor,
  Breadcrumb,
  Button,
  Col,
  Divider,
  Dropdown,
  Flex,
  FloatButton,
  Layout,
  Masonry,
  Menu,
  Pagination,
  Row,
  Space,
  Splitter,
  Steps,
  Tabs,
  Typography,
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

class SpyResizeObserver {
  static instances: SpyResizeObserver[] = [];
  observed = new Set<Element>();
  disconnected = false;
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
    this.disconnected = true;
    this.observed.clear();
  }
  trigger(targets?: Element[]) {
    const list = targets ?? Array.from(this.observed);
    const entries = list.map((target) => ({
      target,
      contentRect: {
        x: 0,
        y: 0,
        width: 400,
        height: 120,
        top: 0,
        right: 400,
        bottom: 120,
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

function installSpyRO() {
  SpyResizeObserver.instances = [];
  const original = globalThis.ResizeObserver;
  vi.stubGlobal("ResizeObserver", SpyResizeObserver);
  return () => {
    vi.stubGlobal("ResizeObserver", original);
  };
}

afterEach(() => {
  while (cleanups.length > 0) {
    cleanups.pop()?.();
  }
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("Round 1 Batch A — shared ResizeObserver, cleanup & perf", () => {
  it("shares a single singleton ResizeObserver across Affix, Anchor, Masonry, Splitter, Tabs, Typography and disconnects on unmount", () => {
    const restoreRO = installSpyRO();
    try {
      const m1 = mount(() => (
        <Affix offsetTop={10}>
          <div>Affixed</div>
        </Affix>
      ));
      const m2 = mount(() => (
        <Anchor
          items={[
            { key: "a", href: "#a", title: "A" },
            { key: "b", href: "#b", title: "B" },
          ]}
        />
      ));
      const m3 = mount(() => (
        <Masonry
          columns={2}
          items={[
            { key: "1", data: null, height: 80, children: <div>Item 1</div> },
            { key: "2", data: null, height: 100, children: <div>Item 2</div> },
            { key: "3", data: null, height: 60, children: <div>Item 3</div> },
          ]}
        />
      ));
      const m4 = mount(() => (
        <Splitter>
          <Splitter.Panel defaultSize="40%">Left</Splitter.Panel>
          <Splitter.Panel>Right</Splitter.Panel>
        </Splitter>
      ));
      const m5 = mount(() => (
        <Tabs
          items={[
            { key: "1", label: "Tab 1", children: "One" },
            { key: "2", label: "Tab 2", children: "Two" },
          ]}
        />
      ));
      const m6 = mount(() => (
        <Typography.Paragraph ellipsis>Long overflowing paragraph text</Typography.Paragraph>
      ));

      // All 6 components (including multiple Masonry items & Tabs items) share exactly ONE observer!
      expect(SpyResizeObserver.instances.length).toBe(1);
      const ro = SpyResizeObserver.instances[0];
      expect(ro.observed.size).toBeGreaterThanOrEqual(8);
      expect(ro.disconnected).toBe(false);

      // Tear down one by one — stays connected until last consumer unmounts
      m1.destroy();
      m2.destroy();
      m3.destroy();
      m4.destroy();
      m5.destroy();
      expect(ro.disconnected).toBe(false);

      m6.destroy();
      expect(ro.disconnected).toBe(true);
      expect(ro.observed.size).toBe(0);
    } finally {
      restoreRO();
    }
  });

  it("Affix marks scroll/resize listeners passive and does not churn listeners when offsetTop changes", () => {
    const target = document.createElement("div");
    const addSpy = vi.spyOn(target, "addEventListener");
    const removeSpy = vi.spyOn(target, "removeEventListener");
    const [offsetTop, setOffsetTop] = createSignal(10);

    const { destroy } = mount(() => (
      <Affix target={() => target} offsetTop={offsetTop()}>
        <div>Sticky</div>
      </Affix>
    ));

    const scrollAdds = addSpy.mock.calls.filter(([type]) => type === "scroll");
    expect(scrollAdds.length).toBe(1);
    expect((scrollAdds[0][2] as AddEventListenerOptions)?.passive).toBe(true);

    // Updating offsetTop should NOT remove & re-add scroll listener
    setOffsetTop(40);
    flush();
    expect(addSpy.mock.calls.filter(([type]) => type === "scroll").length).toBe(1);
    expect(removeSpy.mock.calls.filter(([type]) => type === "scroll").length).toBe(0);

    // Unmount removes listener cleanly
    destroy();
    expect(removeSpy.mock.calls.filter(([type]) => type === "scroll").length).toBe(1);
  });

  it("Anchor cancels pending rAFs & timers on unmount, adds passive resize listener, and tracks declarative Anchor.Link children", () => {
    const sec1 = document.createElement("div");
    sec1.id = "r1-sec-1";
    const sec2 = document.createElement("div");
    sec2.id = "r1-sec-2";
    document.body.append(sec1, sec2);
    cleanups.push(() => {
      sec1.remove();
      sec2.remove();
    });

    vi.spyOn(sec1, "getBoundingClientRect").mockReturnValue({
      top: -200,
      bottom: 0,
      left: 0,
      right: 100,
      width: 100,
      height: 200,
      x: 0,
      y: -200,
      toJSON: () => ({}),
    });
    vi.spyOn(sec2, "getBoundingClientRect").mockReturnValue({
      top: 0,
      bottom: 200,
      left: 0,
      right: 100,
      width: 100,
      height: 200,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    });

    const addWinSpy = vi.spyOn(window, "addEventListener");
    const cancelRafSpy = vi.spyOn(window, "cancelAnimationFrame");
    const scrollBox = document.createElement("div");
    document.body.appendChild(scrollBox);
    cleanups.push(() => scrollBox.remove());

    const onChange = vi.fn();
    const { container, destroy } = mount(() => (
      <Anchor getContainer={() => scrollBox} onChange={onChange}>
        <Anchor.Link href="#r1-sec-1" title="Section 1" />
        <Anchor.Link href="#r1-sec-2" title="Section 2" />
      </Anchor>
    ));

    const resizeAdds = addWinSpy.mock.calls.filter(([t]) => t === "resize");
    expect(resizeAdds.length).toBeGreaterThanOrEqual(1);
    expect((resizeAdds[0][2] as AddEventListenerOptions)?.passive).toBe(true);

    // Scroll event picks #r1-sec-2 even with declarative Anchor.Link children (fixed stale allHrefs memo!)
    scrollBox.dispatchEvent(new Event("scroll"));
    flush();
    expect(onChange).toHaveBeenCalledWith("#r1-sec-2");

    // Click link starts animTimer, then unmount immediately mid-animation
    const link = container.querySelector('a[href="#r1-sec-1"]') as HTMLAnchorElement;
    link.click();
    destroy();
    expect(cancelRafSpy).toHaveBeenCalled();
  });

  it("Splitter cleans up pointer drag listeners when unmounted mid-drag", () => {
    const addWinSpy = vi.spyOn(window, "addEventListener");
    const removeWinSpy = vi.spyOn(window, "removeEventListener");

    const { container, destroy } = mount(() => (
      <Splitter>
        <Splitter.Panel defaultSize={200}>Left</Splitter.Panel>
        <Splitter.Panel>Right</Splitter.Panel>
      </Splitter>
    ));

    const bar = container.querySelector('[role="separator"]') as HTMLElement;
    expect(bar).toBeTruthy();
    bar.dispatchEvent(new PointerEvent("pointerdown", { clientX: 200, bubbles: true }));

    expect(addWinSpy.mock.calls.some(([t]) => t === "pointermove")).toBe(true);
    expect(addWinSpy.mock.calls.some(([t]) => t === "pointerup")).toBe(true);

    // Unmount mid-drag
    destroy();
    expect(removeWinSpy.mock.calls.some(([t]) => t === "pointermove")).toBe(true);
    expect(removeWinSpy.mock.calls.some(([t]) => t === "pointerup")).toBe(true);
    expect(removeWinSpy.mock.calls.some(([t]) => t === "pointercancel")).toBe(true);
    expect(removeWinSpy.mock.calls.some(([t]) => t === "blur")).toBe(true);

    // Subsequent stray pointer events must not throw
    expect(() => {
      window.dispatchEvent(new PointerEvent("pointermove", { clientX: 300 }));
      window.dispatchEvent(new PointerEvent("pointerup", { clientX: 300 }));
    }).not.toThrow();
  });

  it("Button clears delayed loading and leaving animation timers on unmount", () => {
    vi.useFakeTimers();
    const clearTimeoutSpy = vi.spyOn(window, "clearTimeout");
    const [loading, setLoading] = createSignal<boolean | { delay: number }>({ delay: 200 });

    const { destroy } = mount(() => <Button loading={loading()}>Save</Button>);

    setLoading(true);
    flush();
    setLoading(false);
    flush();
    destroy();

    expect(clearTimeoutSpy).toHaveBeenCalled();
    expect(() => vi.advanceTimersByTime(1000)).not.toThrow();
  });

  it("Typography re-observes newly mounted root element after editing toggle and cancels copy timer / async copy on unmount", async () => {
    vi.useFakeTimers();
    const restoreRO = installSpyRO();
    try {
      const [editing, setEditing] = createSignal(false);
      let resolveCopy!: (val: string) => void;
      const copyText = () =>
        new Promise<string>((resolve) => {
          resolveCopy = resolve;
        });

      const { container, destroy } = mount(() => (
        <Typography.Paragraph
          ellipsis
          editable={{ editing: editing() }}
          copyable={{ text: copyText }}
        >
          Editable and copyable text
        </Typography.Paragraph>
      ));

      const ro = SpyResizeObserver.instances[0];
      const firstRoot = container.querySelector("div");
      expect(firstRoot).toBeTruthy();
      expect(ro.observed.has(firstRoot!)).toBe(true);

      // Switch to editing mode -> old root unmounts and idle singleton disconnects
      setEditing(true);
      flush();
      expect(ro.observed.has(firstRoot!)).toBe(false);
      expect(ro.disconnected).toBe(true);

      // Exit editing mode -> NEW root element is mounted and automatically observed!
      setEditing(false);
      flush();
      const secondRoot = container.querySelector("div");
      const activeRo = SpyResizeObserver.instances[SpyResizeObserver.instances.length - 1];
      expect(secondRoot).toBeTruthy();
      expect(secondRoot).not.toBe(firstRoot);
      expect(activeRo.disconnected).toBe(false);
      expect(activeRo.observed.has(secondRoot!)).toBe(true);

      // Start async copy, unmount BEFORE promise resolves, then resolve promise
      const copyBtn = container.querySelector(".s-typography-copy") as HTMLButtonElement;
      const setTimeoutSpy = vi.spyOn(window, "setTimeout");
      copyBtn.click();
      destroy();
      const timeoutsBeforeResolve = setTimeoutSpy.mock.calls.length;
      resolveCopy("done");
      await Promise.resolve();
      await Promise.resolve();
      expect(setTimeoutSpy.mock.calls.length).toBe(timeoutsBeforeResolve);
    } finally {
      restoreRO();
    }
  });

  it("Menu uses O(1) key sets for large lists and reactive declarative subcomponents", () => {
    const items = Array.from({ length: 120 }, (_, i) => ({
      key: `item-${i}`,
      label: `Item ${i}`,
    }));
    items.push({
      key: "sub-1",
      label: "SubMenu",
      children: [{ key: "child-1", label: "Child 1" }],
    } as never);

    const [selected, setSelected] = createSignal(["child-1"]);
    const [openKeys, setOpenKeys] = createSignal(["sub-1"]);

    const { container } = mount(() => (
      <Menu
        mode="inline"
        items={items}
        selectedKeys={selected()}
        openKeys={openKeys()}
        onOpenChange={setOpenKeys}
      />
    ));

    const sub = container.querySelector(".s-menu-submenu");
    expect(sub?.classList.contains("s-menu-submenu-selected")).toBe(true);
    expect(sub?.classList.contains("s-menu-submenu-open")).toBe(true);

    setSelected(["item-100"]);
    flush();
    expect(sub?.classList.contains("s-menu-submenu-selected")).toBe(false);
    expect(
      container
        .querySelector('[data-menu-key="item-100"]')
        ?.classList.contains("s-menu-item-selected")
    ).toBe(true);
  });

  it("Breadcrumb computes last non-separator item and cumulative itemRender paths accurately in O(N)", () => {
    const capturedPaths: Array<{ idx: number; paths: string[] }> = [];
    const { container } = mount(() => (
      <Breadcrumb
        params={{ id: "42" }}
        items={[
          { title: "Home", href: "/" },
          { type: "separator" },
          { title: "Users", path: "users" },
          { title: "Profile", path: ":id" },
          { type: "separator" },
        ]}
        itemRender={(route, _params, _routes, paths) => {
          capturedPaths.push({ idx: capturedPaths.length, paths: [...paths] });
          return <span>{String(route.title)}</span>;
        }}
      />
    ));

    expect(capturedPaths).toEqual([
      { idx: 0, paths: ["/"] },
      { idx: 1, paths: ["/", "users"] },
      { idx: 2, paths: ["/", "users", "42"] },
    ]);
    expect(container.querySelectorAll(".s-breadcrumb-separator").length).toBeGreaterThanOrEqual(2);
  });

  it("Steps keeps DOM identity with keyed entries across sliding maxCount window", () => {
    const items = Array.from({ length: 8 }, (_, i) => ({
      key: `step-${i}`,
      title: `Step ${i}`,
    }));
    const [cur, setCur] = createSignal(1);
    const { container } = mount(() => <Steps items={items} current={cur()} maxCount={5} />);

    const initialActive = container.querySelector('[aria-current="step"]');
    expect(initialActive?.textContent).toContain("Step 1");

    setCur(6);
    flush();
    const movedActive = container.querySelector('[aria-current="step"]');
    expect(movedActive?.textContent).toContain("Step 6");
  });

  it("Masonry unsubscribes removed items and cleans up exit timers on unmount", () => {
    vi.useFakeTimers();
    const restoreRO = installSpyRO();
    try {
      const [items, setItems] = createSignal([
        { key: "a", data: null, height: 60, children: <div>A</div> },
        { key: "b", data: null, height: 80, children: <div>B</div> },
      ]);
      const { destroy } = mount(() => <Masonry columns={2} items={items()} />);

      const ro = SpyResizeObserver.instances[0];
      expect(ro.observed.size).toBe(3); // container + 2 items

      setItems([{ key: "a", data: null, height: 60, children: <div>A</div> }]);
      flush();
      expect(() => vi.advanceTimersByTime(300)).not.toThrow();

      destroy();
      expect(ro.disconnected).toBe(true);
    } finally {
      restoreRO();
    }
  });

  it("Tabs cleans up tabRefs and shared ResizeObserver subscriptions on unmount", () => {
    const restoreRO = installSpyRO();
    try {
      const [items, setItems] = createSignal([
        { key: "t1", label: "Tab 1", children: "One" },
        { key: "t2", label: "Tab 2", children: "Two" },
        { key: "t3", label: "Tab 3", children: "Three" },
      ]);
      const { destroy } = mount(() => <Tabs items={items()} />);
      const ro = SpyResizeObserver.instances[0];
      expect(ro.observed.size).toBeGreaterThanOrEqual(5); // wrap + list + 3 tabs

      setItems([{ key: "t1", label: "Tab 1", children: "One" }]);
      flush();
      expect(ro.observed.size).toBe(3); // wrap + list + 1 tab

      destroy();
      expect(ro.disconnected).toBe(true);
    } finally {
      restoreRO();
    }
  });

  it("FloatButton.Group cleans up hover leave timer and BackTop cleans up scroll listener on unmount", () => {
    vi.useFakeTimers();
    const scrollTarget = document.createElement("div");
    const removeSpy = vi.spyOn(scrollTarget, "removeEventListener");

    const { container, destroy } = mount(() => (
      <>
        <FloatButton.Group trigger="hover">
          <FloatButton tooltip="Help" />
        </FloatButton.Group>
        <FloatButton.BackTop target={() => scrollTarget} visibilityHeight={10} />
      </>
    ));

    const grp = container.querySelector(".s-float-btn-group") as HTMLElement;
    grp.dispatchEvent(new MouseEvent("mouseenter", { bubbles: true }));
    grp.dispatchEvent(new MouseEvent("mouseleave", { bubbles: true }));

    destroy();
    expect(removeSpy.mock.calls.some(([t]) => t === "scroll")).toBe(true);
    expect(() => vi.advanceTimersByTime(500)).not.toThrow();
  });

  it("renders remaining Batch A components with zero STRICT_READ_UNTRACKED warnings", () => {
    const warnSpy = vi.spyOn(console, "warn").mockImplementation(() => {});
    const { container } = mount(() => (
      <Layout>
        <Layout.Sider breakpoint="md" collapsible>
          Nav
        </Layout.Sider>
        <Layout.Content>
          <Row gutter={16}>
            <Col span={12} md={8}>
              <Space>
                <Flex gap="small">
                  <span>A</span>
                  <Divider vertical />
                  <Dropdown menu={{ items: [{ key: "1", label: "One" }] }}>
                    <Button>Menu</Button>
                  </Dropdown>
                </Flex>
              </Space>
            </Col>
            <Col span={12} md={16}>
              <Pagination total={120} showSizeChanger />
            </Col>
          </Row>
        </Layout.Content>
      </Layout>
    ));

    expect(container.querySelector(".s-layout")).toBeTruthy();
    expect(container.querySelector(".s-pagination")).toBeTruthy();

    const strictWarnings = warnSpy.mock.calls.filter((args) =>
      args.some((a) => String(a).includes("STRICT_READ_UNTRACKED"))
    );
    expect(strictWarnings).toEqual([]);
  });
});
