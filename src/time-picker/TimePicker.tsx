import { createMemo, createSignal, Show, untrack } from "solid-js";
import type { JSX } from "@solidjs/web";
import {
  cx,
  formatTime,
  isObject,
  markOverlayEscapeHandled,
  mergeStyle,
  parseDate,
  resolveSemantic,
  type DateInput,
} from "_utils/index";
import { Clock, CloseCircleFilled } from "_icon";
import { useComponentConfig, useConfig } from "_hooks/useConfig";
import { useControlledState } from "_hooks/useControlledState";
import { useFormItemControl } from "../form/useFormItem";
import { useLocale } from "_hooks/useLocale";
import { normalizeSize } from "../config-provider/context";
import { Popup } from "../_internal/Popup";
import { Button } from "../button";
import { TimePanel } from "./TimePanel";
import { TimeRangePicker } from "./TimeRangePicker";
import type { TimePickerProps } from "./types";
import "./style/index.less";

function TimePickerBase(props: TimePickerProps) {
  const config = useConfig();
  const cfgPart = useComponentConfig("timePicker");
  const locale = useLocale("TimePicker");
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

  const fmt = () => props.format ?? (props.use12Hours ? "hh:mm:ss A" : "HH:mm:ss");
  const showHour = () => /[Hh]/.test(fmt());
  const showMinute = () => /m/.test(fmt());
  const showSecond = () => /s/.test(fmt());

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
  const [inputText, setInputText] = createSignal<string | null>(null);

  const isTimeDisabled = (d: Date): boolean => {
    const cfg = props.disabledTime?.();
    if (!cfg) return false;
    const h = d.getHours();
    const m = d.getMinutes();
    const s = d.getSeconds();
    if (cfg.disabledHours?.().includes(h)) return true;
    if (cfg.disabledMinutes?.(h).includes(m)) return true;
    if (cfg.disabledSeconds?.(h, m).includes(s)) return true;
    return false;
  };

  const isNowDisabled = () => isTimeDisabled(new Date());

  const emitChange = (next: Date | null) => {
    setValue(next);
    setDraft(next);
    setInputText(null);
    const str = next ? formatTime(next, fmt()) : "";
    const outVal = next && props.valueFormat ? formatTime(next, props.valueFormat) : next;
    formItem.emitChange(outVal);
    props.onChange?.(outVal, str);
  };

  const isZh = () => Boolean(config().locale?.locale?.toLowerCase().startsWith("zh"));
  const needConfirm = () => props.needConfirm !== false;
  const isReadOnly = () => Boolean(props.readOnly || props.inputReadOnly);
  const allowClearCfg = () => {
    const raw = props.allowClear !== undefined ? props.allowClear : cfgPart()?.allowClear;
    return isObject(raw) ? raw : undefined;
  };
  const panelValue = () => (needConfirm() ? draft() : value());
  const canClear = () =>
    Boolean(
      !allowClearCfg()?.disabled &&
      (props.allowClear ?? cfgPart()?.allowClear) !== false &&
      Boolean(value()) &&
      !formItem.disabled() &&
      !props.readOnly
    );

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
      onOpenChange={(next) => {
        setOpen(next);
        if (next) {
          setDraft(value());
        } else {
          setInputText(null);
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
      overlayClass={cx(semantic.cls("popup.root", `${prefix()}-dropdown`), props.popupClassName)}
      overlayStyle={mergeStyle(semantic.sty("popup.root"), props.popupStyle)}
      overlay={() => (
        <div
          class={semantic.cls("popup.container", `${prefix()}-time-panel`)}
          style={semantic.sty("popup.container")}
        >
          <div class={semantic.cls("popup.content")} style={semantic.sty("popup.content")}>
            <TimePanel
              value={panelValue()}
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
              disabledTime={props.disabledTime}
              itemCls={semantic.cls("popup.item")}
              itemSty={semantic.sty("popup.item")}
              onChange={(next) => (needConfirm() ? setDraft(next) : emitChange(next))}
            />
          </div>
          {(props.renderExtraFooter ?? props.addon)?.()}
          <div
            class={semantic.cls("popup.footer", `${prefix()}-footer`)}
            style={semantic.sty("popup.footer")}
          >
            <Show when={props.showNow !== false} fallback={<span />}>
              <button
                type="button"
                disabled={isNowDisabled()}
                class={`${prefix()}-now-btn`}
                onClick={() => {
                  if (isNowDisabled()) return;
                  emitChange(new Date());
                  setOpen(false);
                }}
              >
                {locale().now}
              </button>
            </Show>
            <Button
              type="primary"
              size="small"
              disabled={!panelValue()}
              onClick={() => {
                const target = needConfirm() ? draft() : value();
                if (needConfirm() && draft()) emitChange(draft());
                if (target) props.onOk?.(target);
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
        class={semantic.cls(
          "root",
          prefix(),
          `${prefix()}-time`,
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
        <div class={semantic.cls("input", `${prefix()}-input`)} style={semantic.sty("input")}>
          <input
            id={formItem.id()}
            type="text"
            autocomplete="off"
            size={props.use12Hours ? 11 : 8}
            tabindex={props.tabIndex}
            readonly={isReadOnly()}
            disabled={formItem.disabled()}
            value={inputText() ?? (value() ? formatTime(value(), fmt()) : "")}
            placeholder={props.placeholder ?? locale().placeholder}
            aria-invalid={formItem.ariaInvalid()}
            aria-describedby={formItem.ariaDescribedBy()}
            onInput={(e) => {
              if (isReadOnly()) return;
              const v = e.currentTarget.value;
              setInputText(v);
              if (v === "") {
                emitChange(null);
              } else {
                const parsed = parseDate(v, fmt());
                if (parsed && !isTimeDisabled(parsed)) {
                  setValue(parsed);
                  setDraft(parsed);
                  const outVal = props.valueFormat ? formatTime(parsed, props.valueFormat) : parsed;
                  formItem.emitChange(outVal);
                  props.onChange?.(outVal, formatTime(parsed, fmt()));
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
                  if (raw === "") {
                    emitChange(null);
                  } else {
                    const parsed = parseDate(raw, fmt());
                    if (parsed && !isTimeDisabled(parsed)) emitChange(parsed);
                  }
                }
                setOpen(false);
              }
            }}
            onBlur={() => {
              setInputText(null);
              if (!open()) formItem.emitBlur();
            }}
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
                aria-label={allowClearCfg()?.label ?? (isZh() ? "清除" : "Clear")}
                onMouseDown={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                }}
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  emitChange(null);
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

export const TimePicker = Object.assign(TimePickerBase, { RangePicker: TimeRangePicker });
export { TimePanel, TimeRangePicker };
export default TimePicker;
