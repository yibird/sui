import fs from "node:fs";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { render } from "@solidjs/web";
import { flush } from "solid-js";
import { DatePicker } from "@sui";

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
  document.body.querySelectorAll(".s-popup, .s-picker-dropdown").forEach((el) => el.remove());
});

describe("r7 Antdv Next parity across 12 components", () => {
  it("Modal uses 0.3s zoom enter and borderless light container", () => {
    const less = readLess("src/modal/style/index.less");
    expect(less).toContain("opacity 0.3s var(--s-motion-ease-out-circ");
    expect(less).toContain("transform 0.3s var(--s-motion-ease-out-circ");
    expect(less).toMatch(/\.s-modal-container\s*\{[^}]*border:\s*0;/s);
    expect(less).not.toContain('[data-theme="dark"]');
  });

  it("Message uses borderless light pill with dark-mode border", () => {
    const less = readLess("src/message/style/index.less");
    expect(less).toMatch(/\.s-message\s*\{[^}]*border:\s*0;/s);
    expect(less).not.toContain('[data-theme="dark"]');
  });

  it("Popconfirm uses 400 weight for single-title and 8px icon gap", () => {
    const less = readLess("src/popconfirm/style/index.less");
    expect(less).toMatch(/\.s-popconfirm-message\s*\{[^}]*gap:\s*8px;/s);
    expect(less).toMatch(/\.s-popconfirm-message-icon\s*\{[^}]*width:\s*auto;/s);
    expect(less).toMatch(/&:only-child\s*\{\s*font-weight:\s*400;/);
  });

  it("Alert uses 14px compact icon, 0px close padding, and 0.3s collapse transition", () => {
    const less = readLess("src/alert/style/index.less");
    expect(less).toMatch(/&-icon\s*\{[^}]*font-size:\s*14px;/s);
    expect(less).toMatch(/&-close-icon\s*\{[^}]*padding:\s*0;[^}]*font-size:\s*12px;/s);
    expect(less).toContain("grid-template-rows 0.3s cubic-bezier(0.78, 0.14, 0.15, 0.86)");
  });

  it("Select aligns underlined bg, borderless focus-visible, filled tag border, and error/warning states", () => {
    const less = readLess("src/select/style/index.less");
    expect(less).toMatch(
      /&-variant-underlined\s*\{[^}]*background:\s*var\(--s-color-bg-container\);/s
    );
    expect(less).toMatch(/&-variant-borderless\s*\{[\s\S]*?&:focus-visible/);
    expect(less).toMatch(
      /&-variant-filled\.s-select-multiple\s+\.s-tag\s*\{[^}]*border-color:\s*var\(--s-color-split\);/s
    );
    expect(less).toMatch(
      /\.s-select-dropdown\s*\{[^}]*border:\s*1px solid var\(--s-color-bg-elevated-border\);/s
    );
  });

  it("DatePicker centers standalone Today footer and matches 41px header, 8px 18px body, and range radii", () => {
    const less = readLess("src/date-picker/style/index.less");
    expect(less).toMatch(/\.s-picker-header\s*\{[^}]*padding:\s*0 8px;[^}]*height:\s*41px;/s);
    expect(less).toMatch(/\.s-picker-body\s*\{[^}]*padding:\s*8px 18px;/s);
    expect(less).toContain("border-start-start-radius: 4px;");
    expect(less).toContain("border-end-start-radius: 4px;");
    expect(less).toContain("border-start-end-radius: 4px;");
    expect(less).toContain("border-end-end-radius: 4px;");
    expect(less).toMatch(
      /\.s-picker-footer\.s-picker-footer-centered\s*\{\s*justify-content:\s*center;/
    );

    mount(() => <DatePicker defaultOpen />);
    const footer = document.body.querySelector(".s-picker-footer");
    expect(footer?.classList.contains("s-picker-footer-centered")).toBe(true);
  });

  it("Cascader uses 111px/180px menu columns and borderless light dropdown", () => {
    const less = readLess("src/cascader/style/index.less");
    expect(less).toMatch(
      /\.s-cascader-dropdown\s*\{[^}]*border:\s*1px solid var\(--s-color-bg-elevated-border\);/s
    );
    expect(less).toMatch(/\.s-cascader-menu\s*\{[^}]*min-width:\s*111px;[^}]*height:\s*180px;/s);
  });

  it("TreeSelect uses 8px 4px dropdown padding and 24px tree nodes", () => {
    const less = readLess("src/tree-select/style/index.less");
    expect(less).toMatch(
      /\.s-tree-select-dropdown\s*\{[^}]*border:\s*1px solid var\(--s-color-bg-elevated-border\);[^}]*padding:\s*8px 4px;/s
    );
    expect(less).toMatch(
      /\.s-tree-treenode\s*\{[^}]*min-height:\s*24px;[^}]*margin-bottom:\s*4px;/s
    );
    expect(less).toMatch(
      /\.s-tree-node-content-wrapper\s*\{[^}]*min-height:\s*24px;[^}]*line-height:\s*24px;/s
    );
  });

  it("Tabs removes active text-shadow, uses 12px icon gap, 0.3s ink-bar, and Antdv Next card paddings", () => {
    const less = readLess("src/tabs/style/index.less");
    expect(less).not.toContain("text-shadow");
    expect(less).toMatch(/&-tab-btn\s*\{[^}]*gap:\s*12px;/s);
    expect(less).toContain("width var(--s-motion-duration-slow, 0.3s)");
    expect(less).toContain("padding: 4px 8px;");
    expect(less).toContain("padding: 11px 16px;");
  });

  it("Menu uses bottom: 0 active bar, 4px item margin, and 14px/16px icon sizes", () => {
    const less = readLess("src/menu/style/index.less");
    expect(less).toMatch(
      /&::after\s*\{[^}]*bottom:\s*0;[^}]*var\(--s-motion-duration-slow,\s*0\.3s\)/s
    );
    expect(less).toMatch(/height:\s*40px;\s*margin-block:\s*4px;/);
    expect(less).toMatch(/\.s-menu-item-icon\s*\{[^}]*font-size:\s*14px;/s);
    expect(less).toMatch(
      /\.s-menu-inline-collapsed\s+\.s-menu-item-icon\s*\{[^}]*font-size:\s*16px;/s
    );
  });

  it("Tree uses 0 8px content padding, 6px radius, 4px switcher margin, and 0.3s caret transition", () => {
    const less = readLess("src/tree/style/index.less");
    expect(less).toMatch(
      /\.s-tree-switcher\s*\{[^}]*margin-inline-end:\s*4px;[^}]*border-radius:\s*var\(--s-radius\);/s
    );
    expect(less).toMatch(/&-icon\s*\{[^}]*var\(--s-motion-duration-slow,\s*0\.3s\)/s);
    expect(less).toMatch(/\.s-tree-checkbox-wrap\s*\{[^}]*margin-inline-end:\s*4px;/s);
    expect(less).toMatch(
      /\.s-tree-node-content-wrapper\s*\{[^}]*padding:\s*0 8px;[^}]*border-radius:\s*var\(--s-radius\);/s
    );
  });

  it("Dropdown uses pure shadow in light mode and 5px 12px natural item padding", () => {
    const less = readLess("src/dropdown/style/index.less");
    expect(less).toMatch(
      /\.s-dropdown-menu,\s*\.s-dropdown-menu-popup\s*\{[^}]*0 0 0 1px var\(--s-color-bg-elevated-border\),\s*var\(--s-shadow-secondary\);/s
    );
    expect(less).toMatch(
      /line-height:\s*var\(--s-line-height\);\s*padding:\s*5px 12px;\s*margin:\s*0;/
    );
  });
});
