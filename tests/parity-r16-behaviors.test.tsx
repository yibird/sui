import fs from "node:fs";
import path from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { render } from "@solidjs/web";
import { flush } from "solid-js";
import {
  Badge,
  ConfigProvider,
  Descriptions,
  Progress,
  Splitter,
  Switch,
  Tag,
  Timeline,
} from "@sui";

const ROOT_DIR = path.resolve(import.meta.dirname, "..");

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
  vi.restoreAllMocks();
});

describe("r16 Antdv Next v1.8.7 behavioral, API & a11y parity", () => {
  it("Switch supports ArrowRight/ArrowLeft toggling and reverses under RTL", () => {
    const onChange = vi.fn();
    const { container } = mount(() => <Switch defaultChecked={false} onChange={onChange} />);
    const btn = container.querySelector<HTMLButtonElement>('[role="switch"]')!;
    expect(btn.getAttribute("aria-checked")).toBe("false");

    btn.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }));
    flush();
    expect(btn.getAttribute("aria-checked")).toBe("true");
    expect(onChange).toHaveBeenLastCalledWith(true, expect.anything());

    btn.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowLeft", bubbles: true }));
    flush();
    expect(btn.getAttribute("aria-checked")).toBe("false");
    expect(onChange).toHaveBeenLastCalledWith(false, expect.anything());

    const rtl = mount(() => (
      <ConfigProvider direction="rtl">
        <Switch defaultChecked={false} />
      </ConfigProvider>
    ));
    const rtlBtn = rtl.container.querySelector<HTMLButtonElement>('[role="switch"]')!;
    rtlBtn.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowLeft", bubbles: true }));
    flush();
    expect(rtlBtn.getAttribute("aria-checked")).toBe("true");
    rtlBtn.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }));
    flush();
    expect(rtlBtn.getAttribute("aria-checked")).toBe("false");
  });

  it("Descriptions applies item class/style across unbordered, bordered, and vertical layouts and sets xxxl: 4", () => {
    const src = fs.readFileSync(path.join(ROOT_DIR, "src/descriptions/Descriptions.tsx"), "utf8");
    expect(src).toContain("xxxl: 4,");

    const items = [
      { key: "1", label: "Name", children: "Alice", class: "custom-item", style: { color: "red" } },
    ];
    const unbordered = mount(() => <Descriptions items={items} />);
    const uCell = unbordered.container.querySelector<HTMLTableCellElement>("td.custom-item")!;
    expect(uCell).toBeTruthy();
    expect(uCell.style.color).toBe("red");

    const bordered = mount(() => <Descriptions bordered items={items} />);
    const bCell = bordered.container.querySelector<HTMLTableCellElement>("td.custom-item")!;
    expect(bCell).toBeTruthy();
    expect(bCell.style.color).toBe("red");

    const vertical = mount(() => <Descriptions layout="vertical" items={items} />);
    const vCell = vertical.container.querySelector<HTMLTableCellElement>("td.custom-item")!;
    expect(vCell).toBeTruthy();
    expect(vCell.style.color).toBe("red");
  });

  it("Timeline supports per-item classes/styles shorthand aliases (root, rail, content)", () => {
    const { container } = mount(() => (
      <Timeline
        items={[
          {
            key: "1",
            content: "Step 1",
            classes: { root: "tm-root", rail: "tm-rail", content: "tm-content" },
            styles: {
              root: { "padding-left": "4px" },
              rail: { "border-color": "green" },
              content: { "font-weight": "bold" },
            },
          },
          { key: "2", content: "Step 2" },
        ]}
      />
    ));
    const li = container.querySelector<HTMLLIElement>("li.tm-root")!;
    const rail = container.querySelector<HTMLElement>(".tm-rail")!;
    const content = container.querySelector<HTMLElement>(".tm-content")!;
    expect(li.style.paddingLeft).toBe("4px");
    expect(rail.style.borderColor).toBe("green");
    expect(content.style.fontWeight).toBe("bold");
  });

  it("Splitter exposes aria-disabled on separator and supports collapsible.ariaLabel", () => {
    const { container } = mount(() => (
      <Splitter
        collapsible={{
          ariaLabel: { start: "Toggle left panel", end: "Toggle right panel" },
        }}
      >
        <Splitter.Panel collapsible>Left</Splitter.Panel>
        <Splitter.Panel collapsible>Right</Splitter.Panel>
      </Splitter>
    ));
    const sep = container.querySelector<HTMLElement>('[role="separator"]')!;
    expect(sep.getAttribute("aria-disabled")).toBe("false");
    expect(container.querySelector('button[aria-label="Toggle left panel"]')).toBeTruthy();
    expect(container.querySelector('button[aria-label="Toggle right panel"]')).toBeTruthy();

    const fixed = mount(() => (
      <Splitter>
        <Splitter.Panel resizable={false}>A</Splitter.Panel>
        <Splitter.Panel>B</Splitter.Panel>
      </Splitter>
    ));
    expect(fixed.container.querySelector('[role="separator"]')?.getAttribute("aria-disabled")).toBe(
      "true"
    );
  });

  it("Progress supports object size, line rounding, and mini-circle Tooltip", () => {
    const line = mount(() => <Progress percent={45} size={{ width: 200, height: 14 }} />);
    const body = line.container.querySelector<HTMLElement>(".s-progress-body")!;
    const track = line.container.querySelector<HTMLElement>(".s-progress-bg")!;
    expect(body.style.width).toBe("200px");
    expect(track.style.height).toBe("14px");

    const stepped = mount(() => <Progress steps={5} percent={45} rounding={Math.floor} />);
    expect(stepped.container.querySelectorAll(".s-progress-steps-item-active").length).toBe(2);

    const mini = mount(() => <Progress type="circle" percent={70} size={16} />);
    expect(mini.container.querySelector(".s-progress-text")).toBeNull();
    expect(mini.container.querySelector(".s-popup-trigger-wrap")).toBeTruthy();
  });

  it("Tag sets close button aria-disabled/tabindex, hides close on closeIcon={false}, and disables CheckableTag focus", () => {
    const disabledClosable = mount(() => (
      <Tag closable disabled>
        Locked
      </Tag>
    ));
    const closeBtn =
      disabledClosable.container.querySelector<HTMLButtonElement>(".s-tag-close-icon")!;
    expect(closeBtn.getAttribute("aria-disabled")).toBe("true");
    expect(closeBtn.getAttribute("tabindex")).toBe("-1");

    const noClose = mount(() => (
      <Tag closable closeIcon={false}>
        No Close
      </Tag>
    ));
    expect(noClose.container.querySelector(".s-tag-close-icon")).toBeNull();

    const checkable = mount(() => (
      <Tag.CheckableTag checked={false} disabled>
        Disabled Chip
      </Tag.CheckableTag>
    ));
    const chip = checkable.container.querySelector<HTMLButtonElement>('[role="checkbox"]')!;
    expect(chip.getAttribute("aria-disabled")).toBe("true");
    expect(chip.getAttribute("tabindex")).toBe("-1");
  });

  it("Badge renders data-show='true' on its indicator element", () => {
    const { container } = mount(() => (
      <Badge count={5}>
        <span>Inbox</span>
      </Badge>
    ));
    const sup = container.querySelector<HTMLElement>("sup.s-badge-count")!;
    expect(sup.getAttribute("data-show")).toBe("true");
  });
});
