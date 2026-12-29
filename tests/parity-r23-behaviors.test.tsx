import fs from "node:fs";
import path from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { render } from "@solidjs/web";
import { flush } from "solid-js";
import {
  Carousel,
  Cascader,
  Collapse,
  ColorPicker,
  ConfigProvider,
  Mentions,
  Slider,
  Splitter,
  Timeline,
  Transfer,
  TreeSelect,
} from "@sui";
import zhCN from "../src/locale/zh_CN";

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
  vi.restoreAllMocks();
});

describe("r23 Antdv Next v1.9.0 behavioral and visual UI parity fixes", () => {
  it("Cascader supports keyboard navigation (ArrowDown/Right/Left/Enter) and showSearch keyword highlight", () => {
    const onChange = vi.fn();
    const options = [
      {
        value: "zhejiang",
        label: "Zhejiang",
        children: [
          {
            value: "hangzhou",
            label: "Hangzhou",
            children: [{ value: "xihu", label: "West Lake" }],
          },
        ],
      },
      {
        value: "jiangsu",
        label: "Jiangsu",
        children: [{ value: "nanjing", label: "Nanjing" }],
      },
    ];

    const { container } = mount(() => (
      <Cascader options={options} showSearch onChange={onChange} />
    ));

    const combobox = container.querySelector<HTMLDivElement>('[role="combobox"]')!;
    // ArrowDown opens menu and focuses first root option (Zhejiang)
    combobox.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true }));
    flush();
    expect(document.body.querySelectorAll(".s-cascader-menu").length).toBe(2);

    // ArrowDown moves to Jiangsu
    combobox.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true }));
    flush();
    const activeItems = document.body.querySelectorAll(".s-cascader-menu-item-active");
    expect(activeItems[0]?.textContent).toContain("Jiangsu");

    // ArrowRight moves into Jiangsu -> Nanjing
    combobox.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }));
    flush();
    expect(document.body.querySelectorAll(".s-cascader-menu-item-active").length).toBe(2);

    // ArrowLeft steps back to Jiangsu
    combobox.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowLeft", bubbles: true }));
    flush();
    expect(document.body.querySelectorAll(".s-cascader-menu-item-active").length).toBe(1);

    // ArrowRight -> Enter selects ["jiangsu", "nanjing"]
    combobox.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }));
    flush();
    combobox.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
    flush();
    expect(onChange).toHaveBeenCalledWith(["jiangsu", "nanjing"], expect.any(Array));

    // showSearch highlights matched substring with .s-cascader-menu-item-keyword and supports Enter
    const input = container.querySelector<HTMLInputElement>("input.s-select-search-input")!;
    input.value = "West";
    input.dispatchEvent(new Event("input", { bubbles: true }));
    flush();
    const kw = document.body.querySelector(".s-cascader-menu-item-keyword");
    expect(kw?.textContent).toBe("West");
    input.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
    flush();
    expect(onChange).toHaveBeenLastCalledWith(["zhejiang", "hangzhou", "xihu"], expect.any(Array));
  });

  it("Slider omits track and leaves dots/marks inactive when included={false}", () => {
    const { container } = mount(() => (
      <Slider defaultValue={50} included={false} marks={{ 0: "0°C", 50: "50°C", 100: "100°C" }} />
    ));

    expect(container.querySelector(".s-slider-track")).toBeNull();
    expect(container.querySelectorAll(".s-slider-dot-active").length).toBe(0);
    expect(container.querySelectorAll(".s-slider-mark-text-active").length).toBe(0);
  });

  it("ColorPicker renders iconic clear swatch button and localized gradient mode labels", () => {
    mount(() => (
      <ConfigProvider locale={zhCN}>
        <ColorPicker defaultOpen allowClear mode={["single", "gradient"]} />
      </ConfigProvider>
    ));

    const clearBtn = document.body.querySelector<HTMLButtonElement>(
      'button.s-color-picker-clear[aria-label="Clear color"]'
    );
    expect(clearBtn).not.toBeNull();
    expect(clearBtn?.textContent).toBe("");

    const segLabels = Array.from(
      document.body.querySelectorAll(".s-color-picker-panel-header .s-segmented-item-label")
    ).map((el) => el.textContent);
    expect(segLabels).toEqual(["单色", "渐变色"]);
  });

  it("Transfer oneWay uses Trash icon and localized Chinese remove labels", () => {
    const { container } = mount(() => (
      <ConfigProvider locale={zhCN}>
        <Transfer
          dataSource={[
            { key: "1", title: "Item 1" },
            { key: "2", title: "Item 2" },
          ]}
          targetKeys={["1"]}
          oneWay
        />
      </ConfigProvider>
    ));

    const removeBtn = container.querySelector<HTMLButtonElement>(
      ".s-transfer-list-content-item-remove"
    );
    expect(removeBtn).not.toBeNull();
    expect(removeBtn?.getAttribute("aria-label")).toBe("删除");
    expect(removeBtn?.querySelector("svg")).not.toBeNull();
  });

  it("Collapse uses accessible role='button' in accordion mode and 12px default arrow icon", () => {
    const { container } = mount(() => (
      <Collapse
        accordion
        defaultActiveKey="1"
        items={[
          { key: "1", label: "Panel 1", children: "Body 1" },
          { key: "2", label: "Panel 2", children: "Body 2" },
        ]}
      />
    ));

    const headers = container.querySelectorAll(".s-collapse-header");
    expect(headers[0].getAttribute("role")).toBe("button");
    expect(headers[1].getAttribute("role")).toBe("button");
    const svg = headers[0].querySelector(".s-collapse-expand-icon svg");
    expect(svg?.getAttribute("width")).toBe("12");
  });

  it("Carousel vertical mode uses top/bottom arrows and ArrowUp/ArrowDown navigation", () => {
    const { container } = mount(() => (
      <Carousel arrows dotPlacement="end" speed={0}>
        <div>Slide A</div>
        <div>Slide B</div>
        <div>Slide C</div>
      </Carousel>
    ));

    const root = container.querySelector<HTMLDivElement>(".s-carousel")!;
    expect(root.classList.contains("s-carousel-vertical")).toBe(true);
    const slides = container.querySelectorAll(".s-carousel-slide");
    expect(slides[0].classList.contains("s-carousel-slide-active")).toBe(true);

    root.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true }));
    flush();
    expect(slides[1].classList.contains("s-carousel-slide-active")).toBe(true);

    root.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowUp", bubbles: true }));
    flush();
    expect(slides[0].classList.contains("s-carousel-slide-active")).toBe(true);

    const less = readLess("src/carousel/style/index.less");
    expect(less).toMatch(/&-vertical\s*\{[\s\S]*?>\s*\.s-carousel-prev\s*\{[\s\S]*?top:\s*8px;/);
    expect(less).toMatch(/&-vertical\s*\{[\s\S]*?>\s*\.s-carousel-next\s*\{[\s\S]*?bottom:\s*8px;/);
  });

  it("Timeline horizontal CSS supports end, alternate, and title layouts", () => {
    const { container } = mount(() => (
      <Timeline
        orientation="horizontal"
        mode="alternate"
        items={[
          { title: "2025", content: "Start" },
          { title: "2026", content: "Launch" },
        ]}
      />
    ));

    const root = container.querySelector(".s-timeline")!;
    expect(root.classList.contains("s-timeline-horizontal")).toBe(true);
    expect(root.classList.contains("s-timeline-mode-alternate")).toBe(true);

    const less = readLess("src/timeline/style/index.less");
    expect(less).toContain("&-horizontal&-mode-alternate");
    expect(less).toContain("flex-direction: column-reverse;");
  });

  it("Splitter disabled bar hides grip while keeping collapse button interactive", () => {
    const less = readLess("src/splitter/style/index.less");
    expect(less).toMatch(
      /&-disabled\s*\{[\s\S]*?>\s*\.s-splitter-bar-dragger\s*\{[\s\S]*?pointer-events:\s*none;/
    );
    expect(less).toMatch(/&-disabled\s*\{[\s\S]*?\.s-splitter-bar-grip\s*\{\s*display:\s*none;/s);

    const { container } = mount(() => (
      <Splitter style={{ width: "400px", height: "200px" }}>
        <Splitter.Panel defaultSize={200} resizable={false} collapsible>
          Left
        </Splitter.Panel>
        <Splitter.Panel defaultSize={200}>Right</Splitter.Panel>
      </Splitter>
    ));

    const bar = container.querySelector(".s-splitter-bar")!;
    expect(bar.classList.contains("s-splitter-bar-disabled")).toBe(true);
    const collapseBtn = bar.querySelector<HTMLButtonElement>(".s-splitter-bar-collapse-start");
    expect(collapseBtn).not.toBeNull();
  });

  it("TreeSelect keeps dimmed selected label while searching, shows Search suffix, and avoids double scroll", () => {
    const { container } = mount(() => (
      <TreeSelect
        open
        showSearch
        defaultValue="leaf-1"
        treeData={[{ value: "leaf-1", title: "Leaf One" }]}
      />
    ));

    const selItem = container.querySelector(".s-select-selection-item");
    expect(selItem?.textContent).toBe("Leaf One");
    expect(selItem?.classList.contains("s-select-selection-item-searching")).toBe(true);
    // Arrow should NOT rotate upside down when showing Search icon
    expect(container.querySelector(".s-select-arrow-open")).toBeNull();
    // Inner Tree list holder owns scrolling (height defaults to 256)
    const holder = document.body.querySelector<HTMLDivElement>(".s-tree-list-holder");
    expect(holder?.style.maxHeight).toBe("256px");
  });

  it("Mentions tracks focused class and single-line vertical alignment for clear button", () => {
    const { container } = mount(() => (
      <Mentions allowClear defaultValue="@alice" options={[{ value: "alice", label: "Alice" }]} />
    ));

    const root = container.querySelector(".s-mentions")!;
    const textarea = container.querySelector<HTMLTextAreaElement>("textarea")!;
    expect(root.classList.contains("s-mentions-single-line")).toBe(true);
    expect(root.classList.contains("s-mentions-focused")).toBe(false);

    textarea.dispatchEvent(new FocusEvent("focus", { bubbles: true }));
    flush();
    expect(root.classList.contains("s-mentions-focused")).toBe(true);

    textarea.dispatchEvent(new FocusEvent("blur", { bubbles: true }));
    flush();
    expect(root.classList.contains("s-mentions-focused")).toBe(false);
  });
});
