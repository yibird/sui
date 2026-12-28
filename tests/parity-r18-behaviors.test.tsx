import { afterEach, describe, expect, it, vi } from "vitest";
import { render } from "@solidjs/web";
import { flush } from "solid-js";
import {
  Affix,
  Button,
  Card,
  Col,
  ConfigProvider,
  Flex,
  Layout,
  Masonry,
  Radio,
  Row,
  Space,
} from "@sui";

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

function createControlledMatchMedia(initialMatches: Record<string, boolean>) {
  const state = { ...initialMatches };
  const listeners = new Map<string, Set<(e: MediaQueryListEvent) => void>>();

  const matchMedia = (query: string): MediaQueryList => {
    const queryListeners = listeners.get(query) ?? new Set<(e: MediaQueryListEvent) => void>();
    listeners.set(query, queryListeners);
    return {
      get matches() {
        return Boolean(state[query]);
      },
      media: query,
      onchange: null,
      addListener: () => {},
      removeListener: () => {},
      addEventListener: (type: string, cb: EventListenerOrEventListenerObject | null) => {
        if (type === "change" && typeof cb === "function") {
          queryListeners.add(cb as (e: MediaQueryListEvent) => void);
        }
      },
      removeEventListener: (type: string, cb: EventListenerOrEventListenerObject | null) => {
        if (type === "change" && typeof cb === "function") {
          queryListeners.delete(cb as (e: MediaQueryListEvent) => void);
        }
      },
      dispatchEvent: () => false,
    } as MediaQueryList;
  };

  return { matchMedia };
}

function createControlledResizeObserver() {
  const entries = new Set<{
    cb: ResizeObserverCallback;
    targets: Set<Element>;
  }>();

  class MockResizeObserver implements ResizeObserver {
    private record: { cb: ResizeObserverCallback; targets: Set<Element> };
    constructor(cb: ResizeObserverCallback) {
      this.record = { cb, targets: new Set() };
      entries.add(this.record);
    }
    observe(target: Element) {
      this.record.targets.add(target);
    }
    unobserve(target: Element) {
      this.record.targets.delete(target);
    }
    disconnect() {
      this.record.targets.clear();
      entries.delete(this.record);
    }
  }

  const trigger = (target: Element, width = 0, height = 0) => {
    for (const entry of entries) {
      if (entry.targets.has(target)) {
        entry.cb(
          [
            {
              target,
              contentRect: {
                x: 0,
                y: 0,
                width,
                height,
                top: 0,
                left: 0,
                right: width,
                bottom: height,
                toJSON: () => ({}),
              },
              borderBoxSize: [],
              contentBoxSize: [],
              devicePixelContentBoxSize: [],
            },
          ],
          {} as ResizeObserver
        );
      }
    }
  };

  return { MockResizeObserver, trigger };
}

function createManualRaf() {
  let seq = 0;
  const queue = new Map<number, FrameRequestCallback>();

  vi.spyOn(window, "requestAnimationFrame").mockImplementation((cb: FrameRequestCallback) => {
    const id = ++seq;
    queue.set(id, cb);
    return id;
  });
  vi.spyOn(window, "cancelAnimationFrame").mockImplementation((id: number) => {
    queue.delete(id);
  });

  const flushRaf = (rounds = 3) => {
    for (let i = 0; i < rounds && queue.size > 0; i++) {
      const batch = Array.from(queue.entries());
      queue.clear();
      for (const [, cb] of batch) {
        cb(performance.now());
      }
      flush();
    }
  };

  return { flushRaf };
}

afterEach(() => {
  while (cleanups.length > 0) {
    cleanups.pop()?.();
  }
  vi.restoreAllMocks();
});

describe("r18 Antdv Next v1.8.7 behavioral, semantic & a11y parity", () => {
  it("Button defaults variant='solid' to primary color and preserves type color with explicit variant", () => {
    const { container } = mount(() => (
      <div>
        <Button variant="solid">Solid</Button>
        <Button variant="solid" color="default">
          Solid Default
        </Button>
        <Button type="primary" variant="outlined">
          Primary Outlined
        </Button>
      </div>
    ));
    const [solidBtn, solidDefaultBtn, primaryOutlinedBtn] = container.querySelectorAll("button");

    expect(solidBtn.classList.contains("s-btn-variant-solid")).toBe(true);
    expect(solidBtn.classList.contains("s-btn-color-primary")).toBe(true);

    expect(solidDefaultBtn.classList.contains("s-btn-variant-solid")).toBe(true);
    expect(solidDefaultBtn.classList.contains("s-btn-color-default")).toBe(true);

    expect(primaryOutlinedBtn.classList.contains("s-btn-variant-outlined")).toBe(true);
    expect(primaryOutlinedBtn.classList.contains("s-btn-color-primary")).toBe(true);
  });

  it("Card adds roving tabIndex, s-card-contain-grid, and s-card-meta-section", () => {
    const { container } = mount(() => (
      <div>
        <Card
          class="tab-card"
          tabList={[
            { key: "t1", label: "Tab 1" },
            { key: "t2", label: "Tab 2" },
          ]}
          defaultActiveTabKey="t1"
        >
          Body
        </Card>
        <Card class="grid-card">
          <Card.Grid>G1</Card.Grid>
          <Card.Grid>G2</Card.Grid>
        </Card>
        <Card class="meta-card">
          <Card.Meta title="Title" description="Desc" />
        </Card>
      </div>
    ));

    const tabs = container.querySelectorAll<HTMLButtonElement>(".tab-card [role='tab']");
    expect(tabs[0].getAttribute("tabindex")).toBe("0");
    expect(tabs[1].getAttribute("tabindex")).toBe("-1");
    tabs[1].click();
    flush();
    expect(tabs[0].getAttribute("tabindex")).toBe("-1");
    expect(tabs[1].getAttribute("tabindex")).toBe("0");

    expect(container.querySelector(".grid-card")?.classList.contains("s-card-contain-grid")).toBe(
      true
    );
    expect(container.querySelector(".tab-card")?.classList.contains("s-card-contain-grid")).toBe(
      false
    );

    const detail = container.querySelector(".meta-card .s-card-meta-detail");
    expect(detail).toBeTruthy();
    expect(detail?.classList.contains("s-card-meta-section")).toBe(true);
  });

  it("Radio respects orientation precedence, button itemLabel slot, and fires option onChange before group onChange", () => {
    const order: string[] = [];
    const { container } = mount(() => (
      <div>
        <Radio.Group class="rg-override" vertical orientation="horizontal" defaultValue="a">
          <Radio value="a">A</Radio>
        </Radio.Group>
        <Radio.Group
          class="rg-btn"
          optionType="button"
          options={[
            {
              label: "One",
              value: "1",
              onChange: () => order.push("option"),
            },
            { label: "Two", value: "2" },
          ]}
          onChange={() => order.push("group")}
          classes={{ itemLabel: "custom-btn-label" }}
          styles={{ itemLabel: { "font-weight": "700" } }}
        />
      </div>
    ));

    expect(
      container.querySelector(".rg-override")?.classList.contains("s-radio-group-vertical")
    ).toBe(false);

    const btnLabel = container.querySelector<HTMLElement>(".rg-btn .s-radio-button-label")!;
    expect(btnLabel).toBeTruthy();
    expect(btnLabel.classList.contains("custom-btn-label")).toBe(true);
    expect(btnLabel.style.fontWeight).toBe("700");

    const firstInput = container.querySelector<HTMLInputElement>(".rg-btn input[type='radio']")!;
    firstInput.checked = true;
    firstInput.dispatchEvent(new Event("change", { bubbles: true }));
    flush();
    expect(order).toEqual(["option", "group"]);
  });

  it("Layout.Sider treats string collapsedWidth='0' as zero-width mode", () => {
    const { container } = mount(() => (
      <Layout>
        <Layout.Sider collapsible collapsedWidth="0">
          Nav
        </Layout.Sider>
        <Layout.Content>Main</Layout.Content>
      </Layout>
    ));

    const sider = container.querySelector(".s-layout-sider")!;
    expect(sider.classList.contains("s-layout-sider-zero-width")).toBe(true);
    expect(sider.querySelector(".s-layout-sider-zero-width-trigger")).toBeTruthy();
  });

  it("Space separator emits both s-space-item-split and s-space-item-separator", () => {
    const { container } = mount(() => (
      <Space separator="|">
        <span>A</span>
        <span>B</span>
      </Space>
    ));

    const sep = container.querySelector(".s-space-item-separator")!;
    expect(sep).toBeTruthy();
    expect(sep.classList.contains("s-space-item-split")).toBe(true);
    expect(sep.textContent).toBe("|");
  });

  it("Flex gives orientation precedence over vertical", () => {
    const { container } = mount(() => (
      <div>
        <Flex class="f-horiz" vertical orientation="horizontal">
          A
        </Flex>
        <Flex class="f-vert" orientation="vertical">
          B
        </Flex>
      </div>
    ));

    expect(container.querySelector(".f-horiz")?.classList.contains("s-flex-vertical")).toBe(false);
    expect(container.querySelector(".f-vert")?.classList.contains("s-flex-vertical")).toBe(true);
  });

  it("Col cascades responsive offset mobile-first and allows md offset=0 to clear it", () => {
    const origMM = window.matchMedia;
    const mm = createControlledMatchMedia({
      "(min-width: 1920px)": false,
      "(min-width: 1600px)": false,
      "(min-width: 1200px)": false,
      "(min-width: 992px)": false,
      "(min-width: 768px)": true,
      "(min-width: 576px)": true,
      "(max-width: 575px)": false,
    });
    window.matchMedia = mm.matchMedia;
    cleanups.push(() => {
      window.matchMedia = origMM;
    });

    const { container } = mount(() => (
      <Row>
        <Col class="c-keep-num" xs={{ span: 24, offset: 2 }} md={12}>
          A
        </Col>
        <Col class="c-keep-obj" xs={{ span: 24, offset: 2 }} md={{ span: 12 }}>
          B
        </Col>
        <Col class="c-clear" xs={{ span: 24, offset: 2 }} md={{ span: 12, offset: 0 }}>
          C
        </Col>
      </Row>
    ));

    const expectedOffset = `${(2 / 24) * 100}%`;
    expect(container.querySelector<HTMLElement>(".c-keep-num")?.style.marginInlineStart).toBe(
      expectedOffset
    );
    expect(container.querySelector<HTMLElement>(".c-keep-obj")?.style.marginInlineStart).toBe(
      expectedOffset
    );
    expect(container.querySelector<HTMLElement>(".c-clear")?.style.marginInlineStart).toBe("");
  });

  it("Masonry defaults gutter to 0 when omitted", () => {
    const { flushRaf } = createManualRaf();
    const { MockResizeObserver, trigger } = createControlledResizeObserver();
    const origRO = window.ResizeObserver;
    window.ResizeObserver = MockResizeObserver;
    cleanups.push(() => {
      window.ResizeObserver = origRO;
    });

    const { container } = mount(() => (
      <Masonry
        columns={2}
        items={[
          { key: "1", data: "1", children: <div>1</div> },
          { key: "2", data: "2", children: <div>2</div> },
        ]}
      />
    ));
    const root = container.querySelector<HTMLElement>(".s-masonry")!;
    trigger(root, 400, 300);
    flushRaf();

    const firstItem = container.querySelector<HTMLElement>(".s-masonry-item")!;
    expect(firstItem.style.width).toBe("200px");
  });

  it("Affix reads ConfigProvider.affix and own semantic root class/style", () => {
    const { container } = mount(() => (
      <ConfigProvider
        affix={{
          class: "cfg-affix",
          style: { "z-index": "42" },
          classes: { root: "cfg-affix-root" },
          styles: { root: { opacity: "0.9" } },
        }}
      >
        <Affix classes={{ root: "own-affix-root" }} styles={{ root: { color: "red" } }}>
          <span>Pin</span>
        </Affix>
      </ConfigProvider>
    ));

    const root = container.querySelector<HTMLElement>(".cfg-affix")!;
    expect(root).toBeTruthy();
    expect(root.classList.contains("cfg-affix-root")).toBe(true);
    expect(root.classList.contains("own-affix-root")).toBe(true);
    expect(root.style.zIndex).toBe("42");
    expect(root.style.opacity).toBe("0.9");
    expect(root.style.color).toBe("red");
  });
});
