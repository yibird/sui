import type { JSX } from "@solidjs/web";
import type { DateInput, SemanticProps } from "_utils/index";
import type { InputStatus } from "../form/useFormItem";
import type { SizeType, VariantType } from "../config-provider/types";
import type { Locale } from "../locale/types";
import type { PopupPlacement } from "../_internal/types";

export type DatePickerSlots = "root" | "prefix" | "input" | "suffix";
export type PickerMode = "date" | "week" | "month" | "quarter" | "year";
export type DatePickerPanelMode = PickerMode | "decade";

export type DatePickerDisabledTime = {
  disabledHours?: () => number[];
  disabledMinutes?: (hour: number) => number[];
  disabledSeconds?: (hour: number, minute: number) => number[];
};

export interface DatePickerComponents {
  input?: unknown;
  button?: unknown;
  [key: string]: unknown;
}

export type DatePickerLocale = Partial<Locale["DatePicker"]>;

export interface DatePickerPreset<T = Date> {
  label: JSX.Element;
  value: T | (() => T);
}

export interface DatePickerPopupSemanticClasses {
  root?: string;
  header?: string;
  body?: string;
  content?: string;
  item?: string;
  footer?: string;
  container?: string;
}

export interface DatePickerPopupSemanticStyles {
  root?: JSX.CSSProperties;
  header?: JSX.CSSProperties;
  body?: JSX.CSSProperties;
  content?: JSX.CSSProperties;
  item?: JSX.CSSProperties;
  footer?: JSX.CSSProperties;
  container?: JSX.CSSProperties;
}

export interface DatePickerAllowClearConfig {
  clearIcon?: JSX.Element;
  disabled?: boolean;
  label?: string;
  tabIndex?: number;
}

export interface DatePickerShowTimeOptions {
  defaultOpenValue?: DateInput;
  defaultValue?: DateInput;
  format?: string;
  hourStep?: number;
  minuteStep?: number;
  secondStep?: number;
  use12Hours?: boolean;
  showHour?: boolean;
  showMinute?: boolean;
  showSecond?: boolean;
  hideDisabledOptions?: boolean;
}

export interface DatePickerProps extends SemanticProps<
  DatePickerSlots,
  DatePickerProps,
  { popup?: string | DatePickerPopupSemanticClasses },
  { popup?: JSX.CSSProperties | DatePickerPopupSemanticStyles }
> {
  id?: string;
  value?: DateInput | DateInput[];
  defaultValue?: DateInput | DateInput[];
  pickerValue?: DateInput;
  defaultPickerValue?: DateInput;
  picker?: PickerMode;
  mode?: DatePickerPanelMode;
  format?: string;
  valueFormat?: string;
  multiple?: boolean;
  maxTagCount?: number | "responsive";
  maxTagPlaceholder?: JSX.Element | ((omittedValues: Date[]) => JSX.Element);
  removeIcon?: JSX.Element;
  minDate?: DateInput;
  maxDate?: DateInput;
  order?: boolean;
  showTime?: boolean | DatePickerShowTimeOptions;
  showToday?: boolean;
  showNow?: boolean;
  showWeek?: boolean;
  needConfirm?: boolean;
  preserveInvalidOnBlur?: boolean;
  previewValue?: false | "hover";
  locale?: DatePickerLocale;
  components?: DatePickerComponents;
  placeholder?: string;
  allowClear?: boolean | DatePickerAllowClearConfig;
  clearIcon?: JSX.Element;
  prefix?: JSX.Element;
  suffix?: JSX.Element;
  suffixIcon?: JSX.Element;
  prevIcon?: JSX.Element;
  nextIcon?: JSX.Element;
  superPrevIcon?: JSX.Element;
  superNextIcon?: JSX.Element;
  size?: SizeType;
  variant?: VariantType;
  status?: InputStatus;
  disabled?: boolean;
  readOnly?: boolean;
  inputReadOnly?: boolean;
  autoComplete?: string;
  tabIndex?: number;
  placement?: PopupPlacement;
  popupClassName?: string;
  popupStyle?: JSX.CSSProperties;
  getPopupContainer?: (triggerNode?: HTMLElement) => HTMLElement;
  open?: boolean;
  defaultOpen?: boolean;
  presets?: DatePickerPreset<Date>[];
  disabledDate?: (date: Date) => boolean;
  disabledTime?: (date: Date | null) => DatePickerDisabledTime;
  cellRender?: (current: Date, info: { originNode: JSX.Element; type: string }) => JSX.Element;
  dateRender?: (currentDate: Date, today: Date) => JSX.Element;
  panelRender?: (panelNode: JSX.Element) => JSX.Element;
  renderExtraFooter?: (mode: PickerMode) => JSX.Element;
  onChange?: (date: Date | string | null, dateString: string) => void;
  onCalendarChange?: (date: Date | null, dateString: string) => void;
  onPickerValueChange?: (date: Date, info: { source: "reset" | "panel" }) => void;
  onClear?: () => void;
  onOk?: (date: Date) => void;
  onOpenChange?: (open: boolean) => void;
  onPanelChange?: (date: Date, mode: DatePickerPanelMode) => void;
}

export interface RangePickerProps extends Omit<
  DatePickerProps,
  | "id"
  | "value"
  | "defaultValue"
  | "pickerValue"
  | "defaultPickerValue"
  | "onPickerValueChange"
  | "onChange"
  | "placeholder"
  | "presets"
  | "onOk"
  | "onCalendarChange"
  | "multiple"
  | "maxTagCount"
  | "maxTagPlaceholder"
  | "removeIcon"
  | "mode"
  | "disabled"
  | "disabledTime"
> {
  id?: string | { start?: string; end?: string };
  disabled?: boolean | [boolean, boolean];
  value?: [DateInput, DateInput] | null;
  defaultValue?: [DateInput, DateInput] | null;
  pickerValue?: [DateInput, DateInput];
  defaultPickerValue?: [DateInput, DateInput];
  mode?: [DatePickerPanelMode, DatePickerPanelMode];
  placeholder?: [string, string];
  allowEmpty?: [boolean, boolean];
  disabledTime?: (date: Date | null, type?: "start" | "end") => DatePickerDisabledTime;
  separator?: JSX.Element;
  presets?: DatePickerPreset<[Date, Date]>[];
  onPickerValueChange?: (
    dates: [Date, Date],
    info: { source: "reset" | "panel"; range?: "start" | "end" }
  ) => void;
  onChange?: (
    dates: [Date | null, Date | null] | [string, string] | null,
    dateStrings: [string, string]
  ) => void;
  onCalendarChange?: (
    dates: [Date | null, Date | null] | null,
    dateStrings: [string, string]
  ) => void;
  onOk?: (dates: [Date | null, Date | null]) => void;
}
