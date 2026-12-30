import { createEffect, createMemo, createSignal, For, Show, untrack } from "solid-js";
import type { JSX } from "@solidjs/web";
import {
  addYears,
  cx,
  dayOrdinal,
  formatDate,
  getCalendarCells,
  getISOWeek,
  getQuarter,
  getStartOfWeek,
  isSameDay,
  isSameMonth,
  isSameQuarter,
  isSameWeek,
  isSameYear,
  mergeStyle,
} from "_utils/index";
import { ChevronLeft, ChevronRight, DoubleLeft, DoubleRight } from "_icon";
import { useConfig } from "_hooks/useConfig";
import { useLocale } from "_hooks/useLocale";
import { TimePanel, type TimePanelProps } from "../time-picker";
import {
  getDateRangeOrdinals,
  getPeriodOrdinal,
  getPeriodRangeOrdinals,
  isMonthCellDisabled,
  isQuarterCellDisabled,
  isYearCellDisabled,
  resolvePickerPanelModeShift,
} from "./helpers";
import type {
  DatePickerLocale,
  DatePickerPanelMode,
  DatePickerProps,
  DatePickerShowTimeOptions,
  PickerMode,
} from "./types";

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
  const isZh = () => Boolean(config().locale?.locale?.toLowerCase().startsWith("zh"));
  const isRTL = () => config().direction === "rtl";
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
      if (untrack(() => props.mode) === undefined) setInnerMode(p);
    }
  );

  const year = () => props.viewDate.getFullYear();
  const month = () => props.viewDate.getMonth();
  const decadeStart = () => Math.floor(year() / 10) * 10;
  const centuryStart = () => Math.floor(year() / 100) * 100;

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

  const rangeOrdinals = createMemo(() =>
    getDateRangeOrdinals(props.rangeStart, props.rangeEnd, props.hoverDate)
  );

  const weekRangeOrdinals = createMemo<[number, number] | null>(() => {
    if (props.picker !== "week") return null;
    const b = props.rangeEnd ?? props.hoverDate;
    if (!props.rangeStart || !b) return null;
    const aOrd = dayOrdinal(getStartOfWeek(props.rangeStart, 1));
    const bOrd = dayOrdinal(getStartOfWeek(b, 1));
    return aOrd <= bOrd ? [aOrd, bOrd] : [bOrd, aOrd];
  });

  const selectedDateOrdSet = createMemo(() => {
    const list = props.selectedDates;
    if (!list || list.length === 0) return null;
    const set = new Set<number>();
    for (let i = 0; i < list.length; i++) set.add(dayOrdinal(list[i]));
    return set;
  });

  const selectedWeekOrdSet = createMemo(() => {
    const list = props.selectedDates;
    if (!list || list.length === 0) return null;
    const set = new Set<number>();
    for (let i = 0; i < list.length; i++) set.add(dayOrdinal(getStartOfWeek(list[i], 1)));
    return set;
  });

  const selectedMonthOrdSet = createMemo(() => {
    const list = props.selectedDates;
    if (!list || list.length === 0) return null;
    const set = new Set<number>();
    for (let i = 0; i < list.length; i++) set.add(getPeriodOrdinal(list[i], "month"));
    return set;
  });

  const selectedQuarterOrdSet = createMemo(() => {
    const list = props.selectedDates;
    if (!list || list.length === 0) return null;
    const set = new Set<number>();
    for (let i = 0; i < list.length; i++) set.add(getPeriodOrdinal(list[i], "quarter"));
    return set;
  });

  const selectedYearOrdSet = createMemo(() => {
    const list = props.selectedDates;
    if (!list || list.length === 0) return null;
    const set = new Set<number>();
    for (let i = 0; i < list.length; i++) set.add(getPeriodOrdinal(list[i], "year"));
    return set;
  });

  const inRange = (d: Date) => {
    const bounds = rangeOrdinals();
    if (!bounds) return false;
    const ord = dayOrdinal(d);
    return ord > bounds[0] && ord < bounds[1];
  };

  const isRangeStart = (d: Date) => {
    const bounds = rangeOrdinals();
    return Boolean(bounds && dayOrdinal(d) === bounds[0]);
  };

  const isRangeEnd = (d: Date) => {
    const bounds = rangeOrdinals();
    return Boolean(bounds && dayOrdinal(d) === bounds[1]);
  };

  const periodRangeMeta = (d: Date, mode: "month" | "quarter" | "year") => {
    const bounds = getPeriodRangeOrdinals(props.rangeStart, props.rangeEnd, props.hoverDate, mode);
    const ord = getPeriodOrdinal(d, mode);
    const isStart = Boolean(bounds && ord === bounds[0]);
    const isEnd = Boolean(bounds && ord === bounds[1]);
    const inPeriodRange = Boolean(bounds && ord > bounds[0] && ord < bounds[1]);
    const isHover = Boolean(
      props.hoverDate && !props.rangeEnd && ord === getPeriodOrdinal(props.hoverDate, mode)
    );
    const isEndpointSelected =
      (props.rangeStart != null && ord === getPeriodOrdinal(props.rangeStart, mode)) ||
      (props.rangeEnd != null && ord === getPeriodOrdinal(props.rangeEnd, mode));
    return { isStart, isEnd, inPeriodRange, isHover, isEndpointSelected };
  };

  const handleHeaderShift = (dir: -1 | 1, superShift: boolean) => {
    if (panelMode() === "decade") {
      props.onViewDateChange(addYears(props.viewDate, dir * 100));
      return;
    }
    props.onViewDateChange(
      resolvePickerPanelModeShift(panelMode(), props.viewDate, dir, superShift)
    );
  };

  const decadeYears = createMemo(() => Array.from({ length: 12 }, (_, i) => decadeStart() - 1 + i));
  const centuryDecades = createMemo(() =>
    Array.from({ length: 12 }, (_, i) => centuryStart() - 10 + i * 10)
  );
  const showWeekCol = () => props.picker === "week" || Boolean(props.showWeek);

  return (
    <div class={`${pickerPrefix()}-panel`}>
      <div class={cx(`${pickerPrefix()}-header`, props.headerCls)} style={props.headerSty}>
        <div class={`${pickerPrefix()}-header-nav`}>
          <button
            type="button"
            class={`${pickerPrefix()}-header-btn`}
            aria-label={isZh() ? "上一年" : "Previous Year"}
            onClick={() => handleHeaderShift(-1, true)}
          >
            {props.superPrevIcon ??
              (isRTL() ? (
                <DoubleRight size={18} strokeWidth={1.8} />
              ) : (
                <DoubleLeft size={18} strokeWidth={1.8} />
              ))}
          </button>
          <Show when={panelMode() === "date" || panelMode() === "week"}>
            <button
              type="button"
              class={`${pickerPrefix()}-header-btn`}
              aria-label={isZh() ? "上个月" : "Previous Month"}
              onClick={() => handleHeaderShift(-1, false)}
            >
              {props.prevIcon ??
                (isRTL() ? (
                  <ChevronRight size={16} strokeWidth={1.8} />
                ) : (
                  <ChevronLeft size={16} strokeWidth={1.8} />
                ))}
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
          <Show when={panelMode() === "year"}>
            <button type="button" onClick={() => setPanelMode("decade")}>
              {decadeStart()}–{decadeStart() + 9}
            </button>
          </Show>
          <Show when={panelMode() === "decade"}>
            <span>
              {centuryStart()}–{centuryStart() + 99}
            </span>
          </Show>
        </div>

        <div class={`${pickerPrefix()}-header-nav`}>
          <Show when={panelMode() === "date" || panelMode() === "week"}>
            <button
              type="button"
              class={`${pickerPrefix()}-header-btn`}
              aria-label={isZh() ? "下个月" : "Next Month"}
              onClick={() => handleHeaderShift(1, false)}
            >
              {props.nextIcon ??
                (isRTL() ? (
                  <ChevronLeft size={16} strokeWidth={1.8} />
                ) : (
                  <ChevronRight size={16} strokeWidth={1.8} />
                ))}
            </button>
          </Show>
          <button
            type="button"
            class={`${pickerPrefix()}-header-btn`}
            aria-label={isZh() ? "下一年" : "Next Year"}
            onClick={() => handleHeaderShift(1, true)}
          >
            {props.superNextIcon ??
              (isRTL() ? (
                <DoubleLeft size={18} strokeWidth={1.8} />
              ) : (
                <DoubleRight size={18} strokeWidth={1.8} />
              ))}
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
                  const rowWeekOrd = () => dayOrdinal(getStartOfWeek(row[0].date, 1));
                  const rowInView = () => row.some((c) => c.inCurrentMonth);
                  const isWeekSelected = () =>
                    props.picker === "week" &&
                    (isSameWeek(row[0].date, props.selectedDate) ||
                      Boolean(selectedWeekOrdSet()?.has(rowWeekOrd())) ||
                      isSameWeek(row[0].date, props.rangeStart) ||
                      isSameWeek(row[0].date, props.rangeEnd));
                  const isWeekInRange = () => {
                    const bounds = weekRangeOrdinals();
                    if (!bounds) return false;
                    const ord = rowWeekOrd();
                    return ord > bounds[0] && ord < bounds[1];
                  };
                  const isWeekHover = () =>
                    Boolean(
                      props.picker === "week" &&
                      props.hoverDate &&
                      !props.rangeEnd &&
                      isSameWeek(row[0].date, props.hoverDate)
                    );
                  const firstEnabledDay = createMemo(() =>
                    showWeekCol() ? row.find((c) => !props.disabledDate?.(c.date))?.date : undefined
                  );
                  return (
                    <tr
                      class={{
                        [`${pickerPrefix()}-week-row`]: props.picker === "week",
                        selected: isWeekSelected(),
                        [`${pickerPrefix()}-week-row-in-range`]: isWeekInRange(),
                        [`${pickerPrefix()}-week-row-range-hover`]: isWeekHover(),
                      }}
                    >
                      <Show when={showWeekCol()}>
                        <td
                          class={cx(
                            `${pickerPrefix()}-cell`,
                            `${pickerPrefix()}-cell-week`,
                            `${pickerPrefix()}-week-num`,
                            isWeekInRange() && rowInView() && `${pickerPrefix()}-cell-in-view`,
                            isWeekInRange() && `${pickerPrefix()}-cell-in-range`,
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
                          const disabled = createMemo(() =>
                            Boolean(props.disabledDate?.(cell.date))
                          );
                          const selected = () => {
                            const selSet = selectedDateOrdSet();
                            return (
                              isSameDay(cell.date, props.selectedDate) ||
                              Boolean(selSet?.has(dayOrdinal(cell.date))) ||
                              isSameDay(cell.date, props.rangeStart) ||
                              isSameDay(cell.date, props.rangeEnd)
                            );
                          };
                          const cellInRange = () =>
                            props.picker === "week" ? isWeekInRange() : inRange(cell.date);
                          const cellRangeHover = () =>
                            props.picker === "week"
                              ? isWeekHover()
                              : Boolean(
                                  props.hoverDate &&
                                  !props.rangeEnd &&
                                  isSameDay(cell.date, props.hoverDate)
                                );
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
                                cellInRange() && `${pickerPrefix()}-cell-in-range`,
                                props.picker !== "week" &&
                                  isRangeStart(cell.date) &&
                                  `${pickerPrefix()}-cell-range-start`,
                                props.picker !== "week" &&
                                  isRangeEnd(cell.date) &&
                                  `${pickerPrefix()}-cell-range-end`,
                                cellRangeHover() && `${pickerPrefix()}-cell-range-hover`,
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
                const meta = () => periodRangeMeta(d(), "month");
                const selected = () =>
                  isSameMonth(d(), props.selectedDate) ||
                  Boolean(selectedMonthOrdSet()?.has(getPeriodOrdinal(d(), "month"))) ||
                  meta().isEndpointSelected;
                const disabled = () =>
                  isMonthCellDisabled(year(), idx(), props.picker, props.disabledDate);
                return (
                  <div
                    class={cx(
                      `${pickerPrefix()}-grid-cell`,
                      selected() && "selected",
                      meta().inPeriodRange && `${pickerPrefix()}-grid-cell-in-range`,
                      meta().isStart && `${pickerPrefix()}-grid-cell-range-start`,
                      meta().isEnd && `${pickerPrefix()}-grid-cell-range-end`,
                      meta().isHover && `${pickerPrefix()}-grid-cell-range-hover`,
                      disabled() && "disabled",
                      props.itemCls
                    )}
                    style={props.itemSty}
                    aria-disabled={disabled() ? "true" : undefined}
                    onMouseEnter={() => props.picker === "month" && props.onHoverDate?.(d())}
                    onClick={() => {
                      if (disabled()) return;
                      if (props.picker === "month") props.onSelect(d());
                      else {
                        props.onViewDateChange(d());
                        setPanelMode(props.picker);
                      }
                    }}
                  >
                    {props.cellRender
                      ? props.cellRender(d(), {
                          originNode: <div class={`${pickerPrefix()}-cell-inner`}>{label}</div>,
                          type: "month",
                        })
                      : label}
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
                const meta = () => periodRangeMeta(d(), "quarter");
                const selected = () =>
                  (props.selectedDate !== null &&
                    isSameQuarter(d(), props.selectedDate) &&
                    getQuarter(props.selectedDate) === q) ||
                  Boolean(selectedQuarterOrdSet()?.has(getPeriodOrdinal(d(), "quarter"))) ||
                  meta().isEndpointSelected;
                const disabled = () =>
                  isQuarterCellDisabled(year(), q, props.picker, props.disabledDate);
                return (
                  <div
                    class={cx(
                      `${pickerPrefix()}-grid-cell`,
                      selected() && "selected",
                      meta().inPeriodRange && `${pickerPrefix()}-grid-cell-in-range`,
                      meta().isStart && `${pickerPrefix()}-grid-cell-range-start`,
                      meta().isEnd && `${pickerPrefix()}-grid-cell-range-end`,
                      meta().isHover && `${pickerPrefix()}-grid-cell-range-hover`,
                      disabled() && "disabled",
                      props.itemCls
                    )}
                    style={props.itemSty}
                    aria-disabled={disabled() ? "true" : undefined}
                    onMouseEnter={() => props.picker === "quarter" && props.onHoverDate?.(d())}
                    onClick={() => !disabled() && props.onSelect(d())}
                  >
                    {props.cellRender
                      ? props.cellRender(d(), {
                          originNode: <div class={`${pickerPrefix()}-cell-inner`}>Q{q}</div>,
                          type: "quarter",
                        })
                      : `Q${q}`}
                  </div>
                );
              }}
            </For>
          </div>
        </Show>

        <Show when={panelMode() === "year"}>
          <div class={cx(`${pickerPrefix()}-grid-3x4`, props.contentCls)} style={props.contentSty}>
            <For each={decadeYears()}>
              {(y) => {
                const d = () => new Date(y, 0, 1);
                const meta = () => periodRangeMeta(d(), "year");
                const selected = () =>
                  isSameYear(d(), props.selectedDate) ||
                  Boolean(selectedYearOrdSet()?.has(getPeriodOrdinal(d(), "year"))) ||
                  meta().isEndpointSelected;
                const disabled = () => isYearCellDisabled(y, props.picker, props.disabledDate);
                return (
                  <div
                    class={cx(
                      `${pickerPrefix()}-grid-cell`,
                      selected() && "selected",
                      meta().inPeriodRange && `${pickerPrefix()}-grid-cell-in-range`,
                      meta().isStart && `${pickerPrefix()}-grid-cell-range-start`,
                      meta().isEnd && `${pickerPrefix()}-grid-cell-range-end`,
                      meta().isHover && `${pickerPrefix()}-grid-cell-range-hover`,
                      disabled() && "disabled",
                      props.itemCls
                    )}
                    style={mergeStyle(
                      { opacity: y < decadeStart() || y > decadeStart() + 9 ? 0.45 : 1 },
                      props.itemSty
                    )}
                    aria-disabled={disabled() ? "true" : undefined}
                    onMouseEnter={() => props.picker === "year" && props.onHoverDate?.(d())}
                    onClick={() => {
                      if (disabled()) return;
                      if (props.picker === "year") props.onSelect(d());
                      else {
                        props.onViewDateChange(d());
                        setPanelMode(props.picker);
                      }
                    }}
                  >
                    {props.cellRender
                      ? props.cellRender(d(), {
                          originNode: <div class={`${pickerPrefix()}-cell-inner`}>{y}</div>,
                          type: "year",
                        })
                      : y}
                  </div>
                );
              }}
            </For>
          </div>
        </Show>

        <Show when={panelMode() === "decade"}>
          <div class={cx(`${pickerPrefix()}-grid-3x4`, props.contentCls)} style={props.contentSty}>
            <For each={centuryDecades()}>
              {(dec) => {
                const d = () => new Date(dec, 0, 1);
                const label = `${dec}-${dec + 9}`;
                const inDecade = (dt: Date | null | undefined) =>
                  Boolean(dt && dt.getFullYear() >= dec && dt.getFullYear() <= dec + 9);
                const selected = () =>
                  inDecade(props.selectedDate) ||
                  inDecade(props.rangeStart) ||
                  inDecade(props.rangeEnd) ||
                  Boolean(props.selectedDates?.some((sd) => inDecade(sd)));
                return (
                  <div
                    class={cx(
                      `${pickerPrefix()}-grid-cell`,
                      selected() && "selected",
                      props.itemCls
                    )}
                    style={mergeStyle(
                      { opacity: dec < centuryStart() || dec > centuryStart() + 90 ? 0.45 : 1 },
                      props.itemSty
                    )}
                    onClick={() => {
                      props.onViewDateChange(d());
                      setPanelMode("year");
                    }}
                  >
                    {props.cellRender
                      ? props.cellRender(d(), {
                          originNode: <div class={`${pickerPrefix()}-cell-inner`}>{label}</div>,
                          type: "decade",
                        })
                      : label}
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

export interface PickerTimePanelProps {
  prefix: string;
  value: Date | null;
  format?: string;
  showTime: DatePickerShowTimeOptions;
  disabledTime?: TimePanelProps["disabledTime"];
  onChange: (next: Date) => void;
  itemCls?: string;
  itemSty?: JSX.CSSProperties;
  className?: string;
}

/** Time column rendered next to the date panel, matching Antdv Next datetime panel layout. */
export function PickerTimePanel(props: PickerTimePanelProps) {
  const config = useConfig();
  const timeText = () =>
    props.value
      ? formatDate(props.value, props.format ?? "HH:mm:ss", config().locale.locale)
      : "\u00A0";
  return (
    <div class={cx(`${props.prefix}-time-panel`, props.className)}>
      <div class={`${props.prefix}-header ${props.prefix}-time-panel-header`}>
        <div class={`${props.prefix}-header-view`}>
          <span>{timeText()}</span>
        </div>
      </div>
      <TimePanel
        value={props.value}
        hourStep={props.showTime.hourStep}
        minuteStep={props.showTime.minuteStep}
        secondStep={props.showTime.secondStep}
        use12Hours={props.showTime.use12Hours}
        showHour={props.showTime.showHour}
        showMinute={props.showTime.showMinute}
        showSecond={props.showTime.showSecond}
        hideDisabledOptions={props.showTime.hideDisabledOptions}
        disabledTime={props.disabledTime}
        itemCls={props.itemCls}
        itemSty={props.itemSty}
        onChange={props.onChange}
      />
    </div>
  );
}
