import { createEffect, createMemo, createSignal, For, onSettled, Show, untrack } from "solid-js";
import {
  compareDates,
  cx,
  dayOrdinal,
  formatDate,
  getDefaultFormat,
  isObject,
  markOverlayEscapeHandled,
  mergeStyle,
  parseDate,
  resolveSemantic,
  type DateInput,
} from "_utils/index";
import { Calendar, CloseCircleFilled } from "_icon";
import { useComponentConfig, useConfig } from "_hooks/useConfig";
import { useControlledState } from "_hooks/useControlledState";
import { observeResize } from "_hooks/useResizeObserver";
import { useFormItemControl } from "../form/useFormItem";
import { useLocale } from "_hooks/useLocale";
import { normalizeSize } from "../config-provider/context";
import { Popup } from "../_internal/Popup";
import { TimePanel } from "../time-picker";
import { Button } from "../button";
import { DatePanelInternal } from "./DatePanel";
import { isDateDisabledByBounds, resolveShowTimeConfig, stepRangeViewDate } from "./helpers";
import type { PickerMode, RangePickerProps } from "./types";

export function RangePicker(props: RangePickerProps) {
  const config = useConfig();
  const cfgPart = useComponentConfig("datePicker");
  const rangeCfg = useComponentConfig("rangePicker");
  const contextLocale = useLocale("DatePicker");
  const locale = () => (props.locale ? { ...contextLocale(), ...props.locale } : contextLocale());
  const formItem = useFormItemControl({
    size: () => props.size,
    disabled: () =>
      Array.isArray(props.disabled)
        ? Boolean(props.disabled[0] && props.disabled[1])
        : props.disabled,
    variant: () => props.variant ?? rangeCfg()?.variant ?? cfgPart()?.variant,
    status: () => props.status,
    id: () => (isObject(props.id) ? props.id.start : props.id),
  });
  const startDisabled = () =>
    Array.isArray(props.disabled) ? Boolean(props.disabled[0]) : formItem.disabled();
  const endDisabled = () =>
    Array.isArray(props.disabled) ? Boolean(props.disabled[1]) : formItem.disabled();
  const allDisabled = () => startDisabled() && endDisabled();
  const startInputId = () => (isObject(props.id) ? props.id.start : formItem.id());
  const endInputId = () => (isObject(props.id) ? props.id.end : undefined);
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
  const [leftView, setLeftView] = useControlledState<Date>({
    value: () =>
      props.pickerValue?.[0] !== undefined
        ? (parseDate(props.pickerValue[0], fmt()) ?? undefined)
        : undefined,
    defaultValue: untrack(
      () => parseDate(props.defaultPickerValue?.[0], fmt()) ?? range()?.[0] ?? new Date()
    ),
  });
  const [barStyle, setBarStyle] = createSignal<{ left: number; width: number }>({
    left: 0,
    width: 0,
  });

  let rootRef: HTMLDivElement | undefined;
  let startWrapRef: HTMLDivElement | undefined;
  let endWrapRef: HTMLDivElement | undefined;
  let startInputRef: HTMLInputElement | undefined;
  let endInputRef: HTMLInputElement | undefined;

  const updateActiveBar = (active = untrack(activeInput)) => {
    const target = active === 1 ? endWrapRef : startWrapRef;
    if (!target || !rootRef) return;
    const nextLeft = target.offsetLeft;
    const nextWidth = target.offsetWidth;
    const prev = untrack(barStyle);
    if (prev.left === nextLeft && prev.width === nextWidth) return;
    setBarStyle({ left: nextLeft, width: nextWidth });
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
    if (!rootRef) return;
    return observeResize(rootRef, () => updateActiveBar());
  });

  const stepRight = (d: Date, dir: 1 | -1) => stepRangeViewDate(d, picker(), dir);
  const panelRange = () => (props.needConfirm ? draftRange() : range());
  const localeCode = () => config().locale.locale;
  const formatVal = (d: Date) => formatDate(d, fmt(), localeCode());

  const emitRange = (next: [Date | null, Date | null] | null) => {
    const normalized = next && (next[0] || next[1]) ? next : null;
    setRange(normalized);
    setDraftRange(normalized);
    const strs: [string, string] = normalized
      ? [
          normalized[0] ? formatVal(normalized[0]) : "",
          normalized[1] ? formatVal(normalized[1]) : "",
        ]
      : ["", ""];
    const outVal: [Date | null, Date | null] | [string, string] | null =
      normalized && props.valueFormat
        ? [
            normalized[0] ? formatDate(normalized[0], props.valueFormat, localeCode()) : "",
            normalized[1] ? formatDate(normalized[1], props.valueFormat, localeCode()) : "",
          ]
        : normalized;
    formItem.emitChange(outVal);
    props.onChange?.(outVal as never, strs as never);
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
    if (startDisabled() && !endDisabled()) {
      const start = cur?.[0] ?? null;
      const end = new Date(d.getTime());
      const endTimeSeed = cur?.[1] ?? showTimeDefault();
      if (props.showTime && endTimeSeed) {
        end.setHours(endTimeSeed.getHours(), endTimeSeed.getMinutes(), endTimeSeed.getSeconds(), 0);
      }
      const next: [Date | null, Date | null] =
        start &&
        props.order !== false &&
        (props.showTime ? start.getTime() > end.getTime() : compareDates(start, end, "day") > 0)
          ? [end, start]
          : [start, end];
      if (props.needConfirm) setDraftRange(next);
      else emitRange(next);
      if (!props.showTime && !props.needConfirm) setOpen(false);
      return;
    }
    if (!startDisabled() && endDisabled()) {
      const merged = new Date(d.getTime());
      const startTimeSeed = cur?.[0] ?? showTimeDefault();
      if (props.showTime && startTimeSeed) {
        merged.setHours(
          startTimeSeed.getHours(),
          startTimeSeed.getMinutes(),
          startTimeSeed.getSeconds(),
          0
        );
      }
      const end = cur?.[1] ?? null;
      const next: [Date | null, Date | null] =
        end &&
        props.order !== false &&
        (props.showTime ? merged.getTime() > end.getTime() : compareDates(merged, end, "day") > 0)
          ? [end, merged]
          : [merged, end];
      if (props.needConfirm) setDraftRange(next);
      else emitRange(next);
      if (!props.showTime && !props.needConfirm) setOpen(false);
      return;
    }
    if (!pickingEnd()) {
      const merged = new Date(d.getTime());
      const startTimeSeed = cur?.[0] ?? showTimeDefault();
      if (props.showTime && startTimeSeed) {
        merged.setHours(
          startTimeSeed.getHours(),
          startTimeSeed.getMinutes(),
          startTimeSeed.getSeconds(),
          0
        );
      }
      setTempStart(merged);
      setPickingEnd(true);
      setActiveInput(1);
    } else {
      const start = tempStart() ?? d;
      const end = new Date(d.getTime());
      const endTimeSeed = cur?.[1] ?? showTimeDefault();
      if (props.showTime && endTimeSeed) {
        end.setHours(endTimeSeed.getHours(), endTimeSeed.getMinutes(), endTimeSeed.getSeconds(), 0);
      }
      const cmp = props.showTime
        ? start.getTime() - end.getTime()
        : compareDates(start, end, "day");
      const ordered: [Date, Date] = props.order === false || cmp <= 0 ? [start, end] : [end, start];
      if (props.needConfirm) setDraftRange(ordered);
      else emitRange(ordered);
      setPickingEnd(false);
      setTempStart(null);
      setHoverDate(null);
      if (!props.showTime && !props.needConfirm) setOpen(false);
    }
  };

  const allowClearCfg = () => {
    const raw = props.allowClear !== undefined ? props.allowClear : cfgPart()?.allowClear;
    return isObject(raw) ? raw : undefined;
  };
  const activeStart = () => (pickingEnd() ? tempStart() : (panelRange()?.[0] ?? null));
  const activeEnd = () => (pickingEnd() ? null : (panelRange()?.[1] ?? null));
  const canClear = () =>
    Boolean(
      !allowClearCfg()?.disabled &&
      (props.allowClear ?? cfgPart()?.allowClear) !== false &&
      Boolean(range()) &&
      !startDisabled() &&
      !endDisabled() &&
      !props.readOnly
    );

  const handleInputKeyDown = (e: KeyboardEvent) => {
    if (e.key === "Escape" && open()) {
      e.preventDefault();
      e.stopPropagation();
      markOverlayEscapeHandled();
      setOpen(false);
      return;
    }
    if (e.key === "Enter") {
      e.preventDefault();
      if (!open()) {
        setOpen(true);
      } else {
        const target = props.needConfirm ? draftRange() : range();
        if (props.needConfirm && draftRange()) emitRange(draftRange());
        if (target) props.onOk?.(target);
        setOpen(false);
      }
    }
  };

  return (
    <Popup
      open={open() && !allDisabled() && !props.readOnly}
      onOpenChange={(n) => {
        setOpen(n);
        if (n) {
          setDraftRange(range());
          const initialActive: 0 | 1 = startDisabled() && !endDisabled() ? 1 : pickingEnd() ? 1 : 0;
          setActiveInput(initialActive);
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
      getPopupContainer={props.getPopupContainer}
      disabled={allDisabled() || props.readOnly}
      overlayClass={cx(semantic.cls("popup.root", `${prefix()}-dropdown`), props.popupClassName)}
      overlayStyle={mergeStyle(semantic.sty("popup.root"), props.popupStyle)}
      overlay={() => (
        <div
          class={semantic.cls("popup.container", `${prefix()}-panel-container`)}
          style={semantic.sty("popup.container")}
        >
          <div class={`${prefix()}-panels`}>
            <Show when={props.presets && props.presets.length > 0}>
              <div class={`${prefix()}-presets`}>
                <For each={props.presets}>
                  {(preset) => {
                    const pairVal = () =>
                      typeof preset.value === "function" ? preset.value() : preset.value;
                    const disabled = () => {
                      const pair = pairVal();
                      return (
                        (pair[0] != null && effectiveDisabledDate(pair[0])) ||
                        (pair[1] != null && effectiveDisabledDate(pair[1]))
                      );
                    };
                    return (
                      <button
                        type="button"
                        disabled={disabled()}
                        onClick={() => {
                          const pair = pairVal();
                          if (
                            (pair[0] != null && effectiveDisabledDate(pair[0])) ||
                            (pair[1] != null && effectiveDisabledDate(pair[1]))
                          ) {
                            return;
                          }
                          emitRange(pair);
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
              viewDate={leftView()}
              onViewDateChange={(d) => {
                setLeftView(d);
                props.onPickerValueChange?.([d, stepRight(d, 1)], {
                  source: "panel",
                  range: "start",
                });
                props.onPanelChange?.(d, props.mode?.[0] ?? picker());
              }}
              selectedDate={null}
              rangeStart={activeStart()}
              rangeEnd={activeEnd()}
              hoverDate={pickingEnd() && props.previewValue !== false ? hoverDate() : null}
              onHoverDate={props.previewValue === false ? undefined : setHoverDate}
              picker={picker()}
              mode={props.mode?.[0]}
              showWeek={props.showWeek}
              locale={props.locale}
              onModeChange={(m) => props.onPanelChange?.(leftView(), m)}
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
              onSelect={handlePick}
            />
            <DatePanelInternal
              viewDate={stepRight(leftView(), 1)}
              onViewDateChange={(d) => {
                const nextLeft = stepRight(d, -1);
                setLeftView(nextLeft);
                props.onPickerValueChange?.([nextLeft, d], {
                  source: "panel",
                  range: "end",
                });
                props.onPanelChange?.(d, props.mode?.[1] ?? picker());
              }}
              selectedDate={null}
              rangeStart={activeStart()}
              rangeEnd={activeEnd()}
              hoverDate={pickingEnd() && props.previewValue !== false ? hoverDate() : null}
              onHoverDate={props.previewValue === false ? undefined : setHoverDate}
              picker={picker()}
              mode={props.mode?.[1]}
              showWeek={props.showWeek}
              locale={props.locale}
              onModeChange={(m) => props.onPanelChange?.(stepRight(leftView(), 1), m)}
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
              onSelect={handlePick}
            />
          </div>
          <Show when={props.showTime && picker() === "date"}>
            <div class={`${prefix()}-range-time-panels`}>
              <div class={`${prefix()}-range-time-panel`}>
                <TimePanel
                  value={activeStart() ?? showTimeDefault()}
                  hourStep={showTimeCfg().hourStep}
                  minuteStep={showTimeCfg().minuteStep}
                  secondStep={showTimeCfg().secondStep}
                  use12Hours={showTimeCfg().use12Hours}
                  showHour={showTimeCfg().showHour}
                  showMinute={showTimeCfg().showMinute}
                  showSecond={showTimeCfg().showSecond}
                  hideDisabledOptions={showTimeCfg().hideDisabledOptions}
                  disabledTime={
                    props.disabledTime ? () => props.disabledTime!(activeStart()) : undefined
                  }
                  itemCls={semantic.cls("popup.item")}
                  itemSty={semantic.sty("popup.item")}
                  onChange={(t) => updateRangeTime(0, t)}
                />
              </div>
              <div class={`${prefix()}-range-time-panel`}>
                <TimePanel
                  value={activeEnd() ?? showTimeDefault()}
                  hourStep={showTimeCfg().hourStep}
                  minuteStep={showTimeCfg().minuteStep}
                  secondStep={showTimeCfg().secondStep}
                  use12Hours={showTimeCfg().use12Hours}
                  showHour={showTimeCfg().showHour}
                  showMinute={showTimeCfg().showMinute}
                  showSecond={showTimeCfg().showSecond}
                  hideDisabledOptions={showTimeCfg().hideDisabledOptions}
                  disabledTime={
                    props.disabledTime ? () => props.disabledTime!(activeEnd()) : undefined
                  }
                  itemCls={semantic.cls("popup.item")}
                  itemSty={semantic.sty("popup.item")}
                  onChange={(t) => updateRangeTime(1, t)}
                />
              </div>
            </div>
          </Show>
          <Show when={props.renderExtraFooter}>
            <div class={`${prefix()}-footer-extra`}>{props.renderExtraFooter!(picker())}</div>
          </Show>
          <Show when={props.showTime || props.needConfirm}>
            <div
              class={semantic.cls("popup.footer", `${prefix()}-footer`)}
              style={semantic.sty("popup.footer")}
            >
              <span />
              <Button
                type="primary"
                size="small"
                disabled={props.needConfirm && (!draftRange()?.[0] || !draftRange()?.[1])}
                onClick={() => {
                  const target = props.needConfirm ? draftRange() : range();
                  if (props.needConfirm && draftRange()) emitRange(draftRange());
                  if (target) props.onOk?.(target);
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
          formItem.hasFeedback() && `${prefix()}-has-feedback`,
          open() && `${prefix()}-focused`,
          formItem.status() && `${prefix()}-status-${formItem.status()}`,
          allDisabled() && `${prefix()}-disabled`,
          config().direction === "rtl" && `${prefix()}-rtl`
        )}
        style={semantic.sty("root")}
        onClick={(e) => {
          if (allDisabled() || props.readOnly) return;
          const target = e.target as Node | null;
          if (!endWrapRef?.contains(target) && !startWrapRef?.contains(target)) {
            const targetInput = startDisabled() && !endDisabled() ? endInputRef : startInputRef;
            setActiveInput(startDisabled() && !endDisabled() ? 1 : 0);
            targetInput?.focus();
          }
          if (!open()) setOpen(true);
        }}
      >
        <Show when={props.prefix !== undefined}>
          <span class={semantic.cls("prefix", `${prefix()}-prefix`)} style={semantic.sty("prefix")}>
            {props.prefix}
          </span>
        </Show>
        <div
          ref={(el) => {
            startWrapRef = el;
          }}
          class={semantic.cls("input", `${prefix()}-input`)}
          style={semantic.sty("input")}
          onClick={() => {
            if (!startDisabled()) setActiveInput(0);
          }}
        >
          <input
            ref={(el) => {
              startInputRef = el;
            }}
            id={startInputId()}
            type="text"
            autocomplete={props.autoComplete ?? "off"}
            tabindex={props.tabIndex}
            readonly
            disabled={startDisabled()}
            value={range()?.[0] ? formatVal(range()![0]!) : ""}
            placeholder={props.placeholder?.[0] ?? locale().rangePlaceholder[0]}
            aria-invalid={formItem.ariaInvalid()}
            aria-describedby={formItem.ariaDescribedBy()}
            onFocus={() => setActiveInput(0)}
            onKeyDown={handleInputKeyDown}
          />
        </div>
        <span class={`${prefix()}-range-separator`}>
          {props.separator ?? rangeCfg()?.separator ?? "→"}
        </span>
        <div
          ref={(el) => {
            endWrapRef = el;
          }}
          class={semantic.cls("input", `${prefix()}-input`)}
          style={semantic.sty("input")}
          onClick={() => {
            if (!endDisabled()) setActiveInput(1);
          }}
        >
          <input
            ref={(el) => {
              endInputRef = el;
            }}
            id={endInputId()}
            type="text"
            autocomplete={props.autoComplete ?? "off"}
            tabindex={props.tabIndex}
            readonly
            disabled={endDisabled()}
            value={range()?.[1] ? formatVal(range()![1]!) : ""}
            placeholder={props.placeholder?.[1] ?? locale().rangePlaceholder[1]}
            aria-invalid={formItem.ariaInvalid()}
            aria-describedby={formItem.ariaDescribedBy()}
            onFocus={() => setActiveInput(1)}
            onKeyDown={handleInputKeyDown}
          />
        </div>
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
                  setPickingEnd(false);
                  setTempStart(null);
                  setHoverDate(null);
                  emitRange(null);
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
