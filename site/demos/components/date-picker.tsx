import { createSignal } from "solid-js";
import { DatePicker, Flex, Radio, Select, Space, Typography, type PickerMode } from "@s-design/sui";
import { t } from "../../state";
import type { ComponentDoc } from "../types";

export const datePickerDoc: ComponentDoc = {
  name: "DatePicker",
  slug: "date-picker",
  category: "data-entry",
  importName: "DatePicker",
  subComponents: [
    "DatePicker.RangePicker",
    "DatePicker.WeekPicker",
    "DatePicker.MonthPicker",
    "DatePicker.QuarterPicker",
    "DatePicker.YearPicker",
  ],
  title: { zh: "日期选择框", en: "DatePicker" },
  description: {
    zh: "输入或选择日期的控件，支持单选、范围、多选、日期时间、周/月/季度/年切换、valueFormat、预设范围、限定范围、定制单元格/面板与语义化样式。",
    en: "A date input and calendar popup supporting single, range, multiple, datetime, week/month/quarter/year pickers, valueFormat, presets, min/max bounds, custom cells/panels, and semantic styling.",
  },
  whenToUse: {
    zh: ["当用户需要输入一个日期或日期区间时使用。"],
    en: ["When users need to pick a date, time, or date range from a calendar popup."],
  },
  howToUse: {
    description: {
      zh: "直接使用 <DatePicker /> 或 <DatePicker.RangePicker />，支持通过 valueFormat 输出格式化字符串。",
      en: "Render <DatePicker /> or <DatePicker.RangePicker />. Optionally set valueFormat to emit formatted strings.",
    },
    code: `import { DatePicker } from "@s-design/sui";

export default function App() {
  return <DatePicker />;
}`,
  },
  demos: [
    {
      id: "basic",
      title: { zh: "基本", en: "Basic" },
      description: {
        zh: "基本使用，包含 date/week/month/quarter/year。",
        en: "Basic date, week, month, quarter, and year pickers.",
      },
      code: `import { DatePicker, Space } from "@s-design/sui";

export default function App() {
  return (
    <Space direction="vertical">
      <DatePicker />
      <DatePicker picker="week" />
      <DatePicker picker="month" />
      <DatePicker picker="quarter" />
      <DatePicker picker="year" />
    </Space>
  );
}`,
      render: () => (
        <Flex vertical gap="small" align="start">
          <DatePicker />
          <DatePicker picker="week" />
          <DatePicker picker="month" />
          <DatePicker picker="quarter" />
          <DatePicker picker="year" />
        </Flex>
      ),
    },
    {
      id: "range-picker",
      title: { zh: "范围选择器", en: "Range Picker" },
      description: { zh: "通过范围选择器选择时间段。", en: "Pick a date range with RangePicker." },
      code: `import { DatePicker, Flex } from "@s-design/sui";

export default function App() {
  return (
    <Flex vertical gap="small">
      <DatePicker.RangePicker />
      <DatePicker.RangePicker showTime />
      <DatePicker.RangePicker picker="month" />
    </Flex>
  );
}`,
      render: () => (
        <Flex vertical gap="small" align="start">
          <DatePicker.RangePicker />
          <DatePicker.RangePicker showTime />
          <DatePicker.RangePicker picker="month" />
        </Flex>
      ),
    },
    {
      id: "multiple",
      title: { zh: "多选", en: "Multiple" },
      description: {
        zh: "多选日期并以标签形式展示，支持自动换行、maxTagCount 折叠以及不同尺寸。",
        en: "Select multiple dates displayed as tags with natural wrapping, maxTagCount collapse, and size variants.",
      },
      code: `import { DatePicker, Flex } from "@s-design/sui";

export default function App() {
  return (
    <Flex vertical gap="small" align="start">
      <DatePicker
        multiple
        defaultValue={["2026-05-01", "2026-05-10"]}
        style={{ width: "320px" }}
      />
      <DatePicker
        multiple
        maxTagCount="responsive"
        defaultValue={["2026-05-01", "2026-05-04", "2026-05-10", "2026-05-15"]}
        style={{ width: "320px" }}
      />
      <DatePicker
        multiple
        size="small"
        defaultValue={["2026-05-01", "2026-05-10"]}
        style={{ width: "320px" }}
      />
      <DatePicker
        multiple
        size="large"
        defaultValue={["2026-05-01", "2026-05-10"]}
        style={{ width: "320px" }}
      />
    </Flex>
  );
}`,
      render: () => (
        <Flex vertical gap="small" align="start">
          <DatePicker
            multiple
            defaultValue={["2026-05-01", "2026-05-10"]}
            style={{ width: "320px" }}
          />
          <DatePicker
            multiple
            maxTagCount="responsive"
            defaultValue={["2026-05-01", "2026-05-04", "2026-05-10", "2026-05-15"]}
            style={{ width: "320px" }}
          />
          <DatePicker
            multiple
            size="small"
            defaultValue={["2026-05-01", "2026-05-10"]}
            style={{ width: "320px" }}
          />
          <DatePicker
            multiple
            size="large"
            defaultValue={["2026-05-01", "2026-05-10"]}
            style={{ width: "320px" }}
          />
        </Flex>
      ),
    },
    {
      id: "needConfirm",
      title: { zh: "选择确认", en: "Need Confirm" },
      description: {
        zh: "开启 needConfirm 后需点击确定按钮提交更改。",
        en: "Require clicking OK to commit selection.",
      },
      code: `import { DatePicker } from "@s-design/sui";

export default function App() {
  return <DatePicker needConfirm />;
}`,
      render: () => <DatePicker needConfirm />,
    },
    {
      id: "switchable",
      title: { zh: "切换不同的选择器", en: "Switchable picker" },
      description: {
        zh: "动态切换 date / week / month / quarter / year。",
        en: "Switch between date, week, month, quarter, and year pickers.",
      },
      code: `import { createSignal } from "solid-js";
import { DatePicker, Select, Space, type PickerMode } from "@s-design/sui";

export default function App() {
  const [type, setType] = createSignal<PickerMode>("date");
  return (
    <Space>
      <Select
        value={type()}
        onChange={(v) => setType(v as PickerMode)}
        style={{ width: "120px" }}
        options={[
          { value: "date", label: "Date" },
          { value: "week", label: "Week" },
          { value: "month", label: "Month" },
          { value: "quarter", label: "Quarter" },
          { value: "year", label: "Year" },
        ]}
      />
      <DatePicker picker={type()} />
    </Space>
  );
}`,
      render: () => {
        const [type, setType] = createSignal<PickerMode>("date");
        return (
          <Space wrap>
            <Select
              value={type()}
              onChange={(v) => setType(v as PickerMode)}
              style={{ width: "120px" }}
              options={[
                { value: "date", label: "Date" },
                { value: "week", label: "Week" },
                { value: "month", label: "Month" },
                { value: "quarter", label: "Quarter" },
                { value: "year", label: "Year" },
              ]}
            />
            <DatePicker picker={type()} />
          </Space>
        );
      },
    },
    {
      id: "format",
      title: { zh: "日期格式", en: "Date Format" },
      description: {
        zh: "通过 format 自定义显示格式。",
        en: "Customize display format via format prop.",
      },
      code: `import { DatePicker, Flex } from "@s-design/sui";

export default function App() {
  return (
    <Flex vertical gap="small" align="start">
      <DatePicker defaultValue="2026/05/01" format="YYYY/MM/DD" />
      <DatePicker defaultValue="01/05/2026" format="DD/MM/YYYY" />
    </Flex>
  );
}`,
      render: () => (
        <Flex vertical gap="small" align="start">
          <DatePicker defaultValue="2026/05/01" format="YYYY/MM/DD" />
          <DatePicker defaultValue="01/05/2026" format="DD/MM/YYYY" />
        </Flex>
      ),
    },
    {
      id: "value-format",
      title: { zh: "值格式化", en: "Value Format" },
      description: {
        zh: "设置 valueFormat 后 onChange 直接返回指定格式字符串。",
        en: "Emit formatted strings from onChange when valueFormat is configured.",
      },
      code: `import { createSignal } from "solid-js";
import { DatePicker, Space, Typography } from "@s-design/sui";

export default function App() {
  const [val, setVal] = createSignal("2026-05-10");
  return (
    <Space align="center">
      <DatePicker valueFormat="YYYY-MM-DD" value={val()} onChange={(v) => setVal(String(v ?? ""))} />
      <Typography.Text>{val()}</Typography.Text>
    </Space>
  );
}`,
      render: () => {
        const [val, setVal] = createSignal("2026-05-10");
        return (
          <Space align="center" wrap>
            <DatePicker
              valueFormat="YYYY-MM-DD"
              value={val()}
              onChange={(v) => setVal(String(v ?? ""))}
            />
            <Typography.Text>{val()}</Typography.Text>
          </Space>
        );
      },
    },
    {
      id: "time",
      title: { zh: "日期时间选择", en: "Choose Time" },
      description: {
        zh: "开启 showTime 提供时间选择面板。",
        en: "Enable time selection with showTime.",
      },
      code: `import { DatePicker, Flex } from "@s-design/sui";

export default function App() {
  return (
    <Flex vertical gap="small" align="start">
      <DatePicker showTime />
      <DatePicker.RangePicker showTime />
    </Flex>
  );
}`,
      render: () => (
        <Flex vertical gap="small" align="start">
          <DatePicker showTime />
          <DatePicker.RangePicker showTime />
        </Flex>
      ),
    },
    {
      id: "mask",
      title: { zh: "格式对齐", en: "Mask Format" },
      description: {
        zh: "指定格式并开启 inputReadOnly 控制输入行为。",
        en: "Use format with inputReadOnly for structured input.",
      },
      code: `import { DatePicker } from "@s-design/sui";

export default function App() {
  return <DatePicker format="YYYY-MM-DD" inputReadOnly defaultValue="2026-05-10" />;
}`,
      render: () => <DatePicker format="YYYY-MM-DD" inputReadOnly defaultValue="2026-05-10" />,
    },
    {
      id: "date-range",
      title: { zh: "日期限定范围", en: "Min and Max Date" },
      description: {
        zh: "通过 minDate 与 maxDate 限定可选日期区间。",
        en: "Restrict selectable range via minDate and maxDate.",
      },
      code: `import { DatePicker } from "@s-design/sui";

export default function App() {
  return <DatePicker minDate="2026-05-05" maxDate="2026-05-20" defaultValue="2026-05-10" />;
}`,
      render: () => (
        <DatePicker minDate="2026-05-05" maxDate="2026-05-20" defaultValue="2026-05-10" />
      ),
    },
    {
      id: "disabled",
      title: { zh: "禁用", en: "Disabled" },
      description: { zh: "禁用选择框。", en: "Disabled picker state." },
      code: `import { DatePicker, Flex } from "@s-design/sui";

export default function App() {
  return (
    <Flex vertical gap="small" align="start">
      <DatePicker defaultValue="2026-05-01" disabled />
      <DatePicker.RangePicker defaultValue={["2026-05-01", "2026-05-10"]} disabled />
    </Flex>
  );
}`,
      render: () => (
        <Flex vertical gap="small" align="start">
          <DatePicker defaultValue="2026-05-01" disabled />
          <DatePicker.RangePicker defaultValue={["2026-05-01", "2026-05-10"]} disabled />
        </Flex>
      ),
    },
    {
      id: "disabled-date",
      title: { zh: "不可选择日期和时间", en: "Disabled Date" },
      description: {
        zh: "使用 disabledDate 禁用周末或特定日期。",
        en: "Disable specific dates using disabledDate.",
      },
      code: `import { DatePicker } from "@s-design/sui";

export default function App() {
  return <DatePicker disabledDate={(d) => d.getDay() === 0 || d.getDay() === 6} />;
}`,
      render: () => <DatePicker disabledDate={(d) => d.getDay() === 0 || d.getDay() === 6} />,
    },
    {
      id: "allow-empty",
      title: { zh: "允许留空", en: "Allow Empty" },
      description: {
        zh: "通过 allowEmpty 允许范围选择器部分留空。",
        en: "Allow start or end field to remain empty.",
      },
      code: `import { DatePicker } from "@s-design/sui";

export default function App() {
  return <DatePicker.RangePicker allowEmpty={[false, true]} placeholder={["Start", "Optional End"]} />;
}`,
      render: () => (
        <DatePicker.RangePicker
          allowEmpty={[false, true]}
          placeholder={["Start", "Optional End"]}
        />
      ),
    },
    {
      id: "select-in-range",
      title: { zh: "选择不超过一定的范围", en: "Select range dates in 7 days" },
      description: {
        zh: "配合 RangePicker 提示可选窗口。",
        en: "Guide users to pick dates within a bounded span.",
      },
      code: `import { DatePicker } from "@s-design/sui";

export default function App() {
  return <DatePicker.RangePicker minDate="2026-05-01" maxDate="2026-05-14" />;
}`,
      render: () => <DatePicker.RangePicker minDate="2026-05-01" maxDate="2026-05-14" />,
    },
    {
      id: "preset-ranges",
      title: { zh: "预设范围", en: "Preset Ranges" },
      description: {
        zh: "通过 presets 提供快捷日期选项。",
        en: "Provide quick preset dates or ranges.",
      },
      code: `import { DatePicker, Flex } from "@s-design/sui";

export default function App() {
  return (
    <Flex vertical gap="small" align="start">
      <DatePicker presets={[{ label: "Today", value: () => new Date() }]} />
      <DatePicker.RangePicker
        presets={[
          { label: "Last 7 Days", value: () => [new Date(Date.now() - 6 * 86400000), new Date()] },
        ]}
      />
    </Flex>
  );
}`,
      render: () => (
        <Flex vertical gap="small" align="start">
          <DatePicker
            presets={[
              { label: t("今天", "Today"), value: () => new Date() },
              { label: t("昨天", "Yesterday"), value: () => new Date(Date.now() - 86400000) },
            ]}
          />
          <DatePicker.RangePicker
            presets={[
              {
                label: t("近 7 天", "Last 7 Days"),
                value: () => [new Date(Date.now() - 6 * 86400000), new Date()],
              },
              {
                label: t("近 30 天", "Last 30 Days"),
                value: () => [new Date(Date.now() - 29 * 86400000), new Date()],
              },
            ]}
          />
        </Flex>
      ),
    },
    {
      id: "extra-footer",
      title: { zh: "额外的页脚", en: "Extra Footer" },
      description: {
        zh: "通过 renderExtraFooter 添加面板底部自定义区域。",
        en: "Add extra footer content via renderExtraFooter.",
      },
      code: `import { DatePicker } from "@s-design/sui";

export default function App() {
  return <DatePicker renderExtraFooter={() => <span>Extra footer</span>} />;
}`,
      render: () => (
        <DatePicker renderExtraFooter={() => <span>{t("额外的页脚内容", "Extra footer")}</span>} />
      ),
    },
    {
      id: "size",
      title: { zh: "三种大小", en: "Three Sizes" },
      description: { zh: "large、medium、small 三种尺寸。", en: "Large, medium, and small sizes." },
      code: `import { DatePicker, Flex } from "@s-design/sui";

export default function App() {
  return (
    <Flex vertical gap="small" align="start">
      <DatePicker size="large" />
      <DatePicker size="medium" />
      <DatePicker size="small" />
    </Flex>
  );
}`,
      render: () => (
        <Flex vertical gap="small" align="start">
          <DatePicker size="large" />
          <DatePicker size="medium" />
          <DatePicker size="small" />
        </Flex>
      ),
    },
    {
      id: "cell-render",
      title: { zh: "定制单元格", en: "Customized cell rendering" },
      description: {
        zh: "通过 cellRender 自定义日期单元格样式。",
        en: "Customize date cell appearance with cellRender.",
      },
      code: `import { DatePicker } from "@s-design/sui";

export default function App() {
  return (
    <DatePicker
      cellRender={(cur, info) =>
        cur.getDate() === 1 ? (
          <div style={{ border: "1px solid #1677ff", "border-radius": "50%" }}>{info.originNode}</div>
        ) : (
          info.originNode
        )
      }
    />
  );
}`,
      render: () => (
        <DatePicker
          cellRender={(cur, info) =>
            cur.getDate() === 1 ? (
              <div style={{ border: "1px solid #1677ff", "border-radius": "50%" }}>
                {info.originNode}
              </div>
            ) : (
              info.originNode
            )
          }
        />
      ),
    },
    {
      id: "components",
      title: { zh: "定制面板", en: "Customized Panel" },
      description: {
        zh: "通过 panelRender 自定义包裹弹出面板。",
        en: "Customize the popup panel wrapper via panelRender.",
      },
      code: `import { DatePicker } from "@s-design/sui";

export default function App() {
  return (
    <DatePicker
      panelRender={(panel) => (
        <div style={{ "border-top": "3px solid #1677ff" }}>{panel}</div>
      )}
    />
  );
}`,
      render: () => (
        <DatePicker
          panelRender={(panel) => <div style={{ "border-top": "3px solid #1677ff" }}>{panel}</div>}
        />
      ),
    },
    {
      id: "external-panel",
      title: { zh: "外部使用面板", en: "External panel" },
      description: {
        zh: "受控展开/关闭日历面板。",
        en: "Control panel visibility externally with open and onOpenChange.",
      },
      code: `import { createSignal } from "solid-js";
import { DatePicker } from "@s-design/sui";

export default function App() {
  const [open, setOpen] = createSignal(false);
  return <DatePicker open={open()} onOpenChange={setOpen} placeholder="Controlled open" />;
}`,
      render: () => {
        const [open, setOpen] = createSignal(false);
        return <DatePicker open={open()} onOpenChange={setOpen} placeholder="Controlled open" />;
      },
    },
    {
      id: "buddhist-era",
      title: { zh: "佛历格式", en: "Buddhist Era Format" },
      description: {
        zh: "通过自定义 format 展示特定历法标签。",
        en: "Format date display with custom format strings.",
      },
      code: `import { DatePicker } from "@s-design/sui";

export default function App() {
  return <DatePicker defaultValue="2026-05-10" format="YYYY/MM/DD" />;
}`,
      render: () => <DatePicker defaultValue="2026-05-10" format="YYYY/MM/DD" />,
    },
    {
      id: "status",
      title: { zh: "自定义状态", en: "Status" },
      description: { zh: "校验状态：error / warning。", en: "Validation status: error / warning." },
      code: `import { DatePicker, Flex } from "@s-design/sui";

export default function App() {
  return (
    <Flex vertical gap="small" align="start">
      <DatePicker status="error" />
      <DatePicker status="warning" />
      <DatePicker.RangePicker status="error" />
    </Flex>
  );
}`,
      render: () => (
        <Flex vertical gap="small" align="start">
          <DatePicker status="error" />
          <DatePicker status="warning" />
          <DatePicker.RangePicker status="error" />
        </Flex>
      ),
    },
    {
      id: "variant",
      title: { zh: "形态变体", en: "Variants" },
      description: {
        zh: "outlined / filled / borderless / underlined。",
        en: "Outlined, filled, borderless, and underlined variants.",
      },
      code: `import { DatePicker, Space } from "@s-design/sui";

export default function App() {
  return (
    <Space wrap>
      <DatePicker variant="outlined" placeholder="Outlined" />
      <DatePicker variant="filled" placeholder="Filled" />
      <DatePicker variant="borderless" placeholder="Borderless" />
      <DatePicker variant="underlined" placeholder="Underlined" />
    </Space>
  );
}`,
      render: () => (
        <Space wrap>
          <DatePicker variant="outlined" placeholder="Outlined" />
          <DatePicker variant="filled" placeholder="Filled" />
          <DatePicker variant="borderless" placeholder="Borderless" />
          <DatePicker variant="underlined" placeholder="Underlined" />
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
      code: `import { DatePicker, Space } from "@s-design/sui";

export default function App() {
  return (
    <Space wrap>
      <DatePicker styles={{ root: { "border-color": "#1677ff" } }} />
      <DatePicker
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
          <DatePicker styles={{ root: { "border-color": "#1677ff" } }} />
          <DatePicker
            size="small"
            styles={({ props }) =>
              props.size === "small" ? { root: { "border-style": "dashed" } } : {}
            }
          />
        </Space>
      ),
    },
    {
      id: "placement",
      title: { zh: "弹出位置", en: "Placement" },
      description: { zh: "手动指定弹出的位置。", en: "Manually specify popup placement." },
      code: `import { createSignal } from "solid-js";
import { DatePicker, Flex, Radio } from "@s-design/sui";

export default function App() {
  const [placement, setPlacement] = createSignal<"topLeft" | "topRight" | "bottomLeft" | "bottomRight">("topLeft");
  return (
    <Flex vertical gap="small" align="start">
      <Radio.Group value={placement()} onChange={(e) => setPlacement(e.target.value as any)}>
        <Radio.Button value="topLeft">topLeft</Radio.Button>
        <Radio.Button value="topRight">topRight</Radio.Button>
        <Radio.Button value="bottomLeft">bottomLeft</Radio.Button>
        <Radio.Button value="bottomRight">bottomRight</Radio.Button>
      </Radio.Group>
      <DatePicker placement={placement()} />
    </Flex>
  );
}`,
      render: () => {
        const [placement, setPlacement] = createSignal<
          "topLeft" | "topRight" | "bottomLeft" | "bottomRight"
        >("topLeft");
        return (
          <Flex vertical gap="small" align="start">
            <Radio.Group
              value={placement()}
              onChange={(e) =>
                setPlacement(
                  e.target.value as "topLeft" | "topRight" | "bottomLeft" | "bottomRight"
                )
              }
            >
              <Radio.Button value="topLeft">topLeft</Radio.Button>
              <Radio.Button value="topRight">topRight</Radio.Button>
              <Radio.Button value="bottomLeft">bottomLeft</Radio.Button>
              <Radio.Button value="bottomRight">bottomRight</Radio.Button>
            </Radio.Group>
            <DatePicker placement={placement()} />
          </Flex>
        );
      },
    },
    {
      id: "suffix",
      title: { zh: "前后缀", en: "Prefix and Suffix" },
      description: { zh: "自定义 prefix 与 suffixIcon。", en: "Customize prefix and suffixIcon." },
      code: `import { DatePicker, Space } from "@s-design/sui";

export default function App() {
  return (
    <Space wrap>
      <DatePicker prefix="Date" />
      <DatePicker suffix="📅" />
    </Space>
  );
}`,
      render: () => (
        <Space wrap>
          <DatePicker prefix="Date" />
          <DatePicker suffix="📅" />
        </Space>
      ),
    },
  ],
  props: [
    {
      name: "allowClear",
      description: { zh: "显示清除按钮或配置", en: "Show clear button or config" },
      type: "boolean | DatePickerAllowClearConfig",
      default: "true",
    },
    {
      name: "cellRender",
      description: { zh: "自定义单元格内容", en: "Custom cell renderer" },
      type: "(current, info) => JSX.Element",
      default: "-",
    },
    {
      name: "classes",
      description: { zh: "语义化类名", en: "Semantic class names" },
      type: "Resolvable<DatePickerSemanticClasses>",
      default: "-",
    },
    {
      name: "components",
      description: { zh: "自定义组件覆盖配置", en: "Custom component overrides" },
      type: "DatePickerComponents",
      default: "-",
    },
    {
      name: "defaultPickerValue",
      description: { zh: "默认面板日期", en: "Default panel view date" },
      type: "DateInput",
      default: "-",
    },
    {
      name: "disabled",
      description: { zh: "禁用", en: "Disabled" },
      type: "boolean",
      default: "false",
    },
    {
      name: "disabledDate",
      description: { zh: "不可选择的日期", en: "Disable specific dates" },
      type: "(date: Date) => boolean",
      default: "-",
    },
    {
      name: "disabledTime",
      description: { zh: "不可选择的时间", en: "Disable specific times" },
      type: "(date: Date | null) => DatePickerDisabledTime",
      default: "-",
    },
    {
      name: "format",
      description: { zh: "显示格式", en: "Display format" },
      type: "string",
      default: '"YYYY-MM-DD"',
    },
    {
      name: "inputReadOnly",
      description: { zh: "输入框只读", en: "Readonly input" },
      type: "boolean",
      default: "false",
    },
    {
      name: "locale",
      description: { zh: "国际化配置", en: "Locale overrides" },
      type: "DatePickerLocale",
      default: "-",
    },
    {
      name: "maxDate",
      description: { zh: "最大可选日期", en: "Maximum date" },
      type: "DateInput",
      default: "-",
    },
    {
      name: "maxTagCount",
      description: {
        zh: "多选模式下最多显示的标签数，responsive 表示自适应单行折叠",
        en: "Max tag count to show in multiple mode; responsive collapses to fit one line",
      },
      type: 'number | "responsive"',
      default: "-",
    },
    {
      name: "maxTagPlaceholder",
      description: {
        zh: "隐藏标签时显示的占位内容",
        en: "Placeholder content for omitted tags in multiple mode",
      },
      type: "JSX.Element | ((omittedValues: Date[]) => JSX.Element)",
      default: "-",
    },
    {
      name: "minDate",
      description: { zh: "最小可选日期", en: "Minimum date" },
      type: "DateInput",
      default: "-",
    },
    {
      name: "mode",
      description: { zh: "日期面板的状态", en: "Controlled panel mode" },
      type: "DatePickerPanelMode",
      default: "-",
    },
    {
      name: "multiple",
      description: { zh: "是否多选", en: "Multiple selection" },
      type: "boolean",
      default: "false",
    },
    {
      name: "needConfirm",
      description: { zh: "需要点击确定按钮确认", en: "Require OK confirmation" },
      type: "boolean",
      default: "false",
    },
    {
      name: "onPanelChange",
      description: { zh: "日期面板变化时的回调", en: "Callback when panel mode or date changes" },
      type: "(date: Date, mode: DatePickerPanelMode) => void",
      default: "-",
    },
    {
      name: "onPickerValueChange",
      description: { zh: "面板视图日期变化回调", en: "Callback when panel view date changes" },
      type: "(date: Date, info: { source: 'reset' | 'panel' }) => void",
      default: "-",
    },
    {
      name: "panelRender",
      description: { zh: "自定义渲染面板", en: "Custom panel renderer" },
      type: "(panel) => JSX.Element",
      default: "-",
    },
    {
      name: "picker",
      description: { zh: "选择器类型", en: "Picker type" },
      type: '"date" | "week" | "month" | "quarter" | "year"',
      default: '"date"',
    },
    {
      name: "pickerValue",
      description: { zh: "受控面板日期", en: "Controlled panel view date" },
      type: "DateInput",
      default: "-",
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
      name: "preserveInvalidOnBlur",
      description: { zh: "失焦时是否保留无效输入", en: "Preserve invalid input text on blur" },
      type: "boolean",
      default: "false",
    },
    {
      name: "presets",
      description: { zh: "预设范围", en: "Preset values" },
      type: "DatePickerPreset[]",
      default: "-",
    },
    {
      name: "previewValue",
      description: { zh: "悬停预览范围高亮", en: "Preview highlighted range value on hover" },
      type: 'false | "hover"',
      default: '"hover"',
    },
    {
      name: "removeIcon",
      description: {
        zh: "多选模式下自定义标签移除图标",
        en: "Custom remove icon on tags in multiple mode",
      },
      type: "JSX.Element",
      default: "-",
    },
    {
      name: "renderExtraFooter",
      description: { zh: "额外页脚", en: "Extra footer renderer" },
      type: "(mode) => JSX.Element",
      default: "-",
    },
    {
      name: "showTime",
      description: { zh: "显示时间选择", en: "Show time panel" },
      type: "boolean | object",
      default: "false",
    },
    {
      name: "showWeek",
      description: { zh: "显示周数列表", en: "Show ISO week numbers column" },
      type: "boolean",
      default: "false",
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
      type: "Resolvable<DatePickerSemanticStyles>",
      default: "-",
    },
    {
      name: "suffix",
      description: { zh: "后缀", en: "Suffix slot" },
      type: "JSX.Element",
      default: "-",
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
    { slot: "popup.container", description: { zh: "面板内容容器", en: "Popup container" } },
    { slot: "popup.header", description: { zh: "面板头部导航", en: "Popup header" } },
    { slot: "popup.body", description: { zh: "面板主体区域", en: "Popup body" } },
    {
      slot: "popup.content",
      description: { zh: "面板日期网格/表格", en: "Popup date grid or table" },
    },
    { slot: "popup.item", description: { zh: "面板日期单元格", en: "Popup date/time cell item" } },
    { slot: "popup.footer", description: { zh: "面板底部", en: "Popup footer" } },
  ],
  designTokens: [
    {
      name: "--s-primary",
      description: { zh: "选中日期与聚焦边框色", en: "Selected date and focus border color" },
      type: "color",
      default: "#1677ff",
    },
    {
      name: "--s-primary-bg",
      description: { zh: "范围区间背景色", en: "In-range background color" },
      type: "color",
      default: "#e6f4ff",
    },
  ],
  faq: [
    {
      question: {
        zh: "如何让 onChange 返回字符串而不是 Date 对象？",
        en: "How do I receive formatted strings from onChange?",
      },
      answer: {
        zh: '设置 valueFormat="YYYY-MM-DD" 即可。',
        en: 'Set valueFormat="YYYY-MM-DD" on DatePicker or RangePicker.',
      },
    },
  ],
};
