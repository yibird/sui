import { createMemo, createSignal, createUniqueId, For, onSettled, Show, untrack } from "solid-js";
import type { JSX } from "@solidjs/web";
import { cx, isArray, isNumber, isObject, isString, resolveSemantic } from "_utils/index";
import { ChevronDownIcon, CloseCircleFilled, SearchIcon } from "_icon";
import { useComponentConfig, useConfig } from "_hooks/useConfig";
import { useControlledState } from "_hooks/useControlledState";
import { NoFormStyle } from "../form/context";
import { useFormItemControl } from "../form/useFormItem";
import { useLocale } from "_hooks/useLocale";
import { normalizeSize } from "../config-provider/context";
import { Popup } from "../_internal/Popup";
import { Tag } from "../tag";
import { Empty } from "../empty";
import {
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
  let comboboxRef: HTMLDivElement | undefined;
  let searchInputRef: HTMLInputElement | undefined;

  const currentSearch = () => searchCfg()?.searchValue ?? props.searchValue ?? search();
  const emitSearch = (v: string) => {
    searchCfg()?.onSearch?.(v);
    props.onSearch?.(v);
  };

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
    return labels.map((l) => String(l ?? "")).join(" / ");
  };

  const formatTagText = (el: JSX.Element): JSX.Element => {
    const maxLen = props.maxTagTextLength;
    if (maxLen !== undefined && isString(el) && el.length > maxLen) {
      return `${el.slice(0, maxLen)}...`;
    }
    return el;
  };

  const handleSelectPath = (path: CascaderValue, opts: CascaderOption[], isLeaf: boolean) => {
    if (props.multiple) {
      const root = props.options ?? [];
      const curRaw = (isArray(value()) ? value() : []) as CascaderValue[];
      const curLeaves = expandPathsToLeaves(root, curRaw, vk(), ck());
      const targetOpt = opts[opts.length - 1];
      if (targetOpt?.disableCheckbox) return;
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
      setValue(next);
      formItem.emitChange(next);
      if (autoClearSearch()) setSearch("");
      props.onChange?.(
        next,
        next.map((p) => findOptionsByPath(root, p, vk(), ck()))
      );
    } else {
      setValue(path);
      formItem.emitChange(path);
      props.onChange?.(path, opts);
      if (isLeaf) {
        setSearch("");
        setOpen(false);
      }
    }
  };

  const handleKeyDown = (e: KeyboardEvent) => {
    if (formItem.disabled()) return;
    if (e.key === "Escape" && open()) {
      e.preventDefault();
      setOpen(false);
      setSearch("");
    } else if ((e.key === "ArrowDown" || e.key === "Enter") && !open()) {
      e.preventDefault();
      setOpen(true);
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

  const numericMaxTag = () => (isNumber(props.maxTagCount) ? props.maxTagCount : undefined);

  const cascPrefix = () => config().getPrefixCls("cascader");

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
                fallback={props.notFoundContent ?? <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} />}
              >
                <For each={searchPaths()} keyed={(entry) => pathKey(entry.path)}>
                  {(entry) => (
                    <div
                      class={semantic.cls("popup.listItem", `${cascPrefix()}-menu-item`)}
                      style={semantic.sty("popup.listItem")}
                      onClick={() => handleSelectPath(entry().path, entry().opts, true)}
                    >
                      {searchCfg()?.render
                        ? searchCfg()!.render!(currentSearch(), entry().opts)
                        : entry().text}
                    </div>
                  )}
                </For>
              </Show>
            </div>
          }
        >
          <CascaderPanel
            options={props.options ?? []}
            fieldNames={props.fieldNames}
            value={value()}
            multiple={props.multiple}
            expandTrigger={props.expandTrigger}
            changeOnSelect={props.changeOnSelect}
            expandIcon={props.expandIcon ?? cfgPart()?.expandIcon}
            loadingIcon={props.loadingIcon ?? cfgPart()?.loadingIcon}
            notFoundContent={props.notFoundContent}
            optionRender={props.optionRender}
            loadData={props.loadData}
            onSelectPath={handleSelectPath}
            columnCls={cx(semantic.cls("column"), semantic.cls("popup.list"))}
            columnSty={semantic.sty("popup.list")}
            optionCls={cx(semantic.cls("option"), semantic.cls("popup.listItem"))}
            optionSty={semantic.sty("popup.listItem")}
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
    if (canSearch() && open()) return <SearchIcon size={12} />;
    return <ChevronDownIcon size={13} />;
  };

  return (
    <Popup
      open={open() && !formItem.disabled()}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) setSearch("");
      }}
      placement={props.placement ?? "bottomLeft"}
      trigger="click"
      toggleOnTriggerClick={Boolean(props.children)}
      getPopupContainer={props.getPopupContainer}
      motion="slide"
      block={!props.children}
      disabled={formItem.disabled()}
      overlayId={popupId}
      overlayClass={semantic.cls("popup.root", `${config().getPrefixCls("cascader")}-dropdown`)}
      overlayStyle={semantic.sty("popup.root")}
      overlay={renderOverlay}
    >
      <Show
        when={!props.children}
        fallback={<span class={semantic.cls("root")}>{props.children}</span>}
      >
        <div
          ref={(el) => {
            comboboxRef = el;
          }}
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
            `${prefix()}-${size()}`,
            `${prefix()}-variant-${formItem.variant()}`,
            props.multiple && `${prefix()}-multiple`,
            canClear() && `${prefix()}-has-clear`,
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
            class={semantic.cls("content", `${prefix()}-selector`)}
            style={semantic.sty("content")}
          >
            <Show when={props.multiple}>
              <For
                each={
                  numericMaxTag() !== undefined
                    ? multiValues().slice(0, numericMaxTag())
                    : multiValues()
                }
                keyed={(path) => pathKey(path)}
              >
                {(path) => {
                  const removePath = () => {
                    const root = props.options ?? [];
                    const curLeaves = expandPathsToLeaves(root, multiValues(), vk(), ck());
                    const targetLeaves = expandPathsToLeaves(root, [path()], vk(), ck());
                    const removeSet = new Set(targetLeaves.map(pathKey));
                    const remaining = curLeaves.filter((p) => !removeSet.has(pathKey(p)));
                    const next = collapseByStrategy(root, remaining, vk(), ck(), strategy());
                    setValue(next);
                    formItem.emitChange(next);
                    props.onChange?.(
                      next,
                      next.map((p) => findOptionsByPath(root, p, vk(), ck()))
                    );
                  };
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
              <Show when={numericMaxTag() !== undefined && multiValues().length > numericMaxTag()!}>
                <Tag bordered={false}>
                  {typeof props.maxTagPlaceholder === "function"
                    ? props.maxTagPlaceholder(
                        multiValues()
                          .slice(numericMaxTag()!)
                          .flatMap((p) => findOptionsByPath(props.options ?? [], p, vk(), ck()))
                      )
                    : (props.maxTagPlaceholder ??
                      `+ ${multiValues().length - numericMaxTag()!} ...`)}
                </Tag>
              </Show>
            </Show>

            <Show when={!props.multiple && hasValue() && !(canSearch() && open())}>
              <span class={`${prefix()}-selection-item`}>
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
                  !hasValue()
                    ? isString(props.placeholder)
                      ? props.placeholder
                      : locale().placeholder
                    : ""
                }
                onInput={(e) => {
                  const v = e.currentTarget.value;
                  setSearch(v);
                  emitSearch(v);
                  if (!open()) setOpen(true);
                }}
                onClick={(e) => {
                  if (open()) e.stopPropagation();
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
                    setSearch("");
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
