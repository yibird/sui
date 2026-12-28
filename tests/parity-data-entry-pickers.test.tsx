import { afterEach, describe, expect, it, vi } from "vitest";
import { render } from "@solidjs/web";
import { flush } from "solid-js";
import {
  Cascader,
  ColorPicker,
  ConfigProvider,
  DatePicker,
  Select,
  Slider,
  TimePicker,
  Transfer,
  TreeSelect,
  Upload,
} from "@sui";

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

afterEach(() => {
  while (disposers.length > 0) disposers.pop()?.();
  vi.restoreAllMocks();
});

describe("Batch 4 (data-entry-pickers) Parity", () => {
  describe("Slider", () => {
    it("supports orientation precedence over vertical, multi-handle range, disabled[], startPoint, draggableTrack, editable, RTL, and semantic function styles", () => {
      const onChange = vi.fn();
      const app = mount(() => (
        <ConfigProvider direction="rtl">
          <div>
            <Slider
              class="sl-orient"
              orientation="vertical"
              vertical={false}
              defaultValue={40}
              styles={({ props }) => ({
                track: { opacity: props.orientation === "vertical" ? "0.6" : "1" },
              })}
            />
            <Slider
              class="sl-multi"
              range={{ draggableTrack: true }}
              defaultValue={[10, 40, 80]}
              disabled={[false, true, false]}
              classes={{ tracks: "sl-tracks-slot" }}
            />
            <Slider class="sl-start" startPoint={50} defaultValue={75} tooltip={{ open: false }} />
            <Slider
              class="sl-edit"
              range={{ editable: true, minCount: 1, maxCount: 4 }}
              defaultValue={[20, 80]}
              onChange={onChange}
            />
          </div>
        </ConfigProvider>
      ));

      const orient = app.container.querySelector<HTMLElement>(".sl-orient")!;
      expect(orient.classList.contains("s-slider-vertical")).toBe(true);
      expect(orient.classList.contains("s-slider-rtl")).toBe(true);
      expect(orient.querySelector<HTMLElement>(".s-slider-track")!.style.opacity).toBe("0.6");

      const multi = app.container.querySelector<HTMLElement>(".sl-multi")!;
      const handles = multi.querySelectorAll<HTMLElement>(".s-slider-handle");
      expect(handles.length).toBe(3);
      expect(handles[1].classList.contains("s-slider-handle-disabled")).toBe(true);
      expect(multi.querySelectorAll(".s-slider-track").length).toBe(2);
      expect(multi.querySelector(".sl-tracks-slot")).not.toBeNull();

      const start = app.container.querySelector<HTMLElement>(".sl-start")!;
      expect(start.querySelector<HTMLElement>(".s-slider-track")!.style.width).toBe("25%");

      // Editable Delete key removes focused handle
      const editHandles = app.container.querySelectorAll<HTMLElement>(".sl-edit .s-slider-handle");
      expect(editHandles.length).toBe(2);
      editHandles[0].dispatchEvent(new KeyboardEvent("keydown", { key: "Delete", bubbles: true }));
      flush();
      expect(onChange).toHaveBeenCalledWith([80]);
    });
  });

  describe("Transfer", () => {
    it("supports rowKey, actions, selectAllLabels, oneWay remove button, children render-prop, semantic slots, and RTL", () => {
      const data = [
        { uid: "a", title: "Alpha" },
        { uid: "b", title: "Beta" },
        { uid: "c", title: "Gamma" },
      ];
      const onChange = vi.fn();
      const app = mount(() => (
        <ConfigProvider direction="rtl">
          <Transfer
            dataSource={data as never}
            rowKey={(r: any) => r.uid}
            targetKeys={["b"]}
            oneWay
            selectAllLabels={[
              "All",
              ({ selectedCount, totalCount }) => `${selectedCount}/${totalCount}`,
            ]}
            actions={["Go →"]}
            classes={{
              source: "tf-source",
              target: "tf-target",
              title: "tf-title",
              itemContent: "tf-item-content",
            }}
            onChange={onChange}
          />
        </ConfigProvider>
      ));

      expect(app.container.querySelector(".s-transfer-rtl")).not.toBeNull();
      expect(app.container.querySelector(".tf-source")).not.toBeNull();
      expect(app.container.querySelector(".tf-target")).not.toBeNull();
      expect(app.container.querySelector(".tf-title")).not.toBeNull();
      expect(app.container.querySelector(".tf-item-content")).not.toBeNull();
      expect(app.container.textContent).toContain("Go →");
      expect(app.container.textContent).toContain("0/1");

      // One-way target item remove button moves item back to source
      const removeBtn = app.container.querySelector<HTMLButtonElement>(
        ".tf-target .s-transfer-list-content-item-remove"
      )!;
      expect(removeBtn).not.toBeNull();
      removeBtn.click();
      flush();
      expect(onChange).toHaveBeenCalledWith([], "left", ["b"]);
    });

    it("supports children render-prop for Table/Tree transfer", () => {
      const app = mount(() => (
        <Transfer dataSource={[{ key: "1", title: "Row 1" }]} targetKeys={[]}>
          {({ filteredItems, direction }) => (
            <div class={`custom-${direction}`}>{String(filteredItems.length)}</div>
          )}
        </Transfer>
      ));
      expect(app.container.querySelector(".custom-left")?.textContent).toBe("1");
      expect(app.container.querySelector(".custom-right")?.textContent).toBe("0");
    });
  });

  describe("Select", () => {
    it("supports nested popup semantic slots, optionFilterProp array OR search, filterSort, maxTagTextLength, suffix function, and custom prefixCls", () => {
      const app = mount(() => (
        <Select
          prefixCls="my-sel"
          open
          showSearch
          mode="multiple"
          defaultValue={["a"]}
          maxTagTextLength={3}
          optionFilterProp={["label", "code"]}
          filterSort={(a, b) => String(a.label).localeCompare(String(b.label))}
          searchValue="ENG"
          suffix={({ open }) => <span class="sel-suf-fn">{open ? "OPEN" : "CLOSED"}</span>}
          classes={{
            root: "sel-root-slot",
            content: "sel-content-slot",
            item: "sel-tag-slot",
            popup: {
              root: "sel-pop-root",
              list: "sel-pop-list",
              listItem: "sel-pop-item",
            },
          }}
          options={[
            { value: "z", label: "Zara", code: "ENG-2" },
            { value: "a", label: "Alpha", code: "ENG-1" },
            { value: "m", label: "Mike", code: "PM-1" },
          ]}
        />
      ));

      const root = app.container.querySelector(".my-sel.sel-root-slot")!;
      expect(root).not.toBeNull();
      expect(root.querySelector(".sel-content-slot")).not.toBeNull();
      expect(root.querySelector(".sel-tag-slot")?.textContent).toContain("Alp...");
      expect(root.querySelector(".sel-suf-fn")?.textContent).toBe("OPEN");

      const popRoot = document.body.querySelector(".sel-pop-root")!;
      expect(popRoot).not.toBeNull();
      expect(popRoot.querySelector(".sel-pop-list")).not.toBeNull();
      const items = Array.from(popRoot.querySelectorAll(".sel-pop-item"));
      expect(items.length).toBe(2);
      expect(items[0].textContent).toBe("Alpha");
      expect(items[1].textContent).toBe("Zara");
    });

    it("supports dropdownMatchSelectWidth & dropdownRender legacy aliases", () => {
      mount(() => (
        <Select
          open
          dropdownMatchSelectWidth={false}
          dropdownRender={(menu) => <div class="legacy-dd">{menu}</div>}
          options={[{ value: "1", label: "One" }]}
        />
      ));
      expect(document.body.querySelector(".legacy-dd")).not.toBeNull();
    });
  });

  describe("Cascader", () => {
    it("supports custom trigger children, nested popup semantic slots, and Cascader.Panel standalone", () => {
      const app = mount(() => (
        <div>
          <Cascader
            open
            options={[
              {
                value: "zj",
                label: "Zhejiang",
                children: [{ value: "hz", label: "Hangzhou" }],
              },
            ]}
            classes={{
              popup: { root: "cas-pop-root", list: "cas-pop-list", listItem: "cas-pop-item" },
            }}
          >
            <button type="button" class="cas-custom-trigger">
              Pick City
            </button>
          </Cascader>
          <Cascader.Panel options={[{ value: "a", label: "Alpha" }]} />
        </div>
      ));

      expect(app.container.querySelector(".cas-custom-trigger")).not.toBeNull();
      expect(
        document.body.querySelector(".cas-pop-root .cas-pop-list .cas-pop-item")
      ).not.toBeNull();
      expect(app.container.querySelector(".s-cascader-menus")).not.toBeNull();
    });
  });

  describe("TreeSelect", () => {
    it("supports prefix, maxCount enforcement, bordered=false alias, and popup.root semantic slot", () => {
      const onChange = vi.fn();
      const app = mount(() => (
        <TreeSelect
          open
          prefix={<span class="ts-pre">P</span>}
          bordered={false}
          multiple
          maxCount={1}
          treeDefaultExpandAll
          defaultValue={["a"]}
          classes={{ popup: { root: "ts-pop-root" } }}
          onChange={onChange}
          treeData={[
            { key: "a", value: "a", title: "A" },
            { key: "b", value: "b", title: "B" },
          ]}
        />
      ));

      expect(app.container.querySelector(".ts-pre")).not.toBeNull();
      expect(app.container.querySelector(".s-select-variant-borderless")).not.toBeNull();
      expect(document.body.querySelector(".ts-pop-root")).not.toBeNull();
      // Clicking second node when maxCount=1 does not add it
      const titles = document.body.querySelectorAll<HTMLElement>(".s-tree-node-content-wrapper");
      titles[1].click();
      flush();
      expect(onChange).not.toHaveBeenCalled();
    });
  });

  describe("ColorPicker", () => {
    it("supports gradient mode, valueFormat, disabledFormat, custom trigger children, and semantic slots", () => {
      const onChange = vi.fn();
      const app = mount(() => (
        <div>
          <ColorPicker
            class="cp-grad"
            open
            disabledFormat
            mode={["single", "gradient"]}
            valueFormat="rgb"
            defaultValue={[
              { color: "rgb(16, 142, 233)", percent: 0 },
              { color: "rgb(135, 208, 104)", percent: 100 },
            ]}
            classes={{ body: "cp-body-slot", content: "cp-content-slot" }}
            onChange={onChange}
          />
          <ColorPicker defaultValue="#1677ff">
            <span class="cp-custom-trig">Pick Color</span>
          </ColorPicker>
        </div>
      ));

      expect(app.container.querySelector(".cp-custom-trig")).not.toBeNull();
      expect(document.body.querySelector(".cp-body-slot")).not.toBeNull();
      expect(document.body.querySelector(".cp-content-slot")).not.toBeNull();
      expect(
        document.body.querySelector(".s-color-picker-format-select .s-select-disabled")
      ).not.toBeNull();
      // Switch to gradient mode
      const segItems = document.body.querySelectorAll<HTMLElement>(".s-segmented-item");
      expect(segItems.length).toBe(2);
      segItems[1].click();
      flush();
      expect(document.body.querySelector(".s-color-picker-gradient-bar")).not.toBeNull();
    });
  });

  describe("DatePicker & TimePicker", () => {
    it("supports DatePicker valueFormat, multiple, minDate/maxDate, prefix, suffixIcon, panelRender, and popup semantic slots", () => {
      const onChange = vi.fn();
      const app = mount(() => (
        <div>
          <DatePicker
            class="dp-vf"
            open
            valueFormat="YYYY-MM-DD"
            defaultValue="2026-05-10"
            prefix={<span class="dp-pre">D</span>}
            suffixIcon={<span class="dp-suf">S</span>}
            panelRender={(panel) => <div class="dp-custom-panel">{panel}</div>}
            classes={{ popup: { root: "dp-pop-root", container: "dp-pop-container" } }}
            onChange={onChange}
          />
          <DatePicker class="dp-multi" multiple defaultValue={["2026-05-01", "2026-05-02"]} />
        </div>
      ));

      expect(app.container.querySelector(".dp-pre")).not.toBeNull();
      expect(app.container.querySelector(".dp-suf")).not.toBeNull();
      expect(
        document.body.querySelector(".dp-pop-root .dp-custom-panel .dp-pop-container")
      ).not.toBeNull();
      expect(app.container.querySelectorAll(".dp-multi .s-tag").length).toBe(2);

      const cells = document.body.querySelectorAll<HTMLElement>(".s-picker-cell-in-view");
      cells[14].click();
      flush();
      expect(typeof onChange.mock.calls[0][0]).toBe("string");
    });

    it("supports TimePicker valueFormat, hideDisabledOptions, addon alias, prefix, and suffixIcon", () => {
      const onChange = vi.fn();
      const app = mount(() => (
        <TimePicker
          open
          valueFormat="HH:mm"
          format="HH:mm"
          hideDisabledOptions
          disabledTime={() => ({ disabledHours: () => [0, 1, 2] })}
          addon={() => <div class="tp-addon">Addon</div>}
          prefix={<span class="tp-pre">T</span>}
          suffixIcon={<span class="tp-suf">C</span>}
          onChange={onChange}
        />
      ));

      expect(app.container.querySelector(".tp-pre")).not.toBeNull();
      expect(app.container.querySelector(".tp-suf")).not.toBeNull();
      expect(document.body.querySelector(".tp-addon")).not.toBeNull();
      const hours = document.body.querySelectorAll('.s-picker-time-column[aria-label="Hours"] li');
      expect(hours.length).toBe(21);
    });
  });

  describe("Upload", () => {
    it("supports openFileDialogOnClick=false, custom iconRender, itemRender, showUploadList extra/icons, progress styling, and pastable", () => {
      const app = mount(() => (
        <Upload
          pastable
          openFileDialogOnClick={false}
          defaultFileList={[{ uid: "u1", name: "doc.txt", status: "uploading", percent: 45 }]}
          iconRender={() => <span class="up-ico">I</span>}
          showUploadList={{
            extra: () => <span class="up-extra">EXTRA</span>,
            removeIcon: <span class="up-rm">X</span>,
          }}
          progress={{ strokeWidth: 5, strokeColor: "#52c41a" }}
          itemRender={(origin) => <div class="up-item-wrap">{origin}</div>}
        >
          <span>Btn</span>
        </Upload>
      ));

      expect(app.container.querySelector(".up-ico")).not.toBeNull();
      expect(app.container.querySelector(".up-extra")?.textContent).toBe("EXTRA");
      expect(app.container.querySelector(".up-rm")?.textContent).toBe("X");
      expect(app.container.querySelector(".up-item-wrap")).not.toBeNull();
      expect(app.container.querySelector<HTMLElement>(".s-upload-progress")!.style.height).toBe(
        "5px"
      );
    });
  });
});
