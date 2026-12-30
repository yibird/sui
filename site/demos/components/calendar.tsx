import { createSignal } from "solid-js";
import {
  Alert,
  Badge,
  Calendar,
  Flex,
  RadioGroup,
  Select,
  Space,
  Switch,
  message,
  type BadgeStatus,
  type CalendarMode,
} from "@s-design/sui";
import { t } from "../../state";
import type { ComponentDoc } from "../types";

interface NoticeItem {
  type: BadgeStatus;
  content: string;
}

const getListData = (date: Date): NoticeItem[] => {
  switch (date.getDate()) {
    case 8:
      return [
        { type: "warning", content: "Design review" },
        { type: "success", content: "Release prep" },
      ];
    case 10:
      return [
        { type: "warning", content: "API freeze" },
        { type: "success", content: "QA sign-off" },
        { type: "error", content: "Hotfix audit" },
      ];
    case 15:
      return [
        { type: "warning", content: "Sprint retro" },
        { type: "success", content: "Docs published" },
      ];
    default:
      return [];
  }
};

const formatDateIso = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

export const calendarDoc: ComponentDoc = {
  name: "Calendar",
  slug: "calendar",
  category: "display",
  title: { zh: "日历", en: "Calendar" },
  description: {
    zh: "按照日历形式展示数据的容器，支持全屏/卡片模式、自定义单元格、自定义头部与日期范围限制。",
    en: "A container that displays data in calendar form with fullscreen and card modes, custom cell/header renderers, and date constraints.",
  },
  whenToUse: {
    zh: [
      "当数据是日期或按照日期划分时，如日程表、课表、价格日历、农历等。",
      "需要在月视图与年视图之间切换浏览或嵌入到窄卡片容器中展示时。",
      "若仅需要表单内选择日期输入，请优先使用 DatePicker。",
    ],
    en: [
      "When data is naturally organized by date, such as schedules, events, or pricing calendars.",
      "When users need to toggle between month and year grids in fullscreen or compact card mode.",
      "For simple form date input fields, use DatePicker instead.",
    ],
  },
  howToUse: {
    description: {
      zh: "直接渲染 <Calendar /> 即得全屏月/年日历；设置 fullscreen={false} 可嵌入侧边栏或卡片容器。",
      en: "Render <Calendar /> for a full month/year grid, or set fullscreen={false} for a compact 300px card view.",
    },
    code: `import { Calendar } from "@s-design/sui";

export function App() {
  return <Calendar />;
}`,
  },
  demos: [
    {
      id: "basic",
      title: { zh: "基本用法", en: "Basic" },
      description: {
        zh: "一个通用的日历面板，支持在月/年视图之间切换。",
        en: "A general-purpose fullscreen calendar supporting month and year panel modes.",
      },
      code: `import { Calendar, message } from "@s-design/sui";

export function BasicCalendarDemo() {
  return (
    <Calendar
      onPanelChange={(date, mode) => {
        message.info(\`\${date.getFullYear()}-\${date.getMonth() + 1} (\${mode})\`);
      }}
    />
  );
}`,
      render: () => (
        <Calendar
          onPanelChange={(date, mode) =>
            message.info(`${date.getFullYear()}-${date.getMonth() + 1} (${mode})`)
          }
        />
      ),
    },
    {
      id: "card",
      title: { zh: "卡片模式", en: "Card" },
      description: {
        zh: "设置 fullscreen={false} 用于嵌套在空间有限的容器或侧边栏中。",
        en: "Use fullscreen={false} to fit the calendar cleanly inside a compact 300px card.",
      },
      code: `import { Calendar, message } from "@s-design/sui";

export function CardCalendarDemo() {
  return (
    <Calendar
      fullscreen={false}
      onPanelChange={(date, mode) => {
        message.info(\`\${date.getFullYear()}-\${date.getMonth() + 1} (\${mode})\`);
      }}
    />
  );
}`,
      render: () => (
        <Calendar
          fullscreen={false}
          onPanelChange={(date, mode) =>
            message.info(`${date.getFullYear()}-${date.getMonth() + 1} (${mode})`)
          }
        />
      ),
    },
    {
      id: "notice",
      title: { zh: "通知事项日历", en: "Notice Calendar" },
      description: {
        zh: "使用 cellRender 配合 Badge 在日期与月份单元格内展示日程状态点与摘要列表。",
        en: "Use cellRender with Badge to render event status markers inside date and month cells.",
      },
      code: `import { Badge, Calendar, type BadgeStatus } from "@s-design/sui";

interface NoticeItem {
  type: BadgeStatus;
  content: string;
}

const getListData = (date: Date): NoticeItem[] => {
  switch (date.getDate()) {
    case 8:
      return [
        { type: "warning", content: "Design review" },
        { type: "success", content: "Release prep" },
      ];
    case 10:
      return [
        { type: "warning", content: "API freeze" },
        { type: "success", content: "QA sign-off" },
        { type: "error", content: "Hotfix audit" },
      ];
    case 15:
      return [
        { type: "warning", content: "Sprint retro" },
        { type: "success", content: "Docs published" },
      ];
    default:
      return [];
  }
};

export function NoticeCalendarDemo() {
  return (
    <Calendar
      cellRender={(date, info) => {
        if (info.type === "date") {
          const list = getListData(date);
          if (list.length === 0) return null;
          return (
            <ul style={{ margin: 0, padding: 0, "list-style": "none" }}>
              {list.map((item) => (
                <li style={{ "margin-bottom": "2px", "white-space": "nowrap", overflow: "hidden", "text-overflow": "ellipsis" }}>
                  <Badge status={item.type} text={item.content} />
                </li>
              ))}
            </ul>
          );
        }
        return (
          <div>
            {info.originNode}
            {date.getMonth() === 7 ? (
              <div style={{ "font-size": "12px", color: "var(--s-color-text-secondary)", "margin-top": "6px" }}>
                Backlog: 1394
              </div>
            ) : null}
          </div>
        );
      }}
    />
  );
}`,
      render: () => (
        <Calendar
          cellRender={(date, info) => {
            if (info.type === "date") {
              const list = getListData(date);
              if (list.length === 0) return null;
              return (
                <ul style={{ margin: 0, padding: 0, "list-style": "none" }}>
                  {list.map((item) => (
                    <li
                      style={{
                        "margin-bottom": "2px",
                        "white-space": "nowrap",
                        overflow: "hidden",
                        "text-overflow": "ellipsis",
                      }}
                    >
                      <Badge status={item.type} text={item.content} />
                    </li>
                  ))}
                </ul>
              );
            }
            return (
              <div>
                {info.originNode}
                {date.getMonth() === 7 ? (
                  <div
                    style={{
                      "font-size": "12px",
                      color: "var(--s-color-text-secondary)",
                      "margin-top": "6px",
                    }}
                  >
                    Backlog: 1394
                  </div>
                ) : null}
              </div>
            );
          }}
        />
      ),
    },
    {
      id: "selectable",
      title: { zh: "选择功能", en: "Selectable Calendar" },
      description: {
        zh: "配合 value 与 onSelect 受控记录当前选中日期，并通过 Alert 展示结果。",
        en: "Track the selected date with value and onSelect and surface it in an Alert.",
      },
      code: `import { createSignal } from "solid-js";
import { Alert, Calendar, Flex } from "@s-design/sui";

const formatIso = (d: Date) =>
  \`\${d.getFullYear()}-\${String(d.getMonth() + 1).padStart(2, "0")}-\${String(d.getDate()).padStart(2, "0")}\`;

export function SelectableCalendarDemo() {
  const [selected, setSelected] = createSignal(new Date());

  return (
    <Flex vertical gap="middle">
      <Alert
        type="info"
        showIcon
        title={\`You selected date: \${formatIso(selected())}\`}
      />
      <Calendar
        fullscreen={false}
        value={selected()}
        onSelect={(date) => setSelected(date)}
      />
    </Flex>
  );
}`,
      render: () => {
        const [selected, setSelected] = createSignal(new Date());
        return (
          <Flex vertical gap="middle">
            <Alert
              type="info"
              showIcon
              title={`${t("当前选中日期：", "You selected date: ")}${formatDateIso(selected())}`}
            />
            <Calendar
              fullscreen={false}
              value={selected()}
              onSelect={(date) => setSelected(date)}
            />
          </Flex>
        );
      },
    },
    {
      id: "header-render",
      title: { zh: "自定义头部", en: "Customize Header" },
      description: {
        zh: "通过 headerRender 完全自定义顶部控制栏布局与交互控件。",
        en: "Take full control of the calendar toolbar layout using headerRender.",
      },
      code: `import { Calendar, Flex, RadioGroup, Select } from "@s-design/sui";
import type { CalendarMode } from "@s-design/sui";

const MONTH_LABELS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export function CustomHeaderCalendarDemo() {
  return (
    <Calendar
      fullscreen={false}
      headerRender={({ value, type, onChange, onTypeChange }) => {
        const currentYear = value.getFullYear();
        const years = [];
        for (let y = currentYear - 5; y <= currentYear + 5; y++) {
          years.push({ label: String(y), value: y });
        }
        const months = MONTH_LABELS.map((label, idx) => ({ label, value: idx }));

        return (
          <Flex
            justify="space-between"
            align="center"
            wrap
            gap="small"
            style={{ width: "100%" }}
          >
            <strong style={{ "font-size": "14px" }}>Custom Header</strong>
            <Flex gap="small" align="center">
              <div style={{ width: "76px" }}>
                <Select
                  size="small"
                  value={currentYear}
                  options={years}
                  onChange={(y) => {
                    onChange(new Date(Number(y), value.getMonth(), value.getDate()));
                  }}
                />
              </div>
              <div style={{ width: "68px" }}>
                <Select
                  size="small"
                  value={value.getMonth()}
                  options={months}
                  onChange={(m) => {
                    onChange(new Date(currentYear, Number(m), value.getDate()));
                  }}
                />
              </div>
              <RadioGroup
                size="small"
                optionType="button"
                value={type}
                options={[
                  { label: "Month", value: "month" },
                  { label: "Year", value: "year" },
                ]}
                onChange={(e) => onTypeChange(e.target.value as CalendarMode)}
              />
            </Flex>
          </Flex>
        );
      }}
    />
  );
}`,
      render: () => {
        const monthLabels = [
          "Jan",
          "Feb",
          "Mar",
          "Apr",
          "May",
          "Jun",
          "Jul",
          "Aug",
          "Sep",
          "Oct",
          "Nov",
          "Dec",
        ];
        return (
          <Calendar
            fullscreen={false}
            headerRender={({ value, type, onChange, onTypeChange }) => {
              const currentYear = value.getFullYear();
              const years = [];
              for (let y = currentYear - 5; y <= currentYear + 5; y++) {
                years.push({ label: String(y), value: y });
              }
              const months = monthLabels.map((label, idx) => ({ label, value: idx }));
              return (
                <Flex
                  justify="space-between"
                  align="center"
                  wrap
                  gap="small"
                  style={{ width: "100%" }}
                >
                  <strong style={{ "font-size": "13px" }}>
                    {t("自定义头部", "Custom Header")}
                  </strong>
                  <Flex gap="small" align="center">
                    <div style={{ width: "76px" }}>
                      <Select
                        size="small"
                        value={currentYear}
                        options={years}
                        onChange={(y) =>
                          onChange(new Date(Number(y), value.getMonth(), value.getDate()))
                        }
                      />
                    </div>
                    <div style={{ width: "68px" }}>
                      <Select
                        size="small"
                        value={value.getMonth()}
                        options={months}
                        onChange={(m) =>
                          onChange(new Date(currentYear, Number(m), value.getDate()))
                        }
                      />
                    </div>
                    <RadioGroup
                      size="small"
                      optionType="button"
                      value={type}
                      options={[
                        { label: t("月", "M"), value: "month" },
                        { label: t("年", "Y"), value: "year" },
                      ]}
                      onChange={(e) => onTypeChange(e.target.value as CalendarMode)}
                    />
                  </Flex>
                </Flex>
              );
            }}
          />
        );
      },
    },
    {
      id: "valid-range",
      title: { zh: "有效范围与禁用日期", en: "Valid Range & Disabled Date" },
      description: {
        zh: "通过 validRange 限定可选择的起止日期区间（类型为 [Date, Date]），并叠加 disabledDate 禁用周末。",
        en: "Restrict selectable dates with validRange ([Date, Date]) and combine with disabledDate to block weekends.",
      },
      code: `import { createSignal } from "solid-js";
import { Calendar, Flex, Space, Switch } from "@s-design/sui";

export function ValidRangeCalendarDemo() {
  const [disableWeekends, setDisableWeekends] = createSignal(true);
  const now = new Date();
  const range: [Date, Date] = [
    new Date(now.getFullYear(), now.getMonth(), 5),
    new Date(now.getFullYear(), now.getMonth(), 25),
  ];

  return (
    <Flex vertical gap="middle" align="start">
      <Space size="small" align="center">
        <Switch checked={disableWeekends()} onChange={setDisableWeekends} />
        <span>Disable weekends</span>
      </Space>
      <Calendar
        fullscreen={false}
        validRange={range}
        disabledDate={(date) =>
          disableWeekends() ? date.getDay() === 0 || date.getDay() === 6 : false
        }
      />
    </Flex>
  );
}`,
      render: () => {
        const [disableWeekends, setDisableWeekends] = createSignal(true);
        const now = new Date();
        const range: [Date, Date] = [
          new Date(now.getFullYear(), now.getMonth(), 5),
          new Date(now.getFullYear(), now.getMonth(), 25),
        ];
        return (
          <Flex vertical gap="middle" align="start">
            <Space size="small" align="center">
              <Switch checked={disableWeekends()} onChange={setDisableWeekends} />
              <span>
                {t(`仅允许当月 5–25 日，同时禁用周末`, `Valid range: 5th–25th, disable weekends`)}
              </span>
            </Space>
            <Calendar
              fullscreen={false}
              validRange={range}
              disabledDate={(date) =>
                disableWeekends() ? date.getDay() === 0 || date.getDay() === 6 : false
              }
            />
          </Flex>
        );
      },
    },
    {
      id: "notice-calendar",
      title: { zh: "通知事项日历", en: "Notice Calendar" },
      description: {
        zh: "通过 cellRender 自定义日期单元格事件徽章与月份备注。",
        en: "Customize date cell event badges and month notes using cellRender.",
      },
      code: `import { Badge, Calendar } from "@s-design/sui";

export function CalendarNoticeDemo() {
  return (
    <Calendar
      cellRender={(date, info) => {
        if (info.type === "date" && date.getDate() === 8) {
          return <Badge status="success" text="Release review" />;
        }
        if (info.type === "month" && date.getMonth() === 8) {
          return <strong>1394</strong>;
        }
        return undefined;
      }}
    />
  );
}`,
      render: () => (
        <Calendar
          cellRender={(date, info) => {
            if (info.type === "date" && date.getDate() === 8) {
              return <Badge status="success" text={t("发布评审", "Release review")} />;
            }
            if (info.type === "date" && date.getDate() === 15) {
              return <Badge status="warning" text={t("里程碑检查", "Milestone")} />;
            }
            if (info.type === "month" && date.getMonth() === 8) {
              return <strong>1394</strong>;
            }
            return undefined;
          }}
        />
      ),
    },
    {
      id: "select",
      title: { zh: "选择功能", en: "Selectable Calendar" },
      description: {
        zh: "点击日期切换选中项并通过 Alert 显示当前日期。",
        en: "Select dates and reflect the current selection in an Alert.",
      },
      code: `import { createSignal } from "solid-js";
import { Alert, Calendar, Flex } from "@s-design/sui";

export function CalendarSelectDemo() {
  const [val, setVal] = createSignal(new Date());
  return (
    <Flex vertical gap="small">
      <Alert type="info" title={\`Selected: \${val().toISOString().slice(0, 10)}\`} />
      <Calendar value={val()} onSelect={(d) => setVal(d)} />
    </Flex>
  );
}`,
      render: () => {
        const [val, setVal] = createSignal(new Date());
        return (
          <Flex vertical gap="small">
            <Alert type="info" title={`Selected: ${val().toISOString().slice(0, 10)}`} />
            <Calendar value={val()} onSelect={(d) => setVal(d)} />
          </Flex>
        );
      },
    },
    {
      id: "lunar",
      title: { zh: "自定义单元格内容（农历/节气示例）", en: "Custom Cell Content (Lunar Example)" },
      description: {
        zh: "使用 fullCellRender 完全自定义日期与月份单元格渲染。",
        en: "Completely override date and month cells using fullCellRender.",
      },
      code: `import { Calendar } from "@s-design/sui";

export function CalendarLunarDemo() {
  return (
    <Calendar
      fullscreen={false}
      fullCellRender={(date, info) => (
        <div style={{ "text-align": "center", "line-height": 1.2, padding: "2px" }}>
          <div>{info.type === "date" ? date.getDate() : \`\${date.getMonth() + 1}M\`}</div>
          {info.type === "date" && date.getDate() === 1 ? (
            <small style={{ color: "#1677ff" }}>初一</small>
          ) : null}
        </div>
      )}
    />
  );
}`,
      render: () => (
        <Calendar
          fullscreen={false}
          fullCellRender={(date, info) => (
            <div style={{ "text-align": "center", "line-height": 1.2, padding: "2px" }}>
              <div>{info.type === "date" ? date.getDate() : `${date.getMonth() + 1}M`}</div>
              {info.type === "date" && date.getDate() === 1 ? (
                <small style={{ color: "#1677ff" }}>{t("初一", "1st")}</small>
              ) : null}
            </div>
          )}
        />
      ),
    },
    {
      id: "week",
      title: { zh: "显示周次", en: "Show Week Numbers" },
      description: {
        zh: "设置 showWeek 在左侧显示 ISO 周序号列。",
        en: "Enable showWeek to display ISO week numbers alongside each row.",
      },
      code: `import { Calendar } from "@s-design/sui";

export function CalendarWeekDemo() {
  return <Calendar fullscreen={false} showWeek />;
}`,
      render: () => <Calendar fullscreen={false} showWeek />,
    },
    {
      id: "customize-header",
      title: { zh: "自定义头部", en: "Customize Header" },
      description: {
        zh: "使用 headerRender 自定义日历顶部年月与视图切换控件。",
        en: "Customize the calendar header controls using headerRender.",
      },
      code: `import { Calendar, RadioGroup, Space } from "@s-design/sui";

export function CalendarCustomizeHeaderDemo() {
  return (
    <Calendar
      fullscreen={false}
      headerRender={({ value, type, onTypeChange }) => (
        <Space justify="space-between" style={{ width: "100%" }}>
          <strong>{value.getFullYear()}-{String(value.getMonth() + 1).padStart(2, "0")}</strong>
          <RadioGroup
            size="small"
            optionType="button"
            value={type}
            options={[{ label: "M", value: "month" }, { label: "Y", value: "year" }]}
            onChange={(e) => onTypeChange(e.target.value as "month" | "year")}
          />
        </Space>
      )}
    />
  );
}`,
      render: () => (
        <Calendar
          fullscreen={false}
          headerRender={({ value, type, onTypeChange }) => (
            <Flex justify="space-between" align="center" style={{ width: "100%" }}>
              <strong>
                {value.getFullYear()}-{String(value.getMonth() + 1).padStart(2, "0")}
              </strong>
              <RadioGroup
                size="small"
                optionType="button"
                value={type}
                options={[
                  { label: "M", value: "month" },
                  { label: "Y", value: "year" },
                ]}
                onChange={(e) => onTypeChange(e.target.value as "month" | "year")}
              />
            </Flex>
          )}
        />
      ),
    },
    {
      id: "style-class",
      title: { zh: "自定义语义化样式", en: "Custom Semantic Styling" },
      description: {
        zh: "通过 classes 与 styles（对象或函数）定制 root、header、body、content、item 与 itemContent。",
        en: "Customize Calendar semantic slots using object or function classes and styles.",
      },
      code: `import { Calendar } from "@s-design/sui";

export function CalendarStyleClassDemo() {
  return (
    <Calendar
      fullscreen={false}
      styles={{
        root: { border: "1px solid #1677ff", "border-radius": "10px" },
        header: { "background-color": "#f0f5ff", "border-radius": "6px", padding: "6px" },
      }}
    />
  );
}`,
      render: () => (
        <Calendar
          fullscreen={false}
          styles={{
            root: { border: "1px solid #1677ff", "border-radius": "10px" },
            header: { "background-color": "#f0f5ff", "border-radius": "6px", padding: "6px" },
          }}
        />
      ),
    },
  ],
  props: [
    {
      name: "value",
      description: {
        zh: "当前展示/选中日期（受控）",
        en: "Current display/selected date (controlled)",
      },
      type: "DateInput (Date | string | number | null | undefined)",
    },
    {
      name: "defaultValue",
      description: { zh: "默认展示日期", en: "Default display date" },
      type: "DateInput",
      default: "new Date()",
    },
    {
      name: "mode",
      description: {
        zh: "面板视图模式（受控）",
        en: "Display mode of the calendar panel (controlled)",
      },
      type: '"month" | "year"',
    },
    {
      name: "defaultMode",
      description: { zh: "默认面板视图模式", en: "Default display mode" },
      type: '"month" | "year"',
      default: '"month"',
    },
    {
      name: "fullscreen",
      description: { zh: "是否全屏展示", en: "Whether to render in fullscreen mode" },
      type: "boolean",
      default: "true",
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
      name: "validRange",
      description: { zh: "限定可选择的日期区间", en: "Valid selectable [start, end] date range" },
      type: "[Date, Date]",
    },
    {
      name: "cellRender",
      description: {
        zh: "自定义日期或月份单元格内容",
        en: "Customize date or month cell rendering",
      },
      type: '(date: Date, info: { type: "date" | "month"; originNode: JSX.Element }) => JSX.Element',
    },
    {
      name: "headerRender",
      description: { zh: "自定义日历头部区域", en: "Customize header toolbar rendering" },
      type: "(info: { value: Date; type: CalendarMode; onChange: (date: Date) => void; onTypeChange: (type: CalendarMode) => void }) => JSX.Element",
    },
    {
      name: "onChange",
      description: { zh: "日期变化回调", en: "Callback when selected date changes" },
      type: "(date: Date) => void",
    },
    {
      name: "onSelect",
      description: {
        zh: "选择日期回调，附带触发来源",
        en: "Callback when a date/month/header control is selected",
      },
      type: '(date: Date, info: { source: "year" | "month" | "date" | "customize" }) => void',
    },
    {
      name: "onPanelChange",
      description: {
        zh: "面板年月或模式变化回调",
        en: "Callback when panel year/month or mode changes",
      },
      type: "(date: Date, mode: CalendarMode) => void",
    },
    {
      name: "classes",
      description: { zh: "语义化插槽类名映射", en: "Semantic class name map for slots" },
      type: "SemanticClassNames<CalendarSlots>",
    },
    {
      name: "styles",
      description: { zh: "语义化插槽内联样式映射", en: "Semantic style map for slots" },
      type: "SemanticStyles<CalendarSlots>",
    },
  ],
  semanticSlots: [
    {
      slot: "root",
      description: {
        zh: "日历根容器 (.s-calendar)",
        en: "Calendar root container (.s-calendar)",
      },
    },
    {
      slot: "header",
      description: {
        zh: "顶部操作栏 (.s-calendar-header)",
        en: "Top toolbar header (.s-calendar-header)",
      },
    },
    {
      slot: "body",
      description: {
        zh: "日期/月份网格主体 (.s-calendar-body)",
        en: "Calendar grid body (.s-calendar-body)",
      },
    },
    {
      slot: "content",
      description: {
        zh: "日期/月份表格内容元素 (.s-calendar-content)",
        en: "Calendar table content element (.s-calendar-content)",
      },
    },
    {
      slot: "item",
      description: {
        zh: "日期或月份单元格元素 (.s-calendar-cell)",
        en: "Date or month cell element (.s-calendar-cell)",
      },
    },
    {
      slot: "itemContent",
      description: {
        zh: "单元格内部日期内容容器 (.s-calendar-date)",
        en: "Inner date content wrapper inside each cell (.s-calendar-date)",
      },
    },
    {
      slot: "cell",
      description: {
        zh: "日期单元格或月份单元格（item 别名）",
        en: "Date or month cell element (alias for item)",
      },
    },
  ],
  designTokens: [
    {
      name: "--s-color-bg-container",
      description: { zh: "日历主体背景色", en: "Calendar container background color" },
      type: "color",
      default: "#ffffff / #141414 (dark)",
    },
    {
      name: "--s-primary",
      description: {
        zh: "今日边框、选中顶线及迷你模式选中背景色",
        en: "Today indicator, selected border, and mini selected fill",
      },
      type: "color",
      default: "#1677ff / #1668dc (dark)",
    },
    {
      name: "--s-primary-bg",
      description: {
        zh: "全屏模式选中单元格背景色",
        en: "Selected cell background in fullscreen mode",
      },
      type: "color",
      default: "#e6f4ff / #111a2c (dark)",
    },
    {
      name: "--s-color-split",
      description: {
        zh: "全屏单元格顶部分隔线颜色",
        en: "Top hairline divider of fullscreen cells",
      },
      type: "color",
      default: "rgba(5, 5, 5, 0.06) / rgba(253, 253, 253, 0.12) (dark)",
    },
    {
      name: "--s-color-border-secondary",
      description: { zh: "卡片模式外边框颜色", en: "Border color in card (mini) mode" },
      type: "color",
      default: "#f0f0f0 / #303030 (dark)",
    },
    {
      name: "--s-radius-lg",
      description: { zh: "卡片模式容器圆角", en: "Container border radius in card mode" },
      type: "px",
      default: "8px",
    },
  ],
  faq: [
    {
      question: {
        zh: "cellRender 在全屏模式与卡片模式下行为有什么不同？",
        en: "How does cellRender differ between fullscreen and card modes?",
      },
      answer: {
        zh: "在全屏月视图下，cellRender 返回的内容会追加在日期数字下方的滚动区域内（originNode 为 null）；在卡片月视图及年视图下，cellRender 会替换整个单元格内容并传入 originNode。",
        en: "In fullscreen month view, cellRender appends content below the day number (originNode is null). In mini month view and year view, it replaces the entire cell and receives originNode.",
      },
    },
    {
      question: {
        zh: "为何日历在中文和英文环境下每周第一天不同？",
        en: "Why does the first day of the week change between zh and en locales?",
      },
      answer: {
        zh: "Calendar 根据 ConfigProvider locale 自动判定周起始日：zh* 以周一为首日，其他语言默认以周日为首日。",
        en: "Calendar derives week start from ConfigProvider locale: zh* starts on Monday, while other locales default to Sunday.",
      },
    },
  ],
};
