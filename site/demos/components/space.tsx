import { createSignal } from "solid-js";
import { Button, Divider, Flex, Segmented, Space } from "@s-design/sui";
import { t } from "../../state";
import type { ComponentDoc } from "../types";

export const spaceDoc: ComponentDoc = {
  name: "Space",
  slug: "space",
  category: "layout",
  importName: "Space",
  subComponents: ["Space.Compact"],
  title: { zh: "间距", en: "Space" },
  description: {
    zh: "设置组件之间的统一间距，支持预设/自定义或双向 [水平, 垂直] 尺寸、方向、对齐、split 分隔符以及 Space.Compact 紧凑组合。",
    en: "Consistent spacing utility supporting preset, numeric, or [horizontal, vertical] tuple sizes, direction, align, split separators, and Space.Compact joined groups.",
  },
  whenToUse: {
    zh: [
      "让一组相邻按钮、标签或控件保持一致的水平或垂直间距时。",
      "需要在每个子项之间自动插入分隔线或自定义分隔符（split）时。",
      "通过 Space.Compact 将多个按钮或表单控件首尾无缝拼接为一体时。",
    ],
    en: [
      "To keep adjacent buttons, tags, or controls evenly spaced horizontally or vertically.",
      "To insert dividers or custom separator nodes automatically between items with split.",
      "To join buttons or form controls seamlessly into a single bar using Space.Compact.",
    ],
  },
  howToUse: {
    description: {
      zh: "包裹任意相邻子元素并设置 size、direction 或 split；紧凑连接场景使用 Space.Compact。",
      en: "Wrap sibling elements with Space to apply size, direction, or split; use Space.Compact for joined control groups.",
    },
    code: `import { Button, Divider, Space } from "@s-design/sui";

export function App() {
return (
  <Space split={<Divider type="vertical" />} size="middle">
    <Button type="link">Edit</Button>
    <Button type="link">Duplicate</Button>
    <Button type="link" danger>
      Delete
    </Button>
  </Space>
);
}`,
  },
  demos: [
    {
      id: "basic",
      title: { zh: "基本用法", en: "Basic Usage" },
      description: {
        zh: "相邻组件水平间距。",
        en: "Crowded components horizontal spacing.",
      },
      code: `import { Button, Space } from "@s-design/sui";

export function BasicSpaceDemo() {
  return (
    <Space>
      <span>Space</span>
      <Button type="primary">Button</Button>
      <Button>Confirm</Button>
      <Button type="dashed">Dashed</Button>
    </Space>
  );
}`,
      render: () => (
        <Space>
          <span>Space</span>
          <Button type="primary">Button</Button>
          <Button>Confirm</Button>
          <Button type="dashed">Dashed</Button>
        </Space>
      ),
    },
    {
      id: "vertical",
      title: { zh: "垂直间距", en: "Vertical Space" },
      description: {
        zh: '设置 orientation="vertical"（或 vertical 简写）让子项垂直排列并占满容器宽度。',
        en: 'Use orientation="vertical" (or vertical shorthand) for stacked full-width items.',
      },
      code: `import { Button, Space } from "@s-design/sui";

export function VerticalSpaceDemo() {
  return (
    <Space orientation="vertical" size="middle">
      <Button type="primary">Step 1: Prepare</Button>
      <Button>Step 2: Validate</Button>
      <Button type="dashed">Step 3: Deploy</Button>
    </Space>
  );
}`,
      render: () => (
        <Space orientation="vertical" size="middle">
          <Button type="primary">{t("步骤 1：准备数据", "Step 1: Prepare")}</Button>
          <Button>{t("步骤 2：校验格式", "Step 2: Validate")}</Button>
          <Button type="dashed">{t("步骤 3：发布部署", "Step 3: Deploy")}</Button>
        </Space>
      ),
    },
    {
      id: "size",
      title: { zh: "间距大小", en: "Space Size" },
      description: {
        zh: "预设 small (8px) / middle (16px) / large (24px) 或自定义像素数值。",
        en: "Switch between small (8px), middle (16px), large (24px), or a numeric pixel gap.",
      },
      code: `import { createSignal } from "solid-js";
import { Button, Flex, Segmented, Space } from "@s-design/sui";

export function SizeSpaceDemo() {
  const [size, setSize] = createSignal<"small" | "middle" | "large" | number>("small");

  return (
    <Flex vertical gap="middle">
      <Segmented
        value={String(size())}
        onChange={(v) => setSize(v === "28" ? 28 : (v as "small" | "middle" | "large"))}
        options={["small", "middle", "large", "28"]}
      />
      <Space size={size()}>
        <Button type="primary">Primary</Button>
        <Button>Default</Button>
        <Button type="dashed">Dashed</Button>
        <Button type="link">Link</Button>
      </Space>
    </Flex>
  );
}`,
      render: () => {
        const [size, setSize] = createSignal<"small" | "middle" | "large" | number>("small");
        return (
          <Flex vertical gap="middle">
            <Segmented
              value={String(size())}
              onChange={(v) => setSize(v === "28" ? 28 : (v as "small" | "middle" | "large"))}
              options={["small", "middle", "large", "28"]}
            />
            <Space size={size()}>
              <Button type="primary">Primary</Button>
              <Button>Default</Button>
              <Button type="dashed">Dashed</Button>
              <Button type="link">Link</Button>
            </Space>
          </Flex>
        );
      },
    },
    {
      id: "align",
      title: { zh: "对齐方式", en: "Align" },
      description: {
        zh: "对比 start / center / end / baseline / stretch 五种交叉轴对齐效果。",
        en: "Compare start, center, end, baseline, and stretch cross-axis alignments.",
      },
      code: `import { Button, Flex, Space } from "@s-design/sui";

const modes = ["start", "center", "end", "baseline", "stretch"] as const;

export function AlignSpaceDemo() {
  return (
    <Flex gap="middle" wrap>
      {modes.map((align) => (
        <div
          style={{
            padding: "8px 12px",
            border: "1px dashed var(--s-color-border)",
            "border-radius": "6px",
          }}
        >
          <Space align={align}>
            <span style={{ "font-size": "12px", color: "var(--s-color-text-tertiary)" }}>
              {align}
            </span>
            <Button type="primary" size="small">
              Btn
            </Button>
            <div
              style={{
                padding: "14px 10px",
                background: "var(--s-color-fill-tertiary)",
                "border-radius": "4px",
              }}
            >
              Block
            </div>
          </Space>
        </div>
      ))}
    </Flex>
  );
}`,
      render: () => (
        <Flex gap="middle" wrap>
          {(["start", "center", "end", "baseline", "stretch"] as const).map((a) => (
            <div
              style={{
                padding: "8px 12px",
                border: "1px dashed var(--s-color-border)",
                "border-radius": "6px",
              }}
            >
              <Space align={a}>
                <span style={{ "font-size": "12px", color: "var(--s-color-text-tertiary)" }}>
                  {a}
                </span>
                <Button type="primary" size="small">
                  Btn
                </Button>
                <div
                  style={{
                    padding: "14px 10px",
                    background: "var(--s-color-fill-tertiary)",
                    "border-radius": "4px",
                  }}
                >
                  Block
                </div>
              </Space>
            </div>
          ))}
        </Flex>
      ),
    },
    {
      id: "wrap",
      title: { zh: "自动换行", en: "Wrap" },
      description: {
        zh: "自动换行并支持 [columnGap, rowGap] 双向间距元组。",
        en: "Automatically wraps items across rows with optional [columnGap, rowGap] tuple.",
      },
      code: `import { Button, Space } from "@s-design/sui";

export function WrapSpaceDemo() {
  return (
    <Space wrap size={[8, 12]}>
      {Array.from({ length: 14 }, (_, i) => (
        <Button size="small">Button {i + 1}</Button>
      ))}
    </Space>
  );
}`,
      render: () => (
        <Space wrap size={[8, 12]}>
          {Array.from({ length: 14 }, (_, i) => (
            <Button size="small">Button {i + 1}</Button>
          ))}
        </Space>
      ),
    },
    {
      id: "separator",
      title: { zh: "分隔符", en: "Separator" },
      description: {
        zh: "通过 separator（或别名 split）在相邻组件间插入分隔元素。",
        en: "Insert separator nodes between children using separator (or its alias split).",
      },
      code: `import { Button, Divider, Space } from "@s-design/sui";

export function SeparatorSpaceDemo() {
  return (
    <Space separator={<Divider orientation="vertical" />}>
      <Button type="link">Edit</Button>
      <Button type="link">Duplicate</Button>
      <Button type="link" danger>
        Delete
      </Button>
    </Space>
  );
}`,
      render: () => (
        <Space separator={<Divider orientation="vertical" />}>
          <Button type="link">{t("编辑", "Edit")}</Button>
          <Button type="link">{t("复制", "Duplicate")}</Button>
          <Button type="link" danger>
            {t("删除", "Delete")}
          </Button>
        </Space>
      ),
    },
    {
      id: "compact",
      title: { zh: "紧凑布局组合", en: "Compact Mode" },
      description: {
        zh: "使用 Space.Compact 将表单控件与按钮无缝拼接为一体。",
        en: "Combine controls seamlessly using Space.Compact.",
      },
      code: `import { Button, Flex, Space } from "@s-design/sui";

export function CompactSpaceDemo() {
  return (
    <Flex vertical gap="small">
      <Space.Compact block>
        <Button>One</Button>
        <Button>Two</Button>
        <Button type="primary">Three</Button>
      </Space.Compact>
      <Space.Compact size="small">
        <Button>Left</Button>
        <Button>Center</Button>
        <Button>Right</Button>
      </Space.Compact>
    </Flex>
  );
}`,
      render: () => (
        <Flex vertical gap="small">
          <Space.Compact block>
            <Button>One</Button>
            <Button>Two</Button>
            <Button type="primary">Three</Button>
          </Space.Compact>
          <Space.Compact size="small">
            <Button>Left</Button>
            <Button>Center</Button>
            <Button>Right</Button>
          </Space.Compact>
        </Flex>
      ),
    },
    {
      id: "compact-buttons",
      title: { zh: "Button 紧凑布局", en: "Button Compact Mode" },
      description: {
        zh: "演示实心主按钮与默认按钮在紧凑组合中的无缝衔接与分割线。",
        en: "Shows joined solid and outlined buttons inside Space.Compact.",
      },
      code: `import { Button, Flex, Space } from "@s-design/sui";

export function CompactButtonsDemo() {
  return (
    <Flex vertical gap="small">
      <Space.Compact>
        <Button type="primary">Button 1</Button>
        <Button type="primary">Button 2</Button>
        <Button type="primary">Button 3</Button>
      </Space.Compact>
      <Space.Compact>
        <Button>Button 1</Button>
        <Button>Button 2</Button>
        <Button>Button 3</Button>
        <Button danger>Danger</Button>
      </Space.Compact>
    </Flex>
  );
}`,
      render: () => (
        <Flex vertical gap="small">
          <Space.Compact>
            <Button type="primary">Button 1</Button>
            <Button type="primary">Button 2</Button>
            <Button type="primary">Button 3</Button>
          </Space.Compact>
          <Space.Compact>
            <Button>Button 1</Button>
            <Button>Button 2</Button>
            <Button>Button 3</Button>
            <Button danger>Danger</Button>
          </Space.Compact>
        </Flex>
      ),
    },
    {
      id: "compact-button-vertical",
      title: { zh: "垂直方向紧凑布局", en: "Vertical Compact Mode" },
      description: {
        zh: '设置 orientation="vertical" 或 vertical 让紧凑按钮组纵向排列。',
        en: 'Use orientation="vertical" or vertical for stacked compact buttons.',
      },
      code: `import { Button, Space } from "@s-design/sui";

export function VerticalCompactDemo() {
  return (
    <Space size="large">
      <Space.Compact vertical>
        <Button>Button 1</Button>
        <Button>Button 2</Button>
        <Button>Button 3</Button>
      </Space.Compact>
      <Space.Compact orientation="vertical">
        <Button type="primary">Top</Button>
        <Button type="primary">Middle</Button>
        <Button type="primary">Bottom</Button>
      </Space.Compact>
    </Space>
  );
}`,
      render: () => (
        <Space size="large">
          <Space.Compact vertical>
            <Button>Button 1</Button>
            <Button>Button 2</Button>
            <Button>Button 3</Button>
          </Space.Compact>
          <Space.Compact orientation="vertical">
            <Button type="primary">{t("顶部", "Top")}</Button>
            <Button type="primary">{t("中部", "Middle")}</Button>
            <Button type="primary">{t("底部", "Bottom")}</Button>
          </Space.Compact>
        </Space>
      ),
    },
    {
      id: "style-class",
      title: { zh: "自定义语义结构的样式和类", en: "Custom semantic dom styling" },
      description: {
        zh: "通过 classes 与 styles（对象或函数）定制 root、item、separator 插槽。",
        en: "Customize root, item, and separator slots via object or function classes and styles.",
      },
      code: `import { Button, Divider, Space } from "@s-design/sui";

export function SemanticSpaceDemo() {
  return (
    <Space
      size="middle"
      separator={<Divider orientation="vertical" />}
      classes={{ root: "demo-space-root", item: "demo-space-item" }}
      styles={({ props }) => ({
        root: {
          padding: "8px 12px",
          border: "1px dashed var(--s-primary-border)",
          "border-radius": "var(--s-radius)",
        },
        separator: {
          color: props.size === "middle" ? "var(--s-primary)" : "var(--s-color-split)",
        },
      })}
    >
      <Button size="small">One</Button>
      <Button size="small" type="primary">
        Two
      </Button>
      <Button size="small">Three</Button>
    </Space>
  );
}`,
      render: () => (
        <Space
          size="middle"
          separator={<Divider orientation="vertical" />}
          classes={{ root: "demo-space-root", item: "demo-space-item" }}
          styles={({ props }) => ({
            root: {
              padding: "8px 12px",
              border: "1px dashed var(--s-primary-border)",
              "border-radius": "var(--s-radius)",
            },
            separator: {
              color: props.size === "middle" ? "var(--s-primary)" : "var(--s-color-split)",
            },
          })}
        >
          <Button size="small">One</Button>
          <Button size="small" type="primary">
            Two
          </Button>
          <Button size="small">Three</Button>
        </Space>
      ),
    },
  ],
  props: [
    {
      name: "size",
      description: {
        zh: "间距大小（small: 8px, middle: 16px, large: 24px），或 [columnGap, rowGap] 元组",
        en: "Gap size (small: 8px, middle: 16px, large: 24px) or [columnGap, rowGap] tuple",
      },
      type: "SpaceSize | [SpaceSize, SpaceSize]",
      default: "'small'",
    },
    {
      name: "orientation",
      description: {
        zh: "间距方向（优先级高于 vertical 与 direction）",
        en: "Spacing direction (takes precedence over vertical and direction)",
      },
      type: "'horizontal' | 'vertical'",
      default: "'horizontal'",
    },
    {
      name: "vertical",
      description: {
        zh: "是否垂直，和 orientation 同时配置以 orientation 优先",
        en: "Whether vertical; orientation takes precedence if both are set",
      },
      type: "boolean",
      default: "false",
    },
    {
      name: "separator",
      description: {
        zh: "子项之间插入的分隔节点（split 的 antdv-next 标准名称）",
        en: "Separator element inserted between children (canonical alias for split)",
      },
      type: "JSX.Element",
    },
    {
      name: "direction",
      description: { zh: "间距方向", en: "Spacing direction" },
      type: "'horizontal' | 'vertical'",
      default: "'horizontal'",
    },
    {
      name: "align",
      description: {
        zh: "对齐方式（水平方向默认 center，垂直方向默认不设置）",
        en: "Alignment (defaults to 'center' when horizontal, undefined when vertical)",
      },
      type: "'start' | 'end' | 'center' | 'baseline' | 'stretch'",
    },
    {
      name: "split",
      description: {
        zh: "子项之间插入的分隔节点",
        en: "Separator element inserted between children",
      },
      type: "JSX.Element",
    },
    {
      name: "wrap",
      description: { zh: "是否自动换行", en: "Allow items to wrap across lines" },
      type: "boolean",
      default: "false",
    },
    {
      name: "class",
      description: { zh: "根节点类名", en: "Root element class name" },
      type: "string",
    },
    {
      name: "style",
      description: { zh: "根节点内联样式", en: "Root element inline style" },
      type: "JSX.CSSProperties | string",
    },
    {
      name: "classes",
      description: {
        zh: "语义化插槽类名映射（root / item / separator）",
        en: "Semantic slot class name map (root / item / separator)",
      },
      type: "SemanticClassNames<SpaceSlots>",
    },
    {
      name: "styles",
      description: {
        zh: "语义化插槽行内样式映射（root / item / separator）",
        en: "Semantic slot inline style map (root / item / separator)",
      },
      type: "SemanticStyles<SpaceSlots>",
    },
  ],
  extraTables: [
    {
      id: "space-compact-props",
      title: { zh: "Space.Compact 属性", en: "Space.Compact Props" },
      description: {
        zh: '通过 SpaceCompactContext 向下同步紧凑尺寸与方向，根节点渲染 role="group"。',
        en: 'Shares compact size and direction via SpaceCompactContext and renders role="group".',
      },
      props: [
        {
          name: "block",
          description: {
            zh: "将宽度调整为其父容器宽度",
            en: "Expand width to fill parent container",
          },
          type: "boolean",
          default: "false",
        },
        {
          name: "direction",
          description: { zh: "指定排列方向", en: "Layout orientation" },
          type: "'horizontal' | 'vertical'",
          default: "'horizontal'",
        },
        {
          name: "size",
          description: {
            zh: "统一子组件尺寸（未指定时回退到 ConfigProvider.componentSize）",
            en: "Shared child control size (falls back to ConfigProvider componentSize)",
          },
          type: "'small' | 'middle' | 'large'",
        },
        {
          name: "class",
          description: { zh: "根节点类名", en: "Root element class name" },
          type: "string",
        },
        {
          name: "style",
          description: { zh: "根节点内联样式", en: "Root element inline style" },
          type: "JSX.CSSProperties | string",
        },
        {
          name: "classes",
          description: {
            zh: "仅支持 root 插槽类名映射",
            en: "Supports the root slot class name only",
          },
          type: 'SemanticClassNames<"root">',
        },
        {
          name: "styles",
          description: {
            zh: "仅支持 root 插槽内联样式映射",
            en: "Supports the root slot inline style only",
          },
          type: 'SemanticStyles<"root">',
        },
      ],
    },
  ],
  semanticSlots: [
    {
      slot: "root",
      description: {
        zh: "Space 或 Space.Compact 根容器",
        en: "Root container for Space or Space.Compact",
      },
    },
    {
      slot: "item",
      description: { zh: "Space 子项包裹节点", en: "Individual item wrapper inside Space" },
    },
    {
      slot: "separator",
      description: {
        zh: "Space 分隔符包裹节点",
        en: "Separator node rendered when split is provided",
      },
    },
  ],
  designTokens: [
    {
      name: "--s-font-sans",
      description: { zh: "Space 容器字体族", en: "Font family applied to Space" },
      type: "string",
      default:
        '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, "Noto Sans", sans-serif',
    },
    {
      name: "--s-color-split",
      description: {
        zh: "split 分隔符默认文本色",
        en: "Default color for split separator nodes",
      },
      type: "color",
      default: "rgba(5, 5, 5, 0.06) / rgba(253, 253, 253, 0.12)",
    },
  ],
  faq: [
    {
      question: {
        zh: "Space.Compact 支持哪些子组件拼接？",
        en: "Which child controls are styled seamlessly inside Space.Compact?",
      },
      answer: {
        zh: "水平模式下样式覆盖 Button、Input、InputNumber、Select、Picker 以及对应的 popup 触发包装节点；垂直模式下当前样式仅针对 Button 进行圆角合并与 -1px 边框重叠。",
        en: "Horizontal mode joins Button, Input, InputNumber, Select, Picker, and their popup trigger wrappers. Vertical mode currently applies joined radius and -1px overlap styles to Button only.",
      },
    },
  ],
};
