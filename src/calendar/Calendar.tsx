import { createMemo, For, onSettled, Show, untrack } from "solid-js";
import type { JSX } from "@solidjs/web";
import {
  dayOrdinal,
  getCalendarCells,
  getISOWeek,
  isNullish,
  isSameDay,
  isSameMonth,
  parseDate,
  resolveSemantic,
} from "_utils/index";
import { useComponentConfig, useConfig } from "_hooks/useConfig";
import { useControlledState } from "_hooks/useControlledState";
import { useLocale } from "_hooks/useLocale";
import { Select } from "../select";
import { RadioGroup } from "../radio";
import { NoFormStyle } from "../form/context";
import type { CalendarMode, CalendarProps } from "./types";
import "./style/index.less";

const clampMonthDate = (base: Date, nextYear: number, nextMonth: number): Date => {
  const maxDay = new Date(nextYear, nextMonth + 1, 0).getDate();
  return new Date(nextYear, nextMonth, Math.min(base.getDate(), maxDay));
};

const clampDateToRange = (d: Date, range?: [Date, Date]): Date => {
  if (!range) return d;
  const [start, end] = range;
  const t = dayOrdinal(d);
  if (t < dayOrdinal(start)) {
    return new Date(start.getFullYear(), start.getMonth(), start.getDate());
  }
  if (t > dayOrdinal(end)) {
    return new Date(end.getFullYear(), end.getMonth(), end.getDate());
  }
  return d;
};

export function Calendar(props: CalendarProps) {
  const config = useConfig();
  const cfgPart = useComponentConfig("calendar");
  const dateLocale = useLocale("DatePicker");
  const calLocale = useLocale("Calendar");
  const semantic = resolveSemantic(cfgPart, () => props);
  const prefix = () => config().getPrefixCls("calendar", props.prefixCls);

  const [value, setValue] = useControlledState<Date>({
    value: () => {
      const raw = parseDate(props.value);
      return props.value !== undefined ? (raw ?? new Date()) : undefined;
    },
    defaultValue: untrack(() =>
      clampDateToRange(parseDate(props.defaultValue) ?? new Date(), props.validRange)
    ),
  });

  const [mode, setMode] = useControlledState<CalendarMode>({
    value: () => props.mode,
    defaultValue: untrack(() => props.defaultMode ?? "month"),
  });

  const isFullscreen = () => props.fullscreen !== false;

  const validRangeBounds = createMemo(() =>
    props.validRange
      ? ([dayOrdinal(props.validRange[0]), dayOrdinal(props.validRange[1])] as const)
      : null
  );

  const clampToValidRange = (d: Date): Date => clampDateToRange(d, props.validRange);

  let rootRef: HTMLDivElement | undefined;
  onSettled(() => () => {
    rootRef = undefined;
  });

  const focusActiveCell = () => {
    queueMicrotask(() => {
      rootRef?.querySelector<HTMLTableCellElement>('td[tabindex="0"]')?.focus();
    });
  };

  const isDateDisabled = (d: Date) => {
    const bounds = validRangeBounds();
    if (bounds) {
      const t = dayOrdinal(d);
      if (t < bounds[0] || t > bounds[1]) return true;
    }
    return Boolean(props.disabledDate?.(d));
  };

  const isMonthDisabled = (year: number, monthIdx: number): boolean => {
    const bounds = validRangeBounds();
    const daysInMonth = new Date(year, monthIdx + 1, 0).getDate();
    if (bounds) {
      const firstOrd = dayOrdinal(new Date(year, monthIdx, 1));
      const lastOrd = dayOrdinal(new Date(year, monthIdx, daysInMonth));
      if (lastOrd < bounds[0] || firstOrd > bounds[1]) return true;
    }
    if (!props.disabledDate) return false;
    for (let day = 1; day <= daysInMonth; day++) {
      const candidate = new Date(year, monthIdx, day);
      if (bounds) {
        const ord = dayOrdinal(candidate);
        if (ord < bounds[0] || ord > bounds[1]) continue;
      }
      if (!props.disabledDate(candidate)) return false;
    }
    return true;
  };

  const pickEnabledDateInMonth = (year: number, monthIdx: number): Date | null => {
    const preferred = clampToValidRange(clampMonthDate(value(), year, monthIdx));
    if (
      preferred.getFullYear() === year &&
      preferred.getMonth() === monthIdx &&
      !isDateDisabled(preferred)
    ) {
      return preferred;
    }
    const daysInMonth = new Date(year, monthIdx + 1, 0).getDate();
    for (let day = 1; day <= daysInMonth; day++) {
      const candidate = new Date(year, monthIdx, day);
      if (!isDateDisabled(candidate)) return candidate;
    }
    return null;
  };

  const selectDate = (d: Date, source: "year" | "month" | "date" | "customize") => {
    if (isDateDisabled(d)) return;
    const prev = value();
    setValue(d);
    props.onChange?.(d);
    props.onSelect?.(d, { source });
    if (
      (source === "date" || source === "month") &&
      (prev.getFullYear() !== d.getFullYear() || prev.getMonth() !== d.getMonth())
    ) {
      props.onPanelChange?.(d, mode());
    }
  };

  const changeMode = (next: CalendarMode) => {
    setMode(next);
    props.onPanelChange?.(value(), next);
  };

  const isZh = () => Boolean(config().locale?.locale?.startsWith("zh"));

  const shortMonths = () => props.locale?.shortMonths ?? dateLocale().shortMonths;
  const fullMonths = () => props.locale?.months ?? dateLocale().months;
  const shortWeekDays = () => props.locale?.shortWeekDays ?? dateLocale().shortWeekDays;
  const monthLabel = () => props.locale?.month ?? calLocale().month;
  const yearLabel = () => props.locale?.year ?? calLocale().year;

  const yearOptions = createMemo(() => {
    const cur = value().getFullYear();
    const suffix = isZh() ? "年" : "";
    const minY = props.validRange ? props.validRange[0].getFullYear() : cur - 10;
    const maxY = props.validRange ? props.validRange[1].getFullYear() : cur + 10;
    const arr = [];
    for (let y = minY; y <= maxY; y++) {
      arr.push({ value: y, label: `${y}${suffix}` });
    }
    return arr;
  });

  const monthOptions = createMemo(() => {
    const list = shortMonths().map((label, idx) => ({ value: idx, label }));
    if (!props.validRange) return list;
    const [start, end] = props.validRange;
    const y = value().getFullYear();
    const startY = start.getFullYear();
    const endY = end.getFullYear();
    return list.filter(({ value: m }) => {
      if (y < startY || y > endY) return false;
      if (y === startY && m < start.getMonth()) return false;
      if (y === endY && m > end.getMonth()) return false;
      return true;
    });
  });

  const monthRows = createMemo(() => {
    const list = fullMonths();
    const rows: Array<Array<{ label: string; monthIdx: number }>> = [];
    for (let r = 0; r < 4; r++) {
      const row: Array<{ label: string; monthIdx: number }> = [];
      for (let c = 0; c < 3; c++) {
        const idx = r * 3 + c;
        if (idx < list.length) row.push({ label: list[idx], monthIdx: idx });
      }
      rows.push(row);
    }
    return rows;
  });

  const weekStart = () => (isZh() ? 1 : 0);
  const viewYear = createMemo(() => value().getFullYear());
  const viewMonth = createMemo(() => value().getMonth());

  const weeks = createMemo(() => {
    const cells = getCalendarCells(new Date(viewYear(), viewMonth(), 1), weekStart());
    const rows = [];
    for (let i = 0; i < 6; i++) rows.push(cells.slice(i * 7, i * 7 + 7));
    return rows;
  });

  const weekHeaders = createMemo(() => {
    const d = shortWeekDays();
    return weekStart() === 1
      ? [d[1], d[2], d[3], d[4], d[5], d[6], d[0]]
      : [d[0], d[1], d[2], d[3], d[4], d[5], d[6]];
  });

  const rovingDateOrd = createMemo<number | null>(() => {
    const val = value();
    if (!isDateDisabled(val)) return dayOrdinal(val);
    const rows = weeks();
    for (let r = 0; r < rows.length; r++) {
      const row = rows[r];
      for (let c = 0; c < row.length; c++) {
        if (!isDateDisabled(row[c].date)) {
          return dayOrdinal(row[c].date);
        }
      }
    }
    return null;
  });

  const rovingMonthIdx = createMemo<number | null>(() => {
    const y = viewYear();
    const m = viewMonth();
    if (!isMonthDisabled(y, m)) return m;
    for (let idx = 0; idx < 12; idx++) {
      if (!isMonthDisabled(y, idx)) return idx;
    }
    return null;
  });

  const hasDateContentRenderer = () => Boolean(props.cellRender || props.dateCellRender);
  const renderDateExtra = (date: Date) => {
    if (props.cellRender) return props.cellRender(date, { type: "date", originNode: null });
    if (props.dateCellRender) return props.dateCellRender(date);
    return undefined;
  };
  const renderDateCell = (date: Date, origin: JSX.Element) => {
    if (props.fullCellRender) return props.fullCellRender(date, { type: "date" });
    if (props.dateFullCellRender) return props.dateFullCellRender(date);
    if (!isFullscreen() && props.cellRender) {
      const out = props.cellRender(date, { type: "date", originNode: origin });
      return out !== undefined ? out : origin;
    }
    return origin;
  };
  const renderMonthCell = (date: Date, origin: ReturnType<typeof Object>) => {
    if (props.fullCellRender) return props.fullCellRender(date, { type: "month" });
    if (props.monthFullCellRender) return props.monthFullCellRender(date);
    if (props.cellRender) {
      const out = props.cellRender(date, { type: "month", originNode: origin as any });
      return out !== undefined ? out : origin;
    }
    if (props.monthCellRender) {
      const out = props.monthCellRender(date);
      return !isNullish(out) ? out : origin;
    }
    return origin;
  };

  return (
    <div
      ref={(el) => {
        rootRef = el;
      }}
      class={semantic.cls(
        "root",
        prefix(),
        isFullscreen() ? `${prefix()}-full` : `${prefix()}-mini`,
        config().direction === "rtl" && `${prefix()}-rtl`
      )}
      style={semantic.sty("root")}
    >
      <div class={semantic.cls("header", `${prefix()}-header`)} style={semantic.sty("header")}>
        <Show
          when={props.headerRender}
          fallback={
            <NoFormStyle override status>
              <div style={{ width: "92px" }}>
                <Select
                  size={isFullscreen() ? "middle" : "small"}
                  value={value().getFullYear()}
                  options={yearOptions()}
                  onChange={(y) => {
                    const raw = clampToValidRange(
                      clampMonthDate(value(), Number(y), value().getMonth())
                    );
                    const next = isDateDisabled(raw)
                      ? pickEnabledDateInMonth(raw.getFullYear(), raw.getMonth())
                      : raw;
                    if (!next) return;
                    selectDate(next, "year");
                    props.onPanelChange?.(next, mode());
                  }}
                />
              </div>
              <Show when={mode() === "month"}>
                <div style={{ width: "86px" }}>
                  <Select
                    size={isFullscreen() ? "middle" : "small"}
                    value={value().getMonth()}
                    options={monthOptions()}
                    onChange={(m) => {
                      const raw = clampToValidRange(
                        clampMonthDate(value(), value().getFullYear(), Number(m))
                      );
                      const next = isDateDisabled(raw)
                        ? pickEnabledDateInMonth(raw.getFullYear(), raw.getMonth())
                        : raw;
                      if (!next) return;
                      selectDate(next, "month");
                    }}
                  />
                </div>
              </Show>
              <RadioGroup
                size={isFullscreen() ? "middle" : "small"}
                optionType="button"
                value={mode()}
                options={[
                  { label: monthLabel(), value: "month" },
                  { label: yearLabel(), value: "year" },
                ]}
                onChange={(e) => changeMode(e.target.value as CalendarMode)}
              />
            </NoFormStyle>
          }
        >
          {props.headerRender!({
            value: value(),
            type: mode(),
            onChange: (d) => selectDate(d, "customize"),
            onTypeChange: changeMode,
          })}
        </Show>
      </div>

      <div class={semantic.cls("body", `${prefix()}-body`)} style={semantic.sty("body")}>
        <Show
          when={mode() === "month"}
          fallback={
            <table
              class={semantic.cls("content", `${prefix()}-content`, `${prefix()}-year-table`)}
              style={semantic.sty("content")}
              role="grid"
            >
              <tbody>
                <For each={monthRows()}>
                  {(row) => (
                    <tr>
                      <For each={row}>
                        {(item) => {
                          const d = () => new Date(value().getFullYear(), item.monthIdx, 1);
                          const selected = () => isSameMonth(d(), value());
                          const disabled = () =>
                            isMonthDisabled(value().getFullYear(), item.monthIdx);
                          const origin = (
                            <div
                              class={semantic.cls(
                                "itemContent",
                                `${prefix()}-date`,
                                `${prefix()}-month-date`
                              )}
                              style={semantic.sty("itemContent")}
                            >
                              <div class={`${prefix()}-date-value`}>{item.label}</div>
                              <Show
                                when={isFullscreen() && (props.cellRender || props.monthCellRender)}
                              >
                                <div class={`${prefix()}-date-content`}>
                                  {props.cellRender
                                    ? props.cellRender(d(), { type: "month", originNode: null })
                                    : props.monthCellRender?.(d())}
                                </div>
                              </Show>
                            </div>
                          );
                          return (
                            <td
                              role="gridcell"
                              title={`${value().getFullYear()}-${String(item.monthIdx + 1).padStart(2, "0")}`}
                              tabindex={
                                disabled() ? -1 : item.monthIdx === rovingMonthIdx() ? 0 : -1
                              }
                              aria-disabled={disabled() ? "true" : undefined}
                              aria-selected={selected() ? "true" : "false"}
                              class={semantic.cls(
                                "item",
                                semantic.cls(
                                  "cell",
                                  `${prefix()}-cell`,
                                  `${prefix()}-cell-in-view`,
                                  `${prefix()}-month-cell`,
                                  selected() && `${prefix()}-cell-selected selected`,
                                  disabled() && `${prefix()}-cell-disabled`
                                )
                              )}
                              style={semantic.sty("item", semantic.sty("cell"))}
                              onClick={() => {
                                const target = pickEnabledDateInMonth(
                                  value().getFullYear(),
                                  item.monthIdx
                                );
                                if (target) selectDate(target, "month");
                              }}
                              onKeyDown={(e) => {
                                if (disabled()) return;
                                if (e.key === "Enter" || e.key === " ") {
                                  e.preventDefault();
                                  const target = pickEnabledDateInMonth(
                                    value().getFullYear(),
                                    item.monthIdx
                                  );
                                  if (target) selectDate(target, "month");
                                  return;
                                }
                                const isRtl = config().direction === "rtl";
                                let deltaMonths = 0;
                                if (e.key === "ArrowRight") deltaMonths = isRtl ? -1 : 1;
                                else if (e.key === "ArrowLeft") deltaMonths = isRtl ? 1 : -1;
                                else if (e.key === "ArrowDown") deltaMonths = 3;
                                else if (e.key === "ArrowUp") deltaMonths = -3;
                                if (deltaMonths !== 0) {
                                  e.preventDefault();
                                  const nextMonthDate = new Date(
                                    d().getFullYear(),
                                    d().getMonth() + deltaMonths,
                                    1
                                  );
                                  if (
                                    !isMonthDisabled(
                                      nextMonthDate.getFullYear(),
                                      nextMonthDate.getMonth()
                                    )
                                  ) {
                                    const target = pickEnabledDateInMonth(
                                      nextMonthDate.getFullYear(),
                                      nextMonthDate.getMonth()
                                    );
                                    if (target) {
                                      selectDate(target, "month");
                                      focusActiveCell();
                                    }
                                  }
                                }
                              }}
                            >
                              {props.fullCellRender || props.monthFullCellRender
                                ? renderMonthCell(d(), origin)
                                : isFullscreen()
                                  ? origin
                                  : renderMonthCell(d(), origin)}
                            </td>
                          );
                        }}
                      </For>
                    </tr>
                  )}
                </For>
              </tbody>
            </table>
          }
        >
          <table
            class={semantic.cls("content", `${prefix()}-content`)}
            style={semantic.sty("content")}
            role="grid"
          >
            <thead>
              <tr>
                <Show when={props.showWeek}>
                  <th
                    class={`${prefix()}-week-number-header`}
                    aria-label={props.locale?.week ?? "Week"}
                  />
                </Show>
                <For each={weekHeaders()}>{(d) => <th>{d}</th>}</For>
              </tr>
            </thead>
            <tbody>
              <For each={weeks()}>
                {(row) => (
                  <tr>
                    <Show when={props.showWeek}>
                      <td class={`${prefix()}-cell ${prefix()}-week-number-cell`}>
                        {getISOWeek(row[0].date)}
                      </td>
                    </Show>
                    <For each={row}>
                      {(cell) => {
                        const disabled = () => isDateDisabled(cell.date);
                        const selected = () => isSameDay(cell.date, value());
                        const origin = (
                          <div
                            class={semantic.cls("itemContent", `${prefix()}-date`)}
                            style={semantic.sty("itemContent")}
                          >
                            <div class={`${prefix()}-date-value`}>
                              {String(cell.date.getDate()).padStart(2, "0")}
                            </div>
                            <Show when={isFullscreen() && hasDateContentRenderer()}>
                              <div class={`${prefix()}-date-content`}>
                                {renderDateExtra(cell.date)}
                              </div>
                            </Show>
                          </div>
                        );
                        return (
                          <td
                            role="gridcell"
                            title={`${cell.date.getFullYear()}-${String(cell.date.getMonth() + 1).padStart(2, "0")}-${String(cell.date.getDate()).padStart(2, "0")}`}
                            tabindex={
                              disabled() ? -1 : dayOrdinal(cell.date) === rovingDateOrd() ? 0 : -1
                            }
                            aria-current={cell.isToday ? "date" : undefined}
                            aria-selected={selected() ? "true" : "false"}
                            aria-disabled={disabled() ? "true" : undefined}
                            class={semantic.cls(
                              "item",
                              semantic.cls(
                                "cell",
                                `${prefix()}-cell`,
                                cell.inCurrentMonth && `${prefix()}-cell-in-view`,
                                cell.isToday && `${prefix()}-cell-today`,
                                selected() && `${prefix()}-cell-selected`,
                                disabled() && `${prefix()}-cell-disabled`
                              )
                            )}
                            style={semantic.sty("item", semantic.sty("cell"))}
                            onClick={() => selectDate(cell.date, "date")}
                            onKeyDown={(e) => {
                              if (disabled()) return;
                              if (e.key === "Enter" || e.key === " ") {
                                e.preventDefault();
                                selectDate(cell.date, "date");
                                return;
                              }
                              const isRtl = config().direction === "rtl";
                              let deltaDays = 0;
                              if (e.key === "ArrowRight") deltaDays = isRtl ? -1 : 1;
                              else if (e.key === "ArrowLeft") deltaDays = isRtl ? 1 : -1;
                              else if (e.key === "ArrowDown") deltaDays = 7;
                              else if (e.key === "ArrowUp") deltaDays = -7;
                              if (deltaDays !== 0) {
                                e.preventDefault();
                                const next = new Date(
                                  cell.date.getFullYear(),
                                  cell.date.getMonth(),
                                  cell.date.getDate() + deltaDays
                                );
                                if (!isDateDisabled(next)) {
                                  selectDate(next, "date");
                                  focusActiveCell();
                                }
                              }
                            }}
                          >
                            {renderDateCell(cell.date, origin)}
                          </td>
                        );
                      }}
                    </For>
                  </tr>
                )}
              </For>
            </tbody>
          </table>
        </Show>
      </div>
    </div>
  );
}

export default Calendar;
