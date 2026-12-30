import { Breadcrumb, Flex, message, Select } from "@s-design/sui";
import { t } from "../../state";
import type { ComponentDoc } from "../types";

const HomeSvg = () => (
  <svg
    width="14"
    height="14"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="2"
    stroke-linecap="round"
    stroke-linejoin="round"
  >
    <path d="M3 10.5 12 3l9 7.5" />
    <path d="M5 10v10h14V10" />
  </svg>
);

const UserSvg = () => (
  <svg
    width="14"
    height="14"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="2"
    stroke-linecap="round"
    stroke-linejoin="round"
  >
    <circle cx="12" cy="8" r="4" />
    <path d="M4 20c1.5-4 14.5-4 16 0" />
  </svg>
);

export const breadcrumbDoc: ComponentDoc = {
  name: "Breadcrumb",
  slug: "breadcrumb",
  category: "navigation",
  importName: "Breadcrumb",
  subComponents: ["Breadcrumb.Item", "Breadcrumb.Separator"],
  title: { zh: "面包屑", en: "Breadcrumb" },
  description: {
    zh: "显示当前页面在系统层级结构中的位置，并能向上返回。",
    en: "A breadcrumb displays the current location within a hierarchy and allows going back.",
  },
  whenToUse: {
    zh: [
      "当系统拥有超过两级以上的层级结构时；",
      "当需要告知用户『你在哪里』时；",
      "当需要向上导航的功能时。",
    ],
    en: [
      "When the system has more than two layers in a hierarchy.",
      "When you need to inform the user of where they are.",
      "When users need to navigate back up the hierarchy.",
    ],
  },
  howToUse: {
    description: {
      zh: "推荐使用 items 数组配置导航路径；也支持 Breadcrumb.Item 与 Breadcrumb.Separator 声明式写法。",
      en: "Prefer the data-driven items array, or compose Breadcrumb.Item / Breadcrumb.Separator.",
    },
    code: `import { Breadcrumb } from "@s-design/sui";

export function App() {
  return (
    <Breadcrumb
      items={[
        { title: "Home", href: "#" },
        { title: "Application Center", href: "#app" },
        { title: "An Application" },
      ]}
    />
  );
}`,
  },
  demos: [
    {
      id: "basic",
      title: { zh: "基本", en: "Basic" },
      description: {
        zh: "最简单的用法。",
        en: "The simplest usage.",
      },
      code: `import { Breadcrumb } from "@s-design/sui";

export function Demo() {
  return (
    <Breadcrumb
      items={[
        { title: "Home" },
        { title: <a href="#center">Application Center</a> },
        { title: <a href="#list">Application List</a> },
        { title: "An Application" },
      ]}
    />
  );
}`,
      render: () => (
        <Breadcrumb
          items={[
            { title: "Home" },
            { title: "Application Center", href: "#center" },
            { title: "Application List", href: "#list" },
            { title: "An Application" },
          ]}
        />
      ),
    },
    {
      id: "withIcon",
      title: { zh: "带有图标的", en: "With an Icon" },
      description: {
        zh: "图标放在文字前面。",
        en: "The icon should be placed in front of the text.",
      },
      code: `import { Breadcrumb } from "@s-design/sui";

export function Demo() {
  return (
    <Breadcrumb
      items={[
        { href: "#home", title: <span>Home</span> },
        { href: "#list", title: <span>Application List</span> },
        { title: "Application" },
      ]}
    />
  );
}`,
      render: () => (
        <Breadcrumb
          items={[
            { href: "#home", title: <HomeSvg /> },
            {
              href: "#users",
              title: (
                <>
                  <UserSvg />
                  <span>Application List</span>
                </>
              ),
            },
            { title: "Application" },
          ]}
        />
      ),
    },
    {
      id: "withParams",
      title: { zh: "带有参数的", en: "With Params" },
      description: {
        zh: "通过 params 对路径与标题中的 :param 占位符进行插值替换。",
        en: "Interpolate :param tokens inside titles and hrefs via params.",
      },
      code: `import { Breadcrumb } from "@s-design/sui";

export function Demo() {
  return (
    <Breadcrumb
      items={[
        { title: "Users", href: "#/users" },
        { title: ":id", path: "/users/:id" },
      ]}
      params={{ id: 1 }}
    />
  );
}`,
      render: () => (
        <Breadcrumb
          items={[
            { title: "Users", href: "#/users" },
            { title: "User :id", href: "#/users/:id", path: "/users/:id" },
            { title: "Tab :tab", path: ":tab" },
          ]}
          params={{ id: 42, tab: "settings" }}
        />
      ),
    },
    {
      id: "separator",
      title: { zh: "分隔符", en: "Configuring the Separator" },
      description: {
        zh: "使用 separator='>' 可以自定义分隔符。",
        en: "The separator can be customized by setting the separator property.",
      },
      code: `import { Breadcrumb } from "@s-design/sui";

export function Demo() {
  return (
    <Breadcrumb
      separator=">"
      items={[
        { title: "Home" },
        { title: "Application Center", href: "#app" },
        { title: "Application List", href: "#list" },
        { title: "An Application" },
      ]}
    />
  );
}`,
      render: () => (
        <Breadcrumb
          separator=">"
          items={[
            { title: "Home" },
            { title: "Application Center", href: "#app" },
            { title: "Application List", href: "#list" },
            { title: "An Application" },
          ]}
        />
      ),
    },
    {
      id: "overlay",
      title: { zh: "带下拉菜单的面包屑", en: "Bread crumbs with drop down menu" },
      description: {
        zh: "面包屑项支持通过 menu 属性展示下拉菜单，并可透传 dropdownProps。",
        en: "Breadcrumb items support dropdown menus via menu and dropdownProps.",
      },
      code: `import { Breadcrumb, message } from "@s-design/sui";

export function Demo() {
  return (
    <Breadcrumb
      items={[
        { title: "Ant Design", href: "#antd" },
        { title: "Component", href: "#component" },
        {
          title: "General",
          menu: {
            items: [
              { key: "1", label: "General", onClick: () => message.info("General") },
              { key: "2", label: "Layout", onClick: () => message.info("Layout") },
              { key: "3", label: "Navigation", onClick: () => message.info("Navigation") },
            ],
          },
        },
        { title: "Button" },
      ]}
    />
  );
}`,
      render: () => (
        <Breadcrumb
          items={[
            { title: "Ant Design", href: "#antd" },
            { title: "Component", href: "#component" },
            {
              title: "General",
              menu: {
                items: [
                  { key: "1", label: "General", onClick: () => message.info("General") },
                  { key: "2", label: "Layout", onClick: () => message.info("Layout") },
                  { key: "3", label: "Navigation", onClick: () => message.info("Navigation") },
                ],
              },
            },
            { title: "Button" },
          ]}
        />
      ),
    },
    {
      id: "separator-component",
      title: { zh: "独立的分隔符", en: "Configuring the Separator Independently" },
      description: {
        zh: "使用 separator='' 配合 items 中的 { type: 'separator' } 自定义每处分隔符。",
        en: "Customize each separator individually using type: 'separator'.",
      },
      code: `import { Breadcrumb } from "@s-design/sui";

export function Demo() {
  return (
    <Breadcrumb
      separator=""
      items={[
        { title: "Location" },
        { type: "separator", separator: ":" },
        { href: "#app", title: "Application Center" },
        { type: "separator" },
        { href: "#list", title: "Application List" },
        { type: "separator" },
        { title: "An Application" },
      ]}
    />
  );
}`,
      render: () => (
        <Breadcrumb
          separator=""
          items={[
            { title: "Location" },
            { type: "separator", separator: ":" },
            { href: "#app", title: "Application Center" },
            { type: "separator", separator: "/" },
            { href: "#list", title: "Application List" },
            { type: "separator", separator: "/" },
            { title: "An Application" },
          ]}
        />
      ),
    },
    {
      id: "sfc",
      title: { zh: "声明式子组件模式", en: "Declarative Subcomponents" },
      description: {
        zh: "通过 Breadcrumb.Item 与 Breadcrumb.Separator 组合编写。",
        en: "Compose using Breadcrumb.Item and Breadcrumb.Separator.",
      },
      code: `import { Breadcrumb } from "@s-design/sui";

export function Demo() {
  return (
    <Breadcrumb>
      <Breadcrumb.Item href="#home">Home</Breadcrumb.Item>
      <Breadcrumb.Separator>→</Breadcrumb.Separator>
      <Breadcrumb.Item href="#docs">Docs</Breadcrumb.Item>
      <Breadcrumb.Item>Breadcrumb</Breadcrumb.Item>
    </Breadcrumb>
  );
}`,
      render: () => (
        <Breadcrumb>
          <Breadcrumb.Item href="#home">Home</Breadcrumb.Item>
          <Breadcrumb.Separator>→</Breadcrumb.Separator>
          <Breadcrumb.Item href="#docs">Docs</Breadcrumb.Item>
          <Breadcrumb.Item>Breadcrumb</Breadcrumb.Item>
        </Breadcrumb>
      ),
    },
    {
      id: "style-class",
      title: { zh: "自定义语义结构的样式和类", en: "Custom semantic dom styling" },
      description: {
        zh: "通过 classes / styles（对象或函数）自定义 root、list、item、link、separator 等节点。",
        en: "Customize root, list, item, link, and separator slots with classes/styles.",
      },
      code: `import { Breadcrumb } from "@s-design/sui";

export function Demo() {
  return (
    <Breadcrumb
      separator="›"
      styles={{
        root: { padding: "6px 12px", background: "var(--s-color-fill-quaternary)", "border-radius": "6px" },
        separator: { color: "var(--s-primary)", "font-weight": "600" },
        link: { "font-weight": "500" },
      }}
      items={[
        { title: "Home", href: "#home" },
        { title: "Components", href: "#components" },
        { title: "Breadcrumb" },
      ]}
    />
  );
}`,
      render: () => (
        <Flex vertical gap="small">
          <Breadcrumb
            separator="›"
            styles={({ props }) => ({
              root: {
                padding: "6px 12px",
                background:
                  props.separator === "›" ? "var(--s-color-fill-quaternary)" : "transparent",
                "border-radius": "6px",
              },
              separator: { color: "var(--s-primary)", "font-weight": "600" },
              link: { "font-weight": "500" },
            })}
            items={[
              { title: t("首页", "Home"), href: "#home" },
              { title: t("组件", "Components"), href: "#components" },
              { title: t("面包屑", "Breadcrumb") },
            ]}
          />
          <Select size="small" style={{ display: "none" }} options={[]} />
        </Flex>
      ),
    },
  ],
  props: [
    {
      name: "items",
      description: { zh: "路由栈信息", en: "Routing stack configuration" },
      type: "BreadcrumbItemType[]",
    },
    {
      name: "separator",
      description: { zh: "分隔符自定义", en: "Custom separator" },
      type: "JSX.Element",
      default: '"/"',
    },
    {
      name: "dropdownIcon",
      description: { zh: "自定义下拉图标", en: "Custom dropdown icon" },
      type: "JSX.Element",
    },
    {
      name: "params",
      description: { zh: "路由的参数", en: "Routing parameters" },
      type: "Record<string, string | number>",
    },
    {
      name: "itemRender",
      description: { zh: "自定义链接渲染函数", en: "Custom item renderer" },
      type: "(route, params, routes, paths) => JSX.Element",
    },
    {
      name: "onClickItem",
      description: { zh: "点击面包屑项目时触发", en: "Callback when an item is clicked" },
      type: "(item: BreadcrumbItemType, event: MouseEvent) => void",
    },
    {
      name: "classes",
      description: { zh: "语义化结构类名（对象或函数）", en: "Semantic class names" },
      type: "Resolvable<Record<BreadcrumbSlots, string>>",
    },
    {
      name: "styles",
      description: { zh: "语义化结构样式（对象或函数）", en: "Semantic inline styles" },
      type: "Resolvable<Record<BreadcrumbSlots, JSX.CSSProperties>>",
    },
  ],
  extraTables: [
    {
      id: "breadcrumb-item",
      title: { zh: "BreadcrumbItemType", en: "BreadcrumbItemType" },
      props: [
        { name: "title", description: { zh: "名称", en: "Item title" }, type: "JSX.Element" },
        { name: "href", description: { zh: "链接目的地", en: "Target URL" }, type: "string" },
        {
          name: "path",
          description: { zh: "拼接路径", en: "Joined path segment" },
          type: "string",
        },
        {
          name: "type",
          description: { zh: "标记为分隔符", en: "Separator item marker" },
          type: '"separator"',
        },
        {
          name: "separator",
          description: { zh: "独立分隔符内容", en: "Custom separator content" },
          type: "JSX.Element",
        },
        {
          name: "menu",
          description: { zh: "下拉菜单配置", en: "Dropdown menu config" },
          type: "{ items: BreadcrumbMenuItem[] }",
        },
        {
          name: "dropdownProps",
          description: { zh: "下拉弹出层配置", en: "Popup configuration" },
          type: "Record<string, any>",
        },
        {
          name: "onClick",
          description: { zh: "单击事件", en: "Click handler" },
          type: "(e: MouseEvent) => void",
        },
      ],
    },
  ],
  semanticSlots: [
    { slot: "root", description: { zh: "外层 nav 元素", en: "Outer nav element" } },
    { slot: "list", description: { zh: "有序列表 ol 容器", en: "Ordered list ol wrapper" } },
    { slot: "item", description: { zh: "单个 li 项", en: "List item li" } },
    { slot: "link", description: { zh: "链接或当前页文本", en: "Link or current text" } },
    { slot: "separator", description: { zh: "分隔符节点", en: "Separator node" } },
  ],
  designTokens: [
    {
      name: "--s-color-text-tertiary",
      description: { zh: "默认链接与分隔符颜色", en: "Default item and separator color" },
      type: "color",
      default: "rgba(0, 0, 0, 0.45)",
    },
    {
      name: "--s-color-text",
      description: { zh: "当前页文字颜色", en: "Last item text color" },
      type: "color",
      default: "rgba(0, 0, 0, 0.88)",
    },
  ],
  faq: [
    {
      question: {
        zh: "如何自定义每个面包屑项的下拉触发方式？",
        en: "How to customize dropdown trigger per item?",
      },
      answer: {
        zh: "在对应 item 中设置 dropdownProps={{ trigger: 'click', placement: 'bottomRight' }} 即可。",
        en: "Pass dropdownProps={{ trigger: 'click', placement: 'bottomRight' }} on the item.",
      },
    },
  ],
};
