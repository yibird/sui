import { createEffect, createSignal, Show, untrack } from "solid-js";
import { clamp, cx, isNullish, isNumber, isObject, resolveSemantic } from "_utils/index";
import { ChevronDown, ChevronUp, CloseCircleFilled, Minus, Plus } from "_icon";
import { useComponentConfig, useConfig } from "_hooks/useConfig";
import { useControlledState } from "_hooks/useControlledState";
import { NoFormStyle } from "../form/context";
import { useFormItemControl } from "../form/useFormItem";
import { normalizeSize } from "../config-provider/context";
import type { InputNumberProps } from "./types";
import "./style/index.less";

function getPrecision(num: number | string): number {
  const s = String(num).toLowerCase();
  const expIdx = s.indexOf("e");
  if (expIdx !== -1) {
    const mantissa = s.slice(0, expIdx);
    const exp = parseInt(s.slice(expIdx + 1), 10);
    const dotIdx = mantissa.indexOf(".");
    const mantissaDec = dotIdx === -1 ? 0 : mantissa.length - dotIdx - 1;
    return Math.max(0, mantissaDec - exp);
  }
  const idx = s.indexOf(".");
  return idx === -1 ? 0 : s.length - idx - 1;
}

function addExact(a: number, b: number): number {
  const p = Math.max(getPrecision(a), getPrecision(b));
  const factor = Math.pow(10, p);
  return Math.round(a * factor + b * factor) / factor;
}

interface DecimalParts {
  neg: boolean;
  digits: bigint;
  scale: number;
}

const PLAIN_DECIMAL_RE = /^([+-]?)(?:(\d+)(?:\.(\d*))?|\.(\d+))$/;

function parseDecimalParts(raw: string): DecimalParts | null {
  const s = raw.trim();
  if (!s) return null;
  const m = PLAIN_DECIMAL_RE.exec(s);
  if (!m) return null;
  const neg = m[1] === "-";
  const intPart = m[2] ?? "0";
  const fracPart = m[3] ?? m[4] ?? "";
  const combined = intPart + fracPart;
  const digits = BigInt(combined);
  return {
    neg: digits === 0n ? false : neg,
    digits,
    scale: fracPart.length,
  };
}

function formatDecimalBigInt(val: bigint, scale: number): string {
  const neg = val < 0n;
  const abs = neg ? -val : val;
  const str = abs.toString();
  if (scale <= 0) return `${neg ? "-" : ""}${str}`;
  const padded = str.padStart(scale + 1, "0");
  const intPart = padded.slice(0, padded.length - scale);
  const fracPart = padded.slice(padded.length - scale);
  return `${neg ? "-" : ""}${intPart}.${fracPart}`;
}

function addDecimalStrings(a: string, b: string): string | null {
  const pa = parseDecimalParts(a);
  const pb = parseDecimalParts(b);
  if (!pa || !pb) return null;
  const scale = Math.max(pa.scale, pb.scale);
  const va = (pa.neg ? -1n : 1n) * pa.digits * 10n ** BigInt(scale - pa.scale);
  const vb = (pb.neg ? -1n : 1n) * pb.digits * 10n ** BigInt(scale - pb.scale);
  return formatDecimalBigInt(va + vb, scale);
}

function compareDecimalStrings(a: string, b: string): number | null {
  const pa = parseDecimalParts(a);
  const pb = parseDecimalParts(b);
  if (!pa || !pb) return null;
  const scale = Math.max(pa.scale, pb.scale);
  const va = (pa.neg ? -1n : 1n) * pa.digits * 10n ** BigInt(scale - pa.scale);
  const vb = (pb.neg ? -1n : 1n) * pb.digits * 10n ** BigInt(scale - pb.scale);
  return va < vb ? -1 : va > vb ? 1 : 0;
}

function formatDecimalPrecision(val: string, precision: number | undefined): string {
  if (precision === undefined) return val;
  const p = parseDecimalParts(val);
  if (!p) return val;
  const target = Math.max(0, precision);
  if (p.scale === target) return formatDecimalBigInt(p.neg ? -p.digits : p.digits, target);
  if (p.scale < target) {
    const scaled = p.digits * 10n ** BigInt(target - p.scale);
    return formatDecimalBigInt(p.neg ? -scaled : scaled, target);
  }
  const diff = p.scale - target;
  const factor = 10n ** BigInt(diff);
  const q = p.digits / factor;
  const r = p.digits % factor;
  const rounded = r * 2n >= factor ? q + 1n : q;
  return formatDecimalBigInt(p.neg && rounded > 0n ? -rounded : rounded, target);
}

function clampDecimalString(
  val: string,
  minRaw: number | string | undefined,
  maxRaw: number | string | undefined
): string {
  let out = val;
  if (minRaw !== undefined) {
    const minStr = String(minRaw);
    const cmpMin = compareDecimalStrings(out, minStr);
    if (cmpMin !== null && cmpMin < 0) out = minStr;
  }
  if (maxRaw !== undefined) {
    const maxStr = String(maxRaw);
    const cmpMax = compareDecimalStrings(out, maxStr);
    if (cmpMax !== null && cmpMax > 0) out = maxStr;
  }
  return out;
}

export function InputNumber(props: InputNumberProps) {
  const config = useConfig();
  const isZh = () => Boolean(config().locale?.locale?.toLowerCase().startsWith("zh"));
  const cfgPart = useComponentConfig("inputNumber");
  const formItem = useFormItemControl({
    size: () => props.size,
    disabled: () => props.disabled,
    variant: () =>
      props.variant ?? (props.bordered === false ? "borderless" : undefined) ?? cfgPart()?.variant,
    status: () => props.status,
    id: () => props.id,
  });
  const semantic = resolveSemantic(cfgPart, () => props);
  const prefix = () => config().getPrefixCls("input-number", props.prefixCls);

  const [value, setValue] = useControlledState<number | string | null>({
    value: () => formItem.getValue<number | string | null>(props.value),
    isControlled: () => formItem.isControlled(props.value),
    defaultValue: untrack(() => (props.defaultValue !== undefined ? props.defaultValue : null)),
    onChange: (next) => props.onChange?.(next),
  });

  const [draft, setDraft] = createSignal("");
  const [typing, setTyping] = createSignal(false);
  let rootRef: HTMLDivElement | undefined;
  let inputRef: HTMLInputElement | undefined;

  const formatVal = (
    v: number | string | null | undefined,
    userTyping = false,
    rawInput?: string
  ): string => {
    if (isNullish(v) || v === "") return "";
    let str: string;
    if (props.precision !== undefined && !userTyping) {
      if (isNumber(v)) {
        str = v.toFixed(props.precision);
      } else {
        const rawStr = String(v);
        if (parseDecimalParts(rawStr)) {
          str = formatDecimalPrecision(rawStr, props.precision);
        } else {
          const n = Number(rawStr);
          str = Number.isFinite(n) ? n.toFixed(props.precision) : rawStr;
        }
      }
    } else {
      str = String(v);
    }
    if (props.formatter) return props.formatter(str, { userTyping, input: rawInput ?? draft() });
    return str;
  };

  createEffect(
    () => ({ v: value(), t: typing() }),
    ({ v, t }) => {
      if (!t) setDraft(untrack(() => formatVal(v, false)));
    }
  );

  const min = () => (props.min !== undefined ? Number(props.min) : -Infinity);
  const max = () => (props.max !== undefined ? Number(props.max) : Infinity);
  const step = () => (props.step !== undefined ? Number(props.step) : 1);
  const stepStr = () => (props.step !== undefined ? String(props.step) : "1");
  const minRaw = () => (props.min !== undefined && props.min !== -Infinity ? props.min : undefined);
  const maxRaw = () => (props.max !== undefined && props.max !== Infinity ? props.max : undefined);

  const parseRawText = (text: string): string => {
    const parsed = props.parser ? props.parser(text) : text.replace(/[^\d.\-+eE]/g, "");
    return String(parsed ?? "").trim();
  };

  const parseDraft = (text: string): number | null => {
    const cleaned = parseRawText(text);
    if (!cleaned || cleaned === "-" || cleaned === ".") return null;
    const n = Number(cleaned);
    return Number.isFinite(n) ? n : null;
  };

  const parseDraftString = (text: string): string | null => {
    const cleaned = parseRawText(text);
    if (!cleaned || cleaned === "-" || cleaned === ".") return null;
    if (parseDecimalParts(cleaned)) return cleaned;
    const n = Number(cleaned);
    return Number.isFinite(n) ? cleaned : null;
  };

  const commitValue = (text: string): number | string | null => {
    if (props.stringMode) {
      const parsedStr = parseDraftString(text);
      if (parsedStr === null) {
        setValue(null);
        formItem.emitChange(null);
        return null;
      }
      const clamped = clampDecimalString(parsedStr, minRaw(), maxRaw());
      const finalStr = formatDecimalPrecision(clamped, props.precision);
      setValue(finalStr);
      formItem.emitChange(finalStr);
      return finalStr;
    }
    const parsed = parseDraft(text);
    if (parsed === null || Number.isNaN(parsed)) {
      setValue(null);
      formItem.emitChange(null);
      return null;
    }
    const clamped = clamp(parsed, min(), max());
    const finalVal =
      props.precision !== undefined ? Number(clamped.toFixed(props.precision)) : clamped;
    setValue(finalVal);
    formItem.emitChange(finalVal);
    return finalVal;
  };

  const commitNumber = (raw: number | null) => {
    if (raw === null || Number.isNaN(raw)) {
      setValue(null);
      formItem.emitChange(null);
      return;
    }
    const clamped = clamp(raw, min(), max());
    const finalVal =
      props.precision !== undefined ? Number(clamped.toFixed(props.precision)) : clamped;
    const output = props.stringMode
      ? props.precision !== undefined
        ? clamped.toFixed(props.precision)
        : String(finalVal)
      : finalVal;
    setValue(output);
    formItem.emitChange(output);
  };

  const doStep = (dir: "up" | "down") => {
    if (formItem.disabled() || props.readOnly) return;
    if (props.stringMode) {
      const draftStr = typing() ? parseDraftString(draft()) : null;
      const baseStr =
        draftStr !== null
          ? draftStr
          : !isNullish(value()) && value() !== ""
            ? String(value())
            : "0";
      const sRaw = stepStr().trim();
      const signedStep = dir === "up" ? sRaw : sRaw.startsWith("-") ? sRaw.slice(1) : `-${sRaw}`;
      const sum = addDecimalStrings(baseStr, signedStep);
      const nextStr =
        sum !== null
          ? formatDecimalPrecision(clampDecimalString(sum, minRaw(), maxRaw()), props.precision)
          : (() => {
              const baseNum = Number(baseStr);
              const delta = dir === "up" ? step() : -step();
              const nextNum = clamp(addExact(baseNum, delta), min(), max());
              return props.precision !== undefined
                ? nextNum.toFixed(props.precision)
                : String(nextNum);
            })();
      setTyping(false);
      setValue(nextStr);
      formItem.emitChange(nextStr);
      const display = formatVal(nextStr, false);
      setDraft(display);
      if (inputRef) inputRef.value = display;
      props.onStep?.(nextStr, { offset: step(), type: dir });
      return;
    }
    const draftParsed = typing() ? parseDraft(draft()) : null;
    const base =
      draftParsed !== null
        ? draftParsed
        : !isNullish(value()) && value() !== ""
          ? Number(value())
          : 0;
    const delta = dir === "up" ? step() : -step();
    const next = clamp(addExact(base, delta), min(), max());
    const formatted = props.precision !== undefined ? Number(next.toFixed(props.precision)) : next;
    setTyping(false);
    setValue(formatted);
    formItem.emitChange(formatted);
    const display = formatVal(formatted, false);
    setDraft(display);
    if (inputRef) inputRef.value = display;
    props.onStep?.(formatted, { offset: step(), type: dir });
  };

  const canUp = () => {
    if (formItem.disabled() || props.readOnly) return false;
    const cur = value();
    if (isNullish(cur) || cur === "") return true;
    if (props.stringMode && maxRaw() !== undefined) {
      const cmp = compareDecimalStrings(String(cur), String(maxRaw()));
      if (cmp !== null) return cmp < 0;
    }
    return Number(cur) < max();
  };

  const canDown = () => {
    if (formItem.disabled() || props.readOnly) return false;
    const cur = value();
    if (isNullish(cur) || cur === "") return true;
    if (props.stringMode && minRaw() !== undefined) {
      const cmp = compareDecimalStrings(String(cur), String(minRaw()));
      if (cmp !== null) return cmp > 0;
    }
    return Number(cur) > min();
  };

  const size = () => normalizeSize(formItem.size());
  const isSpinner = () => props.mode === "spinner";
  const hasValue = () => !isNullish(value()) && value() !== "";
  const isDecimalOutOfRange = (s: string) => {
    if (minRaw() !== undefined) {
      const cmpMin = compareDecimalStrings(s, String(minRaw()));
      if (cmpMin !== null && cmpMin < 0) return true;
    }
    if (maxRaw() !== undefined) {
      const cmpMax = compareDecimalStrings(s, String(maxRaw()));
      if (cmpMax !== null && cmpMax > 0) return true;
    }
    return false;
  };
  const isOutOfRange = () => {
    if (typing()) {
      const rawText = draft();
      if (props.stringMode) {
        const parsedStr = parseDraftString(rawText);
        return parsedStr !== null && isDecimalOutOfRange(parsedStr);
      }
      const parsed = parseDraft(rawText);
      return parsed !== null && Number.isFinite(parsed) && (parsed < min() || parsed > max());
    }
    if (!hasValue()) return false;
    if (props.stringMode && isDecimalOutOfRange(String(value()))) return true;
    const n = Number(value());
    return Number.isFinite(n) && (n < min() || n > max());
  };

  const resolvedAllowClear = () => props.allowClear ?? cfgPart()?.allowClear;
  const resolvedClearIcon = () => {
    const raw = resolvedAllowClear();
    if (props.clearIcon) return props.clearIcon;
    if (isObject(raw) && raw.clearIcon) return raw.clearIcon;
    return <CloseCircleFilled size={12} />;
  };
  const showClear = () =>
    Boolean(resolvedAllowClear()) && hasValue() && !formItem.disabled() && !props.readOnly;

  const upIcon = () => {
    if (isObject(props.controls) && props.controls.upIcon) return props.controls.upIcon;
    return isSpinner() ? <Plus size={12} /> : <ChevronUp size={10} />;
  };
  const downIcon = () => {
    if (isObject(props.controls) && props.controls.downIcon) {
      return props.controls.downIcon;
    }
    return isSpinner() ? <Minus size={12} /> : <ChevronDown size={10} />;
  };

  const handleClear = () => {
    setTyping(false);
    setDraft("");
    if (inputRef) inputRef.value = "";
    setValue(null);
    formItem.emitChange(null);
    props.onClear?.();
    inputRef?.focus();
  };

  const renderInputNumber = (withRootSemantic: boolean) => {
    const innerClasses = () => [
      prefix(),
      `${prefix()}-${size()}`,
      `${prefix()}-variant-${formItem.variant()}`,
      formItem.status() && `${prefix()}-status-${formItem.status()}`,
      formItem.hasFeedback() && `${prefix()}-has-feedback`,
      isSpinner() && `${prefix()}-mode-spinner`,
      isOutOfRange() && `${prefix()}-out-of-range`,
      props.controls !== false && !isSpinner() && `${prefix()}-with-controls`,
      props.controls === false && `${prefix()}-without-controls`,
      props.readOnly && `${prefix()}-readonly`,
      formItem.disabled() && `${prefix()}-disabled`,
      config().direction === "rtl" && `${prefix()}-rtl`,
    ];
    return (
      <div
        ref={(el) => {
          rootRef = el;
          props.ref?.({
            focus: (opt) => inputRef?.focus(opt),
            blur: () => inputRef?.blur(),
            nativeElement: el,
            input: inputRef,
          });
        }}
        class={withRootSemantic ? semantic.cls("root", ...innerClasses()) : cx(...innerClasses())}
        style={withRootSemantic ? semantic.sty("root") : undefined}
        onClick={(e) => props.onClick?.(e)}
        onMouseEnter={(e) => props.onMouseEnter?.(e)}
        onMouseLeave={(e) => props.onMouseLeave?.(e)}
        onMouseDown={(e) => props.onMouseDown?.(e)}
        onMouseUp={(e) => props.onMouseUp?.(e)}
      >
        <Show when={isSpinner() && props.controls !== false}>
          <button
            type="button"
            tabindex={-1}
            aria-label={isZh() ? "减少" : "Decrease Value"}
            disabled={!canDown()}
            class={semantic.cls(
              "action",
              `${prefix()}-handler`,
              `${prefix()}-handler-down`,
              `${prefix()}-spinner-action`,
              `${prefix()}-spinner-down`
            )}
            style={semantic.sty("action")}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => doStep("down")}
          >
            {downIcon()}
          </button>
        </Show>

        <Show when={props.prefix !== undefined}>
          <span class={semantic.cls("prefix", `${prefix()}-prefix`)} style={semantic.sty("prefix")}>
            {props.prefix}
          </span>
        </Show>

        <input
          ref={(el) => {
            inputRef = el;
            props.ref?.({
              focus: (opt) => el.focus(opt),
              blur: () => el.blur(),
              nativeElement: rootRef,
              input: el,
            });
          }}
          id={formItem.id()}
          name={props.name}
          type={props.type ?? "text"}
          autocomplete="off"
          inputmode={(props.inputMode as any) ?? "decimal"}
          pattern={props.pattern}
          tabindex={props.tabIndex}
          autofocus={props.autoFocus}
          role="spinbutton"
          aria-valuemin={Number.isFinite(min()) ? min() : undefined}
          aria-valuemax={Number.isFinite(max()) ? max() : undefined}
          aria-valuenow={
            hasValue() && Number.isFinite(Number(value())) ? Number(value()) : undefined
          }
          aria-valuetext={props.formatter && hasValue() ? formatVal(value(), false) : undefined}
          aria-invalid={formItem.ariaInvalid()}
          aria-describedby={formItem.ariaDescribedBy()}
          placeholder={props.placeholder}
          disabled={formItem.disabled()}
          readonly={props.readOnly}
          value={typing() ? draft() : formatVal(value(), false)}
          class={semantic.cls("input", `${prefix()}-input`)}
          style={semantic.sty("input")}
          onInput={(e) => {
            const rawInput = e.currentTarget.value;
            setTyping(true);
            setDraft(rawInput);
            props.onInput?.(rawInput);
            if (props.stringMode) {
              const parsedStr = parseDraftString(rawInput);
              if (parsedStr !== null) {
                const clamped = clampDecimalString(parsedStr, minRaw(), maxRaw());
                if (clamped === parsedStr) {
                  const prevVal = value();
                  setValue(parsedStr);
                  formItem.emitChange(parsedStr);
                  if (props.formatter && parsedStr !== prevVal) {
                    const formatted = formatVal(parsedStr, true, rawInput);
                    setDraft(formatted);
                    if (inputRef && inputRef.value !== formatted) inputRef.value = formatted;
                  }
                }
              } else if (rawInput.trim() === "") {
                setValue(null);
                formItem.emitChange(null);
              }
              return;
            }
            const parsed = parseDraft(rawInput);
            if (parsed !== null) {
              const clamped = clamp(parsed, min(), max());
              if (clamped === parsed) {
                const prevVal = value();
                setValue(parsed);
                formItem.emitChange(parsed);
                if (props.formatter && parsed !== prevVal) {
                  const cleaned = parseRawText(rawInput);
                  const formatted = formatVal(cleaned || String(parsed), true, rawInput);
                  setDraft(formatted);
                  if (inputRef && inputRef.value !== formatted) inputRef.value = formatted;
                }
              }
            } else if (rawInput.trim() === "") {
              setValue(null);
              formItem.emitChange(null);
            }
          }}
          onFocus={(e) => {
            if (formItem.disabled()) {
              e.currentTarget.blur();
              return;
            }
            props.onFocus?.(e);
          }}
          onBlur={(e) => {
            if (!props.readOnly && !formItem.disabled()) {
              if (props.changeOnBlur !== false) {
                setTyping(false);
                const nextVal = commitValue(draft());
                const display = formatVal(nextVal, false);
                setDraft(display);
                if (inputRef) inputRef.value = display;
              }
            } else {
              setTyping(false);
            }
            formItem.emitBlur();
            props.onBlur?.(e);
          }}
          onKeyUp={(e) => props.onKeyUp?.(e)}
          onKeyDown={(e) => {
            props.onKeyDown?.(e);
            if (e.isComposing) return;
            if (props.keyboard !== false) {
              if (e.key === "ArrowUp") {
                e.preventDefault();
                doStep("up");
              } else if (e.key === "ArrowDown") {
                e.preventDefault();
                doStep("down");
              } else if (e.key === "Home" && Number.isFinite(min())) {
                e.preventDefault();
                if (props.readOnly || formItem.disabled()) return;
                if (props.stringMode) {
                  const nextStr = formatDecimalPrecision(String(minRaw()), props.precision);
                  setValue(nextStr);
                  formItem.emitChange(nextStr);
                  const display = formatVal(nextStr, false);
                  setDraft(display);
                  if (inputRef) inputRef.value = display;
                } else {
                  commitNumber(min());
                  const display = formatVal(min(), false);
                  setDraft(display);
                  if (inputRef) inputRef.value = display;
                }
              } else if (e.key === "End" && Number.isFinite(max())) {
                e.preventDefault();
                if (props.readOnly || formItem.disabled()) return;
                if (props.stringMode) {
                  const nextStr = formatDecimalPrecision(String(maxRaw()), props.precision);
                  setValue(nextStr);
                  formItem.emitChange(nextStr);
                  const display = formatVal(nextStr, false);
                  setDraft(display);
                  if (inputRef) inputRef.value = display;
                } else {
                  commitNumber(max());
                  const display = formatVal(max(), false);
                  setDraft(display);
                  if (inputRef) inputRef.value = display;
                }
              }
            }
            if (e.key === "Enter") {
              if (!props.readOnly && !formItem.disabled()) {
                const nextVal = commitValue(draft());
                const display = formatVal(nextVal, false);
                setDraft(display);
                if (inputRef) inputRef.value = display;
                setTyping(false);
              }
              props.onPressEnter?.(e);
            }
          }}
          onWheel={(e) => {
            if (props.changeOnWheel && document.activeElement === e.currentTarget) {
              if (e.deltaY === 0) return;
              e.preventDefault();
              doStep(e.deltaY < 0 ? "up" : "down");
            }
          }}
        />

        <Show when={showClear()}>
          <button
            type="button"
            tabindex={-1}
            aria-label={(() => {
              const raw = resolvedAllowClear();
              return isObject(raw) && raw.label ? raw.label : isZh() ? "清除" : "Clear";
            })()}
            class={semantic.cls("clear", `${prefix()}-clear-icon`)}
            style={semantic.sty("clear")}
            onMouseDown={(e) => e.preventDefault()}
            onClick={handleClear}
          >
            {resolvedClearIcon()}
          </button>
        </Show>

        <Show
          when={props.suffix !== undefined || (formItem.hasFeedback() && formItem.feedbackIcon())}
        >
          <span class={semantic.cls("suffix", `${prefix()}-suffix`)} style={semantic.sty("suffix")}>
            {props.suffix}
            <Show when={formItem.hasFeedback() && formItem.feedbackIcon()}>
              {formItem.feedbackIcon()}
            </Show>
          </span>
        </Show>

        <Show when={props.controls !== false && !isSpinner()}>
          <div
            class={semantic.cls("actions", `${prefix()}-handler-wrap`)}
            style={semantic.sty("actions")}
          >
            <button
              type="button"
              tabindex={-1}
              aria-label={isZh() ? "增加" : "Increase Value"}
              disabled={!canUp()}
              class={semantic.cls("action", `${prefix()}-handler`, `${prefix()}-handler-up`)}
              style={semantic.sty("action")}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => doStep("up")}
            >
              {upIcon()}
            </button>
            <button
              type="button"
              tabindex={-1}
              aria-label={isZh() ? "减少" : "Decrease Value"}
              disabled={!canDown()}
              class={semantic.cls("action", `${prefix()}-handler`, `${prefix()}-handler-down`)}
              style={semantic.sty("action")}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => doStep("down")}
            >
              {downIcon()}
            </button>
          </div>
        </Show>

        <Show when={isSpinner() && props.controls !== false}>
          <button
            type="button"
            tabindex={-1}
            aria-label={isZh() ? "增加" : "Increase Value"}
            disabled={!canUp()}
            class={semantic.cls(
              "action",
              `${prefix()}-handler`,
              `${prefix()}-handler-up`,
              `${prefix()}-spinner-action`,
              `${prefix()}-spinner-up`
            )}
            style={semantic.sty("action")}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => doStep("up")}
          >
            {upIcon()}
          </button>
        </Show>
      </div>
    );
  };

  return (
    <Show
      when={props.addonBefore !== undefined || props.addonAfter !== undefined}
      fallback={renderInputNumber(true)}
    >
      <span
        class={semantic.cls(
          "root",
          `${prefix()}-group-wrapper`,
          `${prefix()}-group-wrapper-${size()}`,
          `${prefix()}-group-wrapper-variant-${formItem.variant()}`,
          formItem.status() && `${prefix()}-group-wrapper-status-${formItem.status()}`,
          formItem.disabled() && `${prefix()}-group-wrapper-disabled`,
          config().direction === "rtl" && `${prefix()}-group-wrapper-rtl`
        )}
        style={semantic.sty("root")}
      >
        <Show when={props.addonBefore !== undefined}>
          <span class={`${prefix()}-addon`}>
            <NoFormStyle override status>
              {props.addonBefore}
            </NoFormStyle>
          </span>
        </Show>
        {renderInputNumber(false)}
        <Show when={props.addonAfter !== undefined}>
          <span class={`${prefix()}-addon`}>
            <NoFormStyle override status>
              {props.addonAfter}
            </NoFormStyle>
          </span>
        </Show>
      </span>
    </Show>
  );
}

export default InputNumber;
