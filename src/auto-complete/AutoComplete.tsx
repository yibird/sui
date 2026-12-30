import {
  createEffect,
  createMemo,
  createSignal,
  createUniqueId,
  onSettled,
  Show,
  untrack,
} from "solid-js";
import {
  cx,
  isNumber,
  isObject,
  isString,
  markOverlayEscapeHandled,
  mergeStyle,
  resolveSemantic,
} from "_utils/index";
import { useComponentConfig, useConfig } from "_hooks/useConfig";
import { useControlledState } from "_hooks/useControlledState";
import { NoFormStyle } from "../form/context";
import { useFormItemControl } from "../form/useFormItem";
import { normalizeSize } from "../config-provider/context";
import { Popup } from "../_internal/Popup";
import { VirtualList, type VirtualListRef } from "../_internal/virtual-list";
import { Input } from "../input";
import type { AutoCompleteOption as AutoCompleteOptionType, AutoCompleteProps } from "./types";
import "./style/index.less";

export type AutoCompleteOption = AutoCompleteOptionType;
export function AutoCompleteOption(_props: AutoCompleteOptionType) {
  return null;
}
export const AutoCompleteOptionComponent = AutoCompleteOption;

function AutoCompleteBase(props: AutoCompleteProps) {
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
  const prefix = () => config().getPrefixCls("auto-complete", props.prefixCls);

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

  const [activeIdx, setActiveIdx] = createSignal(
    untrack(() => (props.defaultActiveFirstOption === false ? -1 : 0))
  );
  const [prefixOffset, setPrefixOffset] = createSignal(0);
  const baseId = createUniqueId();
  const listboxId = `${baseId}-listbox`;
  const optionId = (i: number) => `${baseId}-opt-${i}`;
  const [inputEl, setInputEl] = createSignal<HTMLInputElement | undefined>(undefined);
  let contentEl: HTMLDivElement | undefined;
  let listRef: VirtualListRef | undefined;

  onSettled(() => () => {
    setInputEl(undefined);
    contentEl = undefined;
    listRef = undefined;
  });

  const inputPrefix = () => config().getPrefixCls("input");
  const hasPlaceholderOverlay = () =>
    !props.children && props.placeholder !== undefined && !(value() ?? "");

  createEffect(
    () => ({
      hasPrefix: props.prefix !== undefined,
      showPh: hasPlaceholderOverlay(),
      inputCls: inputPrefix(),
    }),
    ({ hasPrefix, showPh, inputCls }) => {
      if (!hasPrefix || !showPh || !contentEl) {
        setPrefixOffset(0);
        return;
      }
      const pEl = contentEl.querySelector<HTMLElement>(`.${inputCls}-prefix`);
      if (pEl) {
        const cs = typeof getComputedStyle === "function" ? getComputedStyle(pEl) : null;
        const marginEnd = cs ? parseFloat(cs.marginInlineEnd || cs.marginRight) || 0 : 4;
        setPrefixOffset(pEl.offsetWidth + marginEnd + 11);
      } else {
        setPrefixOffset(0);
      }
    }
  );

  // Sync ARIA validation attrs on the inner <input> because NoFormStyle clears context
  // and InputBase overwrites spread aria-invalid/aria-describedby props from context.
  createEffect(
    () => ({
      el: inputEl(),
      invalid: formItem.ariaInvalid(),
      descBy: formItem.ariaDescribedBy(),
    }),
    ({ el, invalid, descBy }) => {
      if (!el) return;
      if (invalid !== undefined) el.setAttribute("aria-invalid", invalid);
      else el.removeAttribute("aria-invalid");
      if (descBy !== undefined) el.setAttribute("aria-describedby", descBy);
      else el.removeAttribute("aria-describedby");
    }
  );

  const resolvedAllowClear = () => {
    const raw = props.allowClear ?? cfgPart()?.allowClear;
    if (!raw) return false;
    if (isObject(raw)) {
      return props.clearIcon ? { ...raw, clearIcon: props.clearIcon } : raw;
    }
    return props.clearIcon ? { clearIcon: props.clearIcon } : true;
  };

  const resolvedFilterOption = () => {
    if (isObject(props.showSearch) && props.showSearch.filterOption !== undefined) {
      return props.showSearch.filterOption;
    }
    return props.filterOption;
  };

  const resolvedOnSearch = (next: string) => {
    props.onSearch?.(next);
    if (isObject(props.showSearch)) {
      props.showSearch.onSearch?.(next);
    }
  };

  const filtered = createMemo<AutoCompleteOption[]>(() => {
    const list = props.options ?? [];
    const rawQ = value() ?? "";
    const fo = resolvedFilterOption();
    if (!rawQ.trim() || fo === false) return list;
    const ql = rawQ.toLowerCase();
    return list.filter((opt) => {
      if (typeof fo === "function") return fo(rawQ, opt);
      return (
        opt.value.toLowerCase().includes(ql) ||
        (isString(opt.label) && opt.label.toLowerCase().includes(ql))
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

  const matchWidth = () => {
    const mw =
      props.popupMatchSelectWidth ??
      props.dropdownMatchSelectWidth ??
      config().popupMatchSelectWidth ??
      true;
    if (mw === false) return false;
    if (isNumber(mw)) return mw;
    return true;
  };

  const resolvedEmptyContent = createMemo(() => {
    if (props.notFoundContent !== undefined) return props.notFoundContent;
    if (!open() || formItem.disabled() || filtered().length > 0) return undefined;
    return config().renderEmpty?.("AutoComplete");
  });

  const hasEmptyContent = () => {
    const content = resolvedEmptyContent();
    return content !== undefined && content !== null && content !== false;
  };

  const isPopupOpen = () =>
    open() && !formItem.disabled() && (filtered().length > 0 || hasEmptyContent());

  const renderPopupMenu = () => {
    const listNode = (
      <Show when={filtered().length > 0} fallback={resolvedEmptyContent()}>
        <VirtualList<AutoCompleteOption>
          ref={(api) => {
            listRef = api;
          }}
          id={listboxId}
          role="listbox"
          class={semantic.cls("popup.list", `${prefix()}-list`)}
          style={semantic.sty("popup.list")}
          items={filtered()}
          itemKey={(opt) => opt.value}
          itemHeight={32}
          maxHeight={256}
          virtual={(props.virtual ?? config().virtual) !== false}
          threshold={80}
          overscan={4}
          onScroll={(e) => props.onPopupScroll?.(e)}
        >
          {(opt, idx, itemRef) => (
            <div
              ref={itemRef}
              id={optionId(idx())}
              role="option"
              aria-selected={
                idx() === activeIdx() || opt().value === (value() ?? "") ? "true" : "false"
              }
              aria-disabled={opt().disabled ? "true" : undefined}
              class={semantic.cls(
                "popup.listItem",
                `${prefix()}-item`,
                opt().value === (value() ?? "") && `${prefix()}-item-selected`,
                idx() === activeIdx() && `${prefix()}-item-active`,
                Boolean(opt().disabled) && `${prefix()}-item-disabled`
              )}
              style={semantic.sty("popup.listItem")}
              onMouseEnter={() => {
                if (!opt().disabled) setActiveIdx(idx());
              }}
              onMouseDown={(e) => {
                e.preventDefault();
                selectOption(opt());
              }}
            >
              {props.optionRender
                ? props.optionRender(opt(), { index: idx() })
                : props.labelRender
                  ? props.labelRender({ label: opt().label, value: opt().value })
                  : (opt().label ?? opt().value)}
            </div>
          )}
        </VirtualList>
      </Show>
    );
    const pr = props.popupRender ?? props.dropdownRender;
    return pr ? pr(listNode) : listNode;
  };

  const handleInputKeyDown = (e: KeyboardEvent) => {
    props.onInputKeyDown?.(e);
    props.onKeyDown?.(e);
    const list = filtered();
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setOpen(true);
      const next = findEnabled(activeIdx() + 1, 1);
      if (next !== -1) {
        setActiveIdx(next);
        listRef?.scrollTo({ index: next, align: "auto" });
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
        listRef?.scrollTo({ index: next, align: "auto" });
        if (props.backfill && list[next]) {
          setValue(list[next].value);
          formItem.emitChange(list[next].value);
        }
      }
    } else if (e.key === "Enter" && !e.isComposing && e.keyCode !== 229 && open()) {
      const idx = Math.min(activeIdx(), list.length - 1);
      if (idx >= 0 && list[idx] && !list[idx].disabled) {
        e.preventDefault();
        selectOption(list[idx]);
      }
    } else if (e.key === "Escape" && open()) {
      e.preventDefault();
      e.stopPropagation();
      markOverlayEscapeHandled();
      setOpen(false);
    }
  };

  const mergedSuffix = () => {
    const base = props.suffix ?? props.suffixIcon;
    const fb = formItem.hasFeedback() ? formItem.feedbackIcon() : undefined;
    if (!fb) return base;
    if (base === undefined || base === null) return fb;
    return (
      <>
        {base}
        {fb}
      </>
    );
  };

  return (
    <Popup
      open={isPopupOpen()}
      onOpenChange={(next) => setOpen(next)}
      placement={props.placement ?? "bottomLeft"}
      trigger="focus"
      motion="slide"
      getPopupContainer={props.getPopupContainer}
      matchTriggerWidth={matchWidth()}
      block
      overlayClass={cx(
        semantic.cls("popup.root", `${prefix()}-dropdown`),
        props.popupClassName,
        props.dropdownClassName,
        config().direction === "rtl" && `${prefix()}-dropdown-rtl`
      )}
      overlayStyle={semantic.sty("popup.root", props.dropdownStyle)}
      overlay={renderPopupMenu}
    >
      <div
        class={semantic.cls(
          "root",
          prefix(),
          hasPlaceholderOverlay() && `${prefix()}-has-placeholder`,
          config().direction === "rtl" && `${prefix()}-rtl`
        )}
        style={semantic.sty("root")}
      >
        <div
          ref={(el) => {
            contentEl = el;
          }}
          class={semantic.cls("content", `${prefix()}-content`)}
          style={semantic.sty("content")}
        >
          <Show
            when={!props.children}
            fallback={
              <div
                style={{ width: "100%", display: "contents" }}
                onFocusIn={(e) => props.onFocus?.(e)}
                onFocusOut={(e) => {
                  if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
                    formItem.emitBlur();
                    props.onBlur?.(e);
                  }
                }}
                onInput={(e) => {
                  const target = e.target as HTMLInputElement | HTMLTextAreaElement | null;
                  if (target && "value" in target) {
                    const next = target.value;
                    setValue(next);
                    formItem.emitChange(next);
                    resolvedOnSearch(next);
                    setActiveIdx(props.defaultActiveFirstOption === false ? -1 : 0);
                    if (!open()) setOpen(true);
                  }
                }}
                onKeyDown={handleInputKeyDown}
                onKeyUp={(e) => props.onKeyUp?.(e)}
              >
                <NoFormStyle override status>
                  {props.children}
                </NoFormStyle>
              </div>
            }
          >
            <NoFormStyle override status>
              <Input
                ref={(el) => {
                  setInputEl(el);
                  props.ref?.({
                    focus: () => el.focus(),
                    blur: () => el.blur(),
                  });
                }}
                id={formItem.id()}
                role="combobox"
                aria-autocomplete="list"
                aria-haspopup="listbox"
                aria-controls={isPopupOpen() ? listboxId : undefined}
                aria-activedescendant={
                  isPopupOpen() && activeIdx() >= 0 && filtered()[activeIdx()]
                    ? optionId(activeIdx())
                    : undefined
                }
                aria-expanded={open() && !formItem.disabled() ? "true" : "false"}
                value={value() ?? ""}
                placeholder={props.placeholder}
                size={normalizeSize(formItem.size())}
                variant={formItem.variant()}
                status={formItem.status()}
                disabled={formItem.disabled()}
                allowClear={resolvedAllowClear()}
                prefix={props.prefix}
                suffix={mergedSuffix()}
                tabindex={props.tabIndex}
                autoFocus={props.autoFocus}
                classes={{
                  input: semantic.cls("input"),
                  prefix: semantic.cls("prefix"),
                  clear: semantic.cls("clear"),
                }}
                styles={{
                  input: semantic.sty("input"),
                  prefix: semantic.sty("prefix"),
                  clear: semantic.sty("clear"),
                }}
                onFocus={(e) => props.onFocus?.(e)}
                onBlur={(e) => {
                  formItem.emitBlur();
                  props.onBlur?.(e);
                }}
                onInput={(e) => {
                  const next = e.currentTarget.value;
                  setValue(next);
                  formItem.emitChange(next);
                  resolvedOnSearch(next);
                  setActiveIdx(props.defaultActiveFirstOption === false ? -1 : 0);
                  if (!open()) setOpen(true);
                }}
                onClear={() => {
                  setValue("");
                  formItem.emitChange("");
                  resolvedOnSearch("");
                  props.onClear?.();
                }}
                onKeyUp={(e) => props.onKeyUp?.(e)}
                onKeyDown={handleInputKeyDown}
              />
            </NoFormStyle>
          </Show>
          <Show when={hasPlaceholderOverlay()}>
            <span
              aria-hidden="true"
              class={semantic.cls("placeholder", `${prefix()}-placeholder`)}
              style={mergeStyle(
                prefixOffset() > 0 ? { "inset-inline-start": `${prefixOffset()}px` } : undefined,
                semantic.sty("placeholder")
              )}
            >
              {props.placeholder}
            </span>
          </Show>
        </div>
      </div>
    </Popup>
  );
}

export const AutoComplete = Object.assign(AutoCompleteBase, {
  Option: AutoCompleteOptionComponent,
});
export default AutoComplete;
