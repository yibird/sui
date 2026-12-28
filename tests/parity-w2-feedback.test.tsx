import fs from "node:fs";
import path from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { render } from "@solidjs/web";
import { flush } from "solid-js";
import { ConfigProvider, message, Progress, Result, Spin, Table, Watermark } from "@sui";

const cleanups: Array<() => void> = [];

function mount(fn: () => unknown) {
  const container = document.createElement("div");
  document.body.appendChild(container);
  const dispose = render(fn as never, container);
  flush();
  const destroy = () => {
    dispose();
    container.remove();
  };
  cleanups.push(destroy);
  return {
    container,
    dispose: () => {
      const idx = cleanups.indexOf(destroy);
      if (idx >= 0) cleanups.splice(idx, 1);
      destroy();
    },
  };
}

function readLess(rel: string): string {
  return fs.readFileSync(path.resolve(process.cwd(), "src", rel), "utf8");
}

afterEach(async () => {
  while (cleanups.length) {
    cleanups.pop()?.();
  }
  message.destroy();
  vi.restoreAllMocks();
  if (vi.isFakeTimers()) {
    vi.advanceTimersByTime(500);
    vi.useRealTimers();
  }
  await Promise.resolve();
  flush();
});

describe("W2-4 Feedback & Config parity fixes", () => {
  describe("Message useMessage Portal & z-index", () => {
    it("mounts useMessage toast container into document.body via Portal outside ancestor stacking context", () => {
      vi.useFakeTimers();
      const warnSpy = vi.spyOn(console, "error").mockImplementation(() => {});
      let api!: ReturnType<typeof message.useMessage>[0];

      function Demo() {
        const [msgApi, holder] = message.useMessage({ top: 72, maxCount: 3 });
        api = msgApi;
        return (
          <div class="trapped-parent" style={{ position: "relative", "z-index": 1 }}>
            {holder}
            <span>trigger</span>
          </div>
        );
      }

      const app = mount(() => <Demo />);
      api.info({
        key: "hook-sticky",
        content: "Closable toast",
        closable: true,
        duration: 0,
      });
      flush();

      // Must NOT be trapped inside .trapped-parent
      expect(app.container.querySelector(".s-message-container")).toBeNull();
      const portalContainer = document.body.querySelector(
        ".s-message-container"
      ) as HTMLElement | null;
      expect(portalContainer).not.toBeNull();
      expect(portalContainer?.parentElement).toBe(document.body);
      expect(portalContainer?.style.getPropertyValue("--s-message-top")).toBe("72px");
      expect(portalContainer?.textContent).toContain("Closable toast");

      const strictWarnings = warnSpy.mock.calls.filter((c) =>
        String(c[0]).includes("STRICT_READ_UNTRACKED")
      );
      expect(strictWarnings.length).toBe(0);
    });

    it("promotes message container to popover='manual' Top Layer via microtask on first open", async () => {
      const origDescriptor = Object.getOwnPropertyDescriptor(HTMLElement.prototype, "popover");
      const showPopoverMock = vi.fn();
      const origShowPopover = Object.getOwnPropertyDescriptor(HTMLElement.prototype, "showPopover");
      const origMatches = HTMLElement.prototype.matches;

      Object.defineProperty(HTMLElement.prototype, "popover", {
        configurable: true,
        writable: true,
        value: null,
      });
      Object.defineProperty(HTMLElement.prototype, "showPopover", {
        configurable: true,
        writable: true,
        value: showPopoverMock,
      });
      HTMLElement.prototype.matches = function (this: HTMLElement, sel: string) {
        if (sel === ":popover-open") return false;
        return origMatches.call(this, sel);
      } as typeof HTMLElement.prototype.matches;

      try {
        let api!: ReturnType<typeof message.useMessage>[0];
        function Demo() {
          const [msgApi, holder] = message.useMessage();
          api = msgApi;
          return <>{holder}</>;
        }
        mount(() => <Demo />);
        api.info({ content: "Top layer toast", duration: 0 });
        flush();
        await Promise.resolve();

        const container = document.body.querySelector(".s-message-container") as HTMLElement | null;
        expect(container).not.toBeNull();
        expect(container?.getAttribute("popover")).toBe("manual");
        expect(showPopoverMock).toHaveBeenCalled();
      } finally {
        HTMLElement.prototype.matches = origMatches;
        if (origDescriptor) Object.defineProperty(HTMLElement.prototype, "popover", origDescriptor);
        else delete (HTMLElement.prototype as { popover?: unknown }).popover;
        if (origShowPopover) {
          Object.defineProperty(HTMLElement.prototype, "showPopover", origShowPopover);
        } else {
          delete (HTMLElement.prototype as { showPopover?: unknown }).showPopover;
        }
      }
    });

    it("respects custom getContainer and ConfigProvider context through Portal", () => {
      vi.useFakeTimers();
      const warnSpy = vi.spyOn(console, "error").mockImplementation(() => {});
      const customTarget = document.createElement("div");
      customTarget.className = "custom-msg-mount";
      document.body.appendChild(customTarget);
      cleanups.push(() => customTarget.remove());

      let api!: ReturnType<typeof message.useMessage>[0];
      function Demo() {
        const [msgApi, holder] = message.useMessage({
          getContainer: () => customTarget,
        });
        api = msgApi;
        return <>{holder}</>;
      }

      mount(() => (
        <ConfigProvider prefixCls="cp" direction="rtl">
          <Demo />
        </ConfigProvider>
      ));

      api.success({ content: "Custom mount", duration: 0 });
      flush();

      const list = customTarget.querySelector(".cp-message-container.cp-message-rtl");
      expect(list).not.toBeNull();
      expect(list?.textContent).toContain("Custom mount");

      const strictWarnings = warnSpy.mock.calls.filter((c) =>
        String(c[0]).includes("STRICT_READ_UNTRACKED")
      );
      expect(strictWarnings.length).toBe(0);
    });

    it("defines z-index fallback var(--s-z-message, 2010) in message styles", () => {
      const less = readLess("message/style/index.less");
      expect(less).toContain("z-index: var(--s-z-message, 2010);");
    });
  });

  describe("Progress inner-percent height", () => {
    it("renders default inner-percent progress bar at 20px height", () => {
      const app = mount(() => (
        <div>
          <Progress percent={55} percentPosition={{ type: "inner", align: "center" }} />
          <Progress percent={8} percentPosition={{ type: "inner", align: "start" }} />
          <Progress percent={60} size={28} percentPosition={{ type: "inner", align: "end" }} />
          <Progress percent={50} />
        </div>
      ));

      const bars = app.container.querySelectorAll(".s-progress");
      expect((bars[0].querySelector(".s-progress-inner") as HTMLElement).style.height).toBe("20px");
      expect((bars[0].querySelector(".s-progress-bg-inner") as HTMLElement).style.height).toBe(
        "20px"
      );
      expect((bars[1].querySelector(".s-progress-inner") as HTMLElement).style.height).toBe("20px");
      // Explicit larger size is preserved
      expect((bars[2].querySelector(".s-progress-bg-inner") as HTMLElement).style.height).toBe(
        "28px"
      );
      // Outer progress stays 8px
      expect((bars[3].querySelector(".s-progress-bg") as HTMLElement).style.height).toBe("8px");
    });
  });

  describe("Result title & subtitle typography parity", () => {
    it("sets title line-height to 1.3333333333 (32px at 24px font-size) and subtitle to 1.5714285714 (22px)", () => {
      const less = readLess("result/style/index.less").replace(/\s+/g, " ");
      expect(less).toMatch(/&-title\s*\{[^}]*font-size:\s*24px;[^}]*line-height:\s*1\.3333333333;/);
      expect(less).toMatch(/&-title\s*\{[^}]*margin-block:\s*8px;/);
      expect(less).toMatch(
        /&-subtitle\s*\{[^}]*font-size:\s*14px;[^}]*line-height:\s*1\.5714285714;/
      );

      const app = mount(() => (
        <Result status="success" title="Done" subTitle="All tasks finished" />
      ));
      expect(app.container.querySelector(".s-result-title")?.textContent).toBe("Done");
      expect(app.container.querySelector(".s-result-subtitle")?.textContent).toBe(
        "All tasks finished"
      );
    });
  });

  describe("Watermark 2x2 staggered tile parity", () => {
    it("draws a 2x2 staggered canvas tile with 2*(width+gapX) width, default 0px 0px background-position, and z-index 9", () => {
      const translates: Array<[number, number]> = [];
      const fillTexts: string[] = [];
      let capturedWidth = 0;
      let capturedHeight = 0;

      const origWidthDesc = Object.getOwnPropertyDescriptor(HTMLCanvasElement.prototype, "width");
      const origHeightDesc = Object.getOwnPropertyDescriptor(HTMLCanvasElement.prototype, "height");

      vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockImplementation(function (
        this: HTMLCanvasElement
      ) {
        capturedWidth = this.width;
        capturedHeight = this.height;
        return {
          font: "",
          fillStyle: "",
          textAlign: "center",
          textBaseline: "middle",
          measureText: (txt: string) => ({ width: txt.length * 10 }),
          setTransform: () => {
            capturedWidth = this.width;
            capturedHeight = this.height;
          },
          translate: (x: number, y: number) => {
            translates.push([x, y]);
          },
          rotate: () => {},
          fillText: (txt: string) => {
            fillTexts.push(txt);
          },
          drawImage: () => {},
        } as unknown as CanvasRenderingContext2D;
      });
      vi.spyOn(HTMLCanvasElement.prototype, "toDataURL").mockReturnValue(
        "data:image/png;base64,staggered"
      );

      const dpr = window.devicePixelRatio || 1;
      const app = mount(() => (
        <Watermark content="sui" width={120} height={64} gap={[100, 100]}>
          <div style={{ height: "200px" }}>Protected</div>
        </Watermark>
      ));

      const layer = app.container.querySelector<HTMLElement>(".s-watermark-layer")!;
      // cellW = 120 + 100 = 220, tileW = 2 * 220 = 440
      // cellH = 64 + 100 = 164, tileH = 2 * 164 = 328
      expect(capturedWidth).toBe(440 * dpr);
      expect(capturedHeight).toBe(328 * dpr);
      expect(translates).toEqual([
        [110, 82],
        [330, 246],
      ]);
      expect(fillTexts).toEqual(["sui", "sui"]);
      expect(layer.style.backgroundSize).toBe("440px");
      expect(layer.style.backgroundPosition).toBe("0px 0px");
      expect(layer.style.zIndex).toBe("9");

      expect(origWidthDesc).toBeDefined();
      expect(origHeightDesc).toBeDefined();
    });

    it("computes relative background-position when explicit offset is supplied", () => {
      vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue({
        font: "",
        fillStyle: "",
        textAlign: "center",
        textBaseline: "middle",
        measureText: () => ({ width: 80 }),
        setTransform: () => {},
        translate: () => {},
        rotate: () => {},
        fillText: () => {},
        drawImage: () => {},
      } as unknown as CanvasRenderingContext2D);
      vi.spyOn(HTMLCanvasElement.prototype, "toDataURL").mockReturnValue(
        "data:image/png;base64,offset"
      );

      const app = mount(() => (
        <Watermark content="Draft" gap={[80, 40]} offset={[50, 30]} zIndex={15}>
          <div>Body</div>
        </Watermark>
      ));

      const layer = app.container.querySelector<HTMLElement>(".s-watermark-layer")!;
      // offset - gap/2 => [50 - 40, 30 - 20] = [10, 10]
      expect(layer.style.backgroundPosition).toBe("10px 10px");
      expect(layer.style.zIndex).toBe("15");
    });
  });

  describe("Spin classic 4-dot indicator", () => {
    it("renders 4-dot span.s-spin-dot with zero SVG for default Spin and Table loading", () => {
      const app = mount(() => (
        <div>
          <Spin />
          <Table
            loading
            rowKey="key"
            dataSource={[{ key: "1", name: "Alice" }]}
            columns={[{ title: "Name", dataIndex: "name", key: "name" }]}
          />
        </div>
      ));

      const spinDots = app.container.querySelectorAll(".s-spin .s-spin-dot.s-spin-dot-spin");
      expect(spinDots.length).toBe(2);
      spinDots.forEach((dot) => {
        expect(dot.tagName).toBe("SPAN");
        expect(dot.querySelectorAll("i.s-spin-dot-item").length).toBe(4);
        expect(dot.querySelector("svg")).toBeNull();
      });

      const motionLess = readLess("style/motion.less");
      expect(motionLess).toContain("@keyframes s-ant-spin-rotate");
      expect(motionLess).toContain("@keyframes s-ant-spin-move");
    });
  });
});
