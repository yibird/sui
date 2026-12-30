import { createSignal } from "solid-js";
import { Button, Divider, Dropdown, Flex, message, Space } from "@s-design/sui";
import type { MenuProps } from "@s-design/sui";
import { t } from "../../state";
import type { ComponentDoc } from "../types";

const basicItems: MenuProps["items"] = [
  { key: "1", label: "1st menu item" },
  { key: "2", label: "2nd menu item (disabled)", disabled: true },
  { key: "3", label: "3rd menu item" },
  { key: "4", danger: true, label: "a danger item" },
];

export const dropdownDoc: ComponentDoc = {
  name: "Dropdown",
  slug: "dropdown",
  category: "navigation",
  importName: "Dropdown",
  subComponents: ["Dropdown.Button"],
  title: { zh: "下拉菜单", en: "Dropdown" },
  description: {
    zh: "向下弹出的列表。",
    en: "A dropdown list.",
  },
  whenToUse: {
    zh: [
      "当页面上的操作命令过多时，用此组件可以收纳操作元素。",
      "Select 用于选择，而 Dropdown 是命令集合。",
    ],
    en: [
      "When there are too many operations on a page, collect them into a dropdown menu.",
      "Use Select for choosing values and Dropdown for triggering commands.",
    ],
  },
  howToUse: {
    description: {
      zh: "通过 menu={{ items }} 配置下拉菜单项，支持 hover / click / contextMenu 触发方式、多级子菜单、popupRender 扩展与 Dropdown.Button 组合按钮。",
      en: "Pass menu={{ items }} to Dropdown, supporting hover/click/contextMenu triggers, nested submenus, popupRender, and Dropdown.Button.",
    },
    code: `import { Dropdown, Button } from "@s-design/sui";

export function App() {
  return (
    <Dropdown
      menu={{
        items: [
          { key: "1", label: "Profile" },
          { key: "2", label: "Settings" },
          { key: "3", label: "Sign out", danger: true },
        ],
      }}
    >
      <Button>Hover me</Button>
    </Dropdown>
  );
}`,
  },
  demos: [
    {
      id: "basic",
      title: { zh: "基本", en: "Basic" },
      description: { zh: "最简单的下拉菜单。", en: "The most basic dropdown menu." },
      code: `import { Dropdown, Button } from "@s-design/sui";

export function Demo() {
  return (
    <Dropdown
      menu={{
        items: [
          { key: "1", label: "1st menu item" },
          { key: "2", label: "2nd menu item (disabled)", disabled: true },
          { key: "3", label: "3rd menu item" },
          { key: "4", danger: true, label: "a danger item" },
        ],
      }}
    >
      <Button type="link">Hover me ⌄</Button>
    </Dropdown>
  );
}`,
      render: () => (
        <Dropdown menu={{ items: basicItems }}>
          <Button type="link">Hover me ⌄</Button>
        </Dropdown>
      ),
    },
    {
      id: "extra",
      title: { zh: "额外节点", en: "Extra node" },
      description: {
        zh: "在菜单项右侧展示快捷键等辅助信息。",
        en: "Display extra node like shortcuts on the right side.",
      },
      code: `import { Dropdown, Button } from "@s-design/sui";

export function Demo() {
  return (
    <Dropdown
      menu={{
        items: [
          { key: "1", label: "My Account", extra: "⌘A" },
          { key: "2", label: "Profile", extra: "⌘P" },
          { key: "3", label: "Billing", extra: "⌘B" },
          { type: "divider" },
          { key: "4", label: "Settings", extra: "⌘S" },
        ],
      }}
    >
      <Button>Actions</Button>
    </Dropdown>
  );
}`,
      render: () => (
        <Dropdown
          menu={{
            items: [
              { key: "1", label: "My Account", extra: "⌘A" },
              { key: "2", label: "Profile", extra: "⌘P" },
              { key: "3", label: "Billing", extra: "⌘B" },
              { type: "divider" },
              { key: "4", label: "Settings", extra: "⌘S" },
            ],
          }}
        >
          <Button>Actions</Button>
        </Dropdown>
      ),
    },
    {
      id: "placement",
      title: { zh: "弹出位置", en: "Placement" },
      description: { zh: "支持 12 个方向的弹出位置。", en: "Supports 12 placement directions." },
      code: `import { Button, Dropdown, Space } from "@s-design/sui";

export function Demo() {
  const menu = { items: [{ key: "1", label: "Item 1" }, { key: "2", label: "Item 2" }] };
  return (
    <Space wrap>
      <Dropdown menu={menu} placement="bottomLeft"><Button>bottomLeft</Button></Dropdown>
      <Dropdown menu={menu} placement="bottom"><Button>bottom</Button></Dropdown>
      <Dropdown menu={menu} placement="bottomRight"><Button>bottomRight</Button></Dropdown>
      <Dropdown menu={menu} placement="topLeft"><Button>topLeft</Button></Dropdown>
      <Dropdown menu={menu} placement="top"><Button>top</Button></Dropdown>
      <Dropdown menu={menu} placement="topRight"><Button>topRight</Button></Dropdown>
    </Space>
  );
}`,
      render: () => {
        const menu = {
          items: [
            { key: "1", label: "1st item" },
            { key: "2", label: "2nd item" },
          ],
        };
        return (
          <Space wrap>
            <Dropdown menu={menu} placement="bottomLeft">
              <Button>bottomLeft</Button>
            </Dropdown>
            <Dropdown menu={menu} placement="bottom">
              <Button>bottom</Button>
            </Dropdown>
            <Dropdown menu={menu} placement="bottomRight">
              <Button>bottomRight</Button>
            </Dropdown>
            <Dropdown menu={menu} placement="topLeft">
              <Button>topLeft</Button>
            </Dropdown>
            <Dropdown menu={menu} placement="top">
              <Button>top</Button>
            </Dropdown>
            <Dropdown menu={menu} placement="topRight">
              <Button>topRight</Button>
            </Dropdown>
            <Dropdown menu={menu} placement="left">
              <Button>left</Button>
            </Dropdown>
            <Dropdown menu={menu} placement="right">
              <Button>right</Button>
            </Dropdown>
          </Space>
        );
      },
    },
    {
      id: "arrow",
      title: { zh: "箭头", en: "Arrow" },
      description: { zh: "可以展示一个箭头。", en: "Display an arrow pointing to the trigger." },
      code: `import { Button, Dropdown, Space } from "@s-design/sui";

export function Demo() {
  const menu = { items: [{ key: "1", label: "Item 1" }, { key: "2", label: "Item 2" }] };
  return (
    <Space wrap>
      <Dropdown menu={menu} placement="bottomLeft" arrow><Button>bottomLeft</Button></Dropdown>
      <Dropdown menu={menu} placement="bottom" arrow><Button>bottom</Button></Dropdown>
      <Dropdown menu={menu} placement="topRight" arrow><Button>topRight</Button></Dropdown>
    </Space>
  );
}`,
      render: () => {
        const menu = {
          items: [
            { key: "1", label: "Item 1" },
            { key: "2", label: "Item 2" },
          ],
        };
        return (
          <Space wrap>
            <Dropdown menu={menu} placement="bottomLeft" arrow>
              <Button>bottomLeft</Button>
            </Dropdown>
            <Dropdown menu={menu} placement="bottom" arrow>
              <Button>bottom</Button>
            </Dropdown>
            <Dropdown menu={menu} placement="topRight" arrow>
              <Button>topRight</Button>
            </Dropdown>
          </Space>
        );
      },
    },
    {
      id: "item",
      title: { zh: "其他元素", en: "Other elements" },
      description: {
        zh: "分割线、虚线分割线和禁用菜单项。",
        en: "Divider and disabled menu items.",
      },
      code: `import { Button, Dropdown } from "@s-design/sui";

export function Demo() {
  return (
    <Dropdown
      menu={{
        items: [
          { key: "0", label: "1st menu item" },
          { key: "1", label: "2nd menu item" },
          { type: "divider" },
          { key: "3", label: "3rd menu item (disabled)", disabled: true },
        ],
      }}
    >
      <Button>Hover me</Button>
    </Dropdown>
  );
}`,
      render: () => (
        <Dropdown
          menu={{
            items: [
              { key: "0", label: "1st menu item" },
              { key: "1", label: "2nd menu item" },
              { type: "divider" },
              { key: "2", label: "Dashed below", extra: "info" },
              { type: "divider", dashed: true },
              { key: "3", label: "Disabled item", disabled: true },
            ],
          }}
        >
          <Button>Other elements</Button>
        </Dropdown>
      ),
    },
    {
      id: "arrow-center",
      title: { zh: "箭头指向", en: "Arrow pointing at the center" },
      description: {
        zh: "设置 arrow={{ pointAtCenter: true }} 使箭头指向触发元素中心。",
        en: "Arrow points to center of trigger element.",
      },
      code: `import { Button, Dropdown, Space } from "@s-design/sui";

export function Demo() {
  const menu = { items: [{ key: "1", label: "Item 1" }, { key: "2", label: "Item 2" }] };
  return (
    <Space wrap>
      <Dropdown menu={menu} placement="bottomLeft" arrow={{ pointAtCenter: true }}>
        <Button>bottomLeft</Button>
      </Dropdown>
      <Dropdown menu={menu} placement="bottomRight" arrow={{ pointAtCenter: true }}>
        <Button>bottomRight</Button>
      </Dropdown>
    </Space>
  );
}`,
      render: () => {
        const menu = {
          items: [
            { key: "1", label: "Item 1" },
            { key: "2", label: "Item 2" },
          ],
        };
        return (
          <Space wrap>
            <Dropdown menu={menu} placement="bottomLeft" arrow={{ pointAtCenter: true }}>
              <Button>bottomLeft</Button>
            </Dropdown>
            <Dropdown menu={menu} placement="bottomRight" arrow={{ pointAtCenter: true }}>
              <Button>bottomRight</Button>
            </Dropdown>
          </Space>
        );
      },
    },
    {
      id: "trigger",
      title: { zh: "触发方式", en: "Trigger mode" },
      description: {
        zh: "通过 trigger=['click'] 改为点击触发。",
        en: "Click to trigger dropdown menu.",
      },
      code: `import { Button, Dropdown } from "@s-design/sui";

export function Demo() {
  return (
    <Dropdown menu={{ items: [{ key: "1", label: "Item 1" }, { key: "2", label: "Item 2" }] }} trigger={["click"]}>
      <Button>Click me</Button>
    </Dropdown>
  );
}`,
      render: () => (
        <Dropdown menu={{ items: basicItems }} trigger={["click"]}>
          <Button>Click me</Button>
        </Dropdown>
      ),
    },
    {
      id: "event",
      title: { zh: "触发事件", en: "Click event" },
      description: {
        zh: "通过 onMenuClick 或 menu.onClick 监听点击菜单项事件。",
        en: "Handle menu item clicks via onMenuClick.",
      },
      code: `import { Button, Dropdown, message } from "@s-design/sui";

export function Demo() {
  return (
    <Dropdown
      menu={{ items: [{ key: "save", label: "Save" }, { key: "share", label: "Share" }] }}
      onMenuClick={({ key }) => message.info(\`Click on item \${key}\`)}
    >
      <Button>Hover me</Button>
    </Dropdown>
  );
}`,
      render: () => (
        <Dropdown
          menu={{
            items: [
              { key: "save", label: "Save" },
              { key: "share", label: "Share" },
              { key: "export", label: "Export" },
            ],
          }}
          onMenuClick={({ key }) => message.info(`Click on item ${key}`)}
        >
          <Button>Click event</Button>
        </Dropdown>
      ),
    },
    {
      id: "dropdown-button",
      title: { zh: "带下拉框的按钮", en: "Button with dropdown menu" },
      description: {
        zh: "左边是按钮，右边是额外的相关功能菜单。",
        en: "Split button with a dropdown menu.",
      },
      code: `import { Dropdown, Space, message } from "@s-design/sui";

export function Demo() {
  const menu = {
    items: [
      { key: "1", label: "1st item" },
      { key: "2", label: "2nd item" },
      { key: "3", label: "Danger", danger: true },
    ],
  };
  return (
    <Space wrap>
      <Dropdown.Button menu={menu} onClick={() => message.info("Click left button")}>
        Dropdown
      </Dropdown.Button>
      <Dropdown.Button menu={menu} type="primary" disabled>
        Disabled
      </Dropdown.Button>
      <Dropdown.Button menu={menu} danger>
        Danger
      </Dropdown.Button>
    </Space>
  );
}`,
      render: () => {
        const menu: MenuProps = {
          items: [
            { key: "1", label: "1st item" },
            { key: "2", label: "2nd item" },
            { key: "3", label: "Danger", danger: true },
          ],
          onClick: ({ key }) => message.info(`Menu: ${key}`),
        };
        return (
          <Space wrap>
            <Dropdown.Button menu={menu} onClick={() => message.info("Click left button")}>
              Dropdown
            </Dropdown.Button>
            <Dropdown.Button menu={menu} type="primary" disabled>
              Disabled
            </Dropdown.Button>
            <Dropdown.Button menu={menu} danger>
              Danger
            </Dropdown.Button>
          </Space>
        );
      },
    },
    {
      id: "custom-dropdown",
      title: { zh: "扩展菜单", en: "Custom dropdown" },
      description: {
        zh: "使用 popupRender 对弹出内容进行自由扩展。",
        en: "Customize dropdown content using popupRender.",
      },
      code: `import { Button, Divider, Dropdown, Space } from "@s-design/sui";

export function Demo() {
  return (
    <Dropdown
      menu={{ items: [{ key: "1", label: "Item 1" }, { key: "2", label: "Item 2" }] }}
      popupRender={(menu) => (
        <div style={{ background: "var(--s-color-bg-elevated)", "border-radius": "8px", "box-shadow": "var(--s-shadow-secondary)" }}>
          {menu}
          <Divider style={{ margin: 0 }} />
          <Space style={{ padding: "8px" }}>
            <Button type="primary" size="small">Click me!</Button>
          </Space>
        </div>
      )}
    >
      <Button>Hover me</Button>
    </Dropdown>
  );
}`,
      render: () => (
        <Dropdown
          menu={{
            items: [
              { key: "1", label: "1st menu item" },
              { key: "2", label: "2nd menu item" },
            ],
          }}
          popupRender={(menu) => (
            <div
              style={{
                background: "var(--s-color-bg-elevated)",
                "border-radius": "8px",
                "box-shadow": "var(--s-shadow-secondary)",
              }}
            >
              {menu}
              <Divider style={{ margin: 0 }} />
              <Space style={{ padding: "8px" }}>
                <Button
                  type="primary"
                  size="small"
                  onClick={() => message.success("Custom action!")}
                >
                  Click me!
                </Button>
              </Space>
            </div>
          )}
        >
          <Button>Custom popup</Button>
        </Dropdown>
      ),
    },
    {
      id: "sub-menu",
      title: { zh: "多级菜单", en: "Cascading menu" },
      description: { zh: "传入的菜单里有多个层级。", en: "Nested submenus inside dropdown." },
      code: `import { Button, Dropdown } from "@s-design/sui";

export function Demo() {
  return (
    <Dropdown
      menu={{
        items: [
          { type: "group", label: "Group title", children: [{ key: "1", label: "1st item" }] },
          {
            key: "sub1",
            label: "Sub menu",
            children: [
              { key: "2", label: "Sub item 1" },
              { key: "3", label: "Sub item 2" },
            ],
          },
        ],
      }}
    >
      <Button>Cascading menu</Button>
    </Dropdown>
  );
}`,
      render: () => (
        <Dropdown
          menu={{
            items: [
              {
                type: "group",
                label: "Group title",
                children: [{ key: "1", label: "1st menu item" }],
              },
              {
                key: "sub1",
                label: "Sub menu",
                children: [
                  { key: "2", label: "Sub item 1" },
                  { key: "3", label: "Sub item 2" },
                ],
              },
              {
                key: "sub2",
                label: "Disabled sub menu",
                disabled: true,
                children: [{ key: "4", label: "Hidden" }],
              },
            ],
          }}
        >
          <Button>Cascading menu</Button>
        </Dropdown>
      ),
    },
    {
      id: "overlay-open",
      title: { zh: "菜单隐藏方式", en: "The way of hiding menu" },
      description: {
        zh: "受控控制 open 状态，仅在点击关闭项时隐藏。",
        en: "Control menu visibility with open and onOpenChange.",
      },
      code: `import { createSignal } from "solid-js";
import { Button, Dropdown } from "@s-design/sui";

export function Demo() {
  const [open, setOpen] = createSignal(false);
  return (
    <Dropdown
      open={open()}
      onOpenChange={(next, info) => {
        if (info?.source === "trigger" || next) setOpen(next);
      }}
      menu={{
        items: [
          { key: "1", label: "Keep open on click" },
          { key: "2", label: "Close menu" },
        ],
        onClick: ({ key }) => {
          if (key === "2") setOpen(false);
        },
      }}
    >
      <Button>Controlled</Button>
    </Dropdown>
  );
}`,
      render: () => {
        const [open, setOpen] = createSignal(false);
        return (
          <Dropdown
            open={open()}
            onOpenChange={(next, info) => {
              if (info?.source === "trigger" || next) setOpen(next);
            }}
            menu={{
              items: [
                { key: "1", label: "Keep open on click" },
                { key: "2", label: "Click me to close" },
              ],
              onClick: ({ key }) => {
                if (key === "2") setOpen(false);
              },
            }}
          >
            <Button>{t("受控菜单", "Controlled menu")}</Button>
          </Dropdown>
        );
      },
    },
    {
      id: "context-menu",
      title: { zh: "右键菜单", en: "Context Menu" },
      description: {
        zh: "设置 trigger={['contextmenu']} 启用右键触发菜单。",
        en: "Right click on the region to open dropdown.",
      },
      code: `import { Dropdown } from "@s-design/sui";

export function Demo() {
  return (
    <Dropdown menu={{ items: [{ key: "1", label: "Copy" }, { key: "2", label: "Paste" }] }} trigger={["contextmenu"]}>
      <div style={{ padding: "40px", background: "var(--s-color-fill-quaternary)", "text-align": "center" }}>
        Right Click on here
      </div>
    </Dropdown>
  );
}`,
      render: () => (
        <Dropdown
          menu={{
            items: [
              { key: "1", label: "Copy" },
              { key: "2", label: "Paste" },
              { key: "3", label: "Delete", danger: true },
            ],
          }}
          trigger={["contextmenu"]}
        >
          <div
            style={{
              padding: "36px",
              background: "var(--s-color-fill-quaternary)",
              "border-radius": "8px",
              "text-align": "center",
              color: "var(--s-color-text-secondary)",
              "user-select": "none",
            }}
          >
            {t("在此区域点击鼠标右键", "Right Click on here")}
          </div>
        </Dropdown>
      ),
    },
    {
      id: "loading",
      title: { zh: "加载中状态", en: "Loading" },
      description: {
        zh: "Dropdown.Button 支持 loading 加载态。",
        en: "Dropdown.Button with loading indicator.",
      },
      code: `import { createSignal } from "solid-js";
import { Dropdown, Space } from "@s-design/sui";

export function Demo() {
  const [loading, setLoading] = createSignal(false);
  return (
    <Space wrap>
      <Dropdown.Button type="primary" loading menu={{ items: [{ key: "1", label: "Submit" }] }}>
        Submit
      </Dropdown.Button>
      <Dropdown.Button
        loading={loading()}
        menu={{ items: [{ key: "1", label: "Run" }] }}
        onClick={() => {
          setLoading(true);
          setTimeout(() => setLoading(false), 1200);
        }}
      >
        Click to load
      </Dropdown.Button>
    </Space>
  );
}`,
      render: () => {
        const [loading, setLoading] = createSignal(false);
        return (
          <Space wrap>
            <Dropdown.Button
              type="primary"
              loading
              menu={{ items: [{ key: "1", label: "Submit" }] }}
            >
              Submit
            </Dropdown.Button>
            <Dropdown.Button
              loading={loading()}
              menu={{ items: [{ key: "1", label: "Run" }] }}
              onClick={() => {
                setLoading(true);
                setTimeout(() => setLoading(false), 1200);
              }}
            >
              {t("点击加载", "Click to load")}
            </Dropdown.Button>
          </Space>
        );
      },
    },
    {
      id: "selectable",
      title: { zh: "菜单可选选择", en: "Selectable Menu" },
      description: {
        zh: "配置 menu.selectable 与 defaultSelectedKeys 启用选中高亮。",
        en: "Enable selectable state inside dropdown menu.",
      },
      code: `import { Button, Dropdown } from "@s-design/sui";

export function Demo() {
  return (
    <Dropdown
      menu={{
        items: [
          { key: "1", label: "Item 1" },
          { key: "2", label: "Item 2" },
          { key: "3", label: "Item 3" },
        ],
        selectable: true,
        defaultSelectedKeys: ["3"],
      }}
    >
      <Button>Selectable</Button>
    </Dropdown>
  );
}`,
      render: () => (
        <Dropdown
          menu={{
            items: [
              { key: "1", label: "Item 1" },
              { key: "2", label: "Item 2" },
              { key: "3", label: "Item 3" },
            ],
            selectable: true,
            defaultSelectedKeys: ["3"],
          }}
        >
          <Button>Selectable</Button>
        </Dropdown>
      ),
    },
    {
      id: "style-class",
      title: { zh: "自定义语义结构的样式和类", en: "Custom semantic dom styling" },
      description: {
        zh: "通过 classes / styles（对象或函数）定制 root、menu、item、itemTitle、itemIcon 等槽位。",
        en: "Customize root, menu, item, itemTitle, itemIcon slots.",
      },
      code: `import { Button, Dropdown } from "@s-design/sui";

export function Demo() {
  return (
    <Dropdown
      menu={{ items: [{ key: "1", label: "Edit" }, { key: "2", label: "Duplicate" }] }}
      styles={{
        menu: { padding: "6px", "min-width": "160px" },
        item: { "border-radius": "6px" },
        itemTitle: { "font-weight": "500" },
      }}
    >
      <Button>Styled Menu</Button>
    </Dropdown>
  );
}`,
      render: () => (
        <Flex gap="small">
          <Dropdown
            menu={{
              items: [
                { key: "1", label: "Edit" },
                { key: "2", label: "Duplicate" },
              ],
            }}
            styles={({ props }) => ({
              menu: { padding: "6px", "min-width": props.disabled ? "120px" : "160px" },
              item: { "border-radius": "6px" },
              itemTitle: { "font-weight": "500" },
            })}
          >
            <Button>Styled Menu</Button>
          </Dropdown>
        </Flex>
      ),
    },
  ],
  props: [
    { name: "menu", description: { zh: "菜单配置项", en: "Menu props" }, type: "MenuProps" },
    {
      name: "trigger",
      description: { zh: "触发行为", en: "Trigger mode" },
      type: "DropdownTrigger | DropdownTrigger[]",
      default: '"hover"',
    },
    {
      name: "placement",
      description: { zh: "弹出位置（12 方向）", en: "Popup placement" },
      type: "PopupPlacement",
      default: '"bottomLeft"',
    },
    {
      name: "arrow",
      description: { zh: "是否显示箭头（支持 pointAtCenter）", en: "Show arrow" },
      type: "boolean | DropdownArrowOptions",
      default: "false",
    },
    {
      name: "open",
      description: { zh: "菜单是否显示（受控）", en: "Whether dropdown is visible" },
      type: "boolean",
    },
    {
      name: "defaultOpen",
      description: { zh: "默认是否展开", en: "Initial open state" },
      type: "boolean",
      default: "false",
    },
    {
      name: "disabled",
      description: { zh: "是否禁用", en: "Disable dropdown" },
      type: "boolean",
      default: "false",
    },
    {
      name: "autoFocus",
      description: { zh: "打开后自动聚焦首个菜单项", en: "Auto focus first item on open" },
      type: "boolean",
      default: "false",
    },
    {
      name: "destroyOnHidden",
      description: { zh: "关闭后销毁 DOM", en: "Destroy popup when hidden" },
      type: "boolean",
      default: "true",
    },
    {
      name: "forceRender",
      description: { zh: "强制渲染下拉菜单", en: "Force render popup" },
      type: "boolean",
      default: "false",
    },
    {
      name: "mouseEnterDelay",
      description: { zh: "移入显示延时（秒）", en: "Delay before showing (s)" },
      type: "number",
      default: "0.15",
    },
    {
      name: "mouseLeaveDelay",
      description: { zh: "移出隐藏延时（秒）", en: "Delay before hiding (s)" },
      type: "number",
      default: "0.1",
    },
    {
      name: "openClassName",
      description: { zh: "展开时附加在触发容器上的类名", en: "Class added to trigger when open" },
      type: "string",
    },
    {
      name: "popupRender",
      description: { zh: "自定义弹出内容（兼容 dropdownRender）", en: "Customize popup content" },
      type: "(menuNode: JSX.Element) => JSX.Element",
    },
    {
      name: "classes",
      description: { zh: "语义化类名（对象或函数）", en: "Semantic class names" },
      type: "Resolvable<Record<DropdownSlots, string>>",
    },
    {
      name: "styles",
      description: { zh: "语义化样式（对象或函数）", en: "Semantic inline styles" },
      type: "Resolvable<Record<DropdownSlots, JSX.CSSProperties>>",
    },
    {
      name: "onOpenChange",
      description: { zh: "显示状态变化回调", en: "Callback when open state changes" },
      type: '(open: boolean, info?: { source: "trigger" | "menu" }) => void',
    },
    {
      name: "onMenuClick",
      description: { zh: "点击菜单项回调", en: "Callback when menu item clicked" },
      type: 'MenuProps["onClick"]',
    },
  ],
  extraTables: [
    {
      id: "dropdown-button",
      title: { zh: "Dropdown.Button", en: "Dropdown.Button" },
      props: [
        { name: "type", description: { zh: "按钮类型", en: "Button type" }, type: "ButtonType" },
        {
          name: "danger",
          description: { zh: "危险按钮样式", en: "Danger style" },
          type: "boolean",
        },
        { name: "size", description: { zh: "按钮尺寸", en: "Button size" }, type: "SizeType" },
        { name: "loading", description: { zh: "加载状态", en: "Loading state" }, type: "boolean" },
        {
          name: "icon",
          description: { zh: "右侧下拉触发图标", en: "Right icon" },
          type: "JSX.Element",
        },
        {
          name: "buttonsRender",
          description: { zh: "自定义左右按钮渲染", en: "Customize rendered buttons" },
          type: "(buttons) => [JSX.Element, JSX.Element]",
        },
        {
          name: "onClick",
          description: { zh: "左侧按钮点击回调", en: "Left button click handler" },
          type: "MouseEventHandler",
        },
      ],
    },
  ],
  semanticSlots: [
    {
      slot: "root",
      description: {
        zh: "弹出层根容器（Dropdown.Button 中作用于外层 Compact）",
        en: "Popup root (or Button group root)",
      },
    },
    { slot: "menu", description: { zh: "内部菜单 ul 容器", en: "Inner menu list" } },
    { slot: "item", description: { zh: "单个菜单项", en: "Menu item" } },
    { slot: "itemIcon", description: { zh: "菜单项图标", en: "Menu item icon" } },
    { slot: "itemTitle", description: { zh: "菜单项标题文本", en: "Menu item title" } },
    { slot: "itemContent", description: { zh: "菜单项内容文本", en: "Menu item content" } },
  ],
  designTokens: [
    {
      name: "--s-z-dropdown",
      description: { zh: "下拉菜单层级", en: "Dropdown z-index" },
      type: "number",
      default: "1050",
    },
    {
      name: "--s-color-bg-elevated",
      description: { zh: "弹层背景色", en: "Overlay background" },
      type: "color",
      default: "#ffffff",
    },
  ],
  faq: [
    {
      question: {
        zh: "trigger 支持小写 contextmenu 吗？",
        en: "Does trigger accept lowercase contextmenu?",
      },
      answer: {
        zh: "支持，组件内部会自动兼容 'contextmenu' 与 'contextMenu' 两种写法。",
        en: "Yes. Both 'contextmenu' and 'contextMenu' are supported.",
      },
    },
  ],
};
