import fs from "node:fs";
import path from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { render } from "@solidjs/web";
import {
  Alert,
  Button,
  Card,
  Checkbox,
  Collapse,
  ConfigProvider,
  Descriptions,
  Drawer,
  Modal,
  RESPONSIVE_ARRAY,
  Space,
  Spin,
  Switch,
  Tag,
  Tooltip,
  Tree,
  theme,
  useLayoutSider,
  version,
} from "../src";

const ROOT = path.resolve(__dirname, "..");

let dispose: (() => void) | undefined;
let host: HTMLDivElement | undefined;

function mount(node: () => unknown) {
  host = document.createElement("div");
  document.body.appendChild(host);
  dispose = render(node as () => Node, host);
  return host;
}

afterEach(() => {
  dispose?.();
  dispose = undefined;
  host?.remove();
  host = undefined;
});

describe("antdv-next parity", () => {
  it("uses src/ instead of components/ and keeps types.ts in every component directory", () => {
    const srcDir = path.join(ROOT, "src");
    const legacyDir = path.join(ROOT, "components");
    expect(fs.existsSync(srcDir)).toBe(true);
    expect(fs.existsSync(legacyDir)).toBe(false);

    const nonComponentDirs = new Set([
      "_hooks",
      "_internal",
      "_utils",
      "style",
      "theme",
      "version",
    ]);
    const missing: string[] = [];
    for (const entry of fs.readdirSync(srcDir, { withFileTypes: true })) {
      if (!entry.isDirectory() || nonComponentDirs.has(entry.name)) continue;
      if (!fs.existsSync(path.join(srcDir, entry.name, "types.ts"))) {
        missing.push(entry.name);
      }
    }
    expect(missing).toEqual([]);
  });

  it("exports version and theme token API matching antdv-next defaults", () => {
    expect(typeof version).toBe("string");
    expect(version.length).toBeGreaterThan(0);

    expect(theme.defaultSeed.colorPrimary).toBe("#1677ff");
    expect(theme.defaultSeed.borderRadius).toBe(6);

    const defaultToken = theme.getDesignToken();
    const darkToken = theme.getDesignToken({ algorithm: theme.darkAlgorithm });
    const compactToken = theme.getDesignToken({ algorithm: theme.compactAlgorithm });

    expect(defaultToken.colorPrimary).toBe("#1677ff");
    expect(darkToken.colorBgContainer).not.toBe(defaultToken.colorBgContainer);
    expect(compactToken.controlHeight).toBeLessThan(defaultToken.controlHeight);

    let capturedToken: ReturnType<typeof theme.useToken> | undefined;
    mount(() => {
      capturedToken = theme.useToken();
      return <div />;
    });
    expect(capturedToken?.token().colorPrimary).toBe("#1677ff");
  });

  it("includes xxxl breakpoint (1920px) in RESPONSIVE_ARRAY", () => {
    expect(RESPONSIVE_ARRAY).toContain("xxxl");
  });

  it("supports function-form classes/styles, rootClass, and prefixCls override", () => {
    const el = mount(() => (
      <Button
        type="primary"
        prefixCls="my-btn"
        rootClass="custom-root"
        classes={({ props }) => ({
          root: `fn-${props.type}`,
        })}
        styles={({ props }) => ({
          root: { "data-type": props.type } as unknown as Record<string, string>,
        })}
      >
        Click
      </Button>
    ));

    const btn = el.querySelector("button");
    expect(btn).not.toBeNull();
    expect(btn?.classList.contains("my-btn")).toBe(true);
    expect(btn?.classList.contains("custom-root")).toBe(true);
    expect(btn?.classList.contains("fn-primary")).toBe(true);
  });

  it("exposes ConfigProvider.useConfig and applies component-level defaults", () => {
    expect(typeof ConfigProvider.useConfig).toBe("function");

    let capturedPrefix = "";
    const el = mount(() => (
      <ConfigProvider
        prefixCls="nx"
        alert={{ variant: "filled", successIcon: <span data-testid="cfg-ok">OK</span> }}
        spin={{ indicator: <span data-testid="cfg-spin">...</span> }}
        card={{ variant: "borderless" }}
        collapse={{ expandIcon: () => <span data-testid="cfg-arrow">&gt;</span> }}
      >
        {(() => {
          const cfg = ConfigProvider.useConfig();
          capturedPrefix = cfg().getPrefixCls("box");
          return (
            <>
              <Alert type="success" showIcon title="Done" />
              <Spin spinning />
              <Card title="C">Body</Card>
              <Collapse items={[{ key: "1", label: "One", children: "Two" }]} />
            </>
          );
        })()}
      </ConfigProvider>
    ));

    expect(capturedPrefix).toBe("nx-box");
    expect(el.querySelector('[data-testid="cfg-ok"]')).not.toBeNull();
    expect(el.querySelector('[data-testid="cfg-spin"]')).not.toBeNull();
    expect(el.querySelector(".nx-alert-filled")).not.toBeNull();
    expect(el.querySelector(".nx-card-borderless")).not.toBeNull();
    expect(el.querySelector('[data-testid="cfg-arrow"]')).not.toBeNull();
  });

  it("renders Space.Addon, Tag.CheckableTagGroup, Descriptions.Item, and Tooltip.UniqueProvider", () => {
    const onGroupChange = vi.fn();
    const el = mount(() => (
      <Tooltip.UniqueProvider>
        <Space.Compact>
          <Space.Addon>https://</Space.Addon>
        </Space.Compact>
        <Tag.CheckableTagGroup
          options={[
            { label: "A", value: "a" },
            { label: "B", value: "b" },
          ]}
          defaultValue="a"
          onChange={onGroupChange}
        />
        <Descriptions title="Info">
          <Descriptions.Item label="Name">SUI</Descriptions.Item>
        </Descriptions>
      </Tooltip.UniqueProvider>
    ));

    expect(el.textContent).toContain("https://");
    expect(el.textContent).toContain("Name");
    expect(el.textContent).toContain("SUI");

    const tags = Array.from(el.querySelectorAll("button, span")).filter(
      (n) => n.textContent === "B"
    );
    expect(tags.length).toBeGreaterThan(0);
    (tags[0] as HTMLElement).click();
    expect(onGroupChange).toHaveBeenCalled();
  });

  it("supports custom checkedValue/unCheckedValue on Switch and Checkbox", () => {
    const onSwitch = vi.fn();
    const onCheck = vi.fn();
    const el = mount(() => (
      <>
        <Switch checkedValue="on" unCheckedValue="off" defaultChecked="off" onChange={onSwitch} />
        <Checkbox checkedValue="Y" unCheckedValue="N" onChange={onCheck}>
          Agree
        </Checkbox>
      </>
    ));

    const sw = el.querySelector('[role="switch"]') as HTMLButtonElement;
    expect(sw.getAttribute("aria-checked")).toBe("false");
    sw.click();
    expect(onSwitch).toHaveBeenCalledWith("on", expect.anything());

    const cb = el.querySelector('input[type="checkbox"]') as HTMLInputElement;
    cb.click();
    expect(onCheck).toHaveBeenCalled();
  });

  it("supports Drawer resizable callbacks plus section/dragger semantic slots", () => {
    const onResizeStart = vi.fn();
    const onResize = vi.fn();
    const onResizeEnd = vi.fn();
    const el = mount(() => (
      <Drawer
        open
        getContainer={false}
        title="Resizable"
        classes={{ section: "sec-slot", dragger: "drag-slot" }}
        resizable={{ onResizeStart, onResize, onResizeEnd }}
      >
        Content
      </Drawer>
    ));

    expect(el.querySelector(".sec-slot")).not.toBeNull();
    const dragger = el.querySelector(".drag-slot") as HTMLElement | null;
    expect(dragger).not.toBeNull();
  });

  it("exposes Tree.useTree, useLayoutSider, and Modal.config/warn", () => {
    expect(typeof Tree.useTree).toBe("function");
    expect(typeof useLayoutSider).toBe("function");
    expect(typeof Modal.config).toBe("function");
    expect(typeof Modal.warn).toBe("function");

    let siderCtx: ReturnType<typeof useLayoutSider> | undefined;
    mount(() => {
      siderCtx = useLayoutSider();
      return <div />;
    });
    expect(siderCtx).toBeDefined();
  });
});
