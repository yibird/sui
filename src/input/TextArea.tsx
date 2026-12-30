import { createEffect, createMemo, createSignal, Show, untrack } from "solid-js";
import { cx, getTextareaMetrics, isObject, resolveSemantic } from "_utils/index";
import { CloseCircleFilled } from "_icon";
import { useComponentConfig, useConfig } from "_hooks/useConfig";
import { useControlledState } from "_hooks/useControlledState";
import { useFormItemControl } from "../form/useFormItem";
import { normalizeSize } from "../config-provider/context";
import type { TextAreaProps } from "./types";

export function TextArea(props: TextAreaProps) {
  const config = useConfig();
  const cfgPart = useComponentConfig("textArea");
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

  const [syncTick, setSyncTick] = createSignal(0);
  let ref: HTMLTextAreaElement | undefined;
  let composing = false;

  createEffect(
    () => ({ v: value() ?? "", _sync: syncTick() }),
    ({ v }) => {
      if (ref && !composing && ref.value !== v) ref.value = v;
    }
  );

  createEffect(
    () => ({ val: value(), auto: props.autoSize, sz: normalizeSize(formItem.size()) }),
    ({ auto, sz }) => {
      if (!auto || !ref) return;
      ref.style.height = "auto";
      const { lineHeight, padY, borderY, isBorderBox, hasComputedStyle } = getTextareaMetrics(
        ref,
        sz
      );
      const extra = hasComputedStyle ? (isBorderBox ? padY + borderY : 0) : 10;
      const minH =
        isObject(auto) && auto.minRows
          ? auto.minRows * lineHeight + extra
          : hasComputedStyle
            ? lineHeight + extra
            : 32;
      const maxH = isObject(auto) && auto.maxRows ? auto.maxRows * lineHeight + extra : Infinity;
      const contentH = ref.scrollHeight + (isBorderBox ? borderY : 0);
      ref.style.height = `${Math.max(minH, Math.min(contentH, maxH))}px`;
    }
  );

  const mergedAllowClear = () => props.allowClear ?? cfgPart()?.allowClear;
  const allowClearCfg = () => {
    const ac = mergedAllowClear();
    return isObject(ac)
      ? (ac as {
          clearIcon?: unknown;
          disabled?: boolean;
          tabIndex?: number;
          label?: string;
        })
      : undefined;
  };
  const allowClearEnabled = () => {
    if (allowClearCfg()?.disabled) return false;
    return Boolean(mergedAllowClear());
  };
  const isShowCount = () => Boolean(props.showCount || props.count?.show);
  const countMax = () => props.count?.max ?? props.maxLength;
  const getCount = (val: string) =>
    props.count?.strategy ? props.count.strategy(val) : val.length;
  const isOutOfCount = () => {
    const max = countMax();
    return max !== undefined && getCount(value() ?? "") > max;
  };
  const applyExceedFormatter = (raw: string) => {
    const max = props.count?.max;
    if (max !== undefined && props.count?.exceedFormatter && getCount(raw) > max) {
      return props.count.exceedFormatter(raw, { max });
    }
    return raw;
  };
  const resolvedClearIcon = () => {
    const ac = mergedAllowClear();
    if (props.clearIcon) return props.clearIcon;
    if (isObject(ac) && ac.clearIcon) return ac.clearIcon;
    return <CloseCircleFilled size={13} />;
  };

  const countText = createMemo(() => {
    const v = value() ?? "";
    const cnt = getCount(v);
    const max = countMax();
    if (typeof props.count?.show === "function") {
      return props.count.show({ value: v, count: cnt, maxLength: max });
    }
    if (isObject(props.showCount) && props.showCount.formatter) {
      return props.showCount.formatter({ value: v, count: cnt, maxLength: max });
    }
    return max !== undefined ? `${cnt} / ${max}` : `${cnt}`;
  });

  return (
    <div
      class={semantic.cls(
        "root",
        `${prefix()}-textarea-wrapper`,
        allowClearEnabled() && `${prefix()}-textarea-allow-clear`,
        formItem.hasFeedback() && `${prefix()}-textarea-has-feedback`,
        isOutOfCount() && `${prefix()}-out-of-range`,
        config().direction === "rtl" && `${prefix()}-rtl`
      )}
      style={semantic.sty("root")}
    >
      <textarea
        ref={(el) => {
          ref = el;
          props.ref?.(el);
        }}
        id={formItem.id()}
        name={props.name}
        rows={props.rows ?? (props.autoSize ? 1 : 3)}
        tabindex={props.tabIndex}
        autofocus={props.autoFocus}
        value={value() ?? ""}
        placeholder={props.placeholder}
        disabled={formItem.disabled()}
        readonly={props.readOnly}
        maxlength={props.maxLength}
        aria-invalid={formItem.ariaInvalid()}
        aria-describedby={formItem.ariaDescribedBy()}
        class={cx(
          semantic.cls("textarea"),
          prefix(),
          `${prefix()}-${normalizeSize(formItem.size())}`,
          `${prefix()}-variant-${formItem.variant()}`,
          formItem.status() && `${prefix()}-status-${formItem.status()}`,
          formItem.disabled() && `${prefix()}-disabled`
        )}
        style={semantic.sty("textarea")}
        onCompositionStart={() => {
          composing = true;
        }}
        onCompositionEnd={(e) => {
          composing = false;
          const next = applyExceedFormatter(e.currentTarget.value);
          if (ref && ref.value !== next) ref.value = next;
          setValue(next);
          formItem.emitChange(next);
          props.onChange?.(e as unknown as Event & { currentTarget: HTMLTextAreaElement });
          if (formItem.isControlled(props.value)) setSyncTick((n) => n + 1);
        }}
        onInput={(e) => {
          const raw = e.currentTarget.value;
          const next = composing ? raw : applyExceedFormatter(raw);
          if (next !== raw && ref) ref.value = next;
          setValue(next);
          if (!composing) formItem.emitChange(next);
          props.onInput?.(e);
          props.onChange?.(e);
          if (!composing && formItem.isControlled(props.value)) {
            setSyncTick((n) => n + 1);
          }
        }}
        onFocus={(e) => props.onFocus?.(e)}
        onBlur={(e) => {
          formItem.emitBlur();
          props.onBlur?.(e);
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter" && !e.shiftKey && !e.isComposing && e.keyCode !== 229) {
            props.onPressEnter?.(e);
          }
          props.onKeyDown?.(e);
        }}
      />
      <Show
        when={allowClearEnabled() && Boolean(value()) && !formItem.disabled() && !props.readOnly}
      >
        <button
          type="button"
          tabindex={allowClearCfg()?.tabIndex ?? 0}
          class={semantic.cls("clear", `${prefix()}-clear-icon`)}
          style={semantic.sty("clear")}
          aria-label={
            allowClearCfg()?.label ?? (config().locale?.locale?.startsWith("zh") ? "清空" : "Clear")
          }
          onMouseDown={(e) => e.preventDefault()}
          onClick={(e) => {
            e.stopPropagation();
            if (ref) ref.value = "";
            setValue("");
            formItem.emitChange("");
            props.onClear?.();
            if (ref) {
              const ev = new Event("input", { bubbles: true });
              Object.defineProperty(ev, "currentTarget", { value: ref });
              Object.defineProperty(ev, "target", { value: ref });
              props.onChange?.(ev as unknown as Event & { currentTarget: HTMLTextAreaElement });
              ref.focus();
            }
          }}
        >
          {resolvedClearIcon()}
        </button>
      </Show>
      <Show when={formItem.hasFeedback() && formItem.feedbackIcon()}>
        <span class={`${prefix()}-textarea-feedback-icon`}>{formItem.feedbackIcon()}</span>
      </Show>
      <Show when={isShowCount()}>
        <span
          class={semantic.cls("count", `${prefix()}-textarea-count`)}
          style={semantic.sty("count")}
        >
          {countText()}
        </span>
      </Show>
    </div>
  );
}
