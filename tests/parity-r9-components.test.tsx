import fs from "node:fs";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { render } from "@solidjs/web";
import { flush } from "solid-js";
import {
  Anchor,
  Avatar,
  Badge,
  Divider,
  Progress,
  Radio,
  Rate,
  Segmented,
  Skeleton,
  Spin,
  Tag,
  Transfer,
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

describe("r9 Antdv Next v1.8.7 parity across 12 components", () => {
  it("Tag aligns default fill, close icon sizing, solid default inversion, and checkable states", () => {
    const less = readLess("src/tag/style/index.less");
    expect(less).toMatch(/\.s-tag\s*\{[\s\S]*?background:\s*var\(--s-color-fill-tertiary\);/);
    expect(less).toMatch(
      /&-close-icon\s*\{[\s\S]*?margin-inline-start:\s*3px;[\s\S]*?font-size:\s*10px;/
    );
    expect(less).toMatch(
      /&-variant-solid\s*\{[\s\S]*?&\.s-tag-color-default\s*\{\s*background:\s*var\(--s-color-text\);\s*color:\s*var\(--s-color-bg-container\);/s
    );
    expect(less).toContain("background: var(--s-primary-active);");
    expect(less).toContain("&.s-tag-checkable-checked:hover");

    const { container } = mount(() => (
      <Tag closable variant="solid">
        Solid
      </Tag>
    ));
    expect(container.querySelector(".s-tag-variant-solid.s-tag-color-default")).toBeTruthy();
  });

  it("Badge aligns count transition, link hover bg, status dot vertical alignment, and processing border", () => {
    const less = readLess("src/badge/style/index.less");
    expect(less).toMatch(/&-count\s*\{[\s\S]*?transition:\s*background-color 0\.2s;/);
    expect(less).toMatch(
      /a:hover\s+\.s-badge\s+\.s-badge-count\s*\{\s*background:\s*var\(--s-error-hover\);/s
    );
    expect(less).toMatch(/&-status-dot\s*\{[\s\S]*?top:\s*-1px;[\s\S]*?vertical-align:\s*middle;/);
    expect(less).toMatch(
      /&-status-processing\s*\{[\s\S]*?color:\s*var\(--s-primary\);[\s\S]*?border:\s*1px solid var\(--s-primary\);/
    );

    const { container } = mount(() => <Badge status="processing" text="Running" />);
    expect(container.querySelector(".s-badge-status-processing")).toBeTruthy();
  });

  it("Avatar adds transparent 1px base border and size-aware square radii", () => {
    const less = readLess("src/avatar/style/index.less");
    expect(less).toMatch(/\.s-avatar\s*\{[\s\S]*?border:\s*1px solid transparent;/);
    expect(less).toMatch(/&\.s-avatar-sm\s*\{\s*border-radius:\s*var\(--s-radius-sm\);/s);
    expect(less).toMatch(/&\.s-avatar-lg\s*\{\s*border-radius:\s*var\(--s-radius-lg\);/s);

    const { container } = mount(() => <Avatar shape="square" size="large" />);
    expect(container.querySelector(".s-avatar-square.s-avatar-lg")).toBeTruthy();
  });

  it("Progress aligns inner text padding, step gaps/radius/transition, and circle icon font-size", () => {
    const less = readLess("src/progress/style/index.less");
    expect(less).toMatch(/&-bg-inner\s*\{[\s\S]*?padding-inline:\s*4px;/);
    expect(less).toMatch(/&-steps-outer\s*\{[\s\S]*?gap:\s*2px;/);
    expect(less).toMatch(
      /&-steps-item\s*\{[\s\S]*?min-width:\s*2px;[\s\S]*?border-radius:\s*0;[\s\S]*?transition:\s*background-color var\(--s-motion-duration-slow\);/
    );
    expect(less).toContain("font-size: 1.1666666666666667em;");

    const { container } = mount(() => <Progress percent={60} steps={5} />);
    expect(container.querySelectorAll(".s-progress-steps-item").length).toBe(5);
  });

  it("Radio aligns dot transition curve, group gap, and disabled checked button border", () => {
    const less = readLess("src/radio/style/index.less");
    expect(less).toContain("transform 0.3s cubic-bezier(0.78, 0.14, 0.15, 0.86)");
    expect(less).toContain("opacity 0.3s cubic-bezier(0.78, 0.14, 0.15, 0.86)");
    expect(less).toMatch(/\.s-radio-group\s*\{[\s\S]*?gap:\s*8px;/);
    expect(less).toMatch(
      /&\.s-radio-button-wrapper-checked\s*\{[^}]*border-color:\s*var\(--s-color-border\);[^}]*box-shadow:\s*none;/s
    );

    const { container } = mount(() => (
      <Radio.Group defaultValue="a">
        <Radio value="a">A</Radio>
        <Radio value="b">B</Radio>
      </Radio.Group>
    ));
    expect(container.querySelectorAll(".s-radio").length).toBe(2);
  });

  it("Rate aligns sm/lg star sizes, uniform 8px gap, 0.2s transitions, focus outline, and disabled cursor", () => {
    const less = readLess("src/rate/style/index.less");
    expect(less).toMatch(/&-small\s*\{\s*font-size:\s*15px;\s*gap:\s*8px;/s);
    expect(less).toMatch(/&-large\s*\{\s*font-size:\s*25px;\s*gap:\s*8px;/s);
    expect(less).toContain("transition: transform 0.2s;");
    expect(less).toContain(".s-focus-ring();");
    expect(less).not.toContain("outline: 1px dashed var(--s-color-rate-star);");
    expect(less).toMatch(/\.s-rate-disabled &\s*\{\s*cursor:\s*default;/s);
    expect(less).toMatch(/transition:\s*color 0\.2s,\s*transform 0\.2s;/);

    const { container } = mount(() => <Rate size="small" disabled value={3} />);
    expect(container.querySelector(".s-rate-small.s-rate-disabled")).toBeTruthy();
  });

  it("Segmented aligns track bg, 0.3s thumb transition, shadow, active bg, and size-aware radii", () => {
    const less = readLess("src/segmented/style/index.less");
    expect(less).toMatch(/\.s-segmented\s*\{[\s\S]*?background:\s*var\(--s-color-fill-tertiary\);/);
    expect(less).toContain("var(--s-shadow-tertiary)");
    expect(less).toContain("transform 0.3s cubic-bezier(0.645, 0.045, 0.355, 1)");
    expect(less).toContain("background: var(--s-color-fill);");
    expect(less).toMatch(/&-small\s*\{\s*border-radius:\s*var\(--s-radius-sm\);/s);
    expect(less).toMatch(/&-large\s*\{\s*border-radius:\s*var\(--s-radius-lg\);/s);
    expect(less.indexOf("&-round {")).toBeGreaterThan(less.indexOf("&-large {"));

    const { container } = mount(() => <Segmented size="small" options={["Daily", "Weekly"]} />);
    expect(container.querySelector(".s-segmented-small")).toBeTruthy();
  });

  it("Transfer aligns header/search padding, 0.3s item hover transition/bg, and 4px action gap", () => {
    const less = readLess("src/transfer/style/index.less");
    expect(less).toMatch(/\.s-transfer-list-header\s*\{[\s\S]*?padding:\s*8px 12px 9px;/);
    expect(less).toMatch(/\.s-transfer-list-body-search-wrapper\s*\{[\s\S]*?padding:\s*12px;/);
    expect(less).toMatch(
      /\.s-transfer-list-content-item\s*\{[\s\S]*?transition:\s*background-color 0\.3s;/
    );
    expect(less).toContain("background: var(--s-color-fill-tertiary);");
    expect(less).toMatch(/\.s-transfer-operation\s*\{[\s\S]*?gap:\s*4px;/);

    const { container } = mount(() => (
      <Transfer dataSource={[{ key: "1", title: "One" }]} targetKeys={[]} showSearch />
    ));
    expect(container.querySelector(".s-transfer-list-header")).toBeTruthy();
  });

  it("Skeleton aligns gradient base color, avatar-offset title/paragraph margins, and sm element radius", () => {
    const less = readLess("src/skeleton/style/index.less");
    expect(less).toMatch(
      /\.s-skeleton-image,\s*\.s-skeleton-node\s*\{\s*background:\s*var\(--s-color-fill-secondary\);/s
    );
    expect(less).toContain("var(--s-color-fill-secondary) 25%");
    expect(less).toMatch(/\.s-skeleton-title\s*\{[^}]*margin-top:\s*0;/s);
    expect(less).toMatch(
      /\.s-skeleton-with-avatar\s*\{[\s\S]*?margin-top:\s*12px;[\s\S]*?margin-top:\s*28px;/
    );
    expect(less).toMatch(/\.s-skeleton-button\s*\{[^}]*border-radius:\s*var\(--s-radius-sm\);/s);
    expect(less).toMatch(/\.s-skeleton-input\s*\{[^}]*border-radius:\s*var\(--s-radius-sm\);/s);
    expect(less).toMatch(
      /\.s-skeleton-node\s*\{\s*background:\s*var\(--s-color-fill-secondary\);/s
    );

    const { container } = mount(() => <Skeleton avatar active />);
    expect(container.querySelector(".s-skeleton-with-avatar.s-skeleton-active")).toBeTruthy();
  });

  it("Spin aligns 12px gap, 15px large dots, 0.3s progress transition, tip shadow, and fullscreen white color", () => {
    const less = readLess("src/spin/style/index.less");
    expect(less).toMatch(/\.s-spin\s*\{[\s\S]*?gap:\s*12px;/);
    expect(less).toMatch(/&-large\s*\{[\s\S]*?width:\s*15px;\s*height:\s*15px;/);
    expect(less).toContain("transition: stroke-dashoffset 0.3s ease;");
    expect(less).toContain("text-shadow: 0 0 5px var(--s-color-bg-container);");
    expect(less).toMatch(/&-fullscreen\s*\{[\s\S]*?color:\s*#ffffff;/);

    const { container } = mount(() => <Spin size="large" tip="Loading" />);
    expect(container.querySelector(".s-spin-large")).toBeTruthy();
  });

  it("Divider aligns horizontal with-text centering and nowrap", () => {
    const less = readLess("src/divider/style/index.less");
    expect(less).toMatch(
      /&-horizontal&-with-text\s*\{[^}]*text-align:\s*center;[^}]*white-space:\s*nowrap;/s
    );

    const { container } = mount(() => <Divider titlePlacement="center">Section</Divider>);
    expect(container.querySelector(".s-divider-with-text")).toBeTruthy();
  });

  it("Anchor aligns wrapper offset, 0.3s ease-in-out ink, active weight, and horizontal spacing", () => {
    const less = readLess("src/anchor/style/index.less");
    expect(less).toMatch(
      /\.s-anchor-wrapper\s*\{[^}]*margin-block-start:\s*-4px;[^}]*padding-block-start:\s*4px;/s
    );
    expect(less).toContain("transform 0.3s ease-in-out");
    expect(less).toContain("transition: color 0.3s;");
    expect(less).toMatch(
      /\.s-anchor-link-active > \.s-anchor-link-title\s*\{\s*color:\s*var\(--s-primary\);\s*\}/s
    );
    expect(less).toMatch(/\.s-anchor-horizontal\s*\{[\s\S]*?bottom:\s*0;/);
    expect(less).toMatch(
      /\.s-anchor-horizontal\s*\{[\s\S]*?padding-block:\s*4px;\s*padding-inline:\s*16px 0;/
    );

    const { container } = mount(() => (
      <Anchor direction="horizontal" items={[{ key: "a", href: "#a", title: "A" }]} />
    ));
    expect(container.querySelector(".s-anchor-horizontal")).toBeTruthy();
  });
});
