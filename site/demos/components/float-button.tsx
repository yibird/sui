import { createSignal } from "solid-js";
import { Flex, FloatButton, message, Segmented, Space, Switch } from "@s-design/sui";
import { ArrowUpIcon, BellIcon, FileTextIcon, PlusIcon, SearchIcon, SparklesIcon } from "@icons";
import { t } from "../../state";
import type { ComponentDoc } from "../types";

const relStyle = { position: "relative", inset: "auto" } as const;

export const floatButtonDoc: ComponentDoc = {
  name: "FloatButton",
  slug: "float-button",
  category: "general",
  importName: "FloatButton",
  subComponents: ["FloatButton.Group", "FloatButton.BackTop"],
  title: { zh: "悬浮按钮", en: "FloatButton" },
  description: {
    zh: "悬浮于页面角落的全局快捷操作按钮，支持 Portal 提示气泡、徽标、click / hover 分组菜单、滚动进度环以及 BackTop 平滑返回顶部。",
    en: "A floating button for global quick actions with portal tooltips, badges, click/hover Group menus, scroll progress rings, and smooth BackTop scrolling.",
  },
  whenToUse: {
    zh: [
      "用于页面全局性操作，如客服入口、快速新建、文档帮助或意见反馈。",
      "需要将多个相关全局动作收拢为圆形或方形一体式展开菜单（FloatButton.Group）时。",
      "长列表或长文档页面需要提供平滑返回顶部与滚动进度提示（FloatButton.BackTop）时。",
    ],
    en: [
      "For global page actions such as support, quick creation, help docs, or feedback.",
      "When grouping related floating actions into a collapsible circle or unified square menu bar via FloatButton.Group.",
      "When long pages need smooth scroll-to-top and progress ring feedback via FloatButton.BackTop.",
    ],
  },
  howToUse: {
    description: {
      zh: "直接放置于页面根部即可固定在右下角；在局部容器中演示或布局时，可通过 styles.root 覆写定位。",
      en: "Place at the page root to pin to the bottom-right corner; override styles.root position when embedding inside a container.",
    },
    code: `import { FloatButton } from "@s-design/sui";
import { FileTextIcon, PlusIcon } from "@icons";

export function App() {
  return (
    <>
      <FloatButton type="primary" icon={<PlusIcon size={18} />} tooltip="Quick Create" />
      <FloatButton.Group trigger="hover" icon={<FileTextIcon size={18} />}>
        <FloatButton tooltip="Docs" />
        <FloatButton.BackTop visibilityHeight={200} showProgress />
      </FloatButton.Group>
    </>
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
      code: `import { FloatButton, message } from "@s-design/sui";

export function BasicFloatButtonDemo() {
  return (
    <FloatButton
      styles={{ root: { position: "relative", inset: "auto" } }}
      onClick={() => message.info("FloatButton clicked")}
    />
  );
}`,
      render: () => (
        <FloatButton
          styles={{ root: relStyle }}
          aria-label="Float action"
          onClick={() => message.info(t("点击了悬浮按钮", "FloatButton clicked"))}
        />
      ),
    },
    {
      id: "type",
      title: { zh: "类型", en: "Type" },
      description: {
        zh: "通过 type 设置为 default 或 primary 按钮。",
        en: "Switch between default and primary button styles via type.",
      },
      code: `import { Flex, FloatButton } from "@s-design/sui";
import { FileTextIcon, PlusIcon } from "@icons";

export function TypeFloatButtonDemo() {
  return (
    <Flex gap="large" align="center">
      <FloatButton type="primary" styles={{ root: { position: "relative", inset: "auto" } }} icon={<PlusIcon size={18} />} />
      <FloatButton type="default" styles={{ root: { position: "relative", inset: "auto" } }} icon={<FileTextIcon size={18} />} />
    </Flex>
  );
}`,
      render: () => (
        <Flex gap="large" align="center">
          <FloatButton
            type="primary"
            styles={{ root: relStyle }}
            icon={<PlusIcon size={18} />}
            aria-label="Primary"
          />
          <FloatButton
            type="default"
            styles={{ root: relStyle }}
            icon={<FileTextIcon size={18} />}
            aria-label="Default"
          />
        </Flex>
      ),
    },
    {
      id: "shape",
      title: { zh: "形状", en: "Shape" },
      description: {
        zh: "通过 shape 设置为 circle（圆形）或 square（方形）。",
        en: "Set shape to circle or square.",
      },
      code: `import { Flex, FloatButton } from "@s-design/sui";
import { FileTextIcon, SparklesIcon } from "@icons";

export function ShapeFloatButtonDemo() {
  return (
    <Flex gap="large" align="center">
      <FloatButton shape="circle" type="primary" styles={{ root: { position: "relative", inset: "auto" } }} icon={<SparklesIcon size={18} />} />
      <FloatButton shape="square" type="primary" styles={{ root: { position: "relative", inset: "auto" } }} icon={<FileTextIcon size={18} />} />
    </Flex>
  );
}`,
      render: () => (
        <Flex gap="large" align="center">
          <FloatButton
            shape="circle"
            type="primary"
            styles={{ root: relStyle }}
            icon={<SparklesIcon size={18} />}
            aria-label="Circle"
          />
          <FloatButton
            shape="square"
            type="primary"
            styles={{ root: relStyle }}
            icon={<FileTextIcon size={18} />}
            aria-label="Square"
          />
        </Flex>
      ),
    },
    {
      id: "content",
      title: { zh: "描述", en: "Content" },
      description: {
        zh: "通过 content（或旧版别名 description）在方形按钮中展示文字说明。",
        en: "Display concise text labels inside square buttons via content (or legacy description).",
      },
      code: `import { Flex, FloatButton } from "@s-design/sui";
import { FileTextIcon } from "@icons";

export function ContentFloatButtonDemo() {
  return (
    <Flex gap="large" align="center">
      <FloatButton shape="square" styles={{ root: { position: "relative", inset: "auto" } }} content="HELP" />
      <FloatButton shape="square" type="primary" styles={{ root: { position: "relative", inset: "auto" } }} icon={<FileTextIcon size={16} />} content="DOC" />
    </Flex>
  );
}`,
      render: () => (
        <Flex gap="large" align="center">
          <FloatButton shape="square" styles={{ root: relStyle }} content="HELP" />
          <FloatButton
            shape="square"
            type="primary"
            styles={{ root: relStyle }}
            icon={<FileTextIcon size={16} />}
            content="DOC"
          />
        </Flex>
      ),
    },
    {
      id: "tooltip",
      title: { zh: "含有气泡卡片的悬浮按钮", en: "FloatButton with tooltip" },
      description: {
        zh: "悬停或聚焦查看通过 Portal 渲染的提示气泡。",
        en: "Hover or focus to reveal a portal-rendered tooltip bubble.",
      },
      code: `import { Flex, FloatButton } from "@s-design/sui";
import { FileTextIcon, PlusIcon } from "@icons";

export function TooltipFloatButtonDemo() {
  return (
    <Flex gap="large" align="center">
      <FloatButton styles={{ root: { position: "relative", inset: "auto" } }} tooltip="Documents" tooltipPlacement="top" icon={<FileTextIcon size={18} />} />
      <FloatButton type="primary" styles={{ root: { position: "relative", inset: "auto" } }} tooltip="Quick Create" tooltipPlacement="right" icon={<PlusIcon size={18} />} />
    </Flex>
  );
}`,
      render: () => (
        <Flex gap="large" align="center">
          <FloatButton
            styles={{ root: relStyle }}
            tooltip={t("文档", "Documents")}
            tooltipPlacement="top"
            icon={<FileTextIcon size={18} />}
          />
          <FloatButton
            type="primary"
            styles={{ root: relStyle }}
            tooltip={t("快速创建", "Quick Create")}
            tooltipPlacement="right"
            icon={<PlusIcon size={18} />}
          />
        </Flex>
      ),
    },
    {
      id: "group",
      title: { zh: "悬浮按钮组", en: "FloatButton Group" },
      description: {
        zh: "静态展示一组关联的圆形或方形悬浮按钮。",
        en: "Display a static unified bar of circle or square float buttons.",
      },
      code: `import { Flex, FloatButton } from "@s-design/sui";
import { BellIcon, FileTextIcon, SearchIcon } from "@icons";

export function GroupFloatButtonDemo() {
  return (
    <Flex gap="large" align="center">
      <FloatButton.Group shape="circle" styles={{ root: { position: "relative", inset: "auto" } }}>
        <FloatButton icon={<SearchIcon size={18} />} tooltip="Search" />
        <FloatButton icon={<FileTextIcon size={18} />} tooltip="Docs" />
      </FloatButton.Group>
      <FloatButton.Group shape="square" styles={{ root: { position: "relative", inset: "auto" } }}>
        <FloatButton icon={<BellIcon size={18} />} tooltip="Alerts" />
        <FloatButton icon={<FileTextIcon size={18} />} tooltip="Docs" />
      </FloatButton.Group>
    </Flex>
  );
}`,
      render: () => (
        <Flex gap="large" align="center">
          <FloatButton.Group shape="circle" styles={{ root: relStyle }}>
            <FloatButton
              icon={<SearchIcon size={18} />}
              tooltip="Search"
              tooltipPlacement="right"
            />
            <FloatButton
              icon={<FileTextIcon size={18} />}
              tooltip="Docs"
              tooltipPlacement="right"
            />
          </FloatButton.Group>
          <FloatButton.Group shape="square" styles={{ root: relStyle }}>
            <FloatButton icon={<BellIcon size={18} />} tooltip="Alerts" tooltipPlacement="right" />
            <FloatButton
              icon={<FileTextIcon size={18} />}
              tooltip="Docs"
              tooltipPlacement="right"
            />
          </FloatButton.Group>
        </Flex>
      ),
    },
    {
      id: "group-menu",
      title: { zh: "菜单模式", en: "Menu mode" },
      description: {
        zh: '通过 trigger="click" 或 "hover" 开启可展开的菜单模式。',
        en: 'Enable collapsible menu mode with trigger="click" or "hover".',
      },
      code: `import { Flex, FloatButton } from "@s-design/sui";
import { BellIcon, FileTextIcon, PlusIcon, SearchIcon } from "@icons";

export function GroupMenuDemo() {
  return (
    <Flex gap="large" align="center" style={{ "padding-top": "120px" }}>
      <FloatButton.Group trigger="hover" type="primary" styles={{ root: { position: "relative", inset: "auto" } }} icon={<PlusIcon size={18} />}>
        <FloatButton icon={<SearchIcon size={18} />} tooltip="Search" />
        <FloatButton icon={<BellIcon size={18} />} tooltip="Alerts" />
      </FloatButton.Group>
      <FloatButton.Group trigger="click" type="primary" styles={{ root: { position: "relative", inset: "auto" } }} icon={<FileTextIcon size={18} />}>
        <FloatButton icon={<SearchIcon size={18} />} tooltip="Search" />
        <FloatButton icon={<BellIcon size={18} />} tooltip="Alerts" />
      </FloatButton.Group>
    </Flex>
  );
}`,
      render: () => (
        <Flex gap="large" align="center" style={{ "padding-top": "116px" }}>
          <FloatButton.Group
            trigger="hover"
            type="primary"
            styles={{ root: relStyle }}
            icon={<PlusIcon size={18} />}
          >
            <FloatButton icon={<SearchIcon size={18} />} tooltip="Hover: Search" />
            <FloatButton icon={<BellIcon size={18} />} tooltip="Hover: Alerts" />
          </FloatButton.Group>
          <FloatButton.Group
            trigger="click"
            type="primary"
            styles={{ root: relStyle }}
            icon={<FileTextIcon size={18} />}
          >
            <FloatButton icon={<SearchIcon size={18} />} tooltip="Click: Search" />
            <FloatButton icon={<BellIcon size={18} />} tooltip="Click: Alerts" />
          </FloatButton.Group>
        </Flex>
      ),
    },
    {
      id: "controlled",
      title: { zh: "受控模式", en: "Controlled mode" },
      description: {
        zh: "通过 open 与 onOpenChange 受控管理菜单展开状态。",
        en: "Control menu visibility externally using open and onOpenChange.",
      },
      code: `import { createSignal } from "solid-js";
import { Flex, FloatButton, Space, Switch } from "@s-design/sui";
import { BellIcon, PlusIcon, SearchIcon } from "@icons";

export function ControlledFloatButtonDemo() {
  const [open, setOpen] = createSignal(false);
  return (
    <Flex gap="large" align="center" style={{ "padding-top": "116px" }}>
      <Space>
        <span>Open:</span>
        <Switch checked={open()} onChange={setOpen} />
      </Space>
      <FloatButton.Group
        trigger="click"
        open={open()}
        onOpenChange={setOpen}
        type="primary"
        styles={{ root: { position: "relative", inset: "auto" } }}
        icon={<PlusIcon size={18} />}
      >
        <FloatButton icon={<SearchIcon size={18} />} />
        <FloatButton icon={<BellIcon size={18} />} />
      </FloatButton.Group>
    </Flex>
  );
}`,
      render: () => {
        const [open, setOpen] = createSignal(false);
        return (
          <Flex gap="large" align="center" style={{ "padding-top": "116px" }}>
            <Space>
              <span>{t("展开菜单：", "Open:")}</span>
              <Switch checked={open()} onChange={setOpen} />
            </Space>
            <FloatButton.Group
              trigger="click"
              open={open()}
              onOpenChange={setOpen}
              type="primary"
              styles={{ root: relStyle }}
              icon={<PlusIcon size={18} />}
            >
              <FloatButton icon={<SearchIcon size={18} />} aria-label="Search" />
              <FloatButton icon={<BellIcon size={18} />} aria-label="Alerts" />
            </FloatButton.Group>
          </Flex>
        );
      },
    },
    {
      id: "placement",
      title: { zh: "弹出方向", en: "Placement" },
      description: {
        zh: "支持 top / bottom / left / right 四个菜单展开方向。",
        en: "Expand group menus toward top, bottom, left, or right.",
      },
      code: `import { createSignal } from "solid-js";
import { Flex, FloatButton, Segmented } from "@s-design/sui";
import { BellIcon, PlusIcon, SearchIcon } from "@icons";

export function PlacementFloatButtonDemo() {
  const [placement, setPlacement] = createSignal<"top" | "bottom" | "left" | "right">("right");
  return (
    <Flex vertical gap="large" align="start">
      <Segmented
        value={placement()}
        onChange={(v) => setPlacement(v as "top" | "bottom" | "left" | "right")}
        options={["top", "bottom", "left", "right"]}
      />
      <div style={{ padding: "48px 120px" }}>
        <FloatButton.Group
          trigger="click"
          placement={placement()}
          type="primary"
          styles={{ root: { position: "relative", inset: "auto" } }}
          icon={<PlusIcon size={18} />}
        >
          <FloatButton icon={<SearchIcon size={18} />} />
          <FloatButton icon={<BellIcon size={18} />} />
        </FloatButton.Group>
      </div>
    </Flex>
  );
}`,
      render: () => {
        const [placement, setPlacement] = createSignal<"top" | "bottom" | "left" | "right">(
          "right"
        );
        return (
          <Flex vertical gap="middle" align="start">
            <Segmented
              value={placement()}
              onChange={(v) => setPlacement(v as "top" | "bottom" | "left" | "right")}
              options={["top", "bottom", "left", "right"]}
            />
            <div style={{ padding: "48px 120px" }}>
              <FloatButton.Group
                trigger="click"
                placement={placement()}
                type="primary"
                styles={{ root: relStyle }}
                icon={<PlusIcon size={18} />}
              >
                <FloatButton icon={<SearchIcon size={18} />} aria-label="Search" />
                <FloatButton icon={<BellIcon size={18} />} aria-label="Alerts" />
              </FloatButton.Group>
            </div>
          </Flex>
        );
      },
    },
    {
      id: "back-top",
      title: { zh: "回到顶部", en: "BackTop" },
      description: {
        zh: "通过 target 监听指定容器滚动，在超过 visibilityHeight 后出现。",
        en: "Listen to a scroll container via target and smoothly return to the top.",
      },
      code: `import { FloatButton } from "@s-design/sui";

export function BackTopDemo() {
  let boxRef: HTMLDivElement | undefined;
  return (
    <div style={{ position: "relative" }}>
      <div ref={(el) => (boxRef = el)} style={{ height: "160px", overflow: "auto", padding: "12px", border: "1px solid var(--s-color-border-secondary)" }}>
        {Array.from({ length: 16 }, (_, i) => (
          <p style={{ margin: "0 0 10px" }}>Scroll line {i + 1}</p>
        ))}
      </div>
      <FloatButton.BackTop
        visibilityHeight={60}
        target={() => boxRef!}
        styles={{ root: { position: "absolute", right: "16px", bottom: "16px" } }}
      />
    </div>
  );
}`,
      render: () => {
        const [boxEl, setBoxEl] = createSignal<HTMLDivElement | null>(null);
        return (
          <div style={{ position: "relative", "max-width": "420px" }}>
            <div
              ref={setBoxEl}
              style={{
                height: "160px",
                overflow: "auto",
                padding: "12px",
                border: "1px solid var(--s-color-border-secondary)",
                "border-radius": "var(--s-radius)",
              }}
            >
              {Array.from({ length: 16 }, (_, i) => (
                <p style={{ margin: "0 0 10px", color: "var(--s-color-text-secondary)" }}>
                  {t(`滚动内容第 ${i + 1} 行`, `Scroll line ${i + 1}`)}
                </p>
              ))}
            </div>
            <FloatButton.BackTop
              visibilityHeight={40}
              target={() => boxEl() as HTMLElement}
              styles={{ root: { position: "absolute", right: "16px", bottom: "16px" } }}
            />
          </div>
        );
      },
    },
    {
      id: "progress-ring",
      title: { zh: "滚动进度", en: "Scroll Progress Ring" },
      description: {
        zh: "通过 showProgress 在 BackTop 按钮边缘展示当前滚动进度环。",
        en: "Use showProgress to display the current scroll progress ring around BackTop.",
      },
      code: `import { createSignal } from "solid-js";
import { FloatButton } from "@s-design/sui";

export function ProgressRingBackTopDemo() {
  const [boxEl, setBoxEl] = createSignal<HTMLDivElement | null>(null);
  return (
    <div style={{ position: "relative", "max-width": "420px" }}>
      <div ref={setBoxEl} style={{ height: "160px", overflow: "auto", padding: "12px" }}>
        {Array.from({ length: 20 }, (_, i) => (
          <p style={{ margin: "0 0 10px" }}>Section line {i + 1}</p>
        ))}
      </div>
      <FloatButton.BackTop
        showProgress
        visibilityHeight={0}
        target={() => boxEl() as HTMLElement}
        styles={{ root: { position: "absolute", right: "16px", bottom: "16px" } }}
      />
    </div>
  );
}`,
      render: () => {
        const [boxEl, setBoxEl] = createSignal<HTMLDivElement | null>(null);
        return (
          <div style={{ position: "relative", "max-width": "420px" }}>
            <div
              ref={setBoxEl}
              style={{
                height: "160px",
                overflow: "auto",
                padding: "12px",
                border: "1px solid var(--s-color-border-secondary)",
                "border-radius": "var(--s-radius)",
              }}
            >
              {Array.from({ length: 20 }, (_, i) => (
                <p style={{ margin: "0 0 10px", color: "var(--s-color-text-secondary)" }}>
                  {t(`滚动进度示例第 ${i + 1} 行`, `Progress line ${i + 1}`)}
                </p>
              ))}
            </div>
            <FloatButton.BackTop
              showProgress
              visibilityHeight={0}
              shape="circle"
              target={() => boxEl() as HTMLElement}
              styles={{ root: { position: "absolute", right: "16px", bottom: "16px" } }}
            />
            <FloatButton.BackTop
              showProgress
              visibilityHeight={0}
              shape="square"
              icon={<ArrowUpIcon size={16} />}
              target={() => boxEl() as HTMLElement}
              styles={{ root: { position: "absolute", right: "68px", bottom: "16px" } }}
            />
          </div>
        );
      },
    },
    {
      id: "badge",
      title: { zh: "徽标数", en: "Badge" },
      description: {
        zh: "支持红点、数字计数、overflowCount 与自定义徽标颜色。",
        en: "Supports dot indicators, numeric counts, overflowCount, and custom badge colors.",
      },
      code: `import { Flex, FloatButton } from "@s-design/sui";
import { BellIcon, PlusIcon } from "@icons";

export function BadgeFloatButtonDemo() {
  return (
    <Flex gap="large" align="center">
      <FloatButton styles={{ root: { position: "relative", inset: "auto" } }} icon={<BellIcon size={18} />} badge={{ dot: true }} />
      <FloatButton type="primary" styles={{ root: { position: "relative", inset: "auto" } }} icon={<PlusIcon size={18} />} badge={{ count: 5 }} />
      <FloatButton shape="square" styles={{ root: { position: "relative", inset: "auto" } }} content="MSG" badge={{ count: 120, overflowCount: 99, color: "#52c41a" }} />
    </Flex>
  );
}`,
      render: () => (
        <Flex gap="large" align="center">
          <FloatButton
            styles={{ root: relStyle }}
            icon={<BellIcon size={18} />}
            badge={{ dot: true }}
            aria-label="Dot badge"
          />
          <FloatButton
            type="primary"
            styles={{ root: relStyle }}
            icon={<PlusIcon size={18} />}
            badge={{ count: 5 }}
            aria-label="Count badge"
          />
          <FloatButton
            shape="square"
            styles={{ root: relStyle }}
            content="MSG"
            badge={{ count: 120, overflowCount: 99, color: "#52c41a" }}
          />
        </Flex>
      ),
    },
    {
      id: "style-class",
      title: { zh: "自定义语义结构的样式和类", en: "Custom semantic dom styling" },
      description: {
        zh: "通过 classes 与 styles 自定义 FloatButton 及 FloatButton.Group 的各语义插槽。",
        en: "Customize semantic slots on FloatButton and FloatButton.Group via classes and styles.",
      },
      code: `import { Flex, FloatButton } from "@s-design/sui";
import { BellIcon, PlusIcon, SparklesIcon } from "@icons";

export function StyleClassFloatButtonDemo() {
  return (
    <Flex gap="large" align="center">
      <FloatButton
        shape="square"
        icon={<SparklesIcon size={16} />}
        content="AI"
        classes={{ root: "custom-fb-root" }}
        styles={{
          root: { position: "relative", inset: "auto", border: "1px solid var(--s-primary)" },
          icon: { color: "var(--s-primary)" },
          description: { color: "var(--s-primary)", "font-weight": 600 },
        }}
      />
      <FloatButton.Group
        shape="circle"
        styles={{
          root: { position: "relative", inset: "auto" },
          item: { border: "1px solid var(--s-primary-border)" },
          itemIcon: { color: "var(--s-primary)" },
        }}
      >
        <FloatButton icon={<BellIcon size={16} />} />
        <FloatButton icon={<PlusIcon size={16} />} />
      </FloatButton.Group>
    </Flex>
  );
}`,
      render: () => (
        <Flex gap="large" align="center">
          <FloatButton
            shape="square"
            icon={<SparklesIcon size={16} />}
            content="AI"
            classes={{ root: "custom-fb-root" }}
            styles={{
              root: { ...relStyle, border: "1px solid var(--s-primary)" },
              icon: { color: "var(--s-primary)" },
              description: { color: "var(--s-primary)", "font-weight": 600 },
            }}
          />
          <FloatButton.Group
            shape="circle"
            styles={{
              root: relStyle,
              item: { border: "1px solid var(--s-primary-border)" },
              itemIcon: { color: "var(--s-primary)" },
            }}
          >
            <FloatButton icon={<BellIcon size={16} />} aria-label="Bell" />
            <FloatButton icon={<PlusIcon size={16} />} aria-label="Plus" />
          </FloatButton.Group>
        </Flex>
      ),
    },
  ],
  props: [
    {
      name: "type",
      description: { zh: "按钮类型", en: "Button visual type" },
      type: '"default" | "primary"',
      default: '"default"',
    },
    {
      name: "shape",
      description: { zh: "按钮形状", en: "Button shape" },
      type: '"circle" | "square"',
      default: '"circle"',
    },
    {
      name: "icon",
      description: { zh: "自定义图标元素", en: "Custom icon element" },
      type: "JSX.Element",
    },
    {
      name: "content",
      description: {
        zh: "文字及其它内容（description 的标准名称）",
        en: "Text and content (canonical name for description)",
      },
      type: "JSX.Element",
    },
    {
      name: "description",
      description: {
        zh: "文字描述内容（已弃用，请使用 content）",
        en: "Deprecated alias for content",
      },
      type: "JSX.Element",
    },
    {
      name: "badge",
      description: { zh: "徽标配置", en: "Badge indicator configuration" },
      type: "FloatButtonBadgeProps",
    },
    {
      name: "tooltip",
      description: {
        zh: "悬浮/聚焦提示内容（Portal 渲染）",
        en: "Hover/focus tooltip rendered through a Portal",
      },
      type: "JSX.Element",
    },
    {
      name: "tooltipPlacement",
      description: { zh: "提示气泡位置", en: "Tooltip placement" },
      type: '"top" | "bottom" | "left" | "right"',
      default: '"left"',
    },
    {
      name: "htmlType",
      description: { zh: "原生 button 的 type 属性", en: "Native button type attribute" },
      type: '"submit" | "button" | "reset"',
      default: '"button"',
    },
    {
      name: "href",
      description: {
        zh: "点击跳转的地址（渲染为 <a>）",
        en: "Anchor destination URL (renders <a>)",
      },
      type: "string",
    },
    {
      name: "target",
      description: { zh: "a 标签的 target 属性", en: "Anchor target attribute" },
      type: "string",
    },
    {
      name: "ariaLabel",
      description: { zh: "无障碍标签（aria-label 别名）", en: "Accessible label alias" },
      type: "string",
    },
    {
      name: "onClick",
      description: { zh: "点击事件回调", en: "Click event handler" },
      type: "JSX.EventHandler<HTMLButtonElement | HTMLAnchorElement, MouseEvent>",
    },
    {
      name: "classes",
      description: {
        zh: "语义化插槽类名映射（支持对象或函数）",
        en: "Semantic slot class name map (object or function)",
      },
      type: "Resolvable<SemanticClassNames<FloatButtonSlots>, FloatButtonProps>",
    },
    {
      name: "styles",
      description: {
        zh: "语义化插槽行内样式映射（支持对象或函数）",
        en: "Semantic slot inline style map (object or function)",
      },
      type: "Resolvable<SemanticStyles<FloatButtonSlots>, FloatButtonProps>",
    },
  ],
  extraTables: [
    {
      id: "float-button-group",
      title: { zh: "FloatButton.Group 属性", en: "FloatButton.Group Props" },
      props: [
        {
          name: "shape",
          description: { zh: "组内按钮形状", en: "Shared button shape" },
          type: '"circle" | "square"',
          default: '"circle"',
        },
        {
          name: "type",
          description: { zh: "触发按钮类型", en: "Trigger button type" },
          type: '"default" | "primary"',
          default: '"primary"',
        },
        {
          name: "trigger",
          description: { zh: "触发展开方式", en: "Menu trigger mode" },
          type: '"click" | "hover"',
        },
        {
          name: "placement",
          description: { zh: "菜单展开方向", en: "Menu placement direction" },
          type: '"top" | "bottom" | "left" | "right"',
          default: '"top"',
        },
        {
          name: "open",
          description: { zh: "受控展开状态", en: "Controlled open state" },
          type: "boolean",
        },
        {
          name: "defaultOpen",
          description: { zh: "默认展开状态", en: "Initial open state" },
          type: "boolean",
          default: "false",
        },
        {
          name: "icon",
          description: { zh: "触发按钮图标", en: "Trigger icon" },
          type: "JSX.Element",
        },
        {
          name: "closeIcon",
          description: { zh: "关闭状态图标", en: "Close icon when open" },
          type: "JSX.Element",
        },
        {
          name: "onOpenChange",
          description: { zh: "展开状态变化回调", en: "Open state change callback" },
          type: "(open: boolean) => void",
        },
        {
          name: "onClick",
          description: { zh: "触发按钮点击回调", en: "Trigger click callback" },
          type: "(e: MouseEvent) => void",
        },
        {
          name: "classes",
          description: {
            zh: "语义化类名（root/list/item/itemIcon/itemContent/trigger/triggerIcon/triggerContent）",
            en: "Semantic class names",
          },
          type: "Resolvable<SemanticClassNames<FloatButtonGroupSlots>>",
        },
        {
          name: "styles",
          description: {
            zh: "语义化样式（root/list/item/itemIcon/itemContent/trigger/triggerIcon/triggerContent）",
            en: "Semantic inline styles",
          },
          type: "Resolvable<SemanticStyles<FloatButtonGroupSlots>>",
        },
      ],
    },
    {
      id: "float-button-back-top",
      title: { zh: "FloatButton.BackTop 属性", en: "FloatButton.BackTop Props" },
      props: [
        {
          name: "visibilityHeight",
          description: {
            zh: "显示按钮的滚动高度阈值",
            en: "Scroll offset threshold before appearing",
          },
          type: "number",
          default: "400",
        },
        {
          name: "showProgress",
          description: {
            zh: "在按钮边缘显示滚动进度环",
            en: "Show scroll progress ring around button",
          },
          type: "boolean",
          default: "false",
        },
        {
          name: "target",
          description: { zh: "监听滚动的容器 getter", en: "Scroll container getter" },
          type: "() => HTMLElement | Window | Document",
          default: "() => window",
        },
        {
          name: "duration",
          description: { zh: "回到顶部动画耗时（ms）", en: "Scroll animation duration (ms)" },
          type: "number",
          default: "450",
        },
      ],
    },
  ],
  semanticSlots: [
    { slot: "root", description: { zh: "按钮/分组根元素", en: "Root element" } },
    { slot: "body", description: { zh: "内容主容器", en: "Inner body wrapper" } },
    { slot: "content", description: { zh: "图标与描述容器", en: "Content container" } },
    { slot: "icon", description: { zh: "图标插槽", en: "Icon slot" } },
    { slot: "description", description: { zh: "描述文字插槽", en: "Description slot" } },
    { slot: "list", description: { zh: "分组按钮列表容器", en: "Group button list container" } },
    { slot: "item", description: { zh: "分组子按钮元素", en: "Group child button" } },
    { slot: "itemIcon", description: { zh: "分组子按钮图标", en: "Group child icon" } },
    { slot: "itemContent", description: { zh: "分组子按钮内容", en: "Group child content" } },
    { slot: "trigger", description: { zh: "分组菜单触发按钮", en: "Group trigger button" } },
    { slot: "triggerIcon", description: { zh: "触发按钮图标", en: "Group trigger icon" } },
    { slot: "triggerContent", description: { zh: "触发按钮内容", en: "Group trigger content" } },
  ],
  designTokens: [
    {
      name: "--s-color-bg-elevated",
      description: { zh: "默认悬浮按钮背景色", en: "Default elevated background" },
      type: "color",
      default: "#ffffff",
    },
    {
      name: "--s-primary",
      description: { zh: "主色与进度环颜色", en: "Primary button and progress ring color" },
      type: "color",
      default: "#1677ff",
    },
    {
      name: "--s-error",
      description: { zh: "徽标背景色", en: "Badge background color" },
      type: "color",
      default: "#ff4d4f",
    },
    {
      name: "--s-shadow-secondary",
      description: { zh: "悬浮阴影", en: "Elevation shadow" },
      type: "shadow",
      default: "0 6px 16px rgba(0,0,0,0.08)",
    },
  ],
  faq: [
    {
      question: {
        zh: "如何在局部容器中展示 FloatButton？",
        en: "How to embed FloatButton inside a container?",
      },
      answer: {
        zh: '通过 styles={{ root: { position: "relative", inset: "auto" } }} 或 absolute 定位覆盖默认的 fixed 定位。',
        en: 'Override the default fixed position via styles={{ root: { position: "relative", inset: "auto" } }} or absolute positioning.',
      },
    },
  ],
};
