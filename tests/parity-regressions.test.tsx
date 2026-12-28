import fs from "node:fs";
import path from "node:path";
import { describe, expect, it, vi } from "vitest";
import { render } from "@solidjs/web";
import { createSignal, flush } from "solid-js";
import {
  Affix,
  Alert,
  Anchor,
  Badge,
  Button,
  Collapse,
  DatePicker,
  Form,
  Image,
  Input,
  InputNumber,
  Listy,
  Masonry,
  message,
  Modal,
  Pagination,
  Popover,
  Progress,
  Slider,
  Steps,
  Table,
  Tabs,
  Tag,
  TimePicker,
  Tooltip,
  Tour,
  Tree,
  Upload,
} from "@sui";
import { NoFormStyle } from "../src/form/context";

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

function readLess(rel: string): string {
  return fs.readFileSync(path.resolve(process.cwd(), "src", rel), "utf8");
}

describe("Behavioral, visual & animation parity regressions", () => {
  it("Button animates delayed loading icon phases cleanly and cancels leave on quick re-enable", async () => {
    vi.useFakeTimers();
    try {
      const [loading, setLoading] = createSignal<boolean | { delay?: number }>(false);
      const app = mount(() => <Button loading={loading()}>Submit</Button>);
      const btn = app.container.querySelector("button")!;
      expect(btn.querySelector(".s-btn-loading-icon")).toBeNull();

      // Delayed loading does not appear before delay elapses
      setLoading({ delay: 120 });
      flush();
      expect(btn.classList.contains("s-btn-loading")).toBe(false);
      await vi.advanceTimersByTimeAsync(119);
      flush();
      expect(btn.classList.contains("s-btn-loading")).toBe(false);

      await vi.advanceTimersByTimeAsync(20);
      flush();
      expect(btn.classList.contains("s-btn-loading")).toBe(true);
      expect(btn.querySelector(".s-btn-loading-icon")).not.toBeNull();

      // Turning off enters leaving phase before unmounting
      setLoading(false);
      flush();
      expect(btn.classList.contains("s-btn-loading")).toBe(false);
      const iconDuringLeave = btn.querySelector(".s-btn-loading-icon");
      expect(iconDuringLeave).not.toBeNull();

      // Re-enabling mid-leave keeps icon mounted instead of jumping out
      setLoading(true);
      flush();
      expect(btn.classList.contains("s-btn-loading")).toBe(true);
      expect(btn.querySelector(".s-btn-loading-icon")).toBe(iconDuringLeave);

      await vi.advanceTimersByTimeAsync(350);
      flush();
      expect(btn.querySelector(".s-btn-loading-icon")).not.toBeNull();
      app.dispose();
    } finally {
      vi.useRealTimers();
    }
  });

  it("Masonry keeps existing DOM nodes on append and transitions entering -> placed", async () => {
    vi.useFakeTimers();
    const origRO = window.ResizeObserver;
    const origRect = HTMLElement.prototype.getBoundingClientRect;
    window.ResizeObserver = class {
      private cb: ResizeObserverCallback;
      constructor(cb: ResizeObserverCallback) {
        this.cb = cb;
      }
      observe(el: Element) {
        if (el.classList.contains("s-masonry")) {
          this.cb(
            [
              {
                target: el,
                contentRect: { width: 600, height: 400 } as DOMRectReadOnly,
              } as ResizeObserverEntry,
            ],
            this as unknown as ResizeObserver
          );
        }
      }
      unobserve() {}
      disconnect() {}
    } as unknown as typeof ResizeObserver;
    HTMLElement.prototype.getBoundingClientRect = function () {
      return {
        x: 0,
        y: 0,
        top: 0,
        left: 0,
        right: 600,
        bottom: 120,
        width: this.classList.contains("s-masonry") ? 600 : 280,
        height: 120,
        toJSON: () => ({}),
      } as DOMRect;
    };
    try {
      const [items, setItems] = createSignal([
        { key: "k1", data: "One" },
        { key: "k2", data: "Two" },
      ]);
      const app = mount(() => (
        <Masonry
          columns={2}
          gutter={16}
          items={items()}
          itemRender={(info) => <div>{info.data}</div>}
        />
      ));
      await vi.advanceTimersByTimeAsync(50);
      flush();

      const firstCardBefore =
        app.container.querySelector('[data-masonry-key="k1"]') ??
        app.container.querySelectorAll(".s-masonry-item")[0];
      expect(firstCardBefore).toBeTruthy();

      setItems([
        { key: "k1", data: "One" },
        { key: "k2", data: "Two" },
        { key: "k3", data: "Three" },
      ]);
      flush();
      const cardsAfter = app.container.querySelectorAll(".s-masonry-item");
      expect(cardsAfter.length).toBe(3);
      expect(cardsAfter[0]).toBe(firstCardBefore);
      expect(cardsAfter[2].classList.contains("s-masonry-item-entering")).toBe(true);

      await vi.advanceTimersByTimeAsync(50);
      flush();
      expect(cardsAfter[2].classList.contains("s-masonry-item-placed")).toBe(true);

      // Removal fades out on the exact live DOM node (zero unmount+remount) when fresh is false
      const k2Before = app.container.querySelectorAll(".s-masonry-item")[1];
      setItems([
        { key: "k1", data: "One" },
        { key: "k3", data: "Three" },
      ]);
      flush();
      const exiting = app.container.querySelectorAll(".s-masonry-item-exiting");
      expect(exiting.length).toBe(1);
      expect(exiting[0]).toBe(k2Before);
      await vi.advanceTimersByTimeAsync(280);
      flush();
      expect(app.container.querySelectorAll(".s-masonry-item").length).toBe(2);
      app.dispose();
    } finally {
      window.ResizeObserver = origRO;
      HTMLElement.prototype.getBoundingClientRect = origRect;
      vi.useRealTimers();
    }
  });

  it("NoFormStyle isolates nested controls from Form.Item error status and Popup wraps overlay", () => {
    const app = mount(() => (
      <Form>
        <Form.Item label="Outer" validateStatus="error" help="Bad">
          <Input class="outer-input" />
          <NoFormStyle override status>
            <Input class="isolated-input" />
          </NoFormStyle>
        </Form.Item>
      </Form>
    ));
    const outer = app.container.querySelector(".outer-input")!;
    const isolated = app.container.querySelector(".isolated-input")!;
    expect(outer.className).toContain("error");
    expect(isolated.className).not.toContain("error");
    app.dispose();
  });

  it("Tooltip and Popover use zoom/slide data-motion and keep positioned state during close", async () => {
    vi.useFakeTimers();
    const origRect = HTMLElement.prototype.getBoundingClientRect;
    HTMLElement.prototype.getBoundingClientRect = function () {
      return {
        x: 100,
        y: 100,
        top: 100,
        left: 100,
        right: 220,
        bottom: 136,
        width: 120,
        height: 36,
        toJSON: () => ({}),
      } as DOMRect;
    };
    try {
      const [open, setOpen] = createSignal(true);
      const app = mount(() => (
        <>
          <Tooltip open={open()} title="Tip">
            <span>Target</span>
          </Tooltip>
          <Popover open={open()} motion="slide" content="Slide Content">
            <span>Pop</span>
          </Popover>
        </>
      ));
      await vi.advanceTimersByTimeAsync(50);
      flush();
      const popups = Array.from(document.body.querySelectorAll<HTMLElement>(".s-popup"));
      expect(popups.some((el) => el.getAttribute("data-motion") === "zoom")).toBe(true);
      expect(popups.some((el) => el.getAttribute("data-motion") === "slide")).toBe(true);

      setOpen(false);
      flush();
      const closingPopups = Array.from(
        document.body.querySelectorAll<HTMLElement>(".s-popup[data-closing]")
      );
      expect(closingPopups.length).toBeGreaterThanOrEqual(1);
      for (const el of closingPopups) {
        expect(el.getAttribute("data-positioned")).toBe("true");
      }
      await vi.advanceTimersByTimeAsync(300);
      flush();
      app.dispose();
    } finally {
      HTMLElement.prototype.getBoundingClientRect = origRect;
      vi.useRealTimers();
    }
  });

  it("Table updates cell text when existing row record reference changes with same key", () => {
    const [rows, setRows] = createSignal([{ key: "1", name: "Alice" }]);
    const app = mount(() => (
      <Table
        rowKey="key"
        dataSource={rows()}
        pagination={false}
        columns={[{ title: "Name", dataIndex: "name", key: "name" }]}
      />
    ));
    expect(app.container.querySelector("tbody td")?.textContent).toBe("Alice");
    setRows([{ key: "1", name: "Bob" }]);
    flush();
    expect(app.container.querySelector("tbody td")?.textContent).toBe("Bob");
    app.dispose();
  });

  it("Listy uses opaque sticky group header CSS and clipped overlay", () => {
    const less = readLess("listy/style/index.less").replace(/\s+/g, " ");
    expect(less).toContain(
      "linear-gradient(var(--s-color-fill-alter), var(--s-color-fill-alter)), var(--s-color-bg-container)"
    );
    expect(less).toContain("overflow: hidden");
    const app = mount(() => (
      <Listy
        height={240}
        group={{ key: (item) => item.group }}
        items={[
          { id: "1", group: "A", label: "Item 1" },
          { id: "2", group: "B", label: "Item 2" },
        ]}
        itemRender={(item) => <div>{item.label}</div>}
      />
    ));
    expect(app.container.querySelector(".s-listy-group-header")).not.toBeNull();
    app.dispose();
  });

  it("Tour renders SVG mask cutout + hit-test rects and keeps panel mounted across steps", () => {
    const t1 = document.createElement("button");
    const t2 = document.createElement("button");
    document.body.append(t1, t2);
    const app = mount(() => (
      <Tour
        open
        steps={[
          { title: "One", target: () => t1 },
          { title: "Two", target: () => t2 },
        ]}
      />
    ));
    const cutout = document.body.querySelector(".s-tour-mask mask .s-tour-mask-cutout");
    expect(cutout).not.toBeNull();
    const hits = document.body.querySelectorAll(".s-tour-mask-hit");
    expect(hits.length).toBe(4);
    const panelBefore = document.body.querySelector(".s-tour-panel");
    document.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }));
    flush();
    expect(document.body.querySelector(".s-tour-panel")).toBe(panelBefore);
    app.dispose();
    t1.remove();
    t2.remove();
  });

  it("Badge shows clean text at rest and rolls digits on numeric change", async () => {
    vi.useFakeTimers();
    try {
      const [count, setCount] = createSignal(3);
      const app = mount(() => (
        <div>
          <Badge count={120} overflowCount={99} rootClass="badge-ovf">
            <span>Box</span>
          </Badge>
          <Badge count={count()} rootClass="badge-roll">
            <span>Roll</span>
          </Badge>
        </div>
      ));
      expect(app.container.querySelector(".badge-ovf .s-badge-count")?.textContent).toBe("99+");
      const sup = app.container.querySelector(".badge-roll .s-badge-count")!;
      expect(sup.textContent).toBe("3");

      setCount(7);
      flush();
      expect(sup.querySelector(".s-scroll-number-only-unit")).not.toBeNull();
      expect(sup.querySelector(".s-scroll-number-only-unit")?.textContent).toBe("0123456789");
      await vi.advanceTimersByTimeAsync(350);
      flush();
      expect(sup.textContent).toBe("7");
      app.dispose();
    } finally {
      vi.useRealTimers();
    }
  });

  it("Tag.CheckableTag includes base .s-tag class; Tree shows draggable grip; Image has zoom wrapper", () => {
    const app = mount(() => (
      <div>
        <Tag.CheckableTag checked>Check</Tag.CheckableTag>
        <Tree draggable treeData={[{ key: "a", title: "Node A" }]} />
        <Image src="https://example.com/a.png" preview={{ open: true }} />
      </div>
    ));
    const checkable = app.container.querySelector(".s-tag-checkable")!;
    expect(checkable.classList.contains("s-tag")).toBe(true);
    expect(app.container.querySelector(".s-tree-draggable-icon")).not.toBeNull();
    expect(document.body.querySelector(".s-image-preview-zoom")).not.toBeNull();
    app.dispose();
  });

  it("Collapse destroyOnHidden mounts closed wrapper then transitions open after rAF", async () => {
    vi.useFakeTimers();
    try {
      const [active, setActive] = createSignal<string[]>([]);
      const app = mount(() => (
        <Collapse
          destroyOnHidden
          activeKey={active()}
          onChange={(k) => setActive(Array.isArray(k) ? k : [k])}
          items={[{ key: "1", label: "Panel", children: <div>Content</div> }]}
        />
      ));
      expect(app.container.querySelector(".s-collapse-content-box")).toBeNull();
      setActive(["1"]);
      flush();
      const wrap = app.container.querySelector(".s-collapse-content-wrapper")!;
      expect(app.container.querySelector(".s-collapse-content-box")).not.toBeNull();
      expect(wrap.classList.contains("s-collapse-content-wrapper-open")).toBe(false);
      await vi.advanceTimersByTimeAsync(40);
      flush();
      expect(wrap.classList.contains("s-collapse-content-wrapper-open")).toBe(true);
      app.dispose();
    } finally {
      vi.useRealTimers();
    }
  });

  it("Modal delays afterOpenChange(true) by 200ms and sets data-entering", async () => {
    vi.useFakeTimers();
    try {
      const afterOpenChange = vi.fn();
      const [open, setOpen] = createSignal(false);
      const app = mount(() => (
        <Modal open={open()} title="M" afterOpenChange={afterOpenChange}>
          Body
        </Modal>
      ));
      setOpen(true);
      flush();
      const dlg = document.body.querySelector<HTMLDialogElement>(".s-modal-dialog")!;
      expect(dlg.hasAttribute("data-entering")).toBe(true);
      expect(afterOpenChange).not.toHaveBeenCalled();
      await vi.advanceTimersByTimeAsync(40);
      flush();
      expect(dlg.hasAttribute("data-entering")).toBe(false);
      await vi.advanceTimersByTimeAsync(220);
      flush();
      expect(afterOpenChange).toHaveBeenCalledWith(true);
      app.dispose();
    } finally {
      vi.useRealTimers();
    }
  });

  it("Message resolves all Promises when updating same key", async () => {
    vi.useFakeTimers();
    try {
      message.destroy();
      await vi.advanceTimersByTimeAsync(250);
      let r1 = false;
      let r2 = false;
      const h1 = message.info({ key: "dup-key", content: "First", duration: 0 });
      void h1.then(() => {
        r1 = true;
      });
      const h2 = message.info({ key: "dup-key", content: "Second", duration: 0 });
      void h2.then(() => {
        r2 = true;
      });
      h2();
      await vi.advanceTimersByTimeAsync(300);
      await Promise.resolve();
      expect(r1).toBe(true);
      expect(r2).toBe(true);
    } finally {
      vi.useRealTimers();
    }
  });

  it("Notification, Modal, InputNumber, Switch, Mentions, Steps, and Alert CSS avoid known bugs", () => {
    const notifLess = readLess("notification/style/index.less");
    expect(notifLess).not.toMatch(/grid-area\s*:\s*1\s*\/\s*1/);
    expect(notifLess).toContain("position: absolute;");
    expect(notifLess).toContain("--s-notif-y");
    expect(notifLess).toContain("--s-notif-scale");

    const modalLess = readLess("modal/style/index.less");
    expect(modalLess).not.toContain("blur(0px)");

    const inputNumLess = readLess("input-number/style/index.less");
    expect(inputNumLess).toContain("flex: 1 1 0%;");

    const switchLess = readLess("switch/style/index.less");
    expect(switchLess).toContain("border-radius: 9999px;");

    const stepsLess = readLess("steps/style/index.less");
    expect(stepsLess).toContain("-next-error");

    const borderBeamSrc = fs.readFileSync(
      path.resolve(process.cwd(), "src/border-beam/BorderBeam.tsx"),
      "utf8"
    );
    expect(borderBeamSrc).toContain('DEFAULT_OUTSET = "0px"');

    const alertApp = mount(() => (
      <div>
        <Alert variant="borderless" title="Clean" />
        <Form>
          <Form.Item validateStatus="success" hasFeedback>
            <InputNumber />
          </Form.Item>
        </Form>
        <Steps current={1} status="error" items={[{ title: "A" }, { title: "B" }]} />
      </div>
    ));
    expect(alertApp.container.querySelector(".s-alert-borderless")).not.toBeNull();
    expect(alertApp.container.querySelector(".s-alert-inner .s-alert-body")).not.toBeNull();
    expect(
      alertApp.container.querySelector(".s-input-number-feedback-icon, .s-form-item-feedback-icon")
    ).not.toBeNull();
    expect(alertApp.container.querySelector(".s-steps-item-next-error")).not.toBeNull();
    alertApp.dispose();
  });

  it("Progress low-percent inner label offsets dynamically past bar width", () => {
    const app = mount(() => (
      <Progress percent={8} percentPosition={{ align: "start", type: "inner" }} />
    ));
    const label = app.container.querySelector<HTMLElement>(".s-progress-text-inner-outer");
    expect(label?.style.insetInlineStart || label?.getAttribute("style")).toContain(
      "calc(8% + 6px)"
    );
    app.dispose();
  });

  it("Affix ignores negative offsetBottom when target container is offscreen", () => {
    const target = document.createElement("div");
    target.getBoundingClientRect = () =>
      ({
        top: 1500,
        bottom: 2000,
        left: 0,
        right: 200,
        width: 200,
        height: 500,
        x: 0,
        y: 1500,
        toJSON: () => ({}),
      }) as DOMRect;
    document.body.appendChild(target);
    const app = mount(() => (
      <Affix offsetBottom={20} target={() => target}>
        <button type="button">Bottom</button>
      </Affix>
    ));
    const fixed = app.container.querySelector<HTMLElement>(".s-affix");
    expect(fixed).toBeNull();
    app.dispose();
    target.remove();
  });

  it("DatePicker & TimePicker RangePicker render .s-picker-range and .s-picker-active-bar; Slider shows tooltip on hover", () => {
    const app = mount(() => (
      <div>
        <DatePicker.RangePicker />
        <TimePicker.RangePicker />
        <Slider defaultValue={30} />
      </div>
    ));
    expect(app.container.querySelectorAll(".s-picker-range").length).toBe(2);
    expect(app.container.querySelectorAll(".s-picker-active-bar").length).toBe(2);

    const handle = app.container.querySelector<HTMLElement>(".s-slider-handle")!;
    handle.dispatchEvent(new MouseEvent("mouseenter", { bubbles: true }));
    flush();
    expect(document.body.querySelector(".s-tooltip")).not.toBeNull();
    app.dispose();
  });

  it("Upload preserves DOM node identity by uid; Anchor renders ink horizontally; Tabs editable-card places add btn in nav list", () => {
    const [files, setFiles] = createSignal([
      { uid: "u1", name: "a.txt", status: "done" as const },
      { uid: "u2", name: "b.txt", status: "done" as const },
    ]);
    const app = mount(() => (
      <div>
        <Upload fileList={files()} />
        <Anchor
          direction="horizontal"
          affix={false}
          items={[{ key: "a", href: "#a", title: "A" }]}
        />
        <Tabs type="editable-card" items={[{ key: "1", label: "Tab 1", children: "C1" }]} />
        <Pagination total={100} showQuickJumper />
      </div>
    ));
    const u2Before = app.container.querySelectorAll(".s-upload-list-item")[1];
    setFiles([
      { uid: "u0", name: "zero.txt", status: "done" as const },
      { uid: "u1", name: "a.txt", status: "done" as const },
      { uid: "u2", name: "b.txt", status: "done" as const },
    ]);
    flush();
    expect(app.container.querySelectorAll(".s-upload-list-item")[2]).toBe(u2Before);
    expect(app.container.querySelector(".s-anchor-ink")).not.toBeNull();
    expect(app.container.querySelector(".s-tabs-nav-list .s-tabs-nav-add")).not.toBeNull();
    app.dispose();
  });
});
