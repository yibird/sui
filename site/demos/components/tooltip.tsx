import { onSettled, createSignal } from "solid-js";
import { Button, Flex, Segmented, Space, Switch, Tooltip, Typography, message } from "@s-design/sui";
import { InfoCircleIcon, QuestionCircleIcon } from "@icons";
import { t } from "../../state";
import type { ComponentDoc } from "../types";

const getParentPopupContainer = (trigger?: HTMLElement) =>
  (trigger?.parentElement as HTMLElement) ?? document.body;

const renderPlacementText = () => <span>{t("提示文本", "prompt text")}</span>;

const CustomBadge = (p: { label: string }) => (
  <span
    style={{
      padding: "4px 10px",
      border: "1px dashed #1677ff",
      "border-radius": "6px",
      cursor: "pointer",
    }}
  >
    {p.label}
  </span>
);

const PRESET_COLORS = [
  "blue",
  "purple",
  "cyan",
  "green",
  "magenta",
  "pink",
  "red",
  "orange",
  "yellow",
  "volcano",
  "geekblue",
  "lime",
  "gold",
] as const;

const CUSTOM_COLORS = ["#f50", "#2db7f5", "#87d068", "#108ee9"] as const;

export const tooltipDoc: ComponentDoc = {
  name: "Tooltip",
  slug: "tooltip",
  category: "display",
  title: { zh: "文字提示", en: "Tooltip" },
  description: {
    zh: "简单的文字提示气泡框，鼠标移入、聚焦或点击时显示简洁的辅助说明信息。",
    en: "A simple text popup tip displayed on hover, focus, or click to provide brief contextual help.",
  },
  whenToUse: {
    zh: [
      "当需要对某个控件、图标或截断文本提供简短的文字说明时。",
      "不适用于包含链接、表单或复杂交互的内容，此类场景请使用 Popover。",
      "支持 12 个方向定位、13 种预设色彩与自定义 Hex 色值。",
    ],
    en: [
      "When you need to show concise explanatory text for a control, icon, or truncated label.",
      "Avoid putting links, forms, or complex interactive content inside Tooltip; use Popover instead.",
      "Supports 12 placements, 13 preset colors, and custom hex color values.",
    ],
  },
  howToUse: {
    description: {
      zh: "用 Tooltip 包裹目标元素并通过 title 传入提示文案，默认在 hover 与 focus 时触发。",
      en: "Wrap the trigger element with Tooltip and pass the hint via title. Triggered on hover and focus by default.",
    },
    code: `import { Tooltip, Button } from "@s-design/sui";

export function App() {
  return (
    <Tooltip title="Prompt text">
      <Button>Hover me</Button>
    </Tooltip>
  );
}`,
  },
  demos: [
    {
      id: "basic",
      title: { zh: "基本用法", en: "Basic" },
      description: {
        zh: "最简单的用法，鼠标移入文本或图标按钮即可显示文字提示。",
        en: "The simplest usage. Hover over the text or icon button to reveal the tooltip.",
      },
      code: `import { Flex, Tooltip } from "@s-design/sui";
import { InfoCircleIcon, QuestionCircleIcon } from "@icons";

export function BasicTooltipDemo() {
  return (
    <Flex gap="large" align="center" wrap>
      <Tooltip title="prompt text">
        <span>Tooltip will show on mouse enter.</span>
      </Tooltip>
      <Tooltip title="More details about this setting">
        <span style={{ display: "inline-flex", "align-items": "center", gap: "4px", cursor: "pointer" }}>
          <InfoCircleIcon size={16} />
          <span>Hover icon</span>
        </span>
      </Tooltip>
      <Tooltip title={() => <span>Dynamic tip rendered via function</span>}>
        <span style={{ display: "inline-flex", "align-items": "center", gap: "4px", cursor: "pointer" }}>
          <QuestionCircleIcon size={16} />
          <span>Function title</span>
        </span>
      </Tooltip>
    </Flex>
  );
}`,
      render: () => (
        <Flex gap="large" align="center" wrap>
          <Tooltip title="prompt text">
            <span>{t("鼠标移入显示文字提示。", "Tooltip will show on mouse enter.")}</span>
          </Tooltip>
          <Tooltip title={t("关于此项设置的更多说明", "More details about this setting")}>
            <span
              style={{
                display: "inline-flex",
                "align-items": "center",
                gap: "4px",
                cursor: "pointer",
                color: "var(--s-primary)",
              }}
            >
              <InfoCircleIcon size={16} />
              <span>{t("移入图标", "Hover icon")}</span>
            </span>
          </Tooltip>
          <Tooltip
            title={() => (
              <span>{t("通过函数渲染的动态提示", "Dynamic tip rendered via function")}</span>
            )}
          >
            <span
              style={{
                display: "inline-flex",
                "align-items": "center",
                gap: "4px",
                cursor: "pointer",
              }}
            >
              <QuestionCircleIcon size={16} />
              <span>{t("函数标题", "Function title")}</span>
            </span>
          </Tooltip>
        </Flex>
      ),
    },
    {
      id: "placement",
      title: { zh: "位置", en: "Placement" },
      description: {
        zh: "支持 12 个方向的定位，并会在视口边界自动翻转以避免溢出。",
        en: "Supports 12 placement directions and automatically flips at viewport boundaries.",
      },
      code: `import { Button, Flex, Tooltip } from "@s-design/sui";

export function TooltipPlacementDemo() {
  const text = () => <span>prompt text</span>;
  const btnStyle = { width: "78px" };

  return (
    <Flex vertical gap="small" align="center">
      <Flex gap="small" justify="center" wrap>
        <Tooltip placement="topLeft" title={text}>
          <Button style={btnStyle}>TL</Button>
        </Tooltip>
        <Tooltip placement="top" title={text}>
          <Button style={btnStyle}>Top</Button>
        </Tooltip>
        <Tooltip placement="topRight" title={text}>
          <Button style={btnStyle}>TR</Button>
        </Tooltip>
      </Flex>
      <Flex justify="space-between" style={{ width: "360px", "max-width": "100%" }}>
        <Flex vertical gap="small">
          <Tooltip placement="leftTop" title={text}>
            <Button style={btnStyle}>LT</Button>
          </Tooltip>
          <Tooltip placement="left" title={text}>
            <Button style={btnStyle}>Left</Button>
          </Tooltip>
          <Tooltip placement="leftBottom" title={text}>
            <Button style={btnStyle}>LB</Button>
          </Tooltip>
        </Flex>
        <Flex vertical gap="small">
          <Tooltip placement="rightTop" title={text}>
            <Button style={btnStyle}>RT</Button>
          </Tooltip>
          <Tooltip placement="right" title={text}>
            <Button style={btnStyle}>Right</Button>
          </Tooltip>
          <Tooltip placement="rightBottom" title={text}>
            <Button style={btnStyle}>RB</Button>
          </Tooltip>
        </Flex>
      </Flex>
      <Flex gap="small" justify="center" wrap>
        <Tooltip placement="bottomLeft" title={text}>
          <Button style={btnStyle}>BL</Button>
        </Tooltip>
        <Tooltip placement="bottom" title={text}>
          <Button style={btnStyle}>Bottom</Button>
        </Tooltip>
        <Tooltip placement="bottomRight" title={text}>
          <Button style={btnStyle}>BR</Button>
        </Tooltip>
      </Flex>
    </Flex>
  );
}`,
      render: () => {
        const text = renderPlacementText;
        const btnStyle = { width: "78px" };
        return (
          <Flex vertical gap="small" align="center">
            <Flex gap="small" justify="center" wrap>
              <Tooltip placement="topLeft" title={text}>
                <Button style={btnStyle}>TL</Button>
              </Tooltip>
              <Tooltip placement="top" title={text}>
                <Button style={btnStyle}>Top</Button>
              </Tooltip>
              <Tooltip placement="topRight" title={text}>
                <Button style={btnStyle}>TR</Button>
              </Tooltip>
            </Flex>
            <Flex justify="space-between" style={{ width: "360px", "max-width": "100%" }}>
              <Flex vertical gap="small">
                <Tooltip placement="leftTop" title={text}>
                  <Button style={btnStyle}>LT</Button>
                </Tooltip>
                <Tooltip placement="left" title={text}>
                  <Button style={btnStyle}>Left</Button>
                </Tooltip>
                <Tooltip placement="leftBottom" title={text}>
                  <Button style={btnStyle}>LB</Button>
                </Tooltip>
              </Flex>
              <Flex vertical gap="small">
                <Tooltip placement="rightTop" title={text}>
                  <Button style={btnStyle}>RT</Button>
                </Tooltip>
                <Tooltip placement="right" title={text}>
                  <Button style={btnStyle}>Right</Button>
                </Tooltip>
                <Tooltip placement="rightBottom" title={text}>
                  <Button style={btnStyle}>RB</Button>
                </Tooltip>
              </Flex>
            </Flex>
            <Flex gap="small" justify="center" wrap>
              <Tooltip placement="bottomLeft" title={text}>
                <Button style={btnStyle}>BL</Button>
              </Tooltip>
              <Tooltip placement="bottom" title={text}>
                <Button style={btnStyle}>Bottom</Button>
              </Tooltip>
              <Tooltip placement="bottomRight" title={text}>
                <Button style={btnStyle}>BR</Button>
              </Tooltip>
            </Flex>
          </Flex>
        );
      },
    },
    {
      id: "arrow",
      title: { zh: "箭头展示与指向", en: "Arrow" },
      description: {
        zh: "通过 arrow 属性切换显示/隐藏箭头，或设置 arrow={{ pointAtCenter: true }} 使箭头指向元素中心。",
        en: "Toggle arrow visibility with arrow={true/false}, or set arrow={{ pointAtCenter: true }} to point at the trigger center.",
      },
      code: `import { createSignal } from "solid-js";
import { Button, Flex, Segmented, Space, Tooltip } from "@s-design/sui";

export function TooltipArrowDemo() {
  const [mode, setMode] = createSignal<"show" | "hide" | "center">("show");
  const arrowProp = () => {
    if (mode() === "hide") return false;
    if (mode() === "center") return { pointAtCenter: true };
    return true;
  };

  return (
    <Flex vertical gap="middle" align="start">
      <Segmented
        value={mode()}
        onChange={(val) => setMode(val as "show" | "hide" | "center")}
        options={[
          { label: "Show", value: "show" },
          { label: "Hide", value: "hide" },
          { label: "Center", value: "center" },
        ]}
      />
      <Space size="middle" wrap>
        <Tooltip placement="topLeft" title="Align edge / Center" arrow={arrowProp()}>
          <Button>Align edge / TopLeft</Button>
        </Tooltip>
        <Tooltip placement="top" title="Default centered arrow" arrow={arrowProp()}>
          <Button>Top Center</Button>
        </Tooltip>
        <Tooltip placement="topRight" title="Align edge / Center" arrow={arrowProp()}>
          <Button>Align edge / TopRight</Button>
        </Tooltip>
      </Space>
    </Flex>
  );
}`,
      render: () => {
        const [mode, setMode] = createSignal<"show" | "hide" | "center">("show");
        const arrowProp = () => {
          if (mode() === "hide") return false;
          if (mode() === "center") return { pointAtCenter: true };
          return true;
        };
        return (
          <Flex vertical gap="middle" align="start">
            <Segmented
              value={mode()}
              onChange={(val) => setMode(val as "show" | "hide" | "center")}
              options={[
                { label: t("显示箭头", "Show"), value: "show" },
                { label: t("隐藏箭头", "Hide"), value: "hide" },
                { label: t("指向中心", "Center"), value: "center" },
              ]}
            />
            <Space size="middle" wrap>
              <Tooltip
                placement="topLeft"
                title={t("边缘对齐 / 箭头指向中心", "Align edge / Point at center")}
                arrow={arrowProp()}
              >
                <Button>{t("左上边缘", "TopLeft Edge")}</Button>
              </Tooltip>
              <Tooltip
                placement="top"
                title={t("顶部居中提示", "Top center tip")}
                arrow={arrowProp()}
              >
                <Button>{t("顶部居中", "Top Center")}</Button>
              </Tooltip>
              <Tooltip
                placement="topRight"
                title={t("边缘对齐 / 箭头指向中心", "Align edge / Point at center")}
                arrow={arrowProp()}
              >
                <Button>{t("右上边缘", "TopRight Edge")}</Button>
              </Tooltip>
            </Space>
          </Flex>
        );
      },
    },
    {
      id: "colorful",
      title: { zh: "多彩文字提示", en: "Colorful Tooltip" },
      description: {
        zh: "支持 13 种 Ant Design 预设色名及任意自定义 Hex 颜色，前景文字会自动计算对比色。",
        en: "Supports all 13 Ant Design preset color names and custom hex colors with automatic contrast text.",
      },
      code: `import { Button, Flex, Space, Tooltip } from "@s-design/sui";

const PRESET_COLORS = [
  "blue",
  "purple",
  "cyan",
  "green",
  "magenta",
  "pink",
  "red",
  "orange",
  "yellow",
  "volcano",
  "geekblue",
  "lime",
  "gold",
] as const;

const CUSTOM_COLORS = ["#f50", "#2db7f5", "#87d068", "#108ee9"] as const;

export function ColorfulTooltipDemo() {
  return (
    <Flex vertical gap="middle">
      <div>
        <div style={{ "margin-bottom": "8px", "font-weight": 500 }}>Presets</div>
        <Space size="small" wrap>
          {PRESET_COLORS.map((color) => (
            <Tooltip title={color} color={color}>
              <Button>{color}</Button>
            </Tooltip>
          ))}
        </Space>
      </div>
      <div>
        <div style={{ "margin-bottom": "8px", "font-weight": 500 }}>Custom Hex</div>
        <Space size="small" wrap>
          {CUSTOM_COLORS.map((color) => (
            <Tooltip title={color} color={color}>
              <Button>{color}</Button>
            </Tooltip>
          ))}
        </Space>
      </div>
    </Flex>
  );
}`,
      render: () => (
        <Flex vertical gap="middle">
          <div>
            <div style={{ "margin-bottom": "8px", "font-weight": 500 }}>
              {t("预设颜色（13 种）", "Presets (13 colors)")}
            </div>
            <Space size="small" wrap>
              {PRESET_COLORS.map((color) => (
                <Tooltip title={color} color={color}>
                  <Button>{color}</Button>
                </Tooltip>
              ))}
            </Space>
          </div>
          <div>
            <div style={{ "margin-bottom": "8px", "font-weight": 500 }}>
              {t("自定义 Hex 色值", "Custom Hex")}
            </div>
            <Space size="small" wrap>
              {CUSTOM_COLORS.map((color) => (
                <Tooltip title={color} color={color}>
                  <Button>{color}</Button>
                </Tooltip>
              ))}
            </Space>
          </div>
        </Flex>
      ),
    },
    {
      id: "trigger",
      title: { zh: "触发方式", en: "Trigger Modes" },
      description: {
        zh: "通过 trigger 设置 hover、click、focus 或其数组组合。",
        en: "Configure hover, click, focus, or an array of triggers via the trigger prop.",
      },
      code: `import { Button, Space, Tooltip } from "@s-design/sui";

export function TooltipTriggerDemo() {
  return (
    <Space size="middle" wrap>
      <Tooltip title="Triggered on hover" trigger="hover">
        <Button>Hover me</Button>
      </Tooltip>
      <Tooltip title="Triggered on click" trigger="click">
        <Button>Click me</Button>
      </Tooltip>
      <Tooltip title="Triggered on focus" trigger="focus">
        <Button>Focus me</Button>
      </Tooltip>
    </Space>
  );
}`,
      render: () => (
        <Space size="middle" wrap>
          <Tooltip title={t("鼠标悬停触发", "Triggered on hover")} trigger="hover">
            <Button>{t("悬停触发 (hover)", "Hover me")}</Button>
          </Tooltip>
          <Tooltip
            title={t("点击触发，再次点击或点外部关闭", "Triggered on click")}
            trigger="click"
          >
            <Button>{t("点击触发 (click)", "Click me")}</Button>
          </Tooltip>
          <Tooltip title={t("聚焦触发（可用 Tab 键切换）", "Triggered on focus")} trigger="focus">
            <Button>{t("聚焦触发 (focus)", "Focus me")}</Button>
          </Tooltip>
        </Space>
      ),
    },
    {
      id: "controlled-delay",
      title: { zh: "受控显示与延时", en: "Controlled & Delay" },
      description: {
        zh: "通过 open 与 onOpenChange 受控管理显示状态，配合 mouseEnterDelay / mouseLeaveDelay 调整延迟秒数。",
        en: "Control visibility via open and onOpenChange, and adjust enter/leave delays in seconds.",
      },
      code: `import { createSignal } from "solid-js";
import { Button, Flex, Space, Switch, Tooltip, message } from "@s-design/sui";

export function ControlledTooltipDemo() {
  const [open, setOpen] = createSignal(false);

  return (
    <Flex vertical gap="middle" align="start">
      <Space size="middle" align="center" wrap>
        <Switch
          checked={open()}
          onChange={(checked) => {
            setOpen(checked);
            message.info(checked ? "Tooltip opened" : "Tooltip closed");
          }}
        />
        <Tooltip
          open={open()}
          onOpenChange={(next) => setOpen(next)}
          title="Controlled tooltip content"
          trigger="click"
        >
          <Button type="primary">Controlled Target</Button>
        </Tooltip>
      </Space>
      <Space size="middle" wrap>
        <Tooltip title="Appears after 0.5s" mouseEnterDelay={0.5} mouseLeaveDelay={0.1}>
          <Button>Enter delay 0.5s</Button>
        </Tooltip>
        <Tooltip title="Stays for 0.8s after leave" mouseEnterDelay={0} mouseLeaveDelay={0.8}>
          <Button>Leave delay 0.8s</Button>
        </Tooltip>
      </Space>
    </Flex>
  );
}`,
      render: () => {
        const [open, setOpen] = createSignal(false);
        return (
          <Flex vertical gap="middle" align="start">
            <Space size="middle" align="center" wrap>
              <Switch
                checked={open()}
                checkedChildren={t("开", "On")}
                unCheckedChildren={t("关", "Off")}
                onChange={(checked) => {
                  setOpen(checked);
                  message.info(
                    checked
                      ? t("文字提示已打开", "Tooltip opened")
                      : t("文字提示已关闭", "Tooltip closed")
                  );
                }}
              />
              <Tooltip
                open={open()}
                onOpenChange={(next) => setOpen(next)}
                title={t("受控显示的文字提示内容", "Controlled tooltip content")}
                trigger="click"
              >
                <Button type="primary">{t("受控目标", "Controlled Target")}</Button>
              </Tooltip>
            </Space>
            <Space size="middle" wrap>
              <Tooltip
                title={t("移入 0.5 秒后显示", "Appears after 0.5s")}
                mouseEnterDelay={0.5}
                mouseLeaveDelay={0.1}
              >
                <Button>{t("移入延迟 0.5s", "Enter delay 0.5s")}</Button>
              </Tooltip>
              <Tooltip
                title={t("移出 0.8 秒后隐藏", "Stays for 0.8s after leave")}
                mouseEnterDelay={0}
                mouseLeaveDelay={0.8}
              >
                <Button>{t("移出延迟 0.8s", "Leave delay 0.8s")}</Button>
              </Tooltip>
            </Space>
          </Flex>
        );
      },
    },
    {
      id: "smooth-transition",
      title: { zh: "平滑过渡", en: "Smooth Transition" },
      description: {
        zh: "包裹在 Tooltip.UniqueProvider 中，在相邻触发器之间切换时共享平滑过渡。",
        en: "Wrap sibling triggers in Tooltip.UniqueProvider for coordinated transitions.",
      },
      code: `import { Button, Space, Tooltip } from "@s-design/sui";

export function TooltipSmoothTransitionDemo() {
  return (
    <Tooltip.UniqueProvider>
      <Space>
        <Tooltip title="First tooltip"><Button>First</Button></Tooltip>
        <Tooltip title="Second tooltip"><Button>Second</Button></Tooltip>
        <Tooltip title="Third tooltip"><Button>Third</Button></Tooltip>
      </Space>
    </Tooltip.UniqueProvider>
  );
}`,
      render: () => (
        <Tooltip.UniqueProvider>
          <Space>
            <Tooltip title="First tooltip">
              <Button>First</Button>
            </Tooltip>
            <Tooltip title="Second tooltip">
              <Button>Second</Button>
            </Tooltip>
            <Tooltip title="Third tooltip">
              <Button>Third</Button>
            </Tooltip>
          </Space>
        </Tooltip.UniqueProvider>
      ),
    },
    {
      id: "shift",
      title: { zh: "自动偏移", en: "Shift" },
      description: {
        zh: "靠近边缘时自动调整位置以保持文字提示完整可见。",
        en: "Automatically shifts position near viewport edges to stay fully visible.",
      },
      code: `import { Button, Flex, Tooltip } from "@s-design/sui";

export function TooltipShiftDemo() {
  return (
    <Flex justify="space-between">
      <Tooltip title="Shifted inside viewport on the left edge" placement="bottomLeft">
        <Button>Left</Button>
      </Tooltip>
      <Tooltip title="Shifted inside viewport on the right edge" placement="bottomRight">
        <Button>Right</Button>
      </Tooltip>
    </Flex>
  );
}`,
      render: () => (
        <Flex justify="space-between">
          <Tooltip title="Shifted inside viewport on the left edge" placement="bottomLeft">
            <Button>Left</Button>
          </Tooltip>
          <Tooltip title="Shifted inside viewport on the right edge" placement="bottomRight">
            <Button>Right</Button>
          </Tooltip>
        </Flex>
      ),
    },
    {
      id: "force-align",
      title: { zh: "强制重新对齐", en: "Force Align" },
      description: {
        zh: "目标元素位置或尺寸动态变化时自动保持对齐。",
        en: "Keeps tooltip aligned as the trigger moves or resizes.",
      },
      code: `import { createSignal } from "solid-js";
import { Button, Space, Tooltip } from "@s-design/sui";

export function TooltipForceAlignDemo() {
  const [pad, setPad] = createSignal(8);
  return (
    <Space>
      <Tooltip title="Aligned dynamically" placement="top">
        <Button style={{ "padding-inline": \`\${pad()}px\` }} onClick={() => setPad((p) => (p === 8 ? 32 : 8))}>
          Resize Trigger
        </Button>
      </Tooltip>
    </Space>
  );
}`,
      render: () => {
        const [pad, setPad] = createSignal(8);
        return (
          <Space>
            <Tooltip title="Aligned dynamically" placement="top">
              <Button
                style={{ "padding-inline": `${pad()}px` }}
                onClick={() => setPad((p) => (p === 8 ? 32 : 8))}
              >
                {t("调整按钮宽度", "Resize Trigger")}
              </Button>
            </Tooltip>
          </Space>
        );
      },
    },
    {
      id: "disabled",
      title: { zh: "禁用", en: "Disabled" },
      description: {
        zh: "通过传入空 title 或条件控制提示是否弹出。",
        en: "Control whether the tooltip is enabled via title or open props.",
      },
      code: `import { createSignal } from "solid-js";
import { Button, Space, Switch, Tooltip } from "@s-design/sui";

export function TooltipDisabledDemo() {
  const [enabled, setEnabled] = createSignal(true);
  return (
    <Space>
      <Switch checked={enabled()} onChange={setEnabled} />
      <Tooltip title={enabled() ? "Tooltip enabled" : undefined}>
        <Button>Hover me</Button>
      </Tooltip>
    </Space>
  );
}`,
      render: () => {
        const [enabled, setEnabled] = createSignal(true);
        return (
          <Space>
            <Switch checked={enabled()} onChange={setEnabled} />
            <Tooltip title={enabled() ? "Tooltip enabled" : undefined}>
              <Button>{t("悬停查看", "Hover me")}</Button>
            </Tooltip>
          </Space>
        );
      },
    },
    {
      id: "disabled-children",
      title: { zh: "禁用子元素", en: "Disabled Children" },
      description: {
        zh: "包裹禁用状态的按钮时依然能够触发文字提示。",
        en: "Tooltips still trigger cleanly when wrapping disabled buttons.",
      },
      code: `import { Button, Space, Tooltip } from "@s-design/sui";

export function TooltipDisabledChildrenDemo() {
  return (
    <Space>
      <Tooltip title="Disabled button tooltip">
        <Button disabled>Disabled Button</Button>
      </Tooltip>
    </Space>
  );
}`,
      render: () => (
        <Space>
          <Tooltip title="Disabled button tooltip">
            <Button disabled>{t("禁用按钮", "Disabled Button")}</Button>
          </Tooltip>
        </Space>
      ),
    },
    {
      id: "wrap-custom-component",
      title: { zh: "包裹自定义组件", en: "Wrap Custom Component" },
      description: {
        zh: "包裹任意自定义组件以提供无障碍文字提示。",
        en: "Wrap arbitrary custom components to attach accessible tooltips.",
      },
      code: `import { Tooltip } from "@s-design/sui";

const CustomBadge = (props: { label: string }) => (
  <span style={{ padding: "4px 10px", border: "1px dashed #1677ff", "border-radius": "6px" }}>
    {props.label}
  </span>
);

export function TooltipWrapCustomDemo() {
  return (
    <Tooltip title="Custom component tip">
      <CustomBadge label="Custom Element" />
    </Tooltip>
  );
}`,
      render: () => {
        return (
          <Tooltip title="Custom component tip">
            <CustomBadge label="Custom Element" />
          </Tooltip>
        );
      },
    },
    {
      id: "style-class",
      title: { zh: "自定义语义化样式", en: "Custom Semantic Styling" },
      description: {
        zh: "通过 classes 与 styles（对象或函数）精细定制 Tooltip 的 root、body/container 与 arrow。",
        en: "Customize Tooltip semantic slots via object or function classes and styles.",
      },
      code: `import { Button, Space, Tooltip } from "@s-design/sui";

export function TooltipStyleClassDemo() {
  return (
    <Space>
      <Tooltip
        title="Custom Styled"
        styles={{
          container: {
            background: "linear-gradient(135deg, #1677ff, #722ed1)",
            "border-radius": "8px",
          },
          arrow: { background: "#4154e9" },
        }}
      >
        <Button>Object Styles</Button>
      </Tooltip>
      <Tooltip
        title="Function Style"
        placement="bottom"
        styles={({ props }) => ({
          container: {
            "font-weight": props.placement === "bottom" ? "600" : "400",
          },
        })}
      >
        <Button type="primary">Fn Styles</Button>
      </Tooltip>
    </Space>
  );
}`,
      render: () => (
        <Space>
          <Tooltip
            title="Custom Styled"
            styles={{
              container: {
                background: "linear-gradient(135deg, #1677ff, #722ed1)",
                "border-radius": "8px",
              },
              arrow: { background: "#4154e9" },
            }}
          >
            <Button>Object Styles</Button>
          </Tooltip>
          <Tooltip
            title="Function Style"
            placement="bottom"
            styles={({ props }) => ({
              container: {
                "font-weight": props.placement === "bottom" ? "600" : "400",
              },
            })}
          >
            <Button type="primary">Fn Styles</Button>
          </Tooltip>
        </Space>
      ),
    },
    {
      id: "auto-adjust-overflow",
      title: { zh: "自动调整位置", en: "Adjust placement automatically" },
      description: {
        zh: "气泡框不可见时自动调整位置，配合 getPopupContainer 使用。",
        en: "Automatically adjusts tooltip placement when clipped by viewport or container.",
      },
      code: `import { onSettled } from "solid-js";
import { Button, Flex, Tooltip, Typography } from "@s-design/sui";

const getPopupContainer = (trigger?: HTMLElement) =>
  (trigger?.parentElement as HTMLElement) ?? document.body;

export function TooltipAutoAdjustOverflowDemo() {
  let c1: HTMLDivElement | undefined;
  let c2: HTMLDivElement | undefined;

  onSettled(() => {
    if (c1) c1.scrollLeft = c1.clientWidth * 0.5;
    if (c2) c2.scrollLeft = c2.clientWidth * 0.5;
  });

  const boxStyle = {
    overflow: "auto",
    position: "relative" as const,
    padding: "24px",
    border: "1px solid var(--s-color-border-secondary)",
  };
  const innerStyle = {
    width: "200%",
    display: "flex",
    "flex-direction": "column" as const,
    "align-items": "center",
    "row-gap": "16px",
  };

  return (
    <Flex vertical gap="small">
      <Typography.Title level={5} style={{ margin: 0 }}>
        With getPopupContainer
      </Typography.Title>
      <div ref={c1} style={boxStyle}>
        <div style={innerStyle}>
          <Tooltip placement="left" title="Prompt Text" getPopupContainer={getPopupContainer}>
            <Button>Adjust automatically</Button>
          </Tooltip>
          <Tooltip
            placement="left"
            title="Prompt Text"
            getPopupContainer={getPopupContainer}
            autoAdjustOverflow={false}
          >
            <Button>Ignore</Button>
          </Tooltip>
        </div>
      </div>
      <Typography.Title level={5} style={{ margin: 0 }}>
        Without getPopupContainer
      </Typography.Title>
      <div ref={c2} style={boxStyle}>
        <div style={innerStyle}>
          <Tooltip placement="left" title="Prompt Text">
            <Button>Adjust automatically</Button>
          </Tooltip>
          <Tooltip placement="left" title="Prompt Text" autoAdjustOverflow={false}>
            <Button>Ignore</Button>
          </Tooltip>
        </div>
      </div>
    </Flex>
  );
}`,
      render: () => {
        let c1: HTMLDivElement | undefined;
        let c2: HTMLDivElement | undefined;
        const getPopupContainer = getParentPopupContainer;
        onSettled(() => {
          if (c1) c1.scrollLeft = c1.clientWidth * 0.5;
          if (c2) c2.scrollLeft = c2.clientWidth * 0.5;
        });
        const boxStyle = {
          overflow: "auto",
          position: "relative" as const,
          padding: "24px",
          border: "1px solid var(--s-color-border-secondary)",
        };
        const innerStyle = {
          width: "200%",
          display: "flex",
          "flex-direction": "column" as const,
          "align-items": "center",
          "row-gap": "16px",
        };
        return (
          <Flex vertical gap="small">
            <Typography.Title level={5} style={{ margin: 0 }}>
              With <code>getPopupContainer</code>
            </Typography.Title>
            <div
              ref={(el) => {
                c1 = el;
              }}
              style={boxStyle}
            >
              <div style={innerStyle}>
                <Tooltip placement="left" title="Prompt Text" getPopupContainer={getPopupContainer}>
                  <Button>Adjust automatically</Button>
                </Tooltip>
                <Tooltip
                  placement="left"
                  title="Prompt Text"
                  getPopupContainer={getPopupContainer}
                  autoAdjustOverflow={false}
                >
                  <Button>Ignore</Button>
                </Tooltip>
              </div>
            </div>
            <Typography.Title level={5} style={{ margin: 0 }}>
              Without <code>getPopupContainer</code>
            </Typography.Title>
            <div
              ref={(el) => {
                c2 = el;
              }}
              style={boxStyle}
            >
              <div style={innerStyle}>
                <Tooltip placement="left" title="Prompt Text">
                  <Button>Adjust automatically</Button>
                </Tooltip>
                <Tooltip placement="left" title="Prompt Text" autoAdjustOverflow={false}>
                  <Button>Ignore</Button>
                </Tooltip>
              </div>
            </div>
          </Flex>
        );
      },
    },
    {
      id: "destroy-on-close",
      title: { zh: "关闭后销毁节点", en: "Destroy on Hidden" },
      description: {
        zh: "通过 destroyOnHidden 控制提示关闭时是否销毁 DOM 节点。",
        en: "Set destroyOnHidden to destroy tooltip DOM nodes when hidden.",
      },
      code: `import { Tooltip } from "@s-design/sui";

export function TooltipDestroyOnCloseDemo() {
  return (
    <Tooltip destroyOnHidden title="prompt text">
      <span>Dom will destroyed when Tooltip close</span>
    </Tooltip>
  );
}`,
      render: () => (
        <Tooltip destroyOnHidden title="prompt text">
          <span>Dom will destroyed when Tooltip close</span>
        </Tooltip>
      ),
    },
  ],
  props: [
    {
      name: "title",
      description: {
        zh: "提示文字内容，支持函数懒渲染",
        en: "Text shown in the tooltip; supports a render function",
      },
      type: "JSX.Element | (() => JSX.Element)",
    },
    {
      name: "open",
      description: {
        zh: "用于手动控制浮层显隐",
        en: "Whether the tooltip is visible (controlled)",
      },
      type: "boolean",
    },
    {
      name: "defaultOpen",
      description: { zh: "默认是否显隐", en: "Whether the tooltip is visible initially" },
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
      description: { zh: "气泡框位置", en: "Position of the tooltip relative to target" },
      type: "TooltipPlacement",
      default: '"top"',
    },
    {
      name: "trigger",
      description: { zh: "触发行为，支持单个或数组组合", en: "Trigger mode(s)" },
      type: '"hover" | "click" | "focus" | "contextMenu" | Array<PopupTrigger>',
      default: '["hover", "focus"]',
    },
    {
      name: "color",
      description: {
        zh: "背景颜色，支持 13 种预设色或自定义颜色值",
        en: "Background color preset or custom CSS color",
      },
      type: "AntdPresetColorKey | string",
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
      description: { zh: "关闭后是否销毁浮层节点", en: "Unmount tooltip content when hidden" },
      type: "boolean",
      default: "false",
    },
    {
      name: "destroyTooltipOnHide",
      description: { zh: "destroyOnHidden 的兼容别名", en: "Legacy alias for destroyOnHidden" },
      type: "boolean",
      default: "false",
    },
    {
      name: "zIndex",
      description: { zh: "设置浮层 z-index", en: "z-index of the tooltip overlay" },
      type: "number",
    },
    {
      name: "getPopupContainer",
      description: { zh: "浮层渲染父节点", en: "DOM container for mounting the tooltip overlay" },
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
      name: "wrapperClass",
      description: { zh: "触发器外层容器类名", en: "Class name for the trigger wrapper" },
      type: "string",
    },
    {
      name: "wrapperStyle",
      description: { zh: "触发器外层容器样式", en: "Inline style for the trigger wrapper" },
      type: "JSX.CSSProperties",
    },
    {
      name: "ref",
      description: {
        zh: "命令式句柄回调，暴露 forceAlign、forcePopupAlign、nativeElement 与 popupElement",
        en: "Imperative ref callback exposing forceAlign, forcePopupAlign, nativeElement, and popupElement",
      },
      type: "(api: TooltipRef) => void",
    },
    {
      name: "classes",
      description: { zh: "语义化插槽类名映射", en: "Semantic class name map for slots" },
      type: "SemanticClassNames<TooltipSlots>",
    },
    {
      name: "styles",
      description: { zh: "语义化插槽内联样式映射", en: "Semantic style map for slots" },
      type: "SemanticStyles<TooltipSlots>",
    },
  ],
  semanticSlots: [
    {
      slot: "root",
      description: { zh: "浮层根元素 (.s-tooltip)", en: "Overlay root element (.s-tooltip)" },
    },
    {
      slot: "body",
      description: {
        zh: "提示内容容器 (.s-tooltip-inner)",
        en: "Inner text container (.s-tooltip-inner)",
      },
    },
    {
      slot: "container",
      description: {
        zh: "提示内容容器（body 语义别名）",
        en: "Inner content container (semantic alias for body)",
      },
    },
    {
      slot: "arrow",
      description: {
        zh: "指示箭头元素 (.s-tooltip-arrow)",
        en: "Pointer arrow element (.s-tooltip-arrow)",
      },
    },
  ],
  designTokens: [
    {
      name: "--s-tooltip-bg",
      description: {
        zh: "提示气泡与箭头的背景色覆盖变量",
        en: "Override variable for tooltip and arrow background",
      },
      type: "color",
      default: "var(--s-color-bg-spotlight)",
    },
    {
      name: "--s-color-bg-spotlight",
      description: { zh: "默认浮层背景色", en: "Default spotlight tooltip background" },
      type: "color",
      default: "rgba(0, 0, 0, 0.85) / #424242 (dark)",
    },
    {
      name: "--s-z-tooltip",
      description: { zh: "文字提示层级", en: "Tooltip z-index layer" },
      type: "number",
      default: "1070",
    },
    {
      name: "--s-font-size",
      description: { zh: "提示文字字号", en: "Tooltip font size" },
      type: "px",
      default: "14px",
    },
    {
      name: "--s-line-height",
      description: { zh: "提示文字行高", en: "Tooltip line height" },
      type: "number",
      default: "1.5714285714",
    },
    {
      name: "--s-radius",
      description: { zh: "提示气泡圆角", en: "Tooltip border radius" },
      type: "px",
      default: "6px",
    },
    {
      name: "--s-shadow-secondary",
      description: { zh: "浮层阴影", en: "Tooltip elevation shadow" },
      type: "shadow",
      default:
        "0 6px 16px 0 rgba(0, 0, 0, 0.08), 0 3px 6px -4px rgba(0, 0, 0, 0.12), 0 9px 28px 8px rgba(0, 0, 0, 0.05)",
    },
  ],
  faq: [
    {
      question: {
        zh: "为何传入空字符串或 false 时 Tooltip 不会弹出？",
        en: "Why does Tooltip stay hidden when title is empty or false?",
      },
      answer: {
        zh: "Tooltip 内部检测 title 为 undefined、null、空字符串或 false 时会自动禁用浮层并关闭 open，同时移除 aria-describedby。",
        en: "Tooltip treats undefined, null, empty string, and false as empty content, disabling the popup and omitting aria-describedby.",
      },
    },
    {
      question: {
        zh: "自定义浅色背景时文字颜色会看不清吗？",
        en: "Will text remain readable on light custom tooltip colors?",
      },
      answer: {
        zh: "当传入预设色或 Hex 色值时，组件会通过 computeContrastForeground 自动计算合适的深/浅文字色。",
        en: "When a preset name or hex color is passed, computeContrastForeground automatically selects a readable dark or light text color.",
      },
    },
  ],
};
