import fs from "node:fs";
import path from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { render } from "@solidjs/web";
import { createSignal, flush } from "solid-js";
import {
  AutoComplete,
  Avatar,
  Badge,
  Cascader,
  ColorPicker,
  ConfigProvider,
  DatePicker,
  Dropdown,
  Flex,
  Form,
  Image,
  Input,
  InputNumber,
  Listy,
  Mentions,
  Menu,
  Modal,
  Pagination,
  Select,
  Slider,
  Steps,
  Table,
  Tabs,
  Tag,
  TimePicker,
  Transfer,
  Tree,
  TreeSelect,
  Upload,
  message,
  notification,
} from "@sui";
import { Popup } from "../src/_internal/Popup";
import { isTopLayerAnimTarget } from "../src/_utils/dom";

const ROOT = path.resolve(import.meta.dirname, "..");
const readLess = (rel: string) => fs.readFileSync(path.join(ROOT, rel), "utf8");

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
  ConfigProvider.config({
    prefixCls: undefined,
    direction: undefined,
    theme: undefined,
    locale: undefined,
    holderRender: undefined,
  });
  message.destroy();
  notification.destroy();
  document.documentElement.removeAttribute("dir");
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe("r29 Round-7 specialized parity audit regressions", () => {
  it("Avatar, Badge, and Transfer never throw SolidJS 2.0 scope errors or duplicate JSX children", () => {
    let iconMounts = 0;
    function ReactiveIcon() {
      iconMounts += 1;
      const [label] = createSignal("U");
      return <span class="reactive-icon">{label()}</span>;
    }

    let transferRenders = 0;
    const { container } = mount(() => (
      <div>
        <Avatar icon={<ReactiveIcon />} />
        <Badge count={5}>
          <Avatar shape="square" icon={<ReactiveIcon />} />
        </Badge>
        <Transfer
          dataSource={[
            { key: "read", title: "Read", description: "Read access" },
            { key: "write", title: "Write", description: "Write access" },
          ]}
          targetKeys={["write"]}
          render={(item) => {
            transferRenders += 1;
            return {
              label: (
                <Flex align="center" gap="small">
                  <span>{item.title}</span>
                  <Tag color="blue">{item.key}</Tag>
                </Flex>
              ),
              value: `${item.title} - ${item.description}`,
            };
          }}
        />
      </div>
    ));

    expect(iconMounts).toBe(2);
    expect(container.querySelectorAll(".reactive-icon").length).toBe(2);
    expect(transferRenders).toBe(2);
    expect(container.querySelectorAll(".s-transfer-list-content-item").length).toBe(2);
    expect(container.querySelectorAll(".s-transfer .s-tag").length).toBe(2);
  });

  it("Image PreviewLightbox keeps DOM stable across transforms, supports double-click zoom, guards horizontal wheel & pan rebound, and populates actionsRender info", () => {
    const onTransform = vi.fn();
    let capturedInfo:
      | {
          image?: { url: string; alt?: string; width?: number | string; height?: number | string };
          icons?: Record<string, unknown>;
          actions: { onClose?: () => void; onActive?: (offset: number) => void };
          transform: { scale: number };
        }
      | undefined;

    const { container } = mount(() => (
      <Image
        src="https://example.com/photo.png"
        alt="Sample"
        width={200}
        height={120}
        styles={{ popup: { mask: { opacity: 0.4 } } }}
        preview={{
          onTransform,
          imageRender: (node) => <div class="custom-img-wrap">{node}</div>,
          actionsRender: (node, info) => {
            capturedInfo = info;
            return (
              <div class="custom-toolbar-wrap">
                {node}
                <span class="live-scale">{info.transform.scale}</span>
              </div>
            );
          },
        }}
      />
    ));

    container.querySelector<HTMLElement>(".s-image-mask")!.click();
    flush();

    const dialog = container.querySelector<HTMLDialogElement>("dialog.s-image-preview-dialog")!;
    expect(dialog).not.toBeNull();
    const maskEl = dialog.querySelector<HTMLElement>(".s-image-preview-mask")!;
    expect(maskEl).not.toBeNull();
    expect(maskEl.style.opacity).toBe("0.4");
    expect(dialog.style.opacity).toBe("");

    const imgBefore = dialog.querySelector<HTMLImageElement>("img.s-image-preview-img")!;
    const zoomInBtnBefore = dialog.querySelector<HTMLButtonElement>(
      "button.s-image-preview-action:last-child"
    )!;
    expect(capturedInfo?.image?.url).toBe("https://example.com/photo.png");
    expect(capturedInfo?.image?.width).toBe(200);
    expect(capturedInfo?.icons?.zoomInIcon).toBeTruthy();
    expect(typeof capturedInfo?.actions.onClose).toBe("function");

    // Click zoom in — must NOT recreate <img> or toolbar button DOM
    zoomInBtnBefore.click();
    flush();
    expect(dialog.querySelector("img.s-image-preview-img")).toBe(imgBefore);
    expect(dialog.querySelector("button.s-image-preview-action:last-child")).toBe(zoomInBtnBefore);
    expect(dialog.querySelector(".live-scale")?.textContent).toBe("1.5");

    // Double-click at 1.5x resets to 1x with action "doubleClick"; double-click at 1x zooms to 1.5x
    imgBefore.dispatchEvent(
      new MouseEvent("dblclick", { bubbles: true, clientX: 100, clientY: 100 })
    );
    flush();
    expect(onTransform).toHaveBeenLastCalledWith(
      expect.objectContaining({
        action: "doubleClick",
        transform: expect.objectContaining({ scale: 1, x: 0, y: 0 }),
      })
    );
    imgBefore.dispatchEvent(
      new MouseEvent("dblclick", { bubbles: true, clientX: 100, clientY: 100 })
    );
    flush();
    expect(onTransform).toHaveBeenLastCalledWith(
      expect.objectContaining({
        action: "doubleClick",
        transform: expect.objectContaining({ scale: 1.5 }),
      })
    );

    // Reset back to 1x, then horizontal wheel (deltaY === 0) must NOT emit zoomOut
    imgBefore.dispatchEvent(new MouseEvent("dblclick", { bubbles: true }));
    flush();
    const callsBeforeWheel = onTransform.mock.calls.length;
    dialog.dispatchEvent(
      new WheelEvent("wheel", { bubbles: true, cancelable: true, deltaX: 40, deltaY: 0 })
    );
    flush();
    expect(onTransform.mock.calls.length).toBe(callsBeforeWheel);

    // Drag unzoomed image and release — snaps back to (0, 0) and stage click does not close
    imgBefore.dispatchEvent(
      new PointerEvent("pointerdown", { bubbles: true, button: 0, clientX: 100, clientY: 100 })
    );
    imgBefore.dispatchEvent(
      new PointerEvent("pointermove", { bubbles: true, clientX: 240, clientY: 180 })
    );
    imgBefore.dispatchEvent(
      new PointerEvent("pointerup", { bubbles: true, clientX: 240, clientY: 180 })
    );
    flush();
    expect(imgBefore.style.transform).toContain("translate3d(0px, 0px, 0)");

    const stage = dialog.querySelector<HTMLElement>(".s-image-preview-stage")!;
    stage.click();
    flush();
    expect(dialog.hasAttribute("open")).toBe(true);
  });

  it("Image honors ConfigProvider preview={false}, preview.mask={false} keeps thumbnail cover, height-only auto width, and PreviewGroup skips preview={false} items", () => {
    const { container } = mount(() => (
      <div>
        <ConfigProvider image={{ preview: false }}>
          <div data-cfg-disabled>
            <Image src="https://example.com/1.png" />
          </div>
        </ConfigProvider>
        <div data-mask-false>
          <Image src="https://example.com/2.png" height={180} preview={{ mask: false }} />
        </div>
        <div data-group>
          <Image.PreviewGroup>
            <Image src="https://example.com/a.png" width={100} />
            <Image src="https://example.com/b.png" preview={false} />
          </Image.PreviewGroup>
        </div>
      </div>
    ));

    expect(container.querySelector("[data-cfg-disabled] .s-image-mask")).toBeNull();
    const maskFalseImg = container.querySelector<HTMLImageElement>(
      "[data-mask-false] .s-image-img"
    )!;
    expect(maskFalseImg.style.width).toBe("auto");
    expect(maskFalseImg.style.height).toBe("100%");
    expect(container.querySelector("[data-mask-false] .s-image-mask")).not.toBeNull();

    // Open PreviewGroup — only 1 previewable image registered, so nav buttons are absent
    container.querySelector<HTMLElement>("[data-group] .s-image-mask")!.click();
    flush();
    const dialog = container.querySelector<HTMLDialogElement>(
      "[data-group] dialog.s-image-preview-dialog"
    )!;
    expect(dialog).not.toBeNull();
    expect(dialog.querySelector(".s-image-preview-nav")).toBeNull();
  });

  it("Prefix-safe top-layer exit matcher, global ConfigProvider direction reset, Dropdown.Button function semantics, Cascader styles, and static global config", () => {
    const el1 = document.createElement("div");
    el1.className = "corp-drawer-content";
    const el2 = document.createElement("img");
    el2.className = "ant-upload-preview-img";
    const el3 = document.createElement("div");
    el3.setAttribute("data-top-layer-anim", "");
    expect(isTopLayerAnimTarget(el1)).toBe(true);
    expect(isTopLayerAnimTarget(el2)).toBe(true);
    expect(isTopLayerAnimTarget(el3)).toBe(true);

    // Global ConfigProvider direction cleans up when reset to undefined
    const [dir, setDir] = createSignal<"rtl" | undefined>("rtl");
    mount(() => (
      <ConfigProvider global direction={dir()}>
        <div />
      </ConfigProvider>
    ));
    expect(document.documentElement.getAttribute("dir")).toBe("rtl");
    setDir(undefined);
    flush();
    expect(document.documentElement.getAttribute("dir")).toBeNull();

    // Dropdown.Button preserves function-form ConfigProvider classes/styles
    const { container: ddContainer } = mount(() => (
      <ConfigProvider
        dropdown={{
          classes: () => ({ root: "drop-root", item: "fn-dd-item" }),
          styles: () => ({ root: { opacity: 0.9 }, item: { padding: "6px" } }),
        }}
      >
        <Dropdown.Button open menu={{ items: [{ key: "1", label: "Action 1" }] }}>
          Actions
        </Dropdown.Button>
      </ConfigProvider>
    ));
    const ddItem = document.body.querySelector<HTMLElement>(".fn-dd-item");
    expect(ddItem).not.toBeNull();
    expect(ddItem?.style.padding).toBe("6px");
    expect(ddContainer.querySelector(".s-dropdown-button")).not.toBeNull();

    // Cascader merges column + popup.list styles and option + popup.listItem styles
    const { container: casContainer } = mount(() => (
      <ConfigProvider renderEmpty={(name) => <span class="custom-empty">{`Empty-${name}`}</span>}>
        <Cascader
          open
          options={[
            { value: "z", label: "Zhejiang", children: [{ value: "h", label: "Hangzhou" }] },
          ]}
          styles={{
            column: { "min-width": "140px" },
            option: { "font-weight": 700 },
            popup: { list: { padding: "8px" }, listItem: { "letter-spacing": "1px" } },
          }}
        />
        <AutoComplete open options={[]} />
      </ConfigProvider>
    ));
    const col = document.body.querySelector<HTMLElement>(".s-cascader-menu")!;
    const opt = document.body.querySelector<HTMLElement>(".s-cascader-menu-item")!;
    expect(col.style.minWidth).toBe("140px");
    expect(col.style.padding).toBe("8px");
    expect(opt.style.fontWeight).toBe("700");
    expect(opt.style.letterSpacing).toBe("1px");
    expect(document.body.textContent).toContain("Empty-AutoComplete");
    expect(casContainer).toBeTruthy();

    // Static message / notification / Modal.confirm honor ConfigProvider.config({ prefixCls })
    ConfigProvider.config({ prefixCls: "corp" });
    message.info("Hello Corp");
    notification.open({ message: "Corp Notice" });
    const modalRef = Modal.confirm({ title: "Corp Confirm" });
    flush();
    expect(document.body.querySelector(".corp-message")).not.toBeNull();
    expect(document.body.querySelector(".corp-notification-list")).not.toBeNull();
    expect(document.body.querySelector(".corp-modal")).not.toBeNull();
    modalRef.destroy();
    flush();
  });

  it("Data Entry RTL & Compact & ConfigProvider parity across DatePicker, TimeRangePicker, Slider, ColorPicker, InputNumber, Input.Search, Select, TreeSelect, Upload, Mentions, Form", () => {
    const { container } = mount(() => (
      <ConfigProvider
        direction="rtl"
        inputSearch={{ allowClear: true }}
        rangePicker={{ separator: "~" }}
        form={{ tooltip: { icon: <span class="cfg-tip-icon">?</span> } }}
        renderEmpty={(name) => <span class="r7-empty">{`None:${name}`}</span>}
      >
        <div data-r7-entry>
          <DatePicker.RangePicker />
          <TimePicker.RangePicker />
          <Slider defaultValue={30} />
          <InputNumber addonBefore="+" style={{ width: "100%" }} />
          <Input.Search defaultValue="abc" />
          <Select open options={[]} />
          <TreeSelect open treeData={[]} />
          <Form>
            <Form.Item label="Field" tooltip="Help text">
              <Input />
            </Form.Item>
          </Form>
        </div>
      </ConfigProvider>
    ));

    // RangePicker default separator uses ConfigProvider rangePicker.separator; without it flips to "←" in RTL
    const { container: rtlDefaultRange } = mount(() => (
      <ConfigProvider direction="rtl">
        <DatePicker.RangePicker />
      </ConfigProvider>
    ));
    expect(rtlDefaultRange.querySelector(".s-picker-range-separator")?.textContent).toBe("←");
    expect(container.querySelector(".s-picker-range-separator")?.textContent).toBe("~");
    expect(container.querySelectorAll(".s-picker-range-separator")[1]?.textContent).toBe("~");

    // Slider RTL uses right: 30% instead of left
    const sliderHandle = container.querySelector<HTMLElement>(".s-slider-handle-wrap")!;
    const sliderTrack = container.querySelector<HTMLElement>(".s-slider-track")!;
    expect(sliderHandle.style.right).toBe("30%");
    expect(sliderHandle.style.left).toBe("");
    expect(sliderTrack.style.right).toBe("0%");
    expect(sliderTrack.style.width).toBe("30%");

    // InputNumber addon wrapper receives -rtl and root width without duplicating on inner input
    const inWrap = container.querySelector<HTMLElement>(".s-input-number-group-wrapper")!;
    const inInner = inWrap.querySelector<HTMLElement>(".s-input-number")!;
    expect(inWrap.classList.contains("s-input-number-group-wrapper-rtl")).toBe(true);
    expect(inWrap.style.width).toBe("100%");
    expect(inInner.style.width).toBe("");

    // Input.Search inherits inputSearch.allowClear
    expect(container.querySelector(".s-input-clear-icon")).not.toBeNull();

    // Form.Item inherits form.tooltip icon
    expect(container.querySelector(".cfg-tip-icon")).not.toBeNull();

    // Select & TreeSelect consume renderEmpty
    expect(document.body.textContent).toContain("None:Select");
    expect(document.body.textContent).toContain("None:TreeSelect");

    // Static CSS audits for Compact / RTL parity
    const colorLess = readLess("src/color-picker/style/index.less");
    expect(colorLess).toContain("calc(var(--s-control-height) - 8px)");
    expect(colorLess).toContain("direction: ltr");
    const mentionsLess = readLess("src/mentions/style/index.less");
    expect(mentionsLess).toContain('[data-compact="true"]');
    const uploadLess = readLess("src/upload/style/index.less");
    expect(uploadLess).toContain("--s-upload-card-size: 89.25px");
    const selectLess = readLess("src/select/style/index.less");
    expect(selectLess).toContain("min-height: var(--s-control-height)");
    expect(selectLess).toContain("calc(var(--s-control-height) - 8px)");
    expect(selectLess).toContain("padding-inline-start: 8px");
    expect(selectLess).toContain("padding-inline-start: 5px");
    const treeSelectLess = readLess("src/tree-select/style/index.less");
    expect(treeSelectLess).toContain("tree-select-rtl");

    // Upload preview dialog receives scoped theme/dir attributes
    const { container: upContainer } = mount(() => (
      <ConfigProvider theme={{ mode: "dark" }} direction="rtl">
        <Upload
          listType="picture-card"
          fileList={[{ uid: "1", name: "a.png", status: "done", url: "https://example.com/a.png" }]}
        />
      </ConfigProvider>
    ));
    upContainer.querySelector<HTMLImageElement>(".s-upload-card-item img")?.click();
    flush();
    const upDialog = upContainer.querySelector<HTMLDialogElement>("dialog.s-upload-preview-modal");
    expect(upDialog?.getAttribute("data-theme")).toBe("dark");
    expect(upDialog?.getAttribute("dir")).toBe("rtl");
  });

  it("Steps panel removes seam arrow-bg, Tree & Pagination honor componentDisabled, Table/Listy honor ConfigProvider, and Popup cleans focusout timer on unmount", () => {
    vi.useFakeTimers();

    const { container } = mount(() => (
      <ConfigProvider
        componentDisabled
        renderEmpty={(name) => <span class="disp-empty">{`Empty:${name}`}</span>}
        transformCellText={({ text }) => `[${String(text)}]`}
      >
        <div>
          <Steps
            type="panel"
            current={0}
            onChange={() => {}}
            items={[{ title: "S1" }, { title: "S2" }]}
          />
          <Tree treeData={[{ key: "1", title: "Node 1" }]} />
          <Pagination total={50} current={1} />
          <Table
            columns={[{ title: "Name", dataIndex: "name", key: "name" }]}
            dataSource={[{ key: "1", name: "Ada" }]}
          />
          <Table columns={[{ title: "Name", dataIndex: "name", key: "name" }]} dataSource={[]} />
          <Listy items={[]} itemRender={(x) => <div>{String(x)}</div>} />
          <Tabs items={[{ key: "1", label: "Tab 1", children: "A" }]} />
          <Menu
            mode="vertical"
            items={[{ key: "sub", label: "Sub", children: [{ key: "c1", label: "Child" }] }]}
          />
          <ColorPicker defaultValue="#1677ff" />
        </div>
      </ConfigProvider>
    ));

    // Steps panel has no separate arrow-bg polygon, uses opaque color-mix + 2px overlap, and never triggers wave on click
    expect(container.querySelector(".s-steps-panel-arrow-bg")).toBeNull();
    const panelStep = container.querySelector<HTMLElement>(".s-steps-type-panel .s-steps-item")!;
    vi.spyOn(panelStep, "getBoundingClientRect").mockReturnValue(new DOMRect(0, 0, 120, 64));
    panelStep.click();
    flush();
    expect(document.querySelectorAll(".s-wave").length).toBe(0);
    const stepsLess = readLess("src/steps/style/index.less");
    expect(stepsLess).toContain("inset-inline-start: calc(100% - 2px)");
    expect(stepsLess).not.toContain("var(--s-color-fill-tertiary), var(--s-color-bg-container)");

    // Tree & Pagination honor componentDisabled + Tree has Compact CSS
    expect(
      container.querySelector(".s-pagination")?.classList.contains("s-pagination-disabled")
    ).toBe(true);
    expect(
      container.querySelector(".s-tree-treenode")?.classList.contains("s-tree-treenode-disabled")
    ).toBe(true);
    const treeLess = readLess("src/tree/style/index.less");
    expect(treeLess).toContain('[data-compact="true"]');

    // Table transformCellText + Table/Listy renderEmpty
    expect(container.textContent).toContain("[Ada]");
    expect(container.textContent).toContain("Empty:Table");
    expect(container.textContent).toContain("Empty:List");

    // Popup focusout timer does not fire onOpenChange(false) after unmount
    const onOpenChange = vi.fn();
    const pop = mount(() => (
      <Popup trigger="focus" defaultOpen onOpenChange={onOpenChange} overlay={() => <div>Tip</div>}>
        <button type="button" class="pop-btn">
          Focus
        </button>
      </Popup>
    ));
    const btn = pop.container.querySelector<HTMLButtonElement>(".pop-btn")!;
    btn.dispatchEvent(new FocusEvent("focusout", { bubbles: true }));
    pop.cleanup();
    vi.runAllTimers();
    expect(onOpenChange).not.toHaveBeenCalled();
  });

  it("Controlled Mentions, Input, TextArea, and Input.OTP work with SolidJS 2.0 batched signal updates while still snapping back frozen values", () => {
    const [mentionVal, setMentionVal] = createSignal("");
    const [inputVal, setInputVal] = createSignal("hi");
    const [otpVal, setOtpVal] = createSignal("");

    const { container } = mount(() => (
      <div>
        <div data-ctrl-mentions>
          <Mentions
            value={mentionVal()}
            onChange={(v) => setMentionVal(v)}
            options={[
              { value: "alice", label: "Alice Chen" },
              { value: "bob", label: "Bob Wang" },
            ]}
          />
        </div>
        <div data-frozen-mentions>
          <Mentions value="locked" options={[{ value: "alice", label: "Alice Chen" }]} />
        </div>
        <div data-ctrl-input>
          <Input value={inputVal()} onChange={(e) => setInputVal(e.currentTarget.value)} />
        </div>
        <div data-ctrl-otp>
          <Input.OTP value={otpVal()} onChange={(v) => setOtpVal(v)} length={4} />
        </div>
      </div>
    ));

    // 1. Controlled Mentions opens popup on typing "@" and inserts selected option cleanly
    const ta = container.querySelector<HTMLTextAreaElement>("[data-ctrl-mentions] textarea")!;
    ta.value = "@";
    ta.setSelectionRange(1, 1);
    ta.dispatchEvent(new Event("input", { bubbles: true }));
    expect(ta.value).toBe("@");
    flush();
    expect(mentionVal()).toBe("@");
    expect(ta.value).toBe("@");
    const dropdown = document.body.querySelector<HTMLElement>(".s-mentions-dropdown");
    expect(dropdown).not.toBeNull();
    expect(dropdown?.textContent).toContain("Alice Chen");

    // Pressing Enter inserts "@alice " cleanly without wiping back to stale value
    ta.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
    flush();
    expect(mentionVal()).toBe("@alice ");
    expect(ta.value).toBe("@alice ");

    // 2. Frozen controlled Mentions still snaps back DOM and closes popup on flush
    const frozenTa = container.querySelector<HTMLTextAreaElement>(
      "[data-frozen-mentions] textarea"
    )!;
    frozenTa.value = "locked @";
    frozenTa.setSelectionRange(8, 8);
    frozenTa.dispatchEvent(new Event("input", { bubbles: true }));
    flush();
    expect(frozenTa.value).toBe("locked");

    // 3. Controlled Input never wipes DOM back to stale pre-flush value inside onInput
    const inp = container.querySelector<HTMLInputElement>("[data-ctrl-input] input")!;
    inp.value = "hi!";
    inp.dispatchEvent(new Event("input", { bubbles: true }));
    expect(inp.value).toBe("hi!");
    flush();
    expect(inputVal()).toBe("hi!");
    expect(inp.value).toBe("hi!");

    // 4. Controlled Input.OTP keeps typed digit and advances focus to next box
    const otpBoxes = container.querySelectorAll<HTMLInputElement>("[data-ctrl-otp] .s-otp-input");
    otpBoxes[0].focus();
    otpBoxes[0].value = "7";
    otpBoxes[0].dispatchEvent(new Event("input", { bubbles: true }));
    flush();
    expect(otpVal()).toBe("7");
    expect(otpBoxes[0].value).toBe("7");
    expect(document.activeElement).toBe(otpBoxes[1]);
  });
});
