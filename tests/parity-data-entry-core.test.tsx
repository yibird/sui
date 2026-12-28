import { describe, expect, it, vi } from "vitest";
import { render } from "@solidjs/web";
import { flush } from "solid-js";
import {
  AutoComplete,
  Checkbox,
  ConfigProvider,
  Form,
  Input,
  InputNumber,
  Mentions,
  Radio,
  Rate,
  Switch,
  useForm,
  useWatch,
} from "@sui";
import { AutoCompleteOption } from "../src/auto-complete";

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

describe("Batch 3 (data-entry-core) Parity", () => {
  it("Switch supports indicator/handle semantic slots (object + fn), custom values, rtl, and ref", () => {
    let swRef: { focus: () => void; blur: () => void } | undefined;
    const onChange = vi.fn();
    const app = mount(() => (
      <ConfigProvider direction="rtl">
        <Switch
          ref={(r) => (swRef = r)}
          checkedValue="on"
          unCheckedValue="off"
          defaultChecked="off"
          prefixCls="cx-sw"
          classes={{ root: "sw-root", handle: "sw-handle", indicator: "sw-ind", content: "sw-cnt" }}
          styles={({ props }) => ({
            root: { opacity: props.disabled ? "0.5" : "1" },
          })}
          onChange={onChange}
        />
      </ConfigProvider>
    ));
    const btn = app.container.querySelector(".cx-sw") as HTMLButtonElement;
    expect(btn).toBeTruthy();
    expect(btn.classList.contains("cx-sw-rtl")).toBe(true);
    expect(btn.classList.contains("sw-root")).toBe(true);
    expect(btn.querySelector(".sw-handle.sw-ind")).toBeTruthy();
    expect(btn.querySelector(".sw-cnt")).toBeTruthy();
    expect(btn.style.opacity).toBe("1");
    btn.click();
    flush();
    expect(onChange).toHaveBeenCalledWith("on", expect.any(MouseEvent));
    expect(swRef?.focus).toBeTypeOf("function");
    app.dispose();
  });

  it("Rate respects keyboard=false, forwards focus/blur/keydown/mouseleave, and supports TooltipProps objects", () => {
    const onChange = vi.fn();
    const onKeyDown = vi.fn();
    const onMouseLeave = vi.fn();
    const app = mount(() => (
      <Rate
        defaultValue={2}
        keyboard={false}
        tooltips={[{ title: "Low" }, "Fair", "Good", "Great", "Best"]}
        prefixCls="cx-rate"
        onChange={onChange}
        onKeyDown={onKeyDown}
        onMouseLeave={onMouseLeave}
      />
    ));
    const ul = app.container.querySelector(".cx-rate") as HTMLUListElement;
    expect(ul).toBeTruthy();
    expect(ul.querySelector("li")?.getAttribute("aria-label")).toBe("Low");
    ul.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }));
    flush();
    expect(onKeyDown).toHaveBeenCalledTimes(1);
    expect(onChange).not.toHaveBeenCalled();
    ul.dispatchEvent(new MouseEvent("mouseleave", { bubbles: true }));
    expect(onMouseLeave).toHaveBeenCalledTimes(1);
    app.dispose();
  });

  it("Checkbox and Checkbox.Group support labelRender, custom prefixCls, role, and semantic slots", () => {
    const onChange = vi.fn();
    const app = mount(() => (
      <Checkbox.Group
        prefixCls="cx-cb"
        role="listbox"
        options={[
          { label: "One", value: "1", id: "cb-one" },
          { label: "Two", value: "2" },
        ]}
        labelRender={({ item, index }) => `${index}:${String(item.label)}`}
        classes={{ root: "cg-root", item: "cg-item", itemIcon: "cg-icon", itemLabel: "cg-label" }}
        styles={({ props }) => ({ root: { gap: props.disabled ? "4px" : "12px" } })}
        onChange={onChange}
      />
    ));
    const grp = app.container.querySelector(".cx-cb-group") as HTMLDivElement;
    expect(grp).toBeTruthy();
    expect(grp.getAttribute("role")).toBe("listbox");
    expect(grp.classList.contains("cg-root")).toBe(true);
    expect(grp.style.gap).toBe("12px");
    expect(grp.textContent).toContain("0:One");
    expect(grp.querySelector(".cg-item .cg-icon")).toBeTruthy();
    expect(grp.querySelector(".cg-item .cg-label")).toBeTruthy();
    (grp.querySelector("#cb-one") as HTMLInputElement).click();
    flush();
    expect(onChange).toHaveBeenCalledWith(["1"]);
    app.dispose();
  });

  it("Radio and Radio.Group support vertical, labelRender, custom prefixCls, and semantic slots", () => {
    const app = mount(() => (
      <Radio.Group
        prefixCls="cx-rd"
        orientation="vertical"
        options={[
          { label: "Alpha", value: "a" },
          { label: "Beta", value: "b" },
        ]}
        labelRender={({ item, index }) => `${index}-${String(item.label)}`}
        classes={{ root: "rg-root", item: "rg-item", itemIcon: "rg-icon", itemLabel: "rg-label" }}
      />
    ));
    const grp = app.container.querySelector(".cx-rd-group") as HTMLDivElement;
    expect(grp).toBeTruthy();
    expect(grp.classList.contains("cx-rd-group-vertical")).toBe(true);
    expect(grp.classList.contains("rg-root")).toBe(true);
    expect(grp.textContent).toContain("0-Alpha");
    expect(grp.querySelector(".rg-item .rg-icon")).toBeTruthy();
    expect(grp.querySelector(".rg-item .rg-label")).toBeTruthy();
    app.dispose();
  });

  it("AutoComplete exports AutoCompleteOption and supports popupRender, optionRender, and nested popup slots", () => {
    expect(AutoCompleteOption).toBeTypeOf("function");
    const onFocus = vi.fn();
    const onInputKeyDown = vi.fn();
    const app = mount(() => (
      <AutoComplete
        open
        prefixCls="cx-ac"
        allowClear
        defaultValue=""
        options={[{ value: "solid", label: "SolidJS" }]}
        optionRender={(opt) => <span class="opt-custom">{opt.label}</span>}
        popupRender={(menu) => <div class="ac-wrap">{menu}</div>}
        classes={{
          root: "ac-root",
          prefix: "ac-prefix",
          clear: "ac-clear",
          popup: { root: "ac-pop-root", list: "ac-pop-list", listItem: "ac-pop-item" },
        }}
        prefix={<span>@</span>}
        onFocus={onFocus}
        onInputKeyDown={onInputKeyDown}
      />
    ));
    expect(app.container.querySelector(".cx-ac.ac-root")).toBeTruthy();
    expect(app.container.querySelector(".ac-prefix")).toBeTruthy();
    expect(
      document.body.querySelector(".ac-pop-root .ac-wrap .ac-pop-list .ac-pop-item .opt-custom")
    ).toBeTruthy();
    const input = app.container.querySelector("input") as HTMLInputElement;
    input.dispatchEvent(new FocusEvent("focus", { bubbles: true }));
    input.dispatchEvent(new KeyboardEvent("keydown", { key: "a", bubbles: true }));
    expect(onFocus).toHaveBeenCalledTimes(1);
    expect(onInputKeyDown).toHaveBeenCalledTimes(1);
    app.dispose();
  });

  it("Mentions supports getMentions, popupRender, labelRender, suffix slot, and onClear/onPressEnter", () => {
    expect(Mentions.getMentions("@alice hello #tag", { prefix: ["@", "#"] })).toEqual([
      { prefix: "@", value: "alice" },
      { prefix: "#", value: "tag" },
    ]);
    const onClear = vi.fn();
    const onPressEnter = vi.fn();
    const app = mount(() => (
      <Mentions
        prefixCls="cx-m"
        defaultValue="@al"
        allowClear
        suffix={<span class="m-suf">SFX</span>}
        options={[{ value: "alice", label: "Alice" }]}
        labelRender={({ option }) => <b class="m-lbl">{option.label}</b>}
        popupRender={(menu) => <div class="m-menu-wrap">{menu}</div>}
        classes={{ root: "m-root", textarea: "m-ta", suffix: "m-suf-slot", popup: "m-pop" }}
        onClear={onClear}
        onPressEnter={onPressEnter}
      />
    ));
    expect(app.container.querySelector(".cx-m.m-root")).toBeTruthy();
    expect(app.container.querySelector(".m-suf-slot .m-suf")).toBeTruthy();
    const ta = app.container.querySelector("textarea.m-ta") as HTMLTextAreaElement;
    ta.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
    expect(onPressEnter).toHaveBeenCalledTimes(1);
    const clearBtn = app.container.querySelector(".cx-m-clear") as HTMLButtonElement;
    clearBtn.click();
    flush();
    expect(onClear).toHaveBeenCalledTimes(1);
    app.dispose();
  });

  it("InputNumber supports spinner mode, allowClear, clear slot, bordered=false, and out-of-range", () => {
    const onClear = vi.fn();
    const onChange = vi.fn();
    const app = mount(() => (
      <InputNumber
        prefixCls="cx-in"
        mode="spinner"
        bordered={false}
        allowClear
        min={0}
        max={5}
        value={9}
        classes={{ root: "in-root", clear: "in-clear", action: "in-action" }}
        onClear={onClear}
        onChange={onChange}
      />
    ));
    const root = app.container.querySelector(".cx-in.in-root") as HTMLDivElement;
    expect(root.classList.contains("cx-in-mode-spinner")).toBe(true);
    expect(root.classList.contains("cx-in-variant-borderless")).toBe(true);
    expect(root.classList.contains("cx-in-out-of-range")).toBe(true);
    expect(root.querySelectorAll(".in-action").length).toBe(2);
    (root.querySelector(".in-clear") as HTMLButtonElement).click();
    flush();
    expect(onClear).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalledWith(null);
    app.dispose();
  });

  it("Input supports count/exceedFormatter, clear slot, TextArea slots/onClear, Password controlled visible, Search button slots, OTP separator/onInput", () => {
    const onVisibleChange = vi.fn();
    const onTaClear = vi.fn();
    const onOtpInput = vi.fn();
    const app = mount(() => (
      <div>
        <Input
          defaultValue="abcdef"
          allowClear
          count={{
            show: true,
            max: 4,
            exceedFormatter: (v, { max }) => v.slice(0, max),
          }}
          classes={{ clear: "inp-clear", count: "inp-count" }}
        />
        <Input.TextArea
          defaultValue="hello"
          allowClear
          classes={{ textarea: "ta-el", clear: "ta-clear" }}
          onClear={onTaClear}
        />
        <Input.Password defaultValue="pw" visibilityToggle={{ visible: true, onVisibleChange }} />
        <Input.Search
          placeholder="s"
          classes={{ button: { root: "srch-btn", icon: "srch-ico" } }}
        />
        <Input.OTP
          length={4}
          separator="-"
          classes={{ separator: "otp-sep" }}
          onInput={onOtpInput}
        />
      </div>
    ));
    expect(app.container.querySelector(".inp-clear")).toBeTruthy();
    expect(app.container.querySelector(".inp-count")?.textContent).toBe("6 / 4");
    expect(app.container.querySelector("textarea.ta-el")).toBeTruthy();
    (app.container.querySelector(".ta-clear") as HTMLButtonElement).click();
    expect(onTaClear).toHaveBeenCalledTimes(1);
    const pwToggle = app.container.querySelector(".s-input-password-icon") as HTMLButtonElement;
    expect(pwToggle.getAttribute("aria-pressed")).toBe("true");
    pwToggle.click();
    expect(onVisibleChange).toHaveBeenCalledWith(false);
    expect(app.container.querySelector(".srch-btn")).toBeTruthy();
    expect(app.container.querySelectorAll(".otp-sep").length).toBe(3);
    const otp0 = app.container.querySelector(".s-otp-input") as HTMLInputElement;
    otp0.value = "7";
    otp0.dispatchEvent(new Event("input", { bubbles: true }));
    expect(onOtpInput).toHaveBeenCalledWith(["7", "", "", ""]);
    app.dispose();
  });

  it("Form supports clearValidate, focusField, feedbackIcons, messageVariables, semantic slots, per-item layout, onValidate, and useWatch selector", async () => {
    let formRef!: ReturnType<typeof useForm>[0];
    let watchedUpper: (() => string) | undefined;
    const onValidate = vi.fn();

    const app = mount(() => {
      const [form] = useForm();
      formRef = form;
      watchedUpper = useWatch((values) => String(values.title ?? "").toUpperCase(), form);
      return (
        <Form
          form={form}
          layout="horizontal"
          initialValues={{ title: "hello" }}
          classes={{
            root: "fm-root",
            label: "fm-label",
            content: "fm-content",
            extra: "fm-extra",
            help: "fm-help",
            helpItem: "fm-help-item",
          }}
          feedbackIcons={() => ({
            error: <span class="custom-err-icon">!</span>,
          })}
          onValidate={onValidate}
        >
          <Form.Item
            name="title"
            label="Title"
            layout="vertical"
            hasFeedback
            extra="Extra info"
            messageVariables={{ label: "DocTitle" }}
            rules={[{ required: true, message: "${label} missing" }]}
          >
            <Input />
          </Form.Item>
        </Form>
      );
    });

    expect(watchedUpper!()).toBe("HELLO");
    expect(app.container.querySelector(".fm-root")).toBeTruthy();
    expect(app.container.querySelector(".s-form-item-vertical")).toBeTruthy();
    expect(app.container.querySelector(".fm-label")).toBeTruthy();
    expect(app.container.querySelector(".fm-content")).toBeTruthy();
    expect(app.container.querySelector(".fm-extra")?.textContent).toBe("Extra info");

    formRef.focusField("title");
    expect(document.activeElement?.tagName).toBe("INPUT");

    formRef.setFieldValue("title", "");
    flush();
    expect(watchedUpper!()).toBe("");
    await formRef.validateFields().catch(() => {});
    flush();
    expect(onValidate).toHaveBeenCalled();
    expect(formRef.getFieldError("title")).toEqual(["DocTitle missing"]);
    expect(app.container.querySelector(".custom-err-icon")).toBeTruthy();
    expect(app.container.querySelector(".fm-help")).toBeTruthy();
    expect(app.container.querySelector(".fm-help-item")).toBeTruthy();

    formRef.clearValidate(["title"]);
    flush();
    expect(formRef.getFieldError("title")).toEqual([]);
    app.dispose();
  });
});
