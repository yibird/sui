import { createEffect, createMemo, For, Show, untrack } from "solid-js";
import { isString, resolveSemantic } from "_utils/index";
import { useComponentConfig, useConfig } from "_hooks/useConfig";
import { useControlledState } from "_hooks/useControlledState";
import { useFormItemControl } from "../form/useFormItem";
import { normalizeSize } from "../config-provider/context";
import type { OTPProps } from "./types";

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

  let rootRef: HTMLDivElement | undefined;
  const refs: HTMLInputElement[] = [];
  let otpComposing = false;
  createEffect(
    () => len(),
    (n) => {
      if (refs.length > n) refs.length = n;
    }
  );

  const updateAt = (index: number, raw: string, inputEl?: HTMLInputElement) => {
    const formatted = props.formatter ? props.formatter(raw) : raw;
    const prevChars = (value() ?? "").split("");
    while (prevChars.length < len()) prevChars.push("");
    const nextChar = raw === "" ? "" : formatted.slice(-1);
    if (raw !== "" && nextChar === "") {
      if (inputEl) {
        const existing = prevChars[index] ?? "";
        inputEl.value = props.mask && isString(props.mask) && existing ? props.mask : existing;
      }
      return;
    }
    prevChars[index] = nextChar;
    const next = prevChars.join("").slice(0, len());
    setValue(next);
    formItem.emitChange(next);
    props.onInput?.(prevChars.slice(0, len()));
    if (inputEl) {
      inputEl.value = props.mask && isString(props.mask) && nextChar ? props.mask : nextChar;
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
              maxlength={1}
              autofocus={props.autoFocus && idx === 0}
              readonly={props.readOnly}
              disabled={formItem.disabled()}
              value={
                props.mask && isString(props.mask) && (value() ?? "")[idx]
                  ? props.mask
                  : ((value() ?? "")[idx] ?? "")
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
                e.preventDefault();
                const text = e.clipboardData?.getData("text") ?? "";
                const formatted = props.formatter ? props.formatter(text) : text;
                const next = formatted.slice(0, len());
                const chars = next.split("");
                while (chars.length < len()) chars.push("");
                setValue(next);
                formItem.emitChange(next);
                props.onInput?.(chars.slice(0, len()));
                refs[Math.min(next.length, len() - 1)]?.focus();
              }}
              onKeyDown={(e) => {
                if (e.key === "Backspace") {
                  if ((value() ?? "")[idx]) {
                    e.preventDefault();
                    updateAt(idx, "", e.currentTarget);
                  } else if (idx > 0) {
                    e.preventDefault();
                    refs[idx - 1]?.focus();
                  }
                } else if (e.key === "ArrowLeft" && idx > 0) {
                  refs[idx - 1]?.focus();
                } else if (e.key === "ArrowRight" && idx < len() - 1) {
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
