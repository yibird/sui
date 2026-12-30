import fs from "node:fs";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { render } from "@solidjs/web";
import { flush } from "solid-js";
import {
  Breadcrumb,
  Button,
  Card,
  Collapse,
  Descriptions,
  Input,
  InputNumber,
  Pagination,
  Slider,
  Steps,
  Switch,
  Timeline,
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

describe("r8 Antdv Next v1.8.7 parity across 12 components", () => {
  it("Input aligns underlined bg, borderless focus-visible, status hover/suffix, and count sizing", () => {
    const less = readLess("src/input/style/index.less");
    expect(less).toMatch(/&-variant-underlined\s*\{[^}]*background:\s*transparent;/s);
    expect(less).toMatch(
      /&-variant-borderless\s*\{[\s\S]*?outline:\s*1px solid var\(--s-primary\);/
    );
    expect(less).toContain("background: var(--s-error-bg-hover);");
    expect(less).toContain("background: var(--s-warning-bg-hover);");
    expect(less).toMatch(/\.s-input-show-count-suffix\s*\{[^}]*font-size:\s*inherit;/s);
    expect(less).toMatch(/\.s-input-textarea-count\s*\{[^}]*inset-inline-end:\s*0;/s);
    expect(less).toContain("bottom: calc(var(--s-font-size) * var(--s-line-height) * -1);");

    const { container } = mount(() => <Input variant="underlined" showCount maxLength={10} />);
    expect(container.querySelector(".s-input-variant-underlined")).toBeTruthy();
  });

  it("InputNumber aligns underlined bg, borderless outline, filled handler bg, and divider tokens", () => {
    const less = readLess("src/input-number/style/index.less");
    expect(less).toMatch(/&-variant-underlined\s*\{[^}]*background:\s*transparent;/s);
    expect(less).toMatch(
      /&-variant-borderless\s*\{[\s\S]*?outline:\s*1px solid var\(--s-primary\);/
    );
    expect(less).toMatch(
      /&-variant-filled\s*\{[\s\S]*?\.s-input-number-handler-wrap\s*\{[^}]*background:\s*var\(--s-color-fill-tertiary\);/s
    );
    expect(less).toContain("border-inline-start-color: var(--s-color-border);");
    expect(less).toContain("border-top: 1px solid var(--s-color-border);");
    expect(less).toContain("flex-grow 0.2s linear");
    expect(less).toContain("background: var(--s-error-bg-hover);");
    expect(less).toContain("background: var(--s-warning-bg-hover);");

    const { container } = mount(() => <InputNumber variant="underlined" defaultValue={3} />);
    expect(container.querySelector(".s-input-number-variant-underlined")).toBeTruthy();
  });

  it("Switch aligns active inner shift, small inner font size, and loading icon color", () => {
    const less = readLess("src/switch/style/index.less");
    expect(less).toMatch(
      /&:not\(\.s-switch-checked\)\s*\.s-switch-inner-unchecked\s*\{\s*transform:\s*translateX\(4px\);/s
    );
    expect(less).toMatch(/\.s-switch-inner-checked\s*\{\s*transform:\s*translateX\(-4px\);/s);
    expect(less).toContain("transform: translateX(calc(-100% - 26px));");
    expect(less).not.toMatch(/transition:[^;]*margin-inline-/);
    expect(less).not.toMatch(/margin-inline-(start|end)/);
    expect(less).toMatch(/&-small\s*\{[\s\S]*?\.s-switch-inner\s*\{[^}]*font-size:\s*12px;/s);
    expect(less).toMatch(/&-small\s*\{[\s\S]*?\.s-switch-loading-icon\s*\{\s*font-size:\s*9px;/s);
    expect(less).toMatch(
      /\.s-switch-loading-icon\s*\{[^}]*color:\s*var\(--s-color-text-secondary\);/s
    );

    const { container } = mount(() => <Switch size="small" loading />);
    expect(container.querySelector(".s-switch-small.s-switch-loading")).toBeTruthy();

    // Rapid toggling alternates aria-checked cleanly without inline width/margin growth
    const rapid = mount(() => <Switch checkedChildren="开启" unCheckedChildren="关闭" />);
    const btn = rapid.container.querySelector<HTMLButtonElement>('button[role="switch"]')!;
    for (let i = 1; i <= 10; i++) {
      btn.click();
      flush();
      expect(btn.getAttribute("aria-checked")).toBe(i % 2 === 1 ? "true" : "false");
    }
    expect(btn.style.width).toBe("");
    expect(btn.style.marginInlineStart).toBe("");
    expect(btn.style.marginInlineEnd).toBe("");
    const innerChecked = btn.querySelector<HTMLElement>(".s-switch-inner-checked")!;
    const innerUnchecked = btn.querySelector<HTMLElement>(".s-switch-inner-unchecked")!;
    expect(innerChecked.style.marginInlineStart).toBe("");
    expect(innerUnchecked.style.marginInlineStart).toBe("");
  });

  it("Slider aligns track colors, handle focus outline ring, and mark typography", () => {
    const less = readLess("src/slider/style/index.less");
    expect(less).toMatch(/\.s-slider-track\s*\{[^}]*background:\s*var\(--s-primary-border\);/s);
    expect(less).toMatch(
      /\.s-slider:hover:not\(\.s-slider-disabled\)\s*\.s-slider-track\s*\{\s*background:\s*var\(--s-primary-border-hover\);/s
    );
    expect(less).toContain(
      "outline: 6px solid color-mix(in srgb, var(--s-primary) 20%, transparent);"
    );
    expect(less).toMatch(
      /\.s-slider-mark\s*\{[^}]*top:\s*12px;[^}]*font-size:\s*var\(--s-font-size\);/s
    );
    expect(less).toMatch(/&-with-marks\s*\{\s*margin-bottom:\s*30px;/s);

    const { container } = mount(() => <Slider defaultValue={30} marks={{ 0: "0", 100: "100" }} />);
    expect(container.querySelector(".s-slider-mark")).toBeTruthy();
  });

  it("Button keeps 8px icon gap, exact round padding, filled danger hover, and text hover bg", () => {
    const less = readLess("src/button/style/index.less");
    expect(less).not.toContain("--s-btn-icon-gap: 6px;");
    expect(less).toMatch(/&-round\s*\{[^}]*padding-inline:\s*15px;/s);
    expect(less).toMatch(/&\.s-btn-small\s*\{[^}]*padding-inline:\s*7px;/s);
    expect(less).toContain("background: var(--s-error-bg-hover);");
    expect(less).toMatch(
      /&-variant-text\s*\{[\s\S]*?background:\s*var\(--s-color-fill-tertiary\);/
    );

    const { container } = mount(() => (
      <Button shape="round" size="small">
        Round
      </Button>
    ));
    expect(container.querySelector(".s-btn-round.s-btn-small")).toBeTruthy();
  });

  it("Steps aligns wait icon fill, horizontal rail spacing, vertical rhythm, and 0.3s transitions", () => {
    const less = readLess("src/steps/style/index.less");
    expect(less).toMatch(/&-icon\s*\{[^}]*background:\s*var\(--s-color-fill-tertiary\);/s);
    expect(less).toContain("margin-inline-start: 16px;");
    expect(less).toContain("min-height: 48px;");
    expect(less).toContain("column-gap: 16px;");
    expect(less).toContain("stroke-width: 2;");
    expect(less).toContain("stroke-dashoffset 0.3s ease-in-out;");

    const { container } = mount(() => (
      <Steps direction="vertical" current={0} items={[{ title: "First" }, { title: "Second" }]} />
    ));
    expect(container.querySelectorAll(".s-steps-item").length).toBe(2);
  });

  it("Pagination aligns item bg, active hover, large gap, options spacing, and quick jumper input", () => {
    const less = readLess("src/pagination/style/index.less");
    expect(less).toMatch(
      /\.s-pagination-item\s*\{\s*background:\s*var\(--s-color-bg-container\);/s
    );
    expect(less).toMatch(
      /\.s-pagination-item-active:hover:not\(:disabled\)\s*\{\s*border-color:\s*var\(--s-primary-hover\);\s*color:\s*var\(--s-primary-hover\);/s
    );
    expect(less).toMatch(/\.s-pagination-large\s*\{\s*gap:\s*12px;/s);
    expect(less).toMatch(/\.s-pagination-options\s*\{[^}]*margin-inline-start:\s*16px;/s);
    expect(less).toContain("margin-inline-start: 2px;");
    expect(less).toContain("padding: 0 11px;");

    const { container } = mount(() => <Pagination total={50} showQuickJumper />);
    expect(container.querySelector(".s-pagination-options-quick-jumper input")).toBeTruthy();
  });

  it("Breadcrumb uses borderless light dropdown with dark border and 12px caret", () => {
    const less = readLess("src/breadcrumb/style/index.less");
    expect(less).toMatch(/&-overlay-caret\s*\{[^}]*font-size:\s*12px;/s);
    expect(less).toMatch(
      /&-dropdown\s*\{[^}]*box-shadow:\s*0 0 0 1px var\(--s-color-bg-elevated-border\),\s*var\(--s-shadow-secondary\);/s
    );
    expect(less).not.toContain('[data-theme="dark"] .s-breadcrumb-dropdown');

    const { container } = mount(() => (
      <Breadcrumb items={[{ title: "Home" }, { title: "List" }]} />
    ));
    expect(container.querySelector(".s-breadcrumb")).toBeTruthy();
  });

  it("Card aligns borderless shadow, inner body padding, active tab weight, and grid hover shadow", () => {
    const less = readLess("src/card/style/index.less");
    expect(less).toMatch(/&-borderless\s*\{[^}]*box-shadow:\s*var\(--s-shadow-tertiary\);/s);
    expect(less).toMatch(/&-type-inner\s*\{[\s\S]*?\.s-card-body\s*\{\s*padding:\s*16px 24px;/s);
    expect(less).toMatch(/&-active\s*\{\s*color:\s*var\(--s-primary\);\s*font-weight:\s*400;/s);
    expect(less).toMatch(/&-hoverable:hover\s*\{[^}]*var\(--s-shadow-card-hover\);/s);

    const { container } = mount(() => (
      <Card variant="borderless" type="inner" title="Inner">
        Body
      </Card>
    ));
    expect(container.querySelector(".s-card-borderless.s-card-type-inner")).toBeTruthy();
  });

  it("Collapse aligns header flex-start, icon heights, ghost block padding, and motion timings", () => {
    const less = readLess("src/collapse/style/index.less");
    expect(less).toMatch(/&-header\s*\{[^}]*align-items:\s*flex-start;/s);
    expect(less).toMatch(/&-expand-icon\s*\{[^}]*height:\s*22px;/s);
    expect(less).toMatch(/>\s*\.s-collapse-expand-icon\s*\{\s*height:\s*24px;/s);
    expect(less).toContain("padding-block: 12px;");
    expect(less).toContain("transition: transform var(--s-motion-duration-slow, 0.3s) ease;");
    expect(less).toContain(
      "grid-template-rows 0.2s var(--s-motion-ease-in-out, cubic-bezier(0.645, 0.045, 0.355, 1))"
    );

    const { container } = mount(() => (
      <Collapse ghost items={[{ key: "1", label: "Panel", children: "Content" }]} />
    ));
    expect(container.querySelector(".s-collapse-ghost")).toBeTruthy();
  });

  it("Descriptions aligns unbordered fixed table layout, trailing padding reset, and bordered label color", () => {
    const less = readLess("src/descriptions/style/index.less");
    expect(less).toMatch(/\.s-descriptions-table\s*\{\s*table-layout:\s*fixed;/s);
    expect(less).toMatch(/\.s-descriptions-row:last-child\s*\{[\s\S]*?padding-bottom:\s*0;/s);
    expect(less).toContain("padding-inline-end: 0;");
    expect(less).toMatch(
      /&-bordered\s*\{[\s\S]*?\.s-descriptions-item-label\s*\{[^}]*color:\s*var\(--s-color-text-secondary\);/s
    );

    const { container } = mount(() => (
      <Descriptions bordered items={[{ key: "1", label: "Name", children: "Sui" }]} />
    ));
    expect(container.querySelector(".s-descriptions-bordered")).toBeTruthy();
  });

  it("Timeline aligns dot offset, 16px column gap, title-span rail calc, and dotted pending rail", () => {
    const less = readLess("src/timeline/style/index.less");
    expect(less).toMatch(/&-wrapper\s*\{[^}]*column-gap:\s*16px;/s);
    expect(less).toMatch(/&-icon\s*\{[^}]*margin-top:\s*6px;/s);
    expect(less).toContain("border-inline-start: 2px dotted var(--s-color-split);");
    expect(less).toContain("border-top: 2px dotted var(--s-color-split);");
    expect(less).toContain("calc(var(--s-timeline-title-span, 0px) + 16px + 7px)");
    expect(less).not.toContain("+ 12px + 7px");

    const { container } = mount(() => (
      <Timeline pending="Loading..." items={[{ children: "Step 1" }]} />
    ));
    expect(container.querySelector(".s-timeline-item-pending")).toBeTruthy();
  });
});
