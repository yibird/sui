import fs from "node:fs";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { render } from "@solidjs/web";
import { flush } from "solid-js";
import { Calendar, Card, Carousel, ConfigProvider, QRCode, Statistic, Tree } from "@sui";

const COMPONENTS_DIR = path.resolve(import.meta.dirname, "../src");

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

function readLess(relPath: string): string {
  return fs.readFileSync(path.join(COMPONENTS_DIR, relPath), "utf8").replace(/@\{prefix\}/g, "s");
}

afterEach(() => {
  while (cleanups.length) cleanups.pop()?.();
});

describe("W2-3 Data Display Parity Fixes", () => {
  describe("Calendar", () => {
    it("uses default-size (32px) header controls in fullscreen mode and small (24px) in card mode", () => {
      const full = mount(() => <Calendar fullscreen defaultValue="2026-06-15" />);
      const fullSelects = full.container.querySelectorAll(".s-select");
      expect(fullSelects.length).toBe(2);
      fullSelects.forEach((el) => {
        expect(el.classList.contains("s-select-middle")).toBe(true);
        expect(el.classList.contains("s-select-small")).toBe(false);
      });
      const fullRadioBtns = full.container.querySelectorAll(".s-radio-button-wrapper");
      expect(fullRadioBtns.length).toBe(2);
      fullRadioBtns.forEach((el) => {
        expect(el.classList.contains("s-radio-button-wrapper-small")).toBe(false);
      });
      full.destroy();

      // Even under ConfigProvider componentSize="small", fullscreen calendar stays default height
      const fullUnderSmall = mount(() => (
        <ConfigProvider componentSize="small">
          <Calendar fullscreen defaultValue="2026-06-15" />
        </ConfigProvider>
      ));
      fullUnderSmall.container.querySelectorAll(".s-select").forEach((el) => {
        expect(el.classList.contains("s-select-middle")).toBe(true);
        expect(el.classList.contains("s-select-small")).toBe(false);
      });
      fullUnderSmall.destroy();

      const mini = mount(() => <Calendar fullscreen={false} defaultValue="2026-06-15" />);
      const miniSelects = mini.container.querySelectorAll(".s-select");
      expect(miniSelects.length).toBe(2);
      miniSelects.forEach((el) => {
        expect(el.classList.contains("s-select-small")).toBe(true);
      });
      const miniRadioBtns = mini.container.querySelectorAll(".s-radio-button-wrapper");
      expect(miniRadioBtns.length).toBe(2);
      miniRadioBtns.forEach((el) => {
        expect(el.classList.contains("s-radio-button-wrapper-small")).toBe(true);
      });
    });

    it("matches antdv-next header padding (56px full) and mini card height math (321px)", () => {
      const less = readLess("calendar/style/index.less");
      expect(less).toMatch(/&-full\s*\{[\s\S]*?\.s-calendar-header\s*\{[^}]*padding:\s*12px 0;/);
      expect(less).toMatch(/&-mini\s*\{[^}]*padding:\s*0;[^}]*box-sizing:\s*border-box;/);
      expect(less).toMatch(/\.s-calendar-header\s*\{[^}]*padding:\s*12px;/);
      expect(less).toMatch(
        /\.s-calendar-body\s*\{[^}]*padding:\s*9px 12px;[^}]*border-top:\s*1px solid var\(--s-color-split\);/
      );
      expect(less).toMatch(/\.s-calendar-content th\s*\{[^}]*height:\s*36px;[^}]*padding:\s*0;/);
      expect(less).toMatch(
        /\.s-calendar-content td\s*\{[^}]*padding:\s*8px 0;[^}]*height:\s*40px;/
      );
      expect(less).toMatch(/\.s-calendar-month-cell\s*\{[^}]*height:\s*54px;/);
    });
  });

  describe("Card", () => {
    it("aligns head height (56px), tabbed head spacing (~97.14px), and action item height (~48.75px)", () => {
      const less = readLess("card/style/index.less");
      expect(less).toMatch(/&-head\s*\{[^}]*min-height:\s*56px;[^}]*box-sizing:\s*border-box;/);
      expect(less).toMatch(/&-title\s*\{[^}]*padding:\s*15px 0;/);
      expect(less).toMatch(
        /&-with-tabs\s*\{[\s\S]*?\.s-card-head-title\s*\{[^}]*padding:\s*16px 0 0;/
      );
      expect(less).toMatch(/&-with-tabs\s*\{[\s\S]*?\.s-card-extra\s*\{[^}]*padding-top:\s*16px;/);
      expect(less).toMatch(
        /&-tab-item\s*\{[^}]*padding:\s*16px 0;[^}]*font-size:\s*var\(--s-font-size-lg\);[^}]*line-height:\s*var\(--s-line-height\);/
      );
      expect(less).toMatch(
        /&-action-item\s*\{[^}]*min-height:\s*24px;[^}]*margin:\s*12px 0;[^}]*line-height:\s*var\(--s-line-height\);/
      );

      // Existing class names preserved for tabs
      const { container } = mount(() => (
        <Card
          title="Tabbed Card"
          extra="More"
          tabList={[
            { key: "a", label: "Tab A" },
            { key: "b", label: "Tab B" },
          ]}
          actions={[<span>Edit</span>, <span>Share</span>]}
        >
          Body
        </Card>
      ));
      expect(container.querySelector(".s-card-head-with-tabs")).toBeTruthy();
      expect(container.querySelector(".s-card-tabs")).toBeTruthy();
      expect(container.querySelectorAll(".s-card-tab-item").length).toBe(2);
      expect(container.querySelectorAll(".s-card-actions .s-card-action-item").length).toBe(2);
    });
  });

  describe("Carousel", () => {
    it("uses 16x16 arrow buttons and 8px dot spacing via margin-inline: 4px", () => {
      const less = readLess("carousel/style/index.less");
      expect(less).toMatch(/&-arrow\s*\{[^}]*width:\s*16px;[^}]*height:\s*16px;/);
      expect(less).toMatch(/&-dots\s*\{[^}]*gap:\s*0;/);
      expect(less).toMatch(/&-dot\s*\{[^}]*margin-inline:\s*4px;/);
      expect(less).toMatch(
        /&-vertical\s*\{[\s\S]*?\.s-carousel-dot\s*\{[^}]*margin-inline:\s*0;[^}]*margin-block:\s*4px;/
      );

      const { container } = mount(() => (
        <Carousel arrows>
          <div>Slide 1</div>
          <div>Slide 2</div>
        </Carousel>
      ));
      expect(container.querySelectorAll(".s-carousel-arrow").length).toBe(2);
      expect(container.querySelectorAll(".s-carousel-dots .s-carousel-dot").length).toBe(2);
    });
  });

  describe("QRCode", () => {
    it("sizes bordered container to exact size x size with box-sizing: border-box and inner canvas/svg = size - 26", () => {
      const less = readLess("qr-code/style/index.less");
      expect(less).toMatch(/\.s-qrcode\s*\{[^}]*box-sizing:\s*border-box;/);
      expect(less).toMatch(/&-borderless\s*\{[^}]*padding:\s*0;/);
      expect(less).toMatch(/&-canvas\s*\{[^}]*max-width:\s*100%;[^}]*max-height:\s*100%;/);
      expect(less).toMatch(/&-svg\s*\{[^}]*max-width:\s*100%;[^}]*max-height:\s*100%;/);

      const borderedCanvas = mount(() => <QRCode value="https://example.com" />);
      const root = borderedCanvas.container.querySelector<HTMLElement>(".s-qrcode")!;
      expect(root.classList.contains("s-qrcode-border")).toBe(true);
      expect(root.style.width).toBe("160px");
      expect(root.style.height).toBe("160px");
      const canvas = root.querySelector<HTMLCanvasElement>("canvas.s-qrcode-canvas")!;
      expect(canvas.style.width).toBe("134px");
      expect(canvas.style.height).toBe("134px");
      borderedCanvas.destroy();

      const borderedSvg = mount(() => <QRCode type="svg" value="https://example.com" size={200} />);
      const svgRoot = borderedSvg.container.querySelector<HTMLElement>(".s-qrcode")!;
      expect(svgRoot.style.width).toBe("200px");
      expect(svgRoot.style.height).toBe("200px");
      const svg = svgRoot.querySelector<SVGSVGElement>("svg.s-qrcode-svg")!;
      expect(svg.getAttribute("width")).toBe("174");
      expect(svg.getAttribute("height")).toBe("174");
      borderedSvg.destroy();

      const borderless = mount(() => (
        <QRCode value="https://example.com" size={180} bordered={false} />
      ));
      const blRoot = borderless.container.querySelector<HTMLElement>(".s-qrcode")!;
      expect(blRoot.style.width).toBe("180px");
      expect(blRoot.style.height).toBe("180px");
      const blCanvas = blRoot.querySelector<HTMLCanvasElement>("canvas.s-qrcode-canvas")!;
      expect(blCanvas.style.width).toBe("180px");
      expect(blCanvas.style.height).toBe("180px");
    });
  });

  describe("Statistic", () => {
    it("sets content line-height to var(--s-line-height) (1.5714285714 -> ~37.71px at 24px)", () => {
      const less = readLess("statistic/style/index.less");
      expect(less).toMatch(
        /&-content\s*\{[^}]*font-size:\s*24px;[^}]*line-height:\s*var\(--s-line-height\);/
      );

      const { container } = mount(() => <Statistic title="Active Users" value={112893} />);
      expect(container.querySelector(".s-statistic-content")?.textContent).toBe("112,893");
    });
  });

  describe("Tree", () => {
    it("uses 24px treenode box height with 4px margin-bottom (28px vertical pitch) and aligned show-line connectors", () => {
      const less = readLess("tree/style/index.less");
      expect(less).toMatch(
        /\.s-tree-treenode\s*\{[^}]*min-height:\s*24px;[^}]*margin-bottom:\s*4px;/
      );
      expect(less).not.toMatch(/\.s-tree-treenode\s*\{[^}]*padding-block:\s*2px;/);
      expect(less).toMatch(/\.s-tree-indent-unit::before\s*\{[^}]*top:\s*0;[^}]*bottom:\s*-4px;/);
      expect(less).toMatch(/\.s-tree-indent-unit-end::before\s*\{[^}]*height:\s*13px;/);
      expect(less).toMatch(/&-has-children::after\s*\{[^}]*top:\s*19px;[^}]*bottom:\s*-4px;/);
      expect(less).toMatch(
        /\.s-tree-directory\s*\{[\s\S]*?\.s-tree-treenode\s*\{[^}]*padding:\s*0 6px;/
      );

      const { container } = mount(() => (
        <Tree
          showLine
          defaultExpandAll
          treeData={[
            {
              key: "p",
              title: "Parent",
              children: [{ key: "c", title: "Child" }],
            },
          ]}
        />
      ));
      expect(container.querySelectorAll(".s-tree-treenode").length).toBe(2);
    });
  });
});
