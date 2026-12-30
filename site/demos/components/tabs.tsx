import { createSignal } from "solid-js";
import { Button, Flex, Input, message, Segmented, Space, Tabs } from "@s-design/sui";
import type { TabItemType, TabPlacement } from "@s-design/sui";
import { t } from "../../state";
import type { ComponentDoc } from "../types";

const baseItems: TabItemType[] = [
  { key: "1", label: "Tab 1", content: "Content of Tab Pane 1" },
  { key: "2", label: "Tab 2", content: "Content of Tab Pane 2" },
  { key: "3", label: "Tab 3", content: "Content of Tab Pane 3" },
];

const StarSvg = () => (
  <svg
    width="14"
    height="14"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="2"
  >
    <path d="m12 3 2.7 5.5 6.1.9-4.4 4.3 1 6-5.4-2.8L6.6 19.7l1-6L3.2 9.4l6.1-.9Z" />
  </svg>
);

const manyItems: TabItemType[] = Array.from({ length: 18 }, (_, i) => ({
  key: `${i + 1}`,
  label: `Tab-${i + 1}`,
  content: `Content of tab ${i + 1}`,
  disabled: i === 12,
}));

export const tabsDoc: ComponentDoc = {
  name: "Tabs",
  slug: "tabs",
  category: "navigation",
  importName: "Tabs",
  subComponents: ["Tabs.TabPane"],
  title: { zh: "标签页", en: "Tabs" },
  description: {
    zh: "选项卡切换组件。",
    en: "Tabs make it easy to explore and switch between different views.",
  },
  whenToUse: {
    zh: [
      "提供平级的区域将大块内容进行收纳和展现，保持界面整洁。",
      "支持 line、card、editable-card 三种样式与四个方向布局。",
    ],
    en: [
      "Organize content across parallel views inside a clean interface.",
      "Supports line, card, and editable-card variants across all four placements.",
    ],
  },
  howToUse: {
    description: {
      zh: "推荐使用 items 数组定义标签页内容，并配合 activeKey / defaultActiveKey 与 onChange 控制切换。",
      en: "Pass items with activeKey/defaultActiveKey and onChange to control switching.",
    },
    code: `import { Tabs } from "@s-design/sui";

export function App() {
  return (
    <Tabs
      defaultActiveKey="1"
      items={[
        { key: "1", label: "Tab 1", content: "Content 1" },
        { key: "2", label: "Tab 2", content: "Content 2" },
        { key: "3", label: "Tab 3", content: "Content 3" },
      ]}
    />
  );
}`,
  },
  demos: [
    {
      id: "basic",
      title: { zh: "基本", en: "Basic" },
      description: { zh: "默认选中第一项。", en: "Default activate first tab." },
      code: `import { Tabs } from "@s-design/sui";

export function Demo() {
  return <Tabs defaultActiveKey="1" items={[{ key: "1", label: "Tab 1", content: "Content 1" }, { key: "2", label: "Tab 2", content: "Content 2" }]} />;
}`,
      render: () => <Tabs defaultActiveKey="1" items={baseItems} />,
    },
    {
      id: "disabled",
      title: { zh: "禁用", en: "Disabled" },
      description: { zh: "禁用某一项。", en: "Disable a tab." },
      code: `import { Tabs } from "@s-design/sui";

export function Demo() {
  return (
    <Tabs
      defaultActiveKey="1"
      items={[
        { key: "1", label: "Tab 1", content: "Content 1" },
        { key: "2", label: "Tab 2", content: "Content 2", disabled: true },
        { key: "3", label: "Tab 3", content: "Content 3" },
      ]}
    />
  );
}`,
      render: () => (
        <Tabs
          defaultActiveKey="1"
          items={[
            { key: "1", label: "Tab 1", content: "Content of Tab Pane 1" },
            { key: "2", label: "Tab 2", content: "Content of Tab Pane 2", disabled: true },
            { key: "3", label: "Tab 3", content: "Content of Tab Pane 3" },
          ]}
        />
      ),
    },
    {
      id: "centered",
      title: { zh: "居中", en: "Centered" },
      description: { zh: "标签居中展示。", en: "Center tabs." },
      code: `import { Tabs } from "@s-design/sui";

export function Demo() {
  return <Tabs centered defaultActiveKey="1" items={[]} />;
}`,
      render: () => <Tabs centered defaultActiveKey="1" items={baseItems} />,
    },
    {
      id: "icon",
      title: { zh: "图标", en: "Icon" },
      description: { zh: "有图标的标签。", en: "The tab with an icon." },
      code: `import { Tabs } from "@s-design/sui";

export function Demo() {
  return <Tabs defaultActiveKey="1" items={[{ key: "1", label: "Featured", content: "Featured view" }]} />;
}`,
      render: () => (
        <Tabs
          defaultActiveKey="1"
          items={[
            { key: "1", label: "Tab 1", icon: <StarSvg />, content: "Tab 1 content" },
            { key: "2", label: "Tab 2", icon: <StarSvg />, content: "Tab 2 content" },
          ]}
        />
      ),
    },
    {
      id: "custom-indicator",
      title: { zh: "指示条", en: "Indicator" },
      description: {
        zh: "通过 indicator 自定义指示条长度与对齐方式。",
        en: "Customize indicator size and alignment.",
      },
      code: `import { createSignal } from "solid-js";
import { Segmented, Tabs } from "@s-design/sui";

export function Demo() {
  const [align, setAlign] = createSignal<"start" | "center" | "end">("center");
  return (
    <>
      <Segmented value={align()} options={["start", "center", "end"]} onChange={(v) => setAlign(v as any)} />
      <Tabs indicator={{ size: (origin) => origin - 20, align: align() }} items={[]} />
    </>
  );
}`,
      render: () => {
        const [align, setAlign] = createSignal<"start" | "center" | "end">("center");
        return (
          <Flex vertical gap="small">
            <Segmented
              value={align()}
              options={["start", "center", "end"]}
              onChange={(v) => setAlign(v as "start" | "center" | "end")}
            />
            <Tabs
              indicator={{ size: (origin) => Math.max(16, origin - 16), align: align() }}
              items={baseItems}
            />
          </Flex>
        );
      },
    },
    {
      id: "scroll-position",
      title: { zh: "滚动位置", en: "Scroll position" },
      description: {
        zh: "切换标签时通过 scrollPosition 控制滚动对齐策略。",
        en: "Control active tab scroll alignment with scrollPosition.",
      },
      code: `import { Tabs } from "@s-design/sui";

export function Demo() {
  return <Tabs scrollPosition="center" items={[]} />;
}`,
      render: () => {
        const [pos, setPos] = createSignal<"auto" | "start" | "center" | "end">("center");
        return (
          <Flex vertical gap="small">
            <Segmented
              value={pos()}
              options={["auto", "start", "center", "end"]}
              onChange={(v) => setPos(v as "auto" | "start" | "center" | "end")}
            />
            <Tabs scrollPosition={pos()} defaultActiveKey="1" items={manyItems} />
          </Flex>
        );
      },
    },
    {
      id: "slide",
      title: { zh: "滑动", en: "Slide" },
      description: {
        zh: "超出容器宽度时支持左右滑动及更多菜单。",
        en: "Tabs scroll horizontally with overflow menu.",
      },
      code: `import { Tabs } from "@s-design/sui";

export function Demo() {
  return <Tabs defaultActiveKey="1" tabPlacement="top" items={[]} />;
}`,
      render: () => <Tabs defaultActiveKey="1" tabPlacement="top" items={manyItems} />,
    },
    {
      id: "extra",
      title: { zh: "附加内容", en: "Extra content" },
      description: {
        zh: "可以在页签两边添加附加操作。",
        en: "Add extra actions on left/right of the tab bar.",
      },
      code: `import { Button, Tabs } from "@s-design/sui";

export function Demo() {
  return (
    <Tabs
      tabBarExtraContent={{
        left: <Button size="small">Left</Button>,
        right: <Button size="small">Right</Button>,
      }}
      items={[]}
    />
  );
}`,
      render: () => (
        <Tabs
          tabBarExtraContent={{
            left: <Button size="small">Left</Button>,
            right: <Button size="small">Right</Button>,
          }}
          items={baseItems}
        />
      ),
    },
    {
      id: "size",
      title: { zh: "大小", en: "Size" },
      description: {
        zh: "提供 small / medium / large 三种尺寸。",
        en: "Small, medium, and large sizes.",
      },
      code: `import { createSignal } from "solid-js";
import { Segmented, Tabs } from "@s-design/sui";

export function Demo() {
  const [size, setSize] = createSignal<"small" | "medium" | "large">("medium");
  return (
    <>
      <Segmented value={size()} options={["small", "medium", "large"]} onChange={(v) => setSize(v as any)} />
      <Tabs size={size()} items={[]} />
    </>
  );
}`,
      render: () => {
        const [size, setSize] = createSignal<"small" | "medium" | "large">("medium");
        return (
          <Flex vertical gap="small">
            <Segmented
              value={size()}
              options={["small", "medium", "large"]}
              onChange={(v) => setSize(v as "small" | "medium" | "large")}
            />
            <Tabs size={size()} items={baseItems} />
          </Flex>
        );
      },
    },
    {
      id: "placement",
      title: { zh: "位置", en: "Placement" },
      description: {
        zh: "支持 top / bottom / start / end 四个方向。",
        en: "Top, bottom, start, and end placements.",
      },
      code: `import { createSignal } from "solid-js";
import { Segmented, Tabs } from "@s-design/sui";

export function Demo() {
  const [placement, setPlacement] = createSignal<"top" | "bottom" | "start" | "end">("top");
  return (
    <>
      <Segmented value={placement()} options={["top", "bottom", "start", "end"]} onChange={(v) => setPlacement(v as any)} />
      <Tabs tabPlacement={placement()} items={[]} />
    </>
  );
}`,
      render: () => {
        const [placement, setPlacement] = createSignal<TabPlacement>("top");
        return (
          <Flex vertical gap="small">
            <Segmented
              value={placement()}
              options={["top", "bottom", "start", "end"]}
              onChange={(v) => setPlacement(v as TabPlacement)}
            />
            <Tabs tabPlacement={placement()} items={baseItems} />
          </Flex>
        );
      },
    },
    {
      id: "popup-render-search",
      title: { zh: "自定义折叠菜单搜索", en: "Search in overflow popup" },
      description: {
        zh: "通过 more.popupRender 为溢出更多菜单添加搜索框。",
        en: "Add search filter to overflow dropdown using more.popupRender.",
      },
      code: `import { createSignal } from "solid-js";
import { Input, Tabs } from "@s-design/sui";

export function Demo() {
  const [keyword, setKeyword] = createSignal("");
  return (
    <Tabs
      more={{
        popupRender: (menu) => (
          <div style={{ padding: "8px" }}>
            <Input size="small" placeholder="Search tab..." value={keyword()} onInput={(e) => setKeyword(e.currentTarget.value)} />
            {menu}
          </div>
        ),
      }}
      items={[]}
    />
  );
}`,
      render: () => {
        const [keyword, setKeyword] = createSignal("");
        return (
          <Tabs
            more={{
              popupRender: (menu) => (
                <div style={{ padding: "6px" }}>
                  <Input
                    size="small"
                    placeholder={t("搜索标签...", "Search tab...")}
                    value={keyword()}
                    onInput={(e) => setKeyword(e.currentTarget.value)}
                    style={{ "margin-bottom": "6px" }}
                  />
                  {menu}
                </div>
              ),
            }}
            items={manyItems}
          />
        );
      },
    },
    {
      id: "card",
      title: { zh: "卡片式页签", en: "Card type tab" },
      description: { zh: "另一种样式的页签。", en: "Card styled tabs." },
      code: `import { Tabs } from "@s-design/sui";

export function Demo() {
  return <Tabs type="card" items={[]} />;
}`,
      render: () => <Tabs type="card" items={baseItems} />,
    },
    {
      id: "editable-card",
      title: { zh: "新增和关闭页签", en: "Add & close tab" },
      description: {
        zh: "只有卡片样式的页签支持新增和关闭选项。",
        en: "Add and remove tabs in editable-card mode.",
      },
      code: `import { createSignal } from "solid-js";
import { Tabs } from "@s-design/sui";

export function Demo() {
  const [items, setItems] = createSignal([{ key: "1", label: "Tab 1", content: "Content 1" }]);
  const [activeKey, setActiveKey] = createSignal("1");
  return (
    <Tabs
      type="editable-card"
      activeKey={activeKey()}
      onChange={setActiveKey}
      items={items()}
      onEdit={(key, action) => {
        if (action === "add") {
          const next = String(Date.now());
          setItems((prev) => [...prev, { key: next, label: "New Tab", content: "New content" }]);
          setActiveKey(next);
        } else {
          setItems((prev) => prev.filter((it) => it.key !== key));
        }
      }}
    />
  );
}`,
      render: () => {
        const [items, setItems] = createSignal<TabItemType[]>([
          { key: "1", label: "Tab 1", content: "Content of Tab 1" },
          { key: "2", label: "Tab 2", content: "Content of Tab 2" },
          { key: "3", label: "Tab 3", content: "Content of Tab 3", closable: false },
        ]);
        const [activeKey, setActiveKey] = createSignal("1");
        let seq = 3;
        return (
          <Tabs
            type="editable-card"
            activeKey={activeKey()}
            onChange={setActiveKey}
            items={items()}
            onEdit={(targetKey, action) => {
              if (action === "add") {
                const k = `new-${++seq}`;
                setItems((prev) => [
                  ...prev,
                  { key: k, label: `New Tab ${seq}`, content: `Content ${seq}` },
                ]);
                setActiveKey(k);
              } else {
                const next = items().filter((it) => it.key !== targetKey);
                setItems(next);
                if (activeKey() === targetKey && next.length > 0) setActiveKey(next[0]!.key);
              }
            }}
          />
        );
      },
    },
    {
      id: "custom-add-trigger",
      title: { zh: "自定义新增页签触发器", en: "Customized trigger of new tab" },
      description: {
        zh: "隐藏默认加号并使用自定义按钮新增标签。",
        en: "Hide built-in add button and provide a custom trigger.",
      },
      code: `import { createSignal } from "solid-js";
import { Button, Space, Tabs } from "@s-design/sui";

export function Demo() {
  const [items, setItems] = createSignal([{ key: "1", label: "Tab 1", content: "Content 1" }]);
  return (
    <Space direction="vertical" style={{ width: "100%" }}>
      <Button size="small" onClick={() => setItems((p) => [...p, { key: String(p.length + 1), label: "Added", content: "Added" }])}>
        ADD
      </Button>
      <Tabs hideAdd type="editable-card" items={items()} />
    </Space>
  );
}`,
      render: () => {
        const [items, setItems] = createSignal<TabItemType[]>([
          { key: "1", label: "Tab 1", content: "Content 1" },
          { key: "2", label: "Tab 2", content: "Content 2" },
        ]);
        let seq = 2;
        return (
          <Flex vertical gap="small" align="start">
            <Button
              size="small"
              onClick={() => {
                const k = `${++seq}`;
                setItems((p) => [...p, { key: k, label: `Tab ${k}`, content: `Content ${k}` }]);
              }}
            >
              ADD
            </Button>
            <Tabs
              hideAdd
              type="editable-card"
              items={items()}
              onEdit={(key, action) => {
                if (action === "remove") setItems((p) => p.filter((it) => it.key !== key));
              }}
            />
          </Flex>
        );
      },
    },
    {
      id: "custom-tab-bar",
      title: { zh: "自定义页签头", en: "Customized tab bar" },
      description: {
        zh: "使用 renderTabBar 包裹默认导航栏实现吸顶等效果。",
        en: "Wrap DefaultTabBar via renderTabBar.",
      },
      code: `import { Tabs } from "@s-design/sui";

export function Demo() {
  return (
    <Tabs
      renderTabBar={(_, DefaultTabBar) => (
        <div style={{ background: "var(--s-color-fill-quaternary)", padding: "4px 8px", "border-radius": "8px" }}>
          <DefaultTabBar />
        </div>
      )}
      items={[]}
    />
  );
}`,
      render: () => (
        <Tabs
          renderTabBar={(_, DefaultTabBar) => (
            <div
              style={{
                background: "var(--s-color-fill-quaternary)",
                padding: "0 12px",
                "border-radius": "8px",
              }}
            >
              <DefaultTabBar />
            </div>
          )}
          items={baseItems}
        />
      ),
    },
    {
      id: "custom-tab-bar-node",
      title: { zh: "自定义标签节点", en: "Custom tab bar node" },
      description: {
        zh: "通过 labelRender 为标签头注入自定义徽标或交互。",
        en: "Customize each tab header via labelRender.",
      },
      code: `import { Tabs } from "@s-design/sui";

export function Demo() {
  return (
    <Tabs
      labelRender={({ item, index }) => <span>{index + 1}. {item.label}</span>}
      items={[]}
    />
  );
}`,
      render: () => (
        <Tabs
          labelRender={({ item, index }) => (
            <Space size={4}>
              <span style={{ opacity: 0.55 }}>{index + 1}.</span>
              <span>{item.label}</span>
            </Space>
          )}
          onTabClick={(key) => message.info(`Tab ${key}`)}
          items={baseItems}
        />
      ),
    },
    {
      id: "animated",
      title: { zh: "动画效果", en: "Animated" },
      description: {
        zh: "支持独立控制指示条滑动与面板淡入动画。",
        en: "Toggle inkBar and tabPane animations independently.",
      },
      code: `import { Tabs } from "@s-design/sui";

export function Demo() {
  return <Tabs animated={{ inkBar: true, tabPane: true }} items={[]} />;
}`,
      render: () => <Tabs animated={{ inkBar: true, tabPane: true }} items={baseItems} />,
    },
    {
      id: "style-class",
      title: { zh: "自定义语义结构的样式和类", en: "Custom semantic dom styling" },
      description: {
        zh: "通过 classes / styles（对象或函数）定制 root、header、item、indicator、body、content、popup.root。",
        en: "Customize semantic slots including popup.root.",
      },
      code: `import { Tabs } from "@s-design/sui";

export function Demo() {
  return (
    <Tabs
      styles={{
        header: { background: "var(--s-color-fill-quaternary)", padding: "0 12px", "border-radius": "8px" },
        indicator: { height: "3px", "border-radius": "999px" },
        content: { padding: "8px 0" },
      }}
      items={[]}
    />
  );
}`,
      render: () => (
        <Tabs
          styles={({ props }) => ({
            header: {
              background: props.type === "card" ? "transparent" : "var(--s-color-fill-quaternary)",
              padding: "0 12px",
              "border-radius": "8px",
            },
            indicator: { height: "3px", "border-radius": "999px" },
            content: { padding: "8px 0" },
          })}
          items={baseItems}
        />
      ),
    },
    {
      id: "card-top",
      title: { zh: "卡片式页签容器", en: "Container of card type Tab" },
      description: {
        zh: "用于容器顶部，需要一点额外的样式覆盖。",
        en: "Should be placed at the top of container, needs to override styles.",
      },
      code: `import { Tabs, type TabItemType } from "@s-design/sui";

const cardTopItems: TabItemType[] = Array.from({ length: 3 }).map((_, i) => {
  const id = String(i + 1);
  return {
    key: id,
    label: \`Tab Title \${id}\`,
  };
});

export function TabsCardTopDemo() {
  return (
    <div style={{ padding: "16px", background: "var(--s-color-fill-quaternary)" }}>
      <Tabs
        type="card"
        items={cardTopItems}
        styles={{
          header: { margin: 0 },
          body: { padding: "16px", background: "var(--s-color-bg-container)" },
        }}
        contentRender={({ item }) => (
          <>
            <p>Content of Tab Pane {item.key}</p>
            <p>Content of Tab Pane {item.key}</p>
            <p>Content of Tab Pane {item.key}</p>
          </>
        )}
      />
    </div>
  );
}`,
      render: () => {
        const cardTopItems: TabItemType[] = Array.from({ length: 3 }).map((_, i) => {
          const id = String(i + 1);
          return {
            key: id,
            label: `Tab Title ${id}`,
          };
        });
        return (
          <div style={{ padding: "16px", background: "var(--s-color-fill-quaternary)" }}>
            <Tabs
              type="card"
              items={cardTopItems}
              styles={{
                header: { margin: 0 },
                body: { padding: "16px", background: "var(--s-color-bg-container)" },
              }}
              contentRender={({ item }) => (
                <>
                  <p>Content of Tab Pane {item.key}</p>
                  <p>Content of Tab Pane {item.key}</p>
                  <p>Content of Tab Pane {item.key}</p>
                </>
              )}
            />
          </div>
        );
      },
    },
  ],
  props: [
    {
      name: "activeKey",
      description: { zh: "当前激活面板 key（受控）", en: "Current active tab key" },
      type: "string",
    },
    {
      name: "defaultActiveKey",
      description: { zh: "默认激活面板 key", en: "Initial active tab key" },
      type: "string",
    },
    {
      name: "items",
      description: { zh: "选项卡配置数组", en: "Tab items" },
      type: "TabItemType[]",
      default: "[]",
    },
    {
      name: "type",
      description: { zh: "页签样式类型", en: "Tab style type" },
      type: '"line" | "card" | "editable-card"',
      default: '"line"',
    },
    {
      name: "size",
      description: { zh: "尺寸大小", en: "Size of tabs" },
      type: '"small" | "medium" | "large"',
      default: '"medium"',
    },
    {
      name: "tabPlacement",
      description: { zh: "页签位置（兼容 tabPosition）", en: "Placement of tab bar" },
      type: '"top" | "end" | "bottom" | "start"',
      default: '"top"',
    },
    {
      name: "centered",
      description: { zh: "标签居中展示", en: "Center tabs" },
      type: "boolean",
      default: "false",
    },
    {
      name: "animated",
      description: { zh: "动画开关", en: "Enable inkBar/tabPane animation" },
      type: "boolean | { inkBar?: boolean; tabPane?: boolean }",
      default: "{ inkBar: true, tabPane: false }",
    },
    {
      name: "indicator",
      description: { zh: "指示条长度与对齐", en: "Indicator size & align" },
      type: "{ size?: number | ((origin: number) => number); align?: 'start' | 'center' | 'end' }",
    },
    {
      name: "scrollPosition",
      description: { zh: "激活标签滚动对齐方式", en: "Active tab scroll alignment" },
      type: '"auto" | "start" | "center" | "end" | number',
      default: '"auto"',
    },
    {
      name: "more",
      description: {
        zh: "折叠菜单配置（含 icon、trigger、popupRender）",
        en: "Overflow menu config",
      },
      type: "TabsMoreProps",
    },
    {
      name: "moreIcon",
      description: { zh: "自定义更多图标", en: "Custom overflow icon" },
      type: "JSX.Element",
    },
    {
      name: "addIcon",
      description: { zh: "自定义新增图标", en: "Custom add icon" },
      type: "JSX.Element",
    },
    {
      name: "removeIcon",
      description: { zh: "自定义移除图标", en: "Custom remove icon" },
      type: "JSX.Element",
    },
    {
      name: "hideAdd",
      description: { zh: "隐藏新增按钮", en: "Hide add button" },
      type: "boolean",
      default: "false",
    },
    {
      name: "destroyOnHidden",
      description: { zh: "隐藏时销毁面板 DOM", en: "Destroy hidden panel DOM" },
      type: "boolean",
      default: "false",
    },
    {
      name: "tabBarExtraContent",
      description: { zh: "标签栏两侧附加内容", en: "Extra content in tab bar" },
      type: "JSX.Element | { left?: JSX.Element; right?: JSX.Element }",
    },
    {
      name: "tabBarGutter",
      description: { zh: "标签间距", en: "Gap between tabs" },
      type: "number",
    },
    {
      name: "tabBarStyle",
      description: { zh: "标签栏样式", en: "Tab bar inline style" },
      type: "JSX.CSSProperties",
    },
    {
      name: "renderTabBar",
      description: { zh: "自定义页签头", en: "Custom tab bar wrapper" },
      type: "(props, DefaultTabBar) => JSX.Element",
    },
    {
      name: "labelRender",
      description: { zh: "自定义标签头渲染", en: "Custom tab label renderer" },
      type: "({ item, index }) => JSX.Element",
    },
    {
      name: "contentRender",
      description: { zh: "自定义内容面板渲染", en: "Custom panel renderer" },
      type: "({ item, index }) => JSX.Element",
    },
    {
      name: "ref",
      description: { zh: "获取实例（含 nativeElement）", en: "Ref handle with nativeElement" },
      type: "(api: TabsRef) => void",
    },
    {
      name: "classes",
      description: { zh: "语义化类名（支持 popup.root）", en: "Semantic class names" },
      type: "Resolvable<...>",
    },
    {
      name: "styles",
      description: { zh: "语义化样式（支持 popup.root）", en: "Semantic inline styles" },
      type: "Resolvable<...>",
    },
    {
      name: "onChange",
      description: { zh: "切换面板回调", en: "Active key change handler" },
      type: "(activeKey: string) => void",
    },
    {
      name: "onEdit",
      description: { zh: "新增/移除回调", en: "Add/remove handler" },
      type: "(targetKey, action) => void",
    },
    {
      name: "onTabClick",
      description: { zh: "点击标签回调", en: "Tab click handler" },
      type: "(key: string, e) => void",
    },
    {
      name: "onTabScroll",
      description: { zh: "滚动标签回调", en: "Tab scroll handler" },
      type: "(info) => void",
    },
  ],
  semanticSlots: [
    { slot: "root", description: { zh: "根容器", en: "Root wrapper" } },
    { slot: "header", description: { zh: "导航栏容器", en: "Nav bar header" } },
    { slot: "item", description: { zh: "单个标签项", en: "Tab item" } },
    { slot: "remove", description: { zh: "移除按钮", en: "Remove button" } },
    { slot: "indicator", description: { zh: "滑动指示条", en: "Active ink bar" } },
    { slot: "body", description: { zh: "内容区外层容器", en: "Content holder" } },
    { slot: "content", description: { zh: "单个面板内容", en: "Tab pane content" } },
    { slot: "popup.root", description: { zh: "溢出更多菜单弹层", en: "Overflow dropdown root" } },
  ],
  designTokens: [
    {
      name: "--s-primary",
      description: { zh: "激活标签文字与指示条颜色", en: "Active tab and ink bar color" },
      type: "color",
      default: "#1677ff",
    },
    {
      name: "--s-color-split",
      description: { zh: "导航栏分割线颜色", en: "Divider line color" },
      type: "color",
      default: "rgba(5, 5, 5, 0.06)",
    },
  ],
  faq: [
    {
      question: {
        zh: "如何隐藏单个标签的关闭按钮？",
        en: "How to hide the close icon on a single editable tab?",
      },
      answer: {
        zh: "在对应 TabItem 上设置 closable: false 或 closeIcon: null / false 即可。",
        en: "Set closable: false or closeIcon: null / false on the tab item.",
      },
    },
  ],
};
