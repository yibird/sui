import { createMemo, createSignal, For, Show, untrack } from "solid-js";
import {
  cx,
  dayOrdinal,
  formatDate,
  getDefaultFormat,
  isObject,
  isSameDay,
  markOverlayEscapeHandled,
  mergeStyle,
  parseDate,
  resolveSemantic,
  type DateInput,
} from "_utils/index";
import { Calendar, CloseCircleFilled } from "_icon";
import { useComponentConfig, useConfig } from "_hooks/useConfig";
import { useControlledState } from "_hooks/useControlledState";
import { useFormItemControl } from "../form/useFormItem";
import { useLocale } from "_hooks/useLocale";
import { normalizeSize } from "../config-provider/context";
import { Popup } from "../_internal/Popup";
import { TimePanel } from "../time-picker";
import { Button } from "../button";
import { Tag } from "../tag";
import { DatePanelInternal } from "./DatePanel";
import { getDatePickerPlaceholder, isDateDisabledByBounds, resolveShowTimeConfig } from "./helpers";
import { RangePicker } from "./RangePicker";
import type { DatePickerProps, PickerMode } from "./types";
import "./style/index.less";

function DatePickerBase(props: DatePickerProps) {
  const config = useConfig();
  const cfgPart = useComponentConfig("datePicker");
  const contextLocale = useLocale("DatePicker");
  const locale = () => (props.locale ? { ...contextLocale(), ...props.locale } : contextLocale());
  const formItem = useFormItemControl({
    size: () => props.size,
    disabled: () => props.disabled,
    variant: () => props.variant ?? cfgPart()?.variant,
    status: () => props.status,
    id: () => props.id,
  });
  const semantic = resolveSemantic(cfgPart, () => props);
  const prefix = () => config().getPrefixCls("picker", props.prefixCls);
  const size = () => normalizeSize(formItem.size());

  const picker = (): PickerMode => props.picker ?? "date";
  const fmt = () => props.format ?? getDefaultFormat(picker(), Boolean(props.showTime));
  const showTimeCfg = () => resolveShowTimeConfig(props.showTime);
  const showTimeDefault = () => {
    const raw = showTimeCfg().defaultValue ?? showTimeCfg().defaultOpenValue;
    return raw !== undefined ? parseDate(raw, fmt()) : null;
  };
  const localeCode = () => config().locale.locale;
  const formatVal = (d: Date) => formatDate(d, fmt(), localeCode());
  const minOrdinal = createMemo(() => {
    const parsed = parseDate(props.minDate, fmt());
    return parsed ? dayOrdinal(parsed) : null;
  });
  const maxOrdinal = createMemo(() => {
    const parsed = parseDate(props.maxDate, fmt());
    return parsed ? dayOrdinal(parsed) : null;
  });
  const effectiveDisabledDate = (d: Date): boolean =>
    isDateDisabledByBounds(d, {
      fmt: fmt(),
      disabledDate: props.disabledDate,
      minOrdinal: minOrdinal(),
      maxOrdinal: maxOrdinal(),
    });

  const [open, setOpen] = useControlledState<boolean>({
    value: () => props.open,
    defaultValue: untrack(() => Boolean(props.defaultOpen)),
    onChange: (next) => props.onOpenChange?.(next),
  });

  const [value, setValue] = useControlledState<Date | null>({
    value: () => {
      if (props.multiple) return null;
      const raw = formItem.getValue<DateInput>(props.value as DateInput);
      return raw === undefined ? undefined : parseDate(raw, fmt());
    },
    isControlled: () => !props.multiple && formItem.isControlled(props.value),
    defaultValue: untrack(() =>
      !props.multiple && !Array.isArray(props.defaultValue)
        ? parseDate(props.defaultValue, fmt())
        : null
    ),
  });

  const [multiValue, setMultiValue] = useControlledState<Date[]>({
    value: () => {
      if (!props.multiple) return undefined;
      const raw = formItem.getValue<DateInput[]>(props.value as DateInput[]);
      if (raw === undefined) return undefined;
      return Array.isArray(raw)
        ? (raw.map((x) => parseDate(x, fmt())).filter(Boolean) as Date[])
        : [];
    },
    isControlled: () => Boolean(props.multiple && formItem.isControlled(props.value)),
    defaultValue: untrack(() =>
      props.multiple && Array.isArray(props.defaultValue)
        ? (props.defaultValue.map((x) => parseDate(x, fmt())).filter(Boolean) as Date[])
        : []
    ),
  });

  const [draft, setDraft] = createSignal<Date | null>(untrack(() => value()));
  const [viewDate, setViewDate] = useControlledState<Date>({
    value: () =>
      props.pickerValue !== undefined
        ? (parseDate(props.pickerValue, fmt()) ?? undefined)
        : undefined,
    defaultValue: untrack(
      () => parseDate(props.defaultPickerValue, fmt()) ?? value() ?? new Date()
    ),
  });
  const [inputText, setInputText] = createSignal<string | null>(null);

  const panelValue = () => (props.needConfirm ? draft() : value());

  const shouldShowToday = () =>
    props.showNow !== undefined
      ? props.showNow
      : props.showToday !== undefined
        ? props.showToday
        : picker() === "date" && !props.multiple;

  const emitDate = (next: Date | null) => {
    setValue(next);
    setDraft(next);
    setInputText(null);
    const str = next ? formatVal(next) : "";
    const outVal =
      next && props.valueFormat ? formatDate(next, props.valueFormat, localeCode()) : next;
    formItem.emitChange(outVal);
    props.onChange?.(outVal, str);
  };

  const emitMultiDates = (next: Date[]) => {
    const ordered =
      props.order === false ? next : next.toSorted((a, b) => a.getTime() - b.getTime());
    setMultiValue(ordered);
    const strs = ordered.map(formatVal);
    const outVal = props.valueFormat
      ? ordered.map((d) => formatDate(d, props.valueFormat!, localeCode()))
      : ordered;
    formItem.emitChange(outVal);
    props.onChange?.(outVal as never, strs as never);
  };

  const isReadOnly = () => Boolean(props.readOnly || props.inputReadOnly);
  const allowClearCfg = () => {
    const raw = props.allowClear !== undefined ? props.allowClear : cfgPart()?.allowClear;
    return isObject(raw) ? raw : undefined;
  };
  const todayDisabled = () => effectiveDisabledDate(new Date());
  const hasValue = () => (props.multiple ? multiValue().length > 0 : Boolean(value()));
  const canClear = () =>
    Boolean(
      !allowClearCfg()?.disabled &&
      (props.allowClear ?? cfgPart()?.allowClear) !== false &&
      hasValue() &&
      !formItem.disabled() &&
      !props.readOnly
    );

  const placeholderText = () => getDatePickerPlaceholder(picker(), locale(), props.placeholder);

  return (
    <Popup
      open={open() && !formItem.disabled() && !props.readOnly}
      onOpenChange={(n) => {
        setOpen(n);
        if (n) {
          setDraft(value());
          if (value() && props.pickerValue === undefined) {
            setViewDate(value()!);
            props.onPickerValueChange?.(value()!, { source: "reset" });
          }
        } else {
          if (!props.preserveInvalidOnBlur) setInputText(null);
          formItem.emitBlur();
        }
      }}
      placement={props.placement ?? "bottomLeft"}
      trigger="click"
      toggleOnTriggerClick={false}
      motion="slide"
      getPopupContainer={props.getPopupContainer}
      disabled={formItem.disabled() || props.readOnly}
      overlayClass={cx(semantic.cls("popup.root", `${prefix()}-dropdown`), props.popupClassName)}
      overlayStyle={mergeStyle(semantic.sty("popup.root"), props.popupStyle)}
      overlay={() => {
        const panelNode = (
          <div
            class={semantic.cls("popup.container", `${prefix()}-panel-container`)}
            style={semantic.sty("popup.container")}
          >
            <div class={`${prefix()}-panels`}>
              <Show when={props.presets && props.presets.length > 0}>
                <div class={`${prefix()}-presets`}>
                  <For each={props.presets}>
                    {(preset) => {
                      const presetDate = () =>
                        typeof preset.value === "function" ? preset.value() : preset.value;
                      const disabled = () => effectiveDisabledDate(presetDate());
                      return (
                        <button
                          type="button"
                          disabled={disabled()}
                          onClick={() => {
                            const d = presetDate();
                            if (effectiveDisabledDate(d)) return;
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
                  props.onPickerValueChange?.(d, { source: "panel" });
                  props.onPanelChange?.(d, props.mode ?? picker());
                }}
                selectedDate={props.multiple ? null : panelValue()}
                selectedDates={props.multiple ? multiValue() : undefined}
                picker={picker()}
                mode={props.mode}
                showWeek={props.showWeek}
                locale={props.locale}
                onModeChange={(m) => props.onPanelChange?.(viewDate(), m)}
                disabledDate={effectiveDisabledDate}
                cellRender={props.cellRender}
                dateRender={props.dateRender}
                prevIcon={props.prevIcon}
                nextIcon={props.nextIcon}
                superPrevIcon={props.superPrevIcon}
                superNextIcon={props.superNextIcon}
                headerCls={semantic.cls("popup.header")}
                headerSty={semantic.sty("popup.header")}
                bodyCls={semantic.cls("popup.body")}
                bodySty={semantic.sty("popup.body")}
                contentCls={semantic.cls("popup.content")}
                contentSty={semantic.sty("popup.content")}
                itemCls={semantic.cls("popup.item")}
                itemSty={semantic.sty("popup.item")}
                onSelect={(d) => {
                  if (props.multiple) {
                    const cur = multiValue();
                    const exists = cur.some((x) => isSameDay(x, d));
                    emitMultiDates(exists ? cur.filter((x) => !isSameDay(x, d)) : [...cur, d]);
                    return;
                  }
                  const cur = panelValue() ?? showTimeDefault();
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

              <Show when={props.showTime && picker() === "date" && !props.multiple}>
                <div style={{ "border-inline-start": "1px solid var(--s-color-split)" }}>
                  <TimePanel
                    value={panelValue() ?? showTimeDefault()}
                    hourStep={showTimeCfg().hourStep}
                    minuteStep={showTimeCfg().minuteStep}
                    secondStep={showTimeCfg().secondStep}
                    use12Hours={showTimeCfg().use12Hours}
                    showHour={showTimeCfg().showHour}
                    showMinute={showTimeCfg().showMinute}
                    showSecond={showTimeCfg().showSecond}
                    hideDisabledOptions={showTimeCfg().hideDisabledOptions}
                    disabledTime={
                      props.disabledTime ? () => props.disabledTime!(panelValue()) : undefined
                    }
                    itemCls={semantic.cls("popup.item")}
                    itemSty={semantic.sty("popup.item")}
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
              <div
                class={semantic.cls(
                  "popup.footer",
                  `${prefix()}-footer`,
                  !(props.showTime || props.needConfirm) && `${prefix()}-footer-centered`
                )}
                style={semantic.sty("popup.footer")}
              >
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
                      if (props.needConfirm && draft()) {
                        emitDate(draft());
                        props.onOk?.(draft()!);
                      } else if (value()) {
                        props.onOk?.(value()!);
                      }
                      setOpen(false);
                    }}
                  >
                    {locale().ok}
                  </Button>
                </Show>
              </div>
            </Show>
          </div>
        );
        return props.panelRender ? props.panelRender(panelNode) : panelNode;
      }}
    >
      <div
        class={semantic.cls(
          "root",
          prefix(),
          `${prefix()}-${size()}`,
          `${prefix()}-variant-${formItem.variant()}`,
          props.multiple && `${prefix()}-multiple`,
          canClear() && `${prefix()}-has-clear`,
          formItem.hasFeedback() && `${prefix()}-has-feedback`,
          open() && `${prefix()}-focused`,
          formItem.status() && `${prefix()}-status-${formItem.status()}`,
          formItem.disabled() && `${prefix()}-disabled`,
          config().direction === "rtl" && `${prefix()}-rtl`
        )}
        style={semantic.sty("root")}
      >
        <Show when={props.prefix !== undefined}>
          <span class={semantic.cls("prefix", `${prefix()}-prefix`)} style={semantic.sty("prefix")}>
            {props.prefix}
          </span>
        </Show>
        <Show
          when={!props.multiple}
          fallback={
            <div
              class={semantic.cls("input", `${prefix()}-input`, `${prefix()}-multiple-selector`)}
              style={{
                display: "flex",
                "flex-wrap": "wrap",
                gap: "4px",
                "align-items": "center",
                flex: "1 1 auto",
                ...semantic.sty("input"),
              }}
            >
              <Show
                when={multiValue().length > 0}
                fallback={
                  <span style={{ color: "var(--s-color-text-quaternary)" }}>
                    {placeholderText()}
                  </span>
                }
              >
                <For each={multiValue()}>
                  {(d) => (
                    <Tag
                      closable={!formItem.disabled()}
                      bordered={false}
                      onClose={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        emitMultiDates(multiValue().filter((x) => !isSameDay(x, d)));
                      }}
                    >
                      {formatVal(d)}
                    </Tag>
                  )}
                </For>
              </Show>
            </div>
          }
        >
          <div class={semantic.cls("input", `${prefix()}-input`)} style={semantic.sty("input")}>
            <input
              id={formItem.id()}
              type="text"
              autocomplete={props.autoComplete ?? "off"}
              tabindex={props.tabIndex}
              readonly={isReadOnly()}
              disabled={formItem.disabled()}
              value={inputText() ?? (value() ? formatVal(value()!) : "")}
              placeholder={placeholderText()}
              aria-invalid={formItem.ariaInvalid()}
              aria-describedby={formItem.ariaDescribedBy()}
              onInput={(e) => {
                if (isReadOnly()) return;
                const v = e.currentTarget.value;
                setInputText(v);
                if (v === "") {
                  emitDate(null);
                } else {
                  const parsed = parseDate(v, fmt());
                  if (parsed && !effectiveDisabledDate(parsed)) {
                    setValue(parsed);
                    setDraft(parsed);
                    setViewDate(parsed);
                    const outVal = props.valueFormat
                      ? formatDate(parsed, props.valueFormat, localeCode())
                      : parsed;
                    formItem.emitChange(outVal);
                    props.onChange?.(outVal, formatVal(parsed));
                  }
                }
              }}
              onKeyDown={(e) => {
                if (e.key === "Escape" && open()) {
                  e.preventDefault();
                  e.stopPropagation();
                  markOverlayEscapeHandled();
                  setOpen(false);
                  return;
                }
                if (e.key === "Enter" && !isReadOnly()) {
                  const raw = inputText();
                  if (raw !== null) {
                    const parsed = raw === "" ? null : parseDate(raw, fmt());
                    if (raw === "") {
                      emitDate(null);
                    } else if (parsed && !effectiveDisabledDate(parsed)) {
                      emitDate(parsed);
                      setViewDate(parsed);
                    }
                  }
                  setOpen(false);
                }
              }}
              onBlur={() => {
                if (!props.preserveInvalidOnBlur) setInputText(null);
                if (!open()) formItem.emitBlur();
              }}
            />
          </div>
        </Show>
        <span class={semantic.cls("suffix", `${prefix()}-suffix`)} style={semantic.sty("suffix")}>
          <Show when={formItem.hasFeedback() && formItem.feedbackIcon()}>
            {formItem.feedbackIcon()}
          </Show>
          <span class={`${prefix()}-suffix-icon`}>
            <span class={`${prefix()}-suffix-glyph`}>
              {props.suffixIcon ?? props.suffix ?? cfgPart()?.suffix ?? cfgPart()?.suffixIcon ?? (
                <Calendar size={14} />
              )}
            </span>
            <Show when={canClear()}>
              <button
                type="button"
                class={`${prefix()}-clear`}
                tabindex={allowClearCfg()?.tabIndex ?? 0}
                aria-label={allowClearCfg()?.label ?? "Clear"}
                onMouseDown={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                }}
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  if (props.multiple) emitMultiDates([]);
                  else emitDate(null);
                  props.onClear?.();
                }}
              >
                {allowClearCfg()?.clearIcon ?? props.clearIcon ?? cfgPart()?.clearIcon ?? (
                  <CloseCircleFilled size={13} />
                )}
              </button>
            </Show>
          </span>
        </span>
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
