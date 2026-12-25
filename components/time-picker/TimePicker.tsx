import { createEffect, createMemo, createSignal, For, onSettled, Show, untrack } from "solid-js";
import type { JSX } from "@solidjs/web";
import {
  ClockIcon,
  CloseCircleFilled,
  formatTime,
  parseDate,
  prefersReducedMotion,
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
import { Button } from "../button";
import "./style/index.less";

export type TimePickerSlots = "root" | "input" | "suffix" | "popup";

export interface TimePanelProps {
  value: Date | null;
  use12Hours?: boolean;
  showHour?: boolean;
  showMinute?: boolean;
  showSecond?: boolean;
  hourStep?: number;
  minuteStep?: number;
  secondStep?: number;
  disabledTime?: () => {
    disabledHours?: () => number[];
    disabledMinutes?: (hour: number) => number[];
    disabledSeconds?: (hour: number, minute: number) => number[];
  };
  onChange: (next: Date) => void;
}

function buildRange(max: number, step = 1): number[] {
  const out: number[] = [];
  for (let i = 0; i < max; i += Math.max(1, step)) out.push(i);
  return out;
}

export function TimePanel(props: TimePanelProps) {
  const config = useConfig();
  const pickerPrefix = () => config().getPrefixCls("picker");
  const baseDate = () => props.value ?? new Date(new Date().setHours(0, 0, 0, 0));
  const curHour = () => baseDate().getHours();
  const curMin = () => baseDate().getMinutes();
  const curSec = () => baseDate().getSeconds();
  const isPM = () => curHour() >= 12;

  const hours = createMemo(() =>
    props.use12Hours
      ? [12, ...buildRange(12, props.hourStep ?? 1).filter((h) => h !== 0)]
      : buildRange(24, props.hourStep ?? 1)
  );
  const minutes = createMemo(() => buildRange(60, props.minuteStep ?? 1));
  const seconds = createMemo(() => buildRange(60, props.secondStep ?? 1));

  const disabledCfg = createMemo(() => props.disabledTime?.() ?? {});
  const disHours = () => new Set(disabledCfg().disabledHours?.() ?? []);
  const disMins = () => new Set(disabledCfg().disabledMinutes?.(curHour()) ?? []);
  const disSecs = () => new Set(disabledCfg().disabledSeconds?.(curHour(), curMin()) ?? []);

  let didInitialScroll = false;
  let isUserSelection = false;

  const setPart = (h: number, m: number, s: number) => {
    isUserSelection = true;
    const d = new Date(baseDate().getTime());
    d.setHours(h, m, s, 0);
    props.onChange(d);
  };

  let hourColRef: HTMLUListElement | undefined;
  let minColRef: HTMLUListElement | undefined;
  let secColRef: HTMLUListElement | undefined;

  const scrollColToSelected = (col: HTMLUListElement | undefined, smooth: boolean) => {
    if (!col) return;
    const sel = col.querySelector<HTMLElement>(`.${pickerPrefix()}-time-cell-selected`);
    if (!sel) return;
    const top = Math.max(0, sel.offsetTop - 4);
    if (smooth && typeof col.scrollTo === "function") {
      col.scrollTo({ top, behavior: "smooth" });
    } else {
      col.scrollTop = top;
    }
  };

  createEffect(
    () => ({ h: curHour(), m: curMin(), s: curSec(), hasVal: Boolean(props.value) }),
    ({ hasVal }) => {
      if (!hasVal) return;
      const smooth = (didInitialScroll || isUserSelection) && !prefersReducedMotion();
      didInitialScroll = true;
      isUserSelection = false;
      requestAnimationFrame(() => {
        scrollColToSelected(hourColRef, smooth);
        scrollColToSelected(minColRef, smooth);
        scrollColToSelected(secColRef, smooth);
      });
    }
  );

  return (
    <div class={`${pickerPrefix()}-time-columns`}>
      <Show when={props.showHour !== false}>
        <ul
          ref={(el) => {
            hourColRef = el;
          }}
          class={`${pickerPrefix()}-time-column`}
          role="listbox"
          aria-label="Hours"
        >
          <For each={hours()}>
            {(h) => {
              const actualHour = () =>
                props.use12Hours ? (isPM() ? (h === 12 ? 12 : h + 12) : h === 12 ? 0 : h) : h;
              const selected = () => Boolean(props.value) && curHour() === actualHour();
              const disabled = () => disHours().has(actualHour());
              return (
                <li
                  role="option"
                  aria-selected={selected() ? "true" : "false"}
                  class={{
                    [`${pickerPrefix()}-time-cell`]: true,
                    [`${pickerPrefix()}-time-cell-selected`]: selected(),
                    [`${pickerPrefix()}-time-cell-disabled`]: disabled(),
                  }}
                  onClick={() => !disabled() && setPart(actualHour(), curMin(), curSec())}
                >
                  {String(h).padStart(2, "0")}
                </li>
              );
            }}
          </For>
        </ul>
      </Show>

      <Show when={props.showMinute !== false}>
        <ul
          ref={(el) => {
            minColRef = el;
          }}
          class={`${pickerPrefix()}-time-column`}
          role="listbox"
          aria-label="Minutes"
        >
          <For each={minutes()}>
            {(m) => {
              const selected = () => Boolean(props.value) && curMin() === m;
              const disabled = () => disMins().has(m);
              return (
                <li
                  role="option"
                  aria-selected={selected() ? "true" : "false"}
                  class={{
                    [`${pickerPrefix()}-time-cell`]: true,
                    [`${pickerPrefix()}-time-cell-selected`]: selected(),
                    [`${pickerPrefix()}-time-cell-disabled`]: disabled(),
                  }}
                  onClick={() => !disabled() && setPart(curHour(), m, curSec())}
                >
                  {String(m).padStart(2, "0")}
                </li>
              );
            }}
          </For>
        </ul>
      </Show>

      <Show when={props.showSecond !== false}>
        <ul
          ref={(el) => {
            secColRef = el;
          }}
          class={`${pickerPrefix()}-time-column`}
          role="listbox"
          aria-label="Seconds"
        >
          <For each={seconds()}>
            {(s) => {
              const selected = () => Boolean(props.value) && curSec() === s;
              const disabled = () => disSecs().has(s);
              return (
                <li
                  role="option"
                  aria-selected={selected() ? "true" : "false"}
                  class={{
                    [`${pickerPrefix()}-time-cell`]: true,
                    [`${pickerPrefix()}-time-cell-selected`]: selected(),
                    [`${pickerPrefix()}-time-cell-disabled`]: disabled(),
                  }}
                  onClick={() => !disabled() && setPart(curHour(), curMin(), s)}
                >
                  {String(s).padStart(2, "0")}
                </li>
              );
            }}
          </For>
        </ul>
      </Show>

      <Show when={props.use12Hours}>
        <ul class={`${pickerPrefix()}-time-column`} role="listbox" aria-label="AM/PM">
          <For each={["AM", "PM"] as const}>
            {(mer) => {
              const selected = () => Boolean(props.value) && (mer === "PM") === isPM();
              const merDisabled = () => {
                const dh = disHours();
                const range =
                  mer === "PM"
                    ? [12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23]
                    : [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
                return range.every((hh) => dh.has(hh));
              };
              return (
                <li
                  role="option"
                  aria-selected={selected() ? "true" : "false"}
                  aria-disabled={merDisabled() ? "true" : undefined}
                  class={{
                    [`${pickerPrefix()}-time-cell`]: true,
                    [`${pickerPrefix()}-time-cell-selected`]: selected(),
                    [`${pickerPrefix()}-time-cell-disabled`]: merDisabled(),
                  }}
                  onClick={() => {
                    if (merDisabled()) return;
                    const h = curHour();
                    const nextH = mer === "PM" ? (h < 12 ? h + 12 : h) : h >= 12 ? h - 12 : h;
                    setPart(nextH, curMin(), curSec());
                  }}
                >
                  {mer}
                </li>
              );
            }}
          </For>
        </ul>
      </Show>
    </div>
  );
}

export interface TimePickerProps extends SemanticProps<TimePickerSlots> {
  id?: string;
  value?: DateInput;
  defaultValue?: DateInput;
  format?: string;
  use12Hours?: boolean;
  hourStep?: number;
  minuteStep?: number;
  secondStep?: number;
  showNow?: boolean;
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
  disabledTime?: TimePanelProps["disabledTime"];
  renderExtraFooter?: () => JSX.Element;
  onChange?: (time: Date | null, timeString: string) => void;
  onOpenChange?: (open: boolean) => void;
}

function TimePickerBase(props: TimePickerProps) {
  const config = useConfig();
  const cfgPart = useComponentConfig("timePicker");
  const locale = useLocale("TimePicker");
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

  const isNowDisabled = () => {
    const cfg = props.disabledTime?.();
    if (!cfg) return false;
    const now = new Date();
    const h = now.getHours();
    const m = now.getMinutes();
    const s = now.getSeconds();
    if (cfg.disabledHours?.().includes(h)) return true;
    if (cfg.disabledMinutes?.(h).includes(m)) return true;
    if (cfg.disabledSeconds?.(h, m).includes(s)) return true;
    return false;
  };

  const emitChange = (next: Date | null) => {
    setValue(next);
    setDraft(next);
    setInputText(null);
    const str = next ? formatTime(next, fmt()) : "";
    formItem.emitChange(next);
    props.onChange?.(next, str);
  };

  const panelValue = () => (props.needConfirm ? draft() : value());
  const canClear = () =>
    Boolean(
      props.allowClear !== false && Boolean(value()) && !formItem.disabled() && !props.readOnly
    );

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
      block
      disabled={formItem.disabled() || props.readOnly}
      overlayClass={semantic.cls("popup", `${prefix()}-dropdown`)}
      overlayStyle={semantic.sty("popup")}
      overlay={() => (
        <div class={`${prefix()}-time-panel`}>
          <TimePanel
            value={panelValue()}
            use12Hours={props.use12Hours}
            showHour={showHour()}
            showMinute={showMinute()}
            showSecond={showSecond()}
            hourStep={props.hourStep}
            minuteStep={props.minuteStep}
            secondStep={props.secondStep}
            disabledTime={props.disabledTime}
            onChange={(next) => (props.needConfirm ? setDraft(next) : emitChange(next))}
          />
          {props.renderExtraFooter?.()}
          <div class={`${prefix()}-footer`}>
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
                if (props.needConfirm && draft()) emitChange(draft());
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
            value={inputText() ?? (value() ? formatTime(value(), fmt()) : "")}
            placeholder={props.placeholder ?? locale().placeholder}
            aria-invalid={formItem.ariaInvalid()}
            aria-describedby={formItem.ariaDescribedBy()}
            onInput={(e) => {
              if (props.readOnly) return;
              const v = e.currentTarget.value;
              setInputText(v);
              if (v === "") {
                emitChange(null);
              } else {
                const parsed = parseDate(v, fmt());
                if (parsed) {
                  setValue(parsed);
                  setDraft(parsed);
                  formItem.emitChange(parsed);
                  props.onChange?.(parsed, formatTime(parsed, fmt()));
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
            <ClockIcon size={14} class={`${prefix()}-suffix-glyph`} />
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
                  emitChange(null);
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

export interface TimeRangePickerProps extends Omit<
  TimePickerProps,
  "value" | "defaultValue" | "onChange" | "placeholder"
> {
  value?: [DateInput, DateInput] | null;
  defaultValue?: [DateInput, DateInput] | null;
  placeholder?: [string, string];
  onChange?: (times: [Date | null, Date | null] | null, timeStrings: [string, string]) => void;
}

function TimeRangePicker(props: TimeRangePickerProps) {
  const config = useConfig();
  const cfgPart = useComponentConfig("timePicker");
  const locale = useLocale("TimePicker");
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

  const panelRange = () => (props.needConfirm ? draftRange() : range());
  const canClear = () =>
    Boolean(
      props.allowClear !== false && Boolean(range()) && !formItem.disabled() && !props.readOnly
    );

  const emitRange = (next: [Date | null, Date | null] | null) => {
    const normalized = next && (next[0] || next[1]) ? next : null;
    setRange(normalized);
    setDraftRange(normalized);
    formItem.emitChange(normalized);
    const strs: [string, string] = normalized
      ? [
          normalized[0] ? formatTime(normalized[0], fmt()) : "",
          normalized[1] ? formatTime(normalized[1], fmt()) : "",
        ]
      : ["", ""];
    props.onChange?.(normalized, strs);
  };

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
      block
      disabled={formItem.disabled() || props.readOnly}
      overlayClass={semantic.cls("popup", `${prefix()}-dropdown`)}
      overlayStyle={semantic.sty("popup")}
      overlay={() => (
        <div class={`${prefix()}-time-panel`}>
          <div style={{ display: "flex" }}>
            <TimePanel
              value={panelRange()?.[0] ?? null}
              use12Hours={props.use12Hours}
              showHour={showHour()}
              showMinute={showMinute()}
              showSecond={showSecond()}
              hourStep={props.hourStep}
              minuteStep={props.minuteStep}
              secondStep={props.secondStep}
              disabledTime={props.disabledTime}
              onChange={(d) => {
                const next: [Date | null, Date | null] = [d, panelRange()?.[1] ?? null];
                if (props.needConfirm) setDraftRange(next);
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
              disabledTime={props.disabledTime}
              onChange={(d) => {
                const next: [Date | null, Date | null] = [panelRange()?.[0] ?? null, d];
                if (props.needConfirm) setDraftRange(next);
                else emitRange(next);
              }}
            />
          </div>
          {props.renderExtraFooter?.()}
          <div class={`${prefix()}-footer`}>
            <span />
            <Button
              type="primary"
              size="small"
              disabled={!panelRange()?.[0] || !panelRange()?.[1]}
              onClick={() => {
                const r = panelRange();
                if (r?.[0] && r?.[1]) {
                  const t0 = r[0].getHours() * 3600 + r[0].getMinutes() * 60 + r[0].getSeconds();
                  const t1 = r[1].getHours() * 3600 + r[1].getMinutes() * 60 + r[1].getSeconds();
                  const ordered: [Date, Date] = t0 > t1 ? [r[1], r[0]] : [r[0], r[1]];
                  if (props.needConfirm || t0 > t1) emitRange(ordered);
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
            value={range()?.[0] ? formatTime(range()![0], fmt()) : ""}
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
            value={range()?.[1] ? formatTime(range()![1], fmt()) : ""}
            placeholder={props.placeholder?.[1] ?? locale().rangePlaceholder[1]}
            onFocus={() => setActiveInput(1)}
          />
        </div>
        <span class={semantic.cls("suffix", `${prefix()}-suffix`)} style={semantic.sty("suffix")}>
          <span class={`${prefix()}-suffix-icon`}>
            <ClockIcon size={14} class={`${prefix()}-suffix-glyph`} />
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

export const TimePicker = Object.assign(TimePickerBase, { RangePicker: TimeRangePicker });
export { TimeRangePicker };
export default TimePicker;
