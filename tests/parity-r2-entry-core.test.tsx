import { render } from "@solidjs/web";
import { flush } from "solid-js";
import { afterEach, describe, expect, it } from "vitest";
import {
  AutoComplete,
  Checkbox,
  ConfigProvider,
  Form,
  Input,
  InputNumber,
  Mentions,
  Radio,
} from "@sui";

function mountNode(factory: () => unknown) {
  const container = document.createElement("div");
  document.body.appendChild(container);
  const dispose = render(() => <ConfigProvider>{factory() as never}</ConfigProvider>, container);
  flush();
  return {
    container,
    unmount: () => {
      dispose();
      container.remove();
    },
  };
}

afterEach(() => {
  document.body.innerHTML = "";
});

describe("Batch R2-B (r2-entry-core) semantic slots runtime", () => {
  it("AutoComplete renders prefix, content, placeholder, input, clear, and popup.* slots", () => {
    // 1) placeholder + content + input (no affix)
    const phMounted = mountNode(() => (
      <AutoComplete
        placeholder="Type something"
        classes={{
          content: "ac-content",
          placeholder: "ac-placeholder",
          input: "ac-input",
        }}
        styles={{
          content: { "min-width": "120px" },
          placeholder: { color: "rgb(153, 153, 153)" },
        }}
      />
    ));
    expect(phMounted.container.querySelector(".ac-content")).toBeTruthy();
    const phEl = phMounted.container.querySelector(".ac-placeholder") as HTMLElement | null;
    expect(phEl).toBeTruthy();
    expect(phEl?.textContent).toBe("Type something");
    expect(phEl?.style.color).toBe("rgb(153, 153, 153)");
    expect(phMounted.container.querySelector(".ac-input")).toBeTruthy();
    phMounted.unmount();

    // 2) prefix + content + clear + popup.* (with value + open)
    const openMounted = mountNode(() => (
      <AutoComplete
        prefix="Pre"
        value="ab"
        allowClear
        open
        options={[
          { value: "abc", label: "ABC" },
          { value: "abd", label: "ABD" },
        ]}
        classes={({ props }) => ({
          root: `ac-root-${props.disabled ? "dis" : "en"}`,
          prefix: "ac-prefix",
          content: "ac-content-open",
          clear: "ac-clear",
          popup: {
            root: "ac-popup-root",
            list: "ac-popup-list",
            listItem: "ac-popup-item",
          },
        })}
      />
    ));
    expect(openMounted.container.querySelector(".ac-root-en")).toBeTruthy();
    expect(openMounted.container.querySelector(".ac-prefix")).toBeTruthy();
    expect(openMounted.container.querySelector(".ac-content-open")).toBeTruthy();
    expect(openMounted.container.querySelector(".ac-clear")).toBeTruthy();
    expect(document.body.querySelector(".ac-popup-root")).toBeTruthy();
    expect(document.body.querySelector(".ac-popup-list")).toBeTruthy();
    expect(document.body.querySelectorAll(".ac-popup-item").length).toBe(2);
    openMounted.unmount();
  });

  it("Checkbox.Group renders item, itemIcon, and itemLabel slots", () => {
    const mounted = mountNode(() => (
      <Checkbox.Group
        options={[
          { label: "Apple", value: "apple" },
          { label: "Pear", value: "pear" },
        ]}
        classes={{
          item: "cb-item",
          itemIcon: "cb-item-icon",
          itemLabel: "cb-item-label",
        }}
        styles={{
          item: { "margin-right": "8px" },
          itemIcon: { "border-radius": "2px" },
          itemLabel: { "font-weight": "600" },
        }}
      />
    ));
    expect(mounted.container.querySelectorAll(".cb-item").length).toBe(2);
    expect(mounted.container.querySelectorAll(".cb-item-icon").length).toBe(2);
    expect(mounted.container.querySelectorAll(".cb-item-label").length).toBe(2);
    mounted.unmount();
  });

  it("Form renders extra, help, and helpItem slots and supports hasFeedback.icons", () => {
    const mounted = mountNode(() => (
      <Form
        classes={{
          extra: "fm-extra",
          help: "fm-help",
          helpItem: "fm-help-item",
        }}
        styles={{
          extra: { color: "rgb(100, 100, 100)" },
          help: { "margin-top": "4px" },
          helpItem: { "font-size": "12px" },
        }}
      >
        <Form.Item
          name="alpha"
          label="Alpha"
          help="Need help"
          extra="Extra hint"
          validateStatus="error"
          hasFeedback={{
            icons: () => ({
              error: <span class="custom-err-icon">!</span>,
            }),
          }}
        >
          <Input />
        </Form.Item>
        <Form.Item
          name="beta"
          label="Beta"
          validateStatus="success"
          hasFeedback={{
            icons: () => ({
              success: false,
            }),
          }}
        >
          <Input />
        </Form.Item>
      </Form>
    ));
    expect(mounted.container.querySelector(".fm-extra")).toBeTruthy();
    expect(mounted.container.querySelector(".fm-help")).toBeTruthy();
    expect(mounted.container.querySelector(".fm-help-item")?.textContent).toBe("Need help");
    expect(mounted.container.querySelector(".custom-err-icon")).toBeTruthy();
    expect(mounted.container.querySelector(".s-form-item-feedback-icon-success")).toBeNull();
    mounted.unmount();
  });

  it("Input, TextArea, OTP, and Search render clear, textarea, separator, and button.* slots", () => {
    const clearMounted = mountNode(() => (
      <Input defaultValue="hello" allowClear classes={{ clear: "in-clear" }} />
    ));
    expect(clearMounted.container.querySelector(".in-clear")).toBeTruthy();
    clearMounted.unmount();

    const taMounted = mountNode(() => (
      <Input.TextArea
        defaultValue="body"
        allowClear
        classes={{ textarea: "ta-el", clear: "ta-clear" }}
      />
    ));
    expect(taMounted.container.querySelector(".ta-el")).toBeTruthy();
    expect(taMounted.container.querySelector(".ta-clear")).toBeTruthy();
    taMounted.unmount();

    const otpMounted = mountNode(() => (
      <Input.OTP length={4} separator="-" classes={{ separator: "otp-sep" }} />
    ));
    expect(otpMounted.container.querySelectorAll(".otp-sep").length).toBe(3);
    otpMounted.unmount();

    const searchMounted = mountNode(() => (
      <Input.Search
        enterButton="Go"
        classes={{
          button: {
            root: "srch-btn-root",
            icon: "srch-btn-icon",
            content: "srch-btn-content",
          },
        }}
      />
    ));
    expect(searchMounted.container.querySelector(".srch-btn-root")).toBeTruthy();
    expect(searchMounted.container.querySelector(".srch-btn-content")?.textContent).toBe("Go");
    searchMounted.unmount();

    const searchIconMounted = mountNode(() => (
      <Input.Search
        enterButton
        classes={{
          button: {
            root: "srch-ico-btn-root",
            icon: "srch-ico-btn-icon",
          },
        }}
      />
    ));
    expect(searchIconMounted.container.querySelector(".srch-ico-btn-root")).toBeTruthy();
    expect(searchIconMounted.container.querySelector(".srch-ico-btn-icon")).toBeTruthy();
    searchIconMounted.unmount();
  });

  it("InputNumber renders clear slot", () => {
    const mounted = mountNode(() => (
      <InputNumber defaultValue={42} allowClear classes={{ clear: "inum-clear" }} />
    ));
    expect(mounted.container.querySelector(".inum-clear")).toBeTruthy();
    mounted.unmount();
  });

  it("Mentions renders suffix slot", () => {
    const mounted = mountNode(() => <Mentions suffix="@" classes={{ suffix: "mt-suffix" }} />);
    const el = mounted.container.querySelector(".mt-suffix");
    expect(el).toBeTruthy();
    expect(el?.textContent).toBe("@");
    mounted.unmount();
  });

  it("Radio.Group renders item, itemIcon, and itemLabel slots", () => {
    const mounted = mountNode(() => (
      <Radio.Group
        options={[
          { label: "One", value: 1 },
          { label: "Two", value: 2 },
        ]}
        classes={{
          item: "rd-item",
          itemIcon: "rd-item-icon",
          itemLabel: "rd-item-label",
        }}
      />
    ));
    expect(mounted.container.querySelectorAll(".rd-item").length).toBe(2);
    expect(mounted.container.querySelectorAll(".rd-item-icon").length).toBe(2);
    expect(mounted.container.querySelectorAll(".rd-item-label").length).toBe(2);
    mounted.unmount();
  });
});
