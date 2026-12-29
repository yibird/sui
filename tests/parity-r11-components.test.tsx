import fs from "node:fs";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { render } from "@solidjs/web";
import { flush } from "solid-js";
import {
  Affix,
  Checkbox,
  Col,
  Flex,
  Layout,
  Masonry,
  Popover,
  Row,
  Space,
  Splitter,
  Tooltip,
  Typography,
  Watermark,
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

describe("r11 Antdv Next v1.8.7 final parity wave across 12 components", () => {
  it("Layout aligns has-sider inner width:0 and 40x40 zero-width trigger with ::after hover overlay", () => {
    const less = readLess("src/layout/style/index.less");
    expect(less).toMatch(
      /&-has-sider\s*\{[\s\S]*?> \.s-layout,\s*> \.s-layout-content\s*\{\s*width:\s*0;/s
    );
    expect(less).toContain("border: 1px solid var(--s-color-bg-layout);");
    expect(less).toMatch(
      /&-zero-width-trigger\s*\{[\s\S]*?inset-inline-end:\s*-40px;[\s\S]*?width:\s*40px;\s*height:\s*40px;\s*font-size:\s*20px;/
    );
    expect(less).toContain("background: rgba(255, 255, 255, 0.2);");

    const { container } = mount(() => (
      <Layout>
        <Layout.Sider breakpoint="lg" collapsedWidth={0}>
          Nav
        </Layout.Sider>
        <Layout.Content>Body</Layout.Content>
      </Layout>
    ));
    expect(container.querySelector(".s-layout-has-sider")).toBeTruthy();
  });

  it("Splitter aligns square fill grip, primary-bg hover/active bars, xs collapse button, and 3px offsets", () => {
    const less = readLess("src/splitter/style/index.less");
    expect(less).toMatch(
      /&-grip\s*\{[\s\S]*?border-radius:\s*0;[\s\S]*?background:\s*var\(--s-color-fill\);[\s\S]*?opacity:\s*1;/
    );
    expect(less).toContain("background: var(--s-primary-bg);");
    expect(less).toContain("background: var(--s-primary-bg-hover);");
    expect(less).toMatch(/&-collapse\s*\{[\s\S]*?border-radius:\s*var\(--s-radius-xs\);/);
    expect(less).toContain("inset-inline-end: 3px;");
    expect(less).toContain("inset-inline-start: 3px;");
    expect(less).toContain("bottom: 3px;");
    expect(less).toContain("top: 3px;");

    const { container } = mount(() => (
      <Splitter>
        <Splitter.Panel>Left</Splitter.Panel>
        <Splitter.Panel>Right</Splitter.Panel>
      </Splitter>
    ));
    expect(container.querySelector(".s-splitter-bar-grip")).toBeTruthy();
  });

  it("Space aligns rtl, stretch item sizing, empty item hiding, and split compact z-index 3/4", () => {
    const less = readLess("src/space/style/index.less");
    expect(less).toMatch(/&-rtl\s*\{\s*direction:\s*rtl;/s);
    expect(less).toMatch(/&-item\s*\{[\s\S]*?&:empty\s*\{\s*display:\s*none;/);
    expect(less).toContain("z-index: 3;");
    expect(less).toContain("z-index: 4;");

    const { container } = mount(() => (
      <Space align="stretch">
        <span>A</span>
        <span>B</span>
      </Space>
    ));
    expect(container.querySelector(".s-space-align-stretch")).toBeTruthy();
  });

  it("Flex resets margin/padding and supports rtl without hiding empty spacers", () => {
    const less = readLess("src/flex/style/index.less");
    expect(less).toMatch(/\.s-flex\s*\{[\s\S]*?margin:\s*0;\s*padding:\s*0;/);
    expect(less).not.toMatch(/&:empty\s*\{\s*display:\s*none;/s);
    expect(less).toMatch(/&-rtl\s*\{\s*direction:\s*rtl;/s);

    const { container } = mount(() => (
      <Flex vertical>
        <div>One</div>
      </Flex>
    ));
    expect(container.querySelector(".s-flex-vertical")).toBeTruthy();
  });

  it("Typography aligns secondary color, mark/code/kbd/pre/blockquote, danger link states, and adjacent heading margin", () => {
    const less = readLess("src/typography/style/index.less");
    expect(less).toMatch(/&-secondary\s*\{\s*color:\s*var\(--s-color-text-tertiary\);/s);
    expect(less).toMatch(
      /mark\s*\{\s*padding:\s*0;\s*background-color:\s*var\(--s-warning-border\);/s
    );
    expect(less).toMatch(/code\s*\{[\s\S]*?padding-block:\s*0\.2em 0\.1em;/);
    expect(less).toMatch(
      /kbd\s*\{[\s\S]*?padding-block:\s*0\.15em 0\.1em;[\s\S]*?font-size:\s*90%;/
    );
    expect(less).toMatch(/pre\s*\{[\s\S]*?padding:\s*0\.4em 0\.6em;/);
    expect(less).toMatch(/blockquote\s*\{[\s\S]*?border-inline-start:\s*4px solid/);
    expect(less).toContain("color: var(--s-error-hover);");
    expect(less).toContain("margin-top: 1.2em;");
    expect(less).toContain("transition: color 0.3s;");

    const { container } = mount(() => <Typography.Text type="secondary">Note</Typography.Text>);
    expect(container.querySelector(".s-typography-secondary")).toBeTruthy();
  });

  it("Grid sets font-family, font-size on Row/Col and adds row rtl rule", () => {
    const less = readLess("src/grid/style/index.less");
    expect(less).toMatch(
      /\.s-row\s*\{[\s\S]*?font-family:\s*var\(--s-font-sans\);[\s\S]*?font-size:\s*var\(--s-font-size\);/
    );
    expect(less).toMatch(/&-rtl\s*\{\s*direction:\s*rtl;/s);
    expect(less).toMatch(
      /\.s-col\s*\{[\s\S]*?font-family:\s*var\(--s-font-sans\);[\s\S]*?font-size:\s*var\(--s-font-size\);/
    );

    const { container } = mount(() => (
      <Row>
        <Col span={12}>Half</Col>
      </Row>
    ));
    expect(container.querySelector(".s-row .s-col")).toBeTruthy();
  });

  it("Masonry adds rtl and aligns placed/exiting easing and durations", () => {
    const less = readLess("src/masonry/style/index.less");
    expect(less).toMatch(/&-rtl\s*\{\s*direction:\s*rtl;/s);
    expect(less).toContain("transform 0.3s cubic-bezier(0.215, 0.61, 0.355, 1)");
    expect(less).toContain("opacity 0.3s cubic-bezier(0.215, 0.61, 0.355, 1)");
    expect(less).toContain("transition: opacity 0.1s cubic-bezier(0.215, 0.61, 0.355, 1);");

    const { container } = mount(() => (
      <Masonry items={[{ key: "1", data: "A" }]} itemRender={({ data }) => <div>{data}</div>} />
    ));
    expect(container.querySelector(".s-masonry")).toBeTruthy();
  });

  it("Watermark layer enforces background-position 0px 0px and visibility visible !important", () => {
    const less = readLess("src/watermark/style/index.less");
    expect(less).toMatch(
      /&-layer\s*\{[\s\S]*?background-position:\s*0px 0px;[\s\S]*?visibility:\s*visible !important;/
    );

    const { container } = mount(() => (
      <Watermark content="SUI">
        <div>Content</div>
      </Watermark>
    ));
    expect(container.querySelector(".s-watermark")).toBeTruthy();
  });

  it("Tooltip sets width: max-content", () => {
    const less = readLess("src/tooltip/style/index.less");
    expect(less).toMatch(/\.s-tooltip\s*\{[\s\S]*?width:\s*max-content;/);

    const { container } = mount(() => (
      <Tooltip title="Tip">
        <span>Hover</span>
      </Tooltip>
    ));
    expect(container).toBeTruthy();
  });

  it("Popover sets width: max-content and title min-width: 177px", () => {
    const less = readLess("src/popover/style/index.less");
    expect(less).toMatch(/\.s-popover\s*\{[\s\S]*?width:\s*max-content;/);
    expect(less).toMatch(/\.s-popover-title\s*\{\s*min-width:\s*177px;/s);

    const { container } = mount(() => (
      <Popover title="Title" content="Body">
        <span>Open</span>
      </Popover>
    ));
    expect(container).toBeTruthy();
  });

  it("Checkbox aligns 0.3s box transition and uniform 8px group gap", () => {
    const less = readLess("src/checkbox/style/index.less");
    expect(less).toContain("background-color 0.3s var(--s-motion-ease-out)");
    expect(less).toContain("border-color 0.3s var(--s-motion-ease-out)");
    expect(less).toMatch(/\.s-checkbox-group\s*\{[\s\S]*?gap:\s*8px;/);

    const { container } = mount(() => <Checkbox.Group options={["A", "B"]} defaultValue={["A"]} />);
    expect(container.querySelector(".s-checkbox-group")).toBeTruthy();
  });

  it("Affix sets box-sizing and typography defaults", () => {
    const less = readLess("src/affix/style/index.less");
    expect(less).toMatch(
      /\.s-affix\s*\{[\s\S]*?box-sizing:\s*border-box;[\s\S]*?font-family:\s*var\(--s-font-sans\);[\s\S]*?font-size:\s*var\(--s-font-size\);/
    );

    const { container } = mount(() => (
      <Affix offsetTop={0}>
        <span>Pinned</span>
      </Affix>
    ));
    expect(container).toBeTruthy();
  });
});
