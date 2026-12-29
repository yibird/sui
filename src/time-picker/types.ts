import type { JSX } from "@solidjs/web";
import type { DateInput, SemanticProps } from "_utils/index";
import type { InputStatus } from "../form/useFormItem";
import type { SizeType, VariantType } from "../config-provider/types";
import type { PopupPlacement } from "../_internal/types";

export type TimePickerSlots = "root" | "prefix" | "input" | "suffix";

export interface TimePanelProps {
  value: Date | null;
  use12Hours?: boolean;
  showHour?: boolean;
  showMinute?: boolean;
  showSecond?: boolean;
  hourStep?: number;
  minuteStep?: number;
  secondStep?: number;
  hideDisabledOptions?: boolean;
  changeOnScroll?: boolean;
  cellRender?: (
    current: number,
    info: { originNode: JSX.Element; subType: "hour" | "minute" | "second" | "meridiem" }
  ) => JSX.Element;
  itemCls?: string;
  itemSty?: JSX.CSSProperties;
  disabledTime?: (type?: "start" | "end") => {
    disabledHours?: () => number[];
    disabledMinutes?: (hour: number) => number[];
    disabledSeconds?: (hour: number, minute: number) => number[];
  };
  onChange: (next: Date) => void;
}

export interface TimePickerPopupSemanticClasses {
  root?: string;
  content?: string;
  item?: string;
  footer?: string;
  container?: string;
}

export interface TimePickerPopupSemanticStyles {
  root?: JSX.CSSProperties;
  content?: JSX.CSSProperties;
  item?: JSX.CSSProperties;
  footer?: JSX.CSSProperties;
  container?: JSX.CSSProperties;
}

export interface TimePickerAllowClearConfig {
  clearIcon?: JSX.Element;
  disabled?: boolean;
  label?: string;
  tabIndex?: number;
}

export interface TimePickerComponents {
  input?: unknown;
  button?: unknown;
  [key: string]: unknown;
}

export interface TimePickerProps extends SemanticProps<
  TimePickerSlots,
  TimePickerProps,
  { popup?: string | TimePickerPopupSemanticClasses },
  { popup?: JSX.CSSProperties | TimePickerPopupSemanticStyles }
> {
  id?: string;
  value?: DateInput;
  defaultValue?: DateInput;
  format?: string;
  valueFormat?: string;
  use12Hours?: boolean;
  hourStep?: number;
  minuteStep?: number;
  secondStep?: number;
  hideDisabledOptions?: boolean;
  changeOnScroll?: boolean;
  showNow?: boolean;
  needConfirm?: boolean;
  previewValue?: false | "hover";
  components?: TimePickerComponents;
  placeholder?: string;
  allowClear?: boolean | TimePickerAllowClearConfig;
  clearIcon?: JSX.Element;
  prefix?: JSX.Element;
  suffix?: JSX.Element;
  suffixIcon?: JSX.Element;
  size?: SizeType;
  variant?: VariantType;
  status?: InputStatus;
  disabled?: boolean;
  readOnly?: boolean;
  inputReadOnly?: boolean;
  tabIndex?: number;
  placement?: PopupPlacement;
  popupClassName?: string;
  popupStyle?: JSX.CSSProperties;
  getPopupContainer?: (triggerNode?: HTMLElement) => HTMLElement;
  open?: boolean;
  defaultOpen?: boolean;
  disabledTime?: TimePanelProps["disabledTime"];
  cellRender?: TimePanelProps["cellRender"];
  renderExtraFooter?: () => JSX.Element;
  addon?: () => JSX.Element;
  onChange?: (time: Date | string | null, timeString: string) => void;
  onCalendarChange?: (time: Date | null, timeString: string) => void;
  onClear?: () => void;
  onOk?: (time: Date) => void;
  onOpenChange?: (open: boolean) => void;
}

export interface TimeRangePickerProps extends Omit<
  TimePickerProps,
  "id" | "value" | "defaultValue" | "onChange" | "placeholder" | "onOk" | "onCalendarChange"
> {
  id?: string | { start?: string; end?: string };
  value?: [DateInput, DateInput] | null;
  defaultValue?: [DateInput, DateInput] | null;
  placeholder?: [string, string];
  order?: boolean;
  separator?: JSX.Element;
  onChange?: (
    times: [Date | null, Date | null] | [string, string] | null,
    timeStrings: [string, string]
  ) => void;
  onCalendarChange?: (
    times: [Date | null, Date | null] | null,
    timeStrings: [string, string]
  ) => void;
  onOk?: (times: [Date | null, Date | null]) => void;
}
