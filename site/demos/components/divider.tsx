import { Divider } from "@s-design/sui";
import { t } from "../../state";
import type { ComponentDoc } from "../types";

export const dividerDoc: ComponentDoc = {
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
    code: `import { Divider } from "@s-design/sui";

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
      title: { zh: "水平分割线", en: "Horizontal" },
      description: {
        zh: "默认为水平分割线，可在中间加入文字，或设置 dashed / variant。",
        en: "Divider is horizontal by default. You can add text within Divider.",
      },
      code: `import { Divider } from "@s-design/sui";

export function HorizontalDividerDemo() {
  return (
    <div>
      <p style={{ margin: 0 }}>
        Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed nonne merninisti licere mihi ista probare.
      </p>
      <Divider />
      <p style={{ margin: 0 }}>
        Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed nonne merninisti licere mihi ista probare.
      </p>
      <Divider dashed />
      <p style={{ margin: 0 }}>
        Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed nonne merninisti licere mihi ista probare.
      </p>
    </div>
  );
}`,
      render: () => (
        <div>
          <p style={{ margin: 0 }}>
            Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed nonne merninisti licere
            mihi ista probare.
          </p>
          <Divider />
          <p style={{ margin: 0 }}>
            Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed nonne merninisti licere
            mihi ista probare.
          </p>
          <Divider dashed />
          <p style={{ margin: 0 }}>
            Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed nonne merninisti licere
            mihi ista probare.
          </p>
        </div>
      ),
    },
    {
      id: "with-text",
      title: { zh: "带文字的分割线", en: "Divider with title" },
      description: {
        zh: "分割线中带有文字，可以用 titlePlacement 指定文字位置（start / center / end）。",
        en: "Divider with inner title, set titlePlacement to start, center, or end.",
      },
      code: `import { Divider } from "@s-design/sui";

export function WithTextDividerDemo() {
  return (
    <div>
      <Divider>Text</Divider>
      <Divider titlePlacement="start">Left Text</Divider>
      <Divider titlePlacement="end">Right Text</Divider>
      <Divider titlePlacement="start" orientationMargin={0}>
        Left Text with 0 orientationMargin
      </Divider>
      <Divider titlePlacement="end" orientationMargin={48}>
        Right Text with 48px orientationMargin
      </Divider>
    </div>
  );
}`,
      render: () => (
        <div>
          <Divider>{t("居中文字", "Text")}</Divider>
          <Divider titlePlacement="start">{t("左侧文字", "Left Text")}</Divider>
          <Divider titlePlacement="end">{t("右侧文字", "Right Text")}</Divider>
          <Divider titlePlacement="start" orientationMargin={0}>
            {t("左侧紧贴 (0)", "Left Text with 0 orientationMargin")}
          </Divider>
          <Divider titlePlacement="end" orientationMargin={48}>
            {t("右侧偏移 48px", "Right Text with 48px orientationMargin")}
          </Divider>
        </div>
      ),
    },
    {
      id: "vertical",
      title: { zh: "垂直分割线", en: "Vertical" },
      description: {
        zh: '使用 orientation="vertical" 或 vertical 简写设置为行内垂直分割线。',
        en: 'Use orientation="vertical" or the vertical shorthand for inline vertical dividers.',
      },
      code: `import { Divider } from "@s-design/sui";

export function VerticalDividerDemo() {
  return (
    <div style={{ display: "flex", "align-items": "center" }}>
      <span>Text</span>
      <Divider orientation="vertical" />
      <a href="#api" style={{ color: "var(--s-primary)" }}>
        Link
      </a>
      <Divider vertical dashed />
      <a href="#docs" style={{ color: "var(--s-primary)" }}>
        Docs
      </a>
    </div>
  );
}`,
      render: () => (
        <div style={{ display: "flex", "align-items": "center" }}>
          <span>Text</span>
          <Divider orientation="vertical" />
          <a href="#api" style={{ color: "var(--s-primary)" }}>
            Link
          </a>
          <Divider vertical dashed />
          <a href="#docs" style={{ color: "var(--s-primary)" }}>
            Docs
          </a>
        </div>
      ),
    },
    {
      id: "plain",
      title: { zh: "分割文字使用正文样式", en: "Text without heading style" },
      description: {
        zh: "使用 plain 可以设置为更轻量的分割文字样式。",
        en: "Use plain to render inner divider text in regular body typography.",
      },
      code: `import { Divider } from "@s-design/sui";

export function PlainDividerDemo() {
  return (
    <div>
      <Divider plain>Text</Divider>
      <Divider titlePlacement="start" plain>
        Left Text
      </Divider>
      <Divider titlePlacement="end" plain>
        Right Text
      </Divider>
    </div>
  );
}`,
      render: () => (
        <div>
          <Divider plain>{t("正文样式", "Text")}</Divider>
          <Divider titlePlacement="start" plain>
            {t("左侧正文", "Left Text")}
          </Divider>
          <Divider titlePlacement="end" plain>
            {t("右侧正文", "Right Text")}
          </Divider>
        </div>
      ),
    },
    {
      id: "variant",
      title: { zh: "变体", en: "Variant" },
      description: {
        zh: "通过 variant 设置实线 solid、虚线 dashed 与点线 dotted。",
        en: "Set line style with variant: solid, dashed, or dotted.",
      },
      code: `import { Divider } from "@s-design/sui";

export function VariantDividerDemo() {
  return (
    <div>
      <Divider variant="solid" style={{ "border-color": "#7cb305" }}>
        Solid
      </Divider>
      <Divider variant="dashed" style={{ "border-color": "#7cb305" }} dashed>
        Dashed
      </Divider>
      <Divider variant="dotted" style={{ "border-color": "#7cb305" }}>
        Dotted
      </Divider>
    </div>
  );
}`,
      render: () => (
        <div>
          <Divider variant="solid">Solid</Divider>
          <Divider variant="dashed" dashed>
            Dashed
          </Divider>
          <Divider variant="dotted">Dotted</Divider>
        </div>
      ),
    },
    {
      id: "size",
      title: { zh: "设置分割线的间距大小", en: "Size" },
      description: {
        zh: "设置 small、middle（或 medium）、large 调整上下间距。",
        en: "Control divider vertical margin via small, middle (or medium), and large.",
      },
      code: `import { Divider } from "@s-design/sui";

export function SizeDividerDemo() {
  return (
    <div>
      <p style={{ margin: 0 }}>Small</p>
      <Divider size="small" />
      <p style={{ margin: 0 }}>Middle</p>
      <Divider size="middle" />
      <p style={{ margin: 0 }}>Large</p>
      <Divider size="large" />
      <p style={{ margin: 0 }}>End</p>
    </div>
  );
}`,
      render: () => (
        <div>
          <p style={{ margin: 0 }}>Small</p>
          <Divider size="small" />
          <p style={{ margin: 0 }}>Middle</p>
          <Divider size="middle" />
          <p style={{ margin: 0 }}>Large</p>
          <Divider size="large" />
          <p style={{ margin: 0 }}>End</p>
        </div>
      ),
    },
    {
      id: "customize-style",
      title: { zh: "样式自定义", en: "Customize Style" },
      description: {
        zh: "通过 style 或 styles.rail / styles.content 自定义颜色、线宽与文字风格。",
        en: "Customize divider border color, thickness, and label styling via styles.rail and styles.content.",
      },
      code: `import { Divider } from "@s-design/sui";

export function CustomizeStyleDividerDemo() {
  return (
    <div>
      <Divider styles={{ rail: { "border-color": "#7cb305" } }} />
      <Divider
        variant="dashed"
        styles={{
          rail: { "border-color": "#1677ff", "border-width": "2px" },
          content: { color: "#1677ff", "font-weight": 600 },
        }}
      >
        Custom Branded
      </Divider>
      <Divider
        orientation="vertical"
        style={{ height: "40px", "border-color": "#7cb305" }}
      />
    </div>
  );
}`,
      render: () => (
        <div>
          <Divider styles={{ rail: { "border-color": "#7cb305" } }} />
          <Divider
            variant="dashed"
            styles={{
              rail: { "border-color": "#1677ff", "border-width": "2px" },
              content: { color: "#1677ff", "font-weight": 600 },
            }}
          >
            {t("自定义品牌分割线", "Custom Branded")}
          </Divider>
          <div style={{ display: "flex", "align-items": "center", gap: "8px" }}>
            <span>A</span>
            <Divider orientation="vertical" style={{ height: "32px", "border-color": "#7cb305" }} />
            <span>B</span>
          </div>
        </div>
      ),
    },
    {
      id: "style-calss",
      title: { zh: "自定义语义结构的样式和类", en: "Custom semantic dom styling" },
      description: {
        zh: "通过 classes 与 styles（对象或函数）定制 root、rail、content 语义插槽。",
        en: "Customize root, rail, and content slots via object or function classes and styles.",
      },
      code: `import { Divider } from "@s-design/sui";

export function SemanticDividerDemo() {
  return (
    <div>
      <Divider
        titlePlacement="start"
        classes={{ root: "demo-divider-root", content: "demo-divider-content" }}
        styles={{
          rail: { "border-color": "var(--s-primary)", "border-style": "dashed" },
          content: { color: "var(--s-primary)", "font-size": "13px" },
        }}
      >
        Object Semantic
      </Divider>
      <Divider
        plain
        styles={({ props }) => ({
          rail: {
            "border-color": props.plain ? "var(--s-success)" : "var(--s-color-split)",
          },
          content: {
            color: props.plain ? "var(--s-success)" : "var(--s-color-text)",
          },
        })}
      >
        Function Semantic
      </Divider>
    </div>
  );
}`,
      render: () => (
        <div>
          <Divider
            titlePlacement="start"
            classes={{ root: "demo-divider-root", content: "demo-divider-content" }}
            styles={{
              rail: { "border-color": "var(--s-primary)", "border-style": "dashed" },
              content: { color: "var(--s-primary)", "font-size": "13px" },
            }}
          >
            {t("对象形式语义插槽", "Object Semantic")}
          </Divider>
          <Divider
            plain
            styles={({ props }) => ({
              rail: {
                "border-color": props.plain ? "var(--s-success)" : "var(--s-color-split)",
              },
              content: {
                color: props.plain ? "var(--s-success)" : "var(--s-color-text)",
              },
            })}
          >
            {t("函数形式语义插槽", "Function Semantic")}
          </Divider>
        </div>
      ),
    },
    {
      id: "component-token",
      title: { zh: "组件 Token", en: "Component Token" },
      description: {
        zh: "通过 ConfigProvider 的 CSS 变量定制分割线颜色与字体排印。",
        en: "Override Divider color and typography tokens via CSS custom properties.",
      },
      code: `import { Divider } from "@s-design/sui";

export function TokenDividerDemo() {
  return (
    <div style={{ "--s-color-split": "rgba(22, 119, 255, 0.35)" } as any}>
      <Divider>Primary Tinted Line</Divider>
      <Divider dashed plain>
        Dashed Tinted
      </Divider>
    </div>
  );
}`,
      render: () => (
        <div style={{ "--s-color-split": "rgba(22, 119, 255, 0.35)" }}>
          <Divider>{t("主色分割线", "Primary Tinted Line")}</Divider>
          <Divider dashed plain>
            {t("主色虚线", "Dashed Tinted")}
          </Divider>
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
      name: "vertical",
      description: {
        zh: "是否垂直，和 orientation 同时配置以 orientation 优先",
        en: "Whether vertical; orientation takes precedence if both are set",
      },
      type: "boolean",
      default: "false",
    },
    {
      name: "orientation",
      description: {
        zh: "水平或垂直方向（兼容旧版 left / right / center 标题位置）",
        en: "Orientation of divider (also accepts legacy left / right / center text placement)",
      },
      type: "'horizontal' | 'vertical' | 'left' | 'right' | 'center'",
      default: "'horizontal'",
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
};
