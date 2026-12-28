import fs from "node:fs";
import path from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { render } from "@solidjs/web";
import { createSignal, flush } from "solid-js";
import {
  Anchor,
  Button,
  ConfigProvider,
  Input,
  Menu,
  Select,
  Space,
  Splitter,
  Steps,
  Typography,
} from "@sui";

const cleanups: Array<() => void> = [];

function mount(fn: () => unknown) {
  const container = document.createElement("div");
  document.body.appendChild(container);
  const dispose = render(() => <ConfigProvider>{fn() as never}</ConfigProvider>, container);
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

function readSrc(rel: string) {
  return fs.readFileSync(path.resolve(process.cwd(), rel), "utf8");
}

function createControlledResizeObserver() {
  const entries = new Set<{ cb: ResizeObserverCallback; targets: Set<Element> }>();
  class MockResizeObserver implements ResizeObserver {
    private rec: { cb: ResizeObserverCallback; targets: Set<Element> };
    constructor(cb: ResizeObserverCallback) {
      this.rec = { cb, targets: new Set() };
      entries.add(this.rec);
    }
    observe(target: Element) {
      this.rec.targets.add(target);
    }
    unobserve(target: Element) {
      this.rec.targets.delete(target);
    }
    disconnect() {
      this.rec.targets.clear();
      entries.delete(this.rec);
    }
  }
  const trigger = (target: Element, width: number, height = 46) => {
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

afterEach(() => {
  while (cleanups.length > 0) cleanups.pop()?.();
  vi.useRealTimers();
  vi.restoreAllMocks();
  document.body.innerHTML = "";
});

describe("W2-2 Parity: General, Layout & Navigation", () => {
  describe("Typography middle ellipsis", () => {
    it("splits single-line ellipsis with suffix into head + suffix nodes so suffix stays visible", () => {
      const onEllipsis = vi.fn();
      const origRaf = window.requestAnimationFrame;
      window.requestAnimationFrame = (cb: FrameRequestCallback) => {
        cb(0);
        return 1;
      };
      cleanups.push(() => {
        window.requestAnimationFrame = origRaf;
      });

      const app = mount(() => (
        <div style={{ "max-width": "280px" }}>
          <Typography.Text ellipsis={{ suffix: "design-tokens-v6.json", onEllipsis }}>
            /packages/ui/themes/enterprise/light-and-dark/
          </Typography.Text>
        </div>
      ));

      const wrapper = app.container.querySelector(".s-typography-ellipsis-has-suffix")!;
      const head = app.container.querySelector<HTMLElement>(".s-typography-ellipsis-head")!;
      const suffix = app.container.querySelector<HTMLElement>(".s-typography-ellipsis-suffix")!;
      expect(wrapper).toBeTruthy();
      expect(head.textContent).toBe("/packages/ui/themes/enterprise/light-and-dark/");
      expect(suffix.textContent).toBe("design-tokens-v6.json");

      const less = readSrc("src/typography/style/index.less");
      expect(less).toMatch(/typography-ellipsis-head[\s\S]*text-overflow:\s*ellipsis/);
      expect(less).toMatch(/typography-ellipsis-suffix[\s\S]*flex:\s*0 0 auto/);
    });

    it("detects overflow from head span scrollWidth when suffix keeps text visible", () => {
      const onEllipsis = vi.fn();
      const { MockResizeObserver, trigger } = createControlledResizeObserver();
      const origRO = globalThis.ResizeObserver;
      globalThis.ResizeObserver = MockResizeObserver;
      cleanups.push(() => {
        globalThis.ResizeObserver = origRO;
      });

      const app = mount(() => (
        <Typography.Text ellipsis={{ suffix: ".json", onEllipsis }}>
          /very/long/enterprise/design/tokens/path/
        </Typography.Text>
      ));

      const root = app.container.querySelector<HTMLElement>(".s-typography")!;
      const textSpan = app.container.querySelector<HTMLElement>(
        ".s-typography-ellipsis-text-single"
      )!;
      const headSpan = app.container.querySelector<HTMLElement>(".s-typography-ellipsis-head")!;
      Object.defineProperty(textSpan, "clientWidth", { value: 200, configurable: true });
      Object.defineProperty(textSpan, "scrollWidth", { value: 200, configurable: true });
      Object.defineProperty(headSpan, "clientWidth", { value: 140, configurable: true });
      Object.defineProperty(headSpan, "scrollWidth", { value: 320, configurable: true });

      trigger(root, 200, 22);
      flush();
      expect(onEllipsis).toHaveBeenCalledWith(true);
    });
  });

  describe("Splitter zero-width bar seam", () => {
    it("renders 0px bar layout width/height with overlaid centered 6px dragger", () => {
      const less = readSrc("src/splitter/style/index.less");
      expect(less).toMatch(/&-horizontal > &-bar\s*\{[\s\S]*?width:\s*0;/);
      expect(less).toMatch(/&-vertical > &-bar\s*\{[\s\S]*?height:\s*0;/);
      expect(less).toMatch(
        /&-horizontal > &-bar[\s\S]*?bar-dragger\s*\{[\s\S]*?width:\s*6px;[\s\S]*?transform:\s*translateX\(-50%\);/
      );
      expect(less).toMatch(
        /&-vertical > &-bar[\s\S]*?bar-dragger\s*\{[\s\S]*?height:\s*6px;[\s\S]*?transform:\s*translateY\(-50%\);/
      );
    });

    it("preserves centered transform offset during lazy drag", () => {
      const app = mount(() => (
        <Splitter lazy style={{ width: "600px", height: "200px" }}>
          <Splitter.Panel defaultSize={300}>Left</Splitter.Panel>
          <Splitter.Panel>Right</Splitter.Panel>
        </Splitter>
      ));
      const bar = app.container.querySelector<HTMLElement>(".s-splitter-bar")!;
      const dragger = app.container.querySelector<HTMLElement>(".s-splitter-bar-dragger")!;

      bar.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true, clientX: 300 }));
      window.dispatchEvent(new PointerEvent("pointermove", { bubbles: true, clientX: 340 }));
      flush();
      expect(dragger.style.transform).toBe("translateX(calc(-50% + 40px))");
      window.dispatchEvent(new PointerEvent("pointerup", { bubbles: true, clientX: 340 }));
      flush();
    });
  });

  describe("Space.Compact join & Select/Input gap", () => {
    it("eliminates flex gap and Popup inline width:100% leak for sized Select inside Space.Compact", () => {
      const less = readSrc("src/space/style/index.less");
      expect(less).toMatch(/space-compact\s*\{[\s\S]*?gap:\s*0;/);
      expect(less).toMatch(/popup-trigger-wrap\s*\{[\s\S]*?width:\s*auto\s*!important;/);
      expect(less).toMatch(
        /popup-trigger-wrap:not\(:first-child\)\s*\{[\s\S]*?margin-inline-start:\s*-1px;/
      );

      const app = mount(() => (
        <Space.Compact block>
          <Select
            defaultValue="+86"
            style={{ width: "92px" }}
            options={[
              { value: "+86", label: "+86" },
              { value: "+1", label: "+1" },
            ]}
          />
          <Input defaultValue="13800138000" />
          <Button type="primary">Call</Button>
        </Space.Compact>
      ));

      const compact = app.container.querySelector(".s-space-compact")!;
      expect(compact.children.length).toBe(3);
      expect(compact.querySelector(".s-popup-trigger-wrap > .s-select")).toBeTruthy();
      expect(compact.querySelector(".s-popup-trigger-wrap")?.getAttribute("style")).toContain(
        "92px"
      );
      expect(compact.querySelector(".s-select")?.getAttribute("style")).toContain("100%");
      expect(compact.querySelector(".s-input")).toBeTruthy();
      expect(compact.querySelector(".s-btn")).toBeTruthy();

      const spaceLess = readSrc("src/space/style/index.less");
      const normalizedSpace = spaceLess
        .replace(/\s+/g, " ")
        .replace(/\(\s+/g, "(")
        .replace(/\s+\)/g, ")");
      expect(normalizedSpace).toContain(
        '> .@{prefix}-popup-trigger-wrap:not([style*="width"]):has(> .@{prefix}-select:not([style*="width"]))'
      );
      expect(spaceLess).not.toMatch(
        />\s*\.@\{prefix\}-popup-trigger-wrap\s*\{\s*width:\s*auto\s*!important;/
      );
    });
  });

  describe("Menu parity fixes", () => {
    it("sets horizontal menu items to 46px height flush with bottom underline", () => {
      const less = readSrc("src/menu/style/index.less");
      expect(less).toMatch(
        />\s*\.@\{prefix\}-menu-item,\s*>\s*\.@\{prefix\}-menu-submenu\s*\{[\s\S]*?height:\s*46px;[\s\S]*?line-height:\s*46px;/
      );
      expect(less).toMatch(/bottom:\s*0;/);
    });

    it("collapses overflowing horizontal items into a trailing '...' submenu and restores on widen", () => {
      const { MockResizeObserver, trigger } = createControlledResizeObserver();
      const origRO = globalThis.ResizeObserver;
      globalThis.ResizeObserver = MockResizeObserver;
      const origRaf = window.requestAnimationFrame;
      window.requestAnimationFrame = (cb: FrameRequestCallback) => {
        cb(0);
        return 1;
      };
      cleanups.push(() => {
        globalThis.ResizeObserver = origRO;
        window.requestAnimationFrame = origRaf;
      });

      let curWidth = 260;
      const app = mount(() => (
        <Menu
          mode="horizontal"
          selectedKeys={["d"]}
          openKeys={[]}
          items={[
            { key: "a", label: "Item A" },
            { key: "b", label: "Item B" },
            { key: "c", label: "Item C" },
            { key: "d", label: "Item D" },
          ]}
        />
      ));

      const ul = app.container.querySelector<HTMLUListElement>("ul.s-menu-horizontal")!;
      Object.defineProperty(ul, "clientWidth", { get: () => curWidth, configurable: true });
      Array.from(ul.children).forEach((li) => {
        vi.spyOn(li, "getBoundingClientRect").mockReturnValue(new DOMRect(0, 0, 100, 46));
      });

      trigger(ul, 260, 46);
      flush();

      // With container=260, overflow=48, item=100 -> 2 items fit (200+48=248<=260), 2 overflow
      const overflowSub = ul.querySelector<HTMLElement>(".s-menu-overflowed-submenu")!;
      expect(overflowSub).toBeTruthy();
      expect(overflowSub.classList.contains("s-menu-submenu-selected")).toBe(true);
      expect(ul.querySelectorAll(":scope > .s-menu-item").length).toBe(2);

      // Hovering overflow submenu opens popup even when openKeys is controlled []
      vi.useFakeTimers();
      const overflowWrap = overflowSub.querySelector<HTMLElement>(".s-popup-trigger-wrap")!;
      const overflowTitle = overflowSub.querySelector<HTMLElement>(".s-menu-submenu-title")!;
      overflowWrap.dispatchEvent(new MouseEvent("mouseenter", { bubbles: false }));
      vi.advanceTimersByTime(150);
      flush();
      expect(overflowTitle.getAttribute("aria-expanded")).toBe("true");
      expect(document.body.querySelector('[data-menu-key="c"]')).toBeTruthy();
      expect(document.body.querySelector('[data-menu-key="d"]')).toBeTruthy();
      vi.useRealTimers();

      // Widen container to 500 -> all 4 items fit, overflow disappears
      curWidth = 500;
      trigger(ul, 500, 46);
      flush();
      expect(ul.querySelector(".s-menu-overflowed-submenu")).toBeNull();
      expect(ul.querySelectorAll(":scope > .s-menu-item").length).toBe(4);
    });

    it("respects disabledOverflow={true} on horizontal Menu", () => {
      const { MockResizeObserver, trigger } = createControlledResizeObserver();
      const origRO = globalThis.ResizeObserver;
      globalThis.ResizeObserver = MockResizeObserver;
      cleanups.push(() => {
        globalThis.ResizeObserver = origRO;
      });

      const app = mount(() => (
        <Menu
          mode="horizontal"
          disabledOverflow
          items={[
            { key: "a", label: "Item A" },
            { key: "b", label: "Item B" },
            { key: "c", label: "Item C" },
          ]}
        />
      ));
      const ul = app.container.querySelector<HTMLUListElement>("ul.s-menu-horizontal")!;
      Object.defineProperty(ul, "clientWidth", { value: 120, configurable: true });
      trigger(ul, 120, 46);
      flush();
      expect(ul.querySelector(".s-menu-overflowed-submenu")).toBeNull();
      expect(ul.querySelectorAll(":scope > .s-menu-item").length).toBe(3);
    });

    it("shows right-placed Tooltip on hover in inlineCollapsed mode and respects tooltip={false}", () => {
      vi.useFakeTimers();
      const [collapsed] = createSignal(true);
      const app = mount(() => (
        <div>
          <Menu
            mode="inline"
            inlineCollapsed={collapsed()}
            items={[
              { key: "1", label: "Dashboard" },
              { key: "2", label: "Settings" },
            ]}
          />
          <Menu
            mode="inline"
            inlineCollapsed
            tooltip={false}
            items={[{ key: "3", label: "NoTip" }]}
          />
        </div>
      ));

      const menus = app.container.querySelectorAll(".s-menu");
      const firstWrap = menus[0].querySelector<HTMLElement>(".s-menu-item-tooltip-wrap")!;
      const firstLi = menus[0].querySelector<HTMLElement>(".s-menu-item")!;
      expect(firstWrap).toBeTruthy();
      expect(firstLi.getAttribute("title")).toBe("Dashboard");

      firstWrap.dispatchEvent(new MouseEvent("mouseenter", { bubbles: false }));
      vi.advanceTimersByTime(150);
      flush();
      const tip = document.body.querySelector<HTMLElement>(".s-tooltip.s-popup-placed-right")!;
      expect(tip).toBeTruthy();
      expect(tip.textContent).toBe("Dashboard");

      // tooltip={false} disables Tooltip wrapper and native title
      expect(menus[1].querySelector(".s-menu-item-tooltip-wrap")).toBeNull();
      expect(menus[1].querySelector(".s-menu-item")?.getAttribute("title")).toBeNull();
    });

    it("wraps declarative Menu.Item with Tooltip when inlineCollapsed is active", () => {
      const app = mount(() => (
        <Menu mode="inline" inlineCollapsed>
          <Menu.Item key="home">Home Page</Menu.Item>
        </Menu>
      ));
      expect(app.container.querySelector(".s-menu-item-tooltip-wrap")).toBeTruthy();
    });
  });

  describe("Steps type='navigation' equal width & height", () => {
    it("uses equal flex basis (1 1 0%) and absolute arrow so steps share width without squishing", () => {
      const less = readSrc("src/steps/style/index.less");
      expect(less).toMatch(
        /&-type-navigation\s*\{[\s\S]*?\.@\{prefix\}-steps-item\s*\{[\s\S]*?flex:\s*1 1 0%;/
      );
      expect(less).toMatch(/steps-nav-arrow\s*\{[\s\S]*?position:\s*absolute;/);

      const app = mount(() => (
        <Steps
          type="navigation"
          size="small"
          current={0}
          items={[
            {
              title: "Step 1",
              subTitle: "00:00:05",
              status: "finish",
              content: "This is a description.",
            },
            {
              title: "Step 2",
              subTitle: "00:01:02",
              status: "process",
              content: "This is a description.",
            },
            { title: "Step 3", status: "wait", content: "This is a description." },
          ]}
        />
      ));
      expect(app.container.querySelectorAll(".s-steps-item").length).toBe(3);
      expect(app.container.querySelectorAll(".s-steps-nav-arrow").length).toBe(2);
    });
  });

  describe("Anchor basic demo navbar overlap fix", () => {
    it("disables sticky affix on Basic, Horizontal, and targetOffset Anchor demos", () => {
      const demoSrc = readSrc("site/demos/components/anchor.tsx");
      // Verify basic, horizontal, and targetOffset demos do not render sticky .s-anchor-affix
      expect(demoSrc).not.toMatch(/id:\s*"basic"[\s\S]*?<Anchor\s+getContainer=/);
      expect(demoSrc).toMatch(
        /id:\s*"basic"[\s\S]*?affix=\{false\}[\s\S]*?showInkInFixed[\s\S]*?getContainer=/
      );
      expect(demoSrc).toMatch(/id:\s*"horizontal"[\s\S]*?affix=\{false\}/);
      expect(demoSrc).toMatch(/id:\s*"targetOffset"[\s\S]*?affix=\{false\}/);

      const app = mount(() => (
        <Anchor
          affix={false}
          showInkInFixed
          items={[
            { key: "1", href: "#p1", title: "Part 1" },
            { key: "2", href: "#p2", title: "Part 2" },
          ]}
        />
      ));
      expect(app.container.querySelector(".s-anchor-affix")).toBeNull();
      expect(app.container.querySelector(".s-anchor-ink")).toBeTruthy();
    });
  });
});
