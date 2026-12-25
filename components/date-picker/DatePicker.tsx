import { createEffect, createMemo, createSignal, For, onSettled, Show, untrack } from "solid-js";
import type { JSX } from "@solidjs/web";
import {
  addMonths,
  addYears,
  CalendarIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  CloseCircleFilled,
  compareDates,
  DoubleLeftIcon,
  DoubleRightIcon,
  formatDate,
  getCalendarCells,
  getDefaultFormat,
  getISOWeek,
  getQuarter,
  isSameDay,
  isSameMonth,
  isSameQuarter,
  isSameWeek,
  isSameYear,
  parseDate,
  resolveSemantic,
  type DateInput,
  type SemanticProps,
} from "_utils/index";
import { useComponentConfig, useConfig } from "_hooks/useConfig";
import { useControlledState } from "_hooks/useControlledState";
import { useFormItemControl, type InputStatus } from "../form/useFormItem";
import { useLocale } from "_hooks/useLocale";
import { normalizeSize, type SizeType, type VariantType } from "../config-provider/context";
import { Popup, type PopupPlacement } from "../_internal/Popup";
import { TimePanel } from "../time-picker";
import { Button } from "../button";
import "./style/index.less";

export type DatePickerSlots = "root" | "input" | "suffix" | "popup";
export type PickerMode = "date" | "week" | "month" | "quarter" | "year";

export interface DatePickerPreset<T = Date> {
  label: JSX.Element;
  value: T | (() => T);
}

export interface DatePickerProps extends SemanticProps<DatePickerSlots> {
  id?: string;
  value?: DateInput;
  defaultValue?: DateInput;
  picker?: PickerMode;
  format?: string;
  showTime?: boolean;
  showToday?: boolean;
  needConfirm?: boolean;
  placeholder?: string;
  allowClear?: boolean;
  size?: SizeType;
  variant?: VariantType;
  status?: InputStatus;
  disabled?: boolean;
  readOnly?: boolean;
  placement?: PopupPlacement;
  open?: boolean;
  defaultOpen?: boolean;
  presets?: DatePickerPreset<Date>[];
  disabledDate?: (date: Date) => boolean;
  cellRender?: (current: Date, info: { originNode: JSX.Element; type: string }) => JSX.Element;
  renderExtraFooter?: (mode: PickerMode) => JSX.Element;
  onChange?: (date: Date | null, dateString: string) => void;
  onOpenChange?: (open: boolean) => void;
  onPanelChange?: (date: Date, mode: PickerMode) => void;
}

interface CalendarPanelInternalProps {
  viewDate: Date;
  onViewDateChange: (d: Date) => void;
  selectedDate: Date | null;
  rangeStart?: Date | null;
  rangeEnd?: Date | null;
  hoverDate?: Date | null;
  onHoverDate?: (d: Date | null) => void;
  picker: PickerMode;
  disabledDate?: (date: Date) => boolean;
  cellRender?: DatePickerProps["cellRender"];
  onSelect: (d: Date) => void;
}

function DatePanelInternal(props: CalendarPanelInternalProps) {
  const config = useConfig();
  const pickerPrefix = () => config().getPrefixCls("picker");
  const locale = useLocale("DatePicker");
  const [panelMode, setPanelMode] = createSignal<PickerMode | "decade">(
    untrack(() => props.picker)
  );
  createEffect(
    () => props.picker,
    (p) => {
      setPanelMode(p);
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

  const rangeBounds = () => {
    const a = props.rangeStart;
    const b = props.rangeEnd ?? props.hoverDate;
    if (!a || !b) return null;
    return compareDates(a, b, "day") <= 0 ? [a, b] : [b, a];
  };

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
    if (panelMode() === "decade" || panelMode() === "year") {
      props.onViewDateChange(addYears(props.viewDate, dir * 10));
    } else if (panelMode() === "month" || panelMode() === "quarter" || superShift) {
      props.onViewDateChange(addYears(props.viewDate, dir));
    } else {
      props.onViewDateChange(addMonths(props.viewDate, dir));
    }
  };

  const decadeYears = createMemo(() => Array.from({ length: 12 }, (_, i) => decadeStart() - 1 + i));

  return (
    <div class={`${pickerPrefix()}-panel`}>
      <div class={`${pickerPrefix()}-header`}>
        <div class={`${pickerPrefix()}-header-nav`}>
          <button
            type="button"
            class={`${pickerPrefix()}-header-btn`}
            aria-label="Previous Year"
            onClick={() => handleHeaderShift(-1, true)}
          >
            <DoubleLeftIcon size={12} />
          </button>
          <Show when={panelMode() === "date" || panelMode() === "week"}>
            <button
              type="button"
              class={`${pickerPrefix()}-header-btn`}
              aria-label="Previous Month"
              onClick={() => handleHeaderShift(-1, false)}
            >
              <ChevronLeftIcon size={12} />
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
              <ChevronRightIcon size={12} />
            </button>
          </Show>
          <button
            type="button"
            class={`${pickerPrefix()}-header-btn`}
            aria-label="Next Year"
            onClick={() => handleHeaderShift(1, true)}
          >
            <DoubleRightIcon size={12} />
          </button>
        </div>
      </div>

      <div class={`${pickerPrefix()}-body`} onMouseLeave={() => props.onHoverDate?.(null)}>
        <Show when={panelMode() === "date" || panelMode() === "week"}>
          <table class={`${pickerPrefix()}-content`}>
            <thead>
              <tr>
                <Show when={props.picker === "week"}>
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
                  const firstEnabledDay = () =>
                    row.find((c) => !props.disabledDate?.(c.date))?.date;
                  return (
                    <tr
                      class={{
                        [`${pickerPrefix()}-week-row`]: props.picker === "week",
                        selected: isWeekSelected(),
                      }}
                    >
                      <Show when={props.picker === "week"}>
                        <td
                          class={{
                            [`${pickerPrefix()}-cell`]: true,
                            [`${pickerPrefix()}-cell-week`]: true,
                            [`${pickerPrefix()}-week-num`]: true,
                            [`${pickerPrefix()}-cell-disabled`]: !firstEnabledDay(),
                          }}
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
                          const selected = () =>
                            isSameDay(cell.date, props.selectedDate) ||
                            isSameDay(cell.date, props.rangeStart) ||
                            isSameDay(cell.date, props.rangeEnd);
                          const origin = (
                            <div class={`${pickerPrefix()}-cell-inner`}>{cell.date.getDate()}</div>
                          );
                          return (
                            <td
                              class={{
                                [`${pickerPrefix()}-cell`]: true,
                                [`${pickerPrefix()}-cell-in-view`]: cell.inCurrentMonth,
                                [`${pickerPrefix()}-cell-today`]: cell.isToday,
                                [`${pickerPrefix()}-cell-selected`]:
                                  props.picker !== "week" && selected(),
                                [`${pickerPrefix()}-cell-in-range`]: inRange(cell.date),
                                [`${pickerPrefix()}-cell-range-start`]: isRangeStart(cell.date),
                                [`${pickerPrefix()}-cell-range-end`]: isRangeEnd(cell.date),
                                [`${pickerPrefix()}-cell-range-hover`]: Boolean(
                                  props.hoverDate &&
                                  !props.rangeEnd &&
                                  isSameDay(cell.date, props.hoverDate)
                                ),
                                [`${pickerPrefix()}-cell-disabled`]: disabled(),
                              }}
                              onMouseEnter={() => props.onHoverDate?.(cell.date)}
                              onClick={() => !disabled() && props.onSelect(cell.date)}
                            >
                              {props.cellRender
                                ? props.cellRender(cell.date, { originNode: origin, type: "date" })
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
          <div class={`${pickerPrefix()}-grid-3x4`}>
            <For each={locale().shortMonths}>
              {(label, idx) => {
                const d = () => new Date(year(), idx(), 1);
                const selected = () => isSameMonth(d(), props.selectedDate);
                const disabled = () => Boolean(props.disabledDate?.(d()));
                return (
                  <div
                    class={{
                      [`${pickerPrefix()}-grid-cell`]: true,
                      selected: selected(),
                      disabled: disabled(),
                    }}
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
            class={`${pickerPrefix()}-grid-3x4`}
            style={{ "grid-template-columns": "repeat(4, 1fr)" }}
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
                    class={{
                      [`${pickerPrefix()}-grid-cell`]: true,
                      selected: selected(),
                      disabled: disabled(),
                    }}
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
          <div class={`${pickerPrefix()}-grid-3x4`}>
            <For each={decadeYears()}>
              {(y) => {
                const d = () => new Date(y, 0, 1);
                const selected = () => isSameYear(d(), props.selectedDate);
                const disabled = () => Boolean(props.disabledDate?.(d()));
                return (
                  <div
                    class={{
                      [`${pickerPrefix()}-grid-cell`]: true,
                      selected: selected(),
                      disabled: disabled(),
                    }}
                    style={{ opacity: y < decadeStart() || y > decadeStart() + 9 ? 0.45 : 1 }}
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

function DatePickerBase(props: DatePickerProps) {
  const config = useConfig();
  const cfgPart = useComponentConfig("datePicker");
  const locale = useLocale("DatePicker");
  const formItem = useFormItemControl({
    size: () => props.size,
    disabled: () => props.disabled,
    variant: () => props.variant,
    status: () => props.status,
    id: () => props.id,
  });
  const semantic = resolveSemantic(cfgPart, () => props);
  const prefix = () => config().getPrefixCls("picker");
  const size = () => normalizeSize(formItem.size());

  const picker = (): PickerMode => props.picker ?? "date";
  const fmt = () => props.format ?? getDefaultFormat(picker(), Boolean(props.showTime));

  const [open, setOpen] = useControlledState<boolean>({
    value: () => props.open,
    defaultValue: untrack(() => Boolean(props.defaultOpen)),
    onChange: (next) => props.onOpenChange?.(next),
  });

  const [value, setValue] = useControlledState<Date | null>({
    value: () => {
      const raw = formItem.getValue<DateInput>(props.value);
      return raw === undefined ? undefined : parseDate(raw, fmt());
    },
    isControlled: () => formItem.isControlled(props.value),
    defaultValue: untrack(() => parseDate(props.defaultValue, fmt())),
  });

  const [draft, setDraft] = createSignal<Date | null>(untrack(() => value()));
  const [viewDate, setViewDate] = createSignal<Date>(untrack(() => value() ?? new Date()));
  const [inputText, setInputText] = createSignal<string | null>(null);

  const panelValue = () => (props.needConfirm ? draft() : value());

  const localeCode = () => config().locale.locale;
  const formatVal = (d: Date) => formatDate(d, fmt(), localeCode());
  const shouldShowToday = () =>
    props.showToday !== undefined ? props.showToday : picker() === "date";

  const emitDate = (next: Date | null) => {
    setValue(next);
    setDraft(next);
    setInputText(null);
    formItem.emitChange(next);
    props.onChange?.(next, next ? formatVal(next) : "");
  };

  const todayDisabled = () => Boolean(props.disabledDate?.(new Date()));
  const canClear = () =>
    Boolean(
      props.allowClear !== false && Boolean(value()) && !formItem.disabled() && !props.readOnly
    );

  const placeholderText = () => {
    if (props.placeholder) return props.placeholder;
    const loc = locale();
    if (picker() === "year") return loc.yearPlaceholder;
    if (picker() === "quarter") return loc.quarterPlaceholder;
    if (picker() === "month") return loc.monthPlaceholder;
    if (picker() === "week") return loc.weekPlaceholder;
    return loc.placeholder;
  };

  return (
    <Popup
      open={open() && !formItem.disabled() && !props.readOnly}
      onOpenChange={(n) => {
        setOpen(n);
        if (n) {
          setDraft(value());
          if (value()) setViewDate(value()!);
        } else {
          setInputText(null);
          formItem.emitBlur();
        }
      }}
      placement={props.placement ?? "bottomLeft"}
      trigger="click"
      toggleOnTriggerClick={false}
      motion="slide"
      block
      disabled={formItem.disabled() || props.readOnly}
      overlayClass={semantic.cls("popup", `${prefix()}-dropdown`)}
      overlayStyle={semantic.sty("popup")}
      overlay={() => (
        <div>
          <div class={`${prefix()}-panels`}>
            <Show when={props.presets && props.presets.length > 0}>
              <div class={`${prefix()}-presets`}>
                <For each={props.presets}>
                  {(preset) => {
                    const presetDate = () =>
                      typeof preset.value === "function" ? preset.value() : preset.value;
                    const disabled = () => Boolean(props.disabledDate?.(presetDate()));
                    return (
                      <button
                        type="button"
                        disabled={disabled()}
                        onClick={() => {
                          const d = presetDate();
                          if (props.disabledDate?.(d)) return;
                          emitDate(d);
                          setViewDate(d);
                          setOpen(false);
                        }}
                      >
                        {preset.label}
                      </button>
                    );
                  }}
                </For>
              </div>
            </Show>

            <DatePanelInternal
              viewDate={viewDate()}
              onViewDateChange={(d) => {
                setViewDate(d);
                props.onPanelChange?.(d, picker());
              }}
              selectedDate={panelValue()}
              picker={picker()}
              disabledDate={props.disabledDate}
              cellRender={props.cellRender}
              onSelect={(d) => {
                const cur = panelValue();
                const merged = new Date(d.getTime());
                if (props.showTime && cur) {
                  merged.setHours(cur.getHours(), cur.getMinutes(), cur.getSeconds());
                }
                if (props.needConfirm) {
                  setDraft(merged);
                } else {
                  emitDate(merged);
                  if (!props.showTime) setOpen(false);
                }
              }}
            />

            <Show when={props.showTime && picker() === "date"}>
              <div style={{ "border-inline-start": "1px solid var(--s-color-split)" }}>
                <TimePanel
                  value={panelValue()}
                  onChange={(t) => {
                    const cur = panelValue();
                    const base = cur ? new Date(cur.getTime()) : new Date();
                    base.setHours(t.getHours(), t.getMinutes(), t.getSeconds(), 0);
                    if (props.needConfirm) setDraft(base);
                    else emitDate(base);
                  }}
                />
              </div>
            </Show>
          </div>

          <Show when={props.renderExtraFooter}>
            <div class={`${prefix()}-footer-extra`}>{props.renderExtraFooter!(picker())}</div>
          </Show>

          <Show when={shouldShowToday() || props.showTime || props.needConfirm}>
            <div class={`${prefix()}-footer`}>
              <Show when={shouldShowToday()} fallback={<span />}>
                <button
                  type="button"
                  disabled={todayDisabled()}
                  class={`${prefix()}-now-btn`}
                  onClick={() => {
                    if (todayDisabled()) return;
                    const now = new Date();
                    emitDate(now);
                    setViewDate(now);
                    setOpen(false);
                  }}
                >
                  {props.showTime ? locale().now : locale().today}
                </button>
              </Show>
              <Show when={props.showTime || props.needConfirm}>
                <Button
                  type="primary"
                  size="small"
                  disabled={props.needConfirm && !draft()}
                  onClick={() => {
                    if (props.needConfirm && draft()) emitDate(draft());
                    setOpen(false);
                  }}
                >
                  {locale().ok}
                </Button>
              </Show>
            </div>
          </Show>
        </div>
      )}
    >
      <div
        class={semantic.cls(
          "root",
          prefix(),
          `${prefix()}-${size()}`,
          `${prefix()}-variant-${formItem.variant()}`,
          canClear() && `${prefix()}-has-clear`,
          open() && `${prefix()}-focused`,
          formItem.status() && `${prefix()}-status-${formItem.status()}`,
          formItem.disabled() && `${prefix()}-disabled`
        )}
        style={semantic.sty("root")}
      >
        <div class={semantic.cls("input", `${prefix()}-input`)} style={semantic.sty("input")}>
          <input
            id={formItem.id()}
            type="text"
            readonly={props.readOnly}
            disabled={formItem.disabled()}
            value={inputText() ?? (value() ? formatVal(value()!) : "")}
            placeholder={placeholderText()}
            aria-invalid={formItem.ariaInvalid()}
            aria-describedby={formItem.ariaDescribedBy()}
            onInput={(e) => {
              if (props.readOnly) return;
              const v = e.currentTarget.value;
              setInputText(v);
              if (v === "") {
                emitDate(null);
              } else {
                const parsed = parseDate(v, fmt());
                if (parsed && !props.disabledDate?.(parsed)) {
                  setValue(parsed);
                  setDraft(parsed);
                  setViewDate(parsed);
                  formItem.emitChange(parsed);
                  props.onChange?.(parsed, formatVal(parsed));
                }
              }
            }}
            onBlur={() => {
              setInputText(null);
              if (!open()) formItem.emitBlur();
            }}
          />
        </div>
        <span class={semantic.cls("suffix", `${prefix()}-suffix`)} style={semantic.sty("suffix")}>
          <span class={`${prefix()}-suffix-icon`}>
            <CalendarIcon size={14} class={`${prefix()}-suffix-glyph`} />
            <Show when={canClear()}>
              <button
                type="button"
                class={`${prefix()}-clear`}
                aria-label="Clear"
                onMouseDown={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                }}
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  emitDate(null);
                }}
              >
                <CloseCircleFilled size={13} />
              </button>
            </Show>
          </span>
        </span>
      </div>
    </Popup>
  );
}

export interface RangePickerProps extends Omit<
  DatePickerProps,
  "value" | "defaultValue" | "onChange" | "placeholder" | "presets"
> {
  value?: [DateInput, DateInput] | null;
  defaultValue?: [DateInput, DateInput] | null;
  placeholder?: [string, string];
  presets?: DatePickerPreset<[Date, Date]>[];
  onChange?: (dates: [Date | null, Date | null] | null, dateStrings: [string, string]) => void;
}

function RangePicker(props: RangePickerProps) {
  const config = useConfig();
  const cfgPart = useComponentConfig("datePicker");
  const locale = useLocale("DatePicker");
  const formItem = useFormItemControl({
    size: () => props.size,
    disabled: () => props.disabled,
    variant: () => props.variant,
    status: () => props.status,
    id: () => props.id,
  });
  const semantic = resolveSemantic(cfgPart, () => props);
  const prefix = () => config().getPrefixCls("picker");
  const size = () => normalizeSize(formItem.size());
  const picker = (): PickerMode => props.picker ?? "date";
  const fmt = () => props.format ?? getDefaultFormat(picker(), Boolean(props.showTime));

  const [open, setOpen] = useControlledState<boolean>({
    value: () => props.open,
    defaultValue: untrack(() => Boolean(props.defaultOpen)),
    onChange: (n) => props.onOpenChange?.(n),
  });

  const [range, setRange] = useControlledState<[Date | null, Date | null] | null>({
    value: () => {
      const raw = formItem.getValue<[DateInput, DateInput] | null>(props.value);
      if (raw === undefined) return undefined;
      if (!raw || (!raw[0] && !raw[1])) return null;
      return [parseDate(raw[0], fmt()), parseDate(raw[1], fmt())];
    },
    isControlled: () => formItem.isControlled(props.value),
    defaultValue: untrack(() =>
      props.defaultValue
        ? [parseDate(props.defaultValue[0], fmt()), parseDate(props.defaultValue[1], fmt())]
        : null
    ),
  });

  const [draftRange, setDraftRange] = createSignal<[Date | null, Date | null] | null>(
    untrack(() => range())
  );
  const [pickingEnd, setPickingEnd] = createSignal(false);
  const [activeInput, setActiveInput] = createSignal<0 | 1>(0);
  const [tempStart, setTempStart] = createSignal<Date | null>(null);
  const [hoverDate, setHoverDate] = createSignal<Date | null>(null);
  const [leftView, setLeftView] = createSignal(untrack(() => range()?.[0] ?? new Date()));
  const [barStyle, setBarStyle] = createSignal<{ left: number; width: number }>({
    left: 0,
    width: 0,
  });

  let rootRef: HTMLDivElement | undefined;
  let startWrapRef: HTMLDivElement | undefined;
  let endWrapRef: HTMLDivElement | undefined;

  const updateActiveBar = (active = untrack(activeInput)) => {
    const target = active === 1 ? endWrapRef : startWrapRef;
    if (!target || !rootRef) return;
    setBarStyle({ left: target.offsetLeft, width: target.offsetWidth });
  };

  createEffect(
    () => ({ isOpen: open(), active: activeInput(), sz: size() }),
    ({ active }) => {
      updateActiveBar(active);
      const raf = requestAnimationFrame(() => updateActiveBar(active));
      return () => cancelAnimationFrame(raf);
    }
  );

  onSettled(() => {
    if (typeof ResizeObserver === "undefined" || !rootRef) return;
    const ro = new ResizeObserver(() => updateActiveBar());
    ro.observe(rootRef);
    return () => ro.disconnect();
  });

  const stepRight = (d: Date, dir: 1 | -1) => {
    const p = picker();
    if (p === "year") return addYears(d, dir * 10);
    if (p === "month" || p === "quarter") return addYears(d, dir);
    return addMonths(d, dir);
  };

  const panelRange = () => (props.needConfirm ? draftRange() : range());

  const localeCode = () => config().locale.locale;
  const formatVal = (d: Date) => formatDate(d, fmt(), localeCode());

  const emitRange = (next: [Date | null, Date | null] | null) => {
    const normalized = next && (next[0] || next[1]) ? next : null;
    setRange(normalized);
    setDraftRange(normalized);
    formItem.emitChange(normalized);
    const strs: [string, string] = normalized
      ? [
          normalized[0] ? formatVal(normalized[0]) : "",
          normalized[1] ? formatVal(normalized[1]) : "",
        ]
      : ["", ""];
    props.onChange?.(normalized, strs);
  };

  const updateRangeTime = (side: 0 | 1, t: Date) => {
    const cur = panelRange();
    const base =
      side === 0
        ? ((pickingEnd() ? tempStart() : cur?.[0]) ?? new Date())
        : (cur?.[1] ?? cur?.[0] ?? tempStart() ?? new Date());
    const updated = new Date(base.getTime());
    updated.setHours(t.getHours(), t.getMinutes(), t.getSeconds(), 0);
    if (side === 0 && pickingEnd()) {
      setTempStart(updated);
      return;
    }
    const next: [Date | null, Date | null] =
      side === 0 ? [updated, cur?.[1] ?? null] : [cur?.[0] ?? null, updated];
    if (props.needConfirm) setDraftRange(next);
    else emitRange(next);
  };

  const handlePick = (d: Date) => {
    const cur = panelRange();
    if (!pickingEnd()) {
      const merged = new Date(d.getTime());
      if (props.showTime && cur?.[0]) {
        merged.setHours(cur[0].getHours(), cur[0].getMinutes(), cur[0].getSeconds(), 0);
      }
      setTempStart(merged);
      setPickingEnd(true);
      setActiveInput(1);
    } else {
      const start = tempStart() ?? d;
      const end = new Date(d.getTime());
      if (props.showTime && cur?.[1]) {
        end.setHours(cur[1].getHours(), cur[1].getMinutes(), cur[1].getSeconds(), 0);
      }
      const ordered: [Date, Date] =
        compareDates(start, end, "day") <= 0 ? [start, end] : [end, start];
      if (props.needConfirm) {
        setDraftRange(ordered);
      } else {
        emitRange(ordered);
      }
      setPickingEnd(false);
      setTempStart(null);
      setHoverDate(null);
      if (!props.showTime && !props.needConfirm) setOpen(false);
    }
  };

  const activeStart = () => (pickingEnd() ? tempStart() : (panelRange()?.[0] ?? null));
  const activeEnd = () => (pickingEnd() ? null : (panelRange()?.[1] ?? null));
  const canClear = () =>
    Boolean(
      props.allowClear !== false && Boolean(range()) && !formItem.disabled() && !props.readOnly
    );

  return (
    <Popup
      open={open() && !formItem.disabled() && !props.readOnly}
      onOpenChange={(n) => {
        setOpen(n);
        if (n) {
          setDraftRange(range());
          setActiveInput(pickingEnd() ? 1 : 0);
          if (range()?.[0]) setLeftView(range()![0]!);
        } else {
          setPickingEnd(false);
          setTempStart(null);
          setHoverDate(null);
          formItem.emitBlur();
        }
      }}
      placement={props.placement ?? "bottomLeft"}
      trigger="click"
      toggleOnTriggerClick={false}
      motion="slide"
      block
      disabled={formItem.disabled() || props.readOnly}
      overlayClass={semantic.cls("popup", `${prefix()}-dropdown`)}
      overlayStyle={semantic.sty("popup")}
      overlay={() => (
        <div>
          <div class={`${prefix()}-panels`}>
            <Show when={props.presets && props.presets.length > 0}>
              <div class={`${prefix()}-presets`}>
                <For each={props.presets}>
                  {(preset) => (
                    <button
                      type="button"
                      onClick={() => {
                        const pair =
                          typeof preset.value === "function" ? preset.value() : preset.value;
                        emitRange(pair);
                        setOpen(false);
                      }}
                    >
                      {preset.label}
                    </button>
                  )}
                </For>
              </div>
            </Show>
            <DatePanelInternal
              viewDate={leftView()}
              onViewDateChange={setLeftView}
              selectedDate={null}
              rangeStart={activeStart()}
              rangeEnd={activeEnd()}
              hoverDate={pickingEnd() ? hoverDate() : null}
              onHoverDate={setHoverDate}
              picker={picker()}
              disabledDate={props.disabledDate}
              cellRender={props.cellRender}
              onSelect={handlePick}
            />
            <DatePanelInternal
              viewDate={stepRight(leftView(), 1)}
              onViewDateChange={(d) => setLeftView(stepRight(d, -1))}
              selectedDate={null}
              rangeStart={activeStart()}
              rangeEnd={activeEnd()}
              hoverDate={pickingEnd() ? hoverDate() : null}
              onHoverDate={setHoverDate}
              picker={picker()}
              disabledDate={props.disabledDate}
              cellRender={props.cellRender}
              onSelect={handlePick}
            />
          </div>
          <Show when={props.showTime && picker() === "date"}>
            <div class={`${prefix()}-range-time-panels`}>
              <div class={`${prefix()}-range-time-panel`}>
                <TimePanel value={activeStart()} onChange={(t) => updateRangeTime(0, t)} />
              </div>
              <div class={`${prefix()}-range-time-panel`}>
                <TimePanel value={activeEnd()} onChange={(t) => updateRangeTime(1, t)} />
              </div>
            </div>
          </Show>
          <Show when={props.renderExtraFooter}>
            <div class={`${prefix()}-footer-extra`}>{props.renderExtraFooter!(picker())}</div>
          </Show>
          <Show when={props.showTime || props.needConfirm}>
            <div class={`${prefix()}-footer`}>
              <span />
              <Button
                type="primary"
                size="small"
                disabled={props.needConfirm && (!draftRange()?.[0] || !draftRange()?.[1])}
                onClick={() => {
                  if (props.needConfirm && draftRange()) emitRange(draftRange());
                  setOpen(false);
                }}
              >
                {locale().ok}
              </Button>
            </div>
          </Show>
        </div>
      )}
    >
      <div
        ref={(el) => {
          rootRef = el;
        }}
        class={semantic.cls(
          "root",
          prefix(),
          `${prefix()}-range`,
          `${prefix()}-${size()}`,
          `${prefix()}-variant-${formItem.variant()}`,
          canClear() && `${prefix()}-has-clear`,
          open() && `${prefix()}-focused`,
          formItem.status() && `${prefix()}-status-${formItem.status()}`,
          formItem.disabled() && `${prefix()}-disabled`
        )}
        style={semantic.sty("root")}
      >
        <div
          ref={(el) => {
            startWrapRef = el;
          }}
          class={semantic.cls("input", `${prefix()}-input`)}
          style={semantic.sty("input")}
          onClick={() => setActiveInput(0)}
        >
          <input
            id={formItem.id()}
            type="text"
            readonly
            disabled={formItem.disabled()}
            value={range()?.[0] ? formatVal(range()![0]!) : ""}
            placeholder={props.placeholder?.[0] ?? locale().rangePlaceholder[0]}
            aria-invalid={formItem.ariaInvalid()}
            onFocus={() => setActiveInput(0)}
          />
        </div>
        <span class={`${prefix()}-range-separator`}>→</span>
        <div
          ref={(el) => {
            endWrapRef = el;
          }}
          class={semantic.cls("input", `${prefix()}-input`)}
          style={semantic.sty("input")}
          onClick={() => setActiveInput(1)}
        >
          <input
            type="text"
            readonly
            disabled={formItem.disabled()}
            value={range()?.[1] ? formatVal(range()![1]!) : ""}
            placeholder={props.placeholder?.[1] ?? locale().rangePlaceholder[1]}
            onFocus={() => setActiveInput(1)}
          />
        </div>
        <span class={semantic.cls("suffix", `${prefix()}-suffix`)} style={semantic.sty("suffix")}>
          <span class={`${prefix()}-suffix-icon`}>
            <CalendarIcon size={14} class={`${prefix()}-suffix-glyph`} />
            <Show when={canClear()}>
              <button
                type="button"
                class={`${prefix()}-clear`}
                aria-label="Clear"
                onMouseDown={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                }}
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setPickingEnd(false);
                  setTempStart(null);
                  setHoverDate(null);
                  emitRange(null);
                }}
              >
                <CloseCircleFilled size={13} />
              </button>
            </Show>
          </span>
        </span>
        <div
          class={`${prefix()}-active-bar`}
          style={{
            left: `${barStyle().left}px`,
            width: `${barStyle().width}px`,
          }}
        />
      </div>
    </Popup>
  );
}

const WeekPicker = (p: Omit<DatePickerProps, "picker">) => <DatePickerBase {...p} picker="week" />;
const MonthPicker = (p: Omit<DatePickerProps, "picker">) => (
  <DatePickerBase {...p} picker="month" />
);
const QuarterPicker = (p: Omit<DatePickerProps, "picker">) => (
  <DatePickerBase {...p} picker="quarter" />
);
const YearPicker = (p: Omit<DatePickerProps, "picker">) => <DatePickerBase {...p} picker="year" />;

export const DatePicker = Object.assign(DatePickerBase, {
  RangePicker,
  WeekPicker,
  MonthPicker,
  QuarterPicker,
  YearPicker,
});

export { RangePicker, WeekPicker, MonthPicker, QuarterPicker, YearPicker };
export default DatePicker;
