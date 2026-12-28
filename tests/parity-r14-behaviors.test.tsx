import fs from "node:fs";
import path from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { render } from "@solidjs/web";
import { createSignal, flush } from "solid-js";
import {
  Collapse,
  Input,
  InputNumber,
  Pagination,
  Rate,
  Segmented,
  Steps,
  Transfer,
  type OTPRef,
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

describe("r14 Antdv Next v1.8.7 behavioral, API, a11y, precision & token parity", () => {
  it("unifies filled status hover tokens across Input, InputNumber, Mentions, and Button", () => {
    for (const file of [
      "src/input/style/index.less",
      "src/input-number/style/index.less",
      "src/mentions/style/index.less",
    ]) {
      const less = readLess(file);
      expect(less).toContain("background: var(--s-error-bg-hover);");
      expect(less).toContain("background: var(--s-warning-bg-hover);");
      expect(less).not.toContain("color-mix(in srgb, var(--s-error-bg)");
      expect(less).not.toContain("color-mix(in srgb, var(--s-warning-bg)");
    }
    const buttonLess = readLess("src/button/style/index.less");
    expect(buttonLess).toContain("background: var(--s-error-bg-hover);");
    expect(buttonLess).not.toContain("color-mix(in srgb, var(--s-error-bg)");
  });

  it("Input.Search passes { source: 'input' | 'clear' } info to onSearch", () => {
    const onSearch = vi.fn();
    const { container } = mount(() => (
      <Input.Search defaultValue="hello" allowClear onSearch={onSearch} />
    ));
    const input = container.querySelector<HTMLInputElement>("input")!;
    const btn = container.querySelector<HTMLButtonElement>(".s-btn")!;

    btn.click();
    flush();
    expect(onSearch).toHaveBeenLastCalledWith("hello", expect.anything(), { source: "input" });

    input.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
    flush();
    expect(onSearch).toHaveBeenLastCalledWith("hello", expect.anything(), { source: "input" });

    const clearBtn = container.querySelector<HTMLElement>(".s-input-clear-icon")!;
    clearBtn.click();
    flush();
    expect(onSearch).toHaveBeenLastCalledWith("", undefined, { source: "clear" });
  });

  it("Input.Password supports visibilityToggle.tabIndex", () => {
    const { container } = mount(() => (
      <Input.Password visibilityToggle={{ tabIndex: -1 }} defaultValue="secret" />
    ));
    const toggle = container.querySelector<HTMLButtonElement>(".s-input-password-icon")!;
    expect(toggle.getAttribute("tabindex")).toBe("-1");
  });

  it("Input.OTP exposes role='group', autoComplete, ref.focus, and clears rejected formatter chars", () => {
    let otpRef: OTPRef | undefined;
    const onChange = vi.fn();
    const { container } = mount(() => (
      <Input.OTP
        ref={(inst) => {
          otpRef = inst;
        }}
        length={4}
        autoComplete="one-time-code"
        formatter={(v) => v.replace(/\D/g, "")}
        onChange={onChange}
      />
    ));

    const root = container.querySelector<HTMLElement>(".s-otp")!;
    expect(root.getAttribute("role")).toBe("group");
    expect(otpRef?.nativeElement).toBe(root);

    const inputs = Array.from(container.querySelectorAll<HTMLInputElement>("input"));
    expect(inputs[0].getAttribute("autocomplete")).toBe("one-time-code");

    otpRef?.focus();
    expect(document.activeElement).toBe(inputs[0]);

    inputs[0].value = "a";
    inputs[0].dispatchEvent(new Event("input", { bubbles: true }));
    flush();
    expect(inputs[0].value).toBe("");
    expect(onChange).not.toHaveBeenCalled();

    inputs[0].value = "5";
    inputs[0].dispatchEvent(new Event("input", { bubbles: true }));
    flush();
    expect(inputs[0].value).toBe("5");
    expect(onChange).toHaveBeenLastCalledWith("5");
  });

  it("InputNumber supports exact stringMode stepping, changeOnBlur={false}, allowClear.label, and autocomplete='off'", () => {
    const onChange = vi.fn();
    const { container } = mount(() => (
      <InputNumber
        stringMode
        defaultValue="1.00000000000000"
        step="0.00000000000001"
        allowClear={{ label: "Reset number" }}
        onChange={onChange}
      />
    ));
    const input = container.querySelector<HTMLInputElement>("input")!;
    expect(input.getAttribute("autocomplete")).toBe("off");
    expect(
      container
        .querySelector<HTMLButtonElement>(".s-input-number-clear-icon")
        ?.getAttribute("aria-label")
    ).toBe("Reset number");

    const upBtn = container.querySelector<HTMLButtonElement>(".s-input-number-handler-up")!;
    upBtn.click();
    flush();
    expect(onChange).toHaveBeenLastCalledWith("1.00000000000001");
    expect(input.value).toBe("1.00000000000001");

    const onBlurChange = vi.fn();
    const bounded = mount(() => (
      <InputNumber min={1} max={10} defaultValue={5} changeOnBlur={false} onChange={onBlurChange} />
    ));
    const bInput = bounded.container.querySelector<HTMLInputElement>("input")!;
    bInput.value = "99";
    bInput.dispatchEvent(new Event("input", { bubbles: true }));
    bInput.dispatchEvent(new FocusEvent("blur", { bubbles: true }));
    flush();
    expect(bInput.value).toBe("99");
    expect(onBlurChange).not.toHaveBeenCalled();
  });

  it("Rate adds aria-posinset/aria-setsize, s-rate-star-active on half star, and s-rate-star-focused", () => {
    const { container } = mount(() => <Rate allowHalf defaultValue={2.5} count={5} />);
    const root = container.querySelector<HTMLUListElement>("ul.s-rate")!;
    const stars = Array.from(container.querySelectorAll<HTMLLIElement>("li.s-rate-star"));

    expect(stars[0].getAttribute("aria-posinset")).toBe("1");
    expect(stars[0].getAttribute("aria-setsize")).toBe("5");
    expect(stars[2].classList.contains("s-rate-star-half")).toBe(true);
    expect(stars[2].classList.contains("s-rate-star-active")).toBe(true);

    root.dispatchEvent(new FocusEvent("focus", { bubbles: false }));
    flush();
    expect(stars[2].classList.contains("s-rate-star-focused")).toBe(true);

    root.dispatchEvent(new FocusEvent("blur", { bubbles: false }));
    flush();
    expect(stars[2].classList.contains("s-rate-star-focused")).toBe(false);
  });

  it("Pagination simple mode snaps invalid draft back on Enter/blur and steps with ArrowUp/ArrowDown", () => {
    const onChange = vi.fn();
    const { container } = mount(() => (
      <Pagination simple defaultCurrent={2} total={50} onChange={onChange} />
    ));
    const input = container.querySelector<HTMLInputElement>(".s-pagination-simple-pager input")!;
    expect(input.value).toBe("2");

    input.value = "abc";
    input.dispatchEvent(new Event("input", { bubbles: true }));
    input.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
    flush();
    expect(input.value).toBe("2");
    expect(onChange).not.toHaveBeenCalled();

    input.value = "xyz";
    input.dispatchEvent(new Event("input", { bubbles: true }));
    input.dispatchEvent(new FocusEvent("blur", { bubbles: true }));
    flush();
    expect(input.value).toBe("2");

    input.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowUp", bubbles: true }));
    flush();
    expect(onChange).toHaveBeenLastCalledWith(3, 10);
    expect(input.value).toBe("3");

    input.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true }));
    flush();
    expect(onChange).toHaveBeenLastCalledWith(2, 10);
    expect(input.value).toBe("2");
  });

  it("Steps progress ring SVG exposes progressbar ARIA attributes", () => {
    const { container } = mount(() => (
      <Steps
        current={1}
        percent={60}
        items={[{ title: "First" }, { title: "Second" }, { title: "Third" }]}
      />
    ));
    const ring = container.querySelector<SVGElement>(".s-steps-progress-ring")!;
    expect(ring).toBeTruthy();
    expect(ring.getAttribute("role")).toBe("progressbar");
    expect(ring.getAttribute("aria-valuemin")).toBe("0");
    expect(ring.getAttribute("aria-valuemax")).toBe("100");
    expect(ring.getAttribute("aria-valuenow")).toBe("60");
    expect(ring.getAttribute("aria-hidden")).toBeNull();
  });

  it("Collapse clamps accordion initial keys and honors collapsible='header' hit target", () => {
    const accordion = mount(() => (
      <Collapse
        accordion
        defaultActiveKey={["1", "2"]}
        items={[
          { key: "1", label: "One", children: "Body 1" },
          { key: "2", label: "Two", children: "Body 2" },
        ]}
      />
    ));
    expect(accordion.container.querySelectorAll(".s-collapse-item-active").length).toBe(1);

    const onChange = vi.fn();
    const headerMode = mount(() => (
      <Collapse
        collapsible="header"
        items={[{ key: "1", label: "Header Text", children: "Body 1" }]}
        onChange={onChange}
      />
    ));
    const header = headerMode.container.querySelector<HTMLElement>(".s-collapse-header")!;
    const title = headerMode.container.querySelector<HTMLElement>(".s-collapse-header-text")!;
    const icon = headerMode.container.querySelector<HTMLElement>(".s-collapse-expand-icon")!;

    expect(header.getAttribute("role")).toBeNull();
    expect(title.getAttribute("role")).toBe("button");
    expect(icon.getAttribute("role")).toBe("button");

    header.click();
    flush();
    expect(onChange).not.toHaveBeenCalled();

    title.click();
    flush();
    expect(onChange).toHaveBeenLastCalledWith(["1"]);

    icon.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
    flush();
    expect(onChange).toHaveBeenLastCalledWith([]);
  });

  it("Segmented exposes radiogroup aria-label and auto-populates title for string labels", () => {
    const { container } = mount(() => <Segmented options={["Daily", "Weekly", "Monthly"]} />);
    const group = container.querySelector<HTMLElement>('[role="radiogroup"]')!;
    expect(group.getAttribute("aria-label")).toBe("segmented control");
    const labels = Array.from(container.querySelectorAll<HTMLLabelElement>(".s-segmented-item"));
    expect(labels[0].getAttribute("title")).toBe("Daily");
    expect(labels[1].getAttribute("title")).toBe("Weekly");
  });

  it("Transfer auto-clamps pagination when removing all items from page 2", () => {
    const data = Array.from({ length: 11 }, (_, i) => ({
      key: String(i + 1),
      title: `Item ${i + 1}`,
    }));
    const [targetKeys, setTargetKeys] = createSignal<string[]>([]);
    const [selectedKeys, setSelectedKeys] = createSignal<string[]>([]);

    const { container } = mount(() => (
      <Transfer
        dataSource={data}
        targetKeys={targetKeys()}
        selectedKeys={selectedKeys()}
        pagination={{ pageSize: 10 }}
        onSelectChange={(src, tgt) => setSelectedKeys([...src, ...tgt])}
        onChange={(next) => setTargetKeys(next)}
      />
    ));

    const leftPane = container.querySelectorAll<HTMLElement>(".s-transfer-list")[0];
    const nextBtn = leftPane.querySelector<HTMLButtonElement>(".s-pagination-next")!;
    nextBtn.click();
    flush();

    expect(leftPane.querySelectorAll(".s-transfer-list-content-item").length).toBe(1);
    leftPane.querySelector<HTMLElement>(".s-transfer-list-content-item")!.click();
    flush();

    const moveRightBtn = container.querySelectorAll<HTMLButtonElement>(
      ".s-transfer-operation .s-btn"
    )[0];
    moveRightBtn.click();
    flush();

    expect(leftPane.querySelectorAll(".s-transfer-list-content-item").length).toBe(10);
    expect(leftPane.querySelector(".s-empty")).toBeNull();
  });
});
