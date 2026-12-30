import { createSignal, Show } from "solid-js";
import {
  Button,
  Flex,
  Input,
  Radio,
  Space,
  Typography,
  type RadioOptionType,
  type RadioValueType,
} from "@s-design/sui";
import { t } from "../../state";
import type { ComponentDoc } from "../types";

export const radioDoc: ComponentDoc = {
  name: "Radio",
  slug: "radio",
  category: "data-entry",
  importName: "Radio",
  subComponents: ["Radio.Group", "Radio.Button"],
  title: { zh: "单选框", en: "Radio" },
  description: {
    zh: "用于在多个备选项中选中单个状态，支持圆形单选框与分段按钮样式。",
    en: "Allows selecting a single value from a set of options in classic or button-group style.",
  },
  whenToUse: {
    zh: [
      "用于在多个备选项中选中单个状态时使用。",
      "与 Select 的区别在于 Radio 所有选项默认可见，适合选项数量较少（通常 2~5 个）的场景。",
      '配合 Radio.Button 或 optionType="button" 可构建类似分段器的切换控件。',
    ],
    en: [
      "Used to select a single state from multiple mutually exclusive options.",
      "Unlike Select, all options remain visible at once, making Radio ideal for 2 to 5 choices.",
      'Use Radio.Button or optionType="button" for compact segmented-style option bars.',
    ],
  },
  howToUse: {
    description: {
      zh: "使用 Radio.Group 包裹 Radio / Radio.Button，或直接传入 options 数组。",
      en: "Wrap Radio or Radio.Button inside Radio.Group, or pass an options array.",
    },
    code: `import { createSignal } from "solid-js";
import { Radio, type RadioValueType } from "@s-design/sui";

export default function App() {
  const [value, setValue] = createSignal<RadioValueType>("a");
  return (
    <Radio.Group
      value={value()}
      onChange={(e) => setValue(e.target.value)}
      options={[
        { label: "Option A", value: "a" },
        { label: "Option B", value: "b" },
      ]}
    />
  );
}`,
  },
  demos: [
    {
      id: "basic",
      title: { zh: "基本用法", en: "Basic" },
      description: {
        zh: "最简单的单个单选框用法。",
        en: "The simplest standalone Radio usage.",
      },
      code: `import { Radio } from "@s-design/sui";

export default function BasicRadioDemo() {
  return <Radio>Radio</Radio>;
}`,
      render: () => <Radio>{t("单选框", "Radio")}</Radio>,
    },
    {
      id: "disabled",
      title: { zh: "不可用", en: "Disabled" },
      description: {
        zh: "通过 disabled 属性禁用单选框，支持动态切换。",
        en: "Disable Radio controls individually and toggle disabled state dynamically.",
      },
      code: `import { createSignal } from "solid-js";
import { Button, Flex, Radio, Space } from "@s-design/sui";

export default function DisabledRadioDemo() {
  const [disabled, setDisabled] = createSignal(true);

  return (
    <Flex vertical gap="middle">
      <Space size="middle">
        <Radio defaultChecked={false} disabled={disabled()}>
          Disabled
        </Radio>
        <Radio defaultChecked disabled={disabled()}>
          Disabled &amp; Checked
        </Radio>
      </Space>
      <div>
        <Button type="primary" size="small" onClick={() => setDisabled((prev) => !prev)}>
          Toggle disabled
        </Button>
      </div>
    </Flex>
  );
}`,
      render: () => {
        const [disabled, setDisabled] = createSignal(true);
        return (
          <Flex vertical gap="middle">
            <Space size="middle" wrap>
              <Radio defaultChecked={false} disabled={disabled()}>
                {t("未选中禁用", "Disabled")}
              </Radio>
              <Radio defaultChecked disabled={disabled()}>
                {t("已选中禁用", "Disabled & Checked")}
              </Radio>
            </Space>
            <div>
              <Button type="primary" size="small" onClick={() => setDisabled((prev) => !prev)}>
                {disabled() ? t("解除禁用", "Enable") : t("设为禁用", "Disable")}
              </Button>
            </div>
          </Flex>
        );
      },
    },
    {
      id: "radiogroup",
      title: { zh: "水平与垂直单选组", en: "Horizontal & Vertical Group" },
      description: {
        zh: "Radio.Group 默认水平排列；如需垂直布局，可在组内使用 Flex vertical 包裹 Radio，并支持选中“其他”时展开输入框。",
        en: "Radio.Group flows horizontally by default. Wrap child Radio items in Flex vertical for stacked layouts with inline follow-up inputs.",
      },
      code: `import { createSignal, Show } from "solid-js";
import { Flex, Input, Radio, Typography, type RadioValueType } from "@s-design/sui";

export default function RadioGroupLayoutDemo() {
  const [horizontalVal, setHorizontalVal] = createSignal<RadioValueType>(1);
  const [verticalVal, setVerticalVal] = createSignal<RadioValueType>(1);
  const [otherText, setOtherText] = createSignal("");

  return (
    <Flex vertical gap="large">
      <Flex vertical gap="small">
        <Typography.Text strong>Horizontal</Typography.Text>
        <Radio.Group
          value={horizontalVal()}
          onChange={(e) => setHorizontalVal(e.target.value)}
        >
          <Radio value={1}>Option A</Radio>
          <Radio value={2}>Option B</Radio>
          <Radio value={3}>Option C</Radio>
          <Radio value={4}>Option D</Radio>
        </Radio.Group>
      </Flex>

      <Flex vertical gap="small">
        <Typography.Text strong>Vertical</Typography.Text>
        <Radio.Group
          value={verticalVal()}
          onChange={(e) => setVerticalVal(e.target.value)}
        >
          <Flex vertical gap="small">
            <Radio value={1}>Daily summary</Radio>
            <Radio value={2}>Weekly digest</Radio>
            <Radio value={3}>Monthly report</Radio>
            <Radio value={4}>
              More...
              <Show when={verticalVal() === 4}>
                <Input
                  size="small"
                  placeholder="Custom cadence"
                  value={otherText()}
                  onInput={(e) => setOtherText(e.currentTarget.value)}
                  style={{ width: "160px", "margin-inline-start": "8px" }}
                />
              </Show>
            </Radio>
          </Flex>
        </Radio.Group>
      </Flex>
    </Flex>
  );
}`,
      render: () => {
        const [horizontalVal, setHorizontalVal] = createSignal<RadioValueType>(1);
        const [verticalVal, setVerticalVal] = createSignal<RadioValueType>(1);
        const [otherText, setOtherText] = createSignal("");
        return (
          <Flex vertical gap="large">
            <Flex vertical gap="small">
              <Typography.Text strong>{t("水平排列", "Horizontal")}</Typography.Text>
              <Radio.Group
                value={horizontalVal()}
                onChange={(e) => setHorizontalVal(e.target.value)}
              >
                <Radio value={1}>{t("选项 A", "Option A")}</Radio>
                <Radio value={2}>{t("选项 B", "Option B")}</Radio>
                <Radio value={3}>{t("选项 C", "Option C")}</Radio>
                <Radio value={4}>{t("选项 D", "Option D")}</Radio>
              </Radio.Group>
            </Flex>

            <Flex vertical gap="small">
              <Typography.Text strong>{t("垂直排列", "Vertical")}</Typography.Text>
              <Radio.Group value={verticalVal()} onChange={(e) => setVerticalVal(e.target.value)}>
                <Flex vertical gap="small">
                  <Radio value={1}>{t("每日摘要", "Daily summary")}</Radio>
                  <Radio value={2}>{t("每周汇总", "Weekly digest")}</Radio>
                  <Radio value={3}>{t("月度报告", "Monthly report")}</Radio>
                  <Radio value={4}>
                    {t("其他...", "More...")}
                    <Show when={verticalVal() === 4}>
                      <Input
                        size="small"
                        placeholder={t("自定义频率", "Custom cadence")}
                        value={otherText()}
                        onInput={(e) => setOtherText(e.currentTarget.value)}
                        style={{ width: "160px", "margin-inline-start": "8px" }}
                      />
                    </Show>
                  </Radio>
                </Flex>
              </Radio.Group>
            </Flex>
          </Flex>
        );
      },
    },
    {
      id: "radiobutton",
      title: { zh: "按钮样式（描边与填充）", en: "Radio.Button Styles" },
      description: {
        zh: "通过 buttonStyle 属性切换 outline（默认描边）和 solid（实心填色）两种按钮风格。",
        en: "Switch Radio.Button appearance between outline (default) and solid filled styles via buttonStyle.",
      },
      code: `import { createSignal } from "solid-js";
import { Flex, Radio, Typography, type RadioValueType } from "@s-design/sui";

export default function RadioButtonStyleDemo() {
  const [city, setCity] = createSignal<RadioValueType>("a");

  return (
    <Flex vertical gap="middle">
      <Flex vertical gap="small">
        <Typography.Text type="secondary">outline (default)</Typography.Text>
        <Radio.Group
          buttonStyle="outline"
          value={city()}
          onChange={(e) => setCity(e.target.value)}
        >
          <Radio.Button value="a">Hangzhou</Radio.Button>
          <Radio.Button value="b">Shanghai</Radio.Button>
          <Radio.Button value="c" disabled>
            Beijing
          </Radio.Button>
          <Radio.Button value="d">Chengdu</Radio.Button>
        </Radio.Group>
      </Flex>
      <Flex vertical gap="small">
        <Typography.Text type="secondary">solid</Typography.Text>
        <Radio.Group
          buttonStyle="solid"
          value={city()}
          onChange={(e) => setCity(e.target.value)}
        >
          <Radio.Button value="a">Hangzhou</Radio.Button>
          <Radio.Button value="b">Shanghai</Radio.Button>
          <Radio.Button value="c" disabled>
            Beijing
          </Radio.Button>
          <Radio.Button value="d">Chengdu</Radio.Button>
        </Radio.Group>
      </Flex>
    </Flex>
  );
}`,
      render: () => {
        const [city, setCity] = createSignal<RadioValueType>("a");
        return (
          <Flex vertical gap="middle">
            <Flex vertical gap="small">
              <Typography.Text type="secondary">outline (default)</Typography.Text>
              <Radio.Group
                buttonStyle="outline"
                value={city()}
                onChange={(e) => setCity(e.target.value)}
              >
                <Radio.Button value="a">{t("杭州", "Hangzhou")}</Radio.Button>
                <Radio.Button value="b">{t("上海", "Shanghai")}</Radio.Button>
                <Radio.Button value="c" disabled>
                  {t("北京", "Beijing")}
                </Radio.Button>
                <Radio.Button value="d">{t("成都", "Chengdu")}</Radio.Button>
              </Radio.Group>
            </Flex>
            <Flex vertical gap="small">
              <Typography.Text type="secondary">solid</Typography.Text>
              <Radio.Group
                buttonStyle="solid"
                value={city()}
                onChange={(e) => setCity(e.target.value)}
              >
                <Radio.Button value="a">{t("杭州", "Hangzhou")}</Radio.Button>
                <Radio.Button value="b">{t("上海", "Shanghai")}</Radio.Button>
                <Radio.Button value="c" disabled>
                  {t("北京", "Beijing")}
                </Radio.Button>
                <Radio.Button value="d">{t("成都", "Chengdu")}</Radio.Button>
              </Radio.Group>
            </Flex>
          </Flex>
        );
      },
    },
    {
      id: "size",
      title: { zh: "三种尺寸", en: "Sizes" },
      description: {
        zh: "Radio.Group 支持 large、middle（默认）、small 三种尺寸，自动透传给内部的 Radio.Button。",
        en: "Radio.Group supports large, middle (default), and small sizes for Radio.Button groups.",
      },
      code: `import { Flex, Radio } from "@s-design/sui";

export default function RadioSizeDemo() {
  return (
    <Flex vertical gap="middle">
      <Radio.Group defaultValue="a" size="large">
        <Radio.Button value="a">Hangzhou</Radio.Button>
        <Radio.Button value="b">Shanghai</Radio.Button>
        <Radio.Button value="c">Beijing</Radio.Button>
        <Radio.Button value="d">Chengdu</Radio.Button>
      </Radio.Group>
      <Radio.Group defaultValue="a" size="middle">
        <Radio.Button value="a">Hangzhou</Radio.Button>
        <Radio.Button value="b">Shanghai</Radio.Button>
        <Radio.Button value="c">Beijing</Radio.Button>
        <Radio.Button value="d">Chengdu</Radio.Button>
      </Radio.Group>
      <Radio.Group defaultValue="a" size="small">
        <Radio.Button value="a">Hangzhou</Radio.Button>
        <Radio.Button value="b">Shanghai</Radio.Button>
        <Radio.Button value="c">Beijing</Radio.Button>
        <Radio.Button value="d">Chengdu</Radio.Button>
      </Radio.Group>
    </Flex>
  );
}`,
      render: () => (
        <Flex vertical gap="middle">
          <Radio.Group defaultValue="a" size="large">
            <Radio.Button value="a">{t("杭州", "Hangzhou")}</Radio.Button>
            <Radio.Button value="b">{t("上海", "Shanghai")}</Radio.Button>
            <Radio.Button value="c">{t("北京", "Beijing")}</Radio.Button>
            <Radio.Button value="d">{t("成都", "Chengdu")}</Radio.Button>
          </Radio.Group>
          <Radio.Group defaultValue="a" size="middle">
            <Radio.Button value="a">{t("杭州", "Hangzhou")}</Radio.Button>
            <Radio.Button value="b">{t("上海", "Shanghai")}</Radio.Button>
            <Radio.Button value="c">{t("北京", "Beijing")}</Radio.Button>
            <Radio.Button value="d">{t("成都", "Chengdu")}</Radio.Button>
          </Radio.Group>
          <Radio.Group defaultValue="a" size="small">
            <Radio.Button value="a">{t("杭州", "Hangzhou")}</Radio.Button>
            <Radio.Button value="b">{t("上海", "Shanghai")}</Radio.Button>
            <Radio.Button value="c">{t("北京", "Beijing")}</Radio.Button>
            <Radio.Button value="d">{t("成都", "Chengdu")}</Radio.Button>
          </Radio.Group>
        </Flex>
      ),
    },
    {
      id: "radiogroup-options",
      title: { zh: "options 配置方式", en: "Options Config" },
      description: {
        zh: "通过 options 参数配合 optionType 渲染默认单选框或按钮单选框，并可为单项设置 disabled。",
        en: "Configure items declaratively with options and optionType, disabling individual entries as needed.",
      },
      code: `import { createSignal } from "solid-js";
import { Flex, Radio, Typography, type RadioOptionType, type RadioValueType } from "@s-design/sui";

const plainOptions = ["Apple", "Pear", "Orange"];

const optionsWithDisabled: RadioOptionType[] = [
  { label: "Apple", value: "Apple" },
  { label: "Pear", value: "Pear" },
  { label: "Orange", value: "Orange", disabled: true },
];

export default function RadioOptionsDemo() {
  const [value, setValue] = createSignal<RadioValueType>("Apple");

  return (
    <Flex vertical gap="middle">
      <Radio.Group
        options={plainOptions}
        value={value()}
        onChange={(e) => setValue(e.target.value)}
      />
      <Radio.Group
        options={optionsWithDisabled}
        defaultValue="Pear"
        optionType="button"
      />
      <Radio.Group
        options={optionsWithDisabled}
        defaultValue="Apple"
        optionType="button"
        buttonStyle="solid"
      />
      <Typography.Text type="secondary">Selected: {String(value())}</Typography.Text>
    </Flex>
  );
}`,
      render: () => {
        const plainOptions = ["Apple", "Pear", "Orange"];
        const optionsWithDisabled: RadioOptionType[] = [
          { label: t("苹果", "Apple"), value: "Apple" },
          { label: t("雪梨", "Pear"), value: "Pear" },
          { label: t("橙子", "Orange"), value: "Orange", disabled: true },
        ];
        const [value, setValue] = createSignal<RadioValueType>("Apple");
        return (
          <Flex vertical gap="middle">
            <Radio.Group
              options={plainOptions}
              value={value()}
              onChange={(e) => setValue(e.target.value)}
            />
            <Radio.Group options={optionsWithDisabled} defaultValue="Pear" optionType="button" />
            <Radio.Group
              options={optionsWithDisabled}
              defaultValue="Apple"
              optionType="button"
              buttonStyle="solid"
            />
            <Typography.Text type="secondary">
              {t("当前选中：", "Selected: ")}
              {String(value())}
            </Typography.Text>
          </Flex>
        );
      },
    },
    {
      id: "radiogroup-block",
      title: { zh: "等宽 Block 按钮组", en: "Block Group" },
      description: {
        zh: "设置 block 属性后，按钮单选组将铺满父容器宽度并均分每一项。",
        en: "Set block to stretch button-style Radio.Group items evenly across the full container width.",
      },
      code: `import { Flex, Radio, type RadioOptionType } from "@s-design/sui";

const options: RadioOptionType[] = [
  { label: "Apple", value: "Apple" },
  { label: "Pear", value: "Pear" },
  { label: "Orange", value: "Orange" },
];

export default function RadioBlockDemo() {
  return (
    <Flex vertical gap="middle">
      <Radio.Group block options={options} defaultValue="Apple" optionType="button" />
      <Radio.Group
        block
        options={options}
        defaultValue="Pear"
        optionType="button"
        buttonStyle="solid"
      />
    </Flex>
  );
}`,
      render: () => {
        const options: RadioOptionType[] = [
          { label: t("苹果", "Apple"), value: "Apple" },
          { label: t("雪梨", "Pear"), value: "Pear" },
          { label: t("橙子", "Orange"), value: "Orange" },
        ];
        return (
          <Flex vertical gap="middle">
            <Radio.Group block options={options} defaultValue="Apple" optionType="button" />
            <Radio.Group
              block
              options={options}
              defaultValue="Pear"
              optionType="button"
              buttonStyle="solid"
            />
          </Flex>
        );
      },
    },
    {
      id: "radiogroup-more",
      title: { zh: "垂直 Radio.Group", en: "Vertical Radio.Group" },
      description: {
        zh: '通过 vertical 或 orientation="vertical" 设置单选框组垂直排列。',
        en: 'Stack radio options vertically with vertical or orientation="vertical".',
      },
      code: `import { Radio } from "@s-design/sui";

export default function RadioVerticalDemo() {
  return (
    <Radio.Group
      vertical
      defaultValue={1}
      options={[
        { value: 1, label: "Option A" },
        { value: 2, label: "Option B" },
        { value: 3, label: "Option C" },
      ]}
    />
  );
}`,
      render: () => (
        <Radio.Group
          vertical
          defaultValue={1}
          options={[
            { value: 1, label: t("选项 A", "Option A") },
            { value: 2, label: t("选项 B", "Option B") },
            { value: 3, label: t("选项 C", "Option C") },
          ]}
        />
      ),
    },
    {
      id: "radiogroup-with-name",
      title: { zh: "单选组合 - 配合 name 使用", en: "Radio.Group with name" },
      description: {
        zh: "可以为 Radio.Group 配置 name 参数，为组合内的 input 元素赋予相同的 name 属性。",
        en: "Set name on Radio.Group so every inner radio input shares the same native name attribute.",
      },
      code: `import { Radio } from "@s-design/sui";

export default function RadioNameDemo() {
  return (
    <Radio.Group
      name="radiogroup"
      defaultValue={1}
      options={[
        { value: 1, label: "A" },
        { value: 2, label: "B" },
        { value: 3, label: "C" },
        { value: 4, label: "D" },
      ]}
    />
  );
}`,
      render: () => (
        <Radio.Group
          name="radiogroup"
          defaultValue={1}
          options={[
            { value: 1, label: "A" },
            { value: 2, label: "B" },
            { value: 3, label: "C" },
            { value: 4, label: "D" },
          ]}
        />
      ),
    },
    {
      id: "radiobutton-solid",
      title: { zh: "填底的按钮样式", en: "Solid Radio Button" },
      description: {
        zh: "实色填底的单选按钮样式。",
        en: "Solid filled style for Radio.Button.",
      },
      code: `import { Flex, Radio } from "@s-design/sui";

export default function RadioSolidDemo() {
  return (
    <Flex vertical gap="small">
      <Radio.Group defaultValue="a" buttonStyle="solid" optionType="button">
        <Radio.Button value="a">Hangzhou</Radio.Button>
        <Radio.Button value="b">Shanghai</Radio.Button>
        <Radio.Button value="c">Beijing</Radio.Button>
      </Radio.Group>
    </Flex>
  );
}`,
      render: () => (
        <Flex vertical gap="small">
          <Radio.Group defaultValue="a" buttonStyle="solid" optionType="button">
            <Radio.Button value="a">{t("杭州", "Hangzhou")}</Radio.Button>
            <Radio.Button value="b">{t("上海", "Shanghai")}</Radio.Button>
            <Radio.Button value="c">{t("北京", "Beijing")}</Radio.Button>
          </Radio.Group>
        </Flex>
      ),
    },
  ],
  props: [
    {
      name: "checked",
      description: { zh: "指定当前是否选中（受控）", en: "Whether the radio is checked" },
      type: "boolean",
      default: "-",
    },
    {
      name: "defaultChecked",
      description: { zh: "初始是否选中", en: "Initial checked state" },
      type: "boolean",
      default: "false",
    },
    {
      name: "disabled",
      description: { zh: "禁用单选框", en: "Disable interaction" },
      type: "boolean",
      default: "false",
    },
    {
      name: "id",
      description: { zh: "原生 input 元素 id", en: "Native input id attribute" },
      type: "string",
      default: "-",
    },
    {
      name: "name",
      description: { zh: "原生 input 的 name 属性", en: "Native input name attribute" },
      type: "string",
      default: "-",
    },
    {
      name: "value",
      description: {
        zh: "在 Radio.Group 内用于与当前值比较",
        en: "Value compared against Radio.Group value",
      },
      type: "RadioValueType",
      default: "-",
    },
    {
      name: "onChange",
      description: {
        zh: "选中状态变化时触发",
        en: "Callback invoked when selected",
      },
      type: "(e: { target: { checked: boolean; value?: RadioValueType }; nativeEvent: Event }) => void",
      default: "-",
    },
    {
      name: "classes",
      description: { zh: "语义化插槽类名映射", en: "Semantic slot class names" },
      type: 'Partial<Record<"root" | "icon" | "label", string>>',
      default: "-",
    },
    {
      name: "styles",
      description: { zh: "语义化插槽内联样式映射", en: "Semantic slot inline styles" },
      type: 'Partial<Record<"root" | "icon" | "label", JSX.CSSProperties>>',
      default: "-",
    },
    {
      name: "class",
      description: { zh: "根元素自定义类名", en: "Additional class name on root label" },
      type: "string",
      default: "-",
    },
    {
      name: "style",
      description: { zh: "根元素自定义样式", en: "Additional inline style on root label" },
      type: "JSX.CSSProperties",
      default: "-",
    },
    {
      name: "children",
      description: { zh: "选项标签内容", en: "Radio label content" },
      type: "JSX.Element",
      default: "-",
    },
  ],
  extraTables: [
    {
      id: "radio-group",
      title: { zh: "Radio.Group", en: "Radio.Group" },
      description: {
        zh: "单选框组容器属性，仅支持 root 语义化插槽。Radio.Button 复用 RadioProps 但同样仅应用 root 插槽。",
        en: "Group container props (root slot only). Radio.Button shares RadioProps and applies only the root slot.",
      },
      props: [
        {
          name: "block",
          description: {
            zh: "将按钮单选组宽度调整为撑满父容器",
            en: "Expand Radio.Button group to fill container width evenly",
          },
          type: "boolean",
          default: "false",
        },
        {
          name: "buttonStyle",
          description: {
            zh: "Radio.Button 的风格样式",
            en: "Visual style for Radio.Button items",
          },
          type: '"outline" | "solid"',
          default: '"outline"',
        },
        {
          name: "defaultValue",
          description: { zh: "默认选中的值", en: "Initial selected value" },
          type: "RadioValueType",
          default: "-",
        },
        {
          name: "disabled",
          description: { zh: "禁用整组单选框", en: "Disable all options in the group" },
          type: "boolean",
          default: "false",
        },
        {
          name: "name",
          description: {
            zh: "透传给组内 input 的 name，缺省自动生成唯一名称",
            en: "Name forwarded to child inputs; auto-generated if omitted",
          },
          type: "string",
          default: "auto",
        },
        {
          name: "options",
          description: {
            zh: "配置可选项；非空时优先于 children 渲染",
            en: "Option items; overrides children when non-empty",
          },
          type: "Array<RadioOptionType | string | number>",
          default: "-",
        },
        {
          name: "optionType",
          description: {
            zh: "使用 options 时渲染的控件类型",
            en: "Control type rendered for options",
          },
          type: '"default" | "button"',
          default: '"default"',
        },
        {
          name: "size",
          description: {
            zh: "尺寸，仅对按钮样式生效",
            en: "Control size (applies to button style)",
          },
          type: '"small" | "middle" | "large"',
          default: '"middle"',
        },
        {
          name: "value",
          description: { zh: "当前选中的值（受控）", en: "Controlled selected value" },
          type: "RadioValueType",
          default: "-",
        },
        {
          name: "onChange",
          description: {
            zh: "选项变化时的回调函数",
            en: "Callback invoked when the selected value changes",
          },
          type: "(e: { target: { value: RadioValueType }; nativeEvent?: Event }) => void",
          default: "-",
        },
        {
          name: "classes",
          description: { zh: "语义化插槽类名映射", en: "Semantic slot class names" },
          type: 'Partial<Record<"root", string>>',
          default: "-",
        },
        {
          name: "styles",
          description: { zh: "语义化插槽内联样式映射", en: "Semantic slot inline styles" },
          type: 'Partial<Record<"root", JSX.CSSProperties>>',
          default: "-",
        },
        {
          name: "class",
          description: { zh: "根容器自定义类名", en: "Additional class name on root container" },
          type: "string",
          default: "-",
        },
        {
          name: "style",
          description: { zh: "根容器自定义样式", en: "Additional inline style on root container" },
          type: "JSX.CSSProperties",
          default: "-",
        },
        {
          name: "children",
          description: {
            zh: "自定义子元素（Radio / Radio.Button / 布局容器）",
            en: "Custom child Radio or Radio.Button elements",
          },
          type: "JSX.Element",
          default: "-",
        },
      ],
    },
    {
      id: "radio-option-type",
      title: { zh: "RadioOptionType", en: "RadioOptionType" },
      description: {
        zh: "Radio.Group options 数组的对象项类型定义。",
        en: "Object item shape accepted by Radio.Group options.",
      },
      props: [
        {
          name: "label",
          description: { zh: "选项显示文本或节点", en: "Displayed label content" },
          type: "JSX.Element",
          default: "-",
        },
        {
          name: "value",
          description: {
            zh: "选项值（string | number | boolean）",
            en: "Option value (string | number | boolean)",
          },
          type: "RadioValueType",
          default: "-",
        },
        {
          name: "disabled",
          description: { zh: "是否单独禁用此选项", en: "Disable this individual option" },
          type: "boolean",
          default: "false",
        },
      ],
    },
  ],
  semanticSlots: [
    {
      slot: "root",
      description: {
        zh: "外层 label 节点（Radio.Group 上为 div 容器，Radio.Button 上为按钮 label）",
        en: "Outer label element (div on Radio.Group, button label on Radio.Button)",
      },
    },
    {
      slot: "icon",
      description: {
        zh: "圆形单选指示器节点（.s-radio-inner，仅 Radio 生效）",
        en: "Circular indicator dot element (.s-radio-inner; Radio only)",
      },
    },
    {
      slot: "label",
      description: {
        zh: "右侧文本标签节点（.s-radio-label，仅 Radio 生效）",
        en: "Label text wrapper (.s-radio-label; Radio only)",
      },
    },
    {
      slot: "item",
      description: {
        zh: "Radio.Group 中每个选项的外层元素。",
        en: "Wrapper element for each option item in Radio.Group.",
      },
    },
    {
      slot: "itemIcon",
      description: {
        zh: "Radio.Group 中每个选项的圆形指示器节点。",
        en: "Circular indicator element for each option in Radio.Group.",
      },
    },
    {
      slot: "itemLabel",
      description: {
        zh: "Radio.Group 中每个选项的文本标签容器。",
        en: "Label text container for each option in Radio.Group.",
      },
    },
  ],
  designTokens: [
    {
      name: "--s-primary",
      description: {
        zh: "选中态主色（圆环填充与按钮高亮）",
        en: "Active primary color for checked radio and buttons",
      },
      type: "color",
      default: "#1677ff / #1668dc",
    },
    {
      name: "--s-primary-hover",
      description: {
        zh: "solid 按钮选中悬浮背景色",
        en: "Hover color for checked solid Radio.Button",
      },
      type: "color",
      default: "#4096ff / #3c89e8",
    },
    {
      name: "--s-primary-border",
      description: { zh: "键盘聚焦轮廓颜色", en: "Focus-visible outline color" },
      type: "color",
      default: "#91caff / #15325b",
    },
    {
      name: "--s-color-bg-container",
      description: { zh: "默认背景色", en: "Default surface background" },
      type: "color",
      default: "#ffffff / #141414",
    },
    {
      name: "--s-color-bg-disabled",
      description: { zh: "禁用态背景色", en: "Disabled background color" },
      type: "color",
      default: "rgba(0,0,0,0.04) / rgba(255,255,255,0.08)",
    },
    {
      name: "--s-color-border",
      description: { zh: "边框色", en: "Border color" },
      type: "color",
      default: "#d9d9d9 / #424242",
    },
    {
      name: "--s-control-height",
      description: { zh: "默认按钮单选框高度", en: "Default Radio.Button height" },
      type: "length",
      default: "32px",
    },
    {
      name: "--s-control-height-sm",
      description: { zh: "小号按钮单选框高度", en: "Small Radio.Button height" },
      type: "length",
      default: "24px",
    },
    {
      name: "--s-control-height-lg",
      description: { zh: "大号按钮单选框高度", en: "Large Radio.Button height" },
      type: "length",
      default: "40px",
    },
  ],
  faq: [
    {
      question: {
        zh: "Radio.Group 有 direction 或 orientation 属性来设置垂直布局吗？",
        en: "Does Radio.Group have a direction or orientation prop?",
      },
      answer: {
        zh: '目前没有。需要垂直排列时，请在 Radio.Group 内部使用 <Flex vertical gap="small"> 包裹各个 Radio 即可，上下文依然会自动传递。',
        en: 'Not currently. Wrap child Radio items inside <Flex vertical gap="small"> within Radio.Group; group context propagates automatically.',
      },
    },
    {
      question: {
        zh: "Radio.Button 是否支持 icon 和 label 语义化插槽？",
        en: "Does Radio.Button apply icon and label semantic slots?",
      },
      answer: {
        zh: "不支持。Radio.Button 仅将 classes.root 和 styles.root 应用到外层 label 按钮元素。",
        en: "No. Radio.Button only applies classes.root and styles.root to its outer label wrapper.",
      },
    },
  ],
};
