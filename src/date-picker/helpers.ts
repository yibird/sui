import {
  addMonths,
  addYears,
  compareDates,
  dayOrdinal,
  getQuarter,
  isObject,
  isSameDay,
  isSameMonth,
  isSameQuarter,
  isSameWeek,
  isSameYear,
  parseDate,
  type DateInput,
} from "_utils/index";
import type { DatePickerLocale, DatePickerShowTimeOptions, PickerMode } from "./types";

export function isSamePickerUnit(
  a: Date | null | undefined,
  b: Date | null | undefined,
  picker: PickerMode
): boolean {
  if (!a || !b) return false;
  switch (picker) {
    case "year":
      return isSameYear(a, b);
    case "quarter":
      return isSameQuarter(a, b);
    case "month":
      return isSameMonth(a, b);
    case "week":
      return isSameWeek(a, b);
    case "date":
    default:
      return isSameDay(a, b);
  }
}

export function buildDayKey(d: Date): string {
  return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
}

export function stepRangeViewDate(d: Date, picker: PickerMode, dir: 1 | -1): Date {
  if (picker === "year") return addYears(d, dir * 10);
  if (picker === "month" || picker === "quarter") return addYears(d, dir);
  return addMonths(d, dir);
}

export function isDateDisabledByBounds(
  d: Date,
  opts: {
    fmt: string;
    disabledDate?: (date: Date) => boolean;
    minDate?: DateInput;
    maxDate?: DateInput;
    minOrdinal?: number | null;
    maxOrdinal?: number | null;
  }
): boolean {
  if (opts.disabledDate?.(d)) return true;
  if (opts.minOrdinal !== undefined || opts.maxOrdinal !== undefined) {
    const ord = dayOrdinal(d);
    if (opts.minOrdinal != null && ord < opts.minOrdinal) return true;
    if (opts.maxOrdinal != null && ord > opts.maxOrdinal) return true;
    return false;
  }
  const minD = parseDate(opts.minDate, opts.fmt);
  if (minD && compareDates(d, minD, "day") < 0) return true;
  const maxD = parseDate(opts.maxDate, opts.fmt);
  if (maxD && compareDates(d, maxD, "day") > 0) return true;
  return false;
}

export function getDateRangeBounds(
  start: Date | null | undefined,
  end: Date | null | undefined,
  hover: Date | null | undefined
): [Date, Date] | null {
  const b = end ?? hover;
  if (!start || !b) return null;
  return compareDates(start, b, "day") <= 0 ? [start, b] : [b, start];
}

export function getDateRangeOrdinals(
  start: Date | null | undefined,
  end: Date | null | undefined,
  hover: Date | null | undefined
): [number, number] | null {
  const b = end ?? hover;
  if (!start || !b) return null;
  const aOrd = dayOrdinal(start);
  const bOrd = dayOrdinal(b);
  return aOrd <= bOrd ? [aOrd, bOrd] : [bOrd, aOrd];
}

export function getPeriodOrdinal(d: Date, mode: "month" | "quarter" | "year"): number {
  if (mode === "year") return d.getFullYear();
  if (mode === "quarter") return d.getFullYear() * 4 + (getQuarter(d) - 1);
  return d.getFullYear() * 12 + d.getMonth();
}

export function getPeriodRangeOrdinals(
  start: Date | null | undefined,
  end: Date | null | undefined,
  hover: Date | null | undefined,
  mode: "month" | "quarter" | "year"
): [number, number] | null {
  const b = end ?? hover;
  if (!start || !b) return null;
  const aOrd = getPeriodOrdinal(start, mode);
  const bOrd = getPeriodOrdinal(b, mode);
  return aOrd <= bOrd ? [aOrd, bOrd] : [bOrd, aOrd];
}

export function isMonthCellDisabled(
  year: number,
  month: number,
  picker: PickerMode,
  disabledDate?: (date: Date) => boolean
): boolean {
  if (!disabledDate) return false;
  if (picker === "month") return disabledDate(new Date(year, month, 1));
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  for (let day = 1; day <= daysInMonth; day++) {
    if (!disabledDate(new Date(year, month, day))) return false;
  }
  return true;
}

export function isQuarterCellDisabled(
  year: number,
  quarter: number,
  picker: PickerMode,
  disabledDate?: (date: Date) => boolean
): boolean {
  if (!disabledDate) return false;
  const startMonth = (quarter - 1) * 3;
  if (picker === "quarter") return disabledDate(new Date(year, startMonth, 1));
  for (let m = startMonth; m < startMonth + 3; m++) {
    if (!isMonthCellDisabled(year, m, picker, disabledDate)) return false;
  }
  return true;
}

export function isYearCellDisabled(
  year: number,
  picker: PickerMode,
  disabledDate?: (date: Date) => boolean
): boolean {
  if (!disabledDate) return false;
  if (picker === "year") return disabledDate(new Date(year, 0, 1));
  if (picker === "month") {
    for (let m = 0; m < 12; m++) {
      if (!disabledDate(new Date(year, m, 1))) return false;
    }
    return true;
  }
  if (picker === "quarter") {
    for (let q = 0; q < 4; q++) {
      if (!disabledDate(new Date(year, q * 3, 1))) return false;
    }
    return true;
  }
  for (let m = 0; m < 12; m++) {
    if (!isMonthCellDisabled(year, m, picker, disabledDate)) return false;
  }
  return true;
}

export function resolveShowTimeConfig(
  showTime: boolean | DatePickerShowTimeOptions | undefined
): DatePickerShowTimeOptions {
  return isObject(showTime) ? showTime : {};
}

export function getDatePickerPlaceholder(
  picker: PickerMode,
  loc: Required<
    Pick<
      DatePickerLocale,
      | "placeholder"
      | "yearPlaceholder"
      | "quarterPlaceholder"
      | "monthPlaceholder"
      | "weekPlaceholder"
    >
  >,
  explicit?: string
): string {
  if (explicit) return explicit;
  if (picker === "year") return loc.yearPlaceholder;
  if (picker === "quarter") return loc.quarterPlaceholder;
  if (picker === "month") return loc.monthPlaceholder;
  if (picker === "week") return loc.weekPlaceholder;
  return loc.placeholder;
}

export function resolvePickerPanelModeShift(
  panelMode: string,
  viewDate: Date,
  dir: -1 | 1,
  superShift: boolean
): Date {
  if (panelMode === "decade" || panelMode === "year") {
    return addYears(viewDate, dir * 10);
  }
  if (panelMode === "month" || panelMode === "quarter" || superShift) {
    return addYears(viewDate, dir);
  }
  return addMonths(viewDate, dir);
}
