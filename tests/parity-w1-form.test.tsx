import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { render } from "@solidjs/web";
import { flush } from "solid-js";
import { DatePicker, Form, Input, InputNumber, Select } from "@sui";

const rootDir = resolve(import.meta.dirname, "..");
const formLess = readFileSync(resolve(rootDir, "src/form/style/index.less"), "utf-8");
const datePickerLess = readFileSync(resolve(rootDir, "src/date-picker/style/index.less"), "utf-8");
const formDemoSrc = readFileSync(resolve(rootDir, "site/demos/components/form.tsx"), "utf-8");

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

describe("Form W1 Parity", () => {
  describe("validation help text height, zero-shift math, and validating color", () => {
    it("sets explain items to 22px min-height with zero vertical padding and 2px with-help margin (zero-shift 24px)", () => {
      expect(formLess).toMatch(
        /&-with-help:not\(\.@\{prefix\}-form-item-has-extra\)\s*\{[^}]*margin-bottom:\s*2px;/s
      );
      expect(formLess).toMatch(
        /\.@\{prefix\}-form-item-explain-error,[\s\S]*?\.@\{prefix\}-form-item-explain-validating\s*\{[^}]*padding-top:\s*0;[^}]*padding-bottom:\s*0;[^}]*min-height:\s*22px;[^}]*line-height:\s*var\(--s-line-height\);/
      );
      // 24px normal margin-bottom === 22px explain + 2px with-help margin-bottom (0px shift)
      const normalMargin = Number(
        formLess.match(/^\.@\{prefix\}-form-item\s*\{\s*margin-bottom:\s*(\d+)px;/m)?.[1]
      );
      const helpMargin = Number(
        formLess.match(
          /&-with-help:not\(\.@\{prefix\}-form-item-has-extra\)\s*\{[^}]*?margin-bottom:\s*(\d+)(?:px)?;/
        )?.[1]
      );
      const explainMinH = Number(
        formLess.match(
          /\.@\{prefix\}-form-item-explain-validating\s*\{[^}]*?min-height:\s*(\d+)px;/
        )?.[1]
      );
      expect(normalMargin).toBe(24);
      expect(helpMargin + explainMinH).toBe(normalMargin);
    });

    it("uses neutral tertiary color for validating explain text instead of primary blue", () => {
      const validatingBlock = formLess.match(
        /^\.@\{prefix\}-form-item-explain-validating\s*\{\s*color:([^;]+);/m
      )?.[1];
      expect(validatingBlock).toBeTruthy();
      expect(validatingBlock).toContain("var(--s-color-text-tertiary)");
      expect(validatingBlock).not.toContain("var(--s-primary)");
    });
  });

  describe("DatePicker size propagation and height parity", () => {
    it("defines border-box and control-height sm/middle/lg rules in date-picker Less", () => {
      expect(datePickerLess).toContain(".s-reset();");
      expect(datePickerLess).toContain("box-sizing: border-box;");
      expect(datePickerLess).toMatch(/&-small\s*\{[^}]*height:\s*var\(--s-control-height-sm\);/s);
      expect(datePickerLess).toMatch(/&-middle\s*\{[^}]*height:\s*var\(--s-control-height\);/s);
      expect(datePickerLess).toMatch(/&-large\s*\{[^}]*height:\s*var\(--s-control-height-lg\);/s);
      expect(datePickerLess).toMatch(/\.@\{prefix\}-picker-suffix\s*\{[^}]*gap:\s*6px;/s);
    });

    it("propagates small and large sizes from Form to DatePicker, Input, Select, and InputNumber", () => {
      for (const size of ["small", "large"] as const) {
        const app = mount(() => (
          <Form size={size}>
            <Form.Item label="Input">
              <Input />
            </Form.Item>
            <Form.Item label="Select">
              <Select options={[{ value: "a", label: "A" }]} />
            </Form.Item>
            <Form.Item label="Number">
              <InputNumber />
            </Form.Item>
            <Form.Item label="Date">
              <DatePicker />
            </Form.Item>
          </Form>
        ));

        expect(app.container.querySelector(`.s-input-${size}`)).toBeTruthy();
        expect(app.container.querySelector(`.s-select-${size}`)).toBeTruthy();
        expect(app.container.querySelector(`.s-input-number-${size}`)).toBeTruthy();
        expect(app.container.querySelector(`.s-picker-${size}`)).toBeTruthy();
        app.dispose();
      }
    });
  });

  describe("inline layout vertical row gap", () => {
    it("uses 0px row-gap and 16px column-gap on inline forms", () => {
      const inlineBlock = formLess.match(/&-inline\s*\{([^}]*)\}/)?.[1];
      expect(inlineBlock).toBeTruthy();
      expect(inlineBlock).toMatch(/row-gap:\s*0;/);
      expect(inlineBlock).toMatch(/column-gap:\s*16px;/);
      expect(inlineBlock).not.toMatch(/(?<!-)\bgap:\s*16px/);
    });
  });

  describe("wrapped label colon alignment", () => {
    it("uses inline-block auto-height labels with balanced vertical padding when labelWrap is enabled", () => {
      const wrapBlock = formLess.match(/&-wrap\s*\{[\s\S]*?>\s*label\s*\{([^}]*)\}/)?.[1];
      expect(wrapBlock).toBeTruthy();
      expect(wrapBlock).toContain("display: inline-block;");
      expect(wrapBlock).toContain("height: auto;");
      expect(wrapBlock).toContain("min-height: var(--s-control-height);");
      expect(wrapBlock).toContain("padding-block:");
      expect(formLess).toContain(
        ".@{prefix}-form-small:not(.@{prefix}-form-vertical) .@{prefix}-form-item-label-wrap > label"
      );
      expect(formLess).toContain(
        ".@{prefix}-form-large:not(.@{prefix}-form-vertical) .@{prefix}-form-item-label-wrap > label"
      );
    });

    it("applies s-form-item-label-wrap class when Form labelWrap is true", () => {
      const app = mount(() => (
        <Form labelWrap labelCol={{ span: 6 }} wrapperCol={{ span: 18 }}>
          <Form.Item label="Very long label that wraps onto two lines">
            <Input />
          </Form.Item>
        </Form>
      ));
      expect(app.container.querySelector(".s-form-item-label-wrap")).toBeTruthy();
      app.dispose();
    });
  });

  describe("hasFeedback across Input, Select, DatePicker, RangePicker, and InputNumber", () => {
    it("renders feedback icons and has-feedback classes on all supported controls", () => {
      const app = mount(() => (
        <Form>
          <Form.Item label="Input" validateStatus="error" hasFeedback>
            <Input />
          </Form.Item>
          <Form.Item label="Select" validateStatus="success" hasFeedback>
            <Select options={[{ value: "1", label: "One" }]} />
          </Form.Item>
          <Form.Item label="Date" validateStatus="warning" hasFeedback>
            <DatePicker />
          </Form.Item>
          <Form.Item label="Range" validateStatus="validating" hasFeedback>
            <DatePicker.RangePicker />
          </Form.Item>
          <Form.Item label="Number" validateStatus="error" hasFeedback>
            <InputNumber />
          </Form.Item>
        </Form>
      ));

      expect(
        app.container.querySelector(".s-input-affix-wrapper .s-form-item-feedback-icon-error")
      ).toBeTruthy();
      expect(
        app.container.querySelector(
          ".s-select.s-select-has-feedback .s-form-item-feedback-icon-success"
        )
      ).toBeTruthy();
      expect(
        app.container.querySelector(
          ".s-picker.s-picker-has-feedback:not(.s-picker-range) .s-form-item-feedback-icon-warning"
        )
      ).toBeTruthy();
      expect(
        app.container.querySelector(
          ".s-picker.s-picker-range.s-picker-has-feedback .s-form-item-feedback-icon-validating"
        )
      ).toBeTruthy();
      expect(
        app.container.querySelector(
          ".s-input-number.s-input-number-has-feedback .s-form-item-feedback-icon-error"
        )
      ).toBeTruthy();
      expect(app.container.querySelectorAll(".s-form-item-feedback-icon").length).toBe(5);
      app.dispose();
    });

    it("supports custom feedbackIcons on Select, DatePicker, and InputNumber", () => {
      const app = mount(() => (
        <Form
          feedbackIcons={() => ({
            error: <span data-custom-fb="err">!</span>,
          })}
        >
          <Form.Item label="Select" validateStatus="error" hasFeedback>
            <Select options={[{ value: "1", label: "One" }]} />
          </Form.Item>
          <Form.Item label="Date" validateStatus="error" hasFeedback>
            <DatePicker />
          </Form.Item>
          <Form.Item label="Number" validateStatus="error" hasFeedback>
            <InputNumber />
          </Form.Item>
        </Form>
      ));

      expect(app.container.querySelectorAll('[data-custom-fb="err"]').length).toBe(3);
      app.dispose();
    });
  });

  describe("Form.List dynamic-form-item and validate-static demos", () => {
    it("configures bare inline minus-circle remove button and full-width block dashed Add button in dynamic-form-item demo", () => {
      const start = formDemoSrc.indexOf('id: "dynamic-form-item"');
      const end = formDemoSrc.indexOf('id: "validation-rules"');
      expect(start).toBeGreaterThan(-1);
      expect(end).toBeGreaterThan(start);
      const section = formDemoSrc.slice(start, end);

      expect(section).toContain("<MinusCircleIcon />");
      expect(section).not.toContain("<TrashIcon");
      expect(section).toContain('aria-label="Remove row"');
      expect(section).toMatch(/type="dashed"\s+block/);
    });

    it("includes Input, Select, DatePicker, and InputNumber with hasFeedback in validate-static demo", () => {
      const start = formDemoSrc.indexOf('id: "validate-static"');
      const end = formDemoSrc.indexOf('id: "validate-other"');
      expect(start).toBeGreaterThan(-1);
      expect(end).toBeGreaterThan(start);
      const section = formDemoSrc.slice(start, end);

      expect(section).toContain("<Input");
      expect(section).toContain("<Select");
      expect(section).toContain("<DatePicker");
      expect(section).toContain("<InputNumber");
      expect(section).toContain('validateStatus="validating"');
      expect(section).toContain("hasFeedback");
    });
  });
});
