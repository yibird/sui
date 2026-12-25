import { createSignal } from "solid-js";
import {
  Col,
  Flex,
  InputNumber,
  Row,
  Slider,
  Space,
  Switch,
  Typography,
  type SliderMarks,
} from "@sui";
import { t } from "../../state";
import type { ComponentDoc } from "../types";

export const sliderDoc: ComponentDoc = {
  name: "Slider",
  slug: "slider",
  category: "data-entry",
  importName: "Slider",
  title: { zh: "滑动输入条", en: "Slider" },
  description: {
    zh: "滑动型输入器，展示当前值和可选范围，支持单值、双滑块范围、刻度标记与键盘调节。",
    en: "A slider control for picking a numeric value or range along a continuous or stepped track.",
  },
  whenToUse: {
    zh: [
      "当用户需要在数值区间内进行连续或分段调节（如音量、亮度、价格区间）时使用。",
      "支持双滑块 range 模式同时选择上下限，也支持配合 InputNumber 精确输入。",
      "通过 marks 与 step={null} 可将选择限制在预设的关键刻度上。",
    ],
    en: [
      "Use when users adjust a numeric value or range within defined bounds (volume, brightness, price filter).",
      "Enable range mode for selecting minimum and maximum bounds, or pair with InputNumber for exact entry.",
      "Combine marks with step={null} to snap exclusively to predefined milestones.",
    ],
  },
  howToUse: {
    description: {
      zh: "导入 Slider，单滑块使用数字值，开启 range 后使用 [min, max] 元组。",
      en: "Import Slider. Pass a number for single mode or a [start, end] tuple when range is enabled.",
    },
    code: `import { Slider } from "sui";

export default function App() {
  return <Slider defaultValue={30} />;
}`,
  },
  demos: [
    {
      id: "basic-range",
      title: { zh: "基本用法与范围选择", en: "Basic & Range" },
      description: {
        zh: "展示单滑块与开启 range 后的双滑块区间选择，并实时呈现 onChange 与松开鼠标后的 onChangeComplete。",
        en: "Single-value and dual-thumb range sliders reporting both onChange and onChangeComplete events.",
      },
      code: `import { createSignal } from "solid-js";
import { Flex, Slider, Typography } from "sui";

export default function BasicRangeSliderDemo() {
  const [singleVal, setSingleVal] = createSignal(30);
  const [rangeVal, setRangeVal] = createSignal<[number, number]>([20, 60]);
  const [completed, setCompleted] = createSignal("none");

  return (
    <Flex vertical gap="middle">
      <div>
        <Typography.Text type="secondary">
          Single: {singleVal()}
        </Typography.Text>
        <Slider
          value={singleVal()}
          onChange={(v) => {
            if (typeof v === "number") setSingleVal(v);
          }}
          onChangeComplete={(v) => setCompleted(JSON.stringify(v))}
        />
      </div>
      <div>
        <Typography.Text type="secondary">
          Range: [{rangeVal()[0]}, {rangeVal()[1]}]
        </Typography.Text>
        <Slider
          range
          value={rangeVal()}
          onChange={(v) => {
            if (Array.isArray(v)) setRangeVal(v);
          }}
          onChangeComplete={(v) => setCompleted(JSON.stringify(v))}
        />
      </div>
      <Typography.Text type="secondary">
        Last onChangeComplete: {completed()}
      </Typography.Text>
    </Flex>
  );
}`,
      render: () => {
        const [singleVal, setSingleVal] = createSignal(30);
        const [rangeVal, setRangeVal] = createSignal<[number, number]>([20, 60]);
        const [completed, setCompleted] = createSignal<string>(t("暂无", "none"));
        return (
          <Flex vertical gap="middle">
            <div>
              <Typography.Text type="secondary">
                {t("单滑块：", "Single: ")}
                {singleVal()}
              </Typography.Text>
              <Slider
                value={singleVal()}
                onChange={(v) => {
                  if (typeof v === "number") setSingleVal(v);
                }}
                onChangeComplete={(v) => setCompleted(JSON.stringify(v))}
              />
            </div>
            <div>
              <Typography.Text type="secondary">
                {t("区间：", "Range: ")}[{rangeVal()[0]}, {rangeVal()[1]}]
              </Typography.Text>
              <Slider
                range
                value={rangeVal()}
                onChange={(v) => {
                  if (Array.isArray(v)) setRangeVal(v);
                }}
                onChangeComplete={(v) => setCompleted(JSON.stringify(v))}
              />
            </div>
            <Typography.Text type="secondary">
              {t("最近一次 onChangeComplete：", "Last onChangeComplete: ")}
              {completed()}
            </Typography.Text>
          </Flex>
        );
      },
    },
    {
      id: "input-number",
      title: { zh: "带输入框联动", en: "With InputNumber" },
      description: {
        zh: "与 InputNumber 双向同步，同时兼顾拖拽调节与精确输入（包含整数与小数场景）。",
        en: "Synchronize Slider with InputNumber for both tactile dragging and exact integer/decimal entry.",
      },
      code: `import { createSignal } from "solid-js";
import { Col, Flex, InputNumber, Row, Slider } from "sui";

export default function SliderInputNumberDemo() {
  const [intValue, setIntValue] = createSignal(8);
  const [decimalValue, setDecimalValue] = createSignal(0.35);

  return (
    <Flex vertical gap="middle">
      <Row gutter={16} align="middle">
        <Col span={16}>
          <Slider
            min={1}
            max={20}
            value={intValue()}
            onChange={(v) => {
              if (typeof v === "number") setIntValue(v);
            }}
          />
        </Col>
        <Col span={8}>
          <InputNumber
            min={1}
            max={20}
            value={intValue()}
            onChange={(v) => {
              if (typeof v === "number") setIntValue(v);
            }}
            style={{ width: "100%" }}
          />
        </Col>
      </Row>
      <Row gutter={16} align="middle">
        <Col span={16}>
          <Slider
            min={0}
            max={1}
            step={0.01}
            value={decimalValue()}
            onChange={(v) => {
              if (typeof v === "number") setDecimalValue(v);
            }}
          />
        </Col>
        <Col span={8}>
          <InputNumber
            min={0}
            max={1}
            step={0.01}
            value={decimalValue()}
            onChange={(v) => {
              if (typeof v === "number") setDecimalValue(v);
            }}
            style={{ width: "100%" }}
          />
        </Col>
      </Row>
    </Flex>
  );
}`,
      render: () => {
        const [intValue, setIntValue] = createSignal(8);
        const [decimalValue, setDecimalValue] = createSignal(0.35);
        return (
          <Flex vertical gap="middle">
            <Row gutter={16} align="middle">
              <Col span={16}>
                <Slider
                  min={1}
                  max={20}
                  value={intValue()}
                  onChange={(v) => {
                    if (typeof v === "number") setIntValue(v);
                  }}
                />
              </Col>
              <Col span={8}>
                <InputNumber
                  min={1}
                  max={20}
                  value={intValue()}
                  onChange={(v) => {
                    if (typeof v === "number") setIntValue(v);
                  }}
                  style={{ width: "100%" }}
                />
              </Col>
            </Row>
            <Row gutter={16} align="middle">
              <Col span={16}>
                <Slider
                  min={0}
                  max={1}
                  step={0.01}
                  value={decimalValue()}
                  onChange={(v) => {
                    if (typeof v === "number") setDecimalValue(v);
                  }}
                />
              </Col>
              <Col span={8}>
                <InputNumber
                  min={0}
                  max={1}
                  step={0.01}
                  value={decimalValue()}
                  onChange={(v) => {
                    if (typeof v === "number") setDecimalValue(v);
                  }}
                  style={{ width: "100%" }}
                />
              </Col>
            </Row>
          </Flex>
        );
      },
    },
    {
      id: "marks",
      title: { zh: "带刻度标记", en: "Graduated Marks" },
      description: {
        zh: "通过 marks 定义刻度与样式；included={false} 表示孤立点而非连续区间，dots 展示步长圆点，step={null} 仅允许吸附到刻度。",
        en: "Configure labeled marks with custom styles, use included={false} for discrete values, show step dots, or set step={null} to snap exclusively to marks.",
      },
      code: `import { Flex, Slider, Typography, type SliderMarks } from "sui";

const marks: SliderMarks = {
  0: "0°C",
  26: "26°C",
  37: "37°C",
  100: {
    style: { color: "#f50", "font-weight": "600" },
    label: <strong>100°C</strong>,
  },
};

export default function SliderMarksDemo() {
  return (
    <Flex vertical gap="large">
      <div>
        <Typography.Text type="secondary">included=true (default)</Typography.Text>
        <Slider marks={marks} defaultValue={37} />
      </div>
      <div>
        <Typography.Text type="secondary">included=false (discrete)</Typography.Text>
        <Slider marks={marks} included={false} defaultValue={37} />
      </div>
      <div>
        <Typography.Text type="secondary">marks + step=null (snap to marks only)</Typography.Text>
        <Slider marks={marks} step={null} defaultValue={26} />
      </div>
      <div>
        <Typography.Text type="secondary">dots + step=10</Typography.Text>
        <Slider dots step={10} defaultValue={40} />
      </div>
    </Flex>
  );
}`,
      render: () => {
        const marks: SliderMarks = {
          0: "0°C",
          26: "26°C",
          37: "37°C",
          100: {
            style: { color: "#f50", "font-weight": "600" },
            label: <strong>100°C</strong>,
          },
        };
        return (
          <Flex vertical gap="large">
            <div>
              <Typography.Text type="secondary">
                {t("included=true（默认连续区间）", "included=true (default)")}
              </Typography.Text>
              <Slider marks={marks} defaultValue={37} />
            </div>
            <div>
              <Typography.Text type="secondary">
                {t("included=false（独立值点）", "included=false (discrete)")}
              </Typography.Text>
              <Slider marks={marks} included={false} defaultValue={37} />
            </div>
            <div>
              <Typography.Text type="secondary">
                {t("step={null}（仅吸附至刻度）", "step={null} (snap to marks only)")}
              </Typography.Text>
              <Slider marks={marks} step={null} defaultValue={26} />
            </div>
            <div>
              <Typography.Text type="secondary">
                {t("dots + step=10（显示步长圆点）", "dots + step=10")}
              </Typography.Text>
              <Slider dots step={10} defaultValue={40} />
            </div>
          </Flex>
        );
      },
    },
    {
      id: "step-min-max",
      title: { zh: "自定义步长与范围", en: "Custom Step / Min / Max" },
      description: {
        zh: "自由设定 min、max 与 step，支持整数步长和浮点小数步长。",
        en: "Customize min, max, and step bounds for both integer and fractional increments.",
      },
      code: `import { createSignal } from "solid-js";
import { Flex, Slider, Typography } from "sui";

export default function SliderStepDemo() {
  const [batch, setBatch] = createSignal(25);
  const [zoom, setZoom] = createSignal(1.25);

  return (
    <Flex vertical gap="middle">
      <div>
        <Typography.Text type="secondary">
          Batch size (min=10, max=50, step=5): {batch()}
        </Typography.Text>
        <Slider
          min={10}
          max={50}
          step={5}
          value={batch()}
          onChange={(v) => {
            if (typeof v === "number") setBatch(v);
          }}
        />
      </div>
      <div>
        <Typography.Text type="secondary">
          Zoom scale (min=0.5, max=2, step=0.25): {zoom()}x
        </Typography.Text>
        <Slider
          min={0.5}
          max={2}
          step={0.25}
          value={zoom()}
          onChange={(v) => {
            if (typeof v === "number") setZoom(v);
          }}
        />
      </div>
    </Flex>
  );
}`,
      render: () => {
        const [batch, setBatch] = createSignal(25);
        const [zoom, setZoom] = createSignal(1.25);
        return (
          <Flex vertical gap="middle">
            <div>
              <Typography.Text type="secondary">
                {t(
                  "批处理大小（min=10, max=50, step=5）：",
                  "Batch size (min=10, max=50, step=5): "
                )}
                {batch()}
              </Typography.Text>
              <Slider
                min={10}
                max={50}
                step={5}
                value={batch()}
                onChange={(v) => {
                  if (typeof v === "number") setBatch(v);
                }}
              />
            </div>
            <div>
              <Typography.Text type="secondary">
                {t(
                  "缩放倍率（min=0.5, max=2, step=0.25）：",
                  "Zoom scale (min=0.5, max=2, step=0.25): "
                )}
                {zoom()}x
              </Typography.Text>
              <Slider
                min={0.5}
                max={2}
                step={0.25}
                value={zoom()}
                onChange={(v) => {
                  if (typeof v === "number") setZoom(v);
                }}
              />
            </div>
          </Flex>
        );
      },
    },
    {
      id: "vertical",
      title: { zh: "垂直方向", en: "Vertical" },
      description: {
        zh: "设置 vertical 即可渲染垂直方向的滑动条，需为父容器指定明确高度。",
        en: "Set vertical to orient sliders vertically inside a container with an explicit height.",
      },
      code: `import { Flex, Slider, type SliderMarks } from "sui";

const marks: SliderMarks = {
  0: "0°C",
  26: "26°C",
  37: "37°C",
  100: {
    style: { color: "#f50" },
    label: <strong>100°C</strong>,
  },
};

export default function VerticalSliderDemo() {
  return (
    <Flex gap={48} style={{ height: "220px", "padding-inline": "16px" }}>
      <Slider vertical defaultValue={30} />
      <Slider vertical range step={10} defaultValue={[20, 60]} />
      <Slider vertical range marks={marks} defaultValue={[26, 37]} />
    </Flex>
  );
}`,
      render: () => {
        const marks: SliderMarks = {
          0: "0°C",
          26: "26°C",
          37: "37°C",
          100: {
            style: { color: "#f50" },
            label: <strong>100°C</strong>,
          },
        };
        return (
          <Flex gap={48} style={{ height: "220px", "padding-inline": "16px" }}>
            <Slider vertical defaultValue={30} />
            <Slider vertical range step={10} defaultValue={[20, 60]} />
            <Slider vertical range marks={marks} defaultValue={[26, 37]} />
          </Flex>
        );
      },
    },
    {
      id: "tooltip",
      title: { zh: "自定义提示 Tooltip", en: "Tooltip Customization" },
      description: {
        zh: "通过 tooltip 对象配置 formatter（传 null 隐藏）、open（常显控制）和 placement（弹出方向）。",
        en: "Customize the handle Tooltip via formatter (null hides it), open, and placement.",
      },
      code: `import { Flex, Slider, Typography } from "sui";

export default function SliderTooltipDemo() {
  return (
    <Flex vertical gap="large">
      <div>
        <Typography.Text type="secondary">Custom formatter (%)</Typography.Text>
        <Slider
          defaultValue={45}
          tooltip={{ formatter: (value) => \`\${value ?? 0}%\` }}
        />
      </div>
      <div>
        <Typography.Text type="secondary">Hidden tooltip (formatter: null)</Typography.Text>
        <Slider defaultValue={60} tooltip={{ formatter: null }} />
      </div>
      <div>
        <Typography.Text type="secondary">Placement bottom</Typography.Text>
        <Slider
          defaultValue={30}
          tooltip={{
            placement: "bottom",
            formatter: (value) => \`Vol \${value ?? 0}\`,
          }}
        />
      </div>
      <div>
        <Typography.Text type="secondary">Controlled open tooltip</Typography.Text>
        <Slider
          defaultValue={70}
          tooltip={{ open: true, placement: "top", formatter: (value) => \`\${value ?? 0} px\` }}
        />
      </div>
    </Flex>
  );
}`,
      render: () => (
        <Flex vertical gap="large">
          <div>
            <Typography.Text type="secondary">
              {t("自定义格式化（百分比）", "Custom formatter (%)")}
            </Typography.Text>
            <Slider defaultValue={45} tooltip={{ formatter: (value) => `${value ?? 0}%` }} />
          </div>
          <div>
            <Typography.Text type="secondary">
              {t("隐藏提示（formatter: null）", "Hidden tooltip (formatter: null)")}
            </Typography.Text>
            <Slider defaultValue={60} tooltip={{ formatter: null }} />
          </div>
          <div>
            <Typography.Text type="secondary">
              {t("下方弹出（placement: bottom）", "Placement bottom")}
            </Typography.Text>
            <Slider
              defaultValue={30}
              tooltip={{
                placement: "bottom",
                formatter: (value) => `${t("音量", "Vol")} ${value ?? 0}`,
              }}
            />
          </div>
          <div style={{ "padding-top": "12px" }}>
            <Typography.Text type="secondary">
              {t("常显提示（open: true）", "Always-open tooltip (open: true)")}
            </Typography.Text>
            <Slider
              defaultValue={70}
              tooltip={{
                open: true,
                placement: "top",
                formatter: (value) => `${value ?? 0} px`,
              }}
            />
          </div>
        </Flex>
      ),
    },
    {
      id: "reverse-disabled",
      title: { zh: "反向与禁用", en: "Reverse & Disabled" },
      description: {
        zh: "通过 reverse 反转坐标轴方向，或通过 disabled 禁止拖拽与键盘调节。",
        en: "Flip the axis direction with reverse or lock interaction with disabled.",
      },
      code: `import { createSignal } from "solid-js";
import { Flex, Slider, Space, Switch, Typography } from "sui";

export default function SliderReverseDisabledDemo() {
  const [reverse, setReverse] = createSignal(true);
  const [disabled, setDisabled] = createSignal(false);

  return (
    <Flex vertical gap="middle">
      <Slider defaultValue={30} reverse={reverse()} disabled={disabled()} />
      <Slider range defaultValue={[20, 55]} reverse={reverse()} disabled={disabled()} />
      <Space size="large">
        <Flex align="center" gap="small">
          <Switch size="small" checked={reverse()} onChange={setReverse} />
          <Typography.Text>Reverse</Typography.Text>
        </Flex>
        <Flex align="center" gap="small">
          <Switch size="small" checked={disabled()} onChange={setDisabled} />
          <Typography.Text>Disabled</Typography.Text>
        </Flex>
      </Space>
    </Flex>
  );
}`,
      render: () => {
        const [reverse, setReverse] = createSignal(true);
        const [disabled, setDisabled] = createSignal(false);
        return (
          <Flex vertical gap="middle">
            <Slider defaultValue={30} reverse={reverse()} disabled={disabled()} />
            <Slider range defaultValue={[20, 55]} reverse={reverse()} disabled={disabled()} />
            <Space size="large">
              <Flex align="center" gap="small">
                <Switch
                  size="small"
                  checked={reverse()}
                  onChange={setReverse}
                  aria-label={t("反转方向", "Reverse")}
                />
                <Typography.Text>{t("反向", "Reverse")}</Typography.Text>
              </Flex>
              <Flex align="center" gap="small">
                <Switch
                  size="small"
                  checked={disabled()}
                  onChange={setDisabled}
                  aria-label={t("禁用滑块", "Disabled")}
                />
                <Typography.Text>{t("禁用", "Disabled")}</Typography.Text>
              </Flex>
            </Space>
          </Flex>
        );
      },
    },
  ],
  props: [
    {
      name: "defaultValue",
      description: {
        zh: "初始取值；range 开启时为 [number, number]",
        en: "Initial value; tuple when range is true",
      },
      type: "number | [number, number]",
      default: "min / [min, min]",
    },
    {
      name: "disabled",
      description: { zh: "禁用滑块", en: "Disable interaction" },
      type: "boolean",
      default: "false",
    },
    {
      name: "dots",
      description: {
        zh: "是否显示步长圆点（有 marks 时自动显示 marks 圆点）",
        en: "Render dots at step intervals (or at marks when provided)",
      },
      type: "boolean",
      default: "false",
    },
    {
      name: "id",
      description: { zh: "主滑块元素 id", en: "Primary handle id attribute" },
      type: "string",
      default: "-",
    },
    {
      name: "included",
      description: {
        zh: "marks 不为空时，true 为包含关系高亮区间，false 为独立点",
        en: "Highlight track segment when true; hide track when false",
      },
      type: "boolean",
      default: "true",
    },
    {
      name: "keyboard",
      description: {
        zh: "支持方向键、PageUp/PageDown、Home/End 调节",
        en: "Enable keyboard navigation (Arrows, PageUp/Down, Home/End)",
      },
      type: "boolean",
      default: "true",
    },
    {
      name: "marks",
      description: { zh: "刻度标记对象", en: "Tick marks keyed by numeric value" },
      type: "SliderMarks",
      default: "-",
    },
    {
      name: "max",
      description: { zh: "最大值", en: "Maximum value" },
      type: "number",
      default: "100",
    },
    {
      name: "min",
      description: { zh: "最小值", en: "Minimum value" },
      type: "number",
      default: "0",
    },
    {
      name: "prefixCls",
      description: { zh: "自定义样式类前缀", en: "Custom CSS class prefix" },
      type: "string",
      default: '"s-slider"',
    },
    {
      name: "range",
      description: { zh: "双滑块区间模式", en: "Enable dual-thumb range mode" },
      type: "boolean",
      default: "false",
    },
    {
      name: "reverse",
      description: { zh: "反向坐标轴", en: "Reverse coordinate direction" },
      type: "boolean",
      default: "false",
    },
    {
      name: "step",
      description: {
        zh: "步长；设为 null 时仅能选择 marks 中定义的刻度",
        en: "Step increment; null snaps strictly to marks",
      },
      type: "number | null",
      default: "1",
    },
    {
      name: "tooltip",
      description: { zh: "滑块提示 Tooltip 配置对象", en: "Tooltip configuration object" },
      type: '{ open?: boolean; formatter?: null | ((value?: number) => JSX.Element); placement?: "top" | "bottom" | "left" | "right" }',
      default: "-",
    },
    {
      name: "value",
      description: {
        zh: "当前取值（受控）",
        en: "Controlled slider value",
      },
      type: "number | [number, number]",
      default: "-",
    },
    {
      name: "vertical",
      description: { zh: "是否垂直方向", en: "Render vertically" },
      type: "boolean",
      default: "false",
    },
    {
      name: "onChange",
      description: { zh: "值变化时触发", en: "Callback invoked when value changes" },
      type: "(value: number | [number, number]) => void",
      default: "-",
    },
    {
      name: "onChangeComplete",
      description: {
        zh: "拖拽结束、点击刻度或键盘调节完成后触发",
        en: "Callback invoked on drag end, mark click, or key step",
      },
      type: "(value: number | [number, number]) => void",
      default: "-",
    },
    {
      name: "classes",
      description: { zh: "语义化插槽类名映射", en: "Semantic slot class names" },
      type: 'Partial<Record<"root" | "rail" | "track" | "tracks" | "handle", string>>',
      default: "-",
    },
    {
      name: "styles",
      description: { zh: "语义化插槽内联样式映射", en: "Semantic slot inline styles" },
      type: 'Partial<Record<"root" | "rail" | "track" | "tracks" | "handle", JSX.CSSProperties>>',
      default: "-",
    },
    {
      name: "class",
      description: { zh: "根元素自定义类名", en: "Additional class name on root element" },
      type: "string",
      default: "-",
    },
    {
      name: "style",
      description: { zh: "根元素自定义样式", en: "Additional inline style on root element" },
      type: "JSX.CSSProperties",
      default: "-",
    },
  ],
  extraTables: [
    {
      id: "slider-tooltip-config",
      title: { zh: "tooltip 配置", en: "tooltip Config" },
      props: [
        {
          name: "formatter",
          description: {
            zh: "格式化提示内容；设为 null 时隐藏 Tooltip",
            en: "Formats tooltip content; pass null to hide Tooltip",
          },
          type: "null | ((value?: number) => JSX.Element)",
          default: "String(value)",
        },
        {
          name: "open",
          description: {
            zh: "强制控制 Tooltip 显隐；缺省时拖拽过程中自动显示",
            en: "Controlled Tooltip visibility; auto-opens while dragging when omitted",
          },
          type: "boolean",
          default: "-",
        },
        {
          name: "placement",
          description: {
            zh: "Tooltip 弹出位置；垂直模式默认 right，水平模式默认 top",
            en: "Tooltip placement (defaults to right when vertical, top otherwise)",
          },
          type: '"top" | "bottom" | "left" | "right"',
          default: '"top" / "right"',
        },
      ],
    },
    {
      id: "slider-marks-item",
      title: { zh: "SliderMarks 项配置", en: "SliderMarks Entry" },
      description: {
        zh: "marks[value] 可直接传 JSX.Element，或传入包含 style 与 label 的对象。",
        en: "Each entry in marks may be a JSX.Element directly or an object with style and label.",
      },
      props: [
        {
          name: "label",
          description: { zh: "刻度文本或自定义节点", en: "Label content for the mark" },
          type: "JSX.Element",
          default: "-",
        },
        {
          name: "style",
          description: { zh: "刻度文本内联样式", en: "Inline style applied to the mark text" },
          type: "JSX.CSSProperties",
          default: "-",
        },
      ],
    },
  ],
  semanticSlots: [
    {
      slot: "root",
      description: { zh: "滑块根容器（.s-slider）", en: "Outer slider container (.s-slider)" },
    },
    {
      slot: "rail",
      description: {
        zh: "底层背景轨道（.s-slider-rail）",
        en: "Background rail element (.s-slider-rail)",
      },
    },
    {
      slot: "track",
      description: {
        zh: "高亮选中区间轨道（.s-slider-track）",
        en: "Active filled track element (.s-slider-track)",
      },
    },
    {
      slot: "tracks",
      description: {
        zh: "多段轨道插槽（已在 SliderSlots 类型中声明，当前渲染未挂载对应 DOM）",
        en: "Multi-track slot (declared in SliderSlots; not currently bound to a DOM node)",
      },
    },
    {
      slot: "handle",
      description: {
        zh: "可拖拽滑块手柄（.s-slider-handle）",
        en: "Draggable slider handle (.s-slider-handle)",
      },
    },
  ],
  designTokens: [
    {
      name: "--s-primary",
      description: {
        zh: "悬浮/聚焦时的轨道与手柄高亮色",
        en: "Track and handle highlight color on hover/focus",
      },
      type: "color",
      default: "#1677ff / #1668dc",
    },
    {
      name: "--s-primary-border-hover",
      description: { zh: "默认态轨道与手柄边框色", en: "Default track fill and handle ring color" },
      type: "color",
      default: "#69b1ff / #15417e",
    },
    {
      name: "--s-control-outline",
      description: { zh: "手柄聚焦与拖拽光晕色", en: "Handle focus and drag halo color" },
      type: "color",
      default: "rgba(5,145,255,0.1) / rgba(5,145,255,0.18)",
    },
    {
      name: "--s-color-fill-tertiary",
      description: { zh: "底层背景轨道默认色", en: "Default rail background" },
      type: "color",
      default: "rgba(0,0,0,0.04) / rgba(255,255,255,0.08)",
    },
    {
      name: "--s-color-fill-secondary",
      description: { zh: "悬浮态背景轨道色", en: "Hovered rail background" },
      type: "color",
      default: "rgba(0,0,0,0.06) / rgba(255,255,255,0.12)",
    },
    {
      name: "--s-color-text-tertiary",
      description: { zh: "未激活刻度文字色", en: "Inactive mark label color" },
      type: "color",
      default: "rgba(0,0,0,0.45) / rgba(255,255,255,0.45)",
    },
    {
      name: "--s-color-text-disabled",
      description: { zh: "禁用态轨道颜色", en: "Disabled track fill color" },
      type: "color",
      default: "rgba(0,0,0,0.25) / rgba(255,255,255,0.25)",
    },
  ],
  faq: [
    {
      question: {
        zh: "onChange 和 onChangeComplete 有什么区别？",
        en: "When should I use onChange vs onChangeComplete?",
      },
      answer: {
        zh: "拖拽滑块时 onChange 会高频触发以保持受控状态实时更新；onChangeComplete 仅在抬起指针、点击刻度或键盘调整结束时触发，适合发起接口请求。",
        en: "onChange fires continuously during drag for responsive UI updates, while onChangeComplete fires on pointer release, mark click, or keyboard step — ideal for triggering expensive queries.",
      },
    },
    {
      question: {
        zh: "step={null} 的作用是什么？",
        en: "What does step={null} do?",
      },
      answer: {
        zh: "设为 null 后滑块不再按固定步长吸附，而是仅吸附到 marks 对象中声明的刻度值。",
        en: "Setting step to null disables uniform stepping and snaps the handle exclusively to keys defined in marks.",
      },
    },
  ],
};
