import { createEffect, createMemo, createSignal, For, Show, untrack } from "solid-js";
import { isString, resolveSemantic } from "_utils/index";
import { useComponentConfig, useConfig } from "_hooks/useConfig";
import { useControlledState } from "_hooks/useControlledState";
import { useFormItemControl } from "../form/useFormItem";
import { normalizeSize } from "../config-provider/context";
import type { OTPProps } from "./types";

function toFixedSlots(raw: string, length: number): string[] {
  return Array.from({ length }, (_, i) => raw[i] ?? "");
}

export function OTP(props: OTPProps) {
  const config = useConfig();
  const cfgPart = useComponentConfig("otp");
  const formItem = useFormItemControl({
    size: () => props.size,
    disabled: () => props.disabled,
    variant: () => props.variant ?? cfgPart()?.variant,
    status: () => props.status,
    id: () => props.id,
  });
  const semantic = resolveSemantic(cfgPart, () => props);
  const prefix = () => config().getPrefixCls("otp", props.prefixCls);
  const inputPrefix = () => config().getPrefixCls("input");

  const len = () => props.length ?? 6;
  const indices = createMemo(() => Array.from({ length: len() }, (_, i) => i));
  const [value, setValue] = useControlledState<string>({
    value: () => formItem.getValue<string>(props.value),
    isControlled: () => formItem.isControlled(props.value),
    defaultValue: untrack(() => props.defaultValue ?? ""),
    onChange: (next) => props.onChange?.(next),
  });

  const [slots, setSlots] = createSignal<string[]>(
    untrack(() => toFixedSlots(value() ?? "", len()))
  );
  const [syncTick, setSyncTick] = createSignal(0);

  let rootRef: HTMLDivElement | undefined;
  const refs: HTMLInputElement[] = [];
  let otpComposing = false;
  createEffect(
    () => len(),
    (n) => {
      if (refs.length > n) refs.length = n;
    }
  );

  const formatDisplayChar = (ch: string) =>
    props.mask && isString(props.mask) && ch ? props.mask : ch;

  createEffect(
    () => ({ v: value() ?? "", n: len(), _sync: syncTick() }),
    ({ v, n }) => {
      const cur = untrack(slots);
      const targetSlots = toFixedSlots(v, n);
      const slotsMatch = cur.length === n && targetSlots.every((ch, i) => (cur[i] ?? "") === ch);
      if (!slotsMatch) {
        setSlots(targetSlots);
      }
      for (let i = 0; i < n; i++) {
        const el = refs[i];
        const display = formatDisplayChar(targetSlots[i] ?? "");
        if (el && el.value !== display) el.value = display;
      }
    }
  );

  const updateAt = (index: number, raw: string, inputEl?: HTMLInputElement) => {
    if (props.readOnly || formItem.disabled()) return;
    const formatted = props.formatter ? props.formatter(raw) : raw;
    const curSlots = slots();
    const prevChars = Array.from({ length: len() }, (_, i) => curSlots[i] ?? "");
    const nextChar = raw === "" ? "" : formatted.slice(-1);
    if (raw !== "" && nextChar === "") {
      if (inputEl) {
        const existing = prevChars[index] ?? "";
        inputEl.value = formatDisplayChar(existing);
      }
      return;
    }
    prevChars[index] = nextChar;
    const nextSlots = prevChars.slice(0, len());
    const next = nextSlots.join("").slice(0, len());
    setSlots(nextSlots);
    setValue(next);
    formItem.emitChange(next);
    props.onInput?.(nextSlots);
    if (formItem.isControlled(props.value)) {
      setSyncTick((n) => n + 1);
    }
    if (inputEl) {
      inputEl.value = formatDisplayChar(nextChar);
    }
    if (nextChar && index < len() - 1) {
      refs[index + 1]?.focus();
    }
  };

  return (
    <div
      ref={(el) => {
        rootRef = el;
        props.ref?.({
          focus: () => refs[0]?.focus(),
          blur: () => refs.forEach((r) => r?.blur()),
          nativeElement: rootRef,
        });
      }}
      id={formItem.id()}
      role="group"
      class={semantic.cls("root", prefix(), config().direction === "rtl" && `${prefix()}-rtl`)}
      style={semantic.sty("root")}
      onFocusOut={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
          formItem.emitBlur();
        }
      }}
    >
      <For each={indices()}>
        {(idx) => (
          <>
            <input
              ref={(el) => {
                refs[idx] = el;
              }}
              type={props.type ?? (props.mask === true ? "password" : "text")}
              inputmode="text"
              autocomplete={props.autoComplete}
              autofocus={props.autoFocus && idx === 0}
              readonly={props.readOnly}
              disabled={formItem.disabled()}
              value={
                props.mask && isString(props.mask) && slots()[idx]
                  ? props.mask
                  : (slots()[idx] ?? "")
              }
              aria-label={`Character ${idx + 1}`}
              aria-invalid={formItem.ariaInvalid()}
              aria-describedby={formItem.ariaDescribedBy()}
              class={semantic.cls(
                "input",
                inputPrefix(),
                `${prefix()}-input`,
                `${inputPrefix()}-${normalizeSize(formItem.size())}`,
                `${inputPrefix()}-variant-${formItem.variant()}`,
                formItem.status() && `${inputPrefix()}-status-${formItem.status()}`,
                formItem.disabled() && `${inputPrefix()}-disabled`
              )}
              style={semantic.sty("input")}
              onFocus={(e) => {
                e.currentTarget.select();
                props.onFocus?.(e);
              }}
              onCompositionStart={() => {
                otpComposing = true;
              }}
              onCompositionEnd={(e) => {
                otpComposing = false;
                updateAt(idx, e.currentTarget.value, e.currentTarget);
              }}
              onInput={(e) => {
                if (otpComposing) return;
                updateAt(idx, e.currentTarget.value, e.currentTarget);
              }}
              onPaste={(e) => {
                if (props.readOnly || formItem.disabled()) return;
                e.preventDefault();
                const text = e.clipboardData?.getData("text") ?? "";
                const formatted = props.formatter ? props.formatter(text) : text;
                const next = formatted.slice(0, len());
                const chars = toFixedSlots(next, len());
                setSlots(chars);
                setValue(next);
                formItem.emitChange(next);
                props.onInput?.(chars);
                if (formItem.isControlled(props.value)) {
                  setSyncTick((n) => n + 1);
                }
                refs[Math.min(next.length, len() - 1)]?.focus();
              }}
              onKeyDown={(e) => {
                const isRtl = config().direction === "rtl";
                const prevKey = isRtl ? "ArrowRight" : "ArrowLeft";
                const nextKey = isRtl ? "ArrowLeft" : "ArrowRight";
                if (e.key === "Backspace") {
                  if (props.readOnly || formItem.disabled()) return;
                  if (slots()[idx]) {
                    e.preventDefault();
                    updateAt(idx, "", e.currentTarget);
                  } else if (idx > 0) {
                    e.preventDefault();
                    updateAt(idx - 1, "", refs[idx - 1]);
                    refs[idx - 1]?.focus();
                  }
                } else if (e.key === prevKey && idx > 0) {
                  refs[idx - 1]?.focus();
                } else if (e.key === nextKey && idx < len() - 1) {
                  refs[idx + 1]?.focus();
                }
              }}
            />
            <Show when={props.separator && idx < len() - 1}>
              <span
                class={semantic.cls("separator", `${prefix()}-separator`)}
                style={semantic.sty("separator")}
              >
                {typeof props.separator === "function" ? props.separator(idx) : props.separator}
              </span>
            </Show>
          </>
        )}
      </For>
    </div>
  );
}
