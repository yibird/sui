import {
  createEffect,
  createMemo,
  createSignal,
  For,
  Show,
  untrack,
  type ParentProps,
} from "solid-js";
import type { JSX } from "@solidjs/web";
import {
  CheckIcon,
  ChevronDownIcon,
  CloseCircleFilled,
  cx,
  LoaderIcon,
  resolveSemantic,
  SearchIcon,
  type SemanticProps,
} from "_utils/index";
import { useComponentConfig, useConfig } from "_hooks/useConfig";
import { useControlledState } from "_hooks/useControlledState";
import { useFormItemControl, type InputStatus } from "../form/useFormItem";
import { useLocale } from "_hooks/useLocale";
import { normalizeSize, type SizeType, type VariantType } from "../config-provider/context";
import { Popup, type PopupPlacement } from "../_internal/Popup";
import { Tag } from "../tag";
import { Empty } from "../empty";
import { Spin } from "../spin";
import "./style/index.less";

export type SelectSlots = "root" | "prefix" | "suffix" | "popup" | "item";
export type SelectValueRaw = string | number;

export interface LabeledValue {
  value: SelectValueRaw;
  label?: JSX.Element;
  disabled?: boolean;
}

export interface SelectOptionType {
  value?: SelectValueRaw;
  label?: JSX.Element;
  disabled?: boolean;
  title?: string;
  options?: SelectOptionType[];
  [key: string]: unknown;
}

export interface SelectFieldNames {
  label?: string;
  value?: string;
  options?: string;
}

export interface SelectProps extends SemanticProps<SelectSlots> {
  id?: string;
  mode?: "multiple" | "tags";
  value?: SelectValueRaw | SelectValueRaw[] | LabeledValue | LabeledValue[] | null;
  defaultValue?: SelectValueRaw | SelectValueRaw[] | LabeledValue | LabeledValue[] | null;
  options?: SelectOptionType[];
  fieldNames?: SelectFieldNames;
  labelInValue?: boolean;
  placeholder?: JSX.Element;
  size?: SizeType;
  variant?: VariantType;
  status?: InputStatus;
  disabled?: boolean;
  loading?: boolean;
  allowClear?: boolean;
  showSearch?: boolean;
  filterOption?: boolean | ((input: string, option: SelectOptionType) => boolean);
  searchValue?: string;
  prefix?: JSX.Element;
  suffixIcon?: JSX.Element;
  notFoundContent?: JSX.Element;
  maxTagCount?: number;
  maxTagPlaceholder?: (omitted: SelectOptionType[]) => JSX.Element;
  maxCount?: number;
  popupMatchSelectWidth?: boolean | number;
  placement?: PopupPlacement;
  listHeight?: number;
  virtual?: boolean;
  tokenSeparators?: string[];
  open?: boolean;
  defaultOpen?: boolean;
  getPopupContainer?: (triggerNode?: HTMLElement) => HTMLElement;
  optionRender?: (option: SelectOptionType) => JSX.Element;
  labelRender?: (props: { label: JSX.Element; value: SelectValueRaw }) => JSX.Element;
  tagRender?: (props: {
    label: JSX.Element;
    value: SelectValueRaw;
    closable: boolean;
    onClose: () => void;
  }) => JSX.Element;
  popupRender?: (menu: JSX.Element) => JSX.Element;
  onChange?: (value: unknown, option?: SelectOptionType | SelectOptionType[]) => void;
  onSelect?: (value: SelectValueRaw, option: SelectOptionType) => void;
  onDeselect?: (value: SelectValueRaw, option: SelectOptionType) => void;
  onSearch?: (value: string) => void;
  onOpenChange?: (open: boolean) => void;
  onClear?: () => void;
  onBlur?: (e: FocusEvent) => void;
}

interface FlatItem {
  kind: "group" | "option";
  label?: JSX.Element;
  value?: SelectValueRaw;
  disabled?: boolean;
  raw: SelectOptionType;
}

const ITEM_HEIGHT = 32;

function escapeRegExp(s: string) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function SelectBase(props: SelectProps) {
  const config = useConfig();
  const cfgPart = useComponentConfig("select");
  const locale = useLocale("Select");
  const formItem = useFormItemControl({
    size: () => props.size,
    disabled: () => props.disabled,
    variant: () => props.variant,
    status: () => props.status,
    id: () => props.id,
  });
  const semantic = resolveSemantic(cfgPart, () => props);
  const prefix = () => config().getPrefixCls("select");
  const size = () => normalizeSize(formItem.size());

  const isMultiple = () => props.mode === "multiple" || props.mode === "tags";
  const canSearch = () => props.showSearch === true || (isMultiple() && props.showSearch !== false);
  const labelKey = () => props.fieldNames?.label ?? "label";
  const valueKey = () => props.fieldNames?.value ?? "value";
  const optionsKey = () => props.fieldNames?.options ?? "options";

  const [open, setOpen] = useControlledState<boolean>({
    value: () => props.open,
    defaultValue: untrack(() => Boolean(props.defaultOpen)),
    onChange: (next) => props.onOpenChange?.(next),
  });

  const [innerValue, setInnerValue] = useControlledState<unknown>({
    value: () => formItem.getValue(props.value),
    defaultValue: untrack(() =>
      props.defaultValue !== undefined ? props.defaultValue : isMultiple() ? [] : undefined
    ),
  });

  const [search, setSearch] = createSignal("");
  const [activeIdx, setActiveIdx] = createSignal(0);
  const [scrollTop, setScrollTop] = createSignal(0);
  let searchInputRef: HTMLInputElement | undefined;
  let comboboxRef: HTMLDivElement | undefined;
  let listRef: HTMLDivElement | undefined;

  const currentSearch = () => (props.searchValue !== undefined ? props.searchValue : search());

  const flatOptions = createMemo<FlatItem[]>(() => {
    const out: FlatItem[] = [];
    const lk = labelKey();
    const vk = valueKey();
    const ok = optionsKey();
    for (const item of props.options ?? []) {
      const sub = item[ok];
      if (Array.isArray(sub)) {
        out.push({ kind: "group", label: item[lk] as JSX.Element, raw: item });
        for (const child of sub as SelectOptionType[]) {
          out.push({
            kind: "option",
            label: child[lk] as JSX.Element,
            value: child[vk] as SelectValueRaw,
            disabled: Boolean(child.disabled),
            raw: child,
          });
        }
      } else {
        out.push({
          kind: "option",
          label: item[lk] as JSX.Element,
          value: item[vk] as SelectValueRaw,
          disabled: Boolean(item.disabled),
          raw: item,
        });
      }
    }
    return out;
  });

  const filteredItems = createMemo<FlatItem[]>(() => {
    const q = currentSearch().trim();
    const list = flatOptions();
    if (!q || props.filterOption === false) return list;
    const ql = q.toLowerCase();
    const result: FlatItem[] = [];
    let pendingGroup: FlatItem | null = null;
    for (const item of list) {
      if (item.kind === "group") {
        pendingGroup = item;
        continue;
      }
      const match =
        typeof props.filterOption === "function"
          ? props.filterOption(q, item.raw)
          : String(item.label ?? item.value ?? "")
              .toLowerCase()
              .includes(ql) ||
            String(item.value ?? "")
              .toLowerCase()
              .includes(ql);
      if (match) {
        if (pendingGroup) {
          result.push(pendingGroup);
          pendingGroup = null;
        }
        result.push(item);
      }
    }
    if (
      props.mode === "tags" &&
      q &&
      !result.some((it) => it.kind === "option" && String(it.value) === q)
    ) {
      result.unshift({
        kind: "option",
        value: q,
        label: q,
        raw: { value: q, label: q },
      });
    }
    return result;
  });

  const optionByValue = createMemo(() => {
    const m = new Map<SelectValueRaw, SelectOptionType>();
    for (const it of flatOptions()) {
      if (it.kind === "option" && it.value !== undefined) m.set(it.value, it.raw);
    }
    return m;
  });

  const selectedValues = createMemo<SelectValueRaw[]>(() => {
    const v = innerValue();
    if (v === undefined || v === null) return [];
    const arr = Array.isArray(v) ? v : [v];
    return arr.map((x) =>
      typeof x === "object" && x !== null && "value" in x
        ? (x as LabeledValue).value
        : (x as SelectValueRaw)
    );
  });

  const getOptionLabel = (val: SelectValueRaw): JSX.Element => {
    const opt = optionByValue().get(val);
    if (opt) return (opt[labelKey()] ?? opt.label ?? val) as JSX.Element;
    return val;
  };

  const commitValues = (nextVals: SelectValueRaw[]) => {
    untrack(() => {
      const map = optionByValue();
      const lk = labelKey();
      const labelOf = (v: SelectValueRaw): JSX.Element => {
        const opt = map.get(v);
        if (opt) return (opt[lk] ?? opt.label ?? v) as JSX.Element;
        return v;
      };
      if (isMultiple()) {
        const opts = nextVals.map((v) => map.get(v) ?? { value: v, label: v });
        const out = props.labelInValue
          ? nextVals.map((v) => ({ value: v, label: labelOf(v) }))
          : nextVals;
        setInnerValue(out);
        formItem.emitChange(out);
        props.onChange?.(out, opts);
      } else {
        const v = nextVals[0];
        if (v === undefined) {
          setInnerValue(undefined);
          formItem.emitChange(undefined);
          props.onChange?.(undefined, undefined);
        } else {
          const opt = map.get(v) ?? { value: v, label: v };
          const out = props.labelInValue ? { value: v, label: labelOf(v) } : v;
          setInnerValue(out);
          formItem.emitChange(out);
          props.onChange?.(out, opt);
        }
      }
    });
  };

  const toggleOption = (val: SelectValueRaw, raw: SelectOptionType) => {
    untrack(() => {
      if (raw.disabled || formItem.disabled()) return;
      if (isMultiple()) {
        const cur = selectedValues();
        if (cur.includes(val)) {
          const next = cur.filter((x) => x !== val);
          commitValues(next);
          props.onDeselect?.(val, raw);
        } else {
          if (props.maxCount !== undefined && cur.length >= props.maxCount) return;
          const next = [...cur, val];
          commitValues(next);
          props.onSelect?.(val, raw);
          setSearch("");
        }
      } else {
        commitValues([val]);
        props.onSelect?.(val, raw);
        setSearch("");
        setOpen(false);
      }
    });
  };

  const splitBySeparators = (input: string): string[] | null => {
    const seps = props.tokenSeparators;
    if (props.mode !== "tags" || !seps || seps.length === 0) return null;
    const valid = seps.filter((sep) => sep.length > 0);
    if (valid.length === 0 || !valid.some((sep) => input.includes(sep))) return null;
    const pattern = new RegExp(valid.map(escapeRegExp).join("|"), "g");
    return input.split(pattern);
  };

  const addTokens = (tokens: string[]) => {
    untrack(() => {
      if (formItem.disabled()) return;
      const cur = selectedValues();
      const next = [...cur];
      const added: SelectValueRaw[] = [];
      const seen = new Set(cur.map(String));
      for (const rawTok of tokens) {
        const tok = rawTok.trim();
        if (!tok || seen.has(tok)) continue;
        if (props.maxCount !== undefined && next.length >= props.maxCount) break;
        seen.add(tok);
        next.push(tok);
        added.push(tok);
      }
      if (added.length > 0) {
        commitValues(next);
        const map = optionByValue();
        for (const tok of added) {
          const rawOpt = map.get(tok) ?? { value: tok, label: tok };
          props.onSelect?.(tok, rawOpt);
        }
      }
    });
  };

  const handleClear = (e: MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    commitValues([]);
    setSearch("");
    props.onClear?.();
  };

  const listHeight = () => props.listHeight ?? 256;
  const useVirtual = createMemo(() =>
    Boolean(props.virtual !== false && filteredItems().length > 80)
  );

  const visibleSlice = createMemo(() => {
    const items = filteredItems();
    if (!useVirtual()) return { items, offsetTop: 0, totalHeight: undefined };
    const start = Math.max(0, Math.floor(scrollTop() / ITEM_HEIGHT) - 4);
    const count = Math.ceil(listHeight() / ITEM_HEIGHT) + 8;
    const end = Math.min(items.length, start + count);
    return {
      items: items.slice(start, end),
      offsetTop: start * ITEM_HEIGHT,
      totalHeight: items.length * ITEM_HEIGHT,
    };
  });

  const selectableItems = createMemo(() =>
    filteredItems().filter((i) => i.kind === "option" && !i.disabled)
  );
  const selectableIndexByValue = createMemo(() => {
    const map = new Map<SelectValueRaw, number>();
    selectableItems().forEach((it, idx) => {
      if (it.value !== undefined && !map.has(it.value)) map.set(it.value, idx);
    });
    return map;
  });

  const resolveInitialActiveIndex = () =>
    untrack(() => {
      const sel = selectedValues();
      const map = selectableIndexByValue();
      for (const v of sel) {
        const idx = map.get(v);
        if (idx !== undefined) return idx;
      }
      return 0;
    });

  const scrollIndexIntoView = (idx: number) => {
    if (!listRef) return;
    untrack(() => {
      const targetItem = selectableItems()[idx];
      if (!targetItem || !listRef) return;
      if (useVirtual()) {
        const flatIdx = filteredItems().indexOf(targetItem);
        if (flatIdx < 0) return;
        const itemTop = flatIdx * ITEM_HEIGHT;
        const itemBottom = itemTop + ITEM_HEIGHT;
        const viewTop = listRef.scrollTop;
        const viewBottom = viewTop + listHeight();
        if (itemTop < viewTop) {
          listRef.scrollTop = itemTop;
          setScrollTop(itemTop);
        } else if (itemBottom > viewBottom) {
          const nextTop = Math.max(0, itemBottom - listHeight());
          listRef.scrollTop = nextTop;
          setScrollTop(nextTop);
        }
        return;
      }
      const el = listRef.querySelector<HTMLElement>(`[data-option-index="${idx}"]`);
      el?.scrollIntoView?.({ block: "nearest" });
    });
  };

  // Reset active highlight to selected option and scroll it into view whenever dropdown opens
  createEffect(
    () => open(),
    (isOpen) => {
      if (!isOpen) return;
      const initial = resolveInitialActiveIndex();
      setActiveIdx(initial);
      if (typeof window !== "undefined") {
        window.requestAnimationFrame(() => scrollIndexIntoView(initial));
      }
    }
  );
  const hasValue = () => selectedValues().length > 0;
  const canClear = () =>
    Boolean(props.allowClear && hasValue() && !formItem.disabled() && !props.loading);
  const visibleTagItems = createMemo(() => {
    const all = selectedValues();
    const map = optionByValue();
    const lk = labelKey();
    const closable = !formItem.disabled();
    const toItem = (v: SelectValueRaw) => {
      const raw = map.get(v) ?? { value: v, label: v };
      const label = (raw[lk] ?? raw.label ?? v) as JSX.Element;
      return { value: v, label, raw, closable };
    };
    if (props.maxTagCount !== undefined && all.length > props.maxTagCount) {
      return {
        shown: all.slice(0, props.maxTagCount).map(toItem),
        omitted: all.slice(props.maxTagCount).map(toItem),
      };
    }
    return { shown: all.map(toItem), omitted: [] };
  });

  const renderPopupMenu = () => {
    const content = (
      <Show
        when={!props.loading}
        fallback={
          <div style={{ padding: "16px", "text-align": "center" }}>
            <Spin size="small" />
          </div>
        }
      >
        <Show
          when={filteredItems().length > 0}
          fallback={
            <div style={{ padding: "8px" }}>
              {props.notFoundContent ?? (
                <Empty
                  image={Empty.PRESENTED_IMAGE_SIMPLE}
                  description={locale().notFoundContent}
                />
              )}
            </div>
          }
        >
          <div
            ref={(el) => {
              listRef = el;
            }}
            role="listbox"
            aria-multiselectable={isMultiple() ? "true" : undefined}
            class={`${prefix()}-list`}
            style={{ "max-height": `${listHeight()}px` }}
            onScroll={(e) => {
              if (useVirtual()) setScrollTop(e.currentTarget.scrollTop);
            }}
          >
            <div
              style={
                visibleSlice().totalHeight !== undefined
                  ? { height: `${visibleSlice().totalHeight}px`, position: "relative" }
                  : undefined
              }
            >
              <div
                style={
                  visibleSlice().totalHeight !== undefined
                    ? { transform: `translateY(${visibleSlice().offsetTop}px)` }
                    : undefined
                }
              >
                <For
                  each={visibleSlice().items}
                  keyed={(item) =>
                    item.kind === "group"
                      ? `g:${String(item.label ?? "")}`
                      : `o:${typeof item.value}:${String(item.value ?? "")}`
                  }
                >
                  {(item) => {
                    const isGroup = () => item().kind === "group";
                    const isSelected = () => {
                      const it = item();
                      return it.value !== undefined && selectedValues().includes(it.value);
                    };
                    const optIdx = () => {
                      const it = item();
                      return it.value !== undefined
                        ? selectableIndexByValue().get(it.value)
                        : undefined;
                    };
                    const isActive = () => {
                      const i = optIdx();
                      return i !== undefined && activeIdx() === i;
                    };
                    return (
                      <Show
                        when={!isGroup()}
                        fallback={<div class={`${prefix()}-item-group`}>{item().label}</div>}
                      >
                        <div
                          role="option"
                          data-option-index={optIdx()}
                          aria-selected={isSelected() ? "true" : "false"}
                          aria-disabled={item().disabled ? "true" : undefined}
                          title={item().raw.title}
                          class={semantic.cls(
                            "item",
                            `${prefix()}-item`,
                            isSelected() && `${prefix()}-item-option-selected`,
                            isActive() && `${prefix()}-item-option-active`,
                            item().disabled && `${prefix()}-item-option-disabled`
                          )}
                          style={semantic.sty("item")}
                          onMouseEnter={() => {
                            const i = optIdx();
                            if (!item().disabled && i !== undefined) setActiveIdx(i);
                          }}
                          onMouseDown={(e) => {
                            e.preventDefault();
                            const it = item();
                            if (it.value !== undefined) {
                              toggleOption(it.value, it.raw);
                              if (isMultiple() && canSearch()) {
                                searchInputRef?.focus();
                              }
                            }
                          }}
                        >
                          <span class={`${prefix()}-item-option-content`}>
                            {props.optionRender
                              ? props.optionRender(item().raw)
                              : (item().label ?? item().value)}
                          </span>
                          <Show when={isMultiple() && isSelected()}>
                            <span class={`${prefix()}-item-option-state`}>
                              <CheckIcon size={13} />
                            </span>
                          </Show>
                        </div>
                      </Show>
                    );
                  }}
                </For>
              </div>
            </div>
          </div>
        </Show>
      </Show>
    );
    return props.popupRender ? props.popupRender(content) : content;
  };

  return (
    <Popup
      open={open() && !formItem.disabled()}
      onOpenChange={(next) => {
        setOpen(next);
        if (next && canSearch()) {
          requestAnimationFrame(() => searchInputRef?.focus());
        } else if (!next) {
          setSearch("");
        }
      }}
      placement={props.placement ?? "bottomLeft"}
      trigger="click"
      toggleOnTriggerClick={!canSearch()}
      motion="slide"
      offset={4}
      matchTriggerWidth={
        props.popupMatchSelectWidth !== false
          ? typeof props.popupMatchSelectWidth === "number"
            ? props.popupMatchSelectWidth
            : true
          : false
      }
      getPopupContainer={props.getPopupContainer}
      block
      disabled={formItem.disabled()}
      overlayClass={semantic.cls("popup", `${prefix()}-dropdown`)}
      overlayStyle={semantic.sty("popup")}
      overlay={renderPopupMenu}
    >
      <div
        ref={(el) => {
          comboboxRef = el;
        }}
        role="combobox"
        aria-expanded={open() ? "true" : "false"}
        aria-haspopup="listbox"
        aria-disabled={formItem.disabled() ? "true" : undefined}
        aria-invalid={formItem.ariaInvalid()}
        aria-describedby={formItem.ariaDescribedBy()}
        tabindex={formItem.disabled() || canSearch() ? -1 : 0}
        class={semantic.cls(
          "root",
          prefix(),
          `${prefix()}-${size()}`,
          `${prefix()}-variant-${formItem.variant()}`,
          !isMultiple() && `${prefix()}-single`,
          isMultiple() && `${prefix()}-multiple`,
          canSearch() && `${prefix()}-show-search`,
          canClear() && `${prefix()}-has-clear`,
          open() && `${prefix()}-open`,
          formItem.status() && `${prefix()}-status-${formItem.status()}`,
          formItem.disabled() && `${prefix()}-disabled`,
          config().direction === "rtl" && `${prefix()}-rtl`
        )}
        style={semantic.sty("root")}
        onClick={() => {
          if (!formItem.disabled() && !canSearch()) {
            comboboxRef?.focus();
          }
        }}
        onKeyDown={(e) => {
          if (formItem.disabled()) return;
          const list = selectableItems();
          if (e.key === "ArrowDown") {
            e.preventDefault();
            if (!open()) {
              setOpen(true);
            } else if (list.length > 0) {
              const next = (activeIdx() + 1) % list.length;
              setActiveIdx(next);
              scrollIndexIntoView(next);
            }
          } else if (e.key === "ArrowUp") {
            e.preventDefault();
            if (!open()) {
              setOpen(true);
            } else if (list.length > 0) {
              const next = (activeIdx() - 1 + list.length) % list.length;
              setActiveIdx(next);
              scrollIndexIntoView(next);
            }
          } else if (e.key === "Enter" && !e.isComposing) {
            if (open() && list[activeIdx()]?.value !== undefined) {
              e.preventDefault();
              const it = list[activeIdx()];
              toggleOption(it.value!, it.raw);
            } else if (!open()) {
              setOpen(true);
            }
          } else if (e.key === "Escape") {
            setOpen(false);
          } else if (
            e.key === "Backspace" &&
            isMultiple() &&
            !currentSearch() &&
            selectedValues().length > 0
          ) {
            const cur = selectedValues();
            commitValues(cur.slice(0, -1));
          }
        }}
        onBlur={(e) => {
          formItem.emitBlur();
          props.onBlur?.(e);
        }}
      >
        <Show when={props.prefix !== undefined}>
          <span class={semantic.cls("prefix", `${prefix()}-prefix`)} style={semantic.sty("prefix")}>
            {props.prefix}
          </span>
        </Show>

        <div class={`${prefix()}-selector`}>
          <Show when={isMultiple()}>
            <For
              each={visibleTagItems().shown}
              keyed={(item) => `${typeof item.value}:${String(item.value)}`}
            >
              {(item) => {
                const onClose = () => toggleOption(item().value, item().raw);
                return (
                  <Show
                    when={!props.tagRender}
                    fallback={props.tagRender?.({
                      label: item().label,
                      value: item().value,
                      closable: item().closable,
                      onClose,
                    })}
                  >
                    <Tag
                      closable={item().closable}
                      onClose={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        onClose();
                      }}
                      bordered={false}
                    >
                      {item().label}
                    </Tag>
                  </Show>
                );
              }}
            </For>
            <Show when={visibleTagItems().omitted.length > 0}>
              <Tag bordered={false}>
                {props.maxTagPlaceholder
                  ? props.maxTagPlaceholder(visibleTagItems().omitted.map((it) => it.raw))
                  : `+ ${visibleTagItems().omitted.length} ...`}
              </Tag>
            </Show>
          </Show>

          <Show when={!isMultiple() && hasValue() && !currentSearch()}>
            <span
              class={cx(
                `${prefix()}-selection-item`,
                open() && `${prefix()}-selection-item-open`,
                open() && canSearch() && `${prefix()}-selection-item-searching`
              )}
            >
              {props.labelRender
                ? props.labelRender({
                    label: getOptionLabel(selectedValues()[0]),
                    value: selectedValues()[0],
                  })
                : getOptionLabel(selectedValues()[0])}
            </span>
          </Show>

          <Show when={canSearch()}>
            <input
              ref={(el) => {
                searchInputRef = el;
              }}
              id={formItem.id()}
              type="text"
              class={`${prefix()}-search-input`}
              value={currentSearch()}
              disabled={formItem.disabled()}
              placeholder={
                !hasValue()
                  ? typeof props.placeholder === "string"
                    ? props.placeholder
                    : locale().placeholder
                  : ""
              }
              onInput={(e) => {
                const v = e.currentTarget.value;
                const parts = splitBySeparators(v);
                if (parts) {
                  const trailing = parts.pop() ?? "";
                  addTokens(parts);
                  setSearch(trailing);
                  setActiveIdx(0);
                  props.onSearch?.(trailing);
                  if (e.currentTarget.value !== trailing) e.currentTarget.value = trailing;
                  if (!open()) setOpen(true);
                  return;
                }
                setSearch(v);
                setActiveIdx(0);
                props.onSearch?.(v);
                if (!open()) setOpen(true);
              }}
              onPaste={(e) => {
                if (props.mode !== "tags" || !props.tokenSeparators?.length) return;
                const text = e.clipboardData?.getData("text") ?? "";
                const parts = splitBySeparators(text);
                if (parts) {
                  e.preventDefault();
                  const combined = untrack(currentSearch) + text;
                  addTokens(splitBySeparators(combined) ?? parts);
                  setSearch("");
                  props.onSearch?.("");
                  if (!open()) setOpen(true);
                }
              }}
              onClick={() => {
                if (!open() && !formItem.disabled()) setOpen(true);
              }}
            />
          </Show>

          <Show when={!hasValue() && !canSearch()}>
            <span class={`${prefix()}-selection-placeholder`}>
              {props.placeholder ?? locale().placeholder}
            </span>
          </Show>
        </div>

        <span class={semantic.cls("suffix", `${prefix()}-suffix`)} style={semantic.sty("suffix")}>
          <Show when={formItem.hasFeedback() && formItem.feedbackIcon()}>
            {formItem.feedbackIcon()}
          </Show>
          <span class={`${prefix()}-suffix-icon`}>
            <span class={`${prefix()}-arrow`}>
              {props.loading ? (
                <LoaderIcon size={12} class={`${prefix()}-loading-icon`} />
              ) : (
                (props.suffixIcon ??
                (props.showSearch && open() ? (
                  <SearchIcon size={12} />
                ) : (
                  <ChevronDownIcon size={12} />
                )))
              )}
            </span>
            <Show when={canClear()}>
              <button
                type="button"
                class={`${prefix()}-clear`}
                aria-label="Clear"
                onMouseDown={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                }}
                onClick={handleClear}
              >
                <CloseCircleFilled size={12} />
              </button>
            </Show>
          </span>
        </span>
      </div>
    </Popup>
  );
}

function SelectOption(_props: ParentProps<{ value: SelectValueRaw; disabled?: boolean }>) {
  return null;
}
function SelectOptGroup(_props: ParentProps<{ label: JSX.Element }>) {
  return null;
}

export const Select = Object.assign(SelectBase, {
  Option: SelectOption,
  OptGroup: SelectOptGroup,
});

export { SelectOption, SelectOptGroup };
export default Select;
