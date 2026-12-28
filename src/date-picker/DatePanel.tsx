import { createEffect, createMemo, createSignal, For, Show, untrack } from "solid-js";
import type { JSX } from "@solidjs/web";
import {
  compareDates,
  cx,
  getCalendarCells,
  getISOWeek,
  getQuarter,
  isSameDay,
  isSameMonth,
  isSameQuarter,
  isSameWeek,
  isSameYear,
  mergeStyle,
} from "_utils/index";
import { ChevronLeftIcon, ChevronRightIcon, DoubleLeftIcon, DoubleRightIcon } from "_icon";
import { useConfig } from "_hooks/useConfig";
import { useLocale } from "_hooks/useLocale";
import { buildDayKey, getDateRangeBounds, resolvePickerPanelModeShift } from "./helpers";
import type { DatePickerLocale, DatePickerPanelMode, DatePickerProps, PickerMode } from "./types";

export interface CalendarPanelInternalProps {
  viewDate: Date;
  onViewDateChange: (d: Date) => void;
  selectedDate: Date | null;
  selectedDates?: Date[];
  rangeStart?: Date | null;
  rangeEnd?: Date | null;
  hoverDate?: Date | null;
  onHoverDate?: (d: Date | null) => void;
  picker: PickerMode;
  mode?: DatePickerPanelMode;
  showWeek?: boolean;
  locale?: DatePickerLocale;
  onModeChange?: (mode: DatePickerPanelMode) => void;
  disabledDate?: (date: Date) => boolean;
  cellRender?: DatePickerProps["cellRender"];
  dateRender?: DatePickerProps["dateRender"];
  prevIcon?: DatePickerProps["prevIcon"];
  nextIcon?: DatePickerProps["nextIcon"];
  superPrevIcon?: DatePickerProps["superPrevIcon"];
  superNextIcon?: DatePickerProps["superNextIcon"];
  headerCls?: string;
  headerSty?: JSX.CSSProperties;
  bodyCls?: string;
  bodySty?: JSX.CSSProperties;
  contentCls?: string;
  contentSty?: JSX.CSSProperties;
  itemCls?: string;
  itemSty?: JSX.CSSProperties;
  onSelect: (d: Date) => void;
}

export function DatePanelInternal(props: CalendarPanelInternalProps) {
  const config = useConfig();
  const pickerPrefix = () => config().getPrefixCls("picker");
  const contextLocale = useLocale("DatePicker");
  const locale = () => (props.locale ? { ...contextLocale(), ...props.locale } : contextLocale());
  const [innerMode, setInnerMode] = createSignal<DatePickerPanelMode>(
    untrack(() => props.mode ?? props.picker)
  );
  const panelMode = (): DatePickerPanelMode => props.mode ?? innerMode();
  const setPanelMode = (m: DatePickerPanelMode) => {
    if (props.mode === undefined) setInnerMode(m);
    props.onModeChange?.(m);
  };
  createEffect(
    () => props.picker,
    (p) => {
      if (props.mode === undefined) setInnerMode(p);
    }
  );

  const year = () => props.viewDate.getFullYear();
  const month = () => props.viewDate.getMonth();
  const decadeStart = () => Math.floor(year() / 10) * 10;

  const cells = createMemo(() => getCalendarCells(props.viewDate, 1));
  const weeks = createMemo(() => {
    const c = cells();
    const out = [];
    for (let i = 0; i < 6; i++) out.push(c.slice(i * 7, i * 7 + 7));
    return out;
  });

  const weekHeaders = createMemo(() => {
    const d = locale().shortWeekDays;
    return [d[1], d[2], d[3], d[4], d[5], d[6], d[0]];
  });

  const rangeBounds = createMemo(() =>
    getDateRangeBounds(props.rangeStart, props.rangeEnd, props.hoverDate)
  );

  const selectedDateKeySet = createMemo(() => {
    const list = props.selectedDates;
    if (!list || list.length === 0) return null;
    const set = new Set<string>();
    for (const d of list) set.add(buildDayKey(d));
    return set;
  });

  const inRange = (d: Date) => {
    const bounds = rangeBounds();
    if (!bounds) return false;
    return compareDates(d, bounds[0], "day") > 0 && compareDates(d, bounds[1], "day") < 0;
  };

  const isRangeStart = (d: Date) => {
    const bounds = rangeBounds();
    return Boolean(bounds && isSameDay(d, bounds[0]));
  };

  const isRangeEnd = (d: Date) => {
    const bounds = rangeBounds();
    return Boolean(bounds && isSameDay(d, bounds[1]));
  };

  const handleHeaderShift = (dir: -1 | 1, superShift: boolean) => {
    props.onViewDateChange(
      resolvePickerPanelModeShift(panelMode(), props.viewDate, dir, superShift)
    );
  };

  const decadeYears = createMemo(() => Array.from({ length: 12 }, (_, i) => decadeStart() - 1 + i));
  const showWeekCol = () => props.picker === "week" || Boolean(props.showWeek);

  return (
    <div class={`${pickerPrefix()}-panel`}>
      <div class={cx(`${pickerPrefix()}-header`, props.headerCls)} style={props.headerSty}>
        <div class={`${pickerPrefix()}-header-nav`}>
          <button
            type="button"
            class={`${pickerPrefix()}-header-btn`}
            aria-label="Previous Year"
            onClick={() => handleHeaderShift(-1, true)}
          >
            {props.superPrevIcon ?? <DoubleLeftIcon size={12} />}
          </button>
          <Show when={panelMode() === "date" || panelMode() === "week"}>
            <button
              type="button"
              class={`${pickerPrefix()}-header-btn`}
              aria-label="Previous Month"
              onClick={() => handleHeaderShift(-1, false)}
            >
              {props.prevIcon ?? <ChevronLeftIcon size={12} />}
            </button>
          </Show>
        </div>

        <div class={`${pickerPrefix()}-header-view`}>
          <Show when={panelMode() === "date" || panelMode() === "week"}>
            <button type="button" onClick={() => setPanelMode("year")}>
              {year()}
            </button>
            <button type="button" onClick={() => setPanelMode("month")}>
              {locale().shortMonths[month()]}
            </button>
          </Show>
          <Show when={panelMode() === "month" || panelMode() === "quarter"}>
            <button type="button" onClick={() => setPanelMode("year")}>
              {year()}
            </button>
          </Show>
          <Show when={panelMode() === "year" || panelMode() === "decade"}>
            <span>
              {decadeStart()}–{decadeStart() + 9}
            </span>
          </Show>
        </div>

        <div class={`${pickerPrefix()}-header-nav`}>
          <Show when={panelMode() === "date" || panelMode() === "week"}>
            <button
              type="button"
              class={`${pickerPrefix()}-header-btn`}
              aria-label="Next Month"
              onClick={() => handleHeaderShift(1, false)}
            >
              {props.nextIcon ?? <ChevronRightIcon size={12} />}
            </button>
          </Show>
          <button
            type="button"
            class={`${pickerPrefix()}-header-btn`}
            aria-label="Next Year"
            onClick={() => handleHeaderShift(1, true)}
          >
            {props.superNextIcon ?? <DoubleRightIcon size={12} />}
          </button>
        </div>
      </div>

      <div
        class={cx(`${pickerPrefix()}-body`, props.bodyCls)}
        style={props.bodySty}
        onMouseLeave={() => props.onHoverDate?.(null)}
      >
        <Show when={panelMode() === "date" || panelMode() === "week"}>
          <table class={cx(`${pickerPrefix()}-content`, props.contentCls)} style={props.contentSty}>
            <thead>
              <tr>
                <Show when={showWeekCol()}>
                  <th />
                </Show>
                <For each={weekHeaders()}>{(d) => <th>{d}</th>}</For>
              </tr>
            </thead>
            <tbody>
              <For each={weeks()}>
                {(row) => {
                  const isWeekSelected = () =>
                    props.picker === "week" &&
                    (isSameWeek(row[0].date, props.selectedDate) ||
                      isSameWeek(row[0].date, props.rangeStart) ||
                      isSameWeek(row[0].date, props.rangeEnd));
                  const firstEnabledDay = createMemo(
                    () => row.find((c) => !props.disabledDate?.(c.date))?.date
                  );
                  return (
                    <tr
                      class={{
                        [`${pickerPrefix()}-week-row`]: props.picker === "week",
                        selected: isWeekSelected(),
                      }}
                    >
                      <Show when={showWeekCol()}>
                        <td
                          class={cx(
                            `${pickerPrefix()}-cell`,
                            `${pickerPrefix()}-cell-week`,
                            `${pickerPrefix()}-week-num`,
                            !firstEnabledDay() && `${pickerPrefix()}-cell-disabled`,
                            props.itemCls
                          )}
                          style={props.itemSty}
                          onMouseEnter={() => props.onHoverDate?.(row[0].date)}
                          onClick={() => {
                            const target = firstEnabledDay();
                            if (target) props.onSelect(target);
                          }}
                        >
                          <div class={`${pickerPrefix()}-cell-inner`}>
                            {getISOWeek(row[0].date)}
                          </div>
                        </td>
                      </Show>
                      <For each={row}>
                        {(cell) => {
                          const disabled = () => Boolean(props.disabledDate?.(cell.date));
                          const selected = () => {
                            const selSet = selectedDateKeySet();
                            return (
                              isSameDay(cell.date, props.selectedDate) ||
                              Boolean(selSet?.has(buildDayKey(cell.date))) ||
                              isSameDay(cell.date, props.rangeStart) ||
                              isSameDay(cell.date, props.rangeEnd)
                            );
                          };
                          const origin = (
                            <div class={`${pickerPrefix()}-cell-inner`}>{cell.date.getDate()}</div>
                          );
                          return (
                            <td
                              class={cx(
                                `${pickerPrefix()}-cell`,
                                cell.inCurrentMonth && `${pickerPrefix()}-cell-in-view`,
                                cell.isToday && `${pickerPrefix()}-cell-today`,
                                props.picker !== "week" &&
                                  selected() &&
                                  `${pickerPrefix()}-cell-selected`,
                                inRange(cell.date) && `${pickerPrefix()}-cell-in-range`,
                                isRangeStart(cell.date) && `${pickerPrefix()}-cell-range-start`,
                                isRangeEnd(cell.date) && `${pickerPrefix()}-cell-range-end`,
                                Boolean(
                                  props.hoverDate &&
                                  !props.rangeEnd &&
                                  isSameDay(cell.date, props.hoverDate)
                                ) && `${pickerPrefix()}-cell-range-hover`,
                                disabled() && `${pickerPrefix()}-cell-disabled`,
                                props.itemCls
                              )}
                              style={props.itemSty}
                              aria-disabled={disabled() ? "true" : undefined}
                              aria-selected={selected() ? "true" : undefined}
                              onMouseEnter={() => props.onHoverDate?.(cell.date)}
                              onClick={() => !disabled() && props.onSelect(cell.date)}
                            >
                              {props.cellRender
                                ? props.cellRender(cell.date, { originNode: origin, type: "date" })
                                : props.dateRender
                                  ? props.dateRender(cell.date, new Date())
                                  : origin}
                            </td>
                          );
                        }}
                      </For>
                    </tr>
                  );
                }}
              </For>
            </tbody>
          </table>
        </Show>

        <Show when={panelMode() === "month"}>
          <div class={cx(`${pickerPrefix()}-grid-3x4`, props.contentCls)} style={props.contentSty}>
            <For each={locale().shortMonths}>
              {(label, idx) => {
                const d = () => new Date(year(), idx(), 1);
                const selected = () => isSameMonth(d(), props.selectedDate);
                const disabled = () => Boolean(props.disabledDate?.(d()));
                return (
                  <div
                    class={cx(
                      `${pickerPrefix()}-grid-cell`,
                      selected() && "selected",
                      disabled() && "disabled",
                      props.itemCls
                    )}
                    style={props.itemSty}
                    aria-disabled={disabled() ? "true" : undefined}
                    onClick={() => {
                      if (disabled()) return;
                      if (props.picker === "month") props.onSelect(d());
                      else {
                        props.onViewDateChange(d());
                        setPanelMode(props.picker);
                      }
                    }}
                  >
                    {label}
                  </div>
                );
              }}
            </For>
          </div>
        </Show>

        <Show when={panelMode() === "quarter"}>
          <div
            class={cx(`${pickerPrefix()}-grid-3x4`, props.contentCls)}
            style={mergeStyle({ "grid-template-columns": "repeat(4, 1fr)" }, props.contentSty)}
          >
            <For each={[1, 2, 3, 4]}>
              {(q) => {
                const d = () => new Date(year(), (q - 1) * 3, 1);
                const selected = () =>
                  props.selectedDate !== null &&
                  isSameQuarter(d(), props.selectedDate) &&
                  getQuarter(props.selectedDate) === q;
                const disabled = () => Boolean(props.disabledDate?.(d()));
                return (
                  <div
                    class={cx(
                      `${pickerPrefix()}-grid-cell`,
                      selected() && "selected",
                      disabled() && "disabled",
                      props.itemCls
                    )}
                    style={props.itemSty}
                    aria-disabled={disabled() ? "true" : undefined}
                    onClick={() => !disabled() && props.onSelect(d())}
                  >
                    Q{q}
                  </div>
                );
              }}
            </For>
          </div>
        </Show>

        <Show when={panelMode() === "year" || panelMode() === "decade"}>
          <div class={cx(`${pickerPrefix()}-grid-3x4`, props.contentCls)} style={props.contentSty}>
            <For each={decadeYears()}>
              {(y) => {
                const d = () => new Date(y, 0, 1);
                const selected = () => isSameYear(d(), props.selectedDate);
                const disabled = () => Boolean(props.disabledDate?.(d()));
                return (
                  <div
                    class={cx(
                      `${pickerPrefix()}-grid-cell`,
                      selected() && "selected",
                      disabled() && "disabled",
                      props.itemCls
                    )}
                    style={mergeStyle(
                      { opacity: y < decadeStart() || y > decadeStart() + 9 ? 0.45 : 1 },
                      props.itemSty
                    )}
                    aria-disabled={disabled() ? "true" : undefined}
                    onClick={() => {
                      if (disabled()) return;
                      if (props.picker === "year") props.onSelect(d());
                      else {
                        props.onViewDateChange(d());
                        setPanelMode(props.picker);
                      }
                    }}
                  >
                    {y}
                  </div>
                );
              }}
            </For>
          </div>
        </Show>
      </div>
    </div>
  );
}
