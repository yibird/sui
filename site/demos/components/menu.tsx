import { createSignal } from "solid-js";
import { Button, Divider, Flex, Menu, message, Space, Switch } from "@s-design/sui";
import type { ItemType, MenuMode, MenuTheme } from "@s-design/sui";
import { t } from "../../state";
import type { ComponentDoc } from "../types";

const MailSvg = () => (
  <svg
    width="14"
    height="14"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="2"
  >
    <rect x="3" y="5" width="18" height="14" rx="2" />
    <path d="m3 7 9 6 9-6" />
  </svg>
);

const AppSvg = () => (
  <svg
    width="14"
    height="14"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="2"
  >
    <rect x="3" y="3" width="7" height="7" rx="1" />
    <rect x="14" y="3" width="7" height="7" rx="1" />
    <rect x="3" y="14" width="7" height="7" rx="1" />
    <rect x="14" y="14" width="7" height="7" rx="1" />
  </svg>
);

const GearSvg = () => (
  <svg
    width="14"
    height="14"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="2"
  >
    <circle cx="12" cy="12" r="3" />
    <path d="M12 2v3m0 14v3M2 12h3m14 0h3" />
  </svg>
);

const createNavItems = (): ItemType[] => [
  { key: "mail", label: "Navigation One", icon: <MailSvg /> },
  { key: "app", label: "Navigation Two", icon: <AppSvg />, disabled: true },
  {
    key: "SubMenu",
    label: "Navigation Three - Submenu",
    icon: <GearSvg />,
    children: [
      {
        type: "group",
        label: "Item 1",
        children: [
          { key: "setting:1", label: "Option 1" },
          { key: "setting:2", label: "Option 2" },
        ],
      },
      {
        type: "group",
        label: "Item 2",
        children: [
          { key: "setting:3", label: "Option 3" },
          { key: "setting:4", label: "Option 4" },
        ],
      },
    ],
  },
  { key: "alipay", label: "Navigation Four" },
];

const createInlineItems = (): ItemType[] => [
  {
    key: "sub1",
    label: "Navigation One",
    icon: <MailSvg />,
    children: [
      {
        type: "group",
        key: "g1",
        label: "Item 1",
        children: [
          { key: "1", label: "Option 1" },
          { key: "2", label: "Option 2" },
        ],
      },
      {
        type: "group",
        key: "g2",
        label: "Item 2",
        children: [
          { key: "3", label: "Option 3" },
          { key: "4", label: "Option 4" },
        ],
      },
    ],
  },
  {
    key: "sub2",
    label: "Navigation Two",
    icon: <AppSvg />,
    children: [
      { key: "5", label: "Option 5" },
      { key: "6", label: "Option 6" },
      {
        key: "sub3",
        label: "Submenu",
        children: [
          { key: "7", label: "Option 7" },
          { key: "8", label: "Option 8" },
        ],
      },
    ],
  },
  { type: "divider" },
  {
    key: "sub4",
    label: "Navigation Three",
    icon: <GearSvg />,
    children: [
      { key: "9", label: "Option 9" },
      { key: "10", label: "Option 10" },
    ],
  },
];

export const menuDoc: ComponentDoc = {
  name: "Menu",
  slug: "menu",
  category: "navigation",
  importName: "Menu",
  subComponents: ["Menu.Item", "Menu.SubMenu", "Menu.ItemGroup", "Menu.Divider"],
  title: { zh: "导航菜单", en: "Menu" },
  description: {
    zh: "为页面和功能提供导航的菜单列表。",
    en: "A versatile menu for navigation.",
  },
  whenToUse: {
    zh: [
      "导航菜单是一个网站的灵魂，用户依赖导航在各个页面中进行跳转。",
      "一般分为顶部导航和侧边导航，顶部导航提供全局性的类目和功能，侧边导航提供多级结构来收纳和排列网站架构。",
    ],
    en: [
      "Navigation is crucial for users to move between pages.",
      "Use horizontal mode for top navigation and inline/vertical mode for side navigation.",
    ],
  },
  howToUse: {
    description: {
      zh: "推荐使用 items 数组配置菜单结构；支持 horizontal / vertical / inline 三种模式、light / dark 主题及子菜单折叠动画。",
      en: "Use items array for menu configuration across horizontal, vertical, and inline modes with light/dark themes.",
    },
    code: `import { Menu } from "@s-design/sui";

export function App() {
  return (
    <Menu
      mode="horizontal"
      defaultSelectedKeys={["mail"]}
      items={[
        { key: "mail", label: "Home" },
        { key: "app", label: "Products" },
        { key: "setting", label: "Settings", children: [{ key: "s1", label: "Profile" }] },
      ]}
    />
  );
}`,
  },
  demos: [
    {
      id: "horizontal",
      title: { zh: "顶部导航", en: "Top Navigation" },
      description: { zh: "水平的顶部导航菜单。", en: "Horizontal top navigation menu." },
      code: `import { createSignal } from "solid-js";
import { Menu } from "@s-design/sui";

export function Demo() {
  const [current, setCurrent] = createSignal("mail");
  return (
    <Menu
      mode="horizontal"
      selectedKeys={[current()]}
      onClick={(e) => setCurrent(e.key)}
      items={[
        { key: "mail", label: "Navigation One" },
        { key: "app", label: "Navigation Two", disabled: true },
        { key: "sub", label: "Submenu", children: [{ key: "o1", label: "Option 1" }] },
      ]}
    />
  );
}`,
      render: () => {
        const [current, setCurrent] = createSignal("mail");
        return (
          <Menu
            mode="horizontal"
            selectedKeys={[current()]}
            onClick={(e) => setCurrent(e.key)}
            items={createNavItems()}
          />
        );
      },
    },
    {
      id: "inline",
      title: { zh: "内嵌菜单", en: "Inline menu" },
      description: {
        zh: "垂直菜单，子菜单内嵌在菜单区域。",
        en: "Vertical menu with inline submenus.",
      },
      code: `import { Menu } from "@s-design/sui";

export function Demo() {
  return (
    <Menu
      mode="inline"
      style={{ width: "256px" }}
      defaultSelectedKeys={["1"]}
      defaultOpenKeys={["sub1"]}
      items={[
        { key: "sub1", label: "Navigation One", children: [{ key: "1", label: "Option 1" }, { key: "2", label: "Option 2" }] },
        { key: "sub2", label: "Navigation Two", children: [{ key: "3", label: "Option 3" }] },
      ]}
    />
  );
}`,
      render: () => (
        <Menu
          mode="inline"
          style={{ width: "256px" }}
          defaultSelectedKeys={["1"]}
          defaultOpenKeys={["sub1"]}
          items={createInlineItems()}
        />
      ),
    },
    {
      id: "inline-collapsed",
      title: { zh: "缩起内嵌菜单", en: "Collapsed inline menu" },
      description: { zh: "内嵌菜单可以被缩起/展开。", en: "Inline menu could be collapsed." },
      code: `import { createSignal } from "solid-js";
import { Button, Menu } from "@s-design/sui";

export function Demo() {
  const [collapsed, setCollapsed] = createSignal(false);
  return (
    <div style={{ width: collapsed() ? "80px" : "240px" }}>
      <Button type="primary" size="small" onClick={() => setCollapsed((v) => !v)}>
        {collapsed() ? "Expand" : "Collapse"}
      </Button>
      <Menu
        mode="inline"
        theme="dark"
        inlineCollapsed={collapsed()}
        defaultSelectedKeys={["1"]}
        defaultOpenKeys={["sub1"]}
        items={[
          { key: "1", label: "Option 1" },
          { key: "sub1", label: "Submenu", children: [{ key: "2", label: "Option 2" }] },
        ]}
      />
    </div>
  );
}`,
      render: () => {
        const [collapsed, setCollapsed] = createSignal(false);
        return (
          <Flex vertical gap="small" align="start">
            <Button type="primary" size="small" onClick={() => setCollapsed((v) => !v)}>
              {collapsed() ? t("展开", "Expand") : t("收起", "Collapse")}
            </Button>
            <Menu
              mode="inline"
              theme="dark"
              inlineCollapsed={collapsed()}
              style={{ width: collapsed() ? "80px" : "240px" }}
              defaultSelectedKeys={["1"]}
              defaultOpenKeys={["sub1"]}
              items={[
                { key: "1", label: "Option 1", icon: <MailSvg /> },
                { key: "2", label: "Option 2", icon: <AppSvg /> },
                {
                  key: "sub1",
                  label: "Navigation",
                  icon: <GearSvg />,
                  children: [
                    { key: "3", label: "Option 3" },
                    { key: "4", label: "Option 4" },
                  ],
                },
              ]}
            />
          </Flex>
        );
      },
    },
    {
      id: "tooltip",
      title: { zh: "菜单项提示", en: "Menu item tooltip" },
      description: {
        zh: "inlineCollapsed 时通过 tooltip={false} 可禁用悬浮标题提示。",
        en: "Disable collapsed item title tooltips with tooltip={false}.",
      },
      code: `import { Menu } from "@s-design/sui";

export function Demo() {
  return (
    <Menu
      mode="inline"
      inlineCollapsed
      tooltip={false}
      items={[
        { key: "1", label: "Home" },
        { key: "2", label: "Settings" },
      ]}
    />
  );
}`,
      render: () => (
        <Space size="large" align="start">
          <Menu
            mode="inline"
            inlineCollapsed
            items={[
              { key: "1", label: "With title", icon: <MailSvg /> },
              { key: "2", label: "Dashboard", icon: <AppSvg /> },
            ]}
          />
          <Menu
            mode="inline"
            inlineCollapsed
            tooltip={false}
            items={[
              { key: "1", label: "No title", icon: <MailSvg /> },
              { key: "2", label: "Hidden tip", icon: <AppSvg /> },
            ]}
          />
        </Space>
      ),
    },
    {
      id: "sider-current",
      title: { zh: "只展开当前父级菜单", en: "Open current submenu only" },
      description: {
        zh: "受控 openKeys 实现手风琴式菜单展开。",
        en: "Accordion behavior via controlled openKeys.",
      },
      code: `import { createSignal } from "solid-js";
import { Menu } from "@s-design/sui";

export function Demo() {
  const [openKeys, setOpenKeys] = createSignal(["sub1"]);
  return (
    <Menu
      mode="inline"
      style={{ width: "256px" }}
      openKeys={openKeys()}
      onOpenChange={(keys) => setOpenKeys(keys.slice(-1))}
      items={[
        { key: "sub1", label: "Section 1", children: [{ key: "1", label: "Item 1" }] },
        { key: "sub2", label: "Section 2", children: [{ key: "2", label: "Item 2" }] },
      ]}
    />
  );
}`,
      render: () => {
        const [openKeys, setOpenKeys] = createSignal(["sub1"]);
        return (
          <Menu
            mode="inline"
            style={{ width: "256px" }}
            openKeys={openKeys()}
            onOpenChange={(keys) => setOpenKeys(keys.slice(-1))}
            items={createInlineItems()}
          />
        );
      },
    },
    {
      id: "vertical",
      title: { zh: "垂直菜单", en: "Vertical menu" },
      description: { zh: "子菜单是弹出的形式。", en: "Submenus open as floating popups." },
      code: `import { Menu } from "@s-design/sui";

export function Demo() {
  return (
    <Menu
      mode="vertical"
      style={{ width: "240px" }}
      items={[
        { key: "sub1", label: "Navigation One", children: [{ key: "1", label: "Option 1" }] },
        { key: "sub2", label: "Navigation Two", children: [{ key: "2", label: "Option 2" }] },
      ]}
    />
  );
}`,
      render: () => <Menu mode="vertical" style={{ width: "240px" }} items={createInlineItems()} />,
    },
    {
      id: "theme",
      title: { zh: "主题", en: "Menu Themes" },
      description: { zh: "内建 light 和 dark 两套主题。", en: "Built-in light and dark themes." },
      code: `import { createSignal } from "solid-js";
import { Menu, Switch } from "@s-design/sui";

export function Demo() {
  const [theme, setTheme] = createSignal<"light" | "dark">("dark");
  return (
    <>
      <Switch checked={theme() === "dark"} onChange={(v) => setTheme(v ? "dark" : "light")} />
      <Menu theme={theme()} mode="inline" style={{ width: "256px" }} items={[]} />
    </>
  );
}`,
      render: () => {
        const [theme, setTheme] = createSignal<MenuTheme>("dark");
        return (
          <Flex vertical gap="small" align="start">
            <Switch
              checked={theme() === "dark"}
              checkedChildren="Dark"
              unCheckedChildren="Light"
              onChange={(v) => setTheme(v ? "dark" : "light")}
            />
            <Menu
              theme={theme()}
              mode="inline"
              style={{ width: "256px" }}
              defaultSelectedKeys={["1"]}
              defaultOpenKeys={["sub1"]}
              items={createInlineItems()}
            />
          </Flex>
        );
      },
    },
    {
      id: "submenu-theme",
      title: { zh: "子菜单主题", en: "SubMenu theme" },
      description: {
        zh: "通过 SubMenu.theme 单独覆盖子菜单的主题色。",
        en: "Override theme per SubMenu.",
      },
      code: `import { Menu } from "@s-design/sui";

export function Demo() {
  return (
    <Menu
      theme="dark"
      mode="vertical"
      style={{ width: "240px" }}
      items={[
        { key: "sub1", label: "Light SubMenu", theme: "light", children: [{ key: "1", label: "Light Item" }] },
        { key: "sub2", label: "Dark SubMenu", children: [{ key: "2", label: "Dark Item" }] },
      ]}
    />
  );
}`,
      render: () => (
        <Menu
          theme="dark"
          mode="vertical"
          style={{ width: "240px" }}
          items={[
            {
              key: "sub1",
              label: "Light SubMenu",
              theme: "light",
              icon: <MailSvg />,
              children: [{ key: "1", label: "Light Item" }],
            },
            {
              key: "sub2",
              label: "Dark SubMenu",
              icon: <AppSvg />,
              children: [{ key: "2", label: "Dark Item" }],
            },
          ]}
        />
      ),
    },
    {
      id: "switch-mode",
      title: { zh: "切换菜单类型", en: "Switch the menu type" },
      description: {
        zh: "动态切换 vertical / inline 模式与 theme。",
        en: "Switch between inline and vertical modes dynamically.",
      },
      code: `import { createSignal } from "solid-js";
import { Menu, Switch } from "@s-design/sui";

export function Demo() {
  const [mode, setMode] = createSignal<"inline" | "vertical">("inline");
  return (
    <>
      <Switch onChange={(v) => setMode(v ? "vertical" : "inline")} />
      <Menu mode={mode()} style={{ width: "256px" }} items={[]} />
    </>
  );
}`,
      render: () => {
        const [mode, setMode] = createSignal<MenuMode>("inline");
        const [theme, setTheme] = createSignal<MenuTheme>("light");
        return (
          <Flex vertical gap="small" align="start">
            <Space>
              <Switch
                checked={mode() === "vertical"}
                checkedChildren="Vertical"
                unCheckedChildren="Inline"
                onChange={(v) => setMode(v ? "vertical" : "inline")}
              />
              <Divider orientation="vertical" />
              <Switch
                checked={theme() === "dark"}
                checkedChildren="Dark"
                unCheckedChildren="Light"
                onChange={(v) => setTheme(v ? "dark" : "light")}
              />
            </Space>
            <Menu
              mode={mode()}
              theme={theme()}
              style={{ width: "256px" }}
              defaultSelectedKeys={["1"]}
              items={createInlineItems()}
            />
          </Flex>
        );
      },
    },
    {
      id: "sfc",
      title: { zh: "声明式子组件模式", en: "Declarative Subcomponents" },
      description: {
        zh: "使用 Menu.Item / Menu.SubMenu / Menu.ItemGroup / Menu.Divider 组合。",
        en: "Compose using Menu.Item, Menu.SubMenu, Menu.ItemGroup, and Menu.Divider.",
      },
      code: `import { Menu } from "@s-design/sui";

export function Demo() {
  return (
    <Menu mode="inline" style={{ width: "240px" }} defaultOpenKeys={["sub1"]}>
      <Menu.Item key="home">Home</Menu.Item>
      <Menu.SubMenu key="sub1" title="Settings">
        <Menu.ItemGroup title="Account">
          <Menu.Item key="profile">Profile</Menu.Item>
          <Menu.Divider />
          <Menu.Item key="danger" danger>Delete</Menu.Item>
        </Menu.ItemGroup>
      </Menu.SubMenu>
    </Menu>
  );
}`,
      render: () => (
        <Menu
          mode="inline"
          style={{ width: "240px" }}
          defaultOpenKeys={["sub1"]}
          defaultSelectedKeys={["profile"]}
        >
          <Menu.Item key="home" icon={<MailSvg />}>
            Home
          </Menu.Item>
          <Menu.SubMenu key="sub1" title="Settings" icon={<GearSvg />}>
            <Menu.ItemGroup title="Account">
              <Menu.Item key="profile">Profile</Menu.Item>
              <Menu.Divider />
              <Menu.Item key="danger" danger>
                Delete
              </Menu.Item>
            </Menu.ItemGroup>
          </Menu.SubMenu>
        </Menu>
      ),
    },
    {
      id: "slot-render",
      title: { zh: "自定义渲染（items 模式）", en: "Custom Render (labelRender / extraRender)" },
      description: {
        zh: "通过 labelRender、iconRender、extraRender 统一自定义菜单项。",
        en: "Customize items uniformly with labelRender, iconRender, and extraRender.",
      },
      code: `import { Menu } from "@s-design/sui";

export function Demo() {
  return (
    <Menu
      mode="inline"
      style={{ width: "240px" }}
      labelRender={(item) => <strong>{"label" in item ? item.label : ""}</strong>}
      extraRender={() => <span>NEW</span>}
      items={[
        { key: "1", label: "Overview" },
        { key: "2", label: "Analytics" },
      ]}
    />
  );
}`,
      render: () => (
        <Menu
          mode="inline"
          style={{ width: "240px" }}
          labelRender={(item) => <strong>{"label" in item ? item.label : ""}</strong>}
          extraRender={(item) =>
            item.key === "1" ? <span style={{ color: "var(--s-primary)" }}>NEW</span> : null
          }
          items={[
            { key: "1", label: "Overview", icon: <AppSvg /> },
            { key: "2", label: "Analytics", icon: <MailSvg /> },
          ]}
        />
      ),
    },
    {
      id: "style-class",
      title: { zh: "自定义语义结构的样式和类", en: "Custom semantic dom styling" },
      description: {
        zh: "通过 classes / styles 支持 root、list、item、itemIcon、itemTitle、subMenu.*、popup 语义槽。",
        en: "Customize semantic slots including nested subMenu.* and popup.",
      },
      code: `import { Menu } from "@s-design/sui";

export function Demo() {
  return (
    <Menu
      mode="inline"
      style={{ width: "240px" }}
      styles={{
        root: { "border-radius": "10px", border: "1px solid var(--s-color-border-secondary)" },
        item: { "border-radius": "6px" },
        subMenu: { list: { background: "var(--s-color-fill-quaternary)" } },
      }}
      defaultOpenKeys={["sub1"]}
      items={[{ key: "sub1", label: "Group", children: [{ key: "1", label: "Child" }] }]}
    />
  );
}`,
      render: () => (
        <Menu
          mode="inline"
          style={{ width: "240px" }}
          defaultOpenKeys={["sub1"]}
          styles={{
            root: { "border-radius": "10px", border: "1px solid var(--s-color-border-secondary)" },
            item: { "border-radius": "6px" },
            subMenu: { list: { background: "var(--s-color-fill-quaternary)" } },
          }}
          items={[
            { key: "1", label: "Dashboard", icon: <AppSvg /> },
            {
              key: "sub1",
              label: "Team",
              icon: <GearSvg />,
              children: [{ key: "2", label: "Members" }],
            },
          ]}
        />
      ),
    },
    {
      id: "custom-popup-render",
      title: { zh: "自定义弹出框", en: "Custom popup render" },
      description: {
        zh: "通过 popupRender 包裹垂直/水平模式下的子菜单弹出容器。",
        en: "Wrap floating submenu popups with popupRender.",
      },
      code: `import { Menu } from "@s-design/sui";

export function Demo() {
  return (
    <Menu
      mode="horizontal"
      popupRender={(node) => (
        <div style={{ padding: "8px", background: "var(--s-color-bg-elevated)", "border-radius": "10px", "box-shadow": "var(--s-shadow-secondary)" }}>
          <div style={{ padding: "4px 8px", "font-size": "12px", opacity: 0.7 }}>Custom Header</div>
          {node}
        </div>
      )}
      items={[
        { key: "tools", label: "Tools", children: [{ key: "t1", label: "Formatter" }, { key: "t2", label: "Linter" }] },
      ]}
    />
  );
}`,
      render: () => (
        <Menu
          mode="horizontal"
          popupRender={(node) => (
            <div
              style={{
                padding: "6px",
                background: "var(--s-color-bg-elevated)",
                "border-radius": "10px",
                "box-shadow": "var(--s-shadow-secondary)",
              }}
            >
              <div
                style={{
                  padding: "4px 10px",
                  "font-size": "12px",
                  color: "var(--s-color-text-tertiary)",
                }}
              >
                {t("自定义弹层头部", "Custom Header")}
              </div>
              {node}
            </div>
          )}
          onClick={({ key }) => message.info(`Selected ${key}`)}
          items={[
            {
              key: "tools",
              label: "Tools",
              icon: <GearSvg />,
              children: [
                { key: "t1", label: "Formatter" },
                { key: "t2", label: "Linter" },
                { key: "t3", label: "Danger Action", danger: true },
              ],
            },
            { key: "docs", label: "Docs", icon: <MailSvg /> },
          ]}
        />
      ),
    },
    {
      id: "horizontal-dark",
      title: { zh: "暗色顶部导航", en: "Dark Horizontal Navigation" },
      description: {
        zh: "水平的暗色顶部导航菜单。",
        en: "Horizontal dark top navigation menu.",
      },
      code: `import { createSignal } from "solid-js";
import { Menu, type ItemType } from "@s-design/sui";

const items: ItemType[] = [
  { label: "Navigation One", key: "mail" },
  { label: "Navigation Two", key: "app", disabled: true },
  {
    label: "Navigation Three - Submenu",
    key: "SubMenu",
    children: [
      {
        type: "group",
        label: "Item 1",
        children: [
          { label: "Option 1", key: "setting:1" },
          { label: "Option 2", key: "setting:2" },
        ],
      },
      {
        type: "group",
        label: "Item 2",
        children: [
          { label: "Option 3", key: "setting:3" },
          { label: "Option 4", key: "setting:4" },
        ],
      },
    ],
  },
  {
    key: "alipay",
    label: (
      <a href="https://ant.design" target="_blank" rel="noopener noreferrer">
        Navigation Four - Link
      </a>
    ),
  },
];

export function MenuHorizontalDarkDemo() {
  const [current, setCurrent] = createSignal("mail");
  return (
    <Menu
      selectedKeys={[current()]}
      mode="horizontal"
      theme="dark"
      items={items}
      onClick={(e) => setCurrent(e.key)}
    />
  );
}`,
      render: () => {
        const [current, setCurrent] = createSignal("mail");
        return (
          <Menu
            selectedKeys={[current()]}
            mode="horizontal"
            theme="dark"
            items={createNavItems()}
            onClick={(e) => setCurrent(e.key)}
          />
        );
      },
    },
  ],
  props: [
    {
      name: "items",
      description: { zh: "菜单内容配置", en: "Menu item list" },
      type: "ItemType[]",
    },
    {
      name: "mode",
      description: { zh: "菜单类型", en: "Mode of menu" },
      type: '"vertical" | "horizontal" | "inline"',
      default: '"vertical"',
    },
    {
      name: "theme",
      description: { zh: "主题颜色", en: "Color theme" },
      type: '"light" | "dark"',
      default: '"light"',
    },
    {
      name: "selectedKeys",
      description: { zh: "受控选中项 key 数组", en: "Selected item keys" },
      type: "string[]",
    },
    {
      name: "defaultSelectedKeys",
      description: { zh: "默认选中项 key 数组", en: "Initial selected keys" },
      type: "string[]",
    },
    {
      name: "openKeys",
      description: { zh: "受控展开的 SubMenu key 数组", en: "Open SubMenu keys" },
      type: "string[]",
    },
    {
      name: "defaultOpenKeys",
      description: { zh: "默认展开的 SubMenu key 数组", en: "Initial open keys" },
      type: "string[]",
    },
    {
      name: "inlineCollapsed",
      description: { zh: "inline 模式是否收起", en: "Collapse inline menu" },
      type: "boolean",
      default: "false",
    },
    {
      name: "inlineIndent",
      description: { zh: "inline 缩进宽度", en: "Indent width for inline items" },
      type: "number",
      default: "24",
    },
    {
      name: "selectable",
      description: { zh: "是否允许选中", en: "Allow selecting menu items" },
      type: "boolean",
      default: "true",
    },
    {
      name: "multiple",
      description: { zh: "是否允许多选", en: "Allow multiple selection" },
      type: "boolean",
      default: "false",
    },
    {
      name: "tooltip",
      description: {
        zh: "设为 false 可关闭收起态悬浮标题",
        en: "Disable collapsed title tooltip with false",
      },
      type: "false | Record<string, any>",
    },
    {
      name: "forceSubMenuRender",
      description: { zh: "展示前预先渲染子菜单 DOM", en: "Pre-render submenu DOM" },
      type: "boolean",
      default: "false",
    },
    {
      name: "triggerSubMenuAction",
      description: { zh: "子菜单触发行为", en: "Submenu open trigger" },
      type: '"hover" | "click"',
      default: '"hover"',
    },
    {
      name: "subMenuOpenDelay",
      description: { zh: "移入展开延时（秒）", en: "Open delay (s)" },
      type: "number",
      default: "0.1",
    },
    {
      name: "subMenuCloseDelay",
      description: { zh: "移出关闭延时（秒）", en: "Close delay (s)" },
      type: "number",
      default: "0.1",
    },
    {
      name: "labelRender",
      description: { zh: "自定义菜单项标签渲染", en: "Custom label renderer" },
      type: "(item: ItemType) => JSX.Element",
    },
    {
      name: "iconRender",
      description: { zh: "自定义菜单项图标渲染", en: "Custom icon renderer" },
      type: "(item: ItemType) => JSX.Element",
    },
    {
      name: "extraRender",
      description: { zh: "自定义额外内容渲染", en: "Custom extra renderer" },
      type: "(item: ItemType) => JSX.Element",
    },
    {
      name: "popupRender",
      description: { zh: "自定义子菜单弹层", en: "Custom submenu popup renderer" },
      type: "(node, info) => JSX.Element",
    },
    {
      name: "getPopupContainer",
      description: { zh: "弹出层挂载容器", en: "Popup container getter" },
      type: "(triggerNode?: HTMLElement) => HTMLElement",
    },
    {
      name: "ref",
      description: { zh: "获取实例句柄（含 focus 方法）", en: "Imperative ref with focus()" },
      type: "(api: MenuRef) => void",
    },
    {
      name: "classes",
      description: { zh: "语义化类名（支持 subMenu.* 嵌套）", en: "Semantic class names" },
      type: "MenuClassNamesType",
    },
    {
      name: "styles",
      description: { zh: "语义化样式（支持 subMenu.* 嵌套）", en: "Semantic inline styles" },
      type: "MenuStylesType",
    },
    {
      name: "onClick",
      description: { zh: "点击菜单项回调", en: "Item click handler" },
      type: "(info: MenuInfo) => void",
    },
    {
      name: "onSelect",
      description: { zh: "选中菜单项回调", en: "Item select handler" },
      type: "(info: SelectInfo) => void",
    },
    {
      name: "onDeselect",
      description: { zh: "取消选中回调（多选模式）", en: "Item deselect handler" },
      type: "(info: SelectInfo) => void",
    },
    {
      name: "onOpenChange",
      description: { zh: "子菜单展开变化回调", en: "Submenu open state change handler" },
      type: "(openKeys: string[]) => void",
    },
  ],
  semanticSlots: [
    { slot: "root", description: { zh: "根 ul 容器", en: "Root ul element" } },
    { slot: "list", description: { zh: "根 ul 列表容器", en: "Root ul list container" } },
    { slot: "item", description: { zh: "菜单项 li", en: "Menu item li" } },
    { slot: "itemIcon", description: { zh: "菜单项图标", en: "Item icon" } },
    { slot: "itemContent", description: { zh: "菜单项文本内容", en: "Item text content" } },
    { slot: "itemTitle", description: { zh: "菜单项或子菜单标题", en: "Item or submenu title" } },
    { slot: "subMenu", description: { zh: "子菜单容器", en: "SubMenu wrapper" } },
    { slot: "subMenu.list", description: { zh: "子菜单列表 ul 容器", en: "SubMenu ul list" } },
    { slot: "subMenu.item", description: { zh: "子菜单内部项 li", en: "SubMenu item li" } },
    { slot: "subMenu.itemIcon", description: { zh: "子菜单内部项图标", en: "SubMenu item icon" } },
    {
      slot: "subMenu.itemContent",
      description: { zh: "子菜单内部项内容", en: "SubMenu item content" },
    },
    {
      slot: "subMenu.itemTitle",
      description: { zh: "子菜单内部项或嵌套标题", en: "SubMenu item or nested title" },
    },
    { slot: "popup", description: { zh: "子菜单浮层 ul", en: "Submenu popup list" } },
  ],
  designTokens: [
    {
      name: "--s-menu-dark-bg",
      description: { zh: "暗色主题菜单背景", en: "Dark theme background" },
      type: "color",
      default: "#001529",
    },
    {
      name: "--s-primary-bg",
      description: { zh: "浅色选中项背景", en: "Light selected background" },
      type: "color",
      default: "#e6f4ff",
    },
  ],
  faq: [
    {
      question: {
        zh: "inlineCollapsed 时已展开的子菜单会如何处理？",
        en: "What happens to open inline submenus on collapse?",
      },
      answer: {
        zh: "收起时会自动记录并清空 openKeys，避免子菜单直接弹出浮层；再次展开时会自动恢复先前展开的分组。",
        en: "Open keys are saved and cleared on collapse, then restored automatically when expanded again.",
      },
    },
  ],
};
