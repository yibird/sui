import { afterEach, describe, expect, it, vi } from "vitest";
import { render } from "@solidjs/web";
import { createSignal, flush } from "solid-js";
import {
  Cascader,
  ColorPicker,
  DatePicker,
  Select,
  TimePicker,
  TreeSelect,
  type SelectOptionType,
} from "@sui";
import type { TreeSelectNode } from "../src/tree-select";

const disposers: Array<() => void> = [];

function mount(fn: () => unknown) {
  const container = document.createElement("div");
  document.body.appendChild(container);
  const dispose = render(fn as never, container);
  flush();
  const cleanup = () => {
    dispose();
    container.remove();
  };
  disposers.push(cleanup);
  return { container, dispose: cleanup };
}

function nextFrame() {
  return new Promise<void>((resolve) => {
    requestAnimationFrame(() => resolve());
  });
}

function makeRect(width: number, height: number, left = 10, top = 10): DOMRect {
  return {
    x: left,
    y: top,
    left,
    top,
    right: left + width,
    bottom: top + height,
    width,
    height,
    toJSON: () => ({}),
  } as DOMRect;
}

afterEach(() => {
  while (disposers.length > 0) {
    disposers.pop()?.();
  }
  vi.restoreAllMocks();
});

describe("Batch R2-C Parity (r2-entry-pickers)", () => {
  describe("Semantic slots render on DOM", () => {
    it("wires itemRemove on Cascader, Select, and TreeSelect", () => {
      const casApp = mount(() => (
        <Cascader
          multiple
          defaultValue={[["zj", "hz"]]}
          options={[{ value: "zj", label: "ZJ", children: [{ value: "hz", label: "HZ" }] }]}
          classes={{ itemRemove: "cas-item-remove" }}
          styles={{ itemRemove: { color: "rgb(255, 0, 0)" } }}
        />
      ));
      const casRemove = casApp.container.querySelector<HTMLElement>(".cas-item-remove")!;
      expect(casRemove).not.toBeNull();
      expect(casRemove.style.color).toBe("rgb(255, 0, 0)");

      const selApp = mount(() => (
        <Select
          mode="multiple"
          defaultValue={["a"]}
          options={[{ value: "a", label: "Alpha" }]}
          classes={{ itemRemove: "sel-item-remove" }}
          styles={{ itemRemove: { color: "rgb(0, 128, 0)" } }}
        />
      ));
      const selRemove = selApp.container.querySelector<HTMLElement>(".sel-item-remove")!;
      expect(selRemove).not.toBeNull();
      expect(selRemove.style.color).toBe("rgb(0, 128, 0)");

      const tsData: TreeSelectNode[] = [
        {
          key: "p1",
          value: "p1",
          title: "Parent",
          selectable: true,
          checkable: true,
          disableCheckbox: false,
          isLeaf: false,
          children: [{ key: "c1", value: "c1", title: "Child", isLeaf: true }],
        },
      ];
      const tsApp = mount(() => (
        <TreeSelect
          open
          multiple
          treeDefaultExpandAll
          defaultValue={["c1"]}
          treeData={tsData}
          classes={{
            itemRemove: "ts-item-remove",
            popup: {
              itemSwitcher: "ts-popup-switcher",
              itemTitle: "ts-popup-title",
            },
          }}
          styles={{
            itemRemove: { color: "rgb(0, 0, 255)" },
            popup: {
              itemSwitcher: { opacity: "0.7" },
              itemTitle: { "font-weight": "700" },
            },
          }}
        />
      ));
      const tsRemove = tsApp.container.querySelector<HTMLElement>(".ts-item-remove")!;
      expect(tsRemove).not.toBeNull();
      expect(tsRemove.style.color).toBe("rgb(0, 0, 255)");
      const switcher = document.body.querySelector<HTMLElement>(".ts-popup-switcher")!;
      const title = document.body.querySelector<HTMLElement>(".ts-popup-title")!;
      expect(switcher).not.toBeNull();
      expect(switcher.style.opacity).toBe("0.7");
      expect(title).not.toBeNull();
      expect(title.style.fontWeight).toBe("700");
    });

    it("wires popup.container on ColorPicker and popup.item on TimePicker/TimeRangePicker", () => {
      mount(() => (
        <ColorPicker
          open
          defaultValue="#1677ff"
          classes={{ popup: { container: "cp-popup-container" } }}
          styles={{ popup: { container: { padding: "4px" } } }}
        />
      ));
      const cpContainer = document.body.querySelector<HTMLElement>(".cp-popup-container")!;
      expect(cpContainer).not.toBeNull();
      expect(cpContainer.style.padding).toBe("4px");

      const tpApp = mount(() => (
        <TimePicker
          open
          defaultValue="12:00:00"
          classes={{ popup: { item: "tp-popup-item" } }}
          styles={{ popup: { item: { "letter-spacing": "1px" } } }}
        />
      ));
      const tpItem = document.body.querySelector<HTMLElement>(".tp-popup-item")!;
      expect(tpItem).not.toBeNull();
      expect(tpItem.style.letterSpacing).toBe("1px");
      tpApp.dispose();

      mount(() => <TimePicker.RangePicker open classes={{ popup: { item: "trp-popup-item" } }} />);
      expect(document.body.querySelector(".trp-popup-item")).not.toBeNull();
    });

    it("wires popup.header, popup.body, popup.content, and popup.item on DatePicker and RangePicker", () => {
      const dpApp = mount(() => (
        <DatePicker
          open
          classes={{
            popup: {
              header: "dp-popup-header",
              body: "dp-popup-body",
              content: "dp-popup-content",
              item: "dp-popup-item",
            },
          }}
          styles={{
            popup: {
              header: { "border-bottom-width": "2px" },
              body: { padding: "8px" },
              content: { "font-size": "13px" },
              item: { "border-radius": "6px" },
            },
          }}
        />
      ));
      expect(
        document.body.querySelector<HTMLElement>(".dp-popup-header")?.style.borderBottomWidth
      ).toBe("2px");
      expect(document.body.querySelector<HTMLElement>(".dp-popup-body")?.style.padding).toBe("8px");
      expect(document.body.querySelector<HTMLElement>(".dp-popup-content")?.style.fontSize).toBe(
        "13px"
      );
      expect(document.body.querySelector<HTMLElement>(".dp-popup-item")?.style.borderRadius).toBe(
        "6px"
      );
      dpApp.dispose();

      mount(() => (
        <DatePicker.RangePicker
          open
          classes={{
            popup: {
              root: "rp-popup-root",
              container: "rp-popup-container",
              header: "rp-popup-header",
              body: "rp-popup-body",
              content: "rp-popup-content",
              item: "rp-popup-item",
            },
          }}
        />
      ));
      for (const cls of [
        ".rp-popup-root",
        ".rp-popup-container",
        ".rp-popup-header",
        ".rp-popup-body",
        ".rp-popup-content",
        ".rp-popup-item",
      ]) {
        expect(document.body.querySelector(cls), `missing ${cls}`).not.toBeNull();
      }
    });
  });

  describe("New API props behavior", () => {
    it("supports DatePicker defaultPickerValue, pickerValue, onPickerValueChange, mode, onPanelChange, showWeek, locale, preserveInvalidOnBlur, disabledTime, previewValue, and components", () => {
      const onPickerValueChange = vi.fn();
      const onPanelChange = vi.fn();
      const [panelDate, setPanelDate] = createSignal(new Date(2025, 4, 10));

      const app = mount(() => (
        <DatePicker
          open
          showWeek
          showTime
          defaultPickerValue={new Date(2025, 4, 10)}
          pickerValue={panelDate()}
          onPickerValueChange={onPickerValueChange}
          onPanelChange={onPanelChange}
          mode="date"
          locale={{ placeholder: "Pick custom date", today: "Now Day", now: "Now Time" }}
          preserveInvalidOnBlur
          previewValue={false}
          components={{}}
          disabledTime={() => ({ disabledHours: () => [0, 1] })}
        />
      ));

      const input = app.container.querySelector<HTMLInputElement>("input")!;
      expect(input.placeholder).toBe("Pick custom date");
      expect(document.body.querySelector(".s-picker-now-btn")?.textContent).toBe("Now Time");
      expect(document.body.querySelector(".s-picker-header-view")?.textContent).toContain("2025");
      expect(document.body.querySelectorAll(".s-picker-week-num").length).toBe(6);

      // Next month button fires onPickerValueChange & onPanelChange
      document.body.querySelector<HTMLButtonElement>('button[aria-label="Next Month"]')!.click();
      flush();
      expect(onPickerValueChange).toHaveBeenCalledTimes(1);
      expect(onPickerValueChange.mock.calls[0][1]).toEqual({ source: "panel" });
      expect(onPanelChange).toHaveBeenCalled();

      // Controlled pickerValue update
      setPanelDate(new Date(2027, 0, 1));
      flush();
      expect(document.body.querySelector(".s-picker-header-view")?.textContent).toContain("2027");

      // preserveInvalidOnBlur keeps typed invalid text on blur
      input.value = "not-a-date";
      input.dispatchEvent(new Event("input", { bubbles: true }));
      input.dispatchEvent(new FocusEvent("blur"));
      flush();
      expect(input.value).toBe("not-a-date");

      // disabledTime disables hour 0 and 1
      const hourCells = document.body.querySelectorAll(
        ".s-picker-time-column[aria-label='Hours'] .s-picker-time-cell"
      );
      expect(hourCells[0].classList.contains("s-picker-time-cell-disabled")).toBe(true);
      expect(hourCells[1].classList.contains("s-picker-time-cell-disabled")).toBe(true);
      expect(hourCells[2].classList.contains("s-picker-time-cell-disabled")).toBe(false);
    });

    it("supports TimePicker showNow, previewValue, and components", () => {
      const app = mount(() => (
        <TimePicker open showNow={false} previewValue={false} components={{}} />
      ));
      expect(document.body.querySelector(".s-picker-now-btn")).toBeNull();
      app.dispose();

      mount(() => <TimePicker open showNow />);
      expect(document.body.querySelector(".s-picker-now-btn")).not.toBeNull();
    });

    it("handles Select popupMatchSelectWidth when trigger is narrow and disables virtual scroll when false", async () => {
      vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(function (
        this: HTMLElement
      ) {
        if (
          this.classList.contains("s-popup-trigger-wrap") ||
          this.parentElement?.classList.contains("s-popup-trigger-wrap")
        ) {
          return makeRect(90, 32, 20, 20);
        }
        return makeRect(220, 120, 20, 58);
      });

      const manyOptions: SelectOptionType[] = Array.from({ length: 90 }, (_, idx) => ({
        value: `v-${idx}`,
        label: `Very long option label number ${idx}`,
      }));

      const freeApp = mount(() => (
        <Select
          open
          style={{ width: "90px" }}
          popupMatchSelectWidth={false}
          options={manyOptions}
          classes={{ popup: { root: "sel-free-popup" } }}
        />
      ));
      await nextFrame();
      flush();
      const freePopup = document.body.querySelector<HTMLElement>(".sel-free-popup")!;
      expect(freePopup.style.width).toBe("");
      expect(freePopup.style.minWidth).toBe("");
      // Virtual scroll disabled when popupMatchSelectWidth={false} -> all 90 options rendered
      expect(freePopup.querySelectorAll('[role="option"]').length).toBe(90);
      freeApp.dispose();

      const matchedApp = mount(() => (
        <Select
          open
          style={{ width: "90px" }}
          popupMatchSelectWidth
          options={manyOptions.slice(0, 5)}
          classes={{ popup: { root: "sel-matched-popup" } }}
        />
      ));
      await nextFrame();
      flush();
      const matchedPopup = document.body.querySelector<HTMLElement>(".sel-matched-popup")!;
      expect(matchedPopup.style.width).toBe("90px");
      expect(matchedPopup.style.minWidth).toBe("90px");
      matchedApp.dispose();

      const numApp = mount(() => (
        <Select
          open
          style={{ width: "90px" }}
          popupMatchSelectWidth={200}
          options={manyOptions.slice(0, 5)}
          classes={{ popup: { root: "sel-num-popup" } }}
        />
      ));
      await nextFrame();
      flush();
      const numPopup = document.body.querySelector<HTMLElement>(".sel-num-popup")!;
      expect(numPopup.style.width).toBe("200px");
      expect(numPopup.style.minWidth).toBe("200px");
      numApp.dispose();
    });
  });
});
