import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { render } from "@solidjs/web";
import { createSignal, flush } from "solid-js";
import {
  ConfigProvider,
  Dropdown,
  Menu,
  Pagination,
  Popover,
  Tooltip,
  Tour,
  type SubMenuType,
} from "@sui";
import { Popup, type PopupPlacement } from "../src/_internal/Popup";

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

function makeRect(left: number, top: number, width: number, height: number): DOMRect {
  return {
    x: left,
    y: top,
    left,
    top,
    right: left + width,
    bottom: top + height,
    width,
    height,
    toJSON: () => ({}),
  } as DOMRect;
}

function advanceFrames(ms = 60) {
  vi.advanceTimersByTime(ms);
  flush();
}

async function flushExit(ms = 200) {
  vi.advanceTimersByTime(ms);
  await Promise.resolve();
  await Promise.resolve();
  flush();
}

const origInnerWidth = window.innerWidth;
const origInnerHeight = window.innerHeight;

function setViewport(width: number, height: number) {
  Object.defineProperty(window, "innerWidth", { value: width, configurable: true });
  Object.defineProperty(window, "innerHeight", { value: height, configurable: true });
}

describe("Ant Design 6 Overlays & Navigation parity", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    setViewport(1024, 768);
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
    setViewport(origInnerWidth, origInnerHeight);
    document.body.innerHTML = "";
  });

  describe("Popup", () => {
    it("sets exact width and min-width when matchTriggerWidth={true} or numeric", () => {
      vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(function (
        this: HTMLElement
      ) {
        if (this.classList.contains("s-popup-trigger-wrap")) {
          return makeRect(100, 100, 220, 32);
        }
        if (this.classList.contains("s-popup")) {
          return makeRect(0, 0, 120, 80);
        }
        return makeRect(0, 0, 0, 0);
      });

      const appTrue = mount(() => (
        <Popup open matchTriggerWidth={true} overlay={() => <div>Content</div>}>
          <button type="button">Trigger</button>
        </Popup>
      ));
      advanceFrames();
      const overlayTrue = document.body.querySelector<HTMLElement>(".s-popup")!;
      expect(overlayTrue.style.width).toBe("220px");
      expect(overlayTrue.style.minWidth).toBe("220px");
      appTrue.dispose();

      const appNum = mount(() => (
        <Popup open matchTriggerWidth={300} overlay={() => <div>Content</div>}>
          <button type="button">Trigger</button>
        </Popup>
      ));
      advanceFrames();
      const overlayNum = document.body.querySelector<HTMLElement>(".s-popup")!;
      expect(overlayNum.style.width).toBe("300px");
      expect(overlayNum.style.minWidth).toBe("300px");
      appNum.dispose();
    });

    it('sets min-width only when matchTriggerWidth="min"', () => {
      vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(function (
        this: HTMLElement
      ) {
        if (this.classList.contains("s-popup-trigger-wrap")) {
          return makeRect(120, 120, 240, 36);
        }
        if (this.classList.contains("s-popup")) {
          return makeRect(0, 0, 110, 60);
        }
        return makeRect(0, 0, 0, 0);
      });

      const app = mount(() => (
        <Popup open matchTriggerWidth="min" overlay={() => <div>Min content</div>}>
          <button type="button">Wide Trigger</button>
        </Popup>
      ));
      advanceFrames();
      const overlay = document.body.querySelector<HTMLElement>(".s-popup")!;
      expect(overlay.style.minWidth).toBe("240px");
      expect(overlay.style.width).toBe("");
      app.dispose();
    });

    it('adds .s-popup-no-bridge for trigger="click" (and omits it for hover)', () => {
      const appClick = mount(() => (
        <Popup open trigger="click" overlay={() => <div>Click overlay</div>}>
          <button type="button">Click</button>
        </Popup>
      ));
      expect(document.body.querySelector(".s-popup")?.classList.contains("s-popup-no-bridge")).toBe(
        true
      );
      appClick.dispose();

      const appHover = mount(() => (
        <Popup open trigger="hover" overlay={() => <div>Hover overlay</div>}>
          <button type="button">Hover</button>
        </Popup>
      ));
      expect(document.body.querySelector(".s-popup")?.classList.contains("s-popup-no-bridge")).toBe(
        false
      );
      appHover.dispose();
    });

    it("dismisses on Escape keydown", async () => {
      const onOpenChange = vi.fn();
      const app = mount(() => (
        <Popup
          trigger="click"
          onOpenChange={onOpenChange}
          overlay={() => <div class="esc-body">Overlay</div>}
        >
          <button type="button" class="esc-trigger">
            Open
          </button>
        </Popup>
      ));
      (app.container.querySelector(".esc-trigger") as HTMLButtonElement).click();
      flush();
      advanceFrames();
      const overlay = document.body.querySelector<HTMLElement>(".s-popup")!;
      expect(onOpenChange).toHaveBeenLastCalledWith(true);
      expect(overlay.hasAttribute("data-closing")).toBe(false);

      document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
      flush();
      expect(onOpenChange).toHaveBeenLastCalledWith(false);
      expect(overlay.hasAttribute("data-closing")).toBe(true);

      await flushExit(200);
      expect(overlay.hasAttribute("hidden")).toBe(true);
      app.dispose();
    });

    it("dismisses on pointerdown outside but stays open for pointerdown inside", () => {
      const onOpenChange = vi.fn();
      const app = mount(() => (
        <div>
          <button type="button" class="outside-btn">
            Outside
          </button>
          <Popup
            trigger="click"
            onOpenChange={onOpenChange}
            overlay={() => <div class="inside-body">Inside</div>}
          >
            <button type="button" class="pop-trigger">
              Open
            </button>
          </Popup>
        </div>
      ));

      (app.container.querySelector(".pop-trigger") as HTMLButtonElement).click();
      flush();
      expect(onOpenChange).toHaveBeenCalledTimes(1);
      expect(onOpenChange).toHaveBeenLastCalledWith(true);

      const inside = document.body.querySelector(".inside-body")!;
      inside.dispatchEvent(new Event("pointerdown", { bubbles: true }));
      flush();
      expect(onOpenChange).toHaveBeenCalledTimes(1);

      const outside = app.container.querySelector(".outside-btn")!;
      outside.dispatchEvent(new Event("pointerdown", { bubbles: true }));
      flush();
      expect(onOpenChange).toHaveBeenCalledTimes(2);
      expect(onOpenChange).toHaveBeenLastCalledWith(false);
      app.dispose();
    });

    it("hides popup with visibility: hidden when trigger scrolls offscreen and restores on return", () => {
      let triggerRect = makeRect(100, 120, 120, 32);
      vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(function (
        this: HTMLElement
      ) {
        if (this.classList.contains("s-popup-trigger-wrap")) return triggerRect;
        if (this.classList.contains("s-popup")) return makeRect(0, 0, 140, 80);
        return makeRect(0, 0, 0, 0);
      });

      const app = mount(() => (
        <Popup open trigger="click" overlay={() => <div>Scrollable</div>}>
          <button type="button">Anchor</button>
        </Popup>
      ));
      advanceFrames();
      const overlay = document.body.querySelector<HTMLElement>(".s-popup")!;
      expect(overlay.style.visibility).toBe("");
      expect(overlay.classList.contains("s-popup-open")).toBe(true);

      triggerRect = makeRect(100, -100, 120, 32);
      window.dispatchEvent(new Event("scroll"));
      flush();
      expect(overlay.style.visibility).toBe("hidden");
      expect(overlay.style.pointerEvents).toBe("none");
      expect(overlay.classList.contains("s-popup-open")).toBe(false);

      triggerRect = makeRect(100, 200, 120, 32);
      window.dispatchEvent(new Event("scroll"));
      advanceFrames();
      flush();
      expect(overlay.style.visibility).toBe("");
      expect(overlay.style.pointerEvents).toBe("");
      expect(overlay.classList.contains("s-popup-open")).toBe(true);
      app.dispose();
    });
  });

  describe("Tooltip", () => {
    it("uses dark foreground rgba(0, 0, 0, 0.88) for the yellow preset", () => {
      const app = mount(() => (
        <Tooltip title="Yellow tip" color="yellow" open>
          <button type="button">Yellow</button>
        </Tooltip>
      ));
      const root = document.body.querySelector<HTMLElement>(".s-tooltip")!;
      const inner = document.body.querySelector<HTMLElement>(".s-tooltip-inner")!;
      expect(root.style.getPropertyValue("--s-tooltip-bg")).toBe("#fadb14");
      expect(root.style.getPropertyValue("--s-tooltip-fg")).toBe("rgba(0, 0, 0, 0.88)");
      expect(inner.style.color).toBe("rgba(0, 0, 0, 0.88)");
      app.dispose();

      const appBlue = mount(() => (
        <Tooltip title="Blue tip" color="blue" open>
          <button type="button">Blue</button>
        </Tooltip>
      ));
      const blueRoot = document.body.querySelector<HTMLElement>(".s-tooltip")!;
      expect(blueRoot.style.getPropertyValue("--s-tooltip-fg")).toBe("#ffffff");
      appBlue.dispose();
    });

    it("dismisses click-triggered tooltip on outside mousedown and pointerdown, not inside", () => {
      const onOpenChangeMd = vi.fn();
      const appMd = mount(() => (
        <div>
          <span class="outside-md">Outside</span>
          <Tooltip title="Click tip" trigger="click" onOpenChange={onOpenChangeMd}>
            <button type="button" class="tt-trigger-md">
              Trigger
            </button>
          </Tooltip>
        </div>
      ));

      (appMd.container.querySelector(".tt-trigger-md") as HTMLButtonElement).click();
      flush();
      expect(onOpenChangeMd).toHaveBeenLastCalledWith(true);

      document.body
        .querySelector(".s-tooltip-inner")!
        .dispatchEvent(new MouseEvent("mousedown", { bubbles: true }));
      flush();
      expect(onOpenChangeMd).toHaveBeenCalledTimes(1);

      appMd.container
        .querySelector(".outside-md")!
        .dispatchEvent(new MouseEvent("mousedown", { bubbles: true }));
      flush();
      expect(onOpenChangeMd).toHaveBeenLastCalledWith(false);
      appMd.dispose();

      const onOpenChangePd = vi.fn();
      const appPd = mount(() => (
        <div>
          <span class="outside-pd">Outside</span>
          <Tooltip title="Pointer tip" trigger="click" onOpenChange={onOpenChangePd}>
            <button type="button" class="tt-trigger-pd">
              Trigger
            </button>
          </Tooltip>
        </div>
      ));

      (appPd.container.querySelector(".tt-trigger-pd") as HTMLButtonElement).click();
      flush();
      expect(onOpenChangePd).toHaveBeenLastCalledWith(true);

      appPd.container
        .querySelector(".outside-pd")!
        .dispatchEvent(new Event("pointerdown", { bubbles: true }));
      flush();
      expect(onOpenChangePd).toHaveBeenLastCalledWith(false);
      appPd.dispose();
    });

    it("prevents adjacent uncontrolled tooltips from staying open simultaneously", async () => {
      const onOpen1 = vi.fn();
      const onOpen2 = vi.fn();
      const app = mount(() => (
        <div>
          <Tooltip title="First tip" trigger="hover" mouseEnterDelay={0} onOpenChange={onOpen1}>
            <button type="button" class="tt-1">
              One
            </button>
          </Tooltip>
          <Tooltip title="Second tip" trigger="hover" mouseEnterDelay={0} onOpenChange={onOpen2}>
            <button type="button" class="tt-2">
              Two
            </button>
          </Tooltip>
        </div>
      ));

      const wraps = app.container.querySelectorAll<HTMLElement>(".s-popup-trigger-wrap");
      wraps[0].dispatchEvent(new MouseEvent("mouseenter", { bubbles: false }));
      flush();
      expect(onOpen1).toHaveBeenLastCalledWith(true);

      wraps[1].dispatchEvent(new MouseEvent("mouseenter", { bubbles: false }));
      flush();
      expect(onOpen1).toHaveBeenLastCalledWith(false);
      expect(onOpen2).toHaveBeenLastCalledWith(true);

      await flushExit(200);
      const visibleTips = Array.from(document.body.querySelectorAll<HTMLElement>(".s-tooltip"))
        .filter((el) => !el.hasAttribute("hidden"))
        .map((el) => el.textContent);
      expect(visibleTips).toEqual(["Second tip"]);
      app.dispose();
    });

    it('renders exactly one role="tooltip" and none inside .s-tooltip-inner', () => {
      const app = mount(() => (
        <Tooltip title="Single role" open>
          <button type="button">Target</button>
        </Tooltip>
      ));

      const tooltips = document.body.querySelectorAll('[role="tooltip"]');
      expect(tooltips.length).toBe(1);
      const inner = document.body.querySelector(".s-tooltip-inner")!;
      expect(inner.getAttribute("role")).toBeNull();
      expect(inner.querySelector('[role="tooltip"]')).toBeNull();

      const describedBy = app.container
        .querySelector("[aria-describedby]")
        ?.getAttribute("aria-describedby");
      expect(describedBy).toBeTruthy();
      expect(tooltips[0].id).toBe(describedBy);
      app.dispose();
    });
  });

  describe("Popover", () => {
    it('pins open on click with ["hover", "click"], ignores hover-leave, and fires onOpenChange once per transition', () => {
      const onOpenChange = vi.fn();
      const app = mount(() => (
        <div>
          <button type="button" class="pop-outside">
            Outside
          </button>
          <Popover
            trigger={["hover", "click"]}
            title="Pinned"
            content="Pinned body"
            mouseEnterDelay={0.05}
            mouseLeaveDelay={0.05}
            onOpenChange={onOpenChange}
          >
            <button type="button" class="pop-trigger">
              Hover or Click
            </button>
          </Popover>
        </div>
      ));

      const wrap = app.container.querySelector<HTMLElement>(".s-popup-trigger-wrap")!;
      const btn = app.container.querySelector<HTMLButtonElement>(".pop-trigger")!;

      // Hover opens
      wrap.dispatchEvent(new MouseEvent("mouseenter", { bubbles: false }));
      vi.advanceTimersByTime(100);
      flush();
      expect(onOpenChange.mock.calls).toEqual([[true]]);

      // Click pins while already hovered (no duplicate transition)
      btn.click();
      flush();
      expect(onOpenChange.mock.calls).toEqual([[true]]);

      // Hover leave does NOT close a click-pinned popover
      wrap.dispatchEvent(new MouseEvent("mouseleave", { bubbles: false }));
      vi.advanceTimersByTime(200);
      flush();
      expect(onOpenChange.mock.calls).toEqual([[true]]);
      const overlay = document.body.querySelector<HTMLElement>(".s-popover")!;
      expect(overlay.hasAttribute("data-closing")).toBe(false);
      expect(overlay.textContent).toContain("Pinned body");

      // Outside pointerdown dismisses once
      app.container
        .querySelector(".pop-outside")!
        .dispatchEvent(new Event("pointerdown", { bubbles: true }));
      flush();
      expect(onOpenChange.mock.calls).toEqual([[true], [false]]);
      app.dispose();
    });

    it('dismisses ["hover", "click"] popover on Escape and clicking trigger again', () => {
      const onOpenChange = vi.fn();
      const app = mount(() => (
        <Popover
          trigger={["hover", "click"]}
          title="Dismissable"
          content="Details"
          onOpenChange={onOpenChange}
        >
          <button type="button" class="pop-btn">
            Toggle
          </button>
        </Popover>
      ));

      const btn = app.container.querySelector<HTMLButtonElement>(".pop-btn")!;

      // Click open -> Escape close
      btn.click();
      flush();
      expect(onOpenChange.mock.calls).toEqual([[true]]);

      document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
      flush();
      expect(onOpenChange.mock.calls).toEqual([[true], [false]]);

      // Click open -> click trigger again closes
      btn.click();
      flush();
      expect(onOpenChange.mock.calls).toEqual([[true], [false], [true]]);

      btn.click();
      flush();
      expect(onOpenChange.mock.calls).toEqual([[true], [false], [true], [false]]);
      app.dispose();
    });

    it('closes on hover-leave when ["hover", "click"] popover was not pinned by click', () => {
      const onOpenChange = vi.fn();
      const app = mount(() => (
        <Popover
          trigger={["hover", "click"]}
          content="Hover only"
          mouseEnterDelay={0.05}
          mouseLeaveDelay={0.05}
          onOpenChange={onOpenChange}
        >
          <button type="button">Hover</button>
        </Popover>
      ));

      const wrap = app.container.querySelector<HTMLElement>(".s-popup-trigger-wrap")!;
      wrap.dispatchEvent(new MouseEvent("mouseenter", { bubbles: false }));
      vi.advanceTimersByTime(100);
      flush();
      expect(onOpenChange.mock.calls).toEqual([[true]]);

      wrap.dispatchEvent(new MouseEvent("mouseleave", { bubbles: false }));
      vi.advanceTimersByTime(100);
      flush();
      expect(onOpenChange.mock.calls).toEqual([[true], [false]]);
      app.dispose();
    });
  });

  describe("Tour", () => {
    it("centers panel and arrow on target rect after positioning frames", () => {
      const target = document.createElement("button");
      target.className = "tour-target";
      document.body.appendChild(target);

      vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(function (
        this: HTMLElement
      ) {
        if (this.classList.contains("tour-target")) return makeRect(300, 200, 100, 40);
        if (this.classList.contains("s-tour-panel")) return makeRect(0, 0, 300, 150);
        return makeRect(0, 0, 0, 0);
      });

      const app = mount(() => (
        <Tour
          open
          placement="bottom"
          steps={[{ title: "Anchored", description: "Centered on target", target: () => target }]}
        />
      ));
      advanceFrames(60);

      const panel = document.body.querySelector<HTMLElement>(".s-tour-panel")!;
      const arrow = document.body.querySelector<HTMLElement>(".s-tour-arrow")!;
      // target center x = 350, panel width = 300 -> translate3d(200px, 256px, 0)
      expect(panel.style.left).toBe("0px");
      expect(panel.style.top).toBe("0px");
      expect(panel.style.transform).toBe("translate3d(200px, 256px, 0)");
      expect(panel.classList.contains("s-tour-panel-bottom")).toBe(true);
      expect(panel.classList.contains("s-tour-panel-ready")).toBe(true);
      expect(panel.style.visibility).toBe("");
      // arrow left = targetCenter (350) - left (200) - 5 - borderOffset (1) = 144
      expect(arrow).toBeTruthy();
      expect(arrow.style.left).toBe("144px");

      app.dispose();
      target.remove();
    });

    it("supports arrow: false on steps and centered panel when target is null", () => {
      const target = document.createElement("div");
      target.className = "no-arrow-target";
      document.body.appendChild(target);

      const app = mount(() => (
        <Tour
          open
          steps={[
            { title: "No arrow", arrow: false, target: () => target },
            { title: "Centered", target: null },
          ]}
        />
      ));
      expect(document.body.querySelector(".s-tour-arrow")).toBeNull();

      document.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }));
      flush();
      const panel = document.body.querySelector<HTMLElement>(".s-tour-panel")!;
      expect(panel.style.top).toBe("0px");
      expect(panel.style.left).toBe("0px");
      expect(panel.style.transform).toMatch(/^translate3d\(\d+px, \d+px, 0\)$/);
      expect(document.body.querySelector(".s-tour-arrow")).toBeNull();

      app.dispose();
      target.remove();
    });

    it("renders non-modal mode when mask={false} and primary styling when type='primary'", () => {
      const app = mount(() => (
        <Tour
          open
          defaultCurrent={1}
          mask={false}
          type="primary"
          steps={[{ title: "Step 1" }, { title: "Step 2" }, { title: "Step 3" }]}
        />
      ));

      const dialog = document.body.querySelector<HTMLElement>('[role="dialog"]')!;
      expect(dialog.getAttribute("aria-modal")).toBeNull();
      expect(document.body.querySelector(".s-tour-mask")).toBeNull();

      const panel = document.body.querySelector<HTMLElement>(".s-tour-panel")!;
      expect(panel.classList.contains("s-tour-panel-primary")).toBe(true);

      const btns = Array.from(
        document.body.querySelectorAll<HTMLButtonElement>(".s-tour-buttons button")
      );
      expect(btns.length).toBe(2);
      // Previous button uses ghost style on primary tour
      expect(btns[0].classList.contains("s-btn-background-ghost")).toBe(true);
      // Next button uses default color/outlined variant on primary tour
      expect(btns[1].classList.contains("s-btn-color-default")).toBe(true);
      app.dispose();
    });

    it("supports keyboard ArrowRight, ArrowLeft, and Escape with accurate step index", () => {
      const onChange = vi.fn();
      const onClose = vi.fn();
      const app = mount(() => (
        <Tour
          open
          steps={[{ title: "One" }, { title: "Two" }, { title: "Three" }]}
          onChange={onChange}
          onClose={onClose}
        />
      ));

      // ArrowLeft at step 0 is ignored
      document.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowLeft", bubbles: true }));
      flush();
      expect(onChange).not.toHaveBeenCalled();

      document.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }));
      flush();
      expect(onChange).toHaveBeenLastCalledWith(1);
      expect(document.body.querySelector(".s-tour-title")?.textContent).toBe("Two");

      document.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }));
      flush();
      expect(onChange).toHaveBeenLastCalledWith(2);

      // ArrowRight at last step is ignored
      document.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }));
      flush();
      expect(onChange).toHaveBeenCalledTimes(2);

      document.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowLeft", bubbles: true }));
      flush();
      expect(onChange).toHaveBeenLastCalledWith(1);

      document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
      flush();
      expect(onClose).toHaveBeenCalledTimes(1);
      expect(onClose).toHaveBeenCalledWith(1);
      app.dispose();
    });

    it("passes accurate step index to onClose on finish, close button, and mask click", () => {
      const onFinish = vi.fn();
      const onClose = vi.fn();
      const app = mount(() => (
        <Tour
          open
          defaultCurrent={1}
          steps={[{ title: "Start" }, { title: "End" }]}
          onFinish={onFinish}
          onClose={onClose}
        />
      ));

      const closeBtn = document.body.querySelector<HTMLButtonElement>(".s-tour-close")!;
      closeBtn.click();
      flush();
      expect(onClose).toHaveBeenLastCalledWith(1);

      const maskHit = document.body.querySelector<SVGRectElement>(".s-tour-mask-hit")!;
      maskHit.dispatchEvent(new MouseEvent("click", { bubbles: true }));
      flush();
      expect(onClose).toHaveBeenLastCalledWith(1);

      const finishBtns =
        document.body.querySelectorAll<HTMLButtonElement>(".s-tour-buttons button");
      finishBtns[finishBtns.length - 1].click();
      flush();
      expect(onFinish).toHaveBeenCalledTimes(1);
      expect(onClose).toHaveBeenLastCalledWith(1);
      app.dispose();
    });
  });

  describe("Dropdown", () => {
    it("accepts and applies all 12 placement values", () => {
      setViewport(1440, 900);
      vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(function (
        this: HTMLElement
      ) {
        if (this.classList.contains("s-popup-trigger-wrap")) return makeRect(600, 400, 120, 40);
        if (this.classList.contains("s-popup")) return makeRect(0, 0, 160, 120);
        return makeRect(0, 0, 0, 0);
      });

      const placements: PopupPlacement[] = [
        "top",
        "topLeft",
        "topRight",
        "bottom",
        "bottomLeft",
        "bottomRight",
        "left",
        "leftTop",
        "leftBottom",
        "right",
        "rightTop",
        "rightBottom",
      ];

      for (const placement of placements) {
        const app = mount(() => (
          <Dropdown open placement={placement} menu={{ items: [{ key: "1", label: placement }] }}>
            <button type="button">{placement}</button>
          </Dropdown>
        ));
        advanceFrames();
        const popup = document.body.querySelector<HTMLElement>(".s-popup")!;
        expect(popup.classList.contains(`s-popup-placed-${placement}`)).toBe(true);
        app.dispose();
      }
    });

    it("applies openClassName only while open", () => {
      const app = mount(() => (
        <Dropdown
          trigger="click"
          openClassName="dd-is-open"
          menu={{ items: [{ key: "1", label: "Action" }] }}
        >
          <button type="button" class="dd-btn">
            Menu
          </button>
        </Dropdown>
      ));

      const wrap = app.container.querySelector<HTMLElement>(".s-popup-trigger-wrap")!;
      expect(wrap.classList.contains("dd-is-open")).toBe(false);

      (app.container.querySelector(".dd-btn") as HTMLButtonElement).click();
      flush();
      expect(wrap.classList.contains("dd-is-open")).toBe(true);

      (app.container.querySelector(".dd-btn") as HTMLButtonElement).click();
      flush();
      expect(wrap.classList.contains("dd-is-open")).toBe(false);
      app.dispose();
    });

    it("respects mouseEnterDelay and mouseLeaveDelay", () => {
      const onOpenChange = vi.fn();
      const app = mount(() => (
        <Dropdown
          mouseEnterDelay={0.3}
          mouseLeaveDelay={0.2}
          onOpenChange={onOpenChange}
          menu={{ items: [{ key: "1", label: "Delayed" }] }}
        >
          <button type="button">Hover</button>
        </Dropdown>
      ));

      const wrap = app.container.querySelector<HTMLElement>(".s-popup-trigger-wrap")!;
      wrap.dispatchEvent(new MouseEvent("mouseenter", { bubbles: false }));
      vi.advanceTimersByTime(200);
      flush();
      expect(onOpenChange).not.toHaveBeenCalled();

      vi.advanceTimersByTime(120);
      flush();
      expect(onOpenChange).toHaveBeenLastCalledWith(true, { source: "trigger" });

      wrap.dispatchEvent(new MouseEvent("mouseleave", { bubbles: false }));
      vi.advanceTimersByTime(150);
      flush();
      expect(onOpenChange).toHaveBeenCalledTimes(1);

      vi.advanceTimersByTime(60);
      flush();
      expect(onOpenChange).toHaveBeenLastCalledWith(false, { source: "trigger" });
      app.dispose();
    });

    it("forwards classes.menu and classes.itemTitle to Menu (merging with menu.classes)", () => {
      const app = mount(() => (
        <Dropdown
          open
          classes={{
            root: "dd-root",
            menu: "dd-menu",
            item: "dd-item",
            itemTitle: "dd-item-title",
          }}
          menu={{
            classes: { root: "m-root", itemTitle: "m-item-title" },
            items: [{ key: "edit", label: "Edit" }],
          }}
        >
          <button type="button">Actions</button>
        </Dropdown>
      ));

      const popup = document.body.querySelector(".s-dropdown")!;
      expect(popup.classList.contains("dd-root")).toBe(true);

      const menuEl = document.body.querySelector(".s-dropdown-menu")!;
      expect(menuEl.classList.contains("dd-menu")).toBe(true);
      expect(menuEl.classList.contains("m-root")).toBe(true);

      const itemEl = menuEl.querySelector(".s-dropdown-menu-item")!;
      expect(itemEl.classList.contains("dd-item")).toBe(true);

      const titleEl = menuEl.querySelector(".s-dropdown-menu-title-content")!;
      expect(titleEl.classList.contains("dd-item-title")).toBe(true);
      expect(titleEl.classList.contains("m-item-title")).toBe(true);
      app.dispose();
    });

    it("Dropdown.Button forwards openClassName and semantic slots cleanly", () => {
      const app = mount(() => (
        <Dropdown.Button
          openClassName="ddb-open"
          classes={{
            root: "ddb-root",
            menu: "ddb-menu",
            item: "ddb-item",
            itemTitle: "ddb-title",
            itemIcon: "ddb-icon",
            itemContent: "ddb-content",
          }}
          menu={{ items: [{ key: "a", label: "Alpha", icon: <span>*</span> }] }}
        >
          Save
        </Dropdown.Button>
      ));

      const compact = app.container.querySelector(".s-dropdown-button")!;
      expect(compact.classList.contains("ddb-root")).toBe(true);

      const moreBtn = app.container.querySelectorAll<HTMLButtonElement>("button")[1];
      const wrap = moreBtn.closest(".s-popup-trigger-wrap")!;
      expect(wrap.classList.contains("ddb-open")).toBe(false);

      moreBtn.click();
      flush();
      expect(wrap.classList.contains("ddb-open")).toBe(true);

      const overlay = document.body.querySelector(".s-dropdown")!;
      // root slot belongs on Dropdown.Button wrapper, not forwarded to popup overlay
      expect(overlay.classList.contains("ddb-root")).toBe(false);

      const menuEl = document.body.querySelector(".s-dropdown-menu")!;
      expect(menuEl.classList.contains("ddb-menu")).toBe(true);
      expect(menuEl.querySelector(".s-dropdown-menu-item")?.classList.contains("ddb-item")).toBe(
        true
      );
      expect(
        menuEl.querySelector(".s-dropdown-menu-item-icon")?.classList.contains("ddb-icon")
      ).toBe(true);
      const titleEl = menuEl.querySelector(".s-dropdown-menu-title-content")!;
      expect(titleEl.classList.contains("ddb-title")).toBe(true);
      expect(titleEl.classList.contains("ddb-content")).toBe(true);
      app.dispose();
    });
  });

  describe("Menu", () => {
    it("renders ${prefix}-submenu-danger for SubMenuType.danger across default and custom prefixCls", () => {
      const dangerSub: SubMenuType = {
        key: "danger-sub",
        label: "Danger Zone",
        danger: true,
        children: [{ key: "del", label: "Delete" }],
      };

      const appDefault = mount(() => <Menu mode="inline" items={[dangerSub]} />);
      expect(appDefault.container.querySelector(".s-menu-submenu-danger")).toBeTruthy();
      appDefault.dispose();

      const appCustom = mount(() => (
        <ConfigProvider prefixCls="my">
          <Menu mode="vertical" items={[dangerSub]} />
        </ConfigProvider>
      ));
      expect(appCustom.container.querySelector(".my-menu-submenu-danger")).toBeTruthy();
      appCustom.dispose();
    });

    it('supports per-SubMenu theme="light" inside a theme="dark" Menu', () => {
      const appPopup = mount(() => (
        <Menu
          mode="vertical"
          theme="dark"
          openKeys={["sub1"]}
          items={[
            {
              key: "sub1",
              label: "Light Sub",
              theme: "light",
              children: [{ key: "c1", label: "Light Item" }],
            },
          ]}
        />
      ));
      expect(appPopup.container.querySelector(".s-menu")?.classList.contains("s-menu-dark")).toBe(
        true
      );
      const popupList = document.body.querySelector(".s-menu-popup")!;
      expect(popupList.classList.contains("s-menu-light")).toBe(true);
      expect(popupList.classList.contains("s-menu-dark")).toBe(false);
      appPopup.dispose();

      const appInline = mount(() => (
        <Menu mode="inline" theme="dark" defaultOpenKeys={["sub1"]}>
          <Menu.SubMenu key="sub1" title="Light Inline" theme="light">
            <Menu.Item key="c1">Child</Menu.Item>
          </Menu.SubMenu>
        </Menu>
      ));
      const subList = appInline.container.querySelector(".s-menu-sub")!;
      expect(subList.classList.contains("s-menu-light")).toBe(true);
      appInline.dispose();
    });

    it("applies rootClass to floating SubMenu popup and declarative Menu.SubMenu", () => {
      const appPopup = mount(() => (
        <Menu
          mode="vertical"
          openKeys={["sub1"]}
          items={[
            {
              key: "sub1",
              label: "Sub",
              rootClass: "custom-sub-root",
              children: [{ key: "c1", label: "Child" }],
            },
          ]}
        />
      ));
      expect(document.body.querySelector(".s-popup.custom-sub-root")).toBeTruthy();
      appPopup.dispose();

      const appDecl = mount(() => (
        <Menu mode="inline">
          <Menu.SubMenu key="sub1" title="Decl Sub" rootClass="decl-sub-root">
            <Menu.Item key="c1">Child</Menu.Item>
          </Menu.SubMenu>
        </Menu>
      ));
      expect(appDecl.container.querySelector(".s-menu-submenu.decl-sub-root")).toBeTruthy();
      appDecl.dispose();
    });

    it("passes node and info to SubMenuType.popupRender", () => {
      const popupRender = vi.fn((node, info) => (
        <div class="custom-popup-shell" data-key={info.keys.join("/")}>
          <div class="popup-header">Header</div>
          {node}
        </div>
      ));

      const subItem: SubMenuType = {
        key: "tools",
        label: "Tools",
        popupRender,
        children: [{ key: "t1", label: "Tool 1" }],
      };

      const app = mount(() => <Menu mode="vertical" openKeys={["tools"]} items={[subItem]} />);
      const shell = document.body.querySelector(".custom-popup-shell")!;
      expect(shell).toBeTruthy();
      expect(shell.getAttribute("data-key")).toBe("tools");
      expect(shell.querySelector(".popup-header")?.textContent).toBe("Header");
      expect(shell.querySelector(".s-menu-popup")).toBeTruthy();
      expect(popupRender).toHaveBeenCalledWith(
        expect.anything(),
        expect.objectContaining({ item: subItem, keys: ["tools"] })
      );
      app.dispose();
    });

    it("closes open inline submenus on inlineCollapsed and restores them when expanded", () => {
      const [collapsed, setCollapsed] = createSignal(false);
      const onOpenChange = vi.fn();
      const app = mount(() => (
        <Menu
          mode="inline"
          inlineCollapsed={collapsed()}
          defaultOpenKeys={["sub1"]}
          onOpenChange={onOpenChange}
          items={[
            { key: "home", label: "Home" },
            {
              key: "sub1",
              label: "Section",
              children: [{ key: "c1", label: "Child" }],
            },
          ]}
        />
      ));

      const root = app.container.querySelector(".s-menu")!;
      expect(root.classList.contains("s-menu-inline-collapsed")).toBe(false);
      expect(app.container.querySelector(".s-menu-sub-motion-open")).toBeTruthy();

      setCollapsed(true);
      flush();
      expect(root.classList.contains("s-menu-inline-collapsed")).toBe(true);
      expect(onOpenChange).toHaveBeenLastCalledWith([]);
      // Native title omitted when collapsed Tooltip wrapper is active (prevents double tooltip)
      expect(
        app.container.querySelector('[data-menu-key="home"]')?.getAttribute("title")
      ).toBeNull();

      setCollapsed(false);
      flush();
      expect(root.classList.contains("s-menu-inline-collapsed")).toBe(false);
      expect(onOpenChange).toHaveBeenLastCalledWith(["sub1"]);
      expect(app.container.querySelector(".s-menu-sub-motion-open")).toBeTruthy();
      app.dispose();
    });

    it("supports horizontal active selection and keyboard ArrowLeft/ArrowRight/Home/End/Enter", () => {
      const origOffsetParent = Object.getOwnPropertyDescriptor(
        HTMLElement.prototype,
        "offsetParent"
      );
      Object.defineProperty(HTMLElement.prototype, "offsetParent", {
        get() {
          return document.body;
        },
        configurable: true,
      });

      try {
        const onSelect = vi.fn();
        const app = mount(() => (
          <Menu
            mode="horizontal"
            defaultSelectedKeys={["a"]}
            onSelect={onSelect}
            items={[
              { key: "a", label: "Alpha" },
              { key: "b", label: "Beta", disabled: true },
              { key: "c", label: "Gamma" },
              { key: "d", label: "Delta" },
            ]}
          />
        ));

        const root = app.container.querySelector<HTMLElement>(".s-menu")!;
        expect(root.classList.contains("s-menu-horizontal")).toBe(true);

        const itemA = app.container.querySelector<HTMLElement>('[data-menu-key="a"]')!;
        const itemC = app.container.querySelector<HTMLElement>('[data-menu-key="c"]')!;
        const itemD = app.container.querySelector<HTMLElement>('[data-menu-key="d"]')!;
        expect(itemA.classList.contains("s-menu-item-selected")).toBe(true);
        expect(itemA.getAttribute("aria-current")).toBe("page");

        itemA.focus();
        itemA.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }));
        expect(document.activeElement).toBe(itemC);

        itemC.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }));
        expect(document.activeElement).toBe(itemD);

        itemD.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }));
        expect(document.activeElement).toBe(itemA);

        itemA.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowLeft", bubbles: true }));
        expect(document.activeElement).toBe(itemD);

        itemD.dispatchEvent(new KeyboardEvent("keydown", { key: "Home", bubbles: true }));
        expect(document.activeElement).toBe(itemA);

        itemA.dispatchEvent(new KeyboardEvent("keydown", { key: "End", bubbles: true }));
        expect(document.activeElement).toBe(itemD);

        itemD.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
        flush();
        expect(onSelect).toHaveBeenCalledWith(expect.objectContaining({ key: "d" }));
        expect(itemA.classList.contains("s-menu-item-selected")).toBe(false);
        expect(itemA.getAttribute("aria-current")).toBeNull();
        expect(itemD.classList.contains("s-menu-item-selected")).toBe(true);
        expect(itemD.getAttribute("aria-current")).toBe("page");
        app.dispose();
      } finally {
        if (origOffsetParent) {
          Object.defineProperty(HTMLElement.prototype, "offsetParent", origOffsetParent);
        } else {
          delete (HTMLElement.prototype as { offsetParent?: unknown }).offsetParent;
        }
      }
    });
  });

  describe("Pagination", () => {
    it('maps size="small" | "default" | "medium" | "large" to expected classes', () => {
      const cases: Array<{
        size: "small" | "default" | "medium" | "large";
        small: boolean;
        large: boolean;
      }> = [
        { size: "small", small: true, large: false },
        { size: "default", small: false, large: false },
        { size: "medium", small: false, large: false },
        { size: "large", small: false, large: true },
      ];

      for (const c of cases) {
        const app = mount(() => <Pagination total={50} size={c.size} />);
        const root = app.container.querySelector(".s-pagination")!;
        expect(root.classList.contains("s-pagination-small")).toBe(c.small);
        expect(root.classList.contains("s-pagination-large")).toBe(c.large);
        app.dispose();
      }
    });

    it("honors totalBoundaryShowSizeChanger (default 50 and custom)", () => {
      const app50 = mount(() => <Pagination total={50} />);
      expect(app50.container.querySelector(".s-pagination-options-size-changer")).toBeNull();
      app50.dispose();

      const app51 = mount(() => <Pagination total={51} />);
      expect(app51.container.querySelector(".s-pagination-options-size-changer")).toBeTruthy();
      app51.dispose();

      const appCustomHide = mount(() => (
        <Pagination total={20} totalBoundaryShowSizeChanger={20} />
      ));
      expect(
        appCustomHide.container.querySelector(".s-pagination-options-size-changer")
      ).toBeNull();
      appCustomHide.dispose();

      const appCustomShow = mount(() => (
        <Pagination total={21} totalBoundaryShowSizeChanger={20} />
      ));
      expect(
        appCustomShow.container.querySelector(".s-pagination-options-size-changer")
      ).toBeTruthy();
      appCustomShow.dispose();
    });

    it("renders readonly input in simple={{ readOnly: true }} and ignores Enter", () => {
      const onChange = vi.fn();
      const appRo = mount(() => (
        <Pagination total={50} defaultCurrent={1} simple={{ readOnly: true }} onChange={onChange} />
      ));
      expect(appRo.container.querySelector(".s-pagination-simple")).toBeTruthy();
      const roInput = appRo.container.querySelector<HTMLInputElement>(
        ".s-pagination-simple-pager input"
      )!;
      expect(roInput.readOnly).toBe(true);
      roInput.value = "3";
      roInput.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
      flush();
      expect(onChange).not.toHaveBeenCalled();
      appRo.dispose();

      const appEdit = mount(() => (
        <Pagination total={50} defaultCurrent={1} simple onChange={onChange} />
      ));
      const editInput = appEdit.container.querySelector<HTMLInputElement>(
        ".s-pagination-simple-pager input"
      )!;
      expect(editInput.readOnly).toBe(false);
      editInput.value = "3";
      editInput.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
      flush();
      expect(onChange).toHaveBeenCalledWith(3, 10);
      appEdit.dispose();
    });

    it("supports showQuickJumper={{ goButton }} and only commits via button (not blur)", () => {
      const onChange = vi.fn();
      const app = mount(() => (
        <Pagination
          total={100}
          defaultCurrent={1}
          showQuickJumper={{ goButton: <button type="button">Go!</button> }}
          onChange={onChange}
        />
      ));

      const input = app.container.querySelector<HTMLInputElement>(
        ".s-pagination-options-quick-jumper input"
      )!;
      const goWrap = app.container.querySelector<HTMLElement>(
        ".s-pagination-options-quick-jumper-go"
      )!;
      expect(goWrap.textContent).toBe("Go!");

      input.value = "4";
      input.dispatchEvent(new Event("input", { bubbles: true }));
      input.dispatchEvent(new Event("blur"));
      flush();
      expect(onChange).not.toHaveBeenCalled();

      goWrap.click();
      flush();
      expect(onChange).toHaveBeenCalledWith(4, 10);
      app.dispose();
    });

    it("closes showSizeChanger Select popup on Escape", () => {
      const app = mount(() => <Pagination total={100} showSizeChanger />);
      const combobox = app.container.querySelector<HTMLElement>(
        ".s-pagination-options-size-changer .s-select"
      )!;
      expect(combobox.getAttribute("aria-expanded")).toBe("false");

      combobox.click();
      flush();
      expect(combobox.getAttribute("aria-expanded")).toBe("true");
      expect(document.body.querySelector(".s-pagination-size-changer-popup")).toBeTruthy();

      document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
      flush();
      expect(combobox.getAttribute("aria-expanded")).toBe("false");
      app.dispose();
    });
  });
});
