import type { JSX } from "@solidjs/web";
import type { DateInput, SemanticProps } from "_utils/index";

export type CalendarSlots =
  | "root"
  | "header"
  | "body"
  | "content"
  | "item"
  | "itemContent"
  | "cell";
export type CalendarMode = "month" | "year";

export interface CalendarProps extends SemanticProps<CalendarSlots, CalendarProps> {
  value?: DateInput;
  defaultValue?: DateInput;
  mode?: CalendarMode;
  defaultMode?: CalendarMode;
  fullscreen?: boolean;
  showWeek?: boolean;
  locale?: {
    month?: string;
    year?: string;
    shortMonths?: string[];
    months?: string[];
    shortWeekDays?: string[];
    week?: string;
  };
  disabledDate?: (date: Date) => boolean;
  validRange?: [Date, Date];
  cellRender?: (
    date: Date,
    info: { type: "date" | "month"; originNode: JSX.Element }
  ) => JSX.Element;
  fullCellRender?: (date: Date, info: { type: "date" | "month" }) => JSX.Element;
  /** @deprecated Use `cellRender` instead */
  dateCellRender?: (date: Date) => JSX.Element;
  /** @deprecated Use `fullCellRender` instead */
  dateFullCellRender?: (date: Date) => JSX.Element;
  /** @deprecated Use `cellRender` instead */
  monthCellRender?: (date: Date) => JSX.Element;
  /** @deprecated Use `fullCellRender` instead */
  monthFullCellRender?: (date: Date) => JSX.Element;
  headerRender?: (info: {
    value: Date;
    type: CalendarMode;
    onChange: (date: Date) => void;
    onTypeChange: (type: CalendarMode) => void;
  }) => JSX.Element;
  onChange?: (date: Date) => void;
  onSelect?: (date: Date, info: { source: "year" | "month" | "date" | "customize" }) => void;
  onPanelChange?: (date: Date, mode: CalendarMode) => void;
}
