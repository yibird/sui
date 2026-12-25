import { createSignal } from "solid-js";
import {
  ColorPicker,
  Flex,
  message,
  Segmented,
  Space,
  Typography,
  type ColorFormat,
  type ColorPreset,
} from "@sui";
import { t } from "../../state";
import type { ComponentDoc } from "../types";

const colorPresets: ColorPreset[] = [
  {
    label: "Recommended",
    colors: [
      "#1677ff",
      "#52c41a",
      "#faad14",
      "#ff4d4f",
      "#722ed1",
      "#13c2c2",
      "#eb2f96",
      "#fa8c16",
      "#2f54eb",
      "#a0d911",
    ],
  },
  {
    label: "Neutrals",
    colors: [
      "#000000",
      "#262626",
      "#595959",
      "#8c8c8c",
      "#bfbfbf",
      "#d9d9d9",
      "#f0f0f0",
      "#ffffff",
    ],
  },
];

export const colorPickerDoc: ComponentDoc = {
  name: "ColorPicker",
  slug: "color-picker",
  category: "data-entry",
  title: { zh: "颜色选择器", en: "ColorPicker" },
  description: {
    zh: "用于选取颜色的浮层控件，支持 HEX / RGB / HSB 格式切换、透明度通道、预设色板、清除为透明及键盘方向键微调。",
    en: "Overlay color picker supporting HEX, RGB, and HSB formats, alpha transparency, preset swatches, clear-to-transparent, and keyboard adjustment.",
  },
  whenToUse: {
    zh: [
      "需要用户在主题配置、图表配色、画板或标签管理中选择颜色值时。",
      "需要同时支持色相/饱和度拖拽拾色、精确数值输入与预设推荐色板时。",
    ],
    en: [
      "When users need to choose colors in theme editors, chart configurators, drawing tools, or tag managers.",
      "When combining drag-based HSB picking, precise numeric/hex inputs, and curated preset swatches.",
    ],
  },
  demos: [
    {
      id: "basic",
      title: { zh: "基本用法", en: "Basic" },
      description: {
        zh: "点击色块触发器打开拾色面板，选择完成时通过 onChangeComplete 提示最终颜色。",
        en: "Click the swatch trigger to open the picker panel; onChangeComplete notifies when a color edit finishes.",
      },
      code: `import { ColorPicker, message } from "sui";

export default function App() {
  return (
    <ColorPicker
      defaultValue="#1677ff"
      onChangeComplete={(color) => {
        message.info(\`Picked: \${color.toHexString()}\`);
      }}
    />
  );
}`,
      render: () => (
        <ColorPicker
          defaultValue="#1677ff"
          onChangeComplete={(color) => {
            message.info(t(`已选颜色：${color.toHexString()}`, `Picked: ${color.toHexString()}`));
          }}
        />
      ),
    },
    {
      id: "sizes",
      title: { zh: "触发器尺寸", en: "Trigger Sizes" },
      description: {
        zh: "支持 small、middle、large 三种触发器尺寸，默认值为 middle。",
        en: "Available in small, middle (default), and large trigger sizes.",
      },
      code: `import { ColorPicker, Flex } from "sui";

export default function App() {
  return (
    <Flex gap="middle" align="center" wrap>
      <ColorPicker size="small" defaultValue="#1677ff" showText />
      <ColorPicker size="middle" defaultValue="#52c41a" showText />
      <ColorPicker size="large" defaultValue="#722ed1" showText />
    </Flex>
  );
}`,
      render: () => (
        <Flex gap="middle" align="center" wrap>
          <ColorPicker size="small" defaultValue="#1677ff" showText />
          <ColorPicker size="middle" defaultValue="#52c41a" showText />
          <ColorPicker size="large" defaultValue="#722ed1" showText />
        </Flex>
      ),
    },
    {
      id: "show-text",
      title: { zh: "显示颜色文本", en: "Show Text" },
      description: {
        zh: "showText 为 true 时显示当前格式色值；传入函数时可自定义渲染标签内容。",
        en: "Pass showText to display the active color string, or provide a render function for custom text.",
      },
      code: `import { ColorPicker, Flex } from "sui";

export default function App() {
  return (
    <Flex gap="middle" align="center" wrap>
      <ColorPicker defaultValue="#1677ff" showText />
      <ColorPicker
        defaultValue="#eb2f96"
        showText={(color) => \`Brand · \${color.toHexString().toUpperCase()}\`}
      />
    </Flex>
  );
}`,
      render: () => (
        <Flex gap="middle" align="center" wrap>
          <ColorPicker defaultValue="#1677ff" showText />
          <ColorPicker
            defaultValue="#eb2f96"
            showText={(color) => `Brand · ${color.toHexString().toUpperCase()}`}
          />
        </Flex>
      ),
    },
    {
      id: "controlled-format",
      title: { zh: "受控值与格式切换", en: "Controlled & Format (hex / rgb / hsb)" },
      description: {
        zh: "通过 value 与 format 受控管理颜色和输出格式，支持 hex、rgb、hsb 三种格式双向联动。",
        en: "Control both value and output format (hex, rgb, hsb) externally with live synchronization.",
      },
      code: `import { createSignal } from "solid-js";
import { ColorPicker, Segmented, Space, Typography, type ColorFormat } from "sui";

export default function App() {
  const [color, setColor] = createSignal("#1677ff");
  const [fmt, setFmt] = createSignal<ColorFormat>("hex");

  return (
    <Space direction="vertical" size="small">
      <Segmented
        value={fmt()}
        options={[
          { label: "HEX", value: "hex" },
          { label: "RGB", value: "rgb" },
          { label: "HSB", value: "hsb" },
        ]}
        onChange={(v) => setFmt(v)}
      />
      <ColorPicker
        value={color()}
        format={fmt()}
        showText
        onFormatChange={(next) => setFmt(next)}
        onChange={(_c, css) => setColor(css)}
      />
      <Typography.Text type="secondary">Output: {color()}</Typography.Text>
    </Space>
  );
}`,
      render: () => {
        const [color, setColor] = createSignal("#1677ff");
        const [fmt, setFmt] = createSignal<ColorFormat>("hex");
        return (
          <Space direction="vertical" size="small">
            <Segmented
              value={fmt()}
              options={[
                { label: "HEX", value: "hex" },
                { label: "RGB", value: "rgb" },
                { label: "HSB", value: "hsb" },
              ]}
              onChange={(v) => setFmt(v)}
            />
            <ColorPicker
              value={color()}
              format={fmt()}
              showText
              onFormatChange={(next) => setFmt(next)}
              onChange={(_c, css) => setColor(css)}
            />
            <Typography.Text type="secondary">
              {t("当前输出：", "Output: ")}
              {color()}
            </Typography.Text>
          </Space>
        );
      },
    },
    {
      id: "disabled-alpha",
      title: { zh: "禁用透明度", en: "Disabled Alpha" },
      description: {
        zh: "设置 disabledAlpha 后会隐藏透明度滑块与百分比输入框，并将输出 alpha 固定为 1。",
        en: "Set disabledAlpha to hide the opacity slider and percentage input, locking alpha to 1.",
      },
      code: `import { ColorPicker } from "sui";

export default function App() {
  return <ColorPicker defaultValue="#fa8c16" disabledAlpha showText />;
}`,
      render: () => <ColorPicker defaultValue="#fa8c16" disabledAlpha showText />,
    },
    {
      id: "allow-clear",
      title: { zh: "清除颜色", en: "Allow Clear" },
      description: {
        zh: "开启 allowClear 后，面板顶部会显示透明清除按钮，点击将颜色置为透明态并触发 onClear。",
        en: "Enable allowClear to display a transparent reset action inside the panel header and fire onClear.",
      },
      code: `import { ColorPicker, message } from "sui";

export default function App() {
  return (
    <ColorPicker
      defaultValue="#13c2c2"
      allowClear
      showText
      onClear={() => message.info("Color cleared to transparent")}
    />
  );
}`,
      render: () => (
        <ColorPicker
          defaultValue="#13c2c2"
          allowClear
          showText
          onClear={() => message.info(t("已清除为透明", "Color cleared to transparent"))}
        />
      ),
    },
    {
      id: "presets",
      title: { zh: "预设颜色", en: "Presets" },
      description: {
        zh: "通过 presets 传入多组推荐色板，激活色块会自动显示高对比度勾选标记。",
        en: "Provide grouped preset swatches via presets. The active swatch automatically renders a contrast-safe checkmark.",
      },
      code: `import { ColorPicker, type ColorPreset } from "sui";

const presets: ColorPreset[] = [
  {
    label: "Recommended",
    colors: [
      "#1677ff",
      "#52c41a",
      "#faad14",
      "#ff4d4f",
      "#722ed1",
      "#13c2c2",
      "#eb2f96",
      "#fa8c16",
      "#2f54eb",
      "#a0d911",
    ],
  },
  {
    label: "Neutrals",
    colors: ["#000000", "#262626", "#595959", "#8c8c8c", "#bfbfbf", "#d9d9d9", "#f0f0f0", "#ffffff"],
  },
];

export default function App() {
  return <ColorPicker defaultValue="#1677ff" presets={presets} showText />;
}`,
      render: () => <ColorPicker defaultValue="#1677ff" presets={colorPresets} showText />,
    },
    {
      id: "trigger-disabled",
      title: { zh: "触发方式与禁用态", en: "Trigger & Disabled" },
      description: {
        zh: "通过 trigger 控制打开方式（click 或 hover），通过 disabled 禁用颜色选择。",
        en: "Switch trigger mode between click and hover, or disable interaction with disabled.",
      },
      code: `import { ColorPicker, Flex } from "sui";

export default function App() {
  return (
    <Flex gap="middle" align="center" wrap>
      <ColorPicker trigger="click" defaultValue="#1677ff" showText={() => "Click trigger"} />
      <ColorPicker trigger="hover" defaultValue="#52c41a" showText={() => "Hover trigger"} />
      <ColorPicker disabled defaultValue="#8c8c8c" showText={() => "Disabled"} />
    </Flex>
  );
}`,
      render: () => (
        <Flex gap="middle" align="center" wrap>
          <ColorPicker
            trigger="click"
            defaultValue="#1677ff"
            showText={() => t("点击触发", "Click trigger")}
          />
          <ColorPicker
            trigger="hover"
            defaultValue="#52c41a"
            showText={() => t("悬停触发", "Hover trigger")}
          />
          <ColorPicker disabled defaultValue="#8c8c8c" showText={() => t("已禁用", "Disabled")} />
        </Flex>
      ),
    },
  ],
  props: [
    {
      name: "value",
      description: {
        zh: "颜色值（受控），支持 CSS 字符串或 SuiColor 实例",
        en: "Controlled color string or SuiColor instance",
      },
      type: "string | SuiColor",
    },
    {
      name: "defaultValue",
      description: { zh: "颜色默认值", en: "Initial color value" },
      type: "string | SuiColor",
      default: '"#1677ff"',
    },
    {
      name: "format",
      description: { zh: "受控颜色格式", en: "Controlled color format" },
      type: '"hex" | "rgb" | "hsb"',
    },
    {
      name: "defaultFormat",
      description: { zh: "默认颜色格式", en: "Initial color format" },
      type: '"hex" | "rgb" | "hsb"',
      default: '"hex"',
    },
    {
      name: "size",
      description: { zh: "触发器尺寸", en: "Trigger button size" },
      type: '"small" | "middle" | "large"',
      default: '"middle"',
    },
    {
      name: "disabled",
      description: { zh: "禁用颜色选择器", en: "Disable the picker" },
      type: "boolean",
      default: "false",
    },
    {
      name: "disabledAlpha",
      description: { zh: "禁用透明度调整", en: "Disable opacity slider and alpha input" },
      type: "boolean",
      default: "false",
    },
    {
      name: "allowClear",
      description: {
        zh: "允许清除颜色为透明态",
        en: "Show clear-to-transparent action in panel header",
      },
      type: "boolean",
      default: "false",
    },
    {
      name: "showText",
      description: {
        zh: "显示颜色文本；支持传入自定义渲染函数",
        en: "Show color text beside the swatch, or customize via render function",
      },
      type: "boolean | ((color: SuiColor) => JSX.Element)",
      default: "false",
    },
    {
      name: "presets",
      description: { zh: "预设颜色分组列表", en: "Grouped preset color palettes" },
      type: "ColorPreset[]",
    },
    {
      name: "trigger",
      description: { zh: "触发打开面板的方式", en: "Popup trigger interaction" },
      type: '"hover" | "click" | "focus" | "contextMenu"',
      default: '"click"',
    },
    {
      name: "placement",
      description: { zh: "面板弹出位置", en: "Popup placement" },
      type: "PopupPlacement",
      default: '"bottomLeft"',
    },
    {
      name: "arrow",
      description: { zh: "是否显示弹出箭头", en: "Show popup arrow" },
      type: "boolean",
    },
    {
      name: "open",
      description: { zh: "受控面板显隐状态", en: "Controlled popup open state" },
      type: "boolean",
    },
    {
      name: "defaultOpen",
      description: { zh: "默认是否展开面板", en: "Initial popup open state" },
      type: "boolean",
      default: "false",
    },
    {
      name: "panelRender",
      description: {
        zh: "自定义包裹或改造面板内容",
        en: "Custom wrapper/renderer for the panel content",
      },
      type: "(panel: JSX.Element) => JSX.Element",
    },
    {
      name: "onChange",
      description: {
        zh: "颜色变化时的回调（拖拽过程中实时触发）",
        en: "Fires continuously as the color changes",
      },
      type: "(color: SuiColor, css: string) => void",
    },
    {
      name: "onChangeComplete",
      description: {
        zh: "颜色选择完成时的回调（抬起指针/输入完毕/点选预设）",
        en: "Fires when a color selection finishes",
      },
      type: "(color: SuiColor) => void",
    },
    {
      name: "onFormatChange",
      description: { zh: "颜色格式切换时的回调", en: "Callback invoked when format switches" },
      type: "(format: ColorFormat) => void",
    },
    {
      name: "onOpenChange",
      description: {
        zh: "面板展开/关闭时的回调",
        en: "Callback invoked when popup opens or closes",
      },
      type: "(open: boolean) => void",
    },
    {
      name: "onClear",
      description: {
        zh: "点击清除按钮时的回调",
        en: "Callback invoked when cleared to transparent",
      },
      type: "() => void",
    },
    {
      name: "prefixCls",
      description: { zh: "自定义类名前缀", en: "Custom class name prefix" },
      type: "string",
    },
    {
      name: "id",
      description: { zh: "触发器按钮 id", en: "HTML id passed to the trigger button" },
      type: "string",
    },
    {
      name: "classes",
      description: { zh: "语义化插槽类名映射", en: "Semantic slot class name overrides" },
      type: "Partial<Record<ColorPickerSlots, string>>",
    },
    {
      name: "styles",
      description: { zh: "语义化插槽样式映射", en: "Semantic slot inline style overrides" },
      type: "Partial<Record<ColorPickerSlots, JSX.CSSProperties>>",
    },
  ],
  extraTables: [
    {
      id: "color-preset",
      title: { zh: "ColorPreset", en: "ColorPreset" },
      description: {
        zh: "预设颜色分组对象结构。",
        en: "Grouped preset palette configuration.",
      },
      props: [
        {
          name: "label",
          description: { zh: "分组标题", en: "Group title label" },
          type: "JSX.Element",
        },
        {
          name: "colors",
          description: { zh: "CSS 颜色字符串数组", en: "Array of CSS color strings" },
          type: "string[]",
        },
      ],
    },
  ],
  semanticSlots: [
    {
      slot: "root",
      description: { zh: "Popup 外层包裹容器", en: "Outer popup wrapper element" },
    },
    {
      slot: "trigger",
      description: { zh: "颜色块触发按钮元素", en: "Color swatch trigger button" },
    },
    {
      slot: "popup",
      description: { zh: "拾色面板浮层容器", en: "Dropdown color panel overlay container" },
    },
  ],
  designTokens: [
    {
      name: "--s-control-height",
      description: { zh: "默认触发器高度", en: "Default trigger height" },
      type: "size",
      default: "32px",
    },
    {
      name: "--s-control-height-sm",
      description: { zh: "小号触发器高度", en: "Small trigger height" },
      type: "size",
      default: "24px",
    },
    {
      name: "--s-control-height-lg",
      description: { zh: "大号触发器高度", en: "Large trigger height" },
      type: "size",
      default: "40px",
    },
    {
      name: "--s-color-bg-elevated",
      description: { zh: "拾色面板背景色", en: "Picker panel background" },
      type: "color",
      default: "#ffffff / #1f1f1f",
    },
    {
      name: "--s-color-checkerboard",
      description: { zh: "透明棋盘格底纹色", en: "Alpha checkerboard pattern color" },
      type: "color",
      default: "rgba(0,0,0,0.06) / rgba(255,255,255,0.14)",
    },
    {
      name: "--s-font-mono",
      description: { zh: "色值文本等宽字体", en: "Monospace font for color value text" },
      type: "font",
      default: "SFMono-Regular, Consolas...",
    },
    {
      name: "--s-shadow-secondary",
      description: { zh: "面板阴影", en: "Panel elevation shadow" },
      type: "shadow",
      default: "0 6px 16px rgba(0,0,0,0.08)...",
    },
  ],
  faq: [
    {
      question: {
        zh: "onChange 和 onChangeComplete 有什么区别？",
        en: "What is the difference between onChange and onChangeComplete?",
      },
      answer: {
        zh: "拖拽饱和度板或滑块时 onChange 会高频连续触发，适合实时预览；onChangeComplete 仅在松开鼠标、输入有效色值或点选预设时触发一次，适合写入数据库或撤销栈。",
        en: "onChange fires continuously while dragging sliders for live preview, whereas onChangeComplete fires once when dragging ends, a valid input is committed, or a preset is clicked.",
      },
    },
  ],
};
