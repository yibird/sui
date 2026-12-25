import { createMemo, For, Show, untrack } from "solid-js";
import type { JSX } from "@solidjs/web";
import {
  getCalendarCells,
  isSameDay,
  isSameMonth,
  parseDate,
  resolveSemantic,
  type DateInput,
  type SemanticProps,
} from "_utils/index";
import { useComponentConfig, useConfig } from "_hooks/useConfig";
import { useControlledState } from "_hooks/useControlledState";
import { useLocale } from "_hooks/useLocale";
import { Select } from "../select";
import { RadioGroup } from "../radio";
import "./style/index.less";

export type CalendarSlots = "root" | "header" | "body" | "cell";
export type CalendarMode = "month" | "year";

export interface CalendarProps extends SemanticProps<CalendarSlots> {
  prefixCls?: string;
  value?: DateInput;
  defaultValue?: DateInput;
  mode?: CalendarMode;
  defaultMode?: CalendarMode;
  fullscreen?: boolean;
  disabledDate?: (date: Date) => boolean;
  validRange?: [Date, Date];
  cellRender?: (
    date: Date,
    info: { type: "date" | "month"; originNode: JSX.Element }
  ) => JSX.Element;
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
    defaultValue: untrack(() => parseDate(props.defaultValue) ?? new Date()),
  });

  const [mode, setMode] = useControlledState<CalendarMode>({
    value: () => props.mode,
    defaultValue: untrack(() => props.defaultMode ?? "month"),
  });

  const isFullscreen = () => props.fullscreen !== false;

  const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();

  const isDateDisabled = (d: Date) => {
    if (props.validRange) {
      const t = startOfDay(d);
      if (t < startOfDay(props.validRange[0]) || t > startOfDay(props.validRange[1])) return true;
    }
    return Boolean(props.disabledDate?.(d));
  };

  const clampMonthDate = (base: Date, nextYear: number, nextMonth: number): Date => {
    const maxDay = new Date(nextYear, nextMonth + 1, 0).getDate();
    return new Date(nextYear, nextMonth, Math.min(base.getDate(), maxDay));
  };

  const selectDate = (d: Date, source: "year" | "month" | "date" | "customize") => {
    if (isDateDisabled(d)) return;
    const prev = value();
    setValue(d);
    props.onChange?.(d);
    props.onSelect?.(d, { source });
    if (
      source === "date" &&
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

  const yearOptions = createMemo(() => {
    const cur = value().getFullYear();
    const suffix = isZh() ? "年" : "";
    const arr = [];
    for (let y = cur - 10; y <= cur + 10; y++) {
      arr.push({ value: y, label: `${y}${suffix}` });
    }
    return arr;
  });

  const monthOptions = createMemo(() =>
    dateLocale().shortMonths.map((label, idx) => ({ value: idx, label }))
  );

  const monthRows = createMemo(() => {
    const list = dateLocale().months;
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
    const d = dateLocale().shortWeekDays;
    return weekStart() === 1
      ? [d[1], d[2], d[3], d[4], d[5], d[6], d[0]]
      : [d[0], d[1], d[2], d[3], d[4], d[5], d[6]];
  });

  return (
    <div
      class={semantic.cls(
        "root",
        prefix(),
        isFullscreen() ? `${prefix()}-full` : `${prefix()}-mini`
      )}
      style={semantic.sty("root")}
    >
      <div class={semantic.cls("header", `${prefix()}-header`)} style={semantic.sty("header")}>
        <Show
          when={props.headerRender}
          fallback={
            <>
              <div style={{ width: "92px" }}>
                <Select
                  size="small"
                  value={value().getFullYear()}
                  options={yearOptions()}
                  onChange={(y) => {
                    const next = clampMonthDate(value(), Number(y), value().getMonth());
                    if (isDateDisabled(next)) return;
                    selectDate(next, "year");
                    props.onPanelChange?.(next, mode());
                  }}
                />
              </div>
              <Show when={mode() === "month"}>
                <div style={{ width: "86px" }}>
                  <Select
                    size="small"
                    value={value().getMonth()}
                    options={monthOptions()}
                    onChange={(m) => {
                      const next = clampMonthDate(value(), value().getFullYear(), Number(m));
                      if (isDateDisabled(next)) return;
                      selectDate(next, "month");
                      props.onPanelChange?.(next, mode());
                    }}
                  />
                </div>
              </Show>
              <RadioGroup
                size="small"
                optionType="button"
                value={mode()}
                options={[
                  { label: calLocale().month, value: "month" },
                  { label: calLocale().year, value: "year" },
                ]}
                onChange={(e) => changeMode(e.target.value as CalendarMode)}
              />
            </>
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
            <table class={`${prefix()}-content ${prefix()}-year-table`} role="grid">
              <tbody>
                <For each={monthRows()}>
                  {(row) => (
                    <tr>
                      <For each={row}>
                        {(item) => {
                          const d = () => new Date(value().getFullYear(), item.monthIdx, 1);
                          const selected = () => isSameMonth(d(), value());
                          const disabled = () => isDateDisabled(d());
                          const origin = (
                            <div class={`${prefix()}-date ${prefix()}-month-date`}>
                              <div class={`${prefix()}-date-value`}>{item.label}</div>
                            </div>
                          );
                          return (
                            <td
                              role="gridcell"
                              tabindex={disabled() ? -1 : selected() ? 0 : -1}
                              aria-disabled={disabled() ? "true" : undefined}
                              aria-selected={selected() ? "true" : "false"}
                              class={semantic.cls(
                                "cell",
                                `${prefix()}-cell`,
                                `${prefix()}-cell-in-view`,
                                `${prefix()}-month-cell`,
                                selected() && `${prefix()}-cell-selected selected`,
                                disabled() && `${prefix()}-cell-disabled`
                              )}
                              style={semantic.sty("cell")}
                              onClick={() => selectDate(d(), "month")}
                              onKeyDown={(e) => {
                                if (!disabled() && (e.key === "Enter" || e.key === " ")) {
                                  e.preventDefault();
                                  selectDate(d(), "month");
                                }
                              }}
                            >
                              {props.cellRender
                                ? props.cellRender(d(), { type: "month", originNode: origin })
                                : origin}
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
          <table class={`${prefix()}-content`} role="grid">
            <thead>
              <tr>
                <For each={weekHeaders()}>{(d) => <th>{d}</th>}</For>
              </tr>
            </thead>
            <tbody>
              <For each={weeks()}>
                {(row) => (
                  <tr>
                    <For each={row}>
                      {(cell) => {
                        const disabled = () => isDateDisabled(cell.date);
                        const selected = () => isSameDay(cell.date, value());
                        const origin = (
                          <div class={`${prefix()}-date`}>
                            <div class={`${prefix()}-date-value`}>
                              {String(cell.date.getDate()).padStart(2, "0")}
                            </div>
                            <Show when={isFullscreen() && props.cellRender}>
                              <div class={`${prefix()}-date-content`}>
                                {props.cellRender!(cell.date, { type: "date", originNode: null })}
                              </div>
                            </Show>
                          </div>
                        );
                        return (
                          <td
                            role="gridcell"
                            tabindex={disabled() ? -1 : selected() ? 0 : -1}
                            aria-selected={selected() ? "true" : "false"}
                            aria-disabled={disabled() ? "true" : undefined}
                            class={semantic.cls(
                              "cell",
                              `${prefix()}-cell`,
                              cell.inCurrentMonth && `${prefix()}-cell-in-view`,
                              cell.isToday && `${prefix()}-cell-today`,
                              selected() && `${prefix()}-cell-selected`,
                              disabled() && `${prefix()}-cell-disabled`
                            )}
                            style={semantic.sty("cell")}
                            onClick={() => selectDate(cell.date, "date")}
                            onKeyDown={(e) => {
                              if (!disabled() && (e.key === "Enter" || e.key === " ")) {
                                e.preventDefault();
                                selectDate(cell.date, "date");
                              }
                            }}
                          >
                            {!isFullscreen() && props.cellRender
                              ? props.cellRender(cell.date, { type: "date", originNode: origin })
                              : origin}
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
