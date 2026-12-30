import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { render } from "@solidjs/web";
import { flush } from "solid-js";
import { DatePicker, Form, Input, Radio, Select, Space, TimePicker } from "@sui";

const rootDir = resolve(import.meta.dirname, "..");
const read = (rel: string) => readFileSync(resolve(rootDir, rel), "utf-8");

const inputLess = read("src/input/style/index.less");
const radioLess = read("src/radio/style/index.less");
const datePickerLess = read("src/date-picker/style/index.less");
const timePickerLess = read("src/time-picker/style/index.less");
const uploadLess = read("src/upload/style/index.less");
const sliderDemoSrc = read("site/demos/components/slider.tsx");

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

describe("Data Entry W2 Parity", () => {
  describe("Input.OTP dimensions", () => {
    it("styles OTP cells as 46x32px rectangles at middle size and scales for small/large", () => {
      expect(inputLess).toMatch(
        /\.@\{prefix\}-otp-input\s*\{[^}]*width:\s*calc\(var\(--s-control-height\)\s*\+\s*14px\);[^}]*height:\s*var\(--s-control-height\);/s
      );
      expect(inputLess).toMatch(
        /&\.@\{prefix\}-input-small\s*\{[^}]*width:\s*calc\(var\(--s-control-height-sm\)\s*\+\s*12px\);[^}]*height:\s*var\(--s-control-height-sm\);/s
      );
      expect(inputLess).toMatch(
        /&\.@\{prefix\}-input-large\s*\{[^}]*width:\s*calc\(var\(--s-control-height-lg\)\s*\+\s*14px\);[^}]*height:\s*var\(--s-control-height-lg\);/s
      );
    });
  });

  describe("Select explicit width forwarding in Space.Compact", () => {
    it("forwards fixed width to Popup wrapper without stretching to 100%", () => {
      const app = mount(() => (
        <Space.Compact block>
          <Select
            defaultValue="+86"
            style={{ width: "92px" }}
            options={[
              { value: "+86", label: "+86" },
              { value: "+1", label: "+1" },
            ]}
          />
          <Input placeholder="Phone number" />
        </Space.Compact>
      ));

      const wrap = app.container.querySelector<HTMLElement>(".s-popup-trigger-wrap")!;
      const select = app.container.querySelector<HTMLElement>(".s-select")!;
      expect(wrap.style.width).toBe("92px");
      expect(wrap.style.flexShrink).toBe("0");
      expect(select.style.width).toBe("100%");
      app.dispose();
    });

    it("keeps block 100% wrapper when Select has no explicit width or width is 100%", () => {
      const app = mount(() => (
        <div>
          <Select options={[{ value: "a", label: "A" }]} />
          <Select style={{ width: "100%" }} options={[{ value: "b", label: "B" }]} />
        </div>
      ));

      const wraps = app.container.querySelectorAll<HTMLElement>(".s-popup-trigger-wrap");
      expect(wraps[0].style.width).toBe("100%");
      expect(wraps[1].style.width).toBe("100%");
      expect(wraps[1].style.flexShrink).toBe("");
      app.dispose();
    });
  });

  describe("TextArea hasFeedback wiring", () => {
    it("applies textarea-has-feedback class and renders feedback icon inside Form.Item", () => {
      const app = mount(() => (
        <Form initialValues={{ bio: "hello" }}>
          <Form.Item name="bio" label="Bio" hasFeedback validateStatus="error" help="Too short">
            <Input.TextArea allowClear />
          </Form.Item>
        </Form>
      ));

      const wrapper = app.container.querySelector(".s-input-textarea-wrapper")!;
      expect(wrapper.classList.contains("s-input-textarea-has-feedback")).toBe(true);
      expect(wrapper.classList.contains("s-input-textarea-allow-clear")).toBe(true);
      expect(
        wrapper.querySelector(".s-input-textarea-feedback-icon .s-form-item-feedback-icon")
      ).not.toBeNull();
      expect(inputLess).toContain("&-has-feedback > .@{prefix}-input-clear-icon");
      app.dispose();
    });

    it("does not apply textarea-has-feedback when Form.Item hasFeedback is false", () => {
      const app = mount(() => (
        <Form>
          <Form.Item name="notes" label="Notes" validateStatus="warning">
            <Input.TextArea />
          </Form.Item>
        </Form>
      ));

      const wrapper = app.container.querySelector(".s-input-textarea-wrapper")!;
      expect(wrapper.classList.contains("s-input-textarea-has-feedback")).toBe(false);
      expect(wrapper.querySelector(".s-input-textarea-feedback-icon")).toBeNull();
      app.dispose();
    });
  });

  describe("Radio.Group with Radio.Button", () => {
    it("removes gap when group contains Radio.Button children even without optionType='button'", () => {
      expect(radioLess).toContain("&:has(> .@{prefix}-radio-button-wrapper)");
      expect(radioLess).toMatch(
        /&:not\(:first-child\)\s*\{[^}]*margin-inline-start:\s*-1px;[^}]*border-start-start-radius:\s*0;[^}]*border-end-start-radius:\s*0;/s
      );
      expect(radioLess).toMatch(
        /&:not\(:last-child\)\s*\{[^}]*border-start-end-radius:\s*0;[^}]*border-end-end-radius:\s*0;/s
      );

      const app = mount(() => (
        <Radio.Group buttonStyle="outline" defaultValue="a">
          <Radio.Button value="a">Hangzhou</Radio.Button>
          <Radio.Button value="b">Shanghai</Radio.Button>
          <Radio.Button value="c">Beijing</Radio.Button>
        </Radio.Group>
      ));

      expect(app.container.querySelectorAll(".s-radio-button-wrapper").length).toBe(3);
      app.dispose();
    });
  });

  describe("DatePicker dropdown opacity, panel height, and RangePicker separator", () => {
    it("defines solid elevated dropdown background, shadow, radius, and panel-container rules in date-picker Less", () => {
      expect(datePickerLess).toMatch(
        /\.@\{prefix\}-picker-dropdown\s*\{[^}]*background:\s*var\(--s-color-bg-elevated\);[^}]*border-radius:\s*var\(--s-radius-lg\);[^}]*box-shadow:\s*var\(--s-shadow-secondary\);/s
      );
      expect(datePickerLess).toMatch(
        /\.@\{prefix\}-picker-panel-container\s*\{[^}]*background:\s*var\(--s-color-bg-elevated\);[^}]*border-radius:\s*var\(--s-radius-lg\);[^}]*box-shadow:\s*var\(--s-shadow-secondary\);/s
      );
      // Antdv Next exact body padding (8px 18px => 252px table inside 288px panel)
      expect(datePickerLess).toMatch(/\.@\{prefix\}-picker-body\s*\{\s*padding:\s*8px 18px;/);
      expect(datePickerLess).toMatch(/th\s*\{\s*height:\s*36px;/);
      expect(datePickerLess).toMatch(/td\s*\{\s*padding:\s*6px 0;/);
      expect(datePickerLess).toMatch(
        /&\.?[^}]*-range-end::before\s*\{[^}]*top:\s*6px;[^}]*bottom:\s*6px;/s
      );
    });

    it("renders .s-picker-panel-container inside open DatePicker and DatePicker.RangePicker popups", () => {
      const dp = mount(() => <DatePicker open />);
      expect(
        document.body.querySelector(".s-picker-dropdown .s-picker-panel-container")
      ).not.toBeNull();
      dp.dispose();

      const rp = mount(() => <DatePicker.RangePicker open />);
      expect(
        document.body.querySelector(".s-picker-dropdown .s-picker-panel-container")
      ).not.toBeNull();
      rp.dispose();
    });

    it("sets RangePicker separator min-width to 32px", () => {
      expect(timePickerLess).toMatch(
        /\.@\{prefix\}-picker-range-separator\s*\{[^}]*justify-content:\s*center;[^}]*min-width:\s*32px;/s
      );
    });
  });

  describe("TimePicker compact inline width", () => {
    it("does not stretch TimePicker or TimePicker.RangePicker to 100% by default", () => {
      expect(timePickerLess).toMatch(
        /\.@\{prefix\}-picker\s*\{[^}]*display:\s*inline-flex;[^}]*width:\s*auto;/s
      );
      expect(timePickerLess).toMatch(/\.@\{prefix\}-picker-time\s*\{[^}]*min-width:\s*136px;/s);
      expect(timePickerLess).toMatch(/&\.@\{prefix\}-picker-range\s*\{[^}]*min-width:\s*262px;/s);

      const app = mount(() => (
        <div>
          <TimePicker defaultValue="00:00:00" />
          <TimePicker.RangePicker defaultValue={["08:00:00", "18:00:00"]} />
          <TimePicker style={{ width: "240px" }} />
          <TimePicker style={{ width: "100%" }} />
        </div>
      ));

      const wraps = app.container.querySelectorAll<HTMLElement>(".s-popup-trigger-wrap");
      const pickers = app.container.querySelectorAll<HTMLElement>(".s-picker-time");

      expect(wraps[0].style.width).toBe("");
      expect(wraps[1].style.width).toBe("");
      expect(pickers[1].classList.contains("s-picker-range")).toBe(true);
      expect(wraps[2].style.width).toBe("240px");
      expect(pickers[2].style.width).toBe("100%");
      expect(wraps[3].style.width).toBe("100%");
      app.dispose();
    });
  });

  describe("Slider vertical demo and Upload drag zone height", () => {
    it("uses 300px height for the Slider #vertical demo", () => {
      const verticalMatches = sliderDemoSrc.match(
        /height:\s*"300px",\s*"padding-inline":\s*"16px"/g
      );
      expect(verticalMatches?.length).toBe(2);
      expect(sliderDemoSrc).not.toContain('height: "220px"');
    });

    it("uses 38px 16px padding for Upload drag zone matching Antdv Next", () => {
      expect(uploadLess).toMatch(/\.@\{prefix\}-upload-drag\s*\{[^}]*padding:\s*38px 16px;/s);
    });
  });
});
