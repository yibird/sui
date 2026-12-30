import { afterEach, describe, expect, it, vi } from "vitest";
import { render } from "@solidjs/web";
import { createSignal, flush } from "solid-js";
import {
  AutoComplete,
  Cascader,
  Checkbox,
  ColorPicker,
  ConfigProvider,
  DatePicker,
  enUS,
  Form,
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
  useForm,
  zhCN,
  type SuiColor,
  type UploadFile,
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

function nextFrame() {
  return new Promise<void>((resolve) => {
    requestAnimationFrame(() => resolve());
  });
}

function nextTick(ms = 10) {
  return new Promise<void>((resolve) => {
    window.setTimeout(() => resolve(), ms);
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
    const fn = disposers.pop();
    fn?.();
  }
  vi.restoreAllMocks();
});

describe("Ant Design 6 Pickers & Data Entry Parity", () => {
  describe("Form", () => {
    it("validates Form.List rules, populates meta.errors/meta.warnings, and blocks submit on error", async () => {
      const onFinish = vi.fn();
      const onFinishFailed = vi.fn();
      let formRef!: ReturnType<typeof useForm>[0];
      let latestErrors: string[] = [];
      let latestWarnings: string[] = [];

      const app = mount(() => {
        const [form] = useForm();
        formRef = form;
        return (
          <Form
            form={form}
            initialValues={{ tags: ["only-one"] }}
            onFinish={onFinish}
            onFinishFailed={onFinishFailed}
          >
            <Form.List
              name="tags"
              rules={[
                {
                  validator: async (_, names) => {
                    if (!Array.isArray(names) || names.length < 2) {
                      throw new Error("At least 2 tags required");
                    }
                  },
                },
                {
                  warningOnly: true,
                  validator: async (_, names) => {
                    if (Array.isArray(names) && names.length < 3) {
                      throw new Error("Recommend 3 tags");
                    }
                  },
                },
              ]}
            >
              {(fields, { add }, meta) => (
                <div>
                  <div class="list-count">{fields.length}</div>
                  <div class="list-errors">
                    {(() => {
                      latestErrors = meta.errors;
                      return meta.errors.join("|");
                    })()}
                  </div>
                  <div class="list-warnings">
                    {(() => {
                      latestWarnings = meta.warnings;
                      return meta.warnings.join("|");
                    })()}
                  </div>
                  <button type="button" class="add-tag-btn" onClick={() => add("second")}>
                    Add
                  </button>
                </div>
              )}
            </Form.List>
          </Form>
        );
      });

      formRef.submit();
      await nextTick(20);
      flush();

      expect(onFinish).not.toHaveBeenCalled();
      expect(onFinishFailed).toHaveBeenCalledTimes(1);
      expect(latestErrors).toEqual(["At least 2 tags required"]);
      expect(latestWarnings).toEqual(["Recommend 3 tags"]);
      expect(app.container.querySelector(".list-errors")?.textContent).toBe(
        "At least 2 tags required"
      );
      expect(app.container.querySelector(".list-warnings")?.textContent).toBe("Recommend 3 tags");

      app.container.querySelector<HTMLButtonElement>(".add-tag-btn")!.click();
      await nextTick(20);
      flush();

      expect(app.container.querySelector(".list-count")?.textContent).toBe("2");
      expect(latestErrors).toEqual([]);
      expect(latestWarnings).toEqual(["Recommend 3 tags"]);

      formRef.submit();
      await nextTick(20);
      flush();
      expect(onFinish).toHaveBeenCalledTimes(1);
      expect(onFinish).toHaveBeenCalledWith({ tags: ["only-one", "second"] });
    });

    it("forwards Form.Provider validateMessages to child Form while letting Form override keys", async () => {
      let formRef!: ReturnType<typeof useForm>[0];

      mount(() => {
        const [form] = useForm();
        formRef = form;
        return (
          <Form.Provider
            validateMessages={{
              required: "Provider required: ${label}",
              whitespace: "Provider whitespace: ${label}",
            }}
          >
            <Form form={form} validateMessages={{ whitespace: "Local whitespace: ${label}" }}>
              <Form.Item name="user" label="Username" rules={[{ required: true }]}>
                <Input />
              </Form.Item>
              <Form.Item name="bio" label="Bio" rules={[{ whitespace: true }]}>
                <Input />
              </Form.Item>
            </Form>
          </Form.Provider>
        );
      });

      formRef.setFieldsValue({ user: "", bio: "   " });
      await expect(formRef.validateFields()).rejects.toBeTruthy();
      expect(formRef.getFieldError("user")).toEqual(["Provider required: Username"]);
      expect(formRef.getFieldError("bio")).toEqual(["Local whitespace: Bio"]);
    });

    it("inherits ConfigProvider form label and content semantic classes/styles on Form.Item", () => {
      const app = mount(() => (
        <ConfigProvider
          form={{
            classes: { label: "cp-form-label", content: "cp-form-content" },
            styles: { label: { "font-weight": "700" }, content: { "min-width": "120px" } },
          }}
        >
          <Form>
            <Form.Item
              name="title"
              label="Title"
              classes={{ label: "local-label", content: "local-content" }}
            >
              <Input />
            </Form.Item>
          </Form>
        </ConfigProvider>
      ));

      const labelEl = app.container.querySelector<HTMLElement>(".s-form-item-label")!;
      const contentEl = app.container.querySelector<HTMLElement>(".s-form-item-control")!;
      expect(labelEl.classList.contains("cp-form-label")).toBe(true);
      expect(labelEl.classList.contains("local-label")).toBe(true);
      expect(labelEl.style.fontWeight).toBe("700");
      expect(contentEl.classList.contains("cp-form-content")).toBe(true);
      expect(contentEl.classList.contains("local-content")).toBe(true);
      expect(contentEl.style.minWidth).toBe("120px");
    });

    it("normalizes size='medium' to middle on Form and child Input", () => {
      const app = mount(() => (
        <Form size="medium">
          <Form.Item name="nick" label="Nick">
            <Input />
          </Form.Item>
        </Form>
      ));

      expect(app.container.querySelector("form")?.classList.contains("s-form-middle")).toBe(true);
      expect(app.container.querySelector("input")?.classList.contains("s-input-middle")).toBe(true);
    });
  });

  describe("Input", () => {
    it("defers Form emission during IME composition until compositionend and suppresses Enter submit", () => {
      let formRef!: ReturnType<typeof useForm>[0];
      const onCompositionStart = vi.fn();
      const onCompositionEnd = vi.fn();
      const onPressEnter = vi.fn();

      const app = mount(() => {
        const [form] = useForm();
        formRef = form;
        return (
          <Form form={form} initialValues={{ kw: "init" }}>
            <Form.Item name="kw">
              <Input
                onCompositionStart={onCompositionStart}
                onCompositionEnd={onCompositionEnd}
                onPressEnter={onPressEnter}
              />
            </Form.Item>
          </Form>
        );
      });

      const input = app.container.querySelector("input")!;
      input.dispatchEvent(new CompositionEvent("compositionstart", { data: "" }));
      flush();
      expect(onCompositionStart).toHaveBeenCalledTimes(1);

      input.value = "zhong";
      input.dispatchEvent(new Event("input", { bubbles: true }));
      flush();
      // Deferred while composing
      expect(formRef.getFieldValue("kw")).toBe("init");

      const enterEv = new KeyboardEvent("keydown", { key: "Enter", bubbles: true });
      Object.defineProperty(enterEv, "isComposing", { value: true });
      input.dispatchEvent(enterEv);
      expect(onPressEnter).not.toHaveBeenCalled();

      input.value = "中";
      input.dispatchEvent(new CompositionEvent("compositionend", { data: "中" }));
      flush();
      expect(onCompositionEnd).toHaveBeenCalledTimes(1);
      expect(formRef.getFieldValue("kw")).toBe("中");

      input.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
      expect(onPressEnter).toHaveBeenCalledTimes(1);
    });

    it("supports Input.TextArea showCount.formatter, allowClear.clearIcon, and size='medium'", () => {
      const onChange = vi.fn();
      const app = mount(() => (
        <Input.TextArea
          size="medium"
          defaultValue="hello"
          maxLength={10}
          showCount={{
            formatter: ({ count, maxLength }) => `${count} chars (max ${maxLength})`,
          }}
          allowClear={{ clearIcon: <span class="custom-ta-clear">X</span> }}
          onChange={onChange}
        />
      ));

      const wrapper = app.container.querySelector(".s-input-textarea-wrapper")!;
      const ta = app.container.querySelector("textarea")!;
      expect(wrapper.classList.contains("s-input-textarea-allow-clear")).toBe(true);
      expect(ta.classList.contains("s-input-middle")).toBe(true);
      expect(app.container.querySelector(".s-input-textarea-count")?.textContent).toBe(
        "5 chars (max 10)"
      );
      expect(app.container.querySelector(".custom-ta-clear")).not.toBeNull();

      app.container.querySelector<HTMLButtonElement>(".s-input-clear-icon")!.click();
      flush();
      expect(ta.value).toBe("");
      expect(onChange).toHaveBeenCalledTimes(1);
      expect(app.container.querySelector(".s-input-textarea-count")?.textContent).toBe(
        "0 chars (max 10)"
      );
    });

    it("normalizes Input size='medium' to middle class", () => {
      const app = mount(() => (
        <div>
          <Input size="medium" class="plain-in" />
          <Input size="medium" allowClear class="affix-in" />
        </div>
      ));

      expect(app.container.querySelector(".plain-in")?.classList.contains("s-input-middle")).toBe(
        true
      );
      expect(app.container.querySelector(".affix-in")?.classList.contains("s-input-middle")).toBe(
        true
      );
    });
  });

  describe("InputNumber", () => {
    it("renders addonBefore/addonAfter group wrapper, size='medium', and readOnly class/guards", () => {
      const onStep = vi.fn();
      const app = mount(() => (
        <InputNumber
          size="medium"
          addonBefore="$"
          addonAfter="USD"
          defaultValue={10}
          readOnly
          onStep={onStep}
        />
      ));

      const group = app.container.querySelector(".s-input-number-group-wrapper")!;
      expect(group).not.toBeNull();
      expect(group.classList.contains("s-input-number-group-wrapper-middle")).toBe(true);

      const addons = Array.from(group.querySelectorAll(".s-input-number-addon")).map(
        (el) => el.textContent
      );
      expect(addons).toEqual(["$", "USD"]);

      const root = app.container.querySelector(".s-input-number")!;
      expect(root.classList.contains("s-input-number-middle")).toBe(true);
      expect(root.classList.contains("s-input-number-readonly")).toBe(true);

      const input = app.container.querySelector("input")!;
      expect(input.readOnly).toBe(true);

      const upBtn = app.container.querySelector<HTMLButtonElement>(".s-input-number-handler-up")!;
      const downBtn = app.container.querySelector<HTMLButtonElement>(
        ".s-input-number-handler-down"
      )!;
      expect(upBtn.disabled).toBe(true);
      expect(downBtn.disabled).toBe(true);

      input.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowUp", bubbles: true }));
      flush();
      expect(onStep).not.toHaveBeenCalled();
    });
  });

  describe("AutoComplete", () => {
    it("normalizes size='medium' and renders custom allowClear.clearIcon that clears value", () => {
      const onClear = vi.fn();
      const onChange = vi.fn();
      const app = mount(() => (
        <AutoComplete
          size="medium"
          defaultValue="alpha"
          options={[{ value: "alpha" }, { value: "beta" }]}
          allowClear={{ clearIcon: <span class="ac-clear-icon">CLR</span> }}
          onClear={onClear}
          onChange={onChange}
        />
      ));

      expect(
        app.container.querySelector(".s-input-affix-wrapper")?.classList.contains("s-input-middle")
      ).toBe(true);
      expect(app.container.querySelector(".ac-clear-icon")?.textContent).toBe("CLR");

      app.container.querySelector<HTMLButtonElement>(".s-input-clear-icon")!.click();
      flush();
      expect(onClear).toHaveBeenCalledTimes(1);
      expect(onChange).toHaveBeenLastCalledWith("");
    });

    it("applies exact width for popupMatchSelectWidth number/true and leaves width unset for false", async () => {
      vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(function (
        this: HTMLElement
      ) {
        if (
          this.classList.contains("s-popup-trigger-wrap") ||
          this.parentElement?.classList.contains("s-popup-trigger-wrap")
        ) {
          return makeRect(180, 32, 20, 20);
        }
        return makeRect(120, 80, 20, 58);
      });

      const exactApp = mount(() => (
        <AutoComplete
          open
          popupMatchSelectWidth={240}
          options={[{ value: "one" }]}
          classes={{ popup: "ac-exact-popup" }}
        />
      ));
      await nextFrame();
      flush();
      const exactPopup = document.body.querySelector<HTMLElement>(".ac-exact-popup")!;
      expect(exactPopup.style.width).toBe("240px");
      expect(exactPopup.style.minWidth).toBe("240px");
      exactApp.dispose();

      const matchApp = mount(() => (
        <AutoComplete
          open
          popupMatchSelectWidth
          options={[{ value: "one" }]}
          classes={{ popup: "ac-match-popup" }}
        />
      ));
      await nextFrame();
      flush();
      const matchPopup = document.body.querySelector<HTMLElement>(".ac-match-popup")!;
      expect(matchPopup.style.width).toBe("180px");
      expect(matchPopup.style.minWidth).toBe("180px");
      matchApp.dispose();

      const freeApp = mount(() => (
        <AutoComplete
          open
          popupMatchSelectWidth={false}
          options={[{ value: "one" }]}
          classes={{ popup: "ac-free-popup" }}
        />
      ));
      await nextFrame();
      flush();
      const freePopup = document.body.querySelector<HTMLElement>(".ac-free-popup")!;
      expect(freePopup.style.width).toBe("");
      expect(freePopup.style.minWidth).toBe("");
      freeApp.dispose();
    });
  });

  describe("Mentions", () => {
    it("applies size, allow-clear classes, calculates autoSize height, and selects @ popup options", () => {
      const onSearch = vi.fn();
      const onSelect = vi.fn();
      const onChange = vi.fn();

      const app = mount(() => (
        <div>
          <Mentions size="small" class="m-sm" />
          <Mentions size="medium" class="m-md" />
          <Mentions size="large" class="m-lg" />
          <Mentions
            class="m-active"
            allowClear
            autoSize={{ minRows: 2, maxRows: 4 }}
            options={[
              { value: "alice", label: "Alice" },
              { value: "bob", label: "Bob" },
            ]}
            onSearch={onSearch}
            onSelect={onSelect}
            onChange={onChange}
          />
        </div>
      ));

      expect(app.container.querySelector(".m-sm")?.classList.contains("s-mentions-small")).toBe(
        true
      );
      expect(app.container.querySelector(".m-md")?.classList.contains("s-mentions-middle")).toBe(
        true
      );
      expect(app.container.querySelector(".m-lg")?.classList.contains("s-mentions-large")).toBe(
        true
      );
      const activeRoot = app.container.querySelector(".m-active")!;
      expect(activeRoot.classList.contains("s-mentions-allow-clear")).toBe(true);

      const ta = activeRoot.querySelector("textarea")!;
      // autoSize in happy-dom has empty computed padding (padV=0) and fallback lineHeight=22 => minRows 2 -> 44px
      expect(ta.style.height).toBe("44px");

      Object.defineProperty(ta, "scrollHeight", { configurable: true, value: 200 });
      ta.value = "ping @al";
      ta.setSelectionRange(8, 8);
      ta.dispatchEvent(new Event("input", { bubbles: true }));
      flush();

      // Clamped to maxRows 4 -> 4 * 22 + 0 = 88px
      expect(ta.style.height).toBe("88px");
      expect(onSearch).toHaveBeenCalledWith("al", "@");

      const opts = document.body.querySelectorAll<HTMLElement>(".s-mentions-menu-item");
      expect(opts.length).toBe(1);
      expect(opts[0].textContent).toBe("Alice");
      opts[0].dispatchEvent(new MouseEvent("mousedown", { bubbles: true }));
      flush();

      expect(onSelect).toHaveBeenCalledWith({ value: "alice", label: "Alice" }, "@");
      expect(onChange).toHaveBeenLastCalledWith("ping @alice ");
      expect(ta.value).toBe("ping @alice ");
    });
  });

  describe("Slider", () => {
    it("attaches tracks semantic slot only in range mode", () => {
      const app = mount(() => (
        <div>
          <Slider
            range
            defaultValue={[20, 60]}
            classes={{ tracks: "custom-tracks", track: "custom-range-track" }}
            styles={{ tracks: { opacity: "0.75" } }}
          />
          <Slider
            defaultValue={30}
            class="single-slider"
            classes={{ tracks: "should-not-mount", track: "custom-single-track" }}
          />
        </div>
      ));

      const tracksEl = app.container.querySelector<HTMLElement>(".s-slider-tracks")!;
      expect(tracksEl).not.toBeNull();
      expect(tracksEl.classList.contains("custom-tracks")).toBe(true);
      expect(tracksEl.style.opacity).toBe("0.75");
      expect(tracksEl.querySelector(".s-slider-track.custom-range-track")).not.toBeNull();

      const single = app.container.querySelector(".single-slider")!;
      expect(single.querySelector(".s-slider-tracks")).toBeNull();
      expect(single.querySelector(".s-slider-track.custom-single-track")).not.toBeNull();
    });
  });

  describe("Checkbox / Radio / Switch / Rate", () => {
    it("normalizes size='medium' for Radio.Button, Switch, and Rate and preserves Checkbox toggle", () => {
      const app = mount(() => (
        <div>
          <Checkbox defaultChecked>Check</Checkbox>
          <Radio.Group size="medium" optionType="button" defaultValue="a">
            <Radio.Button value="a">A</Radio.Button>
            <Radio.Button value="b">B</Radio.Button>
          </Radio.Group>
          <Switch size="medium" class="sw-md" />
          <Switch size="small" class="sw-sm" />
          <Rate size="medium" defaultValue={3} />
        </div>
      ));

      const cb = app.container.querySelector<HTMLInputElement>('input[type="checkbox"]')!;
      expect(cb.checked).toBe(true);
      cb.click();
      flush();
      expect(cb.checked).toBe(false);

      const radioBtns = app.container.querySelectorAll(".s-radio-button-wrapper");
      expect(radioBtns.length).toBe(2);
      expect(radioBtns[0].classList.contains("s-radio-button-wrapper-middle")).toBe(true);

      const swMd = app.container.querySelector(".sw-md")!;
      const swSm = app.container.querySelector(".sw-sm")!;
      expect(swMd.classList.contains("s-switch-small")).toBe(false);
      expect(swSm.classList.contains("s-switch-small")).toBe(true);

      const rate = app.container.querySelector(".s-rate")!;
      expect(rate.classList.contains("s-rate-middle")).toBe(true);
    });
  });

  describe("Select", () => {
    it("shows loading spinner instead of chevron, toggles hover-only .s-select-has-clear, supports tags tokenSeparators, size='medium', and zero STRICT_READ_UNTRACKED", () => {
      const warnSpy = vi.spyOn(console, "warn");
      const errorSpy = vi.spyOn(console, "error");
      const onChange = vi.fn();
      const onSelect = vi.fn();

      const app = mount(() => (
        <div>
          <Select
            class="sel-loading"
            loading
            allowClear
            defaultValue="a"
            options={[{ value: "a", label: "Alpha" }]}
          />
          <Select
            class="sel-clear"
            size="medium"
            allowClear
            defaultValue="a"
            options={[{ value: "a", label: "Alpha" }]}
          />
          <Select class="sel-empty-clear" allowClear options={[{ value: "a", label: "Alpha" }]} />
          <Select
            class="sel-tags"
            mode="tags"
            size="medium"
            tokenSeparators={[",", " "]}
            options={[{ value: "preset", label: "Preset" }]}
            onChange={onChange}
            onSelect={onSelect}
          />
        </div>
      ));

      const loadingSel = app.container.querySelector(".sel-loading")!;
      expect(loadingSel.querySelector(".s-select-loading-icon")).not.toBeNull();
      // Loading suppresses chevron SVG and clear state
      expect(
        loadingSel.querySelector(".s-select-arrow svg")?.classList.contains("s-select-loading-icon")
      ).toBe(true);
      expect(loadingSel.querySelectorAll(".s-select-arrow polyline").length).toBe(0);
      expect(loadingSel.classList.contains("s-select-has-clear")).toBe(false);

      const clearSel = app.container.querySelector(".sel-clear")!;
      expect(clearSel.classList.contains("s-select-middle")).toBe(true);
      expect(clearSel.classList.contains("s-select-has-clear")).toBe(true);
      expect(clearSel.querySelector(".s-select-clear")).not.toBeNull();

      const emptyClearSel = app.container.querySelector(".sel-empty-clear")!;
      expect(emptyClearSel.classList.contains("s-select-has-clear")).toBe(false);

      const tagsSel = app.container.querySelector(".sel-tags")!;
      expect(tagsSel.classList.contains("s-select-middle")).toBe(true);
      const searchInput = tagsSel.querySelector<HTMLInputElement>(".s-select-search-input")!;
      searchInput.value = "one,two three";
      searchInput.dispatchEvent(new Event("input", { bubbles: true }));
      flush();

      expect(onChange).toHaveBeenLastCalledWith(["one", "two"], expect.any(Array));
      expect(onSelect).toHaveBeenCalledTimes(2);
      expect(searchInput.value).toBe("three");
      const tagTexts = Array.from(tagsSel.querySelectorAll(".s-tag")).map((el) => el.textContent);
      expect(tagTexts).toEqual(["one", "two"]);

      const allLogs = [...warnSpy.mock.calls, ...errorSpy.mock.calls].flat().map(String);
      expect(allLogs.some((msg) => msg.includes("STRICT_READ_UNTRACKED"))).toBe(false);
    });
  });

  describe("Cascader", () => {
    it("supports SHOW_PARENT vs SHOW_CHILD strategies, disableCheckbox, persistent chevron in multiple mode, popupRender, and suffixIcon", () => {
      const onParentChange = vi.fn();
      const onChildChange = vi.fn();
      const onDisabledChange = vi.fn();

      const treeOptions = [
        {
          value: "zj",
          label: "Zhejiang",
          children: [
            { value: "hz", label: "Hangzhou" },
            { value: "wz", label: "Wenzhou" },
          ],
        },
      ];

      const parentApp = mount(() => (
        <Cascader
          open
          multiple
          showCheckedStrategy="SHOW_PARENT"
          options={treeOptions}
          suffixIcon={<span class="cas-suffix">*</span>}
          popupRender={(menus) => (
            <div class="cas-popup-wrap">
              {menus}
              <div class="cas-popup-footer">Footer</div>
            </div>
          )}
          onChange={onParentChange}
        />
      ));

      expect(parentApp.container.querySelector(".cas-suffix")?.textContent).toBe("*");
      expect(
        parentApp.container
          .querySelector(".s-select-arrow")
          ?.classList.contains("s-select-arrow-open")
      ).toBe(false);
      expect(document.body.querySelector(".cas-popup-wrap .cas-popup-footer")?.textContent).toBe(
        "Footer"
      );

      const parentCheckbox = document.body.querySelector<HTMLInputElement>(
        '.cas-popup-wrap .s-cascader-menu input[type="checkbox"]'
      )!;
      parentCheckbox.click();
      flush();
      expect(onParentChange).toHaveBeenLastCalledWith([["zj"]], expect.any(Array));
      parentApp.dispose();

      const childApp = mount(() => (
        <Cascader
          open
          multiple
          showCheckedStrategy="SHOW_CHILD"
          options={[
            {
              value: "zj",
              label: "Zhejiang",
              children: [
                { value: "hz", label: "Hangzhou" },
                { value: "locked", label: "Locked", disableCheckbox: true },
              ],
            },
          ]}
          onChange={onChildChange}
        />
      ));

      // Multiple mode keeps default chevron icon
      expect(childApp.container.querySelector(".s-select-arrow svg")).not.toBeNull();
      const firstMenuCb = document.body.querySelector<HTMLInputElement>(
        '.s-cascader-menu input[type="checkbox"]'
      )!;
      firstMenuCb.click();
      flush();
      // disableCheckbox leaf is skipped when parent is checked
      expect(onChildChange).toHaveBeenLastCalledWith([["zj", "hz"]], expect.any(Array));
      const menus = document.body.querySelectorAll(".s-cascader-menu");
      expect(menus.length).toBe(2);
      const lockedCb = menus[1].querySelectorAll<HTMLInputElement>('input[type="checkbox"]')[1];
      expect(lockedCb.disabled).toBe(true);
      childApp.dispose();

      const blockedApp = mount(() => (
        <Cascader
          open
          multiple
          options={[{ value: "root", label: "Root", disableCheckbox: true }]}
          onChange={onDisabledChange}
        />
      ));
      const blockedCb = document.body.querySelector<HTMLInputElement>(
        '.s-cascader-menu input[type="checkbox"]'
      )!;
      expect(blockedCb.disabled).toBe(true);
      blockedCb.click();
      flush();
      expect(onDisabledChange).not.toHaveBeenCalled();
      blockedApp.dispose();
    });
  });

  describe("TreeSelect", () => {
    it("applies item semantic slot to tree nodes, supports popupRender, suffixIcon, getPopupContainer, and size='medium'", () => {
      const host = document.createElement("div");
      host.className = "ts-popup-host";
      document.body.appendChild(host);
      disposers.push(() => host.remove());

      const app = mount(() => (
        <TreeSelect
          open
          size="medium"
          treeDefaultExpandAll
          getPopupContainer={() => host}
          suffixIcon={<span class="ts-suffix">#</span>}
          classes={{ item: "ts-node-slot" }}
          styles={{ item: { "padding-left": "6px" } }}
          popupRender={(menu) => (
            <div class="ts-custom-popup">
              {menu}
              <div class="ts-extra">Extra</div>
            </div>
          )}
          treeData={[
            {
              key: "p1",
              value: "p1",
              title: "Parent",
              children: [{ key: "c1", value: "c1", title: "Child" }],
            },
          ]}
        />
      ));

      const root = app.container.querySelector(".s-select")!;
      expect(root.classList.contains("s-select-middle")).toBe(true);
      expect(app.container.querySelector(".ts-suffix")?.textContent).toBe("#");
      expect(
        app.container.querySelector(".s-select-arrow")?.classList.contains("s-select-arrow-open")
      ).toBe(false);

      expect(host.querySelector(".ts-custom-popup .ts-extra")?.textContent).toBe("Extra");
      const nodes = host.querySelectorAll<HTMLElement>(".s-tree-treenode");
      expect(nodes.length).toBe(2);
      expect(nodes[0].classList.contains("ts-node-slot")).toBe(true);
      expect(nodes[0].style.paddingLeft).toBe("6px");
    });
  });

  describe("DatePicker", () => {
    it("clears uncontrolled and controlled values to null on allowClear click and fires onChange(null, '')", () => {
      const unctrlChange = vi.fn();
      const unctrlApp = mount(() => (
        <DatePicker allowClear defaultValue="2026-05-10" onChange={unctrlChange} />
      ));
      expect(unctrlApp.container.querySelector("input")?.value).toBe("2026-05-10");
      unctrlApp.container.querySelector<HTMLButtonElement>(".s-picker-clear")!.click();
      flush();
      expect(unctrlChange).toHaveBeenCalledWith(null, "");
      expect(unctrlApp.container.querySelector("input")?.value).toBe("");
      unctrlApp.dispose();

      const ctrlChange = vi.fn();
      const ctrlApp = mount(() => {
        const [val, setVal] = createSignal<string | Date | null>("2026-06-15");
        return (
          <DatePicker
            allowClear
            value={val()}
            onChange={(d, s) => {
              ctrlChange(d, s);
              setVal(d);
            }}
          />
        );
      });
      expect(ctrlApp.container.querySelector("input")?.value).toBe("2026-06-15");
      ctrlApp.container.querySelector<HTMLButtonElement>(".s-picker-clear")!.click();
      flush();
      expect(ctrlChange).toHaveBeenCalledWith(null, "");
      expect(ctrlApp.container.querySelector("input")?.value).toBe("");
      expect(
        ctrlApp.container.querySelector(".s-picker")?.classList.contains("s-picker-has-clear")
      ).toBe(false);
      ctrlApp.dispose();
    });

    it("buffers draft under needConfirm until OK and renders renderExtraFooter", () => {
      const onChange = vi.fn();
      const onOpenChange = vi.fn();
      const app = mount(() => (
        <DatePicker
          open
          needConfirm
          renderExtraFooter={(mode) => <span class="dp-extra">Mode:{mode}</span>}
          onChange={onChange}
          onOpenChange={onOpenChange}
        />
      ));

      expect(document.body.querySelector(".s-picker-footer-extra .dp-extra")?.textContent).toBe(
        "Mode:date"
      );

      const okBtn = document.body.querySelector<HTMLButtonElement>(
        ".s-picker-footer button.s-btn-variant-solid"
      )!;
      expect(okBtn.disabled).toBe(true);

      const dayCells = document.body.querySelectorAll<HTMLElement>(".s-picker-cell-in-view");
      dayCells[4].click();
      flush();

      // Draft buffered; value not committed yet
      expect(onChange).not.toHaveBeenCalled();
      expect(app.container.querySelector("input")?.value).toBe("");
      expect(okBtn.disabled).toBe(false);

      okBtn.click();
      flush();
      expect(onChange).toHaveBeenCalledTimes(1);
      expect(onChange.mock.calls[0][0]).toBeInstanceOf(Date);
      expect(onChange.mock.calls[0][1]).not.toBe("");
      expect(onOpenChange).toHaveBeenLastCalledWith(false);
    });

    it("RangePicker showTime renders two TimePanel wheels inside .s-picker-range-time-panels", () => {
      mount(() => <DatePicker.RangePicker open showTime />);
      const panels = document.body.querySelectorAll(
        ".s-picker-range-time-panels .s-picker-range-time-panel"
      );
      expect(panels.length).toBe(2);
      expect(panels[0].querySelector('.s-picker-time-column[aria-label="时"]')).not.toBeNull();
      expect(panels[0].querySelector('.s-picker-time-column[aria-label="分"]')).not.toBeNull();
      expect(panels[1].querySelector('.s-picker-time-column[aria-label="秒"]')).not.toBeNull();
    });

    it("WeekPicker formats YYYY-wo with ISO week-year (zh-CN/en-US), parses week strings, and selects week when clicking week-num cell", () => {
      const onChange = vi.fn();
      const zhApp = mount(() => (
        <ConfigProvider locale={zhCN}>
          <DatePicker picker="week" open defaultValue="2027-09-01" onChange={onChange} />
        </ConfigProvider>
      ));

      const zhInput = zhApp.container.querySelector<HTMLInputElement>("input")!;
      expect(zhInput.value).toBe("2027-35周");

      // Clicking week number cell "36" selects week 36 of 2027
      const weekCells = Array.from(
        document.body.querySelectorAll<HTMLElement>(".s-picker-week-num")
      );
      expect(weekCells.map((el) => el.textContent?.trim())).toEqual([
        "35",
        "36",
        "37",
        "38",
        "39",
        "40",
      ]);
      weekCells[1].click();
      flush();
      expect(zhInput.value).toBe("2027-36周");
      expect(onChange).toHaveBeenLastCalledWith(expect.any(Date), "2027-36周");

      // Cross-year ISO week boundary: 2027-01-01 belongs to ISO 2026-53周
      const boundaryApp = mount(() => (
        <ConfigProvider locale={zhCN}>
          <DatePicker picker="week" defaultValue="2027-01-01" />
        </ConfigProvider>
      ));
      expect(boundaryApp.container.querySelector<HTMLInputElement>("input")!.value).toBe(
        "2026-53周"
      );

      // English ordinal format + parsing week strings directly
      const enApp = mount(() => (
        <ConfigProvider locale={enUS}>
          <DatePicker picker="week" defaultValue="2027-35周" />
        </ConfigProvider>
      ));
      expect(enApp.container.querySelector<HTMLInputElement>("input")!.value).toBe("2027-35th");
    });

    it("supports multiple mode maxTagCount, maxTagPlaceholder, removeIcon, Backspace/Escape keys, responsive class, and non-date pickers", () => {
      const onChange = vi.fn();
      const onOpenChange = vi.fn();

      const app = mount(() => (
        <DatePicker
          multiple
          open
          maxTagCount={2}
          maxTagPlaceholder={(omitted) => <span class="custom-omit">+{omitted.length} more</span>}
          removeIcon={<span class="custom-rm">x</span>}
          defaultValue={["2026-05-01", "2026-05-04", "2026-05-10", "2026-05-15"]}
          style={{ width: "320px" }}
          onChange={onChange}
          onOpenChange={onOpenChange}
        />
      ));

      const wrap = app.container.querySelector<HTMLElement>(".s-popup-trigger-wrap")!;
      expect(wrap.style.width).toBe("320px");
      const root = app.container.querySelector<HTMLElement>(".s-picker-multiple")!;
      expect(root).not.toBeNull();
      expect(root.querySelectorAll(".s-picker-multiple-item").length).toBe(2);
      expect(root.querySelector(".custom-omit")?.textContent).toBe("+2 more");
      expect(root.querySelectorAll(".custom-rm").length).toBe(2);

      // Backspace removes the last date
      const multiInput = root.querySelector<HTMLInputElement>(".s-picker-multiple-input")!;
      multiInput.dispatchEvent(new KeyboardEvent("keydown", { key: "Backspace", bubbles: true }));
      flush();
      expect(onChange).toHaveBeenCalledTimes(1);
      expect(onChange.mock.calls[0][1]).toEqual(["2026-05-01", "2026-05-04", "2026-05-10"]);
      expect(root.querySelector(".custom-omit")?.textContent).toBe("+1 more");

      // Escape closes popup
      multiInput.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
      flush();
      expect(onOpenChange).toHaveBeenLastCalledWith(false);
      app.dispose();

      // Multiple mode with responsive class and month picker selection/deselection
      const monthChange = vi.fn();
      const monthApp = mount(() => (
        <DatePicker
          multiple
          open
          picker="month"
          maxTagCount="responsive"
          defaultValue={["2026-01-15", "2026-03-20"]}
          onChange={monthChange}
        />
      ));

      expect(monthApp.container.querySelector(".s-picker-multiple-responsive")).not.toBeNull();
      const selectedMonths = document.body.querySelectorAll(".s-picker-grid-cell.selected");
      expect(selectedMonths.length).toBe(2);

      // Clicking January (already selected as 2026-01-15) toggles it off instead of duplicating
      const monthCells = document.body.querySelectorAll<HTMLElement>(".s-picker-grid-cell");
      monthCells[0].click();
      flush();
      expect(monthChange).toHaveBeenCalledTimes(1);
      expect(monthChange.mock.calls[0][1]).toEqual(["2026-03"]);
      monthApp.dispose();
    });
  });

  describe("TimePicker.RangePicker", () => {
    it("buffers draft under needConfirm until OK and orders start/end times", () => {
      const onChange = vi.fn();
      const onOpenChange = vi.fn();
      const app = mount(() => (
        <TimePicker.RangePicker open needConfirm onChange={onChange} onOpenChange={onOpenChange} />
      ));

      const panels = document.body.querySelectorAll(".s-picker-time-columns");
      expect(panels.length).toBe(2);
      const startHours = panels[0].querySelectorAll<HTMLElement>(
        '.s-picker-time-column[aria-label="时"] li'
      );
      const endHours = panels[1].querySelectorAll<HTMLElement>(
        '.s-picker-time-column[aria-label="时"] li'
      );

      // Pick start > end intentionally to verify ordering on OK
      startHours[15].click();
      flush();
      endHours[9].click();
      flush();

      expect(onChange).not.toHaveBeenCalled();
      const inputs = app.container.querySelectorAll("input");
      expect(inputs[0].value).toBe("");
      expect(inputs[1].value).toBe("");

      document.body
        .querySelector<HTMLButtonElement>(".s-picker-footer button.s-btn-variant-solid")!
        .click();
      flush();

      expect(onChange).toHaveBeenCalledTimes(1);
      expect(onChange.mock.calls[0][1]).toEqual(["09:00:00", "15:00:00"]);
      expect(onOpenChange).toHaveBeenLastCalledWith(false);
    });

    it("supports format, use12Hours, status, size='medium', and allowClear", () => {
      const onChange = vi.fn();
      const app = mount(() => (
        <div>
          <TimePicker.RangePicker
            open
            class="trp-main"
            format="HH:mm"
            size="medium"
            status="error"
            allowClear
            defaultValue={["08:15", "17:45"]}
            onChange={onChange}
          />
          <TimePicker.RangePicker class="trp-warn" status="warning" allowClear={false} />
          <TimePicker.RangePicker class="trp-12h" open use12Hours />
        </div>
      ));

      const mainRoot = app.container.querySelector(".trp-main")!;
      expect(mainRoot.classList.contains("s-picker-middle")).toBe(true);
      expect(mainRoot.classList.contains("s-picker-status-error")).toBe(true);
      expect(mainRoot.classList.contains("s-picker-has-clear")).toBe(true);

      const warnRoot = app.container.querySelector(".trp-warn")!;
      expect(warnRoot.classList.contains("s-picker-status-warning")).toBe(true);
      expect(warnRoot.classList.contains("s-picker-has-clear")).toBe(false);
      expect(warnRoot.querySelector(".s-picker-clear")).toBeNull();

      // format="HH:mm" omits seconds wheel; use12Hours renders AM/PM wheels
      const allTimePanels = document.body.querySelectorAll(".s-picker-time-columns");
      expect(allTimePanels[0].querySelector('.s-picker-time-column[aria-label="秒"]')).toBeNull();
      expect(
        allTimePanels[2].querySelector('.s-picker-time-column[aria-label="上午/下午"]')
      ).not.toBeNull();
      expect(
        allTimePanels[3].querySelector('.s-picker-time-column[aria-label="上午/下午"]')
      ).not.toBeNull();

      mainRoot.querySelector<HTMLButtonElement>(".s-picker-clear")!.click();
      flush();
      expect(onChange).toHaveBeenCalledWith(null, ["", ""]);
    });
  });

  describe("ColorPicker", () => {
    it("renders borderless format Select, uppercase HEX input, clickable allowClear, collapsible preset groups, and disabled swatch button", () => {
      const onClear = vi.fn();
      const onChange = vi.fn();
      const app = mount(() => (
        <div>
          <ColorPicker
            open
            allowClear
            defaultValue="#1677ff"
            presets={[
              { label: "Primary", colors: ["#1677ff", "#52c41a"], defaultOpen: true },
              { label: "Muted", colors: ["#8c8c8c"], defaultOpen: false },
            ]}
            onClear={onClear}
            onChange={onChange}
          />
          <ColorPicker disabled />
        </div>
      ));

      const formatSelect = document.body.querySelector(".s-color-picker-format-select .s-select")!;
      expect(formatSelect.classList.contains("s-select-variant-borderless")).toBe(true);
      expect(formatSelect.classList.contains("s-select-small")).toBe(true);

      const hexInput = document.body.querySelector<HTMLInputElement>(
        ".s-color-picker-hex-input input"
      )!;
      expect(hexInput.value).toBe("1677FF");
      hexInput.value = "52c41a";
      hexInput.dispatchEvent(new Event("input", { bubbles: true }));
      flush();
      expect(hexInput.value).toBe("52C41A");
      expect(onChange).toHaveBeenCalled();

      // Preset groups toggle collapse/expand
      const presetHeaders = document.body.querySelectorAll<HTMLButtonElement>(
        ".s-color-picker-preset-header"
      );
      expect(presetHeaders[0].getAttribute("aria-expanded")).toBe("true");
      expect(presetHeaders[1].getAttribute("aria-expanded")).toBe("false");
      presetHeaders[0].click();
      presetHeaders[1].click();
      flush();
      expect(presetHeaders[0].getAttribute("aria-expanded")).toBe("false");
      expect(presetHeaders[1].getAttribute("aria-expanded")).toBe("true");

      // Clear button clears color
      const clearBtn = document.body.querySelector<HTMLButtonElement>(
        ".s-color-picker-panel-header button"
      )!;
      clearBtn.click();
      flush();
      expect(onClear).toHaveBeenCalledTimes(1);
      const lastColor = onChange.mock.calls[onChange.mock.calls.length - 1][0] as SuiColor;
      expect(lastColor.cleared).toBe(true);
      expect(app.container.querySelector(".s-color-picker-color-block-cleared")).not.toBeNull();

      // Disabled swatch trigger button
      const disabledBtn = app.container.querySelector<HTMLButtonElement>(
        ".s-color-picker-trigger-disabled"
      )!;
      expect(disabledBtn).not.toBeNull();
      expect(disabledBtn.disabled).toBe(true);
    });

    it("updates color value on pointer and mouse drag interactions", () => {
      vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(function (
        this: HTMLElement
      ) {
        if (
          this.classList.contains("s-color-picker-sat-area") ||
          this.classList.contains("s-color-picker-slider-track-hue")
        ) {
          return makeRect(200, 100, 0, 0);
        }
        return makeRect(100, 32, 0, 0);
      });

      const onChange = vi.fn();
      const onChangeComplete = vi.fn();
      mount(() => (
        <ColorPicker
          open
          defaultValue="#1677ff"
          onChange={onChange}
          onChangeComplete={onChangeComplete}
        />
      ));

      const satArea = document.body.querySelector<HTMLElement>(".s-color-picker-sat-area")!;
      if (typeof PointerEvent !== "undefined") {
        satArea.dispatchEvent(
          new PointerEvent("pointerdown", { clientX: 160, clientY: 20, bubbles: true })
        );
        window.dispatchEvent(
          new PointerEvent("pointermove", { clientX: 100, clientY: 50, bubbles: true })
        );
        window.dispatchEvent(
          new PointerEvent("pointerup", { clientX: 100, clientY: 50, bubbles: true })
        );
      } else {
        satArea.dispatchEvent(
          new MouseEvent("mousedown", { clientX: 160, clientY: 20, bubbles: true })
        );
        window.dispatchEvent(
          new MouseEvent("mousemove", { clientX: 100, clientY: 50, bubbles: true })
        );
        window.dispatchEvent(
          new MouseEvent("mouseup", { clientX: 100, clientY: 50, bubbles: true })
        );
      }
      flush();
      expect(onChange).toHaveBeenCalled();
      expect(onChangeComplete).toHaveBeenCalled();
      const satColor = onChange.mock.calls[onChange.mock.calls.length - 1][0] as SuiColor;
      expect(Math.round(satColor.toHsb().s * 100)).toBe(50);
      expect(Math.round(satColor.toHsb().b * 100)).toBe(50);

      const hueTrack = document.body.querySelector<HTMLElement>(
        ".s-color-picker-slider-track-hue"
      )!;
      hueTrack.dispatchEvent(
        new MouseEvent("mousedown", { clientX: 100, clientY: 4, bubbles: true })
      );
      window.dispatchEvent(new MouseEvent("mouseup", { clientX: 100, clientY: 4, bubbles: true }));
      flush();
      const hueColor = onChange.mock.calls[onChange.mock.calls.length - 1][0] as SuiColor;
      expect(Math.round(hueColor.toHsb().h)).toBe(180);
    });
  });

  describe("Transfer", () => {
    it("supports showSelectAll={false}, status, listStyle, body semantic slot, and simple Pagination", () => {
      const data = Array.from({ length: 5 }, (_, i) => ({
        key: String(i + 1),
        title: `Item ${i + 1}`,
      }));

      const app = mount(() => (
        <div>
          <Transfer
            class="tf-err"
            dataSource={data}
            showSelectAll={false}
            status="error"
            listStyle={{ width: "260px", height: "300px" }}
            classes={{ body: "tf-body-slot" }}
            styles={{ body: { padding: "6px" } }}
            pagination={{ pageSize: 2 }}
          />
          <Transfer class="tf-warn" dataSource={data} status="warning" />
        </div>
      ));

      const errRoot = app.container.querySelector(".tf-err")!;
      expect(errRoot.classList.contains("s-transfer-status-error")).toBe(true);
      expect(errRoot.querySelector(".s-transfer-list-header-dropdown")).toBeNull();
      expect(errRoot.querySelector('.s-transfer-list-header input[type="checkbox"]')).toBeNull();

      const lists = errRoot.querySelectorAll<HTMLElement>(".s-transfer-list");
      expect(lists.length).toBe(2);
      expect(lists[0].style.width).toBe("260px");
      expect(lists[0].style.height).toBe("300px");

      const bodies = errRoot.querySelectorAll<HTMLElement>(".s-transfer-list-body");
      expect(bodies.length).toBe(2);
      expect(bodies[0].classList.contains("tf-body-slot")).toBe(true);
      expect(bodies[0].style.padding).toBe("6px");

      const pager = errRoot.querySelector(".s-transfer-list-footer-pagination .s-pagination")!;
      expect(pager).not.toBeNull();
      expect(pager.classList.contains("s-pagination-simple")).toBe(true);

      const nextBtn = pager.querySelector<HTMLButtonElement>(".s-pagination-next")!;
      nextBtn.click();
      flush();
      const firstRow = errRoot.querySelector(".s-transfer-list-content-item-text")!;
      expect(firstRow.textContent).toBe("Item 3");

      const warnRoot = app.container.querySelector(".tf-warn")!;
      expect(warnRoot.classList.contains("s-transfer-status-warning")).toBe(true);
    });
  });

  describe("Upload", () => {
    it("sets webkitdirectory for directory prop, opens accessible preview modal, applies list type classes, and renders Dragger inbox icon", () => {
      const files: UploadFile[] = [
        {
          uid: "1",
          name: "photo.png",
          status: "done",
          url: "https://example.com/photo.png",
        },
      ];

      const app = mount(() => (
        <div>
          <Upload class="up-dir" directory />
          <Upload class="up-text" listType="text" defaultFileList={files} />
          <Upload class="up-pic" listType="picture" defaultFileList={files} />
          <Upload class="up-card" listType="picture-card" defaultFileList={files}>
            <span>+</span>
          </Upload>
          <Upload.Dragger class="up-drag" />
        </div>
      ));

      const dirInput = app.container.querySelector<HTMLInputElement>('.up-dir input[type="file"]')!;
      expect(dirInput.hasAttribute("webkitdirectory")).toBe(true);

      const textList = app.container.querySelector(".up-text .s-upload-list")!;
      expect(textList.classList.contains("s-upload-list-text")).toBe(true);
      expect(textList.querySelector(".s-upload-text-item")).not.toBeNull();

      const picList = app.container.querySelector(".up-pic .s-upload-list")!;
      expect(picList.classList.contains("s-upload-list-picture")).toBe(true);
      expect(picList.querySelector(".s-upload-picture-item")).not.toBeNull();

      const cardRoot = app.container.querySelector(".up-card")!;
      expect(cardRoot.classList.contains("s-upload-card-mode")).toBe(true);
      expect(cardRoot.querySelector(".s-upload-picture-card-wrap")).not.toBeNull();
      expect(cardRoot.querySelector(".s-upload-card-item")).not.toBeNull();
      expect(cardRoot.querySelector(".s-upload-card-trigger")).not.toBeNull();

      const draggerIcon = app.container.querySelector(".up-drag .s-upload-drag-icon svg");
      expect(draggerIcon).not.toBeNull();

      // Open preview dialog from picture item
      app.container.querySelector<HTMLButtonElement>(".up-pic .s-upload-action-btn")!.click();
      flush();

      const dialog = app.container.querySelector<HTMLDialogElement>(".s-upload-preview-modal")!;
      expect(dialog).not.toBeNull();
      expect(dialog.getAttribute("role")).toBe("dialog");
      expect(dialog.getAttribute("aria-modal")).toBe("true");
    });
  });
});
