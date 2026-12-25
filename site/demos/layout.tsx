import { createSignal } from "solid-js";
import { Button, Col, Divider, Flex, Layout, Row, Segmented, Space, Splitter } from "@sui";
import { t } from "../state";
import type { ComponentDoc } from "./types";

const blockBoxStyle = (alt = false) => ({
  padding: "10px 0",
  "text-align": "center" as const,
  "border-radius": "var(--sui-radius-sm)",
  background: alt ? "var(--sui-primary)" : "var(--sui-bg-muted)",
  color: alt ? "var(--sui-primary-fg)" : "var(--sui-fg)",
  "font-size": "12.5px",
  "font-weight": 500,
});

export const layoutDocs: ComponentDoc[] = [
  {
    name: "Divider",
    slug: "divider",
    category: "layout",
    title: { zh: "分割线", en: "Divider" },
    description: {
      zh: "区隔内容的水平或垂直分割线，支持虚线、点线与带文本对齐。",
      en: "Horizontal or vertical separator supporting dashed, dotted, and labeled variants.",
    },
    demos: [
      {
        id: "horizontal",
        title: { zh: "水平与带文本分割线", en: "Horizontal & Labeled" },
        description: { zh: "支持 left / center / right 文本位置与 dashed / dotted 形态。", en: "Supports left, center, right text alignment and dashed/dotted lines." },
        code: `<Divider />
<Divider orientation="left">Left Title</Divider>
<Divider dashed>Dashed</Divider>
<Divider orientation="right" plain>Plain Right</Divider>`,
        render: () => (
          <div>
            <p style={{ margin: 0, color: "var(--sui-fg-secondary)" }}>{t("简洁而克制的界面分隔。", "Clean, restrained section separation.")}</p>
            <Divider />
            <Divider orientation="left">{t("左侧标题", "Left Title")}</Divider>
            <Divider dashed>{t("虚线分割", "Dashed Divider")}</Divider>
            <Divider orientation="right" plain variant="dotted">{t("右侧轻量说明", "Plain Right")}</Divider>
          </div>
        ),
      },
      {
        id: "vertical",
        title: { zh: "垂直分割线", en: "Vertical" },
        description: { zh: "行内元素之间的细线分隔。", en: "Inline vertical divider between items." },
        code: `<span>Overview</span><Divider type="vertical" /><span>API</span><Divider type="vertical" /><span>Changelog</span>`,
        render: () => (
          <div style={{ display: "flex", "align-items": "center" }}>
            <span>{t("概览", "Overview")}</span>
            <Divider type="vertical" />
            <span>API</span>
            <Divider type="vertical" />
            <span>{t("更新日志", "Changelog")}</span>
          </div>
        ),
      },
    ],
    props: [
      { name: "type", description: { zh: "水平或垂直类型", en: "Direction" }, type: "'horizontal' | 'vertical'", default: "'horizontal'" },
      { name: "orientation", description: { zh: "标题位置", en: "Title position" }, type: "'left' | 'right' | 'center'", default: "'center'" },
      { name: "dashed", description: { zh: "是否为虚线", en: "Dashed style" }, type: "boolean", default: "false" },
      { name: "variant", description: { zh: "线条样式", en: "Line variant" }, type: "'solid' | 'dashed' | 'dotted'", default: "'solid'" },
      { name: "plain", description: { zh: "正文样式文字", en: "Plain subtle label" }, type: "boolean", default: "false" },
      { name: "classes / styles", description: { zh: "语义化插槽", en: "Semantic slots" }, type: "SemanticProps<'root' | 'rail' | 'content'>" },
    ],
    semanticSlots: [
      { slot: "root", description: { zh: "根容器", en: "Root separator element" } },
      { slot: "rail", description: { zh: "两侧线条轨道", en: "Border rail segments" } },
      { slot: "content", description: { zh: "文字节点", en: "Centered label content" } },
    ],
  },
  {
    name: "Flex",
    slug: "flex",
    category: "layout",
    title: { zh: "弹性布局", en: "Flex" },
    description: {
      zh: "用于快速编排弹性容器的轻量组件，支持自定义渲染标签。",
      en: "Lightweight flexbox container with semantic gap presets and polymorphic component prop.",
    },
    demos: [
      {
        id: "basic",
        title: { zh: "方向与对齐", en: "Direction & Alignment" },
        description: { zh: "动态切换 justify 与 align。", en: "Interactively adjust justify and align." },
        code: `<Flex justify="space-between" align="center" gap="middle">...</Flex>`,
        render: () => {
          const [justify, setJustify] = createSignal<"flex-start" | "center" | "space-between">("space-between");
          return (
            <Flex vertical gap="middle">
              <Segmented
                value={justify()}
                onChange={(v) => setJustify(v as "flex-start" | "center" | "space-between")}
                options={[
                  { label: "flex-start", value: "flex-start" },
                  { label: "center", value: "center" },
                  { label: "space-between", value: "space-between" },
                ]}
              />
              <Flex
                justify={justify()}
                align="center"
                gap="small"
                styles={{
                  root: {
                    padding: "16px",
                    border: "1px dashed var(--sui-border-strong)",
                    "border-radius": "var(--sui-radius-md)",
                  },
                }}
              >
                <Button size="small" type="primary">Item 1</Button>
                <Button size="small">Item 2</Button>
                <Button size="small">Item 3</Button>
              </Flex>
            </Flex>
          );
        },
      },
    ],
    props: [
      { name: "vertical", description: { zh: "是否垂直排列", en: "Vertical direction" }, type: "boolean", default: "false" },
      { name: "wrap", description: { zh: "换行策略", en: "Flex wrap" }, type: "boolean | 'wrap' | 'nowrap' | 'wrap-reverse'" },
      { name: "justify", description: { zh: "主轴对齐", en: "justify-content" }, type: "CSSProperties['justify-content']" },
      { name: "align", description: { zh: "交叉轴对齐", en: "align-items" }, type: "CSSProperties['align-items']" },
      { name: "gap", description: { zh: "间距", en: "Gap size" }, type: "'small' | 'middle' | 'large' | number | string" },
      { name: "component", description: { zh: "自定义元素标签或组件", en: "Custom element tag" }, type: "ValidComponent", default: "'div'" },
    ],
    semanticSlots: [{ slot: "root", description: { zh: "弹性容器根节点", en: "Root flex container" } }],
  },
  {
    name: "Grid",
    slug: "grid",
    category: "layout",
    title: { zh: "栅格", en: "Grid" },
    description: {
      zh: "基于 24 列的响应式栅格系统（Row / Col），支持响应式 gutter 与断点对象。",
      en: "24-column responsive grid system (Row / Col) with responsive gutter and breakpoint props.",
    },
    demos: [
      {
        id: "basic-grid",
        title: { zh: "24 栅格与间隔", en: "24-Column & Gutter" },
        description: { zh: "通过 gutter={[x, y]} 控制行列间距。", en: "Control horizontal and vertical spacing with gutter." },
        code: `<Row gutter={[12, 12]}>
  <Col span={8}>col-8</Col>
  <Col span={8}>col-8</Col>
  <Col span={8}>col-8</Col>
  <Col span={12}>col-12</Col>
  <Col span={6} offset={6}>col-6 offset-6</Col>
</Row>`,
        render: () => (
          <Row gutter={[12, 12]}>
            <Col span={8}><div style={blockBoxStyle(true)}>col-8</div></Col>
            <Col span={8}><div style={blockBoxStyle(false)}>col-8</div></Col>
            <Col span={8}><div style={blockBoxStyle(true)}>col-8</div></Col>
            <Col span={12}><div style={blockBoxStyle(false)}>col-12</div></Col>
            <Col span={6} offset={6}><div style={blockBoxStyle(true)}>col-6 offset-6</div></Col>
          </Row>
        ),
      },
      {
        id: "responsive",
        title: { zh: "响应式断点", en: "Responsive" },
        description: { zh: "自动监听 xs / sm / md / lg / xl / xxl。", en: "Adapts automatically across breakpoints." },
        code: `<Row gutter={[12, 12]}>
  <Col xs={24} sm={12} md={6}>A</Col>
  <Col xs={24} sm={12} md={6}>B</Col>
  <Col xs={24} sm={12} md={6}>C</Col>
  <Col xs={24} sm={12} md={6}>D</Col>
</Row>`,
        render: () => (
          <Row gutter={[12, 12]}>
            <Col xs={24} sm={12} md={6}><div style={blockBoxStyle(true)}>xs:24 md:6</div></Col>
            <Col xs={24} sm={12} md={6}><div style={blockBoxStyle(false)}>xs:24 md:6</div></Col>
            <Col xs={24} sm={12} md={6}><div style={blockBoxStyle(true)}>xs:24 md:6</div></Col>
            <Col xs={24} sm={12} md={6}><div style={blockBoxStyle(false)}>xs:24 md:6</div></Col>
          </Row>
        ),
      },
    ],
    props: [
      { name: "Row.gutter", description: { zh: "栅格间隔", en: "Grid spacing" }, type: "number | BreakpointMap | [Gutter, Gutter]", default: "0" },
      { name: "Row.align / justify", description: { zh: "对齐方式", en: "Flex alignment" }, type: "string" },
      { name: "Col.span", description: { zh: "占位格数（0-24）", en: "Columns to span (0-24)" }, type: "number" },
      { name: "Col.offset / order / push / pull", description: { zh: "偏移与排序", en: "Offset, order, push, pull" }, type: "number" },
      { name: "Col.xs..xxl", description: { zh: "响应式断点配置", en: "Responsive props" }, type: "number | ColSize" },
    ],
    semanticSlots: [{ slot: "root", description: { zh: "Row 或 Col 根节点", en: "Row or Col root element" } }],
  },
  {
    name: "Layout",
    slug: "layout",
    category: "layout",
    title: { zh: "布局", en: "Layout" },
    description: {
      zh: "页面级框架布局组件，包含 Header、Sider、Content、Footer，Sider 支持折叠与断点响应。",
      en: "Page shell layout with Header, collapsible Sider, Content, and Footer.",
    },
    demos: [
      {
        id: "sider-demo",
        title: { zh: "侧边可折叠布局", en: "Collapsible Sider" },
        description: { zh: "自动识别 Sider 并切换横向 flex 方向。", en: "Automatically detects Sider child and switches flex axis." },
        code: `<Layout>
  <Layout.Sider collapsible width={180} collapsedWidth={56}>Menu</Layout.Sider>
  <Layout>
    <Layout.Header>Header</Layout.Header>
    <Layout.Content>Main Content</Layout.Content>
    <Layout.Footer>Footer</Layout.Footer>
  </Layout>
</Layout>`,
        render: () => {
          const [collapsed, setCollapsed] = createSignal(false);
          return (
            <Layout
              styles={{
                root: {
                  border: "1px solid var(--sui-border)",
                  "border-radius": "var(--sui-radius-md)",
                  overflow: "hidden",
                  height: "240px",
                },
              }}
            >
              <Layout.Sider
                collapsible
                width={160}
                collapsedWidth={52}
                collapsed={collapsed()}
                onCollapse={(v) => setCollapsed(v)}
              >
                <div style={{ padding: "16px 12px", "font-weight": 600, "font-size": "13px" }}>
                  {collapsed() ? "S" : "Sidebar"}
                </div>
              </Layout.Sider>
              <Layout>
                <Layout.Header styles={{ root: { height: "44px", "font-weight": 500 } }}>
                  Header
                </Layout.Header>
                <Layout.Content>
                  <div style={{ color: "var(--sui-fg-muted)" }}>
                    {t("主内容区域，支持自适应伸缩。", "Main content area.")}
                  </div>
                </Layout.Content>
                <Layout.Footer styles={{ root: { padding: "10px 20px" } }}>
                  Footer © 2026 sui
                </Layout.Footer>
              </Layout>
            </Layout>
          );
        },
      },
    ],
    props: [
      { name: "hasSider", description: { zh: "手动指定是否包含 Sider", en: "Force sider layout mode" }, type: "boolean" },
      { name: "Sider.collapsible", description: { zh: "是否可收起", en: "Whether collapsible" }, type: "boolean", default: "false" },
      { name: "Sider.collapsed", description: { zh: "当前收起状态", en: "Controlled collapsed state" }, type: "boolean" },
      { name: "Sider.width / collapsedWidth", description: { zh: "展开与收起宽度", en: "Expanded / collapsed width" }, type: "number | string", default: "220 / 64" },
      { name: "Sider.theme", description: { zh: "侧边栏主题", en: "Sider color theme" }, type: "'light' | 'dark'", default: "'light'" },
    ],
    semanticSlots: [
      { slot: "root", description: { zh: "布局容器节点", en: "Layout root" } },
      { slot: "children", description: { zh: "Sider 内容区域", en: "Sider inner content" } },
      { slot: "trigger", description: { zh: "Sider 底部折叠按钮", en: "Sider collapse trigger button" } },
    ],
  },
  {
    name: "Space",
    slug: "space",
    category: "layout",
    title: { zh: "间距", en: "Space" },
    description: {
      zh: "设置组件之间的间距，提供 Space.Compact 紧凑连接按钮组。",
      en: "Consistent spacing helper plus Space.Compact for joined button groups.",
    },
    demos: [
      {
        id: "basic-space",
        title: { zh: "分隔符与 Compact 组合", en: "Split & Compact" },
        description: { zh: "支持 split 分隔元素和 Space.Compact 无缝拼接。", en: "Supports split node and Space.Compact joined borders." },
        code: `<Space split={<Divider type="vertical" />}>...</Space>
<Space.Compact>
  <Button>Copy</Button>
  <Button>Paste</Button>
  <Button type="primary">Save</Button>
</Space.Compact>`,
        render: () => (
          <Flex vertical gap="large">
            <Space split={<Divider type="vertical" />}>
              <Button type="link">{t("编辑", "Edit")}</Button>
              <Button type="link">{t("复制", "Duplicate")}</Button>
              <Button type="link" danger>{t("删除", "Delete")}</Button>
            </Space>
            <Space.Compact>
              <Button>{t("左", "Left")}</Button>
              <Button>{t("中", "Center")}</Button>
              <Button type="primary">{t("右", "Right")}</Button>
            </Space.Compact>
          </Flex>
        ),
      },
    ],
    props: [
      { name: "size", description: { zh: "间距大小", en: "Spacing size" }, type: "'small' | 'middle' | 'large' | number | [SpaceSize, SpaceSize]", default: "'small'" },
      { name: "direction", description: { zh: "方向", en: "Direction" }, type: "'horizontal' | 'vertical'", default: "'horizontal'" },
      { name: "align", description: { zh: "对齐方式", en: "Alignment" }, type: "'start' | 'end' | 'center' | 'baseline'" },
      { name: "split", description: { zh: "分隔符", en: "Separator element" }, type: "JSX.Element" },
      { name: "wrap", description: { zh: "是否自动换行", en: "Wrap items" }, type: "boolean", default: "false" },
    ],
    semanticSlots: [
      { slot: "root", description: { zh: "根容器", en: "Root element" } },
      { slot: "item", description: { zh: "子项包裹节点", en: "Item wrapper" } },
      { slot: "separator", description: { zh: "分隔符节点", en: "Separator node" } },
    ],
  },
  {
    name: "Splitter",
    slug: "splitter",
    category: "layout",
    title: { zh: "分隔面板", en: "Splitter" },
    description: {
      zh: "可自由拖拽与键盘调整尺寸的分割面板，支持折叠按钮与 lazy 延迟预览。",
      en: "Resizable split panes with pointer drag, keyboard arrows, collapsible triggers, and lazy mode.",
    },
    demos: [
      {
        id: "horizontal-splitter",
        title: { zh: "水平分隔与可折叠", en: "Horizontal & Collapsible" },
        description: { zh: "拖动中线调整比例，支持键盘左右方向键微调。", en: "Drag the bar or focus it and use Arrow keys." },
        code: `<Splitter styles={{ root: { height: "200px" } }}>
  <Splitter.Panel defaultSize="35%" min="15%" collapsible>Left</Splitter.Panel>
  <Splitter.Panel>Right</Splitter.Panel>
</Splitter>`,
        render: () => (
          <Splitter styles={{ root: { height: "200px" } }}>
            <Splitter.Panel defaultSize="35%" min="15%" collapsible>
              <Flex align="center" justify="center" styles={{ root: { height: "100%", color: "var(--sui-fg-secondary)", "font-weight": 500 } }}>
                {t("左侧面板 (可折叠)", "Left Pane")}
              </Flex>
            </Splitter.Panel>
            <Splitter.Panel>
              <Splitter layout="vertical" styles={{ root: { border: 0, "border-radius": 0 } }}>
                <Splitter.Panel defaultSize="55%">
                  <Flex align="center" justify="center" styles={{ root: { height: "100%", color: "var(--sui-fg-secondary)" } }}>
                    {t("右上区域", "Top Right")}
                  </Flex>
                </Splitter.Panel>
                <Splitter.Panel>
                  <Flex align="center" justify="center" styles={{ root: { height: "100%", color: "var(--sui-fg-muted)" } }}>
                    {t("右下区域", "Bottom Right")}
                  </Flex>
                </Splitter.Panel>
              </Splitter>
            </Splitter.Panel>
          </Splitter>
        ),
      },
    ],
    props: [
      { name: "layout", description: { zh: "排列方向", en: "Split direction" }, type: "'horizontal' | 'vertical'", default: "'horizontal'" },
      { name: "lazy", description: { zh: "拖拽结束才更新尺寸", en: "Defer pane resize until drop" }, type: "boolean", default: "false" },
      { name: "Panel.defaultSize / size", description: { zh: "默认或受控尺寸", en: "Initial or controlled size" }, type: "number | string" },
      { name: "Panel.min / max", description: { zh: "最小/最大尺寸约束", en: "Min/max bounds" }, type: "number | string" },
      { name: "Panel.collapsible", description: { zh: "是否允许一键折叠", en: "Allow collapse button" }, type: "boolean | { start?: boolean; end?: boolean }" },
    ],
    semanticSlots: [
      { slot: "root", description: { zh: "根容器", en: "Splitter root" } },
      { slot: "bar", description: { zh: "可拖拽分隔条", en: "Interactive separator handle" } },
      { slot: "dragger", description: { zh: "分隔线视觉条", en: "Visual line indicator" } },
    ],
  },
];
