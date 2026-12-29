// Pure zero-dependency date & time math and formatting utilities for sui
import { isDate, isNullish, isNumber, isValidDate } from "./is";

export type DateInput = Date | string | number | null | undefined;

export function cloneDate(d: Date): Date {
  return new Date(d.getTime());
}

export function startOfDay(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate(), 0, 0, 0, 0);
}

/** Monotonic integer day key (YYYYMMDD) with zero Date or string allocations. */
export function dayOrdinal(d: Date): number {
  return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate();
}

export function endOfDay(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate(), 23, 59, 59, 999);
}

export function startOfMonth(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), 1, 0, 0, 0, 0);
}

export function daysInMonth(year: number, month: number): number {
  return new Date(year, month + 1, 0).getDate();
}

export function addDays(d: Date, delta: number): Date {
  const next = cloneDate(d);
  next.setDate(next.getDate() + delta);
  return next;
}

export function addMonths(d: Date, delta: number): Date {
  const targetDay = d.getDate();
  const next = new Date(
    d.getFullYear(),
    d.getMonth() + delta,
    1,
    d.getHours(),
    d.getMinutes(),
    d.getSeconds(),
    d.getMilliseconds()
  );
  next.setDate(Math.min(targetDay, daysInMonth(next.getFullYear(), next.getMonth())));
  return next;
}

export function addYears(d: Date, delta: number): Date {
  const targetDay = d.getDate();
  const next = new Date(
    d.getFullYear() + delta,
    d.getMonth(),
    1,
    d.getHours(),
    d.getMinutes(),
    d.getSeconds(),
    d.getMilliseconds()
  );
  next.setDate(Math.min(targetDay, daysInMonth(next.getFullYear(), next.getMonth())));
  return next;
}

export function getQuarter(d: Date): number {
  return Math.floor(d.getMonth() / 3) + 1;
}

export function getISOWeek(d: Date): number {
  const target = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  const dayNum = target.getUTCDay() || 7;
  target.setUTCDate(target.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(target.getUTCFullYear(), 0, 1));
  return Math.ceil(((target.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
}

export function getISOWeekYear(d: Date): number {
  const target = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  const dayNum = target.getUTCDay() || 7;
  target.setUTCDate(target.getUTCDate() + 4 - dayNum);
  return target.getUTCFullYear();
}

function formatWeekOrdinal(week: number, locale?: string): string {
  if (locale?.toLowerCase().startsWith("zh")) {
    return `${week}周`;
  }
  const mod100 = week % 100;
  if (mod100 >= 11 && mod100 <= 13) return `${week}th`;
  switch (week % 10) {
    case 1:
      return `${week}st`;
    case 2:
      return `${week}nd`;
    case 3:
      return `${week}rd`;
    default:
      return `${week}th`;
  }
}

export function getStartOfWeek(d: Date, weekStart = 1): Date {
  const day = d.getDay();
  const diff = (day - weekStart + 7) % 7;
  return startOfDay(addDays(d, -diff));
}

export function isSameYear(a: Date | null | undefined, b: Date | null | undefined): boolean {
  if (!a || !b) return false;
  return a.getFullYear() === b.getFullYear();
}

export function isSameQuarter(a: Date | null | undefined, b: Date | null | undefined): boolean {
  if (!a || !b) return false;
  return isSameYear(a, b) && getQuarter(a) === getQuarter(b);
}

export function isSameMonth(a: Date | null | undefined, b: Date | null | undefined): boolean {
  if (!a || !b) return false;
  return isSameYear(a, b) && a.getMonth() === b.getMonth();
}

export function isSameDay(a: Date | null | undefined, b: Date | null | undefined): boolean {
  if (!a || !b) return false;
  return isSameMonth(a, b) && a.getDate() === b.getDate();
}

export function isSameWeek(
  a: Date | null | undefined,
  b: Date | null | undefined,
  weekStart = 1
): boolean {
  if (!a || !b) return false;
  return isSameDay(getStartOfWeek(a, weekStart), getStartOfWeek(b, weekStart));
}

export function compareDates(
  a: Date,
  b: Date,
  unit: "year" | "quarter" | "month" | "week" | "day" | "time" = "day",
  weekStart = 1
): number {
  if (unit === "year") return a.getFullYear() - b.getFullYear();
  if (unit === "quarter") {
    return a.getFullYear() * 4 + getQuarter(a) - (b.getFullYear() * 4 + getQuarter(b));
  }
  if (unit === "month") {
    return a.getFullYear() * 12 + a.getMonth() - (b.getFullYear() * 12 + b.getMonth());
  }
  if (unit === "week") {
    return getStartOfWeek(a, weekStart).getTime() - getStartOfWeek(b, weekStart).getTime();
  }
  if (unit === "day") {
    return startOfDay(a).getTime() - startOfDay(b).getTime();
  }
  return a.getTime() - b.getTime();
}

export function clampDate(d: Date, min?: Date, max?: Date): Date {
  let t = d.getTime();
  if (min && t < min.getTime()) t = min.getTime();
  if (max && t > max.getTime()) t = max.getTime();
  return new Date(t);
}

export interface CalendarCell {
  date: Date;
  inCurrentMonth: boolean;
  isToday: boolean;
  week: number;
}

export function getCalendarCells(viewDate: Date, weekStart = 1): CalendarCell[] {
  const first = startOfMonth(viewDate);
  const startDay = first.getDay();
  const offset = (startDay - weekStart + 7) % 7;
  const gridStart = addDays(first, -offset);
  const today = new Date();
  const cells: CalendarCell[] = [];

  for (let i = 0; i < 42; i++) {
    const date = addDays(gridStart, i);
    cells.push({
      date,
      inCurrentMonth:
        date.getMonth() === viewDate.getMonth() && date.getFullYear() === viewDate.getFullYear(),
      isToday: isSameDay(date, today),
      week: getISOWeek(date),
    });
  }
  return cells;
}

const pad2 = (n: number) => String(n).padStart(2, "0");

const TOKEN_RE = /\[([^\]]+)\]|GGGG|gggg|YYYY|YY|MM|M|DD|D|HH|H|hh|h|mm|m|ss|s|A|a|Q|wo|WW|w/g;

function isWeekFormat(format: string): boolean {
  const stripped = format.replace(/\[[^\]]*\]/g, "");
  return /(?:wo|WW|\bw\b)/.test(stripped) && !/[MD]/.test(stripped);
}

export function formatDate(date: DateInput, format = "YYYY-MM-DD", locale?: string): string {
  const d = parseDate(date);
  if (!d) return "";
  const weekMode = isWeekFormat(format);
  const year = weekMode ? getISOWeekYear(d) : d.getFullYear();
  const weekYear = getISOWeekYear(d);
  const month = d.getMonth() + 1;
  const day = d.getDate();
  const hour = d.getHours();
  const minute = d.getMinutes();
  const second = d.getSeconds();
  const h12 = hour % 12 || 12;
  const ampm = hour < 12 ? "AM" : "PM";
  const week = getISOWeek(d);
  const quarter = getQuarter(d);

  return format.replace(TOKEN_RE, (tok, literal?: string) => {
    if (literal !== undefined) return literal;
    switch (tok) {
      case "GGGG":
      case "gggg":
        return String(weekYear);
      case "YYYY":
        return String(year);
      case "YY":
        return String(year).slice(-2);
      case "MM":
        return pad2(month);
      case "M":
        return String(month);
      case "DD":
        return pad2(day);
      case "D":
        return String(day);
      case "HH":
        return pad2(hour);
      case "H":
        return String(hour);
      case "hh":
        return pad2(h12);
      case "h":
        return String(h12);
      case "mm":
        return pad2(minute);
      case "m":
        return String(minute);
      case "ss":
        return pad2(second);
      case "s":
        return String(second);
      case "A":
        return ampm;
      case "a":
        return ampm.toLowerCase();
      case "Q":
        return String(quarter);
      case "WW":
        return pad2(week);
      case "w":
        return String(week);
      case "wo":
        return formatWeekOrdinal(week, locale);
      default:
        return tok;
    }
  });
}

export function formatTime(date: DateInput, format = "HH:mm:ss"): string {
  return formatDate(date, format);
}

export function parseTimeString(input: string, base?: Date): Date | null {
  const trimmed = input.trim();
  if (!trimmed) return null;
  const m = trimmed.match(/^(\d{1,2})(?::(\d{1,2}))?(?::(\d{1,2}))?\s*(am|pm)?$/i);
  if (!m) return null;
  let hour = parseInt(m[1], 10);
  const minute = m[2] !== undefined ? parseInt(m[2], 10) : 0;
  const second = m[3] !== undefined ? parseInt(m[3], 10) : 0;
  const meridiem = m[4]?.toLowerCase();

  if (minute < 0 || minute > 59 || second < 0 || second > 59) return null;
  if (meridiem) {
    if (hour < 1 || hour > 12) return null;
    if (meridiem === "am") hour = hour === 12 ? 0 : hour;
    else hour = hour === 12 ? 12 : hour + 12;
  } else if (hour < 0 || hour > 23) {
    return null;
  }
  const d = base ? cloneDate(base) : startOfDay(new Date());
  d.setHours(hour, minute, second, 0);
  return d;
}

export function parseDate(input: DateInput, format?: string): Date | null {
  if (isNullish(input) || input === "") return null;
  if (isDate(input)) return isValidDate(input) ? cloneDate(input) : null;
  if (isNumber(input)) {
    const d = new Date(input);
    return isValidDate(d) ? d : null;
  }
  const str = String(input).trim();
  if (!str) return null;

  // Time-only format (supports HH:mm:ss, HH.mm, HH时mm分, etc.)
  if (format && !/[YMDWQywdq]/.test(format) && /[Hms]/.test(format)) {
    const numParts = str.match(/\d+/g);
    const meridiem = str.match(/\b(am|pm)\b/i)?.[1]?.toLowerCase();
    if (numParts && numParts.length >= 1) {
      let hh = parseInt(numParts[0], 10);
      const mm = numParts[1] !== undefined ? parseInt(numParts[1], 10) : 0;
      const ss = numParts[2] !== undefined ? parseInt(numParts[2], 10) : 0;
      if (mm >= 0 && mm <= 59 && ss >= 0 && ss <= 59) {
        if (meridiem) {
          if (hh < 1 || hh > 12) return null;
          hh = meridiem === "am" ? (hh === 12 ? 0 : hh) : hh === 12 ? 12 : hh + 12;
        }
        if (hh >= 0 && hh <= 23) {
          const d = startOfDay(new Date());
          d.setHours(hh, mm, ss, 0);
          return d;
        }
      }
    }
    return parseTimeString(str);
  }

  // Explicit week strings (e.g. 2027-35周, 2027-35th, 2027-W35) or format-aware week parsing (e.g. YYYY-wo / YYYY-WW)
  const explicitWeekMatch = str.match(
    /^(\d{4})[-\s]?(?:W(\d{1,2})|(\d{1,2})(?:周|st|nd|rd|th|wo|w))$/i
  );
  const plainWeekMatch =
    format && isWeekFormat(format) ? str.match(/^(\d{4})[-/.](\d{1,2})$/) : null;
  const matchedWeek = explicitWeekMatch ?? plainWeekMatch;
  if (matchedWeek) {
    const y = parseInt(matchedWeek[1], 10);
    const w = parseInt(matchedWeek[2] ?? matchedWeek[3], 10);
    if (w < 1 || w > 53) return null;
    const jan4 = new Date(y, 0, 4);
    const start = getStartOfWeek(jan4, 1);
    const result = addDays(start, (w - 1) * 7);
    return getISOWeekYear(result) === y && getISOWeek(result) === w ? result : null;
  }

  // Format-aware local parsing for MM/DD/YYYY, DD/MM/YYYY, YYYY/MM/DD, YYYY-MM-DD, etc.
  if (format) {
    const quarterMatchFmt = str.match(/^(\d{4})[-\s/]?Q([1-4])$/i);
    if (quarterMatchFmt) {
      return new Date(
        parseInt(quarterMatchFmt[1], 10),
        (parseInt(quarterMatchFmt[2], 10) - 1) * 3,
        1,
        0,
        0,
        0,
        0
      );
    }
    if (/^DD[-/.]MM[-/.]YYYY/i.test(format)) {
      const m = str.match(
        /^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})(?:[ T](\d{1,2})(?::(\d{1,2}))?(?::(\d{1,2}))?)?$/
      );
      if (m) {
        const da = parseInt(m[1], 10);
        const mo = parseInt(m[2], 10) - 1;
        const y = parseInt(m[3], 10);
        const d = new Date(
          y,
          mo,
          da,
          m[4] ? parseInt(m[4], 10) : 0,
          m[5] ? parseInt(m[5], 10) : 0,
          m[6] ? parseInt(m[6], 10) : 0,
          0
        );
        return d.getFullYear() === y && d.getMonth() === mo && d.getDate() === da ? d : null;
      }
    }
    if (/^MM[-/.]DD[-/.]YYYY/i.test(format)) {
      const m = str.match(
        /^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})(?:[ T](\d{1,2})(?::(\d{1,2}))?(?::(\d{1,2}))?)?$/
      );
      if (m) {
        const mo = parseInt(m[1], 10) - 1;
        const da = parseInt(m[2], 10);
        const y = parseInt(m[3], 10);
        const d = new Date(
          y,
          mo,
          da,
          m[4] ? parseInt(m[4], 10) : 0,
          m[5] ? parseInt(m[5], 10) : 0,
          m[6] ? parseInt(m[6], 10) : 0,
          0
        );
        return d.getFullYear() === y && d.getMonth() === mo && d.getDate() === da ? d : null;
      }
    }
  }

  // Year / Month / Quarter / Date common patterns
  const ymdMatch = str.match(
    /^(\d{4})[-/.](\d{1,2})(?:[-/.](\d{1,2}))?(?:[ T](\d{1,2})(?::(\d{1,2}))?(?::(\d{1,2}))?)?$/
  );
  if (ymdMatch) {
    const y = parseInt(ymdMatch[1], 10);
    const mo = parseInt(ymdMatch[2], 10) - 1;
    const da = ymdMatch[3] ? parseInt(ymdMatch[3], 10) : 1;
    const hh = ymdMatch[4] ? parseInt(ymdMatch[4], 10) : 0;
    const mm = ymdMatch[5] ? parseInt(ymdMatch[5], 10) : 0;
    const ss = ymdMatch[6] ? parseInt(ymdMatch[6], 10) : 0;
    const d = new Date(y, mo, da, hh, mm, ss, 0);
    if (d.getFullYear() === y && d.getMonth() === mo && d.getDate() === da) {
      return d;
    }
    return null;
  }

  const yearOnly = str.match(/^(\d{4})$/);
  if (yearOnly) {
    return new Date(parseInt(yearOnly[1], 10), 0, 1, 0, 0, 0, 0);
  }

  const quarterMatch = str.match(/^(\d{4})-Q([1-4])$/i);
  if (quarterMatch) {
    const y = parseInt(quarterMatch[1], 10);
    const q = parseInt(quarterMatch[2], 10);
    return new Date(y, (q - 1) * 3, 1, 0, 0, 0, 0);
  }

  const native = new Date(str);
  return isValidDate(native) ? native : null;
}

export function getDefaultFormat(
  picker: "date" | "week" | "month" | "quarter" | "year" = "date",
  showTime = false
): string {
  switch (picker) {
    case "year":
      return "YYYY";
    case "quarter":
      return "YYYY-[Q]Q";
    case "month":
      return "YYYY-MM";
    case "week":
      return "YYYY-wo";
    case "date":
    default:
      return showTime ? "YYYY-MM-DD HH:mm:ss" : "YYYY-MM-DD";
  }
}
