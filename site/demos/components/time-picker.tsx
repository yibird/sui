import { createSignal } from "solid-js";
import { Flex, message, Space, TimePicker, Typography } from "@sui";
import { t } from "../../state";
import type { ComponentDoc } from "../types";

export const timePickerDoc: ComponentDoc = {
  name: "TimePicker",
  slug: "time-picker",
  category: "data-entry",
  subComponents: ["TimePicker.RangePicker"],
  title: { zh: "时间选择框", en: "TimePicker" },
  description: {
    zh: "输入或选择时间的控件，支持 12/24 小时制、步长控制、禁用时段、确认模式、自定义底部扩展区以及时间范围选择 TimePicker.RangePicker。",
    en: "Time selection input supporting 12/24-hour clocks, step intervals, disabled time rules, confirmation mode, extra footer rendering, and TimePicker.RangePicker.",
  },
  whenToUse: {
    zh: [
      "需要在表单中快速选择具体时、分、秒或时间区间时。",
      "需要限制可选时段（如仅允许工作时间）、设置分钟步长或启用 12 小时 AM/PM 制式时。",
      "希望在用户点击确定按钮（needConfirm）后才正式提交时间变更时。",
    ],
    en: [
      "When users need to select a specific hour/minute/second or time range inside a form.",
      "When you need to restrict selectable time ranges, enforce interval steps, or use a 12-hour AM/PM clock.",
      "When changes should only commit after clicking OK via needConfirm.",
    ],
  },
  demos: [
    {
      id: "basic",
      title: { zh: "基本用法", en: "Basic" },
      description: {
        zh: "点击输入框展开时间滚轮面板，选择时间并支持一键清除。",
        en: "Click the input to open the time wheel panel and select a time with optional clearing.",
      },
      code: `import { message, TimePicker } from "sui";

export default function App() {
  return (
    <TimePicker
      defaultValue="09:30:00"
      style={{ width: "180px" }}
      onChange={(_time, timeString) => {
        message.info(timeString ? \`Selected: \${timeString}\` : "Cleared");
      }}
    />
  );
}`,
      render: () => (
        <TimePicker
          defaultValue="09:30:00"
          style={{ width: "180px" }}
          onChange={(_time, timeString) => {
            message.info(
              timeString
                ? t(`已选择：${timeString}`, `Selected: ${timeString}`)
                : t("已清空", "Cleared")
            );
          }}
        />
      ),
    },
    {
      id: "controlled",
      title: { zh: "受控值", en: "Controlled Value" },
      description: {
        zh: "通过 value 和 onChange 与外部响应式信号同步当前选中时间。",
        en: "Keep the picker synchronized with a SolidJS signal via value and onChange.",
      },
      code: `import { createSignal } from "solid-js";
import { Space, TimePicker, Typography } from "sui";

export default function App() {
  const [time, setTime] = createSignal<Date | null>(new Date(2026, 0, 1, 14, 20, 0));
  const [label, setLabel] = createSignal("14:20:00");

  return (
    <Space direction="vertical" size="small">
      <TimePicker
        value={time()}
        style={{ width: "180px" }}
        onChange={(next, str) => {
          setTime(next);
          setLabel(str || "Empty");
        }}
      />
      <Typography.Text type="secondary">Current time: {label()}</Typography.Text>
    </Space>
  );
}`,
      render: () => {
        const [time, setTime] = createSignal<Date | null>(new Date(2026, 0, 1, 14, 20, 0));
        const [label, setLabel] = createSignal("14:20:00");
        return (
          <Space direction="vertical" size="small">
            <TimePicker
              value={time()}
              style={{ width: "180px" }}
              onChange={(next, str) => {
                setTime(next);
                setLabel(str || "");
              }}
            />
            <Typography.Text type="secondary">
              {t("当前时间：", "Current time: ")}
              {label() || t("空", "Empty")}
            </Typography.Text>
          </Space>
        );
      },
    },
    {
      id: "sizes-variants",
      title: { zh: "三种尺寸与四种变体", en: "Sizes & Variants" },
      description: {
        zh: "提供 small / middle / large 三种尺寸，以及 outlined / filled / borderless / underlined 四种变体。",
        en: "Three sizes (small, middle, large) and four variants (outlined, filled, borderless, underlined).",
      },
      code: `import { Flex, Space, TimePicker } from "sui";

export default function App() {
  return (
    <Space direction="vertical" size="middle">
      <Flex gap="small" wrap align="center">
        <TimePicker size="small" placeholder="Small" style={{ width: "150px" }} />
        <TimePicker size="middle" placeholder="Middle" style={{ width: "150px" }} />
        <TimePicker size="large" placeholder="Large" style={{ width: "150px" }} />
      </Flex>
      <Flex gap="small" wrap>
        <TimePicker variant="outlined" placeholder="Outlined" style={{ width: "150px" }} />
        <TimePicker variant="filled" placeholder="Filled" style={{ width: "150px" }} />
        <TimePicker variant="borderless" placeholder="Borderless" style={{ width: "150px" }} />
        <TimePicker variant="underlined" placeholder="Underlined" style={{ width: "150px" }} />
      </Flex>
    </Space>
  );
}`,
      render: () => (
        <Space direction="vertical" size="middle">
          <Flex gap="small" wrap align="center">
            <TimePicker size="small" placeholder="Small" style={{ width: "150px" }} />
            <TimePicker size="middle" placeholder="Middle" style={{ width: "150px" }} />
            <TimePicker size="large" placeholder="Large" style={{ width: "150px" }} />
          </Flex>
          <Flex gap="small" wrap>
            <TimePicker variant="outlined" placeholder="Outlined" style={{ width: "150px" }} />
            <TimePicker variant="filled" placeholder="Filled" style={{ width: "150px" }} />
            <TimePicker variant="borderless" placeholder="Borderless" style={{ width: "150px" }} />
            <TimePicker variant="underlined" placeholder="Underlined" style={{ width: "150px" }} />
          </Flex>
        </Space>
      ),
    },
    {
      id: "disabled-time",
      title: { zh: "禁用与不可选时间", en: "Disabled & disabledTime" },
      description: {
        zh: "使用 disabled 禁用整个控件，或通过 disabledTime 精确禁用指定小时、分钟与秒数（如仅允许 09:00–17:59）。",
        en: "Disable the whole control via disabled, or restrict specific hours/minutes/seconds with disabledTime (e.g. 09:00–17:59).",
      },
      code: `import { Flex, TimePicker } from "sui";

export default function App() {
  return (
    <Flex gap="small" wrap>
      <TimePicker disabled defaultValue="12:08:23" style={{ width: "160px" }} />
      <TimePicker
        placeholder="09:00 - 17:59"
        style={{ width: "180px" }}
        disabledTime={() => ({
          disabledHours: () => [0, 1, 2, 3, 4, 5, 6, 7, 8, 18, 19, 20, 21, 22, 23],
          disabledMinutes: (hour) => (hour === 9 ? [0, 5, 10, 15] : []),
        })}
      />
    </Flex>
  );
}`,
      render: () => (
        <Flex gap="small" wrap>
          <TimePicker disabled defaultValue="12:08:23" style={{ width: "160px" }} />
          <TimePicker
            placeholder={t("仅允许 09:00–17:59", "09:00 - 17:59")}
            style={{ width: "180px" }}
            disabledTime={() => ({
              disabledHours: () => [0, 1, 2, 3, 4, 5, 6, 7, 8, 18, 19, 20, 21, 22, 23],
              disabledMinutes: (hour) => (hour === 9 ? [0, 5, 10, 15] : []),
            })}
          />
        </Flex>
      ),
    },
    {
      id: "format",
      title: { zh: "自定义格式 HH:mm", en: "Custom Format HH:mm" },
      description: {
        zh: "通过 format 控制显示精度；省略秒（s）时下拉面板将自动隐藏秒选择列。",
        en: "Control precision with format; omitting seconds automatically hides the second wheel column.",
      },
      code: `import { Flex, TimePicker } from "sui";

export default function App() {
  return (
    <Flex gap="small" wrap>
      <TimePicker defaultValue="12:08" format="HH:mm" style={{ width: "150px" }} />
      <TimePicker defaultValue="12" format="HH" style={{ width: "120px" }} />
      <TimePicker defaultValue="08:45" format="mm:ss" style={{ width: "150px" }} />
    </Flex>
  );
}`,
      render: () => (
        <Flex gap="small" wrap>
          <TimePicker defaultValue="12:08" format="HH:mm" style={{ width: "150px" }} />
          <TimePicker defaultValue="12" format="HH" style={{ width: "120px" }} />
          <TimePicker defaultValue="08:45" format="mm:ss" style={{ width: "150px" }} />
        </Flex>
      ),
    },
    {
      id: "steps",
      title: { zh: "步长选项", en: "Interval Steps" },
      description: {
        zh: "通过 hourStep、minuteStep 与 secondStep 设置小时、分钟和秒滚轮的间隔步长。",
        en: "Configure wheel option intervals with hourStep, minuteStep, and secondStep.",
      },
      code: `import { TimePicker } from "sui";

export default function App() {
  return (
    <TimePicker
      hourStep={2}
      minuteStep={15}
      secondStep={10}
      placeholder="Step 2h / 15m / 10s"
      style={{ width: "200px" }}
    />
  );
}`,
      render: () => (
        <TimePicker
          hourStep={2}
          minuteStep={15}
          secondStep={10}
          placeholder={t("步长 2h / 15m / 10s", "Step 2h / 15m / 10s")}
          style={{ width: "200px" }}
        />
      ),
    },
    {
      id: "use-12-hours",
      title: { zh: "12 小时制", en: "12-Hour Clock" },
      description: {
        zh: "设置 use12Hours 启用带 AM/PM 列 的 12 小时制时间选择，默认格式为 hh:mm:ss A。",
        en: "Enable a 12-hour picker with an AM/PM wheel column via use12Hours (defaults to hh:mm:ss A).",
      },
      code: `import { Flex, TimePicker } from "sui";

export default function App() {
  return (
    <Flex gap="small" wrap>
      <TimePicker use12Hours style={{ width: "180px" }} />
      <TimePicker use12Hours format="hh:mm A" defaultValue="02:30 PM" style={{ width: "160px" }} />
    </Flex>
  );
}`,
      render: () => (
        <Flex gap="small" wrap>
          <TimePicker use12Hours style={{ width: "180px" }} />
          <TimePicker
            use12Hours
            format="hh:mm A"
            defaultValue="02:30 PM"
            style={{ width: "160px" }}
          />
        </Flex>
      ),
    },
    {
      id: "range-status-confirm",
      title: {
        zh: "范围选择、校验状态与确认模式",
        en: "RangePicker, Status & needConfirm",
      },
      description: {
        zh: "使用 TimePicker.RangePicker 选择起止时间；使用 status 呈现校验反馈；开启 needConfirm 后点击确定才提交值，renderExtraFooter 可渲染底部附加提示。",
        en: "Pick a time interval with TimePicker.RangePicker, show error/warning status, require explicit confirmation with needConfirm, and append footer notes with renderExtraFooter.",
      },
      code: `import { Flex, message, Space, TimePicker } from "sui";

export default function App() {
  return (
    <Space direction="vertical" size="middle">
      <TimePicker.RangePicker
        style={{ width: "260px" }}
        onChange={(_times, strs) => {
          message.info(strs[0] && strs[1] ? \`\${strs[0]} ~ \${strs[1]}\` : "Cleared");
        }}
      />
      <Flex gap="small" wrap>
        <TimePicker status="error" placeholder="Error" style={{ width: "150px" }} />
        <TimePicker status="warning" placeholder="Warning" style={{ width: "150px" }} />
      </Flex>
      <TimePicker
        needConfirm
        placeholder="Click OK to confirm"
        style={{ width: "200px" }}
        renderExtraFooter={() => (
          <div style={{ padding: "4px 12px", "font-size": "12px", color: "var(--s-color-text-tertiary)" }}>
            Commits only after clicking OK
          </div>
        )}
        onChange={(_time, str) => {
          message.success(str ? \`Confirmed: \${str}\` : "Cleared");
        }}
      />
    </Space>
  );
}`,
      render: () => (
        <Space direction="vertical" size="middle">
          <TimePicker.RangePicker
            style={{ width: "260px" }}
            onChange={(_times, strs) => {
              message.info(
                strs[0] && strs[1] ? `${strs[0]} ~ ${strs[1]}` : t("已清空范围", "Cleared")
              );
            }}
          />
          <Flex gap="small" wrap>
            <TimePicker status="error" placeholder="Error" style={{ width: "150px" }} />
            <TimePicker status="warning" placeholder="Warning" style={{ width: "150px" }} />
          </Flex>
          <TimePicker
            needConfirm
            placeholder={t("点击确定后提交", "Click OK to confirm")}
            style={{ width: "200px" }}
            renderExtraFooter={() => (
              <div
                style={{
                  padding: "4px 12px",
                  "font-size": "12px",
                  color: "var(--s-color-text-tertiary)",
                }}
              >
                {t("点击底部确定按钮后才更新值", "Commits only after clicking OK")}
              </div>
            )}
            onChange={(_time, str) => {
              message.success(
                str ? t(`已确认：${str}`, `Confirmed: ${str}`) : t("已清空", "Cleared")
              );
            }}
          />
        </Space>
      ),
    },
  ],
  props: [
    {
      name: "value",
      description: { zh: "受控时间值", en: "Controlled time value" },
      type: "Date | string | number | null | undefined",
    },
    {
      name: "defaultValue",
      description: { zh: "默认时间值", en: "Initial time value" },
      type: "Date | string | number | null | undefined",
    },
    {
      name: "format",
      description: {
        zh: "时间格式化字符串，省略某单位时自动隐藏对应滚轮列",
        en: "Time format string; omitting H/h, m, or s hides the corresponding column",
      },
      type: "string",
      default: '"HH:mm:ss" (or "hh:mm:ss A" when use12Hours)',
    },
    {
      name: "use12Hours",
      description: {
        zh: "使用 12 小时制（带 AM/PM 列）",
        en: "Use 12-hour format with AM/PM column",
      },
      type: "boolean",
      default: "false",
    },
    {
      name: "hourStep",
      description: { zh: "小时选项间隔", en: "Interval between hours in picker" },
      type: "number",
      default: "1",
    },
    {
      name: "minuteStep",
      description: { zh: "分钟选项间隔", en: "Interval between minutes in picker" },
      type: "number",
      default: "1",
    },
    {
      name: "secondStep",
      description: { zh: "秒选项间隔", en: "Interval between seconds in picker" },
      type: "number",
      default: "1",
    },
    {
      name: "showNow",
      description: { zh: "面板是否显示“此刻”按钮", en: "Show the Now shortcut button in footer" },
      type: "boolean",
      default: "true",
    },
    {
      name: "needConfirm",
      description: {
        zh: "是否需要点击确定按钮才提交选择结果",
        en: "Require clicking OK before committing changes",
      },
      type: "boolean",
      default: "false",
    },
    {
      name: "placeholder",
      description: { zh: "输入框占位文本", en: "Placeholder text" },
      type: "string",
    },
    {
      name: "allowClear",
      description: { zh: "是否显示清除按钮", en: "Show clear button" },
      type: "boolean",
      default: "true",
    },
    {
      name: "size",
      description: { zh: "输入框尺寸", en: "Input size" },
      type: '"small" | "middle" | "large"',
      default: '"middle"',
    },
    {
      name: "variant",
      description: { zh: "形态变体", en: "Visual variant" },
      type: '"outlined" | "borderless" | "filled" | "underlined"',
      default: '"outlined"',
    },
    {
      name: "status",
      description: { zh: "校验状态", en: "Validation status" },
      type: '"error" | "warning"',
    },
    {
      name: "disabled",
      description: { zh: "禁用选择器", en: "Disable the picker" },
      type: "boolean",
      default: "false",
    },
    {
      name: "readOnly",
      description: { zh: "只读", en: "Make input read-only" },
      type: "boolean",
      default: "false",
    },
    {
      name: "placement",
      description: { zh: "浮层预设位置", en: "Dropdown placement" },
      type: "PopupPlacement",
      default: '"bottomLeft"',
    },
    {
      name: "open",
      description: { zh: "受控面板展开状态", en: "Controlled open state" },
      type: "boolean",
    },
    {
      name: "defaultOpen",
      description: { zh: "默认是否展开面板", en: "Initial open state" },
      type: "boolean",
      default: "false",
    },
    {
      name: "disabledTime",
      description: {
        zh: "返回禁用小时、分钟、秒回调的对象工厂",
        en: "Factory returning disabledHours, disabledMinutes, and disabledSeconds callbacks",
      },
      type: "() => { disabledHours?: () => number[]; disabledMinutes?: (hour: number) => number[]; disabledSeconds?: (hour: number, minute: number) => number[] }",
    },
    {
      name: "renderExtraFooter",
      description: {
        zh: "在底部操作栏上方渲染自定义附加内容",
        en: "Render extra content above the footer bar",
      },
      type: "() => JSX.Element",
    },
    {
      name: "onChange",
      description: { zh: "时间变化时的回调", en: "Callback invoked when time changes" },
      type: "(time: Date | null, timeString: string) => void",
    },
    {
      name: "onOpenChange",
      description: { zh: "面板打开/关闭时的回调", en: "Callback invoked when open state changes" },
      type: "(open: boolean) => void",
    },
    {
      name: "prefixCls",
      description: { zh: "自定义类名前缀", en: "Custom class name prefix" },
      type: "string",
    },
    {
      name: "id",
      description: { zh: "输入框 id", en: "HTML id passed to the input" },
      type: "string",
    },
    {
      name: "classes",
      description: { zh: "语义化插槽类名映射", en: "Semantic slot class name overrides" },
      type: "Partial<Record<TimePickerSlots, string>>",
    },
    {
      name: "styles",
      description: { zh: "语义化插槽样式映射", en: "Semantic slot inline style overrides" },
      type: "Partial<Record<TimePickerSlots, JSX.CSSProperties>>",
    },
  ],
  extraTables: [
    {
      id: "time-range-picker",
      title: { zh: "TimePicker.RangePicker", en: "TimePicker.RangePicker" },
      description: {
        zh: "继承 TimePickerProps（除 value、defaultValue、onChange、placeholder 外），覆盖以下范围选择属性。点击底部 OK 会自动确保开始时间不晚于结束时间。",
        en: "Extends TimePickerProps (omitting value, defaultValue, onChange, and placeholder) with range tuple types. Clicking OK automatically orders start <= end.",
      },
      props: [
        {
          name: "value",
          description: { zh: "受控起止时间元组", en: "Controlled start/end time tuple" },
          type: "[DateInput, DateInput] | null",
        },
        {
          name: "defaultValue",
          description: { zh: "默认起止时间元组", en: "Initial start/end time tuple" },
          type: "[DateInput, DateInput] | null",
        },
        {
          name: "placeholder",
          description: { zh: "起止输入框占位文本元组", en: "Start/end placeholder tuple" },
          type: "[string, string]",
        },
        {
          name: "onChange",
          description: {
            zh: "起止时间变化时的回调",
            en: "Callback invoked when the selected time range changes",
          },
          type: "(times: [Date | null, Date | null] | null, timeStrings: [string, string]) => void",
        },
      ],
    },
  ],
  semanticSlots: [
    {
      slot: "root",
      description: { zh: "选择器根元素容器", en: "Root picker wrapper" },
    },
    {
      slot: "input",
      description: { zh: "输入框包裹容器", en: "Input wrapper container" },
    },
    {
      slot: "suffix",
      description: {
        zh: "右侧时钟图标与清除按钮区域",
        en: "Suffix clock icon and clear button wrapper",
      },
    },
    {
      slot: "popup",
      description: { zh: "时间选择面板浮层容器", en: "Dropdown time wheel overlay container" },
    },
  ],
  designTokens: [
    {
      name: "--s-color-bg-container",
      description: { zh: "输入框背景色", en: "Input background color" },
      type: "color",
      default: "#ffffff / #141414",
    },
    {
      name: "--s-color-bg-elevated",
      description: { zh: "下拉面板背景色", en: "Dropdown panel background" },
      type: "color",
      default: "#ffffff / #1f1f1f",
    },
    {
      name: "--s-control-height",
      description: { zh: "默认尺寸高度", en: "Default control height" },
      type: "size",
      default: "32px",
    },
    {
      name: "--s-primary",
      description: { zh: "聚焦态边框色", en: "Focused border color" },
      type: "color",
      default: "#1677ff / #1668dc",
    },
    {
      name: "--s-primary-bg",
      description: { zh: "选中时间单元格背景色", en: "Selected wheel cell background" },
      type: "color",
      default: "#e6f4ff / #111a2c",
    },
    {
      name: "--s-color-split",
      description: { zh: "列间及底部边框分隔线颜色", en: "Column and footer divider color" },
      type: "color",
      default: "rgba(5,5,5,0.06)",
    },
    {
      name: "--s-error",
      description: { zh: "错误校验态边框色", en: "Error status border color" },
      type: "color",
      default: "#ff4d4f / #dc4446",
    },
    {
      name: "--s-warning",
      description: { zh: "警告校验态边框色", en: "Warning status border color" },
      type: "color",
      default: "#faad14 / #d89614",
    },
  ],
  faq: [
    {
      question: {
        zh: "needConfirm 在 TimePicker.RangePicker 上是否生效？",
        en: "Does needConfirm defer updates on TimePicker.RangePicker?",
      },
      answer: {
        zh: "当前版本中 TimePicker 会通过草稿值延迟提交；TimePicker.RangePicker 仅在类型上继承了 needConfirm，实际点击滚轮时会即时更新范围并在点击 OK 时校验起止顺序。",
        en: "Single TimePicker buffers edits in draft state until OK is clicked. TimePicker.RangePicker inherits the prop type but currently updates range immediately and normalizes start/end order on OK.",
      },
    },
  ],
};
