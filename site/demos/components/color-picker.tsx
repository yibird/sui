import { createSignal } from "solid-js";
import {
  Button,
  ColorPicker,
  Divider,
  Flex,
  Space,
  Typography,
  type ColorFormat,
  type ColorPreset,
  type SuiColor,
} from "@s-design/sui";
import { t } from "../../state";
import type { ComponentDoc } from "../types";

const GRADIENT_PRESET_PAIRS: Array<[string, string]> = [
  ["rgb(42, 188, 191)", "rgb(56, 54, 221)"],
  ["rgb(34, 73, 254)", "rgb(199, 74, 168)"],
  ["rgb(255, 111, 4)", "rgb(243, 48, 171)"],
  ["rgb(244, 170, 6)", "rgb(229, 70, 49)"],
];

const linearGradientPresets: ColorPreset[] = [
  {
    label: "Linear",
    colors: GRADIENT_PRESET_PAIRS.map((pair) => [
      { color: pair[0], percent: 0 },
      { color: pair[1], percent: 100 },
    ]),
    defaultOpen: true,
  },
];

export const colorPickerDoc: ComponentDoc = {
  name: "ColorPicker",
  slug: "color-picker",
  category: "data-entry",
  importName: "ColorPicker",
  title: { zh: "颜色选择器", en: "ColorPicker" },
  description: {
    zh: "用于选择颜色的组件，支持单色与渐变模式、HEX/RGB/HSB 格式切换与 valueFormat 输出、透明度调节、清空、预设色板、自定义触发器与自定义面板。",
    en: "A control for picking colors, supporting single and gradient modes, HEX/RGB/HSB format switching and valueFormat output, alpha channel, clear, collapsible presets, custom triggers, and custom panels.",
  },
  whenToUse: {
    zh: ["当用户需要自定义主题色、图表色板、标签或背景色时使用。"],
    en: ["When users need to customize theme colors, chart palettes, tags, or background fills."],
  },
  howToUse: {
    description: {
      zh: '直接使用 <ColorPicker defaultValue="#1677ff" /> 即可渲染色块触发器。',
      en: 'Render <ColorPicker defaultValue="#1677ff" /> for a swatch trigger and popup panel.',
    },
    code: `import { ColorPicker } from "@s-design/sui";

export default function App() {
  return <ColorPicker defaultValue="#1677ff" />;
}`,
  },
  demos: [
    {
      id: "basic",
      title: { zh: "基本使用", en: "Basic Usage" },
      description: { zh: "最简单的使用方法。", en: "Basic usage." },
      code: `import { ColorPicker } from "@s-design/sui";

export default function App() {
  return <ColorPicker defaultValue="#1677ff" />;
}`,
      render: () => <ColorPicker defaultValue="#1677ff" />,
    },
    {
      id: "size",
      title: { zh: "触发器尺寸大小", en: "Trigger size" },
      description: {
        zh: "支持 small、medium、large 三种尺寸。",
        en: "Supports small, medium, and large trigger sizes.",
      },
      code: `import { ColorPicker, Space } from "@s-design/sui";

export default function App() {
  return (
    <Space align="center">
      <ColorPicker defaultValue="#1677ff" size="small" />
      <ColorPicker defaultValue="#1677ff" size="medium" />
      <ColorPicker defaultValue="#1677ff" size="large" />
    </Space>
  );
}`,
      render: () => (
        <Space align="center">
          <ColorPicker defaultValue="#1677ff" size="small" />
          <ColorPicker defaultValue="#1677ff" size="medium" />
          <ColorPicker defaultValue="#1677ff" size="large" />
        </Space>
      ),
    },
    {
      id: "controlled",
      title: { zh: "受控模式", en: "Controlled mode" },
      description: {
        zh: "通过 value 与 onChange 控制颜色值。",
        en: "Control the color value with value and onChange.",
      },
      code: `import { createSignal } from "solid-js";
import { ColorPicker, Space, Typography } from "@s-design/sui";

export default function App() {
  const [color, setColor] = createSignal("#1677ff");
  return (
    <Space align="center">
      <ColorPicker value={color()} onChange={(_, css) => setColor(css)} />
      <Typography.Text>{color()}</Typography.Text>
    </Space>
  );
}`,
      render: () => {
        const [color, setColor] = createSignal("#1677ff");
        return (
          <Space align="center">
            <ColorPicker value={color()} onChange={(_, css) => setColor(css)} />
            <Typography.Text>{color()}</Typography.Text>
          </Space>
        );
      },
    },
    {
      id: "line-gradient",
      title: { zh: "渐变色", en: "Line Gradient" },
      description: {
        zh: '设置 mode="gradient" 或 ["single", "gradient"] 支持渐变色选择。',
        en: 'Set mode to "gradient" or ["single", "gradient"] for gradient selection.',
      },
      code: `import { ColorPicker, Space } from "@s-design/sui";

const DEFAULT_COLOR = [
  { color: "rgb(16, 142, 233)", percent: 0 },
  { color: "rgb(135, 208, 104)", percent: 100 },
];

export default function App() {
  return (
    <Space>
      <ColorPicker defaultValue={DEFAULT_COLOR} mode={["single", "gradient"]} showText />
      <ColorPicker defaultValue={DEFAULT_COLOR} mode="gradient" />
    </Space>
  );
}`,
      render: () => {
        const grad = [
          { color: "rgb(16, 142, 233)", percent: 0 },
          { color: "rgb(135, 208, 104)", percent: 100 },
        ];
        return (
          <Space wrap>
            <ColorPicker defaultValue={grad} mode={["single", "gradient"]} showText />
            <ColorPicker defaultValue={grad} mode="gradient" />
          </Space>
        );
      },
    },
    {
      id: "text-render",
      title: { zh: "渲染触发器文本", en: "Rendering Trigger Text" },
      description: {
        zh: "通过 showText 展示默认文本或自定义渲染函数。",
        en: "Display default text or custom renderer via showText.",
      },
      code: `import { ColorPicker, Space } from "@s-design/sui";

export default function App() {
  return (
    <Space>
      <ColorPicker defaultValue="#1677ff" showText />
      <ColorPicker defaultValue="#52c41a" showText={(color) => \`Color: \${color.toHexString()}\`} />
    </Space>
  );
}`,
      render: () => (
        <Space wrap>
          <ColorPicker defaultValue="#1677ff" showText />
          <ColorPicker
            defaultValue="#52c41a"
            showText={(color: SuiColor) => `Color: ${color.toHexString()}`}
          />
        </Space>
      ),
    },
    {
      id: "disabled",
      title: { zh: "禁用", en: "Disable" },
      description: { zh: "禁用颜色选择器。", en: "Disabled state." },
      code: `import { ColorPicker } from "@s-design/sui";

export default function App() {
  return <ColorPicker defaultValue="#1677ff" showText disabled />;
}`,
      render: () => <ColorPicker defaultValue="#1677ff" showText disabled />,
    },
    {
      id: "disabled-alpha",
      title: { zh: "禁用透明度", en: "Disabled Alpha" },
      description: {
        zh: "禁用颜色透明度调节滑块与输入。",
        en: "Disable alpha slider and opacity input.",
      },
      code: `import { ColorPicker } from "@s-design/sui";

export default function App() {
  return <ColorPicker defaultValue="#1677ff" disabledAlpha showText />;
}`,
      render: () => <ColorPicker defaultValue="#1677ff" disabledAlpha showText />,
    },
    {
      id: "allow-clear",
      title: { zh: "清除颜色", en: "Clear Color" },
      description: { zh: "通过 allowClear 允许清除颜色。", en: "Allow clearing color selection." },
      code: `import { ColorPicker } from "@s-design/sui";

export default function App() {
  return <ColorPicker defaultValue="#1677ff" allowClear showText />;
}`,
      render: () => <ColorPicker defaultValue="#1677ff" allowClear showText />,
    },
    {
      id: "trigger",
      title: { zh: "自定义触发器", en: "Custom Trigger" },
      description: {
        zh: "传入 children 作为自定义触发元素。",
        en: "Pass children to use a custom trigger element.",
      },
      code: `import { createSignal } from "solid-js";
import { Button, ColorPicker } from "@s-design/sui";

export default function App() {
  const [color, setColor] = createSignal("#1677ff");
  return (
    <ColorPicker value={color()} onChange={(_, css) => setColor(css)}>
      <Button type="primary" style={{ background: color() }}>{color()}</Button>
    </ColorPicker>
  );
}`,
      render: () => {
        const [color, setColor] = createSignal("#1677ff");
        return (
          <ColorPicker value={color()} onChange={(_, css) => setColor(css)}>
            <Button type="primary" style={{ background: color() }}>
              {color()}
            </Button>
          </ColorPicker>
        );
      },
    },
    {
      id: "trigger-event",
      title: { zh: "自定义触发事件", en: "Custom Trigger Event" },
      description: { zh: '设置 trigger="hover" 悬浮触发。', en: "Use hover trigger mode." },
      code: `import { ColorPicker } from "@s-design/sui";

export default function App() {
  return <ColorPicker defaultValue="#1677ff" trigger="hover" />;
}`,
      render: () => <ColorPicker defaultValue="#1677ff" trigger="hover" />,
    },
    {
      id: "format",
      title: { zh: "颜色编码", en: "Color Format" },
      description: {
        zh: "支持 HEX、RGB、HSB 三种颜色格式。",
        en: "Supports HEX, RGB, and HSB formats.",
      },
      code: `import { createSignal } from "solid-js";
import { ColorPicker, Flex, Typography, type ColorFormat } from "@s-design/sui";

export default function App() {
  const [fmt, setFmt] = createSignal<ColorFormat>("hex");
  return (
    <Flex align="center" gap="small">
      <ColorPicker defaultValue="#1677ff" format={fmt()} onFormatChange={setFmt} showText />
      <Typography.Text type="secondary">Format: {fmt().toUpperCase()}</Typography.Text>
    </Flex>
  );
}`,
      render: () => {
        const [fmt, setFmt] = createSignal<ColorFormat>("hex");
        return (
          <Flex align="center" gap="small">
            <ColorPicker defaultValue="#1677ff" format={fmt()} onFormatChange={setFmt} showText />
            <Typography.Text type="secondary">Format: {fmt().toUpperCase()}</Typography.Text>
          </Flex>
        );
      },
    },
    {
      id: "value-format",
      title: { zh: "值格式化", en: "Value Format" },
      description: {
        zh: "通过 valueFormat 固定 onChange 输出的颜色字符串格式。",
        en: "Fix the output format emitted by onChange via valueFormat.",
      },
      code: `import { createSignal } from "solid-js";
import { ColorPicker, Flex, Typography } from "@s-design/sui";

export default function App() {
  const [val, setVal] = createSignal("rgb(22, 119, 255)");
  return (
    <Flex align="center" gap="small">
      <ColorPicker defaultValue="#1677ff" valueFormat="rgb" onChange={(_, css) => setVal(css)} />
      <Typography.Text>{val()}</Typography.Text>
    </Flex>
  );
}`,
      render: () => {
        const [val, setVal] = createSignal("rgb(22, 119, 255)");
        return (
          <Flex align="center" gap="small">
            <ColorPicker
              defaultValue="#1677ff"
              valueFormat="rgb"
              onChange={(_, css) => setVal(css)}
            />
            <Typography.Text>{val()}</Typography.Text>
          </Flex>
        );
      },
    },
    {
      id: "presets",
      title: { zh: "预设颜色", en: "Preset Colors" },
      description: {
        zh: "通过 presets 设置可折叠的预设色板。",
        en: "Configure collapsible preset swatch groups via presets.",
      },
      code: `import { ColorPicker } from "@s-design/sui";

export default function App() {
  return (
    <ColorPicker
      defaultValue="#1677ff"
      presets={[
        { label: "Recommended", colors: ["#1677ff", "#52c41a", "#faad14", "#ff4d4f"], defaultOpen: true },
        { label: "Recent", colors: ["#722ed1", "#13c2c2"], defaultOpen: false },
      ]}
    />
  );
}`,
      render: () => (
        <ColorPicker
          defaultValue="#1677ff"
          presets={[
            {
              label: t("推荐色彩", "Recommended"),
              colors: ["#1677ff", "#52c41a", "#faad14", "#ff4d4f", "#722ed1", "#13c2c2"],
              defaultOpen: true,
            },
            {
              label: t("最近使用", "Recent"),
              colors: ["#eb2f96", "#2f54eb", "#595959"],
              defaultOpen: false,
            },
          ]}
        />
      ),
    },
    {
      id: "panel-render",
      title: { zh: "自定义面板", en: "Custom Render Panel" },
      description: {
        zh: "使用 panelRender 自定义渲染弹层面板结构。",
        en: "Customize popup panel layout using panelRender.",
      },
      code: `import { ColorPicker, Divider, Typography } from "@s-design/sui";

export default function App() {
  return (
    <ColorPicker
      defaultValue="#1677ff"
      panelRender={(panel) => (
        <div>
          <Typography.Text strong style={{ display: "block", padding: "8px 12px 0" }}>
            Custom Picker
          </Typography.Text>
          <Divider style={{ margin: "6px 0 0" }} />
          {panel}
        </div>
      )}
    />
  );
}`,
      render: () => (
        <ColorPicker
          defaultValue="#1677ff"
          panelRender={(panel) => (
            <div style={{ background: "var(--s-color-bg-elevated)", "border-radius": "8px" }}>
              <Typography.Text strong style={{ display: "block", padding: "8px 12px 0" }}>
                {t("自定义面板头部", "Custom Panel Header")}
              </Typography.Text>
              <Divider style={{ margin: "6px 0 0" }} />
              {panel}
            </div>
          )}
        />
      ),
    },
    {
      id: "style-class",
      title: { zh: "自定义语义结构的样式和类", en: "Custom semantic dom styling" },
      description: {
        zh: "通过 classes 和 styles 自定义语义化结构。",
        en: "Customize semantic DOM slots using objects or functions.",
      },
      code: `import { ColorPicker, Space } from "@s-design/sui";

export default function App() {
  return (
    <Space>
      <ColorPicker
        defaultValue="#1677ff"
        styles={{ trigger: { "border-color": "#1677ff", "border-width": "2px" } }}
      />
      <ColorPicker
        defaultValue="#722ed1"
        showText
        styles={({ props }) =>
          props.showText ? { description: { color: "#722ed1", "font-weight": "600" } } : {}
        }
      />
    </Space>
  );
}`,
      render: () => (
        <Space>
          <ColorPicker
            defaultValue="#1677ff"
            styles={{ trigger: { "border-color": "#1677ff", "border-width": "2px" } }}
          />
          <ColorPicker
            defaultValue="#722ed1"
            showText
            styles={({ props }) =>
              props.showText ? { description: { color: "#722ed1", "font-weight": "600" } } : {}
            }
          />
        </Space>
      ),
    },
    {
      id: "presets-line-gradient",
      title: { zh: "预设渐变色", en: "Presets Linear Gradient" },
      description: {
        zh: "设置颜色选择器的预设渐变色。",
        en: "Set the presets gradient color of the color picker.",
      },
      code: `import { ColorPicker, type ColorPreset } from "@s-design/sui";

const PRESET_COLORS: Array<[string, string]> = [
  ["rgb(42, 188, 191)", "rgb(56, 54, 221)"],
  ["rgb(34, 73, 254)", "rgb(199, 74, 168)"],
  ["rgb(255, 111, 4)", "rgb(243, 48, 171)"],
  ["rgb(244, 170, 6)", "rgb(229, 70, 49)"],
];

const presets: ColorPreset[] = [
  {
    label: "Linear",
    colors: PRESET_COLORS.map((colors) => [
      { color: colors[0], percent: 0 },
      { color: colors[1], percent: 100 },
    ]),
    defaultOpen: true,
  },
];

export default function App() {
  return <ColorPicker mode={["single", "gradient"]} presets={presets} />;
}`,
      render: () => <ColorPicker mode={["single", "gradient"]} presets={linearGradientPresets} />,
    },
  ],
  props: [
    {
      name: "allowClear",
      description: { zh: "允许清除选择的颜色", en: "Allow clearing color" },
      type: "boolean",
      default: "false",
    },
    {
      name: "arrow",
      description: { zh: "弹出箭头", en: "Popup arrow" },
      type: "boolean | { pointAtCenter?: boolean }",
      default: "true",
    },
    {
      name: "classes",
      description: { zh: "语义化类名（支持对象/函数）", en: "Semantic class names" },
      type: "Resolvable<ColorPickerSemanticClasses>",
      default: "-",
    },
    {
      name: "defaultFormat",
      description: { zh: "默认颜色格式", en: "Default color format" },
      type: '"hex" | "rgb" | "hsb"',
      default: '"hex"',
    },
    {
      name: "destroyOnHidden",
      description: { zh: "关闭后销毁弹层", en: "Destroy popup when hidden" },
      type: "boolean",
      default: "false",
    },
    {
      name: "disabled",
      description: { zh: "是否禁用", en: "Disabled" },
      type: "boolean",
      default: "false",
    },
    {
      name: "disabledAlpha",
      description: { zh: "禁用透明度", en: "Disable alpha" },
      type: "boolean",
      default: "false",
    },
    {
      name: "disabledFormat",
      description: { zh: "禁用格式选择", en: "Disable format selector" },
      type: "boolean",
      default: "false",
    },
    {
      name: "format",
      description: { zh: "受控颜色格式", en: "Controlled format" },
      type: '"hex" | "rgb" | "hsb"',
      default: "-",
    },
    {
      name: "mode",
      description: { zh: "单色/渐变模式", en: "Single or gradient mode" },
      type: '"single" | "gradient" | Array<"single" | "gradient">',
      default: '"single"',
    },
    {
      name: "panelRender",
      description: { zh: "自定义面板渲染", en: "Custom panel renderer" },
      type: "(panel, extra) => JSX.Element",
      default: "-",
    },
    {
      name: "presets",
      description: { zh: "预设颜色组", en: "Preset swatch groups" },
      type: "ColorPreset[]",
      default: "-",
    },
    {
      name: "showText",
      description: { zh: "显示颜色文本", en: "Display color text" },
      type: "boolean | ((color) => JSX.Element)",
      default: "false",
    },
    {
      name: "size",
      description: { zh: "尺寸", en: "Size" },
      type: '"small" | "medium" | "large"',
      default: '"medium"',
    },
    {
      name: "styles",
      description: { zh: "语义化样式（支持对象/函数）", en: "Semantic styles" },
      type: "Resolvable<ColorPickerSemanticStyles>",
      default: "-",
    },
    {
      name: "trigger",
      description: { zh: "触发方式", en: "Trigger mode" },
      type: '"click" | "hover"',
      default: '"click"',
    },
    {
      name: "value",
      description: { zh: "颜色值", en: "Color value" },
      type: "string | SuiColor | GradientStop[] | null",
      default: "-",
    },
    {
      name: "valueFormat",
      description: { zh: "输出字符串格式", en: "Output string format" },
      type: '"hex" | "rgb" | "hsb"',
      default: "-",
    },
  ],
  semanticSlots: [
    { slot: "root", description: { zh: "根容器", en: "Root wrapper" } },
    { slot: "trigger", description: { zh: "触发器按钮", en: "Trigger element" } },
    { slot: "description", description: { zh: "触发器文本", en: "Trigger text description" } },
    { slot: "body", description: { zh: "面板主体", en: "Panel body" } },
    { slot: "content", description: { zh: "滑块区域", en: "Sliders content area" } },
    { slot: "popup.root", description: { zh: "弹层根容器", en: "Popup root" } },
    { slot: "popup.container", description: { zh: "弹层内容容器", en: "Popup panel container" } },
  ],
  designTokens: [
    {
      name: "--s-primary",
      description: { zh: "激活态边框色", en: "Active trigger border color" },
      type: "color",
      default: "#1677ff",
    },
    {
      name: "--s-color-bg-elevated",
      description: { zh: "面板背景色", en: "Panel background" },
      type: "color",
      default: "#ffffff",
    },
  ],
  faq: [
    {
      question: {
        zh: "如何固定回调输出的颜色格式？",
        en: "How to enforce a fixed output string format?",
      },
      answer: {
        zh: '设置 valueFormat="rgb"（或 "hex" / "hsb"），onChange 第二个参数 css 将始终按该格式输出。',
        en: 'Set valueFormat to "hex", "rgb", or "hsb" so the emitted CSS string always uses that format.',
      },
    },
  ],
};
