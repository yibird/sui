import { createSignal } from "solid-js";
import { Button, Flex, Segmented } from "@s-design/sui";
import { t } from "../../state";
import type { ComponentDoc } from "../types";

const blockBoxStyle = (alt = false) => ({
  padding: "10px 6px",
  "text-align": "center" as const,
  "border-radius": "var(--s-radius-sm)",
  background: alt ? "var(--s-primary)" : "var(--s-primary-bg)",
  color: alt ? "var(--s-primary-fg)" : "var(--s-primary)",
  "font-size": "12.5px",
  "font-weight": 500,
});

export const flexDoc: ComponentDoc = {
  name: "Flex",
  slug: "flex",
  category: "layout",
  importName: "Flex",
  title: { zh: "弹性布局", en: "Flex" },
  description: {
    zh: "用于快速编排弹性容器的轻量组件，支持主轴方向、对齐、预设/自定义间距、换行、flex 属性及多态标签。",
    en: "Lightweight flexbox container supporting direction, alignment, preset or custom gaps, wrap, flex shorthand, and polymorphic tags.",
  },
  whenToUse: {
    zh: [
      "需要一维水平或垂直排列元素，并统一设置间距与对齐时。",
      "希望快速编写页面工具栏、卡片头部或表单按钮组，避免重复编写 flex 内联样式时。",
      "需要将容器语义标签切换为 section、nav 或 ul 等 HTML 元素时。",
    ],
    en: [
      "When laying out elements in a single row or column with consistent spacing and alignment.",
      "For toolbars, card headers, and action bars without repeating boilerplate flexbox styles.",
      "When rendering a flex container as a semantic element like section, nav, or ul.",
    ],
  },
  howToUse: {
    description: {
      zh: "通过 vertical、justify、align 和 gap 控制主轴与交叉轴排布。",
      en: "Configure main-axis and cross-axis layout with vertical, justify, align, and gap.",
    },
    code: `import { Button, Flex } from "@s-design/sui";

export function App() {
return (
  <Flex justify="space-between" align="center" gap="middle">
    <span>Toolbar Title</span>
    <Flex gap="small">
      <Button>Cancel</Button>
      <Button type="primary">Save</Button>
    </Flex>
  </Flex>
);
}`,
  },
  demos: [
    {
      id: "basic",
      title: { zh: "基本布局", en: "Basic" },
      description: {
        zh: "通过 vertical（或 Ant Design v6 别名 orientation）切换主轴方向。",
        en: "Toggle row or column layout via vertical (or the orientation alias).",
      },
      code: `import { createSignal } from "solid-js";
import { Flex, Segmented } from "@s-design/sui";

const boxStyle = (alt: boolean) => ({
  padding: "12px 24px",
  "text-align": "center" as const,
  "border-radius": "var(--s-radius-sm)",
  background: alt ? "var(--s-primary)" : "var(--s-primary-bg)",
  color: alt ? "var(--s-primary-fg)" : "var(--s-primary)",
  "font-size": "12.5px",
  "font-weight": 500,
});

export function BasicFlexDemo() {
  const [vertical, setVertical] = createSignal(false);

  return (
    <Flex vertical gap="middle">
      <Segmented
        value={vertical() ? "vertical" : "horizontal"}
        onChange={(v) => setVertical(v === "vertical")}
        options={[
          { label: "Horizontal", value: "horizontal" },
          { label: "Vertical", value: "vertical" },
        ]}
      />
      <Flex vertical={vertical()} gap="small">
        {[1, 2, 3, 4].map((n) => (
          <div style={boxStyle(n % 2 === 1)}>Block {n}</div>
        ))}
      </Flex>
    </Flex>
  );
}`,
      render: () => {
        const [vertical, setVertical] = createSignal(false);
        return (
          <Flex vertical gap="middle">
            <Segmented
              value={vertical() ? "vertical" : "horizontal"}
              onChange={(v) => setVertical(v === "vertical")}
              options={[
                { label: "Horizontal", value: "horizontal" },
                { label: "Vertical", value: "vertical" },
              ]}
            />
            <Flex vertical={vertical()} gap="small">
              {[1, 2, 3, 4].map((n) => (
                <div style={{ ...blockBoxStyle(n % 2 === 1), padding: "12px 24px" }}>Block {n}</div>
              ))}
            </Flex>
          </Flex>
        );
      },
    },
    {
      id: "align",
      title: { zh: "对齐方式", en: "Align" },
      description: {
        zh: "实时切换 justify 与 align 观察子元素在主轴和交叉轴上的分布。",
        en: "Adjust justify-content and align-items interactively along both axes.",
      },
      code: `import { createSignal } from "solid-js";
import { Button, Flex, Segmented } from "@s-design/sui";

type Justify = "flex-start" | "center" | "space-between" | "flex-end";
type Align = "flex-start" | "center" | "flex-end";

export function AlignFlexDemo() {
  const [justify, setJustify] = createSignal<Justify>("space-between");
  const [align, setAlign] = createSignal<Align>("center");

  return (
    <Flex vertical gap="middle">
      <Flex wrap gap="middle">
        <Segmented
          size="small"
          value={justify()}
          onChange={(v) => setJustify(v as Justify)}
          options={["flex-start", "center", "space-between", "flex-end"]}
        />
        <Segmented
          size="small"
          value={align()}
          onChange={(v) => setAlign(v as Align)}
          options={["flex-start", "center", "flex-end"]}
        />
      </Flex>
      <Flex
        justify={justify()}
        align={align()}
        gap="small"
        styles={{
          root: {
            height: "110px",
            padding: "12px 16px",
            border: "1px dashed var(--s-primary-border)",
            "border-radius": "var(--s-radius)",
          },
        }}
      >
        <Button size="small" type="primary">
          Item 1
        </Button>
        <Button size="middle">Item 2</Button>
        <Button size="small">Item 3</Button>
      </Flex>
    </Flex>
  );
}`,
      render: () => {
        const [justify, setJustify] = createSignal<
          "flex-start" | "center" | "space-between" | "flex-end"
        >("space-between");
        const [align, setAlign] = createSignal<"flex-start" | "center" | "flex-end">("center");
        return (
          <Flex vertical gap="middle">
            <Flex wrap gap="middle">
              <Segmented
                size="small"
                value={justify()}
                onChange={(v) =>
                  setJustify(v as "flex-start" | "center" | "space-between" | "flex-end")
                }
                options={["flex-start", "center", "space-between", "flex-end"]}
              />
              <Segmented
                size="small"
                value={align()}
                onChange={(v) => setAlign(v as "flex-start" | "center" | "flex-end")}
                options={["flex-start", "center", "flex-end"]}
              />
            </Flex>
            <Flex
              justify={justify()}
              align={align()}
              gap="small"
              styles={{
                root: {
                  height: "110px",
                  padding: "12px 16px",
                  border: "1px dashed var(--s-primary-border)",
                  "border-radius": "var(--s-radius)",
                },
              }}
            >
              <Button size="small" type="primary">
                Item 1
              </Button>
              <Button size="middle">Item 2</Button>
              <Button size="small">Item 3</Button>
            </Flex>
          </Flex>
        );
      },
    },
    {
      id: "gap",
      title: { zh: "设置间隙", en: "Gap" },
      description: {
        zh: "支持 small (8px) / middle (16px) / large (24px) 或自定义数字/CSS 字符串。",
        en: "Supports small (8px), middle (16px), and large (24px) presets or numeric/CSS gap values.",
      },
      code: `import { createSignal } from "solid-js";
import { Button, Flex, Segmented } from "@s-design/sui";

export function GapFlexDemo() {
  const [gap, setGap] = createSignal<"small" | "middle" | "large" | number>("middle");

  return (
    <Flex vertical gap="middle">
      <Segmented
        value={String(gap())}
        onChange={(v) => setGap(v === "36" ? 36 : (v as "small" | "middle" | "large"))}
        options={[
          { label: "small (8px)", value: "small" },
          { label: "middle (16px)", value: "middle" },
          { label: "large (24px)", value: "large" },
          { label: "custom (36px)", value: "36" },
        ]}
      />
      <Flex gap={gap()} wrap>
        <Button type="primary">A</Button>
        <Button>B</Button>
        <Button>C</Button>
        <Button>D</Button>
      </Flex>
    </Flex>
  );
}`,
      render: () => {
        const [gap, setGap] = createSignal<"small" | "middle" | "large" | number>("middle");
        return (
          <Flex vertical gap="middle">
            <Segmented
              value={String(gap())}
              onChange={(v) => setGap(v === "36" ? 36 : (v as "small" | "middle" | "large"))}
              options={[
                { label: "small (8px)", value: "small" },
                { label: "middle (16px)", value: "middle" },
                { label: "large (24px)", value: "large" },
                { label: "custom (36px)", value: "36" },
              ]}
            />
            <Flex gap={gap()} wrap>
              <Button type="primary">A</Button>
              <Button>B</Button>
              <Button>C</Button>
              <Button>D</Button>
            </Flex>
          </Flex>
        );
      },
    },
    {
      id: "wrap",
      title: { zh: "自动换行", en: "Wrap" },
      description: {
        zh: '设置 wrap 或 wrap="wrap" 可在窄容器内自动折行。',
        en: 'Set wrap or wrap="wrap" to wrap items gracefully inside narrow containers.',
      },
      code: `import { Button, Flex } from "@s-design/sui";

export function WrapFlexDemo() {
  return (
    <Flex wrap="wrap" gap="small">
      {Array.from({ length: 12 }, (_, i) => (
        <Button size="small" type={i % 3 === 0 ? "primary" : "default"}>
          Tag #{i + 1}
        </Button>
      ))}
    </Flex>
  );
}`,
      render: () => (
        <Flex wrap="wrap" gap="small">
          {Array.from({ length: 12 }, (_, i) => (
            <Button size="small" type={i % 3 === 0 ? "primary" : "default"}>
              Tag #{i + 1}
            </Button>
          ))}
        </Flex>
      ),
    },
    {
      id: "combination",
      title: { zh: "组合使用", en: "Combination" },
      description: {
        zh: "嵌套 Flex 容器构建常见的图文卡片组合布局。",
        en: "Nest Flex containers to compose classic media card layouts.",
      },
      code: `import { Button, Flex } from "@s-design/sui";

export function CombinationFlexDemo() {
  return (
    <Flex
      align="center"
      justify="space-between"
      gap="large"
      style={{
        "max-width": "520px",
        padding: "16px",
        border: "1px solid var(--s-color-border-secondary)",
        "border-radius": "var(--s-radius-lg)",
      }}
    >
      <div
        style={{
          width: "160px",
          height: "110px",
          "flex-shrink": 0,
          "border-radius": "var(--s-radius)",
          background: "linear-gradient(135deg, var(--s-primary), var(--s-primary-bg))",
        }}
      />
      <Flex vertical justify="space-between" align="flex-end" gap="middle" flex={1}>
        <div style={{ "font-size": "14px", color: "var(--s-color-text)" }}>
          SUI brings Ant Design ergonomics to SolidJS 2.x with semantic slots and CSS tokens.
        </div>
        <Button type="primary">Get Started</Button>
      </Flex>
    </Flex>
  );
}`,
      render: () => (
        <Flex
          align="center"
          justify="space-between"
          gap="large"
          style={{
            "max-width": "520px",
            padding: "16px",
            border: "1px solid var(--s-color-border-secondary)",
            "border-radius": "var(--s-radius-lg)",
          }}
        >
          <div
            style={{
              width: "160px",
              height: "110px",
              "flex-shrink": 0,
              "border-radius": "var(--s-radius)",
              background: "linear-gradient(135deg, var(--s-primary), var(--s-primary-bg))",
            }}
          />
          <Flex vertical justify="space-between" align="flex-end" gap="middle" flex={1}>
            <div style={{ "font-size": "14px", color: "var(--s-color-text)" }}>
              {t(
                "SUI 为 SolidJS 2.x 提供对齐 Ant Design 的交互规范、语义化插槽与 CSS 设计令牌。",
                "SUI brings Ant Design ergonomics to SolidJS 2.x with semantic slots and CSS tokens."
              )}
            </div>
            <Button type="primary">{t("立即开始", "Get Started")}</Button>
          </Flex>
        </Flex>
      ),
    },
  ],
  props: [
    {
      name: "vertical",
      description: {
        zh: "是否垂直排列主轴（优先级高于 orientation）",
        en: "Whether the flex direction is vertical (takes precedence over orientation)",
      },
      type: "boolean",
      default: "false",
    },
    {
      name: "orientation",
      description: {
        zh: "Ant Design v6 主轴方向别名",
        en: "Ant Design v6 alias for layout direction",
      },
      type: "'horizontal' | 'vertical'",
      default: "'horizontal'",
    },
    {
      name: "wrap",
      description: {
        zh: "换行策略（boolean 时映射为 wrap / nowrap）",
        en: "Flex wrap strategy (boolean maps to wrap / nowrap)",
      },
      type: "boolean | 'wrap' | 'nowrap' | 'wrap-reverse'",
    },
    {
      name: "justify",
      description: {
        zh: "主轴对齐方式（justify-content）",
        en: "Main-axis alignment (justify-content)",
      },
      type: "JSX.CSSProperties['justify-content']",
    },
    {
      name: "align",
      description: {
        zh: "交叉轴对齐方式（align-items）",
        en: "Cross-axis alignment (align-items)",
      },
      type: "JSX.CSSProperties['align-items']",
    },
    {
      name: "flex",
      description: {
        zh: "设置元素自身的 CSS flex 属性",
        en: "CSS flex shorthand applied to the container",
      },
      type: "JSX.CSSProperties['flex']",
    },
    {
      name: "gap",
      description: {
        zh: "子元素间距（small: 8px, middle: 16px, large: 24px）",
        en: "Gap between items (small: 8px, middle: 16px, large: 24px)",
      },
      type: "'small' | 'middle' | 'large' | number | string",
    },
    {
      name: "component",
      description: {
        zh: "自定义元素标签或 Solid 组件",
        en: "Custom HTML tag or Solid component",
      },
      type: "ValidComponent",
      default: "'div'",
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
        zh: "语义化插槽类名映射",
        en: "Semantic slot class name map",
      },
      type: "SemanticClassNames<FlexSlots>",
    },
    {
      name: "styles",
      description: {
        zh: "语义化插槽行内样式映射",
        en: "Semantic slot inline style map",
      },
      type: "SemanticStyles<FlexSlots>",
    },
  ],
  semanticSlots: [
    { slot: "root", description: { zh: "弹性容器根节点", en: "Root flex container element" } },
  ],
  faq: [
    {
      question: {
        zh: "Flex 是否暴露组件级 CSS 变量？",
        en: "Does Flex expose component-level CSS variables?",
      },
      answer: {
        zh: "没有。Flex 的样式表仅设置 display: flex、box-sizing 与 flex-direction，所有对齐与间距直接编译为内联样式，也支持透传其余 HTML 属性。",
        en: "No. Flex's stylesheet only defines display: flex, box-sizing, and flex-direction; alignment and gap apply directly as inline styles, and native HTML attributes pass through.",
      },
    },
    {
      question: {
        zh: "Flex 与 Space 有什么区别？",
        en: "When should I pick Flex over Space?",
      },
      answer: {
        zh: "Flex 是纯 CSS Flexbox 容器，不额外包裹子节点，适合常规一维排版与嵌套 flex 伸缩；Space 会用 .s-space-item 包裹每个子项，并支持插入 split 分隔符和 Space.Compact 紧凑组合。",
        en: "Flex renders children directly inside a CSS flexbox container for lightweight 1D layouts and flex sizing. Space wraps each child in .s-space-item and supports split separators and Space.Compact groups.",
      },
    },
  ],
};
