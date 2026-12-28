import { afterEach, describe, expect, it, vi } from "vitest";
import { render } from "@solidjs/web";
import { flush } from "solid-js";
import {
  ConfigProvider,
  DatePicker,
  Form,
  Input,
  Table,
  TimePicker,
  TreeSelect,
  Upload,
} from "@sui";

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

async function flushMicrotasks() {
  await Promise.resolve();
  await Promise.resolve();
  await Promise.resolve();
  flush();
}

afterEach(() => {
  while (cleanups.length > 0) {
    cleanups.pop()?.();
  }
  vi.restoreAllMocks();
});

describe("r21 Antdv Next v1.8.7 behavioral, semantic & a11y parity", () => {
  it("TreeSelect with treeDefaultExpandAll expands initially and collapses when switcher is clicked", () => {
    mount(() => (
      <TreeSelect
        defaultOpen
        treeDefaultExpandAll
        treeData={[
          {
            value: "p1",
            title: "Parent 1",
            children: [{ value: "c1", title: "Child 1" }],
          },
        ]}
      />
    ));

    const switcher = document.body.querySelector<HTMLElement>(".s-tree-switcher")!;
    expect(switcher).toBeTruthy();
    expect(document.body.querySelectorAll('[role="treeitem"]').length).toBe(2);

    switcher.click();
    flush();
    const rootItem = document.body.querySelector<HTMLElement>('[role="treeitem"]')!;
    expect(rootItem.getAttribute("aria-expanded")).toBe("false");
  });

  it("Table supports pagination placement topStart/none and auto table-layout fixed on ellipsis", () => {
    const data = Array.from({ length: 15 }, (_, i) => ({
      key: String(i),
      name: `Row ${i}`,
    }));

    const { container } = mount(() => (
      <div>
        <div class="tbl-top">
          <Table
            dataSource={data}
            columns={[{ title: "Name", dataIndex: "name", ellipsis: true }]}
            pagination={{ placement: ["topStart"], pageSize: 5 }}
          />
        </div>
        <div class="tbl-none">
          <Table
            dataSource={data}
            columns={[{ title: "Name", dataIndex: "name" }]}
            pagination={{ placement: ["none"] }}
          />
        </div>
      </div>
    ));

    const topTable = container.querySelector<HTMLElement>(".tbl-top table")!;
    expect(topTable.style.tableLayout).toBe("fixed");
    const topPag = container.querySelector(".tbl-top .s-table-pagination")!;
    expect(topPag).toBeTruthy();
    expect(topPag.querySelector(".s-pagination-start")).toBeTruthy();

    expect(container.querySelector(".tbl-none .s-table-pagination")).toBeNull();
  });

  it("Form normalizes labelAlign start/end and reads ConfigProvider.form validateMessages & scrollToFirstError", async () => {
    const scrollSpy = vi.fn();
    Element.prototype.scrollIntoView = scrollSpy;

    const { container } = mount(() => (
      <ConfigProvider
        form={{
          validateMessages: { required: "Custom required message for ${label}" },
          scrollToFirstError: true,
        }}
      >
        <Form labelAlign="start">
          <Form.Item name="email" label="Email" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <button type="submit" class="submit-btn">
            Submit
          </button>
        </Form>
      </ConfigProvider>
    ));

    const labelEl = container.querySelector(".s-form-item-label")!;
    expect(labelEl.classList.contains("s-form-item-label-left")).toBe(true);

    container.querySelector<HTMLButtonElement>(".submit-btn")!.click();
    await flushMicrotasks();
    await new Promise((r) => setTimeout(r, 20));
    flush();

    expect(container.textContent).toContain("Custom required message for Email");
    expect(scrollSpy).toHaveBeenCalled();
  });

  it("Upload honors ConfigProvider.upload accept, customRequest, and progress", async () => {
    const customRequest = vi.fn(
      ({ onProgress }: { onProgress: (e: { percent: number }) => void }) => {
        onProgress({ percent: 50 });
      }
    );

    const { container } = mount(() => (
      <ConfigProvider
        upload={{
          accept: ".png",
          customRequest,
          progress: { strokeWidth: 6, showInfo: true },
        }}
      >
        <Upload defaultFileList={[{ uid: "u1", name: "a.png", status: "uploading", percent: 50 }]}>
          <span>Pick</span>
        </Upload>
      </ConfigProvider>
    ));

    const input = container.querySelector<HTMLInputElement>('input[type="file"]')!;
    expect(input.getAttribute("accept")).toBe(".png");

    const file = new File(["hello"], "test.png", { type: "image/png" });
    Object.defineProperty(input, "files", { value: [file], configurable: true });
    input.dispatchEvent(new Event("change", { bubbles: true }));
    await flushMicrotasks();

    expect(customRequest).toHaveBeenCalledTimes(1);
    const bar = container.querySelector<HTMLElement>(".s-upload-progress")!;
    expect(bar).toBeTruthy();
    expect(bar.style.height).toBe("6px");
  });

  it("DatePicker commits typed date on Enter and RangePicker reads ConfigProvider.rangePicker + id object", () => {
    const onChange = vi.fn();
    const { container } = mount(() => (
      <ConfigProvider rangePicker={{ variant: "filled", separator: "~" }}>
        <div>
          <DatePicker class="dp-single" defaultOpen onChange={onChange} />
          <DatePicker.RangePicker
            class="dp-range"
            id={{ start: "range-start", end: "range-end" }}
          />
        </div>
      </ConfigProvider>
    ));

    const input = container.querySelector<HTMLInputElement>(".dp-single input")!;
    input.value = "2026-12-20";
    input.dispatchEvent(new Event("input", { bubbles: true }));
    input.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
    flush();

    expect(onChange).toHaveBeenCalled();
    expect(container.querySelector(".dp-single")?.classList.contains("s-picker-focused")).toBe(
      false
    );

    expect(
      container.querySelector(".dp-range")?.classList.contains("s-picker-variant-filled")
    ).toBe(true);
    expect(container.querySelector(".dp-range .s-picker-range-separator")?.textContent).toBe("~");
    expect(container.querySelector("#range-start")).toBeTruthy();
    expect(container.querySelector("#range-end")).toBeTruthy();
  });

  it("TimePicker sets autocomplete=off, commits on Enter, TimePanel sets data-value, and TimeRangePicker accepts id object", () => {
    const onChange = vi.fn();
    const { container } = mount(() => (
      <div>
        <TimePicker class="tp-single" defaultOpen onChange={onChange} />
        <TimePicker.RangePicker id={{ start: "t-start", end: "t-end" }} />
      </div>
    ));

    const input = container.querySelector<HTMLInputElement>(".tp-single input")!;
    expect(input.getAttribute("autocomplete")).toBe("off");

    const optionZero = document.body.querySelector<HTMLElement>('[role="option"][data-value="0"]');
    expect(optionZero).toBeTruthy();

    input.value = "14:30:05";
    input.dispatchEvent(new Event("input", { bubbles: true }));
    input.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
    flush();

    expect(onChange).toHaveBeenCalled();
    expect(container.querySelector(".tp-single")?.classList.contains("s-picker-focused")).toBe(
      false
    );
    expect(container.querySelector("#t-start")).toBeTruthy();
    expect(container.querySelector("#t-end")).toBeTruthy();
  });
});
