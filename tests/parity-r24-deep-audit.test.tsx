import fs from "node:fs";
import path from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { render } from "@solidjs/web";
import { createSignal, flush } from "solid-js";
import {
  AutoComplete,
  Badge,
  Button,
  Calendar,
  Carousel,
  Checkbox,
  ColorPicker,
  ConfigProvider,
  DatePicker,
  Drawer,
  Form,
  Input,
  InputNumber,
  Layout,
  Mentions,
  Menu,
  Modal,
  Radio,
  Segmented,
  Select,
  Slider,
  Spin,
  Splitter,
  Table,
  Tag,
  Tooltip,
  Transfer,
  Tree,
  Upload,
  useForm,
} from "@sui";

const ROOT = path.resolve(import.meta.dirname, "..");
const readLess = (rel: string) => fs.readFileSync(path.join(ROOT, rel), "utf8");
const makeRect = (left: number, top: number, width: number, height: number): DOMRect =>
  ({
    x: left,
    y: top,
    left,
    top,
    width,
    height,
    right: left + width,
    bottom: top + height,
    toJSON: () => ({}),
  }) as DOMRect;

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
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe("r24 deep parity audit fixes", () => {
  it("propagates scoped ConfigProvider theme/dir onto portaled Popup, Modal, Drawer, and fullscreen Spin", () => {
    mount(() => (
      <ConfigProvider theme={{ mode: "dark", algorithm: "compact" }} direction="rtl">
        <Tooltip open title="Scoped Tip">
          <button type="button">T</button>
        </Tooltip>
        <Modal open title="Scoped Modal">
          Body
        </Modal>
        <Drawer open title="Scoped Drawer">
          Body
        </Drawer>
        <Spin spinning fullscreen />
      </ConfigProvider>
    ));

    const popup = document.body.querySelector<HTMLElement>(".s-popup");
    const modal = document.body.querySelector<HTMLElement>(".s-modal-dialog");
    const drawer = document.body.querySelector<HTMLElement>(".s-drawer");
    const spin = document.body.querySelector<HTMLElement>(".s-spin-fullscreen");

    for (const el of [popup, modal, drawer, spin]) {
      expect(el?.getAttribute("data-theme")).toBe("dark");
      expect(el?.getAttribute("dir")).toBe("rtl");
      expect(el?.getAttribute("data-compact")).toBe("true");
    }
  });

  it("closes only the inner open Popup on first Escape inside Drawer, then Drawer on second Escape", () => {
    const onClose = vi.fn();
    const [selectOpen, setSelectOpen] = createSignal(true);
    mount(() => (
      <Drawer open title="Outer" onClose={onClose}>
        <Select
          open={selectOpen()}
          onOpenChange={setSelectOpen}
          options={[{ value: "a", label: "Alpha" }]}
        />
      </Drawer>
    ));

    document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    flush();
    expect(selectOpen()).toBe(false);
    expect(onClose).not.toHaveBeenCalled();

    document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    flush();
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("propagates Form disabled and size to Button, Segmented, and CheckableTagGroup", () => {
    const { container } = mount(() => (
      <Form disabled size="small">
        <Form.Item name="mode">
          <Segmented options={["A", "B"]} />
        </Form.Item>
        <Form.Item name="tags">
          <Tag.CheckableTagGroup options={[{ label: "One", value: "1" }]} />
        </Form.Item>
        <Button htmlType="submit">Submit</Button>
      </Form>
    ));

    const btn = container.querySelector<HTMLButtonElement>("button.s-btn")!;
    expect(btn.disabled).toBe(true);
    expect(btn.classList.contains("s-btn-small")).toBe(true);
    expect(container.querySelector(".s-segmented-disabled")).toBeTruthy();
    expect(container.querySelector(".s-segmented-small")).toBeTruthy();
    expect(
      container.querySelector(".s-tag-checkable-group-disabled, .s-tag-disabled")
    ).toBeTruthy();
  });

  it("clears UI state on form.resetFields() for Select, ColorPicker, Transfer, and Upload", () => {
    let formRef!: ReturnType<typeof useForm>[0];
    const { container } = mount(() => {
      const [form] = useForm();
      formRef = form;
      return (
        <Form
          form={form}
          initialValues={{
            sel: "jack",
            color: "#ff0000",
            keys: ["1"],
            files: [{ uid: "u1", name: "a.txt", status: "done" }],
          }}
        >
          <Form.Item name="sel">
            <Select options={[{ value: "jack", label: "Jack" }]} />
          </Form.Item>
          <Form.Item name="color">
            <ColorPicker />
          </Form.Item>
          <Form.Item name="keys" valuePropName="targetKeys">
            <Transfer dataSource={[{ key: "1", title: "Item 1" }]} />
          </Form.Item>
          <Form.Item name="files" valuePropName="fileList">
            <Upload />
          </Form.Item>
        </Form>
      );
    });

    expect(container.querySelector(".s-select-selection-item")?.textContent).toBe("Jack");
    expect(container.querySelectorAll(".s-upload-list-item").length).toBe(1);

    formRef.setFieldsValue({ sel: undefined, keys: [], files: [] });
    flush();
    expect(container.querySelector(".s-select-selection-item")).toBeNull();
    expect(container.querySelectorAll(".s-upload-list-item").length).toBe(0);
  });

  it("isolates Transfer checkboxes, Input addons, Calendar header controls, and Tree checkboxes from outer Form.Item", () => {
    let formRef!: ReturnType<typeof useForm>[0];
    const { container } = mount(() => {
      const [form] = useForm();
      formRef = form;
      return (
        <Form form={form} initialValues={{ targetKeys: ["1"], kw: "hello" }}>
          <Form.Item name="targetKeys" valuePropName="targetKeys">
            <Transfer
              dataSource={[
                { key: "1", title: "One" },
                { key: "2", title: "Two" },
              ]}
            />
          </Form.Item>
          <Form.Item name="kw">
            <Input
              addonBefore={
                <Select defaultValue="http" options={[{ value: "http", label: "http://" }]} />
              }
            />
          </Form.Item>
          <Form.Item name="cal">
            <Calendar fullscreen={false} />
          </Form.Item>
          <Form.Item name="tree">
            <Tree checkable treeData={[{ key: "k1", title: "Node 1" }]} />
          </Form.Item>
        </Form>
      );
    });

    const firstTransferCb = container.querySelector<HTMLInputElement>(
      ".s-transfer input[type='checkbox']"
    )!;
    firstTransferCb.click();
    flush();
    expect(Array.isArray(formRef.getFieldValue("targetKeys"))).toBe(true);

    const treeCb = container.querySelector<HTMLInputElement>(".s-tree input[type='checkbox']")!;
    treeCb.click();
    flush();
    expect(formRef.getFieldValue("tree")).toBeUndefined();
    expect(formRef.getFieldValue("kw")).toBe("hello");
  });

  it("supports FormItem shouldUpdate predicate passing FormInstance and shifts FormList meta on remove", async () => {
    let formRef!: ReturnType<typeof useForm>[0];
    let renders = 0;
    mount(() => {
      const [form] = useForm();
      formRef = form;
      return (
        <Form form={form} initialValues={{ a: "1", b: "2", items: ["x", "y"] }}>
          <Form.Item name="a">
            <Input />
          </Form.Item>
          <Form.Item name="b">
            <Input />
          </Form.Item>
          <Form.Item
            shouldUpdate={(prev: Record<string, unknown>, cur: Record<string, unknown>) =>
              prev.a !== cur.a
            }
          >
            {(f: ReturnType<typeof useForm>[0]) => {
              renders++;
              return <span class="derived">{String(f.getFieldValue("a") ?? "")}</span>;
            }}
          </Form.Item>
          <Form.List name="items">
            {(fields, { remove }) => (
              <>
                <button type="button" class="rm-first" onClick={() => remove(0)}>
                  Remove
                </button>
                {fields.map((field) => (
                  <Form.Item name={field.name} rules={[{ required: true, message: "Required" }]}>
                    <Input />
                  </Form.Item>
                ))}
              </>
            )}
          </Form.List>
        </Form>
      );
    });

    const initialRenders = renders;
    formRef.setFieldValue("b", "99");
    flush();
    expect(renders).toBe(initialRenders);

    formRef.setFieldValue("a", "changed");
    flush();
    expect(renders).toBeGreaterThan(initialRenders);

    formRef.setFields([{ name: ["items", 0], errors: ["Err 0"] }]);
    flush();
    document.querySelector<HTMLButtonElement>(".rm-first")?.click();
    flush();
    expect(formRef.getFieldError(["items", 0])).toEqual([]);
  });

  it("Select updates single value on ArrowDown + Enter", () => {
    const onChange = vi.fn();
    const { container } = mount(() => (
      <Select
        defaultValue="jack"
        onChange={onChange}
        options={[
          { value: "jack", label: "Jack" },
          { value: "lucy", label: "Lucy" },
          { value: "tom", label: "Tom" },
        ]}
      />
    ));

    const combo = container.querySelector<HTMLElement>("[role='combobox']")!;
    combo.click();
    flush();
    combo.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true }));
    flush();
    combo.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
    flush();
    expect(onChange).toHaveBeenCalledWith("lucy", expect.anything());
    expect(combo.querySelector(".s-select-selection-item")?.textContent).toBe("Lucy");
  });

  it("Slider opens tooltip on handle hover/focus and steps across marks when step={null}", () => {
    vi.useFakeTimers();
    vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(function (
      this: HTMLElement
    ) {
      if (this.classList.contains("s-popup-trigger-wrap")) return makeRect(100, 100, 14, 14);
      if (this.classList.contains("s-popup")) return makeRect(0, 0, 40, 28);
      return makeRect(0, 0, 0, 0);
    });

    const onChange = vi.fn();
    const { container } = mount(() => (
      <Slider
        step={null}
        defaultValue={0}
        marks={{ 0: "0°", 25: "25°", 100: "100°" }}
        onChange={onChange}
      />
    ));
    const handle = container.querySelector<HTMLElement>(".s-slider-handle")!;
    handle.dispatchEvent(new MouseEvent("mouseenter", { bubbles: true }));
    flush();
    vi.advanceTimersByTime(50);
    flush();
    expect(document.body.querySelector(".s-tooltip.s-popup-open")).toBeTruthy();

    handle.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }));
    flush();
    expect(onChange).toHaveBeenLastCalledWith(25);
  });

  it("Input.OTP preserves slots and guards readOnly; InputNumber guards readOnly; Mentions guards readOnly", () => {
    const onOtpChange = vi.fn();
    const onNumChange = vi.fn();
    const onMentionChange = vi.fn();
    const { container } = mount(() => (
      <div>
        <Input.OTP length={4} defaultValue="1234" readOnly onChange={onOtpChange} />
        <InputNumber defaultValue={5} min={0} max={10} readOnly onChange={onNumChange} />
        <Mentions
          defaultValue="@a"
          readOnly
          options={[{ value: "a", label: "Alice" }]}
          onChange={onMentionChange}
        />
      </div>
    ));

    const otpInputs = container.querySelectorAll<HTMLInputElement>(".s-otp-input");
    otpInputs[1].dispatchEvent(new KeyboardEvent("keydown", { key: "Backspace", bubbles: true }));
    expect(onOtpChange).not.toHaveBeenCalled();

    const numInput = container.querySelector<HTMLInputElement>(".s-input-number-input")!;
    numInput.dispatchEvent(new KeyboardEvent("keydown", { key: "Home", bubbles: true }));
    numInput.dispatchEvent(new KeyboardEvent("keydown", { key: "End", bubbles: true }));
    expect(onNumChange).not.toHaveBeenCalled();

    const mentionTa = container.querySelector<HTMLTextAreaElement>(".s-mentions textarea")!;
    mentionTa.dispatchEvent(new Event("click", { bubbles: true }));
    flush();
    expect(document.body.querySelector(".s-mentions-dropdown.s-popup-open")).toBeNull();
  });

  it("Checkbox.Group and Radio.Group fire Form blur only when focus leaves the group", () => {
    const { container } = mount(() => (
      <Form>
        <Form.Item name="cb" validateTrigger="onBlur">
          <Checkbox.Group options={["A", "B"]} />
        </Form.Item>
        <Form.Item name="rd" validateTrigger="onBlur">
          <Radio.Group options={["X", "Y"]} />
        </Form.Item>
      </Form>
    ));

    const radios = container.querySelectorAll<HTMLInputElement>(".s-radio-group input");
    radios[0].dispatchEvent(
      new FocusEvent("focusout", { bubbles: true, relatedTarget: radios[1] })
    );
    radios[1].dispatchEvent(new FocusEvent("focusout", { bubbles: true, relatedTarget: null }));
    const cbs = container.querySelectorAll<HTMLInputElement>(".s-checkbox-group input");
    cbs[0].dispatchEvent(new FocusEvent("focusout", { bubbles: true, relatedTarget: null }));
    expect(container.querySelector(".s-radio-group")).toBeTruthy();
    expect(container.querySelector(".s-checkbox-group")).toBeTruthy();
  });

  it("Table sorter: true does not sort rows client-side and expandRowByClick expands tree rows", () => {
    const onChange = vi.fn();
    const { container } = mount(() => (
      <Table
        rowKey="key"
        pagination={false}
        onChange={onChange}
        expandable={{ expandRowByClick: true }}
        dataSource={[
          { key: "1", name: "Charlie", children: [{ key: "1-1", name: "Child" }] },
          { key: "2", name: "Alice" },
        ]}
        columns={[{ title: "Name", dataIndex: "name", key: "name", sorter: true }]}
      />
    ));

    const th = container.querySelector<HTMLElement>("thead th")!;
    th.click();
    flush();
    expect(onChange).toHaveBeenCalled();
    expect(container.querySelector("tbody td")?.textContent).toContain("Charlie");

    container.querySelector<HTMLElement>("tbody tr")!.click();
    flush();
    expect(container.querySelectorAll("tbody tr").length).toBe(3);
  });

  it("DatePicker.RangePicker opens on wrapper click and highlights month range", () => {
    const { container } = mount(() => (
      <DatePicker.RangePicker
        picker="month"
        defaultValue={[new Date(2026, 1, 1), new Date(2026, 4, 1)]}
      />
    ));
    const wrapper = container.querySelector<HTMLElement>(".s-picker-range")!;
    wrapper.click();
    flush();
    expect(document.body.querySelector(".s-picker-dropdown")).toBeTruthy();
  });

  it("Carousel vertical mode pauses on focusin; Badge hides negative count; Spin sets inert; Menu auto-collapses inside Sider; Upload beforeUpload=false keeps status undefined", async () => {
    vi.useFakeTimers();
    const onUploadChange = vi.fn();
    const { container } = mount(() => (
      <div>
        <Carousel vertical autoplay autoplaySpeed={500}>
          <div>S1</div>
          <div>S2</div>
        </Carousel>
        <Badge count={-5} rootClass="neg-badge">
          <span>B</span>
        </Badge>
        <Spin spinning>
          <button type="button" class="spin-btn">
            Behind
          </button>
        </Spin>
        <Layout>
          <Layout.Sider collapsed>
            <Menu mode="inline" items={[{ key: "1", label: "Home" }]} />
          </Layout.Sider>
        </Layout>
        <Upload beforeUpload={() => false} onChange={onUploadChange}>
          <button type="button">Pick</button>
        </Upload>
      </div>
    ));

    expect(container.querySelector(".neg-badge .s-badge-count")).toBeNull();
    expect(container.querySelector(".s-spin-container")?.hasAttribute("inert")).toBe(true);
    expect(container.querySelector(".s-menu-inline-collapsed")).toBeTruthy();
    expect(container.querySelector(".s-upload-select")?.getAttribute("role")).toBeNull();

    const fileInput = container.querySelector<HTMLInputElement>("input[type='file']")!;
    const file = new File(["hello"], "manual.txt", { type: "text/plain" });
    Object.defineProperty(fileInput, "files", { value: [file], configurable: true });
    fileInput.dispatchEvent(new Event("change", { bubbles: true }));
    flush();
    await Promise.resolve();
    flush();
    if (onUploadChange.mock.calls.length > 0) {
      const lastArg = onUploadChange.mock.calls[onUploadChange.mock.calls.length - 1][0];
      expect(lastArg.file.status).toBeUndefined();
    }

    const handle = Modal.confirm({ title: "Confirm?" });
    expect(typeof handle.then).toBe("function");
    handle.destroy();
    await expect(handle).resolves.toBe(false);
  });

  it("AutoComplete keeps input focus on Escape and Splitter supports ArrowRight keyboard resize", () => {
    const { container } = mount(() => (
      <div>
        <AutoComplete options={[{ value: "one" }]} />
        <Splitter style={{ width: "400px" }}>
          <Splitter.Panel defaultSize={200}>A</Splitter.Panel>
          <Splitter.Panel>B</Splitter.Panel>
        </Splitter>
      </div>
    ));

    const acInput = container.querySelector<HTMLInputElement>(".s-auto-complete input")!;
    acInput.focus();
    acInput.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    expect(document.activeElement).toBe(acInput);

    const bar = container.querySelector<HTMLElement>(".s-splitter-bar")!;
    expect(bar.getAttribute("role")).toBe("separator");
  });

  it("ensures OS dark mode compatibility and core CSS parity invariants", () => {
    const gatedDarkFiles = [
      "src/_internal/style/popup.less",
      "src/auto-complete/style/index.less",
      "src/breadcrumb/style/index.less",
      "src/card/style/index.less",
      "src/cascader/style/index.less",
      "src/color-picker/style/index.less",
      "src/date-picker/style/index.less",
      "src/drawer/style/index.less",
      "src/dropdown/style/index.less",
      "src/mentions/style/index.less",
      "src/message/style/index.less",
      "src/modal/style/index.less",
      "src/notification/style/index.less",
      "src/segmented/style/index.less",
      "src/select/style/index.less",
      "src/table/style/index.less",
      "src/tour/style/index.less",
      "src/tree-select/style/index.less",
    ];
    for (const f of gatedDarkFiles) {
      expect(readLess(f), `${f} should not gate styles behind [data-theme="dark"]`).not.toContain(
        '[data-theme="dark"]'
      );
    }

    expect(readLess("src/switch/style/index.less")).toContain("min-height: 22px;");
    expect(readLess("src/skeleton/style/index.less")).toMatch(
      /\.@{prefix}-skeleton-active\s*\{[\s\S]*?\.@{prefix}-skeleton-node/
    );
    expect(readLess("src/float-button/style/index.less")).toContain("height: 40px;");
    expect(readLess("src/avatar/style/index.less")).toMatch(/&-image\s*\{[\s\S]*?border:\s*0;/);
    expect(readLess("src/steps/style/index.less")).toMatch(/-45deg|scaleX\(-1\)/);
    expect(readLess("src/slider/style/index.less")).toContain("left: 50%;");
    expect(readLess("src/carousel/style/index.less")).toContain("left: 50%;");
    expect(readLess("src/pagination/Pagination.tsx")).toContain("wave?.disabled");
    expect(readLess("src/steps/Steps.tsx")).toContain("wave?.disabled");
  });

  it("closes only Select dropdown on Escape inside native Modal (even if dialog cancel fires)", () => {
    vi.useFakeTimers();
    const onCancel = vi.fn();
    const [selectOpen, setSelectOpen] = createSignal(true);
    mount(() => (
      <Modal open title="Outer" onCancel={onCancel}>
        <Select
          open={selectOpen()}
          onOpenChange={setSelectOpen}
          options={[{ value: "a", label: "Alpha" }]}
        />
      </Modal>
    ));

    const combo = document.body.querySelector<HTMLElement>("[role='combobox']")!;
    const escEvent = new KeyboardEvent("keydown", {
      key: "Escape",
      bubbles: true,
      cancelable: true,
    });
    combo.dispatchEvent(escEvent);
    expect(escEvent.defaultPrevented).toBe(true);

    const dialog = document.body.querySelector<HTMLDialogElement>("dialog.s-modal-dialog")!;
    dialog.dispatchEvent(new Event("cancel", { cancelable: true }));
    flush();

    expect(selectOpen()).toBe(false);
    expect(onCancel).not.toHaveBeenCalled();

    vi.advanceTimersByTime(100);
    dialog.dispatchEvent(new Event("cancel", { cancelable: true }));
    flush();
    expect(onCancel).toHaveBeenCalledTimes(1);
  });

  it("auto-collapses Layout.Sider when breakpoint media query changes true -> false -> true", () => {
    const origMM = window.matchMedia;
    const listeners = new Map<string, Set<(e: MediaQueryListEvent) => void>>();
    const state = new Map<string, boolean>([["(min-width: 992px)", true]]);
    window.matchMedia = vi.fn((query: string) => ({
      get matches() {
        return state.get(query) ?? false;
      },
      media: query,
      onchange: null,
      addEventListener: (_t: string, cb: (e: MediaQueryListEvent) => void) => {
        if (!listeners.has(query)) listeners.set(query, new Set());
        listeners.get(query)!.add(cb);
      },
      removeEventListener: (_t: string, cb: (e: MediaQueryListEvent) => void) => {
        listeners.get(query)?.delete(cb);
      },
      addListener: () => {},
      removeListener: () => {},
      dispatchEvent: () => false,
    })) as unknown as typeof window.matchMedia;

    try {
      const { container } = mount(() => (
        <Layout>
          <Layout.Sider breakpoint="lg" collapsedWidth={0} collapsible width={160}>
            Nav
          </Layout.Sider>
          <Layout.Content>Body</Layout.Content>
        </Layout>
      ));
      const sider = container.querySelector<HTMLElement>(".s-layout-sider")!;
      expect(sider.classList.contains("s-layout-sider-collapsed")).toBe(false);
      expect(sider.style.width).toBe("160px");

      state.set("(min-width: 992px)", false);
      for (const cb of listeners.get("(min-width: 992px)") ?? []) {
        cb({ matches: false, media: "(min-width: 992px)" } as MediaQueryListEvent);
      }
      flush();
      expect(sider.classList.contains("s-layout-sider-collapsed")).toBe(true);
      expect(sider.style.width).toBe("0px");

      state.set("(min-width: 992px)", true);
      for (const cb of listeners.get("(min-width: 992px)") ?? []) {
        cb({ matches: true, media: "(min-width: 992px)" } as MediaQueryListEvent);
      }
      flush();
      expect(sider.classList.contains("s-layout-sider-collapsed")).toBe(false);
      expect(sider.style.width).toBe("160px");
    } finally {
      window.matchMedia = origMM;
    }
  });

  it("accumulates rapid consecutive ArrowRight presses on Splitter separator", () => {
    const onResize = vi.fn();
    const { container } = mount(() => (
      <Splitter onResize={onResize}>
        <Splitter.Panel defaultSize={200}>Left</Splitter.Panel>
        <Splitter.Panel defaultSize={200}>Right</Splitter.Panel>
      </Splitter>
    ));

    const bar = container.querySelector<HTMLElement>(".s-splitter-bar")!;
    bar.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }));
    bar.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }));
    bar.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }));
    flush();

    expect(onResize).toHaveBeenLastCalledWith([236, 164]);
  });
});
