import { createSignal } from "solid-js";
import { Button, Flex, Popover, Space } from "@s-design/sui";
import { t } from "../../state";
import type { ComponentDoc } from "../types";

const renderTriggerDemoContent = () => (
  <div>
    <p style={{ margin: 0 }}>
      {t("用于展示上下文说明信息。", "Additional contextual information.")}
    </p>
    <p style={{ margin: 0 }}>{t("支持传入任意 JSX 内容。", "Supports rich JSX content.")}</p>
  </div>
);

const renderPlacementTitle = () => <span>{t("标题", "Title")}</span>;

const renderPlacementContent = () => (
  <div>
    <p style={{ margin: 0 }}>{t("内容第一行", "Content line 1")}</p>
    <p style={{ margin: 0 }}>{t("内容第二行", "Content line 2")}</p>
  </div>
);

export const popoverDoc: ComponentDoc = {
  name: "Popover",
  slug: "popover",
  category: "display",
  title: { zh: "气泡卡片", en: "Popover" },
  description: {
    zh: "点击/鼠标移入元素，弹出气泡式的卡片浮层，可承载标题、段落、链接及简单交互操作。",
    en: "A floating card overlay triggered by hover, focus, or click that can hold rich titles, content, and interactive controls.",
  },
  whenToUse: {
    zh: [
      "当目标元素有进一步的描述和相关操作时，可以收纳到卡片中，根据用户的操作行为进行展现。",
      "和 Tooltip 的区别是，Popover 可承载更复杂的内容，如链接、按钮或操作面板。",
      "支持 12 个方向定位、自定义箭头显隐以及完整的语义化插槽样式定制。",
    ],
    en: [
      "When additional details or contextual actions should live in a lightweight floating card.",
      "Unlike Tooltip, Popover accommodates richer content such as links, buttons, and mini forms.",
      "Supports 12 placements, arrow toggling, and full semantic slot styling.",
    ],
  },
  howToUse: {
    description: {
      zh: "包裹触发节点并传入 title 与 content（均支持函数懒渲染），默认触发方式为 hover。",
      en: "Wrap a trigger element and provide title and content (both accept lazy render functions). Defaults to hover trigger.",
    },
    code: `import { Button, Popover } from "@s-design/sui";

export function App() {
  const content = (
    <div>
      <p>Content line 1</p>
      <p>Content line 2</p>
    </div>
  );

  return (
    <Popover content={content} title="Title">
      <Button type="primary">Hover me</Button>
    </Popover>
  );
}`,
  },
  demos: [
    {
      id: "basic",
      title: { zh: "基本用法", en: "Basic" },
      description: {
        zh: "最简单的用法，浮层大小由内容区域决定。",
        en: "The simplest usage. The floating card size adapts to its content.",
      },
      code: `import { Button, Popover } from "@s-design/sui";

export function BasicPopoverDemo() {
  const content = (
    <div>
      <p style={{ margin: 0 }}>Card content line 1</p>
      <p style={{ margin: 0 }}>Card content line 2</p>
    </div>
  );

  return (
    <Popover title="Popover Title" content={content}>
      <Button type="primary">Hover me</Button>
    </Popover>
  );
}`,
      render: () => {
        const content = (
          <div>
            <p style={{ margin: 0 }}>{t("卡片内容第一行", "Card content line 1")}</p>
            <p style={{ margin: 0 }}>{t("卡片内容第二行", "Card content line 2")}</p>
          </div>
        );
        return (
          <Popover title={t("气泡卡片标题", "Popover Title")} content={content}>
            <Button type="primary">{t("鼠标移入", "Hover me")}</Button>
          </Popover>
        );
      },
    },
    {
      id: "trigger",
      title: { zh: "三种触发方式", en: "Three Ways to Trigger" },
      description: {
        zh: "鼠标移入（hover）、聚焦（focus）、点击（click）。",
        en: "Trigger the popover by hover, focus, or click.",
      },
      code: `import { Button, Popover, Space } from "@s-design/sui";

export function PopoverTriggerDemo() {
  const content = (
    <div>
      <p style={{ margin: 0 }}>Additional contextual information.</p>
      <p style={{ margin: 0 }}>Supports rich JSX content.</p>
    </div>
  );

  return (
    <Space size="middle" wrap>
      <Popover content={content} title="Hover Title" trigger="hover">
        <Button>Hover me</Button>
      </Popover>
      <Popover content={content} title="Focus Title" trigger="focus">
        <Button>Focus me</Button>
      </Popover>
      <Popover content={content} title="Click Title" trigger="click">
        <Button>Click me</Button>
      </Popover>
    </Space>
  );
}`,
      render: () => (
        <Space size="middle" wrap>
          <Popover
            content={renderTriggerDemoContent}
            title={t("移入触发", "Hover Title")}
            trigger="hover"
          >
            <Button>{t("移入 (hover)", "Hover me")}</Button>
          </Popover>
          <Popover
            content={renderTriggerDemoContent}
            title={t("聚焦触发", "Focus Title")}
            trigger="focus"
          >
            <Button>{t("聚焦 (focus)", "Focus me")}</Button>
          </Popover>
          <Popover
            content={renderTriggerDemoContent}
            title={t("点击触发", "Click Title")}
            trigger="click"
          >
            <Button>{t("点击 (click)", "Click me")}</Button>
          </Popover>
        </Space>
      ),
    },
    {
      id: "placement",
      title: { zh: "位置", en: "Placement" },
      description: {
        zh: "支持 12 个方向的气泡卡片定位。",
        en: "Supports all 12 placement directions around the trigger element.",
      },
      code: `import { Button, Flex, Popover } from "@s-design/sui";

export function PopoverPlacementDemo() {
  const title = () => <span>Title</span>;
  const content = () => (
    <div>
      <p style={{ margin: 0 }}>Content line 1</p>
      <p style={{ margin: 0 }}>Content line 2</p>
    </div>
  );
  const btnStyle = { width: "78px" };

  return (
    <Flex vertical gap="small" align="center">
      <Flex gap="small" justify="center" wrap>
        <Popover placement="topLeft" title={title} content={content}>
          <Button style={btnStyle}>TL</Button>
        </Popover>
        <Popover placement="top" title={title} content={content}>
          <Button style={btnStyle}>Top</Button>
        </Popover>
        <Popover placement="topRight" title={title} content={content}>
          <Button style={btnStyle}>TR</Button>
        </Popover>
      </Flex>
      <Flex justify="space-between" style={{ width: "360px", "max-width": "100%" }}>
        <Flex vertical gap="small">
          <Popover placement="leftTop" title={title} content={content}>
            <Button style={btnStyle}>LT</Button>
          </Popover>
          <Popover placement="left" title={title} content={content}>
            <Button style={btnStyle}>Left</Button>
          </Popover>
          <Popover placement="leftBottom" title={title} content={content}>
            <Button style={btnStyle}>LB</Button>
          </Popover>
        </Flex>
        <Flex vertical gap="small">
          <Popover placement="rightTop" title={title} content={content}>
            <Button style={btnStyle}>RT</Button>
          </Popover>
          <Popover placement="right" title={title} content={content}>
            <Button style={btnStyle}>Right</Button>
          </Popover>
          <Popover placement="rightBottom" title={title} content={content}>
            <Button style={btnStyle}>RB</Button>
          </Popover>
        </Flex>
      </Flex>
      <Flex gap="small" justify="center" wrap>
        <Popover placement="bottomLeft" title={title} content={content}>
          <Button style={btnStyle}>BL</Button>
        </Popover>
        <Popover placement="bottom" title={title} content={content}>
          <Button style={btnStyle}>Bottom</Button>
        </Popover>
        <Popover placement="bottomRight" title={title} content={content}>
          <Button style={btnStyle}>BR</Button>
        </Popover>
      </Flex>
    </Flex>
  );
}`,
      render: () => {
        const btnStyle = { width: "78px" };
        return (
          <Flex vertical gap="small" align="center">
            <Flex gap="small" justify="center" wrap>
              <Popover
                placement="topLeft"
                title={renderPlacementTitle}
                content={renderPlacementContent}
              >
                <Button style={btnStyle}>TL</Button>
              </Popover>
              <Popover
                placement="top"
                title={renderPlacementTitle}
                content={renderPlacementContent}
              >
                <Button style={btnStyle}>Top</Button>
              </Popover>
              <Popover
                placement="topRight"
                title={renderPlacementTitle}
                content={renderPlacementContent}
              >
                <Button style={btnStyle}>TR</Button>
              </Popover>
            </Flex>
            <Flex justify="space-between" style={{ width: "360px", "max-width": "100%" }}>
              <Flex vertical gap="small">
                <Popover
                  placement="leftTop"
                  title={renderPlacementTitle}
                  content={renderPlacementContent}
                >
                  <Button style={btnStyle}>LT</Button>
                </Popover>
                <Popover
                  placement="left"
                  title={renderPlacementTitle}
                  content={renderPlacementContent}
                >
                  <Button style={btnStyle}>Left</Button>
                </Popover>
                <Popover
                  placement="leftBottom"
                  title={renderPlacementTitle}
                  content={renderPlacementContent}
                >
                  <Button style={btnStyle}>LB</Button>
                </Popover>
              </Flex>
              <Flex vertical gap="small">
                <Popover
                  placement="rightTop"
                  title={renderPlacementTitle}
                  content={renderPlacementContent}
                >
                  <Button style={btnStyle}>RT</Button>
                </Popover>
                <Popover
                  placement="right"
                  title={renderPlacementTitle}
                  content={renderPlacementContent}
                >
                  <Button style={btnStyle}>Right</Button>
                </Popover>
                <Popover
                  placement="rightBottom"
                  title={renderPlacementTitle}
                  content={renderPlacementContent}
                >
                  <Button style={btnStyle}>RB</Button>
                </Popover>
              </Flex>
            </Flex>
            <Flex gap="small" justify="center" wrap>
              <Popover
                placement="bottomLeft"
                title={renderPlacementTitle}
                content={renderPlacementContent}
              >
                <Button style={btnStyle}>BL</Button>
              </Popover>
              <Popover
                placement="bottom"
                title={renderPlacementTitle}
                content={renderPlacementContent}
              >
                <Button style={btnStyle}>Bottom</Button>
              </Popover>
              <Popover
                placement="bottomRight"
                title={renderPlacementTitle}
                content={renderPlacementContent}
              >
                <Button style={btnStyle}>BR</Button>
              </Popover>
            </Flex>
          </Flex>
        );
      },
    },
    {
      id: "controlled",
      title: { zh: "从浮层内关闭", en: "Control the Close of the Dialog" },
      description: {
        zh: "使用 open 和 onOpenChange 属性受控控制浮层显示，可在内部放置关闭按钮。",
        en: "Use open and onOpenChange to close the popover from an interactive control inside it.",
      },
      code: `import { createSignal } from "solid-js";
import { Button, Flex, Popover } from "@s-design/sui";

export function ControlledPopoverDemo() {
  const [open, setOpen] = createSignal(false);

  return (
    <Popover
      open={open()}
      onOpenChange={(next) => setOpen(next)}
      trigger="click"
      title="Confirm Action"
      content={() => (
        <Flex vertical gap="small">
          <span>Are you sure you want to archive this draft?</span>
          <Flex justify="flex-end" gap="small">
            <Button size="small" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button size="small" type="primary" onClick={() => setOpen(false)}>
              Close
            </Button>
          </Flex>
        </Flex>
      )}
    >
      <Button type="primary">Click me</Button>
    </Popover>
  );
}`,
      render: () => {
        const [open, setOpen] = createSignal(false);
        return (
          <Popover
            open={open()}
            onOpenChange={(next) => setOpen(next)}
            trigger="click"
            title={t("操作确认", "Confirm Action")}
            content={() => (
              <Flex vertical gap="small">
                <span>
                  {t("确定要归档当前草稿吗？", "Are you sure you want to archive this draft?")}
                </span>
                <Flex justify="flex-end" gap="small">
                  <Button size="small" onClick={() => setOpen(false)}>
                    {t("取消", "Cancel")}
                  </Button>
                  <Button size="small" type="primary" onClick={() => setOpen(false)}>
                    {t("关闭浮层", "Close")}
                  </Button>
                </Flex>
              </Flex>
            )}
          >
            <Button type="primary">{t("点击打开受控卡片", "Click me")}</Button>
          </Popover>
        );
      },
    },
    {
      id: "arrow-semantic",
      title: { zh: "无箭头与自定义语义样式", en: "No Arrow & Semantic Styles" },
      description: {
        zh: "通过 arrow={false} 隐藏指示箭头，并使用 styles 自定义 container、title、content 等语义化插槽。",
        en: "Hide the pointer with arrow={false} and customize container, title, and content via semantic styles.",
      },
      code: `import { Button, Popover, Space } from "@s-design/sui";

export function PopoverSemanticDemo() {
  return (
    <Space size="middle" wrap>
      <Popover
        arrow={false}
        trigger="click"
        title="No Arrow"
        content="Clean floating panel rendered without a pointer arrow."
      >
        <Button>arrow=false</Button>
      </Popover>
      <Popover
        trigger="click"
        title="Custom Semantic Slots"
        content="Styled via styles.container, styles.title, styles.content, and styles.arrow."
        styles={{
          container: {
            background: "linear-gradient(135deg, #1677ff 0%, #722ed1 100%)",
            border: "none",
            "border-radius": "12px",
            padding: "16px",
          },
          title: { color: "#ffffff", "font-size": "15px" },
          content: { color: "rgba(255, 255, 255, 0.88)" },
          arrow: { background: "#4154e9" },
        }}
      >
        <Button type="primary">Semantic Style</Button>
      </Popover>
    </Space>
  );
}`,
      render: () => (
        <Space size="middle" wrap>
          <Popover
            arrow={false}
            trigger="click"
            title={t("无箭头浮层", "No Arrow")}
            content={t(
              "设置 arrow={false} 后不渲染指示箭头。",
              "Clean floating panel rendered without a pointer arrow."
            )}
          >
            <Button>arrow=false</Button>
          </Popover>
          <Popover
            trigger="click"
            title={t("自定义语义化插槽", "Custom Semantic Slots")}
            content={t(
              "通过 styles.container / styles.title / styles.content / styles.arrow 定制。",
              "Styled via styles.container, styles.title, styles.content, and styles.arrow."
            )}
            styles={{
              container: {
                background: "linear-gradient(135deg, #1677ff 0%, #722ed1 100%)",
                border: "none",
                "border-radius": "12px",
                padding: "16px",
              },
              title: { color: "#ffffff", "font-size": "15px" },
              content: { color: "rgba(255, 255, 255, 0.88)" },
              arrow: { background: "#4154e9" },
            }}
          >
            <Button type="primary">{t("语义化样式", "Semantic Style")}</Button>
          </Popover>
        </Space>
      ),
    },
    {
      id: "trigger-type",
      title: { zh: "三种触发方式", en: "Three Ways to Trigger" },
      description: {
        zh: "鼠标移入、聚集、点击。",
        en: "Mouse hover, focus, and click triggers.",
      },
      code: `import { Button, Popover, Space } from "@s-design/sui";

export function PopoverTriggerTypeDemo() {
  return (
    <Space>
      <Popover title="Hover" content="Hovered content" trigger="hover">
        <Button>Hover me</Button>
      </Popover>
      <Popover title="Focus" content="Focused content" trigger="focus">
        <Button>Focus me</Button>
      </Popover>
      <Popover title="Click" content="Clicked content" trigger="click">
        <Button>Click me</Button>
      </Popover>
    </Space>
  );
}`,
      render: () => (
        <Space>
          <Popover title="Hover" content="Hovered content" trigger="hover">
            <Button>Hover me</Button>
          </Popover>
          <Popover title="Focus" content="Focused content" trigger="focus">
            <Button>Focus me</Button>
          </Popover>
          <Popover title="Click" content="Clicked content" trigger="click">
            <Button>Click me</Button>
          </Popover>
        </Space>
      ),
    },
    {
      id: "arrow",
      title: { zh: "箭头展示与居中", en: "Arrow Display & Center" },
      description: {
        zh: "支持隐藏箭头或让箭头始终指向目标元素中心。",
        en: "Hide the arrow or point it toward the center of the trigger.",
      },
      code: `import { Button, Popover, Space } from "@s-design/sui";

export function PopoverArrowDemo() {
  return (
    <Space>
      <Popover title="Show Arrow" content="Default arrow" arrow>
        <Button>Show</Button>
      </Popover>
      <Popover title="Hide Arrow" content="No arrow" arrow={false}>
        <Button>Hide</Button>
      </Popover>
      <Popover title="Center Arrow" content="Point at center" arrow={{ pointAtCenter: true }}>
        <Button>Center</Button>
      </Popover>
    </Space>
  );
}`,
      render: () => (
        <Space>
          <Popover title="Show Arrow" content="Default arrow" arrow>
            <Button>Show</Button>
          </Popover>
          <Popover title="Hide Arrow" content="No arrow" arrow={false}>
            <Button>Hide</Button>
          </Popover>
          <Popover title="Center Arrow" content="Point at center" arrow={{ pointAtCenter: true }}>
            <Button>Center</Button>
          </Popover>
        </Space>
      ),
    },
    {
      id: "shift",
      title: { zh: "自动偏移", en: "Shift on Overflow" },
      description: {
        zh: "气泡卡片靠近视口边缘时自动调整位置以保持可见。",
        en: "Popover automatically shifts position near viewport edges to remain visible.",
      },
      code: `import { Button, Flex, Popover } from "@s-design/sui";

export function PopoverShiftDemo() {
  return (
    <Flex justify="space-between">
      <Popover title="Edge Left" content="Auto adjusted within viewport" placement="bottomLeft">
        <Button>Left Edge</Button>
      </Popover>
      <Popover title="Edge Right" content="Auto adjusted within viewport" placement="bottomRight">
        <Button>Right Edge</Button>
      </Popover>
    </Flex>
  );
}`,
      render: () => (
        <Flex justify="space-between">
          <Popover title="Edge Left" content="Auto adjusted within viewport" placement="bottomLeft">
            <Button>Left Edge</Button>
          </Popover>
          <Popover
            title="Edge Right"
            content="Auto adjusted within viewport"
            placement="bottomRight"
          >
            <Button>Right Edge</Button>
          </Popover>
        </Flex>
      ),
    },
    {
      id: "control",
      title: { zh: "从浮层内关闭", en: "Controlling the Close" },
      description: {
        zh: "使用 open 属性控制浮层显隐。",
        en: "Control visibility via the open prop.",
      },
      code: `import { createSignal } from "solid-js";
import { Button, Popover } from "@s-design/sui";

export function PopoverControlDemo() {
  const [open, setOpen] = createSignal(false);
  return (
    <Popover
      open={open()}
      onOpenChange={setOpen}
      trigger="click"
      title="Controlled"
      content={<Button size="small" onClick={() => setOpen(false)}>Close</Button>}
    >
      <Button type="primary">Open Popover</Button>
    </Popover>
  );
}`,
      render: () => {
        const [open, setOpen] = createSignal(false);
        return (
          <Popover
            open={open()}
            onOpenChange={setOpen}
            trigger="click"
            title={t("受控卡片", "Controlled")}
            content={
              <Button size="small" onClick={() => setOpen(false)}>
                {t("关闭", "Close")}
              </Button>
            }
          >
            <Button type="primary">{t("打开浮层", "Open Popover")}</Button>
          </Popover>
        );
      },
    },
    {
      id: "hover-with-click",
      title: { zh: "悬停点击弹出窗口", en: "Hover with Click Popover" },
      description: {
        zh: "组合 trigger={['hover', 'click']}，移入预览、点击固定并展示更多操作。",
        en: "Combine hover and click triggers so users can preview on hover and pin on click.",
      },
      code: `import { Button, Popover } from "@s-design/sui";

export function PopoverHoverWithClickDemo() {
  return (
    <Popover
      trigger={["hover", "click"]}
      title="Hover & Click"
      content="Hover to preview, click to pin open."
    >
      <Button>Hover and click</Button>
    </Popover>
  );
}`,
      render: () => (
        <Popover
          trigger={["hover", "click"]}
          title={t("悬停与点击", "Hover & Click")}
          content={t("移入预览，点击固定打开。", "Hover to preview, click to pin open.")}
        >
          <Button>{t("移入并点击", "Hover and click")}</Button>
        </Popover>
      ),
    },
    {
      id: "style-class",
      title: { zh: "自定义语义化样式", en: "Custom Semantic Styling" },
      description: {
        zh: "通过 classes 与 styles（对象或函数）精细定制 Popover 各语义插槽。",
        en: "Customize Popover semantic slots via object or function classes and styles.",
      },
      code: `import { Button, Popover, Space } from "@s-design/sui";

export function PopoverStyleClassDemo() {
  return (
    <Space>
      <Popover
        title="Object Styles"
        content="Styled container and title"
        styles={{
          container: { border: "1px solid #1677ff", "border-radius": "10px" },
          title: { color: "#1677ff" },
        }}
      >
        <Button>Object Style</Button>
      </Popover>
      <Popover
        title="Function Styles"
        content="Derived from props"
        styles={({ props }) => ({
          container: {
            background: props.placement === "bottom" ? "#f0f5ff" : undefined,
          },
        })}
        placement="bottom"
      >
        <Button type="primary">Function Style</Button>
      </Popover>
    </Space>
  );
}`,
      render: () => (
        <Space>
          <Popover
            title="Object Styles"
            content="Styled container and title"
            styles={{
              container: { border: "1px solid #1677ff", "border-radius": "10px" },
              title: { color: "#1677ff" },
            }}
          >
            <Button>Object Style</Button>
          </Popover>
          <Popover
            title="Function Styles"
            content="Derived from props"
            styles={({ props }) => ({
              container: {
                background: props.placement === "bottom" ? "#f0f5ff" : undefined,
              },
            })}
            placement="bottom"
          >
            <Button type="primary">Function Style</Button>
          </Popover>
        </Space>
      ),
    },
  ],
  props: [
    {
      name: "title",
      description: {
        zh: "卡片标题，支持函数懒渲染",
        en: "Title of the card; supports a render function",
      },
      type: "JSX.Element | (() => JSX.Element)",
    },
    {
      name: "content",
      description: {
        zh: "卡片内容，支持函数懒渲染",
        en: "Content of the card; supports a render function",
      },
      type: "JSX.Element | (() => JSX.Element)",
    },
    {
      name: "open",
      description: {
        zh: "用于手动控制浮层显隐",
        en: "Whether the popover is visible (controlled)",
      },
      type: "boolean",
    },
    {
      name: "defaultOpen",
      description: { zh: "默认是否显隐", en: "Whether the popover is visible initially" },
      type: "boolean",
      default: "false",
    },
    {
      name: "onOpenChange",
      description: { zh: "显示隐藏的回调", en: "Callback executed when visibility changes" },
      type: "(open: boolean) => void",
    },
    {
      name: "placement",
      description: { zh: "气泡框位置", en: "Position of the popover relative to target" },
      type: "PopupPlacement",
      default: '"top"',
    },
    {
      name: "trigger",
      description: { zh: "触发行为，支持单个或数组组合", en: "Trigger mode(s)" },
      type: '"hover" | "click" | "focus" | "contextMenu" | Array<PopupTrigger>',
      default: '"hover"',
    },
    {
      name: "arrow",
      description: {
        zh: "是否显示箭头，或配置箭头指向中心",
        en: "Show arrow or configure pointAtCenter",
      },
      type: "boolean | { pointAtCenter?: boolean }",
      default: "true",
    },
    {
      name: "mouseEnterDelay",
      description: {
        zh: "鼠标移入后延时多少秒显示",
        en: "Delay in seconds before showing on mouse enter",
      },
      type: "number",
      default: "0.1",
    },
    {
      name: "mouseLeaveDelay",
      description: {
        zh: "鼠标移出后延时多少秒隐藏",
        en: "Delay in seconds before hiding on mouse leave",
      },
      type: "number",
      default: "0.1",
    },
    {
      name: "destroyOnHidden",
      description: { zh: "关闭后是否销毁浮层节点", en: "Unmount popover content when hidden" },
      type: "boolean",
      default: "false",
    },
    {
      name: "zIndex",
      description: { zh: "设置浮层 z-index", en: "z-index of the popover overlay" },
      type: "number",
    },
    {
      name: "getPopupContainer",
      description: { zh: "浮层渲染父节点", en: "DOM container for mounting the popover overlay" },
      type: "(triggerNode?: HTMLElement) => HTMLElement",
    },
    {
      name: "overlayClassName",
      description: { zh: "浮层根容器额外类名", en: "Extra class name for the overlay root" },
      type: "string",
    },
    {
      name: "overlayStyle",
      description: { zh: "浮层根容器样式", en: "Inline style for the overlay root" },
      type: "JSX.CSSProperties",
    },
    {
      name: "classes",
      description: { zh: "语义化插槽类名映射", en: "Semantic class name map for slots" },
      type: "SemanticClassNames<PopoverSlots>",
    },
    {
      name: "styles",
      description: { zh: "语义化插槽内联样式映射", en: "Semantic style map for slots" },
      type: "SemanticStyles<PopoverSlots>",
    },
  ],
  semanticSlots: [
    {
      slot: "root",
      description: { zh: "浮层根元素 (.s-popover)", en: "Overlay root element (.s-popover)" },
    },
    {
      slot: "container",
      description: {
        zh: "卡片容器 (.s-popover-inner)",
        en: "Card container (.s-popover-inner)",
      },
    },
    {
      slot: "title",
      description: {
        zh: "标题区域 (.s-popover-title)",
        en: "Title section (.s-popover-title)",
      },
    },
    {
      slot: "content",
      description: {
        zh: "内容区域 (.s-popover-inner-content)",
        en: "Content body (.s-popover-inner-content)",
      },
    },
    {
      slot: "arrow",
      description: {
        zh: "指示箭头 (.s-popover-arrow)",
        en: "Pointer arrow (.s-popover-arrow)",
      },
    },
  ],
  designTokens: [
    {
      name: "--s-z-popover",
      description: { zh: "气泡卡片层级", en: "Popover z-index layer" },
      type: "number",
      default: "1030",
    },
    {
      name: "--s-color-bg-elevated",
      description: { zh: "卡片与箭头背景色", en: "Card and arrow background color" },
      type: "color",
      default: "#ffffff / #1f1f1f (dark)",
    },
    {
      name: "--s-color-bg-elevated-border",
      description: {
        zh: "卡片边框色（暗色模式微描边）",
        en: "Card border color (subtle outline in dark mode)",
      },
      type: "color",
      default: "transparent / rgba(255, 255, 255, 0.08) (dark)",
    },
    {
      name: "--s-color-text",
      description: { zh: "标题与内容文字色", en: "Title and content text color" },
      type: "color",
      default: "rgba(0, 0, 0, 0.88) / rgba(255, 255, 255, 0.85) (dark)",
    },
    {
      name: "--s-radius-lg",
      description: { zh: "卡片圆角", en: "Card border radius" },
      type: "px",
      default: "8px",
    },
    {
      name: "--s-shadow-secondary",
      description: { zh: "浮层阴影", en: "Popover elevation shadow" },
      type: "shadow",
      default:
        "0 6px 16px 0 rgba(0, 0, 0, 0.08), 0 3px 6px -4px rgba(0, 0, 0, 0.12), 0 9px 28px 8px rgba(0, 0, 0, 0.05)",
    },
  ],
  faq: [
    {
      question: {
        zh: "Popover 与 Tooltip 有什么区别？",
        en: "When should I choose Popover over Tooltip?",
      },
      answer: {
        zh: "Popover 使用 dialog 语义且默认仅在 hover 触发，拥有标题与独立内容区域，适合放置按钮、链接和确认操作；Tooltip 默认在 hover/focus 触发，适合纯短文本提示。",
        en: 'Popover uses role="dialog" with distinct title and content sections suited for buttons, links, and mini actions; Tooltip is designed for brief text hints triggered on hover and focus.',
      },
    },
    {
      question: {
        zh: "自定义 styles.container 背景色时为什么还需要设置 styles.arrow？",
        en: "Why should styles.arrow also be customized when changing styles.container background?",
      },
      answer: {
        zh: "Popover 的箭头使用独立背景变量 var(--s-color-bg-elevated)，修改容器背景色时同步指定 styles.arrow.background 可确保衔接自然。",
        en: "The arrow renders with its own elevated background color, so matching styles.arrow.background keeps the card and pointer seamless.",
      },
    },
  ],
};
