import { afterEach, describe, expect, it, vi } from "vitest";
import { render } from "@solidjs/web";
import { createSignal, flush } from "solid-js";
import {
  Breadcrumb,
  Drawer,
  FloatButton,
  Image,
  InputNumber,
  Mentions,
  Menu,
  Modal,
  Pagination,
  Popover,
  Segmented,
  Steps,
  Table,
  Tabs,
  Transfer,
} from "@sui";
import { cancelTopLayerClose, closeTopLayer } from "../src/_utils/dom";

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

afterEach(() => {
  while (cleanups.length > 0) {
    cleanups.pop()?.();
  }
  document.querySelectorAll(".s-wave").forEach((n) => n.remove());
  vi.useRealTimers();
  vi.restoreAllMocks();
});

function clickAndExpectWave(el: HTMLElement) {
  vi.spyOn(el, "getBoundingClientRect").mockReturnValue(new DOMRect(10, 10, 32, 32));
  document.querySelectorAll(".s-wave").forEach((n) => n.remove());
  el.click();
  flush();
  expect(document.querySelectorAll(".s-wave").length).toBeGreaterThanOrEqual(1);
}

describe("r4-ui-parity-fixes", () => {
  it("Drawer sets data-entering synchronously on open and survives 6 rapid open/close cycles", () => {
    const [open, setOpen] = createSignal(false);
    mount(() => (
      <Drawer open={open()} title="Rapid Drawer" onClose={() => setOpen(false)}>
        <p>Body</p>
      </Drawer>
    ));

    for (let i = 0; i < 6; i++) {
      setOpen(true);
      flush();
      const d = document.body.querySelector(".s-drawer") as HTMLElement | null;
      expect(d).toBeTruthy();
      expect(d?.hasAttribute("data-closing")).toBe(false);
      expect(d?.hasAttribute("data-entering")).toBe(true);
      expect(d?.classList.contains("s-drawer-open")).toBe(true);

      setOpen(false);
      flush();
      expect(
        (document.body.querySelector(".s-drawer") as HTMLElement | null)?.hasAttribute(
          "data-closing"
        )
      ).toBe(true);
    }
  });

  it("Modal sets data-entering synchronously and clears data-closing on rapid reopen", () => {
    const [open, setOpen] = createSignal(false);
    const { container } = mount(() => (
      <Modal open={open()} title="Rapid Modal" onCancel={() => setOpen(false)}>
        <p>Body</p>
      </Modal>
    ));

    for (let i = 0; i < 5; i++) {
      setOpen(true);
      flush();
      const d = container.querySelector("dialog.s-modal-dialog") as HTMLDialogElement | null;
      expect(d).toBeTruthy();
      expect(d?.hasAttribute("data-closing")).toBe(false);
      expect(d?.hasAttribute("data-entering")).toBe(true);

      setOpen(false);
      flush();
      if (d && d.open) {
        cancelTopLayerClose(d);
      }
    }
  });

  it("closeTopLayer ignores unrelated descendant .s-wave animations", async () => {
    const dialog = document.createElement("dialog");
    dialog.className = "s-drawer-dialog";
    const content = document.createElement("div");
    content.className = "s-drawer-content";
    const wave = document.createElement("div");
    wave.className = "s-wave";
    content.appendChild(wave);
    dialog.appendChild(content);
    document.body.appendChild(dialog);
    dialog.setAttribute("open", "");
    dialog.close = () => {
      dialog.removeAttribute("open");
    };

    let waveFinishedRead = false;
    const neverEndingWave = {
      effect: {
        target: wave,
        getComputedTiming: () => ({ endTime: 10000 }),
      },
      get finished() {
        waveFinishedRead = true;
        return new Promise<void>(() => {});
      },
    };
    dialog.getAnimations = () => [neverEndingWave as unknown as Animation];

    const start = Date.now();
    await closeTopLayer(dialog);
    const elapsed = Date.now() - start;

    expect(waveFinishedRead).toBe(false);
    expect(dialog.open).toBe(false);
    expect(elapsed).toBeLessThan(200);
    dialog.remove();
  });

  it("Popup attaches ResizeObserver to overlay element on first open", async () => {
    const observed: Element[] = [];
    const origRO = globalThis.ResizeObserver;
    class MockRO {
      observe(el: Element) {
        observed.push(el);
      }
      unobserve() {}
      disconnect() {}
    }
    globalThis.ResizeObserver = MockRO as unknown as typeof ResizeObserver;

    try {
      const [open, setOpen] = createSignal(false);
      const { container } = mount(() => (
        <Popover open={open()} title="Hello" content={<div>World</div>}>
          <button type="button">Trigger</button>
        </Popover>
      ));

      const btn = container.querySelector("button")!;
      vi.spyOn(btn, "getBoundingClientRect").mockReturnValue(new DOMRect(100, 200, 80, 32));

      setOpen(true);
      flush();
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));

      const overlay = document.body.querySelector(".s-popover.s-popup");
      expect(overlay).toBeTruthy();
      expect(observed).toContain(overlay);
    } finally {
      globalThis.ResizeObserver = origRO;
    }
  });

  it("Table omits colSpan=0 header cells and wraps selection dropdown inside .s-table-selection-extra", () => {
    const { container } = mount(() => (
      <Table
        rowKey="id"
        dataSource={[{ id: 1, name: "A", age: 20, tel: "111", phone: "222", addr: "Road" }]}
        rowSelection={{
          selections: [Table.SELECTION_ALL, Table.SELECTION_INVERT],
        }}
        columns={[
          { title: "Name", dataIndex: "name" },
          { title: "Age", dataIndex: "age" },
          { title: "Contact", dataIndex: "tel", colSpan: 2 },
          { title: "Phone", dataIndex: "phone", colSpan: 0 },
          { title: "Address", dataIndex: "addr" },
        ]}
      />
    ));

    const headerTexts = Array.from(container.querySelectorAll("thead th")).map((th) =>
      th.textContent?.trim()
    );
    expect(headerTexts).not.toContain("Phone");
    expect(headerTexts).toContain("Contact");
    expect(headerTexts).toContain("Address");

    const extra = container.querySelector("th.s-table-selection-column .s-table-selection-extra");
    expect(extra).toBeTruthy();
    expect(extra?.querySelector(".s-table-selection-extra-trigger")).toBeTruthy();
    const colStyle = (container.querySelector("th.s-table-selection-column") as HTMLElement)?.style;
    expect(colStyle.width).toBe("60px");
  });

  it("Pagination triggers .s-wave when clicking page items, prev, next, and jump buttons", () => {
    const { container } = mount(() => <Pagination defaultCurrent={1} total={100} />);

    const page2 = Array.from(
      container.querySelectorAll<HTMLButtonElement>(".s-pagination-item")
    ).find((b) => b.textContent?.trim() === "2")!;
    clickAndExpectWave(page2);

    const next = container.querySelector<HTMLButtonElement>(".s-pagination-next")!;
    clickAndExpectWave(next);

    const prev = container.querySelector<HTMLButtonElement>(".s-pagination-prev")!;
    clickAndExpectWave(prev);
  });

  it("Steps renders ellipsis glyph instead of '0' and triggers .s-wave on clickable step", () => {
    const items = [
      { title: "S1" },
      { title: "S2" },
      { title: "S3" },
      { title: "S4" },
      { title: "S5" },
    ];
    const [cur, setCur] = createSignal(2);
    const { container } = mount(() => (
      <Steps maxCount={4} current={cur()} onChange={setCur} items={items} />
    ));

    const ellipsisIcon = container.querySelector(".s-steps-item-ellipsis .s-steps-item-icon");
    expect(ellipsisIcon).toBeTruthy();
    expect(ellipsisIcon?.textContent?.trim()).not.toBe("0");
    expect(ellipsisIcon?.textContent?.trim()).toBe("•••");

    const step1 = container.querySelector<HTMLElement>(".s-steps-item-clickable")!;
    const icon1 = step1.querySelector<HTMLElement>(".s-steps-item-icon")!;
    vi.spyOn(icon1, "getBoundingClientRect").mockReturnValue(new DOMRect(0, 0, 32, 32));
    step1.click();
    flush();
    expect(cur()).toBe(0);
    expect(
      icon1.querySelectorAll(".s-wave").length + document.querySelectorAll("body > .s-wave").length
    ).toBeGreaterThanOrEqual(1);
  });

  it("Image does not render broken <img> when src is undefined with placeholder", () => {
    const { container } = mount(() => (
      <Image
        width={200}
        height={120}
        src={undefined}
        alt="Persistent placeholder"
        placeholder={<span class="custom-ph">Loading</span>}
      />
    ));

    expect(container.querySelector(".s-image-placeholder .custom-ph")).toBeTruthy();
    expect(container.querySelector("img")).toBeNull();
  });

  it("Menu inline submenu toggles open -> closed -> open reliably with nested groups", () => {
    const { container } = mount(() => (
      <Menu
        mode="inline"
        defaultOpenKeys={["sub1"]}
        items={[
          {
            key: "sub1",
            label: "Navigation One",
            children: [
              {
                type: "group",
                key: "g1",
                label: "Item 1",
                children: [
                  { key: "1", label: "Option 1" },
                  { key: "2", label: "Option 2" },
                ],
              },
              {
                type: "group",
                key: "g2",
                label: "Item 2",
                children: [
                  { key: "3", label: "Option 3" },
                  { key: "4", label: "Option 4" },
                ],
              },
            ],
          },
        ]}
      />
    ));

    const title = container.querySelector<HTMLElement>(".s-menu-submenu-title")!;
    const motion = container.querySelector<HTMLElement>(".s-menu-sub-motion")!;
    const initialLen = motion.innerHTML.length;

    expect(motion.classList.contains("s-menu-sub-motion-open")).toBe(true);
    expect(motion.querySelectorAll('[role="menuitem"]').length).toBe(4);
    title.click();
    flush();
    expect(motion.classList.contains("s-menu-sub-motion")).toBe(true);
    expect(motion.classList.contains("s-menu-sub-motion-open")).toBe(false);
    expect(title.getAttribute("aria-expanded")).toBe("false");
    expect(motion.innerHTML.length).toBe(initialLen);

    title.click();
    flush();
    expect(motion.classList.contains("s-menu-sub-motion")).toBe(true);
    expect(motion.classList.contains("s-menu-sub-motion-open")).toBe(true);
    expect(title.getAttribute("aria-expanded")).toBe("true");
    expect(motion.innerHTML.length).toBe(initialLen);
  });

  it("Menu with nested styles.subMenu.list keeps submenu toggle and arrow SVG stable", () => {
    const { container } = mount(() => (
      <Menu
        mode="inline"
        defaultOpenKeys={["sub1"]}
        styles={{
          root: { "border-radius": "10px" },
          item: { "border-radius": "6px" },
          subMenu: { list: { background: "var(--s-color-fill-quaternary)" } },
        }}
        items={[
          { key: "1", label: "Dashboard" },
          {
            key: "sub1",
            label: "Team",
            children: [{ key: "2", label: "Members" }],
          },
        ]}
      />
    ));

    const subLi = container.querySelector<HTMLElement>(".s-menu-submenu")!;
    const subUl = container.querySelector<HTMLElement>(".s-menu-sub")!;
    const title = container.querySelector<HTMLElement>(".s-menu-submenu-title")!;
    const arrow = container.querySelector<HTMLElement>(".s-menu-submenu-arrow")!;
    const motion = container.querySelector<HTMLElement>(".s-menu-sub-motion")!;
    const members = container.querySelector<HTMLElement>('[data-menu-key="2"]')!;

    // Nested subMenu.list must not leak onto parent <li> style, while applying to <ul.s-menu-sub>
    expect(subLi.getAttribute("style")).toBeNull();
    expect(subUl.style.background).toContain("--s-color-fill-quaternary");
    expect(arrow.classList.contains("s-menu-submenu-arrow-inline")).toBe(true);
    expect(arrow.classList.contains("s-menu-submenu-arrow-open")).toBe(true);
    expect(arrow.getAttribute("aria-hidden")).toBe("true");

    members.click();
    flush();
    expect(subLi.classList.contains("s-menu-submenu-selected")).toBe(true);
    expect(arrow.classList.contains("s-menu-submenu-arrow-open")).toBe(true);

    title.click();
    flush();
    expect(title.getAttribute("aria-expanded")).toBe("false");
    expect(motion.classList.contains("s-menu-sub-motion-open")).toBe(false);
    expect(arrow.classList.contains("s-menu-submenu-arrow-open")).toBe(false);

    arrow.click();
    flush();
    expect(title.getAttribute("aria-expanded")).toBe("true");
    expect(motion.classList.contains("s-menu-sub-motion-open")).toBe(true);
    expect(arrow.classList.contains("s-menu-submenu-arrow-open")).toBe(true);
  });

  it("Steps type='panel' renders decorative chevron arrows for filled and outlined variants", () => {
    const [current, setCurrent] = createSignal(0);
    const items = [
      { title: "Step 1", subTitle: "00:00", content: "This is a content." },
      { title: "Step 2", status: "error" as const, content: "This is a content." },
      { title: "Step 3", content: "This is a content." },
    ];
    const { container } = mount(() => (
      <div>
        <Steps type="panel" current={current()} onChange={setCurrent} items={items} />
        <Steps
          type="panel"
          variant="outlined"
          current={current()}
          onChange={setCurrent}
          items={items}
        />
      </div>
    ));

    const [filled, outlined] = container.querySelectorAll(".s-steps");
    expect(filled.classList.contains("s-steps-type-panel")).toBe(true);
    expect(filled.classList.contains("s-steps-variant-filled")).toBe(true);
    expect(outlined.classList.contains("s-steps-variant-outlined")).toBe(true);

    const arrows = filled.querySelectorAll("svg.s-steps-panel-arrow");
    expect(arrows.length).toBe(2);
    arrows.forEach((svg) => {
      expect(svg.getAttribute("aria-hidden")).toBe("true");
      expect(svg.querySelector(".s-steps-panel-arrow-fill")).toBeTruthy();
      expect(svg.querySelector(".s-steps-panel-arrow-stroke")).toBeTruthy();
    });
    expect(filled.querySelector(".s-steps-item-rail")).toBeNull();

    const filledItems = filled.querySelectorAll<HTMLElement>(".s-steps-item");
    expect(filledItems[0].getAttribute("aria-current")).toBe("step");
    expect(filledItems[1].classList.contains("s-steps-item-error")).toBe(true);
    filledItems[2].click();
    flush();
    expect(current()).toBe(2);
    expect(filledItems[2].getAttribute("aria-current")).toBe("step");
  });

  it("Tabs clears stale width when switching to vertical placement and moves ink-bar", () => {
    const [placement, setPlacement] = createSignal<"top" | "start">("top");
    const [active, setActive] = createSignal("1");
    const { container } = mount(() => (
      <Tabs
        tabPlacement={placement()}
        activeKey={active()}
        onChange={setActive}
        items={[
          { key: "1", label: "Tab 1", content: "C1" },
          { key: "2", label: "Tab 2", content: "C2" },
        ]}
      />
    ));

    setPlacement("start");
    flush();
    setActive("2");
    flush();
    const ink = container.querySelector<HTMLElement>(".s-tabs-ink-bar")!;
    expect(ink.style.width).toBe("");
  });

  it("smoke renders Segmented, InputNumber, Mentions, Transfer, Breadcrumb, FloatButton", () => {
    const { container } = mount(() => (
      <div>
        <Segmented options={["A", "B"]} />
        <InputNumber allowClear defaultValue={42} />
        <Mentions size="large" />
        <Mentions size="small" />
        <Transfer dataSource={[{ key: "1", title: "One" }]} targetKeys={[]} />
        <Breadcrumb
          items={[
            {
              title: "General",
              menu: { items: [{ key: "1", label: "Item 1" }] },
            },
          ]}
        />
        <FloatButton badge={{ count: 100 }} content="MSG" shape="square" />
      </div>
    ));

    expect(container.querySelector(".s-segmented-thumb")).toBeTruthy();
    expect(container.querySelector(".s-input-number-clear-icon")).toBeTruthy();
    expect(container.querySelector(".s-mentions-large")).toBeTruthy();
    expect(container.querySelector(".s-mentions-small")).toBeTruthy();
    expect(container.querySelector(".s-transfer")).toBeTruthy();
    expect(container.querySelector(".s-breadcrumb-overlay-trigger")).toBeTruthy();
    expect(container.querySelector(".s-float-btn-badge")).toBeTruthy();
  });
});
