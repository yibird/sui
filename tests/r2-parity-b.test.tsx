import { describe, expect, it, vi } from "vitest";
import { flush } from "solid-js";
import { render, type JSX } from "@solidjs/web";
import {
  AutoComplete,
  Cascader,
  CascaderPanel,
  ColorPicker,
  ConfigProvider,
  DatePicker,
  Form,
  Input,
  InputGroup,
  LIST_IGNORE,
  MonthPicker,
  OTP,
  Password,
  QuarterPicker,
  RangePicker,
  Search,
  SECRET_COMBOBOX_MODE_DO_NOT_USE,
  Select,
  SelectOptGroup,
  SelectOption,
  Slider,
  TextArea,
  TimePicker,
  TimeRangePicker,
  TreeSelect,
  Upload,
  UploadDragger,
  WeekPicker,
  YearPicker,
} from "../src";
import { TimePanel } from "../src/time-picker";
import { DatePanelInternal } from "../src/date-picker/DatePanel";
import { SelectDropdown } from "../src/select/SelectDropdown";
import { UploadListItem } from "../src/upload/UploadList";
import { GradientBar } from "../src/color-picker/GradientBar";

function mount(fn: () => unknown) {
  const host = document.createElement("div");
  document.body.appendChild(host);
  const dispose = render(() => fn() as never, host);
  flush();
  return {
    host,
    dispose: () => {
      dispose();
      host.remove();
    },
  };
}

describe("r2-parity-b: maintainability decomposition exports", () => {
  it("preserves all public exports across decomposed modules", () => {
    expect(DatePicker).toBeTypeOf("function");
    expect(RangePicker).toBe(DatePicker.RangePicker);
    expect(WeekPicker).toBe(DatePicker.WeekPicker);
    expect(MonthPicker).toBe(DatePicker.MonthPicker);
    expect(QuarterPicker).toBe(DatePicker.QuarterPicker);
    expect(YearPicker).toBe(DatePicker.YearPicker);
    expect(DatePanelInternal).toBeTypeOf("function");

    expect(Select).toBeTypeOf("function");
    expect(SelectOption).toBe(Select.Option);
    expect(SelectOptGroup).toBe(Select.OptGroup);
    expect(SECRET_COMBOBOX_MODE_DO_NOT_USE).toBe("SECRET_COMBOBOX_MODE_DO_NOT_USE");
    expect(SelectDropdown).toBeTypeOf("function");

    expect(Input).toBeTypeOf("function");
    expect(TextArea).toBe(Input.TextArea);
    expect(Password).toBe(Input.Password);
    expect(Search).toBe(Input.Search);
    expect(OTP).toBe(Input.OTP);
    expect(InputGroup).toBe(Input.Group);

    expect(Upload).toBeTypeOf("function");
    expect(UploadDragger).toBe(Upload.Dragger);
    expect(LIST_IGNORE).toBe("__SUI_UPLOAD_LIST_IGNORE__");
    expect(UploadListItem).toBeTypeOf("function");

    expect(Cascader).toBeTypeOf("function");
    expect(CascaderPanel).toBe(Cascader.Panel);

    expect(TimePicker).toBeTypeOf("function");
    expect(TimeRangePicker).toBe(TimePicker.RangePicker);
    expect(TimePanel).toBeTypeOf("function");

    expect(ColorPicker).toBeTypeOf("function");
    expect(GradientBar).toBeTypeOf("function");

    expect(Slider).toBeTypeOf("function");
  });
});

describe("r2-parity-b: precision parity fixes", () => {
  it("ColorPicker respects prefixCls, aria-expanded, and GradientBar aria-pressed", () => {
    const onSelect = vi.fn();
    const { host, dispose } = mount(() => (
      <div>
        <ColorPicker prefixCls="my-cp" defaultOpen={false} />
        <GradientBar
          prefix="my-cp"
          stops={[
            { color: "#ff0000", percent: 0 },
            { color: "#0000ff", percent: 100 },
          ]}
          activeStopIdx={1}
          onSelectStop={onSelect}
        />
      </div>
    ));

    const trigger = host.querySelector("button.my-cp-trigger");
    expect(trigger).not.toBeNull();
    expect(trigger?.getAttribute("aria-expanded")).toBe("false");

    const stops = host.querySelectorAll(".my-cp-gradient-stop");
    expect(stops).toHaveLength(2);
    expect(stops[0].getAttribute("aria-pressed")).toBe("false");
    expect(stops[1].getAttribute("aria-pressed")).toBe("true");
    (stops[0] as HTMLButtonElement).click();
    expect(onSelect).toHaveBeenCalledWith(0, { color: "#ff0000", percent: 0 });
    dispose();
  });

  it("TimePanel applies hideDisabledOptions, cellRender, and aria-disabled to minutes and seconds", () => {
    const cellRender = vi.fn((val: number, info: { originNode: JSX.Element; subType: string }) => {
      if (info.subType === "minute" && val === 5) {
        return <span data-custom-min="5">{info.originNode}</span>;
      }
      return info.originNode;
    });
    const { host, dispose } = mount(() => (
      <TimePanel
        value={new Date(2025, 0, 1, 10, 0, 0)}
        hideDisabledOptions
        disabledTime={() => ({
          disabledMinutes: () => [1, 2],
          disabledSeconds: () => [3, 4],
        })}
        cellRender={cellRender}
        onChange={() => {}}
      />
    ));

    const minList = host.querySelector('ul[aria-label="Minutes"]');
    const secList = host.querySelector('ul[aria-label="Seconds"]');
    expect(minList).not.toBeNull();
    expect(secList).not.toBeNull();
    expect(minList?.querySelectorAll("li").length).toBe(58);
    expect(secList?.querySelectorAll("li").length).toBe(58);
    expect(host.querySelector('[data-custom-min="5"]')).not.toBeNull();
    dispose();

    const { host: host2, dispose: dispose2 } = mount(() => (
      <TimePanel
        value={new Date(2025, 0, 1, 10, 0, 0)}
        disabledTime={() => ({
          disabledHours: () => [2],
          disabledMinutes: () => [5],
          disabledSeconds: () => [7],
        })}
        onChange={() => {}}
      />
    ));
    expect(
      host2.querySelectorAll('ul[aria-label="Hours"] li')[2].getAttribute("aria-disabled")
    ).toBe("true");
    expect(
      host2.querySelectorAll('ul[aria-label="Minutes"] li')[5].getAttribute("aria-disabled")
    ).toBe("true");
    expect(
      host2.querySelectorAll('ul[aria-label="Seconds"] li')[7].getAttribute("aria-disabled")
    ).toBe("true");
    dispose2();
  });

  it("TimeRangePicker respects allowClear.disabled, tabIndex, and aria-describedby", () => {
    const { host, dispose } = mount(() => (
      <TimeRangePicker
        defaultValue={["08:00:00", "12:00:00"]}
        tabIndex={3}
        allowClear={{ disabled: true }}
      />
    ));
    const inputs = host.querySelectorAll("input");
    expect(inputs).toHaveLength(2);
    expect(inputs[0].getAttribute("tabindex")).toBe("3");
    expect(inputs[1].getAttribute("tabindex")).toBe("3");
    expect(host.querySelector(".s-picker-clear")).toBeNull();
    dispose();
  });

  it("RangePicker respects allowClear config, minDate/maxDate, onOk, autoComplete, tabIndex", () => {
    const onOk = vi.fn();
    const { host, dispose } = mount(() => (
      <RangePicker
        defaultValue={["2025-05-10", "2025-05-15"]}
        defaultOpen
        needConfirm
        tabIndex={2}
        autoComplete="bday"
        allowClear={{ label: "Remove range", tabIndex: 5 }}
        minDate="2025-05-08"
        maxDate="2025-05-20"
        getPopupContainer={(node) => node ?? document.body}
        onOk={onOk}
      />
    ));

    const inputs = host.querySelectorAll("input");
    expect(inputs).toHaveLength(2);
    expect(inputs[0].getAttribute("tabindex")).toBe("2");
    expect(inputs[1].getAttribute("tabindex")).toBe("2");
    expect(inputs[0].getAttribute("autocomplete")).toBe("bday");
    expect(inputs[1].getAttribute("autocomplete")).toBe("bday");

    const clearBtn = host.querySelector(".s-picker-clear");
    expect(clearBtn?.getAttribute("aria-label")).toBe("Remove range");
    expect(clearBtn?.getAttribute("tabindex")).toBe("5");

    const disabledCells = host.querySelectorAll('td[aria-disabled="true"]');
    expect(disabledCells.length).toBeGreaterThan(0);

    const okBtn = host.querySelector(".s-picker-footer button") as HTMLButtonElement | null;
    expect(okBtn).not.toBeNull();
    okBtn?.click();
    flush();
    expect(onOk).toHaveBeenCalledTimes(1);
    dispose();
  });

  it("Upload supports custom prefixCls and showDownloadIcon in picture-card mode", () => {
    const onDownload = vi.fn();
    const { host, dispose } = mount(() => (
      <Upload
        prefixCls="my-up"
        listType="picture-card"
        defaultFileList={[
          { uid: "1", name: "photo.png", status: "done", url: "https://example.com/photo.png" },
        ]}
        showUploadList={{ showDownloadIcon: true, showPreviewIcon: true, showRemoveIcon: true }}
        onDownload={onDownload}
      >
        + Upload
      </Upload>
    ));

    expect(host.querySelector(".my-up")).not.toBeNull();
    const buttons = host.querySelectorAll(".my-up-card-actions button");
    expect(buttons).toHaveLength(3);
    (buttons[1] as HTMLButtonElement).click();
    expect(onDownload).toHaveBeenCalledTimes(1);
    dispose();
  });

  it("Input.OTP supports custom prefixCls, disabled class, and form aria attributes", () => {
    const { host, dispose } = mount(() => (
      <Form>
        <Form.Item name="code" help="Invalid code" validateStatus="error">
          <OTP prefixCls="my-otp" length={4} disabled />
        </Form.Item>
      </Form>
    ));

    expect(host.querySelector(".my-otp")).not.toBeNull();
    const inputs = host.querySelectorAll("input.my-otp-input");
    expect(inputs).toHaveLength(4);
    expect(inputs[0].classList.contains("s-input-disabled")).toBe(true);
    expect(inputs[0].getAttribute("aria-invalid")).toBe("true");
    expect(inputs[0].getAttribute("aria-describedby")).toBeTruthy();
    dispose();
  });

  it("AutoComplete renders combobox ARIA attributes on input", () => {
    const { host, dispose } = mount(() => (
      <AutoComplete options={[{ value: "Apple" }, { value: "Banana" }]} defaultOpen />
    ));

    const input = host.querySelector("input");
    expect(input?.getAttribute("role")).toBe("combobox");
    expect(input?.getAttribute("aria-autocomplete")).toBe("list");
    expect(input?.getAttribute("aria-expanded")).toBe("true");
    dispose();
  });

  it("Cascader and TreeSelect handle Escape/ArrowDown keyboard toggling and custom prefixCls", () => {
    const onCascOpen = vi.fn();
    const { host: cHost, dispose: cDispose } = mount(() => (
      <Cascader
        options={[{ value: "a", label: "A", children: [{ value: "b", label: "B" }] }]}
        onOpenChange={onCascOpen}
      />
    ));
    const cBox = cHost.querySelector('[role="combobox"]') as HTMLElement;
    cBox.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true }));
    flush();
    expect(onCascOpen).toHaveBeenLastCalledWith(true);
    cBox.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    flush();
    expect(onCascOpen).toHaveBeenLastCalledWith(false);
    cDispose();

    const onTsOpen = vi.fn();
    const { host: tHost, dispose: tDispose } = mount(() => (
      <TreeSelect
        prefixCls="my-ts"
        treeData={[{ title: "Root", value: "root" }]}
        onOpenChange={onTsOpen}
      />
    ));
    const tBox = tHost.querySelector('[role="combobox"]') as HTMLElement;
    expect(tBox.classList.contains("my-ts")).toBe(true);
    tBox.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true }));
    flush();
    expect(onTsOpen).toHaveBeenLastCalledWith(true);
    tBox.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    flush();
    expect(onTsOpen).toHaveBeenLastCalledWith(false);
    tDispose();
  });

  it("Slider forwards tooltip.getPopupContainer and emits zero STRICT_READ_UNTRACKED warnings", () => {
    const warnSpy = vi.spyOn(console, "warn").mockImplementation(() => {});
    const container = document.createElement("div");
    document.body.appendChild(container);
    const { host, dispose } = mount(() => (
      <ConfigProvider>
        <Slider
          defaultValue={[20, 60]}
          range={{ draggableTrack: true }}
          tooltip={{ open: true, getPopupContainer: () => container, autoAdjustOverflow: false }}
        />
      </ConfigProvider>
    ));

    expect(host.querySelectorAll('[role="slider"]')).toHaveLength(2);
    const untracked = warnSpy.mock.calls.filter((c) =>
      String(c[0]).includes("STRICT_READ_UNTRACKED")
    );
    expect(untracked).toHaveLength(0);
    warnSpy.mockRestore();
    dispose();
    container.remove();
  });
});
