import { afterEach, describe, expect, it, vi } from "vitest";
import { render } from "@solidjs/web";
import { createSignal, flush } from "solid-js";
import {
  Alert,
  ConfigProvider,
  Drawer,
  message,
  Modal,
  notification,
  Popover,
  Progress,
  Spin,
  Tooltip,
  Tour,
  Tree,
  Watermark,
  type DataNode,
  type TooltipRef,
} from "@sui";

function mount(fn: () => unknown) {
  const container = document.createElement("div");
  document.body.appendChild(container);
  const dispose = render(fn as never, container);
  flush();
  return {
    container,
    dispose: () => {
      dispose();
      container.remove();
    },
  };
}

class MockResizeObserver {
  static instances: MockResizeObserver[] = [];
  observed = new Set<Element>();
  disconnected = false;
  cb: ResizeObserverCallback;

  constructor(cb: ResizeObserverCallback) {
    this.cb = cb;
    MockResizeObserver.instances.push(this);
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
}

class MockMutationObserver {
  static instances: MockMutationObserver[] = [];
  observed = new Set<Node>();
  disconnected = false;
  cb: MutationCallback;

  constructor(cb: MutationCallback) {
    this.cb = cb;
    MockMutationObserver.instances.push(this);
  }
  observe(target: Node) {
    this.observed.add(target);
  }
  disconnect() {
    this.disconnected = true;
    this.observed.clear();
  }
  takeRecords(): MutationRecord[] {
    return [];
  }
}

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  MockResizeObserver.instances = [];
  MockMutationObserver.instances = [];
  document.querySelectorAll("[data-s-message-root],[data-s-notification-root]").forEach((el) => {
    el.remove();
  });
});

describe("r1-perf-d: Batch D performance, leak prevention & hardening", () => {
  it("TooltipRef.forceAlign invokes popupApi directly without global window resize event", () => {
    const resizeListener = vi.fn();
    window.addEventListener("resize", resizeListener);
    try {
      let tooltipApi: TooltipRef | undefined;
      const app = mount(() => (
        <Tooltip
          ref={(api) => {
            tooltipApi = api;
          }}
          title="Direct align"
          open
        >
          <button type="button">Trigger</button>
        </Tooltip>
      ));
      expect(tooltipApi).toBeDefined();
      tooltipApi!.forceAlign();
      tooltipApi!.forcePopupAlign();
      expect(resizeListener).not.toHaveBeenCalled();
      expect(tooltipApi!.popupElement).toBeTruthy();
      app.dispose();
    } finally {
      window.removeEventListener("resize", resizeListener);
    }
  });

  it("Tooltip clears activeTooltip reference cleanly on unmount", () => {
    const onOpenA = vi.fn();
    const onOpenB = vi.fn();
    const appA = mount(() => (
      <Tooltip title="A" trigger="click" defaultOpen onOpenChange={onOpenA}>
        <button type="button">A</button>
      </Tooltip>
    ));
    expect(document.body.textContent).toContain("A");
    // Unmount A while activeTooltip points to A
    appA.dispose();

    const appB = mount(() => (
      <Tooltip title="B" trigger="click" defaultOpen onOpenChange={onOpenB}>
        <button type="button">B</button>
      </Tooltip>
    ));
    expect(document.body.textContent).toContain("B");
    // Should not attempt to dismiss disposed A
    expect(onOpenA).not.toHaveBeenCalled();
    appB.dispose();
  });

  it("Spin percent='auto' clears its interval on unmount and when spinning stops", () => {
    vi.useFakeTimers();
    const clearIntervalSpy = vi.spyOn(window, "clearInterval");
    const [spinning, setSpinning] = createSignal(true);
    const app = mount(() => <Spin spinning={spinning()} percent="auto" />);

    vi.advanceTimersByTime(600);
    setSpinning(false);
    flush();
    expect(clearIntervalSpy).toHaveBeenCalledTimes(1);

    setSpinning(true);
    flush();
    vi.advanceTimersByTime(400);
    app.dispose();
    expect(clearIntervalSpy).toHaveBeenCalledTimes(2);
  });

  it("Watermark disconnects MutationObserver on unmount and restores tampered style without looping", () => {
    const origMO = globalThis.MutationObserver;
    const origGetContext = HTMLCanvasElement.prototype.getContext;
    const origToDataURL = HTMLCanvasElement.prototype.toDataURL;
    globalThis.MutationObserver = MockMutationObserver as unknown as typeof MutationObserver;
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
    HTMLCanvasElement.prototype.toDataURL = () => "data:image/png;base64,MOCK";
    try {
      const app = mount(() => (
        <Watermark content="SUI">
          <div style={{ height: "100px" }}>Protected</div>
        </Watermark>
      ));
      const observer = MockMutationObserver.instances[MockMutationObserver.instances.length - 1];
      expect(observer).toBeDefined();
      expect(observer.disconnected).toBe(false);

      const layer = app.container.querySelector(".s-watermark-layer") as HTMLDivElement;
      expect(layer).toBeTruthy();
      expect(layer.style.pointerEvents).toBe("none");

      // Simulate style tampering
      layer.style.display = "none";
      layer.style.opacity = "0";
      observer.cb(
        [
          {
            type: "attributes",
            target: layer,
            attributeName: "style",
            removedNodes: [] as unknown as NodeList,
          } as unknown as MutationRecord,
        ],
        observer as unknown as MutationObserver
      );
      expect(layer.style.display).toBe("");
      expect(layer.style.opacity).toBe("");
      expect(layer.style.pointerEvents).toBe("none");

      app.dispose();
      expect(observer.disconnected).toBe(true);
    } finally {
      globalThis.MutationObserver = origMO;
      HTMLCanvasElement.prototype.getContext = origGetContext;
      HTMLCanvasElement.prototype.toDataURL = origToDataURL;
    }
  });

  it("Drawer unmounting mid-resize removes pointer listeners cleanly", () => {
    const removeSpy = vi.spyOn(window, "removeEventListener");
    const onResizeEnd = vi.fn();
    const app = mount(() => (
      <Drawer open resizable={{ onResizeEnd }} getContainer={false} title="Resize me">
        Content
      </Drawer>
    ));
    const dragger = app.container.querySelector(".s-drawer-dragger") as HTMLElement;
    expect(dragger).toBeTruthy();

    dragger.dispatchEvent(new MouseEvent("pointerdown", { bubbles: true, clientX: 200 }));
    flush();

    app.dispose();
    const removedEvents = removeSpy.mock.calls.map((c) => c[0]);
    expect(removedEvents).toContain("pointermove");
    expect(removedEvents).toContain("pointerup");
    expect(removedEvents).toContain("pointercancel");
    expect(onResizeEnd).toHaveBeenCalledTimes(1);
  });

  it("Message uses shared ResizeObserver and tears down empty static holder on destroy()", () => {
    vi.useFakeTimers();
    const origRO = globalThis.ResizeObserver;
    class MessageMockRO extends MockResizeObserver {}
    globalThis.ResizeObserver = MessageMockRO as unknown as typeof ResizeObserver;
    try {
      const onClose = vi.fn();
      message.info("One", 0, onClose);
      message.success("Two", 0);
      flush();
      expect(MockResizeObserver.instances.length).toBe(1);
      expect(document.querySelector("[data-s-message-root]")).toBeTruthy();

      message.destroy();
      flush();
      vi.advanceTimersByTime(300);
      flush();
      expect(onClose).toHaveBeenCalledTimes(1);
      expect(document.querySelector("[data-s-message-root]")).toBeNull();
      expect(MockResizeObserver.instances[0].disconnected).toBe(true);
    } finally {
      globalThis.ResizeObserver = origRO;
    }
  });

  it("Notification tears down empty static holder after destroy()", () => {
    vi.useFakeTimers();
    const onClose = vi.fn();
    notification.info({ title: "N1", duration: 0, onClose });
    notification.success({ title: "N2", placement: "bottomRight", duration: 0 });
    flush();
    expect(document.querySelector("[data-s-notification-root]")).toBeTruthy();

    notification.destroy();
    flush();
    vi.advanceTimersByTime(300);
    flush();
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(document.querySelector("[data-s-notification-root]")).toBeNull();
  });

  it("Tour uses shared ResizeObserver and marks scroll listener passive", () => {
    const origRO = globalThis.ResizeObserver;
    class TourMockRO extends MockResizeObserver {}
    globalThis.ResizeObserver = TourMockRO as unknown as typeof ResizeObserver;
    const addSpy = vi.spyOn(window, "addEventListener");
    const target = document.createElement("button");
    document.body.appendChild(target);
    try {
      const app = mount(() => <Tour open steps={[{ title: "Step 1", target: () => target }]} />);
      expect(MockResizeObserver.instances.length).toBe(1);
      const scrollCall = addSpy.mock.calls.find((c) => c[0] === "scroll");
      expect(scrollCall).toBeDefined();
      expect((scrollCall![2] as AddEventListenerOptions)?.passive).toBe(true);
      app.dispose();
      expect(MockResizeObserver.instances[0].disconnected).toBe(true);
    } finally {
      target.remove();
      globalThis.ResizeObserver = origRO;
    }
  });

  it("useModal cleans up destroy timers on unmount", () => {
    vi.useFakeTimers();
    const clearTimeoutSpy = vi.spyOn(window, "clearTimeout");
    let modalApi!: ReturnType<typeof Modal.useModal>[0];
    const app = mount(() => {
      const [api, Holder] = Modal.useModal();
      modalApi = api;
      return <Holder />;
    });
    const inst = modalApi.info({ title: "Hello" });
    flush();
    inst.destroy();
    app.dispose();
    expect(clearTimeoutSpy).toHaveBeenCalled();
  });

  it("Alert & Popover unmount cleanly without firing stale callbacks", () => {
    vi.useFakeTimers();
    const afterClose = vi.fn();
    const afterOpenChange = vi.fn();
    const app = mount(() => (
      <ConfigProvider theme={{ token: { colorPrimary: "#1677ff" } }}>
        <Alert title="Closable" closable afterClose={afterClose} />
        <Popover content="Body" trigger="click" afterOpenChange={afterOpenChange}>
          <button type="button">Pop</button>
        </Popover>
        <Progress percent={50} steps={5} strokeColor={{ from: "#108ee9", to: "#87d068" }} />
      </ConfigProvider>
    ));
    (app.container.querySelector(".s-alert-close-icon") as HTMLButtonElement)?.click();
    app.dispose();
    vi.advanceTimersByTime(400);
    expect(afterClose).not.toHaveBeenCalled();
    expect(afterOpenChange).not.toHaveBeenCalled();
  });

  it("Tree handles 200 nodes expand/check/select accurately with O(1) lookups", () => {
    const treeData: DataNode[] = Array.from({ length: 20 }, (_g, gi) => ({
      key: `g-${gi}`,
      title: `Group ${gi}`,
      children: Array.from({ length: 9 }, (_c, ci) => ({
        key: `g-${gi}-c-${ci}`,
        title: `Item ${gi}-${ci}`,
      })),
    }));
    const onCheck = vi.fn();
    const onExpand = vi.fn();
    const onSelect = vi.fn();

    const app = mount(() => (
      <Tree
        checkable
        defaultExpandAll
        treeData={treeData}
        onCheck={onCheck}
        onExpand={onExpand}
        onSelect={onSelect}
      />
    ));

    // 20 groups + 20 * 9 children = 200 nodes
    const items = app.container.querySelectorAll('[role="treeitem"]');
    expect(items.length).toBe(200);

    // Check group 0 -> checks group 0 + all 9 children
    const firstCheckbox = items[0].querySelector('input[type="checkbox"]') as HTMLInputElement;
    firstCheckbox.click();
    flush();
    expect(onCheck).toHaveBeenCalledTimes(1);
    const checkedKeys = onCheck.mock.calls[0][0] as string[];
    expect(checkedKeys).toHaveLength(10);
    expect(checkedKeys).toContain("g-0");
    expect(checkedKeys).toContain("g-0-c-8");

    // Collapse group 0 -> 191 visible nodes
    const firstSwitcher = items[0].querySelector(".s-tree-switcher") as HTMLButtonElement;
    firstSwitcher.click();
    flush();
    expect(onExpand).toHaveBeenCalledTimes(1);
    const expandedAfter = onExpand.mock.calls[0][0] as string[];
    expect(expandedAfter).not.toContain("g-0");
    expect(expandedAfter).toHaveLength(199);

    // Select group 1
    const g1Title = items[10].querySelector(".s-tree-node-content-wrapper") as HTMLElement;
    g1Title.click();
    flush();
    expect(onSelect).toHaveBeenCalledTimes(1);
    expect(onSelect.mock.calls[0][0]).toEqual(["g-1"]);

    app.dispose();
  });

  it("Tree ignores async loadData resolution after unmount", async () => {
    let resolveLoad!: () => void;
    const loadData = vi.fn(
      () =>
        new Promise<void>((res) => {
          resolveLoad = res;
        })
    );
    const onLoad = vi.fn();
    const app = mount(() => (
      <Tree treeData={[{ key: "async-1", title: "Async" }]} loadData={loadData} onLoad={onLoad} />
    ));
    const switcher = app.container.querySelector(".s-tree-switcher") as HTMLButtonElement;
    switcher.click();
    flush();
    expect(loadData).toHaveBeenCalledTimes(1);

    app.dispose();
    resolveLoad();
    await Promise.resolve();
    await Promise.resolve();
    expect(onLoad).not.toHaveBeenCalled();
  });
});
