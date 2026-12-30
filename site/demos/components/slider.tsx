import { createSignal } from "solid-js";
import {
  Checkbox,
  Col,
  Flex,
  InputNumber,
  Row,
  Slider,
  Space,
  Switch,
  Typography,
  type SliderMarks,
} from "@s-design/sui";
import { t } from "../../state";
import type { ComponentDoc } from "../types";

const sliderTokenMarks: SliderMarks = {
  0: "0°C",
  26: "26°C",
  37: "37°C",
  100: {
    style: { color: "#f50" },
    label: <strong>100°C</strong>,
  },
};

const sliderTokenVerticalStyle = {
  display: "inline-block",
  height: "300px",
  "margin-inline-start": "70px",
};

const sliderIconStyle = (active: boolean) => ({
  "font-size": "18px",
  opacity: active ? 1 : 0.35,
  transition: "opacity 0.2s",
  "user-select": "none" as const,
});

const getSliderGradientColor = (percentage: number) => {
  const startColor = [135, 208, 104];
  const endColor = [255, 204, 199];
  const midColor = startColor.map((start, i) =>
    (start + (endColor[i] - start) * percentage).toFixed(0)
  );
  return `rgb(${midColor.join(",")})`;
};

export const sliderDoc: ComponentDoc = {
  name: "Slider",
  slug: "slider",
  category: "data-entry",
  importName: "Slider",
  title: { zh: "滑动输入条", en: "Slider" },
  description: {
    zh: "滑动型输入器，展示当前值和可选范围，支持单值、双滑块与多点范围、动态增减节点、轨道拖拽、单独禁用手柄、刻度标记与键盘调节。",
    en: "A slider control for picking a numeric value or range along a continuous or stepped track.",
  },
  whenToUse: {
    zh: [
      "当用户需要在数值区间/自定义区间内进行选择时，可为连续或离散值。",
      "支持双滑块与多点 range 模式，支持轨道整体拖拽与动态增减节点。",
      "通过 marks 与 step={null} 可将选择限制在预设的关键刻度上。",
    ],
    en: [
      "Use when users adjust a numeric value or range within defined bounds (volume, brightness, price filter).",
      "Enable range mode for dual or multi-handle selection, draggable tracks, or editable handles.",
      "Combine marks with step={null} to snap exclusively to predefined milestones.",
    ],
  },
  howToUse: {
    description: {
      zh: "导入 Slider，单滑块使用数字值，开启 range 后使用 number[] 数组。",
      en: "Import Slider. Pass a number for single mode or a number[] array when range is enabled.",
    },
    code: `import { Slider } from "@s-design/sui";

export default function App() {
  return <Slider defaultValue={30} />;
}`,
  },
  demos: [
    {
      id: "basic",
      title: { zh: "基本", en: "Basic" },
      description: {
        zh: "基本滑动条。当 range 为 true 时，渲染为双滑块。当 disabled 为 true 时，滑块处于不可用状态。",
        en: "Basic slider. When range is true, render as dual thumb mode. When disabled is true, the slider will not be interactable.",
      },
      code: `import { createSignal } from "solid-js";
import { Flex, Slider, Switch, Typography } from "@s-design/sui";

export default function BasicSliderDemo() {
  const [disabled, setDisabled] = createSignal(false);

  return (
    <Flex vertical gap="middle">
      <Slider defaultValue={30} disabled={disabled()} />
      <Slider range defaultValue={[20, 50]} disabled={disabled()} />
      <Flex align="center" gap="small">
        <Typography.Text>Disabled:</Typography.Text>
        <Switch size="small" checked={disabled()} onChange={setDisabled} />
      </Flex>
    </Flex>
  );
}`,
      render: () => {
        const [disabled, setDisabled] = createSignal(false);
        return (
          <Flex vertical gap="middle">
            <Slider defaultValue={30} disabled={disabled()} />
            <Slider range defaultValue={[20, 50]} disabled={disabled()} />
            <Flex align="center" gap="small">
              <Typography.Text>{t("禁用：", "Disabled:")}</Typography.Text>
              <Switch size="small" checked={disabled()} onChange={setDisabled} />
            </Flex>
          </Flex>
        );
      },
    },
    {
      id: "input-number",
      title: { zh: "带输入框的滑块", en: "Slider with InputNumber" },
      description: {
        zh: "与 InputNumber 组件保持同步，兼顾拖拽调节与精确输入（整数与小数）。",
        en: "Synchronize Slider with InputNumber for both tactile dragging and exact integer/decimal entry.",
      },
      code: `import { createSignal } from "solid-js";
import { Col, Flex, InputNumber, Row, Slider } from "@s-design/sui";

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
      id: "icon-slider",
      title: { zh: "带 icon 的滑块", en: "Slider with icon" },
      description: {
        zh: "滑块左右可以设置图标来表达业务含义。",
        en: "You can add an icon beside the slider to make it meaningful.",
      },
      code: `import { createSignal } from "solid-js";
import { Flex, Slider } from "@s-design/sui";

export default function IconSliderDemo() {
  const [val, setVal] = createSignal(0);
  const mid = 10;

  return (
    <Flex align="center" gap="small">
      <span style={{ color: val() < mid ? "var(--s-color-text)" : "var(--s-color-text-quaternary)" }}>
        Min
      </span>
      <div style={{ flex: 1 }}>
        <Slider
          min={0}
          max={20}
          value={val()}
          onChange={(v) => {
            if (typeof v === "number") setVal(v);
          }}
        />
      </div>
      <span style={{ color: val() >= mid ? "var(--s-color-text)" : "var(--s-color-text-quaternary)" }}>
        Max
      </span>
    </Flex>
  );
}`,
      render: () => {
        const [val, setVal] = createSignal(0);
        const mid = 10;
        const iconStyle = sliderIconStyle;
        return (
          <Flex align="center" gap="small">
            <span style={iconStyle(val() < mid)} aria-label="low">
              🙁
            </span>
            <div style={{ flex: 1 }}>
              <Slider
                min={0}
                max={20}
                value={val()}
                onChange={(v) => {
                  if (typeof v === "number") setVal(v);
                }}
              />
            </div>
            <span style={iconStyle(val() >= mid)} aria-label="high">
              🙂
            </span>
          </Flex>
        );
      },
    },
    {
      id: "tip-formatter",
      title: { zh: "自定义提示", en: "Customize tooltip" },
      description: {
        zh: "使用 tooltip.formatter 可以格式化 Tooltip 的内容，设置 tooltip.formatter 为 null，则隐藏 Tooltip。",
        en: "Use tooltip.formatter to format content of Tooltip. If tooltip.formatter is null, hide it.",
      },
      code: `import { Flex, Slider } from "@s-design/sui";

export default function SliderTipFormatterDemo() {
  return (
    <Flex vertical gap="middle">
      <Slider tooltip={{ formatter: (value) => \`\${value ?? 0}%\` }} defaultValue={45} />
      <Slider tooltip={{ formatter: null }} defaultValue={60} />
    </Flex>
  );
}`,
      render: () => (
        <Flex vertical gap="middle">
          <Slider tooltip={{ formatter: (value) => `${value ?? 0}%` }} defaultValue={45} />
          <Slider tooltip={{ formatter: null }} defaultValue={60} />
        </Flex>
      ),
    },
    {
      id: "event",
      title: { zh: "事件", en: "Event" },
      description: {
        zh: "当 Slider 的值发生改变时，会触发 onChange 事件。在 mouseup 或者 keyup 时，会触发 onChangeComplete 事件。",
        en: "The onChange callback fires as the value changes. The onChangeComplete callback fires on mouseup or keyup.",
      },
      code: `import { createSignal } from "solid-js";
import { Flex, Slider, Typography } from "@s-design/sui";

export default function SliderEventDemo() {
  const [singleVal, setSingleVal] = createSignal(30);
  const [rangeVal, setRangeVal] = createSignal<number[]>([20, 50]);
  const [lastComplete, setLastComplete] = createSignal("none");

  return (
    <Flex vertical gap="middle">
      <Slider
        value={singleVal()}
        onChange={(v) => {
          if (typeof v === "number") setSingleVal(v);
        }}
        onChangeComplete={(v) => setLastComplete(JSON.stringify(v))}
      />
      <Slider
        range
        step={10}
        value={rangeVal()}
        onChange={(v) => {
          if (Array.isArray(v)) setRangeVal(v);
        }}
        onChangeComplete={(v) => setLastComplete(JSON.stringify(v))}
      />
      <Typography.Text type="secondary">
        Last onChangeComplete: {lastComplete()}
      </Typography.Text>
    </Flex>
  );
}`,
      render: () => {
        const [singleVal, setSingleVal] = createSignal(30);
        const [rangeVal, setRangeVal] = createSignal<number[]>([20, 50]);
        const [lastComplete, setLastComplete] = createSignal<string>(t("暂无", "none"));
        return (
          <Flex vertical gap="middle">
            <Slider
              value={singleVal()}
              onChange={(v) => {
                if (typeof v === "number") setSingleVal(v);
              }}
              onChangeComplete={(v) => setLastComplete(JSON.stringify(v))}
            />
            <Slider
              range
              step={10}
              value={rangeVal()}
              onChange={(v) => {
                if (Array.isArray(v)) setRangeVal(v);
              }}
              onChangeComplete={(v) => setLastComplete(JSON.stringify(v))}
            />
            <Typography.Text type="secondary">
              {t("最近一次 onChangeComplete：", "Last onChangeComplete: ")}
              {lastComplete()}
            </Typography.Text>
          </Flex>
        );
      },
    },
    {
      id: "mark",
      title: { zh: "带标签的滑块", en: "Graduated slider" },
      description: {
        zh: "使用 marks 属性标注分段式滑块，使用 included=false 表明不同标记间为并列关系，使用 step=null 只允许吸附至刻度。",
        en: "Use marks to label points, included=false for discrete values, and step=null to snap strictly to marks.",
      },
      code: `import { Flex, Slider, Typography, type SliderMarks } from "@s-design/sui";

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
        <Typography.Text type="secondary">included=true</Typography.Text>
        <Slider marks={marks} defaultValue={37} />
      </div>
      <div>
        <Typography.Text type="secondary">included=false</Typography.Text>
        <Slider marks={marks} included={false} defaultValue={37} />
      </div>
      <div>
        <Typography.Text type="secondary">marks & step=null</Typography.Text>
        <Slider marks={marks} step={null} defaultValue={26} />
      </div>
      <div>
        <Typography.Text type="secondary">dots & step=10</Typography.Text>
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
      id: "vertical",
      title: { zh: "垂直", en: "Vertical" },
      description: {
        zh: "垂直方向的 Slider。",
        en: "The vertical Slider.",
      },
      code: `import { Flex, Slider, type SliderMarks } from "@s-design/sui";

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
    <Flex gap={48} style={{ height: "300px", "padding-inline": "16px" }}>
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
          <Flex gap={48} style={{ height: "300px", "padding-inline": "16px" }}>
            <Slider vertical defaultValue={30} />
            <Slider vertical range step={10} defaultValue={[20, 60]} />
            <Slider vertical range marks={marks} defaultValue={[26, 37]} />
          </Flex>
        );
      },
    },
    {
      id: "show-tooltip",
      title: { zh: "控制 ToolTip 的显示", en: "Control visible of ToolTip" },
      description: {
        zh: "当 tooltip.open 为 true 时，将始终显示 ToolTip；为 false 时始终不显示。",
        en: "When tooltip.open is true, ToolTip always shows; when false, it never shows even while hovering or dragging.",
      },
      code: `import { Flex, Slider } from "@s-design/sui";

export default function ShowTooltipDemo() {
  return (
    <Flex vertical gap="large" style={{ "padding-top": "16px" }}>
      <Slider defaultValue={30} tooltip={{ open: true }} />
      <Slider defaultValue={60} tooltip={{ open: false }} />
    </Flex>
  );
}`,
      render: () => (
        <Flex vertical gap="large" style={{ "padding-top": "16px" }}>
          <Slider defaultValue={30} tooltip={{ open: true }} />
          <Slider defaultValue={60} tooltip={{ open: false }} />
        </Flex>
      ),
    },
    {
      id: "reverse",
      title: { zh: "反向", en: "Reverse" },
      description: {
        zh: "设置 reverse 可以将滑动条置反。",
        en: "Using reverse to render slider reversely.",
      },
      code: `import { createSignal } from "solid-js";
import { Flex, Slider, Space, Switch, Typography } from "@s-design/sui";

export default function SliderReverseDemo() {
  const [reverse, setReverse] = createSignal(true);

  return (
    <Flex vertical gap="middle">
      <Slider defaultValue={30} reverse={reverse()} />
      <Slider range defaultValue={[20, 50]} reverse={reverse()} />
      <Space>
        <Typography.Text>Reversed:</Typography.Text>
        <Switch size="small" checked={reverse()} onChange={setReverse} />
      </Space>
    </Flex>
  );
}`,
      render: () => {
        const [reverse, setReverse] = createSignal(true);
        return (
          <Flex vertical gap="middle">
            <Slider defaultValue={30} reverse={reverse()} />
            <Slider range defaultValue={[20, 50]} reverse={reverse()} />
            <Space>
              <Typography.Text>{t("反向：", "Reversed:")}</Typography.Text>
              <Switch size="small" checked={reverse()} onChange={setReverse} />
            </Space>
          </Flex>
        );
      },
    },
    {
      id: "draggableTrack",
      title: { zh: "范围可拖拽", en: "Draggable track" },
      description: {
        zh: "可以设置 range.draggableTrack，使得范围刻度整体可拖拽。",
        en: "Make range track draggable by setting range.draggableTrack.",
      },
      code: `import { Slider } from "@s-design/sui";

export default function DraggableTrackDemo() {
  return <Slider range={{ draggableTrack: true }} defaultValue={[20, 50]} />;
}`,
      render: () => <Slider range={{ draggableTrack: true }} defaultValue={[20, 50]} />,
    },
    {
      id: "multiple",
      title: { zh: "多点组合", en: "Multiple handles" },
      description: {
        zh: "范围多个点组合，并可通过 styles.tracks 设置整体渐变轨道。",
        en: "Multiple handles combination with gradient styling applied via styles.tracks.",
      },
      code: `import { createSignal } from "solid-js";
import { Slider } from "@s-design/sui";

function getGradientColor(percentage: number) {
  const startColor = [135, 208, 104];
  const endColor = [255, 204, 199];
  const midColor = startColor.map((start, i) => {
    const delta = endColor[i] - start;
    return (start + delta * percentage).toFixed(0);
  });
  return \`rgb(\${midColor.join(",")})\`;
}

export default function MultipleSliderDemo() {
  const [value, setValue] = createSignal<number[]>([0, 10, 20]);

  return (
    <Slider
      range
      value={value()}
      onChange={(v) => {
        if (Array.isArray(v)) setValue(v);
      }}
      styles={{
        track: { background: "transparent" },
        tracks: {
          background: \`linear-gradient(to right, \${getGradientColor(value()[0] / 100)} 0%, \${getGradientColor(value()[value().length - 1] / 100)} 100%)\`,
        },
      }}
    />
  );
}`,
      render: () => {
        const [value, setValue] = createSignal<number[]>([0, 10, 20]);
        const getGradientColor = getSliderGradientColor;
        return (
          <Slider
            range
            value={value()}
            onChange={(v) => {
              if (Array.isArray(v)) setValue(v);
            }}
            styles={{
              track: { background: "transparent" },
              tracks: {
                background: `linear-gradient(to right, ${getGradientColor((value()[0] ?? 0) / 100)} 0%, ${getGradientColor((value()[value().length - 1] ?? 0) / 100)} 100%)`,
              },
            }}
          />
        );
      },
    },
    {
      id: "editable",
      title: { zh: "动态增减节点", en: "Editable nodes" },
      description: {
        zh: "点击轨道添加节点，拖出轨道或按 Delete / Backspace 删除节点。",
        en: "Click rail to add a node, drag out or press Delete / Backspace to remove a node.",
      },
      code: `import { createSignal } from "solid-js";
import { Flex, Slider, Typography } from "@s-design/sui";

export default function EditableSliderDemo() {
  const [value, setValue] = createSignal<number[]>([20, 80]);

  return (
    <Flex vertical gap="small">
      <Slider
        range={{ editable: true, minCount: 1, maxCount: 5 }}
        value={value()}
        onChange={(v) => {
          if (Array.isArray(v)) setValue(v);
        }}
      />
      <Typography.Text type="secondary">
        Nodes: {JSON.stringify(value())}
      </Typography.Text>
    </Flex>
  );
}`,
      render: () => {
        const [value, setValue] = createSignal<number[]>([20, 80]);
        return (
          <Flex vertical gap="small">
            <Slider
              range={{ editable: true, minCount: 1, maxCount: 5 }}
              value={value()}
              onChange={(v) => {
                if (Array.isArray(v)) setValue(v);
              }}
            />
            <Typography.Text type="secondary">
              {t("当前节点：", "Nodes: ")}
              {JSON.stringify(value())}
            </Typography.Text>
          </Flex>
        );
      },
    },
    {
      id: "disabled-handle",
      title: { zh: "单独禁用滑块", en: "Disabled specific handle" },
      description: {
        zh: "在 Range 模式下，disabled 可以传入布尔数组来单独禁用某个滑块。",
        en: "In Range mode, disabled accepts a boolean array to disable specific handles individually.",
      },
      code: `import { createSignal } from "solid-js";
import { Checkbox, Flex, Slider } from "@s-design/sui";

export default function DisabledHandleDemo() {
  const [value, setValue] = createSignal<number[]>([20, 50, 80]);
  const [disabled, setDisabled] = createSignal<boolean[]>([false, false, false]);

  const toggle = (idx: number, checked: boolean) => {
    setDisabled((prev) => prev.map((v, i) => (i === idx ? checked : v)));
  };

  return (
    <Flex vertical gap="middle">
      <Slider
        range={{ draggableTrack: true, minCount: 2, maxCount: 5 }}
        value={value()}
        disabled={disabled()}
        onChange={(v) => {
          if (Array.isArray(v)) setValue(v);
        }}
      />
      <Flex gap="small" align="center">
        <Checkbox checked={disabled()[0]} onChange={(c) => toggle(0, c)}>
          Disabled Handle 1
        </Checkbox>
        <Checkbox checked={disabled()[1]} onChange={(c) => toggle(1, c)}>
          Disabled Handle 2
        </Checkbox>
        <Checkbox checked={disabled()[2]} onChange={(c) => toggle(2, c)}>
          Disabled Handle 3
        </Checkbox>
      </Flex>
    </Flex>
  );
}`,
      render: () => {
        const [value, setValue] = createSignal<number[]>([20, 50, 80]);
        const [disabled, setDisabled] = createSignal<boolean[]>([false, false, false]);
        const toggle = (idx: number, checked: boolean) => {
          setDisabled((prev) => prev.map((v, i) => (i === idx ? checked : v)));
        };
        return (
          <Flex vertical gap="middle">
            <Slider
              range={{ draggableTrack: true, minCount: 2, maxCount: 5 }}
              value={value()}
              disabled={disabled()}
              onChange={(v) => {
                if (Array.isArray(v)) setValue(v);
              }}
            />
            <Flex gap="small" align="center" wrap>
              <Checkbox checked={disabled()[0]} onChange={(e) => toggle(0, e.target.checked)}>
                {t("禁用滑块 1", "Disabled Handle 1")}
              </Checkbox>
              <Checkbox checked={disabled()[1]} onChange={(e) => toggle(1, e.target.checked)}>
                {t("禁用滑块 2", "Disabled Handle 2")}
              </Checkbox>
              <Checkbox checked={disabled()[2]} onChange={(e) => toggle(2, e.target.checked)}>
                {t("禁用滑块 3", "Disabled Handle 3")}
              </Checkbox>
            </Flex>
          </Flex>
        );
      },
    },
    {
      id: "style-class",
      title: { zh: "自定义语义结构的样式和类", en: "Custom semantic dom styling" },
      description: {
        zh: "通过 classes 和 styles 传入对象或函数，自定义 Slider 的语义化结构样式。",
        en: "Customize semantic DOM structures of Slider by passing objects or functions through classes and styles.",
      },
      code: `import { Flex, Slider } from "@s-design/sui";

export default function SliderStyleClassDemo() {
  return (
    <Flex vertical gap="middle">
      <Slider
        defaultValue={30}
        style={{ width: "300px" }}
        styles={{
          track: { "background-image": "linear-gradient(90deg, #91caff, #1677ff)" },
          handle: { "border-color": "#1677ff", "box-shadow": "0 2px 8px #1677ff" },
        }}
      />
      <Slider
        defaultValue={30}
        orientation="vertical"
        reverse
        style={{ height: "200px" }}
        styles={({ props }) =>
          props.orientation === "vertical"
            ? {
                track: { "background-image": "linear-gradient(180deg, #722cc0, #722ed1)" },
                handle: { "border-color": "#722ed1", "box-shadow": "0 2px 8px #722ed1" },
              }
            : {}
        }
      />
    </Flex>
  );
}`,
      render: () => (
        <Flex vertical gap="middle">
          <Slider
            defaultValue={30}
            style={{ width: "300px" }}
            styles={{
              track: { "background-image": "linear-gradient(90deg, #91caff, #1677ff)" },
              handle: { "border-color": "#1677ff", "box-shadow": "0 2px 8px #1677ff" },
            }}
          />
          <Slider
            defaultValue={30}
            orientation="vertical"
            reverse
            style={{ height: "200px" }}
            styles={({ props }) =>
              props.orientation === "vertical"
                ? {
                    track: { "background-image": "linear-gradient(180deg, #722cc0, #722ed1)" },
                    handle: { "border-color": "#722ed1", "box-shadow": "0 2px 8px #722ed1" },
                  }
                : {}
            }
          />
        </Flex>
      ),
    },
    {
      id: "component-token",
      title: { zh: "组件 Token", en: "Component Token" },
      description: {
        zh: "通过 CSS 变量定制滑块轨道、滑块手柄、刻度点与禁用态颜色。",
        en: "Customize Slider rail, track, handle, dot, and disabled colors via CSS custom properties.",
      },
      code: `import { Slider, type SliderMarks } from "@s-design/sui";

const marks: SliderMarks = {
  0: "0°C",
  26: "26°C",
  37: "37°C",
  100: { style: { color: "#f50" }, label: <strong>100°C</strong> },
};

const verticalStyle = {
  display: "inline-block",
  height: "300px",
  "margin-inline-start": "70px",
};

export default function App() {
  return (
    <div
      style={{
        "--s-color-fill-tertiary": "#9f3434",
        "--s-color-fill-secondary": "#8d2424",
        "--s-primary-border-hover": "#b0b0ef",
        "--s-primary": "#c77195",
        "--s-color-border-secondary": "#303030",
        "--s-color-text-disabled": "#1a1b80",
      }}
    >
      <Slider defaultValue={30} disabled />
      <Slider defaultValue={[20, 50]} range={{ draggableTrack: true }} />
      <div style={verticalStyle}>
        <Slider defaultValue={30} vertical />
      </div>
      <div style={verticalStyle}>
        <Slider defaultValue={[20, 50]} vertical range step={10} />
      </div>
      <div style={verticalStyle}>
        <Slider defaultValue={[26, 37]} vertical range marks={marks} />
      </div>
    </div>
  );
}`,
      render: () => (
        <div
          style={{
            "--s-color-fill-tertiary": "#9f3434",
            "--s-color-fill-secondary": "#8d2424",
            "--s-primary-border-hover": "#b0b0ef",
            "--s-primary": "#c77195",
            "--s-color-border-secondary": "#303030",
            "--s-color-text-disabled": "#1a1b80",
          }}
        >
          <Slider defaultValue={30} disabled />
          <Slider defaultValue={[20, 50]} range={{ draggableTrack: true }} />
          <div style={sliderTokenVerticalStyle}>
            <Slider defaultValue={30} vertical />
          </div>
          <div style={sliderTokenVerticalStyle}>
            <Slider defaultValue={[20, 50]} vertical range step={10} />
          </div>
          <div style={sliderTokenVerticalStyle}>
            <Slider defaultValue={[26, 37]} vertical range marks={sliderTokenMarks} />
          </div>
        </div>
      ),
    },
  ],
  props: [
    {
      name: "classes",
      description: {
        zh: "语义化插槽类名映射（支持对象或函数）",
        en: "Semantic slot class names (object or function)",
      },
      type: "Record<SliderSlots, string> | ((info: { props: SliderProps }) => Record<SliderSlots, string>)",
      default: "-",
    },
    {
      name: "defaultValue",
      description: {
        zh: "初始取值；range 开启时为 number[]",
        en: "Initial value; number[] when range is enabled",
      },
      type: "number | number[]",
      default: "min / [min, min]",
    },
    {
      name: "disabled",
      description: {
        zh: "值为 true 时禁用；Range 模式下可传 boolean[] 单独禁用某个滑块",
        en: "Disable interaction; accepts boolean[] in range mode to disable specific handles",
      },
      type: "boolean | boolean[]",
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
      name: "mark",
      description: { zh: "自定义刻度内容渲染函数", en: "Custom renderer for mark labels" },
      type: "(info: { point: number; label?: JSX.Element }) => JSX.Element",
      default: "-",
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
      name: "orientation",
      description: {
        zh: "排列方向（优先级高于 vertical）",
        en: "Orientation (takes precedence over vertical)",
      },
      type: '"horizontal" | "vertical"',
      default: '"horizontal"',
    },
    {
      name: "range",
      description: {
        zh: "双滑块或多点区间模式配置",
        en: "Enable range mode or configure RangeConfig",
      },
      type: "boolean | RangeConfig",
      default: "false",
    },
    {
      name: "reverse",
      description: { zh: "反向坐标轴", en: "Reverse coordinate direction" },
      type: "boolean",
      default: "false",
    },
    {
      name: "startPoint",
      description: {
        zh: "单滑块模式下高亮轨道的起始值",
        en: "Origin value for highlighted track in single mode",
      },
      type: "number",
      default: "min",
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
      name: "styles",
      description: {
        zh: "语义化插槽内联样式映射（支持对象或函数）",
        en: "Semantic slot inline styles (object or function)",
      },
      type: "Record<SliderSlots, JSX.CSSProperties> | ((info: { props: SliderProps }) => Record<SliderSlots, JSX.CSSProperties>)",
      default: "-",
    },
    {
      name: "tooltip",
      description: { zh: "滑块提示 Tooltip 配置对象", en: "Tooltip configuration object" },
      type: "SliderTooltipProps",
      default: "-",
    },
    {
      name: "value",
      description: { zh: "当前取值（受控）", en: "Controlled slider value" },
      type: "number | number[]",
      default: "-",
    },
    {
      name: "vertical",
      description: {
        zh: "是否垂直方向（与 orientation 同时存在时以 orientation 优先）",
        en: "Render vertically (orientation takes priority)",
      },
      type: "boolean",
      default: "false",
    },
    {
      name: "onChange",
      description: { zh: "值变化时触发", en: "Callback invoked when value changes" },
      type: "(value: number | number[]) => void",
      default: "-",
    },
    {
      name: "onChangeComplete",
      description: {
        zh: "拖拽结束、点击刻度或键盘调节完成后触发",
        en: "Callback invoked on drag end, mark click, or key step",
      },
      type: "(value: number | number[]) => void",
      default: "-",
    },
  ],
  extraTables: [
    {
      id: "range-config",
      title: { zh: "RangeConfig", en: "RangeConfig" },
      props: [
        {
          name: "draggableTrack",
          description: { zh: "范围刻度是否可被拖拽", en: "Whether the range track can be dragged" },
          type: "boolean",
          default: "false",
        },
        {
          name: "editable",
          description: {
            zh: "启用动态增减节点（不能与 draggableTrack 同用）",
            en: "Enable adding/removing nodes dynamically",
          },
          type: "boolean",
          default: "false",
        },
        {
          name: "minCount",
          description: {
            zh: "配置 editable 时的最小节点数",
            en: "Minimum node count when editable",
          },
          type: "number",
          default: "0",
        },
        {
          name: "maxCount",
          description: {
            zh: "配置 editable 时的最大节点数",
            en: "Maximum node count when editable",
          },
          type: "number",
          default: "-",
        },
      ],
    },
    {
      id: "slider-tooltip-config",
      title: { zh: "TooltipConfig", en: "TooltipConfig" },
      props: [
        {
          name: "autoAdjustOverflow",
          description: { zh: "是否自动调整弹出位置", en: "Auto-adjust placement on overflow" },
          type: "boolean",
          default: "true",
        },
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
          name: "getPopupContainer",
          description: { zh: "Tooltip 渲染父节点", en: "Parent container for Tooltip" },
          type: "(triggerNode?: HTMLElement) => HTMLElement",
          default: "() => document.body",
        },
        {
          name: "open",
          description: {
            zh: "强制控制 Tooltip 显隐",
            en: "Controlled Tooltip visibility",
          },
          type: "boolean",
          default: "-",
        },
        {
          name: "placement",
          description: {
            zh: "Tooltip 弹出位置",
            en: "Tooltip placement",
          },
          type: '"top" | "bottom" | "left" | "right"',
          default: '"top" / "right"',
        },
      ],
    },
    {
      id: "slider-methods",
      title: { zh: "方法", en: "Methods" },
      props: [
        {
          name: "blur()",
          description: { zh: "移除主滑块焦点", en: "Blur the primary handle" },
          type: "() => void",
          default: "-",
        },
        {
          name: "focus()",
          description: { zh: "获取主滑块焦点", en: "Focus the primary handle" },
          type: "() => void",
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
        en: "Active filled track segment (.s-slider-track)",
      },
    },
    {
      slot: "tracks",
      description: {
        zh: "多段轨道容器（range 模式下包裹全部 track）",
        en: "Container wrapping active tracks in range mode",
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
        zh: "range.editable 和 range.draggableTrack 可以同时使用吗？",
        en: "Can range.editable and range.draggableTrack be used together?",
      },
      answer: {
        zh: "不可以，与 Ant Design 一致，开启 editable 时 draggableTrack 会自动禁用。",
        en: "No. Matching Ant Design, draggableTrack is disabled when editable is enabled.",
      },
    },
  ],
};
