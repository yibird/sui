import { createSignal } from "solid-js";
import { Button, Flex, Layout } from "@s-design/sui";
import { MenuIcon } from "@icons";
import { t } from "../../state";
import type { ComponentDoc } from "../types";

const { Header, Footer, Sider, Content } = Layout;

const headerBox = {
  background: "#4096ff",
  color: "#fff",
  "justify-content": "center" as const,
  height: "48px",
  "line-height": "48px",
  padding: "0 16px",
};
const siderBox = {
  background: "#1677ff",
  color: "#fff",
  display: "flex",
  "align-items": "center",
  "justify-content": "center",
  "min-height": "110px",
};
const contentBox = {
  background: "#0958d9",
  color: "#fff",
  display: "flex",
  "align-items": "center",
  "justify-content": "center",
  "min-height": "110px",
};
const footerBox = {
  background: "#4096ff",
  color: "#fff",
  "text-align": "center" as const,
  padding: "12px 16px",
};

export const layoutDoc: ComponentDoc = {
  name: "Layout",
  slug: "layout",
  category: "layout",
  importName: "Layout",
  subComponents: ["Layout.Header", "Layout.Footer", "Layout.Content", "Layout.Sider"],
  title: { zh: "布局", en: "Layout" },
  description: {
    zh: "协助进行页面级整体布局，提供 Header、Sider、Content、Footer 容器与可折叠响应式侧边栏。",
    en: "Page-level layout framework providing Header, Sider, Content, Footer, and a collapsible responsive sidebar.",
  },
  whenToUse: {
    zh: [
      "搭建包含顶部导航、侧边菜单、主内容区与页脚的中后台整体骨架时。",
      "需要支持侧边栏手动折叠、断点自动收起或零宽度外凸触发器时。",
    ],
    en: [
      "When scaffolding enterprise application shells with headers, sidebars, content areas, and footers.",
      "When collapsible or breakpoint-driven responsive sidebars are needed.",
    ],
  },
  howToUse: {
    description: {
      zh: "自由嵌套 Layout 及其子组件 Header / Sider / Content / Footer。",
      en: "Nest Layout with Header, Sider, Content, and Footer to build any page shell.",
    },
    code: `import { Layout } from "@s-design/sui";
const { Header, Sider, Content, Footer } = Layout;

export function App() {
  return (
    <Layout>
      <Header>Header</Header>
      <Layout>
        <Sider collapsible>Sider</Sider>
        <Content>Content</Content>
      </Layout>
      <Footer>Footer</Footer>
    </Layout>
  );
}`,
  },
  demos: [
    {
      id: "basic",
      title: { zh: "基本结构", en: "Basic Structure" },
      description: { zh: "典型的页面布局组合。", en: "Classic page layout combinations." },
      code: `import { Flex, Layout } from "@s-design/sui";
const { Header, Footer, Sider, Content } = Layout;

export function BasicLayoutDemo() {
  return (
    <Flex vertical gap="middle">
      <Layout>
        <Header>Header</Header>
        <Content>Content</Content>
        <Footer>Footer</Footer>
      </Layout>
      <Layout>
        <Header>Header</Header>
        <Layout>
          <Sider width="25%">Sider</Sider>
          <Content>Content</Content>
        </Layout>
        <Footer>Footer</Footer>
      </Layout>
    </Flex>
  );
}`,
      render: () => (
        <Flex vertical gap="middle">
          <Layout style={{ "border-radius": "8px", overflow: "hidden" }}>
            <Header style={headerBox}>Header</Header>
            <Content style={contentBox}>Content</Content>
            <Footer style={footerBox}>Footer</Footer>
          </Layout>
          <Layout style={{ "border-radius": "8px", overflow: "hidden" }}>
            <Header style={headerBox}>Header</Header>
            <Layout>
              <Sider width="25%" style={siderBox}>
                Sider
              </Sider>
              <Content style={contentBox}>Content</Content>
            </Layout>
            <Footer style={footerBox}>Footer</Footer>
          </Layout>
        </Flex>
      ),
    },
    {
      id: "top",
      title: { zh: "上中下布局", en: "Header-Content-Footer" },
      description: { zh: "最基本的上-中-下结构。", en: "The most basic top-middle-bottom layout." },
      code: `import { Layout } from "@s-design/sui";
const { Header, Content, Footer } = Layout;

export function TopLayoutDemo() {
  return (
    <Layout>
      <Header>Brand / Top Navigation</Header>
      <Content style={{ padding: "24px" }}>Page Content</Content>
      <Footer style={{ "text-align": "center" }}>Footer ©2026</Footer>
    </Layout>
  );
}`,
      render: () => (
        <Layout
          style={{
            border: "1px solid var(--s-color-border-secondary)",
            "border-radius": "8px",
            overflow: "hidden",
          }}
        >
          <Header style={{ height: "48px", padding: "0 20px" }}>Brand / Top Navigation</Header>
          <Content style={{ padding: "24px", background: "var(--s-color-bg-container)" }}>
            Page Content
          </Content>
          <Footer style={{ "text-align": "center", padding: "12px" }}>Footer ©2026</Footer>
        </Layout>
      ),
    },
    {
      id: "top-side",
      title: { zh: "顶部-侧边布局", en: "Header-Sider" },
      description: {
        zh: "拥有顶部导航及侧边栏的页面。",
        en: "Top navigation combined with a content sidebar.",
      },
      code: `import { Layout } from "@s-design/sui";
const { Header, Sider, Content, Footer } = Layout;

export function TopSideDemo() {
  return (
    <Layout>
      <Header>Header</Header>
      <Layout style={{ padding: "16px", background: "var(--s-color-bg-container)" }}>
        <Sider theme="light" width={140}>Menu</Sider>
        <Content style={{ padding: "16px" }}>Content</Content>
      </Layout>
      <Footer style={{ "text-align": "center" }}>Footer</Footer>
    </Layout>
  );
}`,
      render: () => (
        <Layout
          style={{
            border: "1px solid var(--s-color-border-secondary)",
            "border-radius": "8px",
            overflow: "hidden",
          }}
        >
          <Header style={{ height: "48px", padding: "0 20px" }}>Top Nav</Header>
          <Content style={{ padding: "16px" }}>
            <Layout
              style={{
                background: "var(--s-color-bg-container)",
                "border-radius": "6px",
                overflow: "hidden",
              }}
            >
              <Sider
                theme="light"
                width={140}
                style={{
                  padding: "16px",
                  "border-inline-end": "1px solid var(--s-color-border-secondary)",
                }}
              >
                Sidebar
              </Sider>
              <Content style={{ padding: "16px", "min-height": "96px" }}>Main Content</Content>
            </Layout>
          </Content>
          <Footer style={{ "text-align": "center", padding: "10px" }}>Footer</Footer>
        </Layout>
      ),
    },
    {
      id: "top-side-2",
      title: { zh: "顶部-侧边布局-通栏", en: "Header-Sider 2" },
      description: {
        zh: "同样拥有顶部导航及侧边栏，侧边栏贴合页面边缘。",
        en: "Full-bleed header and sidebar layout.",
      },
      code: `import { Layout } from "@s-design/sui";
const { Header, Sider, Content } = Layout;

export function TopSide2Demo() {
  return (
    <Layout>
      <Header>Header</Header>
      <Layout>
        <Sider theme="light" width={140}>Nav</Sider>
        <Content style={{ padding: "20px" }}>Content</Content>
      </Layout>
    </Layout>
  );
}`,
      render: () => (
        <Layout
          style={{
            border: "1px solid var(--s-color-border-secondary)",
            "border-radius": "8px",
            overflow: "hidden",
          }}
        >
          <Header style={{ height: "48px", padding: "0 20px" }}>Header</Header>
          <Layout>
            <Sider
              theme="light"
              width={140}
              style={{
                padding: "16px",
                "border-inline-end": "1px solid var(--s-color-border-secondary)",
              }}
            >
              Side Menu
            </Sider>
            <Content
              style={{
                padding: "20px",
                margin: "12px",
                background: "var(--s-color-bg-container)",
                "border-radius": "6px",
              }}
            >
              Workspace Area
            </Content>
          </Layout>
        </Layout>
      ),
    },
    {
      id: "side",
      title: { zh: "侧边布局", en: "Sider" },
      description: {
        zh: "侧边两列式布局，内置底部折叠触发条。",
        en: "Collapsible sidebar layout with built-in trigger.",
      },
      code: `import { createSignal } from "solid-js";
import { Layout } from "@s-design/sui";
const { Header, Sider, Content, Footer } = Layout;

export function SideLayoutDemo() {
  const [collapsed, setCollapsed] = createSignal(false);
  return (
    <Layout style={{ "min-height": "220px" }}>
      <Sider collapsible collapsed={collapsed()} onCollapse={setCollapsed}>
        Sider
      </Sider>
      <Layout>
        <Header style={{ background: "var(--s-color-bg-container)" }}>Header</Header>
        <Content style={{ padding: "16px" }}>Content</Content>
        <Footer style={{ "text-align": "center" }}>Footer</Footer>
      </Layout>
    </Layout>
  );
}`,
      render: () => {
        const [collapsed, setCollapsed] = createSignal(false);
        return (
          <Layout
            style={{
              "min-height": "210px",
              border: "1px solid var(--s-color-border-secondary)",
              "border-radius": "8px",
              overflow: "hidden",
            }}
          >
            <Sider
              collapsible
              collapsed={collapsed()}
              onCollapse={setCollapsed}
              width={160}
              collapsedWidth={64}
            >
              <div style={{ padding: "16px", "text-align": "center" }}>
                {collapsed() ? "S" : "Sidebar"}
              </div>
            </Sider>
            <Layout>
              <Header
                style={{
                  height: "48px",
                  padding: "0 16px",
                  background: "var(--s-color-bg-container)",
                  color: "var(--s-color-text)",
                  "border-bottom": "1px solid var(--s-color-border-secondary)",
                }}
              >
                Header
              </Header>
              <Content style={{ padding: "16px" }}>Main Content</Content>
              <Footer style={{ "text-align": "center", padding: "10px" }}>Footer</Footer>
            </Layout>
          </Layout>
        );
      },
    },
    {
      id: "custom-trigger",
      title: { zh: "自定义触发器", en: "Custom trigger" },
      description: {
        zh: "传入 trigger={null} 隐藏内置触发器，改用外部按钮控制。",
        en: "Hide the built-in trigger with trigger={null} and control collapse externally.",
      },
      code: `import { createSignal } from "solid-js";
import { Button, Layout } from "@s-design/sui";
import { MenuIcon } from "@icons";
const { Header, Sider, Content } = Layout;

export function CustomTriggerDemo() {
  const [collapsed, setCollapsed] = createSignal(false);
  return (
    <Layout style={{ "min-height": "180px" }}>
      <Sider trigger={null} collapsible collapsed={collapsed()} width={160} collapsedWidth={56}>
        {collapsed() ? "N" : "Nav"}
      </Sider>
      <Layout>
        <Header>
          <Button type="text" icon={<MenuIcon size={16} />} onClick={() => setCollapsed((v) => !v)} />
        </Header>
        <Content style={{ padding: "16px" }}>Content</Content>
      </Layout>
    </Layout>
  );
}`,
      render: () => {
        const [collapsed, setCollapsed] = createSignal(false);
        return (
          <Layout
            style={{
              "min-height": "180px",
              border: "1px solid var(--s-color-border-secondary)",
              "border-radius": "8px",
              overflow: "hidden",
            }}
          >
            <Sider
              trigger={null}
              collapsible
              collapsed={collapsed()}
              width={160}
              collapsedWidth={56}
            >
              <div style={{ padding: "16px", "text-align": "center" }}>
                {collapsed() ? "N" : "Navigation"}
              </div>
            </Sider>
            <Layout>
              <Header
                style={{
                  height: "48px",
                  padding: "0 12px",
                  background: "var(--s-color-bg-container)",
                  color: "var(--s-color-text)",
                  "border-bottom": "1px solid var(--s-color-border-secondary)",
                }}
              >
                <Button
                  type="text"
                  icon={<MenuIcon size={16} />}
                  onClick={() => setCollapsed((v) => !v)}
                />
              </Header>
              <Content style={{ padding: "16px" }}>
                {collapsed()
                  ? t("侧边栏已收起", "Sidebar collapsed")
                  : t("侧边栏已展开", "Sidebar expanded")}
              </Content>
            </Layout>
          </Layout>
        );
      },
    },
    {
      id: "collapsible-overlay",
      title: { zh: "折叠覆盖布局", en: "Collapsible Overlay" },
      description: {
        zh: "侧边栏使用绝对定位覆层展开，避免挤压右侧主内容区。",
        en: "Overlay sidebar drawer that expands without reflowing main content.",
      },
      code: `import { createSignal } from "solid-js";
import { Button, Layout } from "@s-design/sui";
const { Sider, Content } = Layout;

export function CollapsibleOverlayDemo() {
  const [collapsed, setCollapsed] = createSignal(true);
  return (
    <div style={{ position: "relative", height: "180px", overflow: "hidden" }}>
      <Layout style={{ height: "100%" }}>
        <Sider
          collapsible
          collapsed={collapsed()}
          onCollapse={setCollapsed}
          width={180}
          collapsedWidth={48}
          style={{ position: "absolute", top: 0, bottom: 0, left: 0, "z-index": 2 }}
        >
          Overlay
        </Sider>
        <Content style={{ "padding-left": "64px", padding: "16px 16px 16px 64px" }}>
          <Button size="small" onClick={() => setCollapsed((v) => !v)}>Toggle Overlay</Button>
        </Content>
      </Layout>
    </div>
  );
}`,
      render: () => {
        const [collapsed, setCollapsed] = createSignal(true);
        return (
          <div
            style={{
              position: "relative",
              height: "180px",
              border: "1px solid var(--s-color-border-secondary)",
              "border-radius": "8px",
              overflow: "hidden",
            }}
          >
            <Layout style={{ height: "100%" }}>
              <Sider
                collapsible
                collapsed={collapsed()}
                onCollapse={setCollapsed}
                width={180}
                collapsedWidth={48}
                style={{ position: "absolute", top: 0, bottom: 0, left: 0, "z-index": 2 }}
              >
                <div style={{ padding: "12px", "text-align": "center" }}>
                  {collapsed() ? "≡" : "Overlay Menu"}
                </div>
              </Sider>
              <Content style={{ padding: "16px 16px 16px 68px" }}>
                <Button size="small" onClick={() => setCollapsed((v) => !v)}>
                  {t("切换覆盖侧栏", "Toggle Overlay")}
                </Button>
              </Content>
            </Layout>
          </div>
        );
      },
    },
    {
      id: "responsive",
      title: { zh: "响应式布局", en: "Responsive" },
      description: {
        zh: "设置 breakpoint 与 collapsedWidth={0} 在小屏自动收起并显示外凸触发按钮。",
        en: "Collapse automatically at breakpoint with a protruding zero-width trigger.",
      },
      code: `import { Layout } from "@s-design/sui";
const { Sider, Content } = Layout;

export function ResponsiveLayoutDemo() {
  return (
    <Layout style={{ "min-height": "180px" }}>
      <Sider breakpoint="lg" collapsedWidth={0} collapsible>
        Sidebar
      </Sider>
      <Content style={{ padding: "16px" }}>Responsive Content</Content>
    </Layout>
  );
}`,
      render: () => (
        <Layout
          style={{
            "min-height": "180px",
            border: "1px solid var(--s-color-border-secondary)",
            "border-radius": "8px",
            overflow: "hidden",
          }}
        >
          <Sider breakpoint="lg" collapsedWidth={0} collapsible width={160}>
            <div style={{ padding: "16px" }}>Responsive Sider</div>
          </Sider>
          <Content style={{ padding: "16px 16px 16px 48px" }}>
            {t("缩放窗口至 lg 以下自动收起", "Resize below lg to auto-collapse")}
          </Content>
        </Layout>
      ),
    },
    {
      id: "fixed",
      title: { zh: "固定头部", en: "Fixed Header" },
      description: {
        zh: "头部固定在滚动容器顶部。",
        en: "Keep header pinned at the top while scrolling content.",
      },
      code: `import { Layout } from "@s-design/sui";
const { Header, Content } = Layout;

export function FixedHeaderDemo() {
  return (
    <div style={{ height: "180px", overflow: "auto" }}>
      <Layout>
        <Header style={{ position: "sticky", top: 0, "z-index": 2 }}>Sticky Header</Header>
        <Content style={{ padding: "16px" }}>Scrollable Content...</Content>
      </Layout>
    </div>
  );
}`,
      render: () => (
        <div
          style={{
            height: "180px",
            overflow: "auto",
            border: "1px solid var(--s-color-border-secondary)",
            "border-radius": "8px",
          }}
        >
          <Layout>
            <Header
              style={{
                position: "sticky",
                top: 0,
                "z-index": 2,
                height: "44px",
                padding: "0 16px",
              }}
            >
              Sticky Header
            </Header>
            <Content style={{ padding: "16px", background: "var(--s-color-bg-container)" }}>
              {Array.from({ length: 12 }, (_, i) => (
                <p style={{ margin: "0 0 8px" }}>Scrollable content row {i + 1}</p>
              ))}
            </Content>
          </Layout>
        </div>
      ),
    },
    {
      id: "fixed-sider",
      title: { zh: "固定侧边栏", en: "Fixed Sider" },
      description: {
        zh: "长内容区域独立滚动，左侧导航固定可视。",
        en: "Pin the sidebar while the main content scrolls independently.",
      },
      code: `import { Layout } from "@s-design/sui";
const { Sider, Content } = Layout;

export function FixedSiderDemo() {
  return (
    <div style={{ height: "180px", overflow: "hidden" }}>
      <Layout style={{ height: "100%" }}>
        <Sider width={140} style={{ height: "100%", overflow: "auto" }}>Fixed Sider</Sider>
        <Content style={{ height: "100%", overflow: "auto", padding: "16px" }}>Scrollable Content</Content>
      </Layout>
    </div>
  );
}`,
      render: () => (
        <div
          style={{
            height: "180px",
            overflow: "hidden",
            border: "1px solid var(--s-color-border-secondary)",
            "border-radius": "8px",
          }}
        >
          <Layout style={{ height: "100%" }}>
            <Sider width={140} style={{ padding: "12px", height: "100%" }}>
              Fixed Sider
            </Sider>
            <Content
              style={{
                height: "100%",
                overflow: "auto",
                padding: "12px 16px",
                background: "var(--s-color-bg-container)",
              }}
            >
              {Array.from({ length: 12 }, (_, i) => (
                <p style={{ margin: "0 0 8px" }}>Independent scroll item {i + 1}</p>
              ))}
            </Content>
          </Layout>
        </div>
      ),
    },
  ],
  props: [
    {
      name: "hasSider",
      description: {
        zh: "表示子元素里有 Sider（一般自动探测）",
        en: "Whether Layout contains a Sider",
      },
      type: "boolean",
    },
    {
      name: "classes",
      description: { zh: "语义化类名映射（支持对象或函数）", en: "Semantic class names" },
      type: 'Resolvable<SemanticClassNames<"root">>',
    },
    {
      name: "styles",
      description: { zh: "语义化样式映射（支持对象或函数）", en: "Semantic inline styles" },
      type: 'Resolvable<SemanticStyles<"root">>',
    },
  ],
  extraTables: [
    {
      id: "layout-sider-props",
      title: { zh: "Layout.Sider 属性", en: "Layout.Sider Props" },
      props: [
        {
          name: "collapsible",
          description: { zh: "是否可收起", en: "Whether collapsible" },
          type: "boolean",
          default: "false",
        },
        {
          name: "collapsed",
          description: { zh: "当前收起状态", en: "Controlled collapsed state" },
          type: "boolean",
        },
        {
          name: "defaultCollapsed",
          description: { zh: "默认收起状态", en: "Initial collapsed state" },
          type: "boolean",
          default: "false",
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
            zh: "收缩宽度（0 显示特殊触发器）",
            en: "Collapsed width (0 shows protruding trigger)",
          },
          type: "number | string",
          default: "80",
        },
        {
          name: "breakpoint",
          description: { zh: "触发响应式折叠的断点", en: "Responsive collapse breakpoint" },
          type: "'xs' | 'sm' | 'md' | 'lg' | 'xl' | 'xxl' | 'xxxl'",
        },
        {
          name: "theme",
          description: { zh: "主题颜色", en: "Sidebar color theme" },
          type: "'light' | 'dark'",
          default: "'dark'",
        },
        {
          name: "trigger",
          description: {
            zh: "自定义 trigger（null 隐藏）",
            en: "Custom trigger element (null hides)",
          },
          type: "JSX.Element | null",
        },
        {
          name: "reverseArrow",
          description: { zh: "翻转折叠箭头方向", en: "Reverse collapse arrow direction" },
          type: "boolean",
          default: "false",
        },
        {
          name: "onCollapse",
          description: { zh: "展开-收起回调", en: "Collapse state callback" },
          type: "(collapsed: boolean, type: 'clickTrigger' | 'responsive') => void",
        },
        {
          name: "onBreakpoint",
          description: { zh: "触发断点回调", en: "Breakpoint change callback" },
          type: "(broken: boolean) => void",
        },
      ],
    },
  ],
  semanticSlots: [
    { slot: "root", description: { zh: "容器根节点", en: "Root container element" } },
    { slot: "body", description: { zh: "Sider 内容滚动体", en: "Sider children container" } },
    {
      slot: "trigger",
      description: { zh: "Sider 折叠触发按钮", en: "Sider collapse trigger button" },
    },
  ],
  faq: [
    {
      question: {
        zh: "如何在 Sider 内部组件读取折叠状态？",
        en: "How do child components read Sider collapsed state?",
      },
      answer: {
        zh: "调用导出的 useLayoutSider() 即可获取 siderCollapsed() 信号。",
        en: "Call useLayoutSider() to access the reactive siderCollapsed() accessor.",
      },
    },
  ],
};
