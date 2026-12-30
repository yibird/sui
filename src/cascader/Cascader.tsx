import {
  createEffect,
  createMemo,
  createSignal,
  createUniqueId,
  For,
  onSettled,
  Show,
  untrack,
} from "solid-js";
import type { JSX } from "@solidjs/web";
import {
  cx,
  isArray,
  isNumber,
  isObject,
  isString,
  markOverlayEscapeHandled,
  mergeStyle,
  resolveSemantic,
} from "_utils/index";
import { ChevronDown, CloseCircleFilled, Search } from "_icon";
import { useComponentConfig, useConfig } from "_hooks/useConfig";
import { useControlledState } from "_hooks/useControlledState";
import { observeResize } from "_hooks/useResizeObserver";
import { NoFormStyle } from "../form/context";
import { useFormItemControl } from "../form/useFormItem";
import { useLocale } from "_hooks/useLocale";
import { normalizeSize } from "../config-provider/context";
import { Popup } from "../_internal/Popup";
import { Checkbox } from "../checkbox";
import { Tag } from "../tag";
import { Empty } from "../empty";
import { computeResponsiveTagCount, measureTagChildren } from "../select/helpers";
import {
  buildCascaderCheckStateMap,
  collapseByStrategy,
  collectLeafPaths,
  expandPathsToLeaves,
  findOptionsByPath,
  getField,
  pathKey,
  walkCascaderSearch,
  type CascaderSearchEntry,
} from "./helpers";
import { CascaderPanel } from "./CascaderMenus";
import type {
  CascaderAllowClearConfig,
  CascaderCheckedStrategy,
  CascaderOption,
  CascaderProps,
  CascaderRef,
  CascaderSearchConfig,
  CascaderValue,
} from "./types";
import "../select/style/index.less";
import "./style/index.less";

function CascaderBase(props: CascaderProps) {
  const config = useConfig();
  const cfgPart = useComponentConfig("cascader");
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
  const strategy = (): CascaderCheckedStrategy => props.showCheckedStrategy ?? "SHOW_PARENT";
  const popupId = `${createUniqueId()}_list`;

  const lk = () => props.fieldNames?.label ?? "label";
  const vk = () => props.fieldNames?.value ?? "value";
  const ck = () => props.fieldNames?.children ?? "children";

  const rawShowSearch = () =>
    props.showSearch !== undefined ? props.showSearch : cfgPart()?.showSearch;
  const searchCfg = (): CascaderSearchConfig | undefined => {
    const raw = rawShowSearch();
    return isObject(raw) ? (raw as CascaderSearchConfig) : undefined;
  };
  const canSearch = () => Boolean(rawShowSearch());
  const autoClearSearch = () =>
    searchCfg()?.autoClearSearchValue ?? props.autoClearSearchValue ?? true;

  const [open, setOpen] = useControlledState<boolean>({
    value: () => props.open,
    defaultValue: untrack(() => Boolean(props.defaultOpen)),
    onChange: (next) => props.onOpenChange?.(next),
  });

  const [value, setValue] = useControlledState<CascaderValue | CascaderValue[]>({
    value: () => formItem.getValue<CascaderValue | CascaderValue[]>(props.value),
    isControlled: () => formItem.isControlled(props.value),
    defaultValue: untrack(() => props.defaultValue ?? []),
  });

  const [search, setSearch] = createSignal("");
  const [focused, setFocused] = createSignal(false);
  const [searchActiveIdx, setSearchActiveIdx] = createSignal(0);
  const [selectorEl, setSelectorEl] = createSignal<HTMLDivElement | undefined>();
  const [selectorWidth, setSelectorWidth] = createSignal(0);
  const [measureTick, setMeasureTick] = createSignal(0);
  const tagWidthCache = new Map<string, number>();
  const [activePath, setActivePath] = createSignal<CascaderValue>(
    untrack(() => {
      const v = value();
      if (!props.multiple && isArray(v) && v.length > 0 && !isArray(v[0])) {
        return v as CascaderValue;
      }
      return [];
    })
  );
  let comboboxRef: HTMLDivElement | undefined;
  let searchInputRef: HTMLInputElement | undefined;

  createEffect(
    () => {
      if (props.multiple) return null;
      const v = value();
      if (!isArray(v) || v.length === 0) return { key: "", path: [] as CascaderValue };
      if (isArray(v[0])) return null;
      const path = v as CascaderValue;
      return { key: pathKey(path), path };
    },
    (entry) => {
      if (entry === null) return;
      setActivePath(entry.path);
    }
  );

  const currentSearch = () => searchCfg()?.searchValue ?? props.searchValue ?? search();
  const emitSearch = (v: string) => {
    searchCfg()?.onSearch?.(v);
    props.onSearch?.(v);
  };
  const clearSearch = () => {
    const prev = untrack(currentSearch);
    setSearch("");
    if (prev !== "") emitSearch("");
  };

  createEffect(
    () => currentSearch(),
    () => {
      setSearchActiveIdx(0);
    }
  );

  const refApi: CascaderRef = {
    focus: () => (canSearch() ? searchInputRef : comboboxRef)?.focus(),
    blur: () => (canSearch() ? searchInputRef : comboboxRef)?.blur(),
  };
  onSettled(() => {
    if (typeof props.ref === "function") props.ref(refApi);
  });

  const searchPaths = createMemo(() => {
    const q = currentSearch().trim();
    if (!q) return [];
    const results: CascaderSearchEntry[] = [];
    walkCascaderSearch(props.options ?? [], [], [], results, {
      query: q,
      lk: lk(),
      vk: vk(),
      ck: ck(),
      changeOnSelect: props.changeOnSelect,
      filter: searchCfg()?.filter,
    });
    const sortFn = searchCfg()?.sort;
    if (sortFn) {
      results.sort((a, b) => sortFn(a.opts, b.opts, q));
    }
    const limit = searchCfg()?.limit ?? 50;
    return limit === false ? results : results.slice(0, limit);
  });

  const displayText = (path: CascaderValue): JSX.Element => {
    const opts = findOptionsByPath(props.options ?? [], path, vk(), ck());
    const labels = opts.map((o) => getField<JSX.Element>(o, lk()));
    if (props.displayRender) return props.displayRender(labels, opts);
    const allPrimitive = labels.every(
      (l) => l === undefined || l === null || isString(l) || isNumber(l)
    );
    if (allPrimitive) {
      return labels.map((l) => String(l ?? "")).join(" / ");
    }
    return labels.flatMap((l, i) => (i === 0 ? [l] : [" / ", l]));
  };

  const formatTagText = (el: JSX.Element): JSX.Element => {
    const maxLen = props.maxTagTextLength;
    if (maxLen !== undefined && isString(el) && el.length > maxLen) {
      return `${el.slice(0, maxLen)}...`;
    }
    return el;
  };

  const removeMultiplePath = (targetPath: CascaderValue) => {
    const root = props.options ?? [];
    const cur = multiValues();
    let next: CascaderValue[];
    if (props.changeOnSelect) {
      const tk = pathKey(targetPath);
      next = cur.filter((p) => pathKey(p) !== tk);
    } else {
      const curLeaves = expandPathsToLeaves(root, cur, vk(), ck());
      const targetLeaves = expandPathsToLeaves(root, [targetPath], vk(), ck());
      const removeSet = new Set(targetLeaves.map(pathKey));
      const remaining = curLeaves.filter((p) => !removeSet.has(pathKey(p)));
      next = collapseByStrategy(root, remaining, vk(), ck(), strategy());
    }
    setValue(next);
    formItem.emitChange(next);
    props.onChange?.(
      next,
      next.map((p) => findOptionsByPath(root, p, vk(), ck()))
    );
  };

  const handleSelectPath = (path: CascaderValue, opts: CascaderOption[], isLeaf: boolean) => {
    if (props.multiple) {
      const root = props.options ?? [];
      const curRaw = (isArray(value()) ? value() : []) as CascaderValue[];
      const targetOpt = opts[opts.length - 1];
      if (targetOpt?.disableCheckbox) return;
      if (props.changeOnSelect) {
        const key = pathKey(path);
        const exists = curRaw.some((p) => pathKey(p) === key);
        if (!exists && props.maxCount !== undefined && curRaw.length >= props.maxCount) return;
        const next = exists ? curRaw.filter((p) => pathKey(p) !== key) : [...curRaw, path];
        setValue(next);
        formItem.emitChange(next);
        if (autoClearSearch()) clearSearch();
        props.onChange?.(
          next,
          next.map((p) => findOptionsByPath(root, p, vk(), ck()))
        );
        return;
      }
      const curLeaves = expandPathsToLeaves(root, curRaw, vk(), ck());
      const leafPaths = targetOpt ? collectLeafPaths(targetOpt, path, vk(), ck()) : [path];
      if (leafPaths.length === 0) return;
      const curMap = new Map(curLeaves.map((p) => [pathKey(p), p]));
      const allSelected = leafPaths.every((lp) => curMap.has(pathKey(lp)));
      if (allSelected) {
        for (const lp of leafPaths) curMap.delete(pathKey(lp));
      } else {
        for (const lp of leafPaths) curMap.set(pathKey(lp), lp);
      }
      const next = collapseByStrategy(root, Array.from(curMap.values()), vk(), ck(), strategy());
      if (!allSelected && props.maxCount !== undefined && next.length > props.maxCount) return;
      setValue(next);
      formItem.emitChange(next);
      if (autoClearSearch()) clearSearch();
      props.onChange?.(
        next,
        next.map((p) => findOptionsByPath(root, p, vk(), ck()))
      );
    } else {
      setValue(path);
      formItem.emitChange(path);
      props.onChange?.(path, opts);
      if (isLeaf) {
        clearSearch();
        setOpen(false);
      }
    }
  };

  const getCascaderColumns = (path: CascaderValue): CascaderOption[][] => {
    const cols: CascaderOption[][] = [props.options ?? []];
    let cur = props.options ?? [];
    for (const seg of path) {
      const found = cur.find((o) => getField(o, vk()) === seg);
      const kids = found ? getField<CascaderOption[] | undefined>(found, ck()) : undefined;
      if (kids && kids.length > 0) {
        cols.push(kids);
        cur = kids;
      } else {
        break;
      }
    }
    return cols;
  };

  const highlightRegex = createMemo(() => {
    const q = currentSearch().trim();
    if (!q) return null;
    const escaped = q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    return new RegExp(`(${escaped})`, "gi");
  });

  const renderHighlightedSearchText = (text: string, query: string): JSX.Element => {
    const q = query.trim();
    if (!q) return text;
    const re =
      q === currentSearch().trim()
        ? highlightRegex()
        : new RegExp(`(${q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")})`, "gi");
    if (!re) return text;
    const parts = text.split(re);
    const ql = q.toLowerCase();
    return (
      <>
        {parts.map((part) =>
          part.toLowerCase() === ql ? (
            <span class={`${cascPrefix()}-menu-item-keyword`}>{part}</span>
          ) : (
            part
          )
        )}
      </>
    );
  };

  const handleKeyDown = (e: KeyboardEvent) => {
    if (formItem.disabled()) return;
    if (e.key === "Backspace" && props.multiple && !currentSearch() && multiValues().length > 0) {
      const cur = multiValues();
      removeMultiplePath(cur[cur.length - 1]);
      return;
    }
    if (e.key === "Escape" && open()) {
      e.preventDefault();
      e.stopPropagation();
      markOverlayEscapeHandled();
      setOpen(false);
      clearSearch();
      return;
    }
    if (!open()) {
      if (e.key === "ArrowDown" || e.key === "Enter") {
        e.preventDefault();
        setOpen(true);
        if (activePath().length === 0) {
          const firstEnabled = (props.options ?? []).find((o) => !o.disabled);
          if (firstEnabled) setActivePath([getField<string | number>(firstEnabled, vk())]);
        }
      }
      return;
    }

    // Search mode keyboard navigation
    if (currentSearch().trim()) {
      const results = searchPaths();
      if (results.length === 0) return;
      const enabledSearchIdx: number[] = [];
      for (let i = 0; i < results.length; i++) {
        if (!results[i].disabled) enabledSearchIdx.push(i);
      }
      if (enabledSearchIdx.length === 0) return;
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        const pos = enabledSearchIdx.indexOf(searchActiveIdx());
        const nextPos =
          pos === -1
            ? e.key === "ArrowDown"
              ? 0
              : enabledSearchIdx.length - 1
            : (pos + (e.key === "ArrowDown" ? 1 : -1) + enabledSearchIdx.length) %
              enabledSearchIdx.length;
        setSearchActiveIdx(enabledSearchIdx[nextPos]);
      } else if (e.key === "Home") {
        e.preventDefault();
        setSearchActiveIdx(enabledSearchIdx[0]);
      } else if (e.key === "End") {
        e.preventDefault();
        setSearchActiveIdx(enabledSearchIdx[enabledSearchIdx.length - 1]);
      } else if (e.key === "Enter") {
        e.preventDefault();
        const idx = searchActiveIdx();
        const entry =
          idx >= 0 && idx < results.length && !results[idx].disabled
            ? results[idx]
            : results[enabledSearchIdx[0]];
        if (entry && !entry.disabled) handleSelectPath(entry.path, entry.opts, true);
      }
      return;
    }

    // Multi-column menu keyboard navigation
    const path = activePath();
    const cols = getCascaderColumns(path);
    const colIdx = path.length > 0 ? Math.min(path.length - 1, cols.length - 1) : 0;
    const col = cols[colIdx] ?? [];
    const enabledIndices: number[] = [];
    for (let i = 0; i < col.length; i++) {
      if (!col[i].disabled) enabledIndices.push(i);
    }

    const isRTL = config().direction === "rtl";
    const expandKey = isRTL ? "ArrowLeft" : "ArrowRight";
    const collapseKey = isRTL ? "ArrowRight" : "ArrowLeft";

    if (e.key === "ArrowDown" || e.key === "ArrowUp" || e.key === "Home" || e.key === "End") {
      if (enabledIndices.length === 0) return;
      e.preventDefault();
      let nextPos: number;
      if (e.key === "Home") {
        nextPos = 0;
      } else if (e.key === "End") {
        nextPos = enabledIndices.length - 1;
      } else {
        const curVal = path[colIdx];
        const curRawIdx = col.findIndex((o) => getField(o, vk()) === curVal);
        const curPos = enabledIndices.indexOf(curRawIdx);
        nextPos =
          curPos === -1
            ? e.key === "ArrowDown"
              ? 0
              : enabledIndices.length - 1
            : (curPos + (e.key === "ArrowDown" ? 1 : -1) + enabledIndices.length) %
              enabledIndices.length;
      }
      const nextOpt = col[enabledIndices[nextPos]];
      if (nextOpt) {
        setActivePath([...path.slice(0, colIdx), getField<string | number>(nextOpt, vk())]);
      }
    } else if (e.key === expandKey) {
      if (path.length === 0) return;
      const curOpt = col.find((o) => getField(o, vk()) === path[colIdx]);
      if (!curOpt || curOpt.disabled) return;
      const kids = getField<CascaderOption[] | undefined>(curOpt, ck());
      const firstChild = isArray(kids) ? kids.find((c) => !c.disabled) : undefined;
      if (firstChild) {
        e.preventDefault();
        setActivePath([...path.slice(0, colIdx + 1), getField<string | number>(firstChild, vk())]);
      } else if (curOpt.isLeaf === false && props.loadData && !curOpt.loading) {
        e.preventDefault();
        const opts = findOptionsByPath(props.options ?? [], path.slice(0, colIdx + 1), vk(), ck());
        props.loadData(opts);
      }
    } else if (e.key === collapseKey) {
      if (path.length > 1) {
        e.preventDefault();
        setActivePath(path.slice(0, -1));
      }
    } else if (e.key === "Enter") {
      if (path.length === 0) return;
      const curOpt = col.find((o) => getField(o, vk()) === path[colIdx]);
      if (!curOpt || curOpt.disabled) return;
      e.preventDefault();
      const selPath = path.slice(0, colIdx + 1);
      const opts = findOptionsByPath(props.options ?? [], selPath, vk(), ck());
      const kids = getField<CascaderOption[] | undefined>(curOpt, ck());
      const hasKids = isArray(kids) && kids.length > 0;
      const isLeaf = curOpt.isLeaf !== undefined ? curOpt.isLeaf : !hasKids;
      if (props.multiple) {
        if (!curOpt.disableCheckbox) handleSelectPath(selPath, opts, isLeaf);
      } else if (isLeaf || props.changeOnSelect) {
        handleSelectPath(selPath, opts, isLeaf);
      } else if (hasKids) {
        const firstChild = kids!.find((c) => !c.disabled);
        if (firstChild) {
          setActivePath([...selPath, getField<string | number>(firstChild, vk())]);
        }
      }
    }
  };

  const allowClearCfg = (): CascaderAllowClearConfig | undefined => {
    const raw = props.allowClear !== undefined ? props.allowClear : cfgPart()?.allowClear;
    return isObject(raw) ? (raw as CascaderAllowClearConfig) : undefined;
  };
  const allowClearEnabled = () => {
    if (allowClearCfg()?.disabled) return false;
    return Boolean(props.allowClear ?? cfgPart()?.allowClear ?? true);
  };
  const hasValue = () => (isArray(value()) ? value().length > 0 : false);
  const canClear = () => Boolean(allowClearEnabled() && hasValue() && !formItem.disabled());
  const multiValues = () =>
    props.multiple && isArray(value()) ? (value() as CascaderValue[]) : [];

  createEffect(
    () => ({
      active: Boolean(props.multiple && props.maxTagCount === "responsive"),
      el: selectorEl(),
    }),
    ({ active, el }) => {
      if (!active || !el) {
        setSelectorWidth(0);
        return;
      }
      const readWidth = (entry?: ResizeObserverEntry) => {
        const w = entry?.contentRect?.width || el.clientWidth || 0;
        setSelectorWidth((prev) => (prev === w ? prev : w));
      };
      readWidth();
      return observeResize(el, (entry) => readWidth(entry));
    }
  );

  createEffect(
    () => size(),
    () => {
      tagWidthCache.clear();
    }
  );

  const effectiveMaxTag = createMemo<number | undefined>(() => {
    if (isNumber(props.maxTagCount)) return props.maxTagCount;
    if (props.maxTagCount === "responsive" && props.multiple) {
      measureTick();
      const all = multiValues();
      return computeResponsiveTagCount(
        selectorWidth(),
        all.map((p) => formatTagText(displayText(p))),
        {
          hasSearch: canSearch(),
          measuredWidths: all.map((p) => tagWidthCache.get(pathKey(p))),
        }
      );
    }
    return undefined;
  });

  const shownMultiValues = createMemo(() => {
    const all = multiValues();
    const limit = effectiveMaxTag();
    return limit !== undefined && all.length > limit ? all.slice(0, limit) : all;
  });

  createEffect(
    () => ({
      active: Boolean(props.multiple && props.maxTagCount === "responsive" && selectorWidth() > 0),
      el: selectorEl(),
      keys: shownMultiValues().map(pathKey),
    }),
    ({ active, el, keys }) => {
      if (!active || !el) return;
      if (measureTagChildren(el, keys, tagWidthCache)) {
        setMeasureTick((n) => n + 1);
      }
    }
  );

  const cascPrefix = () => config().getPrefixCls("cascader", props.prefixCls);

  const searchCheckStateMap = createMemo(() => {
    if (!props.multiple || !currentSearch().trim()) return null;
    if (props.changeOnSelect) return null;
    const leaves = expandPathsToLeaves(props.options ?? [], multiValues(), vk(), ck());
    return buildCascaderCheckStateMap(
      props.options ?? [],
      new Set(leaves.map(pathKey)),
      vk(),
      ck()
    );
  });
  const searchExactSelectedSet = createMemo(() => {
    if (!props.multiple || !props.changeOnSelect || !currentSearch().trim()) {
      return new Set<string>();
    }
    return new Set(multiValues().map(pathKey));
  });

  const renderOverlay = () => {
    const content = (
      <NoFormStyle override status>
        <Show
          when={!currentSearch().trim()}
          fallback={
            <div
              class={semantic.cls("popup.list", `${cascPrefix()}-search-list`)}
              style={semantic.sty("popup.list")}
            >
              <Show
                when={searchPaths().length > 0}
                fallback={
                  <div class={`${cascPrefix()}-menu-empty`}>
                    {(() => {
                      if (props.notFoundContent !== undefined) return props.notFoundContent;
                      const customEmpty = config().renderEmpty?.("Cascader");
                      return customEmpty !== undefined ? (
                        customEmpty
                      ) : (
                        <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} />
                      );
                    })()}
                  </div>
                }
              >
                <For each={searchPaths()} keyed={(entry) => pathKey(entry.path)}>
                  {(entry, idx) => {
                    const entryKey = () => pathKey(entry().path);
                    const checkState = () => {
                      if (!props.multiple) return { checked: false, indeterminate: false };
                      if (props.changeOnSelect) {
                        return {
                          checked: searchExactSelectedSet().has(entryKey()),
                          indeterminate: false,
                        };
                      }
                      return (
                        searchCheckStateMap()?.get(entryKey()) ?? {
                          checked: false,
                          indeterminate: false,
                        }
                      );
                    };
                    const isSingleSelected = () =>
                      !props.multiple &&
                      isArray(value()) &&
                      pathKey(value() as CascaderValue) === entryKey();
                    const isSelected = () =>
                      props.multiple ? checkState().checked : isSingleSelected();
                    return (
                      <div
                        role="menuitem"
                        aria-disabled={entry().disabled ? "true" : undefined}
                        aria-selected={!props.multiple && isSelected() ? "true" : undefined}
                        aria-checked={
                          props.multiple
                            ? checkState().indeterminate
                              ? "mixed"
                              : checkState().checked
                                ? "true"
                                : "false"
                            : undefined
                        }
                        class={semantic.cls(
                          "popup.listItem",
                          `${cascPrefix()}-menu-item`,
                          idx() === searchActiveIdx() &&
                            !entry().disabled &&
                            `${cascPrefix()}-menu-item-active`,
                          isSelected() && `${cascPrefix()}-menu-item-selected`,
                          entry().disabled && `${cascPrefix()}-menu-item-disabled`
                        )}
                        style={semantic.sty("popup.listItem")}
                        onMouseEnter={() => {
                          if (!entry().disabled) setSearchActiveIdx(idx());
                        }}
                        onClick={() => {
                          if (!entry().disabled) handleSelectPath(entry().path, entry().opts, true);
                        }}
                      >
                        <Show when={props.multiple}>
                          <span onClick={(e) => e.stopPropagation()}>
                            <Checkbox
                              checked={checkState().checked}
                              indeterminate={checkState().indeterminate}
                              disabled={Boolean(
                                entry().disabled ||
                                entry().opts[entry().opts.length - 1]?.disableCheckbox
                              )}
                              onChange={() => {
                                if (!entry().disabled)
                                  handleSelectPath(entry().path, entry().opts, true);
                              }}
                            />
                          </span>
                        </Show>
                        <span class={`${cascPrefix()}-menu-item-content`}>
                          {searchCfg()?.render
                            ? searchCfg()!.render!(currentSearch(), entry().opts)
                            : renderHighlightedSearchText(entry().text, currentSearch())}
                        </span>
                      </div>
                    );
                  }}
                </For>
              </Show>
            </div>
          }
        >
          <CascaderPanel
            prefixCls={props.prefixCls}
            options={props.options ?? []}
            fieldNames={props.fieldNames}
            value={value()}
            activePath={activePath()}
            onActivePathChange={setActivePath}
            multiple={props.multiple}
            showCheckedStrategy={props.showCheckedStrategy}
            expandTrigger={props.expandTrigger}
            changeOnSelect={props.changeOnSelect}
            expandIcon={props.expandIcon ?? cfgPart()?.expandIcon}
            loadingIcon={props.loadingIcon ?? cfgPart()?.loadingIcon}
            notFoundContent={
              props.notFoundContent !== undefined
                ? props.notFoundContent
                : config().renderEmpty?.("Cascader")
            }
            optionRender={props.optionRender}
            loadData={props.loadData}
            onSelectPath={handleSelectPath}
            columnCls={cx(semantic.cls("column"), semantic.cls("popup.list"))}
            columnSty={mergeStyle(semantic.sty("column"), semantic.sty("popup.list"))}
            optionCls={cx(semantic.cls("option"), semantic.cls("popup.listItem"))}
            optionSty={mergeStyle(semantic.sty("option"), semantic.sty("popup.listItem"))}
          />
        </Show>
      </NoFormStyle>
    );
    const renderPopup = props.popupRender ?? props.dropdownRender;
    return renderPopup ? renderPopup(content) : content;
  };

  const renderSuffix = () => {
    if (typeof props.suffix === "function") {
      return props.suffix({
        open: open(),
        searchValue: currentSearch(),
        focused: focused(),
        showSearch: canSearch(),
      });
    }
    if (props.suffixIcon !== undefined) return props.suffixIcon;
    if (props.suffix !== undefined) return props.suffix;
    if (cfgPart()?.suffix !== undefined) return cfgPart()?.suffix;
    if (cfgPart()?.suffixIcon !== undefined) return cfgPart()?.suffixIcon;
    if (canSearch() && open() && (searchCfg()?.searchIcon ?? cfgPart()?.searchIcon)) {
      return searchCfg()?.searchIcon ?? cfgPart()?.searchIcon;
    }
    if (canSearch() && open()) return <Search size={12} />;
    return <ChevronDown size={13} />;
  };

  return (
    <Popup
      open={open() && !formItem.disabled()}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) clearSearch();
      }}
      placement={props.placement ?? "bottomLeft"}
      trigger="click"
      toggleOnTriggerClick={Boolean(props.children) || !canSearch()}
      matchTriggerWidth={
        Boolean(currentSearch().trim()) && searchCfg()?.matchInputWidth !== false ? true : undefined
      }
      getPopupContainer={props.getPopupContainer}
      motion="slide"
      block={!props.children}
      disabled={formItem.disabled()}
      overlayId={popupId}
      overlayClass={semantic.cls(
        "popup.root",
        `${cascPrefix()}-dropdown`,
        config().direction === "rtl" && `${cascPrefix()}-dropdown-rtl`
      )}
      overlayStyle={semantic.sty("popup.root")}
      overlay={renderOverlay}
    >
      <Show
        when={!props.children}
        fallback={
          <span class={semantic.cls("root")} style={semantic.sty("root")}>
            {props.children}
          </span>
        }
      >
        <div
          ref={(el) => {
            comboboxRef = el;
          }}
          id={canSearch() ? undefined : formItem.id()}
          role="combobox"
          aria-expanded={open() ? "true" : "false"}
          aria-haspopup="listbox"
          aria-controls={open() ? popupId : undefined}
          aria-disabled={formItem.disabled() ? "true" : undefined}
          aria-invalid={formItem.ariaInvalid()}
          aria-describedby={formItem.ariaDescribedBy()}
          tabindex={formItem.disabled() ? -1 : (props.tabIndex ?? 0)}
          class={semantic.cls(
            "root",
            prefix(),
            cascPrefix(),
            `${prefix()}-${size()}`,
            `${prefix()}-variant-${formItem.variant()}`,
            !props.multiple && `${prefix()}-single`,
            props.multiple && `${prefix()}-multiple`,
            canClear() && `${prefix()}-has-clear`,
            formItem.hasFeedback() && `${prefix()}-has-feedback`,
            open() && `${prefix()}-open`,
            formItem.status() && `${prefix()}-status-${formItem.status()}`,
            formItem.disabled() && `${prefix()}-disabled`,
            config().direction === "rtl" && `${prefix()}-rtl`
          )}
          style={semantic.sty("root")}
          onFocus={() => setFocused(true)}
          onBlur={() => {
            setFocused(false);
            formItem.emitBlur();
          }}
          onKeyDown={handleKeyDown}
        >
          <Show when={props.prefix !== undefined}>
            <span
              class={semantic.cls("prefix", `${prefix()}-prefix`)}
              style={semantic.sty("prefix")}
            >
              {props.prefix}
            </span>
          </Show>

          <div
            ref={setSelectorEl}
            class={semantic.cls("content", `${prefix()}-selector`)}
            style={
              props.maxTagCount === "responsive"
                ? mergeStyle({ "flex-wrap": "nowrap" }, semantic.sty("content"))
                : semantic.sty("content")
            }
          >
            <Show when={props.multiple}>
              <For each={shownMultiValues()} keyed={(path) => pathKey(path)}>
                {(path) => {
                  const removePath = () => removeMultiplePath(path());
                  const label = () => formatTagText(displayText(path()));
                  return (
                    <Show
                      when={!props.tagRender}
                      fallback={props.tagRender!({
                        label: label(),
                        value: pathKey(path()),
                        closable: !formItem.disabled(),
                        onClose: removePath,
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
                        closable={!formItem.disabled()}
                        closeIcon={props.removeIcon ?? cfgPart()?.removeIcon}
                        bordered={false}
                        onClose={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          removePath();
                        }}
                      >
                        <span
                          class={semantic.cls("itemContent")}
                          style={semantic.sty("itemContent")}
                        >
                          {label()}
                        </span>
                      </Tag>
                    </Show>
                  );
                }}
              </For>
              <Show
                when={effectiveMaxTag() !== undefined && multiValues().length > effectiveMaxTag()!}
              >
                <Tag bordered={false}>
                  {typeof props.maxTagPlaceholder === "function"
                    ? props.maxTagPlaceholder(
                        multiValues()
                          .slice(effectiveMaxTag()!)
                          .flatMap((p) => findOptionsByPath(props.options ?? [], p, vk(), ck()))
                      )
                    : (props.maxTagPlaceholder ??
                      `+ ${multiValues().length - effectiveMaxTag()!} ...`)}
                </Tag>
              </Show>
            </Show>

            <Show when={!props.multiple && hasValue() && !currentSearch()}>
              <span
                class={cx(
                  `${prefix()}-selection-item`,
                  open() && `${prefix()}-selection-item-open`,
                  open() && canSearch() && `${prefix()}-selection-item-searching`
                )}
              >
                {displayText(value() as CascaderValue)}
              </span>
            </Show>

            <Show when={canSearch()}>
              <input
                ref={(el) => {
                  searchInputRef = el;
                }}
                id={formItem.id()}
                type="text"
                tabindex={props.tabIndex}
                class={semantic.cls("input", `${prefix()}-search-input`)}
                style={semantic.sty("input")}
                value={currentSearch()}
                disabled={formItem.disabled()}
                placeholder={
                  !hasValue() && (props.placeholder === undefined || isString(props.placeholder))
                    ? isString(props.placeholder)
                      ? props.placeholder
                      : locale().placeholder
                    : ""
                }
                onInput={(e) => {
                  const v = e.currentTarget.value;
                  setSearch(v);
                  setSearchActiveIdx(0);
                  emitSearch(v);
                  if (!open()) setOpen(true);
                }}
                onClick={(e) => {
                  if (open()) e.stopPropagation();
                }}
              />
            </Show>

            <Show
              when={
                !hasValue() &&
                (!canSearch() ||
                  (props.placeholder !== undefined &&
                    !isString(props.placeholder) &&
                    !currentSearch()))
              }
            >
              <span
                class={semantic.cls(
                  "placeholder",
                  `${prefix()}-selection-placeholder`,
                  canSearch() && `${prefix()}-selection-placeholder-overlay`
                )}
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
              <span
                class={cx(
                  `${prefix()}-arrow`,
                  open() &&
                    !(props.suffixIcon ?? props.suffix ?? cfgPart()?.suffixIcon) &&
                    `${prefix()}-arrow-open`
                )}
              >
                {renderSuffix()}
              </span>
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
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setValue([]);
                    formItem.emitChange([]);
                    props.onChange?.([], []);
                    clearSearch();
                    props.onClear?.();
                  }}
                >
                  {allowClearCfg()?.clearIcon ?? props.clearIcon ?? cfgPart()?.clearIcon ?? (
                    <CloseCircleFilled size={13} />
                  )}
                </button>
              </Show>
            </span>
          </span>
        </div>
      </Show>
    </Popup>
  );
}

export const Cascader = Object.assign(CascaderBase, {
  Panel: CascaderPanel,
  SHOW_PARENT: "SHOW_PARENT" as const,
  SHOW_CHILD: "SHOW_CHILD" as const,
});
export { CascaderPanel };
export default Cascader;
