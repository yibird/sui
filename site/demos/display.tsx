import { createSignal } from "solid-js";
import {
  Avatar,
  Badge,
  Button,
  Card,
  Collapse,
  Descriptions,
  Empty,
  Flex,
  message,
  Segmented,
  Space,
  Tag,
} from "@sui";
import { BellIcon, SparklesIcon, UserIcon } from "_utils/icons";
import { t } from "../state";
import type { ComponentDoc } from "./types";

export const displayDocs: ComponentDoc[] = [
  {
    name: "Avatar",
    slug: "avatar",
    category: "display",
    title: { zh: "头像", en: "Avatar" },
    description: {
      zh: "用来代表用户或事物，支持图片、图标、字符自适应缩放以及 Avatar.Group 叠层分组。",
      en: "Represents users or objects with image, icon, auto-scaling text, and overlapping Avatar.Group.",
    },
    demos: [
      {
        id: "basic-group",
        title: { zh: "尺寸、形状与头像组", en: "Sizes, Shapes & Group" },
        description: { zh: "支持 circle/square 形状、响应式尺寸和 max 折叠数。", en: "Supports circle/square shapes and max count overflow." },
        code: `<Space>
  <Avatar>SU</Avatar>
  <Avatar shape="square" icon={<UserIcon size={18} />} />
  <Avatar.Group max={{ count: 3 }}>
    <Avatar>A</Avatar><Avatar>B</Avatar><Avatar>C</Avatar><Avatar>D</Avatar><Avatar>E</Avatar>
  </Avatar.Group>
</Space>`,
        render: () => (
          <Flex gap="large" align="center" wrap>
            <Avatar size="small">S</Avatar>
            <Avatar>AL</Avatar>
            <Avatar size="large" shape="square" icon={<UserIcon size={20} />} />
            <Avatar
              size={44}
              styles={{ root: { background: "var(--sui-primary)", color: "var(--sui-primary-fg)" } }}
            >
              sui
            </Avatar>
            <Avatar.Group max={{ count: 3 }}>
              <Avatar styles={{ root: { background: "#2563eb", color: "#fff" } }}>A</Avatar>
              <Avatar styles={{ root: { background: "#7c3aed", color: "#fff" } }}>B</Avatar>
              <Avatar styles={{ root: { background: "#e11d48", color: "#fff" } }}>C</Avatar>
              <Avatar>D</Avatar>
              <Avatar>E</Avatar>
            </Avatar.Group>
          </Flex>
        ),
      },
    ],
    props: [
      { name: "src / srcSet", description: { zh: "图片地址", en: "Image URL" }, type: "string" },
      { name: "size", description: { zh: "尺寸或断点对象", en: "Size preset, px, or responsive map" }, type: "number | 'small' | 'default' | 'large' | BreakpointMap", default: "'default'" },
      { name: "shape", description: { zh: "形状", en: "Shape" }, type: "'circle' | 'square'", default: "'circle'" },
      { name: "icon", description: { zh: "图标", en: "Icon element" }, type: "JSX.Element" },
      { name: "gap", description: { zh: "文本距边缘最小间距", en: "Text horizontal padding" }, type: "number", default: "4" },
      { name: "Group.max", description: { zh: "最大显示数量配置", en: "Max overflow config" }, type: "{ count?: number; style?: CSSProperties; class?: string }" },
    ],
    semanticSlots: [
      { slot: "root", description: { zh: "头像根容器", en: "Avatar root" } },
      { slot: "image", description: { zh: "img 图片节点", en: "Image element" } },
      { slot: "string", description: { zh: "文本节点", en: "Auto-scaled text span" } },
      { slot: "icon", description: { zh: "图标容器", en: "Icon wrapper" } },
    ],
  },
  {
    name: "Badge",
    slug: "badge",
    category: "display",
    title: { zh: "徽标数", en: "Badge" },
    description: {
      zh: "图标右上角的圆形徽标数字、红点、状态点与 Ribbon 丝带角标。",
      en: "Numeric counters, status dots, and Ribbon corner badges.",
    },
    demos: [
      {
        id: "variants",
        title: { zh: "计数、状态点与丝带", en: "Count, Status & Ribbon" },
        description: { zh: "支持 overflowCount 封顶与 processing 呼吸动效。", en: "Supports overflowCount capping and animated processing dots." },
        code: `<Badge count={128} overflowCount={99}><Button>Inbox</Button></Badge>
<Badge dot><BellIcon size={18} /></Badge>
<Badge status="processing" text="Running" />`,
        render: () => (
          <Flex vertical gap="large">
            <Space size="large" wrap>
              <Badge count={5}>
                <Button>{t("消息", "Inbox")}</Button>
              </Badge>
              <Badge count={128} overflowCount={99}>
                <Button>{t("待办", "Tasks")}</Button>
              </Badge>
              <Badge dot>
                <Button shape="circle" icon={<BellIcon size={16} />} aria-label="Notifications" />
              </Badge>
            </Space>
            <Space size="large" wrap>
              <Badge status="success" text={t("运行正常", "Healthy")} />
              <Badge status="processing" text={t("构建中", "Building")} />
              <Badge status="warning" text={t("警告", "Warning")} />
              <Badge status="error" text={t("异常", "Error")} />
              <Badge status="default" text={t("离线", "Offline")} />
            </Space>
            <Badge.Ribbon text={t("新版本", "New")}>
              <Card size="small" title={t("徽标丝带卡片", "Ribbon Card")}>
                {t("通过 Badge.Ribbon 突出展示卡片角标。", "Highlight cards with Badge.Ribbon.")}
              </Card>
            </Badge.Ribbon>
          </Flex>
        ),
      },
    ],
    props: [
      { name: "count", description: { zh: "展示的数字或节点", en: "Badge count or node" }, type: "JSX.Element" },
      { name: "overflowCount", description: { zh: "封顶数值", en: "Max count display" }, type: "number", default: "99" },
      { name: "showZero", description: { zh: "为 0 时是否显示", en: "Show when count is 0" }, type: "boolean", default: "false" },
      { name: "dot", description: { zh: "仅显示红点", en: "Display dot only" }, type: "boolean", default: "false" },
      { name: "status", description: { zh: "状态点类型", en: "Status dot variant" }, type: "'success' | 'processing' | 'default' | 'error' | 'warning'" },
      { name: "text", description: { zh: "状态文本", en: "Status label text" }, type: "JSX.Element" },
    ],
    semanticSlots: [
      { slot: "root", description: { zh: "包裹容器", en: "Root wrapper" } },
      { slot: "indicator", description: { zh: "角标/圆点节点", en: "Counter or dot indicator" } },
      { slot: "text", description: { zh: "状态文案", en: "Status text node" } },
    ],
  },
  {
    name: "Card",
    slug: "card",
    category: "display",
    title: { zh: "卡片", en: "Card" },
    description: {
      zh: "Ant Design 5.x 风格通用信息容器，支持带分割线标题、操作栏、页签、骨架加载态与 Meta 子组件。",
      en: "Ant Design 5.x styled container with bordered header, extra, tabs, loading skeleton, actions, and Meta.",
    },
    demos: [
      {
        id: "tabs-meta",
        title: { zh: "页签与操作栏", en: "Tabs, Meta & Actions" },
        description: { zh: "支持 tabList 切换、loading 骨架屏与 Card.Meta。", en: "Supports tabList switching, loading skeleton, and Card.Meta." },
        code: `<Card
  title="Project Overview"
  tabList={[{ key: 'overview', label: 'Overview' }, { key: 'settings', label: 'Settings' }]}
  extra={<Button size="small" type="link">View</Button>}
>
  ...
</Card>`,
        render: () => {
          const [tab, setTab] = createSignal("overview");
          const [loading, setLoading] = createSignal(false);
          return (
            <Flex vertical gap="middle">
              <Space>
                <Button size="small" onClick={() => setLoading((v) => !v)}>
                  {loading() ? t("显示内容", "Show Content") : t("切换加载态", "Toggle Loading")}
                </Button>
              </Space>
              <Card
                title={t("工作区概览", "Workspace Overview")}
                extra={<Tag color="primary">v0.1.0</Tag>}
                loading={loading()}
                tabList={[
                  { key: "overview", label: t("概览", "Overview") },
                  { key: "members", label: t("成员", "Members") },
                ]}
                activeTabKey={tab()}
                onTabChange={setTab}
                actions={[
                  <span onClick={() => message.info(t("已打开配置", "Settings opened"))}>{t("配置", "Settings")}</span>,
                  <span onClick={() => message.success(t("已导出", "Exported"))}>{t("导出", "Export")}</span>,
                ]}
              >
                <Card.Meta
                  avatar={<Avatar icon={<SparklesIcon size={16} />} />}
                  title={tab() === "overview" ? t("sui 组件库", "sui Component Library") : t("核心维护团队", "Core Maintainers")}
                  description={
                    tab() === "overview"
                      ? t("基于 SolidJS 2.0 + Less + CSS 变量构建。", "Built on SolidJS 2.0, Less, and CSS variables.")
                      : t("当前有 4 位活跃贡献者。", "4 active contributors this cycle.")
                  }
                />
              </Card>
            </Flex>
          );
        },
      },
    ],
    props: [
      { name: "title / extra", description: { zh: "标题与右上角操作区", en: "Header title and extra" }, type: "JSX.Element" },
      { name: "cover / actions", description: { zh: "封面与底部操作列表", en: "Cover node and action list" }, type: "JSX.Element / JSX.Element[]" },
      { name: "size", description: { zh: "尺寸", en: "Size" }, type: "'default' | 'small'", default: "'default'" },
      { name: "variant", description: { zh: "卡片风格", en: "Border variant" }, type: "'outlined' | 'borderless'", default: "'outlined'" },
      { name: "hoverable", description: { zh: "悬浮抬升阴影", en: "Lift shadow on hover" }, type: "boolean", default: "false" },
      { name: "loading", description: { zh: "骨架加载状态", en: "Skeleton loading state" }, type: "boolean", default: "false" },
      { name: "tabList / activeTabKey", description: { zh: "页签列表与当前项", en: "Tabs and controlled key" }, type: "CardTabListType[] / string" },
    ],
    semanticSlots: [
      { slot: "root", description: { zh: "卡片根容器", en: "Root container" } },
      { slot: "header", description: { zh: "头部区域", en: "Header section" } },
      { slot: "title", description: { zh: "标题节点", en: "Title element" } },
      { slot: "extra", description: { zh: "右上角操作区", en: "Extra action wrapper" } },
      { slot: "cover", description: { zh: "封面容器", en: "Cover wrapper" } },
      { slot: "body", description: { zh: "正文容器", en: "Body content area" } },
      { slot: "actions", description: { zh: "底部操作栏", en: "Footer actions list" } },
      { slot: "tabs", description: { zh: "页签导航条", en: "Tab bar wrapper" } },
    ],
  },
  {
    name: "Collapse",
    slug: "collapse",
    category: "display",
    title: { zh: "折叠面板", en: "Collapse" },
    description: {
      zh: "采用 CSS Grid 固有高度过渡动画，支持手风琴、幽灵模式与禁用态。",
      en: "Smooth CSS grid intrinsic height transition with accordion, ghost, and icon placement modes.",
    },
    demos: [
      {
        id: "accordion",
        title: { zh: "基础与手风琴模式", en: "Basic & Accordion" },
        description: { zh: "原生平滑展开收起，尊重 prefers-reduced-motion。", en: "Smooth height transition respecting reduced motion." },
        code: `<Collapse accordion defaultActiveKey="1" items={[...]} />`,
        render: () => (
          <Collapse
            accordion
            defaultActiveKey="1"
            items={[
              {
                key: "1",
                label: t("sui 与 headless UI 有什么区别？", "How does sui differ from headless UI?"),
                extra: <Tag>FAQ</Tag>,
                children: t(
                  "sui 采用 Ant Design 5.x 的视觉规范、色彩算法与组件行为，同时内置语义化 classes/styles 与 SolidJS 2.0 细粒度响应式。",
                  "sui follows Ant Design 5.x visuals, color algorithms, and behaviors, powered by SolidJS 2.0 fine-grained reactivity and semantic slots."
                ),
              },
              {
                key: "2",
                label: t("如何自定义主题色与圆角？", "How do I customize primary color and radius?"),
                children: t(
                  "通过 ConfigProvider 传入 theme.token.colorPrimary 与 borderRadius，自动生成对比文字色与衍生 CSS 变量。",
                  "Pass theme.token.colorPrimary and borderRadius to ConfigProvider for automatic CSS variable generation."
                ),
              },
              {
                key: "3",
                label: t("是否支持按需加载？", "Is tree-shaking / on-demand loading supported?"),
                children: t(
                  "支持！每个组件都拥有独立 ESM 入口与独立拆分的 Less/CSS 样式文件。",
                  "Yes! Every component ships its own ESM entry and code-split stylesheet."
                ),
              },
            ]}
          />
        ),
      },
    ],
    props: [
      { name: "items", description: { zh: "面板配置项", en: "Collapse items array" }, type: "CollapseItemType[]" },
      { name: "activeKey / defaultActiveKey", description: { zh: "当前/默认展开的 key", en: "Active panel key(s)" }, type: "string | string[]" },
      { name: "accordion", description: { zh: "手风琴模式（每次仅展开一项）", en: "Accordion mode" }, type: "boolean", default: "false" },
      { name: "bordered", description: { zh: "是否显示边框", en: "Show outer border" }, type: "boolean", default: "true" },
      { name: "ghost", description: { zh: "透明幽灵风格", en: "Ghost minimal style" }, type: "boolean", default: "false" },
      { name: "expandIconPosition", description: { zh: "箭头位置", en: "Chevron position" }, type: "'start' | 'end'", default: "'start'" },
    ],
    semanticSlots: [
      { slot: "root", description: { zh: "根容器", en: "Root wrapper" } },
      { slot: "item", description: { zh: "单个面板容器", en: "Panel item wrapper" } },
      { slot: "header", description: { zh: "标题触发按钮", en: "Header trigger button" } },
      { slot: "title", description: { zh: "标题文案", en: "Title span" } },
      { slot: "icon", description: { zh: "展开箭头", en: "Chevron icon wrapper" } },
      { slot: "extra", description: { zh: "右侧扩展区", en: "Extra slot" } },
      { slot: "body", description: { zh: "展开内容区域", en: "Expanded panel body" } },
    ],
  },
  {
    name: "Descriptions",
    slug: "descriptions",
    category: "display",
    title: { zh: "描述列表", en: "Descriptions" },
    description: {
      zh: "成组展示只读字段信息，支持边框表格风格、响应式列数与 span='filled' 自动补满。",
      en: "Displays read-only key-value pairs with bordered mode, responsive columns, and span='filled'.",
    },
    demos: [
      {
        id: "bordered",
        title: { zh: "带边框描述列表", en: "Bordered Descriptions" },
        description: { zh: "适用于详情页字段展示。", en: "Ideal for detail and settings summaries." },
        code: `<Descriptions title="Service Info" bordered column={2} items={[...]} />`,
        render: () => (
          <Descriptions
            title={t("服务实例信息", "Service Instance")}
            extra={<Button size="small">{t("编辑", "Edit")}</Button>}
            bordered
            column={2}
            items={[
              { key: "name", label: t("名称", "Name"), children: "sui-docs-prod" },
              { key: "status", label: t("状态", "Status"), children: <Badge status="success" text={t("运行中", "Running")} /> },
              { key: "stack", label: t("技术栈", "Stack"), children: "SolidJS 2.0 + Vite 8 + Less" },
              { key: "region", label: t("区域", "Region"), children: "ap-east-1" },
              { key: "notes", label: t("备注", "Notes"), span: "filled", children: t("自动生成对比前景色的 CSS 变量主题系统。", "Automatic WCAG contrast token system powered by CSS variables.") },
            ]}
          />
        ),
      },
    ],
    props: [
      { name: "title / extra", description: { zh: "标题与操作区", en: "Title and extra" }, type: "JSX.Element" },
      { name: "items", description: { zh: "描述项数组", en: "Description items" }, type: "DescriptionsItemType[]" },
      { name: "bordered", description: { zh: "边框表格模式", en: "Bordered table layout" }, type: "boolean", default: "false" },
      { name: "column", description: { zh: "每行列数或断点对象", en: "Columns per row" }, type: "number | BreakpointMap", default: "3" },
      { name: "layout", description: { zh: "水平/垂直布局", en: "Horizontal or vertical" }, type: "'horizontal' | 'vertical'", default: "'horizontal'" },
      { name: "size", description: { zh: "尺寸", en: "Size" }, type: "'default' | 'middle' | 'small'", default: "'default'" },
    ],
    semanticSlots: [
      { slot: "root", description: { zh: "根容器", en: "Root wrapper" } },
      { slot: "header", description: { zh: "头部栏", en: "Header container" } },
      { slot: "title", description: { zh: "标题文本", en: "Title node" } },
      { slot: "extra", description: { zh: "右上角操作区", en: "Extra wrapper" } },
      { slot: "view", description: { zh: "表格外层容器", en: "Table viewport wrapper" } },
      { slot: "row", description: { zh: "表格行", en: "Table row" } },
      { slot: "label", description: { zh: "标签单元格", en: "Label cell" } },
      { slot: "content", description: { zh: "内容单元格", en: "Content cell" } },
    ],
  },
  {
    name: "Empty",
    slug: "empty",
    category: "display",
    title: { zh: "空状态", en: "Empty" },
    description: {
      zh: "空数据状态占位图，文案自动跟随 ConfigProvider 国际化切换。",
      en: "Empty-state placeholder with automatic i18n description via ConfigProvider.",
    },
    demos: [
      {
        id: "variants",
        title: { zh: "默认与简约插图", en: "Default & Simple" },
        description: { zh: "内置两套适应明暗主题的矢量插图。", en: "Two theme-aware SVG illustrations built in." },
        code: `<Empty />
<Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="Nothing here yet">
  <Button type="primary" size="small">Create Now</Button>
</Empty>`,
        render: () => (
          <Flex gap="large" justify="space-around" wrap>
            <Empty />
            <Empty image={Empty.PRESENTED_IMAGE_SIMPLE}>
              <Button type="primary" size="small">
                {t("立即创建", "Create Now")}
              </Button>
            </Empty>
          </Flex>
        ),
      },
    ],
    props: [
      { name: "image", description: { zh: "自定义图片或内置常量", en: "Image URL, JSX, or preset" }, type: "JSX.Element" },
      { name: "description", description: { zh: "描述文字（默认跟随语言包）", en: "Description (localized by default)" }, type: "JSX.Element | false | null" },
      { name: "children", description: { zh: "底部操作区", en: "Footer action children" }, type: "JSX.Element" },
    ],
    semanticSlots: [
      { slot: "root", description: { zh: "根容器", en: "Root wrapper" } },
      { slot: "image", description: { zh: "图片容器", en: "Illustration container" } },
      { slot: "description", description: { zh: "文案段落", en: "Description <p>" } },
      { slot: "footer", description: { zh: "底部操作区", en: "Footer actions wrapper" } },
    ],
  },
  {
    name: "Segmented",
    slug: "segmented",
    category: "display",
    title: { zh: "分段控制器", en: "Segmented" },
    description: {
      zh: "带滑动高亮滑块的分段选择器，基于 ResizeObserver 自适应尺寸，支持键盘方向键切换。",
      en: "Segmented control with animated sliding thumb via ResizeObserver and keyboard navigation.",
    },
    demos: [
      {
        id: "interactive",
        title: { zh: "滑动指示与尺寸", en: "Sliding Thumb & Sizes" },
        description: { zh: "点击或聚焦后按左右方向键切换选项。", en: "Click or focus and use Arrow keys." },
        code: `<Segmented options={['Daily', 'Weekly', 'Monthly', 'Yearly']} defaultValue="Weekly" />`,
        render: () => {
          const [val, setVal] = createSignal("weekly");
          return (
            <Flex vertical gap="middle">
              <Segmented
                value={val()}
                onChange={(v) => setVal(String(v))}
                options={[
                  { label: t("日", "Daily"), value: "daily" },
                  { label: t("周", "Weekly"), value: "weekly" },
                  { label: t("月", "Monthly"), value: "monthly" },
                  { label: t("年", "Yearly"), value: "yearly" },
                ]}
              />
              <Segmented
                shape="round"
                size="small"
                block
                defaultValue="design"
                options={[
                  { label: t("设计", "Design"), value: "design" },
                  { label: t("开发", "Build"), value: "build" },
                  { label: t("发布", "Ship"), value: "ship" },
                ]}
              />
            </Flex>
          );
        },
      },
    ],
    props: [
      { name: "options", description: { zh: "选项数组", en: "Options list" }, type: "SegmentedOption[]" },
      { name: "value / defaultValue", description: { zh: "受控/默认选中值", en: "Selected value" }, type: "string | number" },
      { name: "onChange", description: { zh: "切换回调", en: "Change handler" }, type: "(val) => void" },
      { name: "block", description: { zh: "撑满父容器宽度", en: "Full width" }, type: "boolean", default: "false" },
      { name: "vertical", description: { zh: "垂直方向", en: "Vertical orientation" }, type: "boolean", default: "false" },
      { name: "shape", description: { zh: "形状", en: "Shape" }, type: "'default' | 'round'", default: "'default'" },
    ],
    semanticSlots: [
      { slot: "root", description: { zh: "根容器", en: "Outer container" } },
      { slot: "group", description: { zh: "radiogroup 容器", en: "Radio group wrapper" } },
      { slot: "thumb", description: { zh: "滑动高亮背景", en: "Sliding indicator pill" } },
      { slot: "item", description: { zh: "选项按钮", en: "Option button" } },
      { slot: "icon", description: { zh: "选项图标", en: "Option icon" } },
      { slot: "label", description: { zh: "选项标签", en: "Option text" } },
    ],
  },
  {
    name: "Tag",
    slug: "tag",
    category: "display",
    title: { zh: "标签", en: "Tag" },
    description: {
      zh: "用于标记和分类的胶囊标签，支持 filled / outlined / solid 三种形态、自定义颜色及可选中 CheckableTag。",
      en: "Pill tags supporting filled, outlined, and solid variants, custom colors, closable tags, and CheckableTag.",
    },
    demos: [
      {
        id: "variants",
        title: { zh: "形态与可选择标签", en: "Variants & CheckableTag" },
        description: { zh: "点击 CheckableTag 切换选中态，点击关闭图标移除标签。", en: "Toggle CheckableTag or dismiss closable tags." },
        code: `<Tag color="primary">Primary</Tag>
<Tag color="success" variant="solid">Active</Tag>
<Tag closable>Closable</Tag>`,
        render: () => {
          const [checked, setChecked] = createSignal(true);
          return (
            <Flex vertical gap="middle">
              <Space wrap size="small">
                <Tag>default</Tag>
                <Tag color="processing">processing</Tag>
                <Tag color="success">success</Tag>
                <Tag color="warning">warning</Tag>
                <Tag color="error">error</Tag>
                <Tag color="magenta">magenta</Tag>
                <Tag color="red">red</Tag>
                <Tag color="volcano">volcano</Tag>
                <Tag color="orange">orange</Tag>
                <Tag color="gold">gold</Tag>
                <Tag color="lime">lime</Tag>
                <Tag color="green">green</Tag>
                <Tag color="cyan">cyan</Tag>
                <Tag color="blue">blue</Tag>
                <Tag color="geekblue">geekblue</Tag>
                <Tag color="purple">purple</Tag>
                <Tag color="#f50">#f50</Tag>
                <Tag color="#2db7f5">#2db7f5</Tag>
                <Tag color="#87d068">#87d068</Tag>
                <Tag color="#108ee9">#108ee9</Tag>
                <Tag closable onClose={() => message.info(t("标签已关闭", "Tag closed"))}>
                  {t("可关闭", "Closable")}
                </Tag>
              </Space>
              <Space size="small">
                <Tag.CheckableTag checked={checked()} onChange={setChecked}>
                  {t("SolidJS 2.0", "SolidJS 2.0")}
                </Tag.CheckableTag>
                <Tag.CheckableTag checked={!checked()} onChange={(c) => setChecked(!c)}>
                  {t("TypeScript 7", "TypeScript 7")}
                </Tag.CheckableTag>
              </Space>
            </Flex>
          );
        },
      },
    ],
    props: [
      { name: "color", description: { zh: "预设色或自定义 CSS 颜色", en: "Preset or custom color" }, type: "TagPresetColor | string", default: "'default'" },
      { name: "variant", description: { zh: "视觉形态", en: "Variant" }, type: "'outlined' | 'filled' | 'solid'", default: "'outlined'" },
      { name: "closable", description: { zh: "是否可关闭", en: "Closable button" }, type: "boolean", default: "false" },
      { name: "icon", description: { zh: "前置图标", en: "Leading icon" }, type: "JSX.Element" },
      { name: "bordered", description: { zh: "是否显示边框", en: "Show border" }, type: "boolean", default: "true" },
    ],
    semanticSlots: [
      { slot: "root", description: { zh: "标签根元素", en: "Tag root" } },
      { slot: "icon", description: { zh: "图标容器", en: "Icon wrapper" } },
      { slot: "content", description: { zh: "文字内容", en: "Label content" } },
      { slot: "close", description: { zh: "关闭按钮", en: "Close icon button" } },
    ],
  },
];
