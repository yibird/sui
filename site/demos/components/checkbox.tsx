import { createMemo, createSignal } from "solid-js";
import {
  Button,
  Checkbox,
  Col,
  Divider,
  Flex,
  Row,
  Space,
  Typography,
  type CheckboxChangeEvent,
  type CheckboxOptionType,
  type CheckboxValueType,
} from "@s-design/sui";
import { t } from "../../state";
import type { ComponentDoc } from "../types";

export const checkboxDoc: ComponentDoc = {
  name: "Checkbox",
  slug: "checkbox",
  category: "data-entry",
  importName: "Checkbox",
  subComponents: ["Checkbox.Group"],
  title: { zh: "多选框", en: "Checkbox" },
  description: {
    zh: "在一组可选项中进行多项选择，或用于切换单个状态。",
    en: "Used to select multiple values from a set of options or toggle a single boolean state.",
  },
  whenToUse: {
    zh: [
      "在一组可选项中进行多项选择时使用。",
      "单独使用可表示两种状态之间的切换，常用于同意协议、记住密码等场景；与 Switch 的区别在于勾选框常需配合表单提交生效。",
      "配合 indeterminate 属性可实现列表的全选与半选联动效果。",
    ],
    en: [
      "Used for selecting multiple values from several options.",
      "Standalone Checkbox toggles between two states (e.g. accepting terms) and typically takes effect upon form submission.",
      "Pair with the indeterminate prop to implement check-all and partial-selection workflows.",
    ],
  },
  howToUse: {
    description: {
      zh: "通过 options 配置或嵌套子元素使用 Checkbox.Group 管理一组选项。",
      en: "Import Checkbox and manage multiple selections with Checkbox.Group via options or nested children.",
    },
    code: `import { Checkbox } from "@s-design/sui";

export default function App() {
  return (
    <Checkbox.Group
      options={["Apple", "Pear", "Orange"]}
      defaultValue={["Apple"]}
      onChange={(values) => {
        // Handle updated CheckboxValueType[]
        void values;
      }}
    />
  );
}`,
  },
  demos: [
    {
      id: "basic",
      title: { zh: "基本用法", en: "Basic" },
      description: {
        zh: "最简单的多选框用法，点击切换勾选状态并触发 onChange 回调。",
        en: "The simplest usage of Checkbox. Clicking toggles the checked state and fires onChange.",
      },
      code: `import { createSignal } from "solid-js";
import { Checkbox, Flex, Typography, type CheckboxChangeEvent } from "@s-design/sui";

export default function BasicCheckboxDemo() {
  const [status, setStatus] = createSignal("unchecked");

  const handleChange = (e: CheckboxChangeEvent) => {
    setStatus(e.target.checked ? "checked" : "unchecked");
  };

  return (
    <Flex align="center" gap="middle">
      <Checkbox onChange={handleChange}>Checkbox</Checkbox>
      <Typography.Text type="secondary">State: {status()}</Typography.Text>
    </Flex>
  );
}`,
      render: () => {
        const [checked, setChecked] = createSignal(false);
        const handleChange = (e: CheckboxChangeEvent) => {
          setChecked(e.target.checked);
        };
        return (
          <Flex align="center" gap="middle" wrap>
            <Checkbox onChange={handleChange}>{t("多选框", "Checkbox")}</Checkbox>
            <Typography.Text type="secondary">
              {t("当前状态：", "State: ")}
              {checked() ? t("已选中", "checked") : t("未选中", "unchecked")}
            </Typography.Text>
          </Flex>
        );
      },
    },
    {
      id: "disabled",
      title: { zh: "不可用", en: "Disabled" },
      description: {
        zh: "设置 disabled 属性禁用多选框，覆盖未选中、已选中和半选三种状态。",
        en: "Set disabled to prevent interaction across unchecked, checked, and indeterminate states.",
      },
      code: `import { Checkbox, Space } from "@s-design/sui";

export default function DisabledCheckboxDemo() {
  return (
    <Space size="middle" wrap>
      <Checkbox defaultChecked={false} disabled>
        Unchecked
      </Checkbox>
      <Checkbox defaultChecked disabled>
        Checked
      </Checkbox>
      <Checkbox indeterminate disabled>
        Indeterminate
      </Checkbox>
    </Space>
  );
}`,
      render: () => (
        <Space size="middle" wrap>
          <Checkbox defaultChecked={false} disabled>
            {t("未选中禁用", "Unchecked")}
          </Checkbox>
          <Checkbox defaultChecked disabled>
            {t("已选中禁用", "Checked")}
          </Checkbox>
          <Checkbox indeterminate disabled>
            {t("半选禁用", "Indeterminate")}
          </Checkbox>
        </Space>
      ),
    },
    {
      id: "controller",
      title: { zh: "受控的 Checkbox", en: "Controlled Checkbox" },
      description: {
        zh: "通过 checked 与 disabled 信号配合外部按钮联动控制多选框。",
        en: "Drive checked and disabled states externally using Solid signals and action buttons.",
      },
      code: `import { createSignal } from "solid-js";
import { Button, Checkbox, Flex, Space, type CheckboxChangeEvent } from "@s-design/sui";

export default function ControlledCheckboxDemo() {
  const [checked, setChecked] = createSignal(true);
  const [disabled, setDisabled] = createSignal(false);

  const label = () => \`\${checked() ? "Checked" : "Unchecked"} - \${disabled() ? "Disabled" : "Enabled"}\`;

  return (
    <Flex vertical gap="middle">
      <Checkbox
        checked={checked()}
        disabled={disabled()}
        onChange={(e: CheckboxChangeEvent) => setChecked(e.target.checked)}
      >
        {label()}
      </Checkbox>
      <Space size="small">
        <Button type="primary" size="small" onClick={() => setChecked((prev) => !prev)}>
          {checked() ? "Uncheck" : "Check"}
        </Button>
        <Button size="small" onClick={() => setDisabled((prev) => !prev)}>
          {disabled() ? "Enable" : "Disable"}
        </Button>
      </Space>
    </Flex>
  );
}`,
      render: () => {
        const [checked, setChecked] = createSignal(true);
        const [disabled, setDisabled] = createSignal(false);
        const label = () =>
          `${checked() ? t("已选中", "Checked") : t("未选中", "Unchecked")} - ${disabled() ? t("已禁用", "Disabled") : t("可用", "Enabled")}`;
        return (
          <Flex vertical gap="middle">
            <Checkbox
              checked={checked()}
              disabled={disabled()}
              onChange={(e) => setChecked(e.target.checked)}
            >
              {label()}
            </Checkbox>
            <Space size="small">
              <Button type="primary" size="small" onClick={() => setChecked((prev) => !prev)}>
                {checked() ? t("取消勾选", "Uncheck") : t("勾选", "Check")}
              </Button>
              <Button size="small" onClick={() => setDisabled((prev) => !prev)}>
                {disabled() ? t("启用", "Enable") : t("禁用", "Disable")}
              </Button>
            </Space>
          </Flex>
        );
      },
    },
    {
      id: "group",
      title: { zh: "多选框组", en: "Checkbox.Group" },
      description: {
        zh: "通过 options 数组快速生成选项组，支持字符串/数字数组及对象配置（可单独禁用某项）或整组禁用。",
        en: "Generate option groups from primitive arrays or CheckboxOptionType objects with per-item or group-level disabled support.",
      },
      code: `import { createSignal } from "solid-js";
import { Checkbox, Flex, Typography, type CheckboxOptionType, type CheckboxValueType } from "@s-design/sui";

const plainOptions = ["Apple", "Pear", "Orange"];

const objectOptions: CheckboxOptionType[] = [
  { label: "Apple", value: "Apple" },
  { label: "Pear", value: "Pear" },
  { label: "Orange (disabled)", value: "Orange", disabled: true },
];

export default function CheckboxGroupDemo() {
  const [selected, setSelected] = createSignal<CheckboxValueType[]>(["Apple"]);

  return (
    <Flex vertical gap="middle">
      <Checkbox.Group
        options={plainOptions}
        value={selected()}
        onChange={setSelected}
      />
      <Checkbox.Group
        options={objectOptions}
        defaultValue={["Pear"]}
      />
      <Checkbox.Group
        options={plainOptions}
        defaultValue={["Apple", "Orange"]}
        disabled
      />
      <Typography.Text type="secondary">
        Selected: {selected().join(", ") || "none"}
      </Typography.Text>
    </Flex>
  );
}`,
      render: () => {
        const plainOptions = ["Apple", "Pear", "Orange"];
        const objectOptions: CheckboxOptionType[] = [
          { label: t("苹果", "Apple"), value: "Apple" },
          { label: t("雪梨", "Pear"), value: "Pear" },
          { label: t("橙子（禁用）", "Orange (disabled)"), value: "Orange", disabled: true },
        ];
        const [selected, setSelected] = createSignal<CheckboxValueType[]>(["Apple"]);
        return (
          <Flex vertical gap="middle">
            <Checkbox.Group options={plainOptions} value={selected()} onChange={setSelected} />
            <Checkbox.Group options={objectOptions} defaultValue={["Pear"]} />
            <Checkbox.Group options={plainOptions} defaultValue={["Apple", "Orange"]} disabled />
            <Typography.Text type="secondary">
              {t("已选：", "Selected: ")}
              {selected().join(", ") || t("无", "none")}
            </Typography.Text>
          </Flex>
        );
      },
    },
    {
      id: "check-all",
      title: { zh: "全选与半选", en: "Check All" },
      description: {
        zh: "配合 indeterminate 属性与派生信号实现全选、半选及全部取消联动。",
        en: "Combine indeterminate with derived memos to coordinate select-all, partial, and empty states.",
      },
      code: `import { createMemo, createSignal } from "solid-js";
import { Checkbox, Divider, Flex, Typography, type CheckboxChangeEvent, type CheckboxValueType } from "@s-design/sui";

const plainOptions = ["Apple", "Pear", "Orange", "Grape"];

export default function CheckAllDemo() {
  const [checkedList, setCheckedList] = createSignal<CheckboxValueType[]>(["Apple", "Orange"]);

  const checkAll = createMemo(() => checkedList().length === plainOptions.length);
  const indeterminate = createMemo(
    () => checkedList().length > 0 && checkedList().length < plainOptions.length
  );

  const onCheckAllChange = (e: CheckboxChangeEvent) => {
    setCheckedList(e.target.checked ? [...plainOptions] : []);
  };

  return (
    <Flex vertical gap="small">
      <Flex align="center" justify="space-between">
        <Checkbox
          indeterminate={indeterminate()}
          checked={checkAll()}
          onChange={onCheckAllChange}
        >
          Check all
        </Checkbox>
        <Typography.Text type="secondary">
          {checkedList().length} / {plainOptions.length}
        </Typography.Text>
      </Flex>
      <Divider style={{ margin: "4px 0" }} />
      <Checkbox.Group
        options={plainOptions}
        value={checkedList()}
        onChange={setCheckedList}
      />
    </Flex>
  );
}`,
      render: () => {
        const plainOptions = ["Apple", "Pear", "Orange", "Grape"];
        const [checkedList, setCheckedList] = createSignal<CheckboxValueType[]>([
          "Apple",
          "Orange",
        ]);
        const checkAll = createMemo(() => checkedList().length === plainOptions.length);
        const indeterminate = createMemo(
          () => checkedList().length > 0 && checkedList().length < plainOptions.length
        );
        const onCheckAllChange = (e: CheckboxChangeEvent) => {
          setCheckedList(e.target.checked ? [...plainOptions] : []);
        };
        return (
          <Flex vertical gap="small">
            <Flex align="center" justify="space-between">
              <Checkbox
                indeterminate={indeterminate()}
                checked={checkAll()}
                onChange={onCheckAllChange}
              >
                {t("全选", "Check all")}
              </Checkbox>
              <Typography.Text type="secondary">
                {checkedList().length} / {plainOptions.length}
              </Typography.Text>
            </Flex>
            <Divider style={{ margin: "4px 0" }} />
            <Checkbox.Group
              options={plainOptions}
              value={checkedList()}
              onChange={setCheckedList}
            />
          </Flex>
        );
      },
    },
    {
      id: "layout",
      title: { zh: "布局（栅格）", en: "Use with Grid" },
      description: {
        zh: "在 Checkbox.Group 中内嵌 Row 与 Col，可灵活实现多列网格排版。",
        en: "Nest Row and Col inside Checkbox.Group to lay out checkboxes in a responsive grid.",
      },
      code: `import { createSignal } from "solid-js";
import { Checkbox, Col, Flex, Row, Typography, type CheckboxValueType } from "@s-design/sui";

export default function CheckboxGridDemo() {
  const [values, setValues] = createSignal<CheckboxValueType[]>(["A", "D"]);

  return (
    <Flex vertical gap="middle">
      <Checkbox.Group value={values()} onChange={setValues} style={{ width: "100%" }}>
        <Row gutter={[16, 12]}>
          <Col span={8}>
            <Checkbox value="A">Analytics</Checkbox>
          </Col>
          <Col span={8}>
            <Checkbox value="B">Billing</Checkbox>
          </Col>
          <Col span={8}>
            <Checkbox value="C">Catalog</Checkbox>
          </Col>
          <Col span={8}>
            <Checkbox value="D">Deployments</Checkbox>
          </Col>
          <Col span={8}>
            <Checkbox value="E">Logs</Checkbox>
          </Col>
          <Col span={8}>
            <Checkbox value="F" disabled>
              Audit (locked)
            </Checkbox>
          </Col>
        </Row>
      </Checkbox.Group>
      <Typography.Text type="secondary">
        Enabled modules: {values().join(", ") || "none"}
      </Typography.Text>
    </Flex>
  );
}`,
      render: () => {
        const [values, setValues] = createSignal<CheckboxValueType[]>(["A", "D"]);
        return (
          <Flex vertical gap="middle">
            <Checkbox.Group value={values()} onChange={setValues} style={{ width: "100%" }}>
              <Row gutter={[16, 12]}>
                <Col span={8}>
                  <Checkbox value="A">{t("数据分析", "Analytics")}</Checkbox>
                </Col>
                <Col span={8}>
                  <Checkbox value="B">{t("账单管理", "Billing")}</Checkbox>
                </Col>
                <Col span={8}>
                  <Checkbox value="C">{t("商品目录", "Catalog")}</Checkbox>
                </Col>
                <Col span={8}>
                  <Checkbox value="D">{t("部署流水线", "Deployments")}</Checkbox>
                </Col>
                <Col span={8}>
                  <Checkbox value="E">{t("运行日志", "Logs")}</Checkbox>
                </Col>
                <Col span={8}>
                  <Checkbox value="F" disabled>
                    {t("审计（锁定）", "Audit (locked)")}
                  </Checkbox>
                </Col>
              </Row>
            </Checkbox.Group>
            <Typography.Text type="secondary">
              {t("已启用模块：", "Enabled modules: ")}
              {values().join(", ") || t("无", "none")}
            </Typography.Text>
          </Flex>
        );
      },
    },
    {
      id: "style-class",
      title: { zh: "自定义语义化样式", en: "Custom Semantic DOM Styling" },
      description: {
        zh: "通过 classes / styles（对象或函数）定制 Checkbox 与 Checkbox.Group 语义插槽。",
        en: "Use object or function classes / styles to customize Checkbox and Checkbox.Group semantic slots.",
      },
      code: `import { Checkbox, Flex } from "@s-design/sui";

export default function CheckboxStyleClassDemo() {
  return (
    <Flex vertical gap="small">
      <Checkbox
        defaultChecked
        classes={{ root: "custom-cb-root", icon: "custom-cb-icon", label: "custom-cb-label" }}
        styles={{ label: { "font-weight": "600", color: "#1677ff" } }}
      >
        Semantic Checkbox
      </Checkbox>
      <Checkbox.Group
        options={["Apple", "Pear", "Orange"]}
        defaultValue={["Apple"]}
        classes={{ item: "custom-cb-item", itemLabel: "custom-cb-item-label" }}
        styles={({ props }) => ({
          root: { padding: "8px", border: "1px dashed #d9d9d9", "border-radius": "6px", opacity: props.disabled ? 0.5 : 1 },
        })}
      />
    </Flex>
  );
}`,
      render: () => (
        <Flex vertical gap="small">
          <Checkbox
            defaultChecked
            classes={{ root: "custom-cb-root", icon: "custom-cb-icon", label: "custom-cb-label" }}
            styles={{ label: { "font-weight": "600", color: "#1677ff" } }}
          >
            {t("语义化多选框", "Semantic Checkbox")}
          </Checkbox>
          <Checkbox.Group
            options={["Apple", "Pear", "Orange"]}
            defaultValue={["Apple"]}
            classes={{ item: "custom-cb-item", itemLabel: "custom-cb-item-label" }}
            styles={({ props }) => ({
              root: {
                padding: "8px",
                border: "1px dashed #d9d9d9",
                "border-radius": "6px",
                opacity: props.disabled ? 0.5 : 1,
              },
            })}
          />
        </Flex>
      ),
    },
  ],
  props: [
    {
      name: "autoFocus",
      description: { zh: "自动获取焦点", en: "Focus the checkbox input on mount" },
      type: "boolean",
      default: "false",
    },
    {
      name: "checked",
      description: { zh: "指定当前是否选中（受控）", en: "Whether the checkbox is checked" },
      type: "boolean",
      default: "-",
    },
    {
      name: "checkedValue",
      description: { zh: "选中时的自定义值", en: "Custom value when checked" },
      type: "CheckboxValueType",
      default: "true",
    },
    {
      name: "unCheckedValue",
      description: { zh: "非选中时的自定义值", en: "Custom value when unchecked" },
      type: "CheckboxValueType",
      default: "false",
    },
    {
      name: "defaultChecked",
      description: { zh: "初始是否选中", en: "Initial checked state" },
      type: "boolean",
      default: "false",
    },
    {
      name: "disabled",
      description: { zh: "禁用状态", en: "Disable interaction" },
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
      name: "indeterminate",
      description: {
        zh: '设置半选状态，仅影响视觉样式与 aria-checked="mixed"',
        en: 'Indeterminate visual state; sets aria-checked="mixed"',
      },
      type: "boolean",
      default: "false",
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
        zh: "在 Checkbox.Group 内用于标识选项值",
        en: "Option value used inside Checkbox.Group",
      },
      type: "CheckboxValueType",
      default: "-",
    },
    {
      name: "onChange",
      description: {
        zh: "选中状态变化时触发的回调函数",
        en: "Callback invoked when checked state changes",
      },
      type: "(e: CheckboxChangeEvent) => void",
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
      description: { zh: "选项标签内容", en: "Checkbox label content" },
      type: "JSX.Element",
      default: "-",
    },
  ],
  extraTables: [
    {
      id: "checkbox-group",
      title: { zh: "Checkbox.Group", en: "Checkbox.Group" },
      description: {
        zh: "多选框组容器属性，仅支持 root 语义化插槽。",
        en: "Group container props. Supports only the root semantic slot.",
      },
      props: [
        {
          name: "defaultValue",
          description: { zh: "默认选中的选项值列表", en: "Default selected values" },
          type: "CheckboxValueType[]",
          default: "[]",
        },
        {
          name: "disabled",
          description: { zh: "整组禁用", en: "Disable all checkboxes in the group" },
          type: "boolean",
          default: "false",
        },
        {
          name: "name",
          description: {
            zh: "透传给组内所有 input 的 name 属性",
            en: "Name attribute forwarded to all inputs in the group",
          },
          type: "string",
          default: "-",
        },
        {
          name: "options",
          description: {
            zh: "指定可选项；传入非空数组时优先于 children 渲染",
            en: "Option items; overrides children when non-empty",
          },
          type: "Array<CheckboxOptionType | string | number>",
          default: "-",
        },
        {
          name: "value",
          description: { zh: "指定选中的选项值列表（受控）", en: "Controlled selected values" },
          type: "CheckboxValueType[]",
          default: "-",
        },
        {
          name: "onChange",
          description: {
            zh: "选项变化时的回调函数",
            en: "Callback fired when selected values change",
          },
          type: "(checkedValues: CheckboxValueType[]) => void",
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
            zh: "自定义子元素布局（如 Row/Col + Checkbox）",
            en: "Custom children layout when options is omitted or empty",
          },
          type: "JSX.Element",
          default: "-",
        },
      ],
    },
    {
      id: "checkbox-option-type",
      title: { zh: "CheckboxOptionType", en: "CheckboxOptionType" },
      description: {
        zh: "Checkbox.Group options 数组的对象项类型定义。",
        en: "Object item shape accepted by Checkbox.Group options.",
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
            zh: "选项唯一值（string | number | boolean）",
            en: "Option value (string | number | boolean)",
          },
          type: "CheckboxValueType",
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
        zh: "多选框外层 label 元素（Checkbox.Group 上为外层 div 容器）",
        en: "Outer label wrapper (or div container on Checkbox.Group)",
      },
    },
    {
      slot: "icon",
      description: {
        zh: "勾选框视觉方块容器（.s-checkbox-inner）",
        en: "Checkbox indicator box element (.s-checkbox-inner)",
      },
    },
    {
      slot: "label",
      description: {
        zh: "勾选框右侧文本标签节点（.s-checkbox-label）",
        en: "Text label container beside the box (.s-checkbox-label)",
      },
    },
    {
      slot: "item",
      description: {
        zh: "Checkbox.Group 中每个选项的外层元素。",
        en: "Wrapper element for each option item in Checkbox.Group.",
      },
    },
    {
      slot: "itemIcon",
      description: {
        zh: "Checkbox.Group 中每个选项的勾选框视觉方块容器。",
        en: "Checkbox indicator box element for each option in Checkbox.Group.",
      },
    },
    {
      slot: "itemLabel",
      description: {
        zh: "Checkbox.Group 中每个选项的文本标签容器。",
        en: "Text label container for each option in Checkbox.Group.",
      },
    },
  ],
  designTokens: [
    {
      name: "--s-primary",
      description: {
        zh: "选中态填充色、悬浮边框与半选方块色",
        en: "Checked background, hover border, and indeterminate square color",
      },
      type: "color",
      default: "#1677ff / #1668dc",
    },
    {
      name: "--s-primary-hover",
      description: {
        zh: "选中态悬浮背景与边框色",
        en: "Hover background and border for checked state",
      },
      type: "color",
      default: "#4096ff / #3c89e8",
    },
    {
      name: "--s-primary-border",
      description: { zh: "键盘聚焦环颜色", en: "Focus-visible outline color" },
      type: "color",
      default: "#91caff / #15325b",
    },
    {
      name: "--s-color-bg-container",
      description: { zh: "未选中与半选框背景色", en: "Unchecked and indeterminate box background" },
      type: "color",
      default: "#ffffff / #141414",
    },
    {
      name: "--s-color-bg-disabled",
      description: { zh: "禁用态框背景色", en: "Disabled box background" },
      type: "color",
      default: "rgba(0,0,0,0.04) / rgba(255,255,255,0.08)",
    },
    {
      name: "--s-color-border",
      description: { zh: "默认与禁用边框色", en: "Default and disabled border color" },
      type: "color",
      default: "#d9d9d9 / #424242",
    },
    {
      name: "--s-color-text-disabled",
      description: { zh: "禁用态文字与图标色", en: "Disabled label and check mark color" },
      type: "color",
      default: "rgba(0,0,0,0.25) / rgba(255,255,255,0.25)",
    },
    {
      name: "--s-font-size",
      description: { zh: "标签字号", en: "Label font size" },
      type: "length",
      default: "14px",
    },
  ],
  faq: [
    {
      question: {
        zh: "indeterminate 会改变 Checkbox 的 checked 状态吗？",
        en: "Does indeterminate affect the checked state?",
      },
      answer: {
        zh: "不会。indeterminate 仅控制半选视觉样式并将 input 的 DOM 属性与 aria-checked 设为 mixed；实际的选中状态仍完全由 checked / defaultChecked 决定。",
        en: 'No. indeterminate only controls the partial-selection appearance and sets aria-checked="mixed". The actual boolean state is still governed by checked or defaultChecked.',
      },
    },
    {
      question: {
        zh: "如何在 Checkbox.Group 中同时使用 options 和自定义栅格？",
        en: "Can Checkbox.Group render both options and custom Row/Col children?",
      },
      answer: {
        zh: "当传入非空 options 数组时，Checkbox.Group 会优先渲染 options；若需要 Row/Col 栅格或多列布局，请省略 options 并在子节点中放置 Checkbox。",
        en: "A non-empty options array takes precedence over children. To use Row/Col grids or custom layout, omit options and nest Checkbox components directly.",
      },
    },
  ],
};
