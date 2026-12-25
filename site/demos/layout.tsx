import { createSignal } from "solid-js";
import {
  Button,
  Col,
  Divider,
  Flex,
  Grid,
  Layout,
  Row,
  Segmented,
  Space,
  Splitter,
  Tag,
} from "@sui";
import { MenuIcon } from "_utils/icons";
import { t } from "../state";
import { masonryDoc } from "./components/masonry";
import type { ComponentDoc } from "./types";

const blockBoxStyle = (alt = false) => ({
  padding: "10px 6px",
  "text-align": "center" as const,
  "border-radius": "var(--s-radius-sm)",
  background: alt ? "var(--s-primary)" : "var(--s-primary-bg)",
  color: alt ? "var(--s-primary-fg)" : "var(--s-primary)",
  "font-size": "12.5px",
  "font-weight": 500,
});

export const layoutDocs: ComponentDoc[] = [
  {
    name: "Divider",
    slug: "divider",
    category: "layout",
    importName: "Divider",
    title: { zh: "分割线", en: "Divider" },
    description: {
      zh: "区隔内容的水平或垂直分割线，支持 solid / dashed / dotted 线型、间距尺寸、文本对齐与自定义边距。",
      en: "Horizontal or vertical separator supporting solid, dashed, and dotted styles, spacing sizes, label alignment, and custom margins.",
    },
    whenToUse: {
      zh: [
        "对不同章节的文本段落进行水平视觉分组时。",
        "在行内操作链接、导航项或元数据之间添加细微垂直分隔时。",
        "需要在线条中嵌入居左、居中或居右的标题说明文字时。",
      ],
      en: [
        "To divide distinct sections of text or blocks horizontally.",
        "To separate inline text links, actions, or metadata vertically.",
        "To render an inline section label aligned left, center, or right along the rule.",
      ],
    },
    howToUse: {
      description: {
        zh: '直接渲染 <Divider /> 即可生成水平实线，传入子元素自动切换为带文字分割线，设置 type="vertical" 用于行内分隔。',
        en: 'Render <Divider /> for a horizontal rule, pass children to display an inline label, or set type="vertical" for inline separators.',
      },
      code: `import { Divider } from "sui";

export function App() {
  return (
    <div>
      <p>Section A</p>
      <Divider orientation="left">Details</Divider>
      <p>Section B</p>
      <div>
        <span>Overview</span>
        <Divider type="vertical" />
        <span>API</span>
      </div>
    </div>
  );
}`,
    },
    demos: [
      {
        id: "horizontal",
        title: { zh: "水平、线型与尺寸", en: "Horizontal, Variants & Sizes" },
        description: {
          zh: "支持 solid / dashed / dotted 与 small / middle / large 垂直间距。",
          en: "Supports solid, dashed, and dotted line variants with small, middle, and large spacing presets.",
        },
        code: `import { Divider } from "sui";

export function HorizontalDividerDemo() {
  return (
    <div>
      <p style={{ margin: 0, color: "var(--s-color-text-secondary)" }}>Solid (large)</p>
      <Divider />
      <p style={{ margin: 0, color: "var(--s-color-text-secondary)" }}>Dashed (middle)</p>
      <Divider dashed size="middle" />
      <p style={{ margin: 0, color: "var(--s-color-text-secondary)" }}>Dotted (small)</p>
      <Divider variant="dotted" size="small" />
      <p style={{ margin: 0, color: "var(--s-color-text-secondary)" }}>Bottom content</p>
    </div>
  );
}`,
        render: () => (
          <div>
            <p style={{ margin: 0, color: "var(--s-color-text-secondary)" }}>Solid (large)</p>
            <Divider />
            <p style={{ margin: 0, color: "var(--s-color-text-secondary)" }}>Dashed (middle)</p>
            <Divider dashed size="middle" />
            <p style={{ margin: 0, color: "var(--s-color-text-secondary)" }}>Dotted (small)</p>
            <Divider variant="dotted" size="small" />
            <p style={{ margin: 0, color: "var(--s-color-text-secondary)" }}>
              {t("底部内容", "Bottom content")}
            </p>
          </div>
        ),
      },
      {
        id: "labeled",
        title: { zh: "带文本与 plain 样式", en: "With Text & Plain" },
        description: {
          zh: "支持 left / center / right 文本位置与 plain 正文样式，也可使用 titlePlacement 别名（支持 start / end）。",
          en: "Supports left, center, and right label alignment plus plain body typography, or the titlePlacement alias (including start / end).",
        },
        code: `import { Divider } from "sui";

export function LabeledDividerDemo() {
  return (
    <div>
      <Divider orientation="left">Left Title</Divider>
      <Divider dashed>Centered Dashed</Divider>
      <Divider orientation="right" plain variant="dotted">
        Plain Right
      </Divider>
    </div>
  );
}`,
        render: () => (
          <div>
            <Divider orientation="left">{t("左侧标题", "Left Title")}</Divider>
            <Divider dashed>{t("居中虚线", "Centered Dashed")}</Divider>
            <Divider orientation="right" plain variant="dotted">
              {t("右侧轻量说明", "Plain Right")}
            </Divider>
          </div>
        ),
      },
      {
        id: "margin",
        title: { zh: "自定义标题边距", en: "Orientation Margin" },
        description: {
          zh: "orientationMargin={0} 可使文字紧贴容器边缘对齐，也支持像素数字或带单位字符串。",
          en: "Align labels flush to edges with orientationMargin={0}, or pass any number or CSS length string.",
        },
        code: `import { Divider } from "sui";

export function MarginDividerDemo() {
  return (
    <div>
      <Divider orientation="left" orientationMargin={0}>
        Flush Left (0)
      </Divider>
      <Divider orientation="left" orientationMargin="48px" plain>
        Left Margin 48px
      </Divider>
      <Divider orientation="right" orientationMargin={0}>
        Flush Right (0)
      </Divider>
    </div>
  );
}`,
        render: () => (
          <div>
            <Divider orientation="left" orientationMargin={0}>
              {t("紧贴左侧 (0)", "Flush Left (0)")}
            </Divider>
            <Divider orientation="left" orientationMargin="48px" plain>
              {t("左侧偏移 48px", "Left Margin 48px")}
            </Divider>
            <Divider orientation="right" orientationMargin={0}>
              {t("紧贴右侧 (0)", "Flush Right (0)")}
            </Divider>
          </div>
        ),
      },
      {
        id: "vertical",
        title: { zh: "垂直分割线", en: "Vertical" },
        description: {
          zh: "行内元素之间的细线分隔，可搭配 dashed 或 size 调整样式与左右间距。",
          en: "Inline vertical divider between text or links; pair with dashed or size to tune appearance and spacing.",
        },
        code: `import { Divider } from "sui";

export function VerticalDividerDemo() {
  return (
    <div style={{ display: "flex", "align-items": "center" }}>
      <span>Overview</span>
      <Divider type="vertical" />
      <a href="#api" style={{ color: "var(--s-primary)" }}>
        API
      </a>
      <Divider type="vertical" dashed />
      <span>Changelog</span>
    </div>
  );
}`,
        render: () => (
          <div style={{ display: "flex", "align-items": "center" }}>
            <span>{t("概览", "Overview")}</span>
            <Divider type="vertical" />
            <a href="#api" style={{ color: "var(--s-primary)" }}>
              API
            </a>
            <Divider type="vertical" dashed />
            <span>{t("更新日志", "Changelog")}</span>
          </div>
        ),
      },
    ],
    props: [
      {
        name: "type",
        description: { zh: "水平或垂直类型", en: "Direction of the divider" },
        type: "'horizontal' | 'vertical'",
        default: "'horizontal'",
      },
      {
        name: "orientation",
        description: { zh: "分割线标题的位置", en: "Position of title inside divider" },
        type: "'left' | 'right' | 'center'",
        default: "'center'",
      },
      {
        name: "titlePlacement",
        description: {
          zh: "orientation 的别名（Ant Design 5/6），优先级高于 orientation；start/end 映射为 left/right",
          en: "Alias for orientation (Ant Design 5/6) with higher precedence; start/end map to left/right",
        },
        type: "'left' | 'right' | 'center' | 'start' | 'end'",
        default: "'center'",
      },
      {
        name: "orientationMargin",
        description: {
          zh: "标题距左右边缘的距离，配合 left/right 使用",
          en: "Margin between the title and the closest border when aligned left/right",
        },
        type: "number | string",
      },
      {
        name: "size",
        description: {
          zh: "间距尺寸（水平控制上下外边距，垂直控制左右外边距）",
          en: "Spacing size (vertical margin for horizontal dividers, horizontal margin for vertical ones)",
        },
        type: "'small' | 'middle' | 'large'",
        default: "'large'",
      },
      {
        name: "dashed",
        description: {
          zh: "是否为虚线（为 true 时覆盖 variant 为 dashed）",
          en: "Whether line is dashed (overrides variant to 'dashed' when true)",
        },
        type: "boolean",
        default: "false",
      },
      {
        name: "variant",
        description: { zh: "线条样式", en: "Border line variant" },
        type: "'solid' | 'dashed' | 'dotted'",
        default: "'solid'",
      },
      {
        name: "plain",
        description: {
          zh: "分割线文字是否显示为普通正文样式",
          en: "Render inner text in regular body weight and size",
        },
        type: "boolean",
        default: "false",
      },
      {
        name: "id",
        description: { zh: "根节点 HTML id", en: "HTML id on root element" },
        type: "string",
      },
      {
        name: "aria-label",
        description: { zh: "无障碍标签", en: "Accessible label for the separator" },
        type: "string",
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
        type: "SemanticClassNames<DividerSlots>",
      },
      {
        name: "styles",
        description: {
          zh: "语义化插槽行内样式映射",
          en: "Semantic slot inline style map",
        },
        type: "SemanticStyles<DividerSlots>",
      },
    ],
    semanticSlots: [
      { slot: "root", description: { zh: "分割线根容器", en: "Root separator element" } },
      {
        slot: "rail",
        description: {
          zh: "带文字模式下的两侧线条轨道",
          en: "Border rail segments flanking the label",
        },
      },
      {
        slot: "content",
        description: { zh: "带文字模式下的文本节点", en: "Label content wrapper" },
      },
    ],
    designTokens: [
      {
        name: "--s-color-split",
        description: { zh: "分割线线条颜色", en: "Divider border color" },
        type: "color",
        default: "rgba(5, 5, 5, 0.06) / rgba(253, 253, 253, 0.12)",
      },
      {
        name: "--s-color-text",
        description: { zh: "分割线文本颜色", en: "Inner text color" },
        type: "color",
        default: "rgba(0, 0, 0, 0.88) / rgba(255, 255, 255, 0.85)",
      },
      {
        name: "--s-font-sans",
        description: { zh: "分割线字体族", en: "Font family" },
        type: "string",
        default:
          '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, "Noto Sans", sans-serif',
      },
      {
        name: "--s-font-size",
        description: {
          zh: "基础字号（带文字标题默认 16px，plain 模式 14px）",
          en: "Base font size (labeled uses 16px, plain uses 14px)",
        },
        type: "length",
        default: "14px",
      },
      {
        name: "--s-line-height",
        description: { zh: "基础行高", en: "Base line height" },
        type: "number",
        default: "1.5714285714",
      },
    ],
    faq: [
      {
        question: {
          zh: '同时传入 dashed 与 variant="dotted" 会怎样？',
          en: 'What happens if both dashed and variant="dotted" are passed?',
        },
        answer: {
          zh: "源码中优先判断 props.dashed，因此 dashed={true} 会覆盖 variant 并强制渲染为虚线。",
          en: "Divider checks props.dashed before props.variant, so dashed={true} always forces a dashed line.",
        },
      },
      {
        question: {
          zh: 'type="vertical" 时支持传入子文本吗？',
          en: 'Does type="vertical" render child text?',
        },
        answer: {
          zh: '不支持。rail 与 content 插槽仅在 type="horizontal" 且存在子元素时渲染。',
          en: 'No. The rail and content slots are only rendered when type="horizontal" and children are present.',
        },
      },
    ],
  },
  {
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
      code: `import { Button, Flex } from "sui";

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
        id: "direction",
        title: { zh: "水平与垂直排列", en: "Basic Direction" },
        description: {
          zh: "通过 vertical（或 Ant Design v6 别名 orientation）切换主轴方向。",
          en: "Toggle row or column layout via vertical (or the orientation alias).",
        },
        code: `import { createSignal } from "solid-js";
import { Flex, Segmented } from "sui";

const boxStyle = (alt: boolean) => ({
  padding: "12px 24px",
  "text-align": "center" as const,
  "border-radius": "var(--s-radius-sm)",
  background: alt ? "var(--s-primary)" : "var(--s-primary-bg)",
  color: alt ? "var(--s-primary-fg)" : "var(--s-primary)",
  "font-size": "12.5px",
  "font-weight": 500,
});

export function DirectionFlexDemo() {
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
                  <div style={{ ...blockBoxStyle(n % 2 === 1), padding: "12px 24px" }}>
                    Block {n}
                  </div>
                ))}
              </Flex>
            </Flex>
          );
        },
      },
      {
        id: "align",
        title: { zh: "交互式对齐控制", en: "Justify & Align" },
        description: {
          zh: "实时切换 justify 与 align 观察子元素在主轴和交叉轴上的分布。",
          en: "Adjust justify-content and align-items interactively along both axes.",
        },
        code: `import { createSignal } from "solid-js";
import { Button, Flex, Segmented } from "sui";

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
        title: { zh: "间距预设与自定义像素", en: "Gap Presets & Custom" },
        description: {
          zh: "支持 small (8px) / middle (16px) / large (24px) 或自定义数字/CSS 字符串。",
          en: "Supports small (8px), middle (16px), and large (24px) presets or numeric/CSS gap values.",
        },
        code: `import { createSignal } from "solid-js";
import { Button, Flex, Segmented } from "sui";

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
        title: { zh: "自动换行与组合布局", en: "Wrap & Composition" },
        description: {
          zh: '设置 wrap 或 wrap="wrap" 可在窄容器内自动折行。',
          en: 'Set wrap or wrap="wrap" to wrap items gracefully inside narrow containers.',
        },
        code: `import { Button, Flex } from "sui";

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
  },
  {
    name: "Grid",
    slug: "grid",
    category: "layout",
    importName: "Grid, Row, Col",
    subComponents: ["Row", "Col", "Grid.useBreakpoint"],
    title: { zh: "栅格", en: "Grid" },
    description: {
      zh: "基于 24 列的响应式栅格系统（Row / Col），支持响应式 gutter / align / justify、offset / order / push / pull、flex 填充与 Grid.useBreakpoint Hook。",
      en: "24-column responsive grid system (Row / Col) with responsive gutter, align, and justify maps, offset, order, push/pull, flex fill, and the Grid.useBreakpoint hook.",
    },
    whenToUse: {
      zh: [
        "构建需要按 24 等分比例对齐的表单页、仪表盘或数据详情布局时。",
        "需要在不同视口断点下动态切换列宽、间距、对齐方式或显隐（span={0}）时。",
        "在业务逻辑中订阅当前屏幕断点状态（Grid.useBreakpoint）时。",
      ],
      en: [
        "When building multi-column forms, dashboards, or detail pages aligned to a 24-column system.",
        "When column spans, gutters, alignment, or visibility (span={0}) must adapt across breakpoints.",
        "When reading live viewport breakpoint matches in component logic via Grid.useBreakpoint.",
      ],
    },
    howToUse: {
      description: {
        zh: "从 sui 具名导入 Row、Col 以及 Grid；Row 控制行间距与对齐，Col 通过 span 或响应式断点属性分配 24 列宽度。",
        en: "Import Row, Col, and Grid from sui. Row manages gutters and alignment while Col allocates widths across 24 columns.",
      },
      code: `import { Col, Row } from "sui";

export function App() {
  return (
    <Row gutter={[16, 16]}>
      <Col xs={24} md={12} lg={8}>
        Column 1
      </Col>
      <Col xs={24} md={12} lg={8}>
        Column 2
      </Col>
      <Col xs={24} md={24} lg={8}>
        Column 3
      </Col>
    </Row>
  );
}`,
    },
    demos: [
      {
        id: "basic-grid",
        title: { zh: "24 栅格与间隔", en: "24-Column & Gutter" },
        description: {
          zh: "通过 gutter={[x, y]} 分别控制水平与垂直行列间距。",
          en: "Control horizontal and vertical spacing independently with gutter={[x, y]}.",
        },
        code: `import { Col, Row } from "sui";

const boxStyle = (alt: boolean) => ({
  padding: "10px 6px",
  "text-align": "center" as const,
  "border-radius": "var(--s-radius-sm)",
  background: alt ? "var(--s-primary)" : "var(--s-primary-bg)",
  color: alt ? "var(--s-primary-fg)" : "var(--s-primary)",
  "font-size": "12.5px",
  "font-weight": 500,
});

export function BasicGridDemo() {
  return (
    <Row gutter={[12, 12]}>
      <Col span={8}>
        <div style={boxStyle(true)}>col-8</div>
      </Col>
      <Col span={8}>
        <div style={boxStyle(false)}>col-8</div>
      </Col>
      <Col span={8}>
        <div style={boxStyle(true)}>col-8</div>
      </Col>
      <Col span={12}>
        <div style={boxStyle(false)}>col-12</div>
      </Col>
      <Col span={12}>
        <div style={boxStyle(true)}>col-12</div>
      </Col>
      <Col span={6}>
        <div style={boxStyle(true)}>col-6</div>
      </Col>
      <Col span={6}>
        <div style={boxStyle(false)}>col-6</div>
      </Col>
      <Col span={6}>
        <div style={boxStyle(true)}>col-6</div>
      </Col>
      <Col span={6}>
        <div style={boxStyle(false)}>col-6</div>
      </Col>
    </Row>
  );
}`,
        render: () => (
          <Row gutter={[12, 12]}>
            <Col span={8}>
              <div style={blockBoxStyle(true)}>col-8</div>
            </Col>
            <Col span={8}>
              <div style={blockBoxStyle(false)}>col-8</div>
            </Col>
            <Col span={8}>
              <div style={blockBoxStyle(true)}>col-8</div>
            </Col>
            <Col span={12}>
              <div style={blockBoxStyle(false)}>col-12</div>
            </Col>
            <Col span={12}>
              <div style={blockBoxStyle(true)}>col-12</div>
            </Col>
            <Col span={6}>
              <div style={blockBoxStyle(true)}>col-6</div>
            </Col>
            <Col span={6}>
              <div style={blockBoxStyle(false)}>col-6</div>
            </Col>
            <Col span={6}>
              <div style={blockBoxStyle(true)}>col-6</div>
            </Col>
            <Col span={6}>
              <div style={blockBoxStyle(false)}>col-6</div>
            </Col>
          </Row>
        ),
      },
      {
        id: "offset-order",
        title: { zh: "偏移、推拉与排序", en: "Offset, Order & Push/Pull" },
        description: {
          zh: "支持 offset 左侧偏移、order 弹性排序以及 push / pull 相对位移。",
          en: "Offset columns from the start, reorder via CSS order, and shift relatively with push/pull.",
        },
        code: `import { Col, Row } from "sui";

const boxStyle = (alt: boolean) => ({
  padding: "10px 6px",
  "text-align": "center" as const,
  "border-radius": "var(--s-radius-sm)",
  background: alt ? "var(--s-primary)" : "var(--s-primary-bg)",
  color: alt ? "var(--s-primary-fg)" : "var(--s-primary)",
  "font-size": "12.5px",
  "font-weight": 500,
});

export function OffsetOrderGridDemo() {
  return (
    <Row gutter={[12, 12]}>
      <Col span={8}>
        <div style={boxStyle(true)}>col-8</div>
      </Col>
      <Col span={8} offset={8}>
        <div style={boxStyle(false)}>col-8 offset-8</div>
      </Col>
      <Col span={12} order={2}>
        <div style={boxStyle(false)}>order-2 (DOM 1)</div>
      </Col>
      <Col span={12} order={1}>
        <div style={boxStyle(true)}>order-1 (DOM 2)</div>
      </Col>
      <Col span={18} push={6}>
        <div style={boxStyle(true)}>col-18 push-6</div>
      </Col>
      <Col span={6} pull={18}>
        <div style={boxStyle(false)}>col-6 pull-18</div>
      </Col>
    </Row>
  );
}`,
        render: () => (
          <Row gutter={[12, 12]}>
            <Col span={8}>
              <div style={blockBoxStyle(true)}>col-8</div>
            </Col>
            <Col span={8} offset={8}>
              <div style={blockBoxStyle(false)}>col-8 offset-8</div>
            </Col>
            <Col span={12} order={2}>
              <div style={blockBoxStyle(false)}>order-2 (DOM 1)</div>
            </Col>
            <Col span={12} order={1}>
              <div style={blockBoxStyle(true)}>order-1 (DOM 2)</div>
            </Col>
            <Col span={18} push={6}>
              <div style={blockBoxStyle(true)}>col-18 push-6</div>
            </Col>
            <Col span={6} pull={18}>
              <div style={blockBoxStyle(false)}>col-6 pull-18</div>
            </Col>
          </Row>
        ),
      },
      {
        id: "flex-fill",
        title: { zh: "Flex 填充与对齐", en: "Flex Stretch & Alignment" },
        description: {
          zh: "Col.flex 可按比例或固定像素宽度自适应剩余空间，搭配 Row.justify / align 实现垂直居中与两端对齐。",
          en: "Use Col.flex for fixed sidebars and fluid content columns, paired with Row.justify and Row.align.",
        },
        code: `import { Col, Flex, Row } from "sui";

const boxStyle = (alt: boolean) => ({
  padding: "10px 6px",
  "text-align": "center" as const,
  "border-radius": "var(--s-radius-sm)",
  background: alt ? "var(--s-primary)" : "var(--s-primary-bg)",
  color: alt ? "var(--s-primary-fg)" : "var(--s-primary)",
  "font-size": "12.5px",
  "font-weight": 500,
});

export function FlexFillGridDemo() {
  return (
    <Flex vertical gap="small">
      <Row gutter={12}>
        <Col flex="100px">
          <div style={boxStyle(true)}>100px</div>
        </Col>
        <Col flex="auto">
          <div style={boxStyle(false)}>auto fill</div>
        </Col>
        <Col flex={1}>
          <div style={boxStyle(true)}>flex: 1</div>
        </Col>
      </Row>
      <Row
        gutter={12}
        justify="space-between"
        align="middle"
        styles={{
          root: {
            background: "var(--s-color-fill-alter)",
            padding: "8px 0",
            "border-radius": "6px",
          },
        }}
      >
        <Col span={4}>
          <div style={{ ...boxStyle(true), padding: "18px 0" }}>tall</div>
        </Col>
        <Col span={4}>
          <div style={boxStyle(false)}>mid</div>
        </Col>
        <Col span={4}>
          <div style={{ ...boxStyle(true), padding: "6px 0" }}>short</div>
        </Col>
      </Row>
    </Flex>
  );
}`,
        render: () => (
          <Flex vertical gap="small">
            <Row gutter={12}>
              <Col flex="100px">
                <div style={blockBoxStyle(true)}>100px</div>
              </Col>
              <Col flex="auto">
                <div style={blockBoxStyle(false)}>auto fill</div>
              </Col>
              <Col flex={1}>
                <div style={blockBoxStyle(true)}>flex: 1</div>
              </Col>
            </Row>
            <Row
              gutter={12}
              justify="space-between"
              align="middle"
              styles={{
                root: {
                  background: "var(--s-color-fill-alter)",
                  padding: "8px 0",
                  "border-radius": "6px",
                },
              }}
            >
              <Col span={4}>
                <div style={{ ...blockBoxStyle(true), padding: "18px 0" }}>tall</div>
              </Col>
              <Col span={4}>
                <div style={blockBoxStyle(false)}>mid</div>
              </Col>
              <Col span={4}>
                <div style={{ ...blockBoxStyle(true), padding: "6px 0" }}>short</div>
              </Col>
            </Row>
          </Flex>
        ),
      },
      {
        id: "responsive",
        title: { zh: "响应式断点", en: "Responsive (Mobile-First)" },
        description: {
          zh: "xs 作为移动优先基准回退，匹配更大断点时自动按 sm → xxl 顺序覆盖。",
          en: "xs serves as mobile-first fallback and is overridden sequentially by matching sm through xxl breakpoints.",
        },
        code: `import { Col, Row } from "sui";

const boxStyle = (alt: boolean) => ({
  padding: "10px 6px",
  "text-align": "center" as const,
  "border-radius": "var(--s-radius-sm)",
  background: alt ? "var(--s-primary)" : "var(--s-primary-bg)",
  color: alt ? "var(--s-primary-fg)" : "var(--s-primary)",
  "font-size": "12.5px",
  "font-weight": 500,
});

export function ResponsiveGridDemo() {
  return (
    <Row gutter={[{ xs: 8, md: 16 }, 12]}>
      <Col xs={24} sm={12} md={6}>
        <div style={boxStyle(true)}>xs:24 md:6</div>
      </Col>
      <Col xs={24} sm={12} md={6}>
        <div style={boxStyle(false)}>xs:24 md:6</div>
      </Col>
      <Col xs={24} sm={12} md={6}>
        <div style={boxStyle(true)}>xs:24 md:6</div>
      </Col>
      <Col xs={24} sm={12} md={6}>
        <div style={boxStyle(false)}>xs:24 md:6</div>
      </Col>
    </Row>
  );
}`,
        render: () => (
          <Row gutter={[{ xs: 8, md: 16 }, 12]}>
            <Col xs={24} sm={12} md={6}>
              <div style={blockBoxStyle(true)}>xs:24 md:6</div>
            </Col>
            <Col xs={24} sm={12} md={6}>
              <div style={blockBoxStyle(false)}>xs:24 md:6</div>
            </Col>
            <Col xs={24} sm={12} md={6}>
              <div style={blockBoxStyle(true)}>xs:24 md:6</div>
            </Col>
            <Col xs={24} sm={12} md={6}>
              <div style={blockBoxStyle(false)}>xs:24 md:6</div>
            </Col>
          </Row>
        ),
      },
      {
        id: "use-breakpoint",
        title: { zh: "Grid.useBreakpoint 实时断点", en: "useBreakpoint Hook" },
        description: {
          zh: "调整浏览器窗口宽度观察当前命中的响应断点（xs 为 max-width: 575px，其余为 min-width 查询）。",
          en: "Resize the viewport to observe live active breakpoints (xs uses max-width: 575px; sm–xxl use min-width queries).",
        },
        code: `import { Grid, Space, Tag } from "sui";

const breakpoints = ["xs", "sm", "md", "lg", "xl", "xxl"] as const;

export function UseBreakpointDemo() {
  const screens = Grid.useBreakpoint();

  return (
    <Space wrap size="small">
      {breakpoints.map((bp) => (
        <Tag
          color={screens()[bp] ? "primary" : "default"}
          variant={screens()[bp] ? "solid" : "outlined"}
        >
          {bp}: {screens()[bp] ? "ON" : "OFF"}
        </Tag>
      ))}
    </Space>
  );
}`,
        render: () => {
          const screens = Grid.useBreakpoint();
          const bps = ["xs", "sm", "md", "lg", "xl", "xxl"] as const;
          return (
            <Space wrap size="small">
              {bps.map((bp) => (
                <Tag
                  color={screens()[bp] ? "primary" : "default"}
                  variant={screens()[bp] ? "solid" : "outlined"}
                >
                  {bp}: {screens()[bp] ? "ON" : "OFF"}
                </Tag>
              ))}
            </Space>
          );
        },
      },
    ],
    props: [
      {
        name: "Row.gutter",
        description: {
          zh: "栅格间隔，支持数字、断点对象或 [水平, 垂直] 数组",
          en: "Grid spacing as a number, breakpoint map, or [horizontal, vertical] tuple",
        },
        type: "Gutter | [Gutter, Gutter]",
        default: "0",
      },
      {
        name: "Row.align",
        description: {
          zh: "垂直对齐方式，支持响应式断点对象",
          en: "Vertical alignment, optionally responsive by breakpoint",
        },
        type: "'top' | 'middle' | 'bottom' | 'stretch' | Partial<Record<Breakpoint, AlignType>>",
      },
      {
        name: "Row.justify",
        description: {
          zh: "水平排列方式，支持响应式断点对象",
          en: "Horizontal arrangement, optionally responsive by breakpoint",
        },
        type: "'start' | 'end' | 'center' | 'space-around' | 'space-between' | 'space-evenly' | Partial<Record<Breakpoint, JustifyType>>",
      },
      {
        name: "Row.wrap",
        description: {
          zh: "是否允许自动换行（false 时添加 -no-wrap 类）",
          en: "Whether columns wrap onto multiple lines",
        },
        type: "boolean",
        default: "true",
      },
      {
        name: "Row.class",
        description: {
          zh: "Row 根节点类名",
          en: "Row root element class name",
        },
        type: "string",
      },
      {
        name: "Row.style",
        description: {
          zh: "Row 根节点内联样式",
          en: "Row root element inline style",
        },
        type: "JSX.CSSProperties | string",
      },
      {
        name: "Row.classes",
        description: {
          zh: "Row 语义化插槽类名映射",
          en: "Row semantic slot class name map",
        },
        type: 'SemanticClassNames<"root">',
      },
      {
        name: "Row.styles",
        description: {
          zh: "Row 语义化插槽行内样式映射",
          en: "Row semantic slot inline style map",
        },
        type: 'SemanticStyles<"root">',
      },
    ],
    extraTables: [
      {
        id: "grid-col-props",
        title: { zh: "Col 属性", en: "Col Props" },
        description: {
          zh: "Col 作为具名组件导出：import { Col } from 'sui'，也透传标准 HTML div 属性。",
          en: "Imported alongside Row as a named export; forwards standard HTML div attributes.",
        },
        props: [
          {
            name: "span",
            description: {
              zh: "栅格占位格数（0 时设置为 display: none）",
              en: "Number of cells to occupy (0 sets display: none)",
            },
            type: "number",
          },
          {
            name: "offset",
            description: {
              zh: "栅格左侧的间隔格数（margin-inline-start）",
              en: "Cells to offset from start edge (margin-inline-start)",
            },
            type: "number",
          },
          {
            name: "order",
            description: { zh: "栅格弹性顺序", en: "CSS flex order" },
            type: "number",
          },
          {
            name: "push",
            description: {
              zh: "栅格向行尾方向移动格数（inset-inline-start）",
              en: "Shift column toward end edge",
            },
            type: "number",
          },
          {
            name: "pull",
            description: {
              zh: "栅格向行首方向移动格数（inset-inline-end）",
              en: "Shift column toward start edge",
            },
            type: "number",
          },
          {
            name: "flex",
            description: {
              zh: "flex 填充属性（数字转为 'n n auto'，带单位长度或 calc() 转为 '0 0 val'）",
              en: "Flex layout value (numbers become 'n n auto'; lengths/calc() become '0 0 val')",
            },
            type: "string | number",
          },
          {
            name: "xs",
            description: {
              zh: "移动端基准回退配置（≤575px）",
              en: "Mobile-first base fallback config (<=575px)",
            },
            type: "number | ColSize",
          },
          {
            name: "sm",
            description: { zh: "≥576px 响应式配置", en: "Responsive config for >=576px" },
            type: "number | ColSize",
          },
          {
            name: "md",
            description: { zh: "≥768px 响应式配置", en: "Responsive config for >=768px" },
            type: "number | ColSize",
          },
          {
            name: "lg",
            description: { zh: "≥992px 响应式配置", en: "Responsive config for >=992px" },
            type: "number | ColSize",
          },
          {
            name: "xl",
            description: { zh: "≥1200px 响应式配置", en: "Responsive config for >=1200px" },
            type: "number | ColSize",
          },
          {
            name: "xxl",
            description: { zh: "≥1600px 响应式配置", en: "Responsive config for >=1600px" },
            type: "number | ColSize",
          },
          {
            name: "class",
            description: {
              zh: "Col 根节点类名",
              en: "Col root element class name",
            },
            type: "string",
          },
          {
            name: "style",
            description: {
              zh: "Col 根节点内联样式",
              en: "Col root element inline style",
            },
            type: "JSX.CSSProperties | string",
          },
          {
            name: "classes",
            description: {
              zh: "Col 语义化插槽类名映射",
              en: "Col semantic slot class name map",
            },
            type: 'SemanticClassNames<"root">',
          },
          {
            name: "styles",
            description: {
              zh: "Col 语义化插槽行内样式映射",
              en: "Col semantic slot inline style map",
            },
            type: 'SemanticStyles<"root">',
          },
        ],
      },
      {
        id: "grid-col-size",
        title: { zh: "ColSize", en: "ColSize" },
        description: {
          zh: "Col 响应式断点属性传入对象时的字段结构。",
          en: "Object shape accepted by Col responsive breakpoint props (xs through xxl).",
        },
        props: [
          {
            name: "span",
            description: { zh: "栅格占位格数", en: "Number of cells to occupy" },
            type: "number",
          },
          {
            name: "offset",
            description: { zh: "左侧间隔格数", en: "Offset cells from start" },
            type: "number",
          },
          {
            name: "order",
            description: { zh: "栅格顺序", en: "Flex order" },
            type: "number",
          },
          {
            name: "pull",
            description: { zh: "向左移动格数", en: "Cells moved toward start" },
            type: "number",
          },
          {
            name: "push",
            description: { zh: "向右移动格数", en: "Cells moved toward end" },
            type: "number",
          },
          {
            name: "flex",
            description: { zh: "flex 布局属性", en: "Flex layout value" },
            type: "string | number",
          },
        ],
      },
      {
        id: "grid-use-breakpoint",
        title: { zh: "Grid.useBreakpoint()", en: "Grid.useBreakpoint()" },
        description: {
          zh: "全局共享引用计数的媒体查询 Hook，返回 Accessor<ScreenMap>。",
          en: "Singleton ref-counted media query hook returning Accessor<ScreenMap>.",
        },
        props: [
          {
            name: "xs",
            description: { zh: "匹配 (max-width: 575px)", en: "Matches (max-width: 575px)" },
            type: "boolean | undefined",
          },
          {
            name: "sm",
            description: { zh: "匹配 (min-width: 576px)", en: "Matches (min-width: 576px)" },
            type: "boolean | undefined",
          },
          {
            name: "md",
            description: { zh: "匹配 (min-width: 768px)", en: "Matches (min-width: 768px)" },
            type: "boolean | undefined",
          },
          {
            name: "lg",
            description: { zh: "匹配 (min-width: 992px)", en: "Matches (min-width: 992px)" },
            type: "boolean | undefined",
          },
          {
            name: "xl",
            description: { zh: "匹配 (min-width: 1200px)", en: "Matches (min-width: 1200px)" },
            type: "boolean | undefined",
          },
          {
            name: "xxl",
            description: { zh: "匹配 (min-width: 1600px)", en: "Matches (min-width: 1600px)" },
            type: "boolean | undefined",
          },
        ],
      },
    ],
    semanticSlots: [
      { slot: "root", description: { zh: "Row 或 Col 根节点", en: "Row or Col root element" } },
    ],
    faq: [
      {
        question: {
          zh: "Row 与 Col 是否可以通过 Grid.Row / Grid.Col 访问？",
          en: "Are Row and Col attached as Grid.Row / Grid.Col?",
        },
        answer: {
          zh: '不能。Grid 对象仅导出 useBreakpoint，Row 与 Col 需要从 sui 具名导入：import { Grid, Row, Col } from "sui"。',
          en: 'No. The Grid object only exposes useBreakpoint. Import Row and Col directly from "sui".',
        },
      },
      {
        question: {
          zh: "Grid 是否包含组件级 CSS 变量？",
          en: "Does Grid define component-level CSS variables?",
        },
        answer: {
          zh: "没有。components/grid/style/index.less 仅使用纯 flex 布局规则，间隔与列宽由 Row/Col 动态计算为内联样式。",
          en: "No. components/grid/style/index.less uses pure flexbox rules; gutters and column sizing are computed inline by Row and Col.",
        },
      },
    ],
  },
  {
    name: "Layout",
    slug: "layout",
    category: "layout",
    importName: "Layout",
    subComponents: ["Layout.Header", "Layout.Footer", "Layout.Content", "Layout.Sider"],
    title: { zh: "布局", en: "Layout" },
    description: {
      zh: "页面级框架布局组件，包含 Header、Sider、Content、Footer；Sider 支持暗/亮主题、折叠、自定义触发器、零宽悬浮按钮与断点自动收起。",
      en: "Page-level shell layout with Header, collapsible Sider (dark/light), custom triggers, zero-width protruding trigger, breakpoint auto-collapse, Content, and Footer.",
    },
    whenToUse: {
      zh: [
        "搭建后台管理系统或文档站点的经典上中下、侧边栏+内容区页面骨架时。",
        "需要可折叠侧边导航（内置按钮、自定义触发器或零宽边缘触发器）时。",
        "需要让侧边栏在窄视口断点下自动收起并回调 onCollapse / onBreakpoint 时。",
      ],
      en: [
        "When scaffolding application shells with top header, footer, main content, and sidebar regions.",
        "When a collapsible sidebar needs a built-in toggle, custom header button, or zero-width edge trigger.",
        "When the sidebar should automatically collapse below a responsive breakpoint.",
      ],
    },
    howToUse: {
      description: {
        zh: "通过嵌套 Layout 组合横向与纵向骨架；只要子级挂载了 Layout.Sider，父级 Layout 会通过上下文自动切换为横向排列。",
        en: "Nest Layout components to combine vertical and horizontal shells. A parent Layout automatically switches to row direction whenever a Layout.Sider mounts inside it.",
      },
      code: `import { Layout } from "sui";

export function App() {
  return (
    <Layout style={{ "min-height": "100vh" }}>
      <Layout.Sider collapsible width={200}>
        Sidebar
      </Layout.Sider>
      <Layout>
        <Layout.Header>Header</Layout.Header>
        <Layout.Content>Main Content</Layout.Content>
        <Layout.Footer>Footer</Layout.Footer>
      </Layout>
    </Layout>
  );
}`,
    },
    demos: [
      {
        id: "basic-structure",
        title: { zh: "经典上中下结构", en: "Basic Structure" },
        description: {
          zh: "Header + Content + Footer 经典页面骨架。",
          en: "Classic stacked Header, Content, and Footer shell.",
        },
        code: `import { Layout } from "sui";

export function BasicLayoutDemo() {
  return (
    <Layout
      styles={{
        root: {
          border: "1px solid var(--s-color-border-secondary)",
          "border-radius": "var(--s-radius-lg)",
          overflow: "hidden",
        },
      }}
    >
      <Layout.Header styles={{ root: { height: "48px", padding: "0 20px" } }}>
        Header
      </Layout.Header>
      <Layout.Content
        styles={{
          root: { padding: "24px 20px", background: "var(--s-color-bg-container)" },
        }}
      >
        Main Content Area
      </Layout.Content>
      <Layout.Footer styles={{ root: { padding: "12px 20px", "text-align": "center" } }}>
        Footer © 2026 sui
      </Layout.Footer>
    </Layout>
  );
}`,
        render: () => (
          <Layout
            styles={{
              root: {
                border: "1px solid var(--s-color-border-secondary)",
                "border-radius": "var(--s-radius-lg)",
                overflow: "hidden",
              },
            }}
          >
            <Layout.Header styles={{ root: { height: "48px", padding: "0 20px" } }}>
              Header
            </Layout.Header>
            <Layout.Content
              styles={{
                root: { padding: "24px 20px", background: "var(--s-color-bg-container)" },
              }}
            >
              {t("主内容区域（Content）", "Main Content Area")}
            </Layout.Content>
            <Layout.Footer styles={{ root: { padding: "12px 20px", "text-align": "center" } }}>
              Footer © 2026 sui
            </Layout.Footer>
          </Layout>
        ),
      },
      {
        id: "sider-demo",
        title: { zh: "侧边可折叠布局（Dark / Light）", en: "Collapsible Sider (Dark / Light)" },
        description: {
          zh: "自动识别 Sider 并切换横向 flex 方向，默认暗色主题（#001529），支持切换为亮色。",
          en: "Automatically detects Sider children to switch flex axis; defaults to dark (#001529) and supports light theme.",
        },
        code: `import { createSignal } from "solid-js";
import { Flex, Layout, Segmented } from "sui";

export function SiderLayoutDemo() {
  const [collapsed, setCollapsed] = createSignal(false);
  const [siderTheme, setSiderTheme] = createSignal<"dark" | "light">("dark");

  return (
    <Flex vertical gap="small">
      <Segmented
        size="small"
        value={siderTheme()}
        onChange={(v) => setSiderTheme(v as "dark" | "light")}
        options={[
          { label: "Dark Sider (#001529)", value: "dark" },
          { label: "Light Sider", value: "light" },
        ]}
      />
      <Layout
        styles={{
          root: {
            border: "1px solid var(--s-color-border-secondary)",
            "border-radius": "var(--s-radius-lg)",
            overflow: "hidden",
            height: "230px",
          },
        }}
      >
        <Layout.Sider
          theme={siderTheme()}
          collapsible
          width={160}
          collapsedWidth={56}
          collapsed={collapsed()}
          onCollapse={(v) => setCollapsed(v)}
        >
          <div style={{ padding: "16px 12px", "font-weight": 600, "font-size": "13px" }}>
            {collapsed() ? "S" : "Navigation"}
          </div>
        </Layout.Sider>
        <Layout>
          <Layout.Header
            styles={{ root: { height: "44px", padding: "0 20px", "font-weight": 500 } }}
          >
            Header
          </Layout.Header>
          <Layout.Content
            styles={{
              root: { padding: "20px", background: "var(--s-color-bg-container)" },
            }}
          >
            <div style={{ color: "var(--s-color-text-secondary)" }}>
              Main content area with comfortable inner padding.
            </div>
          </Layout.Content>
          <Layout.Footer styles={{ root: { padding: "10px 20px" } }}>
            Footer © 2026 sui
          </Layout.Footer>
        </Layout>
      </Layout>
    </Flex>
  );
}`,
        render: () => {
          const [collapsed, setCollapsed] = createSignal(false);
          const [siderTheme, setSiderTheme] = createSignal<"dark" | "light">("dark");
          return (
            <Flex vertical gap="small">
              <Segmented
                size="small"
                value={siderTheme()}
                onChange={(v) => setSiderTheme(v as "dark" | "light")}
                options={[
                  { label: "Dark Sider (#001529)", value: "dark" },
                  { label: "Light Sider", value: "light" },
                ]}
              />
              <Layout
                styles={{
                  root: {
                    border: "1px solid var(--s-color-border-secondary)",
                    "border-radius": "var(--s-radius-lg)",
                    overflow: "hidden",
                    height: "230px",
                  },
                }}
              >
                <Layout.Sider
                  theme={siderTheme()}
                  collapsible
                  width={160}
                  collapsedWidth={56}
                  collapsed={collapsed()}
                  onCollapse={(v) => setCollapsed(v)}
                >
                  <div style={{ padding: "16px 12px", "font-weight": 600, "font-size": "13px" }}>
                    {collapsed() ? "S" : "Navigation"}
                  </div>
                </Layout.Sider>
                <Layout>
                  <Layout.Header
                    styles={{ root: { height: "44px", padding: "0 20px", "font-weight": 500 } }}
                  >
                    Header
                  </Layout.Header>
                  <Layout.Content
                    styles={{
                      root: { padding: "20px", background: "var(--s-color-bg-container)" },
                    }}
                  >
                    <div style={{ color: "var(--s-color-text-secondary)" }}>
                      {t(
                        "主内容区域，已配置内边距，支持自适应伸缩。",
                        "Main content area with comfortable inner padding."
                      )}
                    </div>
                  </Layout.Content>
                  <Layout.Footer styles={{ root: { padding: "10px 20px" } }}>
                    Footer © 2026 sui
                  </Layout.Footer>
                </Layout>
              </Layout>
            </Flex>
          );
        },
      },
      {
        id: "custom-trigger",
        title: { zh: "自定义触发器", en: "Custom Trigger" },
        description: {
          zh: "设置 trigger={null} 隐藏内置触发器，并在 Header 内放置自定义折叠按钮。",
          en: "Disable the built-in trigger with trigger={null} and control collapse state from a Header button.",
        },
        code: `import { createSignal } from "solid-js";
import { Button, Layout } from "sui";
import { MenuIcon } from "_utils/icons";

export function CustomTriggerLayoutDemo() {
  const [collapsed, setCollapsed] = createSignal(false);

  return (
    <Layout
      styles={{
        root: {
          border: "1px solid var(--s-color-border-secondary)",
          "border-radius": "var(--s-radius-lg)",
          overflow: "hidden",
          height: "160px",
        },
      }}
    >
      <Layout.Sider
        trigger={null}
        collapsible
        collapsed={collapsed()}
        width={150}
        collapsedWidth={52}
      >
        <div style={{ padding: "16px", "font-weight": 500 }}>
          {collapsed() ? "S" : "sui Admin"}
        </div>
      </Layout.Sider>
      <Layout>
        <Layout.Header styles={{ root: { height: "44px", padding: "0 16px", gap: "12px" } }}>
          <Button
            size="small"
            type="text"
            icon={<MenuIcon size={16} />}
            styles={{ root: { color: "#fff" } }}
            onClick={() => setCollapsed((v) => !v)}
          />
          <span>{collapsed() ? "Collapsed" : "Expanded"}</span>
        </Layout.Header>
        <Layout.Content styles={{ root: { padding: "16px 20px" } }}>
          Toggle the sidebar from the header button.
        </Layout.Content>
      </Layout>
    </Layout>
  );
}`,
        render: () => {
          const [collapsed, setCollapsed] = createSignal(false);
          return (
            <Layout
              styles={{
                root: {
                  border: "1px solid var(--s-color-border-secondary)",
                  "border-radius": "var(--s-radius-lg)",
                  overflow: "hidden",
                  height: "160px",
                },
              }}
            >
              <Layout.Sider
                trigger={null}
                collapsible
                collapsed={collapsed()}
                width={150}
                collapsedWidth={52}
              >
                <div style={{ padding: "16px", "font-weight": 500 }}>
                  {collapsed() ? "☰" : "sui Admin"}
                </div>
              </Layout.Sider>
              <Layout>
                <Layout.Header
                  styles={{ root: { height: "44px", padding: "0 16px", gap: "12px" } }}
                >
                  <Button
                    size="small"
                    type="text"
                    icon={<MenuIcon size={16} />}
                    styles={{ root: { color: "#fff" } }}
                    onClick={() => setCollapsed((v) => !v)}
                  />
                  <span>{collapsed() ? t("已收起", "Collapsed") : t("已展开", "Expanded")}</span>
                </Layout.Header>
                <Layout.Content styles={{ root: { padding: "16px 20px" } }}>
                  {t("点击左上角图标切换侧边栏。", "Toggle the sidebar from the header button.")}
                </Layout.Content>
              </Layout>
            </Layout>
          );
        },
      },
      {
        id: "zero-width",
        title: { zh: "零宽收起触发器", en: "Zero-Width Trigger" },
        description: {
          zh: 'collapsedWidth={0} 或 "0px" 时在侧边栏外缘展示 Ant Design 经典悬浮切换按钮。',
          en: 'collapsedWidth={0} (or "0px") renders the protruding edge toggle button along the sidebar.',
        },
        code: `import { Layout } from "sui";

export function ZeroWidthSiderDemo() {
  return (
    <Layout
      styles={{
        root: {
          border: "1px solid var(--s-color-border-secondary)",
          "border-radius": "var(--s-radius-lg)",
          overflow: "hidden",
          height: "160px",
        },
      }}
    >
      <Layout.Sider collapsible collapsedWidth={0} width={150} defaultCollapsed={false}>
        <div style={{ padding: "16px", "white-space": "nowrap" }}>Drawer Menu</div>
      </Layout.Sider>
      <Layout>
        <Layout.Content styles={{ root: { padding: "24px 48px" } }}>
          Click the protruding toggle button on the sider edge.
        </Layout.Content>
      </Layout>
    </Layout>
  );
}`,
        render: () => (
          <Layout
            styles={{
              root: {
                border: "1px solid var(--s-color-border-secondary)",
                "border-radius": "var(--s-radius-lg)",
                overflow: "hidden",
                height: "160px",
              },
            }}
          >
            <Layout.Sider collapsible collapsedWidth={0} width={150} defaultCollapsed={false}>
              <div style={{ padding: "16px", "white-space": "nowrap" }}>Drawer Menu</div>
            </Layout.Sider>
            <Layout>
              <Layout.Content styles={{ root: { padding: "24px 48px" } }}>
                {t(
                  "点击侧边栏外缘凸出按钮收起/展开。",
                  "Click the protruding toggle button on the sider edge."
                )}
              </Layout.Content>
            </Layout>
          </Layout>
        ),
      },
    ],
    props: [
      {
        name: "hasSider",
        description: {
          zh: "手动指定子元素是否包含 Sider（默认自动检测上下文中挂载的 Sider）",
          en: "Override auto-detection of whether children include a Sider",
        },
        type: "boolean",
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
        type: 'SemanticClassNames<"root">',
      },
      {
        name: "styles",
        description: {
          zh: "语义化插槽行内样式映射",
          en: "Semantic slot inline style map",
        },
        type: 'SemanticStyles<"root">',
      },
    ],
    extraTables: [
      {
        id: "layout-header-footer-content-props",
        title: {
          zh: "Layout.Header / Footer / Content 属性",
          en: "Layout.Header / Footer / Content Props",
        },
        description: {
          zh: "三者共享 BasicLayoutProps，分别渲染语义标签 <header>、<footer> 与 <main>（不使用 hasSider 或全局 componentConfig）。",
          en: "All three share BasicLayoutProps and render semantic <header>, <footer>, and <main> elements (they do not read hasSider or ConfigProvider componentConfig).",
        },
        props: [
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
      {
        id: "layout-sider-props",
        title: { zh: "Layout.Sider 属性", en: "Layout.Sider Props" },
        description: {
          zh: "渲染 <aside> 节点，并向父级 Layout 注册自身以自动启用横向 flex 方向。",
          en: "Renders an <aside> and registers with its parent Layout to enable row flex direction automatically.",
        },
        props: [
          {
            name: "collapsible",
            description: { zh: "是否可收起", en: "Whether the sidebar can collapse" },
            type: "boolean",
            default: "false",
          },
          {
            name: "collapsed",
            description: { zh: "受控收起状态", en: "Controlled collapsed state" },
            type: "boolean",
          },
          {
            name: "defaultCollapsed",
            description: { zh: "非受控默认收起状态", en: "Initial collapsed state" },
            type: "boolean",
            default: "false",
          },
          {
            name: "onCollapse",
            description: {
              zh: "展开/收起回调，区分点击触发与断点触发",
              en: "Callback invoked when collapsing via click trigger or responsive breakpoint",
            },
            type: "(collapsed: boolean, type: 'clickTrigger' | 'responsive') => void",
          },
          {
            name: "width",
            description: { zh: "展开宽度", en: "Expanded width" },
            type: "number | string",
            default: "200",
          },
          {
            name: "collapsedWidth",
            description: {
              zh: '收缩宽度；设为 0 或 "0px" 时显示零宽悬浮触发器',
              en: 'Collapsed width; 0 or "0px" enables the protruding zero-width trigger',
            },
            type: "number | string",
            default: "80",
          },
          {
            name: "breakpoint",
            description: {
              zh: "触发响应式布局的断点（xs 为 max-width: 575px，其余为 min-width 查询）",
              en: "Responsive collapse breakpoint (xs uses max-width: 575px; sm–xxl use min-width)",
            },
            type: "'xs' | 'sm' | 'md' | 'lg' | 'xl' | 'xxl'",
          },
          {
            name: "onBreakpoint",
            description: {
              zh: "触发响应式断点时的回调",
              en: "Callback when breakpoint match changes",
            },
            type: "(broken: boolean) => void",
          },
          {
            name: "reverseArrow",
            description: {
              zh: "翻转默认折叠按钮的箭头方向（适合放在右侧的侧边栏）",
              en: "Flip default collapse chevron direction (useful for right-side siders)",
            },
            type: "boolean",
            default: "false",
          },
          {
            name: "trigger",
            description: {
              zh: "自定义触发器内容，设为 null 时隐藏内置触发器",
              en: "Custom trigger element; pass null to hide the built-in trigger",
            },
            type: "JSX.Element | null",
          },
          {
            name: "zeroWidthTriggerStyle",
            description: {
              zh: "collapsedWidth 为 0 时悬浮触发器的附加样式",
              en: "Extra inline styles for the protruding trigger when collapsedWidth is 0",
            },
            type: "JSX.CSSProperties",
          },
          {
            name: "theme",
            description: { zh: "侧边栏主题配色", en: "Sidebar color theme" },
            type: "'light' | 'dark'",
            default: "'dark'",
          },
          {
            name: "class",
            description: {
              zh: "Sider 根节点类名",
              en: "Sider root element class name",
            },
            type: "string",
          },
          {
            name: "style",
            description: {
              zh: "Sider 根节点内联样式",
              en: "Sider root element inline style",
            },
            type: "JSX.CSSProperties | string",
          },
          {
            name: "classes",
            description: {
              zh: "语义化插槽类名映射（root / children / trigger）",
              en: "Semantic slot class name map (root / children / trigger)",
            },
            type: 'SemanticClassNames<"root" | "children" | "trigger">',
          },
          {
            name: "styles",
            description: {
              zh: "语义化插槽行内样式映射（root / children / trigger）",
              en: "Semantic slot inline style map (root / children / trigger)",
            },
            type: 'SemanticStyles<"root" | "children" | "trigger">',
          },
        ],
      },
    ],
    semanticSlots: [
      {
        slot: "root",
        description: {
          zh: "Layout / Header / Footer / Content / Sider 各自的根容器节点",
          en: "Root element for Layout, Header, Footer, Content, or Sider",
        },
      },
      {
        slot: "children",
        description: { zh: "Sider 内部滚动内容区域", en: "Sider scrollable inner content wrapper" },
      },
      {
        slot: "trigger",
        description: {
          zh: "Sider 底部或零宽边缘折叠按钮",
          en: "Sider bottom or protruding zero-width collapse button",
        },
      },
    ],
    designTokens: [
      {
        name: "--s-color-bg-layout",
        description: {
          zh: "Layout 与 Footer 默认背景色",
          en: "Default background for Layout and Footer",
        },
        type: "color",
        default: "#f5f5f5 / #000000",
      },
      {
        name: "--s-color-bg-container",
        description: { zh: "亮色 Sider 与触发器背景色", en: "Light Sider and trigger background" },
        type: "color",
        default: "#ffffff / #141414",
      },
      {
        name: "--s-color-text",
        description: {
          zh: "Layout 与亮色 Sider 文本色",
          en: "Text color for Layout and light Sider",
        },
        type: "color",
        default: "rgba(0, 0, 0, 0.88) / rgba(255, 255, 255, 0.85)",
      },
      {
        name: "--s-sider-dark-bg",
        description: {
          zh: "暗色 Header / Sider / 零宽触发器背景色",
          en: "Dark Header, Sider, and zero-width trigger background",
        },
        type: "color",
        default: "#001529",
      },
      {
        name: "--s-sider-dark-trigger",
        description: {
          zh: "暗色 Sider 底部触发器背景色",
          en: "Dark Sider bottom trigger background",
        },
        type: "color",
        default: "#002140",
      },
      {
        name: "--s-color-border-secondary",
        description: { zh: "亮色 Sider 触发器边框色", en: "Light Sider trigger border color" },
        type: "color",
        default: "#f0f0f0 / #303030",
      },
      {
        name: "--s-color-fill-tertiary",
        description: {
          zh: "亮色 Sider 触发器悬停背景色",
          en: "Light Sider trigger hover background",
        },
        type: "color",
        default: "rgba(0, 0, 0, 0.04) / rgba(255, 255, 255, 0.08)",
      },
      {
        name: "--s-primary",
        description: {
          zh: "亮色零宽触发器悬停图标色",
          en: "Light zero-width trigger hover icon color",
        },
        type: "color",
        default: "#1677ff / #1668dc",
      },
      {
        name: "--s-radius",
        description: { zh: "零宽触发器外缘圆角", en: "Outer border radius of zero-width trigger" },
        type: "length",
        default: "6px",
      },
    ],
    faq: [
      {
        question: {
          zh: '桌面端首次挂载时设置 defaultCollapsed={true} 和 breakpoint="lg" 会被自动展开吗？',
          en: 'Will defaultCollapsed={true} be overridden on desktop mount when breakpoint="lg" is set?',
        },
        answer: {
          zh: "不会。Sider 在首次渲染且未命中断点（prev === undefined && !broken）时仅触发 onBreakpoint(false)，不会覆盖初始折叠状态。",
          en: "No. On initial mount when not broken (prev === undefined && !broken), Sider only calls onBreakpoint(false) and preserves defaultCollapsed.",
        },
      },
    ],
  },
  {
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
      code: `import { Button, Divider, Space } from "sui";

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
        id: "size",
        title: { zh: "间距大小切换", en: "Space Size" },
        description: {
          zh: "预设 small (8px) / middle (16px) / large (24px) 或自定义像素数值。",
          en: "Switch between small (8px), middle (16px), large (24px), or a numeric pixel gap.",
        },
        code: `import { createSignal } from "solid-js";
import { Button, Flex, Segmented, Space } from "sui";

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
        id: "vertical",
        title: { zh: "垂直间距", en: "Vertical Space" },
        description: {
          zh: 'direction="vertical" 时每个子项默认占满容器宽度，适合步骤或表单堆栈。',
          en: 'With direction="vertical", each item spans full width for stacked blocks or actions.',
        },
        code: `import { Button, Space } from "sui";

export function VerticalSpaceDemo() {
  return (
    <Space direction="vertical" size="middle">
      <Button type="primary">Step 1: Prepare</Button>
      <Button>Step 2: Validate</Button>
      <Button type="dashed">Step 3: Deploy</Button>
    </Space>
  );
}`,
        render: () => (
          <Space direction="vertical" size="middle">
            <Button type="primary">{t("步骤 1：准备数据", "Step 1: Prepare")}</Button>
            <Button>{t("步骤 2：校验格式", "Step 2: Validate")}</Button>
            <Button type="dashed">{t("步骤 3：发布部署", "Step 3: Deploy")}</Button>
          </Space>
        ),
      },
      {
        id: "align",
        title: { zh: "对齐方式", en: "Align Modes" },
        description: {
          zh: "对比 start / center / end / baseline 四种交叉轴对齐效果。",
          en: "Compare start, center, end, and baseline cross-axis alignments.",
        },
        code: `import { Button, Flex, Space } from "sui";

const modes = ["start", "center", "end", "baseline"] as const;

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
            {(["start", "center", "end", "baseline"] as const).map((a) => (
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
        id: "split-wrap",
        title: { zh: "分隔符与自动换行", en: "Split & Wrap" },
        description: {
          zh: "在子元素之间自动插入 split 分隔节点，并支持 wrap 与双向间距 [columnGap, rowGap]。",
          en: "Automatically inserts split separators between children and supports wrapping with [columnGap, rowGap].",
        },
        code: `import { Button, Divider, Flex, Space } from "sui";

export function SplitWrapSpaceDemo() {
  return (
    <Flex vertical gap="middle">
      <Space split={<Divider type="vertical" />}>
        <Button type="link">Edit</Button>
        <Button type="link">Duplicate</Button>
        <Button type="link" danger>
          Delete
        </Button>
      </Space>
      <Space wrap size={[8, 12]}>
        {Array.from({ length: 10 }, (_, i) => (
          <Button size="small">Button {i + 1}</Button>
        ))}
      </Space>
    </Flex>
  );
}`,
        render: () => (
          <Flex vertical gap="middle">
            <Space split={<Divider type="vertical" />}>
              <Button type="link">{t("编辑", "Edit")}</Button>
              <Button type="link">{t("复制", "Duplicate")}</Button>
              <Button type="link" danger>
                {t("删除", "Delete")}
              </Button>
            </Space>
            <Space wrap size={[8, 12]}>
              {Array.from({ length: 10 }, (_, i) => (
                <Button size="small">Button {i + 1}</Button>
              ))}
            </Space>
          </Flex>
        ),
      },
      {
        id: "compact",
        title: { zh: "Space.Compact 紧凑组合", en: "Space.Compact" },
        description: {
          zh: "支持水平、垂直、统一尺寸与实心按钮间半透明分割线。",
          en: "Seamless joined button groups in horizontal or vertical layouts with translucent hairlines on solid buttons.",
        },
        code: `import { Button, Flex, Space } from "sui";

export function CompactSpaceDemo() {
  return (
    <Flex gap="large" wrap align="start">
      <Flex vertical gap="small">
        <Space.Compact size="small">
          <Button>Left</Button>
          <Button>Center</Button>
          <Button>Right</Button>
        </Space.Compact>
        <Space.Compact>
          <Button type="primary">OK</Button>
          <Button type="primary">Save</Button>
          <Button type="primary">Submit</Button>
        </Space.Compact>
      </Flex>
      <Space.Compact direction="vertical">
        <Button>Top</Button>
        <Button>Middle</Button>
        <Button type="primary">Bottom</Button>
      </Space.Compact>
    </Flex>
  );
}`,
        render: () => (
          <Flex gap="large" wrap align="start">
            <Flex vertical gap="small">
              <Space.Compact size="small">
                <Button>Left</Button>
                <Button>Center</Button>
                <Button>Right</Button>
              </Space.Compact>
              <Space.Compact>
                <Button type="primary">{t("确认", "OK")}</Button>
                <Button type="primary">{t("保存", "Save")}</Button>
                <Button type="primary">{t("提交", "Submit")}</Button>
              </Space.Compact>
            </Flex>
            <Space.Compact direction="vertical">
              <Button>{t("顶部", "Top")}</Button>
              <Button>{t("中部", "Middle")}</Button>
              <Button type="primary">{t("底部", "Bottom")}</Button>
            </Space.Compact>
          </Flex>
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
        type: "'start' | 'end' | 'center' | 'baseline'",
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
  },
  {
    name: "Splitter",
    slug: "splitter",
    category: "layout",
    importName: "Splitter",
    subComponents: ["Splitter.Panel"],
    title: { zh: "分隔面板", en: "Splitter" },
    description: {
      zh: "可自由拖拽与键盘调整尺寸的分隔面板，支持最小/最大限制、双向折叠（边缘自动内收防裁切）、受控尺寸、ResizeObserver 比例同步与 lazy 延迟预览。",
      en: "Resizable split panes supporting pointer drag, keyboard arrows, min/max bounds, edge-clamped collapse triggers, controlled sizes, ResizeObserver scaling, and lazy preview mode.",
    },
    whenToUse: {
      zh: [
        "IDE、日志查看器或双栏编辑器等需要用户自主调节左右/上下区域占比的场景。",
        "需要在拖拽过程中通过 lazy 模式仅预览参考线，避免重型子树频繁重排时。",
        "需要为任意面板提供一键收起/展开按钮并支持键盘无障碍调节时。",
      ],
      en: [
        "For IDE workspaces, log viewers, or split editors where users resize panes dynamically.",
        "When lazy guide-line preview is preferred to avoid heavy layout thrashing while dragging.",
        "When panels need accessible keyboard resizing and collapsible edge triggers.",
      ],
    },
    howToUse: {
      description: {
        zh: "在 Splitter 内放置两个及以上 Splitter.Panel，指定 layout、min/max、collapsible 或 lazy。",
        en: "Place two or more Splitter.Panel children inside Splitter and configure layout, min/max, collapsible, or lazy.",
      },
      code: `import { Splitter } from "sui";

export function App() {
  return (
    <Splitter style={{ height: "240px" }}>
      <Splitter.Panel defaultSize="35%" min="20%" max="70%" collapsible>
        Left Panel
      </Splitter.Panel>
      <Splitter.Panel>Right Panel</Splitter.Panel>
    </Splitter>
  );
}`,
    },
    demos: [
      {
        id: "basic-splitter",
        title: { zh: "基础尺寸与 min / max 约束", en: "Basic with Min/Max" },
        description: {
          zh: "拖动分隔条或聚焦后按左右方向键调整（按住 Shift 步长从 12px 增至 40px），左侧限制 20% ~ 70%。",
          en: "Drag the bar or press Left/Right arrows when focused (Shift steps 40px instead of 12px). Left pane is clamped to 20%–70%.",
        },
        code: `import { Flex, Splitter } from "sui";

export function BasicSplitterDemo() {
  return (
    <Splitter
      styles={{
        root: {
          height: "150px",
          border: "1px solid var(--s-color-border-secondary)",
          "border-radius": "var(--s-radius)",
        },
      }}
    >
      <Splitter.Panel defaultSize="40%" min="20%" max="70%">
        <Flex
          align="center"
          justify="center"
          styles={{ root: { height: "100%", color: "var(--s-color-text-secondary)" } }}
        >
          Left (20% - 70%)
        </Flex>
      </Splitter.Panel>
      <Splitter.Panel>
        <Flex
          align="center"
          justify="center"
          styles={{ root: { height: "100%", color: "var(--s-color-text-secondary)" } }}
        >
          Right Fluid
        </Flex>
      </Splitter.Panel>
    </Splitter>
  );
}`,
        render: () => (
          <Splitter
            styles={{
              root: {
                height: "150px",
                border: "1px solid var(--s-color-border-secondary)",
                "border-radius": "var(--s-radius)",
              },
            }}
          >
            <Splitter.Panel defaultSize="40%" min="20%" max="70%">
              <Flex
                align="center"
                justify="center"
                styles={{ root: { height: "100%", color: "var(--s-color-text-secondary)" } }}
              >
                {t("左侧 (20% - 70%)", "Left (20% - 70%)")}
              </Flex>
            </Splitter.Panel>
            <Splitter.Panel>
              <Flex
                align="center"
                justify="center"
                styles={{ root: { height: "100%", color: "var(--s-color-text-secondary)" } }}
              >
                {t("右侧自适应", "Right Fluid")}
              </Flex>
            </Splitter.Panel>
          </Splitter>
        ),
      },
      {
        id: "vertical-splitter",
        title: { zh: "垂直方向分隔", en: "Vertical Layout" },
        description: {
          zh: 'layout="vertical" 支持上下拖拽与键盘上下方向键调整。',
          en: "Vertical split resizable via pointer drag or Up/Down arrow keys.",
        },
        code: `import { Flex, Splitter } from "sui";

export function VerticalSplitterDemo() {
  return (
    <Splitter
      layout="vertical"
      styles={{
        root: {
          height: "200px",
          border: "1px solid var(--s-color-border-secondary)",
          "border-radius": "var(--s-radius)",
        },
      }}
    >
      <Splitter.Panel defaultSize="45%">
        <Flex align="center" justify="center" styles={{ root: { height: "100%" } }}>
          Top
        </Flex>
      </Splitter.Panel>
      <Splitter.Panel>
        <Flex align="center" justify="center" styles={{ root: { height: "100%" } }}>
          Bottom
        </Flex>
      </Splitter.Panel>
    </Splitter>
  );
}`,
        render: () => (
          <Splitter
            layout="vertical"
            styles={{
              root: {
                height: "200px",
                border: "1px solid var(--s-color-border-secondary)",
                "border-radius": "var(--s-radius)",
              },
            }}
          >
            <Splitter.Panel defaultSize="45%">
              <Flex align="center" justify="center" styles={{ root: { height: "100%" } }}>
                Top
              </Flex>
            </Splitter.Panel>
            <Splitter.Panel>
              <Flex align="center" justify="center" styles={{ root: { height: "100%" } }}>
                Bottom
              </Flex>
            </Splitter.Panel>
          </Splitter>
        ),
      },
      {
        id: "controlled-splitter",
        title: { zh: "受控尺寸与一键重置", en: "Controlled Sizes" },
        description: {
          zh: "通过 Splitter.Panel 的 size 与 Splitter.onResize 实时同步面板像素宽度并支持按钮重置。",
          en: "Bind panel size and Splitter onResize to synchronize pane pixel sizes and reset programmatically.",
        },
        code: `import { createSignal } from "solid-js";
import { Button, Flex, Space, Splitter } from "sui";

export function ControlledSplitterDemo() {
  const [left, setLeft] = createSignal<number | string>("30%");

  return (
    <Flex vertical gap="small">
      <Space>
        <Button size="small" onClick={() => setLeft("30%")}>
          Reset 30/70
        </Button>
        <Button size="small" onClick={() => setLeft("60%")}>
          Set 60/40
        </Button>
      </Space>
      <Splitter
        onResize={(arr) => setLeft(Math.round(arr[0]))}
        styles={{
          root: {
            height: "140px",
            border: "1px solid var(--s-color-border-secondary)",
            "border-radius": "var(--s-radius)",
          },
        }}
      >
        <Splitter.Panel size={left()} min={80}>
          <Flex align="center" justify="center" styles={{ root: { height: "100%" } }}>
            {typeof left() === "number" ? left() + "px" : left()}
          </Flex>
        </Splitter.Panel>
        <Splitter.Panel>
          <Flex align="center" justify="center" styles={{ root: { height: "100%" } }}>
            Main
          </Flex>
        </Splitter.Panel>
      </Splitter>
    </Flex>
  );
}`,
        render: () => {
          const [left, setLeft] = createSignal<number | string>("30%");
          return (
            <Flex vertical gap="small">
              <Space>
                <Button size="small" onClick={() => setLeft("30%")}>
                  {t("重置 30/70", "Reset 30/70")}
                </Button>
                <Button size="small" onClick={() => setLeft("60%")}>
                  {t("切换 60/40", "Set 60/40")}
                </Button>
              </Space>
              <Splitter
                onResize={(arr) => setLeft(Math.round(arr[0]))}
                styles={{
                  root: {
                    height: "140px",
                    border: "1px solid var(--s-color-border-secondary)",
                    "border-radius": "var(--s-radius)",
                  },
                }}
              >
                <Splitter.Panel size={left()} min={80}>
                  <Flex align="center" justify="center" styles={{ root: { height: "100%" } }}>
                    {typeof left() === "number" ? `${left()}px` : left()}
                  </Flex>
                </Splitter.Panel>
                <Splitter.Panel>
                  <Flex align="center" justify="center" styles={{ root: { height: "100%" } }}>
                    Main
                  </Flex>
                </Splitter.Panel>
              </Splitter>
            </Flex>
          );
        },
      },
      {
        id: "collapsible-splitter",
        title: { zh: "双向可折叠（防边缘裁切）", en: "Collapsible Panels" },
        description: {
          zh: "面板折叠后，展开按钮自动内收至容器边界内并反转箭头方向。",
          en: "When collapsed, the expand trigger shifts inside the container edge and flips its chevron.",
        },
        code: `import { Flex, Splitter } from "sui";

export function CollapsibleSplitterDemo() {
  return (
    <Splitter
      styles={{
        root: {
          height: "180px",
          border: "1px solid var(--s-color-border-secondary)",
          "border-radius": "var(--s-radius)",
        },
      }}
    >
      <Splitter.Panel defaultSize="35%" min="15%" collapsible>
        <Flex
          align="center"
          justify="center"
          styles={{
            root: {
              height: "100%",
              color: "var(--s-color-text-secondary)",
              "font-weight": 500,
            },
          }}
        >
          Left (Collapsible)
        </Flex>
      </Splitter.Panel>
      <Splitter.Panel collapsible>
        <Flex
          align="center"
          justify="center"
          styles={{
            root: {
              height: "100%",
              color: "var(--s-color-text-secondary)",
              "font-weight": 500,
            },
          }}
        >
          Right (Collapsible)
        </Flex>
      </Splitter.Panel>
    </Splitter>
  );
}`,
        render: () => (
          <Splitter
            styles={{
              root: {
                height: "180px",
                border: "1px solid var(--s-color-border-secondary)",
                "border-radius": "var(--s-radius)",
              },
            }}
          >
            <Splitter.Panel defaultSize="35%" min="15%" collapsible>
              <Flex
                align="center"
                justify="center"
                styles={{
                  root: {
                    height: "100%",
                    color: "var(--s-color-text-secondary)",
                    "font-weight": 500,
                  },
                }}
              >
                {t("左侧 (可折叠)", "Left (Collapsible)")}
              </Flex>
            </Splitter.Panel>
            <Splitter.Panel collapsible>
              <Flex
                align="center"
                justify="center"
                styles={{
                  root: {
                    height: "100%",
                    color: "var(--s-color-text-secondary)",
                    "font-weight": 500,
                  },
                }}
              >
                {t("右侧 (可折叠)", "Right (Collapsible)")}
              </Flex>
            </Splitter.Panel>
          </Splitter>
        ),
      },
      {
        id: "lazy-nested",
        title: { zh: "Lazy 延迟拖拽与嵌套组合", en: "Lazy Mode & Nested" },
        description: {
          zh: "开启 lazy 时拖拽过程中仅平移参考线，松手后一次性提交新尺寸；支持多层嵌套与 resizable={false} 固定面板。",
          en: "Lazy mode translates only the guide line while dragging and commits sizes on release; nest splitters and freeze panes with resizable={false}.",
        },
        code: `import { Flex, Splitter } from "sui";

export function LazyNestedSplitterDemo() {
  return (
    <Splitter
      lazy
      styles={{
        root: {
          height: "200px",
          border: "1px solid var(--s-color-border-secondary)",
          "border-radius": "var(--s-radius)",
        },
      }}
    >
      <Splitter.Panel defaultSize="35%" min="20%" max="65%">
        <Flex
          align="center"
          justify="center"
          styles={{ root: { height: "100%", color: "var(--s-color-text-secondary)" } }}
        >
          Lazy Left (20%-65%)
        </Flex>
      </Splitter.Panel>
      <Splitter.Panel>
        <Splitter layout="vertical" styles={{ root: { border: 0 } }}>
          <Splitter.Panel defaultSize="55%">
            <Flex align="center" justify="center" styles={{ root: { height: "100%" } }}>
              Top Right
            </Flex>
          </Splitter.Panel>
          <Splitter.Panel resizable={false}>
            <Flex
              align="center"
              justify="center"
              styles={{ root: { height: "100%", color: "var(--s-color-text-tertiary)" } }}
            >
              Bottom Right (Fixed)
            </Flex>
          </Splitter.Panel>
        </Splitter>
      </Splitter.Panel>
    </Splitter>
  );
}`,
        render: () => (
          <Splitter
            lazy
            styles={{
              root: {
                height: "200px",
                border: "1px solid var(--s-color-border-secondary)",
                "border-radius": "var(--s-radius)",
              },
            }}
          >
            <Splitter.Panel defaultSize="35%" min="20%" max="65%">
              <Flex
                align="center"
                justify="center"
                styles={{ root: { height: "100%", color: "var(--s-color-text-secondary)" } }}
              >
                {t("Lazy 左侧 (20%-65%)", "Lazy Left")}
              </Flex>
            </Splitter.Panel>
            <Splitter.Panel>
              <Splitter layout="vertical" styles={{ root: { border: 0 } }}>
                <Splitter.Panel defaultSize="55%">
                  <Flex align="center" justify="center" styles={{ root: { height: "100%" } }}>
                    {t("右上 (可调)", "Top Right")}
                  </Flex>
                </Splitter.Panel>
                <Splitter.Panel resizable={false}>
                  <Flex
                    align="center"
                    justify="center"
                    styles={{ root: { height: "100%", color: "var(--s-color-text-tertiary)" } }}
                  >
                    {t("右下 (固定不可调)", "Bottom Right (Fixed)")}
                  </Flex>
                </Splitter.Panel>
              </Splitter>
            </Splitter.Panel>
          </Splitter>
        ),
      },
    ],
    props: [
      {
        name: "layout",
        description: { zh: "面板排列方向", en: "Split orientation" },
        type: "'horizontal' | 'vertical'",
        default: "'horizontal'",
      },
      {
        name: "lazy",
        description: {
          zh: "拖拽过程中仅预览参考线，松开后更新尺寸",
          en: "Defer committing pane sizes until pointer release",
        },
        type: "boolean",
        default: "false",
      },
      {
        name: "onResizeStart",
        description: {
          zh: "开始拖拽时触发，返回各面板像素尺寸",
          en: "Invoked when pointer drag starts with pane pixel sizes",
        },
        type: "(sizes: number[]) => void",
      },
      {
        name: "onResize",
        description: {
          zh: "拖拽或键盘调整/折叠面板后触发，返回各面板像素尺寸数组",
          en: "Invoked on resize (pointer, keyboard, or collapse) with pane pixel sizes",
        },
        type: "(sizes: number[]) => void",
      },
      {
        name: "onResizeEnd",
        description: {
          zh: "拖拽结束、键盘调整或折叠完成时触发",
          en: "Invoked when drag ends, or after keyboard resize or collapse toggle",
        },
        type: "(sizes: number[]) => void",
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
          zh: "语义化插槽类名映射（root / bar / dragger）",
          en: "Semantic slot class name map (root / bar / dragger)",
        },
        type: "SemanticClassNames<SplitterSlots>",
      },
      {
        name: "styles",
        description: {
          zh: "语义化插槽行内样式映射（root / bar / dragger）",
          en: "Semantic slot inline style map (root / bar / dragger)",
        },
        type: "SemanticStyles<SplitterSlots>",
      },
    ],
    extraTables: [
      {
        id: "splitter-panel-props",
        title: { zh: "Splitter.Panel 属性", en: "Splitter.Panel Props" },
        description: {
          zh: "每个面板通过 SplitterContext 自动注册并接收计算后的 flex-basis 像素尺寸。",
          en: "Each panel registers via SplitterContext and receives its computed flex-basis size in pixels.",
        },
        props: [
          {
            name: "defaultSize",
            description: {
              zh: "初始非受控尺寸（像素数字、px 或百分比）",
              en: "Initial uncontrolled size (number, px string, or percentage)",
            },
            type: "number | string",
          },
          {
            name: "size",
            description: {
              zh: "受控面板尺寸（未指定大小的兄弟面板均分剩余空间）",
              en: "Controlled panel size (uncontrolled siblings share remaining space)",
            },
            type: "number | string",
          },
          {
            name: "min",
            description: { zh: "最小尺寸约束", en: "Minimum size constraint" },
            type: "number | string",
          },
          {
            name: "max",
            description: { zh: "最大尺寸约束", en: "Maximum size constraint" },
            type: "number | string",
          },
          {
            name: "resizable",
            description: {
              zh: "是否允许调整尺寸（相邻任一面板为 false 时分隔条禁用）",
              en: "Allow resizing (separator disables if either adjacent panel is false)",
            },
            type: "boolean",
            default: "true",
          },
          {
            name: "collapsible",
            description: {
              zh: "是否允许一键折叠，支持分别指定 start / end 折叠方向",
              en: "Enable quick collapse triggers; accepts an object to toggle start/end independently",
            },
            type: "boolean | { start?: boolean; end?: boolean }",
          },
          {
            name: "class",
            description: {
              zh: "面板根节点类名",
              en: "Panel root element class name",
            },
            type: "string",
          },
          {
            name: "style",
            description: {
              zh: "面板根节点内联样式",
              en: "Panel root element inline style",
            },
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
          zh: "Splitter 或 Splitter.Panel 根容器",
          en: "Splitter or Splitter.Panel root container",
        },
      },
      {
        slot: "bar",
        description: {
          zh: "可拖拽与聚焦的分隔条热区",
          en: "Interactive focusable separator hit area",
        },
      },
      {
        slot: "dragger",
        description: { zh: "分隔线 2px 视觉指示条", en: "2px visual divider line inside the bar" },
      },
    ],
    designTokens: [
      {
        name: "--s-color-bg-container",
        description: { zh: "分隔面板容器背景色", en: "Splitter container background" },
        type: "color",
        default: "#ffffff / #141414",
      },
      {
        name: "--s-color-fill-tertiary",
        description: {
          zh: "分隔线与折叠按钮默认背景色",
          en: "Default background of dragger line and collapse buttons",
        },
        type: "color",
        default: "rgba(0, 0, 0, 0.04) / rgba(255, 255, 255, 0.08)",
      },
      {
        name: "--s-color-fill-secondary",
        description: { zh: "折叠按钮悬停背景色", en: "Collapse button hover background" },
        type: "color",
        default: "rgba(0, 0, 0, 0.06) / rgba(255, 255, 255, 0.12)",
      },
      {
        name: "--s-color-text",
        description: { zh: "折叠按钮悬停图标色", en: "Collapse button hover icon color" },
        type: "color",
        default: "rgba(0, 0, 0, 0.88) / rgba(255, 255, 255, 0.85)",
      },
      {
        name: "--s-color-text-secondary",
        description: { zh: "折叠按钮默认图标色", en: "Collapse button default icon color" },
        type: "color",
        default: "rgba(0, 0, 0, 0.65) / rgba(255, 255, 255, 0.65)",
      },
      {
        name: "--s-color-text-tertiary",
        description: { zh: "分隔条中间抓手（grip）默认色", en: "Default grip pill color" },
        type: "color",
        default: "rgba(0, 0, 0, 0.45) / rgba(255, 255, 255, 0.45)",
      },
      {
        name: "--s-primary",
        description: { zh: "悬停或拖拽时抓手激活色", en: "Active/hover grip highlight color" },
        type: "color",
        default: "#1677ff / #1668dc",
      },
      {
        name: "--s-primary-bg",
        description: {
          zh: "悬停或聚焦时分隔线背景色",
          en: "Hover/focus dragger highlight background",
        },
        type: "color",
        default: "#e6f4ff / #111a2c",
      },
      {
        name: "--s-primary-bg-hover",
        description: { zh: "拖拽激活时分隔线背景色", en: "Dragging active dragger background" },
        type: "color",
        default: "#bae0ff / #112545",
      },
      {
        name: "--s-transition",
        description: {
          zh: "分隔条与折叠按钮颜色过渡",
          en: "Color transition for dragger, grip, and collapse buttons",
        },
        type: "string",
        default: "0.2s cubic-bezier(0.645, 0.045, 0.355, 1)",
      },
    ],
    faq: [
      {
        question: {
          zh: "onResize 回调里的尺寸数组是什么单位？",
          en: "What unit does the sizes array in onResize use?",
        },
        answer: {
          zh: "无论面板初始传入百分比还是 px，onResizeStart / onResize / onResizeEnd 回调始终返回各面板当前的像素数值数组（number[]）。",
          en: "Regardless of whether panels start with percentages or pixels, onResizeStart, onResize, and onResizeEnd always emit pixel values as number[].",
        },
      },
      {
        question: {
          zh: "lazy 模式下会触发实时 onResize 吗？",
          en: "Does lazy mode fire onResize continuously during drag?",
        },
        answer: {
          zh: "不会。lazy={true} 时拖拽中仅更新参考线的 translate 偏移，指针松开时才提交面板尺寸并触发 onResize 与 onResizeEnd。",
          en: "No. When lazy={true}, dragging only translates the visual dragger guide line; sizes update and onResize/onResizeEnd fire on release.",
        },
      },
    ],
  },
  masonryDoc,
];
