import fs from "node:fs";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { render } from "@solidjs/web";
import { flush } from "solid-js";
import {
  AutoComplete,
  Calendar,
  Carousel,
  ColorPicker,
  Empty,
  FloatButton,
  Image,
  Mentions,
  QRCode,
  Result,
  Statistic,
  Tour,
} from "@sui";

const ROOT_DIR = path.resolve(import.meta.dirname, "..");

function readLess(relPath: string): string {
  return fs.readFileSync(path.join(ROOT_DIR, relPath), "utf8").replace(/@\{prefix\}/g, "s");
}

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
});

describe("r10 Antdv Next v1.8.7 parity across 12 components", () => {
  it("Calendar aligns full-mode cell hover, date-value line-height/selected color, and 86px content height", () => {
    const less = readLess("src/calendar/style/index.less");
    expect(less).toMatch(
      /&-full\s*\{[\s\S]*?\.s-calendar-date\s*\{[\s\S]*?transition:\s*background-color 0\.3s;/
    );
    expect(less).toMatch(
      /\.s-calendar-date-value\s*\{\s*line-height:\s*24px;\s*transition:\s*color 0\.3s;/s
    );
    expect(less).toMatch(
      /\.s-calendar-cell-selected \.s-calendar-date-value\s*\{\s*color:\s*var\(--s-primary\);/s
    );
    expect(less).toMatch(
      /\.s-calendar-date-content\s*\{[^}]*height:\s*86px;[^}]*margin-top:\s*0;/s
    );
    expect(less).toContain("background: var(--s-color-fill-tertiary);");

    const { container } = mount(() => <Calendar />);
    expect(container.querySelector(".s-calendar-full")).toBeTruthy();
  });

  it("Carousel aligns arrow opacity/disabled/transition and 3px radius 0.2 opacity dots", () => {
    const less = readLess("src/carousel/style/index.less");
    expect(less).toMatch(
      /&-arrow\s*\{[\s\S]*?opacity:\s*0\.4;[\s\S]*?transition:\s*opacity 0\.3s;/
    );
    expect(less).toMatch(/&:disabled\s*\{\s*opacity:\s*0;\s*cursor:\s*not-allowed;/s);
    expect(less).toMatch(
      /&-dot\s*\{[\s\S]*?>\s*button\s*\{[\s\S]*?border-radius:\s*3px;[\s\S]*?opacity:\s*0\.2;/
    );

    const { container } = mount(() => (
      <Carousel arrows>
        <div>Slide 1</div>
        <div>Slide 2</div>
      </Carousel>
    ));
    expect(container.querySelector(".s-carousel-dots")).toBeTruthy();
  });

  it("Image aligns 0.3 mask, 42px controls at 12px offset, 100px toolbar, 18px icons, and 4px blur", () => {
    const less = readLess("src/image/style/index.less");
    expect(less).toMatch(
      /\.s-image-mask\s*\{[\s\S]*?background:\s*rgba\(0, 0, 0, 0\.3\);[\s\S]*?transition:\s*opacity 0\.3s;/
    );
    expect(less).toMatch(
      /\.s-image-preview-close\s*\{[\s\S]*?top:\s*12px;[\s\S]*?inset-inline-end:\s*12px;[\s\S]*?width:\s*42px;[\s\S]*?height:\s*42px;[\s\S]*?font-size:\s*18px;[\s\S]*?background:\s*rgba\(0, 0, 0, 0\.1\);/
    );
    expect(less).toMatch(
      /\.s-image-preview-toolbar\s*\{[\s\S]*?gap:\s*12px;[\s\S]*?padding:\s*0 24px;[\s\S]*?background:\s*rgba\(0, 0, 0, 0\.1\);[\s\S]*?border-radius:\s*100px;/
    );
    expect(less).toMatch(
      /\.s-image-preview-action\s*\{[\s\S]*?width:\s*42px;[\s\S]*?height:\s*42px;/
    );
    expect(less).toMatch(
      /\.s-image-preview-mask-blur\s*\{[\s\S]*?backdrop-filter:\s*blur\(var\(--s-mask-blur,\s*4px\)\);/s
    );

    const { container } = mount(() => <Image src="data:image/gif;base64,R0lGODlhAQABAAAAACw=" />);
    expect(container.querySelector(".s-image")).toBeTruthy();
  });

  it("Statistic aligns header padding-bottom and tertiary title color", () => {
    const less = readLess("src/statistic/style/index.less");
    expect(less).toMatch(/&-header\s*\{\s*padding-bottom:\s*4px;/s);
    expect(less).toMatch(/&-title\s*\{\s*color:\s*var\(--s-color-text-tertiary\);/s);

    const { container } = mount(() => <Statistic title="Total" value={42} />);
    expect(container.querySelector(".s-statistic-header")).toBeTruthy();
  });

  it("ColorPicker aligns trigger padding/radii, block inset shadows, 258px borderless panel, 160px sat area, 12px thumb, and 24px swatches", () => {
    const less = readLess("src/color-picker/style/index.less");
    expect(less).toMatch(
      /&-small\s*\{[\s\S]*?padding:\s*3px;[\s\S]*?border-radius:\s*var\(--s-radius-sm\);/
    );
    expect(less).toMatch(
      /&-large\s*\{[\s\S]*?padding:\s*3px;[\s\S]*?border-radius:\s*var\(--s-radius-lg\);/
    );
    expect(less).toContain("box-shadow: inset 0 0 1px 0 rgba(0, 0, 0, 0.25);");
    expect(less).toMatch(/\.s-color-picker-panel\s*\{[\s\S]*?width:\s*258px;[\s\S]*?border:\s*0;/);
    expect(less).toMatch(/\.s-color-picker-sat-area\s*\{[\s\S]*?height:\s*160px;/);
    expect(less).toMatch(/\.s-color-picker-slider-track\s*\{[\s\S]*?border-radius:\s*4px;/);
    expect(less).toMatch(
      /\.s-color-picker-slider-thumb\s*\{[\s\S]*?width:\s*12px;[\s\S]*?height:\s*12px;/
    );
    expect(less).toMatch(
      /\.s-color-picker-swatch\s*\{[\s\S]*?width:\s*24px;[\s\S]*?height:\s*24px;/
    );
    expect(less).toContain("border: 1px solid var(--s-color-bg-elevated-border);");

    const { container } = mount(() => <ColorPicker defaultValue="#1677ff" />);
    expect(container.querySelector(".s-color-picker-trigger")).toBeTruthy();
  });

  it("Mentions aligns size radii, underlined bg, borderless outline, status hover/suffix, and dropdown tokens", () => {
    const less = readLess("src/mentions/style/index.less");
    expect(less).toMatch(/&-small\s*\{\s*border-radius:\s*var\(--s-radius-sm\);/s);
    expect(less).toMatch(/&-large\s*\{\s*border-radius:\s*var\(--s-radius-lg\);/s);
    expect(less).toMatch(/&-variant-underlined\s*\{[\s\S]*?background:\s*transparent;/s);
    expect(less).toContain("outline: 1px solid var(--s-primary);");
    expect(less).toContain("background: var(--s-error-bg-hover);");
    expect(less).toMatch(
      /\.s-mentions-dropdown\s*\{[\s\S]*?min-width:\s*100px;[\s\S]*?max-height:\s*250px;[\s\S]*?border:\s*1px solid var\(--s-color-bg-elevated-border\);/
    );
    expect(less).toMatch(
      /\.s-mentions-menu-item\s*\{[\s\S]*?border-radius:\s*var\(--s-radius\);[\s\S]*?transition:\s*background-color 0\.3s ease;/
    );
    expect(less).toContain("border: 1px solid var(--s-color-bg-elevated-border);");

    const { container } = mount(() => (
      <Mentions placeholder="@" options={[{ value: "a", label: "A" }]} />
    ));
    expect(container.querySelector(".s-mentions")).toBeTruthy();
  });

  it("AutoComplete aligns borderless light dropdown, 0.3s item transition, tertiary hover, and selected hover", () => {
    const less = readLess("src/auto-complete/style/index.less");
    expect(less).toMatch(
      /\.s-auto-complete-dropdown\s*\{[\s\S]*?border:\s*1px solid var\(--s-color-bg-elevated-border\);/
    );
    expect(less).toMatch(
      /\.s-auto-complete-item\s*\{[\s\S]*?transition:\s*background-color 0\.3s ease;/
    );
    expect(less).toContain("background: var(--s-color-fill-tertiary);");
    expect(less).toContain("background: var(--s-primary-bg-hover);");
    expect(less).toContain("border: 1px solid var(--s-color-bg-elevated-border);");

    const { container } = mount(() => <AutoComplete options={[{ value: "one" }]} />);
    expect(container.querySelector(".s-auto-complete")).toBeTruthy();
  });

  it("QRCode aligns borderless transparent border/radius 0 and 96% mask overlay", () => {
    const less = readLess("src/qr-code/style/index.less");
    expect(less).toMatch(
      /&-borderless\s*\{\s*border-color:\s*transparent;\s*border-radius:\s*0;\s*padding:\s*0;/s
    );
    expect(less).toContain("color-mix(in srgb, var(--s-color-bg-container) 96%, transparent)");

    const { container } = mount(() => <QRCode value="https://example.com" bordered={false} />);
    expect(container.querySelector(".s-qrcode-borderless")).toBeTruthy();
  });

  it("Result removes border-radius on body/content box", () => {
    const less = readLess("src/result/style/index.less");
    const bodyMatch = less.match(/&-body,\s*&-content\s*\{[^}]*\}/s);
    expect(bodyMatch?.[0]).toBeTruthy();
    expect(bodyMatch?.[0]).not.toContain("border-radius");

    const { container } = mount(() => <Result status="info" title="Info" />);
    expect(container.querySelector(".s-result-info")).toBeTruthy();
  });

  it("Empty aligns simple/normal description color to tertiary", () => {
    const less = readLess("src/empty/style/index.less");
    expect(less).toMatch(
      /&-simple,\s*&-normal\s*\{[\s\S]*?color:\s*var\(--s-color-text-tertiary\);[\s\S]*?\.s-empty-description\s*\{\s*color:\s*var\(--s-color-text-tertiary\);/s
    );

    const { container } = mount(() => <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} />);
    expect(container.querySelector(".s-empty-normal")).toBeTruthy();
  });

  it("Tour aligns borderless tertiary shadow panel, primary radius/button/indicator colors, and close transitions", () => {
    const less = readLess("src/tour/style/index.less");
    expect(less).toMatch(
      /\.s-tour-panel\s*\{[\s\S]*?border:\s*1px solid var\(--s-color-bg-elevated-border\);[\s\S]*?var\(--s-shadow-tertiary\)/
    );
    expect(less).toMatch(/&-primary\s*\{[\s\S]*?border-radius:\s*var\(--s-radius-lg\);/);
    expect(less).toContain("background: rgb(240, 240, 240);");
    expect(less).toContain("background: rgba(255, 255, 255, 0.15);");
    expect(less).toContain("transition:\n    color 0.2s,\n    background-color 0.2s;");
    expect(less).toContain("var(--s-color-bg-elevated-border)");

    const { container } = mount(() => <Tour open={false} steps={[{ title: "Step" }]} />);
    expect(container).toBeTruthy();
  });

  it("FloatButton aligns standalone outlined hover/active, progress ring remaining track, 2px gap, and sm description", () => {
    const less = readLess("src/float-button/style/index.less");
    expect(less).toMatch(
      /&:not\(&-primary\):not\(&-in-group\)\s*\{[\s\S]*?border:\s*1px solid var\(--s-color-border\);[\s\S]*?border-color:\s*var\(--s-primary-hover\);/
    );
    expect(less).toContain("var(--s-color-border-secondary) 0");
    expect(less).toMatch(/&-content\s*\{[\s\S]*?gap:\s*2px;/);
    expect(less).toMatch(/&-description\s*\{\s*font-size:\s*var\(--s-font-size-sm\);/s);

    const { container } = mount(() => <FloatButton description="Help" />);
    expect(container.querySelector(".s-float-btn")).toBeTruthy();
  });
});
