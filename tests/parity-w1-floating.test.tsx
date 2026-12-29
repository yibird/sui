import fs from "node:fs";
import path from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { render } from "@solidjs/web";
import { createSignal, flush } from "solid-js";
import { Affix, Button, Dropdown, FloatButton, Popconfirm, Popover, Tooltip } from "@sui";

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

function readLess(relPath: string): string {
  return fs.readFileSync(path.resolve(process.cwd(), relPath), "utf8");
}

function mockPopupGeometry(
  el: HTMLElement,
  opts: { width: number; height: number; top?: number; left?: number }
) {
  Object.defineProperty(el, "offsetWidth", { configurable: true, value: opts.width });
  Object.defineProperty(el, "offsetHeight", { configurable: true, value: opts.height });
  vi.spyOn(el, "getBoundingClientRect").mockImplementation(
    () => new DOMRect(opts.left ?? 0, opts.top ?? 0, opts.width, opts.height)
  );
}

async function flushFrames(count = 2) {
  for (let i = 0; i < count; i++) {
    await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
  }
}

afterEach(() => {
  while (cleanups.length > 0) {
    cleanups.pop()?.();
  }
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe("parity-w1-floating", () => {
  describe("Shared Popup arrow geometry & seam CSS", () => {
    it("uses 16x16 rounded Bézier path arrow with drop shadow and 1px overlap seam fix", () => {
      const less = readLess("src/_internal/style/popup.less");
      expect(less).toContain("width: 16px;");
      expect(less).toContain("height: 16px;");
      expect(less).toContain("z-index: 2;");
      expect(less).toContain("clip-path: path(");
      const tokens = readLess("src/style/tokens.less");
      expect(less).toContain("box-shadow: var(--s-shadow-arrow);");
      expect(tokens).toContain("--s-shadow-arrow:");
      expect(less).toContain("bottom: -15px;");
      expect(less).toContain("top: -15px;");
      expect(less).toContain("right: -15px;");
      expect(less).toContain("left: -15px;");
      expect(less).toContain("transform: rotate(180deg);");
      expect(less).toContain("transform: rotate(90deg);");
      expect(less).toContain("transform: rotate(-90deg);");
      expect(less).not.toContain("width: 11.3137px;");
    });
  });

  describe("Popover", () => {
    it("matches Ant Design spacing without extra 1px border height", () => {
      const less = readLess("src/popover/style/index.less");
      expect(less).toContain("padding: 12px;");
      expect(less).toContain("min-width: 177px;");
      expect(less).toContain("margin-bottom: 8px;");
      expect(less).toContain("line-height: 1.5714285714;");
      expect(less).toContain("border: 0;");
      expect(less).toContain("box-sizing: border-box;");
      expect(less).not.toContain("border: 1px solid var(--s-color-bg-elevated-border);");
    });

    it("removes extra bottom margin on demo paragraphs", () => {
      const demo = readLess("site/demos/components/popover.tsx");
      expect(demo).not.toContain('margin: "0 0 4px"');
    });

    it("normalizes styles.arrow background to --s-popup-arrow-bg with transparent box", async () => {
      mount(() => (
        <Popover open title="Styled" content="Body" styles={{ arrow: { background: "#4154e9" } }}>
          <Button>Trigger</Button>
        </Popover>
      ));
      await flushFrames();
      const arrow = document.body.querySelector<HTMLElement>(".s-popover-arrow")!;
      expect(arrow).toBeTruthy();
      expect(arrow.style.background).toBe("transparent");
      expect(arrow.style.getPropertyValue("--s-popup-arrow-bg")).toBe("#4154e9");
    });
  });

  describe("Popconfirm", () => {
    it("uses 22px height message icon wrapper matching 22px title line-height with 8px gap", () => {
      const less = readLess("src/popconfirm/style/index.less");
      expect(less).toMatch(/\.@\{prefix\}-popconfirm-message\s*\{[\s\S]*?gap:\s*8px;/);
      expect(less).toMatch(/\.@\{prefix\}-popconfirm-message-icon\s*\{[\s\S]*?width:\s*auto;/);
      expect(less).toMatch(/\.@\{prefix\}-popconfirm-message-icon\s*\{[\s\S]*?height:\s*22px;/);
      expect(less).toMatch(/\.@\{prefix\}-popconfirm-title\s*\{[\s\S]*?line-height:\s*22px;/);
    });

    it("tracks arrow left/--arrow-x directly to trigger center when popup shifts at left edge", async () => {
      const origInnerWidth = window.innerWidth;
      Object.defineProperty(window, "innerWidth", { configurable: true, value: 1280 });
      try {
        const [open, setOpen] = createSignal(false);
        const { container } = mount(() => (
          <Popconfirm open={open()} title="确认删除该任务？" placement="top">
            <Button>删除任务</Button>
          </Popconfirm>
        ));

        const triggerWrap = container.querySelector<HTMLElement>(".s-popup-trigger-wrap")!;
        vi.spyOn(triggerWrap, "getBoundingClientRect").mockReturnValue(
          new DOMRect(16, 240, 88, 32)
        );

        setOpen(true);
        flush();
        await flushFrames(1);

        const overlay = document.body.querySelector<HTMLElement>(".s-popconfirm.s-popup")!;
        mockPopupGeometry(overlay, { width: 328, height: 100 });
        await flushFrames(2);

        const arrow = overlay.querySelector<HTMLElement>(".s-popover-arrow")!;
        // Popup clamps to viewport left margin 4px; trigger center = 16 + 44 = 60px; arrow left = 60 - 4 - 8 = 48px
        expect(overlay.style.left).toBe("4px");
        expect(arrow.style.left).toBe("48px");
        expect(arrow.style.left).not.toBe("156px");
        expect(overlay.style.getPropertyValue("--arrow-x")).toBe("56px");
      } finally {
        Object.defineProperty(window, "innerWidth", { configurable: true, value: origInnerWidth });
      }
    });

    it("clamps arrow safely to arrowPadding (12px) at extreme left and right edges", async () => {
      const origInnerWidth = window.innerWidth;
      Object.defineProperty(window, "innerWidth", { configurable: true, value: 1280 });
      try {
        // Extreme left
        const [openL, setOpenL] = createSignal(false);
        const leftApp = mount(() => (
          <Popconfirm open={openL()} title="Left edge" placement="top">
            <Button>L</Button>
          </Popconfirm>
        ));
        const wrapL = leftApp.container.querySelector<HTMLElement>(".s-popup-trigger-wrap")!;
        vi.spyOn(wrapL, "getBoundingClientRect").mockReturnValue(new DOMRect(0, 240, 20, 32));
        setOpenL(true);
        flush();
        await flushFrames(1);
        const overlayL = document.body.querySelector<HTMLElement>(".s-popconfirm.s-popup")!;
        mockPopupGeometry(overlayL, { width: 328, height: 100 });
        await flushFrames(2);
        const arrowL = overlayL.querySelector<HTMLElement>(".s-popover-arrow")!;
        expect(arrowL.style.left).toBe("12px");
        leftApp.dispose();

        // Extreme right
        const [openR, setOpenR] = createSignal(false);
        const rightApp = mount(() => (
          <Popconfirm open={openR()} title="Right edge" placement="top">
            <Button>R</Button>
          </Popconfirm>
        ));
        const wrapR = rightApp.container.querySelector<HTMLElement>(".s-popup-trigger-wrap")!;
        vi.spyOn(wrapR, "getBoundingClientRect").mockReturnValue(new DOMRect(1250, 240, 20, 32));
        setOpenR(true);
        flush();
        await flushFrames(1);
        const overlayR = document.body.querySelector<HTMLElement>(".s-popconfirm.s-popup")!;
        mockPopupGeometry(overlayR, { width: 328, height: 100 });
        await flushFrames(2);
        const arrowR = overlayR.querySelector<HTMLElement>(".s-popover-arrow")!;
        // max = 328 - 16 - 12 = 300px
        expect(arrowR.style.left).toBe("300px");
      } finally {
        Object.defineProperty(window, "innerWidth", { configurable: true, value: origInnerWidth });
      }
    });

    it("tracks arrow top/--arrow-y on right placement near top edge", async () => {
      const origInnerHeight = window.innerHeight;
      Object.defineProperty(window, "innerHeight", { configurable: true, value: 768 });
      try {
        const [open, setOpen] = createSignal(false);
        const { container } = mount(() => (
          <Popconfirm open={open()} title="Top edge" placement="right">
            <Button>Edge</Button>
          </Popconfirm>
        ));
        const wrap = container.querySelector<HTMLElement>(".s-popup-trigger-wrap")!;
        vi.spyOn(wrap, "getBoundingClientRect").mockReturnValue(new DOMRect(100, 12, 60, 32));
        setOpen(true);
        flush();
        await flushFrames(1);
        const overlay = document.body.querySelector<HTMLElement>(".s-popconfirm.s-popup")!;
        mockPopupGeometry(overlay, { width: 220, height: 200 });
        await flushFrames(2);
        const arrow = overlay.querySelector<HTMLElement>(".s-popover-arrow")!;
        // top clamps to 4px; trigger center Y = 12 + 16 = 28px; arrow top = 28 - 4 - 8 = 16px
        expect(overlay.style.top).toBe("4px");
        expect(arrow.style.top).toBe("16px");
        expect(overlay.style.getPropertyValue("--arrow-y")).toBe("24px");
      } finally {
        Object.defineProperty(window, "innerHeight", {
          configurable: true,
          value: origInnerHeight,
        });
      }
    });
  });

  describe("Dropdown", () => {
    it("fixes .s-dropdown-arrow background, submenu-title width, and Dropdown.Button compact seam CSS", () => {
      const less = readLess("src/dropdown/style/index.less");
      expect(less).toMatch(/\.@\{prefix\}-dropdown-arrow\s*\{\s*background:\s*transparent;/);
      expect(less).toContain("width: 100%;");
      expect(less).toContain("box-sizing: border-box;");
      expect(less).toContain("margin-inline-start: -1px;");
      expect(less).toContain("margin-inline-start: 0;");
      expect(less).toContain("border-start-end-radius: 0;");
      expect(less).toContain("border-end-end-radius: 0;");
      expect(less).toContain("border-start-start-radius: 0;");
      expect(less).toContain("border-end-start-radius: 0;");
      expect(less).toContain("align-items: stretch;");
      expect(less).not.toMatch(
        /\.@\{prefix\}-dropdown-arrow\s*\{\s*background:\s*var\(--s-color-bg-elevated\);/
      );
    });

    it("renders Dropdown.Button with two joined buttons inside compact wrapper", () => {
      const { container } = mount(() => (
        <Dropdown.Button menu={{ items: [{ key: "1", label: "Item 1" }] }}>
          Dropdown
        </Dropdown.Button>
      ));
      const compact = container.querySelector(".s-dropdown-button.s-space-compact")!;
      expect(compact).toBeTruthy();
      const buttons = compact.querySelectorAll("button.s-btn");
      expect(buttons.length).toBe(2);
      expect(buttons[1].closest(".s-popup-trigger-wrap")).toBeTruthy();
    });

    it("opens cascading submenu 4px outside parent menu right edge without overlap", async () => {
      const origInnerWidth = window.innerWidth;
      Object.defineProperty(window, "innerWidth", { configurable: true, value: 1280 });
      try {
        const { container } = mount(() => (
          <Dropdown
            open
            menu={{
              defaultOpenKeys: ["sub1"],
              items: [
                {
                  key: "sub1",
                  label: "Sub menu",
                  children: [
                    { key: "s1", label: "Sub item 1" },
                    { key: "s2", label: "Sub item 2" },
                  ],
                },
                {
                  key: "sub2",
                  label: "Disabled sub menu",
                  disabled: true,
                  children: [{ key: "h1", label: "Hidden" }],
                },
              ],
            }}
          >
            <Button>Cascading</Button>
          </Dropdown>
        ));

        const triggerWrap = container.querySelector<HTMLElement>(".s-popup-trigger-wrap")!;
        vi.spyOn(triggerWrap, "getBoundingClientRect").mockReturnValue(
          new DOMRect(100, 100, 90, 32)
        );
        await flushFrames(1);

        const parentMenu = document.body.querySelector<HTMLElement>(".s-dropdown-menu")!;
        expect(parentMenu).toBeTruthy();
        // Simulate wide parent menu (260px) while submenu title shrunk to 85px text width
        vi.spyOn(parentMenu, "getBoundingClientRect").mockReturnValue(
          new DOMRect(100, 140, 160, 80)
        );

        const subTitle = parentMenu.querySelector<HTMLElement>(".s-dropdown-menu-submenu-title")!;
        vi.spyOn(subTitle, "getBoundingClientRect").mockReturnValue(new DOMRect(105, 144, 85, 32));

        const popups = Array.from(document.body.querySelectorAll<HTMLElement>(".s-popup"));
        expect(popups.length).toBe(2);
        const subPopup = popups.find((el) => !el.classList.contains("s-dropdown"))!;
        mockPopupGeometry(subPopup, { width: 120, height: 76 });

        await flushFrames(3);

        // Parent menu right = 100 + 160 = 260px; submenu left should be 260 + 4 = 264px (not 190 + 16 = 206px overlapping!)
        expect(subPopup.style.left).toBe("264px");
      } finally {
        Object.defineProperty(window, "innerWidth", { configurable: true, value: origInnerWidth });
      }
    });
  });

  describe("FloatButton", () => {
    it("renders flush compact circle group with hairline dividers and hover bridge CSS", () => {
      const less = readLess("src/float-button/style/index.less");
      expect(less).toMatch(/&-circle\s+&-list\s*\{[\s\S]*?gap:\s*0;[\s\S]*?padding:\s*0;/);
      expect(less).toMatch(
        /&-circle\s+&-list\s*\{[\s\S]*?border-bottom:\s*1px solid var\(--s-color-split\);/
      );
      expect(less).toContain("bottom: -16px;");
      expect(less).toContain("top: -16px;");
      expect(less).toContain("inset-inline-end: -16px;");
      expect(less).toContain("inset-inline-start: -16px;");
      expect(less).toMatch(/&-tooltip-arrow\s*\{[\s\S]*?&::after\s*\{\s*display:\s*none;/);
    });

    it("expands and stays open reliably in trigger='hover' mode and supports controlled open", () => {
      vi.useFakeTimers();
      const onOpenChange = vi.fn();
      const { container } = mount(() => (
        <FloatButton.Group trigger="hover" onOpenChange={onOpenChange}>
          <FloatButton aria-label="Search" />
          <FloatButton aria-label="Alerts" />
        </FloatButton.Group>
      ));

      const group = container.querySelector<HTMLElement>(".s-float-btn-group")!;
      expect(group.classList.contains("s-float-btn-group-open")).toBe(false);

      group.dispatchEvent(new MouseEvent("mouseenter", { bubbles: true }));
      flush();
      expect(group.classList.contains("s-float-btn-group-open")).toBe(true);
      expect(group.querySelector(".s-float-btn-group-list")).toBeTruthy();
      expect(onOpenChange).toHaveBeenCalledWith(true);

      // Moving to child inside group does not close it
      const list = group.querySelector<HTMLElement>(".s-float-btn-group-list")!;
      group.dispatchEvent(new MouseEvent("mouseleave", { bubbles: true, relatedTarget: list }));
      vi.advanceTimersByTime(200);
      flush();
      expect(group.classList.contains("s-float-btn-group-open")).toBe(true);

      // Leaving outside closes after delay
      group.dispatchEvent(
        new MouseEvent("mouseleave", { bubbles: true, relatedTarget: document.body })
      );
      vi.advanceTimersByTime(150);
      flush();
      expect(group.classList.contains("s-float-btn-group-open")).toBe(false);
      expect(onOpenChange).toHaveBeenCalledWith(false);
    });
  });

  describe("Tooltip & Affix", () => {
    it("uses solid rounded arrow without shadow and exact padding/max-width in Tooltip", () => {
      const less = readLess("src/tooltip/style/index.less");
      expect(less).toContain("max-width: 250px;");
      expect(less).toContain("padding: 6px 8px;");
      expect(less).toMatch(/&::after\s*\{\s*display:\s*none;\s*box-shadow:\s*none;\s*\}/);
    });

    it("points arrow at trigger center with pointAtCenter and normalizes styles.arrow.background", async () => {
      const origInnerWidth = window.innerWidth;
      Object.defineProperty(window, "innerWidth", { configurable: true, value: 1280 });
      try {
        const [open, setOpen] = createSignal(false);
        const { container } = mount(() => (
          <Tooltip
            open={open()}
            placement="topLeft"
            title="Tip"
            arrow={{ pointAtCenter: true }}
            styles={{ arrow: { background: "#4154e9" } }}
          >
            <Button>Target</Button>
          </Tooltip>
        ));
        const wrap = container.querySelector<HTMLElement>(".s-popup-trigger-wrap")!;
        vi.spyOn(wrap, "getBoundingClientRect").mockReturnValue(new DOMRect(200, 300, 100, 32));
        setOpen(true);
        flush();
        await flushFrames(1);

        const overlay = document.body.querySelector<HTMLElement>(".s-tooltip.s-popup")!;
        mockPopupGeometry(overlay, { width: 120, height: 32 });
        await flushFrames(2);

        const arrow = overlay.querySelector<HTMLElement>(".s-tooltip-arrow")!;
        expect(arrow.style.background).toBe("transparent");
        expect(arrow.style.getPropertyValue("--s-popup-arrow-bg")).toBe("#4154e9");
        // triggerCX = 250; left = 250 - 20 = 230; arrow left = 250 - 230 - 8 = 12px (center = 250!)
        expect(overlay.style.left).toBe("230px");
        expect(arrow.style.left).toBe("12px");
      } finally {
        Object.defineProperty(window, "innerWidth", { configurable: true, value: origInnerWidth });
      }
    });

    it("pins Affix when placeholder scrolls past offsetTop and triggers onChange", () => {
      const onChange = vi.fn();
      const { container } = mount(() => (
        <Affix offsetTop={20} onChange={onChange}>
          <Button>Sticky</Button>
        </Affix>
      ));
      const placeholder = container.firstElementChild as HTMLElement;
      vi.spyOn(placeholder, "getBoundingClientRect").mockReturnValue(new DOMRect(40, 10, 80, 32));
      window.dispatchEvent(new Event("scroll"));
      // Force update via rAF mock
      return new Promise<void>((resolve) => {
        requestAnimationFrame(() => {
          flush();
          expect(onChange).toHaveBeenCalledWith(true);
          expect(container.querySelector(".s-affix")).toBeTruthy();
          resolve();
        });
      });
    });
  });
});
