import fs from "node:fs";
import path from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { render } from "@solidjs/web";
import { createSignal, flush, Show } from "solid-js";
import {
  Button,
  Cascader,
  Collapse,
  ColorPicker,
  ConfigProvider,
  DatePicker,
  Drawer,
  Form,
  Input,
  InputNumber,
  Modal,
  Popconfirm,
  Popover,
  Select,
  Slider,
  Steps,
  Table,
  Tabs,
  TimePicker,
  Tour,
  Transfer,
  Tree,
  TreeSelect,
  Upload,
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

describe("r26 Round-4 parity & Solid 2.0 reactivity audit", () => {
  it("emits zero STRICT_READ_UNTRACKED warnings across TreeSelect keyboard nav and overlay close paths", () => {
    const errSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    const warnSpy = vi.spyOn(console, "warn").mockImplementation(() => {});

    const [drawerOpen, setDrawerOpen] = createSignal(true);
    const [modalOpen, setModalOpen] = createSignal(true);
    const [tourOpen, setTourOpen] = createSignal(true);
    const [activeKeys, setActiveKeys] = createSignal<string[]>(["1"]);

    const { container } = mount(() => (
      <div>
        <TreeSelect
          defaultOpen
          treeDefaultExpandAll
          treeData={[
            {
              title: "Parent",
              value: "p1",
              children: [{ title: "Leaf 1", value: "c1" }],
            },
          ]}
        />
        <Drawer open={drawerOpen()} onClose={() => setDrawerOpen(false)} destroyOnHidden>
          Drawer body
        </Drawer>
        <Modal open={modalOpen()} onCancel={() => setModalOpen(false)} destroyOnHidden>
          Modal body
        </Modal>
        <Collapse
          activeKey={activeKeys()}
          onChange={(k) => setActiveKeys(Array.isArray(k) ? k : [k])}
          destroyOnHidden
          items={[{ key: "1", label: "Panel 1", children: "Content 1" }]}
        />
        <Tour
          open={tourOpen()}
          onClose={() => setTourOpen(false)}
          steps={[{ title: "Step 1", description: "Desc 1" }]}
        />
        <Popover trigger={["hover", "click"]} content="Pop">
          <button type="button">Trigger</button>
        </Popover>
      </div>
    ));

    const tsRoot = container.querySelector<HTMLElement>(".s-tree-select")!;
    tsRoot.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true }));
    flush();

    setDrawerOpen(false);
    setModalOpen(false);
    setTourOpen(false);
    setActiveKeys([]);
    flush();

    const messages = [...errSpy.mock.calls, ...warnSpy.mock.calls].flat().map(String);
    expect(messages.filter((m) => m.includes("STRICT_READ_UNTRACKED"))).toEqual([]);
  });

  it("updates Form.Item tooltip, Tree showLeafIcon, and Slider handleRender reactively without remount bugs", () => {
    const [tip, setTip] = createSignal("Initial tip");
    const [showLeaf, setShowLeaf] = createSignal<boolean | (() => unknown)>(true);
    const [sliderVal, setSliderVal] = createSignal(20);

    const { container } = mount(() => (
      <div>
        <Form>
          <Form.Item label="Name" tooltip={tip()}>
            <Input />
          </Form.Item>
        </Form>
        <Tree
          showLine={{ showLeafIcon: showLeaf() as never }}
          defaultExpandAll
          treeData={[{ key: "a", title: "A", children: [{ key: "a1", title: "Leaf" }] }]}
        />
        <Slider
          value={sliderVal()}
          handleRender={(node, info) => <span data-slider-render={String(info.value)}>{node}</span>}
        />
      </div>
    ));

    expect(container.querySelector(".s-tree-switcher-leaf")).toBeTruthy();
    expect(container.querySelector('[data-slider-render="20"]')).toBeTruthy();

    setTip("Updated tip");
    setShowLeaf(() => () => <span data-custom-leaf="yes">L</span>);
    setSliderVal(65);
    flush();

    expect(container.querySelector('[data-custom-leaf="yes"]')).toBeTruthy();
    expect(container.querySelector('[data-slider-render="65"]')).toBeTruthy();

    setShowLeaf(false);
    flush();
    expect(container.querySelector(".s-tree-switcher-leaf")).toBeFalsy();
  });

  it("Table preserves selection checkbox & sorter DOM identity, preserveSelectedRowKeys, rowExpandable, multi-sorter, tooltip, and Summary fixed='top'", () => {
    interface Row {
      key: string;
      name: string;
      age: number;
      score: number;
      expandable: boolean;
    }
    const [rows, setRows] = createSignal<Row[]>([
      { key: "1", name: "Alice", age: 30, score: 80, expandable: true },
      { key: "2", name: "Bob", age: 25, score: 90, expandable: false },
    ]);
    const onSelChange = vi.fn();

    const { container } = mount(() => (
      <Table<Row>
        rowKey="key"
        dataSource={rows()}
        pagination={false}
        showSorterTooltip={false}
        rowSelection={{
          preserveSelectedRowKeys: true,
          onChange: onSelChange,
        }}
        expandable={{
          defaultExpandAllRows: true,
          rowExpandable: (r) => r.expandable,
          expandedRowRender: (r) => <div class="exp-body">{r.name}</div>,
        }}
        columns={[
          {
            title: "Name",
            dataIndex: "name",
            fixed: "left",
            width: 120,
          },
          {
            title: "Age",
            dataIndex: "age",
            sorter: { compare: (a, b) => a.age - b.age, multiple: 2 },
            sortDirections: ["descend"],
            showSorterTooltip: true,
          },
          {
            title: "Score",
            dataIndex: "score",
            sorter: { compare: (a, b) => a.score - b.score, multiple: 1 },
          },
        ]}
        summary={() => (
          <Table.Summary fixed="top">
            <Table.Summary.Row>
              <Table.Summary.Cell index={0}>Total</Table.Summary.Cell>
              <Table.Summary.Cell index={1}>Sum</Table.Summary.Cell>
            </Table.Summary.Row>
          </Table.Summary>
        )}
      />
    ));

    // rowExpandable blocked Bob even with defaultExpandAllRows
    const expBodies = Array.from(container.querySelectorAll(".exp-body")).map((e) => e.textContent);
    expect(expBodies).toEqual(["Alice"]);

    // Summary fixed="top" renders tbody before main table body
    const tbodies = Array.from(container.querySelectorAll("table > tbody"));
    expect(tbodies.length).toBeGreaterThanOrEqual(2);
    expect(tbodies[0].classList.contains("s-table-summary-fixed-top")).toBe(true);

    // Checkbox DOM identity preserved on toggle
    const firstCheckbox = container.querySelector<HTMLInputElement>(
      'tbody.s-table-tbody input[type="checkbox"]'
    )!;
    firstCheckbox.click();
    flush();
    expect(
      container.querySelector<HTMLInputElement>('tbody.s-table-tbody input[type="checkbox"]')
    ).toBe(firstCheckbox);

    // preserveSelectedRowKeys retains Alice in selectedRows after removing her from dataSource
    setRows([{ key: "2", name: "Bob", age: 25, score: 90, expandable: false }]);
    flush();
    const bobCheckbox = container.querySelector<HTMLInputElement>(
      'tbody.s-table-tbody input[type="checkbox"]'
    )!;
    bobCheckbox.click();
    flush();
    const lastCall = onSelChange.mock.calls.at(-1)!;
    expect(lastCall[0]).toEqual(["1", "2"]);
    expect((lastCall[1] as Row[]).map((r) => r.name)).toEqual(["Alice", "Bob"]);

    // Sorter DOM identity preserved across clicks + multi-column active state
    const ageTh = container.querySelectorAll<HTMLElement>("thead th.s-table-column-has-sorters")[0];
    const sorterEl = ageTh.querySelector(".s-table-column-sorters")!;
    ageTh.click();
    flush();
    expect(ageTh.querySelector(".s-table-column-sorters")).toBe(sorterEl);
    expect(ageTh.querySelector(".s-table-column-sorter-down.active")).toBeTruthy();
  });

  it("Form handles Form.List add(val, 0) meta shift, dependencies re-validation, errorFields order, scrollToField focus:false, parallel validateFirst, and preserve:false", async () => {
    let form!: ReturnType<typeof Form.useForm>[0];
    const [showField, setShowField] = createSignal(true);
    let addAtZero: (() => void) | undefined;

    const { container } = mount(() => {
      const [inst] = Form.useForm();
      form = inst;
      return (
        <Form form={inst} preserve={false} initialValues={{ first: "", second: "" }}>
          <Show when={showField()}>
            <Form.Item
              name="first"
              label="First"
              rules={[{ required: true, message: "Need first" }]}
            >
              <Input />
            </Form.Item>
            <Form.Item
              name="second"
              label="Second"
              dependencies={["first"]}
              rules={[
                ({ getFieldValue }) => ({
                  validator: (_, val) =>
                    val === getFieldValue("first")
                      ? Promise.resolve()
                      : Promise.reject(new Error("Mismatch")),
                }),
              ]}
            >
              <Input />
            </Form.Item>
            <Form.Item
              name="parallelField"
              validateFirst="parallel"
              rules={[
                {
                  validator: () =>
                    new Promise((_, rej) => setTimeout(() => rej(new Error("Slow")), 80)),
                },
                {
                  validator: () => Promise.reject(new Error("Fast")),
                },
              ]}
            >
              <Input />
            </Form.Item>
            <Form.List name="items" initialValue={[""]}>
              {(fields, { add }) => {
                addAtZero = () => add("prepended", 0);
                return (
                  <div>
                    {fields.map((f) => (
                      <Form.Item
                        name={f.name}
                        rules={[{ required: true, message: "Item required" }]}
                      >
                        <Input />
                      </Form.Item>
                    ))}
                  </div>
                );
              }}
            </Form.List>
          </Show>
        </Form>
      );
    });

    // validateFields preserves field order & validateFirst="parallel" resolves with fast error
    const caught = await form
      .validateFields(["first", "parallelField"])
      .then(() => null)
      .catch(
        (err) => err as { errorFields: Array<{ name: Array<string | number>; errors: string[] }> }
      );
    expect(caught?.errorFields.map((e) => e.name.join("."))).toEqual(["first", "parallelField"]);
    expect(caught?.errorFields[1].errors).toEqual(["Fast"]);

    // scrollToField({ focus: false }) scrolls without focusing
    const firstInput = container.querySelector<HTMLInputElement>("input")!;
    const scrollSpy = vi.fn();
    const focusSpy = vi.spyOn(firstInput, "focus");
    firstInput.closest<HTMLElement>(".s-form-item")!.scrollIntoView = scrollSpy;
    form.scrollToField("first", { focus: false });
    expect(scrollSpy).toHaveBeenCalledTimes(1);
    expect(focusSpy).not.toHaveBeenCalled();

    // Form.List add(val, 0) shifts error meta from index 0 -> index 1
    try {
      await form.validateFields([["items", 0]]);
    } catch {
      // expected validation failure
    }
    expect(form.getFieldError(["items", 0])).toEqual(["Item required"]);
    addAtZero?.();
    flush();
    expect(form.getFieldError(["items", 0])).toEqual([]);
    expect(form.getFieldError(["items", 1])).toEqual(["Item required"]);

    // dependencies re-validates untouched submit-failed field
    form.setFieldValue("first", "abc");
    flush();
    try {
      await form.validateFields(["second"]);
    } catch {
      // expected mismatch
    }
    expect(form.getFieldError("second")).toEqual(["Mismatch"]);
    form.setFieldValue("first", "");
    flush();
    await new Promise((r) => setTimeout(r, 0));
    flush();
    expect(form.getFieldError("second")).toEqual([]);

    // preserve={false} returns {} once all fields unmount
    setShowField(false);
    flush();
    expect(form.getFieldsValue()).toEqual({});
  });

  it("RangePicker supports allowEmpty, disabledTime('start'|'end'), DatePicker showTime & TimeRangePicker default needConfirm, and DatePanel decade + cellRender", () => {
    const disabledCalls: Array<string | undefined> = [];
    const onRangeChange = vi.fn();
    const onDateTimeChange = vi.fn();
    const onTimeRangeChange = vi.fn();
    const cellTypes = new Set<string>();

    const { container } = mount(() => (
      <div>
        <DatePicker.RangePicker
          open
          showTime
          allowEmpty={[false, true]}
          classes={{ popup: { root: "r4-range-dp" } }}
          defaultPickerValue={[new Date(2026, 4, 1), new Date(2026, 5, 1)]}
          disabledTime={(_, type) => {
            disabledCalls.push(type);
            return {};
          }}
          onChange={onRangeChange}
        />
        <DatePicker
          open
          showTime
          classes={{ popup: { root: "r4-single-dp" } }}
          defaultPickerValue={new Date(2026, 4, 1)}
          cellRender={(cur, info) => {
            cellTypes.add(info.type);
            return <span data-cell-type={info.type}>{info.originNode}</span>;
          }}
          onChange={onDateTimeChange}
        />
        <TimePicker.RangePicker
          open
          classes={{ popup: { root: "r4-time-range" } }}
          onChange={onTimeRangeChange}
        />
      </div>
    ));

    expect(disabledCalls).toContain("start");
    expect(disabledCalls).toContain("end");

    // DatePicker showTime defaults needConfirm=true -> clicking a day does not immediately fire onChange
    const singleDropdown = document.body.querySelector<HTMLElement>(".r4-single-dp")!;
    const dayCell = singleDropdown.querySelector<HTMLElement>(
      ".s-picker-cell-in-view:not(.s-picker-cell-disabled)"
    )!;
    dayCell.click();
    flush();
    expect(onDateTimeChange).not.toHaveBeenCalled();

    const okBtn = singleDropdown.querySelector<HTMLButtonElement>(
      ".s-picker-footer button.s-btn-color-primary"
    )!;
    okBtn.click();
    flush();
    expect(onDateTimeChange).toHaveBeenCalledTimes(1);

    // DatePanel decade drill-up & cellRender on year/decade panels
    const yearBtn = singleDropdown.querySelector<HTMLButtonElement>(
      ".s-picker-header-view button"
    )!;
    yearBtn.click();
    flush();
    const decadeBtn = singleDropdown.querySelector<HTMLButtonElement>(
      ".s-picker-header-view button"
    )!;
    decadeBtn.click();
    flush();
    expect(cellTypes.has("date")).toBe(true);
    expect(cellTypes.has("year")).toBe(true);
    expect(cellTypes.has("decade")).toBe(true);

    // RangePicker allowEmpty=[false, true]: select start date only and click OK -> commits [Date, null]
    const rangeDropdown = document.body.querySelector<HTMLElement>(".r4-range-dp")!;
    const startCell = rangeDropdown.querySelector<HTMLElement>(
      ".s-picker-cell-in-view:not(.s-picker-cell-disabled)"
    )!;
    startCell.click();
    flush();
    const rangeOkBtn = rangeDropdown.querySelector<HTMLButtonElement>(
      ".s-picker-footer button.s-btn-color-primary"
    )!;
    expect(rangeOkBtn.disabled).toBe(false);
    rangeOkBtn.click();
    flush();
    expect(onRangeChange).toHaveBeenCalledTimes(1);
    const [committedRange] = onRangeChange.mock.calls[0];
    expect(committedRange[0]).toBeInstanceOf(Date);
    expect(committedRange[1]).toBeNull();

    // TimeRangePicker defaults needConfirm=true -> clicking a time cell waits for OK
    const timeRangeDropdown = document.body.querySelector<HTMLElement>(".r4-time-range")!;
    const firstTimeCell = timeRangeDropdown.querySelector<HTMLElement>(".s-picker-time-cell")!;
    firstTimeCell.click();
    flush();
    expect(onTimeRangeChange).not.toHaveBeenCalled();
    expect(container).toBeTruthy();
  });

  it("Select, Cascader, and TreeSelect support labelInValue, multiple tokenSeparators, loadData leaf select, and Enter check", () => {
    const onSelectChange = vi.fn();
    const onCascChange = vi.fn();
    const onCascMultiChange = vi.fn();
    const onTreeSelectChange = vi.fn();
    const loadData = vi.fn();

    const { container } = mount(() => (
      <div>
        <div data-sel-liv>
          <Select
            labelInValue
            value={{ value: "remote-1", label: "Remote Label" }}
            options={[]}
            onChange={onSelectChange}
          />
        </div>
        <div data-sel-multi>
          <Select
            mode="multiple"
            tokenSeparators={[","]}
            options={[
              { value: "a", label: "Alpha" },
              { value: "b", label: "Beta" },
            ]}
            onChange={onSelectChange}
          />
        </div>
        <div data-casc-lazy>
          <Cascader
            open
            loadData={loadData}
            options={[{ value: "leaf", label: "Plain Leaf" }]}
            onChange={onCascChange}
          />
        </div>
        <div data-casc-multi>
          <Cascader
            open
            multiple
            changeOnSelect
            options={[
              {
                value: "p",
                label: "Parent",
                children: [{ value: "c", label: "Child" }],
              },
            ]}
            onChange={onCascMultiChange}
          />
        </div>
        <div data-ts-liv>
          <TreeSelect
            open
            treeCheckable
            labelInValue
            defaultValue={[{ value: "n1", label: "Cached Node 1" }]}
            treeData={[{ key: "n1", value: "n1", title: "Cached Node 1" }]}
            onChange={onTreeSelectChange}
          />
        </div>
      </div>
    ));

    // Select labelInValue renders unloaded cached label
    expect(container.querySelector("[data-sel-liv]")!.textContent).toContain("Remote Label");

    // Select multiple tokenSeparators splits pasted/typed tokens into matching options
    const multiInput = container.querySelector<HTMLInputElement>(
      "[data-sel-multi] input.s-select-search-input"
    )!;
    multiInput.value = "Alpha,Beta,";
    multiInput.dispatchEvent(new Event("input", { bubbles: true }));
    flush();
    expect(onSelectChange).toHaveBeenCalledWith(["a", "b"], expect.anything());

    // Cascader with loadData allows selecting plain leaf without isLeaf:true
    const cascDropdowns = document.body.querySelectorAll(".s-cascader-dropdown");
    const leafItem = cascDropdowns[0].querySelector<HTMLElement>(".s-cascader-menu-item")!;
    leafItem.click();
    flush();
    expect(onCascChange).toHaveBeenCalledWith(["leaf"], expect.anything());
    expect(loadData).not.toHaveBeenCalled();

    // Cascader multiple + changeOnSelect selects parent path independently
    const parentCheck = cascDropdowns[1].querySelector<HTMLInputElement>('input[type="checkbox"]')!;
    parentCheck.click();
    flush();
    expect(onCascMultiChange).toHaveBeenCalledWith([["p"]], expect.anything());

    // TreeSelect labelInValue renders tag text cleanly (no [object Object]) and Enter toggles check
    const tsEl = container.querySelector<HTMLElement>("[data-ts-liv] .s-tree-select")!;
    expect(tsEl.textContent).toContain("Cached Node 1");
    expect(tsEl.textContent).not.toContain("[object Object]");
    tsEl.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true }));
    flush();
    tsEl.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
    flush();
    expect(onTreeSelectChange).toHaveBeenCalledWith(
      [],
      [],
      expect.objectContaining({ checked: false })
    );
  });

  it("ColorPicker gradient controlled round-trip, InputNumber stringMode/precision/wheel, Upload LIST_IGNORE/maxCount, Transfer showSizeChanger, Popconfirm loading cancel, Steps progressDot description, and Tabs wheel", async () => {
    const grad = "linear-gradient(90deg, rgb(255, 0, 0) 0%, rgb(0, 0, 255) 100%)";
    const [gradVal, setGradVal] = createSignal(grad);
    const onNumChange = vi.fn();
    const onUploadChange = vi.fn();
    const onTabScroll = vi.fn();
    let resolveConfirm!: () => void;
    const dotDescriptions: unknown[] = [];

    const { container } = mount(() => (
      <div>
        <ColorPicker mode="gradient" value={gradVal()} onChange={(_, css) => setGradVal(css)} />
        <InputNumber
          stringMode
          precision={2}
          defaultValue="12345678901234567890.1"
          parser={(v) => Number(String(v).replace(/,/g, ""))}
          onChange={onNumChange}
        />
        <Upload
          maxCount={1}
          listType="picture-card"
          beforeUpload={(f) => (f.name === "bad.txt" ? Upload.LIST_IGNORE : false)}
          onChange={onUploadChange}
        >
          Upload
        </Upload>
        <Transfer
          dataSource={[
            { key: "1", title: "One" },
            { key: "2", title: "Two" },
            { key: "3", title: "Three" },
          ]}
          pagination={{ pageSize: 2, showSizeChanger: true }}
        />
        <Popconfirm
          open
          title="Confirm?"
          onConfirm={() =>
            new Promise<void>((res) => {
              resolveConfirm = res;
            })
          }
        >
          <Button>Del</Button>
        </Popconfirm>
        <Steps
          progressDot={(dot, info) => {
            dotDescriptions.push(info.description);
            return dot;
          }}
          items={[{ title: "Step 1", description: "Detail 1" }]}
        />
        <Tabs
          tabPosition="left"
          type="card"
          onTabScroll={onTabScroll}
          items={[
            { key: "t1", label: "Tab 1", children: "Pane 1" },
            { key: "t2", label: "Tab 2", children: "Pane 2" },
          ]}
        />
      </div>
    ));

    // ColorPicker controlled gradient stays gradient on mount
    const blockInner = container.querySelector<HTMLElement>(".s-color-picker-color-block-inner")!;
    expect(blockInner.style.background).toContain("linear-gradient");

    // InputNumber wheel with deltaY === 0 does not trigger change
    const numInput = container.querySelector<HTMLInputElement>(".s-input-number-input")!;
    expect(numInput.value).toBe("12345678901234567890.10");
    numInput.focus();
    numInput.dispatchEvent(new WheelEvent("wheel", { deltaY: 0, bubbles: true, cancelable: true }));
    flush();
    expect(onNumChange).not.toHaveBeenCalled();

    // Upload beforeUpload LIST_IGNORE doesn't consume maxCount=1, and picture-card keeps trigger visible
    const fileInput = container.querySelector<HTMLInputElement>('input[type="file"]')!;
    const bad = new File(["x"], "bad.txt", { type: "text/plain" });
    const good = new File(["y"], "good.txt", { type: "text/plain" });
    Object.defineProperty(fileInput, "files", { value: [bad, good], configurable: true });
    fileInput.dispatchEvent(new Event("change", { bubbles: true }));
    await new Promise((r) => setTimeout(r, 10));
    flush();
    expect(onUploadChange).toHaveBeenCalled();
    expect(
      onUploadChange.mock.calls.at(-1)![0].fileList.map((f: { name: string }) => f.name)
    ).toEqual(["good.txt"]);
    expect(container.querySelector(".s-upload-card-trigger")).toBeTruthy();

    // Popconfirm disables Cancel while async onConfirm is pending
    const popBtns = document.body.querySelectorAll<HTMLButtonElement>(
      ".s-popconfirm-buttons button"
    );
    const cancelBtn = popBtns[0];
    const okBtn = popBtns[1];
    okBtn.click();
    flush();
    expect(cancelBtn.disabled).toBe(true);
    resolveConfirm();
    await Promise.resolve();
    await Promise.resolve();
    flush();

    // Steps progressDot receives description
    expect(dotDescriptions).toContain("Detail 1");

    // Vertical Tabs wheel scroll updates scrollTop and fires onTabScroll
    const navWrap = container.querySelector<HTMLElement>(".s-tabs-nav-wrap")!;
    Object.defineProperty(navWrap, "scrollHeight", { value: 300, configurable: true });
    Object.defineProperty(navWrap, "clientHeight", { value: 100, configurable: true });
    navWrap.scrollTop = 0;
    navWrap.dispatchEvent(new Event("scroll"));
    flush();
    navWrap.dispatchEvent(new WheelEvent("wheel", { deltaY: 40, bubbles: true, cancelable: true }));
    flush();
    expect(navWrap.scrollTop).toBe(40);
    expect(onTabScroll).toHaveBeenCalledWith({ direction: "bottom" });
  });

  it("Theme/Compact/Dark/RTL nested opt-out, custom status light-dark pairs, controlHeight scaling, and CSS fixes", () => {
    const { container } = mount(() => (
      <ConfigProvider
        theme={{
          algorithm: "compact",
          token: {
            controlHeight: 40,
            colorSuccess: "#00aa55",
            colorError: "#dd2233",
          },
        }}
      >
        <div data-outer>
          <ConfigProvider theme={{ algorithm: "default" }}>
            <div data-inner>Nested Default</div>
          </ConfigProvider>
        </div>
      </ConfigProvider>
    ));

    const outerWrapper = container.querySelector<HTMLElement>('[data-compact="true"]')!;
    const innerWrapper = container.querySelector<HTMLElement>('[data-compact="false"]')!;
    expect(outerWrapper).toBeTruthy();
    expect(innerWrapper).toBeTruthy();
    expect(outerWrapper.style.getPropertyValue("--s-control-height-sm")).toBe("30px");
    expect(outerWrapper.style.getPropertyValue("--s-control-height-lg")).toBe("50px");
    expect(outerWrapper.style.getPropertyValue("--s-success-light")).toBe("#00aa55");
    expect(outerWrapper.style.getPropertyValue("--s-success-dark")).toBeTruthy();
    expect(outerWrapper.style.getPropertyValue("--s-error-light")).toBe("#dd2233");
    expect(outerWrapper.style.getPropertyValue("--s-error-dark")).toBeTruthy();

    const tokensLess = readLess("src/style/tokens.less");
    expect(tokensLess).toContain('[data-compact="false"]');
    expect(tokensLess).toContain("--s-padding-lg");

    const anchorLess = readLess("src/anchor/style/index.less");
    expect(anchorLess).not.toContain("inset-inline-start: auto;");

    const tourLess = readLess("src/tour/style/index.less");
    expect(tourLess).toContain("border-left: 1px solid var(--s-color-bg-elevated-border);");

    const sliderLess = readLess("src/slider/style/index.less");
    expect(sliderLess).toContain("border-inline: 0;");

    const buttonLess = readLess("src/button/style/index.less");
    expect(buttonLess).toContain("var(--s-warning-solid-fg");

    const tabsLess = readLess("src/tabs/style/index.less");
    expect(tabsLess).toContain("border-bottom-color: var(--s-color-border-secondary);");

    const colorLess = readLess("src/color-picker/style/index.less");
    expect(colorLess).toContain("var(--s-color-border-secondary)");
    expect(colorLess).not.toContain("rgba(0, 0, 0, 0.25)");
  });
});
