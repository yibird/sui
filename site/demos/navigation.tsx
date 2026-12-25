import { createSignal } from "solid-js";
import { Breadcrumb, Button, Card, Flex, message, Space, Steps } from "@sui";
import { FileTextIcon, SearchIcon, SparklesIcon, UserIcon } from "_utils/icons";
import { t } from "../state";
import { anchorDoc } from "./components/anchor";
import { dropdownDoc } from "./components/dropdown";
import { menuDoc } from "./components/menu";
import { paginationDoc } from "./components/pagination";
import { tabsDoc } from "./components/tabs";
import type { ComponentDoc } from "./types";

const interpolateRoute = (text: string, routeParams: Record<string, string | number>) =>
  text.replace(/:(\w+)/g, (_match, key: string) => String(routeParams[key] ?? key));

const interactiveSteps = () => [
  {
    title: t("创建项目", "Create"),
    subTitle: "00:01",
    description: t("配置基础信息", "Set project details"),
  },
  {
    title: t("安装依赖", "Install"),
    subTitle: "00:15",
    description: t("引入 sui 与主题", "Add sui & tokens"),
  },
  { title: t("部署上线", "Deploy"), description: t("构建并发布", "Ship to production") },
];

const breadcrumbDoc: ComponentDoc = {
  name: "Breadcrumb",
  slug: "breadcrumb",
  category: "navigation",
  importName: "Breadcrumb",
  subComponents: ["Breadcrumb.Item", "Breadcrumb.Separator"],
  title: { zh: "面包屑", en: "Breadcrumb" },
  description: {
    zh: '显示当前页面在系统层级结构中的位置，并能向上返回。默认采用 Ant Design 5 的 "/" 分隔符，下拉菜单通过 Portal 挂载避免被容器裁切。',
    en: 'Displays the current page location within a hierarchy and lets users navigate back up. Uses Ant Design 5\'s default "/" separator and portal-rendered dropdown menus that avoid clipping.',
  },
  whenToUse: {
    zh: [
      "当系统拥有超过两级以上的层级结构，需要清晰呈现当前页面位置时。",
      "当用户需要一键返回上级栏目或通过路径项的下拉菜单切换同级页面时。",
      "当页面顶部需要一个轻量、不占用过多空间的辅助导航栏时。",
    ],
    en: [
      "When an application has more than two levels of hierarchy and needs clear location context.",
      "When users need to jump back to ancestor pages or switch siblings via a dropdown menu.",
      "When a lightweight secondary navigation trail is needed without taking much screen space.",
    ],
  },
  howToUse: {
    description: {
      zh: "推荐通过 items 数组配置面包屑（支持自动分隔符、下拉菜单与语义化插槽）；也可使用 Breadcrumb.Item 与 Breadcrumb.Separator 组合渲染。",
      en: "Pass route definitions via items (recommended for automatic separators, dropdown menus, and semantic slots), or compose with Breadcrumb.Item and Breadcrumb.Separator.",
    },
    code: `import { Breadcrumb } from "sui";

export function App() {
  return (
    <Breadcrumb
      items={[
        { title: "Home", href: "#/" },
        { title: "Components", href: "#/components/button" },
        { title: "Breadcrumb" },
      ]}
    />
  );
}`,
  },
  demos: [
    {
      id: "basic",
      title: { zh: "基础用法与图标", en: "Basic & Icons" },
      description: {
        zh: "最简洁的层级导航路径，支持为路径节点插入图标与链接。",
        en: "Simple hierarchical path supporting icons and links.",
      },
      code: `import { Breadcrumb, Flex } from "sui";
import { FileTextIcon, UserIcon } from "_utils/icons";

export function BasicBreadcrumbDemo() {
  return (
    <Flex vertical gap="middle">
      <Breadcrumb
        items={[
          { title: "Home", href: "#/" },
          { title: "Components", href: "#/components/button" },
          { title: "Breadcrumb" },
        ]}
      />
      <Breadcrumb
        items={[
          {
            title: (
              <span style={{ display: "inline-flex", "align-items": "center", gap: "4px" }}>
                <UserIcon size={13} />
                Account
              </span>
            ),
            href: "#/",
          },
          {
            title: (
              <span style={{ display: "inline-flex", "align-items": "center", gap: "4px" }}>
                <FileTextIcon size={13} />
                Documents
              </span>
            ),
            href: "#/docs/introduction",
          },
          { title: "Current Page" },
        ]}
      />
    </Flex>
  );
}`,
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
            items={[
              {
                title: (
                  <span style={{ display: "inline-flex", "align-items": "center", gap: "4px" }}>
                    <UserIcon size={13} />
                    {t("用户中心", "Account")}
                  </span>
                ),
                href: "#/",
              },
              {
                title: (
                  <span style={{ display: "inline-flex", "align-items": "center", gap: "4px" }}>
                    <FileTextIcon size={13} />
                    {t("文档列表", "Documents")}
                  </span>
                ),
                href: "#/docs/introduction",
              },
              { title: t("当前页", "Current Page") },
            ]}
          />
        </Flex>
      ),
    },
    {
      id: "dropdown-menu",
      title: { zh: "带下拉菜单（Portal 防裁切）", en: "With Dropdown Menu" },
      description: {
        zh: "悬停或点击带箭头的路径项弹出下拉菜单，支持键盘方向键导航、禁用项与点击回调。",
        en: "Hover or click a caret-bearing entry to open a portal-mounted menu with arrow-key navigation, disabled items, and click callbacks.",
      },
      code: `import { Breadcrumb, message } from "sui";

export function BreadcrumbMenuDemo() {
  return (
    <Breadcrumb
      items={[
        { title: "Workspace", href: "#/" },
        {
          title: "Settings",
          menu: {
            items: [
              {
                key: "1",
                label: "General",
                onClick: () => message.info("General selected"),
              },
              {
                key: "2",
                label: "Members",
                onClick: () => message.info("Members selected"),
              },
              {
                key: "3",
                label: "Tokens",
                onClick: () => message.success("Tokens selected"),
              },
              {
                key: "4",
                label: "Billing (Disabled)",
                disabled: true,
              },
            ],
          },
        },
        { title: "Tokens" },
      ]}
    />
  );
}`,
      render: () => (
        <Breadcrumb
          items={[
            { title: t("工作台", "Workspace"), href: "#/" },
            {
              title: t("项目设置", "Settings"),
              menu: {
                items: [
                  {
                    key: "1",
                    label: t("基础信息", "General"),
                    onClick: () => message.info(t("跳转基础信息", "General selected")),
                  },
                  {
                    key: "2",
                    label: t("成员管理", "Members"),
                    onClick: () => message.info(t("跳转成员管理", "Members selected")),
                  },
                  {
                    key: "3",
                    label: t("访问令牌", "Tokens"),
                    onClick: () => message.success(t("跳转访问令牌", "Tokens selected")),
                  },
                  { key: "4", label: t("计费 (禁用)", "Billing (Disabled)"), disabled: true },
                ],
              },
            },
            { title: t("访问令牌", "Tokens") },
          ]}
        />
      ),
    },
    {
      id: "separator",
      title: { zh: "自定义分隔符与组合写法", en: "Custom Separator & Compound" },
      description: {
        zh: "通过 separator 属性自定义分隔符，或使用 Breadcrumb.Item 与 Breadcrumb.Separator 手动组合。",
        en: "Customize the separator prop or compose entries manually with Breadcrumb.Item and Breadcrumb.Separator.",
      },
      code: `import { Breadcrumb, Flex } from "sui";

export function BreadcrumbSeparatorDemo() {
  return (
    <Flex vertical gap="middle">
      <Breadcrumb
        separator=">"
        items={[
          { title: "Home", href: "#/" },
          { title: "Layout" },
          { title: "Grid" },
        ]}
      />
      <Breadcrumb>
        <Breadcrumb.Item href="#/">Console</Breadcrumb.Item>
        <Breadcrumb.Separator>·</Breadcrumb.Separator>
        <Breadcrumb.Item href="#/themes">Themes</Breadcrumb.Item>
        <Breadcrumb.Separator>·</Breadcrumb.Separator>
        <Breadcrumb.Item>Details</Breadcrumb.Item>
      </Breadcrumb>
    </Flex>
  );
}`,
      render: () => (
        <Flex vertical gap="middle">
          <Breadcrumb
            separator=">"
            items={[
              { title: t("首页", "Home"), href: "#/" },
              { title: t("布局", "Layout") },
              { title: "Grid" },
            ]}
          />
          <Breadcrumb>
            <Breadcrumb.Item href="#/">{t("控制台", "Console")}</Breadcrumb.Item>
            <Breadcrumb.Separator>·</Breadcrumb.Separator>
            <Breadcrumb.Item href="#/themes">{t("主题", "Themes")}</Breadcrumb.Item>
            <Breadcrumb.Separator>·</Breadcrumb.Separator>
            <Breadcrumb.Item>{t("详情", "Details")}</Breadcrumb.Item>
          </Breadcrumb>
        </Flex>
      ),
    },
    {
      id: "item-render",
      title: { zh: "自定义 itemRender", en: "Custom itemRender" },
      description: {
        zh: "接管每一项的渲染逻辑，适合对接自定义路由组件或高亮当前层级。",
        en: "Override rendering logic per breadcrumb entry for custom routers or active emphasis.",
      },
      code: `import { Breadcrumb } from "sui";

const routes = [
  { title: "sui", path: "#/" },
  { title: "components", path: "#/components/button" },
  { title: "breadcrumb", path: "#/components/breadcrumb" },
];

export function BreadcrumbItemRenderDemo() {
  return (
    <Breadcrumb
      items={routes}
      itemRender={(item, _params, list) => {
        const last = list[list.length - 1] === item;
        return last ? (
          <strong style={{ color: "var(--s-primary)" }}>{item.title}</strong>
        ) : (
          <a href={item.path} style={{ color: "var(--s-color-text-secondary)" }}>
            {item.title}
          </a>
        );
      }}
    />
  );
}`,
      render: () => (
        <Breadcrumb
          items={[
            { title: "sui", path: "#/" },
            { title: "components", path: "#/components/button" },
            { title: "breadcrumb", path: "#/components/breadcrumb" },
          ]}
          itemRender={(item, _params, routes) => {
            const last = routes[routes.length - 1] === item;
            return last ? (
              <strong style={{ color: "var(--s-primary)" }}>{item.title}</strong>
            ) : (
              <a href={item.path} style={{ color: "var(--s-color-text-secondary)" }}>
                {item.title}
              </a>
            );
          }}
        />
      ),
    },
    {
      id: "params-route",
      title: { zh: "路由参数透传（params）", en: "Route Parameters (params)" },
      description: {
        zh: "通过 params 向 itemRender 透传动态参数，结合累积的 paths 拼接真实链接与展示文本。",
        en: "Pass dynamic route params into itemRender and combine them with accumulated paths to build links and labels.",
      },
      code: `import { Breadcrumb, type BreadcrumbItemType } from "sui";

const params = { org: "acme", project: "sui" };
const items: BreadcrumbItemType[] = [
  { title: "Home", path: "/" },
  { title: ":org", path: ":org" },
  { title: ":project", path: ":project" },
  { title: "Settings" },
];

const interpolate = (text: string, routeParams: Record<string, string | number>) =>
  text.replace(/:(\\w+)/g, (_match, key: string) => String(routeParams[key] ?? key));

export function BreadcrumbParamsDemo() {
  return (
    <Breadcrumb
      params={params}
      items={items}
      itemRender={(route, routeParams, routes, paths) => {
        const label =
          typeof route.title === "string"
            ? interpolate(route.title, routeParams)
            : route.title;
        const isLast = routes[routes.length - 1] === route;
        if (isLast) return <span>{label}</span>;

        const href = \`#/\${paths
          .map((segment) => interpolate(segment.replace(/^\\/+/, ""), routeParams))
          .filter(Boolean)
          .join("/")}\`;
        return (
          <a href={href} class="s-breadcrumb-link">
            {label}
          </a>
        );
      }}
    />
  );
}`,
      render: () => {
        const params = { org: "acme", project: "sui" };
        return (
          <Breadcrumb
            params={params}
            items={[
              { title: t("首页", "Home"), path: "/" },
              { title: ":org", path: ":org" },
              { title: ":project", path: ":project" },
              { title: t("设置", "Settings") },
            ]}
            itemRender={(route, routeParams, routes, paths) => {
              const label =
                typeof route.title === "string"
                  ? interpolateRoute(route.title, routeParams)
                  : route.title;
              const isLast = routes[routes.length - 1] === route;
              if (isLast) return <span>{label}</span>;
              const href = `#/${paths
                .map((segment) => interpolateRoute(segment.replace(/^\/+/, ""), routeParams))
                .filter(Boolean)
                .join("/")}`;
              return (
                <a href={href} class="s-breadcrumb-link">
                  {label}
                </a>
              );
            }}
          />
        );
      },
    },
    {
      id: "semantic-styles",
      title: { zh: "语义化插槽样式", en: "Semantic Styling" },
      description: {
        zh: "通过 styles / classes 精准定制 root、list、item、link 与 separator 插槽（使用 items 渲染时生效）。",
        en: "Customize root, list, item, link, and separator slots via styles or classes when rendering with items.",
      },
      code: `import { Breadcrumb } from "sui";

export function BreadcrumbSemanticDemo() {
  return (
    <Breadcrumb
      separator="/"
      items={[
        { title: "Console", href: "#/" },
        { title: "Workspaces", href: "#/workspaces" },
        { title: "Analytics" },
      ]}
      styles={{
        root: {
          padding: "8px 14px",
          background: "var(--s-color-fill-alter)",
          border: "1px solid var(--s-color-border-secondary)",
          "border-radius": "8px",
        },
        list: { "font-size": "13px" },
        link: { "font-weight": "500" },
        separator: { color: "var(--s-primary)", "font-weight": "600" },
      }}
    />
  );
}`,
      render: () => (
        <Breadcrumb
          separator="/"
          items={[
            { title: t("控制台", "Console"), href: "#/" },
            { title: t("工作空间", "Workspaces"), href: "#/workspaces" },
            { title: t("数据分析", "Analytics") },
          ]}
          styles={{
            root: {
              padding: "8px 14px",
              background: "var(--s-color-fill-alter)",
              border: "1px solid var(--s-color-border-secondary)",
              "border-radius": "8px",
            },
            list: { "font-size": "13px" },
            link: { "font-weight": "500" },
            separator: { color: "var(--s-primary)", "font-weight": "600" },
          }}
        />
      ),
    },
  ],
  props: [
    {
      name: "items",
      description: { zh: "路由菜单配置项", en: "Breadcrumb items configuration array" },
      type: "BreadcrumbItemType[]",
    },
    {
      name: "separator",
      description: { zh: "自定义分隔符", en: "Custom separator element" },
      type: "JSX.Element",
      default: "'/'",
    },
    {
      name: "params",
      description: {
        zh: "透传给 itemRender 的路由参数对象（不会自动替换 href/title 占位符）",
        en: "Route params forwarded to itemRender (not automatically interpolated into href/title)",
      },
      type: "Record<string, string | number>",
    },
    {
      name: "itemRender",
      description: {
        zh: "自定义节点渲染函数，接收当前项、params、全部节点及累积 paths",
        en: "Custom item renderer receiving the item, params, full items array, and accumulated paths",
      },
      type: "(route: BreadcrumbItemType, params: Record<string, string | number>, routes: BreadcrumbItemType[], paths: string[]) => JSX.Element",
    },
    {
      name: "prefixCls",
      description: { zh: "自定义前缀类名", en: "Custom class prefix" },
      type: "string",
      default: '"s-breadcrumb"',
    },
    {
      name: "class",
      description: { zh: "根节点额外类名", en: "Additional class name for root element" },
      type: "string",
    },
    {
      name: "style",
      description: { zh: "根节点内联样式", en: "Inline style for root element" },
      type: "JSX.CSSProperties | string",
    },
    {
      name: "classes",
      description: { zh: "语义化插槽类名映射", en: "Semantic slot class map" },
      type: "SemanticClassNames<BreadcrumbSlots>",
    },
    {
      name: "styles",
      description: { zh: "语义化插槽内联样式映射", en: "Semantic slot inline style map" },
      type: "SemanticStyles<BreadcrumbSlots>",
    },
    {
      name: "children",
      description: {
        zh: "未传入 items 时渲染的子节点（如 Breadcrumb.Item 与 Breadcrumb.Separator）",
        en: "Declarative children rendered when items is omitted (e.g. Breadcrumb.Item and Breadcrumb.Separator)",
      },
      type: "JSX.Element",
    },
  ],
  extraTables: [
    {
      id: "breadcrumb-item-type",
      title: { zh: "BreadcrumbItemType", en: "BreadcrumbItemType" },
      description: {
        zh: "items 数组中每个路径节点的数据结构。",
        en: "Schema for each entry in the items array.",
      },
      props: [
        {
          name: "key",
          description: { zh: "节点标识键", en: "Optional item key" },
          type: "string | number",
        },
        {
          name: "title",
          description: { zh: "节点展示内容", en: "Displayed node content" },
          type: "JSX.Element",
        },
        {
          name: "href",
          description: {
            zh: "链接地址；非末级节点渲染为 <a>，末级节点渲染为 <span>",
            en: "Link destination; renders <a> for non-last items and <span> for the current last item",
          },
          type: "string",
        },
        {
          name: "path",
          description: {
            zh: "路由片段，供 itemRender 的 paths 参数累积拼接",
            en: "Route segment accumulated into the paths argument passed to itemRender",
          },
          type: "string",
        },
        {
          name: "class",
          description: { zh: "当前 <li> 节点的额外类名", en: "Extra class on the <li> item" },
          type: "string",
        },
        {
          name: "menu",
          description: {
            zh: "悬停/点击弹出的 Portal 下拉菜单配置",
            en: "Portal-rendered dropdown menu configuration",
          },
          type: "{ items: BreadcrumbMenuItem[] }",
        },
        {
          name: "onClick",
          description: { zh: "点击链接或当前页节点回调", en: "Click handler on the link or text" },
          type: "(e: MouseEvent) => void",
        },
      ],
    },
    {
      id: "breadcrumb-menu-item",
      title: { zh: "BreadcrumbMenuItem", en: "BreadcrumbMenuItem" },
      description: {
        zh: "item.menu.items 数组中单个下拉菜单项的配置结构。",
        en: "Schema for each entry inside item.menu.items.",
      },
      props: [
        {
          name: "key",
          description: { zh: "菜单项键", en: "Menu item key" },
          type: "string | number",
        },
        {
          name: "label",
          description: { zh: "菜单项展示内容", en: "Menu item label" },
          type: "JSX.Element",
        },
        {
          name: "href",
          description: {
            zh: "跳转地址；未禁用时渲染为 <a>，否则渲染为 <button>",
            en: "Link URL; renders <a> when enabled, otherwise <button>",
          },
          type: "string",
        },
        {
          name: "disabled",
          description: { zh: "是否禁用该菜单项", en: "Whether the menu item is disabled" },
          type: "boolean",
          default: "false",
        },
        {
          name: "onClick",
          description: { zh: "点击菜单项后的回调", en: "Click callback for the menu item" },
          type: "() => void",
        },
      ],
    },
    {
      id: "breadcrumb-item-props",
      title: { zh: "Breadcrumb.Item", en: "Breadcrumb.Item" },
      description: {
        zh: "声明式组合写法下的单个面包屑节点组件。",
        en: "Compound breadcrumb item component for declarative usage.",
      },
      props: [
        {
          name: "href",
          description: {
            zh: "传入时渲染为 <a>，否则渲染为 <span>",
            en: "Renders <a> when defined, otherwise <span>",
          },
          type: "string",
        },
        {
          name: "class",
          description: { zh: "额外类名", en: "Extra class name" },
          type: "string",
        },
        {
          name: "onClick",
          description: { zh: "点击回调", en: "Click handler" },
          type: "(e: MouseEvent) => void",
        },
        {
          name: "children",
          description: { zh: "节点内容", en: "Item content" },
          type: "JSX.Element",
        },
      ],
    },
    {
      id: "breadcrumb-separator-props",
      title: { zh: "Breadcrumb.Separator", en: "Breadcrumb.Separator" },
      description: {
        zh: "声明式组合写法下的分隔符节点组件。",
        en: "Compound separator element for declarative usage.",
      },
      props: [
        {
          name: "class",
          description: { zh: "额外类名", en: "Extra class name" },
          type: "string",
        },
        {
          name: "children",
          description: { zh: "分隔符内容", en: "Separator content" },
          type: "JSX.Element",
          default: "'/'",
        },
      ],
    },
  ],
  semanticSlots: [
    { slot: "root", description: { zh: "最外层 <nav> 根节点", en: "Outer <nav> root element" } },
    { slot: "list", description: { zh: "<ol> 列表容器", en: "<ol> list container" } },
    {
      slot: "item",
      description: {
        zh: "<li> 单个路径节点（通过 items 渲染时生效）",
        en: "<li> item wrapper (applied when rendering via items)",
      },
    },
    {
      slot: "link",
      description: {
        zh: "路径链接或当前页文本（通过 items 渲染时生效）",
        en: "Anchor link or current span (applied when rendering via items)",
      },
    },
    {
      slot: "separator",
      description: {
        zh: "分隔符节点（通过 items 渲染时生效）",
        en: "Separator element (applied when rendering via items)",
      },
    },
  ],
  designTokens: [
    {
      name: "--s-font-size",
      description: { zh: "面包屑文本与下拉菜单字号", en: "Breadcrumb text and menu font size" },
      type: "number",
      default: "14px",
    },
    {
      name: "--s-line-height",
      description: { zh: "面包屑行高", en: "Breadcrumb line height" },
      type: "number",
      default: "1.5714285714",
    },
    {
      name: "--s-color-text",
      description: {
        zh: "当前页面文字、链接悬停文字及下拉菜单文本色",
        en: "Current item, link hover, and dropdown item text color",
      },
      type: "color",
      default: "rgba(0, 0, 0, 0.88)",
    },
    {
      name: "--s-color-text-tertiary",
      description: {
        zh: "非末级链接与分隔符默认颜色",
        en: "Default color for ancestor links and separators",
      },
      type: "color",
      default: "rgba(0, 0, 0, 0.45)",
    },
    {
      name: "--s-color-text-disabled",
      description: { zh: "禁用下拉菜单项文字色", en: "Disabled dropdown menu item text color" },
      type: "color",
      default: "rgba(0, 0, 0, 0.25)",
    },
    {
      name: "--s-color-bg-text-hover",
      description: {
        zh: "链接、菜单触发器及下拉项悬停背景色",
        en: "Hover pill background for links, triggers, and dropdown items",
      },
      type: "color",
      default: "rgba(0, 0, 0, 0.06)",
    },
    {
      name: "--s-color-bg-elevated",
      description: { zh: "下拉菜单浮层背景色", en: "Dropdown popup surface background" },
      type: "color",
      default: "#ffffff",
    },
    {
      name: "--s-color-bg-elevated-border",
      description: {
        zh: "下拉菜单浮层边框色（暗色模式下为弱描边）",
        en: "Dropdown popup border color (subtle stroke in dark theme)",
      },
      type: "color",
      default: "transparent",
    },
    {
      name: "--s-shadow-secondary",
      description: { zh: "下拉菜单浮层阴影", en: "Dropdown popup elevation shadow" },
      type: "shadow",
      default:
        "0 6px 16px 0 rgba(0, 0, 0, 0.08), 0 3px 6px -4px rgba(0, 0, 0, 0.12), 0 9px 28px 8px rgba(0, 0, 0, 0.05)",
    },
    {
      name: "--s-radius-sm",
      description: { zh: "链接悬停背景与菜单项圆角", en: "Link pill and dropdown item radius" },
      type: "number",
      default: "4px",
    },
    {
      name: "--s-radius-lg",
      description: { zh: "下拉菜单浮层容器圆角", en: "Dropdown popup container radius" },
      type: "number",
      default: "8px",
    },
    {
      name: "--s-z-dropdown",
      description: { zh: "Portal 下拉菜单层级", en: "Portal dropdown z-index" },
      type: "number",
      default: "1050",
    },
  ],
  faq: [
    {
      question: {
        zh: "为什么使用 Breadcrumb.Item 时 classes.item / link / separator 不生效？",
        en: "Why are classes.item, classes.link, and classes.separator ignored with Breadcrumb.Item?",
      },
      answer: {
        zh: "当前实现仅在通过 items 数组渲染时向 item、link 与 separator 注入语义化插槽；组合写法下请直接在 Breadcrumb.Item / Separator 上传递 class。",
        en: "Semantic slot classes and styles for item, link, and separator are only applied in the items renderer. Pass class directly on Breadcrumb.Item / Separator when using compound JSX.",
      },
    },
    {
      question: {
        zh: "传入 params 后，href 或 title 中的 :id 会自动替换吗？",
        en: "Does params automatically replace :id placeholders in href or title?",
      },
      answer: {
        zh: "不会。params 会原样透传给 itemRender(route, params, routes, paths)，请在 itemRender 中按需拼接或替换动态片段。",
        en: "No. params is forwarded directly to itemRender(route, params, routes, paths) so you can interpolate dynamic segments however your router expects.",
      },
    },
    {
      question: {
        zh: "使用 Breadcrumb.Item 时会自动插入分隔符吗？",
        en: "Does Breadcrumb.Item insert separators automatically?",
      },
      answer: {
        zh: "不会。使用组合写法时需要在相邻项之间手动放置 <Breadcrumb.Separator />；如需自动分隔符，请使用 items 属性。",
        en: "No. Insert <Breadcrumb.Separator /> explicitly between compound items, or use the items prop for automatic separators.",
      },
    },
  ],
};

const stepsDoc: ComponentDoc = {
  name: "Steps",
  slug: "steps",
  category: "navigation",
  importName: "Steps",
  title: { zh: "步骤条", en: "Steps" },
  description: {
    zh: "引导用户按照流程完成任务的导航条，支持可点击切换、自定义图标、percent 进度环、垂直/错误态、点状模式、导航型与内联步骤。",
    en: "Guides users through multi-step workflows with clickable switching, custom icons, percent ring, vertical and error states, progress dots, navigation, and inline variants.",
  },
  whenToUse: {
    zh: [
      "当任务复杂或存在先后顺序时，将其拆分为一系列清晰的步骤降低认知负担。",
      "需要在表单向导、审批流程或发布流水线中展示当前进度与异常节点时。",
      "需要在紧凑空间（如表格单元格）使用 inline 内联点状步骤，或在页头使用 navigation 步骤条切换视图时。",
    ],
    en: [
      "When a complex workflow has a clear sequence that benefits from being broken into guided stages.",
      "When displaying active progress or error states in wizards, approvals, or deployment pipelines.",
      "When compact contexts call for inline dot steps or headers use navigation-style step tabs.",
    ],
  },
  howToUse: {
    description: {
      zh: "Steps 仅支持通过 items 数组配置步骤项（无 Steps.Step 子组件）；传入 current 控制当前激活步骤，传入 onChange 即可启用点击与键盘方向键切换。",
      en: "Configure steps through the items array (there is no Steps.Step sub-component). Control the active step via current and pass onChange to enable click and arrow-key navigation.",
    },
    code: `import { Steps } from "sui";

export function App() {
  return (
    <Steps
      current={1}
      items={[
        { title: "Create", description: "Set project details" },
        { title: "Install", description: "Add sui & tokens" },
        { title: "Deploy", description: "Ship to production" },
      ]}
    />
  );
}`,
  },
  demos: [
    {
      id: "interactive",
      title: { zh: "基础步骤切换与内容联动", en: "Switch Step & Content" },
      description: {
        zh: "点击步骤或底部按钮切换当前进度并联动内容面板，支持键盘方向键与回车切换。",
        en: "Click steps or controls to advance through content; supports arrow-key focus and Enter/Space activation.",
      },
      code: `import { createSignal } from "solid-js";
import { Button, Card, Flex, Space, Steps } from "sui";

export function InteractiveStepsDemo() {
  const [current, setCurrent] = createSignal(1);
  const steps = [
    { title: "Create", subTitle: "00:01", description: "Set project details" },
    { title: "Install", subTitle: "00:15", description: "Add sui & tokens" },
    { title: "Deploy", description: "Ship to production" },
  ];

  return (
    <Flex vertical gap="middle">
      <Steps current={current()} onChange={setCurrent} items={steps} />
      <Card size="small" styles={{ root: { background: "var(--s-color-fill-alter)" } }}>
        Current: {steps[current()].title} — {steps[current()].description}
      </Card>
      <Space>
        <Button size="small" disabled={current() <= 0} onClick={() => setCurrent((c) => c - 1)}>
          Previous
        </Button>
        <Button
          size="small"
          type="primary"
          disabled={current() >= steps.length - 1}
          onClick={() => setCurrent((c) => c + 1)}
        >
          Next
        </Button>
      </Space>
    </Flex>
  );
}`,
      render: () => {
        const [cur, setCur] = createSignal(1);
        return (
          <Flex vertical gap="middle">
            <Steps current={cur()} onChange={setCur} items={interactiveSteps()} />
            <Card size="small" styles={{ root: { background: "var(--s-color-fill-alter)" } }}>
              {t(
                `当前步骤：${interactiveSteps()[cur()].title} — ${interactiveSteps()[cur()].description}`,
                `Current: ${interactiveSteps()[cur()].title} — ${interactiveSteps()[cur()].description}`
              )}
            </Card>
            <Space>
              <Button size="small" disabled={cur() <= 0} onClick={() => setCur((c) => c - 1)}>
                {t("上一步", "Previous")}
              </Button>
              <Button
                size="small"
                type="primary"
                disabled={cur() >= 2}
                onClick={() => setCur((c) => c + 1)}
              >
                {t("下一步", "Next")}
              </Button>
            </Space>
          </Flex>
        );
      },
    },
    {
      id: "small-icons",
      title: { zh: "迷你尺寸与自定义图标", en: "Small Size & Custom Icons" },
      description: {
        zh: 'size="small" 使用 24px 圆形徽标，自定义图标自动去除底色与边框。',
        en: "Small size uses 24px badges; custom icons render cleanly without circle backgrounds or borders.",
      },
      code: `import { Flex, Steps } from "sui";
import { SearchIcon, SparklesIcon, UserIcon } from "_utils/icons";

export function SmallAndIconStepsDemo() {
  return (
    <Flex vertical gap="large">
      <Steps
        size="small"
        current={1}
        items={[
          { title: "Finished" },
          { title: "In Progress" },
          { title: "Waiting" },
        ]}
      />
      <Steps
        items={[
          { title: "Login", status: "finish", icon: <UserIcon size={18} /> },
          { title: "Verify", status: "process", icon: <SearchIcon size={18} /> },
          { title: "Done", status: "wait", icon: <SparklesIcon size={18} /> },
        ]}
      />
    </Flex>
  );
}`,
      render: () => (
        <Flex vertical gap="large">
          <Steps
            size="small"
            current={1}
            items={[
              { title: t("已完成", "Finished") },
              { title: t("进行中", "In Progress") },
              { title: t("待处理", "Waiting") },
            ]}
          />
          <Steps
            items={[
              { title: t("登录", "Login"), status: "finish", icon: <UserIcon size={18} /> },
              { title: t("校验", "Verify"), status: "process", icon: <SearchIcon size={18} /> },
              { title: t("完成", "Done"), status: "wait", icon: <SparklesIcon size={18} /> },
            ]}
          />
        </Flex>
      ),
    },
    {
      id: "percent-ring",
      title: { zh: "带进度环的步骤条", en: "Progress Ring (percent)" },
      description: {
        zh: "通过 percent 为当前处于 process 状态的步骤绘制外环进度（dot 与 inline 模式下不显示）。",
        en: "Display an animated progress ring around the active process step (hidden in progressDot and inline modes).",
      },
      code: `import { createSignal } from "solid-js";
import { Button, Flex, Space, Steps } from "sui";

export function PercentStepsDemo() {
  const [percent, setPercent] = createSignal(65);

  return (
    <Flex vertical gap="middle">
      <Steps
        current={1}
        percent={percent()}
        items={[
          { title: "Init", description: "Finished" },
          { title: "Syncing", description: \`\${percent()}%\` },
          { title: "Ready", description: "Pending" },
        ]}
      />
      <Space>
        <Button size="small" onClick={() => setPercent((p) => Math.max(0, p - 15))}>
          -15%
        </Button>
        <Button
          size="small"
          type="primary"
          onClick={() => setPercent((p) => Math.min(100, p + 15))}
        >
          +15%
        </Button>
      </Space>
    </Flex>
  );
}`,
      render: () => {
        const [pct, setPct] = createSignal(65);
        return (
          <Flex vertical gap="middle">
            <Steps
              current={1}
              percent={pct()}
              items={[
                { title: t("初始化", "Init"), description: t("已完成", "Finished") },
                { title: t("同步中", "Syncing"), description: `${pct()}%` },
                { title: t("就绪", "Ready"), description: t("等待中", "Pending") },
              ]}
            />
            <Space>
              <Button size="small" onClick={() => setPct((p) => Math.max(0, p - 15))}>
                -15%
              </Button>
              <Button
                size="small"
                type="primary"
                onClick={() => setPct((p) => Math.min(100, p + 15))}
              >
                +15%
              </Button>
            </Space>
          </Flex>
        );
      },
    },
    {
      id: "vertical-error",
      title: { zh: "垂直布局与错误状态", en: "Vertical & Error Status" },
      description: {
        zh: 'direction="vertical" 用于纵向流程；通过 status="error" 高亮当前异常步骤。',
        en: 'Use direction="vertical" for vertical flows and status="error" to highlight failed steps.',
      },
      code: `import { Flex, Steps } from "sui";

export function VerticalErrorStepsDemo() {
  return (
    <Flex gap="large" wrap>
      <div style={{ flex: "1", "min-width": "220px" }}>
        <Steps
          direction="vertical"
          size="small"
          current={1}
          items={[
            { title: "Submitted", description: "10:15" },
            { title: "Building", description: "10:18" },
            { title: "Published" },
          ]}
        />
      </div>
      <div style={{ flex: "1", "min-width": "220px" }}>
        <Steps
          direction="vertical"
          size="small"
          current={1}
          status="error"
          items={[
            { title: "Upload", description: "OK" },
            { title: "Validation Failed", description: "Missing required key" },
            { title: "Retry" },
          ]}
        />
      </div>
    </Flex>
  );
}`,
      render: () => (
        <Flex gap="large" wrap>
          <div style={{ flex: "1", "min-width": "220px" }}>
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
          <div style={{ flex: "1", "min-width": "220px" }}>
            <Steps
              direction="vertical"
              size="small"
              current={1}
              status="error"
              items={[
                { title: t("上传配置", "Upload"), description: "OK" },
                {
                  title: t("校验失败", "Validation Failed"),
                  description: t("字段缺失", "Missing required key"),
                },
                { title: t("待重试", "Retry") },
              ]}
            />
          </div>
        </Flex>
      ),
    },
    {
      id: "dot-label-vertical",
      title: { zh: "点状模式与标签下置", en: "ProgressDot & Label Placement" },
      description: {
        zh: "progressDot 在水平模式下默认将文案放在圆点下方并居中连接线；也可单独设置 labelPlacement。",
        en: "progressDot defaults to vertical labels beneath centered dots in horizontal mode; labelPlacement can also be set directly.",
      },
      code: `import { Flex, Steps } from "sui";

export function DotAndLabelStepsDemo() {
  return (
    <Flex vertical gap="large">
      <Steps
        progressDot
        current={1}
        items={[
          { title: "Design", description: "Tokens" },
          { title: "Build", description: "Code & tests" },
          { title: "Launch", description: "Rollout" },
        ]}
      />
      <Steps
        labelPlacement="vertical"
        current={1}
        items={[
          { title: "Finished", description: "Step 1" },
          { title: "Processing", description: "Step 2" },
          { title: "Waiting", description: "Step 3" },
        ]}
      />
    </Flex>
  );
}`,
      render: () => (
        <Flex vertical gap="large">
          <Steps
            progressDot
            current={1}
            items={[
              { title: t("设计", "Design"), description: t("规范输出", "Tokens") },
              { title: t("开发", "Build"), description: t("编码与单测", "Code & tests") },
              { title: t("上线", "Launch"), description: t("灰度发布", "Rollout") },
            ]}
          />
          <Steps
            labelPlacement="vertical"
            current={1}
            items={[
              { title: t("已完成", "Finished"), description: "Step 1" },
              { title: t("进行中", "Processing"), description: "Step 2" },
              { title: t("待开始", "Waiting"), description: "Step 3" },
            ]}
          />
        </Flex>
      ),
    },
    {
      id: "navigation-inline",
      title: { zh: "导航型与内联型", en: "Navigation & Inline" },
      description: {
        zh: 'type="navigation" 与 type="inline" 适用于页头步骤切换与表格内紧凑进度展示。',
        en: "Navigation tabs suit header wizards while inline steps fit compact table cells and cards.",
      },
      code: `import { createSignal } from "solid-js";
import { Flex, Steps } from "sui";

export function NavigationInlineStepsDemo() {
  const [navCurrent, setNavCurrent] = createSignal(1);

  return (
    <Flex vertical gap="large">
      <Steps
        type="navigation"
        size="small"
        current={navCurrent()}
        onChange={setNavCurrent}
        items={[
          { title: "Step 1", status: navCurrent() > 0 ? "finish" : undefined },
          { title: "Step 2" },
          { title: "Step 3" },
        ]}
      />
      <Steps
        type="inline"
        current={1}
        items={[{ title: "Step 1" }, { title: "Step 2" }, { title: "Step 3" }]}
      />
    </Flex>
  );
}`,
      render: () => {
        const [navCur, setNavCur] = createSignal(1);
        return (
          <Flex vertical gap="large">
            <Steps
              type="navigation"
              size="small"
              current={navCur()}
              onChange={setNavCur}
              items={[
                { title: t("第一步", "Step 1"), status: navCur() > 0 ? "finish" : undefined },
                { title: t("第二步", "Step 2") },
                { title: t("第三步", "Step 3") },
              ]}
            />
            <Steps
              type="inline"
              current={1}
              items={[{ title: "Step 1" }, { title: "Step 2" }, { title: "Step 3" }]}
            />
          </Flex>
        );
      },
    },
    {
      id: "initial-disabled",
      title: { zh: "起始序号与禁用项", en: "Initial Index & Disabled Steps" },
      description: {
        zh: "通过 initial 设置起始索引（displayed 编号为 initial + index + 1），disabled 项会禁用点击与键盘聚焦。",
        en: "Use initial to offset step indices (displaying initial + index + 1); disabled items block clicks and keyboard focus.",
      },
      code: `import { createSignal } from "solid-js";
import { Button, Flex, Space, Steps } from "sui";

export function InitialDisabledStepsDemo() {
  const [current, setCurrent] = createSignal(2);

  return (
    <Flex vertical gap="middle">
      <Steps
        initial={1}
        current={current()}
        onChange={setCurrent}
        responsive={false}
        items={[
          { title: "Draft", description: "Index 1 (badge 2)" },
          { title: "Review", description: "Index 2 (badge 3)" },
          { title: "Audit", description: "Disabled step", disabled: true },
          { title: "Release", description: "Index 4 (badge 5)" },
        ]}
      />
      <Space>
        <span style={{ "font-size": "13px", color: "var(--s-color-text-secondary)" }}>
          Current index: {current()}
        </span>
        <Button size="small" onClick={() => setCurrent(1)}>
          Reset to 1
        </Button>
      </Space>
    </Flex>
  );
}`,
      render: () => {
        const [current, setCurrent] = createSignal(2);
        return (
          <Flex vertical gap="middle">
            <Steps
              initial={1}
              current={current()}
              onChange={setCurrent}
              responsive={false}
              items={[
                {
                  title: t("草稿", "Draft"),
                  description: t("索引 1（编号 2）", "Index 1 (badge 2)"),
                },
                {
                  title: t("评审", "Review"),
                  description: t("索引 2（编号 3）", "Index 2 (badge 3)"),
                },
                {
                  title: t("审计", "Audit"),
                  description: t("已禁用", "Disabled step"),
                  disabled: true,
                },
                {
                  title: t("发布", "Release"),
                  description: t("索引 4（编号 5）", "Index 4 (badge 5)"),
                },
              ]}
            />
            <Space>
              <span style={{ "font-size": "13px", color: "var(--s-color-text-secondary)" }}>
                {t("当前索引：", "Current index: ")}
                {current()}
              </span>
              <Button size="small" onClick={() => setCurrent(1)}>
                {t("重置为 1", "Reset to 1")}
              </Button>
            </Space>
          </Flex>
        );
      },
    },
    {
      id: "semantic-styles",
      title: { zh: "语义化插槽样式", en: "Semantic Styling" },
      description: {
        zh: "在垂直模式下通过 styles 定制全部 8 个语义化插槽（含 rail 连接轨道）。",
        en: "Customize all 8 semantic slots (including rail) via styles in vertical mode.",
      },
      code: `import { Steps } from "sui";

export function StepsSemanticDemo() {
  return (
    <Steps
      direction="vertical"
      current={1}
      styles={{
        root: {
          padding: "16px",
          background: "var(--s-color-fill-alter)",
          border: "1px solid var(--s-color-border-secondary)",
          "border-radius": "8px",
        },
        icon: { "font-weight": "600" },
        title: { "font-weight": "600" },
        subtitle: { "font-style": "italic" },
        description: { "max-width": "320px" },
        rail: { width: "2px" },
      }}
      items={[
        { title: "Prepare", subTitle: "Done", description: "Gather specs and assets." },
        { title: "Implement", subTitle: "In progress", description: "Build UI and interactions." },
        { title: "Verify", description: "Run lint, checks, and reviews." },
      ]}
    />
  );
}`,
      render: () => (
        <Steps
          direction="vertical"
          current={1}
          styles={{
            root: {
              padding: "16px",
              background: "var(--s-color-fill-alter)",
              border: "1px solid var(--s-color-border-secondary)",
              "border-radius": "8px",
            },
            icon: { "font-weight": "600" },
            title: { "font-weight": "600" },
            subtitle: { "font-style": "italic" },
            description: { "max-width": "320px" },
            rail: { width: "2px" },
          }}
          items={[
            {
              title: t("准备阶段", "Prepare"),
              subTitle: t("已完成", "Done"),
              description: t("整理需求与设计资源。", "Gather specs and assets."),
            },
            {
              title: t("开发阶段", "Implement"),
              subTitle: t("进行中", "In progress"),
              description: t("编写组件与交互逻辑。", "Build UI and interactions."),
            },
            {
              title: t("验收阶段", "Verify"),
              description: t("执行代码检查与评审。", "Run lint, checks, and reviews."),
            },
          ]}
        />
      ),
    },
  ],
  props: [
    {
      name: "items",
      description: { zh: "步骤项配置数组", en: "Array of step item configurations" },
      type: "StepItem[]",
    },
    {
      name: "current",
      description: {
        zh: "当前步骤索引（与 initial + index 比较）",
        en: "Current step index (compared against initial + index)",
      },
      type: "number",
      default: "0",
    },
    {
      name: "initial",
      description: {
        zh: "起始索引，同时影响 displayed 编号与 onChange 回调值",
        en: "Starting index offsetting displayed numbers and onChange values",
      },
      type: "number",
      default: "0",
    },
    {
      name: "direction",
      description: { zh: "步骤条排列方向", en: "Layout direction" },
      type: "'horizontal' | 'vertical'",
      default: "'horizontal'",
    },
    {
      name: "labelPlacement",
      description: {
        zh: "标签位置（vertical 方向强制为 horizontal；progressDot 水平模式下默认为 vertical）",
        en: "Label placement (forced horizontal when direction is vertical; defaults to vertical in horizontal progressDot mode)",
      },
      type: "'horizontal' | 'vertical'",
      default: "'horizontal'",
    },
    {
      name: "size",
      description: { zh: "步骤条尺寸", en: "Visual size" },
      type: "'default' | 'small'",
      default: "'default'",
    },
    {
      name: "status",
      description: {
        zh: "指定当前步骤的状态（覆盖默认的 process）",
        en: "Status applied to the current step (overrides default process)",
      },
      type: "'wait' | 'process' | 'finish' | 'error'",
      default: "'process'",
    },
    {
      name: "type",
      description: { zh: "步骤条外观类型", en: "Visual variant" },
      type: "'default' | 'navigation' | 'inline'",
      default: "'default'",
    },
    {
      name: "progressDot",
      description: {
        zh: "是否启用点状步骤条",
        en: "Render progress dots instead of numbered icons",
      },
      type: "boolean",
      default: "false",
    },
    {
      name: "percent",
      description: {
        zh: "当前 process 步骤外环进度百分比（0-100；progressDot 与 inline 模式不显示）",
        en: "Progress ring percentage (0-100) for the active process step (hidden in progressDot and inline modes)",
      },
      type: "number",
    },
    {
      name: "responsive",
      description: {
        zh: "在窄屏（xs 且小于 sm）下是否自动切换为 vertical 布局",
        en: "Automatically switch to vertical layout below the sm breakpoint (xs && !sm)",
      },
      type: "boolean",
      default: "true",
    },
    {
      name: "onChange",
      description: {
        zh: "点击步骤或按回车/空格时触发，参数为 idx + initial",
        en: "Fired on step click or Enter/Space key with idx + initial",
      },
      type: "(current: number) => void",
    },
    {
      name: "prefixCls",
      description: { zh: "自定义前缀类名", en: "Custom class prefix" },
      type: "string",
      default: '"s-steps"',
    },
    {
      name: "class",
      description: { zh: "根节点额外类名", en: "Additional class name for root element" },
      type: "string",
    },
    {
      name: "style",
      description: { zh: "根节点内联样式", en: "Inline style for root element" },
      type: "JSX.CSSProperties | string",
    },
    {
      name: "classes",
      description: { zh: "语义化插槽类名映射", en: "Semantic slot class map" },
      type: "SemanticClassNames<StepsSlots>",
    },
    {
      name: "styles",
      description: { zh: "语义化插槽内联样式映射", en: "Semantic slot inline style map" },
      type: "SemanticStyles<StepsSlots>",
    },
  ],
  extraTables: [
    {
      id: "steps-item-type",
      title: { zh: "StepItem", en: "StepItem" },
      description: {
        zh: "items 数组中单个步骤项的配置结构。",
        en: "Schema for each step entry in the items array.",
      },
      props: [
        {
          name: "key",
          description: { zh: "步骤项唯一键", en: "Unique step key" },
          type: "string | number",
        },
        {
          name: "title",
          description: { zh: "步骤主标题", en: "Main step title" },
          type: "JSX.Element",
        },
        {
          name: "subTitle",
          description: { zh: "步骤副标题", en: "Secondary subtitle beside the title" },
          type: "JSX.Element",
        },
        {
          name: "description",
          description: { zh: "步骤详细描述", en: "Detailed step description" },
          type: "JSX.Element",
        },
        {
          name: "icon",
          description: {
            zh: "自定义图标；传入后自动去除默认圆形背景与边框",
            en: "Custom icon element; removes default circle background and border",
          },
          type: "JSX.Element",
        },
        {
          name: "status",
          description: {
            zh: "单独指定此步骤状态，优先级高于 current 计算",
            en: "Explicit status overriding automatic calculation from current",
          },
          type: "'wait' | 'process' | 'finish' | 'error'",
        },
        {
          name: "disabled",
          description: {
            zh: "禁用该步骤点击与键盘聚焦",
            en: "Disable clicking and keyboard focus on this step",
          },
          type: "boolean",
          default: "false",
        },
      ],
    },
  ],
  semanticSlots: [
    { slot: "root", description: { zh: "最外层列表根容器", en: "Outer list root container" } },
    { slot: "item", description: { zh: "单个步骤项容器", en: "Single step item wrapper" } },
    {
      slot: "icon",
      description: { zh: "步骤编号、圆点或自定义图标容器", en: "Icon, dot, or badge wrapper" },
    },
    { slot: "content", description: { zh: "文案区容器", en: "Title and description wrapper" } },
    { slot: "title", description: { zh: "主标题容器", en: "Title container" } },
    { slot: "subtitle", description: { zh: "副标题元素", en: "Subtitle element" } },
    { slot: "description", description: { zh: "描述文本元素", en: "Description text element" } },
    {
      slot: "rail",
      description: {
        zh: "连接线轨道（仅 vertical、labelPlacement='vertical' 与 progressDot 模式下可见；navigation 与末项不渲染）",
        en: "Connector rail (visible in vertical, labelPlacement='vertical', and progressDot modes; omitted in navigation mode and the last step)",
      },
    },
  ],
  designTokens: [
    {
      name: "--s-primary",
      description: {
        zh: "进行中图标底色、已完成图标与连接线、进度环与导航下划线色",
        en: "Active badge fill, finish icon/rail, progress ring, and navigation underline color",
      },
      type: "color",
      default: "#1677ff",
    },
    {
      name: "--s-primary-bg",
      description: { zh: "已完成步骤圆形图标背景色", en: "Finish step badge background color" },
      type: "color",
      default: "#e6f4ff",
    },
    {
      name: "--s-primary-bg-hover",
      description: { zh: "inline 模式下已完成圆点颜色", en: "Finish dot color in inline mode" },
      type: "color",
      default: "#bae0ff",
    },
    {
      name: "--s-primary-fg",
      description: { zh: "进行中步骤图标文字色", en: "Process step badge foreground color" },
      type: "color",
      default: "#ffffff",
    },
    {
      name: "--s-error",
      description: {
        zh: "错误状态图标、标题、描述及导航底线颜色",
        en: "Error icon, title, description, and navigation underline color",
      },
      type: "color",
      default: "#ff4d4f",
    },
    {
      name: "--s-color-text",
      description: {
        zh: "进行中与已完成标题及进行中描述文字色",
        en: "Active/finished title and active description text color",
      },
      type: "color",
      default: "rgba(0, 0, 0, 0.88)",
    },
    {
      name: "--s-color-text-secondary",
      description: { zh: "待处理步骤编号文字色", en: "Waiting step badge text color" },
      type: "color",
      default: "rgba(0, 0, 0, 0.65)",
    },
    {
      name: "--s-color-text-tertiary",
      description: {
        zh: "待处理标题、副标题及默认描述文字色",
        en: "Waiting title, subtitle, and default description text color",
      },
      type: "color",
      default: "rgba(0, 0, 0, 0.45)",
    },
    {
      name: "--s-color-text-quaternary",
      description: {
        zh: "待处理圆点与导航箭头图标色",
        en: "Waiting dot and navigation chevron icon color",
      },
      type: "color",
      default: "rgba(0, 0, 0, 0.25)",
    },
    {
      name: "--s-color-fill-secondary",
      description: {
        zh: "待处理圆形图标底色与进度环轨道色",
        en: "Waiting badge fill and progress ring track color",
      },
      type: "color",
      default: "rgba(0, 0, 0, 0.06)",
    },
    {
      name: "--s-color-split",
      description: {
        zh: "连接线默认颜色及 navigation 模式底部分割线",
        en: "Default connector rail and navigation bottom divider color",
      },
      type: "color",
      default: "rgba(5, 5, 5, 0.06)",
    },
    {
      name: "--s-color-bg-text-hover",
      description: {
        zh: "inline 模式可点击步骤悬停背景色",
        en: "Hover fill for clickable inline steps",
      },
      type: "color",
      default: "rgba(0, 0, 0, 0.06)",
    },
    {
      name: "--s-font-size",
      description: {
        zh: "默认编号、副标题与描述字号",
        en: "Badge, subtitle, and description font size",
      },
      type: "number",
      default: "14px",
    },
    {
      name: "--s-line-height",
      description: { zh: "描述文本行高", en: "Description text line height" },
      type: "number",
      default: "1.5714285714",
    },
    {
      name: "--s-radius",
      description: { zh: "inline 模式步骤项圆角", en: "Inline step item border radius" },
      type: "number",
      default: "6px",
    },
  ],
  faq: [
    {
      question: {
        zh: "为什么默认水平 Steps 中 classes.rail / styles.rail 没有生效？",
        en: "Why do classes.rail / styles.rail have no visible effect in default horizontal Steps?",
      },
      answer: {
        zh: "在 type='default'、direction='horizontal' 且 labelPlacement='horizontal' 时，连接线由 .s-steps-item-title::after 绘制，.s-steps-item-rail 被设为 display: none。如需自定义轨道样式，请切换至 direction='vertical'、labelPlacement='vertical' 或 progressDot 模式。",
        en: "In default horizontal layout with horizontal labels, the connector is drawn by .s-steps-item-title::after and .s-steps-item-rail is hidden via display: none. Switch to direction='vertical', labelPlacement='vertical', or progressDot to style the rail slot.",
      },
    },
    {
      question: {
        zh: "为什么水平步骤条在窄屏下会自动变成垂直排列？",
        en: "Why do horizontal steps automatically stack vertically on narrow viewports?",
      },
      answer: {
        zh: "responsive 属性默认为 true，当断点处于 xs 且小于 sm 时自动切换为 vertical。如需在移动端保持水平布局，请显式传入 responsive={false}。",
        en: "responsive defaults to true and switches to vertical below the sm breakpoint (xs && !sm). Pass responsive={false} to keep horizontal layout on small screens.",
      },
    },
    {
      question: {
        zh: "为什么设置了 percent 却看不到进度环？",
        en: "Why is the percent progress ring not rendered?",
      },
      answer: {
        zh: "进度环仅在当前步骤 status === 'process'、未开启 progressDot 且 type !== 'inline' 时显示。",
        en: "The SVG ring only renders on steps with status === 'process' when progressDot is false and type !== 'inline'.",
      },
    },
  ],
};

export const navigationDocs: ComponentDoc[] = [
  anchorDoc,
  breadcrumbDoc,
  dropdownDoc,
  menuDoc,
  paginationDoc,
  stepsDoc,
  tabsDoc,
];
