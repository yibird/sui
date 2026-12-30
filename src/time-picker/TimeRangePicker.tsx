import { createEffect, createMemo, createSignal, onSettled, Show, untrack } from "solid-js";
import type { JSX } from "@solidjs/web";
import {
  cx,
  formatTime,
  isObject,
  mergeStyle,
  parseDate,
  resolveSemantic,
  type DateInput,
} from "_utils/index";
import { ArrowLeft, ArrowRight, Clock, CloseCircleFilled } from "_icon";
import { useComponentConfig, useConfig } from "_hooks/useConfig";
import { useControlledState } from "_hooks/useControlledState";
import { useRafFn } from "_hooks/useRafFn";
import { observeResize } from "_hooks/useResizeObserver";
import { useFormItemControl } from "../form/useFormItem";
import { useLocale } from "_hooks/useLocale";
import { normalizeSize } from "../config-provider/context";
import { Popup } from "../_internal/Popup";
import { Button } from "../button";
import { TimePanel } from "./TimePanel";
import type { TimeRangePickerProps } from "./types";

export function TimeRangePicker(props: TimeRangePickerProps) {
  const config = useConfig();
  const cfgPart = useComponentConfig("timePicker");
  const rangeCfg = useComponentConfig("rangePicker");
  const locale = useLocale("TimePicker");
  const formItem = useFormItemControl({
    size: () => props.size,
    disabled: () => props.disabled,
    variant: () => props.variant ?? rangeCfg()?.variant ?? cfgPart()?.variant,
    status: () => props.status,
    id: () => (isObject(props.id) ? props.id.start : props.id),
  });
  const startInputId = () => (isObject(props.id) ? props.id.start : formItem.id());
  const endInputId = () => (isObject(props.id) ? props.id.end : undefined);
  const semantic = resolveSemantic(cfgPart, () => props);
  const prefix = () => config().getPrefixCls("picker", props.prefixCls);
  const size = () => normalizeSize(formItem.size());
  const fmt = () => props.format ?? (props.use12Hours ? "hh:mm:ss A" : "HH:mm:ss");
  const showHour = () => /[Hh]/.test(fmt());
  const showMinute = () => /m/.test(fmt());
  const showSecond = () => /s/.test(fmt());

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
  const [activeInput, setActiveInput] = createSignal<0 | 1>(0);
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
    const nextLeft = target.offsetLeft;
    const nextWidth = target.offsetWidth;
    setBarStyle((prev) =>
      prev.left === nextLeft && prev.width === nextWidth
        ? prev
        : { left: nextLeft, width: nextWidth }
    );
  };
  const scheduleActiveBar = useRafFn(() => updateActiveBar(), { leading: true });

  createEffect(
    () => ({ isOpen: open(), active: activeInput(), sz: size(), dir: config().direction }),
    ({ active }) => {
      updateActiveBar(active);
      const raf = requestAnimationFrame(() => updateActiveBar(active));
      return () => cancelAnimationFrame(raf);
    }
  );

  onSettled(() => {
    const unsub = rootRef ? observeResize(rootRef, scheduleActiveBar) : undefined;
    return () => {
      unsub?.();
      rootRef = undefined;
      startWrapRef = undefined;
      endWrapRef = undefined;
    };
  });

  const allowClearCfg = () => {
    const raw = props.allowClear !== undefined ? props.allowClear : cfgPart()?.allowClear;
    return isObject(raw) ? raw : undefined;
  };
  const needConfirm = () => props.needConfirm !== false;
  const panelRange = () => (needConfirm() ? draftRange() : range());
  const canClear = () =>
    Boolean(
      !allowClearCfg()?.disabled &&
      (props.allowClear ?? cfgPart()?.allowClear) !== false &&
      Boolean(range()) &&
      !formItem.disabled() &&
      !props.readOnly
    );

  const emitRange = (next: [Date | null, Date | null] | null) => {
    const normalized = next && (next[0] || next[1]) ? next : null;
    setRange(normalized);
    setDraftRange(normalized);
    const strs: [string, string] = normalized
      ? [
          normalized[0] ? formatTime(normalized[0], fmt()) : "",
          normalized[1] ? formatTime(normalized[1], fmt()) : "",
        ]
      : ["", ""];
    const outVal: [Date | null, Date | null] | [string, string] | null =
      normalized && props.valueFormat
        ? [
            normalized[0] ? formatTime(normalized[0], props.valueFormat) : "",
            normalized[1] ? formatTime(normalized[1], props.valueFormat) : "",
          ]
        : normalized;
    formItem.emitChange(outVal);
    props.onChange?.(outVal, strs);
  };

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

  return (
    <Popup
      open={open() && !formItem.disabled() && !props.readOnly}
      onOpenChange={(n) => {
        setOpen(n);
        if (n) {
          setDraftRange(range());
        } else {
          formItem.emitBlur();
        }
      }}
      placement={props.placement ?? "bottomLeft"}
      trigger="click"
      toggleOnTriggerClick={false}
      motion="slide"
      block={wrapperSizing().block}
      wrapperStyle={wrapperSizing().style}
      getPopupContainer={props.getPopupContainer}
      disabled={formItem.disabled() || props.readOnly}
      overlayClass={cx(
        semantic.cls("popup.root", `${prefix()}-dropdown`),
        config().direction === "rtl" && `${prefix()}-dropdown-rtl`,
        props.popupClassName
      )}
      overlayStyle={mergeStyle(semantic.sty("popup.root"), props.popupStyle)}
      overlay={() => (
        <div
          class={semantic.cls("popup.container", `${prefix()}-time-panel`)}
          style={semantic.sty("popup.container")}
        >
          <div
            class={semantic.cls("popup.content")}
            style={{ display: "flex", ...semantic.sty("popup.content") }}
          >
            <TimePanel
              value={panelRange()?.[0] ?? null}
              use12Hours={props.use12Hours}
              showHour={showHour()}
              showMinute={showMinute()}
              showSecond={showSecond()}
              hourStep={props.hourStep}
              minuteStep={props.minuteStep}
              secondStep={props.secondStep}
              hideDisabledOptions={props.hideDisabledOptions}
              changeOnScroll={props.changeOnScroll}
              cellRender={props.cellRender}
              disabledTime={props.disabledTime ? () => props.disabledTime!("start") : undefined}
              itemCls={semantic.cls("popup.item")}
              itemSty={semantic.sty("popup.item")}
              onChange={(d) => {
                const next: [Date | null, Date | null] = [d, panelRange()?.[1] ?? null];
                if (needConfirm()) setDraftRange(next);
                else emitRange(next);
              }}
            />
            <div style={{ width: "1px", background: "var(--s-color-split)" }} />
            <TimePanel
              value={panelRange()?.[1] ?? null}
              use12Hours={props.use12Hours}
              showHour={showHour()}
              showMinute={showMinute()}
              showSecond={showSecond()}
              hourStep={props.hourStep}
              minuteStep={props.minuteStep}
              secondStep={props.secondStep}
              hideDisabledOptions={props.hideDisabledOptions}
              changeOnScroll={props.changeOnScroll}
              cellRender={props.cellRender}
              disabledTime={props.disabledTime ? () => props.disabledTime!("end") : undefined}
              itemCls={semantic.cls("popup.item")}
              itemSty={semantic.sty("popup.item")}
              onChange={(d) => {
                const next: [Date | null, Date | null] = [panelRange()?.[0] ?? null, d];
                if (needConfirm()) setDraftRange(next);
                else emitRange(next);
              }}
            />
          </div>
          {(props.renderExtraFooter ?? props.addon)?.()}
          <div
            class={semantic.cls("popup.footer", `${prefix()}-footer`)}
            style={semantic.sty("popup.footer")}
          >
            <span />
            <Button
              type="primary"
              size="small"
              disabled={!panelRange()?.[0] || !panelRange()?.[1]}
              onClick={() => {
                const r = panelRange();
                if (r?.[0] && r?.[1]) {
                  const shouldOrder = props.order !== false;
                  const t0 = r[0].getHours() * 3600 + r[0].getMinutes() * 60 + r[0].getSeconds();
                  const t1 = r[1].getHours() * 3600 + r[1].getMinutes() * 60 + r[1].getSeconds();
                  const ordered: [Date, Date] =
                    shouldOrder && t0 > t1 ? [r[1], r[0]] : [r[0], r[1]];
                  if (needConfirm() || (shouldOrder && t0 > t1)) emitRange(ordered);
                  props.onOk?.(ordered);
                }
                setOpen(false);
              }}
            >
              {locale().ok}
            </Button>
          </div>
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
          `${prefix()}-time`,
          `${prefix()}-range`,
          `${prefix()}-${size()}`,
          `${prefix()}-variant-${formItem.variant()}`,
          canClear() && `${prefix()}-has-clear`,
          formItem.hasFeedback() && `${prefix()}-has-feedback`,
          open() && `${prefix()}-focused`,
          formItem.status() && `${prefix()}-status-${formItem.status()}`,
          formItem.disabled() && `${prefix()}-disabled`,
          config().direction === "rtl" && `${prefix()}-rtl`
        )}
        style={wrapperSizing().hasWidth ? mergeStyle(rootStyle(), { width: "100%" }) : rootStyle()}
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
          onClick={() => setActiveInput(0)}
        >
          <input
            id={startInputId()}
            type="text"
            autocomplete="off"
            size={props.use12Hours ? 11 : 8}
            tabindex={props.tabIndex}
            readonly
            disabled={formItem.disabled()}
            value={range()?.[0] ? formatTime(range()![0], fmt()) : ""}
            placeholder={props.placeholder?.[0] ?? locale().rangePlaceholder[0]}
            aria-invalid={formItem.ariaInvalid()}
            aria-describedby={formItem.ariaDescribedBy()}
            onFocus={() => setActiveInput(0)}
          />
        </div>
        <span class={`${prefix()}-range-separator`}>
          {props.separator ??
            rangeCfg()?.separator ??
            cfgPart()?.separator ??
            (config().direction === "rtl" ? <ArrowLeft size={14} /> : <ArrowRight size={14} />)}
        </span>
        <div
          ref={(el) => {
            endWrapRef = el;
          }}
          class={semantic.cls("input", `${prefix()}-input`)}
          style={semantic.sty("input")}
          onClick={() => setActiveInput(1)}
        >
          <input
            id={endInputId()}
            type="text"
            autocomplete="off"
            size={props.use12Hours ? 11 : 8}
            tabindex={props.tabIndex}
            readonly
            disabled={formItem.disabled()}
            value={range()?.[1] ? formatTime(range()![1], fmt()) : ""}
            placeholder={props.placeholder?.[1] ?? locale().rangePlaceholder[1]}
            aria-invalid={formItem.ariaInvalid()}
            aria-describedby={formItem.ariaDescribedBy()}
            onFocus={() => setActiveInput(1)}
          />
        </div>
        <span class={semantic.cls("suffix", `${prefix()}-suffix`)} style={semantic.sty("suffix")}>
          <Show when={formItem.hasFeedback() && formItem.feedbackIcon()}>
            {formItem.feedbackIcon()}
          </Show>
          <span class={`${prefix()}-suffix-icon`}>
            <span class={`${prefix()}-suffix-glyph`}>
              {props.suffixIcon ?? props.suffix ?? cfgPart()?.suffix ?? cfgPart()?.suffixIcon ?? (
                <Clock size={14} />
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
