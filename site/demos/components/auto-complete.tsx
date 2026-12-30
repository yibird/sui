import { createSignal } from "solid-js";
import {
  AutoComplete,
  Badge,
  Flex,
  Select,
  Space,
  Switch,
  Typography,
  type AutoCompleteOption,
} from "@s-design/sui";
import { SearchIcon, UserIcon } from "@icons";
import { t } from "../../state";
import type { ComponentDoc } from "../types";

export const autoCompleteDoc: ComponentDoc = {
  name: "AutoComplete",
  slug: "auto-complete",
  category: "data-entry",
  importName: "AutoComplete",
  title: { zh: "自动完成", en: "AutoComplete" },
  description: {
    zh: "输入框自动完成功能，在输入过程中实时提供建议列表，同时保留自由输入任意文本的能力。",
    en: "Input field with autocomplete suggestions that preserves the ability to enter free-form text.",
  },
  whenToUse: {
    zh: [
      "需要提供输入建议辅助补全，但允许用户输入不在候选列表中的值时。",
      "与 Select 不同，AutoComplete 的输入值本身就是组件值，适合邮箱后缀、搜索历史、命令联想。",
      "需要自定义下拉候选项布局或控制键盘 backfill 预览行为时。",
    ],
    en: [
      "When you want to suggest completions while still letting users type arbitrary values.",
      "Unlike Select, the input text itself is the value — ideal for email suffixes, search queries, and command hints.",
      "When custom dropdown option rendering or keyboard backfill preview is needed.",
    ],
  },
  demos: [
    {
      id: "basic",
      title: { zh: "基本使用", en: "Basic Usage" },
      description: {
        zh: "根据输入动态生成候选列表，并同步显示当前值与最近一次选中项。",
        en: "Dynamically populate suggestions as the user types and display both value and last selection.",
      },
      code: `import { createSignal } from "solid-js";
import { AutoComplete, Flex, Typography, type AutoCompleteOption } from "@s-design/sui";

export function BasicAutoCompleteDemo() {
  const [value, setValue] = createSignal("");
  const [selected, setSelected] = createSignal("None");
  const [options, setOptions] = createSignal<AutoCompleteOption[]>([]);

  const handleSearch = (text: string) => {
    setOptions(
      text
        ? [
            { value: text },
            { value: \`\${text} guide\` },
            { value: \`\${text} examples\` },
          ]
        : []
    );
  };

  return (
    <Flex vertical gap="small" style={{ "max-width": "320px" }}>
      <AutoComplete
        value={value()}
        options={options()}
        placeholder="Type to search suggestions"
        onSearch={handleSearch}
        onChange={(val) => setValue(val)}
        onSelect={(val) => setSelected(val)}
      />
      <Typography.Text type="secondary">
        Value: {value() || "(empty)"} | Selected: {selected()}
      </Typography.Text>
    </Flex>
  );
}`,
      render: () => {
        const [value, setValue] = createSignal("");
        const [selected, setSelected] = createSignal(t("暂无", "None"));
        const [options, setOptions] = createSignal<AutoCompleteOption[]>([]);

        const handleSearch = (text: string) => {
          setOptions(
            text
              ? [
                  { value: text },
                  { value: `${text} ${t("指南", "guide")}` },
                  { value: `${text} ${t("示例", "examples")}` },
                ]
              : []
          );
        };

        return (
          <Flex vertical gap="small" style={{ "max-width": "320px" }}>
            <AutoComplete
              value={value()}
              options={options()}
              placeholder={t("输入关键词查看联想", "Type to search suggestions")}
              onSearch={handleSearch}
              onChange={(val) => setValue(val)}
              onSelect={(val) => setSelected(val)}
            />
            <Typography.Text type="secondary">
              {t("当前值", "Value")}: {value() || t("(空)", "(empty)")} | {t("选中项", "Selected")}:{" "}
              {selected()}
            </Typography.Text>
          </Flex>
        );
      },
    },
    {
      id: "options",
      title: { zh: "动态邮箱域名建议", en: "Dynamic Email Suggestions" },
      description: {
        zh: "在 onSearch 中检测是否包含 @ 符号，动态拼接常见邮箱后缀供用户一键补全。",
        en: "Detect whether input contains @ in onSearch and generate common email domain completions.",
      },
      code: `import { createSignal } from "solid-js";
import { AutoComplete, type AutoCompleteOption } from "@s-design/sui";

const DOMAINS = ["gmail.com", "outlook.com", "qq.com", "163.com"];

export function EmailAutoCompleteDemo() {
  const [options, setOptions] = createSignal<AutoCompleteOption[]>([]);

  const handleSearch = (value: string) => {
    if (!value || value.includes("@")) {
      setOptions([]);
      return;
    }
    setOptions(
      DOMAINS.map((domain) => ({
        label: \`\${value}@\${domain}\`,
        value: \`\${value}@\${domain}\`,
      }))
    );
  };

  return (
    <AutoComplete
      style={{ width: "320px" }}
      options={options()}
      onSearch={handleSearch}
      placeholder="Enter your email address"
    />
  );
}`,
      render: () => {
        const domains = ["gmail.com", "outlook.com", "qq.com", "163.com"];
        const [options, setOptions] = createSignal<AutoCompleteOption[]>([]);

        const handleSearch = (value: string) => {
          if (!value || value.includes("@")) {
            setOptions([]);
            return;
          }
          setOptions(
            domains.map((domain) => ({
              label: `${value}@${domain}`,
              value: `${value}@${domain}`,
            }))
          );
        };

        return (
          <AutoComplete
            style={{ width: "320px" }}
            options={options()}
            onSearch={handleSearch}
            placeholder={t("请输入邮箱地址", "Enter your email address")}
          />
        );
      },
    },
    {
      id: "non-case-sensitive",
      title: { zh: "忽略大小写过滤", en: "Case-Insensitive filterOption" },
      description: {
        zh: "通过自定义 filterOption 实现忽略大小写的匹配逻辑，也可以切换为仅前缀匹配。",
        en: "Pass a custom filterOption predicate for case-insensitive matching or toggle strict prefix matching.",
      },
      code: `import { createSignal } from "solid-js";
import { AutoComplete, Flex, Space, Switch, Typography, type AutoCompleteOption } from "@s-design/sui";

const CITIES: AutoCompleteOption[] = [
  { value: "Hangzhou" },
  { value: "Shanghai" },
  { value: "Beijing" },
  { value: "Shenzhen" },
  { value: "Chengdu" },
  { value: "Singapore" },
];

export function FilterAutoCompleteDemo() {
  const [prefixOnly, setPrefixOnly] = createSignal(false);

  return (
    <Flex vertical gap="middle" style={{ "max-width": "320px" }}>
      <Space align="center">
        <Switch checked={prefixOnly()} onChange={setPrefixOnly} />
        <Typography.Text>{prefixOnly() ? "Prefix match" : "Contains match"}</Typography.Text>
      </Space>
      <AutoComplete
        options={CITIES}
        placeholder="Try typing sh or be"
        filterOption={(inputValue, option) => {
          const target = option.value.toUpperCase();
          const query = inputValue.toUpperCase();
          return prefixOnly() ? target.startsWith(query) : target.includes(query);
        }}
      />
    </Flex>
  );
}`,
      render: () => {
        const cities: AutoCompleteOption[] = [
          { value: "Hangzhou" },
          { value: "Shanghai" },
          { value: "Beijing" },
          { value: "Shenzhen" },
          { value: "Chengdu" },
          { value: "Singapore" },
        ];
        const [prefixOnly, setPrefixOnly] = createSignal(false);

        return (
          <Flex vertical gap="middle" style={{ "max-width": "320px" }}>
            <Space align="center">
              <Switch checked={prefixOnly()} onChange={setPrefixOnly} />
              <Typography.Text>
                {prefixOnly()
                  ? t("仅前缀匹配（忽略大小写）", "Prefix match (case-insensitive)")
                  : t("包含匹配（忽略大小写）", "Contains match (case-insensitive)")}
              </Typography.Text>
            </Space>
            <AutoComplete
              options={cities}
              placeholder={t("尝试输入 sh 或 be", "Try typing sh or be")}
              filterOption={(inputValue, option) => {
                const target = option.value.toUpperCase();
                const query = inputValue.toUpperCase();
                return prefixOnly() ? target.startsWith(query) : target.includes(query);
              }}
            />
          </Flex>
        );
      },
    },
    {
      id: "custom",
      title: { zh: "自定义选项渲染", en: "Custom Option Rendering" },
      description: {
        zh: "在选项的 label 属性中传入 JSX 元素，展示图标、描述和统计计数等富文本内容。",
        en: "Pass JSX elements to each option's label to render icons, descriptions, and result counts.",
      },
      code: `import { AutoComplete, Badge, Flex, type AutoCompleteOption } from "@s-design/sui";
import { SearchIcon, UserIcon } from "@icons";

const OPTIONS: AutoCompleteOption[] = [
  {
    value: "SolidJS 2.0 Docs",
    label: (
      <Flex justify="space-between" align="center" style={{ width: "100%" }}>
        <Flex align="center" gap="small">
          <SearchIcon size={13} />
          <span>SolidJS 2.0 Docs</span>
        </Flex>
        <Badge count={12} color="blue" />
      </Flex>
    ),
  },
  {
    value: "Form Validation Guide",
    label: (
      <Flex justify="space-between" align="center" style={{ width: "100%" }}>
        <Flex align="center" gap="small">
          <SearchIcon size={13} />
          <span>Form Validation Guide</span>
        </Flex>
        <Badge count={7} color="green" />
      </Flex>
    ),
  },
  {
    value: "Maintainers Directory",
    label: (
      <Flex justify="space-between" align="center" style={{ width: "100%" }}>
        <Flex align="center" gap="small">
          <UserIcon size={13} />
          <span>Maintainers Directory</span>
        </Flex>
        <Badge count={4} color="gold" />
      </Flex>
    ),
  },
];

export function CustomOptionAutoCompleteDemo() {
  return (
    <AutoComplete
      style={{ width: "340px" }}
      options={OPTIONS}
      placeholder="Search documentation"
      popupMatchSelectWidth={340}
    />
  );
}`,
      render: () => {
        const options: AutoCompleteOption[] = [
          {
            value: "SolidJS 2.0 Docs",
            label: (
              <Flex justify="space-between" align="center" style={{ width: "100%" }}>
                <Flex align="center" gap="small">
                  <SearchIcon size={13} />
                  <span>SolidJS 2.0 Docs</span>
                </Flex>
                <Badge count={12} color="blue" />
              </Flex>
            ),
          },
          {
            value: "Form Validation Guide",
            label: (
              <Flex justify="space-between" align="center" style={{ width: "100%" }}>
                <Flex align="center" gap="small">
                  <SearchIcon size={13} />
                  <span>Form Validation Guide</span>
                </Flex>
                <Badge count={7} color="green" />
              </Flex>
            ),
          },
          {
            value: "Maintainers Directory",
            label: (
              <Flex justify="space-between" align="center" style={{ width: "100%" }}>
                <Flex align="center" gap="small">
                  <UserIcon size={13} />
                  <span>Maintainers Directory</span>
                </Flex>
                <Badge count={4} color="gold" />
              </Flex>
            ),
          },
        ];

        return (
          <AutoComplete
            style={{ width: "340px" }}
            options={options}
            placeholder={t("搜索文档主题", "Search documentation")}
            popupMatchSelectWidth={340}
          />
        );
      },
    },
    {
      id: "variant",
      title: { zh: "变体、尺寸与校验状态", en: "Variants, Sizes & Status" },
      description: {
        zh: "完整支持 outlined / filled / borderless / underlined 变体、三档尺寸以及 error / warning 状态。",
        en: "Supports all four variants, three sizes, and error/warning validation statuses.",
      },
      code: `import { AutoComplete, Flex, Space } from "@s-design/sui";

const OPTIONS = [
  { value: "React" },
  { value: "SolidJS" },
  { value: "TypeScript" },
];

export function VariantsAutoCompleteDemo() {
  return (
    <Flex vertical gap="middle" style={{ "max-width": "320px" }}>
      <AutoComplete variant="outlined" options={OPTIONS} placeholder="Outlined" />
      <AutoComplete variant="filled" options={OPTIONS} placeholder="Filled" />
      <AutoComplete variant="borderless" options={OPTIONS} placeholder="Borderless" />
      <AutoComplete variant="underlined" options={OPTIONS} placeholder="Underlined" />
      <Space wrap>
        <AutoComplete size="large" options={OPTIONS} placeholder="Large" style={{ width: "140px" }} />
        <AutoComplete size="small" options={OPTIONS} placeholder="Small" style={{ width: "140px" }} />
      </Space>
      <AutoComplete status="error" options={OPTIONS} placeholder="Error status" />
      <AutoComplete status="warning" options={OPTIONS} placeholder="Warning status" />
    </Flex>
  );
}`,
      render: () => {
        const options = [{ value: "React" }, { value: "SolidJS" }, { value: "TypeScript" }];
        return (
          <Flex vertical gap="middle" style={{ "max-width": "320px" }}>
            <AutoComplete variant="outlined" options={options} placeholder="Outlined" />
            <AutoComplete variant="filled" options={options} placeholder="Filled" />
            <AutoComplete variant="borderless" options={options} placeholder="Borderless" />
            <AutoComplete variant="underlined" options={options} placeholder="Underlined" />
            <Space wrap>
              <AutoComplete
                size="large"
                options={options}
                placeholder="Large"
                style={{ width: "140px" }}
              />
              <AutoComplete
                size="small"
                options={options}
                placeholder="Small"
                style={{ width: "140px" }}
              />
            </Space>
            <AutoComplete
              status="error"
              options={options}
              placeholder={t("错误状态", "Error status")}
            />
            <AutoComplete
              status="warning"
              options={options}
              placeholder={t("警告状态", "Warning status")}
            />
          </Flex>
        );
      },
    },
    {
      id: "allowClear",
      title: { zh: "清除按钮、禁用项与键盘回填", en: "allowClear, Disabled Options & Backfill" },
      description: {
        zh: "启用 allowClear 显示清除按钮；选项可标记 disabled；开启 backfill 后用上下方向键切换时自动回填到输入框。",
        en: "Enable allowClear for quick reset, disable individual options, and use backfill to preview highlighted options with arrow keys.",
      },
      code: `import { createSignal } from "solid-js";
import { AutoComplete, Flex, Typography, type AutoCompleteOption } from "@s-design/sui";

const OPTIONS: AutoCompleteOption[] = [
  { value: "alpha.example.com" },
  { value: "beta.example.com (maintenance)", disabled: true },
  { value: "prod.example.com" },
  { value: "staging.example.com" },
];

export function BackfillAutoCompleteDemo() {
  const [cleared, setCleared] = createSignal(0);

  return (
    <Flex vertical gap="small" style={{ "max-width": "340px" }}>
      <AutoComplete
        allowClear
        backfill
        options={OPTIONS}
        placeholder="Use Up/Down keys to backfill"
        notFoundContent={
          <div style={{ padding: "8px 12px", color: "var(--s-color-text-tertiary)" }}>
            No matching environment
          </div>
        }
        onClear={() => setCleared((c) => c + 1)}
      />
      <Typography.Text type="secondary">Cleared count: {cleared()}</Typography.Text>
    </Flex>
  );
}`,
      render: () => {
        const options: AutoCompleteOption[] = [
          { value: "alpha.example.com" },
          { value: "beta.example.com (maintenance)", disabled: true },
          { value: "prod.example.com" },
          { value: "staging.example.com" },
        ];
        const [cleared, setCleared] = createSignal(0);

        return (
          <Flex vertical gap="small" style={{ "max-width": "340px" }}>
            <AutoComplete
              allowClear
              backfill
              options={options}
              placeholder={t("按上下方向键体验 backfill 回填", "Use Up/Down keys to backfill")}
              notFoundContent={
                <div style={{ padding: "8px 12px", color: "var(--s-color-text-tertiary)" }}>
                  {t("未找到匹配环境", "No matching environment")}
                </div>
              }
              onClear={() => setCleared((c) => c + 1)}
            />
            <Typography.Text type="secondary">
              {t("清空次数", "Cleared count")}: {cleared()}
            </Typography.Text>
          </Flex>
        );
      },
    },
    {
      id: "certain-category",
      title: { zh: "查询模式 - 确定类目", en: "Lookup-Patterns - Certain Category" },
      description: {
        zh: "结合自定义 label 与 popupRender 构建带分类标题与底栏链接的搜索补全菜单。",
        en: "Combine custom labels and popupRender to build a categorized lookup dropdown.",
      },
      code: `import { AutoComplete, Typography } from "@s-design/sui";

export default function CertainCategoryDemo() {
  const options = [
    { value: "Ant Design", label: <span>Ant Design <Typography.Text type="secondary">10000</Typography.Text></span> },
    { value: "Ant Design UI", label: <span>Ant Design UI <Typography.Text type="secondary">10600</Typography.Text></span> },
    { value: "SolidJS", label: <span>SolidJS <Typography.Text type="secondary">60100</Typography.Text></span> },
  ];

  return (
    <AutoComplete
      options={options}
      placeholder="Search libraries"
      popupRender={(menu) => (
        <div>
          <div style={{ padding: "4px 12px", "font-size": "12px", color: "var(--s-color-text-tertiary)" }}>
            Libraries
          </div>
          {menu}
        </div>
      )}
    />
  );
}`,
      render: () => {
        const options = [
          {
            value: "Ant Design",
            label: (
              <span style={{ display: "flex", "justify-content": "space-between", width: "100%" }}>
                <span>Ant Design</span>
                <Typography.Text type="secondary">10000</Typography.Text>
              </span>
            ),
          },
          {
            value: "Ant Design UI",
            label: (
              <span style={{ display: "flex", "justify-content": "space-between", width: "100%" }}>
                <span>Ant Design UI</span>
                <Typography.Text type="secondary">10600</Typography.Text>
              </span>
            ),
          },
          {
            value: "SolidJS",
            label: (
              <span style={{ display: "flex", "justify-content": "space-between", width: "100%" }}>
                <span>SolidJS</span>
                <Typography.Text type="secondary">60100</Typography.Text>
              </span>
            ),
          },
        ];
        return (
          <AutoComplete
            options={options}
            placeholder={t("搜索框架", "Search libraries")}
            popupRender={(menu) => (
              <div>
                <div
                  style={{
                    padding: "4px 12px",
                    "font-size": "12px",
                    color: "var(--s-color-text-tertiary)",
                  }}
                >
                  {t("热门库", "Libraries")}
                </div>
                {menu}
              </div>
            )}
          />
        );
      },
    },
    {
      id: "uncertain-category",
      title: { zh: "查询模式 - 不确定类目", en: "Lookup-Patterns - Uncertain Category" },
      description: {
        zh: "根据用户输入动态生成模糊查询建议项。",
        en: "Dynamically generate lookup suggestions based on user input.",
      },
      code: `import { createSignal } from "solid-js";
import { AutoComplete, type AutoCompleteOption } from "@s-design/sui";

export default function UncertainCategoryDemo() {
  const [options, setOptions] = createSignal<AutoCompleteOption[]>([]);
  const handleSearch = (value: string) => {
    setOptions(
      value
        ? [
            { value: \`\${value} guide\`, label: \`\${value} guide\` },
            { value: \`\${value} api\`, label: \`\${value} api\` },
          ]
        : []
    );
  };
  return <AutoComplete options={options()} onSearch={handleSearch} placeholder="input here" />;
}`,
      render: () => {
        const [options, setOptions] = createSignal<AutoCompleteOption[]>([]);
        const handleSearch = (value: string) => {
          setOptions(
            value
              ? [
                  { value: `${value} guide`, label: `${value} guide` },
                  { value: `${value} api`, label: `${value} api` },
                ]
              : []
          );
        };
        return (
          <AutoComplete
            options={options()}
            onSearch={handleSearch}
            placeholder={t("输入关键词查询", "input here")}
          />
        );
      },
    },
    {
      id: "status",
      title: { zh: "自定义状态", en: "Status" },
      description: {
        zh: "使用 status 为 AutoComplete 添加 error 或 warning 校验状态。",
        en: "Use status to indicate error or warning states.",
      },
      code: `import { AutoComplete, Flex } from "@s-design/sui";

export default function AutoCompleteStatusDemo() {
  return (
    <Flex vertical gap="small">
      <AutoComplete status="error" placeholder="Error status" options={[{ value: "error" }]} />
      <AutoComplete status="warning" placeholder="Warning status" options={[{ value: "warning" }]} />
    </Flex>
  );
}`,
      render: () => (
        <Flex vertical gap="small">
          <AutoComplete
            status="error"
            placeholder={t("错误状态", "Error status")}
            options={[{ value: "error" }]}
          />
          <AutoComplete
            status="warning"
            placeholder={t("警告状态", "Warning status")}
            options={[{ value: "warning" }]}
          />
        </Flex>
      ),
    },
    {
      id: "style-class",
      title: { zh: "自定义语义化样式", en: "Custom Semantic DOM Styling" },
      description: {
        zh: "通过 classes / styles（含嵌套 popup: { root, list, listItem }）定制语义插槽。",
        en: "Customize root, input, prefix, clear, and nested popup slots via classes / styles.",
      },
      code: `import { AutoComplete } from "@s-design/sui";

export default function AutoCompleteStyleClassDemo() {
  return (
    <AutoComplete
      options={[{ value: "SolidJS" }, { value: "Ant Design" }]}
      placeholder="Semantic AutoComplete"
      allowClear
      classes={{
        root: "custom-ac-root",
        popup: { root: "custom-ac-popup", list: "custom-ac-list", listItem: "custom-ac-item" },
      }}
      styles={({ props }) => ({
        input: { "font-weight": props.disabled ? "400" : "500" },
      })}
    />
  );
}`,
      render: () => (
        <AutoComplete
          options={[{ value: "SolidJS" }, { value: "Ant Design" }]}
          placeholder={t("语义化自动完成", "Semantic AutoComplete")}
          allowClear
          classes={{
            root: "custom-ac-root",
            popup: { root: "custom-ac-popup", list: "custom-ac-list", listItem: "custom-ac-item" },
          }}
          styles={({ props }) => ({
            input: { "font-weight": props.disabled ? "400" : "500" },
          })}
        />
      ),
    },
    {
      id: "auto-complete-and-select",
      title: { zh: "与 Select 对齐尺寸", en: "Aligned with Select Sizes" },
      description: {
        zh: "在不同尺寸下与 Select 并排展示，验证两者高度与垂直对齐一致性。",
        en: "Compare AutoComplete side by side with Select across small, medium, and large sizes.",
      },
      code: `import { AutoComplete, Flex, Select } from "@s-design/sui";

const sizes = ["small", "medium", "large"] as const;

export default function AutoCompleteAndSelectDemo() {
  return (
    <Flex vertical gap="medium">
      {sizes.map((size) => (
        <Flex gap="small">
          <Select
            value="centered"
            options={[{ value: "centered" }]}
            size={size}
            style={{ width: "200px" }}
          />
          <AutoComplete
            value="centered"
            size={size}
            style={{ width: "200px" }}
          />
        </Flex>
      ))}
    </Flex>
  );
}`,
      render: () => {
        const sizes = ["small", "medium", "large"] as const;
        return (
          <Flex vertical gap="medium">
            {sizes.map((size) => (
              <Flex gap="small">
                <Select
                  value="centered"
                  options={[{ value: "centered" }]}
                  size={size}
                  style={{ width: "200px" }}
                />
                <AutoComplete value="centered" size={size} style={{ width: "200px" }} />
              </Flex>
            ))}
          </Flex>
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
      name: "value",
      type: "string",
      description: { zh: "当前受控输入值。", en: "Controlled input value." },
    },
    {
      name: "defaultValue",
      type: "string",
      default: `""`,
      description: { zh: "非受控初始值。", en: "Default uncontrolled input value." },
    },
    {
      name: "options",
      type: "AutoCompleteOption[]",
      default: "[]",
      description: { zh: "候选项列表。", en: "Autocomplete suggestion options." },
    },
    {
      name: "placeholder",
      type: "string",
      description: { zh: "占位文本。", en: "Placeholder text." },
    },
    {
      name: "allowClear",
      type: "boolean",
      default: "false",
      description: { zh: "是否显示清除按钮。", en: "Show clear button when non-empty." },
    },
    {
      name: "backfill",
      type: "boolean",
      default: "false",
      description: {
        zh: "使用键盘上下键选择时是否将选中项回填到输入框。",
        en: "Backfill highlighted option value into the input on arrow-key navigation.",
      },
    },
    {
      name: "size",
      type: `"large" | "middle" | "small"`,
      default: `"middle"`,
      description: { zh: "输入框尺寸。", en: "Control size." },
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
      name: "filterOption",
      type: "boolean | ((inputValue: string, option: AutoCompleteOption) => boolean)",
      default: "true",
      description: {
        zh: "是否按输入值过滤 options，传入 false 禁用内置过滤，也可传入自定义函数。",
        en: "Filter options by input text, disable with false, or supply a custom predicate.",
      },
    },
    {
      name: "notFoundContent",
      type: "JSX.Element",
      description: {
        zh: "过滤后无选项时显示的空状态内容。",
        en: "Content displayed when no options match.",
      },
    },
    {
      name: "popupMatchSelectWidth",
      type: "boolean | number",
      default: "true",
      description: {
        zh: "下拉菜单是否与输入框同宽，或指定固定像素宽度。",
        en: "Match dropdown width to input or specify a pixel width.",
      },
    },
    {
      name: "placement",
      type: "PopupPlacement",
      default: `"bottomLeft"`,
      description: { zh: "下拉面板弹出位置。", en: "Dropdown popup placement." },
    },
    {
      name: "open",
      type: "boolean",
      description: { zh: "受控展开状态。", en: "Controlled popup open state." },
    },
    {
      name: "defaultOpen",
      type: "boolean",
      default: "false",
      description: { zh: "非受控默认展开状态。", en: "Initial uncontrolled open state." },
    },
    {
      name: "onSearch",
      type: "(value: string) => void",
      description: {
        zh: "输入或清空时触发，用于动态更新 options。",
        en: "Called when input text changes or clears.",
      },
    },
    {
      name: "onSelect",
      type: "(value: string, option: AutoCompleteOption) => void",
      description: {
        zh: "点击或回车选中某个候选项时触发。",
        en: "Called when a suggestion is selected.",
      },
    },
    {
      name: "onChange",
      type: "(value: string) => void",
      description: { zh: "选中或输入值改变时触发。", en: "Called whenever value changes." },
    },
    {
      name: "onClear",
      type: "() => void",
      description: { zh: "点击清除按钮时触发。", en: "Called when clear button is clicked." },
    },
    {
      name: "onOpenChange",
      type: "(open: boolean) => void",
      description: {
        zh: "下拉面板展开/收起状态变化回调。",
        en: "Called when popup open state changes.",
      },
    },
    {
      name: "class",
      type: "string",
      description: { zh: "根元素类名。", en: "Custom root class name." },
    },
    {
      name: "style",
      type: "JSX.CSSProperties | string",
      description: { zh: "根元素内联样式。", en: "Custom root inline style." },
    },
    {
      name: "classes",
      type: "Partial<Record<AutoCompleteSlots, string>>",
      description: { zh: "语义化插槽类名。", en: "Semantic slot class names." },
    },
    {
      name: "styles",
      type: "Partial<Record<AutoCompleteSlots, JSX.CSSProperties>>",
      description: { zh: "语义化插槽样式。", en: "Semantic slot styles." },
    },
  ],
  extraTables: [
    {
      id: "autocomplete-option",
      title: { zh: "AutoCompleteOption", en: "AutoCompleteOption" },
      description: {
        zh: "options 数组中每一项的结构定义。",
        en: "Shape of each item in the options array.",
      },
      props: [
        {
          name: "value",
          type: "string",
          description: {
            zh: "选项值，选中后会填入输入框。",
            en: "Option value filled into the input when selected.",
          },
        },
        {
          name: "label",
          type: "JSX.Element",
          description: {
            zh: "自定义展示内容，缺省时显示 value。",
            en: "Optional display node; defaults to value.",
          },
        },
        {
          name: "disabled",
          type: "boolean",
          default: "false",
          description: {
            zh: "是否禁用该选项（键盘导航会自动跳过）。",
            en: "Disable this option (skipped during keyboard navigation).",
          },
        },
      ],
    },
  ],
  semanticSlots: [
    { slot: "root", description: { zh: "组件外层容器。", en: "Root wrapper element." } },
    { slot: "prefix", description: { zh: "输入框前缀容器。", en: "Prefix wrapper element." } },
    {
      slot: "content",
      description: {
        zh: "输入内容与占位符外层容器。",
        en: "Content wrapper around input and placeholder.",
      },
    },
    {
      slot: "input",
      description: { zh: "内部输入框 <input> 元素。", en: "Inner <input> element." },
    },
    {
      slot: "placeholder",
      description: { zh: "占位提示文本元素。", en: "Placeholder overlay element." },
    },
    { slot: "clear", description: { zh: "清空按钮元素。", en: "Clear button element." } },
    {
      slot: "popup.root",
      description: { zh: "下拉建议面板根容器。", en: "Dropdown suggestions popup root container." },
    },
    {
      slot: "popup.list",
      description: { zh: "下拉建议列表容器。", en: "Dropdown suggestions list element." },
    },
    {
      slot: "popup.listItem",
      description: {
        zh: "单个下拉建议选项元素。",
        en: "Individual dropdown suggestion option element.",
      },
    },
  ],
  designTokens: [
    {
      name: "--s-color-bg-elevated",
      type: "color",
      default: "#ffffff",
      description: { zh: "下拉面板背景色。", en: "Dropdown background color." },
    },
    {
      name: "--s-color-bg-elevated-border",
      type: "color",
      default: "transparent",
      description: { zh: "下拉面板边框色。", en: "Dropdown border color." },
    },
    {
      name: "--s-radius-lg",
      type: "length",
      default: "8px",
      description: { zh: "下拉面板圆角。", en: "Dropdown border radius." },
    },
    {
      name: "--s-radius-sm",
      type: "length",
      default: "4px",
      description: { zh: "候选项圆角。", en: "Option item border radius." },
    },
    {
      name: "--s-shadow-secondary",
      type: "shadow",
      default:
        "0 6px 16px 0 rgba(0, 0, 0, 0.08), 0 3px 6px -4px rgba(0, 0, 0, 0.12), 0 9px 28px 8px rgba(0, 0, 0, 0.05)",
      description: { zh: "下拉面板阴影。", en: "Dropdown elevation shadow." },
    },
    {
      name: "--s-color-bg-text-hover",
      type: "color",
      default: "rgba(0,0,0,0.06)",
      description: { zh: "候选项悬停/激活背景色。", en: "Option hover and active background." },
    },
    {
      name: "--s-color-text-disabled",
      type: "color",
      default: "rgba(0,0,0,0.25)",
      description: { zh: "禁用选项文本色。", en: "Disabled option text color." },
    },
  ],
  faq: [
    {
      question: {
        zh: "AutoComplete 和 Select 如何选择？",
        en: "When should I use AutoComplete vs Select?",
      },
      answer: {
        zh: "用户必须从给定枚举中选择值时使用 Select；用户需要自由输入，而下拉列表仅提供辅助补全建议时使用 AutoComplete。",
        en: "Use Select when input must match a predefined choice. Use AutoComplete when users type freely and suggestions only assist completion.",
      },
    },
    {
      question: {
        zh: "为什么使用自定义 JSX label 时过滤不生效？",
        en: "Why doesn't default filtering match JSX labels?",
      },
      answer: {
        zh: "默认过滤仅匹配 option.value 和字符串类型的 option.label；当 label 为 JSX 节点时，请通过 filterOption 自定义匹配规则。",
        en: "Default filtering inspects option.value and string labels only. Provide a custom filterOption predicate when using JSX labels.",
      },
    },
  ],
};
