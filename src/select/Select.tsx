import {
  createEffect,
  createMemo,
  createSignal,
  createUniqueId,
  For,
  onSettled,
  Show,
  untrack,
  type ParentProps,
} from "solid-js";
import type { JSX } from "@solidjs/web";
import {
  cx,
  isArray,
  isNullish,
  isNumber,
  isObject,
  isString,
  markOverlayEscapeHandled,
  mergeStyle,
  resolveSemantic,
} from "_utils/index";
import { ChevronDown, CloseCircleFilled, Loader, Search } from "_icon";
import { useComponentConfig, useConfig } from "_hooks/useConfig";
import { useControlledState } from "_hooks/useControlledState";
import { useFormItemControl } from "../form/useFormItem";
import { useLocale } from "_hooks/useLocale";
import { normalizeSize } from "../config-provider/context";
import { Popup } from "../_internal/Popup";
import type { VirtualListRef, VirtualScrollAlign } from "../_internal/virtual-list";
import { Tag } from "../tag";
import {
  filterSelectOptions,
  flattenSelectOptions,
  formatSelectTagLabel,
  splitSelectTokens,
} from "./helpers";
import { SelectDropdown } from "./SelectDropdown";
import type {
  LabeledValue,
  SelectAllowClearConfig,
  SelectOptionType,
  SelectProps,
  SelectRef,
  SelectSearchConfig,
  SelectValueRaw,
} from "./types";
import "./style/index.less";

export const SECRET_COMBOBOX_MODE_DO_NOT_USE = "SECRET_COMBOBOX_MODE_DO_NOT_USE";

function SelectBase(props: SelectProps) {
  const config = useConfig();
  const cfgPart = useComponentConfig("select");
  const locale = useLocale("Select");
  const formItem = useFormItemControl({
    size: () => props.size,
    disabled: () => props.disabled,
    variant: () => props.variant ?? cfgPart()?.variant,
    status: () => props.status,
    id: () => props.id,
  });
  const semantic = resolveSemantic(cfgPart, () => props);
  const prefix = () => config().getPrefixCls("select", props.prefixCls);
  const size = () => normalizeSize(formItem.size());
  const listboxId = `${createUniqueId()}_list`;

  const isMultiple = () => props.mode === "multiple" || props.mode === "tags";
  const rawShowSearch = () =>
    props.showSearch !== undefined ? props.showSearch : cfgPart()?.showSearch;
  const searchCfg = (): SelectSearchConfig | undefined => {
    const raw = rawShowSearch();
    return isObject(raw) ? (raw as SelectSearchConfig) : undefined;
  };
  const canSearch = () => {
    const raw = rawShowSearch();
    if (isObject(raw)) return true;
    return raw === true || (isMultiple() && raw !== false);
  };
  const autoClearSearch = () =>
    searchCfg()?.autoClearSearchValue ?? props.autoClearSearchValue ?? true;
  const effectiveFilterOption = () => searchCfg()?.filterOption ?? props.filterOption;
  const effectiveFilterSort = () => searchCfg()?.filterSort ?? props.filterSort;
  const effectiveOptionFilterProp = () => searchCfg()?.optionFilterProp ?? props.optionFilterProp;
  const effectiveSearchIcon = () => searchCfg()?.searchIcon ?? props.searchIcon;

  const labelKey = () => props.fieldNames?.label ?? "label";
  const groupLabelKey = () => props.fieldNames?.groupLabel ?? labelKey();
  const valueKey = () => props.fieldNames?.value ?? "value";
  const optionsKey = () => props.fieldNames?.options ?? "options";

  const [open, setOpen] = useControlledState<boolean>({
    value: () => props.open,
    defaultValue: untrack(() => Boolean(props.defaultOpen)),
    onChange: (next) => {
      props.onOpenChange?.(next);
      props.onDropdownVisibleChange?.(next);
    },
  });

  const [innerValue, setInnerValue] = useControlledState<unknown>({
    value: () => formItem.getValue(props.value),
    isControlled: () => formItem.isControlled(props.value),
    defaultValue: untrack(() =>
      props.defaultValue !== undefined ? props.defaultValue : isMultiple() ? [] : undefined
    ),
  });

  const [search, setSearch] = createSignal("");
  const [focused, setFocused] = createSignal(false);
  const [activeIdx, setActiveIdx] = createSignal(0);
  let searchInputRef: HTMLInputElement | undefined;
  let comboboxRef: HTMLDivElement | undefined;
  let listRef: VirtualListRef | undefined;
  let focusRaf: number | undefined;
  let activeInitForOpen = false;

  const cancelFocusRaf = () => {
    if (focusRaf !== undefined) {
      window.cancelAnimationFrame(focusRaf);
      focusRaf = undefined;
    }
  };

  const currentSearch = () => searchCfg()?.searchValue ?? props.searchValue ?? search();

  const emitSearch = (val: string) => {
    searchCfg()?.onSearch?.(val);
    props.onSearch?.(val);
  };

  const flatOptions = createMemo(() =>
    flattenSelectOptions(props.options, labelKey(), groupLabelKey(), valueKey(), optionsKey())
  );

  const filteredItems = createMemo(() =>
    filterSelectOptions(flatOptions(), currentSearch(), {
      mode: props.mode,
      filterOption: effectiveFilterOption(),
      filterSort: effectiveFilterSort(),
      optionFilterProp: effectiveOptionFilterProp(),
    })
  );

  const optionByValue = createMemo(() => {
    const m = new Map<SelectValueRaw, SelectOptionType>();
    for (const it of flatOptions()) {
      if (it.kind === "option" && it.value !== undefined) m.set(it.value, it.raw);
    }
    return m;
  });

  const selectedValues = createMemo<SelectValueRaw[]>(() => {
    const v = innerValue();
    if (isNullish(v)) return [];
    const arr = isArray(v) ? v : [v];
    return arr.map((x) =>
      isObject(x) && "value" in x ? (x as LabeledValue).value : (x as SelectValueRaw)
    );
  });

  const selectedValueSet = createMemo(() => new Set<SelectValueRaw>(selectedValues()));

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
        if (selectedValueSet().has(val)) {
          const next = cur.filter((x) => x !== val);
          commitValues(next);
          props.onDeselect?.(val, raw);
        } else {
          if (props.maxCount !== undefined && cur.length >= props.maxCount) return;
          const next = [...cur, val];
          commitValues(next);
          props.onSelect?.(val, raw);
          if (autoClearSearch()) setSearch("");
        }
      } else {
        commitValues([val]);
        props.onSelect?.(val, raw);
        setSearch("");
        setOpen(false);
      }
    });
  };

  const splitBySeparators = (input: string) =>
    splitSelectTokens(input, props.mode, props.tokenSeparators);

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
  const matchWidthProp = () =>
    props.popupMatchSelectWidth ??
    props.dropdownMatchSelectWidth ??
    (cfgPart() as { popupMatchSelectWidth?: boolean | number } | undefined)
      ?.popupMatchSelectWidth ??
    config().popupMatchSelectWidth;

  const virtualEnabled = () =>
    (props.virtual ?? config().virtual) !== false && matchWidthProp() !== false;

  const selectableMeta = createMemo(() => {
    const all = filteredItems();
    const items: typeof all = [];
    const indexByValue = new Map<SelectValueRaw, number>();
    const flatIndices: number[] = [];
    for (let i = 0; i < all.length; i++) {
      const it = all[i];
      if (it.kind === "option" && !it.disabled) {
        const idx = items.length;
        items.push(it);
        flatIndices.push(i);
        if (it.value !== undefined && !indexByValue.has(it.value)) {
          indexByValue.set(it.value, idx);
        }
      }
    }
    return { items, indexByValue, flatIndices };
  });
  const selectableItems = () => selectableMeta().items;
  const selectableIndexByValue = () => selectableMeta().indexByValue;

  const resolveInitialActiveIndex = () =>
    untrack(() => {
      const sel = selectedValues();
      const map = selectableIndexByValue();
      for (const v of sel) {
        const idx = map.get(v);
        if (idx !== undefined) return idx;
      }
      return props.defaultActiveFirstOption === false ? -1 : 0;
    });

  const scrollIndexIntoView = (idx: number, align: VirtualScrollAlign = "auto") => {
    if (!listRef || idx < 0) return;
    untrack(() => {
      const flatIdx = selectableMeta().flatIndices[idx];
      if (flatIdx === undefined || !listRef) return;
      listRef.scrollTo({ index: flatIdx, align });
    });
  };

  const selectRefApi: SelectRef = {
    focus: () => (canSearch() ? searchInputRef : comboboxRef)?.focus(),
    blur: () => (canSearch() ? searchInputRef : comboboxRef)?.blur(),
    scrollTo: (target) => {
      if (!listRef) return;
      const idx = isNumber(target) ? target : target?.index;
      const align = isNumber(target) ? undefined : target?.align;
      if (idx !== undefined) scrollIndexIntoView(idx, align);
    },
  };

  onSettled(() => {
    if (typeof props.ref === "function") props.ref(selectRefApi);
    return () => {
      cancelFocusRaf();
      listRef = undefined;
    };
  });

  // Reset active highlight to selected option and scroll it into view whenever dropdown opens
  createEffect(
    () => open(),
    (isOpen) => {
      if (!isOpen) {
        activeInitForOpen = false;
        return;
      }
      const initial = activeInitForOpen ? untrack(activeIdx) : resolveInitialActiveIndex();
      activeInitForOpen = false;
      setActiveIdx(initial);
      if (typeof window !== "undefined") {
        const raf = window.requestAnimationFrame(() => scrollIndexIntoView(initial));
        return () => window.cancelAnimationFrame(raf);
      }
    }
  );

  const allowClearCfg = (): SelectAllowClearConfig | undefined => {
    const raw = props.allowClear !== undefined ? props.allowClear : cfgPart()?.allowClear;
    return isObject(raw) ? (raw as SelectAllowClearConfig) : undefined;
  };
  const allowClearEnabled = () => {
    if (allowClearCfg()?.disabled) return false;
    return Boolean(props.allowClear ?? cfgPart()?.allowClear);
  };
  const hasValue = () => selectedValues().length > 0;
  const canClear = () =>
    Boolean(allowClearEnabled() && hasValue() && !formItem.disabled() && !props.loading);

  const formatTagLabel = (label: JSX.Element) =>
    formatSelectTagLabel(label, props.maxTagTextLength);

  const visibleTagItems = createMemo(() => {
    const all = selectedValues();
    const map = optionByValue();
    const lk = labelKey();
    const closable = !formItem.disabled();
    const toItem = (v: SelectValueRaw) => {
      const raw = map.get(v) ?? { value: v, label: v };
      const label = formatTagLabel((raw[lk] ?? raw.label ?? v) as JSX.Element);
      return { value: v, label, raw, closable };
    };
    const numericMax = isNumber(props.maxTagCount) ? props.maxTagCount : undefined;
    if (numericMax !== undefined && all.length > numericMax) {
      return {
        shown: all.slice(0, numericMax).map(toItem),
        omitted: all.slice(numericMax).map(toItem),
      };
    }
    return { shown: all.map(toItem), omitted: [] };
  });

  const renderPopupMenu = () => (
    <SelectDropdown
      listboxId={listboxId}
      prefix={prefix()}
      loading={props.loading}
      isMultiple={isMultiple()}
      filteredItems={filteredItems()}
      listHeight={listHeight()}
      listCls={semantic.cls("popup.list", `${prefix()}-list`)}
      listSty={semantic.sty("popup.list")}
      itemCls={(extra) => semantic.cls("popup.listItem", ...extra)}
      itemSty={semantic.sty("popup.listItem")}
      selectedValueSet={selectedValueSet()}
      selectableIndexByValue={selectableIndexByValue()}
      activeIdx={activeIdx()}
      notFoundContent={props.notFoundContent}
      defaultNotFoundText={locale().notFoundContent}
      menuItemSelectedIcon={props.menuItemSelectedIcon ?? cfgPart()?.menuItemSelectedIcon}
      optionRender={props.optionRender}
      popupRender={props.popupRender ?? props.dropdownRender}
      virtualEnabled={virtualEnabled()}
      onListRef={(api) => {
        listRef = api;
      }}
      onPopupScroll={(e) => {
        props.onPopupScroll?.(e);
      }}
      onHoverOption={(idx, v) => {
        setActiveIdx(idx);
        if (v !== undefined) props.onActive?.(v);
      }}
      onSelectOption={(v, raw) => {
        toggleOption(v, raw);
        if (isMultiple() && canSearch()) {
          searchInputRef?.focus();
        }
      }}
    />
  );

  const renderSuffixContent = () => {
    if (props.loading) {
      return <Loader size={12} class={`${prefix()}-loading-icon`} />;
    }
    if (typeof props.suffix === "function") {
      return props.suffix({
        open: open(),
        searchValue: currentSearch(),
        focused: focused(),
        showSearch: canSearch(),
        loading: props.loading,
      });
    }
    if (props.suffixIcon !== undefined) return props.suffixIcon;
    if (props.suffix !== undefined) return props.suffix;
    if (cfgPart()?.suffix !== undefined) return cfgPart()?.suffix;
    if (cfgPart()?.suffixIcon !== undefined) return cfgPart()?.suffixIcon;
    if (canSearch() && open()) {
      return effectiveSearchIcon() ?? <Search size={12} />;
    }
    return <ChevronDown size={12} />;
  };

  const rootStyle = createMemo(() => semantic.sty("root"));
  const wrapperSizing = createMemo(() => {
    const s = rootStyle();
    if (!s)
      return { block: true, style: undefined as JSX.CSSProperties | undefined, hasWidth: false };
    const out: JSX.CSSProperties = {};
    let hasExplicit = false;
    const hasWidth = s.width !== undefined;
    if (hasWidth) {
      out.width = s.width;
      if (s.width !== "100%") {
        out["flex-shrink"] = s["flex-shrink"] ?? 0;
      } else if (s["flex-shrink"] !== undefined) {
        out["flex-shrink"] = s["flex-shrink"];
      }
      hasExplicit = true;
    }
    if (s.flex !== undefined) {
      out.flex = s.flex;
      hasExplicit = true;
    }
    if (s["flex-basis"] !== undefined) {
      out["flex-basis"] = s["flex-basis"];
      hasExplicit = true;
    }
    if (s["flex-grow"] !== undefined) out["flex-grow"] = s["flex-grow"];
    if (s["min-width"] !== undefined) out["min-width"] = s["min-width"];
    if (s["max-width"] !== undefined) out["max-width"] = s["max-width"];
    return {
      block: !hasExplicit || s.width === "100%",
      style: Object.keys(out).length > 0 ? out : undefined,
      hasWidth,
    };
  });

  return (
    <Popup
      open={open() && !formItem.disabled()}
      onOpenChange={(next) => {
        setOpen(next);
        cancelFocusRaf();
        if (next) {
          activeInitForOpen = true;
          setActiveIdx(resolveInitialActiveIndex());
          if (canSearch()) {
            searchInputRef?.focus();
            focusRaf = window.requestAnimationFrame(() => {
              focusRaf = undefined;
              searchInputRef?.focus();
            });
          } else {
            comboboxRef?.focus();
          }
        } else {
          activeInitForOpen = false;
          setSearch("");
        }
      }}
      placement={props.placement ?? "bottomLeft"}
      trigger="click"
      toggleOnTriggerClick={!canSearch()}
      motion="slide"
      offset={4}
      matchTriggerWidth={
        matchWidthProp() !== false ? (isNumber(matchWidthProp()) ? matchWidthProp() : true) : false
      }
      getPopupContainer={props.getPopupContainer}
      block={wrapperSizing().block}
      wrapperStyle={wrapperSizing().style}
      disabled={formItem.disabled()}
      overlayClass={cx(
        semantic.cls("popup.root", `${prefix()}-dropdown`),
        props.popupClassName,
        props.dropdownClassName
      )}
      overlayStyle={mergeStyle(semantic.sty("popup.root"), props.dropdownStyle)}
      overlay={renderPopupMenu}
    >
      <div
        ref={(el) => {
          comboboxRef = el;
        }}
        id={canSearch() ? undefined : formItem.id()}
        role="combobox"
        aria-expanded={open() ? "true" : "false"}
        aria-haspopup="listbox"
        aria-controls={open() ? listboxId : undefined}
        aria-activedescendant={
          open() && activeIdx() >= 0 && selectableItems()[activeIdx()]
            ? `${listboxId}_${activeIdx()}`
            : undefined
        }
        aria-disabled={formItem.disabled() ? "true" : undefined}
        aria-invalid={formItem.ariaInvalid()}
        aria-describedby={formItem.ariaDescribedBy()}
        tabindex={formItem.disabled() || canSearch() ? -1 : (props.tabIndex ?? 0)}
        class={semantic.cls(
          "root",
          prefix(),
          `${prefix()}-${size()}`,
          `${prefix()}-variant-${formItem.variant()}`,
          !isMultiple() && `${prefix()}-single`,
          isMultiple() && `${prefix()}-multiple`,
          canSearch() && `${prefix()}-show-search`,
          canClear() && `${prefix()}-has-clear`,
          formItem.hasFeedback() && `${prefix()}-has-feedback`,
          open() && `${prefix()}-open`,
          formItem.status() && `${prefix()}-status-${formItem.status()}`,
          formItem.disabled() && `${prefix()}-disabled`,
          config().direction === "rtl" && `${prefix()}-rtl`
        )}
        style={wrapperSizing().hasWidth ? mergeStyle(rootStyle(), { width: "100%" }) : rootStyle()}
        onClick={() => {
          if (!formItem.disabled() && !canSearch()) {
            comboboxRef?.focus();
          }
        }}
        onFocus={(e) => {
          setFocused(true);
          props.onFocus?.(e);
        }}
        onKeyDown={(e) => {
          if (formItem.disabled()) return;
          props.onInputKeydown?.(e);
          const list = selectableItems();
          if (e.key === "ArrowDown") {
            e.preventDefault();
            if (!open()) {
              activeInitForOpen = true;
              setActiveIdx(resolveInitialActiveIndex());
              setOpen(true);
            } else if (list.length > 0) {
              const cur = activeIdx();
              const next = cur < 0 || cur >= list.length ? 0 : (cur + 1) % list.length;
              setActiveIdx(next);
              scrollIndexIntoView(next);
              const v = list[next]?.value;
              if (v !== undefined) props.onActive?.(v);
            }
          } else if (e.key === "ArrowUp") {
            e.preventDefault();
            if (!open()) {
              activeInitForOpen = true;
              setActiveIdx(resolveInitialActiveIndex());
              setOpen(true);
            } else if (list.length > 0) {
              const cur = activeIdx();
              const next = cur <= 0 || cur >= list.length ? list.length - 1 : cur - 1;
              setActiveIdx(next);
              scrollIndexIntoView(next);
              const v = list[next]?.value;
              if (v !== undefined) props.onActive?.(v);
            }
          } else if (e.key === "Enter" && !e.isComposing) {
            if (open() && list.length > 0) {
              const idx = activeIdx();
              const it = idx >= 0 && idx < list.length ? list[idx] : undefined;
              if (it?.value !== undefined) {
                e.preventDefault();
                toggleOption(it.value, it.raw);
              }
            } else if (!open()) {
              e.preventDefault();
              activeInitForOpen = true;
              setActiveIdx(resolveInitialActiveIndex());
              setOpen(true);
            }
          } else if (e.key === "Escape" && open()) {
            e.preventDefault();
            e.stopPropagation();
            markOverlayEscapeHandled();
            setOpen(false);
          } else if (
            e.key === "Backspace" &&
            isMultiple() &&
            !currentSearch() &&
            selectedValues().length > 0
          ) {
            const cur = selectedValues();
            const removed = cur[cur.length - 1];
            const rawOpt = optionByValue().get(removed) ?? { value: removed, label: removed };
            commitValues(cur.slice(0, -1));
            props.onDeselect?.(removed, rawOpt);
          }
        }}
        onBlur={(e) => {
          setFocused(false);
          formItem.emitBlur();
          props.onBlur?.(e);
        }}
      >
        <Show when={props.prefix !== undefined}>
          <span class={semantic.cls("prefix", `${prefix()}-prefix`)} style={semantic.sty("prefix")}>
            {props.prefix}
          </span>
        </Show>

        <div
          class={semantic.cls("content", `${prefix()}-selector`)}
          style={semantic.sty("content")}
        >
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
                      classes={{
                        root: semantic.cls("item"),
                        close: semantic.cls("itemRemove"),
                      }}
                      styles={{
                        root: semantic.sty("item"),
                        close: semantic.sty("itemRemove"),
                      }}
                      closable={item().closable}
                      closeIcon={props.removeIcon ?? cfgPart()?.removeIcon}
                      onClose={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        onClose();
                      }}
                      bordered={false}
                    >
                      <span class={semantic.cls("itemContent")} style={semantic.sty("itemContent")}>
                        {item().label}
                      </span>
                    </Tag>
                  </Show>
                );
              }}
            </For>
            <Show when={visibleTagItems().omitted.length > 0}>
              <Tag bordered={false}>
                {typeof props.maxTagPlaceholder === "function"
                  ? props.maxTagPlaceholder(visibleTagItems().omitted.map((it) => it.raw))
                  : (props.maxTagPlaceholder ?? `+ ${visibleTagItems().omitted.length} ...`)}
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
              autocomplete={props.autoComplete ?? "new-password"}
              tabindex={props.tabIndex}
              class={semantic.cls("input", `${prefix()}-search-input`)}
              style={semantic.sty("input")}
              value={currentSearch()}
              disabled={formItem.disabled()}
              placeholder={
                !hasValue()
                  ? isString(props.placeholder)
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
                  emitSearch(trailing);
                  if (e.currentTarget.value !== trailing) e.currentTarget.value = trailing;
                  if (!open()) setOpen(true);
                  return;
                }
                setSearch(v);
                setActiveIdx(0);
                emitSearch(v);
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
                  emitSearch("");
                  if (!open()) setOpen(true);
                }
              }}
              onClick={() => {
                if (!open() && !formItem.disabled()) setOpen(true);
              }}
            />
          </Show>

          <Show when={!hasValue() && !canSearch()}>
            <span
              class={semantic.cls("placeholder", `${prefix()}-selection-placeholder`)}
              style={semantic.sty("placeholder")}
            >
              {props.placeholder ?? locale().placeholder}
            </span>
          </Show>
        </div>

        <span class={semantic.cls("suffix", `${prefix()}-suffix`)} style={semantic.sty("suffix")}>
          <Show when={formItem.hasFeedback() && formItem.feedbackIcon()}>
            {formItem.feedbackIcon()}
          </Show>
          <span class={`${prefix()}-suffix-icon`}>
            <span class={`${prefix()}-arrow`}>{renderSuffixContent()}</span>
            <Show when={canClear()}>
              <button
                type="button"
                class={semantic.cls("clear", `${prefix()}-clear`)}
                style={semantic.sty("clear")}
                tabindex={allowClearCfg()?.tabIndex ?? 0}
                aria-label={allowClearCfg()?.label ?? "Clear"}
                onMouseDown={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                }}
                onClick={handleClear}
              >
                {allowClearCfg()?.clearIcon ?? props.clearIcon ?? cfgPart()?.clearIcon ?? (
                  <CloseCircleFilled size={12} />
                )}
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
  SECRET_COMBOBOX_MODE_DO_NOT_USE,
});

export { SelectOption, SelectOptGroup };
export default Select;
