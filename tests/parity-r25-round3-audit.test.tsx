import fs from "node:fs";
import path from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { render } from "@solidjs/web";
import { createSignal, flush } from "solid-js";
import {
  AutoComplete,
  Avatar,
  ConfigProvider,
  Drawer,
  Form,
  Image,
  Input,
  Menu,
  Modal,
  Popover,
  Segmented,
  Select,
  Spin,
  Switch,
  TimePicker,
  Tooltip,
  Tour,
  TreeSelect,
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

describe("r25 Round-3 parity audit fixes", () => {
  it("emits zero STRICT_READ_UNTRACKED warnings across ConfigProvider + overlays/AutoComplete/Avatar/TreeSelect", () => {
    const errSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    const warnSpy = vi.spyOn(console, "warn").mockImplementation(() => {});

    mount(() => (
      <ConfigProvider theme={{ mode: "dark", algorithm: "compact" }} direction="rtl">
        <Tooltip open title="Tip">
          <button type="button">T</button>
        </Tooltip>
        <Popover open content="Pop">
          <button type="button">P</button>
        </Popover>
        <AutoComplete options={[{ value: "one" }]} />
        <Avatar size={{ xs: 24, lg: 40 }}>A</Avatar>
        <TreeSelect treeData={[{ title: "Node", value: "n1" }]} />
        <Modal open title="M">
          Body
        </Modal>
        <Drawer open title="D">
          Body
        </Drawer>
        <Spin spinning fullscreen />
      </ConfigProvider>
    ));

    const messages = [...errSpy.mock.calls, ...warnSpy.mock.calls].flat().map(String);
    expect(messages.filter((m) => m.includes("STRICT_READ_UNTRACKED"))).toEqual([]);
  });

  it("Segmented renders radio inputs inside every label and handles Arrow/Home/End keys", () => {
    const onChange = vi.fn();
    const { container } = mount(() => (
      <Segmented
        options={["Daily", "Weekly", "Monthly"]}
        defaultValue="Weekly"
        onChange={onChange}
      />
    ));

    const labels = container.querySelectorAll<HTMLLabelElement>(".s-segmented-item");
    const inputs = container.querySelectorAll<HTMLInputElement>(
      '.s-segmented-item input[type="radio"].s-segmented-item-input'
    );
    expect(labels.length).toBe(3);
    expect(inputs.length).toBe(3);
    expect(inputs[1].checked).toBe(true);

    labels[1].dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }));
    flush();
    expect(onChange).toHaveBeenLastCalledWith("Monthly");
    expect(inputs[2].checked).toBe(true);

    labels[2].dispatchEvent(new KeyboardEvent("keydown", { key: "Home", bubbles: true }));
    flush();
    expect(onChange).toHaveBeenLastCalledWith("Daily");

    labels[0].dispatchEvent(new KeyboardEvent("keydown", { key: "End", bubbles: true }));
    flush();
    expect(onChange).toHaveBeenLastCalledWith("Monthly");

    labels[2].dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowLeft", bubbles: true }));
    flush();
    expect(onChange).toHaveBeenLastCalledWith("Weekly");
  });

  it("Menu inline submenu with defaultOpenKeys collapses on the very first click", () => {
    const onOpenChange = vi.fn();
    const { container } = mount(() => (
      <Menu
        mode="inline"
        defaultOpenKeys={["sub1"]}
        onOpenChange={onOpenChange}
        items={[
          {
            key: "sub1",
            label: "Navigation One",
            children: [
              {
                type: "group",
                key: "g1",
                label: "Group 1",
                children: [{ key: "1", label: "Option 1" }],
              },
            ],
          },
        ]}
      />
    ));

    const sub = container.querySelector<HTMLElement>(".s-menu-submenu")!;
    const title = sub.querySelector<HTMLElement>(".s-menu-submenu-title")!;
    expect(sub.classList.contains("s-menu-submenu-open")).toBe(true);

    const groupTitle = container.querySelector<HTMLElement>(".s-menu-item-group-title")!;
    const groupList = container.querySelector<HTMLElement>('[role="group"]')!;
    expect(groupTitle.id).toBeTruthy();
    expect(groupList.getAttribute("aria-labelledby")).toBe(groupTitle.id);

    title.click();
    flush();
    expect(sub.classList.contains("s-menu-submenu-open")).toBe(false);
    expect(title.getAttribute("aria-expanded")).toBe("false");
    expect(onOpenChange).toHaveBeenLastCalledWith([]);
  });

  it("TimePicker defaults to needConfirm=true and commits only after OK", () => {
    const onChange = vi.fn();
    mount(() => <TimePicker open onChange={onChange} />);

    const hourCells = document.body.querySelectorAll<HTMLElement>(
      '.s-picker-time-column[aria-label="时"] li'
    );
    hourCells[5].click();
    flush();
    expect(onChange).not.toHaveBeenCalled();

    const okBtn = document.body.querySelector<HTMLButtonElement>(
      ".s-picker-footer button.s-btn-variant-solid"
    )!;
    okBtn.click();
    flush();
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(String(onChange.mock.calls[0][1]).startsWith("05:")).toBe(true);
  });

  it("Switch Arrow keys trigger onChange without onClick, and click triggers wave on both ON and OFF", () => {
    vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockReturnValue({
      x: 0,
      y: 0,
      left: 0,
      top: 0,
      width: 44,
      height: 22,
      right: 44,
      bottom: 22,
      toJSON: () => ({}),
    } as DOMRect);
    const onChange = vi.fn();
    const onClick = vi.fn();
    const { container } = mount(() => <Switch onChange={onChange} onClick={onClick} />);

    const btn = container.querySelector<HTMLButtonElement>('button[role="switch"]')!;
    btn.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }));
    flush();
    expect(onChange).toHaveBeenLastCalledWith(true, expect.anything());
    expect(onClick).not.toHaveBeenCalled();

    btn.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowLeft", bubbles: true }));
    flush();
    expect(onChange).toHaveBeenLastCalledWith(false, expect.anything());
    expect(onClick).not.toHaveBeenCalled();

    btn.click();
    flush();
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(btn.querySelector(".s-wave")).toBeTruthy();

    btn.click();
    flush();
    expect(onClick).toHaveBeenCalledTimes(2);
    expect(btn.querySelector(".s-wave")).toBeTruthy();
  });

  it("AutoComplete forwards aria-invalid/aria-describedby/feedbackIcon and Form propagates variant", () => {
    const { container } = mount(() => (
      <Form variant="filled">
        <Form.Item name="ac" hasFeedback validateStatus="error" help="Invalid value">
          <AutoComplete options={[{ value: "a" }]} />
        </Form.Item>
        <Form.Item name="inp">
          <Input />
        </Form.Item>
      </Form>
    ));

    const acInput = container.querySelector<HTMLInputElement>(".s-auto-complete input")!;
    expect(acInput.getAttribute("aria-invalid")).toBe("true");
    expect(acInput.getAttribute("aria-describedby")).toBeTruthy();
    expect(container.querySelector(".s-auto-complete .s-form-item-feedback-icon")).toBeTruthy();
    expect(container.querySelector(".s-input-variant-filled")).toBeTruthy();
  });

  it("Tour defers uncontrolled step reset until after exit, wires aria-describedby, and traps Tab", () => {
    vi.useFakeTimers();
    const [open, setOpen] = createSignal(true);
    mount(() => (
      <Tour
        open={open()}
        onClose={() => setOpen(false)}
        steps={[
          { title: "Step 1", description: "Desc 1" },
          { title: "Step 2", description: "Desc 2" },
        ]}
      />
    ));

    const dialog = document.body.querySelector<HTMLElement>('[role="dialog"].s-tour')!;
    const desc = dialog.querySelector<HTMLElement>(".s-tour-description")!;
    expect(desc.id).toBeTruthy();
    expect(dialog.getAttribute("aria-describedby")).toBe(desc.id);

    const buttons = dialog.querySelectorAll<HTMLButtonElement>("button");
    const nextBtn = buttons[buttons.length - 1];
    nextBtn.click();
    flush();
    expect(dialog.querySelector(".s-tour-title")?.textContent).toBe("Step 2");

    const focusables = dialog.querySelectorAll<HTMLElement>("button:not([disabled])");
    const lastBtn = focusables[focusables.length - 1];
    lastBtn.focus();
    const tabEv = new KeyboardEvent("keydown", { key: "Tab", bubbles: true, cancelable: true });
    document.dispatchEvent(tabEv);
    expect(tabEv.defaultPrevented).toBe(true);
    expect(document.activeElement).toBe(focusables[0]);

    lastBtn.click();
    flush();
    // Still showing Step 2 during exit transition (no synchronous flash back to Step 1)
    expect(document.body.querySelector(".s-tour-title")?.textContent).toBe("Step 2");

    vi.advanceTimersByTime(300);
    flush();
    setOpen(true);
    flush();
    expect(document.body.querySelector(".s-tour-title")?.textContent).toBe("Step 1");
  });

  it("Modal forwards aria-describedby and Image preview Escape respects defaultPrevented/open popup", () => {
    const onModalCancel = vi.fn();
    const onPreviewOpenChange = vi.fn();
    mount(() => (
      <div>
        <Modal open title="M" aria-describedby="custom-modal-desc" onCancel={onModalCancel}>
          <p id="custom-modal-desc">Description text</p>
        </Modal>
        <Image
          src="data:image/gif;base64,R0lGODlhAQABAAAAACw="
          preview={{ open: true, onOpenChange: onPreviewOpenChange }}
        />
        <Select open options={[{ value: "a", label: "Alpha" }]} />
      </div>
    ));

    const modalDialog = document.body.querySelector<HTMLDialogElement>("dialog.s-modal-dialog")!;
    expect(modalDialog.getAttribute("aria-describedby")).toBe("custom-modal-desc");

    // Active Select popup must prevent Image preview from closing on Escape
    document.dispatchEvent(
      new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true })
    );
    flush();
    expect(onPreviewOpenChange).not.toHaveBeenCalled();
  });

  it("verifies Round-3 CSS, token, motion, and contrast invariants", () => {
    expect(readLess("src/timeline/style/index.less")).toContain("padding-bottom: 26px;");
    expect(readLess("src/timeline/style/index.less")).toContain("bottom: -32px;");
    expect(readLess("src/float-button/style/index.less")).not.toMatch(
      /&:not\(&-primary\):not\(&-in-group\)\s*\{[^}]*border:\s*1px/s
    );
    expect(readLess("src/color-picker/style/index.less")).toContain("width: 234px;");
    expect(readLess("src/tag/style/index.less")).toContain("--s-warning-solid-fg");
    const tokens = readLess("src/style/tokens.less");
    expect(tokens).toContain("--s-success-border-dark: #274916;");
    expect(tokens).toContain("--s-table-ping-shadow-start");
    expect(tokens).toContain("--s-table-ping-shadow-end");
    expect(tokens).toContain("--s-tour-arrow-shadow");
    expect(readLess("src/space/style/index.less")).toContain('[data-motion="off"]');
    expect(readLess("src/space/style/index.less")).toContain("prefers-reduced-motion: reduce");
    expect(readLess("src/drawer/style/index.less")).toContain("transition: none !important;");
    expect(readLess("src/switch/style/index.less")).not.toContain("animation-duration: 3s");
    expect(readLess("src/select/style/index.less")).toContain("select-loading-icon");
    expect(readLess("src/slider/style/index.less")).toContain("translateX(4px)");
  });
});
