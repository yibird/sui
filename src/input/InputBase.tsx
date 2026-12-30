import { createEffect, createMemo, createSignal, omit, Show, untrack } from "solid-js";
import type { JSX } from "@solidjs/web";
import { isObject, resolveSemantic } from "_utils/index";
import { CloseCircleFilled } from "_icon";
import { useComponentConfig, useConfig } from "_hooks/useConfig";
import { useControlledState } from "_hooks/useControlledState";
import { NoFormStyle } from "../form/context";
import { useFormItemControl } from "../form/useFormItem";
import { normalizeSize } from "../config-provider/context";
import type { InputProps } from "./types";

export function InputBase(props: InputProps) {
  const config = useConfig();
  const cfgPart = useComponentConfig("input");
  const formItem = useFormItemControl({
    size: () => props.size,
    disabled: () => props.disabled,
    variant: () => props.variant ?? cfgPart()?.variant,
    status: () => props.status,
    id: () => props.id,
  });
  const semantic = resolveSemantic(cfgPart, () => props);
  const prefix = () => config().getPrefixCls("input", props.prefixCls);

  const [value, setValue] = useControlledState<string>({
    value: () => formItem.getValue<string>(props.value),
    isControlled: () => formItem.isControlled(props.value),
    defaultValue: untrack(() => props.defaultValue ?? ""),
  });

  const [focused, setFocused] = createSignal(false);
  const [syncTick, setSyncTick] = createSignal(0);
  let inputRef: HTMLInputElement | undefined;
  let composing = false;

  const mergedAllowClear = () => props.allowClear ?? cfgPart()?.allowClear;
  const clearCfg = () => {
    const ac = mergedAllowClear();
    return isObject(ac) ? ac : undefined;
  };
  const mergedChangeOnComposing = () => props.changeOnComposing ?? cfgPart()?.changeOnComposing;
  const mergedAutoComplete = () =>
    props.autoComplete ?? props.autocomplete ?? cfgPart()?.autoComplete ?? cfgPart()?.autocomplete;

  const isShowCount = () => Boolean(props.showCount || props.count?.show);
  const countMax = () => props.count?.max ?? props.maxLength;
  const getCount = (val: string) =>
    props.count?.strategy ? props.count.strategy(val) : val.length;
  const isOutOfCount = () => {
    const max = countMax();
    return max !== undefined && getCount(value() ?? "") > max;
  };

  // Keep wrapper mounted whenever hasFeedback is enabled so toggling feedback icon never unmounts <input> and loses focus
  const hasAffix = createMemo(
    () =>
      props.prefix !== undefined ||
      props.suffix !== undefined ||
      Boolean(mergedAllowClear()) ||
      isShowCount() ||
      formItem.hasFeedback()
  );

  // Resync DOM .value when controlled parent rejects or resets input
  createEffect(
    () => ({ v: value() ?? "", _sync: syncTick() }),
    ({ v }) => {
      if (inputRef && !composing && inputRef.value !== v) {
        inputRef.value = v;
      }
    }
  );

  const countText = createMemo(() => {
    const val = value() ?? "";
    const cnt = getCount(val);
    const max = countMax();
    if (typeof props.count?.show === "function") {
      return props.count.show({ value: val, count: cnt, maxLength: max });
    }
    if (isObject(props.showCount) && props.showCount.formatter) {
      return props.showCount.formatter({ value: val, count: cnt, maxLength: max });
    }
    return max !== undefined ? `${cnt} / ${max}` : `${cnt}`;
  });

  const resolvedClearIcon = () => {
    const ac = mergedAllowClear();
    if (props.clearIcon) return props.clearIcon;
    if (isObject(ac) && ac.clearIcon) return ac.clearIcon;
    return <CloseCircleFilled size={13} />;
  };

  const applyExceedFormatter = (raw: string) => {
    const max = props.count?.max;
    if (max !== undefined && props.count?.exceedFormatter && getCount(raw) > max) {
      return props.count.exceedFormatter(raw, { max });
    }
    return raw;
  };

  const handleInput = (e: InputEvent & { currentTarget: HTMLInputElement }) => {
    const raw = e.currentTarget.value;
    const next = composing ? raw : applyExceedFormatter(raw);
    if (next !== raw && inputRef) inputRef.value = next;
    setValue(next);
    if (!composing || mergedChangeOnComposing()) {
      formItem.emitChange(next);
    }
    props.onInput?.(e);
    props.onChange?.(e);
    if (!composing && formItem.isControlled(props.value)) {
      setSyncTick((n) => n + 1);
    }
  };

  const handleClear = (e: MouseEvent) => {
    e.stopPropagation();
    if (inputRef) inputRef.value = "";
    setValue("");
    formItem.emitChange("");
    props.onClear?.();
    if (inputRef) {
      const ev = new Event("input", { bubbles: true });
      Object.defineProperty(ev, "currentTarget", { value: inputRef });
      Object.defineProperty(ev, "target", { value: inputRef });
      props.onChange?.(ev as unknown as Event & { currentTarget: HTMLInputElement });
      inputRef.focus();
    }
  };

  const rest = omit(
    props,
    "id",
    "name",
    "type",
    "value",
    "defaultValue",
    "placeholder",
    "size",
    "variant",
    "status",
    "disabled",
    "readOnly",
    "maxLength",
    "allowClear",
    "clearIcon",
    "showCount",
    "count",
    "prefix",
    "suffix",
    "addonBefore",
    "addonAfter",
    "autoComplete",
    "autocomplete",
    "changeOnComposing",
    "inputMode",
    "autoFocus",
    "tabindex",
    "aria-label",
    "aria-haspopup",
    "aria-controls",
    "aria-activedescendant",
    "prefixCls",
    "rootClass",
    "onChange",
    "onInput",
    "onPressEnter",
    "onClear",
    "onFocus",
    "onBlur",
    "onKeyDown",
    "onKeyUp",
    "onCompositionStart",
    "onCompositionEnd",
    "class",
    "style",
    "classes",
    "styles",
    "ref"
  );

  const variantCls = () => `${prefix()}-variant-${formItem.variant()}`;
  const statusCls = () => formItem.status() && `${prefix()}-status-${formItem.status()}`;
  const sizeCls = () => `${prefix()}-${normalizeSize(formItem.size())}`;

  const handleCompositionStart = (e: CompositionEvent & { currentTarget: HTMLInputElement }) => {
    composing = true;
    props.onCompositionStart?.(e);
  };

  const handleCompositionEnd = (e: CompositionEvent & { currentTarget: HTMLInputElement }) => {
    composing = false;
    const next = applyExceedFormatter(e.currentTarget.value);
    if (inputRef && inputRef.value !== next) inputRef.value = next;
    setValue(next);
    formItem.emitChange(next);
    props.onCompositionEnd?.(e);
    props.onChange?.(e as unknown as Event & { currentTarget: HTMLInputElement });
    if (formItem.isControlled(props.value)) {
      setSyncTick((n) => n + 1);
    }
  };

  const renderInput = () => (
    <Show
      when={hasAffix()}
      fallback={
        <input
          {...(rest as JSX.InputHTMLAttributes<HTMLInputElement>)}
          id={formItem.id()}
          name={props.name}
          type={props.type ?? "text"}
          value={value() ?? ""}
          placeholder={props.placeholder}
          disabled={formItem.disabled()}
          readonly={props.readOnly}
          maxlength={props.maxLength}
          autocomplete={mergedAutoComplete()}
          inputmode={props.inputMode}
          autofocus={props.autoFocus}
          tabindex={props.tabindex}
          aria-label={props["aria-label"]}
          aria-haspopup={props["aria-haspopup"]}
          aria-controls={props["aria-controls"]}
          aria-activedescendant={props["aria-activedescendant"]}
          aria-invalid={formItem.ariaInvalid()}
          aria-describedby={formItem.ariaDescribedBy()}
          ref={(el) => {
            inputRef = el;
            props.ref?.(el);
          }}
          class={semantic.cls(
            "root",
            semantic.cls("input"),
            prefix(),
            sizeCls(),
            variantCls(),
            statusCls(),
            formItem.disabled() && `${prefix()}-disabled`,
            config().direction === "rtl" && `${prefix()}-rtl`
          )}
          style={semantic.sty("root", semantic.sty("input"))}
          onCompositionStart={handleCompositionStart}
          onCompositionEnd={handleCompositionEnd}
          onInput={handleInput}
          onFocus={(e) => {
            setFocused(true);
            props.onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            formItem.emitBlur();
            props.onBlur?.(e);
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.isComposing) {
              props.onPressEnter?.(e);
            }
            props.onKeyDown?.(e);
          }}
          onKeyUp={(e) => props.onKeyUp?.(e)}
        />
      }
    >
      <span
        class={semantic.cls(
          "root",
          `${prefix()}-affix-wrapper`,
          sizeCls(),
          variantCls(),
          statusCls(),
          focused() && `${prefix()}-affix-wrapper-focused`,
          isOutOfCount() && `${prefix()}-out-of-range`,
          formItem.disabled() && `${prefix()}-affix-wrapper-disabled`,
          config().direction === "rtl" && `${prefix()}-rtl`
        )}
        style={semantic.sty("root")}
        onClick={(e) => {
          if (e.target === e.currentTarget) inputRef?.focus();
        }}
      >
        <Show when={props.prefix !== undefined}>
          <span class={semantic.cls("prefix", `${prefix()}-prefix`)} style={semantic.sty("prefix")}>
            {props.prefix}
          </span>
        </Show>

        <input
          {...(rest as JSX.InputHTMLAttributes<HTMLInputElement>)}
          id={formItem.id()}
          name={props.name}
          type={props.type ?? "text"}
          value={value() ?? ""}
          placeholder={props.placeholder}
          disabled={formItem.disabled()}
          readonly={props.readOnly}
          maxlength={props.maxLength}
          autocomplete={mergedAutoComplete()}
          inputmode={props.inputMode}
          autofocus={props.autoFocus}
          tabindex={props.tabindex}
          aria-label={props["aria-label"]}
          aria-haspopup={props["aria-haspopup"]}
          aria-controls={props["aria-controls"]}
          aria-activedescendant={props["aria-activedescendant"]}
          aria-invalid={formItem.ariaInvalid()}
          aria-describedby={formItem.ariaDescribedBy()}
          ref={(el) => {
            inputRef = el;
            props.ref?.(el);
          }}
          class={semantic.cls("input", `${prefix()}-inner`)}
          style={semantic.sty("input")}
          onCompositionStart={handleCompositionStart}
          onCompositionEnd={handleCompositionEnd}
          onInput={handleInput}
          onFocus={(e) => {
            setFocused(true);
            props.onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            formItem.emitBlur();
            props.onBlur?.(e);
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.isComposing) {
              props.onPressEnter?.(e);
            }
            props.onKeyDown?.(e);
          }}
          onKeyUp={(e) => props.onKeyUp?.(e)}
        />

        <Show
          when={
            Boolean(mergedAllowClear()) ||
            isShowCount() ||
            props.suffix !== undefined ||
            (formItem.hasFeedback() && formItem.feedbackIcon())
          }
        >
          <span class={semantic.cls("suffix", `${prefix()}-suffix`)} style={semantic.sty("suffix")}>
            <Show
              when={
                Boolean(mergedAllowClear()) &&
                !clearCfg()?.disabled &&
                Boolean(value()) &&
                !formItem.disabled() &&
                !props.readOnly
              }
            >
              <button
                type="button"
                tabindex={clearCfg()?.tabIndex}
                class={semantic.cls("clear", `${prefix()}-clear-icon`)}
                style={semantic.sty("clear")}
                aria-label={
                  clearCfg()?.label ??
                  (config().locale?.locale?.startsWith("zh") ? "清空" : "Clear")
                }
                onMouseDown={(e) => e.preventDefault()}
                onClick={handleClear}
              >
                {resolvedClearIcon()}
              </button>
            </Show>
            <Show when={isShowCount()}>
              <span
                class={semantic.cls("count", `${prefix()}-show-count-suffix`)}
                style={semantic.sty("count")}
              >
                {countText()}
              </span>
            </Show>
            {props.suffix}
            <Show when={formItem.hasFeedback() && formItem.feedbackIcon()}>
              {formItem.feedbackIcon()}
            </Show>
          </span>
        </Show>
      </span>
    </Show>
  );

  return (
    <Show
      when={props.addonBefore !== undefined || props.addonAfter !== undefined}
      fallback={renderInput()}
    >
      <span
        class={semantic.cls(
          "root",
          `${prefix()}-group-wrapper`,
          `${prefix()}-group-wrapper-${normalizeSize(formItem.size())}`,
          `${prefix()}-group-wrapper-${formItem.variant()}`,
          formItem.status() && `${prefix()}-group-wrapper-status-${formItem.status()}`,
          formItem.disabled() && `${prefix()}-group-wrapper-disabled`,
          config().direction === "rtl" && `${prefix()}-group-wrapper-rtl`
        )}
      >
        <Show when={props.addonBefore !== undefined}>
          <span class={`${prefix()}-addon`}>
            <NoFormStyle override status>
              {props.addonBefore}
            </NoFormStyle>
          </span>
        </Show>
        {renderInput()}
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
