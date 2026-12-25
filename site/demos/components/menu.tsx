import { createSignal } from "solid-js";
import { Button, Flex, Menu, message, Space, Tag, type ItemType } from "@sui";
import {
  BellIcon,
  CalendarIcon,
  FileTextIcon,
  FolderIcon,
  MenuIcon,
  PaletteIcon,
  SparklesIcon,
  TrashIcon,
  UserIcon,
} from "_utils/icons";
import { t } from "../../state";
import type { ComponentDoc } from "../types";

export const menuDoc: ComponentDoc = {
  name: "Menu",
  slug: "menu",
  category: "navigation",
  importName: "Menu",
  subComponents: ["Menu.Item", "Menu.SubMenu", "Menu.ItemGroup", "Menu.Divider"],
  title: { zh: "导航菜单", en: "Menu" },
  description: {
    zh: "为页面和功能提供导航的菜单列表，支持横向顶栏、纵向弹出与内嵌折叠侧边栏，以及深浅双色主题和完整键盘导航。",
    en: "Versatile navigation menu supporting horizontal top bars, vertical popups, collapsible inline sidebars, light/dark themes, and keyboard navigation.",
  },
  whenToUse: {
    zh: [
      "构建网站顶部一级导航栏或中后台左侧多级菜单栏时。",
      "需要收起侧边栏（inlineCollapsed）并以浮层形式弹出二级菜单时。",
      "需要受控同步选中项、展开项或配置手风琴单展开模式时。",
    ],
    en: [
      "When building top-level horizontal headers or multi-level vertical sidebars.",
      "When sidebars collapse to icon rails with hover/click popup submenus.",
      "When controlling selectedKeys, openKeys, or single-open accordion behavior.",
    ],
  },
  howToUse: {
    description: {
      zh: "推荐通过 items 数据结构配置菜单，并搭配 selectedKeys / onClick 处理导航状态。",
      en: "Configure menus with the items array and manage navigation state via selectedKeys and onClick.",
    },
    code: `import { Menu, type ItemType } from "sui";
import { FileTextIcon, UserIcon } from "_utils/icons";

const items: ItemType[] = [
  { key: "home", label: "Overview", icon: <FileTextIcon size={15} /> },
  {
    key: "users",
    label: "Users",
    icon: <UserIcon size={15} />,
    children: [
      { key: "list", label: "Directory" },
      { key: "roles", label: "Roles & Access" },
    ],
  },
];

export function App() {
  return <Menu mode="inline" defaultSelectedKeys={["home"]} items={items} />;
}`,
  },
  demos: [
    {
      id: "horizontal",
      title: { zh: "顶部导航", en: "Top Navigation" },
      description: {
        zh: "水平方向的顶部导航菜单，支持下拉子菜单与禁用项。",
        en: "Horizontal navigation bar with hover popup submenus and disabled items.",
      },
      code: `import { createSignal } from "solid-js";
import { Menu, type ItemType } from "sui";
import { FileTextIcon, PaletteIcon, SparklesIcon, UserIcon } from "_utils/icons";

export function HorizontalMenuDemo() {
  const [current, setCurrent] = createSignal("overview");

  const items: ItemType[] = [
    { key: "overview", label: "Overview", icon: <SparklesIcon size={15} /> },
    { key: "docs", label: "Documents", icon: <FileTextIcon size={15} /> },
    {
      key: "theme",
      label: "Design System",
      icon: <PaletteIcon size={15} />,
      children: [
        { key: "tokens", label: "Tokens" },
        { key: "colors", label: "Color Palettes" },
        { key: "motion", label: "Motion Curves" },
      ],
    },
    { key: "account", label: "Account", icon: <UserIcon size={15} />, disabled: true },
  ];

  return (
    <Menu
      mode="horizontal"
      selectedKeys={[current()]}
      onClick={(info) => setCurrent(info.key)}
      items={items}
    />
  );
}`,
      render: () => {
        const [current, setCurrent] = createSignal("overview");
        const items: ItemType[] = [
          { key: "overview", label: t("概览", "Overview"), icon: <SparklesIcon size={15} /> },
          { key: "docs", label: t("文档中心", "Documents"), icon: <FileTextIcon size={15} /> },
          {
            key: "theme",
            label: t("设计系统", "Design System"),
            icon: <PaletteIcon size={15} />,
            children: [
              { key: "tokens", label: t("设计令牌", "Tokens") },
              { key: "colors", label: t("色彩规范", "Color Palettes") },
              { key: "motion", label: t("动效曲线", "Motion Curves") },
            ],
          },
          {
            key: "account",
            label: t("账户（禁用）", "Account"),
            icon: <UserIcon size={15} />,
            disabled: true,
          },
        ];
        return (
          <Menu
            mode="horizontal"
            selectedKeys={[current()]}
            onClick={(info) => {
              setCurrent(info.key);
              message.info(`${t("切换至：", "Navigated to: ")}${info.key}`);
            }}
            items={items}
          />
        );
      },
    },
    {
      id: "inline",
      title: { zh: "内嵌菜单", en: "Inline Menu" },
      description: {
        zh: '设置 mode="inline" 创建可展开收起的多级垂直侧边导航菜单。',
        en: 'Use mode="inline" for collapsible multi-level sidebar navigation.',
      },
      code: `import { Menu, type ItemType } from "sui";
import { CalendarIcon, FileTextIcon, FolderIcon } from "_utils/icons";

const items: ItemType[] = [
  {
    key: "projects",
    label: "Projects",
    icon: <FolderIcon size={15} />,
    children: [
      { key: "active", label: "Active Sprints" },
      { key: "archive", label: "Archived" },
    ],
  },
  {
    key: "reports",
    label: "Reports",
    icon: <FileTextIcon size={15} />,
    children: [
      { key: "weekly", label: "Weekly Digest" },
      { key: "monthly", label: "Monthly Audit" },
    ],
  },
  { key: "schedule", label: "Schedule", icon: <CalendarIcon size={15} /> },
];

export function InlineMenuDemo() {
  return (
    <Menu
      mode="inline"
      style={{ width: "240px" }}
      defaultSelectedKeys={["active"]}
      defaultOpenKeys={["projects"]}
      items={items}
    />
  );
}`,
      render: () => {
        const items: ItemType[] = [
          {
            key: "projects",
            label: t("项目管理", "Projects"),
            icon: <FolderIcon size={15} />,
            children: [
              { key: "active", label: t("进行中迭代", "Active Sprints") },
              { key: "archive", label: t("历史归档", "Archived") },
            ],
          },
          {
            key: "reports",
            label: t("数据报表", "Reports"),
            icon: <FileTextIcon size={15} />,
            children: [
              { key: "weekly", label: t("周报汇总", "Weekly Digest") },
              { key: "monthly", label: t("月度审计", "Monthly Audit") },
            ],
          },
          { key: "schedule", label: t("日程计划", "Schedule"), icon: <CalendarIcon size={15} /> },
        ];
        return (
          <Menu
            mode="inline"
            style={{ width: "240px" }}
            defaultSelectedKeys={["active"]}
            defaultOpenKeys={["projects"]}
            items={items}
          />
        );
      },
    },
    {
      id: "accordion",
      title: { zh: "只展开当前父级菜单", en: "Open Current Submenu Only" },
      description: {
        zh: "受控监听 onOpenChange，只保留最新展开的顶层 SubMenu key，实现手风琴效果。",
        en: "Keep only the most recently opened root SubMenu key in onOpenChange for accordion behavior.",
      },
      code: `import { createSignal } from "solid-js";
import { Menu, type ItemType } from "sui";
import { BellIcon, FolderIcon, UserIcon } from "_utils/icons";

const rootKeys = ["sub1", "sub2", "sub3"];

export function AccordionMenuDemo() {
  const [openKeys, setOpenKeys] = createSignal<string[]>(["sub1"]);

  const items: ItemType[] = [
    {
      key: "sub1",
      label: "Workspace",
      icon: <FolderIcon size={15} />,
      children: [
        { key: "1-1", label: "Dashboard" },
        { key: "1-2", label: "Tasks" },
      ],
    },
    {
      key: "sub2",
      label: "Members",
      icon: <UserIcon size={15} />,
      children: [
        { key: "2-1", label: "Directory" },
        { key: "2-2", label: "Invitations" },
      ],
    },
    {
      key: "sub3",
      label: "Alerts",
      icon: <BellIcon size={15} />,
      children: [
        { key: "3-1", label: "Rules" },
        { key: "3-2", label: "Channels" },
      ],
    },
  ];

  const handleOpenChange = (keys: string[]) => {
    const latest = keys.find((k) => !openKeys().includes(k));
    if (latest && rootKeys.includes(latest)) {
      setOpenKeys([latest]);
    } else {
      setOpenKeys(keys);
    }
  };

  return (
    <Menu
      mode="inline"
      style={{ width: "240px" }}
      openKeys={openKeys()}
      onOpenChange={handleOpenChange}
      defaultSelectedKeys={["1-1"]}
      items={items}
    />
  );
}`,
      render: () => {
        const rootKeys = ["sub1", "sub2", "sub3"];
        const [openKeys, setOpenKeys] = createSignal<string[]>(["sub1"]);
        const items: ItemType[] = [
          {
            key: "sub1",
            label: t("工作空间", "Workspace"),
            icon: <FolderIcon size={15} />,
            children: [
              { key: "1-1", label: t("总览看板", "Dashboard") },
              { key: "1-2", label: t("任务队列", "Tasks") },
            ],
          },
          {
            key: "sub2",
            label: t("成员权限", "Members"),
            icon: <UserIcon size={15} />,
            children: [
              { key: "2-1", label: t("通讯录", "Directory") },
              { key: "2-2", label: t("邀请管理", "Invitations") },
            ],
          },
          {
            key: "sub3",
            label: t("告警通知", "Alerts"),
            icon: <BellIcon size={15} />,
            children: [
              { key: "3-1", label: t("规则引擎", "Rules") },
              { key: "3-2", label: t("通知渠道", "Channels") },
            ],
          },
        ];
        const handleOpenChange = (keys: string[]) => {
          const latest = keys.find((k) => !openKeys().includes(k));
          if (latest && rootKeys.includes(latest)) {
            setOpenKeys([latest]);
          } else {
            setOpenKeys(keys);
          }
        };
        return (
          <Menu
            mode="inline"
            style={{ width: "240px" }}
            openKeys={openKeys()}
            onOpenChange={handleOpenChange}
            defaultSelectedKeys={["1-1"]}
            items={items}
          />
        );
      },
    },
    {
      id: "inline-collapsed",
      title: { zh: "缩起内嵌菜单", en: "Collapsed Inline Menu" },
      description: {
        zh: "切换 inlineCollapsed 可收起为 80px 图标轨，组件自动暂存并在展开时恢复原 openKeys。",
        en: "Toggle inlineCollapsed to shrink to an 80px icon rail; openKeys are saved and restored automatically.",
      },
      code: `import { createSignal } from "solid-js";
import { Button, Flex, Menu, type ItemType } from "sui";
import { CalendarIcon, FileTextIcon, FolderIcon, MenuIcon } from "_utils/icons";

export function CollapsedMenuDemo() {
  const [collapsed, setCollapsed] = createSignal(false);

  const items: ItemType[] = [
    { key: "overview", label: "Overview", icon: <FileTextIcon size={15} /> },
    { key: "calendar", label: "Calendar", icon: <CalendarIcon size={15} /> },
    {
      key: "files",
      label: "Files",
      icon: <FolderIcon size={15} />,
      children: [
        { key: "shared", label: "Shared with me" },
        { key: "recent", label: "Recent uploads" },
      ],
    },
  ];

  return (
    <Flex vertical gap="small" align="flex-start">
      <Button
        type="primary"
        icon={<MenuIcon size={14} />}
        onClick={() => setCollapsed((c) => !c)}
      >
        {collapsed() ? "Expand" : "Collapse"}
      </Button>
      <Menu
        mode="inline"
        inlineCollapsed={collapsed()}
        defaultSelectedKeys={["overview"]}
        defaultOpenKeys={["files"]}
        style={{ width: collapsed() ? "80px" : "220px" }}
        items={items}
      />
    </Flex>
  );
}`,
      render: () => {
        const [collapsed, setCollapsed] = createSignal(false);
        const items: ItemType[] = [
          { key: "overview", label: t("文档概览", "Overview"), icon: <FileTextIcon size={15} /> },
          { key: "calendar", label: t("日程日历", "Calendar"), icon: <CalendarIcon size={15} /> },
          {
            key: "files",
            label: t("文件空间", "Files"),
            icon: <FolderIcon size={15} />,
            children: [
              { key: "shared", label: t("共享给我", "Shared with me") },
              { key: "recent", label: t("最近上传", "Recent uploads") },
            ],
          },
        ];
        return (
          <Flex vertical gap="small" align="flex-start">
            <Button
              type="primary"
              icon={<MenuIcon size={14} />}
              onClick={() => setCollapsed((c) => !c)}
            >
              {collapsed() ? t("展开菜单", "Expand") : t("收起菜单", "Collapse")}
            </Button>
            <Menu
              mode="inline"
              inlineCollapsed={collapsed()}
              defaultSelectedKeys={["overview"]}
              defaultOpenKeys={["files"]}
              style={{ width: collapsed() ? "80px" : "220px" }}
              items={items}
            />
          </Flex>
        );
      },
    },
    {
      id: "vertical",
      title: { zh: "垂直弹出菜单", en: "Vertical Popup Menu" },
      description: {
        zh: '默认的 mode="vertical" 模式会在悬停或点击时向右侧弹出悬浮子菜单。',
        en: 'The default mode="vertical" opens submenus as floating popups to the side.',
      },
      code: `import { Menu, type ItemType } from "sui";
import { FolderIcon, PaletteIcon, UserIcon } from "_utils/icons";

const items: ItemType[] = [
  { key: "profile", label: "Profile", icon: <UserIcon size={15} /> },
  {
    key: "appearance",
    label: "Appearance",
    icon: <PaletteIcon size={15} />,
    children: [
      { key: "light", label: "Light Theme" },
      { key: "dark", label: "Dark Theme" },
    ],
  },
  {
    key: "assets",
    label: "Assets",
    icon: <FolderIcon size={15} />,
    children: [
      { key: "icons", label: "Icon Library" },
      {
        key: "brand",
        label: "Brand Kit",
        children: [
          { key: "logo", label: "Logos" },
          { key: "fonts", label: "Typefaces" },
        ],
      },
    ],
  },
];

export function VerticalMenuDemo() {
  return <Menu mode="vertical" style={{ width: "220px" }} defaultSelectedKeys={["profile"]} items={items} />;
}`,
      render: () => {
        const items: ItemType[] = [
          { key: "profile", label: t("个人资料", "Profile"), icon: <UserIcon size={15} /> },
          {
            key: "appearance",
            label: t("外观主题", "Appearance"),
            icon: <PaletteIcon size={15} />,
            children: [
              { key: "light", label: t("浅色主题", "Light Theme") },
              { key: "dark", label: t("深色主题", "Dark Theme") },
            ],
          },
          {
            key: "assets",
            label: t("素材资源", "Assets"),
            icon: <FolderIcon size={15} />,
            children: [
              { key: "icons", label: t("图标库", "Icon Library") },
              {
                key: "brand",
                label: t("品牌规范", "Brand Kit"),
                children: [
                  { key: "logo", label: "Logos" },
                  { key: "fonts", label: t("字体文件", "Typefaces") },
                ],
              },
            ],
          },
        ];
        return (
          <Menu
            mode="vertical"
            style={{ width: "220px" }}
            defaultSelectedKeys={["profile"]}
            items={items}
          />
        );
      },
    },
    {
      id: "dark-theme",
      title: { zh: "深色主题", en: "Dark Theme" },
      description: {
        zh: '设置 theme="dark" 使用经典的深海蓝 (#001529) 导航配色。',
        en: 'Pass theme="dark" to apply the classic deep navy (#001529) navigation palette.',
      },
      code: `import { Menu, type ItemType } from "sui";
import { BellIcon, FileTextIcon, FolderIcon } from "_utils/icons";

const items: ItemType[] = [
  { key: "dash", label: "Dashboard", icon: <FileTextIcon size={15} /> },
  {
    key: "deploy",
    label: "Deployments",
    icon: <FolderIcon size={15} />,
    children: [
      { key: "prod", label: "Production" },
      { key: "stage", label: "Staging" },
    ],
  },
  { key: "alerts", label: "Alerts", icon: <BellIcon size={15} /> },
];

export function DarkMenuDemo() {
  return (
    <Menu
      theme="dark"
      mode="inline"
      style={{ width: "240px", "border-radius": "8px", overflow: "hidden" }}
      defaultSelectedKeys={["prod"]}
      defaultOpenKeys={["deploy"]}
      items={items}
    />
  );
}`,
      render: () => {
        const items: ItemType[] = [
          { key: "dash", label: t("运行总览", "Dashboard"), icon: <FileTextIcon size={15} /> },
          {
            key: "deploy",
            label: t("部署环境", "Deployments"),
            icon: <FolderIcon size={15} />,
            children: [
              { key: "prod", label: t("生产环境", "Production") },
              { key: "stage", label: t("预发环境", "Staging") },
            ],
          },
          { key: "alerts", label: t("告警中心", "Alerts"), icon: <BellIcon size={15} /> },
        ];
        return (
          <Menu
            theme="dark"
            mode="inline"
            style={{ width: "240px", "border-radius": "8px", overflow: "hidden" }}
            defaultSelectedKeys={["prod"]}
            defaultOpenKeys={["deploy"]}
            items={items}
          />
        );
      },
    },
    {
      id: "group-divider-danger",
      title: { zh: "分组、分割线、危险项与禁用项", en: "Groups, Dividers, Danger & Disabled" },
      description: {
        zh: '组合使用 type: "group"、type: "divider"（含 dashed）、danger 以及 disabled 属性。',
        en: 'Combine type: "group", type: "divider" (including dashed), danger, and disabled items.',
      },
      code: `import { Menu, type ItemType } from "sui";
import { FileTextIcon, TrashIcon, UserIcon } from "_utils/icons";

const items: ItemType[] = [
  {
    type: "group",
    key: "grp-docs",
    label: "Workspace",
    children: [
      { key: "notes", label: "Notes", icon: <FileTextIcon size={15} />, extra: "⌘N" },
      { key: "members", label: "Members", icon: <UserIcon size={15} />, disabled: true },
    ],
  },
  { type: "divider", dashed: true },
  {
    type: "group",
    key: "grp-danger",
    label: "Danger Zone",
    children: [
      { key: "delete", label: "Delete Workspace", icon: <TrashIcon size={15} />, danger: true },
    ],
  },
];

export function GroupDividerMenuDemo() {
  return <Menu mode="inline" style={{ width: "240px" }} defaultSelectedKeys={["notes"]} items={items} />;
}`,
      render: () => {
        const items: ItemType[] = [
          {
            type: "group",
            key: "grp-docs",
            label: t("工作区", "Workspace"),
            children: [
              {
                key: "notes",
                label: t("文档笔记", "Notes"),
                icon: <FileTextIcon size={15} />,
                extra: "⌘N",
              },
              {
                key: "members",
                label: t("成员列表（禁用）", "Members (Disabled)"),
                icon: <UserIcon size={15} />,
                disabled: true,
              },
            ],
          },
          { type: "divider", dashed: true },
          {
            type: "group",
            key: "grp-danger",
            label: t("危险操作区", "Danger Zone"),
            children: [
              {
                key: "delete",
                label: t("删除工作区", "Delete Workspace"),
                icon: <TrashIcon size={15} />,
                danger: true,
                onClick: () => message.info(t("点击了危险菜单项", "Clicked danger item")),
              },
            ],
          },
        ];
        return (
          <Menu
            mode="inline"
            style={{ width: "240px" }}
            defaultSelectedKeys={["notes"]}
            items={items}
          />
        );
      },
    },
    {
      id: "controlled",
      title: { zh: "受控选中与展开状态", en: "Controlled selectedKeys & openKeys" },
      description: {
        zh: "由外部信号同时控制 selectedKeys 与 openKeys，便于与路由或权限状态同步。",
        en: "Synchronize selectedKeys and openKeys with external signals for router or permission integration.",
      },
      code: `import { createSignal } from "solid-js";
import { Button, Flex, Menu, Space, Tag, type ItemType } from "sui";

export function ControlledMenuDemo() {
  const [selectedKeys, setSelectedKeys] = createSignal<string[]>(["alpha"]);
  const [openKeys, setOpenKeys] = createSignal<string[]>(["g1"]);

  const items: ItemType[] = [
    {
      key: "g1",
      label: "Group A",
      children: [
        { key: "alpha", label: "Alpha" },
        { key: "beta", label: "Beta" },
      ],
    },
    {
      key: "g2",
      label: "Group B",
      children: [
        { key: "gamma", label: "Gamma" },
        { key: "delta", label: "Delta" },
      ],
    },
  ];

  return (
    <Flex vertical gap="small">
      <Space wrap>
        <Button size="small" onClick={() => { setOpenKeys(["g2"]); setSelectedKeys(["gamma"]); }}>
          Jump to Gamma
        </Button>
        <Button size="small" onClick={() => setOpenKeys(["g1", "g2"])}>
          Expand All
        </Button>
        <Tag color="blue">selected: {selectedKeys().join(",")}</Tag>
      </Space>
      <Menu
        mode="inline"
        style={{ width: "240px" }}
        selectedKeys={selectedKeys()}
        openKeys={openKeys()}
        onSelect={(info) => setSelectedKeys(info.selectedKeys)}
        onOpenChange={setOpenKeys}
        items={items}
      />
    </Flex>
  );
}`,
      render: () => {
        const [selectedKeys, setSelectedKeys] = createSignal<string[]>(["alpha"]);
        const [openKeys, setOpenKeys] = createSignal<string[]>(["g1"]);
        const items: ItemType[] = [
          {
            key: "g1",
            label: t("模块 A", "Group A"),
            children: [
              { key: "alpha", label: "Alpha" },
              { key: "beta", label: "Beta" },
            ],
          },
          {
            key: "g2",
            label: t("模块 B", "Group B"),
            children: [
              { key: "gamma", label: "Gamma" },
              { key: "delta", label: "Delta" },
            ],
          },
        ];
        return (
          <Flex vertical gap="small">
            <Space wrap>
              <Button
                size="small"
                onClick={() => {
                  setOpenKeys(["g2"]);
                  setSelectedKeys(["gamma"]);
                }}
              >
                {t("跳转至 Gamma", "Jump to Gamma")}
              </Button>
              <Button size="small" onClick={() => setOpenKeys(["g1", "g2"])}>
                {t("全部展开", "Expand All")}
              </Button>
              <Tag color="blue">selected: {selectedKeys().join(",")}</Tag>
              <Tag>open: {openKeys().join(",") || "-"}</Tag>
            </Space>
            <Menu
              mode="inline"
              style={{ width: "240px" }}
              selectedKeys={selectedKeys()}
              openKeys={openKeys()}
              onSelect={(info) => setSelectedKeys(info.selectedKeys)}
              onOpenChange={setOpenKeys}
              items={items}
            />
          </Flex>
        );
      },
    },
  ],
  props: [
    {
      name: "mode",
      description: {
        zh: "菜单类型，支持垂直、水平和内嵌三种模式",
        en: "Menu layout mode",
      },
      type: '"vertical" | "horizontal" | "inline"',
      default: '"vertical"',
    },
    {
      name: "theme",
      description: { zh: "主题颜色", en: "Color theme of the menu" },
      type: '"light" | "dark"',
      default: '"light"',
    },
    {
      name: "items",
      description: { zh: "菜单内容数组", en: "Menu item configuration array" },
      type: "ItemType[]",
    },
    {
      name: "selectedKeys",
      description: { zh: "当前选中的菜单项 key 数组（受控）", en: "Controlled selected item keys" },
      type: "string[]",
    },
    {
      name: "defaultSelectedKeys",
      description: { zh: "初始选中的菜单项 key 数组", en: "Initial selected item keys" },
      type: "string[]",
      default: "[]",
    },
    {
      name: "openKeys",
      description: {
        zh: "当前展开的 SubMenu key 数组（受控）",
        en: "Controlled opened submenu keys",
      },
      type: "string[]",
    },
    {
      name: "defaultOpenKeys",
      description: { zh: "初始展开的 SubMenu key 数组", en: "Initial opened submenu keys" },
      type: "string[]",
      default: "[]",
    },
    {
      name: "selectable",
      description: { zh: "是否允许选中", en: "Allow selecting menu items" },
      type: "boolean",
      default: "true",
    },
    {
      name: "multiple",
      description: { zh: "是否允许多选", en: "Allow selecting multiple items" },
      type: "boolean",
      default: "false",
    },
    {
      name: "inlineCollapsed",
      description: {
        zh: "inline 模式下菜单是否收起为图标轨",
        en: "Whether inline menu is collapsed to icon rail",
      },
      type: "boolean",
      default: "false",
    },
    {
      name: "inlineIndent",
      description: {
        zh: "inline 模式的菜单缩进宽度（px）",
        en: "Indent width (px) of inline menu items",
      },
      type: "number",
      default: "24",
    },
    {
      name: "triggerSubMenuAction",
      description: {
        zh: "弹出子菜单触发方式",
        en: "Interaction that opens popup submenus",
      },
      type: '"hover" | "click"',
      default: '"hover"',
    },
    {
      name: "expandIcon",
      description: {
        zh: "自定义子菜单展开图标（items 模式下生效）",
        en: "Custom submenu expand indicator (items mode)",
      },
      type: "JSX.Element | ((props: { isOpen: boolean }) => JSX.Element)",
    },
    {
      name: "subMenuOpenDelay",
      description: {
        zh: "悬停展开子菜单延迟（秒）",
        en: "Delay (s) before opening submenu on hover",
      },
      type: "number",
      default: "0.1",
    },
    {
      name: "subMenuCloseDelay",
      description: {
        zh: "悬停关闭子菜单延迟（秒）",
        en: "Delay (s) before closing submenu on leave",
      },
      type: "number",
      default: "0.1",
    },
    {
      name: "onClick",
      description: { zh: "点击菜单项时触发", en: "Called when a menu item is clicked" },
      type: "(info: MenuInfo) => void",
    },
    {
      name: "onSelect",
      description: { zh: "被选中时触发", en: "Called when an item is selected" },
      type: "(info: SelectInfo) => void",
    },
    {
      name: "onDeselect",
      description: {
        zh: "多选模式下取消选中时触发",
        en: "Called when an item is deselected (multiple mode)",
      },
      type: "(info: SelectInfo) => void",
    },
    {
      name: "onOpenChange",
      description: { zh: "SubMenu 展开/关闭时触发", en: "Called when open submenus change" },
      type: "(openKeys: string[]) => void",
    },
    {
      name: "classes",
      description: { zh: "语义化插槽类名映射", en: "Semantic slot class name map" },
      type: "SemanticClassNames<MenuSlots>",
    },
    {
      name: "styles",
      description: { zh: "语义化插槽样式映射", en: "Semantic slot inline style map" },
      type: "SemanticStyles<MenuSlots>",
    },
  ],
  extraTables: [
    {
      id: "menu-item-type",
      title: { zh: "MenuItemType", en: "MenuItemType" },
      description: {
        zh: "普通叶子菜单项数据结构。",
        en: "Leaf menu item schema.",
      },
      props: [
        {
          name: "type",
          description: { zh: '可选类型标识，默认 "item"', en: 'Optional discriminator ("item")' },
          type: '"item"',
        },
        {
          name: "key",
          description: { zh: "唯一标识键", en: "Unique key" },
          type: "string | number",
        },
        {
          name: "label",
          description: { zh: "菜单项标题", en: "Display label" },
          type: "JSX.Element",
        },
        {
          name: "icon",
          description: { zh: "菜单图标", en: "Leading icon" },
          type: "JSX.Element",
        },
        {
          name: "extra",
          description: {
            zh: "右侧附加信息（如快捷键提示）",
            en: "Trailing extra content (e.g. shortcut)",
          },
          type: "JSX.Element",
        },
        {
          name: "disabled",
          description: { zh: "是否禁用", en: "Disable interaction" },
          type: "boolean",
          default: "false",
        },
        {
          name: "danger",
          description: { zh: "展示危险操作样式", en: "Apply danger styling" },
          type: "boolean",
          default: "false",
        },
        {
          name: "title",
          description: { zh: "折叠态原生提示标题", en: "Native tooltip title" },
          type: "string",
        },
        {
          name: "class",
          description: { zh: "菜单项自定义类名", en: "Item class name" },
          type: "string",
        },
        {
          name: "style",
          description: { zh: "菜单项自定义行内样式", en: "Item inline style" },
          type: "JSX.CSSProperties",
        },
        {
          name: "onClick",
          description: { zh: "单项点击回调", en: "Item click callback" },
          type: "(info: MenuInfo) => void",
        },
      ],
    },
    {
      id: "sub-menu-type",
      title: { zh: "SubMenuType", en: "SubMenuType" },
      description: {
        zh: "子菜单节点数据结构（当包含 children 数组时识别为 SubMenu）。",
        en: "Submenu node schema (detected when children is an array).",
      },
      props: [
        {
          name: "key",
          description: { zh: "唯一标识键", en: "Unique key" },
          type: "string | number",
        },
        {
          name: "label",
          description: { zh: "子菜单标题", en: "Submenu title" },
          type: "JSX.Element",
        },
        {
          name: "icon",
          description: { zh: "子菜单图标", en: "Submenu icon" },
          type: "JSX.Element",
        },
        {
          name: "disabled",
          description: { zh: "是否禁用", en: "Disable submenu" },
          type: "boolean",
          default: "false",
        },
        {
          name: "danger",
          description: {
            zh: "类型定义保留字段（当前源码 SubMenuNode 尚未应用 danger 样式）",
            en: "Declared field (not currently applied in SubMenuNode)",
          },
          type: "boolean",
        },
        {
          name: "children",
          description: { zh: "子菜单项数组", en: "Nested child items" },
          type: "ItemType[]",
        },
        {
          name: "popupClassName",
          description: { zh: "弹出子菜单面板附加类名", en: "Extra class name for popup panel" },
          type: "string",
        },
        {
          name: "class",
          description: { zh: "子菜单节点自定义类名", en: "Submenu class name" },
          type: "string",
        },
        {
          name: "style",
          description: { zh: "子菜单节点自定义行内样式", en: "Submenu inline style" },
          type: "JSX.CSSProperties",
        },
        {
          name: "onTitleClick",
          description: { zh: "点击子菜单标题回调", en: "Called when submenu title is clicked" },
          type: "(info: { key: string; domEvent: MouseEvent }) => void",
        },
      ],
    },
    {
      id: "menu-item-group-type",
      title: { zh: "MenuItemGroupType", en: "MenuItemGroupType" },
      description: {
        zh: '菜单分组结构（type: "group"）。',
        en: 'Grouped section schema (type: "group").',
      },
      props: [
        {
          name: "type",
          description: { zh: '固定为 "group"', en: 'Must be "group"' },
          type: '"group"',
        },
        {
          name: "key",
          description: { zh: "可选分组键", en: "Optional group key" },
          type: "string | number",
        },
        {
          name: "label",
          description: { zh: "分组标题内容", en: "Group heading label" },
          type: "JSX.Element",
        },
        {
          name: "children",
          description: { zh: "分组内菜单项", en: "Items belonging to the group" },
          type: "ItemType[]",
        },
        {
          name: "class",
          description: { zh: "分组自定义类名", en: "Group class name" },
          type: "string",
        },
        {
          name: "style",
          description: { zh: "分组自定义行内样式", en: "Group inline style" },
          type: "JSX.CSSProperties",
        },
      ],
    },
    {
      id: "menu-divider-type",
      title: { zh: "MenuDividerType", en: "MenuDividerType" },
      description: {
        zh: '菜单分割线结构（type: "divider"）。',
        en: 'Divider item schema (type: "divider").',
      },
      props: [
        {
          name: "type",
          description: { zh: '固定为 "divider"', en: 'Must be "divider"' },
          type: '"divider"',
        },
        {
          name: "key",
          description: { zh: "可选唯一键", en: "Optional key" },
          type: "string | number",
        },
        {
          name: "dashed",
          description: { zh: "是否为虚线分割线", en: "Render as a dashed line" },
          type: "boolean",
          default: "false",
        },
        {
          name: "class",
          description: { zh: "分割线自定义类名", en: "Divider class name" },
          type: "string",
        },
        {
          name: "style",
          description: { zh: "分割线自定义行内样式", en: "Divider inline style" },
          type: "JSX.CSSProperties",
        },
      ],
    },
  ],
  semanticSlots: [
    { slot: "root", description: { zh: "最外层 <ul> 菜单容器", en: "Outer <ul> menu container" } },
    { slot: "item", description: { zh: "单个菜单项 <li>", en: "Individual menu item <li>" } },
    { slot: "itemIcon", description: { zh: "菜单项图标容器", en: "Icon wrapper inside item" } },
    { slot: "itemContent", description: { zh: "菜单项文案容器", en: "Label content wrapper" } },
    { slot: "subMenu", description: { zh: "子菜单 <li> 节点", en: "Submenu <li> container" } },
    {
      slot: "popup",
      description: { zh: "悬浮子菜单弹出面板", en: "Floating submenu popup panel" },
    },
  ],
  designTokens: [
    {
      name: "--s-color-bg-container",
      description: { zh: "浅色菜单背景色", en: "Light menu background" },
      type: "color",
      default: "#ffffff",
    },
    {
      name: "--s-primary",
      description: {
        zh: "选中项文字、水平底线与深色选中背景",
        en: "Selected text, horizontal bar, and dark active fill",
      },
      type: "color",
      default: "#1677ff",
    },
    {
      name: "--s-primary-bg",
      description: { zh: "浅色内嵌/垂直选中项背景色", en: "Selected item background (light mode)" },
      type: "color",
      default: "#e6f4ff",
    },
    {
      name: "--s-menu-dark-bg",
      description: { zh: "深色主题菜单背景色", en: "Dark theme background" },
      type: "color",
      default: "#001529",
    },
    {
      name: "--s-menu-dark-sub-bg",
      description: { zh: "深色主题内嵌子菜单背景色", en: "Dark theme inline submenu background" },
      type: "color",
      default: "#000c17",
    },
    {
      name: "--s-menu-dark-item-color",
      description: { zh: "深色主题菜单文字颜色", en: "Dark theme item text color" },
      type: "color",
      default: "rgba(255, 255, 255, 0.65)",
    },
    {
      name: "--s-color-bg-elevated",
      description: { zh: "弹出子菜单面板背景色", en: "Popup submenu surface background" },
      type: "color",
      default: "#ffffff",
    },
    {
      name: "--s-error",
      description: { zh: "危险菜单项悬停填充色", en: "Danger item hover background" },
      type: "color",
      default: "#ff4d4f",
    },
  ],
  faq: [
    {
      question: {
        zh: "推荐使用 items 还是声明式 Menu.Item / Menu.SubMenu？",
        en: "Should I use items or declarative Menu.Item / Menu.SubMenu?",
      },
      answer: {
        zh: "推荐优先使用 items。声明式 Menu.SubMenu 当前仅渲染内联子列表，不支持悬浮 Popup、expandIcon 及 extra 字段。",
        en: "Prefer items. The declarative Menu.SubMenu currently renders inline sub-lists only and does not support floating popups, expandIcon, or extra labels.",
      },
    },
  ],
};
