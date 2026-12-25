import { afterEach, describe, expect, it, vi } from "vitest";
import { render } from "@solidjs/web";
import { createSignal, flush } from "solid-js";
import {
  BorderBeam,
  Carousel,
  ConfigProvider,
  encodeQRCode,
  enUS,
  Listy,
  QRCode,
  Statistic,
  Tabs,
  Timeline,
  type CarouselRef,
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
  return { container, dispose: destroy };
}

function pressKey(el: HTMLElement, key: string) {
  el.dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true }));
  flush();
}

afterEach(() => {
  while (cleanups.length > 0) {
    cleanups.pop()?.();
  }
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe("Tabs", () => {
  it("renders ARIA tablist/tab/tabpanel and switches active panel on click", () => {
    const onChange = vi.fn();
    const { container } = mount(() => (
      <Tabs
        onChange={onChange}
        items={[
          { key: "1", label: "Tab 1", children: "Panel 1" },
          { key: "2", label: "Tab 2", children: "Panel 2" },
          { key: "3", label: "Tab 3", children: "Panel 3", disabled: true },
        ]}
      />
    ));

    const tablist = container.querySelector('[role="tablist"]');
    const tabs = Array.from(container.querySelectorAll<HTMLElement>('[role="tab"]'));
    const panels = Array.from(container.querySelectorAll<HTMLElement>('[role="tabpanel"]'));

    expect(tablist).not.toBeNull();
    expect(tablist?.getAttribute("aria-orientation")).toBe("horizontal");
    expect(tabs.length).toBe(3);
    expect(panels.length).toBe(3);

    expect(tabs[0].getAttribute("aria-selected")).toBe("true");
    expect(tabs[1].getAttribute("aria-selected")).toBe("false");
    expect(tabs[2].getAttribute("aria-disabled")).toBe("true");
    expect(panels[0].hidden).toBe(false);
    expect(panels[0].textContent).toBe("Panel 1");
    expect(panels[1].hidden).toBe(true);
    expect(tabs[0].getAttribute("aria-controls")).toBe(panels[0].id);
    expect(panels[0].getAttribute("aria-labelledby")).toBe(tabs[0].id);

    // Click disabled tab -> ignored
    tabs[2].click();
    flush();
    expect(onChange).not.toHaveBeenCalled();
    expect(tabs[0].getAttribute("aria-selected")).toBe("true");
    expect(tabs[2].getAttribute("aria-selected")).toBe("false");

    // Click tab 2 -> switches active state and reveals panel 2
    tabs[1].click();
    flush();
    expect(onChange).toHaveBeenCalledWith("2");
    expect(tabs[0].getAttribute("aria-selected")).toBe("false");
    expect(tabs[1].getAttribute("aria-selected")).toBe("true");
    expect(panels[0].hidden).toBe(true);
    expect(panels[1].hidden).toBe(false);
    expect(panels[1].textContent).toBe("Panel 2");
  });

  it("fires onEdit for add and remove in editable-card mode", () => {
    const onEdit = vi.fn();
    const onChange = vi.fn();
    const { container } = mount(() => (
      <Tabs
        type="editable-card"
        onEdit={onEdit}
        onChange={onChange}
        items={[
          { key: "a", label: "Alpha", children: "Alpha body" },
          { key: "b", label: "Beta", children: "Beta body" },
          { key: "c", label: "Pinned", children: "Pinned body", closable: false },
        ]}
      />
    ));

    const addBtn = container.querySelector<HTMLButtonElement>(".s-tabs-nav-add");
    expect(addBtn).not.toBeNull();
    addBtn?.click();
    flush();
    expect(onEdit).toHaveBeenCalledTimes(1);
    expect(onEdit.mock.calls[0][1]).toBe("add");

    const removeBtns = container.querySelectorAll<HTMLButtonElement>(".s-tabs-tab-remove");
    expect(removeBtns.length).toBe(2);
    removeBtns[1].click();
    flush();
    expect(onEdit).toHaveBeenCalledTimes(2);
    expect(onEdit).toHaveBeenLastCalledWith("b", "remove");
    // stopPropagation keeps active tab unchanged
    expect(onChange).not.toHaveBeenCalled();
  });

  it("supports tabPlacement/tabPosition, size=medium, and centered", () => {
    const { container: c1 } = mount(() => (
      <Tabs
        tabPlacement="end"
        size="medium"
        centered
        items={[{ key: "1", label: "One", children: "1" }]}
      />
    ));
    const root1 = c1.querySelector(".s-tabs");
    expect(root1?.classList.contains("s-tabs-end")).toBe(true);
    expect(root1?.classList.contains("s-tabs-middle")).toBe(true);
    expect(c1.querySelector('[role="tablist"]')?.getAttribute("aria-orientation")).toBe("vertical");
    expect(c1.querySelector(".s-tabs-nav")?.classList.contains("s-tabs-nav-centered")).toBe(true);

    const { container: c2 } = mount(() => (
      <Tabs tabPosition="left" items={[{ key: "1", label: "One", children: "1" }]} />
    ));
    expect(c2.querySelector(".s-tabs")?.classList.contains("s-tabs-start")).toBe(true);
    expect(c2.querySelector('[role="tablist"]')?.getAttribute("aria-orientation")).toBe("vertical");

    const { container: c3 } = mount(() => (
      <Tabs tabPosition="bottom" items={[{ key: "1", label: "One", children: "1" }]} />
    ));
    expect(c3.querySelector(".s-tabs")?.classList.contains("s-tabs-bottom")).toBe(true);
  });

  it("supports ArrowRight, ArrowLeft, Home, and End keyboard navigation", () => {
    const onChange = vi.fn();
    const { container } = mount(() => (
      <Tabs
        onChange={onChange}
        items={[
          { key: "1", label: "One", children: "Body 1" },
          { key: "2", label: "Two", children: "Body 2", disabled: true },
          { key: "3", label: "Three", children: "Body 3" },
          { key: "4", label: "Four", children: "Body 4" },
        ]}
      />
    ));

    const tabs = Array.from(container.querySelectorAll<HTMLElement>('[role="tab"]'));

    // Skips disabled tab "2"
    pressKey(tabs[0], "ArrowRight");
    expect(onChange).toHaveBeenLastCalledWith("3");
    expect(tabs[2].getAttribute("aria-selected")).toBe("true");

    // End jumps to last enabled tab "4"
    pressKey(tabs[2], "End");
    expect(onChange).toHaveBeenLastCalledWith("4");
    expect(tabs[3].getAttribute("aria-selected")).toBe("true");

    // ArrowRight wraps around to first enabled tab "1"
    pressKey(tabs[3], "ArrowRight");
    expect(onChange).toHaveBeenLastCalledWith("1");
    expect(tabs[0].getAttribute("aria-selected")).toBe("true");

    // ArrowLeft wraps around to last enabled tab "4"
    pressKey(tabs[0], "ArrowLeft");
    expect(onChange).toHaveBeenLastCalledWith("4");
    expect(tabs[3].getAttribute("aria-selected")).toBe("true");

    // Home jumps to first enabled tab "1"
    pressKey(tabs[3], "Home");
    expect(onChange).toHaveBeenLastCalledWith("1");
    expect(tabs[0].getAttribute("aria-selected")).toBe("true");
  });

  it("renders declarative Tabs.TabPane children", () => {
    const { container } = mount(() => (
      <Tabs defaultActiveKey="p2">
        <Tabs.TabPane key="p1" tab="First">
          First Content
        </Tabs.TabPane>
        <Tabs.TabPane key="p2" tab="Second">
          Second Content
        </Tabs.TabPane>
      </Tabs>
    ));

    const tabs = Array.from(container.querySelectorAll<HTMLElement>('[role="tab"]'));
    const panels = Array.from(container.querySelectorAll<HTMLElement>('[role="tabpanel"]'));

    expect(tabs.length).toBe(2);
    expect(tabs[0].textContent).toBe("First");
    expect(tabs[1].textContent).toBe("Second");
    expect(tabs[1].getAttribute("aria-selected")).toBe("true");
    expect(panels[1].hidden).toBe(false);
    expect(panels[1].textContent).toBe("Second Content");

    tabs[0].click();
    flush();
    expect(tabs[0].getAttribute("aria-selected")).toBe("true");
    expect(panels[0].hidden).toBe(false);
    expect(panels[0].textContent).toBe("First Content");
  });
});

describe("Carousel", () => {
  it("renders slides, dots, arrows, and navigates via arrows and ref API", () => {
    vi.useFakeTimers();
    let api: CarouselRef | undefined;
    const beforeChange = vi.fn();
    const afterChange = vi.fn();

    const { container } = mount(() => (
      <Carousel
        arrows
        dots={{ className: "custom-dots" }}
        speed={300}
        beforeChange={beforeChange}
        afterChange={afterChange}
        ref={(ref) => {
          api = ref;
        }}
      >
        <div>Slide 1</div>
        <div>Slide 2</div>
        <div>Slide 3</div>
      </Carousel>
    ));

    const slides = Array.from(container.querySelectorAll<HTMLElement>(".s-carousel-slide"));
    const dotsList = container.querySelector(".s-carousel-dots");
    const track = container.querySelector<HTMLElement>(".s-carousel-track");
    const prevArrow = container.querySelector<HTMLButtonElement>(".s-carousel-prev");
    const nextArrow = container.querySelector<HTMLButtonElement>(".s-carousel-next");

    expect(slides.length).toBe(3);
    expect(slides[0].classList.contains("s-carousel-slide-active")).toBe(true);
    expect(slides[1].getAttribute("aria-hidden")).toBe("true");
    expect(dotsList?.classList.contains("custom-dots")).toBe(true);
    expect(container.querySelectorAll(".s-carousel-dot").length).toBe(3);
    expect(prevArrow).not.toBeNull();
    expect(nextArrow).not.toBeNull();

    // ref.next()
    api?.next();
    flush();
    expect(beforeChange).toHaveBeenLastCalledWith(0, 1);
    expect(track?.style.transform).toBe("translate3d(-100%, 0, 0)");
    expect(afterChange).not.toHaveBeenCalled();

    vi.advanceTimersByTime(300);
    expect(afterChange).toHaveBeenLastCalledWith(1);

    // ref.goTo(2, true) skips animation timer
    api?.goTo(2, true);
    flush();
    expect(beforeChange).toHaveBeenLastCalledWith(1, 2);
    expect(afterChange).toHaveBeenLastCalledWith(2);
    expect(track?.style.transform).toBe("translate3d(-200%, 0, 0)");
    expect(track?.style.transition).toBe("none");

    // ref.prev()
    api?.prev();
    flush();
    expect(beforeChange).toHaveBeenLastCalledWith(2, 1);
    expect(slides[1].classList.contains("s-carousel-slide-active")).toBe(true);

    // arrow clicks
    nextArrow?.click();
    flush();
    expect(slides[2].classList.contains("s-carousel-slide-active")).toBe(true);

    prevArrow?.click();
    flush();
    expect(slides[1].classList.contains("s-carousel-slide-active")).toBe(true);
  });

  it("supports effect=fade, dotPlacement/dotPosition, autoplay dotDuration CSS var, and keyboard", () => {
    vi.useFakeTimers();
    const { container } = mount(() => (
      <Carousel
        effect="fade"
        dotPlacement="start"
        autoplay={{ dotDuration: true }}
        autoplaySpeed={4000}
      >
        <div>A</div>
        <div>B</div>
        <div>C</div>
      </Carousel>
    ));

    const root = container.querySelector<HTMLElement>(".s-carousel");
    const slides = Array.from(container.querySelectorAll<HTMLElement>(".s-carousel-slide"));

    expect(root?.classList.contains("s-carousel-effect-fade")).toBe(true);
    expect(root?.classList.contains("s-carousel-dots-start")).toBe(true);
    expect(root?.classList.contains("s-carousel-vertical")).toBe(true);
    expect(root?.style.getPropertyValue("--s-carousel-dot-duration")).toBe("4000ms");

    expect(slides[0].style.opacity).toBe("1");
    expect(slides[1].style.opacity).toBe("0");
    expect(container.querySelectorAll(".s-carousel-dot-progress").length).toBe(1);
    expect(
      container.querySelectorAll(".s-carousel-dot")[0].querySelector(".s-carousel-dot-progress")
    ).not.toBeNull();

    // Keyboard ArrowRight / ArrowLeft
    root?.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }));
    flush();
    expect(slides[1].style.opacity).toBe("1");
    expect(slides[0].style.opacity).toBe("0");
    expect(
      container.querySelectorAll(".s-carousel-dot")[1].querySelector(".s-carousel-dot-progress")
    ).not.toBeNull();

    root?.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowLeft", bubbles: true }));
    flush();
    expect(slides[0].style.opacity).toBe("1");

    // dotPosition backward-compatibility alias
    const { container: c2 } = mount(() => (
      <Carousel dotPosition="right" dots={false}>
        <div>1</div>
        <div>2</div>
      </Carousel>
    ));
    expect(c2.querySelector(".s-carousel")?.classList.contains("s-carousel-dots-end")).toBe(true);
    expect(c2.querySelector(".s-carousel-dots")).toBeNull();
  });
});

describe("Timeline", () => {
  it("renders items with preset/custom dot colors, mode, orientation, variant, reverse, and semantic slots", () => {
    const { container } = mount(() => (
      <Timeline
        mode="alternate"
        orientation="horizontal"
        variant="filled"
        reverse
        classes={{ root: "tl-root", item: "tl-item", itemContent: "tl-content" }}
        styles={{ root: { "max-width": "600px" }, itemContent: { color: "red" } }}
        items={[
          { key: "1", color: "green", title: "Step 1", content: "Created" },
          { key: "2", color: "red", content: "Error" },
          { key: "3", color: "#722ed1", content: "Custom" },
        ]}
      />
    ));

    const root = container.querySelector<HTMLElement>(".s-timeline");
    expect(root?.classList.contains("s-timeline-horizontal")).toBe(true);
    expect(root?.classList.contains("s-timeline-filled")).toBe(true);
    expect(root?.classList.contains("s-timeline-mode-alternate")).toBe(true);
    expect(root?.classList.contains("s-timeline-reverse")).toBe(true);
    expect(root?.classList.contains("s-timeline-has-title")).toBe(true);
    expect(root?.classList.contains("tl-root")).toBe(true);
    expect(root?.style.maxWidth).toBe("600px");

    const items = Array.from(container.querySelectorAll<HTMLElement>(".s-timeline-item"));
    expect(items.length).toBe(3);

    // Reversed order: Custom, Error, Created
    expect(items[0].querySelector(".s-timeline-item-content")?.textContent).toBe("Custom");
    expect(items[1].querySelector(".s-timeline-item-content")?.textContent).toBe("Error");
    expect(items[2].querySelector(".s-timeline-item-content")?.textContent).toBe("Created");

    // Color variables
    expect(items[0].style.getPropertyValue("--s-timeline-dot-color")).toBe("#722ed1");
    expect(items[1].style.getPropertyValue("--s-timeline-dot-color")).toBe("var(--s-error)");
    expect(items[2].style.getPropertyValue("--s-timeline-dot-color")).toBe("var(--s-success)");

    // Alternate placement
    expect(items[0].classList.contains("s-timeline-item-start")).toBe(true);
    expect(items[1].classList.contains("s-timeline-item-end")).toBe(true);
    expect(items[2].classList.contains("s-timeline-item-start")).toBe(true);

    // Semantic item & content slots
    expect(items[0].classList.contains("tl-item")).toBe(true);
    expect(
      items[0].querySelector(".s-timeline-item-content")?.classList.contains("tl-content")
    ).toBe(true);
    expect(items[0].querySelector<HTMLElement>(".s-timeline-item-content")?.style.color).toBe(
      "red"
    );
  });

  it("renders declarative Timeline.Item and pending spinner or custom pendingDot", () => {
    const { container: c1 } = mount(() => (
      <Timeline pending="Loading more...">
        <Timeline.Item color="blue">First</Timeline.Item>
        <Timeline.Item color="orange">Second</Timeline.Item>
      </Timeline>
    ));

    const root1 = c1.querySelector(".s-timeline");
    expect(root1?.classList.contains("s-timeline-pending")).toBe(true);

    const items1 = Array.from(c1.querySelectorAll<HTMLElement>(".s-timeline-item"));
    expect(items1.length).toBe(3);
    expect(items1[0].style.getPropertyValue("--s-timeline-dot-color")).toBe("var(--s-primary)");
    expect(items1[1].style.getPropertyValue("--s-timeline-dot-color")).toBe("var(--s-warning)");
    expect(items1[1].classList.contains("s-timeline-item-pending-prev")).toBe(true);
    expect(items1[2].classList.contains("s-timeline-item-pending")).toBe(true);
    expect(items1[2].classList.contains("s-timeline-item-loading")).toBe(true);
    expect(items1[2].querySelector(".s-timeline-item-loading-icon")).not.toBeNull();
    expect(items1[2].querySelector(".s-timeline-item-content")?.textContent).toBe(
      "Loading more..."
    );

    const { container: c2 } = mount(() => (
      <Timeline
        pending="Waiting"
        pendingDot={<span data-testid="custom-dot">*</span>}
        items={[{ key: "1", content: "Done" }]}
      />
    ));
    const pendingItem = c2.querySelector(".s-timeline-item-pending");
    expect(pendingItem?.querySelector('[data-testid="custom-dot"]')).not.toBeNull();
    expect(pendingItem?.querySelector(".s-timeline-item-loading-icon")).toBeNull();
  });
});

describe("Listy", () => {
  it("renders flat items, rowHoverable=false, and semantic slots", () => {
    const { container } = mount(() => (
      <Listy
        items={["Alpha", "Beta", "Gamma"]}
        rowHoverable={false}
        classes={{ root: "custom-list", item: "custom-item" }}
        styles={{ root: { border: "1px solid red" } }}
        itemRender={(item, idx) => (
          <span>
            {idx}:{item}
          </span>
        )}
      />
    ));

    const root = container.querySelector<HTMLElement>(".s-listy");
    expect(root?.classList.contains("s-listy-hoverable")).toBe(false);
    expect(root?.classList.contains("custom-list")).toBe(true);
    expect(root?.style.border).toBe("1px solid red");

    const items = Array.from(container.querySelectorAll(".s-listy-item"));
    expect(items.length).toBe(3);
    expect(items[0].classList.contains("custom-item")).toBe(true);
    expect(items[0].textContent).toBe("0:Alpha");
    expect(items[2].textContent).toBe("2:Gamma");
  });

  it("renders grouped list with sticky headers", () => {
    const data = [
      { id: "a1", group: "Fruits", label: "Apple" },
      { id: "a2", group: "Fruits", label: "Apricot" },
      { id: "b1", group: "Veggies", label: "Broccoli" },
    ];

    const { container } = mount(() => (
      <Listy
        items={data}
        rowKey="id"
        sticky
        classes={{ groupHeader: "custom-group" }}
        group={{
          key: (item) => item.group,
          title: (gk, items) => `${String(gk)} (${items.length})`,
        }}
        itemRender={(item) => <span>{item.label}</span>}
      />
    ));

    const headers = Array.from(container.querySelectorAll(".s-listy-group-header"));
    expect(headers.length).toBe(2);
    expect(headers[0].textContent).toBe("Fruits (2)");
    expect(headers[1].textContent).toBe("Veggies (1)");
    expect(headers[0].classList.contains("s-listy-group-header-sticky")).toBe(true);
    expect(headers[0].classList.contains("custom-group")).toBe(true);
    expect(container.querySelectorAll(".s-listy-item").length).toBe(3);
  });

  it("virtualizes large lists, updates slice on scroll, and supports ref.scrollTo", () => {
    const items = Array.from({ length: 200 }, (_, i) => ({
      id: `item-${i}`,
      group: `G${Math.floor(i / 20)}`,
      label: `Row ${i}`,
    }));
    let listyRef: ListyRef | undefined;

    const { container } = mount(() => (
      <Listy
        items={items}
        rowKey="id"
        virtual
        height={200}
        itemHeight={40}
        sticky
        group={{
          key: (item) => item.group,
          title: (gk) => `Group ${String(gk)}`,
        }}
        itemRender={(item) => <span data-row={item.id}>{item.label}</span>}
        ref={(api) => {
          listyRef = api;
        }}
      />
    ));

    const holder = container.querySelector<HTMLDivElement>(".s-listy-holder");
    const inner = container.querySelector<HTMLElement>(".s-listy-holder-inner");
    const spacer = container.querySelector<HTMLElement>(".s-listy-holder-spacer");

    expect(inner?.classList.contains("s-listy-holder-inner-virtual")).toBe(true);
    // 10 groups * 38px header + 200 items * 40px = 8380px
    expect(spacer?.style.height).toBe("8380px");

    const initialCount = container.querySelectorAll(".s-listy-item").length;
    expect(initialCount).toBeGreaterThan(0);
    expect(initialCount).toBeLessThan(30);
    expect(container.querySelector('[data-row="item-0"]')).not.toBeNull();
    expect(container.querySelector('[data-row="item-100"]')).toBeNull();

    // Simulate scroll
    if (holder) {
      holder.scrollTop = 2000;
      holder.dispatchEvent(new Event("scroll"));
      flush();
    }
    expect(container.querySelector('[data-row="item-0"]')).toBeNull();
    expect(container.querySelector(".s-listy-group-header-overlay")).not.toBeNull();

    // ref.scrollTo(numeric)
    listyRef?.scrollTo(400);
    flush();
    expect(holder?.scrollTop).toBe(400);

    // ref.scrollTo({ key, align: "top" }) -> group G2 (3 headers * 38 + 50 items * 40 = 2114)
    listyRef?.scrollTo({ key: "item-50", align: "top" });
    flush();
    expect(holder?.scrollTop).toBe(3 * 38 + 50 * 40);
    expect(container.querySelector('[data-row="item-50"]')).not.toBeNull();

    // ref.scrollTo({ groupKey, align: "top" }) -> G5 starts at 5 * (38 + 20 * 40) = 4190
    listyRef?.scrollTo({ groupKey: "G5", align: "top" });
    flush();
    expect(holder?.scrollTop).toBe(5 * (38 + 20 * 40));
    expect(container.querySelector('[data-row="item-100"]')).not.toBeNull();
  });
});

describe("QRCode", () => {
  it("encodeQRCode builds valid square boolean matrices across L/M/Q/H and UTF-8, throwing on overflow", () => {
    for (const level of ["L", "M", "Q", "H"] as const) {
      const matrix = encodeQRCode("https://sui.example.test", level);
      expect(matrix.length).toBeGreaterThanOrEqual(21);
      expect((matrix.length - 17) % 4).toBe(0);
      for (const row of matrix) {
        expect(row.length).toBe(matrix.length);
        for (const cell of row) {
          expect(typeof cell).toBe("boolean");
        }
      }
      // Top-left finder pattern top edge is solid dark
      expect(matrix[0].slice(0, 7).every(Boolean)).toBe(true);
    }

    const utf8 = encodeQRCode("你好世界 🚀 QR", "M");
    expect(utf8.length).toBeGreaterThanOrEqual(21);
    expect(utf8.every((row) => row.length === utf8.length)).toBe(true);

    expect(() => encodeQRCode("a".repeat(400), "H")).toThrow(RangeError);
  });

  it("renders canvas by default and svg path with icon cutout and bordered=false", () => {
    const { container: canvasRoot } = mount(() => (
      <QRCode value="https://example.test" size={180} bordered={false} />
    ));
    const root = canvasRoot.querySelector(".s-qrcode");
    expect(root?.classList.contains("s-qrcode-border")).toBe(false);
    const canvas = canvasRoot.querySelector<HTMLCanvasElement>("canvas.s-qrcode-canvas");
    expect(canvas).not.toBeNull();
    expect(canvas?.getAttribute("role")).toBe("img");
    expect(canvas?.getAttribute("aria-label")).toBe("https://example.test");
    expect(canvas?.style.width).toBe("180px");
    expect(canvas?.style.height).toBe("180px");

    const { container: svgPlain } = mount(() => (
      <QRCode value="https://example.test" type="svg" size={160} color="#1677ff" />
    ));
    const plainPath = svgPlain.querySelector("svg.s-qrcode-svg path")?.getAttribute("d") ?? "";
    expect(plainPath.length).toBeGreaterThan(0);
    expect(svgPlain.querySelector("svg.s-qrcode-svg path")?.getAttribute("fill")).toBe("#1677ff");

    const { container: svgWithIcon } = mount(() => (
      <QRCode
        value="https://example.test"
        type="svg"
        size={160}
        icon="https://example.test/logo.png"
        iconSize={48}
      />
    ));
    const iconEl = svgWithIcon.querySelector("svg.s-qrcode-svg image");
    const cutoutPath = svgWithIcon.querySelector("svg.s-qrcode-svg path")?.getAttribute("d") ?? "";
    expect(iconEl?.getAttribute("href")).toBe("https://example.test/logo.png");
    expect(cutoutPath.length).toBeGreaterThan(0);
    expect(cutoutPath.length).toBeLessThan(plainPath.length);
  });

  it("handles expired/loading/scanned statuses and custom statusRender", () => {
    const onRefresh = vi.fn();
    const [status, setStatus] = createSignal<"expired" | "loading" | "scanned">("expired");

    const { container } = mount(() => (
      <ConfigProvider locale={enUS}>
        <QRCode value="https://example.test" status={status()} onRefresh={onRefresh} />
      </ConfigProvider>
    ));

    expect(container.querySelector(".s-qrcode-expired")?.textContent).toBe("QR code expired");
    const refreshBtn = container.querySelector<HTMLButtonElement>(".s-qrcode-mask button");
    expect(refreshBtn?.textContent).toContain("Refresh");
    refreshBtn?.click();
    flush();
    expect(onRefresh).toHaveBeenCalledTimes(1);

    setStatus("loading");
    flush();
    expect(container.querySelector(".s-qrcode-mask .s-spin")).not.toBeNull();

    setStatus("scanned");
    flush();
    expect(container.querySelector(".s-qrcode-scanned")?.textContent).toContain("Scanned");

    const customRefresh = vi.fn();
    const { container: customContainer } = mount(() => (
      <QRCode
        value="https://example.test"
        status="expired"
        onRefresh={customRefresh}
        statusRender={(info) => (
          <button type="button" data-status={info.status} onClick={() => info.onRefresh?.()}>
            Reload
          </button>
        )}
      />
    ));
    const customBtn = customContainer.querySelector<HTMLButtonElement>("[data-status='expired']");
    expect(customBtn).not.toBeNull();
    customBtn?.click();
    flush();
    expect(customRefresh).toHaveBeenCalledTimes(1);
  });
});

describe("Statistic", () => {
  it("formats thousands separator, precision, custom separators, prefix/suffix, and loading skeleton", () => {
    const { container } = mount(() => (
      <Statistic title="Active Users" value={112893} prefix="$" suffix="USD" />
    ));
    expect(container.querySelector(".s-statistic-title")?.textContent).toBe("Active Users");
    expect(container.querySelector(".s-statistic-content-prefix")?.textContent).toBe("$");
    expect(container.querySelector(".s-statistic-content-value")?.textContent).toBe("112,893");
    expect(container.querySelector(".s-statistic-content-suffix")?.textContent).toBe("USD");

    const { container: cPrecision } = mount(() => <Statistic value={112893} precision={2} />);
    expect(cPrecision.querySelector(".s-statistic-content-value")?.textContent).toBe("112,893.00");

    const { container: cCustom } = mount(() => (
      <Statistic value={123456.78} groupSeparator=" " decimalSeparator="," />
    ));
    expect(cCustom.querySelector(".s-statistic-content-value")?.textContent).toBe("123 456,78");

    const { container: cLoading } = mount(() => <Statistic value={99} loading />);
    expect(cLoading.querySelector(".s-skeleton.s-statistic-skeleton")).not.toBeNull();
    expect(cLoading.querySelector(".s-statistic-content")).toBeNull();
  });

  it("supports Statistic.Timer countdown and countup with format and onFinish", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-01-01T00:00:00Z"));
    const onFinish = vi.fn();
    const onChange = vi.fn();

    const { container: cd } = mount(() => (
      <Statistic.Timer
        type="countdown"
        value={Date.now() + 5000}
        format="HH:mm:ss"
        onChange={onChange}
        onFinish={onFinish}
      />
    ));
    expect(cd.querySelector(".s-statistic-content-value")?.textContent).toBe("00:00:05");

    vi.advanceTimersByTime(2000);
    flush();
    expect(cd.querySelector(".s-statistic-content-value")?.textContent).toBe("00:00:03");
    expect(onChange).toHaveBeenCalled();

    vi.advanceTimersByTime(3000);
    flush();
    expect(cd.querySelector(".s-statistic-content-value")?.textContent).toBe("00:00:00");
    expect(onFinish).toHaveBeenCalledTimes(1);

    vi.advanceTimersByTime(2000);
    flush();
    expect(onFinish).toHaveBeenCalledTimes(1);

    const { container: cu } = mount(() => (
      <Statistic.Timer type="countup" value={Date.now() - 3000} format="mm:ss" />
    ));
    expect(cu.querySelector(".s-statistic-content-value")?.textContent).toBe("00:03");

    vi.advanceTimersByTime(2000);
    flush();
    expect(cu.querySelector(".s-statistic-content-value")?.textContent).toBe("00:05");
  });
});

describe("BorderBeam", () => {
  it("renders root and track with CSS vars and percent * 0.7 gradient stops", () => {
    const { container } = mount(() => (
      <BorderBeam
        duration={8}
        size={120}
        lineWidth={2}
        outset={-2}
        color={[
          { color: "#ff0000", percent: 0 },
          { color: "#00ff00", percent: 50 },
          { color: "#0000ff", percent: 100 },
        ]}
      />
    ));

    const root = container.querySelector<HTMLElement>(".s-border-beam");
    const track = container.querySelector<HTMLElement>(".s-border-beam-track");

    expect(root?.getAttribute("aria-hidden")).toBe("true");
    expect(root?.style.getPropertyValue("--s-border-beam-duration")).toBe("8s");
    expect(root?.style.getPropertyValue("--s-border-beam-size")).toBe("120px");
    expect(root?.style.getPropertyValue("--s-border-beam-line-width")).toBe("2px");
    expect(root?.style.getPropertyValue("--s-border-beam-outset")).toBe("-2px");

    expect(track).not.toBeNull();
    expect(track?.style.getPropertyValue("--s-border-beam-duration")).toBe("8s");
    expect(track?.style.getPropertyValue("--s-border-beam-size")).toBe("120px");
    expect(track?.getAttribute("style")).toContain(
      "linear-gradient(to left, #ff0000 0%, #00ff00 35%, #0000ff 70%, transparent)"
    );
  });

  it("staggers negative animation-delay when count > 1", () => {
    const { container } = mount(() => <BorderBeam count={3} duration={6} />);

    const tracks = Array.from(container.querySelectorAll<HTMLElement>(".s-border-beam-track"));
    expect(tracks.length).toBe(3);
    expect(tracks[0].style.getPropertyValue("animation-delay")).toBe("-0s");
    expect(tracks[1].style.getPropertyValue("animation-delay")).toBe("-2s");
    expect(tracks[2].style.getPropertyValue("animation-delay")).toBe("-4s");
  });

  it("supports multi-item items array with per-layer masks", () => {
    const { container } = mount(() => (
      <BorderBeam
        lineWidth={1}
        outset={-1}
        items={[
          { color: "#faad14", count: 2, duration: 4, size: 80 },
          { color: "#13c2c2", count: 1, duration: 10, size: 140, lineWidth: 3, outset: -3 },
        ]}
      />
    ));

    const root = container.querySelector<HTMLElement>(".s-border-beam");
    const layers = Array.from(container.querySelectorAll<HTMLElement>(".s-border-beam-layer"));
    const tracks = Array.from(container.querySelectorAll<HTMLElement>(".s-border-beam-track"));

    expect(root?.classList.contains("s-border-beam-multi")).toBe(true);
    expect(layers.length).toBe(2);
    expect(layers[0].style.getPropertyValue("--s-border-beam-line-width")).toBe("1px");
    expect(layers[1].style.getPropertyValue("--s-border-beam-line-width")).toBe("3px");
    expect(layers[1].style.getPropertyValue("--s-border-beam-outset")).toBe("-3px");

    expect(tracks.length).toBe(3);
    expect(tracks[0].style.getPropertyValue("animation-delay")).toBe("-0s");
    expect(tracks[1].style.getPropertyValue("animation-delay")).toBe("-2s");
    expect(tracks[0].getAttribute("style")).toContain(
      "linear-gradient(to left, #faad14 0%, transparent 70%, transparent 100%)"
    );
    expect(tracks[2].style.getPropertyValue("--s-border-beam-duration")).toBe("10s");
    expect(tracks[2].style.getPropertyValue("--s-border-beam-size")).toBe("140px");
  });
});
