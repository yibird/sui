import { createSignal } from "solid-js";
import { Avatar, Button, Card, ConfigProvider, Flex, message, Space, Tag } from "@s-design/sui";
import { EditIcon, EllipsisIcon, SparklesIcon } from "@icons";

const SettingSvg = () => (
  <svg
    width="15"
    height="15"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="2"
  >
    <circle cx="12" cy="12" r="3" />
    <path d="M12 2v3m0 14v3M2 12h3m14 0h3" />
  </svg>
);
import { t } from "../../state";
import type { ComponentDoc } from "../types";

const SAMPLE_AVATAR_SVG =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80"><rect width="80" height="80" fill="#1677ff"/><circle cx="40" cy="30" r="14" fill="#fff"/><path d="M16 68c4-14 44-14 48 0" fill="#fff"/></svg>`
  );

export const cardDoc: ComponentDoc = {
  name: "Card",
  slug: "card",
  category: "display",
  subComponents: ["Card.Meta", "Card.Grid"],
  title: { zh: "卡片", en: "Card" },
  description: {
    zh: "Ant Design 5.x 风格通用信息容器，支持无边框、小尺寸、封面、操作栏、网格 Card.Grid、内嵌卡片、骨架加载态与页签。",
    en: "Ant Design 5.x container with borderless/small modes, cover, actions, Card.Grid, inner cards, loading skeleton, and tabs.",
  },
  whenToUse: {
    zh: [
      "将相关信息聚合成独立区块（如仪表盘摘要、设置分组、商品卡片）时。",
      "需要在同一容器内结合封面图、标题、描述与底部操作栏展示图文内容时。",
      "使用 Card.Grid 构建无双重边框的等分网格，或使用 tabList 在卡片头部切换视图。",
    ],
    en: [
      "To group related content into clear surfaces such as dashboard summaries or setting panels.",
      "When combining cover media, title, description, and footer action bars in one card.",
      "With Card.Grid for seamless hairline grids or tabList for multi-view card headers.",
    ],
  },
  howToUse: {
    description: {
      zh: "传入 title、extra 与正文 children 即可渲染基础卡片，也可组合 Card.Meta、Card.Grid、actions 和 tabList。",
      en: "Provide title, extra, and body children for a standard card, then compose Card.Meta, Card.Grid, actions, or tabList as needed.",
    },
    code: `import { Button, Card } from "@s-design/sui";

export function App() {
return (
  <Card
    title="Service Summary"
    extra={<Button type="link" size="small">More</Button>}
  >
    <p style={{ margin: 0 }}>All services are healthy.</p>
  </Card>
);
}`,
  },
  demos: [
    {
      id: "basic",
      title: { zh: "基础、无边框与紧凑尺寸", en: "Basic, Borderless & Small" },
      description: {
        zh: 'variant="borderless" 适合浅灰背景上的悬浮卡片。',
        en: "Borderless cards work well over neutral layout backgrounds.",
      },
      code: `import { Button, Card, Flex, Tag } from "@s-design/sui";

export function CardBasicDemo() {
return (
  <Flex gap="middle" wrap>
    <div style={{ flex: "1", "min-width": "220px" }}>
      <Card
        title="Default Card"
        extra={
          <Button type="link" size="small">
            More
          </Button>
        }
      >
        <p style={{ margin: 0 }}>Standard 24px body padding and 56px header.</p>
      </Card>
    </div>
    <div style={{ flex: "1", "min-width": "220px" }}>
      <Card size="small" title="Small Card" extra={<Tag color="primary">small</Tag>}>
        <p style={{ margin: 0 }}>Compact 12px padding for dense dashboards.</p>
      </Card>
    </div>
    <div
      style={{
        width: "100%",
        padding: "16px",
        background: "var(--s-color-bg-layout)",
        "border-radius": "var(--s-radius)",
      }}
    >
      <Card variant="borderless" title="Borderless Card">
        Use variant="borderless" for clean cards over grey canvases.
      </Card>
    </div>
  </Flex>
);
}`,
      render: () => (
        <Flex gap="middle" wrap>
          <div style={{ flex: "1", "min-width": "220px" }}>
            <Card
              title={t("标准卡片", "Default Card")}
              extra={
                <Button type="link" size="small">
                  {t("更多", "More")}
                </Button>
              }
            >
              <p style={{ margin: 0 }}>
                {t(
                  "标准 24px 内边距与 56px 头部高度。",
                  "Standard 24px body padding and 56px header."
                )}
              </p>
            </Card>
          </div>
          <div style={{ flex: "1", "min-width": "220px" }}>
            <Card
              size="small"
              title={t("紧凑卡片", "Small Card")}
              extra={<Tag color="primary">small</Tag>}
            >
              <p style={{ margin: 0 }}>
                {t(
                  "紧凑 12px 内边距，适合高密度面板。",
                  "Compact 12px padding for dense dashboards."
                )}
              </p>
            </Card>
          </div>
          <div
            style={{
              width: "100%",
              padding: "16px",
              background: "var(--s-color-bg-layout)",
              "border-radius": "var(--s-radius)",
            }}
          >
            <Card variant="borderless" title={t("无边框卡片", "Borderless Card")}>
              {t(
                '通过 variant="borderless" 消除边框，适合置于灰色画布之上。',
                'Use variant="borderless" to remove borders on muted/grey canvases.'
              )}
            </Card>
          </div>
        </Flex>
      ),
    },
    {
      id: "flexible-content",
      title: { zh: "封面、Meta、Hoverable 与操作栏", en: "Cover, Meta & Actions" },
      description: {
        zh: "展示经典图文卡片组合与底部操作栏分隔线。",
        en: "Card cover media, Card.Meta, hover lift, and footer actions.",
      },
      code: `import { Avatar, Card, message } from "@s-design/sui";

const avatarUrl =
"data:image/svg+xml;utf8," +
encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80"><rect width="80" height="80" fill="#1677ff"/><circle cx="40" cy="30" r="14" fill="#fff"/><path d="M16 68c4-14 44-14 48 0" fill="#fff"/></svg>'
);

export function CardCoverMetaDemo() {
return (
  <div style={{ "max-width": "320px" }}>
    <Card
      hoverable
      cover={
        <div
          style={{
            height: "128px",
            background: "linear-gradient(135deg, #1677ff 0%, #69b1ff 50%, #722ed1 100%)",
            display: "flex",
            "align-items": "center",
            "justify-content": "center",
            color: "#fff",
            "font-size": "20px",
            "font-weight": 700,
            "letter-spacing": "0.06em",
          }}
        >
          sui DESIGN
        </div>
      }
      actions={[
        <span onClick={() => message.info("Settings")}>Settings</span>,
        <span onClick={() => message.info("Edit")}>Edit</span>,
        <span onClick={() => message.success("Shared")}>Share</span>,
      ]}
    >
      <Card.Meta
        avatar={<Avatar src={avatarUrl} alt="Author" />}
        title="Ant Design 5.x Style"
        description="Fine-grained SolidJS 2.0 component library."
      />
    </Card>
  </div>
);
}`,
      render: () => (
        <div style={{ "max-width": "320px" }}>
          <Card
            hoverable
            cover={
              <div
                style={{
                  height: "128px",
                  background: "linear-gradient(135deg, #1677ff 0%, #69b1ff 50%, #722ed1 100%)",
                  display: "flex",
                  "align-items": "center",
                  "justify-content": "center",
                  color: "#fff",
                  "font-size": "20px",
                  "font-weight": 700,
                  "letter-spacing": "0.06em",
                }}
              >
                sui DESIGN
              </div>
            }
            actions={[
              <span onClick={() => message.info(t("已点击设置", "Settings"))}>
                {t("设置", "Settings")}
              </span>,
              <span onClick={() => message.info(t("已点击编辑", "Edit"))}>
                {t("编辑", "Edit")}
              </span>,
              <span onClick={() => message.success(t("已分享", "Shared"))}>
                {t("分享", "Share")}
              </span>,
            ]}
          >
            <Card.Meta
              avatar={<Avatar src={SAMPLE_AVATAR_SVG} alt="Author" />}
              title="Ant Design 5.x Style"
              description={t(
                "SolidJS 2.0 驱动的高性能组件库。",
                "Fine-grained SolidJS 2.0 component library."
              )}
            />
          </Card>
        </div>
      ),
    },
    {
      id: "loading",
      title: { zh: "预加载骨架屏", en: "Loading Skeleton" },
      description: {
        zh: "切换 loading 属性呈现平滑 shimmer 骨架占位。",
        en: "Toggle loading to display a shimmer skeleton placeholder.",
      },
      code: `import { createSignal } from "solid-js";
import { Avatar, Button, Card, Flex } from "@s-design/sui";
import { SparklesIcon } from "@icons";

export function CardLoadingDemo() {
const [loading, setLoading] = createSignal(true);

return (
  <Flex vertical gap="middle">
    <div>
      <Button size="small" onClick={() => setLoading((v) => !v)}>
        {loading() ? "Show Content" : "Toggle Loading"}
      </Button>
    </div>
    <Card loading={loading()} title="Service Metrics">
      <Card.Meta
        avatar={<Avatar icon={<SparklesIcon size={16} />} />}
        title="Cluster Healthy"
        description="P99 latency 18ms · 99.98% uptime"
      />
    </Card>
  </Flex>
);
}`,
      render: () => {
        const [loading, setLoading] = createSignal(true);
        return (
          <Flex vertical gap="middle">
            <div>
              <Button size="small" onClick={() => setLoading((v) => !v)}>
                {loading() ? t("显示内容", "Show Content") : t("切换加载态", "Toggle Loading")}
              </Button>
            </div>
            <Card loading={loading()} title={t("服务监控摘要", "Service Metrics")}>
              <Card.Meta
                avatar={<Avatar icon={<SparklesIcon size={16} />} />}
                title={t("集群运行正常", "Cluster Healthy")}
                description={t("P99 延迟 18ms · 可用性 99.98%", "P99 latency 18ms · 99.98% uptime")}
              />
            </Card>
          </Flex>
        );
      },
    },
    {
      id: "grid-card",
      title: { zh: "Card.Grid 网格卡片", en: "Card.Grid" },
      description: {
        zh: "无双重边框的无缝三列网格布局。",
        en: "Seamless 3-column grid using inset shadow hairlines.",
      },
      code: `import { Card } from "@s-design/sui";

export function CardGridDemo() {
return (
  <Card title="Module Grid">
    <Card.Grid>Module 1</Card.Grid>
    <Card.Grid>Module 2</Card.Grid>
    <Card.Grid hoverable={false}>Static</Card.Grid>
    <Card.Grid>Module 4</Card.Grid>
    <Card.Grid>Module 5</Card.Grid>
    <Card.Grid>Module 6</Card.Grid>
  </Card>
);
}`,
      render: () => (
        <Card title={t("模块网格", "Module Grid")}>
          <Card.Grid>{t("模块 1", "Module 1")}</Card.Grid>
          <Card.Grid>{t("模块 2", "Module 2")}</Card.Grid>
          <Card.Grid hoverable={false}>{t("静态模块", "Static")}</Card.Grid>
          <Card.Grid>{t("模块 4", "Module 4")}</Card.Grid>
          <Card.Grid>{t("模块 5", "Module 5")}</Card.Grid>
          <Card.Grid>{t("模块 6", "Module 6")}</Card.Grid>
        </Card>
      ),
    },
    {
      id: "inner",
      title: { zh: "内嵌卡片", en: "Inner Card" },
      description: {
        zh: 'type="inner" 用于在父卡片内区分次级分组。',
        en: 'Nest type="inner" cards cleanly inside a parent card.',
      },
      code: `import { Card, Tag } from "@s-design/sui";

export function CardInnerDemo() {
return (
  <Card title="Outer Card">
    <Card type="inner" title="Inner Card A" extra={<Tag color="green">Active</Tag>}>
      Subtle fill header bar for secondary grouping.
    </Card>
    <div style={{ "margin-top": "16px" }}>
      <Card type="inner" title="Inner Card B">
        Clear visual hierarchy inside complex panels.
      </Card>
    </div>
  </Card>
);
}`,
      render: () => (
        <Card title={t("外部容器", "Outer Card")}>
          <Card
            type="inner"
            title={t("内部子卡片 A", "Inner Card A")}
            extra={<Tag color="green">Active</Tag>}
          >
            {t("内嵌灰底标题栏。", "Subtle fill header bar for secondary grouping.")}
          </Card>
          <div style={{ "margin-top": "16px" }}>
            <Card type="inner" title={t("内部子卡片 B", "Inner Card B")}>
              {t("层次清晰的信息区块。", "Clear visual hierarchy inside complex panels.")}
            </Card>
          </div>
        </Card>
      ),
    },
    {
      id: "border-less",
      title: { zh: "无边框", en: "No border" },
      description: {
        zh: "在灰色背景上使用无边框的卡片。",
        en: "A borderless card on a gray background.",
      },
      code: `import { Card } from "@s-design/sui";

export function CardBorderlessDemo() {
  return (
    <div style={{ padding: "24px", background: "var(--s-color-bg-layout)", "border-radius": "8px" }}>
      <Card title="Card title" variant="borderless" styles={{ root: { width: "300px" } }}>
        <p style={{ margin: 0 }}>Card content</p>
      </Card>
    </div>
  );
}`,
      render: () => (
        <div
          style={{
            padding: "24px",
            background: "var(--s-color-bg-layout)",
            "border-radius": "8px",
          }}
        >
          <Card
            title={t("卡片标题", "Card title")}
            variant="borderless"
            styles={{ root: { width: "300px" } }}
          >
            <p style={{ margin: 0 }}>{t("卡片内容", "Card content")}</p>
          </Card>
        </div>
      ),
    },
    {
      id: "simple",
      title: { zh: "简洁卡片", en: "Simple card" },
      description: {
        zh: "只包含内容区域。",
        en: "A simple card only containing a content area.",
      },
      code: `import { Card } from "@s-design/sui";

export function CardSimpleDemo() {
  return (
    <Card styles={{ root: { width: "300px" } }}>
      <p style={{ margin: 0 }}>Card content</p>
      <p style={{ margin: 0 }}>Card content</p>
    </Card>
  );
}`,
      render: () => (
        <Card styles={{ root: { width: "300px" } }}>
          <p style={{ margin: 0 }}>{t("卡片内容", "Card content")}</p>
          <p style={{ margin: 0 }}>{t("卡片内容", "Card content")}</p>
        </Card>
      ),
    },
    {
      id: "in-column",
      title: { zh: "栅格卡片", en: "Card in column" },
      description: {
        zh: "在系统概览页面常常和栅格进行配合。",
        en: "Cards usually cooperate with grid column layout in overview page.",
      },
      code: `import { Card, Flex } from "@s-design/sui";

export function CardInColumnDemo() {
  return (
    <Flex gap="middle" wrap>
      <Card title="Card 1" variant="borderless" styles={{ root: { flex: "1 1 180px" } }}>
        Content 1
      </Card>
      <Card title="Card 2" variant="borderless" styles={{ root: { flex: "1 1 180px" } }}>
        Content 2
      </Card>
      <Card title="Card 3" variant="borderless" styles={{ root: { flex: "1 1 180px" } }}>
        Content 3
      </Card>
    </Flex>
  );
}`,
      render: () => (
        <Flex gap="middle" wrap>
          <Card title="Card 1" variant="borderless" styles={{ root: { flex: "1 1 180px" } }}>
            {t("内容 1", "Content 1")}
          </Card>
          <Card title="Card 2" variant="borderless" styles={{ root: { flex: "1 1 180px" } }}>
            {t("内容 2", "Content 2")}
          </Card>
          <Card title="Card 3" variant="borderless" styles={{ root: { flex: "1 1 180px" } }}>
            {t("内容 3", "Content 3")}
          </Card>
        </Flex>
      ),
    },
    {
      id: "meta",
      title: { zh: "支持更多内容配置", en: "Support more content configuration" },
      description: {
        zh: "一种支持封面、头像、标题和描述信息的卡片。",
        en: "A Card that supports cover, avatar, title and description.",
      },
      code: `import { Avatar, Card } from "@s-design/sui";

export function CardMetaDemo() {
  return (
    <Card styles={{ root: { width: "300px" } }}>
      <Card.Meta
        avatar={<Avatar>U</Avatar>}
        title="Card title"
        description="This is the description"
      />
    </Card>
  );
}`,
      render: () => (
        <Card styles={{ root: { width: "300px" } }}>
          <Card.Meta
            avatar={<Avatar src={SAMPLE_AVATAR_SVG} alt="avatar" />}
            title={t("卡片标题", "Card title")}
            description={t("这是描述信息", "This is the description")}
          />
        </Card>
      ),
    },
    {
      id: "style-class",
      title: { zh: "自定义语义结构的样式和类", en: "Custom semantic styles & classes" },
      description: {
        zh: "通过 classes 与 styles 对象或函数定制 header、body、title、extra 等插槽。",
        en: "Customize header, body, title, and extra semantic slots via classes/styles.",
      },
      code: `import { Card } from "@s-design/sui";

export function CardStyleClassDemo() {
  return (
    <Card
      title="Semantic Card"
      extra="Extra"
      styles={({ props }) => ({
        root: { "border-color": props.variant === "outlined" ? "var(--s-primary)" : undefined },
        header: { background: "var(--s-color-fill-alter)" },
        title: { color: "var(--s-primary)" },
      })}
    >
      Semantic body content
    </Card>
  );
}`,
      render: () => (
        <Card
          title={t("语义化卡片", "Semantic Card")}
          extra="Extra"
          styles={({ props }) => ({
            root: {
              "border-color": props.variant === "outlined" ? "var(--s-primary)" : undefined,
            },
            header: { background: "var(--s-color-fill-alter)" },
            title: { color: "var(--s-primary)" },
          })}
        >
          {t("语义化内容区域", "Semantic body content")}
        </Card>
      ),
    },
    {
      id: "tabs",
      title: { zh: "带页签卡片", en: "With Tabs" },
      description: {
        zh: "支持 tabList、activeTabKey 及 tabBarExtraContent。",
        en: "Interactive tabbed card header with extra action node.",
      },
      code: `import { createSignal } from "solid-js";
import { Button, Card, Tag } from "@s-design/sui";

export function CardTabsDemo() {
const [tab, setTab] = createSignal("overview");

return (
  <Card
    title="Workspace Overview"
    extra={<Tag color="primary">v0.1.0</Tag>}
    tabList={[
      { key: "overview", label: "Overview" },
      { key: "members", label: "Members" },
      { key: "billing", label: "Billing", disabled: true },
    ]}
    activeTabKey={tab()}
    onTabChange={setTab}
    tabBarExtraContent={
      <Button size="small" type="link">
        Export
      </Button>
    }
  >
    {tab() === "overview"
      ? "23 core Ant Design 5 styled components."
      : "Core maintainers: 4 active contributors."}
  </Card>
);
}`,
      render: () => {
        const [tab, setTab] = createSignal("overview");
        return (
          <Card
            title={t("工作区概览", "Workspace Overview")}
            extra={<Tag color="primary">v0.1.0</Tag>}
            tabList={[
              { key: "overview", label: t("概览", "Overview") },
              { key: "members", label: t("成员", "Members") },
              { key: "billing", label: t("账单 (禁用)", "Billing"), disabled: true },
            ]}
            activeTabKey={tab()}
            onTabChange={setTab}
            tabBarExtraContent={
              <Button size="small" type="link">
                {t("导出", "Export")}
              </Button>
            }
          >
            {tab() === "overview"
              ? t(
                  "当前组件库包含 23 个核心 Ant Design 5 风格组件。",
                  "23 core Ant Design 5 styled components."
                )
              : t("核心维护团队：4 位活跃贡献者。", "Core maintainers: 4 active contributors.")}
          </Card>
        );
      },
    },
    {
      id: "component-token",
      title: { zh: "组件 Token", en: "Component Token" },
      description: {
        zh: "通过 ConfigProvider 的组件级样式配置统一覆盖 Card 的头部背景、内边距、标题字号、高度及操作栏背景。",
        en: "Customize Card header background, paddings, font size, height, and actions bar via ConfigProvider.",
      },
      code: `import { Card, ConfigProvider, Space } from "@s-design/sui";
import { EditIcon, EllipsisIcon } from "@icons";

const SettingSvg = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
    <circle cx="12" cy="12" r="3" />
    <path d="M12 2v3m0 14v3M2 12h3m14 0h3" />
  </svg>
);

const tabList = [
  { key: "tab1", label: "tab1" },
  { key: "tab2", label: "tab2" },
];

export function CardComponentTokenDemo() {
  return (
    <ConfigProvider
      card={{
        styles: {
          header: { background: "#e6f4ff", padding: "0 18px", "min-height": "60px" },
          title: { "font-size": "20px" },
          extra: { color: "rgba(0, 0, 0, 0.25)" },
          body: { padding: "26px" },
          actions: { background: "#e6f4ff" },
        },
      }}
    >
      <Space direction="vertical" size="middle" style={{ width: "100%" }}>
        <Card
          title="Card title"
          extra="More"
          tabList={tabList}
          actions={[
            <SettingSvg />,
            <EditIcon size={15} />,
            <EllipsisIcon size={15} />,
          ]}
        >
          <p>Card content</p>
          <p>Card content</p>
          <p>Card content</p>
        </Card>
        <Card size="small" title="Small size card" extra={<a href="#">More</a>} style={{ width: "300px" }}>
          <p>Card content</p>
          <p>Card content</p>
          <p>Card content</p>
        </Card>
      </Space>
    </ConfigProvider>
  );
}`,
      render: () => {
        const tabList = [
          { key: "tab1", label: "tab1" },
          { key: "tab2", label: "tab2" },
        ];
        return (
          <ConfigProvider
            card={{
              styles: {
                header: { background: "#e6f4ff", padding: "0 18px", "min-height": "60px" },
                title: { "font-size": "20px" },
                extra: { color: "rgba(0, 0, 0, 0.25)" },
                body: { padding: "26px" },
                actions: { background: "#e6f4ff" },
              },
            }}
          >
            <Space direction="vertical" size="middle" style={{ width: "100%" }}>
              <Card
                title="Card title"
                extra="More"
                tabList={tabList}
                actions={[<SettingSvg />, <EditIcon size={15} />, <EllipsisIcon size={15} />]}
              >
                <p>Card content</p>
                <p>Card content</p>
                <p>Card content</p>
              </Card>
              <Card
                size="small"
                title="Small size card"
                extra={
                  <a href="#card-token" onClick={(e) => e.preventDefault()}>
                    More
                  </a>
                }
                styles={{ root: { width: "300px" } }}
              >
                <p>Card content</p>
                <p>Card content</p>
                <p>Card content</p>
              </Card>
            </Space>
          </ConfigProvider>
        );
      },
    },
  ],
  props: [
    { name: "title", description: { zh: "卡片标题", en: "Card title" }, type: "JSX.Element" },
    {
      name: "extra",
      description: {
        zh: "卡片右上角的操作区域",
        en: "Content rendered in the top-right corner",
      },
      type: "JSX.Element",
    },
    {
      name: "cover",
      description: { zh: "卡片封面", en: "Card cover media" },
      type: "JSX.Element",
    },
    {
      name: "actions",
      description: {
        zh: "卡片操作组，位置在卡片底部",
        en: "Action list rendered in the card footer",
      },
      type: "JSX.Element[]",
    },
    {
      name: "size",
      description: { zh: "卡片尺寸", en: "Card size density" },
      type: "'default' | 'small'",
      default: "'default'",
    },
    {
      name: "variant",
      description: { zh: "卡片形态变体", en: "Card border variant" },
      type: "'outlined' | 'borderless'",
      default: "'outlined'",
    },
    {
      name: "bordered",
      description: {
        zh: "是否显示边框（传入 false 等价于 variant='borderless'）",
        en: "Show border (false overrides variant to 'borderless')",
      },
      type: "boolean",
      default: "true",
    },
    {
      name: "type",
      description: { zh: "卡片类型，可设置为 inner 内嵌卡片", en: "Card type (inner nesting)" },
      type: "'inner'",
    },
    {
      name: "hoverable",
      description: { zh: "鼠标移过时可浮起阴影", en: "Lift card shadow on hover" },
      type: "boolean",
      default: "false",
    },
    {
      name: "loading",
      description: {
        zh: "当卡片内容还在加载中时，显示骨架占位",
        en: "Show shimmer skeleton lines while loading",
      },
      type: "boolean",
      default: "false",
    },
    {
      name: "tabList",
      description: { zh: "页签标题列表", en: "List of tab items in the header" },
      type: "CardTabListType[]",
    },
    {
      name: "activeTabKey",
      description: { zh: "当前激活页签的 key（受控）", en: "Controlled active tab key" },
      type: "string",
    },
    {
      name: "defaultActiveTabKey",
      description: {
        zh: "初始化选中页签的 key（默认取第一项）",
        en: "Initial active tab key (defaults to first tab)",
      },
      type: "string",
    },
    {
      name: "tabBarExtraContent",
      description: { zh: "tab bar 上额外的元素", en: "Extra element in the tab bar" },
      type: "JSX.Element",
    },
    {
      name: "onTabChange",
      description: { zh: "页签切换的回调", en: "Callback fired when active tab changes" },
      type: "(key: string) => void",
    },
    {
      name: "classes",
      description: { zh: "语义化插槽类名映射", en: "Semantic class names map" },
      type: "SemanticClassNames<CardSlots>",
    },
    {
      name: "styles",
      description: { zh: "语义化插槽样式映射", en: "Semantic inline styles map" },
      type: "SemanticStyles<CardSlots>",
    },
  ],
  extraTables: [
    {
      id: "card-meta-props",
      title: { zh: "Card.Meta API", en: "Card.Meta API" },
      description: {
        zh: "用于承载头像、标题与描述。语义插槽：root | avatar | detail | title | description。",
        en: "Metadata row for avatar, title, and description. Semantic slots: root | avatar | detail | title | description.",
      },
      props: [
        {
          name: "avatar",
          description: { zh: "头像/图标", en: "Avatar or icon element" },
          type: "JSX.Element",
        },
        {
          name: "title",
          description: { zh: "标题内容", en: "Title content" },
          type: "JSX.Element",
        },
        {
          name: "description",
          description: { zh: "描述内容", en: "Description content" },
          type: "JSX.Element",
        },
        {
          name: "classes",
          description: { zh: "语义化插槽类名映射", en: "Semantic class names map" },
          type: "SemanticClassNames<'root' | 'avatar' | 'detail' | 'title' | 'description'>",
        },
        {
          name: "styles",
          description: { zh: "语义化插槽样式映射", en: "Semantic inline styles map" },
          type: "SemanticStyles<'root' | 'avatar' | 'detail' | 'title' | 'description'>",
        },
      ],
    },
    {
      id: "card-grid-props",
      title: { zh: "Card.Grid API", en: "Card.Grid API" },
      description: {
        zh: "无缝三列网格单元格。语义插槽：root。",
        en: "Seamless 3-column grid cell. Semantic slot: root.",
      },
      props: [
        {
          name: "hoverable",
          description: { zh: "鼠标移过时可浮起阴影", en: "Lift cell shadow on hover" },
          type: "boolean",
          default: "true",
        },
        {
          name: "classes",
          description: { zh: "语义化插槽类名映射", en: "Semantic class names map" },
          type: "SemanticClassNames<'root'>",
        },
        {
          name: "styles",
          description: { zh: "语义化插槽样式映射", en: "Semantic inline styles map" },
          type: "SemanticStyles<'root'>",
        },
      ],
    },
    {
      id: "card-tab-list-type",
      title: { zh: "CardTabListType", en: "CardTabListType" },
      props: [
        {
          name: "key",
          description: { zh: "页签唯一标识", en: "Unique tab key" },
          type: "string",
        },
        {
          name: "label",
          description: { zh: "页签显示文本或节点", en: "Tab label element" },
          type: "JSX.Element",
        },
        {
          name: "disabled",
          description: { zh: "是否禁用该页签", en: "Whether this tab is disabled" },
          type: "boolean",
          default: "false",
        },
      ],
    },
  ],
  semanticSlots: [
    {
      slot: "root",
      description: { zh: "卡片根容器 (.s-card)", en: "Root container (.s-card)" },
    },
    {
      slot: "header",
      description: { zh: "头部区域 (.s-card-head)", en: "Header section (.s-card-head)" },
    },
    {
      slot: "title",
      description: {
        zh: "标题节点 (.s-card-head-title)",
        en: "Title element (.s-card-head-title)",
      },
    },
    {
      slot: "extra",
      description: {
        zh: "右上角操作区 (.s-card-extra)",
        en: "Extra action wrapper (.s-card-extra)",
      },
    },
    {
      slot: "cover",
      description: { zh: "封面容器 (.s-card-cover)", en: "Cover wrapper (.s-card-cover)" },
    },
    {
      slot: "body",
      description: { zh: "正文容器 (.s-card-body)", en: "Body content area (.s-card-body)" },
    },
    {
      slot: "actions",
      description: {
        zh: "底部操作栏 (.s-card-actions)",
        en: "Footer actions list (.s-card-actions)",
      },
    },
    {
      slot: "tabs",
      description: { zh: "页签导航条 (.s-card-tabs)", en: "Tab bar wrapper (.s-card-tabs)" },
    },
  ],
  designTokens: [
    {
      name: "--s-color-bg-container",
      description: { zh: "卡片与底部操作栏背景色", en: "Card and footer actions background" },
      type: "color",
      default: "#ffffff / #141414 (dark)",
    },
    {
      name: "--s-color-border-secondary",
      description: { zh: "卡片边框与分割线颜色", en: "Card border and hairline divider color" },
      type: "color",
      default: "#f0f0f0 / #303030 (dark)",
    },
    {
      name: "--s-color-fill-alter",
      description: { zh: "inner 内嵌卡片头部背景色", en: "Inner card header background" },
      type: "color",
      default: "rgba(0, 0, 0, 0.02) / rgba(255, 255, 255, 0.04) (dark)",
    },
    {
      name: "--s-radius-lg",
      description: { zh: "卡片圆角", en: "Card border radius" },
      type: "px",
      default: "8px",
    },
    {
      name: "--s-font-size-lg",
      description: { zh: "卡片标题与 Meta 标题字号", en: "Card and Meta title font size" },
      type: "px",
      default: "16px",
    },
    {
      name: "--s-primary",
      description: {
        zh: "激活页签与操作栏悬停色",
        en: "Active tab and footer action hover color",
      },
      type: "color",
      default: "#1677ff / #1668dc (dark)",
    },
    {
      name: "--s-shadow-sm",
      description: { zh: "hoverable 悬停阴影", en: "Hover elevation shadow" },
      type: "shadow",
      default:
        "0 1px 2px 0 rgba(0, 0, 0, 0.03), 0 1px 6px -1px rgba(0, 0, 0, 0.02), 0 2px 4px 0 rgba(0, 0, 0, 0.02)",
    },
    {
      name: "--s-color-fill-tertiary",
      description: { zh: "loading 骨架渐变底色", en: "Loading skeleton base fill color" },
      type: "color",
      default: "rgba(0, 0, 0, 0.04) / rgba(255, 255, 255, 0.08) (dark)",
    },
  ],
  faq: [
    {
      question: {
        zh: "Card.Grid 为何不会出现双重边框？",
        en: "Why don't adjacent Card.Grid cells show double borders?",
      },
      answer: {
        zh: "Card.Grid 采用 inset box-shadow 描边，并在父容器包含 .s-card-grid 时自动移除 body 内边距与外侧 1px 偏移。",
        en: "Card.Grid draws hairlines with inset box-shadow, while the parent card body removes padding and applies a -1px offset when containing grids.",
      },
    },
  ],
};
