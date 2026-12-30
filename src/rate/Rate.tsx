import { createMemo, createSignal, For, Show, untrack } from "solid-js";
import { clamp, isObject, isString, resolveSemantic } from "_utils/index";
import { StarFilled } from "_icon";
import { useComponentConfig, useConfig } from "_hooks/useConfig";
import { useControlledState } from "_hooks/useControlledState";
import { useFormItemControl } from "../form/useFormItem";
import { normalizeSize } from "../config-provider/context";
import { Tooltip } from "../tooltip";
import type { RateProps } from "./types";
import "./style/index.less";

export function Rate(props: RateProps) {
  const config = useConfig();
  const cfgPart = useComponentConfig("rate");
  const formItem = useFormItemControl({
    size: () => props.size,
    disabled: () => props.disabled,
    id: () => props.id,
  });
  const semantic = resolveSemantic(cfgPart, () => props);
  const prefix = () => config().getPrefixCls("rate", props.prefixCls);

  const count = () => props.count ?? 5;
  const starIndices = createMemo(() => Array.from({ length: count() }, (_, i) => i));
  const allowClear = () => props.allowClear !== false;

  const [value, setValue] = useControlledState<number>({
    value: () => formItem.getValue<number>(props.value),
    isControlled: () => formItem.isControlled(props.value),
    defaultValue: untrack(() => props.defaultValue ?? 0),
    onChange: (next) => props.onChange?.(next),
  });

  const [hoverVal, setHoverVal] = createSignal<number | undefined>(undefined);
  const [cleanedValue, setCleanedValue] = createSignal<number | null>(null);
  const [focused, setFocused] = createSignal(false);
  let lastHovered: number | undefined = undefined;

  const displayVal = () => (hoverVal() !== undefined ? hoverVal()! : (value() ?? 0));

  const renderChar = (index: number) => {
    const ch = props.character;
    if (typeof ch === "function") {
      return ch({
        index,
        value: value(),
        disabled: formItem.disabled(),
        allowHalf: props.allowHalf,
      });
    }
    if (ch !== undefined) return ch;
    return <StarFilled />;
  };

  const resolveStarValue = (idx: number, e: MouseEvent, el: HTMLElement): number => {
    const starNum = idx + 1;
    if (!props.allowHalf || (e.clientX === 0 && e.clientY === 0)) return starNum;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0) return starNum;
    const isRtl = config().direction === "rtl";
    const isFirstHalf = isRtl
      ? rect.right - e.clientX < rect.width / 2
      : e.clientX - rect.left < rect.width / 2;
    return isFirstHalf ? idx + 0.5 : starNum;
  };

  const emitHover = (v: number) => {
    if (lastHovered !== v) {
      lastHovered = v;
      props.onHoverChange?.(v);
    }
  };

  const commitValue = (next: number) => {
    if (formItem.disabled()) return;
    const cur = value() ?? 0;
    if (allowClear() && Math.abs(next - cur) < 0.001) {
      setHoverVal(0);
      setCleanedValue(next);
      setValue(0);
      formItem.emitChange(0);
      emitHover(0);
    } else {
      setCleanedValue(null);
      setHoverVal(next);
      setValue(next);
      formItem.emitChange(next);
    }
  };

  const renderStarBody = (idx: number) => (
    <span class={`${prefix()}-star-body`}>
      <span class={`${prefix()}-star-first`} aria-hidden="true">
        {renderChar(idx)}
      </span>
      <span class={`${prefix()}-star-second`} aria-hidden="true">
        {renderChar(idx)}
      </span>
    </span>
  );

  return (
    <ul
      ref={(el) => {
        props.ref?.({
          focus: () => el.focus(),
          blur: () => el.blur(),
        });
      }}
      id={formItem.id()}
      role="radiogroup"
      tabindex={formItem.disabled() ? -1 : (props.tabIndex ?? 0)}
      aria-disabled={formItem.disabled() ? "true" : undefined}
      aria-invalid={formItem.ariaInvalid()}
      aria-describedby={formItem.ariaDescribedBy()}
      autofocus={props.autoFocus}
      class={semantic.cls(
        "root",
        prefix(),
        `${prefix()}-${normalizeSize(formItem.size())}`,
        formItem.disabled() && `${prefix()}-disabled`,
        config().direction === "rtl" && `${prefix()}-rtl`
      )}
      style={semantic.sty("root")}
      onFocus={(e) => {
        setFocused(true);
        (props.onFocus as ((ev: FocusEvent) => void) | undefined)?.(e);
      }}
      onBlur={(e) => {
        setFocused(false);
        formItem.emitBlur();
        (props.onBlur as ((ev: FocusEvent) => void) | undefined)?.(e);
      }}
      onMouseLeave={(e) => {
        if (!formItem.disabled()) {
          setHoverVal(undefined);
          setCleanedValue(null);
          emitHover(0);
        }
        (props.onMouseLeave as ((ev: MouseEvent) => void) | undefined)?.(e);
      }}
      onKeyDown={(e) => {
        (props.onKeyDown as ((ev: KeyboardEvent) => void) | undefined)?.(e);
        if (formItem.disabled() || props.keyboard === false || e.defaultPrevented) return;
        const step = props.allowHalf ? 0.5 : 1;
        const minVal = props.allowClear === false ? step : 0;
        const rtlMul = config().direction === "rtl" ? -1 : 1;
        const cur = value() ?? 0;
        let next: number | undefined;
        if (e.key === "ArrowRight") next = clamp(cur + step * rtlMul, minVal, count());
        else if (e.key === "ArrowLeft") next = clamp(cur - step * rtlMul, minVal, count());
        else if (e.key === "ArrowUp") next = Math.min(count(), cur + step);
        else if (e.key === "ArrowDown") next = Math.max(minVal, cur - step);
        else if (e.key === "Home") next = minVal;
        else if (e.key === "End") next = count();
        if (next !== undefined) {
          e.preventDefault();
          if (next !== cur) {
            setHoverVal(undefined);
            setValue(next);
            formItem.emitChange(next);
          }
        }
      }}
    >
      <For each={starIndices()}>
        {(idx) => {
          const starNum = idx + 1;
          const isFull = () => displayVal() >= starNum;
          const isHalf = () =>
            Boolean(props.allowHalf) && displayVal() >= idx + 0.5 && displayVal() < starNum;
          const isCurrentRadio = () => {
            const v = value() ?? 0;
            return v > idx && v <= starNum;
          };
          const tip = () => props.tooltips?.[idx];
          const tipLabel = () => {
            const t = tip();
            if (isString(t)) return t;
            if (isObject(t) && isString(t.title)) return t.title;
            return `${starNum}`;
          };

          return (
            <li
              role="radio"
              aria-checked={isCurrentRadio() ? "true" : "false"}
              aria-posinset={starNum}
              aria-setsize={count()}
              aria-label={tipLabel()}
              class={semantic.cls(
                "item",
                `${prefix()}-star`,
                isFull() && `${prefix()}-star-full`,
                isHalf() && `${prefix()}-star-half`,
                isHalf() && `${prefix()}-star-active`,
                focused() && isCurrentRadio() && `${prefix()}-star-focused`,
                !isFull() && !isHalf() && `${prefix()}-star-zero`
              )}
              style={semantic.sty("item")}
              onMouseMove={(e) => {
                if (formItem.disabled()) return;
                const v = resolveStarValue(idx, e, e.currentTarget);
                if (cleanedValue() !== null && v === cleanedValue()) return;
                if (cleanedValue() !== null) setCleanedValue(null);
                setHoverVal(v);
                emitHover(v);
              }}
              onClick={(e) => {
                if (formItem.disabled()) return;
                commitValue(resolveStarValue(idx, e, e.currentTarget));
              }}
            >
              <Show when={tip()} fallback={renderStarBody(idx)}>
                {(t) => (
                  <Show
                    when={isObject(t())}
                    fallback={<Tooltip title={t() as string}>{renderStarBody(idx)}</Tooltip>}
                  >
                    <Tooltip {...(t() as object)}>{renderStarBody(idx)}</Tooltip>
                  </Show>
                )}
              </Show>
            </li>
          );
        }}
      </For>
    </ul>
  );
}

export default Rate;
