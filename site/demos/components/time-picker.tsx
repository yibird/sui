import { createSignal } from "solid-js";
import { Button, Flex, Space, TimePicker, Typography } from "@s-design/sui";
import { t } from "../../state";
import type { ComponentDoc } from "../types";

export const timePickerDoc: ComponentDoc = {
  name: "TimePicker",
  slug: "time-picker",
  category: "data-entry",
  importName: "TimePicker",
  subComponents: ["TimePicker.RangePicker"],
  title: { zh: "时间选择框", en: "TimePicker" },
  description: {
    zh: "输入或选择时间的控件，支持 24/12 小时制、步长、禁用时段、隐藏禁用项、valueFormat、needConfirm、范围选择、前后缀与语义化样式。",
    en: "A time picker control supporting 24/12-hour formats, step intervals, disabled time rules, hideDisabledOptions, valueFormat, needConfirm, range picking, prefix/suffix, and semantic styling.",
  },
  whenToUse: {
    zh: ["当用户需要输入一个时间或时间段，点击弹出时间滚轮面板选择时使用。"],
    en: ["When users need to select a specific time or time interval."],
  },
  howToUse: {
    description: {
      zh: "直接使用 <TimePicker /> 或 <TimePicker.RangePicker />。",
      en: "Render <TimePicker /> or <TimePicker.RangePicker />.",
    },
    code: `import { TimePicker } from "@s-design/sui";

export default function App() {
  return <TimePicker defaultValue="12:08:23" />;
}`,
  },
  demos: [
    {
      id: "basic",
      title: { zh: "基本", en: "Basic" },
      description: { zh: "点击 TimePicker 选择时间。", en: "Basic usage." },
      code: `import { TimePicker } from "@s-design/sui";

export default function App() {
  return <TimePicker defaultValue="00:00:00" />;
}`,
      render: () => <TimePicker defaultValue="00:00:00" />,
    },
    {
      id: "value",
      title: { zh: "受控组件", en: "Under Control" },
      description: {
        zh: "受控使用 value 与 onChange。",
        en: "Controlled time picker with value and onChange.",
      },
      code: `import { createSignal } from "solid-js";
import { Space, TimePicker, Typography } from "@s-design/sui";

export default function App() {
  const [val, setVal] = createSignal("12:30:00");
  return (
    <Space align="center">
      <TimePicker value={val()} onChange={(_, str) => setVal(str)} />
      <Typography.Text>{val()}</Typography.Text>
    </Space>
  );
}`,
      render: () => {
        const [val, setVal] = createSignal("12:30:00");
        return (
          <Space align="center" wrap>
            <TimePicker value={val()} onChange={(_, str) => setVal(str)} />
            <Typography.Text>{val()}</Typography.Text>
          </Space>
        );
      },
    },
    {
      id: "value-format",
      title: { zh: "值格式化", en: "Value Format" },
      description: {
        zh: "设置 valueFormat 后回调直接输出格式化字符串。",
        en: "Emit formatted strings via valueFormat.",
      },
      code: `import { createSignal } from "solid-js";
import { Space, TimePicker, Typography } from "@s-design/sui";

export default function App() {
  const [val, setVal] = createSignal("09:15");
  return (
    <Space align="center">
      <TimePicker format="HH:mm" valueFormat="HH:mm" value={val()} onChange={(v) => setVal(String(v ?? ""))} />
      <Typography.Text>{val()}</Typography.Text>
    </Space>
  );
}`,
      render: () => {
        const [val, setVal] = createSignal("09:15");
        return (
          <Space align="center" wrap>
            <TimePicker
              format="HH:mm"
              valueFormat="HH:mm"
              value={val()}
              onChange={(v) => setVal(String(v ?? ""))}
            />
            <Typography.Text>{val()}</Typography.Text>
          </Space>
        );
      },
    },
    {
      id: "size",
      title: { zh: "三种大小", en: "Three Sizes" },
      description: { zh: "large / medium / small。", en: "Large, medium, and small sizes." },
      code: `import { Space, TimePicker } from "@s-design/sui";

export default function App() {
  return (
    <Space wrap>
      <TimePicker size="large" defaultValue="12:08:23" />
      <TimePicker size="medium" defaultValue="12:08:23" />
      <TimePicker size="small" defaultValue="12:08:23" />
    </Space>
  );
}`,
      render: () => (
        <Space wrap>
          <TimePicker size="large" defaultValue="12:08:23" />
          <TimePicker size="medium" defaultValue="12:08:23" />
          <TimePicker size="small" defaultValue="12:08:23" />
        </Space>
      ),
    },
    {
      id: "need-confirm",
      title: { zh: "选择确认", en: "Need Confirm" },
      description: {
        zh: "点击确定按钮后才提交更改。",
        en: "Commit selection only after clicking OK.",
      },
      code: `import { TimePicker } from "@s-design/sui";

export default function App() {
  return <TimePicker needConfirm />;
}`,
      render: () => <TimePicker needConfirm />,
    },
    {
      id: "disabled",
      title: { zh: "禁用", en: "Disabled" },
      description: {
        zh: "禁用整个时间选择器或指定时段。",
        en: "Disable the picker or specific hours/minutes.",
      },
      code: `import { Space, TimePicker } from "@s-design/sui";

export default function App() {
  return (
    <Space wrap>
      <TimePicker defaultValue="12:08:23" disabled />
      <TimePicker
        hideDisabledOptions
        disabledTime={() => ({ disabledHours: () => [0, 1, 2, 3, 22, 23] })}
      />
    </Space>
  );
}`,
      render: () => (
        <Space wrap>
          <TimePicker defaultValue="12:08:23" disabled />
          <TimePicker
            hideDisabledOptions
            disabledTime={() => ({ disabledHours: () => [0, 1, 2, 3, 22, 23] })}
          />
        </Space>
      ),
    },
    {
      id: "hide-column",
      title: { zh: "选择时分", en: "Hour and minute" },
      description: {
        zh: '通过 format="HH:mm" 隐藏秒列。',
        en: 'Hide the seconds column using format="HH:mm".',
      },
      code: `import { TimePicker } from "@s-design/sui";

export default function App() {
  return <TimePicker defaultValue="12:08" format="HH:mm" />;
}`,
      render: () => <TimePicker defaultValue="12:08" format="HH:mm" />,
    },
    {
      id: "interval-options",
      title: { zh: "步长选项", en: "Interval option" },
      description: {
        zh: "设置 minuteStep 与 secondStep 调整可选步长。",
        en: "Customize step increments with minuteStep and secondStep.",
      },
      code: `import { TimePicker } from "@s-design/sui";

export default function App() {
  return <TimePicker minuteStep={15} secondStep={10} hourStep={1} />;
}`,
      render: () => <TimePicker minuteStep={15} secondStep={10} hourStep={1} />,
    },
    {
      id: "addon",
      title: { zh: "附加内容", en: "Addon" },
      description: {
        zh: "使用 renderExtraFooter 在面板底部添加自定义按钮。",
        en: "Add custom actions at the bottom of the panel.",
      },
      code: `import { createSignal } from "solid-js";
import { Button, TimePicker } from "@s-design/sui";

export default function App() {
  const [open, setOpen] = createSignal(false);
  return (
    <TimePicker
      open={open()}
      onOpenChange={setOpen}
      renderExtraFooter={() => <Button size="small" type="primary" onClick={() => setOpen(false)}>OK</Button>}
    />
  );
}`,
      render: () => {
        const [open, setOpen] = createSignal(false);
        return (
          <TimePicker
            open={open()}
            onOpenChange={setOpen}
            renderExtraFooter={() => (
              <div style={{ padding: "6px 12px", "border-top": "1px solid var(--s-color-split)" }}>
                <Button size="small" type="primary" onClick={() => setOpen(false)}>
                  {t("关闭面板", "Close")}
                </Button>
              </div>
            )}
          />
        );
      },
    },
    {
      id: "12hours",
      title: { zh: "12 小时制", en: "12 hours" },
      description: {
        zh: "开启 use12Hours 展示 AM/PM 选择列。",
        en: "Enable 12-hour clock with AM/PM column.",
      },
      code: `import { Space, TimePicker } from "@s-design/sui";

export default function App() {
  return (
    <Space wrap>
      <TimePicker use12Hours />
      <TimePicker use12Hours format="hh:mm:ss A" />
      <TimePicker use12Hours format="hh:mm A" />
    </Space>
  );
}`,
      render: () => (
        <Space wrap>
          <TimePicker use12Hours />
          <TimePicker use12Hours format="hh:mm:ss A" />
          <TimePicker use12Hours format="hh:mm A" />
        </Space>
      ),
    },
    {
      id: "change-on-scroll",
      title: { zh: "滚动即改变", en: "Change On Scroll" },
      description: {
        zh: "通过 changeOnScroll 属性配置滚动更新行为。",
        en: "Configure changeOnScroll behavior.",
      },
      code: `import { TimePicker } from "@s-design/sui";

export default function App() {
  return <TimePicker changeOnScroll needConfirm={false} />;
}`,
      render: () => <TimePicker changeOnScroll needConfirm={false} />,
    },
    {
      id: "range-picker",
      title: { zh: "范围选择器", en: "Time Range Picker" },
      description: {
        zh: "使用 TimePicker.RangePicker 选择时间段。",
        en: "Select a time range with TimePicker.RangePicker.",
      },
      code: `import { TimePicker } from "@s-design/sui";

export default function App() {
  return <TimePicker.RangePicker defaultValue={["08:00:00", "18:00:00"]} />;
}`,
      render: () => <TimePicker.RangePicker defaultValue={["08:00:00", "18:00:00"]} />,
    },
    {
      id: "variant",
      title: { zh: "形态变体", en: "Variants" },
      description: {
        zh: "outlined / filled / borderless / underlined。",
        en: "Outlined, filled, borderless, and underlined variants.",
      },
      code: `import { Space, TimePicker } from "@s-design/sui";

export default function App() {
  return (
    <Space wrap>
      <TimePicker variant="outlined" placeholder="Outlined" />
      <TimePicker variant="filled" placeholder="Filled" />
      <TimePicker variant="borderless" placeholder="Borderless" />
      <TimePicker variant="underlined" placeholder="Underlined" />
    </Space>
  );
}`,
      render: () => (
        <Space wrap>
          <TimePicker variant="outlined" placeholder="Outlined" />
          <TimePicker variant="filled" placeholder="Filled" />
          <TimePicker variant="borderless" placeholder="Borderless" />
          <TimePicker variant="underlined" placeholder="Underlined" />
        </Space>
      ),
    },
    {
      id: "status",
      title: { zh: "自定义状态", en: "Status" },
      description: { zh: "校验状态：error / warning。", en: "Validation status: error / warning." },
      code: `import { Flex, TimePicker } from "@s-design/sui";

export default function App() {
  return (
    <Flex vertical gap="small" align="start">
      <TimePicker status="error" />
      <TimePicker status="warning" />
      <TimePicker.RangePicker status="error" />
    </Flex>
  );
}`,
      render: () => (
        <Flex vertical gap="small" align="start">
          <TimePicker status="error" />
          <TimePicker status="warning" />
          <TimePicker.RangePicker status="error" />
        </Flex>
      ),
    },
    {
      id: "suffix",
      title: { zh: "前后缀", en: "Prefix and Suffix" },
      description: { zh: "自定义 prefix 与 suffixIcon。", en: "Customize prefix and suffixIcon." },
      code: `import { Space, TimePicker } from "@s-design/sui";

export default function App() {
  return (
    <Space wrap>
      <TimePicker prefix="Time" />
      <TimePicker suffix="⏰" />
    </Space>
  );
}`,
      render: () => (
        <Space wrap>
          <TimePicker prefix="Time" />
          <TimePicker suffix="⏰" />
        </Space>
      ),
    },
    {
      id: "style-class",
      title: { zh: "自定义语义结构的样式和类", en: "Custom semantic dom styling" },
      description: {
        zh: "通过 classes 和 styles 自定义语义化结构。",
        en: "Customize semantic DOM slots using objects or functions.",
      },
      code: `import { Space, TimePicker } from "@s-design/sui";

export default function App() {
  return (
    <Space wrap>
      <TimePicker styles={{ root: { "border-color": "#1677ff" } }} />
      <TimePicker
        size="small"
        styles={({ props }) =>
          props.size === "small" ? { root: { "border-style": "dashed" } } : {}
        }
      />
    </Space>
  );
}`,
      render: () => (
        <Space wrap>
          <TimePicker styles={{ root: { "border-color": "#1677ff" } }} />
          <TimePicker
            size="small"
            styles={({ props }) =>
              props.size === "small" ? { root: { "border-style": "dashed" } } : {}
            }
          />
        </Space>
      ),
    },
    {
      id: "colored-popup",
      title: { zh: "自定义弹层样式", en: "Colored Popup" },
      description: {
        zh: "将自定义 class 传给 TimePicker 弹框。",
        en: "Pass a custom class name to the TimePicker popup.",
      },
      code: `import { TimePicker } from "@s-design/sui";

export default function App() {
  return (
    <TimePicker
      defaultValue="00:00:00"
      classes={{ popup: { root: "myCustomClassName" } }}
      styles={{ popup: { root: { background: "#e6f4ff", "border-color": "#91caff" } } }}
      onChange={(time, timeString) => console.log(time, timeString)}
    />
  );
}`,
      render: () => (
        <TimePicker
          defaultValue="00:00:00"
          classes={{ popup: { root: "myCustomClassName" } }}
          styles={{ popup: { root: { background: "#e6f4ff", "border-color": "#91caff" } } }}
        />
      ),
    },
  ],
  props: [
    {
      name: "addon",
      description: {
        zh: "附加内容（renderExtraFooter 兼容别名）",
        en: "Deprecated alias for renderExtraFooter",
      },
      type: "() => JSX.Element",
      default: "-",
    },
    {
      name: "allowClear",
      description: { zh: "显示清除按钮或配置", en: "Show clear button or config" },
      type: "boolean | TimePickerAllowClearConfig",
      default: "true",
    },
    {
      name: "changeOnScroll",
      description: { zh: "滚动即改变", en: "Change value on scroll" },
      type: "boolean",
      default: "false",
    },
    {
      name: "classes",
      description: { zh: "语义化类名", en: "Semantic class names" },
      type: "Resolvable<TimePickerSemanticClasses>",
      default: "-",
    },
    {
      name: "components",
      description: { zh: "自定义组件覆盖配置", en: "Custom component overrides" },
      type: "TimePickerComponents",
      default: "-",
    },
    {
      name: "disabled",
      description: { zh: "禁用", en: "Disabled" },
      type: "boolean",
      default: "false",
    },
    {
      name: "disabledTime",
      description: { zh: "不可选择的时间", en: "Disabled time callback" },
      type: "() => { disabledHours?, disabledMinutes?, disabledSeconds? }",
      default: "-",
    },
    {
      name: "format",
      description: { zh: "时间格式", en: "Display format" },
      type: "string",
      default: '"HH:mm:ss"',
    },
    {
      name: "hideDisabledOptions",
      description: { zh: "隐藏禁用选项", en: "Hide disabled options" },
      type: "boolean",
      default: "false",
    },
    {
      name: "hourStep",
      description: { zh: "小时步长", en: "Hour step" },
      type: "number",
      default: "1",
    },
    {
      name: "inputReadOnly",
      description: { zh: "只读输入框", en: "Readonly input" },
      type: "boolean",
      default: "false",
    },
    {
      name: "minuteStep",
      description: { zh: "分钟步长", en: "Minute step" },
      type: "number",
      default: "1",
    },
    {
      name: "needConfirm",
      description: { zh: "需要点击确定确认", en: "Require OK button confirm" },
      type: "boolean",
      default: "false",
    },
    {
      name: "placement",
      description: { zh: "弹出位置", en: "Popup placement" },
      type: "PopupPlacement",
      default: '"bottomLeft"',
    },
    {
      name: "prefix",
      description: { zh: "前缀", en: "Prefix slot" },
      type: "JSX.Element",
      default: "-",
    },
    {
      name: "previewValue",
      description: { zh: "悬停预览时间值", en: "Preview highlighted value on hover" },
      type: 'false | "hover"',
      default: '"hover"',
    },
    {
      name: "renderExtraFooter",
      description: { zh: "额外页脚", en: "Extra footer renderer" },
      type: "() => JSX.Element",
      default: "-",
    },
    {
      name: "secondStep",
      description: { zh: "秒步长", en: "Second step" },
      type: "number",
      default: "1",
    },
    {
      name: "showNow",
      description: { zh: "显示此刻按钮", en: "Show Now button" },
      type: "boolean",
      default: "true",
    },
    {
      name: "size",
      description: { zh: "尺寸", en: "Size" },
      type: '"small" | "medium" | "large"',
      default: '"medium"',
    },
    {
      name: "status",
      description: { zh: "校验状态", en: "Validation status" },
      type: '"error" | "warning"',
      default: "-",
    },
    {
      name: "styles",
      description: { zh: "语义化样式", en: "Semantic styles" },
      type: "Resolvable<TimePickerSemanticStyles>",
      default: "-",
    },
    {
      name: "suffix",
      description: { zh: "后缀", en: "Suffix slot" },
      type: "JSX.Element",
      default: "-",
    },
    {
      name: "use12Hours",
      description: { zh: "12 小时制", en: "Use 12-hour clock" },
      type: "boolean",
      default: "false",
    },
    {
      name: "valueFormat",
      description: { zh: "输出字符串格式", en: "Output value format" },
      type: "string",
      default: "-",
    },
    {
      name: "variant",
      description: { zh: "形态变体", en: "Variant" },
      type: '"outlined" | "filled" | "borderless" | "underlined"',
      default: '"outlined"',
    },
  ],
  semanticSlots: [
    { slot: "root", description: { zh: "根容器", en: "Root container" } },
    { slot: "prefix", description: { zh: "前缀", en: "Prefix" } },
    { slot: "input", description: { zh: "输入框容器", en: "Input wrapper" } },
    { slot: "suffix", description: { zh: "后缀", en: "Suffix" } },
    { slot: "popup.root", description: { zh: "弹层根容器", en: "Popup root" } },
    { slot: "popup.container", description: { zh: "面板容器", en: "Popup panel container" } },
    { slot: "popup.content", description: { zh: "滚轮列容器", en: "Time columns container" } },
    { slot: "popup.item", description: { zh: "时间单元格项", en: "Time cell item" } },
    { slot: "popup.footer", description: { zh: "底部操作区", en: "Popup footer" } },
  ],
  designTokens: [
    {
      name: "--s-primary",
      description: { zh: "选中项与聚焦边框色", en: "Selected item and focus border color" },
      type: "color",
      default: "#1677ff",
    },
    {
      name: "--s-primary-bg",
      description: { zh: "选中项背景色", en: "Selected cell background" },
      type: "color",
      default: "#e6f4ff",
    },
  ],
  faq: [
    {
      question: { zh: "如何隐藏分钟或秒列？", en: "How do I hide the seconds column?" },
      answer: {
        zh: '通过 format="HH:mm" 即可只显示小时与分钟列。',
        en: 'Set format="HH:mm" to omit the seconds column.',
      },
    },
  ],
};
