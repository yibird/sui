import { createSignal } from "solid-js";
import { DatePicker, Flex, message, Space, Typography } from "@sui";
import { t } from "../../state";
import type { ComponentDoc } from "../types";

const handleDateChange = (_date: Date | null, dateString: string) => {
  message.info(
    dateString ? t(`已选择：${dateString}`, `Selected: ${dateString}`) : t("已清空", "Cleared")
  );
};

const disablePast = (current: Date) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return current.getTime() < today.getTime();
};

const disableWeekends = (current: Date) => {
  const day = current.getDay();
  return day === 0 || day === 6;
};

const daysAgo = (days: number) => {
  const d = new Date();
  d.setDate(d.getDate() - days);
  return d;
};

export const datePickerDoc: ComponentDoc = {
  name: "DatePicker",
  slug: "date-picker",
  category: "data-entry",
  subComponents: [
    "DatePicker.RangePicker",
    "DatePicker.WeekPicker",
    "DatePicker.MonthPicker",
    "DatePicker.QuarterPicker",
    "DatePicker.YearPicker",
  ],
  title: { zh: "日期选择框", en: "DatePicker" },
  description: {
    zh: "输入或选择日期的控件，内置日、周、月、季、年五种选择面板以及双面板范围选择 RangePicker，支持预设快捷项与日期时间混合选择。",
    en: "Date input and calendar picker supporting date, week, month, quarter, and year modes, RangePicker, presets, and combined time selection.",
  },
  whenToUse: {
    zh: [
      "需要用户在表单中录入具体日期、周、月、季度或年份时。",
      "需要通过可视化日历面板快速选取起止日期范围（RangePicker）或快捷预设区间时。",
      "需要根据业务规则禁用不可选日期（disabledDate）或自定义单元格高亮（cellRender）时。",
    ],
    en: [
      "When users need to enter a specific date, week, month, quarter, or year inside a form.",
      "When users benefit from a visual dual-panel RangePicker or quick preset buttons to choose a date range.",
      "When you need to disable dates based on business rules (disabledDate) or decorate cells (cellRender).",
    ],
  },
  demos: [
    {
      id: "basic-modes",
      title: { zh: "基本用法与选择粒度", en: "Basic & Picker Modes" },
      description: {
        zh: "通过 picker 属性切换日、周、月、季、年选择模式，也可直接使用 WeekPicker、MonthPicker、QuarterPicker、YearPicker。",
        en: "Switch between date, week, month, quarter, and year modes via picker or use the shorthand sub-components.",
      },
      code: `import { DatePicker, message, Space } from "sui";

export default function App() {
  const handleChange = (_date: Date | null, dateString: string) => {
    message.info(dateString ? \`Selected: \${dateString}\` : "Cleared");
  };

  return (
    <Space direction="vertical" size="middle">
      <DatePicker onChange={handleChange} style={{ width: "220px" }} />
      <DatePicker picker="week" onChange={handleChange} style={{ width: "220px" }} />
      <DatePicker picker="month" onChange={handleChange} style={{ width: "220px" }} />
      <DatePicker picker="quarter" onChange={handleChange} style={{ width: "220px" }} />
      <DatePicker picker="year" onChange={handleChange} style={{ width: "220px" }} />
    </Space>
  );
}`,
      render: () => (
        <Space direction="vertical" size="middle">
          <DatePicker onChange={handleDateChange} style={{ width: "220px" }} />
          <DatePicker picker="week" onChange={handleDateChange} style={{ width: "220px" }} />
          <DatePicker picker="month" onChange={handleDateChange} style={{ width: "220px" }} />
          <DatePicker picker="quarter" onChange={handleDateChange} style={{ width: "220px" }} />
          <DatePicker picker="year" onChange={handleDateChange} style={{ width: "220px" }} />
        </Space>
      ),
    },
    {
      id: "range-picker",
      title: { zh: "范围选择器", en: "RangePicker" },
      description: {
        zh: "通过 DatePicker.RangePicker 选择起止日期范围，支持按日、周、月、季、年选择。",
        en: "Pick a start and end range with DatePicker.RangePicker across date, week, month, quarter, and year granularities.",
      },
      code: `import { DatePicker, message, Space } from "sui";

export default function App() {
  return (
    <Space direction="vertical" size="middle">
      <DatePicker.RangePicker
        style={{ width: "300px" }}
        onChange={(_dates, strs) => {
          message.info(strs[0] && strs[1] ? \`\${strs[0]} ~ \${strs[1]}\` : "Cleared");
        }}
      />
      <DatePicker.RangePicker
        picker="month"
        placeholder={["Start month", "End month"]}
        style={{ width: "300px" }}
      />
      <DatePicker.RangePicker
        picker="year"
        placeholder={["Start year", "End year"]}
        style={{ width: "300px" }}
      />
    </Space>
  );
}`,
      render: () => (
        <Space direction="vertical" size="middle">
          <DatePicker.RangePicker
            style={{ width: "300px" }}
            onChange={(_dates, strs) => {
              message.info(
                strs[0] && strs[1] ? `${strs[0]} ~ ${strs[1]}` : t("已清空范围", "Cleared")
              );
            }}
          />
          <DatePicker.RangePicker
            picker="month"
            placeholder={[t("开始月份", "Start month"), t("结束月份", "End month")]}
            style={{ width: "300px" }}
          />
          <DatePicker.RangePicker
            picker="year"
            placeholder={[t("开始年份", "Start year"), t("结束年份", "End year")]}
            style={{ width: "300px" }}
          />
        </Space>
      ),
    },
    {
      id: "show-time",
      title: { zh: "日期时间选择", en: "Date & Time (showTime)" },
      description: {
        zh: "为 DatePicker 设置 showTime 可在同一浮层中同时选择日期和时分秒；RangePicker 设置 showTime 后会显示确认按钮并默认使用日期时间格式。",
        en: "Set showTime on DatePicker to pick date and time together. On RangePicker, showTime uses the datetime format and shows an OK footer button.",
      },
      code: `import { DatePicker, message, Space } from "sui";

export default function App() {
  return (
    <Space direction="vertical" size="middle">
      <DatePicker
        showTime
        placeholder="Select date and time"
        style={{ width: "240px" }}
        onChange={(_date, str) => message.info(\`Picked: \${str}\`)}
      />
      <DatePicker.RangePicker
        showTime
        placeholder={["Start datetime", "End datetime"]}
        style={{ width: "360px" }}
      />
    </Space>
  );
}`,
      render: () => (
        <Space direction="vertical" size="middle">
          <DatePicker
            showTime
            placeholder={t("选择日期时间", "Select date and time")}
            style={{ width: "240px" }}
            onChange={(_date, str) => message.info(t(`已选：${str}`, `Picked: ${str}`))}
          />
          <DatePicker.RangePicker
            showTime
            placeholder={[t("开始日期时间", "Start datetime"), t("结束日期时间", "End datetime")]}
            style={{ width: "360px" }}
          />
        </Space>
      ),
    },
    {
      id: "format",
      title: { zh: "自定义格式", en: "Custom Format" },
      description: {
        zh: "通过 format 指定日期展示与解析格式，例如 YYYY/MM/DD、DD-MM-YYYY 等。",
        en: "Customize display and parsing format using tokens such as YYYY/MM/DD or DD-MM-YYYY.",
      },
      code: `import { DatePicker, Space } from "sui";

export default function App() {
  return (
    <Space direction="vertical" size="middle">
      <DatePicker
        defaultValue={new Date(2026, 4, 15)}
        format="YYYY/MM/DD"
        style={{ width: "220px" }}
      />
      <DatePicker
        defaultValue={new Date(2026, 4, 15)}
        format="DD-MM-YYYY"
        style={{ width: "220px" }}
      />
      <DatePicker
        picker="month"
        defaultValue={new Date(2026, 4, 1)}
        format="YYYY/MM"
        style={{ width: "220px" }}
      />
    </Space>
  );
}`,
      render: () => (
        <Space direction="vertical" size="middle">
          <DatePicker
            defaultValue={new Date(2026, 4, 15)}
            format="YYYY/MM/DD"
            style={{ width: "220px" }}
          />
          <DatePicker
            defaultValue={new Date(2026, 4, 15)}
            format="DD-MM-YYYY"
            style={{ width: "220px" }}
          />
          <DatePicker
            picker="month"
            defaultValue={new Date(2026, 4, 1)}
            format="YYYY/MM"
            style={{ width: "220px" }}
          />
        </Space>
      ),
    },
    {
      id: "disabled-date",
      title: { zh: "不可选择日期", en: "Disabled Dates" },
      description: {
        zh: "通过 disabledDate 回调返回 true 禁用指定日期，例如禁止选择今天之前的日期或周末。",
        en: "Return true from disabledDate to prevent selecting past dates or weekends.",
      },
      code: `import { DatePicker, Space } from "sui";

const disablePast = (current: Date) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return current.getTime() < today.getTime();
};

const disableWeekends = (current: Date) => {
  const day = current.getDay();
  return day === 0 || day === 6;
};

export default function App() {
  return (
    <Space direction="vertical" size="middle">
      <DatePicker disabledDate={disablePast} placeholder="Future dates only" style={{ width: "240px" }} />
      <DatePicker disabledDate={disableWeekends} placeholder="Weekdays only" style={{ width: "240px" }} />
    </Space>
  );
}`,
      render: () => (
        <Space direction="vertical" size="middle">
          <DatePicker
            disabledDate={disablePast}
            placeholder={t("仅可选今天及以后", "Future dates only")}
            style={{ width: "240px" }}
          />
          <DatePicker
            disabledDate={disableWeekends}
            placeholder={t("仅可选工作日", "Weekdays only")}
            style={{ width: "240px" }}
          />
        </Space>
      ),
    },
    {
      id: "presets",
      title: { zh: "预设时间范围", en: "Presets" },
      description: {
        zh: "通过 presets 为单选日期或 RangePicker 添加左侧快捷选择列表，value 支持静态日期或惰性函数。",
        en: "Add quick preset buttons to DatePicker or RangePicker via presets. Values may be static or lazy functions.",
      },
      code: `import { DatePicker, Space, type DatePickerPreset } from "sui";

const daysAgo = (days: number) => {
  const d = new Date();
  d.setDate(d.getDate() - days);
  return d;
};

const singlePresets: DatePickerPreset<Date>[] = [
  { label: "Today", value: () => new Date() },
  { label: "Yesterday", value: () => daysAgo(1) },
  { label: "Last Week", value: () => daysAgo(7) },
];

const rangePresets: DatePickerPreset<[Date, Date]>[] = [
  { label: "Last 7 Days", value: () => [daysAgo(7), new Date()] },
  { label: "Last 30 Days", value: () => [daysAgo(30), new Date()] },
  { label: "Last 90 Days", value: () => [daysAgo(90), new Date()] },
];

export default function App() {
  return (
    <Space direction="vertical" size="middle">
      <DatePicker presets={singlePresets} placeholder="Pick with presets" style={{ width: "240px" }} />
      <DatePicker.RangePicker presets={rangePresets} style={{ width: "300px" }} />
    </Space>
  );
}`,
      render: () => (
        <Space direction="vertical" size="middle">
          <DatePicker
            presets={[
              { label: t("今天", "Today"), value: () => new Date() },
              { label: t("昨天", "Yesterday"), value: () => daysAgo(1) },
              { label: t("一周前", "Last Week"), value: () => daysAgo(7) },
            ]}
            placeholder={t("带快捷预设", "Pick with presets")}
            style={{ width: "240px" }}
          />
          <DatePicker.RangePicker
            presets={[
              { label: t("最近 7 天", "Last 7 Days"), value: () => [daysAgo(7), new Date()] },
              { label: t("最近 30 天", "Last 30 Days"), value: () => [daysAgo(30), new Date()] },
              { label: t("最近 90 天", "Last 90 Days"), value: () => [daysAgo(90), new Date()] },
            ]}
            style={{ width: "300px" }}
          />
        </Space>
      ),
    },
    {
      id: "sizes-variants",
      title: { zh: "三种尺寸与四种变体", en: "Sizes & Variants" },
      description: {
        zh: "支持 small / middle / large 三种尺寸，以及 outlined / filled / borderless / underlined 四种外观变体。",
        en: "Supports small, middle, and large sizes alongside outlined, filled, borderless, and underlined variants.",
      },
      code: `import { DatePicker, Flex, Space } from "sui";

export default function App() {
  return (
    <Space direction="vertical" size="middle">
      <Flex gap="small" wrap align="center">
        <DatePicker size="small" placeholder="Small" style={{ width: "160px" }} />
        <DatePicker size="middle" placeholder="Middle" style={{ width: "160px" }} />
        <DatePicker size="large" placeholder="Large" style={{ width: "160px" }} />
      </Flex>
      <Flex gap="small" wrap>
        <DatePicker variant="outlined" placeholder="Outlined" style={{ width: "160px" }} />
        <DatePicker variant="filled" placeholder="Filled" style={{ width: "160px" }} />
        <DatePicker variant="borderless" placeholder="Borderless" style={{ width: "160px" }} />
        <DatePicker variant="underlined" placeholder="Underlined" style={{ width: "160px" }} />
      </Flex>
    </Space>
  );
}`,
      render: () => (
        <Space direction="vertical" size="middle">
          <Flex gap="small" wrap align="center">
            <DatePicker size="small" placeholder="Small" style={{ width: "160px" }} />
            <DatePicker size="middle" placeholder="Middle" style={{ width: "160px" }} />
            <DatePicker size="large" placeholder="Large" style={{ width: "160px" }} />
          </Flex>
          <Flex gap="small" wrap>
            <DatePicker variant="outlined" placeholder="Outlined" style={{ width: "160px" }} />
            <DatePicker variant="filled" placeholder="Filled" style={{ width: "160px" }} />
            <DatePicker variant="borderless" placeholder="Borderless" style={{ width: "160px" }} />
            <DatePicker variant="underlined" placeholder="Underlined" style={{ width: "160px" }} />
          </Flex>
        </Space>
      ),
    },
    {
      id: "status-disabled",
      title: { zh: "校验状态与禁用态", en: "Status & Disabled" },
      description: {
        zh: "通过 status 设置 error / warning 校验态，通过 disabled 或 readOnly 限制输入。注：当前 DatePicker 未实现 needConfirm 属性，开启 showTime 时会内置确认按钮。",
        en: "Apply error or warning validation status, or lock input with disabled/readOnly. Note: DatePicker does not expose needConfirm; showTime renders a built-in OK confirmation button.",
      },
      code: `import { DatePicker, Flex, Space } from "sui";

export default function App() {
  return (
    <Space direction="vertical" size="middle">
      <Flex gap="small" wrap>
        <DatePicker status="error" placeholder="Error status" style={{ width: "180px" }} />
        <DatePicker status="warning" placeholder="Warning status" style={{ width: "180px" }} />
      </Flex>
      <Flex gap="small" wrap>
        <DatePicker.RangePicker status="error" style={{ width: "260px" }} />
        <DatePicker.RangePicker status="warning" style={{ width: "260px" }} />
      </Flex>
      <Flex gap="small" wrap>
        <DatePicker disabled defaultValue={new Date(2026, 4, 1)} style={{ width: "180px" }} />
        <DatePicker readOnly defaultValue={new Date(2026, 4, 1)} style={{ width: "180px" }} />
      </Flex>
    </Space>
  );
}`,
      render: () => (
        <Space direction="vertical" size="middle">
          <Flex gap="small" wrap>
            <DatePicker status="error" placeholder="Error status" style={{ width: "180px" }} />
            <DatePicker status="warning" placeholder="Warning status" style={{ width: "180px" }} />
          </Flex>
          <Flex gap="small" wrap>
            <DatePicker.RangePicker status="error" style={{ width: "260px" }} />
            <DatePicker.RangePicker status="warning" style={{ width: "260px" }} />
          </Flex>
          <Flex gap="small" wrap>
            <DatePicker disabled defaultValue={new Date(2026, 4, 1)} style={{ width: "180px" }} />
            <DatePicker readOnly defaultValue={new Date(2026, 4, 1)} style={{ width: "180px" }} />
          </Flex>
        </Space>
      ),
    },
    {
      id: "cell-render-controlled",
      title: { zh: "受控模式与自定义单元格", en: "Controlled & cellRender" },
      description: {
        zh: "结合 value/onChange 实现受控状态，使用 cellRender 高亮每月 1 号等特殊日期。注：当前 DatePicker 暂未提供 renderExtraFooter 属性。",
        en: "Manage state externally with value/onChange and customize calendar cells via cellRender. Note: renderExtraFooter is not yet exposed on DatePicker.",
      },
      code: `import { createSignal } from "solid-js";
import { DatePicker, Space, Typography } from "sui";

export default function App() {
  const [date, setDate] = createSignal<Date | null>(new Date(2026, 4, 15));
  const [label, setLabel] = createSignal<string>("2026-05-15");

  return (
    <Space direction="vertical" size="small">
      <DatePicker
        value={date()}
        showToday={false}
        style={{ width: "240px" }}
        onChange={(next, str) => {
          setDate(next);
          setLabel(str || "Empty");
        }}
        cellRender={(current, info) => {
          if (current.getDate() === 1) {
            return (
              <div
                style={{
                  border: "1px solid var(--s-primary)",
                  "border-radius": "50%",
                  display: "inline-flex",
                  "align-items": "center",
                  "justify-content": "center",
                  width: "24px",
                  height: "24px",
                }}
              >
                {current.getDate()}
              </div>
            );
          }
          return info.originNode;
        }}
      />
      <Typography.Text type="secondary">Controlled value: {label()}</Typography.Text>
    </Space>
  );
}`,
      render: () => {
        const [date, setDate] = createSignal<Date | null>(new Date(2026, 4, 15));
        const [label, setLabel] = createSignal<string>("2026-05-15");
        return (
          <Space direction="vertical" size="small">
            <DatePicker
              value={date()}
              showToday={false}
              style={{ width: "240px" }}
              onChange={(next, str) => {
                setDate(next);
                setLabel(str || "");
              }}
              cellRender={(current, info) => {
                if (current.getDate() === 1) {
                  return (
                    <div
                      style={{
                        border: "1px solid var(--s-primary)",
                        "border-radius": "50%",
                        display: "inline-flex",
                        "align-items": "center",
                        "justify-content": "center",
                        width: "24px",
                        height: "24px",
                      }}
                    >
                      {current.getDate()}
                    </div>
                  );
                }
                return info.originNode;
              }}
            />
            <Typography.Text type="secondary">
              {t("受控值：", "Controlled value: ")}
              {label() || t("空", "Empty")}
            </Typography.Text>
          </Space>
        );
      },
    },
  ],
  props: [
    {
      name: "value",
      description: { zh: "受控日期值", en: "Controlled date value" },
      type: "Date | string | number | null | undefined",
    },
    {
      name: "defaultValue",
      description: { zh: "默认日期值", en: "Initial date value" },
      type: "Date | string | number | null | undefined",
    },
    {
      name: "picker",
      description: { zh: "选择器类型", en: "Picker granularity mode" },
      type: '"date" | "week" | "month" | "quarter" | "year"',
      default: '"date"',
    },
    {
      name: "format",
      description: { zh: "展示和解析的日期格式字符串", en: "Date display and parse format string" },
      type: "string",
    },
    {
      name: "showTime",
      description: {
        zh: "增加时间选择功能（仅 date 模式展示时间列）",
        en: "Enable combined time selection panel in date mode",
      },
      type: "boolean",
      default: "false",
    },
    {
      name: "showToday",
      description: {
        zh: "是否展示底部“今天/此刻”按钮",
        en: "Show the footer Today/Now shortcut button",
      },
      type: "boolean",
      default: "true",
    },
    {
      name: "placeholder",
      description: { zh: "输入框占位文本", en: "Input placeholder text" },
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
      description: { zh: "输入框大小", en: "Input size" },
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
      description: { zh: "禁用", en: "Disable the picker" },
      type: "boolean",
      default: "false",
    },
    {
      name: "readOnly",
      description: { zh: "只读", en: "Set input as read-only and prevent opening popup" },
      type: "boolean",
      default: "false",
    },
    {
      name: "placement",
      description: { zh: "浮层预设位置", en: "Dropdown popup placement" },
      type: "PopupPlacement",
      default: '"bottomLeft"',
    },
    {
      name: "open",
      description: { zh: "控制浮层显隐", en: "Controlled dropdown open state" },
      type: "boolean",
    },
    {
      name: "defaultOpen",
      description: { zh: "默认是否展开浮层", en: "Initial dropdown open state" },
      type: "boolean",
      default: "false",
    },
    {
      name: "presets",
      description: {
        zh: "预设时间快捷选择列表",
        en: "Quick preset shortcuts displayed alongside the panel",
      },
      type: "DatePickerPreset<Date>[]",
    },
    {
      name: "disabledDate",
      description: {
        zh: "不可选择的日期判断函数",
        en: "Predicate returning true for disabled dates",
      },
      type: "(date: Date) => boolean",
    },
    {
      name: "cellRender",
      description: {
        zh: "自定义日期单元格内容渲染",
        en: "Custom renderer for date cells",
      },
      type: "(current: Date, info: { originNode: JSX.Element; type: string }) => JSX.Element",
    },
    {
      name: "onChange",
      description: { zh: "日期变化时的回调", en: "Callback invoked when selected date changes" },
      type: "(date: Date | null, dateString: string) => void",
    },
    {
      name: "onOpenChange",
      description: {
        zh: "弹出日历和关闭日历的回调",
        en: "Callback invoked when dropdown opens or closes",
      },
      type: "(open: boolean) => void",
    },
    {
      name: "onPanelChange",
      description: {
        zh: "日历面板视图切换时的回调",
        en: "Callback invoked when panel view date changes",
      },
      type: "(date: Date, mode: PickerMode) => void",
    },
    {
      name: "prefixCls",
      description: { zh: "自定义类名前缀", en: "Custom class name prefix" },
      type: "string",
    },
    {
      name: "id",
      description: { zh: "输入框 id", en: "HTML id passed to the input element" },
      type: "string",
    },
    {
      name: "classes",
      description: { zh: "语义化插槽类名映射", en: "Semantic slot class name overrides" },
      type: "Partial<Record<DatePickerSlots, string>>",
    },
    {
      name: "styles",
      description: { zh: "语义化插槽样式映射", en: "Semantic slot inline style overrides" },
      type: "Partial<Record<DatePickerSlots, JSX.CSSProperties>>",
    },
  ],
  extraTables: [
    {
      id: "date-range-picker",
      title: { zh: "DatePicker.RangePicker", en: "DatePicker.RangePicker" },
      description: {
        zh: "继承 DatePickerProps（除 value、defaultValue、onChange、placeholder、presets 外），覆盖以下范围选择属性。",
        en: "Extends DatePickerProps (omitting value, defaultValue, onChange, placeholder, and presets) with range-specific signatures.",
      },
      props: [
        {
          name: "value",
          description: { zh: "受控起止日期元组", en: "Controlled start/end date tuple" },
          type: "[DateInput, DateInput] | null",
        },
        {
          name: "defaultValue",
          description: { zh: "默认起止日期元组", en: "Initial start/end date tuple" },
          type: "[DateInput, DateInput] | null",
        },
        {
          name: "placeholder",
          description: { zh: "起止输入框占位文本元组", en: "Start/end placeholder tuple" },
          type: "[string, string]",
        },
        {
          name: "presets",
          description: { zh: "范围预设列表", en: "Preset date range shortcuts" },
          type: "DatePickerPreset<[Date, Date]>[]",
        },
        {
          name: "onChange",
          description: {
            zh: "起止范围变化时的回调",
            en: "Callback invoked when the selected range changes",
          },
          type: "(dates: [Date | null, Date | null] | null, dateStrings: [string, string]) => void",
        },
      ],
    },
    {
      id: "date-picker-preset",
      title: { zh: "DatePickerPreset<T>", en: "DatePickerPreset<T>" },
      description: {
        zh: "预设项配置对象，单选为 DatePickerPreset<Date>，范围选择为 DatePickerPreset<[Date, Date]>。",
        en: "Preset shortcut definition for DatePicker (T = Date) and RangePicker (T = [Date, Date]).",
      },
      props: [
        {
          name: "label",
          description: { zh: "预设按钮显示文本或节点", en: "Preset button label" },
          type: "JSX.Element",
        },
        {
          name: "value",
          description: {
            zh: "静态日期/范围值，或点击时计算的工厂函数",
            en: "Static value or lazy factory evaluated when clicked",
          },
          type: "T | (() => T)",
        },
      ],
    },
  ],
  semanticSlots: [
    {
      slot: "root",
      description: { zh: "选择器根容器", en: "Root picker wrapper element" },
    },
    {
      slot: "input",
      description: { zh: "输入框包裹容器", en: "Input wrapper container" },
    },
    {
      slot: "suffix",
      description: { zh: "右侧图标与清除按钮区域", en: "Suffix icon and clear button wrapper" },
    },
    {
      slot: "popup",
      description: { zh: "日历下拉浮层容器", en: "Dropdown calendar overlay container" },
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
      description: { zh: "日历浮层背景色", en: "Calendar dropdown background" },
      type: "color",
      default: "#ffffff / #1f1f1f",
    },
    {
      name: "--s-primary",
      description: { zh: "选中日期与今日边框主色", en: "Selected cell and today ring color" },
      type: "color",
      default: "#1677ff / #1668dc",
    },
    {
      name: "--s-primary-bg",
      description: { zh: "范围区间高亮背景色", en: "In-range highlight background" },
      type: "color",
      default: "#e6f4ff / #111a2c",
    },
    {
      name: "--s-control-height",
      description: { zh: "默认尺寸高度", en: "Default control height" },
      type: "size",
      default: "32px",
    },
    {
      name: "--s-radius",
      description: { zh: "输入框圆角", en: "Control border radius" },
      type: "size",
      default: "6px",
    },
    {
      name: "--s-color-split",
      description: {
        zh: "面板头部、预设与底部边框分隔色",
        en: "Panel header/preset/footer divider color",
      },
      type: "color",
      default: "rgba(5,5,5,0.06)",
    },
    {
      name: "--s-shadow-secondary",
      description: { zh: "下拉面板阴影", en: "Dropdown panel shadow" },
      type: "shadow",
      default: "0 6px 16px rgba(0,0,0,0.08)...",
    },
  ],
  faq: [
    {
      question: {
        zh: "DatePicker 是否支持 needConfirm 或 renderExtraFooter？",
        en: "Does DatePicker support needConfirm or renderExtraFooter?",
      },
      answer: {
        zh: "当前版本中 needConfirm 和 renderExtraFooter 仅在 TimePicker 中提供；DatePicker 在开启 showTime 时会自动显示底部确定按钮，并可通过 cellRender 自定义日期单元格。",
        en: "Currently needConfirm and renderExtraFooter are exposed on TimePicker only. DatePicker automatically renders an OK footer button when showTime is enabled, and supports cellRender for custom cell output.",
      },
    },
    {
      question: {
        zh: "RangePicker 设置 showTime 时会显示时间选择列吗？",
        en: "Does RangePicker render inline time columns when showTime is set?",
      },
      answer: {
        zh: "目前 RangePicker 开启 showTime 会切换为日期时间格式并展示底部 OK 按钮，但双日历面板内暂未渲染独立 TimePanel 列；如需精确挑选起止时分秒，可搭配 TimePicker.RangePicker 使用。",
        en: "Currently RangePicker with showTime switches to the datetime format and shows an OK button, without embedded TimePanel columns. Pair with TimePicker.RangePicker when granular start/end time wheels are required.",
      },
    },
  ],
};
