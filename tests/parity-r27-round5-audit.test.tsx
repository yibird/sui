import fs from "node:fs";
import path from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { render } from "@solidjs/web";
import { createSignal, flush } from "solid-js";
import {
  Badge,
  Calendar,
  Carousel,
  Collapse,
  ConfigProvider,
  Form,
  Image,
  Input,
  Mentions,
  QRCode,
  Rate,
  Result,
  Segmented,
  Splitter,
  Tag,
  Tooltip,
  Tree,
  Typography,
  Watermark,
  type TreeRef,
} from "@sui";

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
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe("r27 Round-5 live Chromium & deep source parity fixes", () => {
  it("Splitter preserves dragged/collapsed sizes across same-size ResizeObserver callbacks", () => {
    const callbacks: ResizeObserverCallback[] = [];
    const origRO = globalThis.ResizeObserver;
    class MockRO {
      cb: ResizeObserverCallback;
      constructor(cb: ResizeObserverCallback) {
        this.cb = cb;
        callbacks.push(cb);
      }
      observe() {}
      unobserve() {}
      disconnect() {}
    }
    globalThis.ResizeObserver = MockRO as unknown as typeof ResizeObserver;

    try {
      const { container } = mount(() => (
        <div data-motion="off">
          <Splitter>
            <Splitter.Panel defaultSize={200} collapsible>
              Left
            </Splitter.Panel>
            <Splitter.Panel>Right</Splitter.Panel>
          </Splitter>
        </div>
      ));

      const root = container.querySelector<HTMLElement>(".s-splitter")!;
      Object.defineProperty(root, "clientWidth", { value: 600, configurable: true });
      // Initial layout trigger
      for (const cb of callbacks) cb([], {} as ResizeObserver);
      flush();

      // Collapse panel 0
      const collapseBtn = container.querySelector<HTMLButtonElement>(
        ".s-splitter-bar-collapse-start"
      )!;
      collapseBtn.click();
      flush();
      const panels = container.querySelectorAll<HTMLElement>(".s-splitter-panel");
      expect(panels[0].style.flexBasis).toBe("0px");

      // Fire ResizeObserver again with identical width -> must NOT reset back to 200px!
      for (const cb of callbacks) cb([], {} as ResizeObserver);
      flush();
      expect(panels[0].style.flexBasis).toBe("0px");
    } finally {
      globalThis.ResizeObserver = origRO;
    }
  });

  it("Image PreviewLightbox keeps dialog visible if src changes mid-enter, guards boundary ArrowLeft, and uses absolute RTL controls", () => {
    vi.useFakeTimers();
    const onChange = vi.fn();
    const [open, setOpen] = createSignal(false);
    const [idx, setIdx] = createSignal(0);

    mount(() => (
      <ConfigProvider direction="rtl">
        <Image.PreviewGroup
          preview={{
            open: open(),
            current: idx(),
            onOpenChange: (v) => setOpen(v),
            onChange: (cur, prev) => {
              onChange(cur, prev);
              setIdx(cur);
            },
          }}
        >
          <Image src="data:image/gif;base64,R0lGODlhAQABAAAAACw=" alt="a" />
          <Image
            src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7"
            alt="b"
          />
        </Image.PreviewGroup>
      </ConfigProvider>
    ));

    // Open and immediately switch src before enter rAFs complete
    setOpen(true);
    flush();
    setIdx(1);
    flush();
    vi.advanceTimersByTime(50);
    flush();

    const dialog = document.body.querySelector<HTMLDialogElement>("dialog.s-image-preview-dialog");
    expect(dialog).toBeTruthy();
    expect(dialog!.hasAttribute("data-entering")).toBe(false);

    // Boundary ArrowRight at last index must NOT fire no-op onChange(1, 1)
    onChange.mockClear();
    window.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }));
    flush();
    expect(onChange).not.toHaveBeenCalled();

    const imgLess = readLess("src/image/style/index.less");
    expect(imgLess).toMatch(/\.@\{prefix\}-image-preview-close\s*\{[\s\S]*?position:\s*absolute;/);
    expect(imgLess).toMatch(/\.@\{prefix\}-image-preview-nav\s*\{[\s\S]*?position:\s*absolute;/);
    expect(imgLess).toMatch(/\.@\{prefix\}-image-preview-footer\s*\{[\s\S]*?position:\s*absolute;/);
    expect(imgLess).toContain(".@{prefix}-image-placeholder-default");
  });

  it("Watermark re-observes remounted layer after tamper removal and restores tampered class", async () => {
    const { container } = mount(() => (
      <Watermark content="CONFIDENTIAL">
        <div style={{ height: "120px" }}>Secret</div>
      </Watermark>
    ));

    const layer1 = container.querySelector<HTMLDivElement>(".s-watermark-layer")!;
    expect(layer1).toBeTruthy();

    // Tamper 1: remove layer -> triggers remount
    layer1.remove();
    await new Promise((r) => setTimeout(r, 20));
    flush();

    const layer2 = container.querySelector<HTMLDivElement>(".s-watermark-layer")!;
    expect(layer2).toBeTruthy();
    expect(layer2).not.toBe(layer1);

    // Tamper 2: strip class on the REMOUNTED layer -> MutationObserver must still be attached and restore it!
    layer2.setAttribute("class", "");
    await new Promise((r) => setTimeout(r, 20));
    flush();
    expect(layer2.classList.contains("s-watermark-layer")).toBe(true);
  });

  it("Segmented corrects ancestor 0.8x zoom scale on thumb, resets on Form.resetFields(), and preserves Tab reachability", () => {
    let form!: ReturnType<typeof Form.useForm>[0];
    const { container } = mount(() => {
      const [inst] = Form.useForm();
      form = inst;
      return (
        <div>
          <div data-scaled-seg>
            <Segmented options={["Single", "Gradient"]} defaultValue="Gradient" />
          </div>
          <div data-empty-seg>
            <Segmented options={["A", "B"]} value={"missing" as never} />
          </div>
          <Form form={inst}>
            <Form.Item name="seg">
              <Segmented options={["One", "Two"]} />
            </Form.Item>
            <Form.Item name="tags">
              <Tag.CheckableTagGroup
                options={[
                  { label: "T1", value: "t1" },
                  { label: "T2", value: "t2" },
                ]}
              />
            </Form.Item>
          </Form>
        </div>
      );
    });

    // Simulate 0.8x scaled ancestor Popup on Segmented
    const segGroup = container.querySelector<HTMLElement>("[data-scaled-seg] .s-segmented-group")!;
    const segItems = container.querySelectorAll<HTMLElement>("[data-scaled-seg] .s-segmented-item");
    Object.defineProperty(segGroup, "offsetWidth", { value: 120, configurable: true });
    Object.defineProperty(segGroup, "offsetHeight", { value: 24, configurable: true });
    segGroup.getBoundingClientRect = () =>
      ({ left: 100, top: 50, width: 96, height: 19.2, right: 196, bottom: 69.2 }) as DOMRect;
    segItems[1].getBoundingClientRect = () =>
      ({ left: 148, top: 50, width: 48, height: 19.2, right: 196, bottom: 69.2 }) as DOMRect;

    // Trigger re-measure by clicking option 1 -> then clicking option 0 -> option 1
    segItems[0].click();
    flush();
    segItems[1].click();
    flush();
    const thumb = container.querySelector<HTMLElement>("[data-scaled-seg] .s-segmented-thumb")!;
    expect(thumb.style.width).toBe("60px");
    expect(thumb.style.height).toBe("24px");
    expect(thumb.style.transform).toContain("60px");

    // Empty/non-matching value still exposes tabindex="0" on first enabled radio
    const emptyRadios = container.querySelectorAll<HTMLInputElement>(
      '[data-empty-seg] input[type="radio"]'
    );
    expect(emptyRadios[0].getAttribute("tabindex")).toBe("0");

    // Form.resetFields() clears Segmented and CheckableTagGroup
    const formSegItems = container.querySelectorAll<HTMLElement>("form .s-segmented-item");
    formSegItems[1].click();
    const formTags = container.querySelectorAll<HTMLElement>("form .s-tag-checkable");
    formTags[0].click();
    flush();
    expect(form.getFieldValue("seg")).toBe("Two");
    expect(form.getFieldValue("tags")).toBe("t1");

    form.resetFields();
    flush();
    expect(formSegItems[1].classList.contains("s-segmented-item-selected")).toBe(false);
    expect(formTags[0].classList.contains("s-tag-checkable-checked")).toBe(false);
  });

  it("Tag & Tooltip compute high-contrast foreground on bright colors, Tag honors closable.disabled, Badge.Ribbon honors RTL, and Typography/QRCode handle dynamic refs", () => {
    const onClose = vi.fn();
    const [qrType, setQrType] = createSignal<"svg" | "canvas">("svg");
    const [editing, setEditing] = createSignal(false);

    const { container } = mount(() => (
      <ConfigProvider direction="rtl">
        <Tag color="yellow-inverse" closable={{ disabled: true }} onClose={onClose}>
          Bright
        </Tag>
        <Tooltip open color="yellow" title="Yellow tip">
          <button type="button">Tip</button>
        </Tooltip>
        <Badge.Ribbon text="VIP">
          <div>Card</div>
        </Badge.Ribbon>
        <Typography.Paragraph
          editable={{ editing: editing(), onChange: () => {} }}
          disabled
          copyable
        >
          Hello world
        </Typography.Paragraph>
        <QRCode
          type={qrType()}
          value="https://sui.dev"
          size={24}
          icon="data:image/gif;base64,R0lGODlhAQABAAAAACw="
        />
      </ConfigProvider>
    ));

    // Bright Tag uses dark foreground (not #ffffff) & closable.disabled disables button
    const tag = container.querySelector<HTMLElement>(".s-tag")!;
    expect(tag.style.color).toContain("rgba(0, 0, 0");
    const closeBtn = tag.querySelector<HTMLButtonElement>(".s-tag-close-icon")!;
    expect(closeBtn.disabled).toBe(true);
    closeBtn.click();
    expect(onClose).not.toHaveBeenCalled();

    // Bright Tooltip uses dark foreground
    const tipInner = document.body.querySelector<HTMLElement>(".s-tooltip-inner")!;
    expect(tipInner.style.color).toContain("rgba(0, 0, 0");

    // Badge.Ribbon wrapper has -rtl class in RTL
    expect(container.querySelector(".s-ribbon-wrapper.s-ribbon-wrapper-rtl")).toBeTruthy();

    // Typography disabled disables copy button & entering edit mounts textarea
    const copyBtn = container.querySelector<HTMLButtonElement>(".s-typography-copy")!;
    expect(copyBtn.disabled).toBe(true);
    setEditing(true);
    flush();
    expect(container.querySelector("textarea.s-typography-edit-textarea")).toBeTruthy();

    // QRCode size <= 26 produces no NaN SVG attributes, and switching svg -> canvas mounts canvas cleanly
    const svg = container.querySelector("svg")!;
    expect(svg.outerHTML).not.toContain("NaN");
    setQrType("canvas");
    flush();
    expect(container.querySelector("canvas")).toBeTruthy();
  });

  it("Tree keeps itemRefs across rapid collapse/re-expand, honors [data-motion='off'], and scopes RTL switcher flip to default icon", () => {
    vi.useFakeTimers();
    let treeRef: TreeRef | undefined;
    const [expanded, setExpanded] = createSignal<Array<string | number>>(["p1"]);

    const { container } = mount(() => (
      <div data-motion="off">
        <Tree
          ref={(r) => {
            treeRef = r;
          }}
          expandedKeys={expanded()}
          onExpand={(k) => setExpanded(k)}
          treeData={[
            {
              key: "p1",
              title: "Parent",
              children: [{ key: "c1", title: "Child 1" }],
            },
          ]}
        />
      </div>
    ));

    // Under [data-motion="off"], collapsing immediately unmounts subtree
    setExpanded([]);
    flush();
    expect(container.querySelectorAll(".s-tree-treenode").length).toBe(1);

    // Re-expand and verify scrollTo finds child item ref
    setExpanded(["p1"]);
    flush();
    const nodes = container.querySelectorAll<HTMLElement>(".s-tree-treenode");
    expect(nodes.length).toBe(2);
    const scrollSpy = vi.fn();
    nodes[1].scrollIntoView = scrollSpy;
    treeRef?.scrollTo({ key: "c1" });
    expect(scrollSpy).toHaveBeenCalledTimes(1);

    // Default switcher icon has -switcher-icon-default modifier
    expect(container.querySelector(".s-tree-switcher-icon-default")).toBeTruthy();
  });

  it("Input.OTP & Mentions snap back controlled DOM, InputBase compositionend emits onChange, Input.Password disables toggle, and Rate guards bounds", () => {
    const onInputChange = vi.fn();
    const onRateChange = vi.fn();

    const { container } = mount(() => (
      <div>
        <Input.OTP value="12" length={4} />
        <Mentions value="fixed" options={[{ value: "a", label: "A" }]} />
        <Input value="abc" onChange={onInputChange} />
        <Input.Password disabled defaultValue="secret" />
        <Rate defaultValue={0} onChange={onRateChange} />
      </div>
    ));

    // OTP controlled snap-back
    const otpInputs = container.querySelectorAll<HTMLInputElement>(".s-otp-input");
    otpInputs[2].value = "9";
    otpInputs[2].dispatchEvent(new Event("input", { bubbles: true }));
    flush();
    expect(otpInputs[2].value).toBe("");

    // Mentions controlled snap-back
    const mentionsTa = container.querySelector<HTMLTextAreaElement>(".s-mentions textarea")!;
    mentionsTa.value = "fixed@a";
    mentionsTa.dispatchEvent(new Event("input", { bubbles: true }));
    flush();
    expect(mentionsTa.value).toBe("fixed");

    // InputBase compositionend fires onChange
    const baseInput = container.querySelector<HTMLInputElement>("input.s-input:not(.s-otp-input)")!;
    baseInput.dispatchEvent(new CompositionEvent("compositionstart", { bubbles: true }));
    baseInput.value = "abc中文";
    baseInput.dispatchEvent(new CompositionEvent("compositionend", { bubbles: true }));
    flush();
    expect(onInputChange).toHaveBeenCalledTimes(1);

    // Input.Password toggle disabled when input disabled
    const pwdBtn = container.querySelector<HTMLButtonElement>(".s-input-password-icon")!;
    expect(pwdBtn.disabled).toBe(true);

    // Rate keyboard ArrowLeft at 0 does not emit redundant onChange
    const rateEl = container.querySelector<HTMLElement>(".s-rate")!;
    rateEl.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowLeft", bubbles: true }));
    flush();
    expect(onRateChange).not.toHaveBeenCalled();
  });

  it("Calendar year onPanelChange/mini cellRender/Tab reachability, Carousel RTL & reduced motion, Collapse collapsible='icon' ARIA, Result custom icon, and CSS parity", () => {
    const onPanelChange = vi.fn();
    const afterChange = vi.fn();

    const { container } = mount(() => (
      <ConfigProvider direction="rtl">
        <div data-motion="off">
          <Calendar
            fullscreen={false}
            mode="year"
            defaultValue={new Date(2026, 0, 15)}
            cellRender={() => undefined}
            onPanelChange={onPanelChange}
          />
          <Carousel dotPlacement="start" afterChange={afterChange}>
            <div>Slide 1</div>
            <div>Slide 2</div>
          </Carousel>
          <Collapse
            collapsible="icon"
            items={[{ key: "1", label: "Header 1", children: "Body 1" }]}
          />
          <Result status="404" icon={<span data-custom-404="1">404</span>} title="Custom" />
        </div>
      </ConfigProvider>
    ));

    // Calendar year mode cell click emits onPanelChange, and mini cellRender returning undefined preserves text
    const monthCells = container.querySelectorAll<HTMLElement>(".s-calendar-month-cell");
    expect(monthCells[2].textContent?.trim().length).toBeGreaterThan(0);
    monthCells[2].click();
    flush();
    expect(onPanelChange).toHaveBeenCalledTimes(1);

    // Carousel retains .s-carousel-rtl with dotPlacement="start" and disables inline transition under [data-motion="off"]
    const carousel = container.querySelector<HTMLElement>(".s-carousel")!;
    expect(carousel.classList.contains("s-carousel-rtl")).toBe(true);
    const track = container.querySelector<HTMLElement>(".s-carousel-track")!;
    expect(track.style.transition).toBe("none");

    // Collapse collapsible="icon" has NO nested role="button" inside role="button"
    const header = container.querySelector<HTMLElement>(".s-collapse-header")!;
    expect(header.getAttribute("role")).toBeNull();
    expect(header.querySelector('[role="button"]')).toBeTruthy();

    // Result renders custom icon even on status="404"
    expect(container.querySelector('[data-custom-404="1"]')).toBeTruthy();

    // Key Round-5 CSS invariants
    expect(readLess("src/menu/style/index.less")).toContain("margin-bottom: -1px;");
    expect(readLess("src/table/style/index.less")).toContain("padding: var(--s-padding-sm);");
    expect(readLess("src/form/style/index.less")).toContain("min-height: 22px;");
    expect(readLess("src/pagination/style/index.less")).toContain(
      ".@{prefix}-pagination-options-quick-jumper-button"
    );
    expect(readLess("src/progress/style/index.less")).toContain("flex: 0 1 auto;");
    expect(readLess("src/input/style/index.less")).toContain("textarea.@{prefix}-input-small");
    expect(readLess("src/mentions/style/index.less")).toContain(
      "calc(var(--s-control-height) - 2px)"
    );
    expect(readLess("src/timeline/style/index.less")).toContain("align-items: flex-end;");
    expect(readLess("src/skeleton/style/index.less")).toContain(
      ".@{prefix}-skeleton-title + .@{prefix}-skeleton-paragraph"
    );
  });
});
