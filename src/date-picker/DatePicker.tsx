import { createEffect, createMemo, createSignal, For, Show, untrack } from "solid-js";
import type { JSX } from "@solidjs/web";
import {
  cx,
  dayOrdinal,
  formatDate,
  getDefaultFormat,
  isBrowser,
  isNumber,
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
import { Tag } from "../tag";
import { DatePanelInternal, PickerTimePanel } from "./DatePanel";
import {
  getDatePickerPlaceholder,
  isDateDisabledByBounds,
  isSamePickerUnit,
  resolveShowTimeConfig,
} from "./helpers";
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
  const timeFmt = () => showTimeCfg().format ?? "HH:mm:ss";
  const needConfirm = () => props.needConfirm ?? Boolean(props.showTime && !props.multiple);
  const showTimeDefault = () => {
    const raw = showTimeCfg().defaultValue ?? showTimeCfg().defaultOpenValue;
    return raw !== undefined ? parseDate(raw, fmt()) : new Date();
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
      () =>
        parseDate(props.defaultPickerValue, fmt()) ??
        value() ??
        (props.multiple ? multiValue()[0] : null) ??
        new Date()
    ),
  });
  const [inputText, setInputText] = createSignal<string | null>(null);
  const [presetHoverDate, setPresetHoverDate] = createSignal<Date | null>(null);
  const [responsiveCount, setResponsiveCount] = createSignal<number | undefined>(undefined);
  const tagWidthCache = new Map<string, number>();
  let lastCacheSize: string | undefined;
  let selectorRef: HTMLDivElement | undefined;
  let singleInputRef: HTMLInputElement | undefined;
  let multiInputRef: HTMLInputElement | undefined;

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

  const measureResponsive = () =>
    untrack(() => {
      if (!isBrowser || !props.multiple || props.maxTagCount !== "responsive" || !selectorRef) {
        if (responsiveCount() !== undefined) setResponsiveCount(undefined);
        return;
      }
      const avail = selectorRef.clientWidth;
      if (avail <= 0) {
        if (responsiveCount() !== undefined) setResponsiveCount(undefined);
        return;
      }
      const sz = size();
      if (lastCacheSize !== sz) {
        tagWidthCache.clear();
        lastCacheSize = sz;
      }
      const all = multiValue();
      if (all.length === 0) {
        if (responsiveCount() !== undefined) setResponsiveCount(undefined);
        return;
      }
      const gap = 4;
      const shown = visibleMultiDates().shown;
      const itemEls = selectorRef.querySelectorAll<HTMLElement>(`.${prefix()}-multiple-item`);
      let fallbackWidth = 0;
      itemEls.forEach((el, idx) => {
        const d = shown[idx];
        const w = el.offsetWidth;
        if (d && w > 0) {
          tagWidthCache.set(formatVal(d), w);
          if (fallbackWidth === 0) fallbackWidth = w;
        }
      });
      if (fallbackWidth === 0) {
        const first = tagWidthCache.values().next();
        fallbackWidth = first.done ? 96 : first.value;
      }
      const restEl = selectorRef.querySelector<HTMLElement>(`.${prefix()}-multiple-rest`);
      const restWidth = restEl && restEl.offsetWidth > 0 ? restEl.offsetWidth : 54;

      const widths = all.map((d) => tagWidthCache.get(formatVal(d)) ?? fallbackWidth);
      const totalWidth =
        widths.reduce((sum, w) => sum + w, 0) + Math.max(0, widths.length - 1) * gap;
      if (totalWidth <= avail) {
        if (responsiveCount() !== undefined) setResponsiveCount(undefined);
        return;
      }
      let used = 0;
      let count = 0;
      for (let i = 0; i < widths.length; i++) {
        const nextUsed = used + widths[i] + (i > 0 ? gap : 0);
        if (nextUsed + gap + restWidth <= avail) {
          used = nextUsed;
          count = i + 1;
        } else {
          break;
        }
      }
      if (responsiveCount() !== count) setResponsiveCount(count);
    });

  createEffect(
    () => ({
      multiple: Boolean(props.multiple),
      maxTagCount: props.maxTagCount,
      len: multiValue().length,
      fmt: fmt(),
      sz: size(),
    }),
    ({ multiple, maxTagCount }) => {
      if (!multiple || maxTagCount !== "responsive") {
        if (untrack(responsiveCount) !== undefined) setResponsiveCount(undefined);
        return;
      }
      if (!isBrowser) return;
      const raf = requestAnimationFrame(() => measureResponsive());
      return () => cancelAnimationFrame(raf);
    }
  );

  createEffect(
    () => Boolean(props.multiple && props.maxTagCount === "responsive"),
    (active) => {
      if (!active || !selectorRef) return;
      return observeResize(selectorRef, () => measureResponsive());
    }
  );

  const visibleMultiDates = createMemo(() => {
    const all = multiValue();
    const limit = isNumber(props.maxTagCount)
      ? Math.max(0, props.maxTagCount)
      : props.maxTagCount === "responsive"
        ? responsiveCount()
        : undefined;
    if (limit !== undefined && all.length > limit) {
      return {
        shown: all.slice(0, limit),
        omitted: all.slice(limit),
      };
    }
    return { shown: all, omitted: [] as Date[] };
  });

  const panelValue = () => (needConfirm() ? draft() : value());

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

  const handleOpenChange = (n: boolean) => {
    setOpen(n);
    if (n) {
      setDraft(value());
      const anchor = props.multiple ? multiValue()[0] : value();
      if (anchor && props.pickerValue === undefined) {
        setViewDate(anchor);
        props.onPickerValueChange?.(anchor, { source: "reset" });
      }
    } else {
      setPresetHoverDate(null);
      if (!props.preserveInvalidOnBlur) setInputText(null);
      formItem.emitBlur();
    }
  };

  return (
    <Popup
      open={open() && !formItem.disabled() && !props.readOnly}
      onOpenChange={handleOpenChange}
      placement={props.placement ?? "bottomLeft"}
      trigger="click"
      toggleOnTriggerClick={false}
      motion="slide"
      block={wrapperSizing().block}
      wrapperStyle={wrapperSizing().style}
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
                          onMouseEnter={() => {
                            if (props.previewValue === false) return;
                            const d = presetDate();
                            if (!effectiveDisabledDate(d)) setPresetHoverDate(d);
                          }}
                          onMouseLeave={() => setPresetHoverDate(null)}
                          onClick={() => {
                            const d = presetDate();
                            if (effectiveDisabledDate(d)) return;
                            setPresetHoverDate(null);
                            if (props.multiple) {
                              const cur = multiValue();
                              const exists = cur.some((x) => isSamePickerUnit(x, d, picker()));
                              emitMultiDates(
                                exists
                                  ? cur.filter((x) => !isSamePickerUnit(x, d, picker()))
                                  : [...cur, d]
                              );
                            } else {
                              emitDate(d);
                              setOpen(false);
                            }
                            setViewDate(d);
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
                viewDate={
                  props.pickerValue === undefined ? (presetHoverDate() ?? viewDate()) : viewDate()
                }
                onViewDateChange={(d) => {
                  setViewDate(d);
                  props.onPickerValueChange?.(d, { source: "panel" });
                  props.onPanelChange?.(d, props.mode ?? picker());
                }}
                selectedDate={props.multiple ? null : panelValue()}
                selectedDates={props.multiple ? multiValue() : undefined}
                hoverDate={presetHoverDate()}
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
                    const exists = cur.some((x) => isSamePickerUnit(x, d, picker()));
                    emitMultiDates(
                      exists ? cur.filter((x) => !isSamePickerUnit(x, d, picker())) : [...cur, d]
                    );
                    return;
                  }
                  const cur = panelValue() ?? showTimeDefault();
                  const merged = new Date(d.getTime());
                  if (props.showTime && cur) {
                    merged.setHours(cur.getHours(), cur.getMinutes(), cur.getSeconds());
                  }
                  if (needConfirm()) {
                    setDraft(merged);
                  } else {
                    emitDate(merged);
                    if (!props.showTime) setOpen(false);
                  }
                }}
              />

              <Show when={props.showTime && picker() === "date" && !props.multiple}>
                <PickerTimePanel
                  prefix={prefix()}
                  value={panelValue() ?? showTimeDefault()}
                  format={timeFmt()}
                  showTime={showTimeCfg()}
                  disabledTime={
                    props.disabledTime ? () => props.disabledTime!(panelValue()) : undefined
                  }
                  itemCls={semantic.cls("popup.item")}
                  itemSty={semantic.sty("popup.item")}
                  onChange={(t) => {
                    const cur = panelValue();
                    const base = cur ? new Date(cur.getTime()) : new Date();
                    base.setHours(t.getHours(), t.getMinutes(), t.getSeconds(), 0);
                    if (needConfirm()) setDraft(base);
                    else emitDate(base);
                  }}
                />
              </Show>
            </div>

            <Show when={props.renderExtraFooter}>
              <div class={`${prefix()}-footer-extra`}>{props.renderExtraFooter!(picker())}</div>
            </Show>

            <Show when={shouldShowToday() || needConfirm()}>
              <div
                class={semantic.cls(
                  "popup.footer",
                  `${prefix()}-footer`,
                  !needConfirm() && `${prefix()}-footer-centered`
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
                <Show when={needConfirm()}>
                  <Button
                    type="primary"
                    size="small"
                    disabled={!draft()}
                    onClick={() => {
                      if (draft()) {
                        emitDate(draft());
                        props.onOk?.(draft()!);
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
          props.multiple && props.maxTagCount === "responsive" && `${prefix()}-multiple-responsive`,
          canClear() && `${prefix()}-has-clear`,
          formItem.hasFeedback() && `${prefix()}-has-feedback`,
          open() && `${prefix()}-focused`,
          formItem.status() && `${prefix()}-status-${formItem.status()}`,
          formItem.disabled() && `${prefix()}-disabled`,
          config().direction === "rtl" && `${prefix()}-rtl`
        )}
        style={wrapperSizing().hasWidth ? mergeStyle(rootStyle(), { width: "100%" }) : rootStyle()}
        onClick={() => {
          if (formItem.disabled() || props.readOnly) return;
          if (props.multiple) {
            if (multiInputRef && document.activeElement !== multiInputRef) multiInputRef.focus();
          } else if (!isReadOnly() && singleInputRef && document.activeElement !== singleInputRef) {
            singleInputRef.focus();
          }
          if (!open()) handleOpenChange(true);
        }}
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
              ref={(el) => {
                selectorRef = el;
              }}
              class={semantic.cls("input", `${prefix()}-input`, `${prefix()}-multiple-selector`)}
              style={semantic.sty("input")}
            >
              <Show
                when={multiValue().length > 0}
                fallback={
                  <span class={`${prefix()}-multiple-placeholder`}>{placeholderText()}</span>
                }
              >
                <For each={visibleMultiDates().shown}>
                  {(d) => (
                    <Tag
                      class={`${prefix()}-multiple-item`}
                      closable={!formItem.disabled() && !props.readOnly}
                      closeIcon={props.removeIcon}
                      bordered={false}
                      onClose={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        emitMultiDates(
                          multiValue().filter((x) => !isSamePickerUnit(x, d, picker()))
                        );
                      }}
                    >
                      {formatVal(d)}
                    </Tag>
                  )}
                </For>
                <Show when={visibleMultiDates().omitted.length > 0}>
                  <Tag bordered={false} class={`${prefix()}-multiple-rest`}>
                    <span title={visibleMultiDates().omitted.map(formatVal).join(", ")}>
                      {typeof props.maxTagPlaceholder === "function"
                        ? props.maxTagPlaceholder(visibleMultiDates().omitted)
                        : (props.maxTagPlaceholder ??
                          `+ ${visibleMultiDates().omitted.length} ...`)}
                    </span>
                  </Tag>
                </Show>
              </Show>
              <input
                ref={(el) => {
                  multiInputRef = el;
                }}
                id={formItem.id()}
                class={`${prefix()}-multiple-input`}
                type="text"
                autocomplete={props.autoComplete ?? "off"}
                tabindex={props.tabIndex}
                readonly
                disabled={formItem.disabled()}
                value={multiValue().map(formatVal).join(",")}
                aria-invalid={formItem.ariaInvalid()}
                aria-describedby={formItem.ariaDescribedBy()}
                onMouseDown={(e) => {
                  if (e.button !== 0 || formItem.disabled() || props.readOnly) return;
                  if (!open()) handleOpenChange(true);
                }}
                onFocus={() => {
                  if (formItem.disabled() || props.readOnly) return;
                  if (!open()) handleOpenChange(true);
                }}
                onKeyDown={(e) => {
                  if (e.key === "Escape" && open()) {
                    e.preventDefault();
                    e.stopPropagation();
                    markOverlayEscapeHandled();
                    setOpen(false);
                    return;
                  }
                  if (
                    e.key === "Backspace" &&
                    !formItem.disabled() &&
                    !props.readOnly &&
                    multiValue().length > 0
                  ) {
                    e.preventDefault();
                    emitMultiDates(multiValue().slice(0, -1));
                  }
                }}
              />
            </div>
          }
        >
          <div class={semantic.cls("input", `${prefix()}-input`)} style={semantic.sty("input")}>
            <input
              ref={(el) => {
                singleInputRef = el;
              }}
              id={formItem.id()}
              type="text"
              autocomplete={props.autoComplete ?? "off"}
              tabindex={props.tabIndex}
              readonly={isReadOnly()}
              disabled={formItem.disabled()}
              value={
                inputText() ??
                (presetHoverDate()
                  ? formatVal(presetHoverDate()!)
                  : value()
                    ? formatVal(value()!)
                    : "")
              }
              placeholder={placeholderText()}
              aria-invalid={formItem.ariaInvalid()}
              aria-describedby={formItem.ariaDescribedBy()}
              onMouseDown={(e) => {
                if (e.button !== 0 || formItem.disabled() || props.readOnly) return;
                if (!open()) handleOpenChange(true);
              }}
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
