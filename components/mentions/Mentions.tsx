import { createEffect, createMemo, createSignal, For, Show, untrack } from "solid-js";
import type { JSX } from "@solidjs/web";
import { CloseCircleFilled, resolveSemantic, type SemanticProps } from "_utils/index";
import { useComponentConfig, useConfig } from "_hooks/useConfig";
import { useControlledState } from "_hooks/useControlledState";
import { useFormItemControl, type InputStatus } from "../form/useFormItem";
import { normalizeSize, type SizeType, type VariantType } from "../config-provider/context";
import { Popup, type PopupPlacement } from "../_internal/Popup";
import { Empty } from "../empty";
import { Spin } from "../spin";
import "./style/index.less";

export type MentionsSlots = "root" | "textarea" | "popup";

export interface MentionsOptionProps {
  value: string;
  label?: JSX.Element;
  disabled?: boolean;
  class?: string;
}

export interface MentionsProps extends SemanticProps<MentionsSlots> {
  prefixCls?: string;
  id?: string;
  value?: string;
  defaultValue?: string;
  options?: MentionsOptionProps[];
  prefix?: string | string[];
  split?: string;
  placeholder?: string;
  rows?: number;
  autoSize?: boolean | { minRows?: number; maxRows?: number };
  placement?: PopupPlacement;
  allowClear?: boolean;
  loading?: boolean;
  notFoundContent?: JSX.Element;
  size?: SizeType;
  variant?: VariantType;
  status?: InputStatus;
  disabled?: boolean;
  readOnly?: boolean;
  filterOption?: false | ((input: string, option: MentionsOptionProps) => boolean);
  onChange?: (text: string) => void;
  onSelect?: (option: MentionsOptionProps, prefix: string) => void;
  onSearch?: (text: string, prefix: string) => void;
  onBlur?: (e: FocusEvent) => void;
  onFocus?: (e: FocusEvent) => void;
}

export function Mentions(props: MentionsProps) {
  const config = useConfig();
  const cfgPart = useComponentConfig("mentions");
  const formItem = useFormItemControl({
    size: () => props.size,
    disabled: () => props.disabled,
    variant: () => props.variant,
    status: () => props.status,
    id: () => props.id,
  });
  const semantic = resolveSemantic(cfgPart, () => props);
  const prefixCls = () => config().getPrefixCls("mentions", props.prefixCls);

  const [value, setValue] = useControlledState<string>({
    value: () => formItem.getValue<string>(props.value),
    defaultValue: untrack(() => props.defaultValue ?? ""),
    onChange: (next) => props.onChange?.(next),
  });

  const [measuring, setMeasuring] = createSignal(false);
  const [activePrefix, setActivePrefix] = createSignal("@");
  const [query, setQuery] = createSignal("");
  const [measureStart, setMeasureStart] = createSignal(-1);
  const [activeIdx, setActiveIdx] = createSignal(0);

  let textareaRef: HTMLTextAreaElement | undefined;
  const size = () => normalizeSize(formItem.size());

  createEffect(
    () => ({ val: value(), auto: props.autoSize, sz: size() }),
    ({ auto, sz }, prev) => {
      if (!textareaRef) return;
      if (!auto) {
        if (prev?.auto) textareaRef.style.height = "";
        return;
      }
      textareaRef.style.height = "auto";
      const cs = typeof getComputedStyle === "function" ? getComputedStyle(textareaRef) : null;
      const lineHeight = cs ? parseFloat(cs.lineHeight) || 22 : 22;
      const padV = cs ? (parseFloat(cs.paddingTop) || 0) + (parseFloat(cs.paddingBottom) || 0) : 8;
      const baseMinH = sz === "small" ? 22 : sz === "large" ? 38 : 30;
      const minH =
        typeof auto === "object" && auto.minRows ? auto.minRows * lineHeight + padV : baseMinH;
      const maxH =
        typeof auto === "object" && auto.maxRows ? auto.maxRows * lineHeight + padV : Infinity;
      textareaRef.style.height = `${Math.max(minH, Math.min(textareaRef.scrollHeight, maxH))}px`;
    }
  );

  const prefixes = createMemo(() => {
    const p = props.prefix ?? "@";
    return Array.isArray(p) ? p : [p];
  });

  const splitChar = () => props.split ?? " ";

  const filteredOptions = createMemo<MentionsOptionProps[]>(() => {
    const list = props.options ?? [];
    if (props.filterOption === false) return list;
    const q = query().toLowerCase();
    return list.filter((opt) => {
      if (props.filterOption) return props.filterOption(query(), opt);
      return (
        opt.value.toLowerCase().includes(q) ||
        (typeof opt.label === "string" && opt.label.toLowerCase().includes(q))
      );
    });
  });

  const checkTrigger = (text: string, cursor: number) => {
    const before = text.slice(0, cursor);
    const sp = splitChar();
    let foundIdx = -1;
    let foundPrefix = "";
    for (const p of prefixes()) {
      const idx = before.lastIndexOf(p);
      if (idx > foundIdx) {
        const prevChar = idx > 0 ? before[idx - 1] : " ";
        const isValidBoundary = idx === 0 || /\s/.test(prevChar) || (sp !== "" && prevChar === sp);
        const segment = before.slice(idx + p.length);
        const hasSplit = sp !== "" && segment.includes(sp);
        if (isValidBoundary && !hasSplit && !segment.includes("\n")) {
          foundIdx = idx;
          foundPrefix = p;
        }
      }
    }
    if (foundIdx !== -1) {
      const q = before.slice(foundIdx + foundPrefix.length);
      setMeasuring(true);
      setActivePrefix(foundPrefix);
      setMeasureStart(foundIdx);
      setQuery(q);
      setActiveIdx(0);
      props.onSearch?.(q, foundPrefix);
    } else {
      setMeasuring(false);
    }
  };

  const selectOption = (opt: MentionsOptionProps) => {
    if (opt.disabled) return;
    const cur = value() ?? "";
    const start = measureStart();
    const prefixStr = activePrefix();
    const cursor = textareaRef?.selectionStart ?? cur.length;
    if (start < 0 || cursor < start + prefixStr.length) {
      setMeasuring(false);
      return;
    }
    const before = cur.slice(0, start + prefixStr.length);
    const after = cur.slice(cursor);
    const inserted = `${opt.value}${splitChar()}`;
    const next = `${before}${inserted}${after}`;
    setValue(next);
    formItem.emitChange(next);
    setMeasuring(false);
    props.onSelect?.(opt, prefixStr);
    requestAnimationFrame(() => {
      if (textareaRef) {
        const pos = before.length + inserted.length;
        textareaRef.focus();
        textareaRef.setSelectionRange(pos, pos);
      }
    });
  };

  return (
    <Popup
      open={measuring() && !formItem.disabled()}
      onOpenChange={(next) => {
        if (!next) setMeasuring(false);
      }}
      placement={props.placement ?? "bottomLeft"}
      trigger={[]}
      block
      overlayClass={semantic.cls("popup", `${prefixCls()}-dropdown`)}
      overlayStyle={semantic.sty("popup")}
      overlay={() => (
        <Show
          when={!props.loading}
          fallback={
            <div style={{ padding: "12px", "text-align": "center" }}>
              <Spin size="small" />
            </div>
          }
        >
          <Show
            when={filteredOptions().length > 0}
            fallback={
              <div style={{ padding: "8px" }}>
                {props.notFoundContent ?? <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} />}
              </div>
            }
          >
            <div role="listbox">
              <For each={filteredOptions()}>
                {(opt, idx) => (
                  <div
                    role="option"
                    aria-selected={idx() === activeIdx() ? "true" : "false"}
                    aria-disabled={opt.disabled ? "true" : undefined}
                    class={{
                      [`${prefixCls()}-menu-item`]: true,
                      [`${prefixCls()}-menu-item-active`]: idx() === activeIdx(),
                      [`${prefixCls()}-menu-item-disabled`]: Boolean(opt.disabled),
                      [opt.class ?? ""]: Boolean(opt.class),
                    }}
                    onMouseEnter={() => {
                      if (!opt.disabled) setActiveIdx(idx());
                    }}
                    onMouseDown={(e) => {
                      e.preventDefault();
                      selectOption(opt);
                    }}
                  >
                    {opt.label ?? opt.value}
                  </div>
                )}
              </For>
            </div>
          </Show>
        </Show>
      )}
    >
      <div
        class={semantic.cls(
          "root",
          prefixCls(),
          `${prefixCls()}-${size()}`,
          `${prefixCls()}-variant-${formItem.variant()}`,
          formItem.status() && `${prefixCls()}-status-${formItem.status()}`,
          Boolean(props.allowClear) && `${prefixCls()}-allow-clear`,
          formItem.disabled() && `${prefixCls()}-disabled`
        )}
        style={semantic.sty("root")}
      >
        <textarea
          ref={(el) => {
            textareaRef = el;
          }}
          id={formItem.id()}
          rows={props.rows ?? 1}
          value={value() ?? ""}
          placeholder={props.placeholder}
          disabled={formItem.disabled()}
          readonly={props.readOnly}
          aria-invalid={formItem.ariaInvalid()}
          aria-describedby={formItem.ariaDescribedBy()}
          class={semantic.cls("textarea", `${prefixCls()}-textarea`)}
          style={semantic.sty("textarea")}
          onInput={(e) => {
            const next = e.currentTarget.value;
            setValue(next);
            formItem.emitChange(next);
            checkTrigger(next, e.currentTarget.selectionStart ?? next.length);
          }}
          onClick={(e) => {
            checkTrigger(
              e.currentTarget.value,
              e.currentTarget.selectionStart ?? e.currentTarget.value.length
            );
          }}
          onKeyUp={(e) => {
            if (
              e.key === "ArrowLeft" ||
              e.key === "ArrowRight" ||
              e.key === "Home" ||
              e.key === "End"
            ) {
              checkTrigger(
                e.currentTarget.value,
                e.currentTarget.selectionStart ?? e.currentTarget.value.length
              );
            }
          }}
          onKeyDown={(e) => {
            if (!measuring() || e.isComposing) return;
            const list = filteredOptions();
            if (e.key === "ArrowDown") {
              e.preventDefault();
              setActiveIdx((i) => (i + 1) % Math.max(1, list.length));
            } else if (e.key === "ArrowUp") {
              e.preventDefault();
              setActiveIdx((i) => (i - 1 + Math.max(1, list.length)) % Math.max(1, list.length));
            } else if (e.key === "Enter" && list[activeIdx()] && !list[activeIdx()].disabled) {
              e.preventDefault();
              selectOption(list[activeIdx()]);
            } else if (e.key === "Escape") {
              setMeasuring(false);
            }
          }}
          onFocus={(e) => props.onFocus?.(e)}
          onBlur={(e) => {
            formItem.emitBlur();
            props.onBlur?.(e);
            window.setTimeout(() => setMeasuring(false), 120);
          }}
        />
        <Show
          when={props.allowClear && Boolean(value()) && !formItem.disabled() && !props.readOnly}
        >
          <button
            type="button"
            class={`${prefixCls()}-clear`}
            aria-label="Clear"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => {
              setValue("");
              formItem.emitChange("");
              setMeasuring(false);
              textareaRef?.focus();
            }}
          >
            <CloseCircleFilled size={13} />
          </button>
        </Show>
      </div>
    </Popup>
  );
}

export default Mentions;
