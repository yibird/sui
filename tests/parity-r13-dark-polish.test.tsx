import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { generateThemeCssVars } from "../src/_utils/theme";

const ROOT_DIR = path.resolve(import.meta.dirname, "..");

function readLess(relPath: string): string {
  return fs.readFileSync(path.join(ROOT_DIR, relPath), "utf8").replace(/@\{prefix\}/g, "s");
}

describe("r13 CSS spec fix and dark-mode polish", () => {
  it("never wraps non-color shadow tokens inside CSS light-dark()", () => {
    const tokens = readLess("src/style/tokens.less");
    expect(tokens).not.toMatch(/--s-shadow-secondary\s*:\s*light-dark\(/);
    expect(tokens).not.toMatch(/--s-shadow-tertiary\s*:\s*light-dark\(/);
  });

  it("defines status bg-hover light/dark pairs and tertiary shadow tokens", () => {
    const tokens = readLess("src/style/tokens.less");
    expect(tokens).toContain("--s-success-bg-hover-light: #d9f7be;");
    expect(tokens).toContain("--s-success-bg-hover-dark: #1d3712;");
    expect(tokens).toContain("--s-warning-bg-hover-light: #fff1b8;");
    expect(tokens).toContain("--s-warning-bg-hover-dark: #443111;");
    expect(tokens).toContain("--s-error-bg-hover-light: #fff1f0;");
    expect(tokens).toContain("--s-error-bg-hover-dark: #451d1f;");
    expect(tokens).toContain("--s-shadow-tertiary-light:");
    expect(tokens).toContain("--s-shadow-tertiary-dark:");
    expect(tokens).toContain("--s-shadow-tertiary: var(--s-shadow-tertiary-light);");
    expect(tokens).toContain("--s-shadow-tertiary: var(--s-shadow-tertiary-dark);");
  });

  it("emits status bg-hover CSS vars from generateThemeCssVars in dark mode", () => {
    const vars = generateThemeCssVars(
      { colorError: "#ff4d4f", colorWarning: "#faad14", colorSuccess: "#52c41a" },
      true
    );
    expect(vars["--s-error-bg-hover"]).toBeTruthy();
    expect(vars["--s-warning-bg-hover"]).toBeTruthy();
    expect(vars["--s-success-bg-hover"]).toBeTruthy();
  });

  it("uses #303030 for Table dark-mode sorted header background via tokens.less", () => {
    const less = readLess("src/table/style/index.less");
    const tokens = readLess("src/style/tokens.less");
    expect(less).toContain("var(--s-table-border-color)");
    expect(tokens).toContain("#303030");
    expect(tokens).toContain("#f0f0f0");
    expect(less).not.toContain("#262626");
  });

  it("applies semantic shadow tokens on Card, Segmented, and Tour across light and OS/explicit dark mode", () => {
    const card = readLess("src/card/style/index.less");
    const segmented = readLess("src/segmented/style/index.less");
    const tour = readLess("src/tour/style/index.less");
    expect(card).toContain("box-shadow: var(--s-shadow-tertiary);");
    expect(card).toContain("var(--s-shadow-card-hover)");
    expect(card).not.toContain('[data-theme="dark"]');
    expect(segmented).toContain("box-shadow: var(--s-shadow-tertiary);");
    expect(segmented).toContain("var(--s-segmented-thumb-bg)");
    expect(segmented).not.toContain('[data-theme="dark"]');
    expect(tour).toContain("box-shadow: var(--s-shadow-tertiary);");
    expect(tour).not.toContain('[data-theme="dark"]');
  });
});
