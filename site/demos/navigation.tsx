import { createSignal } from "solid-js";
import { Breadcrumb, Button, Flex, Space, Steps } from "@sui";
import { t } from "../state";
import type { ComponentDoc } from "./types";

export const navigationDocs: ComponentDoc[] = [
  {
    name: "Breadcrumb",
    slug: "breadcrumb",
    category: "navigation",
    title: { zh: "面包屑", en: "Breadcrumb" },
    description: {
      zh: "显示当前页面在系统层级结构中的位置，并能向上返回。",
      en: "Displays the current page location within a navigational hierarchy.",
    },
    demos: [
      {
        id: "basic",
        title: { zh: "基础用法与自定义分隔符", en: "Basic & Custom Separator" },
        description: { zh: "默认使用 ChevronRight 箭头，也可自定义 separator。", en: "Uses ChevronRight by default or a custom separator." },
        code: `<Breadcrumb items={[{ title: 'Home', href: '#/' }, { title: 'Components' }, { title: 'Breadcrumb' }]} />`,
        render: () => (
          <Flex vertical gap="middle">
            <Breadcrumb
              items={[
                { title: t("首页", "Home"), href: "#/" },
                { title: t("组件", "Components"), href: "#/components/button" },
                { title: "Breadcrumb" },
              ]}
            />
            <Breadcrumb
              separator="/"
              items={[
                { title: t("工作台", "Workspace"), href: "#/" },
                {
                  title: t("项目设置", "Settings"),
                  menu: {
                    items: [
                      { key: "1", label: t("基础信息", "General") },
                      { key: "2", label: t("成员管理", "Members") },
                      { key: "3", label: t("访问令牌", "Tokens") },
                    ],
                  },
                },
                { title: t("访问令牌", "Tokens") },
              ]}
            />
          </Flex>
        ),
      },
    ],
    props: [
      { name: "items", description: { zh: "路由菜单配置项", en: "Breadcrumb items array" }, type: "BreadcrumbItemType[]" },
      { name: "separator", description: { zh: "自定义分隔符", en: "Custom separator" }, type: "JSX.Element", default: "<ChevronRightIcon />" },
      { name: "itemRender", description: { zh: "自定义渲染函数", en: "Custom item renderer" }, type: "Function" },
      { name: "classes / styles", description: { zh: "语义化插槽", en: "Semantic slots" }, type: "SemanticProps<'root' | 'list' | 'item' | 'link' | 'separator'>" },
    ],
    semanticSlots: [
      { slot: "root", description: { zh: "nav 根节点", en: "Root <nav> element" } },
      { slot: "list", description: { zh: "ol 列表容器", en: "<ol> list wrapper" } },
      { slot: "item", description: { zh: "li 单个节点", en: "<li> item wrapper" } },
      { slot: "link", description: { zh: "链接或当前页文本", en: "Anchor or current span" } },
      { slot: "separator", description: { zh: "分隔符节点", en: "Separator element" } },
    ],
  },
  {
    name: "Steps",
    slug: "steps",
    category: "navigation",
    title: { zh: "步骤条", en: "Steps" },
    description: {
      zh: "引导用户按流程完成任务的导航条，支持可点击、垂直方向、点状和进度环。",
      en: "Guides users through sequential workflows with clickable steps, vertical layout, dots, and percent rings.",
    },
    demos: [
      {
        id: "interactive",
        title: { zh: "可点击交互步骤条", en: "Interactive Steps" },
        description: { zh: "点击步骤或底部按钮切换当前进度。", en: "Click any step or use the controls below." },
        code: `<Steps current={current()} onChange={setCurrent} percent={60} items={[...]} />`,
        render: () => {
          const [cur, setCur] = createSignal(1);
          const items = () => [
            { title: t("创建项目", "Create"), description: t("配置基础信息", "Set project details") },
            { title: t("安装依赖", "Install"), description: t("引入 sui 与主题", "Add sui & tokens") },
            { title: t("部署上线", "Deploy"), description: t("构建并发布", "Ship to production") },
          ];
          return (
            <Flex vertical gap="large">
              <Steps current={cur()} onChange={setCur} percent={65} items={items()} />
              <Space>
                <Button size="small" disabled={cur() <= 0} onClick={() => setCur((c) => c - 1)}>
                  {t("上一步", "Previous")}
                </Button>
                <Button size="small" type="primary" disabled={cur() >= 2} onClick={() => setCur((c) => c + 1)}>
                  {t("下一步", "Next")}
                </Button>
              </Space>
            </Flex>
          );
        },
      },
      {
        id: "vertical-dot",
        title: { zh: "垂直与点状模式", en: "Vertical & Dot Mode" },
        description: { zh: "适用于侧栏流程追踪。", en: "Suited for vertical timelines and checklists." },
        code: `<Steps direction="vertical" size="small" current={1} items={[...]} />`,
        render: () => (
          <Flex gap="large" wrap>
            <div style={{ flex: "1", "min-width": "200px" }}>
              <Steps
                direction="vertical"
                size="small"
                current={1}
                items={[
                  { title: t("已提交", "Submitted"), description: "10:15" },
                  { title: t("构建中", "Building"), description: "10:18" },
                  { title: t("已发布", "Published") },
                ]}
              />
            </div>
            <div style={{ flex: "1", "min-width": "240px" }}>
              <Steps
                progressDot
                current={1}
                items={[
                  { title: t("设计", "Design") },
                  { title: t("开发", "Build") },
                  { title: t("上线", "Launch") },
                ]}
              />
            </div>
          </Flex>
        ),
      },
    ],
    props: [
      { name: "current", description: { zh: "当前步骤索引", en: "Current step index" }, type: "number", default: "0" },
      { name: "direction", description: { zh: "步骤条方向", en: "Direction" }, type: "'horizontal' | 'vertical'", default: "'horizontal'" },
      { name: "size", description: { zh: "尺寸", en: "Size" }, type: "'default' | 'small'", default: "'default'" },
      { name: "status", description: { zh: "当前步骤状态", en: "Status of current step" }, type: "'wait' | 'process' | 'finish' | 'error'", default: "'process'" },
      { name: "progressDot", description: { zh: "点状步骤条", en: "Dot mode" }, type: "boolean", default: "false" },
      { name: "percent", description: { zh: "当前步骤进度百分比", en: "Progress ring percentage" }, type: "number" },
      { name: "onChange", description: { zh: "点击步骤回调", en: "Callback when step clicked" }, type: "(current: number) => void" },
    ],
    semanticSlots: [
      { slot: "root", description: { zh: "根容器", en: "Root container" } },
      { slot: "item", description: { zh: "步骤项", en: "Step item" } },
      { slot: "icon", description: { zh: "步骤编号/图标", en: "Step icon/circle" } },
      { slot: "content", description: { zh: "文案区容器", en: "Content container" } },
      { slot: "title", description: { zh: "主标题", en: "Title element" } },
      { slot: "description", description: { zh: "描述文本", en: "Description element" } },
      { slot: "rail", description: { zh: "连接线轨道", en: "Connector rail" } },
    ],
  },
];
