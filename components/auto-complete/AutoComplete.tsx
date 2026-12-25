import { createMemo, createSignal, For, Show, untrack } from "solid-js";
import type { JSX } from "@solidjs/web";
import { resolveSemantic, type SemanticProps } from "_utils/index";
import { useComponentConfig, useConfig } from "_hooks/useConfig";
import { useControlledState } from "_hooks/useControlledState";
import { useFormItemControl, type InputStatus } from "../form/useFormItem";
import { normalizeSize, type SizeType, type VariantType } from "../config-provider/context";
import { Popup, type PopupPlacement } from "../_internal/Popup";
import { Input } from "../input";
import "./style/index.less";

export type AutoCompleteSlots = "root" | "input" | "popup";

export interface AutoCompleteOption {
  value: string;
  label?: JSX.Element;
  disabled?: boolean;
}

export interface AutoCompleteProps extends SemanticProps<AutoCompleteSlots> {
  id?: string;
  value?: string;
  defaultValue?: string;
  options?: AutoCompleteOption[];
  placeholder?: string;
  allowClear?: boolean | { clearIcon?: JSX.Element };
  backfill?: boolean;
  size?: SizeType;
  variant?: VariantType;
  status?: InputStatus;
  disabled?: boolean;
  filterOption?: boolean | ((inputValue: string, option: AutoCompleteOption) => boolean);
  notFoundContent?: JSX.Element;
  popupMatchSelectWidth?: boolean | number;
  placement?: PopupPlacement;
  open?: boolean;
  defaultOpen?: boolean;
  onSearch?: (value: string) => void;
  onSelect?: (value: string, option: AutoCompleteOption) => void;
  onChange?: (value: string) => void;
  onClear?: () => void;
  onOpenChange?: (open: boolean) => void;
}

export function AutoComplete(props: AutoCompleteProps) {
  const config = useConfig();
  const cfgPart = useComponentConfig("autoComplete");
  const formItem = useFormItemControl({
    size: () => props.size,
    disabled: () => props.disabled,
    variant: () => props.variant,
    status: () => props.status,
    id: () => props.id,
  });
  const semantic = resolveSemantic(cfgPart, () => props);
  const prefix = () => config().getPrefixCls("auto-complete");

  const [value, setValue] = useControlledState<string>({
    value: () => formItem.getValue<string>(props.value),
    isControlled: () => formItem.isControlled(props.value),
    defaultValue: untrack(() => props.defaultValue ?? ""),
    onChange: (next) => props.onChange?.(next),
  });

  const [open, setOpen] = useControlledState<boolean>({
    value: () => props.open,
    defaultValue: untrack(() => Boolean(props.defaultOpen)),
    onChange: (next) => props.onOpenChange?.(next),
  });

  const [activeIdx, setActiveIdx] = createSignal(0);

  const filtered = createMemo<AutoCompleteOption[]>(() => {
    const list = props.options ?? [];
    const rawQ = value() ?? "";
    if (!rawQ.trim() || props.filterOption === false) return list;
    const ql = rawQ.toLowerCase();
    return list.filter((opt) => {
      if (typeof props.filterOption === "function") return props.filterOption(rawQ, opt);
      return (
        opt.value.toLowerCase().includes(ql) ||
        (typeof opt.label === "string" && opt.label.toLowerCase().includes(ql))
      );
    });
  });

  const findEnabled = (start: number, step: 1 | -1) => {
    const list = filtered();
    if (list.length === 0) return -1;
    for (let i = 0; i < list.length; i++) {
      const idx = (start + i * step + list.length) % list.length;
      if (!list[idx].disabled) return idx;
    }
    return -1;
  };

  const selectOption = (opt: AutoCompleteOption) => {
    if (opt.disabled) return;
    setValue(opt.value);
    formItem.emitChange(opt.value);
    props.onSelect?.(opt.value, opt);
    setOpen(false);
  };

  return (
    <Popup
      open={
        open() &&
        !formItem.disabled() &&
        (filtered().length > 0 || props.notFoundContent !== undefined)
      }
      onOpenChange={(next) => setOpen(next)}
      placement={props.placement ?? "bottomLeft"}
      trigger="focus"
      motion="slide"
      matchTriggerWidth={
        props.popupMatchSelectWidth !== false
          ? typeof props.popupMatchSelectWidth === "number"
            ? props.popupMatchSelectWidth
            : true
          : false
      }
      block
      overlayClass={semantic.cls("popup", `${prefix()}-dropdown`)}
      overlayStyle={semantic.sty("popup")}
      overlay={() => (
        <Show when={filtered().length > 0} fallback={props.notFoundContent}>
          <div role="listbox">
            <For each={filtered()} keyed={(opt) => opt.value}>
              {(opt, idx) => (
                <div
                  role="option"
                  aria-selected={idx() === activeIdx() ? "true" : "false"}
                  class={{
                    [`${prefix()}-item`]: true,
                    [`${prefix()}-item-active`]: idx() === activeIdx(),
                    [`${prefix()}-item-disabled`]: Boolean(opt().disabled),
                  }}
                  onMouseEnter={() => {
                    if (!opt().disabled) setActiveIdx(idx());
                  }}
                  onMouseDown={(e) => {
                    e.preventDefault();
                    selectOption(opt());
                  }}
                >
                  {opt().label ?? opt().value}
                </div>
              )}
            </For>
          </div>
        </Show>
      )}
    >
      <div class={semantic.cls("root", prefix())} style={semantic.sty("root")}>
        <Input
          id={formItem.id()}
          value={value() ?? ""}
          placeholder={props.placeholder}
          size={normalizeSize(formItem.size())}
          variant={formItem.variant()}
          status={formItem.status()}
          disabled={formItem.disabled()}
          allowClear={props.allowClear}
          classes={{ input: semantic.cls("input") }}
          styles={{ input: semantic.sty("input") }}
          onInput={(e) => {
            const next = e.currentTarget.value;
            setValue(next);
            props.onSearch?.(next);
            setActiveIdx(0);
            if (!open()) setOpen(true);
          }}
          onClear={() => {
            setValue("");
            props.onSearch?.("");
            props.onClear?.();
          }}
          onKeyDown={(e) => {
            const list = filtered();
            if (e.key === "ArrowDown") {
              e.preventDefault();
              setOpen(true);
              const next = findEnabled(activeIdx() + 1, 1);
              if (next !== -1) {
                setActiveIdx(next);
                if (props.backfill && list[next]) {
                  setValue(list[next].value);
                  formItem.emitChange(list[next].value);
                }
              }
            } else if (e.key === "ArrowUp") {
              e.preventDefault();
              const next = findEnabled(activeIdx() - 1, -1);
              if (next !== -1) {
                setActiveIdx(next);
                if (props.backfill && list[next]) {
                  setValue(list[next].value);
                  formItem.emitChange(list[next].value);
                }
              }
            } else if (e.key === "Enter" && !e.isComposing && open()) {
              const idx = Math.min(activeIdx(), list.length - 1);
              if (list[idx] && !list[idx].disabled) {
                e.preventDefault();
                selectOption(list[idx]);
              }
            } else if (e.key === "Escape") {
              setOpen(false);
            }
          }}
        />
      </div>
    </Popup>
  );
}

export default AutoComplete;
