import { createEffect, createMemo, createSignal, For, onSettled, Show, untrack } from "solid-js";
import type { JSX } from "@solidjs/web";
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
import { Button } from "../button";
import { DatePanelInternal, PickerTimePanel } from "./DatePanel";
import { isDateDisabledByBounds, resolveShowTimeConfig, stepRangeViewDate } from "./helpers";
import type { PickerMode, RangePickerProps } from "./types";

type RangeDisabledTimeFn = (
  date: Date | null,
  type?: "start" | "end"
) => ReturnType<NonNullable<RangePickerProps["disabledTime"]>>;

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
  const isRTL = () => config().direction === "rtl";
  const size = () => normalizeSize(formItem.size());
  const picker = (): PickerMode => props.picker ?? "date";
  const fmt = () => props.format ?? getDefaultFormat(picker(), Boolean(props.showTime));
  const showTimeCfg = () => resolveShowTimeConfig(props.showTime);
  const timeFmt = () => showTimeCfg().format ?? "HH:mm:ss";
  const needConfirm = () => props.needConfirm ?? Boolean(props.showTime);
  const showTimeDefault = () => {
    const raw = showTimeCfg().defaultValue ?? showTimeCfg().defaultOpenValue;
    return raw !== undefined ? parseDate(raw, fmt()) : new Date();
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
  const [tempEnd, setTempEnd] = createSignal<Date | null>(null);
  const [hoverDate, setHoverDate] = createSignal<Date | null>(null);
  const [presetHoverRange, setPresetHoverRange] = createSignal<[Date | null, Date | null] | null>(
    null
  );
  const [startInputText, setStartInputText] = createSignal<string | null>(null);
  const [endInputText, setEndInputText] = createSignal<string | null>(null);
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
  let popupContainerRef: HTMLDivElement | undefined;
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
    () => ({ isOpen: open(), active: activeInput(), sz: size(), dir: config().direction }),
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
  const panelRange = () => (needConfirm() ? draftRange() : range());
  const localeCode = () => config().locale.locale;
  const formatVal = (d: Date) => formatDate(d, fmt(), localeCode());

  const isSideDisabled = (idx: 0 | 1) => (idx === 0 ? startDisabled() : endDisabled());
  const isSideReadOnly = (idx: 0 | 1) =>
    Boolean(props.readOnly || props.inputReadOnly || isSideDisabled(idx));
  const allowEmptyStart = () => Boolean(props.allowEmpty?.[0]);
  const allowEmptyEnd = () => Boolean(props.allowEmpty?.[1]);
  const isValidRangeForCommit = (r: [Date | null, Date | null] | null): boolean => {
    if (!r || (!r[0] && !r[1])) return false;
    if (!r[0] && !allowEmptyStart() && !startDisabled()) return false;
    if (!r[1] && !allowEmptyEnd() && !endDisabled()) return false;
    return true;
  };
  const getPendingRange = (): [Date | null, Date | null] | null => {
    if (pickingEnd()) return [tempStart(), tempEnd()];
    if (tempEnd()) return [null, tempEnd()];
    return null;
  };
  const clearPendingSelection = () => {
    setPickingEnd(false);
    setTempStart(null);
    setTempEnd(null);
    setHoverDate(null);
    setPresetHoverRange(null);
  };

  const emitRange = (next: [Date | null, Date | null] | null) => {
    const normalized = next && (next[0] || next[1]) ? next : null;
    setRange(normalized);
    setDraftRange(normalized);
    setStartInputText(null);
    setEndInputText(null);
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
        : pickingEnd()
          ? (tempEnd() ?? cur?.[1] ?? cur?.[0] ?? tempStart() ?? new Date())
          : (cur?.[1] ?? cur?.[0] ?? tempStart() ?? new Date());
    const updated = new Date(base.getTime());
    updated.setHours(t.getHours(), t.getMinutes(), t.getSeconds(), 0);
    if (side === 0 && pickingEnd()) {
      setTempStart(updated);
      setDraftRange([updated, tempEnd()]);
      return;
    }
    if (side === 1 && pickingEnd()) {
      setTempEnd(updated);
      setDraftRange([tempStart(), updated]);
      return;
    }
    const next: [Date | null, Date | null] =
      side === 0 ? [updated, cur?.[1] ?? null] : [cur?.[0] ?? tempEnd() ?? null, updated];
    if (needConfirm()) setDraftRange(next);
    else emitRange(next);
  };

  const withTime = (base: Date, seed: Date | null | undefined) => {
    const out = new Date(base.getTime());
    if (props.showTime && seed) {
      out.setHours(seed.getHours(), seed.getMinutes(), seed.getSeconds(), 0);
    }
    return out;
  };

  const finishRange = (a: Date, b: Date) => {
    const cmp = props.showTime ? a.getTime() - b.getTime() : compareDates(a, b, "day");
    const ordered: [Date, Date] = props.order === false || cmp <= 0 ? [a, b] : [b, a];
    if (needConfirm()) setDraftRange(ordered);
    else emitRange(ordered);
    setPickingEnd(false);
    setTempStart(null);
    setTempEnd(null);
    setHoverDate(null);
    if (!props.showTime && !needConfirm()) setOpen(false);
  };

  const handlePick = (d: Date) => {
    const cur = panelRange();
    if (startDisabled() && !endDisabled()) {
      const start = cur?.[0] ?? null;
      const end = new Date(d.getTime());
      const endTimeSeed = tempEnd() ?? cur?.[1] ?? showTimeDefault();
      if (props.showTime && endTimeSeed) {
        end.setHours(endTimeSeed.getHours(), endTimeSeed.getMinutes(), endTimeSeed.getSeconds(), 0);
      }
      const next: [Date | null, Date | null] =
        start &&
        props.order !== false &&
        (props.showTime ? start.getTime() > end.getTime() : compareDates(start, end, "day") > 0)
          ? [end, start]
          : [start, end];
      if (needConfirm()) setDraftRange(next);
      else emitRange(next);
      if (!props.showTime && !needConfirm()) setOpen(false);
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
      if (needConfirm()) setDraftRange(next);
      else emitRange(next);
      if (!props.showTime && !needConfirm()) setOpen(false);
      return;
    }
    // Start already exists and user is focused on the end input: complete the range.
    if (!pickingEnd() && activeInput() === 1 && cur?.[0] && !cur?.[1] && !tempStart()) {
      finishRange(cur[0], withTime(d, cur[1] ?? showTimeDefault()));
      return;
    }
    // End already exists and user is focused on the start input: complete the range.
    if (!pickingEnd() && activeInput() === 0 && !cur?.[0] && cur?.[1] && !tempEnd()) {
      finishRange(withTime(d, cur[0] ?? showTimeDefault()), cur[1]);
      return;
    }
    // Selecting on the end input first: fill the end slot only.
    if (!pickingEnd() && activeInput() === 1 && !cur?.[0] && !tempStart()) {
      const end = withTime(d, tempEnd() ?? cur?.[1] ?? showTimeDefault());
      setTempEnd(end);
      setDraftRange([null, end]);
      setActiveInput(0);
      if (startInputRef) startInputRef.focus();
      return;
    }
    // End was chosen first, now pick start to complete the range.
    if (!pickingEnd() && tempEnd()) {
      finishRange(withTime(d, cur?.[0] ?? showTimeDefault()), tempEnd()!);
      return;
    }
    if (!pickingEnd()) {
      const merged = withTime(d, cur?.[0] ?? showTimeDefault());
      setTempStart(merged);
      setTempEnd(null);
      setDraftRange([merged, null]);
      setPickingEnd(true);
      setActiveInput(1);
      if (endInputRef) endInputRef.focus();
    } else {
      const start = tempStart() ?? d;
      const end = withTime(d, tempEnd() ?? cur?.[1] ?? showTimeDefault());
      finishRange(start, end);
    }
  };

  const allowClearCfg = () => {
    const raw = props.allowClear !== undefined ? props.allowClear : cfgPart()?.allowClear;
    return isObject(raw) ? raw : undefined;
  };
  const activeStart = () =>
    pickingEnd()
      ? (tempStart() ?? panelRange()?.[0] ?? null)
      : tempEnd()
        ? null
        : (panelRange()?.[0] ?? null);
  const activeEnd = () => (pickingEnd() ? tempEnd() : (tempEnd() ?? panelRange()?.[1] ?? null));
  const displayRangeStart = () => (presetHoverRange() ? presetHoverRange()![0] : activeStart());
  const displayRangeEnd = () => (presetHoverRange() ? presetHoverRange()![1] : activeEnd());
  const displayLeftView = () =>
    props.pickerValue === undefined ? (presetHoverRange()?.[0] ?? leftView()) : leftView();
  const canClear = () =>
    Boolean(
      !allowClearCfg()?.disabled &&
      (props.allowClear ?? cfgPart()?.allowClear) !== false &&
      Boolean(range()) &&
      !startDisabled() &&
      !endDisabled() &&
      !props.readOnly
    );

  const commitTypedSide = (idx: 0 | 1, raw: string, finalize: boolean): boolean => {
    const trimmed = raw.trim();
    const cur = panelRange();
    const other: Date | null =
      idx === 0
        ? pickingEnd()
          ? tempEnd()
          : (tempEnd() ?? cur?.[1] ?? null)
        : pickingEnd()
          ? tempStart()
          : (tempStart() ?? cur?.[0] ?? null);

    if (trimmed === "") {
      if (!other) {
        if (finalize) {
          clearPendingSelection();
          emitRange(null);
        }
        return true;
      }
      const candidate: [Date | null, Date | null] = idx === 0 ? [null, other] : [other, null];
      if (isValidRangeForCommit(candidate)) {
        if (needConfirm() && !finalize) {
          setDraftRange(candidate);
        } else {
          clearPendingSelection();
          emitRange(candidate);
        }
        return true;
      }
      return false;
    }

    const parsed = parseDate(trimmed, fmt());
    if (!parsed || effectiveDisabledDate(parsed)) return false;

    if (idx === 0 && props.pickerValue === undefined) setLeftView(parsed);

    if (other) {
      const s = idx === 0 ? parsed : other;
      const e = idx === 1 ? parsed : other;
      const cmp = props.showTime ? s.getTime() - e.getTime() : compareDates(s, e, "day");
      const ordered: [Date, Date] = props.order === false || cmp <= 0 ? [s, e] : [e, s];
      if (needConfirm() && !finalize) {
        setDraftRange(ordered);
        setPickingEnd(false);
        setTempStart(null);
        setTempEnd(null);
      } else {
        clearPendingSelection();
        emitRange(ordered);
      }
      return true;
    }

    const singlePair: [Date | null, Date | null] = idx === 0 ? [parsed, null] : [null, parsed];
    if (idx === 0) {
      setTempStart(parsed);
      setTempEnd(null);
      setPickingEnd(true);
    } else {
      setTempEnd(parsed);
    }
    setDraftRange(singlePair);
    if (finalize && isValidRangeForCommit(singlePair)) {
      clearPendingSelection();
      emitRange(singlePair);
    }
    return true;
  };

  const handleInputKeyDown = (idx: 0 | 1, e: KeyboardEvent) => {
    if (e.key === "Escape" && open()) {
      e.preventDefault();
      e.stopPropagation();
      markOverlayEscapeHandled();
      clearPendingSelection();
      setStartInputText(null);
      setEndInputText(null);
      setOpen(false);
      return;
    }
    if (e.key === "Enter") {
      e.preventDefault();
      const raw = idx === 0 ? startInputText() : endInputText();
      if (!isSideReadOnly(idx) && raw !== null) {
        const applied = commitTypedSide(idx, raw, true);
        if (applied) {
          if (idx === 0) setStartInputText(null);
          else setEndInputText(null);
          const pending = getPendingRange();
          if (pending && !isValidRangeForCommit(pending)) {
            const nextSide: 0 | 1 = idx === 0 ? 1 : 0;
            if (!isSideDisabled(nextSide)) {
              setActiveInput(nextSide);
              (nextSide === 1 ? endInputRef : startInputRef)?.focus();
            }
            if (!open()) setOpen(true);
            return;
          }
          const finalVal = range();
          if (finalVal) props.onOk?.(finalVal);
          setOpen(false);
          return;
        }
        if (!props.preserveInvalidOnBlur) {
          if (idx === 0) setStartInputText(null);
          else setEndInputText(null);
        }
        return;
      }
      if (!open()) {
        setOpen(true);
      } else {
        const target = needConfirm() ? draftRange() : (getPendingRange() ?? range());
        if (target && isValidRangeForCommit(target)) {
          clearPendingSelection();
          if (needConfirm() || target !== range()) emitRange(target);
          props.onOk?.(target);
          setOpen(false);
        } else if (!needConfirm()) {
          setOpen(false);
        }
      }
    }
  };

  const handleInputBlur = (idx: 0 | 1, e: FocusEvent) => {
    const nextActive = (e.relatedTarget ?? document.activeElement) as Node | null;
    const insidePicker = Boolean(
      nextActive &&
      nextActive !== e.currentTarget &&
      (rootRef?.contains(nextActive) || popupContainerRef?.contains(nextActive))
    );
    const raw = idx === 0 ? startInputText() : endInputText();
    if (!isSideReadOnly(idx) && raw !== null) {
      const applied = commitTypedSide(idx, raw, !insidePicker && !needConfirm());
      if (!insidePicker && (applied || !props.preserveInvalidOnBlur)) {
        if (idx === 0) setStartInputText(null);
        else setEndInputText(null);
      } else if (!applied && !props.preserveInvalidOnBlur) {
        if (idx === 0) setStartInputText(null);
        else setEndInputText(null);
      }
    } else if (!insidePicker && !needConfirm()) {
      const pending = getPendingRange();
      if (pending && isValidRangeForCommit(pending)) {
        clearPendingSelection();
        emitRange(pending);
      }
    }
    if (!insidePicker && !open()) {
      formItem.emitBlur();
    }
  };

  const startDisplayValue = () => {
    const pr = presetHoverRange();
    if (pr) return pr[0] ? formatVal(pr[0]) : "";
    const typed = startInputText();
    if (typed !== null) return typed;
    const d = !needConfirm() && pickingEnd() ? tempStart() : range()?.[0];
    return d ? formatVal(d) : "";
  };

  const endDisplayValue = () => {
    const pr = presetHoverRange();
    if (pr) return pr[1] ? formatVal(pr[1]) : "";
    const typed = endInputText();
    if (typed !== null) return typed;
    const d = !needConfirm() && (pickingEnd() || tempEnd()) ? tempEnd() : range()?.[1];
    return d ? formatVal(d) : "";
  };

  const showTimePanels = () => Boolean(props.showTime) && picker() === "date";
  const rootStyle = createMemo(() => semantic.sty("root"));
  const wrapperSizing = createMemo(() => {
    const s = rootStyle();
    if (!s)
      return { block: false, style: undefined as JSX.CSSProperties | undefined, hasWidth: false };
    const out: JSX.CSSProperties = {};
    const hasWidth = s.width !== undefined;
    if (hasWidth) out.width = s.width;
    if (s.flex !== undefined) out.flex = s.flex;
    if (s["flex-basis"] !== undefined) out["flex-basis"] = s["flex-basis"];
    if (s["min-width"] !== undefined) out["min-width"] = s["min-width"];
    if (s["max-width"] !== undefined) out["max-width"] = s["max-width"];
    return {
      block: s.width === "100%",
      style: Object.keys(out).length > 0 ? out : undefined,
      hasWidth,
    };
  });
  const draftIncomplete = () => !isValidRangeForCommit(draftRange());

  const handleOpenChange = (n: boolean) => {
    setOpen(n);
    if (n) {
      setDraftRange(range());
      const active = untrack(activeInput);
      if ((active === 1 && endDisabled()) || (active === 0 && startDisabled())) {
        setActiveInput(active === 1 ? 0 : 1);
      }
      const anchor = range()?.[0] ?? range()?.[1];
      if (anchor && props.pickerValue === undefined) setLeftView(anchor);
    } else {
      if (!needConfirm()) {
        const pending = getPendingRange();
        if (pending && isValidRangeForCommit(pending)) {
          emitRange(pending);
        }
      }
      clearPendingSelection();
      if (!props.preserveInvalidOnBlur) {
        setStartInputText(null);
        setEndInputText(null);
      }
      formItem.emitBlur();
    }
  };

  return (
    <Popup
      open={open() && !allDisabled() && !props.readOnly}
      onOpenChange={handleOpenChange}
      placement={props.placement ?? "bottomLeft"}
      trigger="click"
      toggleOnTriggerClick={false}
      motion="slide"
      block={wrapperSizing().block}
      wrapperStyle={wrapperSizing().style}
      getPopupContainer={props.getPopupContainer}
      disabled={allDisabled() || props.readOnly}
      overlayClass={cx(
        semantic.cls("popup.root", `${prefix()}-dropdown`),
        isRTL() && `${prefix()}-dropdown-rtl`,
        props.popupClassName
      )}
      overlayStyle={mergeStyle(semantic.sty("popup.root"), props.popupStyle)}
      overlay={() => (
        <div
          ref={(el) => {
            popupContainerRef = el;
          }}
          class={semantic.cls("popup.container", `${prefix()}-panel-container`)}
          style={semantic.sty("popup.container")}
          onMouseDown={(e) => e.preventDefault()}
        >
          <div
            class={cx(`${prefix()}-panels`, showTimePanels() && `${prefix()}-range-time-panels`)}
          >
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
                        onMouseEnter={() => {
                          if (props.previewValue === false) return;
                          const pair = pairVal();
                          if (
                            (pair[0] != null && effectiveDisabledDate(pair[0])) ||
                            (pair[1] != null && effectiveDisabledDate(pair[1]))
                          ) {
                            return;
                          }
                          setPresetHoverRange([pair[0] ?? null, pair[1] ?? null]);
                        }}
                        onMouseLeave={() => setPresetHoverRange(null)}
                        onClick={() => {
                          const pair = pairVal();
                          if (
                            (pair[0] != null && effectiveDisabledDate(pair[0])) ||
                            (pair[1] != null && effectiveDisabledDate(pair[1]))
                          ) {
                            return;
                          }
                          clearPendingSelection();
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
            <div class={cx(showTimePanels() && `${prefix()}-datetime-panel`)}>
              <DatePanelInternal
                viewDate={displayLeftView()}
                onViewDateChange={(d) => {
                  setLeftView(d);
                  props.onPickerValueChange?.([d, stepRight(d, 1)], {
                    source: "panel",
                    range: "start",
                  });
                  props.onPanelChange?.(d, props.mode?.[0] ?? picker());
                }}
                selectedDate={null}
                rangeStart={displayRangeStart()}
                rangeEnd={displayRangeEnd()}
                hoverDate={
                  !presetHoverRange() && pickingEnd() && props.previewValue !== false
                    ? hoverDate()
                    : null
                }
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
              <Show when={showTimePanels()}>
                <PickerTimePanel
                  prefix={prefix()}
                  className={`${prefix()}-range-time-panel`}
                  value={activeStart() ?? showTimeDefault()}
                  format={timeFmt()}
                  showTime={showTimeCfg()}
                  disabledTime={
                    props.disabledTime
                      ? () => (props.disabledTime as RangeDisabledTimeFn)(activeStart(), "start")
                      : undefined
                  }
                  itemCls={semantic.cls("popup.item")}
                  itemSty={semantic.sty("popup.item")}
                  onChange={(t) => updateRangeTime(0, t)}
                />
              </Show>
            </div>
            <div class={cx(showTimePanels() && `${prefix()}-datetime-panel`)}>
              <DatePanelInternal
                viewDate={stepRight(displayLeftView(), 1)}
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
                rangeStart={displayRangeStart()}
                rangeEnd={displayRangeEnd()}
                hoverDate={
                  !presetHoverRange() && pickingEnd() && props.previewValue !== false
                    ? hoverDate()
                    : null
                }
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
              <Show when={showTimePanels()}>
                <PickerTimePanel
                  prefix={prefix()}
                  className={`${prefix()}-range-time-panel`}
                  value={activeEnd() ?? showTimeDefault()}
                  format={timeFmt()}
                  showTime={showTimeCfg()}
                  disabledTime={
                    props.disabledTime
                      ? () => (props.disabledTime as RangeDisabledTimeFn)(activeEnd(), "end")
                      : undefined
                  }
                  itemCls={semantic.cls("popup.item")}
                  itemSty={semantic.sty("popup.item")}
                  onChange={(t) => updateRangeTime(1, t)}
                />
              </Show>
            </div>
          </div>
          <Show when={props.renderExtraFooter}>
            <div class={`${prefix()}-footer-extra`}>{props.renderExtraFooter!(picker())}</div>
          </Show>
          <Show when={needConfirm()}>
            <div
              class={semantic.cls("popup.footer", `${prefix()}-footer`)}
              style={semantic.sty("popup.footer")}
            >
              <span />
              <Button
                type="primary"
                size="small"
                disabled={draftIncomplete()}
                onClick={() => {
                  const target = needConfirm() ? draftRange() : range();
                  if (target && isValidRangeForCommit(target)) {
                    clearPendingSelection();
                    if (needConfirm()) emitRange(target);
                    props.onOk?.(target);
                  }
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
          isRTL() && `${prefix()}-rtl`
        )}
        style={wrapperSizing().hasWidth ? mergeStyle(rootStyle(), { width: "100%" }) : rootStyle()}
        onClick={(e) => {
          if (allDisabled() || props.readOnly) return;
          const target = e.target as Node | null;
          if (!endWrapRef?.contains(target) && !startWrapRef?.contains(target)) {
            const activeEl = document.activeElement as Node | null;
            if (!(activeEl && rootRef?.contains(activeEl))) {
              const preferEnd = startDisabled() && !endDisabled();
              setActiveInput(preferEnd ? 1 : 0);
              (preferEnd ? endInputRef : startInputRef)?.focus();
            }
          }
          if (!open()) handleOpenChange(true);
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
            if (startDisabled()) return;
            setActiveInput(0);
            startInputRef?.focus();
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
            readonly={isSideReadOnly(0)}
            disabled={startDisabled()}
            value={startDisplayValue()}
            placeholder={props.placeholder?.[0] ?? locale().rangePlaceholder[0]}
            aria-invalid={formItem.ariaInvalid()}
            aria-describedby={formItem.ariaDescribedBy()}
            onMouseDown={(e) => {
              if (e.button !== 0 || props.readOnly || isSideDisabled(0)) return;
              setActiveInput(0);
              if (!open()) handleOpenChange(true);
            }}
            onFocus={() => setActiveInput(0)}
            onInput={(e) => {
              if (isSideReadOnly(0)) return;
              setStartInputText(e.currentTarget.value);
            }}
            onKeyDown={(e) => handleInputKeyDown(0, e)}
            onBlur={(e) => handleInputBlur(0, e)}
          />
        </div>
        <span class={`${prefix()}-range-separator`}>
          {props.separator ??
            rangeCfg()?.separator ??
            cfgPart()?.separator ??
            (isRTL() ? "←" : "→")}
        </span>
        <div
          ref={(el) => {
            endWrapRef = el;
          }}
          class={semantic.cls("input", `${prefix()}-input`)}
          style={semantic.sty("input")}
          onClick={() => {
            if (endDisabled()) return;
            setActiveInput(1);
            endInputRef?.focus();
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
            readonly={isSideReadOnly(1)}
            disabled={endDisabled()}
            value={endDisplayValue()}
            placeholder={props.placeholder?.[1] ?? locale().rangePlaceholder[1]}
            aria-invalid={formItem.ariaInvalid()}
            aria-describedby={formItem.ariaDescribedBy()}
            onMouseDown={(e) => {
              if (e.button !== 0 || props.readOnly || isSideDisabled(1)) return;
              setActiveInput(1);
              if (!open()) handleOpenChange(true);
            }}
            onFocus={() => setActiveInput(1)}
            onInput={(e) => {
              if (isSideReadOnly(1)) return;
              setEndInputText(e.currentTarget.value);
            }}
            onKeyDown={(e) => handleInputKeyDown(1, e)}
            onBlur={(e) => handleInputBlur(1, e)}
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
                  clearPendingSelection();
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
