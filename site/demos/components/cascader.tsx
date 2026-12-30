import { createSignal } from "solid-js";
import { Cascader, Divider, Flex, Radio, Space, Typography, type CascaderOption } from "@s-design/sui";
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
        children: [{ value: "xihu", label: "West Lake" }],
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
        children: [{ value: "zhonghuamen", label: "Zhong Hua Men" }],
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
        children: [{ value: "xihu", label: "West Lake" }],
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

const multiOptions: CascaderOption[] = [
  {
    value: "light",
    label: "Light",
    children: Array.from({ length: 4 }, (_, i) => ({
      label: `Number ${i}`,
      value: i,
    })),
  },
  {
    value: "bamboo",
    label: "Bamboo",
    children: [
      {
        value: "little",
        label: "Little",
        children: [
          { value: "toy fish", label: "Toy Fish" },
          { value: "toy cards", label: "Toy Cards" },
          { value: "toy bird", label: "Toy Bird" },
        ],
      },
    ],
  },
];

export const cascaderDoc: ComponentDoc = {
  name: "Cascader",
  slug: "cascader",
  category: "data-entry",
  importName: "Cascader",
  subComponents: ["Cascader.Panel"],
  title: { zh: "级联选择", en: "Cascader" },
  description: {
    zh: "级联选择框，用于从多层级关联数据中选择单条或多条路径，支持悬停展开、选择即改变、搜索、动态加载、自定义字段名、前后缀、扩展菜单、面板模式与语义化样式。",
    en: "A cascading selector for picking one or more paths from hierarchical data, supporting hover expand, change-on-select, search, lazy loading, custom field names, prefix/suffix, popupRender, Panel mode, and semantic styling.",
  },
  whenToUse: {
    zh: [
      "需要从一组相关联的数据集合进行选择，例如省市区、公司层级、事物分类等。",
      "从一个较大的数据集合中进行选择时，用多级分类进行分隔，方便选择。",
      "比起 Select 组件，可以在同一个浮层中完成选择，有较好的体验。",
    ],
    en: [
      "When choosing from a set of associated data such as province/city/district or org trees.",
      "When dividing a large hierarchy into multi-column browsing.",
      "When completing hierarchical selection inside one unified popup.",
    ],
  },
  howToUse: {
    description: {
      zh: "通过 options 传入树形选项数组，配合 value / onChange 监听选中路径。",
      en: "Pass hierarchical options and handle selected path updates via value / onChange.",
    },
    code: `import { Cascader } from "@s-design/sui";

export default function App() {
  return <Cascader options={options} placeholder="Please select" />;
}`,
  },
  demos: [
    {
      id: "basic",
      title: { zh: "基本", en: "Basic" },
      description: {
        zh: "省市区级联。",
        en: "Cascade selection box for selecting province/city/district.",
      },
      code: `import { Cascader } from "@s-design/sui";

export default function App() {
  return <Cascader options={options} placeholder="Please select" />;
}`,
      render: () => (
        <Cascader
          options={regionOptions}
          placeholder={t("请选择", "Please select")}
          style={{ width: "240px" }}
        />
      ),
    },
    {
      id: "default-value",
      title: { zh: "默认值", en: "Default value" },
      description: {
        zh: "默认值通过数组的方式指定。",
        en: "Specify default value as an array path.",
      },
      code: `import { Cascader } from "@s-design/sui";

export default function App() {
  return <Cascader defaultValue={["zhejiang", "hangzhou", "xihu"]} options={options} />;
}`,
      render: () => (
        <Cascader
          defaultValue={["zhejiang", "hangzhou", "xihu"]}
          options={regionOptions}
          style={{ width: "240px" }}
        />
      ),
    },
    {
      id: "custom-trigger",
      title: { zh: "可以自定义显示", en: "Custom trigger" },
      description: {
        zh: "切换按钮和结果分开。",
        en: "Separate the trigger element and displayed result.",
      },
      code: `import { createSignal } from "solid-js";
import { Cascader, Typography } from "@s-design/sui";

export default function App() {
  const [text, setText] = createSignal("Unselect");
  return (
    <span>
      {text()} &nbsp;
      <Cascader
        options={options}
        onChange={(_, selectedOptions) => {
          setText((selectedOptions as any[]).map((o) => o.label).join(", "));
        }}
      >
        <Typography.Link>Change city</Typography.Link>
      </Cascader>
    </span>
  );
}`,
      render: () => {
        const [text, setText] = createSignal("Unselect");
        return (
          <span>
            {text()} &nbsp;
            <Cascader
              options={regionOptions}
              onChange={(_, selectedOptions) => {
                if (Array.isArray(selectedOptions)) {
                  setText(
                    (selectedOptions as CascaderOption[]).map((o) => String(o.label)).join(", ")
                  );
                }
              }}
            >
              <Typography.Link>{t("切换城市", "Change city")}</Typography.Link>
            </Cascader>
          </span>
        );
      },
    },
    {
      id: "hover",
      title: { zh: "移入展开", en: "Hover" },
      description: {
        zh: "通过移入展开下级菜单，点击完成选择。",
        en: "Hover to expand sub menus, click to select.",
      },
      code: `import { Cascader } from "@s-design/sui";

export default function App() {
  return <Cascader options={options} expandTrigger="hover" placeholder="Please select" />;
}`,
      render: () => (
        <Cascader
          options={regionOptions}
          expandTrigger="hover"
          placeholder={t("移入展开下级", "Hover to expand")}
          style={{ width: "240px" }}
        />
      ),
    },
    {
      id: "disabled-option",
      title: { zh: "禁用选项", en: "Disabled option" },
      description: {
        zh: "通过指定 options 里的 disabled 字段。",
        en: "Disable options via the disabled field.",
      },
      code: `import { Cascader } from "@s-design/sui";

export default function App() {
  return <Cascader options={disabledOptions} placeholder="Please select" />;
}`,
      render: () => (
        <Cascader
          options={disabledRegionOptions}
          placeholder={t("请选择", "Please select")}
          style={{ width: "240px" }}
        />
      ),
    },
    {
      id: "change-on-select",
      title: { zh: "选择即改变", en: "Change on select" },
      description: {
        zh: "这种交互允许只选中父级选项。",
        en: "Allow selecting intermediate parent options.",
      },
      code: `import { Cascader } from "@s-design/sui";

export default function App() {
  return <Cascader options={options} changeOnSelect placeholder="Please select" />;
}`,
      render: () => (
        <Cascader
          options={regionOptions}
          changeOnSelect
          placeholder={t("可选任意层级", "Select any level")}
          style={{ width: "240px" }}
        />
      ),
    },
    {
      id: "multiple",
      title: { zh: "多选", en: "Multiple" },
      description: { zh: "一次性选择多个选项。", en: "Select multiple hierarchical paths." },
      code: `import { Cascader } from "@s-design/sui";

export default function App() {
  return <Cascader options={multiOptions} multiple maxTagCount="responsive" style={{ width: "100%" }} />;
}`,
      render: () => (
        <Cascader
          options={multiOptions}
          multiple
          placeholder={t("多选", "Multiple")}
          style={{ width: "100%" }}
        />
      ),
    },
    {
      id: "showCheckedStrategy",
      title: { zh: "自定义回填方式", en: "ShowCheckedStrategy" },
      description: {
        zh: "通过 showCheckedStrategy 指定回填父节点还是子节点。",
        en: "Control checked value strategy: SHOW_PARENT or SHOW_CHILD.",
      },
      code: `import { Cascader, Flex } from "@s-design/sui";

export default function App() {
  return (
    <Flex vertical gap="small">
      <Cascader options={multiOptions} multiple showCheckedStrategy={Cascader.SHOW_PARENT} defaultValue={[["bamboo", "little"]]} />
      <Cascader options={multiOptions} multiple showCheckedStrategy={Cascader.SHOW_CHILD} defaultValue={[["light", 0]]} />
    </Flex>
  );
}`,
      render: () => (
        <Flex vertical gap="small">
          <Cascader
            options={multiOptions}
            multiple
            showCheckedStrategy={Cascader.SHOW_PARENT}
            defaultValue={[["bamboo", "little"]]}
          />
          <Cascader
            options={multiOptions}
            multiple
            showCheckedStrategy={Cascader.SHOW_CHILD}
            defaultValue={[["light", 0]]}
          />
        </Flex>
      ),
    },
    {
      id: "size",
      title: { zh: "大小", en: "Size" },
      description: { zh: "不同大小的级联选择器。", en: "Large, medium, and small sizes." },
      code: `import { Cascader, Flex } from "@s-design/sui";

export default function App() {
  return (
    <Flex vertical gap="small">
      <Cascader size="large" options={options} placeholder="Large" />
      <Cascader size="medium" options={options} placeholder="Medium" />
      <Cascader size="small" options={options} placeholder="Small" />
    </Flex>
  );
}`,
      render: () => (
        <Flex vertical gap="small" style={{ width: "240px" }}>
          <Cascader size="large" options={regionOptions} placeholder="Large" />
          <Cascader size="medium" options={regionOptions} placeholder="Medium" />
          <Cascader size="small" options={regionOptions} placeholder="Small" />
        </Flex>
      ),
    },
    {
      id: "custom-render",
      title: { zh: "自定义已选项", en: "Custom render" },
      description: {
        zh: "例如给最后一项加上邮编链接。",
        en: "Customize the rendered text of selected options via displayRender.",
      },
      code: `import { Cascader } from "@s-design/sui";

export default function App() {
  return (
    <Cascader
      defaultValue={["zhejiang", "hangzhou", "xihu"]}
      options={options}
      displayRender={(labels) => labels.join(" > ")}
    />
  );
}`,
      render: () => (
        <Cascader
          defaultValue={["zhejiang", "hangzhou", "xihu"]}
          options={regionOptions}
          style={{ width: "260px" }}
          displayRender={(labels) => labels.map(String).join(" > ")}
        />
      ),
    },
    {
      id: "search",
      title: { zh: "搜索", en: "Search" },
      description: { zh: "可以直接搜索选项并选择。", en: "Search and select options directly." },
      code: `import { Cascader } from "@s-design/sui";

export default function App() {
  return (
    <Cascader
      options={options}
      showSearch={{
        filter: (input, path) =>
          path.some((opt) => String(opt.label).toLowerCase().includes(input.toLowerCase())),
      }}
      placeholder="Please select"
    />
  );
}`,
      render: () => (
        <Cascader
          options={regionOptions}
          style={{ width: "240px" }}
          showSearch={{
            filter: (input, path) =>
              path.some((opt) => String(opt.label).toLowerCase().includes(input.toLowerCase())),
          }}
          placeholder={t("输入关键词搜索", "Search options")}
        />
      ),
    },
    {
      id: "lazy",
      title: { zh: "动态加载选项", en: "Load Options Lazily" },
      description: {
        zh: "使用 loadData 实现动态加载选项。",
        en: "Load child options lazily with loadData.",
      },
      code: `import { createSignal } from "solid-js";
import { Cascader, type CascaderOption } from "@s-design/sui";

export default function App() {
  const [opts, setOpts] = createSignal<CascaderOption[]>([
    { value: "zj", label: "Zhejiang", isLeaf: false },
    { value: "js", label: "Jiangsu", isLeaf: false },
  ]);
  const loadData = (selected: CascaderOption[]) => {
    const target = selected[selected.length - 1];
    target.loading = true;
    setOpts([...opts()]);
    setTimeout(() => {
      target.loading = false;
      target.children = [
        { label: \`\${target.label} City 1\`, value: \`\${target.value}-1\` },
        { label: \`\${target.label} City 2\`, value: \`\${target.value}-2\` },
      ];
      setOpts([...opts()]);
    }, 500);
  };
  return <Cascader options={opts()} loadData={loadData} changeOnSelect />;
}`,
      render: () => {
        const [opts, setOpts] = createSignal<CascaderOption[]>([
          { value: "zj", label: "Zhejiang", isLeaf: false },
          { value: "js", label: "Jiangsu", isLeaf: false },
        ]);
        const loadData = (selected: CascaderOption[]) => {
          const target = selected[selected.length - 1];
          target.loading = true;
          setOpts([...opts()]);
          window.setTimeout(() => {
            target.loading = false;
            target.children = [
              { label: `${target.label} City 1`, value: `${target.value}-1` },
              { label: `${target.label} City 2`, value: `${target.value}-2` },
            ];
            setOpts([...opts()]);
          }, 500);
        };
        return (
          <Cascader
            options={opts()}
            loadData={loadData}
            changeOnSelect
            style={{ width: "240px" }}
          />
        );
      },
    },
    {
      id: "fields-name",
      title: { zh: "自定义字段名", en: "Custom Field Names" },
      description: {
        zh: "自定义字段名：name / code / items。",
        en: "Customize label, value, and children field names.",
      },
      code: `import { Cascader } from "@s-design/sui";

export default function App() {
  return (
    <Cascader
      fieldNames={{ label: "name", value: "code", children: "items" }}
      options={[
        {
          code: "zj",
          name: "Zhejiang",
          items: [{ code: "hz", name: "Hangzhou" }],
        },
      ]}
    />
  );
}`,
      render: () => (
        <Cascader
          style={{ width: "240px" }}
          fieldNames={{ label: "name", value: "code", children: "items" }}
          options={[
            {
              code: "zj",
              name: "Zhejiang",
              items: [{ code: "hz", name: "Hangzhou", items: [{ code: "xh", name: "West Lake" }] }],
            },
          ]}
        />
      ),
    },
    {
      id: "suffix",
      title: { zh: "前后缀", en: "Prefix and Suffix" },
      description: {
        zh: "自定义前缀、后缀及展开图标。",
        en: "Customize prefix, suffix, and expandIcon.",
      },
      code: `import { Cascader, Space } from "@s-design/sui";

export default function App() {
  return (
    <Space wrap>
      <Cascader prefix="Area" options={options} placeholder="Please select" />
      <Cascader suffix="▾" expandIcon="▸" options={options} placeholder="Custom icons" />
    </Space>
  );
}`,
      render: () => (
        <Space wrap>
          <Cascader
            prefix="Area"
            options={regionOptions}
            placeholder="Please select"
            style={{ width: "200px" }}
          />
          <Cascader
            suffix="▾"
            expandIcon="▸"
            options={regionOptions}
            placeholder="Custom icons"
            style={{ width: "200px" }}
          />
        </Space>
      ),
    },
    {
      id: "custom-dropdown",
      title: { zh: "扩展菜单", en: "Custom dropdown" },
      description: {
        zh: "使用 popupRender 对下拉菜单进行自由扩展。",
        en: "Customize popup content via popupRender.",
      },
      code: `import { Cascader, Divider } from "@s-design/sui";

export default function App() {
  return (
    <Cascader
      options={options}
      popupRender={(menus) => (
        <div>
          {menus}
          <Divider style={{ margin: 0 }} />
          <div style={{ padding: "8px 12px" }}>The footer is not very short.</div>
        </div>
      )}
    />
  );
}`,
      render: () => (
        <Cascader
          options={regionOptions}
          style={{ width: "240px" }}
          popupRender={(menus) => (
            <div>
              {menus}
              <Divider style={{ margin: 0 }} />
              <div
                style={{
                  padding: "8px 12px",
                  color: "var(--s-color-text-tertiary)",
                  "font-size": "12px",
                }}
              >
                {t("自定义底部说明区域", "The footer is not very short.")}
              </div>
            </div>
          )}
        />
      ),
    },
    {
      id: "placement",
      title: { zh: "弹出位置", en: "Placement" },
      description: { zh: "通过 placement 手动指定弹出的位置。", en: "Specify popup placement." },
      code: `import { createSignal } from "solid-js";
import { Cascader, Flex, Radio } from "@s-design/sui";

export default function App() {
  const [placement, setPlacement] = createSignal<"topLeft" | "topRight" | "bottomLeft" | "bottomRight">("topLeft");
  return (
    <Flex vertical gap="small">
      <Radio.Group value={placement()} onChange={(e) => setPlacement(e.target.value as any)}>
        <Radio.Button value="topLeft">topLeft</Radio.Button>
        <Radio.Button value="topRight">topRight</Radio.Button>
        <Radio.Button value="bottomLeft">bottomLeft</Radio.Button>
        <Radio.Button value="bottomRight">bottomRight</Radio.Button>
      </Radio.Group>
      <Cascader options={options} placement={placement()} style={{ width: "200px" }} />
    </Flex>
  );
}`,
      render: () => {
        const [placement, setPlacement] = createSignal<
          "topLeft" | "topRight" | "bottomLeft" | "bottomRight"
        >("topLeft");
        return (
          <Flex vertical gap="small">
            <Radio.Group
              value={placement()}
              onChange={(e) =>
                setPlacement(
                  e.target.value as "topLeft" | "topRight" | "bottomLeft" | "bottomRight"
                )
              }
            >
              <Radio.Button value="topLeft">topLeft</Radio.Button>
              <Radio.Button value="topRight">topRight</Radio.Button>
              <Radio.Button value="bottomLeft">bottomLeft</Radio.Button>
              <Radio.Button value="bottomRight">bottomRight</Radio.Button>
            </Radio.Group>
            <Cascader options={regionOptions} placement={placement()} style={{ width: "200px" }} />
          </Flex>
        );
      },
    },
    {
      id: "variant",
      title: { zh: "形态变体", en: "Variants" },
      description: {
        zh: "四种形态变体：outlined、filled、borderless、underlined。",
        en: "Outlined, filled, borderless, and underlined variants.",
      },
      code: `import { Cascader, Space } from "@s-design/sui";

export default function App() {
  return (
    <Space wrap>
      <Cascader variant="outlined" options={options} placeholder="Outlined" />
      <Cascader variant="filled" options={options} placeholder="Filled" />
      <Cascader variant="borderless" options={options} placeholder="Borderless" />
      <Cascader variant="underlined" options={options} placeholder="Underlined" />
    </Space>
  );
}`,
      render: () => (
        <Space wrap>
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
        </Space>
      ),
    },
    {
      id: "status",
      title: { zh: "自定义状态", en: "Status" },
      description: {
        zh: "使用 status 添加校验状态：error 或 warning。",
        en: "Add validation status using error or warning.",
      },
      code: `import { Cascader, Flex } from "@s-design/sui";

export default function App() {
  return (
    <Flex vertical gap="small" style={{ width: "240px" }}>
      <Cascader status="error" options={options} placeholder="Error" />
      <Cascader status="warning" options={options} multiple placeholder="Warning multiple" />
    </Flex>
  );
}`,
      render: () => (
        <Flex vertical gap="small" style={{ width: "240px" }}>
          <Cascader status="error" options={regionOptions} placeholder="Error" />
          <Cascader
            status="warning"
            options={regionOptions}
            multiple
            placeholder="Warning multiple"
          />
        </Flex>
      ),
    },
    {
      id: "style-class",
      title: { zh: "自定义语义结构的样式和类", en: "Custom semantic dom styling" },
      description: {
        zh: "通过 classes 和 styles 自定义语义化结构（支持函数与嵌套 popup 插槽）。",
        en: "Customize semantic DOM slots including nested popup slots via objects or functions.",
      },
      code: `import { Cascader, Flex } from "@s-design/sui";

export default function App() {
  return (
    <Flex vertical gap="small" style={{ width: "260px" }}>
      <Cascader
        options={options}
        styles={{
          root: { "border-color": "#1677ff" },
          popup: { listItem: { "font-weight": "500" } },
        }}
      />
      <Cascader
        multiple
        options={options}
        styles={({ props }) =>
          props.multiple ? { root: { "border-style": "dashed" } } : {}
        }
      />
    </Flex>
  );
}`,
      render: () => (
        <Flex vertical gap="small" style={{ width: "260px" }}>
          <Cascader
            options={regionOptions}
            styles={{
              root: { "border-color": "#1677ff" },
              popup: { listItem: { "font-weight": "500" } },
            }}
          />
          <Cascader
            multiple
            options={regionOptions}
            styles={({ props }) => (props.multiple ? { root: { "border-style": "dashed" } } : {})}
          />
        </Flex>
      ),
    },
    {
      id: "panel",
      title: { zh: "面板使用", en: "Panel" },
      description: { zh: "独立使用 Cascader.Panel 组件。", en: "Standalone Cascader.Panel usage." },
      code: `import { Cascader } from "@s-design/sui";

export default function App() {
  return <Cascader.Panel options={options} />;
}`,
      render: () => (
        <div
          style={{
            border: "1px solid var(--s-color-border)",
            "border-radius": "8px",
            display: "inline-block",
          }}
        >
          <Cascader.Panel options={regionOptions} />
        </div>
      ),
    },
    {
      id: "component-token",
      title: { zh: "组件 Token", en: "Component Token" },
      description: {
        zh: "通过 CSS 变量定制级联选择器的选中背景与面板样式 Token。",
        en: "Customize Cascader selected option background and popup tokens via CSS custom properties.",
      },
      code: `import { Cascader } from "@s-design/sui";

export function CascaderTokenDemo() {
  return (
    <div
      style={{
        "--s-primary-bg": "#fff1f0",
        "--s-primary-bg-hover": "#ffccc7",
        "--s-primary": "#cf1322",
      }}
    >
      <Cascader
        options={options}
        placeholder="Please select"
        onChange={(value) => console.log(value)}
      />
    </div>
  );
}`,
      render: () => (
        <div
          style={{
            "--s-primary-bg": "#fff1f0",
            "--s-primary-bg-hover": "#ffccc7",
            "--s-primary": "#cf1322",
          }}
        >
          <Cascader options={regionOptions} placeholder={t("请选择", "Please select")} />
        </div>
      ),
    },
  ],
  props: [
    {
      name: "allowClear",
      description: { zh: "是否显示清除按钮或配置对象", en: "Show clear button or config" },
      type: "boolean | CascaderAllowClearConfig",
      default: "true",
    },
    {
      name: "changeOnSelect",
      description: { zh: "选择即改变", en: "Change value on every level click" },
      type: "boolean",
      default: "false",
    },
    {
      name: "classes",
      description: { zh: "语义化类名（支持对象/函数及 nested popup）", en: "Semantic class names" },
      type: "Resolvable<CascaderSemanticClasses>",
      default: "-",
    },
    {
      name: "disabled",
      description: { zh: "是否禁用", en: "Disable cascader" },
      type: "boolean",
      default: "false",
    },
    {
      name: "displayRender",
      description: { zh: "选择后展示渲染函数", en: "Custom display text renderer" },
      type: "(labels, selectedOptions) => JSX.Element",
      default: "-",
    },
    {
      name: "expandIcon",
      description: { zh: "次级菜单展开图标", en: "Submenu expand icon" },
      type: "JSX.Element",
      default: "-",
    },
    {
      name: "expandTrigger",
      description: { zh: "展开方式", en: "Expand trigger" },
      type: '"click" | "hover"',
      default: '"click"',
    },
    {
      name: "fieldNames",
      description: { zh: "自定义字段名", en: "Custom field mappings" },
      type: "CascaderFieldNames",
      default: "-",
    },
    {
      name: "loadData",
      description: { zh: "动态加载选项", en: "Lazy load options" },
      type: "(selectedOptions) => void",
      default: "-",
    },
    {
      name: "loadingIcon",
      description: { zh: "动态加载图标", en: "Loading spinner icon" },
      type: "JSX.Element",
      default: "-",
    },
    {
      name: "maxTagCount",
      description: { zh: "最多显示 tag 数", en: "Max visible tags" },
      type: 'number | "responsive"',
      default: "-",
    },
    {
      name: "multiple",
      description: { zh: "是否多选", en: "Multiple selection" },
      type: "boolean",
      default: "false",
    },
    {
      name: "options",
      description: { zh: "数据源", en: "Options tree" },
      type: "CascaderOption[]",
      default: "[]",
    },
    {
      name: "placement",
      description: { zh: "弹出位置", en: "Popup placement" },
      type: "PopupPlacement",
      default: '"bottomLeft"',
    },
    {
      name: "popupRender",
      description: { zh: "扩展弹出菜单", en: "Custom popup wrapper" },
      type: "(menus) => JSX.Element",
      default: "-",
    },
    {
      name: "prefix",
      description: { zh: "前缀", en: "Prefix slot" },
      type: "JSX.Element",
      default: "-",
    },
    {
      name: "showCheckedStrategy",
      description: { zh: "回填策略", en: "Checked value strategy" },
      type: '"SHOW_PARENT" | "SHOW_CHILD"',
      default: '"SHOW_PARENT"',
    },
    {
      name: "showSearch",
      description: { zh: "搜索配置", en: "Search config" },
      type: "boolean | CascaderSearchConfig",
      default: "false",
    },
    {
      name: "size",
      description: { zh: "尺寸", en: "Size" },
      type: '"small" | "medium" | "large"',
      default: '"medium"',
    },
    {
      name: "status",
      description: { zh: "状态", en: "Validation status" },
      type: '"error" | "warning"',
      default: "-",
    },
    {
      name: "styles",
      description: { zh: "语义化样式（支持对象/函数及 nested popup）", en: "Semantic styles" },
      type: "Resolvable<CascaderSemanticStyles>",
      default: "-",
    },
    {
      name: "suffix",
      description: { zh: "后缀", en: "Suffix element or render function" },
      type: "JSX.Element | ((info) => JSX.Element)",
      default: "-",
    },
    {
      name: "variant",
      description: { zh: "形态变体", en: "Variant" },
      type: '"outlined" | "filled" | "borderless" | "underlined"',
      default: '"outlined"',
    },
  ],
  semanticSlots: [
    { slot: "root", description: { zh: "根容器", en: "Root container" } },
    { slot: "prefix", description: { zh: "前缀", en: "Prefix" } },
    { slot: "suffix", description: { zh: "后缀", en: "Suffix" } },
    { slot: "content", description: { zh: "选择器内容区", en: "Selector content" } },
    { slot: "input", description: { zh: "搜索输入框", en: "Search input" } },
    { slot: "placeholder", description: { zh: "占位符", en: "Placeholder" } },
    { slot: "item", description: { zh: "多选标签项", en: "Selected tag item" } },
    { slot: "itemContent", description: { zh: "多选标签内容", en: "Selected tag content" } },
    {
      slot: "itemRemove",
      description: { zh: "多选标签删除按钮", en: "Selected tag remove button" },
    },
    { slot: "clear", description: { zh: "清除按钮", en: "Clear button" } },
    { slot: "popup.root", description: { zh: "弹窗根容器", en: "Popup root" } },
    { slot: "popup.list", description: { zh: "菜单列容器", en: "Menu column list" } },
    { slot: "popup.listItem", description: { zh: "菜单选项", en: "Menu list item" } },
  ],
  designTokens: [
    {
      name: "--s-primary-bg",
      description: { zh: "选中项背景色", en: "Active item background" },
      type: "color",
      default: "#e6f4ff",
    },
    {
      name: "--s-color-bg-elevated",
      description: { zh: "弹出面板背景色", en: "Popup background" },
      type: "color",
      default: "#ffffff",
    },
    {
      name: "--s-color-split",
      description: { zh: "列分割线色", en: "Column divider color" },
      type: "color",
      default: "rgba(5,5,5,0.06)",
    },
  ],
  faq: [
    {
      question: { zh: "如何自定义触发器？", en: "How to use a custom trigger?" },
      answer: {
        zh: "在 <Cascader> 内传入子元素（如 Typography.Link 或 Button），点击子元素即可展开级联面板。",
        en: "Pass children inside <Cascader> such as a link or button to act as the popup trigger.",
      },
    },
  ],
};
