import { addMonths, addYears, compareDates, parseDate, type DateInput } from "_utils/index";
import type { DatePickerLocale, PickerMode } from "./types";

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
  }
): boolean {
  if (opts.disabledDate?.(d)) return true;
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
