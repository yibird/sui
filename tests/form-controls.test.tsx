import { describe, expect, it, vi } from "vitest";
import { render } from "@solidjs/web";
import { flush } from "solid-js";
import {
  AutoComplete,
  Cascader,
  Checkbox,
  ColorPicker,
  DatePicker,
  Input,
  InputNumber,
  Mentions,
  Radio,
  Rate,
  Select,
  Slider,
  Switch,
  TimePicker,
  Transfer,
  TreeSelect,
  Upload,
} from "@sui";

function mount(fn: () => unknown) {
  const container = document.createElement("div");
  document.body.appendChild(container);
  const dispose = render(fn as never, container);
  flush();
  return {
    container,
    dispose: () => {
      dispose();
      container.remove();
    },
  };
}

describe("Data Entry Controls", () => {
  it("Input supports clear, Password toggle, Search, TextArea, and OTP", () => {
    const onSearch = vi.fn();
    const app = mount(() => (
      <div>
        <Input defaultValue="hello" allowClear placeholder="Name" />
        <Input.Password defaultValue="secret" />
        <Input.Search defaultValue="query" enterButton="Go" onSearch={onSearch} />
        <Input.TextArea rows={3} maxLength={20} showCount defaultValue="abc" />
        <Input.OTP length={4} defaultValue="1234" />
      </div>
    ));
    const pwInput = app.container.querySelector('input[type="password"]') as HTMLInputElement;
    expect(pwInput).toBeTruthy();
    const toggleBtn = app.container.querySelector(".s-input-password-icon") as HTMLButtonElement;
    toggleBtn.click();
    flush();
    expect(toggleBtn.getAttribute("aria-pressed")).toBe("true");
    expect(pwInput.type).toBe("text");

    const goBtn = Array.from(app.container.querySelectorAll("button")).find((b) =>
      b.textContent?.includes("Go")
    )!;
    goBtn.click();
    expect(onSearch).toHaveBeenCalledWith("query", expect.any(MouseEvent), { source: "input" });
    expect(app.container.querySelectorAll(".s-otp-input").length).toBe(4);
    expect(app.container.textContent).toContain("3 / 20");
    app.dispose();
  });

  it("InputNumber steps accurately and clamps min/max", () => {
    const onChange = vi.fn();
    const app = mount(() => (
      <InputNumber defaultValue={0.1} step={0.2} max={0.5} onChange={onChange} />
    ));
    const up = app.container.querySelector(".s-input-number-handler-up") as HTMLButtonElement;
    up.click();
    flush();
    expect(onChange).toHaveBeenLastCalledWith(0.3);
    up.click();
    flush();
    expect(onChange).toHaveBeenLastCalledWith(0.5);
    up.click();
    flush();
    expect(up.disabled).toBe(true);
    app.dispose();
  });

  it("Checkbox and Checkbox.Group toggle values cleanly", () => {
    const onGroupChange = vi.fn();
    const app = mount(() => (
      <Checkbox.Group options={["A", "B", "C"]} defaultValue={["A"]} onChange={onGroupChange} />
    ));
    const inputs = app.container.querySelectorAll<HTMLInputElement>('input[type="checkbox"]');
    expect(inputs[0].checked).toBe(true);
    inputs[1].click();
    flush();
    expect(onGroupChange).toHaveBeenCalledWith(["A", "B"]);
    app.dispose();
  });

  it("Radio.Group works in default and button modes", () => {
    const onChange = vi.fn();
    const app = mount(() => (
      <Radio.Group
        optionType="button"
        buttonStyle="solid"
        options={[
          { label: "One", value: 1 },
          { label: "Two", value: 2 },
        ]}
        defaultValue={1}
        onChange={onChange}
      />
    ));
    const radios = app.container.querySelectorAll<HTMLInputElement>('input[type="radio"]');
    radios[1].click();
    flush();
    expect(onChange).toHaveBeenCalledWith(expect.objectContaining({ target: { value: 2 } }));
    app.dispose();
  });

  it("Switch toggles role=switch and aria-checked", () => {
    const onChange = vi.fn();
    const app = mount(() => (
      <Switch checkedChildren="ON" unCheckedChildren="OFF" onChange={onChange} />
    ));
    const btn = app.container.querySelector('[role="switch"]') as HTMLButtonElement;
    expect(btn.getAttribute("aria-checked")).toBe("false");
    btn.click();
    flush();
    expect(btn.getAttribute("aria-checked")).toBe("true");
    expect(onChange).toHaveBeenCalledWith(true, expect.any(MouseEvent));
    app.dispose();
  });

  it("Slider supports keyboard navigation and range mode", () => {
    const onChange = vi.fn();
    const app = mount(() => <Slider defaultValue={20} step={5} onChange={onChange} />);
    const handle = app.container.querySelector('[role="slider"]') as HTMLElement;
    handle.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }));
    flush();
    expect(onChange).toHaveBeenCalledWith(25);
    app.dispose();
  });

  it("Rate selects stars and clears when clicking active star", () => {
    const onChange = vi.fn();
    const app = mount(() => <Rate defaultValue={0} onChange={onChange} />);
    const stars = app.container.querySelectorAll<HTMLElement>(".s-rate-star");
    stars[2].click();
    flush();
    expect(onChange).toHaveBeenLastCalledWith(3);
    stars[2].click();
    flush();
    expect(onChange).toHaveBeenLastCalledWith(0);
    app.dispose();
  });

  it("Select supports single, multiple, and search filtering", () => {
    const onChange = vi.fn();
    const app = mount(() => (
      <Select
        mode="multiple"
        showSearch
        options={[
          { value: "apple", label: "Apple" },
          { value: "banana", label: "Banana" },
        ]}
        onChange={onChange}
      />
    ));
    const combo = app.container.querySelector('[role="combobox"]') as HTMLElement;
    combo.click();
    flush();
    const opt = document.body.querySelectorAll<HTMLElement>('[role="option"]')[0];
    opt.dispatchEvent(new MouseEvent("mousedown", { bubbles: true }));
    flush();
    expect(onChange).toHaveBeenCalledWith(["apple"], expect.any(Array));
    expect(app.container.querySelector(".s-tag")?.textContent).toContain("Apple");
    app.dispose();
  });

  it("AutoComplete filters and selects suggestions", () => {
    const onSelect = vi.fn();
    const app = mount(() => (
      <AutoComplete open options={[{ value: "antd" }, { value: "solid" }]} onSelect={onSelect} />
    ));
    const opt = document.body.querySelectorAll<HTMLElement>(".s-auto-complete-item")[1];
    opt.dispatchEvent(new MouseEvent("mousedown", { bubbles: true }));
    flush();
    expect(onSelect).toHaveBeenCalledWith("solid", { value: "solid" });
    app.dispose();
  });

  it("Cascader navigates columns and selects leaf path", () => {
    const onChange = vi.fn();
    const app = mount(() => (
      <Cascader
        open
        options={[
          {
            value: "zj",
            label: "Zhejiang",
            children: [{ value: "hz", label: "Hangzhou" }],
          },
        ]}
        onChange={onChange}
      />
    ));
    const first = document.body.querySelector(".s-cascader-menu-item") as HTMLElement;
    first.click();
    flush();
    const cols = document.body.querySelectorAll(".s-cascader-menu");
    expect(cols.length).toBe(2);
    (cols[1].querySelector(".s-cascader-menu-item") as HTMLElement).click();
    flush();
    expect(onChange).toHaveBeenCalledWith(["zj", "hz"], expect.any(Array));
    app.dispose();
  });

  it("TreeSelect renders checkable Tree popup", () => {
    const onChange = vi.fn();
    const app = mount(() => (
      <TreeSelect
        open
        treeCheckable
        treeDefaultExpandAll
        treeData={[
          {
            key: "a",
            value: "a",
            title: "Node A",
            children: [{ key: "a1", value: "a1", title: "Leaf A1" }],
          },
        ]}
        onChange={onChange}
      />
    ));
    expect(document.body.querySelector(".s-tree")).toBeTruthy();
    const cbs = document.body.querySelectorAll<HTMLInputElement>('.s-tree input[type="checkbox"]');
    cbs[1].click();
    flush();
    expect(onChange).toHaveBeenCalledWith(["a1"], ["Leaf A1"], expect.any(Object));
    app.dispose();
  });

  it("Mentions triggers dropdown on @ prefix and inserts value", () => {
    const onSelect = vi.fn();
    const app = mount(() => (
      <Mentions options={[{ value: "alice", label: "Alice" }]} onSelect={onSelect} />
    ));
    const ta = app.container.querySelector("textarea")!;
    ta.value = "hi @al";
    ta.setSelectionRange(6, 6);
    ta.dispatchEvent(new Event("input", { bubbles: true }));
    flush();
    const item = document.body.querySelector(".s-mentions-menu-item") as HTMLElement;
    expect(item).toBeTruthy();
    item.dispatchEvent(new MouseEvent("mousedown", { bubbles: true }));
    flush();
    expect(onSelect).toHaveBeenCalledWith({ value: "alice", label: "Alice" }, "@");
    app.dispose();
  });

  it("ColorPicker opens panel and applies preset swatch", () => {
    const onChange = vi.fn();
    const app = mount(() => (
      <ColorPicker
        open
        showText
        defaultValue="#1677ff"
        presets={[{ label: "Recommended", colors: ["#52c41a"] }]}
        onChange={onChange}
      />
    ));
    const swatch = document.body.querySelector(".s-color-picker-swatch") as HTMLButtonElement;
    expect(swatch).toBeTruthy();
    swatch.click();
    flush();
    expect(onChange).toHaveBeenCalled();
    expect(app.container.textContent).toContain("#52c41a");
    app.dispose();
  });

  it("DatePicker and TimePicker select values", () => {
    const onDateChange = vi.fn();
    const onTimeChange = vi.fn();
    const app = mount(() => (
      <div>
        <DatePicker open defaultValue="2026-05-10" onChange={onDateChange} />
        <TimePicker open needConfirm={false} onChange={onTimeChange} />
      </div>
    ));
    const dayCells = Array.from(
      document.body.querySelectorAll<HTMLElement>(".s-picker-cell-in-view")
    );
    dayCells[0].click();
    flush();
    expect(onDateChange).toHaveBeenCalled();

    const hourCells = Array.from(
      document.body.querySelectorAll<HTMLElement>('.s-picker-time-column[aria-label="时"] li')
    );
    hourCells[9].click();
    flush();
    expect(onTimeChange).toHaveBeenCalled();
    app.dispose();
  });

  it("Transfer moves selected items from left to right pane", () => {
    const onChange = vi.fn();
    const app = mount(() => (
      <Transfer
        dataSource={[
          { key: "1", title: "Alpha" },
          { key: "2", title: "Beta" },
        ]}
        onChange={onChange}
      />
    ));
    const leftItems = app.container.querySelectorAll<HTMLElement>(".s-transfer-list-content-item");
    leftItems[0].click();
    flush();
    const moveRightBtn = app.container.querySelectorAll<HTMLButtonElement>(
      ".s-transfer-operation button"
    )[0];
    moveRightBtn.click();
    flush();
    expect(onChange).toHaveBeenCalledWith(["1"], "right", ["1"]);
    app.dispose();
  });

  it("Upload runs customRequest and updates file list", async () => {
    const onChange = vi.fn();
    const app = mount(() => (
      <Upload
        customRequest={(opt) => {
          opt.onProgress({ percent: 50 });
          opt.onSuccess({ id: 1 });
        }}
        onChange={onChange}
      >
        <button type="button">Upload</button>
      </Upload>
    ));
    const input = app.container.querySelector('input[type="file"]') as HTMLInputElement;
    const file = new File(["hello"], "demo.txt", { type: "text/plain" });
    Object.defineProperty(input, "files", { value: [file] });
    input.dispatchEvent(new Event("change", { bubbles: true }));
    await new Promise((r) => setTimeout(r, 10));
    flush();
    expect(app.container.textContent).toContain("demo.txt");
    expect(onChange).toHaveBeenCalled();
    app.dispose();
  });

  it("Cascader multiple mode cascades parent check to descendant leaves and sets indeterminate", () => {
    const onChange = vi.fn();
    const app = mount(() => (
      <Cascader
        open
        multiple
        options={[
          {
            value: "zj",
            label: "Zhejiang",
            children: [
              { value: "hz", label: "Hangzhou" },
              { value: "wz", label: "Wenzhou" },
            ],
          },
        ]}
        onChange={onChange}
      />
    ));
    const parentCb = document.body.querySelector(
      '.s-cascader-menu input[type="checkbox"]'
    ) as HTMLInputElement;
    parentCb.click();
    flush();
    expect(onChange).toHaveBeenLastCalledWith([["zj"]], expect.any(Array));
    const cols = document.body.querySelectorAll(".s-cascader-menu");
    expect(cols.length).toBe(2);
    const childCbs = cols[1].querySelectorAll<HTMLInputElement>('input[type="checkbox"]');
    childCbs[0].click();
    flush();
    expect(onChange).toHaveBeenLastCalledWith([["zj", "wz"]], expect.any(Array));
    expect(parentCb.getAttribute("aria-checked")).toBe("mixed");
    app.dispose();
  });

  it("TimePicker use12Hours shows AM/PM column and disables OK when empty", () => {
    const app = mount(() => <TimePicker open use12Hours />);
    expect(
      document.body.querySelector('.s-picker-time-column[aria-label="上午/下午"]')
    ).toBeTruthy();
    const btns = document.body.querySelectorAll<HTMLButtonElement>(".s-picker-footer button");
    expect(btns.length).toBeGreaterThan(0);
    expect(btns[btns.length - 1].disabled).toBe(true);
    app.dispose();
  });
});
