import { createSignal, For, Show, untrack } from "solid-js";
import type { JSX } from "@solidjs/web";
import { resolveSemantic, StarFilledIcon, type SemanticProps } from "_utils/index";
import { useComponentConfig, useConfig } from "_hooks/useConfig";
import { useControlledState } from "_hooks/useControlledState";
import { useFormItemControl } from "../form/useFormItem";
import { normalizeSize, type SizeType } from "../config-provider/context";
import { Tooltip } from "../tooltip";
import "./style/index.less";

export type RateSlots = "root" | "item";

export interface RateCharacterInfo {
  index: number;
  value?: number;
  disabled?: boolean;
  allowHalf?: boolean;
}

export interface RateProps extends SemanticProps<RateSlots> {
  prefixCls?: string;
  id?: string;
  count?: number;
  value?: number;
  defaultValue?: number;
  allowHalf?: boolean;
  allowClear?: boolean;
  character?: JSX.Element | ((info: RateCharacterInfo) => JSX.Element);
  disabled?: boolean;
  tooltips?: string[];
  size?: SizeType;
  autoFocus?: boolean;
  onChange?: (value: number) => void;
  onHoverChange?: (value: number) => void;
}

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
  const allowClear = () => props.allowClear !== false;

  const [value, setValue] = useControlledState<number>({
    value: () => formItem.getValue<number>(props.value),
    isControlled: () => formItem.isControlled(props.value),
    defaultValue: untrack(() => props.defaultValue ?? 0),
    onChange: (next) => props.onChange?.(next),
  });

  const [hoverVal, setHoverVal] = createSignal<number | undefined>(undefined);
  const [cleanedValue, setCleanedValue] = createSignal<number | null>(null);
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
    return <StarFilledIcon />;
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

  return (
    <ul
      id={formItem.id()}
      role="radiogroup"
      tabindex={formItem.disabled() ? -1 : 0}
      aria-disabled={formItem.disabled() ? "true" : undefined}
      aria-invalid={formItem.ariaInvalid()}
      aria-describedby={formItem.ariaDescribedBy()}
      autofocus={props.autoFocus}
      class={semantic.cls(
        "root",
        prefix(),
        `${prefix()}-${normalizeSize(formItem.size())}`,
        formItem.disabled() && `${prefix()}-disabled`
      )}
      style={semantic.sty("root")}
      onBlur={() => formItem.emitBlur()}
      onMouseLeave={() => {
        if (formItem.disabled()) return;
        setHoverVal(undefined);
        setCleanedValue(null);
        emitHover(0);
      }}
      onKeyDown={(e) => {
        if (formItem.disabled()) return;
        const step = props.allowHalf ? 0.5 : 1;
        const rtlMul = config().direction === "rtl" ? -1 : 1;
        const cur = value() ?? 0;
        let next: number | undefined;
        if (e.key === "ArrowRight") next = Math.max(0, Math.min(count(), cur + step * rtlMul));
        else if (e.key === "ArrowLeft") next = Math.max(0, Math.min(count(), cur - step * rtlMul));
        else if (e.key === "ArrowUp") next = Math.min(count(), cur + step);
        else if (e.key === "ArrowDown") next = Math.max(0, cur - step);
        else if (e.key === "Home") next = 0;
        else if (e.key === "End") next = count();
        if (next !== undefined) {
          e.preventDefault();
          setHoverVal(undefined);
          setValue(next);
          formItem.emitChange(next);
        }
      }}
    >
      <For each={Array.from({ length: count() }, (_, i) => i)}>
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

          const starBody = (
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
            <li
              role="radio"
              aria-checked={isCurrentRadio() ? "true" : "false"}
              aria-label={tip() ?? `${starNum}`}
              class={semantic.cls(
                "item",
                `${prefix()}-star`,
                isFull() && `${prefix()}-star-full`,
                isHalf() && `${prefix()}-star-half`,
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
              <Show when={tip()} fallback={starBody}>
                <Tooltip title={tip()}>{starBody}</Tooltip>
              </Show>
            </li>
          );
        }}
      </For>
    </ul>
  );
}

export default Rate;
