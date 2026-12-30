import { createSignal } from "solid-js";
import { Badge, Button, Descriptions, Flex, Segmented, Tag } from "@s-design/sui";
import { t } from "../../state";
import type { ComponentDoc } from "../types";

export const descriptionsDoc: ComponentDoc = {
  name: "Descriptions",
  slug: "descriptions",
  category: "display",
  title: { zh: "描述列表", en: "Descriptions" },
  description: {
    zh: '成组展示只读字段信息，支持冒号开关、边框表格、尺寸切换、响应式列数、垂直布局及 span="filled" 自动补满。',
    en: 'Read-only key-value summary supporting colon toggle, bordered table, sizes, responsive columns, vertical layout, and span="filled".',
  },
  whenToUse: {
    zh: [
      "在详情页、抽屉或审核面板中成组展示多个只读字段时。",
      "需要在桌面端与移动端间自动调整每行列数（响应式 column 对象）时。",
      '使用 bordered 与 span="filled" 呈现对齐严谨的表格化配置摘要。',
    ],
    en: [
      "To present grouped read-only metadata in detail pages, drawers, or audit views.",
      "When column counts should adapt automatically across breakpoints.",
      'With bordered and span="filled" for structured summary tables with flush rows.',
    ],
  },
  howToUse: {
    description: {
      zh: "向 items 传入标签与内容数组，可通过 column 控制每行列数（支持断点对象），或设置 bordered 开启表格边框。",
      en: "Pass field definitions via items, control columns per row with column (number or breakpoint map), and toggle bordered for table borders.",
    },
    code: `import { Descriptions } from "@s-design/sui";

export function App() {
return (
  <Descriptions
    title="User Info"
    items={[
      { key: "name", label: "Name", children: "Lin Na" },
      { key: "city", label: "City", children: "Hangzhou" },
      { key: "role", label: "Role", children: "Maintainer" },
    ]}
  />
);
}`,
  },
  demos: [
    {
      id: "basic",
      title: { zh: "基础用法与冒号控制", en: "Basic & Colon" },
      description: {
        zh: "无边框默认显示冒号，可通过 colon={false} 关闭。",
        en: "Displays colons by default; toggle with colon prop.",
      },
      code: `import { createSignal } from "solid-js";
import { Button, Descriptions, Flex } from "@s-design/sui";

export function DescriptionsBasicDemo() {
const [colon, setColon] = createSignal(true);

return (
  <Flex vertical gap="small">
    <div>
      <Button size="small" onClick={() => setColon((v) => !v)}>
        colon: {String(colon())}
      </Button>
    </div>
    <Descriptions
      title="User Info"
      colon={colon()}
      items={[
        { key: "1", label: "Name", children: "Lin Na" },
        { key: "2", label: "Phone", children: "1810000000" },
        { key: "3", label: "City", children: "Hangzhou" },
        { key: "4", label: "Note", children: "Core maintainer" },
        { key: "5", label: "Address", span: 2, children: "West Lake District, Hangzhou" },
      ]}
    />
  </Flex>
);
}`,
      render: () => {
        const [colon, setColon] = createSignal(true);
        return (
          <Flex vertical gap="small">
            <div>
              <Button size="small" onClick={() => setColon((v) => !v)}>
                colon: {String(colon())}
              </Button>
            </div>
            <Descriptions
              title={t("用户信息", "User Info")}
              colon={colon()}
              items={[
                { key: "1", label: t("用户名", "Name"), children: "Lin Na" },
                { key: "2", label: t("电话", "Phone"), children: "1810000000" },
                { key: "3", label: t("城市", "City"), children: "Hangzhou" },
                {
                  key: "4",
                  label: t("备注", "Note"),
                  children: t("核心开发者", "Core maintainer"),
                },
                {
                  key: "5",
                  label: t("地址", "Address"),
                  span: 2,
                  children: t("浙江省杭州市西湖区", "West Lake District, Hangzhou"),
                },
              ]}
            />
          </Flex>
        );
      },
    },
    {
      id: "border",
      title: { zh: '带边框与 span="filled"', en: 'Bordered & span="filled"' },
      description: {
        zh: '最后一行使用 span="filled" 自动占满剩余单元格。',
        en: 'Use span="filled" to stretch the final field across remaining columns.',
      },
      code: `import { Badge, Button, Descriptions } from "@s-design/sui";

export function DescriptionsBorderedDemo() {
return (
  <Descriptions
    title="Service Instance"
    extra={<Button size="small">Edit</Button>}
    bordered
    column={2}
    items={[
      { key: "name", label: "Name", children: "s-docs-prod" },
      { key: "status", label: "Status", children: <Badge status="success" text="Running" /> },
      { key: "stack", label: "Stack", children: "SolidJS 2.0 + Vite 8 + Less" },
      { key: "region", label: "Region", children: "ap-east-1" },
      {
        key: "notes",
        label: "Notes",
        span: "filled",
        children: "Automatic WCAG contrast token system powered by CSS variables.",
      },
    ]}
  />
);
}`,
      render: () => (
        <Descriptions
          title={t("服务实例信息", "Service Instance")}
          extra={<Button size="small">{t("编辑", "Edit")}</Button>}
          bordered
          column={2}
          items={[
            { key: "name", label: t("名称", "Name"), children: "s-docs-prod" },
            {
              key: "status",
              label: t("状态", "Status"),
              children: <Badge status="success" text={t("运行中", "Running")} />,
            },
            {
              key: "stack",
              label: t("技术栈", "Stack"),
              children: "SolidJS 2.0 + Vite 8 + Less",
            },
            { key: "region", label: t("区域", "Region"), children: "ap-east-1" },
            {
              key: "notes",
              label: t("备注", "Notes"),
              span: "filled",
              children: t(
                "自动生成对比前景色的 CSS 变量主题系统。",
                "Automatic WCAG contrast token system powered by CSS variables."
              ),
            },
          ]}
        />
      ),
    },
    {
      id: "size",
      title: { zh: "尺寸与边框切换", en: "Sizes & Border Switch" },
      description: {
        zh: "实时切换 default / middle / small 与 bordered 模式。",
        en: "Toggle default, middle, small densities and border mode live.",
      },
      code: `import { createSignal } from "solid-js";
import { Descriptions, Flex, Segmented } from "@s-design/sui";

export function DescriptionsSizesDemo() {
const [size, setSize] = createSignal<"default" | "middle" | "small">("middle");
const [bordered, setBordered] = createSignal(true);

return (
  <Flex vertical gap="middle">
    <Flex gap="middle" wrap>
      <Segmented
        value={size()}
        onChange={(v) => setSize(v as "default" | "middle" | "small")}
        options={["default", "middle", "small"]}
      />
      <Segmented
        value={bordered() ? "bordered" : "plain"}
        onChange={(v) => setBordered(v === "bordered")}
        options={["bordered", "plain"]}
      />
    </Flex>
    <Descriptions
      size={size()}
      bordered={bordered()}
      column={3}
      items={[
        { key: "p", label: "Product", children: "Cloud DB" },
        { key: "b", label: "Billing", children: "Prepaid" },
        { key: "t", label: "Time", children: "18:00:00" },
        { key: "a", label: "Amount", children: "$80.00" },
        { key: "d", label: "Discount", children: "$20.00" },
        { key: "o", label: "Official", children: "$60.00" },
      ]}
    />
  </Flex>
);
}`,
      render: () => {
        const [size, setSize] = createSignal<"default" | "middle" | "small">("middle");
        const [bordered, setBordered] = createSignal(true);
        return (
          <Flex vertical gap="middle">
            <Flex gap="middle" wrap>
              <Segmented
                value={size()}
                onChange={(v) => setSize(v as "default" | "middle" | "small")}
                options={["default", "middle", "small"]}
              />
              <Segmented
                value={bordered() ? "bordered" : "plain"}
                onChange={(v) => setBordered(v === "bordered")}
                options={["bordered", "plain"]}
              />
            </Flex>
            <Descriptions
              size={size()}
              bordered={bordered()}
              column={3}
              items={[
                { key: "p", label: "Product", children: "Cloud DB" },
                { key: "b", label: "Billing", children: "Prepaid" },
                { key: "t", label: "Time", children: "18:00:00" },
                { key: "a", label: "Amount", children: "$80.00" },
                { key: "d", label: "Discount", children: "$20.00" },
                { key: "o", label: "Official", children: "$60.00" },
              ]}
            />
          </Flex>
        );
      },
    },
    {
      id: "responsive",
      title: { zh: "响应式列数", en: "Responsive Columns" },
      description: {
        zh: "缩放窗口自动从 1 列自适应到 4 列。",
        en: "Reflows automatically from 1 column on mobile to 4 on desktop.",
      },
      code: `import { Descriptions } from "@s-design/sui";

export function DescriptionsResponsiveDemo() {
return (
  <Descriptions
    bordered
    size="small"
    column={{ xs: 1, sm: 2, md: 3, xl: 4 }}
    items={[
      { key: "1", label: "CPU", children: "4 vCPU" },
      { key: "2", label: "Memory", children: "16 GiB" },
      { key: "3", label: "Disk", children: "200 GiB" },
      { key: "4", label: "Network", children: "10 Gbps" },
    ]}
  />
);
}`,
      render: () => (
        <Descriptions
          bordered
          size="small"
          column={{ xs: 1, sm: 2, md: 3, xl: 4 }}
          items={[
            { key: "1", label: "CPU", children: "4 vCPU" },
            { key: "2", label: "Memory", children: "16 GiB" },
            { key: "3", label: "Disk", children: "200 GiB" },
            { key: "4", label: "Network", children: "10 Gbps" },
          ]}
        />
      ),
    },
    {
      id: "vertical-border",
      title: { zh: "垂直带边框的", en: "Vertical Bordered" },
      description: {
        zh: "垂直带边框和背景颜色的列表。",
        en: "Descriptions with vertical layout, border and background color.",
      },
      code: `import { Descriptions } from "@s-design/sui";

export function DescriptionsVerticalBorderDemo() {
  return (
    <Descriptions
      title="User Info"
      layout="vertical"
      bordered
      items={[
        { key: "1", label: "Product", children: "Cloud Database" },
        { key: "2", label: "Billing", children: "Prepaid" },
        { key: "3", label: "Time", children: "18:00:00" },
      ]}
    />
  );
}`,
      render: () => (
        <Descriptions
          title={t("用户信息", "User Info")}
          layout="vertical"
          bordered
          items={[
            { key: "1", label: t("产品", "Product"), children: "Cloud Database" },
            { key: "2", label: t("计费", "Billing"), children: "Prepaid" },
            { key: "3", label: t("时间", "Time"), children: "18:00:00" },
          ]}
        />
      ),
    },
    {
      id: "sfc",
      title: { zh: "声明式子组件模式", en: "Declarative Item Mode" },
      description: {
        zh: "使用 Descriptions.Item 子组件声明式定义描述项。",
        en: "Define items declaratively using Descriptions.Item.",
      },
      code: `import { Descriptions } from "@s-design/sui";

export function DescriptionsSfcDemo() {
  return (
    <Descriptions title="Account" bordered column={2}>
      <Descriptions.Item label="Username">Zhou Maomao</Descriptions.Item>
      <Descriptions.Item label="Telephone">1810000000</Descriptions.Item>
      <Descriptions.Item label="Live" span={2}>Hangzhou, Zhejiang</Descriptions.Item>
    </Descriptions>
  );
}`,
      render: () => (
        <Descriptions title={t("账户", "Account")} bordered column={2}>
          <Descriptions.Item label={t("用户名", "Username")}>Zhou Maomao</Descriptions.Item>
          <Descriptions.Item label={t("电话", "Telephone")}>1810000000</Descriptions.Item>
          <Descriptions.Item label={t("居住地", "Live")} span={2}>
            Hangzhou, Zhejiang
          </Descriptions.Item>
        </Descriptions>
      ),
    },
    {
      id: "block",
      title: { zh: "整行", en: "Filled Row" },
      description: {
        zh: '使用 span="filled" 使最后一项自动填充整行剩余空间。',
        en: 'Use span="filled" to make an item span all remaining columns.',
      },
      code: `import { Descriptions } from "@s-design/sui";

export function DescriptionsBlockDemo() {
  return (
    <Descriptions
      bordered
      column={3}
      items={[
        { key: "1", label: "Name", children: "SUI Design" },
        { key: "2", label: "Version", span: "filled", children: "6.0.0" },
        { key: "3", label: "Description", span: "filled", children: "Full-row filled metadata field." },
      ]}
    />
  );
}`,
      render: () => (
        <Descriptions
          bordered
          column={3}
          items={[
            { key: "1", label: t("名称", "Name"), children: "SUI Design" },
            { key: "2", label: t("版本", "Version"), span: "filled", children: "6.0.0" },
            {
              key: "3",
              label: t("说明", "Description"),
              span: "filled",
              children: t("自动占满整行的描述项。", "Full-row filled metadata field."),
            },
          ]}
        />
      ),
    },
    {
      id: "style-class",
      title: { zh: "自定义语义结构的样式和类", en: "Custom semantic styles & classes" },
      description: {
        zh: "通过 classes 和 styles 自定义 root、header、title、label、content 插槽。",
        en: "Customize root, header, title, label, and content semantic slots.",
      },
      code: `import { Descriptions } from "@s-design/sui";

export function DescriptionsStyleClassDemo() {
  return (
    <Descriptions
      title="Styled Descriptions"
      bordered
      styles={{
        title: { color: "var(--s-primary)" },
        label: { "font-weight": 600 },
        content: { color: "var(--s-color-text-secondary)" },
      }}
      items={[
        { key: "1", label: "Env", children: "Production" },
        { key: "2", label: "Region", children: "us-east-1" },
      ]}
    />
  );
}`,
      render: () => (
        <Descriptions
          title={t("自定义样式描述列表", "Styled Descriptions")}
          bordered
          styles={{
            title: { color: "var(--s-primary)" },
            label: { "font-weight": 600 },
            content: { color: "var(--s-color-text-secondary)" },
          }}
          items={[
            { key: "1", label: "Env", children: "Production" },
            { key: "2", label: "Region", children: "us-east-1" },
          ]}
        />
      ),
    },
    {
      id: "vertical",
      title: { zh: "垂直布局（常规与带边框）", en: "Vertical Layout" },
      description: {
        zh: 'layout="vertical" 将标签置于内容上方。',
        en: "Stack labels cleanly above values in plain or bordered tables.",
      },
      code: `import { Descriptions, Flex, Tag } from "@s-design/sui";

export function DescriptionsVerticalDemo() {
return (
  <Flex vertical gap="large">
    <Descriptions
      layout="vertical"
      column={3}
      items={[
        { key: "1", label: "Plan", children: "Pro Team" },
        { key: "2", label: "Seats", children: "50" },
        { key: "3", label: "Status", children: <Tag color="green">Active</Tag> },
      ]}
    />
    <Descriptions
      layout="vertical"
      bordered
      size="small"
      column={2}
      items={[
        { key: "1", label: "Endpoint", children: "https://api.example.com" },
        { key: "2", label: "TLS", children: "1.3" },
        {
          key: "3",
          label: "Description",
          span: "filled",
          children: "Bordered vertical layout with clean single outer border.",
        },
      ]}
    />
  </Flex>
);
}`,
      render: () => (
        <Flex vertical gap="large">
          <Descriptions
            layout="vertical"
            column={3}
            items={[
              { key: "1", label: t("方案名称", "Plan"), children: "Pro Team" },
              { key: "2", label: t("成员上限", "Seats"), children: "50" },
              { key: "3", label: t("状态", "Status"), children: <Tag color="green">Active</Tag> },
            ]}
          />
          <Descriptions
            layout="vertical"
            bordered
            size="small"
            column={2}
            items={[
              { key: "1", label: "Endpoint", children: "https://api.example.com" },
              { key: "2", label: "TLS", children: "1.3" },
              {
                key: "3",
                label: "Description",
                span: "filled",
                children: t(
                  "垂直带边框表格无多余右边界线。",
                  "Bordered vertical layout with clean single outer border."
                ),
              },
            ]}
          />
        </Flex>
      ),
    },
  ],
  props: [
    {
      name: "title",
      description: { zh: "描述列表的标题，显示在最顶部", en: "Title displayed at the top" },
      type: "JSX.Element",
    },
    {
      name: "extra",
      description: {
        zh: "描述列表的操作区域，显示在右上方",
        en: "Action area at the top-right corner",
      },
      type: "JSX.Element",
    },
    {
      name: "items",
      description: { zh: "描述项配置数组", en: "Array of description items" },
      type: "DescriptionsItemType[]",
    },
    {
      name: "bordered",
      description: {
        zh: "是否展示边框（开启后强制隐藏冒号）",
        en: "Render bordered table layout (hides colons automatically)",
      },
      type: "boolean",
      default: "false",
    },
    {
      name: "colon",
      description: {
        zh: "配置 label 后是否显示冒号",
        en: "Display trailing colon after labels in borderless mode",
      },
      type: "boolean",
      default: "true",
    },
    {
      name: "column",
      description: {
        zh: "一行的项数，支持数字或响应式断点映射",
        en: "Items per row as a number or responsive breakpoint map",
      },
      type: "number | Partial<Record<Breakpoint, number>>",
      default: "3",
    },
    {
      name: "layout",
      description: { zh: "描述布局方向", en: "Horizontal or vertical item layout" },
      type: "'horizontal' | 'vertical'",
      default: "'horizontal'",
    },
    {
      name: "size",
      description: { zh: "设置列表密度尺寸", en: "List spacing density" },
      type: "'default' | 'middle' | 'small'",
      default: "'default'",
    },
    {
      name: "classes",
      description: { zh: "语义化插槽类名映射", en: "Semantic class names map" },
      type: "SemanticClassNames<DescriptionsSlots>",
    },
    {
      name: "styles",
      description: { zh: "语义化插槽样式映射", en: "Semantic inline styles map" },
      type: "SemanticStyles<DescriptionsSlots>",
    },
  ],
  extraTables: [
    {
      id: "descriptions-item-type",
      title: { zh: "DescriptionsItemType", en: "DescriptionsItemType" },
      props: [
        {
          name: "key",
          description: { zh: "条目可选键名", en: "Optional unique key" },
          type: "string | number",
        },
        {
          name: "label",
          description: { zh: "内容的描述标签", en: "Field label element" },
          type: "JSX.Element",
        },
        {
          name: "children",
          description: { zh: "描述项展示内容", en: "Field value element" },
          type: "JSX.Element",
        },
        {
          name: "span",
          description: {
            zh: '包含列的数量，传入 "filled" 自动铺满当前行剩余空间',
            en: 'Number of columns spanned; "filled" stretches across the rest of the row',
          },
          type: "number | 'filled'",
          default: "1",
        },
        {
          name: "labelStyle",
          description: { zh: "自定义标签单元格样式", en: "Inline style for the label cell" },
          type: "CSSProperties",
        },
        {
          name: "contentStyle",
          description: { zh: "自定义内容单元格样式", en: "Inline style for the content cell" },
          type: "CSSProperties",
        },
      ],
    },
  ],
  semanticSlots: [
    {
      slot: "root",
      description: { zh: "根容器 (.s-descriptions)", en: "Root wrapper (.s-descriptions)" },
    },
    {
      slot: "header",
      description: {
        zh: "头部栏 (.s-descriptions-header)",
        en: "Header container (.s-descriptions-header)",
      },
    },
    {
      slot: "title",
      description: {
        zh: "标题文本 (.s-descriptions-title)",
        en: "Title node (.s-descriptions-title)",
      },
    },
    {
      slot: "extra",
      description: {
        zh: "右上角操作区 (.s-descriptions-extra)",
        en: "Extra wrapper (.s-descriptions-extra)",
      },
    },
    {
      slot: "view",
      description: {
        zh: "表格外层容器 (.s-descriptions-view)",
        en: "Table viewport wrapper (.s-descriptions-view)",
      },
    },
    {
      slot: "row",
      description: {
        zh: "表格行 (.s-descriptions-row)",
        en: "Table row (.s-descriptions-row)",
      },
    },
    {
      slot: "label",
      description: {
        zh: "标签单元格 (.s-descriptions-item-label)",
        en: "Label cell (.s-descriptions-item-label)",
      },
    },
    {
      slot: "content",
      description: {
        zh: "内容单元格 (.s-descriptions-item-content)",
        en: "Content cell (.s-descriptions-item-content)",
      },
    },
  ],
  designTokens: [
    {
      name: "--s-color-text",
      description: { zh: "标题与字段值文字色", en: "Title and value text color" },
      type: "color",
      default: "rgba(0, 0, 0, 0.88) / rgba(255, 255, 255, 0.85) (dark)",
    },
    {
      name: "--s-color-text-tertiary",
      description: { zh: "字段标签文字色", en: "Field label text color" },
      type: "color",
      default: "rgba(0, 0, 0, 0.45) / rgba(255, 255, 255, 0.45) (dark)",
    },
    {
      name: "--s-color-split",
      description: { zh: "bordered 模式表格边框线色", en: "Bordered table grid divider color" },
      type: "color",
      default: "rgba(5, 5, 5, 0.06) / rgba(253, 253, 253, 0.12) (dark)",
    },
    {
      name: "--s-color-fill-alter",
      description: { zh: "bordered 模式标签列背景色", en: "Bordered label cell background" },
      type: "color",
      default: "rgba(0, 0, 0, 0.02) / rgba(255, 255, 255, 0.04) (dark)",
    },
    {
      name: "--s-radius-lg",
      description: { zh: "bordered 外框圆角", en: "Bordered outer container radius" },
      type: "px",
      default: "8px",
    },
    {
      name: "--s-font-size",
      description: { zh: "单元格文字字号", en: "Table cell font size" },
      type: "px",
      default: "14px",
    },
    {
      name: "--s-font-size-lg",
      description: { zh: "列表标题字号", en: "Header title font size" },
      type: "px",
      default: "16px",
    },
  ],
  faq: [
    {
      question: {
        zh: "为什么最后一项没有设置 span 也会占满整行？",
        en: "Why does the last item stretch to fill remaining columns even without span?",
      },
      answer: {
        zh: "Descriptions 在行排布计算中会自动将最后一项的 colSpan 扩展至 maxCols - used，避免 bordered 表格末尾出现空白缺角。",
        en: "Descriptions automatically expands the final item's colSpan to fill remaining columns so bordered rows remain flush.",
      },
    },
  ],
};
