import { createEffect, createSignal, Show, untrack } from "solid-js";
import type { JSX } from "@solidjs/web";
import {
  ChevronDownIcon,
  ChevronUpIcon,
  cx,
  resolveSemantic,
  type SemanticProps,
} from "_utils/index";
import { useComponentConfig, useConfig } from "_hooks/useConfig";
import { useControlledState } from "_hooks/useControlledState";
import { useFormItemControl, type InputStatus } from "../form/useFormItem";
import { normalizeSize, type SizeType, type VariantType } from "../config-provider/context";
import "./style/index.less";

export type InputNumberSlots = "root" | "input" | "prefix" | "suffix" | "actions" | "action";

export interface InputNumberProps extends SemanticProps<InputNumberSlots> {
  id?: string;
  name?: string;
  value?: number | string | null;
  defaultValue?: number | string | null;
  min?: number;
  max?: number;
  step?: number;
  precision?: number;
  stringMode?: boolean;
  controls?: boolean;
  keyboard?: boolean;
  changeOnWheel?: boolean;
  placeholder?: string;
  size?: SizeType;
  variant?: VariantType;
  status?: InputStatus;
  disabled?: boolean;
  readOnly?: boolean;
  prefix?: JSX.Element;
  suffix?: JSX.Element;
  addonBefore?: JSX.Element;
  addonAfter?: JSX.Element;
  formatter?: (
    value: string | number | undefined,
    info: { userTyping: boolean; input: string }
  ) => string;
  parser?: (displayValue: string | undefined) => string;
  onChange?: (value: number | string | null) => void;
  onStep?: (value: number | string, info: { offset: number; type: "up" | "down" }) => void;
  onPressEnter?: (e: KeyboardEvent) => void;
  onBlur?: (e: FocusEvent) => void;
  onFocus?: (e: FocusEvent) => void;
}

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

export function InputNumber(props: InputNumberProps) {
  const config = useConfig();
  const cfgPart = useComponentConfig("inputNumber");
  const formItem = useFormItemControl({
    size: () => props.size,
    disabled: () => props.disabled,
    variant: () => props.variant,
    status: () => props.status,
    id: () => props.id,
  });
  const semantic = resolveSemantic(cfgPart, () => props);
  const prefix = () => config().getPrefixCls("input-number");

  const [value, setValue] = useControlledState<number | string | null>({
    value: () => formItem.getValue<number | string | null>(props.value),
    isControlled: () => formItem.isControlled(props.value),
    defaultValue: untrack(() => (props.defaultValue !== undefined ? props.defaultValue : null)),
    onChange: (next) => props.onChange?.(next),
  });

  const [draft, setDraft] = createSignal("");
  const [typing, setTyping] = createSignal(false);
  let inputRef: HTMLInputElement | undefined;

  const formatVal = (v: number | string | null | undefined, userTyping = false): string => {
    if (v === null || v === undefined || v === "") return "";
    const str =
      props.precision !== undefined && typeof v === "number"
        ? v.toFixed(props.precision)
        : String(v);
    if (props.formatter) return props.formatter(str, { userTyping, input: draft() });
    return str;
  };

  createEffect(
    () => ({ v: value(), t: typing() }),
    ({ v, t }) => {
      if (!t) setDraft(formatVal(v, false));
    }
  );

  const min = () => props.min ?? -Infinity;
  const max = () => props.max ?? Infinity;
  const step = () => props.step ?? 1;

  const commitNumber = (raw: number | null) => {
    if (raw === null || Number.isNaN(raw)) {
      setValue(null);
      formItem.emitChange(null);
      return;
    }
    const clamped = Math.min(Math.max(raw, min()), max());
    const finalVal =
      props.precision !== undefined ? Number(clamped.toFixed(props.precision)) : clamped;
    const output = props.stringMode ? String(finalVal) : finalVal;
    setValue(output);
    formItem.emitChange(output);
  };

  const doStep = (dir: "up" | "down") => {
    if (formItem.disabled() || props.readOnly) return;
    const draftParsed = typing() ? parseDraft(draft()) : null;
    const base =
      draftParsed !== null
        ? draftParsed
        : value() !== null && value() !== undefined && value() !== ""
          ? Number(value())
          : 0;
    const delta = dir === "up" ? step() : -step();
    const next = Math.min(Math.max(addExact(base, delta), min()), max());
    const formatted = props.precision !== undefined ? Number(next.toFixed(props.precision)) : next;
    const output = props.stringMode ? String(formatted) : formatted;
    setTyping(false);
    setValue(output);
    formItem.emitChange(output);
    const display = formatVal(output, false);
    setDraft(display);
    if (inputRef) inputRef.value = display;
    props.onStep?.(output, { offset: step(), type: dir });
  };

  const canUp = () => {
    if (formItem.disabled() || props.readOnly) return false;
    const cur = value();
    return cur === null || cur === undefined || cur === "" || Number(cur) < max();
  };

  const canDown = () => {
    if (formItem.disabled() || props.readOnly) return false;
    const cur = value();
    return cur === null || cur === undefined || cur === "" || Number(cur) > min();
  };

  const parseDraft = (text: string): number | null => {
    const cleaned = props.parser ? props.parser(text) : text.replace(/[^\d.\-+eE]/g, "");
    if (!cleaned || cleaned === "-" || cleaned === ".") return null;
    const n = Number(cleaned);
    return Number.isFinite(n) ? n : null;
  };

  const size = () => normalizeSize(formItem.size());

  const renderInputNumber = () => (
    <div
      class={semantic.cls(
        "root",
        prefix(),
        `${prefix()}-${size()}`,
        `${prefix()}-variant-${formItem.variant()}`,
        formItem.status() && `${prefix()}-status-${formItem.status()}`,
        props.controls !== false && `${prefix()}-with-controls`,
        props.readOnly && `${prefix()}-readonly`,
        formItem.disabled() && `${prefix()}-disabled`
      )}
      style={semantic.sty("root")}
    >
      <Show when={props.prefix !== undefined}>
        <span class={semantic.cls("prefix", `${prefix()}-prefix`)} style={semantic.sty("prefix")}>
          {props.prefix}
        </span>
      </Show>

      <input
        ref={(el) => {
          inputRef = el;
        }}
        id={formItem.id()}
        name={props.name}
        type="text"
        inputmode="decimal"
        role="spinbutton"
        aria-valuemin={Number.isFinite(min()) ? min() : undefined}
        aria-valuemax={Number.isFinite(max()) ? max() : undefined}
        aria-valuenow={
          value() !== null &&
          value() !== undefined &&
          value() !== "" &&
          Number.isFinite(Number(value()))
            ? Number(value())
            : undefined
        }
        aria-valuetext={props.formatter && value() !== null ? formatVal(value(), false) : undefined}
        aria-invalid={formItem.ariaInvalid()}
        aria-describedby={formItem.ariaDescribedBy()}
        placeholder={props.placeholder}
        disabled={formItem.disabled()}
        readonly={props.readOnly}
        value={typing() ? draft() : formatVal(value(), false)}
        class={semantic.cls("input", `${prefix()}-input`)}
        style={semantic.sty("input")}
        onInput={(e) => {
          setTyping(true);
          setDraft(e.currentTarget.value);
          const parsed = parseDraft(e.currentTarget.value);
          if (parsed !== null) {
            const clamped = Math.min(Math.max(parsed, min()), max());
            if (clamped === parsed) {
              const out = props.stringMode ? String(parsed) : parsed;
              setValue(out);
              formItem.emitChange(out);
            }
          } else if (e.currentTarget.value.trim() === "") {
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
          setTyping(false);
          if (!props.readOnly && !formItem.disabled()) {
            const parsed = parseDraft(draft());
            commitNumber(parsed);
            const display = formatVal(
              parsed !== null ? Math.min(Math.max(parsed, min()), max()) : null,
              false
            );
            setDraft(display);
            if (inputRef) inputRef.value = display;
          }
          formItem.emitBlur();
          props.onBlur?.(e);
        }}
        onKeyDown={(e) => {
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
              commitNumber(min());
              const display = formatVal(min(), false);
              setDraft(display);
              if (inputRef) inputRef.value = display;
            } else if (e.key === "End" && Number.isFinite(max())) {
              e.preventDefault();
              commitNumber(max());
              const display = formatVal(max(), false);
              setDraft(display);
              if (inputRef) inputRef.value = display;
            }
          }
          if (e.key === "Enter") {
            const parsed = parseDraft(draft());
            commitNumber(parsed);
            const display = formatVal(
              parsed !== null ? Math.min(Math.max(parsed, min()), max()) : null,
              false
            );
            setDraft(display);
            if (inputRef) inputRef.value = display;
            setTyping(false);
            props.onPressEnter?.(e);
          }
        }}
        onWheel={(e) => {
          if (props.changeOnWheel && document.activeElement === e.currentTarget) {
            e.preventDefault();
            doStep(e.deltaY < 0 ? "up" : "down");
          }
        }}
      />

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

      <Show when={props.controls !== false}>
        <div
          class={semantic.cls("actions", `${prefix()}-handler-wrap`)}
          style={semantic.sty("actions")}
        >
          <button
            type="button"
            tabindex={-1}
            aria-label="Increase Value"
            disabled={!canUp()}
            class={semantic.cls("action", `${prefix()}-handler`, `${prefix()}-handler-up`)}
            style={semantic.sty("action")}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => doStep("up")}
          >
            <ChevronUpIcon size={10} />
          </button>
          <button
            type="button"
            tabindex={-1}
            aria-label="Decrease Value"
            disabled={!canDown()}
            class={semantic.cls("action", `${prefix()}-handler`, `${prefix()}-handler-down`)}
            style={semantic.sty("action")}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => doStep("down")}
          >
            <ChevronDownIcon size={10} />
          </button>
        </div>
      </Show>
    </div>
  );

  return (
    <Show
      when={props.addonBefore !== undefined || props.addonAfter !== undefined}
      fallback={renderInputNumber()}
    >
      <span
        class={cx(
          `${prefix()}-group-wrapper`,
          `${prefix()}-group-wrapper-${size()}`,
          formItem.disabled() && `${prefix()}-group-wrapper-disabled`
        )}
      >
        <Show when={props.addonBefore !== undefined}>
          <span class={`${prefix()}-addon`}>{props.addonBefore}</span>
        </Show>
        {renderInputNumber()}
        <Show when={props.addonAfter !== undefined}>
          <span class={`${prefix()}-addon`}>{props.addonAfter}</span>
        </Show>
      </span>
    </Show>
  );
}

export default InputNumber;
