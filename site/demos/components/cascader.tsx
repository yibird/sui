import { createSignal } from "solid-js";
import { Cascader, Flex, message, Space, Typography, type CascaderOption } from "@sui";
import { t } from "../../state";
import type { ComponentDoc } from "../types";

const regionOptions: CascaderOption[] = [
  {
    value: "zhejiang",
    label: "Zhejiang",
    children: [
      {
        value: "hangzhou",
        label: "Hangzhou",
        children: [
          { value: "xihu", label: "West Lake" },
          { value: "binjiang", label: "Binjiang" },
        ],
      },
      {
        value: "ningbo",
        label: "Ningbo",
        children: [{ value: "yinzhou", label: "Yinzhou" }],
      },
    ],
  },
  {
    value: "jiangsu",
    label: "Jiangsu",
    children: [
      {
        value: "nanjing",
        label: "Nanjing",
        children: [
          { value: "xuanwu", label: "Xuanwu Lake" },
          { value: "jianye", label: "Jianye" },
        ],
      },
      {
        value: "suzhou",
        label: "Suzhou",
        children: [{ value: "gusu", label: "Gusu" }],
      },
    ],
  },
];

const disabledRegionOptions: CascaderOption[] = [
  {
    value: "zhejiang",
    label: "Zhejiang",
    children: [
      {
        value: "hangzhou",
        label: "Hangzhou",
        children: [
          { value: "xihu", label: "West Lake" },
          { value: "xiaoshan", label: "Xiaoshan", disabled: true },
        ],
      },
    ],
  },
  {
    value: "jiangsu",
    label: "Jiangsu",
    disabled: true,
    children: [
      {
        value: "nanjing",
        label: "Nanjing",
        children: [{ value: "zhonghuamen", label: "Zhong Hua Men" }],
      },
    ],
  },
];

const multiCategoryOptions: CascaderOption[] = [
  {
    value: "light",
    label: "Light",
    children: [
      { value: "bamboo", label: "Bamboo" },
      { value: "lotus", label: "Lotus" },
      { value: "willow", label: "Willow" },
    ],
  },
  {
    value: "nature",
    label: "Nature",
    children: [
      { value: "mountain", label: "Mountain" },
      { value: "river", label: "River" },
      { value: "forest", label: "Forest" },
      { value: "ocean", label: "Ocean" },
    ],
  },
];

export const cascaderDoc: ComponentDoc = {
  name: "Cascader",
  slug: "cascader",
  category: "data-entry",
  subComponents: ["Cascader.Panel"],
  title: { zh: "级联选择", en: "Cascader" },
  description: {
    zh: "级联选择框，适用于多层级关联数据（如省市区、组织架构、商品类目）的逐级筛选与选择。",
    en: "Cascade selection box for drilling down through hierarchical data such as regions, organizations, or product categories.",
  },
  whenToUse: {
    zh: [
      "需要从一组相关联的多层级数据集合中进行选择时，例如省市区、公司层级、事物分类。",
      "从一个较大的数据集合中选择时，利用多级分类进行分隔，方便用户快速定位。",
      "比起 Select 组件，级联选择能在同一个浮层中完成多级选择，拥有更好的层级展示体验。",
    ],
    en: [
      "When you need to select from a set of associated hierarchical data, such as provinces/cities/districts, company departments, or product taxonomies.",
      "When choosing from a large dataset that benefits from multi-level categorization for faster discovery.",
      "Compared with Select, Cascader keeps multiple levels visible inside one dropdown panel for a clearer hierarchy.",
    ],
  },
  demos: [
    {
      id: "basic",
      title: { zh: "基本用法", en: "Basic" },
      description: {
        zh: "通过点击逐级展开菜单并选择省市区路径，配合 allowClear 支持一键清空。",
        en: "Click through columns to pick a region path, with allowClear enabled for quick reset.",
      },
      code: `import { Cascader, message, type CascaderOption } from "sui";

const options: CascaderOption[] = [
  {
    value: "zhejiang",
    label: "Zhejiang",
    children: [
      {
        value: "hangzhou",
        label: "Hangzhou",
        children: [
          { value: "xihu", label: "West Lake" },
          { value: "binjiang", label: "Binjiang" },
        ],
      },
      {
        value: "ningbo",
        label: "Ningbo",
        children: [{ value: "yinzhou", label: "Yinzhou" }],
      },
    ],
  },
  {
    value: "jiangsu",
    label: "Jiangsu",
    children: [
      {
        value: "nanjing",
        label: "Nanjing",
        children: [
          { value: "xuanwu", label: "Xuanwu Lake" },
          { value: "jianye", label: "Jianye" },
        ],
      },
    ],
  },
];

export default function App() {
  return (
    <Cascader
      options={options}
      allowClear
      placeholder="Please select"
      style={{ width: "260px" }}
      onChange={(val) => {
        const path = Array.isArray(val) ? val.join(" / ") : "";
        message.info(path ? \`Selected: \${path}\` : "Cleared");
      }}
    />
  );
}`,
      render: () => (
        <Cascader
          options={regionOptions}
          allowClear
          placeholder={t("请选择省市区", "Please select")}
          style={{ width: "260px" }}
          onChange={(val) => {
            const path = Array.isArray(val) ? val.join(" / ") : "";
            message.info(path ? t(`已选择：${path}`, `Selected: ${path}`) : t("已清空", "Cleared"));
          }}
        />
      ),
    },
    {
      id: "default-value",
      title: { zh: "默认值", en: "Default Value" },
      description: {
        zh: "通过 defaultValue 传入路径数组指定初始选中项。",
        en: "Pass a path array to defaultValue to initialize the selected value.",
      },
      code: `import { Cascader, type CascaderOption } from "sui";

const options: CascaderOption[] = [
  {
    value: "zhejiang",
    label: "Zhejiang",
    children: [
      {
        value: "hangzhou",
        label: "Hangzhou",
        children: [{ value: "xihu", label: "West Lake" }],
      },
    ],
  },
];

export default function App() {
  return (
    <Cascader
      defaultValue={["zhejiang", "hangzhou", "xihu"]}
      options={options}
      style={{ width: "260px" }}
    />
  );
}`,
      render: () => (
        <Cascader
          defaultValue={["zhejiang", "hangzhou", "xihu"]}
          options={regionOptions}
          style={{ width: "260px" }}
        />
      ),
    },
    {
      id: "hover-expand",
      title: { zh: "移入展开", en: "Hover Expand" },
      description: {
        zh: '设置 expandTrigger="hover" 后，鼠标移入即可展开下一级菜单，点击完成选择。',
        en: 'Set expandTrigger="hover" to expand sub-menus on hover and click to select a leaf option.',
      },
      code: `import { Cascader, message, type CascaderOption } from "sui";

const options: CascaderOption[] = [
  {
    value: "zhejiang",
    label: "Zhejiang",
    children: [
      {
        value: "hangzhou",
        label: "Hangzhou",
        children: [
          { value: "xihu", label: "West Lake" },
          { value: "binjiang", label: "Binjiang" },
        ],
      },
    ],
  },
  {
    value: "jiangsu",
    label: "Jiangsu",
    children: [
      {
        value: "nanjing",
        label: "Nanjing",
        children: [{ value: "xuanwu", label: "Xuanwu Lake" }],
      },
    ],
  },
];

export default function App() {
  return (
    <Cascader
      options={options}
      expandTrigger="hover"
      placeholder="Hover to expand"
      style={{ width: "260px" }}
      onChange={(val) => {
        const path = Array.isArray(val) ? val.join(" / ") : "";
        message.success(\`Selected: \${path}\`);
      }}
    />
  );
}`,
      render: () => (
        <Cascader
          options={regionOptions}
          expandTrigger="hover"
          placeholder={t("移入展开下级菜单", "Hover to expand")}
          style={{ width: "260px" }}
          onChange={(val) => {
            const path = Array.isArray(val) ? val.join(" / ") : "";
            message.success(t(`已选择：${path}`, `Selected: ${path}`));
          }}
        />
      ),
    },
    {
      id: "disabled-option",
      title: { zh: "禁用选项", en: "Disabled Option" },
      description: {
        zh: "在选项对象中设置 disabled: true 可禁用对应父级或叶子节点。",
        en: "Set disabled: true on an option node to prevent expanding or selecting it.",
      },
      code: `import { Cascader, type CascaderOption } from "sui";

const options: CascaderOption[] = [
  {
    value: "zhejiang",
    label: "Zhejiang",
    children: [
      {
        value: "hangzhou",
        label: "Hangzhou",
        children: [
          { value: "xihu", label: "West Lake" },
          { value: "xiaoshan", label: "Xiaoshan", disabled: true },
        ],
      },
    ],
  },
  {
    value: "jiangsu",
    label: "Jiangsu",
    disabled: true,
    children: [
      {
        value: "nanjing",
        label: "Nanjing",
        children: [{ value: "zhonghuamen", label: "Zhong Hua Men" }],
      },
    ],
  },
];

export default function App() {
  return <Cascader options={options} placeholder="Please select" style={{ width: "260px" }} />;
}`,
      render: () => (
        <Cascader
          options={disabledRegionOptions}
          placeholder={t("请选择（部分禁用）", "Please select")}
          style={{ width: "260px" }}
        />
      ),
    },
    {
      id: "change-on-select",
      title: { zh: "选择即改变", en: "Change on Select" },
      description: {
        zh: "启用 changeOnSelect 后，点击任意非叶子节点即可触发 onChange 并更新当前值。",
        en: "Enable changeOnSelect so clicking any intermediate level immediately updates the value and fires onChange.",
      },
      code: `import { createSignal } from "solid-js";
import { Cascader, Space, Typography, type CascaderOption } from "sui";

const options: CascaderOption[] = [
  {
    value: "zhejiang",
    label: "Zhejiang",
    children: [
      {
        value: "hangzhou",
        label: "Hangzhou",
        children: [{ value: "xihu", label: "West Lake" }],
      },
    ],
  },
  {
    value: "jiangsu",
    label: "Jiangsu",
    children: [
      {
        value: "nanjing",
        label: "Nanjing",
        children: [{ value: "xuanwu", label: "Xuanwu Lake" }],
      },
    ],
  },
];

export default function App() {
  const [selected, setSelected] = createSignal<string>("None");
  return (
    <Space direction="vertical" size="small">
      <Cascader
        options={options}
        changeOnSelect
        allowClear
        placeholder="Select any level"
        style={{ width: "260px" }}
        onChange={(val) => {
          const path = Array.isArray(val) ? val.join(" / ") : "";
          setSelected(path || "None");
        }}
      />
      <Typography.Text type="secondary">Current: {selected()}</Typography.Text>
    </Space>
  );
}`,
      render: () => {
        const [selected, setSelected] = createSignal<string>("");
        return (
          <Space direction="vertical" size="small">
            <Cascader
              options={regionOptions}
              changeOnSelect
              allowClear
              placeholder={t("选择任意层级", "Select any level")}
              style={{ width: "260px" }}
              onChange={(val) => {
                const path = Array.isArray(val) ? val.join(" / ") : "";
                setSelected(path);
              }}
            />
            <Typography.Text type="secondary">
              {t("当前值：", "Current: ")}
              {selected() || t("未选择", "None")}
            </Typography.Text>
          </Space>
        );
      },
    },
    {
      id: "multiple",
      title: { zh: "多选与标签折叠", en: "Multiple & maxTagCount" },
      description: {
        zh: "设置 multiple 开启复选框多选，支持父子级联动勾选与 maxTagCount 限制最大展示标签数。",
        en: "Set multiple to enable checkbox selection with parent-child cascading, and use maxTagCount to cap visible tags.",
      },
      code: `import { Cascader, Space, type CascaderOption } from "sui";

const options: CascaderOption[] = [
  {
    value: "light",
    label: "Light",
    children: [
      { value: "bamboo", label: "Bamboo" },
      { value: "lotus", label: "Lotus" },
      { value: "willow", label: "Willow" },
    ],
  },
  {
    value: "nature",
    label: "Nature",
    children: [
      { value: "mountain", label: "Mountain" },
      { value: "river", label: "River" },
      { value: "forest", label: "Forest" },
      { value: "ocean", label: "Ocean" },
    ],
  },
];

export default function App() {
  return (
    <Space direction="vertical" size="middle">
      <Cascader
        multiple
        allowClear
        options={options}
        defaultValue={[
          ["light", "bamboo"],
          ["nature", "mountain"],
        ]}
        placeholder="Multiple selection"
        style={{ width: "360px" }}
      />
      <Cascader
        multiple
        allowClear
        maxTagCount={2}
        options={options}
        defaultValue={[
          ["light", "bamboo"],
          ["light", "lotus"],
          ["nature", "river"],
          ["nature", "ocean"],
        ]}
        placeholder="maxTagCount={2}"
        style={{ width: "360px" }}
      />
    </Space>
  );
}`,
      render: () => (
        <Space direction="vertical" size="middle">
          <Cascader
            multiple
            allowClear
            options={multiCategoryOptions}
            defaultValue={[
              ["light", "bamboo"],
              ["nature", "mountain"],
            ]}
            placeholder={t("多选模式", "Multiple selection")}
            style={{ width: "360px" }}
          />
          <Cascader
            multiple
            allowClear
            maxTagCount={2}
            options={multiCategoryOptions}
            defaultValue={[
              ["light", "bamboo"],
              ["light", "lotus"],
              ["nature", "river"],
              ["nature", "ocean"],
            ]}
            placeholder="maxTagCount={2}"
            style={{ width: "360px" }}
          />
        </Space>
      ),
    },
    {
      id: "search",
      title: { zh: "可搜索", en: "Searchable" },
      description: {
        zh: "通过 showSearch 属性支持输入关键词实时过滤并直选匹配路径。",
        en: "Enable showSearch to filter cascading paths by keyword and pick directly from the flattened results.",
      },
      code: `import { Cascader, type CascaderOption } from "sui";

const options: CascaderOption[] = [
  {
    value: "zhejiang",
    label: "Zhejiang",
    children: [
      {
        value: "hangzhou",
        label: "Hangzhou",
        children: [
          { value: "xihu", label: "West Lake" },
          { value: "binjiang", label: "Binjiang" },
        ],
      },
      {
        value: "ningbo",
        label: "Ningbo",
        children: [{ value: "yinzhou", label: "Yinzhou" }],
      },
    ],
  },
  {
    value: "jiangsu",
    label: "Jiangsu",
    children: [
      {
        value: "nanjing",
        label: "Nanjing",
        children: [{ value: "xuanwu", label: "Xuanwu Lake" }],
      },
    ],
  },
];

export default function App() {
  return (
    <Cascader
      options={options}
      showSearch
      allowClear
      placeholder="Type to search"
      style={{ width: "280px" }}
    />
  );
}`,
      render: () => (
        <Cascader
          options={regionOptions}
          showSearch
          allowClear
          placeholder={t("输入关键词搜索", "Type to search")}
          style={{ width: "280px" }}
        />
      ),
    },
    {
      id: "load-data",
      title: { zh: "动态加载选项", en: "Lazy Load Options" },
      description: {
        zh: "配合 isLeaf: false 与 loadData 异步拉取子级节点数据，加载期间自动显示旋转指示器。",
        en: "Combine isLeaf: false with loadData to fetch child options on demand with a built-in loading spinner.",
      },
      code: `import { createSignal } from "solid-js";
import { Cascader, type CascaderOption } from "sui";

export default function App() {
  const [options, setOptions] = createSignal<CascaderOption[]>([
    { value: "zhejiang", label: "Zhejiang", isLeaf: false },
    { value: "jiangsu", label: "Jiangsu", isLeaf: false },
  ]);

  const loadData = (selectedOptions: CascaderOption[]) => {
    const targetOption = selectedOptions[selectedOptions.length - 1];
    const targetVal = targetOption.value;
    setOptions((prev) =>
      prev.map((item) => (item.value === targetVal ? { ...item, loading: true } : item))
    );

    setTimeout(() => {
      setOptions((prev) =>
        prev.map((item) => {
          if (item.value !== targetVal) return item;
          const baseLabel = typeof item.label === "string" ? item.label : String(targetVal);
          return {
            ...item,
            loading: false,
            children: [
              { label: \`\${baseLabel} Dynamic 1\`, value: \`\${String(targetVal)}-1\` },
              { label: \`\${baseLabel} Dynamic 2\`, value: \`\${String(targetVal)}-2\` },
            ],
          };
        })
      );
    }, 800);
  };

  return (
    <Cascader
      options={options()}
      loadData={loadData}
      changeOnSelect
      placeholder="Click to load children"
      style={{ width: "280px" }}
    />
  );
}`,
      render: () => {
        const [options, setOptions] = createSignal<CascaderOption[]>([
          { value: "zhejiang", label: "Zhejiang", isLeaf: false },
          { value: "jiangsu", label: "Jiangsu", isLeaf: false },
        ]);
        const loadData = (selectedOptions: CascaderOption[]) => {
          const targetOption = selectedOptions[selectedOptions.length - 1];
          const targetVal = targetOption.value;
          setOptions((prev) =>
            prev.map((item) => (item.value === targetVal ? { ...item, loading: true } : item))
          );
          setTimeout(() => {
            setOptions((prev) =>
              prev.map((item) => {
                if (item.value !== targetVal) return item;
                const baseLabel = typeof item.label === "string" ? item.label : String(targetVal);
                return {
                  ...item,
                  loading: false,
                  children: [
                    {
                      label: `${baseLabel} Dynamic 1`,
                      value: `${String(targetVal)}-1`,
                    },
                    {
                      label: `${baseLabel} Dynamic 2`,
                      value: `${String(targetVal)}-2`,
                    },
                  ],
                };
              })
            );
          }, 800);
        };
        return (
          <Cascader
            options={options()}
            loadData={loadData}
            changeOnSelect
            placeholder={t("点击异步加载子级", "Click to load children")}
            style={{ width: "280px" }}
          />
        );
      },
    },
    {
      id: "display-render-variants",
      title: {
        zh: "自定义展示与尺寸/变体/状态",
        en: "displayRender & Sizes / Variants / Status",
      },
      description: {
        zh: "通过 displayRender 自定义回填文本，并演示三种尺寸（small/middle/large）、四种变体（outlined/filled/borderless/underlined）、校验状态及禁用态。",
        en: "Customize the rendered label with displayRender and explore all sizes, variants, validation statuses, and disabled state.",
      },
      code: `import { Cascader, Flex, Space, type CascaderOption } from "sui";

const options: CascaderOption[] = [
  {
    value: "zhejiang",
    label: "Zhejiang",
    children: [
      {
        value: "hangzhou",
        label: "Hangzhou",
        children: [{ value: "xihu", label: "West Lake" }],
      },
    ],
  },
];

export default function App() {
  return (
    <Space direction="vertical" size="middle">
      <Cascader
        options={options}
        defaultValue={["zhejiang", "hangzhou", "xihu"]}
        displayRender={(labels) => labels[labels.length - 1] ?? ""}
        style={{ width: "260px" }}
      />
      <Flex gap="small" wrap align="center">
        <Cascader size="small" options={options} placeholder="Small" style={{ width: "160px" }} />
        <Cascader size="middle" options={options} placeholder="Middle" style={{ width: "160px" }} />
        <Cascader size="large" options={options} placeholder="Large" style={{ width: "160px" }} />
      </Flex>
      <Flex gap="small" wrap>
        <Cascader variant="outlined" options={options} placeholder="Outlined" style={{ width: "160px" }} />
        <Cascader variant="filled" options={options} placeholder="Filled" style={{ width: "160px" }} />
        <Cascader variant="borderless" options={options} placeholder="Borderless" style={{ width: "160px" }} />
        <Cascader variant="underlined" options={options} placeholder="Underlined" style={{ width: "160px" }} />
      </Flex>
      <Flex gap="small" wrap>
        <Cascader status="error" options={options} placeholder="Error" style={{ width: "160px" }} />
        <Cascader status="warning" options={options} placeholder="Warning" style={{ width: "160px" }} />
        <Cascader disabled options={options} placeholder="Disabled" style={{ width: "160px" }} />
      </Flex>
    </Space>
  );
}`,
      render: () => (
        <Space direction="vertical" size="middle">
          <Cascader
            options={regionOptions}
            defaultValue={["zhejiang", "hangzhou", "xihu"]}
            displayRender={(labels) => labels[labels.length - 1] ?? ""}
            style={{ width: "260px" }}
          />
          <Flex gap="small" wrap align="center">
            <Cascader
              size="small"
              options={regionOptions}
              placeholder="Small"
              style={{ width: "160px" }}
            />
            <Cascader
              size="middle"
              options={regionOptions}
              placeholder="Middle"
              style={{ width: "160px" }}
            />
            <Cascader
              size="large"
              options={regionOptions}
              placeholder="Large"
              style={{ width: "160px" }}
            />
          </Flex>
          <Flex gap="small" wrap>
            <Cascader
              variant="outlined"
              options={regionOptions}
              placeholder="Outlined"
              style={{ width: "160px" }}
            />
            <Cascader
              variant="filled"
              options={regionOptions}
              placeholder="Filled"
              style={{ width: "160px" }}
            />
            <Cascader
              variant="borderless"
              options={regionOptions}
              placeholder="Borderless"
              style={{ width: "160px" }}
            />
            <Cascader
              variant="underlined"
              options={regionOptions}
              placeholder="Underlined"
              style={{ width: "160px" }}
            />
          </Flex>
          <Flex gap="small" wrap>
            <Cascader
              status="error"
              options={regionOptions}
              placeholder="Error"
              style={{ width: "160px" }}
            />
            <Cascader
              status="warning"
              options={regionOptions}
              placeholder="Warning"
              style={{ width: "160px" }}
            />
            <Cascader
              disabled
              options={regionOptions}
              placeholder="Disabled"
              style={{ width: "160px" }}
            />
          </Flex>
        </Space>
      ),
    },
  ],
  props: [
    {
      name: "options",
      description: { zh: "可选项数据源", en: "Data options for cascade menus" },
      type: "CascaderOption[]",
    },
    {
      name: "fieldNames",
      description: {
        zh: "自定义 options 中 label、value、children 的字段映射",
        en: "Custom field name mappings for label, value, and children",
      },
      type: "CascaderFieldNames",
      default: '{ label: "label", value: "value", children: "children" }',
    },
    {
      name: "value",
      description: {
        zh: "指定选中项（受控）；多选时为路径二维数组",
        en: "Controlled selected path (or array of paths in multiple mode)",
      },
      type: "CascaderValue | CascaderValue[]",
    },
    {
      name: "defaultValue",
      description: { zh: "默认的选中项", en: "Initial selected path(s)" },
      type: "CascaderValue | CascaderValue[]",
      default: "[]",
    },
    {
      name: "multiple",
      description: { zh: "支持多选节点", en: "Enable multiple selection with checkboxes" },
      type: "boolean",
      default: "false",
    },
    {
      name: "expandTrigger",
      description: {
        zh: "次级菜单的展开方式",
        en: "How sub-menus expand when interacting with options",
      },
      type: '"click" | "hover"',
      default: '"click"',
    },
    {
      name: "changeOnSelect",
      description: {
        zh: "点选每级菜单选项值都会发生变化",
        en: "Change value immediately when selecting any intermediate level",
      },
      type: "boolean",
      default: "false",
    },
    {
      name: "showSearch",
      description: { zh: "在选择框中显示搜索框", en: "Enable keyword search across paths" },
      type: "boolean",
      default: "false",
    },
    {
      name: "allowClear",
      description: { zh: "支持清除当前值", en: "Show clear button when a value is selected" },
      type: "boolean",
      default: "false",
    },
    {
      name: "placeholder",
      description: { zh: "输入框占位文本", en: "Placeholder text" },
      type: "JSX.Element",
    },
    {
      name: "size",
      description: { zh: "输入框尺寸", en: "Control size" },
      type: '"small" | "middle" | "large"',
      default: '"middle"',
    },
    {
      name: "variant",
      description: { zh: "形态变体", en: "Visual variant" },
      type: '"outlined" | "borderless" | "filled" | "underlined"',
      default: '"outlined"',
    },
    {
      name: "status",
      description: { zh: "校验状态", en: "Validation status" },
      type: '"error" | "warning"',
    },
    {
      name: "disabled",
      description: { zh: "禁用选择器", en: "Disable the cascader" },
      type: "boolean",
      default: "false",
    },
    {
      name: "maxTagCount",
      description: {
        zh: "多选时最多显示的标签数量",
        en: "Maximum number of tags shown in multiple mode",
      },
      type: "number",
    },
    {
      name: "placement",
      description: { zh: "浮层预设位置", en: "Dropdown popup placement" },
      type: "PopupPlacement",
      default: '"bottomLeft"',
    },
    {
      name: "open",
      description: { zh: "控制浮层显隐", en: "Controlled dropdown open state" },
      type: "boolean",
    },
    {
      name: "defaultOpen",
      description: { zh: "默认是否展开浮层", en: "Initial dropdown open state" },
      type: "boolean",
      default: "false",
    },
    {
      name: "displayRender",
      description: {
        zh: "选择后展示的渲染函数",
        en: "Custom renderer for the selected path labels",
      },
      type: "(labels: JSX.Element[], selectedOptions?: CascaderOption[]) => JSX.Element",
    },
    {
      name: "loadData",
      description: {
        zh: "动态加载选项的回调，仅对 isLeaf === false 的选项触发",
        en: "Lazy-load callback invoked for options with isLeaf === false",
      },
      type: "(selectedOptions: CascaderOption[]) => void",
    },
    {
      name: "onChange",
      description: {
        zh: "选择完成后的回调",
        en: "Callback invoked when the selected value changes",
      },
      type: "(value: unknown, selectedOptions?: CascaderOption[] | CascaderOption[][]) => void",
    },
    {
      name: "onOpenChange",
      description: {
        zh: "浮层显示隐藏时的回调",
        en: "Callback invoked when the dropdown opens or closes",
      },
      type: "(open: boolean) => void",
    },
    {
      name: "prefixCls",
      description: { zh: "自定义类名前缀", en: "Custom class name prefix" },
      type: "string",
    },
    {
      name: "id",
      description: { zh: "搜索输入框的 id 属性", en: "HTML id passed to the search input" },
      type: "string",
    },
    {
      name: "classes",
      description: { zh: "语义化插槽类名映射", en: "Semantic slot class name overrides" },
      type: "Partial<Record<CascaderSlots, string>>",
    },
    {
      name: "styles",
      description: { zh: "语义化插槽内联样式映射", en: "Semantic slot inline style overrides" },
      type: "Partial<Record<CascaderSlots, JSX.CSSProperties>>",
    },
  ],
  extraTables: [
    {
      id: "cascader-option",
      title: { zh: "CascaderOption", en: "CascaderOption" },
      description: {
        zh: "options 数组中每个节点的数据结构定义。",
        en: "Shape of each option node in the options array.",
      },
      props: [
        {
          name: "value",
          description: { zh: "选项值（唯一标识）", en: "Option value identifier" },
          type: "string | number",
        },
        {
          name: "label",
          description: { zh: "选项显示文本", en: "Display label" },
          type: "JSX.Element",
        },
        {
          name: "disabled",
          description: { zh: "是否禁用该选项", en: "Disable this option" },
          type: "boolean",
          default: "false",
        },
        {
          name: "isLeaf",
          description: {
            zh: "是否为叶子节点；配合 loadData 时设为 false 表示仍有子节点待加载",
            en: "Marks leaf state; set false when children will be loaded via loadData",
          },
          type: "boolean",
        },
        {
          name: "loading",
          description: {
            zh: "异步加载中状态，显示旋转图标",
            en: "Shows a spinning loader icon while fetching children",
          },
          type: "boolean",
          default: "false",
        },
        {
          name: "children",
          description: { zh: "子级选项数组", en: "Nested child option nodes" },
          type: "CascaderOption[]",
        },
      ],
    },
    {
      id: "cascader-field-names",
      title: { zh: "CascaderFieldNames", en: "CascaderFieldNames" },
      description: {
        zh: "自定义 CascaderOption 字段名称映射。",
        en: "Custom property key mapping for CascaderOption objects.",
      },
      props: [
        {
          name: "label",
          description: { zh: "显示文本对应的字段名", en: "Property key for option label" },
          type: "string",
          default: '"label"',
        },
        {
          name: "value",
          description: { zh: "选项值对应的字段名", en: "Property key for option value" },
          type: "string",
          default: '"value"',
        },
        {
          name: "children",
          description: { zh: "子节点数组对应的字段名", en: "Property key for child nodes" },
          type: "string",
          default: '"children"',
        },
      ],
    },
  ],
  semanticSlots: [
    {
      slot: "root",
      description: { zh: "选择器根元素容器", en: "Root selector wrapper element" },
    },
    {
      slot: "popup",
      description: { zh: "下拉级联菜单浮层容器", en: "Dropdown cascade overlay container" },
    },
    {
      slot: "column",
      description: { zh: "每一级选项列（ul 元素）", en: "Each menu column list (ul element)" },
    },
    {
      slot: "option",
      description: {
        zh: "单个选项条目（li 元素）",
        en: "Individual menu option item (li element)",
      },
    },
  ],
  designTokens: [
    {
      name: "--s-color-bg-elevated",
      description: { zh: "下拉面板背景色", en: "Dropdown panel background" },
      type: "color",
      default: "#ffffff / #1f1f1f",
    },
    {
      name: "--s-radius-lg",
      description: { zh: "下拉面板与大号输入框圆角", en: "Dropdown and large input border radius" },
      type: "size",
      default: "8px",
    },
    {
      name: "--s-shadow-secondary",
      description: { zh: "下拉面板阴影", en: "Dropdown elevation shadow" },
      type: "shadow",
      default: "0 6px 16px rgba(0,0,0,0.08)...",
    },
    {
      name: "--s-color-split",
      description: { zh: "列间分隔线颜色", en: "Divider color between menu columns" },
      type: "color",
      default: "rgba(5,5,5,0.06)",
    },
    {
      name: "--s-primary-bg",
      description: { zh: "激活选项背景色", en: "Active option background" },
      type: "color",
      default: "#e6f4ff / #111a2c",
    },
    {
      name: "--s-primary-bg-hover",
      description: { zh: "激活选项悬停背景色", en: "Hovered active option background" },
      type: "color",
      default: "#bae0ff / #112545",
    },
    {
      name: "--s-color-bg-text-hover",
      description: { zh: "普通选项悬停背景色", en: "Hovered option background" },
      type: "color",
      default: "rgba(0,0,0,0.06)",
    },
    {
      name: "--s-color-text-disabled",
      description: { zh: "禁用选项文字颜色", en: "Disabled option text color" },
      type: "color",
      default: "rgba(0,0,0,0.25)",
    },
  ],
  faq: [
    {
      question: {
        zh: "为何点击非叶子节点后 loadData 没有触发？",
        en: "Why is loadData not triggered when clicking a node?",
      },
      answer: {
        zh: "loadData 仅在节点没有 children 且显式设置 isLeaf: false、同时 loading 不为 true 时触发。请确保为需要异步展开的节点添加 isLeaf: false。",
        en: "loadData only fires when the option has no children, explicitly sets isLeaf: false, and is not already loading.",
      },
    },
    {
      question: {
        zh: "如何更新 loadData 中的选项列表以触发视图刷新？",
        en: "How should options be updated inside loadData?",
      },
      answer: {
        zh: "请使用不可变更新（返回新数组和新的选项对象引用）调用 signal 的 setter，避免直接 mutate 原对象，这样 SolidJS 2.0 才能追踪到变更并渲染新列。",
        en: "Update options immutably via the signal setter (creating new array/object references) rather than mutating in place so SolidJS 2.0 reactively renders the new column.",
      },
    },
  ],
};
