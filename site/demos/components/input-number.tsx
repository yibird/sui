import { createSignal } from "solid-js";
import { Button, Flex, InputNumber, Select, Space, Switch, Typography, message } from "@s-design/sui";
import { ClockIcon, UserIcon } from "@icons";
import { t } from "../../state";
import type { ComponentDoc } from "../types";

export const inputNumberDoc: ComponentDoc = {
  name: "InputNumber",
  slug: "input-number",
  category: "data-entry",
  importName: "InputNumber",
  title: { zh: "数字输入框", en: "InputNumber" },
  description: {
    zh: "通过鼠标或键盘输入范围内的标准数值，支持高精度步进、格式化展示、滚轮微调与表单校验联动。",
    en: "Enter a number within a certain range using mouse or keyboard, with exact decimal stepping, custom formatting, wheel control, and form integration.",
  },
  whenToUse: {
    zh: [
      "需要录入数量、价格、比例、阈值等有范围或步长约束的数值时。",
      "希望通过上下步进按钮、方向键或滚轮进行精确增减调节时。",
      "需要在展示层对数值追加千分位、货币符号或单位格式化时。",
    ],
    en: [
      "When collecting numeric values with range or step constraints such as quantity, price, or ratios.",
      "When users should step values precisely via buttons, arrow keys, or the mouse wheel.",
      "When displaying formatted numbers like currency or percentages while editing raw numeric values.",
    ],
  },
  demos: [
    {
      id: "basic",
      title: { zh: "基本使用与小数步进", en: "Basic & Decimal Stepping" },
      description: {
        zh: "支持设置 min、max、step（含精确浮点运算，避免 0.1 + 0.2 误差）并监听 onChange / onStep 回调。",
        en: "Configure min, max, and decimal step with exact arithmetic and listen to onChange and onStep events.",
      },
      code: `import { createSignal } from "solid-js";
import { Flex, InputNumber, Space, Typography } from "@s-design/sui";

export function BasicInputNumberDemo() {
  const [count, setCount] = createSignal<number | string | null>(3);
  const [ratio, setRatio] = createSignal<number | string | null>(0.1);
  const [lastStep, setLastStep] = createSignal("None");

  return (
    <Flex vertical gap="middle">
      <Space wrap align="center">
        <InputNumber
          min={1}
          max={10}
          value={count()}
          onChange={(val) => setCount(val)}
          onStep={(val, info) => setLastStep(\`\${info.type} by \${info.offset} -> \${val}\`)}
        />
        <InputNumber
          min={0}
          max={1}
          step={0.1}
          style={{ width: "120px" }}
          value={ratio()}
          onChange={(val) => setRatio(val)}
        />
      </Space>
      <Typography.Text type="secondary">
        Count: {String(count())} | Ratio: {String(ratio())} | Last step: {lastStep()}
      </Typography.Text>
    </Flex>
  );
}`,
      render: () => {
        const [count, setCount] = createSignal<number | string | null>(3);
        const [ratio, setRatio] = createSignal<number | string | null>(0.1);
        const [lastStep, setLastStep] = createSignal(t("暂无", "None"));

        return (
          <Flex vertical gap="middle">
            <Space wrap align="center">
              <InputNumber
                min={1}
                max={10}
                value={count()}
                onChange={(val) => setCount(val)}
                onStep={(val, info) => setLastStep(`${info.type} (${info.offset}) -> ${val}`)}
              />
              <InputNumber
                min={0}
                max={1}
                step={0.1}
                style={{ width: "120px" }}
                value={ratio()}
                onChange={(val) => setRatio(val)}
              />
            </Space>
            <Typography.Text type="secondary">
              {t("数量", "Count")}: {String(count())} | {t("系数", "Ratio")}: {String(ratio())} |{" "}
              {t("最近步进", "Last step")}: {lastStep()}
            </Typography.Text>
          </Flex>
        );
      },
    },
    {
      id: "size",
      title: { zh: "三种尺寸", en: "Three Sizes" },
      description: {
        zh: "提供 large（40px）、middle（32px，默认）和 small（24px）三种高度。",
        en: "Available in large (40px), middle (32px default), and small (24px) heights.",
      },
      code: `import { InputNumber, Space } from "@s-design/sui";

export function InputNumberSizesDemo() {
  return (
    <Space wrap align="center">
      <InputNumber size="large" min={1} max={100000} defaultValue={3} style={{ width: "120px" }} />
      <InputNumber size="middle" min={1} max={100000} defaultValue={3} style={{ width: "120px" }} />
      <InputNumber size="small" min={1} max={100000} defaultValue={3} style={{ width: "120px" }} />
    </Space>
  );
}`,
      render: () => (
        <Space wrap align="center">
          <InputNumber
            size="large"
            min={1}
            max={100000}
            defaultValue={3}
            style={{ width: "120px" }}
          />
          <InputNumber
            size="middle"
            min={1}
            max={100000}
            defaultValue={3}
            style={{ width: "120px" }}
          />
          <InputNumber
            size="small"
            min={1}
            max={100000}
            defaultValue={3}
            style={{ width: "120px" }}
          />
        </Space>
      ),
    },
    {
      id: "variant",
      title: { zh: "四种形态变体", en: "Four Variants" },
      description: {
        zh: "通过 variant 属性切换 outlined、filled、borderless 与 underlined 四种视觉形态。",
        en: "Switch between outlined, filled, borderless, and underlined visual variants.",
      },
      code: `import { Flex, InputNumber } from "@s-design/sui";

export function InputNumberVariantsDemo() {
  return (
    <Flex wrap gap="middle">
      <InputNumber variant="outlined" placeholder="Outlined" style={{ width: "180px" }} />
      <InputNumber variant="filled" placeholder="Filled" style={{ width: "180px" }} />
      <InputNumber variant="borderless" placeholder="Borderless" style={{ width: "180px" }} />
      <InputNumber variant="underlined" placeholder="Underlined" style={{ width: "180px" }} />
    </Flex>
  );
}`,
      render: () => (
        <Flex wrap gap="middle">
          <InputNumber variant="outlined" placeholder="Outlined" style={{ width: "180px" }} />
          <InputNumber variant="filled" placeholder="Filled" style={{ width: "180px" }} />
          <InputNumber variant="borderless" placeholder="Borderless" style={{ width: "180px" }} />
          <InputNumber variant="underlined" placeholder="Underlined" style={{ width: "180px" }} />
        </Flex>
      ),
    },
    {
      id: "presuffix",
      title: { zh: "前缀、后缀与组合标签", en: "Prefix, Suffix & Compact Addons" },
      description: {
        zh: "通过 prefix / suffix 在输入框内部渲染图标或单位。当前 InputNumber 未内置 addonBefore / addonAfter 属性，如需外部前置或后置标签，请使用 Space.Compact 组合实现。",
        en: "Render icons or units inside the control with prefix and suffix. InputNumber does not expose addonBefore/addonAfter props; compose external addons with Space.Compact instead.",
      },
      code: `import { createSignal } from "solid-js";
import { Button, Flex, InputNumber, Select, Space, message } from "@s-design/sui";
import { ClockIcon, UserIcon } from "@icons";

export function InputNumberAffixDemo() {
  const [currency, setCurrency] = createSignal("USD");
  const [amount, setAmount] = createSignal<number | string | null>(128);

  return (
    <Flex vertical gap="middle">
      <Space wrap>
        <InputNumber prefix="¥" suffix="RMB" defaultValue={100} style={{ width: "180px" }} />
        <InputNumber prefix={<UserIcon size={14} />} suffix="seats" defaultValue={8} style={{ width: "160px" }} />
        <InputNumber prefix={<ClockIcon size={14} />} suffix="ms" defaultValue={250} style={{ width: "160px" }} />
      </Space>
      <Space wrap>
        <Space.Compact>
          <Button disabled>+</Button>
          <InputNumber value={amount()} onChange={(val) => setAmount(val)} style={{ width: "130px" }} />
          <Select
            value={currency()}
            onChange={(val) => setCurrency(String(val))}
            style={{ width: "86px" }}
            options={[
              { value: "USD", label: "USD" },
              { value: "CNY", label: "CNY" },
              { value: "EUR", label: "EUR" },
            ]}
          />
        </Space.Compact>
        <Button type="primary" onClick={() => message.info(\`\${amount() ?? 0} \${currency()}\`)}>
          Read Value
        </Button>
      </Space>
    </Flex>
  );
}`,
      render: () => {
        const [currency, setCurrency] = createSignal("USD");
        const [amount, setAmount] = createSignal<number | string | null>(128);

        return (
          <Flex vertical gap="middle">
            <Space wrap>
              <InputNumber prefix="¥" suffix="RMB" defaultValue={100} style={{ width: "180px" }} />
              <InputNumber
                prefix={<UserIcon size={14} />}
                suffix={t("席位", "seats")}
                defaultValue={8}
                style={{ width: "160px" }}
              />
              <InputNumber
                prefix={<ClockIcon size={14} />}
                suffix="ms"
                defaultValue={250}
                style={{ width: "160px" }}
              />
            </Space>
            <Space wrap>
              <Space.Compact>
                <Button disabled>+</Button>
                <InputNumber
                  value={amount()}
                  onChange={(val) => setAmount(val)}
                  style={{ width: "130px" }}
                />
                <Select
                  value={currency()}
                  onChange={(val) => setCurrency(String(val))}
                  style={{ width: "86px" }}
                  options={[
                    { value: "USD", label: "USD" },
                    { value: "CNY", label: "CNY" },
                    { value: "EUR", label: "EUR" },
                  ]}
                />
              </Space.Compact>
              <Button type="primary" onClick={() => message.info(`${amount() ?? 0} ${currency()}`)}>
                {t("读取金额", "Read Value")}
              </Button>
            </Space>
          </Flex>
        );
      },
    },
    {
      id: "formatter",
      title: { zh: "格式化展示", en: "Formatter & Parser" },
      description: {
        zh: "结合 formatter 与 parser 将数值展示为千分位货币或百分比格式，失焦与提交时仍保留纯数值。",
        en: "Combine formatter and parser to present currency or percentages while preserving numeric values.",
      },
      code: `import { createSignal } from "solid-js";
import { Flex, InputNumber, Space, Typography } from "@s-design/sui";

export function InputNumberFormatterDemo() {
  const [price, setPrice] = createSignal<number | string | null>(1280);
  const [percent, setPercent] = createSignal<number | string | null>(85);

  return (
    <Flex vertical gap="middle">
      <Space wrap>
        <InputNumber
          value={price()}
          style={{ width: "180px" }}
          formatter={(value) => \`$ \${value ?? ""}\`.replace(/\\B(?=(\\d{3})+(?!\\d))/g, ",")}
          parser={(value) => (value ?? "").replace(/\\$\\s?|(,*)/g, "")}
          onChange={(val) => setPrice(val)}
        />
        <InputNumber
          value={percent()}
          min={0}
          max={100}
          style={{ width: "140px" }}
          formatter={(value) => \`\${value ?? ""}%\`}
          parser={(value) => (value ?? "").replace("%", "")}
          onChange={(val) => setPercent(val)}
        />
      </Space>
      <Typography.Text type="secondary">
        Price: {String(price())} | Percent: {String(percent())}
      </Typography.Text>
    </Flex>
  );
}`,
      render: () => {
        const [price, setPrice] = createSignal<number | string | null>(1280);
        const [percent, setPercent] = createSignal<number | string | null>(85);

        return (
          <Flex vertical gap="middle">
            <Space wrap>
              <InputNumber
                value={price()}
                style={{ width: "180px" }}
                formatter={(value) => `$ ${value ?? ""}`.replace(/\B(?=(\d{3})+(?!\d))/g, ",")}
                parser={(value) => (value ?? "").replace(/\$\s?|(,*)/g, "")}
                onChange={(val) => setPrice(val)}
              />
              <InputNumber
                value={percent()}
                min={0}
                max={100}
                style={{ width: "140px" }}
                formatter={(value) => `${value ?? ""}%`}
                parser={(value) => (value ?? "").replace("%", "")}
                onChange={(val) => setPercent(val)}
              />
            </Space>
            <Typography.Text type="secondary">
              {t("原始金额", "Raw price")}: {String(price())} | {t("原始百分比", "Raw percent")}:{" "}
              {String(percent())}
            </Typography.Text>
          </Flex>
        );
      },
    },
    {
      id: "digit",
      title: { zh: "数值精度与滚轮调节", en: "Precision & Wheel Control" },
      description: {
        zh: "通过 precision 锁定小数位数，启用 changeOnWheel 后在输入框聚焦时可使用鼠标滚轮增减数值。",
        en: "Lock decimal places with precision and enable mouse wheel stepping while focused using changeOnWheel.",
      },
      code: `import { createSignal } from "solid-js";
import { Flex, InputNumber, Space, Switch, Typography } from "@s-design/sui";

export function InputNumberPrecisionDemo() {
  const [wheel, setWheel] = createSignal(true);
  const [val, setVal] = createSignal<number | string | null>(12.34);

  return (
    <Flex vertical gap="middle">
      <Space align="center">
        <Switch checked={wheel()} onChange={setWheel} />
        <Typography.Text>changeOnWheel: {wheel() ? "ON" : "OFF"}</Typography.Text>
      </Space>
      <Space wrap>
        <InputNumber
          value={val()}
          precision={2}
          step={0.05}
          changeOnWheel={wheel()}
          style={{ width: "160px" }}
          onChange={setVal}
        />
        <InputNumber
          defaultValue={3.1415}
          precision={4}
          step={0.0001}
          changeOnWheel={wheel()}
          style={{ width: "160px" }}
        />
        <InputNumber
          defaultValue={42}
          precision={0}
          step={1}
          changeOnWheel={wheel()}
          style={{ width: "140px" }}
        />
      </Space>
    </Flex>
  );
}`,
      render: () => {
        const [wheel, setWheel] = createSignal(true);
        const [val, setVal] = createSignal<number | string | null>(12.34);

        return (
          <Flex vertical gap="middle">
            <Space align="center">
              <Switch checked={wheel()} onChange={setWheel} />
              <Typography.Text>
                {t("聚焦滚轮调节", "changeOnWheel")}: {wheel() ? "ON" : "OFF"}
              </Typography.Text>
            </Space>
            <Space wrap>
              <InputNumber
                value={val()}
                precision={2}
                step={0.05}
                changeOnWheel={wheel()}
                style={{ width: "160px" }}
                onChange={setVal}
              />
              <InputNumber
                defaultValue={12.3456}
                precision={4}
                step={0.0001}
                changeOnWheel={wheel()}
                style={{ width: "160px" }}
              />
              <InputNumber
                defaultValue={42}
                precision={0}
                step={1}
                changeOnWheel={wheel()}
                style={{ width: "140px" }}
              />
            </Space>
          </Flex>
        );
      },
    },
    {
      id: "controls",
      title: { zh: "禁用、只读、按钮与键盘开关", en: "Disabled, ReadOnly, Controls & Keyboard" },
      description: {
        zh: "支持 disabled、readOnly，也可通过 controls={false} 隐藏步进按钮或通过 keyboard={false} 关闭上下键与 Home/End 快捷调节。",
        en: "Toggle disabled, readOnly, stepper buttons (controls), and Arrow/Home/End keyboard shortcuts (keyboard).",
      },
      code: `import { createSignal } from "solid-js";
import { Flex, InputNumber, Space, Switch, Typography } from "@s-design/sui";

export function InputNumberControlsDemo() {
  const [disabled, setDisabled] = createSignal(false);
  const [keyboard, setKeyboard] = createSignal(true);

  return (
    <Flex vertical gap="middle">
      <Space wrap align="center">
        <Switch checked={disabled()} onChange={setDisabled} />
        <Typography.Text>disabled</Typography.Text>
        <Switch checked={keyboard()} onChange={setKeyboard} />
        <Typography.Text>keyboard</Typography.Text>
      </Space>
      <Space wrap>
        <InputNumber
          min={0}
          max={100}
          defaultValue={15}
          disabled={disabled()}
          keyboard={keyboard()}
          style={{ width: "140px" }}
        />
        <InputNumber defaultValue={88} readOnly style={{ width: "140px" }} />
        <InputNumber
          defaultValue={50}
          controls={false}
          keyboard={keyboard()}
          placeholder="No controls"
          style={{ width: "140px" }}
        />
      </Space>
    </Flex>
  );
}`,
      render: () => {
        const [disabled, setDisabled] = createSignal(false);
        const [keyboard, setKeyboard] = createSignal(true);

        return (
          <Flex vertical gap="middle">
            <Space wrap align="center">
              <Switch checked={disabled()} onChange={setDisabled} />
              <Typography.Text>{t("禁用", "disabled")}</Typography.Text>
              <Switch checked={keyboard()} onChange={setKeyboard} />
              <Typography.Text>{t("键盘调节", "keyboard")}</Typography.Text>
            </Space>
            <Space wrap>
              <InputNumber
                min={0}
                max={100}
                defaultValue={15}
                disabled={disabled()}
                keyboard={keyboard()}
                style={{ width: "140px" }}
              />
              <InputNumber defaultValue={88} readOnly style={{ width: "140px" }} />
              <InputNumber
                defaultValue={50}
                controls={false}
                keyboard={keyboard()}
                placeholder={t("隐藏步进按钮", "No controls")}
                style={{ width: "140px" }}
              />
            </Space>
          </Flex>
        );
      },
    },
    {
      id: "status",
      title: { zh: "校验状态", en: "Validation Status" },
      description: {
        zh: "通过 status 为输入框添加 error 或 warning 状态样式，也可自动继承 Form.Item 的校验状态。",
        en: "Apply error or warning states directly with status or inherit them automatically inside Form.Item.",
      },
      code: `import { Flex, InputNumber } from "@s-design/sui";

export function InputNumberStatusDemo() {
  return (
    <Flex vertical gap="middle" style={{ "max-width": "260px" }}>
      <InputNumber status="error" placeholder="Error status" style={{ width: "100%" }} />
      <InputNumber status="warning" placeholder="Warning status" style={{ width: "100%" }} />
      <InputNumber status="error" prefix="¥" defaultValue={-5} style={{ width: "100%" }} />
      <InputNumber status="warning" variant="underlined" defaultValue={999} style={{ width: "100%" }} />
    </Flex>
  );
}`,
      render: () => (
        <Flex vertical gap="middle" style={{ "max-width": "260px" }}>
          <InputNumber
            status="error"
            placeholder={t("错误状态", "Error status")}
            style={{ width: "100%" }}
          />
          <InputNumber
            status="warning"
            placeholder={t("警告状态", "Warning status")}
            style={{ width: "100%" }}
          />
          <InputNumber status="error" prefix="¥" defaultValue={-5} style={{ width: "100%" }} />
          <InputNumber
            status="warning"
            variant="underlined"
            defaultValue={999}
            style={{ width: "100%" }}
          />
        </Flex>
      ),
    },
    {
      id: "disabled",
      title: { zh: "不可用", en: "Disabled" },
      description: { zh: "切换 disabled 禁用输入。", en: "Toggle disabled state." },
      code: `import { InputNumber } from "@s-design/sui";

export default function InputNumberDisabledDemo() {
  return <InputNumber disabled defaultValue={3} />;
}`,
      render: () => <InputNumber disabled defaultValue={3} />,
    },
    {
      id: "keyboard",
      title: { zh: "键盘行为", en: "Keyboard" },
      description: {
        zh: "通过 keyboard 属性控制是否启用上下方向键增减。",
        en: "Control keyboard arrow stepping.",
      },
      code: `import { InputNumber } from "@s-design/sui";

export default function InputNumberKeyboardDemo() {
  return <InputNumber keyboard defaultValue={5} min={1} max={10} />;
}`,
      render: () => <InputNumber keyboard defaultValue={5} min={1} max={10} />,
    },
    {
      id: "change-on-wheel",
      title: { zh: "鼠标滚轮", en: "Wheel" },
      description: {
        zh: "开启 changeOnWheel 后聚焦时可用滚轮调整数值。",
        en: "Adjust value using mouse wheel while focused.",
      },
      code: `import { InputNumber } from "@s-design/sui";

export default function InputNumberWheelDemo() {
  return <InputNumber changeOnWheel defaultValue={3} />;
}`,
      render: () => <InputNumber changeOnWheel defaultValue={3} />,
    },
    {
      id: "spinner",
      title: { zh: "步进器模式", en: "Spinner Mode" },
      description: {
        zh: '设置 mode="spinner" 将加减按钮置于左右两侧。',
        en: 'Use mode="spinner" to place minus/plus buttons on both sides.',
      },
      code: `import { InputNumber } from "@s-design/sui";

export default function InputNumberSpinnerDemo() {
  return <InputNumber mode="spinner" defaultValue={3} min={0} max={10} />;
}`,
      render: () => <InputNumber mode="spinner" defaultValue={3} min={0} max={10} />,
    },
    {
      id: "out-of-range",
      title: { zh: "超出边界", en: "Out of range" },
      description: {
        zh: "受控值超出 min/max 时显示错误高亮。",
        en: "Highlights input when value is outside min/max.",
      },
      code: `import { InputNumber } from "@s-design/sui";

export default function InputNumberRangeDemo() {
  return <InputNumber min={1} max={10} value={99} />;
}`,
      render: () => <InputNumber min={1} max={10} value={99} />,
    },
    {
      id: "allow-clear",
      title: { zh: "带移除图标", en: "With clear icon" },
      description: {
        zh: "设置 allowClear 可一键清空数值。",
        en: "Clear value with allowClear button.",
      },
      code: `import { InputNumber } from "@s-design/sui";

export default function InputNumberAllowClearDemo() {
  return <InputNumber allowClear defaultValue={42} style={{ width: "160px" }} />;
}`,
      render: () => <InputNumber allowClear defaultValue={42} style={{ width: "160px" }} />,
    },
    {
      id: "focus",
      title: { zh: "聚焦", en: "Focus" },
      description: {
        zh: "通过 ref 调用 focus 方法聚焦输入框。",
        en: "Programmatically focus via ref handle.",
      },
      code: `import { Button, Flex, InputNumber, type InputNumberRef } from "@s-design/sui";

export default function InputNumberFocusDemo() {
  let numRef: InputNumberRef | undefined;
  return (
    <Flex gap="small">
      <InputNumber ref={(r) => (numRef = r)} defaultValue={10} />
      <Button onClick={() => numRef?.focus()}>Focus</Button>
    </Flex>
  );
}`,
      render: () => {
        let numRef: { focus: () => void } | undefined;
        return (
          <Flex gap="small">
            <InputNumber ref={(r) => (numRef = r)} defaultValue={10} />
            <Button onClick={() => numRef?.focus()}>{t("聚焦", "Focus")}</Button>
          </Flex>
        );
      },
    },
    {
      id: "style-class",
      title: { zh: "自定义语义化样式", en: "Custom Semantic DOM Styling" },
      description: {
        zh: "通过 classes / styles（对象或函数）定制语义插槽。",
        en: "Customize root, input, prefix, suffix, clear, actions, and action slots.",
      },
      code: `import { InputNumber } from "@s-design/sui";

export default function InputNumberStyleClassDemo() {
  return (
    <InputNumber
      defaultValue={8}
      allowClear
      classes={{ root: "custom-in-root", input: "custom-in-input" }}
      styles={({ props }) => ({
        input: { "font-weight": props.disabled ? "400" : "600" },
      })}
    />
  );
}`,
      render: () => (
        <InputNumber
          defaultValue={8}
          allowClear
          classes={{ root: "custom-in-root", input: "custom-in-input" }}
          styles={({ props }) => ({
            input: { "font-weight": props.disabled ? "400" : "600" },
          })}
        />
      ),
    },
    {
      id: "addon",
      title: { zh: "前置 / 后置标签", en: "Pre / Post Tab" },
      description: {
        zh: "通过 addonBefore 和 addonAfter 为数字输入框配置固定前置或后置组合标签。",
        en: "Configure fixed prefix and suffix addons with addonBefore and addonAfter.",
      },
      code: `import { createSignal } from "solid-js";
import { InputNumber, Space } from "@s-design/sui";

export default function InputNumberAddonDemo() {
  const [value, setValue] = createSignal<number | string | null>(100);
  return (
    <Space vertical>
      <InputNumber
        value={value()}
        onChange={setValue}
        addonBefore="+"
        addonAfter="$"
      />
    </Space>
  );
}`,
      render: () => {
        const [value, setValue] = createSignal<number | string | null>(100);
        return (
          <Space vertical>
            <InputNumber value={value()} onChange={setValue} addonBefore="+" addonAfter="$" />
          </Space>
        );
      },
    },
  ],
  props: [
    {
      name: "id",
      type: "string",
      description: {
        zh: "输入框 id，在 Form.Item 中自动注入。",
        en: "Input id, auto-bound inside Form.Item.",
      },
    },
    {
      name: "name",
      type: "string",
      description: { zh: "原生 name 属性。", en: "Native input name attribute." },
    },
    {
      name: "value",
      type: "number | string | null",
      description: { zh: "当前受控值。", en: "Controlled current value." },
    },
    {
      name: "defaultValue",
      type: "number | string | null",
      default: "null",
      description: { zh: "非受控初始值。", en: "Default uncontrolled value." },
    },
    {
      name: "min",
      type: "number",
      default: "-Infinity",
      description: { zh: "最小值。", en: "Minimum allowed value." },
    },
    {
      name: "max",
      type: "number",
      default: "Infinity",
      description: { zh: "最大值。", en: "Maximum allowed value." },
    },
    {
      name: "step",
      type: "number",
      default: "1",
      description: {
        zh: "每次增减的步长，支持小数。",
        en: "Increment/decrement step size; supports decimals.",
      },
    },
    {
      name: "precision",
      type: "number",
      description: {
        zh: "数值精度（小数位数）。",
        en: "Decimal precision for formatting and rounding.",
      },
    },
    {
      name: "stringMode",
      type: "boolean",
      default: "false",
      description: {
        zh: "字符值模式，onChange 将返回字符串。",
        en: "String mode; emits string values in onChange and onStep.",
      },
    },
    {
      name: "controls",
      type: "boolean",
      default: "true",
      description: {
        zh: "是否显示右侧增减步进按钮。",
        en: "Whether to show increment/decrement stepper buttons.",
      },
    },
    {
      name: "keyboard",
      type: "boolean",
      default: "true",
      description: {
        zh: "是否启用 ArrowUp / ArrowDown / Home / End 键盘调节。",
        en: "Enable ArrowUp, ArrowDown, Home, and End keyboard stepping.",
      },
    },
    {
      name: "changeOnWheel",
      type: "boolean",
      default: "false",
      description: {
        zh: "聚焦时是否允许鼠标滚轮改变数值。",
        en: "Whether mouse wheel adjusts the value while focused.",
      },
    },
    {
      name: "placeholder",
      type: "string",
      description: { zh: "占位文本。", en: "Placeholder text." },
    },
    {
      name: "size",
      type: `"large" | "middle" | "small"`,
      default: `"middle"`,
      description: { zh: "输入框尺寸。", en: "InputNumber height size." },
    },
    {
      name: "variant",
      type: `"outlined" | "filled" | "borderless" | "underlined"`,
      default: `"outlined"`,
      description: { zh: "输入框形态变体。", en: "Visual style variant." },
    },
    {
      name: "status",
      type: `"" | "error" | "warning"`,
      default: `""`,
      description: { zh: "校验状态。", en: "Validation status." },
    },
    {
      name: "disabled",
      type: "boolean",
      default: "false",
      description: { zh: "是否禁用。", en: "Whether disabled." },
    },
    {
      name: "readOnly",
      type: "boolean",
      default: "false",
      description: { zh: "是否只读。", en: "Whether read-only." },
    },
    {
      name: "prefix",
      type: "JSX.Element",
      description: { zh: "输入框内部前置内容。", en: "Prefix icon or text inside the input." },
    },
    {
      name: "suffix",
      type: "JSX.Element",
      description: { zh: "输入框内部后置内容。", en: "Suffix icon or unit inside the input." },
    },
    {
      name: "formatter",
      type: "(value: string | number | undefined, info: { userTyping: boolean; input: string }) => string",
      description: {
        zh: "指定展示值的格式化函数。",
        en: "Format display string for the numeric value.",
      },
    },
    {
      name: "parser",
      type: "(displayValue: string | undefined) => string",
      description: {
        zh: "从 formatter 输出中解析出纯数字字符串。",
        en: "Parse raw numeric text back from formatted display string.",
      },
    },
    {
      name: "onChange",
      type: "(value: number | string | null) => void",
      description: { zh: "数值变化回调。", en: "Callback fired when value changes." },
    },
    {
      name: "onStep",
      type: `(value: number | string, info: { offset: number; type: "up" | "down" }) => void`,
      description: {
        zh: "点击步进按钮、方向键或滚轮步进时触发。",
        en: "Callback fired on button, keyboard, or wheel step.",
      },
    },
    {
      name: "onPressEnter",
      type: "(e: KeyboardEvent) => void",
      description: {
        zh: "按下回车键并提交数值时触发。",
        en: "Callback fired when Enter is pressed.",
      },
    },
    {
      name: "onBlur",
      type: "(e: FocusEvent) => void",
      description: { zh: "失焦回调。", en: "Callback fired on blur." },
    },
    {
      name: "onFocus",
      type: "(e: FocusEvent) => void",
      description: { zh: "聚焦回调。", en: "Callback fired on focus." },
    },
    {
      name: "class",
      type: "string",
      description: { zh: "根元素附加类名。", en: "Custom root class name." },
    },
    {
      name: "style",
      type: "JSX.CSSProperties | string",
      description: { zh: "根元素内联样式。", en: "Custom root inline style." },
    },
    {
      name: "classes",
      type: "Partial<Record<InputNumberSlots, string>>",
      description: { zh: "语义化插槽类名映射。", en: "Semantic slot class name overrides." },
    },
    {
      name: "styles",
      type: "Partial<Record<InputNumberSlots, JSX.CSSProperties>>",
      description: { zh: "语义化插槽样式映射。", en: "Semantic slot style overrides." },
    },
  ],
  semanticSlots: [
    { slot: "root", description: { zh: "数字输入框根容器。", en: "Root container element." } },
    {
      slot: "input",
      description: { zh: "原生 <input> 输入框。", en: "Inner native <input> element." },
    },
    {
      slot: "prefix",
      description: { zh: "内部前置内容容器。", en: "Prefix wrapper inside the field." },
    },
    {
      slot: "suffix",
      description: { zh: "内部后置内容容器。", en: "Suffix wrapper inside the field." },
    },
    {
      slot: "clear",
      description: { zh: "清空按钮元素。", en: "Clear button element." },
    },
    {
      slot: "actions",
      description: { zh: "右侧增减按钮容器。", en: "Stepper buttons container." },
    },
    {
      slot: "action",
      description: { zh: "单个增加或减少按钮。", en: "Individual up/down stepper button." },
    },
  ],
  designTokens: [
    {
      name: "--s-control-height",
      type: "length",
      default: "32px",
      description: { zh: "中号高度。", en: "Middle control height." },
    },
    {
      name: "--s-control-height-sm",
      type: "length",
      default: "24px",
      description: { zh: "小号高度。", en: "Small control height." },
    },
    {
      name: "--s-control-height-lg",
      type: "length",
      default: "40px",
      description: { zh: "大号高度。", en: "Large control height." },
    },
    {
      name: "--s-color-bg-container",
      type: "color",
      default: "#ffffff",
      description: { zh: "容器与按钮背景色。", en: "Container and stepper background." },
    },
    {
      name: "--s-color-border",
      type: "color",
      default: "#d9d9d9",
      description: { zh: "默认边框色。", en: "Default border color." },
    },
    {
      name: "--s-primary",
      type: "color",
      default: "#1677ff",
      description: { zh: "聚焦边框与按钮悬停主色。", en: "Focus border and stepper hover color." },
    },
    {
      name: "--s-control-outline",
      type: "color",
      default: "rgba(5, 145, 255, 0.1)",
      description: { zh: "聚焦外发光阴影色。", en: "Focus ring shadow color." },
    },
    {
      name: "--s-error",
      type: "color",
      default: "#ff4d4f",
      description: { zh: "error 状态边框色。", en: "Error state border color." },
    },
    {
      name: "--s-warning",
      type: "color",
      default: "#faad14",
      description: { zh: "warning 状态边框色。", en: "Warning state border color." },
    },
    {
      name: "--s-color-bg-disabled",
      type: "color",
      default: "rgba(0, 0, 0, 0.04)",
      description: { zh: "禁用背景色。", en: "Disabled background color." },
    },
  ],
  faq: [
    {
      question: {
        zh: "为什么没有 addonBefore 和 addonAfter？",
        en: "Why are addonBefore and addonAfter unavailable?",
      },
      answer: {
        zh: "当前 InputNumber API 与 Ant Design v6 风格保持一致，仅提供 prefix / suffix；外部前置或后置标签请使用 Space.Compact 包裹 Button、Select 或自定义节点实现。",
        en: "InputNumber only exposes internal prefix and suffix slots. For external addons such as currency selectors or labels, wrap controls in Space.Compact.",
      },
    },
    {
      question: { zh: "为什么默认宽度较窄（90px）？", en: "Why is the default width 90px?" },
      answer: {
        zh: 'CSS 默认宽度为 90px，与 Ant Design 规范一致；在表单或长数字场景中请传入 style={{ width: "100%" }} 或具体像素宽度。',
        en: 'The stylesheet sets a compact 90px default width matching Ant Design. Pass style={{ width: "100%" }} or an explicit pixel width for forms and formatted currency fields.',
      },
    },
    {
      question: {
        zh: "stringMode 和 precision 可以一起使用吗？",
        en: "How do stringMode and precision interact?",
      },
      answer: {
        zh: "可以。提交或步进时会按 precision 做小数四舍五入，且当 stringMode 为 true 时将结果以字符串形式输出给 onChange 和 onStep。",
        en: "When combined, values are rounded using precision and emitted as strings to onChange and onStep.",
      },
    },
  ],
};
