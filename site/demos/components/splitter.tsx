import { createSignal } from "solid-js";
import { Button, Flex, Splitter, Tabs } from "@s-design/sui";
import { ChevronLeftIcon, ChevronRightIcon } from "@icons";
import { t } from "../../state";
import type { ComponentDoc } from "../types";

const panelBox = {
  display: "flex",
  "align-items": "center",
  "justify-content": "center",
  height: "100%",
  padding: "16px",
  color: "var(--s-color-text-secondary)",
  "font-weight": 500,
};

export const splitterDoc: ComponentDoc = {
  name: "Splitter",
  slug: "splitter",
  category: "layout",
  importName: "Splitter",
  subComponents: ["Splitter.Panel"],
  title: { zh: "分割面板", en: "Splitter" },
  description: {
    zh: "可拖拽调整尺寸的多栏分割面板，支持水平/垂直方向、最小/最大阈值、受控尺寸、折叠按钮、折叠动画、自定义图标与 lazy 延迟渲染。",
    en: "Draggable split-pane layout with horizontal/vertical orientation, min/max bounds, controlled sizes, collapsible panels with motion, custom icons, and lazy drag.",
  },
  whenToUse: {
    zh: [
      "构建 IDE、文档编辑器、邮件客户端或日志分栏界面时。",
      "需要让用户拖拽分隔条自由调节各区域占比或一键折叠侧栏时。",
    ],
    en: [
      "For IDEs, split editors, mail clients, or adjustable inspector panes.",
      "When users need to drag dividers or collapse side panels smoothly.",
    ],
  },
  howToUse: {
    description: {
      zh: "在 Splitter 内放置多个 Splitter.Panel，按需配置 defaultSize / size / min / max / collapsible。",
      en: "Place Splitter.Panel children inside Splitter and configure size bounds or collapsible behavior.",
    },
    code: `import { Splitter } from "@s-design/sui";

export function App() {
  return (
    <Splitter style={{ height: "200px" }}>
      <Splitter.Panel defaultSize="40%" min="20%" max="70%">First</Splitter.Panel>
      <Splitter.Panel>Second</Splitter.Panel>
    </Splitter>
  );
}`,
  },
  demos: [
    {
      id: "size",
      title: { zh: "基础用法", en: "Basic" },
      description: {
        zh: "拖拽分隔条实时调整面板尺寸，支持最小/最大限制。",
        en: "Drag the divider bar to resize panels within min/max constraints.",
      },
      code: `import { Splitter } from "@s-design/sui";

export function SizeSplitterDemo() {
  return (
    <Splitter style={{ height: "160px", "box-shadow": "0 0 10px rgba(0,0,0,0.06)" }}>
      <Splitter.Panel defaultSize="40%" min="20%" max="70%">First</Splitter.Panel>
      <Splitter.Panel>Second</Splitter.Panel>
    </Splitter>
  );
}`,
      render: () => (
        <Splitter
          style={{
            height: "160px",
            border: "1px solid var(--s-color-border-secondary)",
            "border-radius": "8px",
          }}
        >
          <Splitter.Panel defaultSize="40%" min="20%" max="70%">
            <div style={panelBox}>First</div>
          </Splitter.Panel>
          <Splitter.Panel>
            <div style={panelBox}>Second</div>
          </Splitter.Panel>
        </Splitter>
      ),
    },
    {
      id: "vertical",
      title: { zh: "垂直", en: "Vertical" },
      description: {
        zh: '使用 orientation="vertical"（或 vertical 简写）实现上下分割。',
        en: 'Use orientation="vertical" or vertical for top-bottom splitting.',
      },
      code: `import { Splitter } from "@s-design/sui";

export function VerticalSplitterDemo() {
  return (
    <Splitter orientation="vertical" style={{ height: "200px" }}>
      <Splitter.Panel defaultSize="45%">Top</Splitter.Panel>
      <Splitter.Panel>Bottom</Splitter.Panel>
    </Splitter>
  );
}`,
      render: () => (
        <Splitter
          orientation="vertical"
          style={{
            height: "200px",
            border: "1px solid var(--s-color-border-secondary)",
            "border-radius": "8px",
          }}
        >
          <Splitter.Panel defaultSize="45%">
            <div style={panelBox}>Top</div>
          </Splitter.Panel>
          <Splitter.Panel>
            <div style={panelBox}>Bottom</div>
          </Splitter.Panel>
        </Splitter>
      ),
    },
    {
      id: "control",
      title: { zh: "受控模式", en: "Controlled Mode" },
      description: {
        zh: "受控管理面板尺寸并通过按钮或拖拽更新。",
        en: "Control panel sizes externally via size and onResize.",
      },
      code: `import { createSignal } from "solid-js";
import { Button, Flex, Splitter } from "@s-design/sui";

export function ControlSplitterDemo() {
  const [sizes, setSizes] = createSignal<(number | string)[]>(["50%", "50%"]);
  return (
    <Flex vertical gap="small">
      <Button size="small" onClick={() => setSizes(["50%", "50%"])}>Reset 50 / 50</Button>
      <Splitter style={{ height: "150px" }} onResize={(s) => setSizes(s)}>
        <Splitter.Panel size={sizes()[0]}>First</Splitter.Panel>
        <Splitter.Panel size={sizes()[1]}>Second</Splitter.Panel>
      </Splitter>
    </Flex>
  );
}`,
      render: () => {
        const [sizes, setSizes] = createSignal<(number | string)[]>(["50%", "50%"]);
        return (
          <Flex vertical gap="small">
            <div>
              <Button size="small" onClick={() => setSizes(["50%", "50%"])}>
                {t("重置 50 / 50", "Reset 50 / 50")}
              </Button>
            </div>
            <Splitter
              style={{
                height: "150px",
                border: "1px solid var(--s-color-border-secondary)",
                "border-radius": "8px",
              }}
              onResize={(s) => setSizes(s)}
            >
              <Splitter.Panel size={sizes()[0]}>
                <div style={panelBox}>First</div>
              </Splitter.Panel>
              <Splitter.Panel size={sizes()[1]}>
                <div style={panelBox}>Second</div>
              </Splitter.Panel>
            </Splitter>
          </Flex>
        );
      },
    },
    {
      id: "collapsible",
      title: { zh: "可折叠", en: "Collapsible" },
      description: {
        zh: "启用 collapsible 显示快速折叠按钮并附带平滑动画。",
        en: "Enable collapsible on panels for one-click expand/collapse with motion.",
      },
      code: `import { Splitter } from "@s-design/sui";

export function CollapsibleSplitterDemo() {
  return (
    <Splitter showCollapsibleIcon style={{ height: "160px" }}>
      <Splitter.Panel collapsible min="15%">First</Splitter.Panel>
      <Splitter.Panel collapsible>Second</Splitter.Panel>
    </Splitter>
  );
}`,
      render: () => (
        <Splitter
          showCollapsibleIcon
          style={{
            height: "160px",
            border: "1px solid var(--s-color-border-secondary)",
            "border-radius": "8px",
          }}
        >
          <Splitter.Panel collapsible min="15%">
            <div style={panelBox}>First</div>
          </Splitter.Panel>
          <Splitter.Panel collapsible>
            <div style={panelBox}>Second</div>
          </Splitter.Panel>
        </Splitter>
      ),
    },
    {
      id: "collapsibleIcon",
      title: { zh: "折叠图标", en: "Collapsible Icon" },
      description: {
        zh: "通过 collapsibleIcon 或 collapsible.icon 自定义展开/收起图标。",
        en: "Customize start/end collapse button icons via collapsibleIcon.",
      },
      code: `import { Splitter } from "@s-design/sui";
import { ChevronLeftIcon, ChevronRightIcon } from "@icons";

export function CollapsibleIconDemo() {
  return (
    <Splitter
      showCollapsibleIcon
      collapsibleIcon={{ start: <ChevronLeftIcon size={12} />, end: <ChevronRightIcon size={12} /> }}
      style={{ height: "160px" }}
    >
      <Splitter.Panel collapsible>Left</Splitter.Panel>
      <Splitter.Panel collapsible>Right</Splitter.Panel>
    </Splitter>
  );
}`,
      render: () => (
        <Splitter
          showCollapsibleIcon
          collapsibleIcon={{
            start: <ChevronLeftIcon size={12} />,
            end: <ChevronRightIcon size={12} />,
          }}
          style={{
            height: "160px",
            border: "1px solid var(--s-color-border-secondary)",
            "border-radius": "8px",
          }}
        >
          <Splitter.Panel collapsible>
            <div style={panelBox}>Left</div>
          </Splitter.Panel>
          <Splitter.Panel collapsible>
            <div style={panelBox}>Right</div>
          </Splitter.Panel>
        </Splitter>
      ),
    },
    {
      id: "multiple",
      title: { zh: "多面板", en: "Multiple Panels" },
      description: {
        zh: "同时包含三个及以上可拖拽调整面板。",
        en: "Coordinate three or more resizable panels.",
      },
      code: `import { Splitter } from "@s-design/sui";

export function MultipleSplitterDemo() {
  return (
    <Splitter style={{ height: "160px" }}>
      <Splitter.Panel defaultSize="25%" min="15%">Panel 1</Splitter.Panel>
      <Splitter.Panel collapsible>Panel 2</Splitter.Panel>
      <Splitter.Panel defaultSize="25%" min="15%">Panel 3</Splitter.Panel>
    </Splitter>
  );
}`,
      render: () => (
        <Splitter
          style={{
            height: "160px",
            border: "1px solid var(--s-color-border-secondary)",
            "border-radius": "8px",
          }}
        >
          <Splitter.Panel defaultSize="25%" min="15%">
            <div style={panelBox}>Panel 1</div>
          </Splitter.Panel>
          <Splitter.Panel collapsible>
            <div style={panelBox}>Panel 2</div>
          </Splitter.Panel>
          <Splitter.Panel defaultSize="25%" min="15%">
            <div style={panelBox}>Panel 3</div>
          </Splitter.Panel>
        </Splitter>
      ),
    },
    {
      id: "group",
      title: { zh: "布局组合", en: "Complex Combination" },
      description: {
        zh: "嵌套水平与垂直 Splitter 构建复杂工作台。",
        en: "Nest horizontal and vertical splitters for IDE-like layouts.",
      },
      code: `import { Splitter } from "@s-design/sui";

export function GroupSplitterDemo() {
  return (
    <Splitter style={{ height: "220px" }}>
      <Splitter.Panel defaultSize="30%">Left</Splitter.Panel>
      <Splitter.Panel>
        <Splitter orientation="vertical">
          <Splitter.Panel>Top</Splitter.Panel>
          <Splitter.Panel>Bottom</Splitter.Panel>
        </Splitter>
      </Splitter.Panel>
    </Splitter>
  );
}`,
      render: () => (
        <Splitter
          style={{
            height: "220px",
            border: "1px solid var(--s-color-border-secondary)",
            "border-radius": "8px",
          }}
        >
          <Splitter.Panel defaultSize="30%">
            <div style={panelBox}>Left</div>
          </Splitter.Panel>
          <Splitter.Panel>
            <Splitter orientation="vertical">
              <Splitter.Panel>
                <div style={panelBox}>Top</div>
              </Splitter.Panel>
              <Splitter.Panel>
                <div style={panelBox}>Bottom</div>
              </Splitter.Panel>
            </Splitter>
          </Splitter.Panel>
        </Splitter>
      ),
    },
    {
      id: "size-mix",
      title: { zh: "尺寸混合", en: "Size Mixed" },
      description: {
        zh: "混用固定像素与百分比尺寸。",
        en: "Mix pixel values with percentage sizes across panels.",
      },
      code: `import { Splitter } from "@s-design/sui";

export function SizeMixSplitterDemo() {
  return (
    <Splitter style={{ height: "160px" }}>
      <Splitter.Panel defaultSize={180} min={100}>180px</Splitter.Panel>
      <Splitter.Panel defaultSize="40%">40%</Splitter.Panel>
      <Splitter.Panel>Auto</Splitter.Panel>
    </Splitter>
  );
}`,
      render: () => (
        <Splitter
          style={{
            height: "160px",
            border: "1px solid var(--s-color-border-secondary)",
            "border-radius": "8px",
          }}
        >
          <Splitter.Panel defaultSize={180} min={100}>
            <div style={panelBox}>180px</div>
          </Splitter.Panel>
          <Splitter.Panel defaultSize="40%">
            <div style={panelBox}>40%</div>
          </Splitter.Panel>
          <Splitter.Panel>
            <div style={panelBox}>Auto</div>
          </Splitter.Panel>
        </Splitter>
      ),
    },
    {
      id: "lazy",
      title: { zh: "延迟渲染", en: "Lazy Mode" },
      description: {
        zh: "拖拽过程中仅移动预览条，松开鼠标后更新面板尺寸。",
        en: "Preview bar moves during drag and commits panel sizes on release.",
      },
      code: `import { Splitter } from "@s-design/sui";

export function LazySplitterDemo() {
  return (
    <Splitter lazy style={{ height: "160px" }}>
      <Splitter.Panel defaultSize="40%" min="20%" max="70%">First</Splitter.Panel>
      <Splitter.Panel>Second</Splitter.Panel>
    </Splitter>
  );
}`,
      render: () => (
        <Splitter
          lazy
          style={{
            height: "160px",
            border: "1px solid var(--s-color-border-secondary)",
            "border-radius": "8px",
          }}
        >
          <Splitter.Panel defaultSize="40%" min="20%" max="70%">
            <div style={panelBox}>First (lazy)</div>
          </Splitter.Panel>
          <Splitter.Panel>
            <div style={panelBox}>Second (lazy)</div>
          </Splitter.Panel>
        </Splitter>
      ),
    },
    {
      id: "reset",
      title: { zh: "双击重置", en: "Double-click Reset" },
      description: {
        zh: "双击分隔条恢复初始比例并触发 onDraggerDoubleClick。",
        en: "Double-click the dragger bar to reset sizes to initial defaults.",
      },
      code: `import { createSignal } from "solid-js";
import { Flex, Splitter } from "@s-design/sui";

export function ResetSplitterDemo() {
  const [note, setNote] = createSignal("Drag divider then double-click it to reset");
  return (
    <Flex vertical gap="small">
      <div style={{ "font-size": "12px", color: "var(--s-color-text-secondary)" }}>{note()}</div>
      <Splitter style={{ height: "150px" }} onDraggerDoubleClick={(i) => setNote("Reset bar #" + i)}>
        <Splitter.Panel defaultSize="35%">35%</Splitter.Panel>
        <Splitter.Panel>65%</Splitter.Panel>
      </Splitter>
    </Flex>
  );
}`,
      render: () => {
        const [note, setNote] = createSignal(
          t("拖拽分隔条后双击可重置", "Drag divider then double-click it to reset")
        );
        return (
          <Flex vertical gap="small">
            <div style={{ "font-size": "12px", color: "var(--s-color-text-secondary)" }}>
              {note()}
            </div>
            <Splitter
              style={{
                height: "150px",
                border: "1px solid var(--s-color-border-secondary)",
                "border-radius": "8px",
              }}
              onDraggerDoubleClick={(i) => setNote(t(`已重置分隔条 #${i}`, `Reset bar #${i}`))}
            >
              <Splitter.Panel defaultSize="35%">
                <div style={panelBox}>35%</div>
              </Splitter.Panel>
              <Splitter.Panel>
                <div style={panelBox}>65%</div>
              </Splitter.Panel>
            </Splitter>
          </Flex>
        );
      },
    },
    {
      id: "style-class",
      title: { zh: "自定义语义结构的样式和类", en: "Custom semantic dom styling" },
      description: {
        zh: "通过 classes 与 styles（支持 dragger.default / dragger.active）定制插槽。",
        en: "Customize root, panel, bar, and dragger (default/active) semantic slots.",
      },
      code: `import { Splitter } from "@s-design/sui";

export function StyleClassSplitterDemo() {
  return (
    <Splitter
      style={{ height: "160px" }}
      classes={{ root: "sp-root", panel: "sp-panel" }}
      styles={{
        panel: { background: "var(--s-color-fill-quaternary)" },
        dragger: {
          default: { background: "var(--s-primary-border)" },
          active: { background: "var(--s-primary)" },
        },
      }}
    >
      <Splitter.Panel defaultSize="45%">Panel A</Splitter.Panel>
      <Splitter.Panel>Panel B</Splitter.Panel>
    </Splitter>
  );
}`,
      render: () => (
        <Splitter
          style={{
            height: "160px",
            border: "1px solid var(--s-color-border-secondary)",
            "border-radius": "8px",
          }}
          classes={{ root: "sp-root", panel: "sp-panel" }}
          styles={{
            panel: { background: "var(--s-color-fill-quaternary)" },
            dragger: {
              default: { background: "var(--s-primary-border)" },
              active: { background: "var(--s-primary)" },
            },
          }}
        >
          <Splitter.Panel defaultSize="45%">
            <div style={panelBox}>Panel A</div>
          </Splitter.Panel>
          <Splitter.Panel>
            <div style={panelBox}>Panel B</div>
          </Splitter.Panel>
        </Splitter>
      ),
    },
    {
      id: "nested-in-tabs",
      title: { zh: "嵌套在 Tabs 中", en: "Nested in Tabs" },
      description: {
        zh: "在 Tab 面板切换时自动通过 ResizeObserver 同步尺寸。",
        en: "Automatically recalculates sizes via ResizeObserver inside Tabs.",
      },
      code: `import { Splitter, Tabs } from "@s-design/sui";

export function NestedInTabsDemo() {
  return (
    <Tabs
      items={[
        {
          key: "1",
          label: "Workspace",
          children: (
            <Splitter style={{ height: "150px" }}>
              <Splitter.Panel defaultSize="40%">Explorer</Splitter.Panel>
              <Splitter.Panel>Editor</Splitter.Panel>
            </Splitter>
          ),
        },
        { key: "2", label: "Preview", children: <div>Preview pane</div> },
      ]}
    />
  );
}`,
      render: () => (
        <Tabs
          items={[
            {
              key: "1",
              label: "Workspace",
              children: (
                <Splitter
                  style={{
                    height: "150px",
                    border: "1px solid var(--s-color-border-secondary)",
                    "border-radius": "8px",
                  }}
                >
                  <Splitter.Panel defaultSize="40%">
                    <div style={panelBox}>Explorer</div>
                  </Splitter.Panel>
                  <Splitter.Panel>
                    <div style={panelBox}>Editor</div>
                  </Splitter.Panel>
                </Splitter>
              ),
            },
            {
              key: "2",
              label: "Preview",
              children: <div style={{ padding: "16px" }}>{t("预览面板", "Preview pane")}</div>,
            },
          ]}
        />
      ),
    },
  ],
  props: [
    {
      name: "orientation",
      description: { zh: "布局方向（优先级高于 vertical 与 layout）", en: "Layout orientation" },
      type: "'horizontal' | 'vertical'",
      default: "'horizontal'",
    },
    {
      name: "vertical",
      description: { zh: "是否垂直排列", en: "Shorthand for vertical orientation" },
      type: "boolean",
      default: "false",
    },
    {
      name: "lazy",
      description: { zh: "延迟渲染模式", en: "Delay resize commit until mouse release" },
      type: "boolean",
      default: "false",
    },
    {
      name: "destroyOnHidden",
      description: { zh: "折叠时销毁面板内容", en: "Destroy panel content when collapsed" },
      type: "boolean",
      default: "false",
    },
    {
      name: "draggerIcon",
      description: { zh: "自定义拖拽图标", en: "Custom dragger icon" },
      type: "JSX.Element",
    },
    {
      name: "collapsibleIcon",
      description: { zh: "自定义折叠图标", en: "Custom collapse icons" },
      type: "{ start?: JSX.Element; end?: JSX.Element }",
    },
    {
      name: "collapsible",
      description: { zh: "折叠动画与图标配置", en: "Collapse motion and icon config" },
      type: "{ motion?: boolean; icon?: { start?: JSX.Element; end?: JSX.Element } }",
    },
    {
      name: "showCollapsibleIcon",
      description: { zh: "折叠按钮显示策略", en: "Collapse button visibility strategy" },
      type: "boolean | 'auto'",
      default: "'auto'",
    },
    {
      name: "onResizeStart",
      description: { zh: "开始拖拽回调", en: "Resize start callback" },
      type: "(sizes: number[]) => void",
    },
    {
      name: "onResize",
      description: { zh: "尺寸变化回调", en: "Resize callback" },
      type: "(sizes: number[]) => void",
    },
    {
      name: "onResizeEnd",
      description: { zh: "拖拽结束回调", en: "Resize end callback" },
      type: "(sizes: number[]) => void",
    },
    {
      name: "onCollapse",
      description: { zh: "展开-收起回调", en: "Collapse state callback" },
      type: "(collapsed: boolean[], sizes: number[]) => void",
    },
    {
      name: "onDraggerDoubleClick",
      description: { zh: "双击拖拽条回调", en: "Dragger double-click callback" },
      type: "(index: number) => void",
    },
    {
      name: "classes",
      description: { zh: "语义化插槽类名（root/panel/bar/dragger）", en: "Semantic class names" },
      type: "Resolvable<SplitterClasses>",
    },
    {
      name: "styles",
      description: { zh: "语义化插槽样式（root/panel/bar/dragger）", en: "Semantic styles" },
      type: "Resolvable<SplitterStyles>",
    },
  ],
  semanticSlots: [
    { slot: "root", description: { zh: "分割面板根容器", en: "Root splitter container" } },
    { slot: "panel", description: { zh: "面板内容容器", en: "Panel container" } },
    { slot: "bar", description: { zh: "分隔条容器", en: "Divider bar" } },
    {
      slot: "dragger",
      description: {
        zh: "拖拽手柄（支持 default/active 子槽）",
        en: "Dragger handle (supports default/active)",
      },
    },
  ],
  faq: [
    {
      question: {
        zh: "如何在折叠时释放面板 DOM？",
        en: "How to unmount panel contents when collapsed?",
      },
      answer: {
        zh: "在 Splitter 或单个 Splitter.Panel 上设置 destroyOnHidden={true}。",
        en: "Set destroyOnHidden={true} on Splitter or individual Splitter.Panel.",
      },
    },
  ],
};
