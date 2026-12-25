import { createSignal } from "solid-js";
import { Button, Dropdown, Flex, message, Space, Tag, type MenuProps } from "@sui";
import {
  ChevronDownIcon,
  CopyIcon,
  DownloadIcon,
  EditIcon,
  TrashIcon,
  UserIcon,
} from "_utils/icons";
import { t } from "../../state";
import type { ComponentDoc } from "../types";

const basicMenu: MenuProps = {
  items: [
    { key: "1", label: "Edit document", icon: <EditIcon size={14} /> },
    { key: "2", label: "Duplicate", icon: <CopyIcon size={14} /> },
    { key: "3", label: "Download PDF", icon: <DownloadIcon size={14} /> },
  ],
};

export const dropdownDoc: ComponentDoc = {
  name: "Dropdown",
  slug: "dropdown",
  category: "navigation",
  importName: "Dropdown",
  subComponents: ["Dropdown.Button"],
  title: { zh: "下拉菜单", en: "Dropdown" },
  description: {
    zh: "向下弹出的命令列表，复用 Menu 渲染并通过 Portal 挂载，支持多方位箭头、多种触发方式、嵌套子菜单与组合按钮 Dropdown.Button。",
    en: "Contextual menu overlay backed by Menu and Portal, supporting placements, arrows, triggers, submenus, and Dropdown.Button.",
  },
  whenToUse: {
    zh: [
      "当页面上的操作命令过多时，可将次要操作收纳到下拉菜单中保持界面清爽。",
      "需要右键上下文菜单（contextMenu）或点击触发的动作列表时。",
      "需要将主操作按钮与附加选项菜单合并展示（Dropdown.Button）时。",
    ],
    en: [
      "When secondary actions should be tucked behind a single trigger to reduce visual clutter.",
      "When building click or right-click (contextMenu) contextual action menus.",
      "When pairing a primary button with related options via Dropdown.Button.",
    ],
  },
  howToUse: {
    description: {
      zh: "通过 menu 属性传入 MenuProps 配置菜单项，内部自动关闭并回调 onOpenChange。",
      en: "Pass MenuProps to menu; clicking any leaf item closes the popup and notifies onOpenChange.",
    },
    code: `import { Button, Dropdown } from "sui";

const menu = {
  items: [
    { key: "edit", label: "Edit" },
    { key: "copy", label: "Duplicate" },
    { type: "divider" as const },
    { key: "del", label: "Delete", danger: true },
  ],
};

export function App() {
  return (
    <Dropdown menu={menu}>
      <Button>Actions</Button>
    </Dropdown>
  );
}`,
  },
  demos: [
    {
      id: "basic",
      title: { zh: "基本用法", en: "Basic" },
      description: {
        zh: "最简单的下拉菜单，默认悬停（hover）触发。",
        en: "Simple dropdown menu triggered on hover by default.",
      },
      code: `import { Dropdown, Space } from "sui";
import { ChevronDownIcon, CopyIcon, DownloadIcon, EditIcon } from "_utils/icons";

const items = [
  { key: "edit", label: "Edit document", icon: <EditIcon size={14} /> },
  { key: "copy", label: "Duplicate", icon: <CopyIcon size={14} /> },
  { key: "download", label: "Download PDF", icon: <DownloadIcon size={14} /> },
];

export function BasicDropdownDemo() {
  return (
    <Dropdown menu={{ items }}>
      <a href="#dropdown-basic" onClick={(e) => e.preventDefault()}>
        <Space size={4}>
          Hover me
          <ChevronDownIcon size={13} />
        </Space>
      </a>
    </Dropdown>
  );
}`,
      render: () => (
        <Dropdown
          menu={{
            items: [
              { key: "edit", label: t("编辑文档", "Edit document"), icon: <EditIcon size={14} /> },
              { key: "copy", label: t("创建副本", "Duplicate"), icon: <CopyIcon size={14} /> },
              {
                key: "download",
                label: t("导出 PDF", "Download PDF"),
                icon: <DownloadIcon size={14} />,
              },
            ],
          }}
        >
          <a
            href="#dropdown-basic"
            onClick={(e) => e.preventDefault()}
            style={{
              display: "inline-flex",
              "align-items": "center",
              gap: "4px",
              color: "var(--s-primary-text)",
              "text-decoration": "none",
            }}
          >
            {t("悬停展开菜单", "Hover me")}
            <ChevronDownIcon size={13} />
          </a>
        </Dropdown>
      ),
    },
    {
      id: "placements-arrow",
      title: { zh: "弹出位置与箭头", en: "Placements & Arrow" },
      description: {
        zh: "支持 6 个常用及扩展 PopupPlacement 方向，开启 arrow 可展示指向触发器的三角箭头。",
        en: "Position overlays with placement and render a pointer arrow via arrow.",
      },
      code: `import { Button, Dropdown, Flex } from "sui";

const menu = {
  items: [
    { key: "1", label: "1st menu item" },
    { key: "2", label: "2nd menu item" },
    { key: "3", label: "3rd menu item" },
  ],
};

export function PlacementDropdownDemo() {
  return (
    <Flex wrap gap="small">
      <Dropdown menu={menu} placement="bottomLeft" arrow>
        <Button>bottomLeft</Button>
      </Dropdown>
      <Dropdown menu={menu} placement="bottom" arrow={{ pointAtCenter: true }}>
        <Button>bottom</Button>
      </Dropdown>
      <Dropdown menu={menu} placement="bottomRight" arrow>
        <Button>bottomRight</Button>
      </Dropdown>
      <Dropdown menu={menu} placement="topLeft" arrow>
        <Button>topLeft</Button>
      </Dropdown>
      <Dropdown menu={menu} placement="top" arrow={{ pointAtCenter: true }}>
        <Button>top</Button>
      </Dropdown>
      <Dropdown menu={menu} placement="topRight" arrow>
        <Button>topRight</Button>
      </Dropdown>
    </Flex>
  );
}`,
      render: () => (
        <Flex wrap gap="small">
          <Dropdown menu={basicMenu} placement="bottomLeft" arrow>
            <Button>bottomLeft</Button>
          </Dropdown>
          <Dropdown menu={basicMenu} placement="bottom" arrow={{ pointAtCenter: true }}>
            <Button>bottom</Button>
          </Dropdown>
          <Dropdown menu={basicMenu} placement="bottomRight" arrow>
            <Button>bottomRight</Button>
          </Dropdown>
          <Dropdown menu={basicMenu} placement="topLeft" arrow>
            <Button>topLeft</Button>
          </Dropdown>
          <Dropdown menu={basicMenu} placement="top" arrow={{ pointAtCenter: true }}>
            <Button>top</Button>
          </Dropdown>
          <Dropdown menu={basicMenu} placement="topRight" arrow>
            <Button>topRight</Button>
          </Dropdown>
        </Flex>
      ),
    },
    {
      id: "triggers",
      title: { zh: "触发方式", en: "Trigger Modes" },
      description: {
        zh: "支持 hover、click、focus 以及右键菜单 contextMenu，也可传数组同时响应多种触发方式。",
        en: "Supports hover, click, focus, contextMenu, or an array combining multiple triggers.",
      },
      code: `import { Button, Dropdown, Space } from "sui";

const menu = {
  items: [
    { key: "inspect", label: "Inspect" },
    { key: "copy", label: "Copy link" },
    { key: "open", label: "Open in new tab" },
  ],
};

export function TriggerDropdownDemo() {
  return (
    <Space wrap>
      <Dropdown menu={menu} trigger={["click"]}>
        <Button type="primary">Click to open</Button>
      </Dropdown>
      <Dropdown menu={menu} trigger={["contextMenu"]}>
        <div
          style={{
            padding: "20px 32px",
            background: "var(--s-color-fill-tertiary)",
            border: "1px dashed var(--s-color-border)",
            "border-radius": "8px",
            cursor: "context-menu",
          }}
        >
          Right click on this box
        </div>
      </Dropdown>
    </Space>
  );
}`,
      render: () => (
        <Space wrap size="middle">
          <Dropdown menu={basicMenu} trigger={["click"]}>
            <Button type="primary">{t("点击触发", "Click to open")}</Button>
          </Dropdown>
          <Dropdown menu={basicMenu} trigger={["contextMenu"]}>
            <div
              style={{
                padding: "16px 28px",
                background: "var(--s-color-fill-tertiary)",
                border: "1px dashed var(--s-color-border)",
                "border-radius": "8px",
                "font-size": "13px",
                color: "var(--s-color-text-secondary)",
                cursor: "context-menu",
              }}
            >
              {t("在此区域右键打开菜单", "Right click on this box")}
            </div>
          </Dropdown>
        </Space>
      ),
    },
    {
      id: "submenu-group-danger",
      title: { zh: "多级子菜单、分组与危险项", en: "Submenu, Group, Divider & Danger" },
      description: {
        zh: "复用 Menu 的完整数据模型，支持嵌套子菜单、分组标题、虚线分割线、禁用项及危险项。",
        en: "Leverages Menu's full schema for nested submenus, groups, dashed dividers, disabled, and danger items.",
      },
      code: `import { Button, Dropdown, type MenuProps } from "sui";
import { TrashIcon, UserIcon } from "_utils/icons";

const menu: MenuProps = {
  items: [
    {
      type: "group",
      key: "grp",
      label: "Account",
      children: [
        { key: "profile", label: "Profile", icon: <UserIcon size={14} /> },
        { key: "billing", label: "Billing (Disabled)", disabled: true },
      ],
    },
    {
      key: "export",
      label: "Export as",
      children: [
        { key: "csv", label: "CSV Spreadsheet" },
        { key: "json", label: "JSON Payload" },
      ],
    },
    { type: "divider", dashed: true },
    { key: "delete", label: "Delete Account", icon: <TrashIcon size={14} />, danger: true },
  ],
};

export function RichMenuDropdownDemo() {
  return (
    <Dropdown menu={menu} trigger={["click"]}>
      <Button>More Options</Button>
    </Dropdown>
  );
}`,
      render: () => {
        const menu: MenuProps = {
          items: [
            {
              type: "group",
              key: "grp",
              label: t("账户管理", "Account"),
              children: [
                { key: "profile", label: t("个人资料", "Profile"), icon: <UserIcon size={14} /> },
                {
                  key: "billing",
                  label: t("账单设置（禁用）", "Billing (Disabled)"),
                  disabled: true,
                },
              ],
            },
            {
              key: "export",
              label: t("导出格式", "Export as"),
              children: [
                { key: "csv", label: "CSV Spreadsheet" },
                { key: "json", label: "JSON Payload" },
              ],
            },
            { type: "divider", dashed: true },
            {
              key: "delete",
              label: t("注销账户", "Delete Account"),
              icon: <TrashIcon size={14} />,
              danger: true,
            },
          ],
          onClick: (info) => message.info(`${t("执行：", "Action: ")}${info.key}`),
        };
        return (
          <Dropdown menu={menu} trigger={["click"]}>
            <Button>{t("更多操作", "More Options")}</Button>
          </Dropdown>
        );
      },
    },
    {
      id: "button",
      title: { zh: "带下拉框的按钮", en: "Dropdown.Button" },
      description: {
        zh: "左边是主按钮，右边是下拉菜单触发器，支持 type、loading、disabled、danger 与自定义图标。",
        en: "Split button combining a primary action on the left with a dropdown trigger on the right.",
      },
      code: `import { Dropdown, message, Space } from "sui";
import { UserIcon } from "_utils/icons";

const menu = {
  items: [
    { key: "save", label: "Save draft" },
    { key: "schedule", label: "Schedule publish" },
  ],
  onClick: (info: { key: string }) => message.info("Selected: " + info.key),
};

export function DropdownButtonDemo() {
  return (
    <Space wrap>
      <Dropdown.Button
        type="primary"
        menu={menu}
        onClick={() => message.success("Published")}
      >
        Publish
      </Dropdown.Button>
      <Dropdown.Button menu={menu} icon={<UserIcon size={14} />}>
        Assign
      </Dropdown.Button>
      <Dropdown.Button type="primary" loading menu={menu}>
        Syncing
      </Dropdown.Button>
      <Dropdown.Button disabled menu={menu}>
        Disabled
      </Dropdown.Button>
    </Space>
  );
}`,
      render: () => {
        const menu: MenuProps = {
          items: [
            { key: "save", label: t("保存草稿", "Save draft") },
            { key: "schedule", label: t("定时发布", "Schedule publish") },
          ],
          onClick: (info) => message.info(`${t("选择：", "Selected: ")}${info.key}`),
        };
        return (
          <Space wrap>
            <Dropdown.Button
              type="primary"
              menu={menu}
              onClick={() => message.success(t("已发布", "Published"))}
            >
              {t("发布", "Publish")}
            </Dropdown.Button>
            <Dropdown.Button menu={menu} icon={<UserIcon size={14} />}>
              {t("指派", "Assign")}
            </Dropdown.Button>
            <Dropdown.Button type="primary" loading menu={menu}>
              {t("同步中", "Syncing")}
            </Dropdown.Button>
            <Dropdown.Button disabled menu={menu}>
              {t("禁用", "Disabled")}
            </Dropdown.Button>
          </Space>
        );
      },
    },
    {
      id: "controlled-open",
      title: { zh: "受控展开状态", en: "Controlled Open" },
      description: {
        zh: '通过 open 与 onOpenChange(next, info) 精确控制展开态；点击菜单项时 info.source 为 "menu"。',
        en: 'Control visibility via open and onOpenChange(next, info); info.source is "menu" when closed by a click.',
      },
      code: `import { createSignal } from "solid-js";
import { Button, Dropdown, Space, Tag } from "sui";

export function ControlledDropdownDemo() {
  const [open, setOpen] = createSignal(false);
  const [source, setSource] = createSignal("-");

  return (
    <Space wrap>
      <Dropdown
        open={open()}
        onOpenChange={(next, info) => {
          setOpen(next);
          setSource(info?.source ?? "-");
        }}
        trigger={["click"]}
        menu={{
          items: [
            { key: "a", label: "Closes with source=menu" },
            { key: "b", label: "Second option" },
          ],
        }}
      >
        <Button>{open() ? "Open (click to toggle)" : "Closed (click to open)"}</Button>
      </Dropdown>
      <Tag color="blue">last source: {source()}</Tag>
    </Space>
  );
}`,
      render: () => {
        const [open, setOpen] = createSignal(false);
        const [source, setSource] = createSignal("-");
        return (
          <Space wrap>
            <Dropdown
              open={open()}
              onOpenChange={(next, info) => {
                setOpen(next);
                setSource(info?.source ?? "-");
              }}
              trigger={["click"]}
              menu={{
                items: [
                  { key: "a", label: t("点击菜单关闭 (source=menu)", "Closes with source=menu") },
                  { key: "b", label: t("第二个选项", "Second option") },
                ],
              }}
            >
              <Button>
                {open()
                  ? t("已展开（点击切换）", "Open (toggle)")
                  : t("已收起（点击展开）", "Closed (open)")}
              </Button>
            </Dropdown>
            <Tag color="blue">last source: {source()}</Tag>
          </Space>
        );
      },
    },
    {
      id: "click-feedback",
      title: { zh: "菜单点击事件反馈", en: "Menu Click Feedback" },
      description: {
        zh: "在 menu.onClick 中接收 MenuInfo（含 key 与 keyPath），并在页面内实时反馈操作结果。",
        en: "Handle menu.onClick to inspect MenuInfo (key and keyPath) and surface instant feedback.",
      },
      code: `import { createSignal } from "solid-js";
import { Button, Dropdown, message, Space, Tag } from "sui";

export function ClickFeedbackDemo() {
  const [lastKey, setLastKey] = createSignal("none");

  return (
    <Space wrap>
      <Dropdown
        trigger={["click"]}
        menu={{
          items: [
            { key: "approve", label: "Approve Request" },
            { key: "request-changes", label: "Request Changes" },
            { key: "reject", label: "Reject", danger: true },
          ],
          onClick: (info) => {
            setLastKey(info.key);
            message.success("Triggered action: " + info.key);
          },
        }}
      >
        <Button>Review Actions</Button>
      </Dropdown>
      <Tag color="green">Last action: {lastKey()}</Tag>
    </Space>
  );
}`,
      render: () => {
        const [lastKey, setLastKey] = createSignal(t("无", "none"));
        return (
          <Space wrap>
            <Dropdown
              trigger={["click"]}
              menu={{
                items: [
                  { key: "approve", label: t("批准请求", "Approve Request") },
                  { key: "request-changes", label: t("要求修改", "Request Changes") },
                  { key: "reject", label: t("拒绝", "Reject"), danger: true },
                ],
                onClick: (info) => {
                  setLastKey(info.key);
                  message.success(`${t("已执行：", "Triggered action: ")}${info.key}`);
                },
              }}
            >
              <Button>{t("审批操作", "Review Actions")}</Button>
            </Dropdown>
            <Tag color="green">{`${t("最近操作：", "Last action: ")}${lastKey()}`}</Tag>
          </Space>
        );
      },
    },
  ],
  props: [
    {
      name: "menu",
      description: {
        zh: "菜单配置项（透传至 Menu 组件）",
        en: "Menu configuration passed to Menu",
      },
      type: "MenuProps",
    },
    {
      name: "popupRender",
      description: {
        zh: "自定义下拉面板内容渲染函数（别名 dropdownRender）",
        en: "Customize the rendered popup overlay (alias: dropdownRender)",
      },
      type: "(menuNode: JSX.Element) => JSX.Element",
    },
    {
      name: "trigger",
      description: { zh: "触发下拉的行为", en: "Trigger mode(s) that open the dropdown" },
      type: "PopupTrigger | PopupTrigger[]",
      default: '"hover"',
    },
    {
      name: "placement",
      description: { zh: "菜单弹出位置", en: "Popup placement relative to trigger" },
      type: "PopupPlacement",
      default: '"bottomLeft"',
    },
    {
      name: "arrow",
      description: { zh: "下拉框是否显示指示箭头", en: "Show arrow pointing to trigger" },
      type: "boolean | { pointAtCenter?: boolean }",
      default: "false",
    },
    {
      name: "open",
      description: { zh: "受控控制菜单是否显示", en: "Controlled visible state" },
      type: "boolean",
    },
    {
      name: "defaultOpen",
      description: { zh: "默认是否显示", en: "Initial visible state" },
      type: "boolean",
      default: "false",
    },
    {
      name: "onOpenChange",
      description: {
        zh: '展开状态变化时触发，info.source 区分 "trigger" 与 "menu"',
        en: 'Called when visibility changes with source ("trigger" | "menu")',
      },
      type: '(open: boolean, info?: { source: "trigger" | "menu" }) => void',
    },
    {
      name: "disabled",
      description: { zh: "菜单是否禁用", en: "Disable dropdown trigger" },
      type: "boolean",
      default: "false",
    },
    {
      name: "autoFocus",
      description: {
        zh: "类型定义保留字段（当前源码未透传至 Popup / Menu）",
        en: "Declared prop (not forwarded to Popup or Menu in current source)",
      },
      type: "boolean",
    },
    {
      name: "destroyOnHidden",
      description: {
        zh: "关闭后是否销毁弹层（别名 destroyPopupOnHide）",
        en: "Destroy popup DOM when hidden (alias: destroyPopupOnHide)",
      },
      type: "boolean",
      default: "true",
    },
    {
      name: "getPopupContainer",
      description: {
        zh: "指定弹层挂载父节点",
        en: "Container element where popup portal mounts",
      },
      type: "(triggerNode?: HTMLElement) => HTMLElement",
    },
    {
      name: "overlayClassName",
      description: {
        zh: "弹层根元素附加类名",
        en: "Extra class name on overlay root",
      },
      type: "string",
    },
    {
      name: "overlayStyle",
      description: {
        zh: "弹层根元素附加行内样式",
        en: "Extra inline style on overlay root",
      },
      type: "JSX.CSSProperties",
    },
    {
      name: "classes",
      description: { zh: "语义化插槽类名映射", en: "Semantic slot class name map" },
      type: "SemanticClassNames<DropdownSlots>",
    },
    {
      name: "styles",
      description: { zh: "语义化插槽样式映射", en: "Semantic slot inline style map" },
      type: "SemanticStyles<DropdownSlots>",
    },
  ],
  extraTables: [
    {
      id: "dropdown-button",
      title: { zh: "Dropdown.Button", en: "Dropdown.Button" },
      description: {
        zh: '继承 DropdownProps（除 children 外），左侧渲染主按钮，右侧默认 trigger="click"、placement="bottomRight"。',
        en: 'Extends DropdownProps (omitting children) with default trigger="click" and placement="bottomRight".',
      },
      props: [
        {
          name: "type",
          description: { zh: "按钮类型", en: "Button visual type" },
          type: "ButtonType",
        },
        {
          name: "danger",
          description: { zh: "危险按钮状态", en: "Apply danger styling" },
          type: "boolean",
        },
        {
          name: "size",
          description: { zh: "按钮尺寸", en: "Size of both buttons" },
          type: '"small" | "middle" | "large"',
        },
        {
          name: "loading",
          description: { zh: "左侧主按钮加载态", en: "Loading state on left primary button" },
          type: "boolean",
        },
        {
          name: "icon",
          description: { zh: "右侧触发按钮图标", en: "Custom icon on dropdown trigger button" },
          type: "JSX.Element",
          default: "<EllipsisIcon />",
        },
        {
          name: "htmlType",
          description: { zh: "左侧主按钮原生 type", en: "Native button type on left button" },
          type: '"button" | "submit" | "reset"',
        },
        {
          name: "buttonsRender",
          description: {
            zh: "自定义左右按钮渲染元组",
            en: "Customize the rendered [leftButton, rightButton] pair",
          },
          type: "(buttons: [JSX.Element, JSX.Element]) => [JSX.Element, JSX.Element]",
        },
        {
          name: "onClick",
          description: { zh: "左侧主按钮点击回调", en: "Click handler for left button" },
          type: "JSX.EventHandler<HTMLButtonElement | HTMLAnchorElement, MouseEvent>",
        },
      ],
    },
  ],
  semanticSlots: [
    {
      slot: "root",
      description: {
        zh: "弹层根元素（Dropdown.Button 中为 SpaceCompact）",
        en: "Overlay root (SpaceCompact in Dropdown.Button)",
      },
    },
    {
      slot: "item",
      description: {
        zh: "下拉菜单单项（透传给 Menu.classes.item）",
        en: "Dropdown menu item (forwarded to Menu)",
      },
    },
    {
      slot: "itemTitle",
      description: {
        zh: "类型联合中声明的插槽（当前源码未向下透传）",
        en: "Declared in DropdownSlots union (not forwarded in current implementation)",
      },
    },
    {
      slot: "itemIcon",
      description: {
        zh: "菜单项图标容器（透传给 Menu.classes.itemIcon）",
        en: "Item icon wrapper (forwarded to Menu)",
      },
    },
    {
      slot: "itemContent",
      description: {
        zh: "菜单项内容容器（透传给 Menu.classes.itemContent）",
        en: "Item content wrapper (forwarded to Menu)",
      },
    },
  ],
  designTokens: [
    {
      name: "--s-z-dropdown",
      description: { zh: "下拉弹层 z-index 层级", en: "Dropdown overlay z-index" },
      type: "number",
      default: "1050",
    },
    {
      name: "--s-color-bg-elevated",
      description: { zh: "下拉面板与箭头背景色", en: "Panel and arrow background color" },
      type: "color",
      default: "#ffffff",
    },
    {
      name: "--s-color-bg-elevated-border",
      description: { zh: "下拉面板边框色（暗色模式下微亮描边）", en: "Overlay border color" },
      type: "color",
      default: "transparent",
    },
    {
      name: "--s-radius-lg",
      description: { zh: "下拉面板圆角", en: "Overlay panel border radius" },
      type: "string",
      default: "8px",
    },
    {
      name: "--s-shadow-secondary",
      description: { zh: "下拉面板阴影", en: "Overlay elevation shadow" },
      type: "string",
      default:
        "0 6px 16px 0 rgba(0, 0, 0, 0.08), 0 3px 6px -4px rgba(0, 0, 0, 0.12), 0 9px 28px 8px rgba(0, 0, 0, 0.05)",
    },
    {
      name: "--s-primary-bg",
      description: { zh: "选中菜单项背景色", en: "Selected item background" },
      type: "color",
      default: "#e6f4ff",
    },
    {
      name: "--s-error",
      description: { zh: "危险项文字及悬停背景色", en: "Danger item text and hover fill" },
      type: "color",
      default: "#ff4d4f",
    },
  ],
};
