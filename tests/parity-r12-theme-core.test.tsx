import fs from "node:fs";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { render } from "@solidjs/web";
import { flush } from "solid-js";
import { App, ConfigProvider, theme } from "@sui";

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

describe("r12 Antdv Next v1.8.7 dark mode, compact mode, App, ConfigProvider, and Drawer parity", () => {
  it("aligns all 11 updated dark-mode raw pair tokens in src/style/tokens.less", () => {
    const tokens = readLess("src/style/tokens.less");
    expect(tokens).toContain("--s-primary-bg-dark: #15325b;");
    expect(tokens).toContain("--s-primary-bg-hover-dark: #15417e;");
    expect(tokens).toContain("--s-success-active-dark: #3c8618;");
    expect(tokens).toContain("--s-warning-hover-dark: #7c5914;");
    expect(tokens).toContain("--s-warning-active-dark: #aa7714;");
    expect(tokens).toContain("--s-control-outline-dark: rgba(23, 117, 249, 0.31);");
    expect(tokens).toContain("--s-control-outline-error-dark: rgba(238, 38, 56, 0.11);");
    expect(tokens).toContain("--s-control-outline-warning-dark: rgba(173, 107, 0, 0.15);");
    expect(tokens).toContain("--s-table-row-hover-bg-dark: #1d1d1d;");
    expect(tokens).toContain("--s-table-selected-row-bg-dark: #15325b;");
    expect(tokens).toContain("--s-table-selected-row-hover-bg-dark: #15417e;");
  });

  it("aligns compact-mode CSS variables in src/style/tokens.less", () => {
    const tokens = readLess("src/style/tokens.less");
    expect(tokens).toMatch(
      /\[data-compact="true"\]\s*\{[\s\S]*?--s-control-height:\s*28px;[\s\S]*?--s-control-height-sm:\s*21px;[\s\S]*?--s-control-height-lg:\s*35px;[\s\S]*?--s-font-size:\s*12px;[\s\S]*?--s-font-size-xs:\s*10px;[\s\S]*?--s-font-size-sm:\s*10px;[\s\S]*?--s-font-size-lg:\s*14px;[\s\S]*?--s-line-height:\s*1\.6666666667;[\s\S]*?--s-line-height-sm:\s*1\.8;[\s\S]*?--s-line-height-lg:\s*1\.5714285714;/
    );
  });

  it("returns exact compact heights and fontSize from theme.getDesignToken and applies data attributes via ConfigProvider", () => {
    const compact = theme.getDesignToken({ algorithm: theme.compactAlgorithm });
    expect(compact.controlHeight).toBe(28);
    expect(compact.controlHeightSM).toBe(21);
    expect(compact.controlHeightLG).toBe(35);
    expect(compact.fontSize).toBe(12);

    const { container } = mount(() => (
      <ConfigProvider theme={{ algorithm: [theme.darkAlgorithm, theme.compactAlgorithm] }}>
        <div class="probe">Scoped</div>
      </ConfigProvider>
    ));
    const wrapper = container.querySelector<HTMLElement>("[data-compact='true']");
    expect(wrapper).toBeTruthy();
    expect(wrapper?.getAttribute("data-theme")).toBe("dark");
  });

  it("App sets box-sizing border-box on self and pseudo-elements and renders .s-app", () => {
    const less = readLess("src/app/style/index.less");
    expect(less).toMatch(/\.s-app\s*\{[\s\S]*?box-sizing:\s*border-box;/);
    expect(less).toMatch(/&,\s*&::before,\s*&::after\s*\{\s*box-sizing:\s*border-box;/s);

    const { container } = mount(() => (
      <App>
        <span>Inside App</span>
      </App>
    ));
    expect(container.querySelector(".s-app")).toBeTruthy();
  });

  it("Drawer uses semantic directional shadow tokens and compact-mode spacing/close-button overrides", () => {
    const less = readLess("src/drawer/style/index.less");
    expect(less).toContain("var(--s-drawer-shadow-right)");
    expect(less).toContain("var(--s-drawer-shadow-left)");
    expect(less).toContain("var(--s-drawer-shadow-top)");
    expect(less).toContain("var(--s-drawer-shadow-bottom)");
    expect(less).not.toContain('[data-theme="dark"]');
    expect(less).toMatch(
      /\[data-compact="true"\]\s*\{[\s\S]*?\.s-drawer-header\s*\{[\s\S]*?padding:\s*8px 16px;[\s\S]*?\.s-drawer-close\s*\{[\s\S]*?width:\s*18px;\s*height:\s*18px;[\s\S]*?\.s-drawer-body\s*\{\s*padding:\s*16px;[\s\S]*?\.s-drawer-footer\s*\{\s*padding:\s*4px 8px;/
    );
  });
});
