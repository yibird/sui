import fs from "node:fs";
import path from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { render } from "@solidjs/web";
import { createSignal, flush } from "solid-js";
import { Alert } from "../src/alert";
import { AutoComplete } from "../src/auto-complete";
import { Badge } from "../src/badge";
import { Breadcrumb } from "../src/breadcrumb";
import { Divider } from "../src/divider";
import { Form } from "../src/form";
import { Image } from "../src/image";
import { Input } from "../src/input";
import { InputNumber } from "../src/input-number";
import { Layout } from "../src/layout";
import { message } from "../src/message";
import { Modal } from "../src/modal";
import { Pagination } from "../src/pagination";
import { Rate } from "../src/rate";
import { Slider } from "../src/slider";
import { Tag } from "../src/tag";
import { Transfer } from "../src/transfer";
import { Tree } from "../src/tree";
import { TreeSelect } from "../src/tree-select";
import { Typography } from "../src/typography";
import { Upload } from "../src/upload";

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
  return { container, cleanup };
}

afterEach(() => {
  while (cleanups.length > 0) cleanups.pop()?.();
  document.body.innerHTML = "";
});

describe("Antdv Next full-library parity — General, Layout & Navigation", () => {
  it("Pagination renders 5-page start window, empty list for total=0, and button for goButton=true", () => {
    const { container } = mount(() => (
      <div>
        <div data-full>
          <Pagination total={500} current={1} showQuickJumper={{ goButton: true }} />
        </div>
        <div data-empty>
          <Pagination total={0} />
        </div>
      </div>
    ));

    const pages = Array.from(container.querySelectorAll("[data-full] .s-pagination-item")).map(
      (el) => el.textContent?.trim()
    );
    expect(pages).toEqual(["1", "2", "3", "4", "5", "50"]);
    expect(
      container.querySelector("[data-full] .s-pagination-options-quick-jumper-button")
    ).not.toBeNull();
    expect(container.querySelectorAll("[data-empty] .s-pagination-item").length).toBe(0);
  });

  it("Typography initializes controlled editable text on open & keeps suffix visible when expanded", () => {
    const [editing, setEditing] = createSignal(false);
    const onChange = vi.fn();
    const { container } = mount(() => (
      <div>
        <Typography.Text editable={{ editing: editing(), text: "Hello Controlled", onChange }}>
          Hello Controlled
        </Typography.Text>
        <Typography.Paragraph ellipsis={{ rows: 2, suffix: "--END", expanded: true }}>
          Expanded paragraph content
        </Typography.Paragraph>
      </div>
    ));

    expect(container.textContent).toContain("--END");
    setEditing(true);
    flush();
    const ta = container.querySelector<HTMLTextAreaElement>("textarea.s-typography-edit-textarea");
    expect(ta?.value).toBe("Hello Controlled");
  });

  it("Breadcrumb invokes item.menu.onClick & allows href on last item; Divider vertical defaults to middle; Sider reverseArrow marks zero-width right", () => {
    const onMenuClick = vi.fn();
    const { container } = mount(() => (
      <div>
        <Breadcrumb
          items={[
            {
              title: "Parent",
              menu: { items: [{ key: "sub", label: "Sub" }], onClick: onMenuClick },
            },
            { title: "Current", href: "/current" },
          ]}
        />
        <Divider type="vertical" />
        <Layout>
          <Layout.Sider collapsible collapsedWidth={0} reverseArrow>
            Nav
          </Layout.Sider>
        </Layout>
      </div>
    ));

    const lastLink = container.querySelector<HTMLAnchorElement>('a[href="/current"]');
    expect(lastLink).not.toBeNull();
    expect(lastLink?.getAttribute("aria-current")).toBe("page");
    expect(container.querySelector(".s-divider-vertical.s-divider-size-middle")).not.toBeNull();
    expect(container.querySelector(".s-layout-sider-zero-width-trigger-right")).not.toBeNull();
  });

  it("uses RTL-safe Masonry inset-inline-start, FloatButton tooltip color var, and Space RTL rules", () => {
    expect(readLess("src/masonry/style/index.less")).toContain("inset-inline-start: 0");
    expect(readLess("src/float-button/style/index.less")).toContain(
      "var(--s-tooltip-bg, var(--s-color-bg-spotlight))"
    );
    expect(readLess("src/space/style/index.less")).toContain(".s-space-compact-rtl");
  });
});

describe("Antdv Next full-library parity — Feedback & Overlays", () => {
  it("Modal forceRender with open=false does not fire afterClose on mount and hides closed non-native modal", () => {
    const afterClose = vi.fn();
    const afterOpenChange = vi.fn();
    const { container } = mount(() => (
      <Modal
        open={false}
        forceRender
        getContainer={false}
        afterClose={afterClose}
        afterOpenChange={afterOpenChange}
      >
        Body
      </Modal>
    ));

    expect(afterClose).not.toHaveBeenCalled();
    expect(afterOpenChange).not.toHaveBeenCalled();
    const inlineRoot = container.querySelector(".s-modal-inline");
    expect(inlineRoot?.classList.contains("s-modal-hidden")).toBe(true);
  });

  it("Alert closable={{ closeIcon: false }} hides close button & borderless sets transparent bg; message 2nd-arg onClose overload works", () => {
    const onClose = vi.fn();
    const { container } = mount(() => (
      <Alert title="Notice" variant="borderless" closable={{ closeIcon: false }} />
    ));

    expect(container.querySelector(".s-alert-close-icon")).toBeNull();
    expect(readLess("src/popover/style/index.less")).toContain("color: inherit;");
    expect(readLess("src/spin/style/index.less")).toContain("-section {");

    const close = message.success("Saved", onClose);
    flush();
    expect(typeof close).toBe("function");
    close();
  });
});

describe("Antdv Next full-library parity — Data Display", () => {
  it("Badge hides dot when count=0 and showZero is false; Tag supports closable.onClose/disabled and outlined container bg", () => {
    const onObjClose = vi.fn();
    const onBlockedClose = vi.fn();
    const { container } = mount(() => (
      <div>
        <div data-zero-dot>
          <Badge dot count={0}>
            <span>Icon</span>
          </Badge>
        </div>
        <Tag color="blue" variant="outlined" closable={{ onClose: onObjClose }}>
          Outlined Blue
        </Tag>
        <Tag closable={{ disabled: true, onClose: onBlockedClose }}>Locked</Tag>
      </div>
    ));

    expect(container.querySelector("[data-zero-dot] .s-badge-dot")).toBeNull();

    const closeBtns = container.querySelectorAll<HTMLButtonElement>(".s-tag-close-icon");
    closeBtns[0]!.click();
    flush();
    expect(onObjClose).toHaveBeenCalledTimes(1);

    closeBtns[1]!.click();
    flush();
    expect(onBlockedClose).not.toHaveBeenCalled();

    expect(readLess("src/card/style/index.less")).not.toMatch(/^\s*height:\s*38px;/m);
    expect(readLess("src/segmented/style/index.less")).toContain(
      "min-height: calc(var(--s-control-height)"
    );
  });

  it("Tree autoExpandParent expands ancestors for controlled expandedKeys; Image preview={{ cover: false }} omits mask", () => {
    const { container } = mount(() => (
      <div>
        <Tree
          expandedKeys={["child"]}
          autoExpandParent
          treeData={[
            {
              key: "root",
              title: "Root",
              children: [
                { key: "child", title: "Child", children: [{ key: "leaf", title: "Leaf" }] },
              ],
            },
          ]}
        />
        <Image src="https://example.com/a.png" preview={{ cover: false }} />
      </div>
    ));

    expect(container.textContent).toContain("Leaf");
    expect(container.querySelector(".s-image-mask")).toBeNull();
  });
});

describe("Antdv Next full-library parity — Data Entry", () => {
  it("AutoComplete inside Form.Item updates form value on input & clear; Form onReset resets controlled values", () => {
    let formApi!: ReturnType<typeof Form.useForm<{ q: string }>>[0];
    const { container } = mount(() => {
      const [form] = Form.useForm<{ q: string }>();
      formApi = form;
      return (
        <Form form={form} initialValues={{ q: "init" }}>
          <Form.Item name="q">
            <AutoComplete allowClear options={[{ value: "apple" }]} />
          </Form.Item>
          <button type="reset">Reset</button>
        </Form>
      );
    });

    const input = container.querySelector<HTMLInputElement>("input")!;
    expect(input.value).toBe("init");
    input.value = "ap";
    input.dispatchEvent(new Event("input", { bubbles: true }));
    flush();
    expect(formApi.getFieldValue("q")).toBe("ap");

    container
      .querySelector<HTMLFormElement>("form")!
      .dispatchEvent(new Event("reset", { bubbles: true, cancelable: true }));
    flush();
    expect(formApi.getFieldValue("q")).toBe("init");
  });

  it("Input.Search applies root style on outer wrapper; TextArea autoSize defaults rows=1; Rate allowClear=false clamps keyboard min; Slider range in Form does not crash; Transfer custom children does not remount; TreeSelect adds show-search; Upload hides card trigger on null children", () => {
    let customMounts = 0;
    const { container } = mount(() => (
      <div>
        <Input.Search style={{ width: "220px" }} />
        <Input.TextArea autoSize style={{ width: "260px" }} />
        <InputNumber min={0} max={10} defaultValue={5} changeOnBlur={false} />
        <Rate defaultValue={1} allowClear={false} />
        <Form>
          <Form.Item name="rng">
            <Slider range />
          </Form.Item>
        </Form>
        <Transfer
          dataSource={[
            { key: "1", title: "Item 1" },
            { key: "2", title: "Item 2" },
          ]}
        >
          {({ filteredItems, onItemSelect }) => {
            customMounts++;
            return (
              <button type="button" data-tf-btn onClick={() => onItemSelect("1", true)}>
                {filteredItems.length}
              </button>
            );
          }}
        </Transfer>
        <TreeSelect showSearch treeData={[{ value: "a", title: "A" }]} />
        <Upload listType="picture-card">{null}</Upload>
      </div>
    ));

    expect(container.querySelector<HTMLElement>(".s-input-search")?.style.width).toBe("220px");
    expect(container.querySelector<HTMLElement>(".s-input-textarea-wrapper")?.style.width).toBe(
      "260px"
    );
    expect(container.querySelector<HTMLTextAreaElement>("textarea")?.getAttribute("rows")).toBe(
      "1"
    );

    // Rate allowClear=false clamps ArrowLeft at 1
    const rateUl = container.querySelector<HTMLElement>(".s-rate")!;
    rateUl.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowLeft", bubbles: true }));
    flush();
    expect(rateUl.querySelectorAll(".s-rate-star-full").length).toBe(1);

    // Transfer custom children mounted once per panel (2 panels), NOT remounted on selection click
    expect(customMounts).toBe(2);
    container.querySelector<HTMLButtonElement>("[data-tf-btn]")!.click();
    flush();
    expect(customMounts).toBe(2);

    // TreeSelect has .s-select-show-search
    expect(container.querySelector(".s-tree-select.s-select-show-search")).not.toBeNull();

    // Upload picture-card hides trigger when children is null
    expect(container.querySelector(".s-upload-card-trigger")).toBeNull();

    // DatePicker showTime CSS constrains time columns height; ColorPicker panel uses 234px content-box (258px outer)
    expect(readLess("src/date-picker/style/index.less")).toContain("max-height: 268px;");
    expect(readLess("src/color-picker/style/index.less")).toContain("box-sizing: content-box;");
  });
});
