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
  buildTreeKeyMaps,
  conductCheck,
  convertSimpleDataToTree,
  cx,
  filterCheckedKeysByStrategy,
  flattenVisibleTree,
  getTreeNodeKey,
  getTreeNodeTitle,
  isArray,
  isNullish,
  isNumber,
  isObject,
  isString,
  markOverlayEscapeHandled,
  mergeStyle,
  resolveSemantic,
  type TreeFieldNames,
  type TreeKey,
  type TreeNodeBase,
} from "_utils/index";
import { ChevronDown, CloseCircleFilled, Search } from "_icon";
import { useComponentConfig, useConfig } from "_hooks/useConfig";
import { useControlledState } from "_hooks/useControlledState";
import { observeResize } from "_hooks/useResizeObserver";
import { useFormItemControl } from "../form/useFormItem";
import { useLocale } from "_hooks/useLocale";
import { normalizeSize } from "../config-provider/context";
import { Popup } from "../_internal/Popup";
import { Tree, type DataNode } from "../tree";
import { Tag } from "../tag";
import { Empty } from "../empty";
import { computeResponsiveTagCount, measureTagChildren } from "../select/helpers";
import type {
  TreeSelectAllowClearConfig,
  TreeSelectProps,
  TreeSelectRef,
  TreeSelectSearchConfig,
} from "./types";
import "../select/style/index.less";
import "./style/index.less";

interface TreeLabeledValue {
  value: TreeKey;
  label?: JSX.Element;
}

interface TreeSelectChangeExtra {
  triggerValue?: TreeKey;
  triggerNode?: DataNode;
  selected?: boolean;
  checked?: boolean;
  clear?: boolean;
  allCheckedNodes?: DataNode[];
}

function TreeSelectTreeNode(_props: Record<string, any>) {
  return null;
}

function TreeSelectBase(props: TreeSelectProps) {
  const config = useConfig();
  const cfgPart = useComponentConfig("treeSelect");
  const locale = useLocale("Select");
  const effectiveVariant = () =>
    props.variant ?? (props.bordered === false ? "borderless" : undefined) ?? cfgPart()?.variant;
  const formItem = useFormItemControl({
    size: () => props.size,
    disabled: () => props.disabled,
    variant: effectiveVariant,
    status: () => props.status,
    id: () => props.id,
  });
  const semantic = resolveSemantic(cfgPart, () => props);
  const prefix = () => config().getPrefixCls("select", props.prefixCls);
  const tsPrefix = () => config().getPrefixCls("tree-select", props.prefixCls);
  const size = () => normalizeSize(formItem.size());
  const popupId = `${createUniqueId()}_list`;

  const isMulti = () => Boolean(props.multiple || props.treeCheckable);
  const isLabeledMode = () => Boolean(props.labelInValue || props.treeCheckStrictly);
  const rawShowSearch = () =>
    props.showSearch !== undefined ? props.showSearch : cfgPart()?.showSearch;
  const searchCfg = (): TreeSelectSearchConfig | undefined => {
    const raw = rawShowSearch();
    return isObject(raw) ? (raw as TreeSelectSearchConfig) : undefined;
  };
  const canSearch = () => {
    const raw = rawShowSearch();
    if (isObject(raw)) return true;
    return Boolean(raw);
  };
  const effectiveSearchIcon = () =>
    (searchCfg() as { searchIcon?: JSX.Element } | undefined)?.searchIcon ?? cfgPart()?.searchIcon;
  const autoClearSearch = () =>
    searchCfg()?.autoClearSearchValue ?? props.autoClearSearchValue ?? true;
  const effectiveFilterTreeNode = () => searchCfg()?.filterTreeNode ?? props.filterTreeNode;
  const effectiveFilterProp = () => searchCfg()?.treeNodeFilterProp ?? props.treeNodeFilterProp;

  const resolvedFieldNames = createMemo<TreeFieldNames>(() => ({
    key: props.fieldNames?.value ?? props.fieldNames?.key ?? "value",
    title: props.fieldNames?.label ?? props.fieldNames?.title ?? "title",
    children: props.fieldNames?.children ?? "children",
  }));

  const normalizedData = createMemo<DataNode[]>(() => {
    const raw = (props.treeData ?? []) as DataNode[];
    if (props.treeDataSimpleMode) {
      const cfg = isObject(props.treeDataSimpleMode) ? props.treeDataSimpleMode : {};
      return convertSimpleDataToTree(
        raw as unknown as Array<{
          id?: TreeKey;
          pId?: TreeKey | null;
          value?: TreeKey;
          title?: unknown;
        }>,
        cfg
      ) as unknown as DataNode[];
    }
    return raw;
  });

  const maps = createMemo(() => buildTreeKeyMaps(normalizedData(), resolvedFieldNames()));

  const [open, setOpen] = useControlledState<boolean>({
    value: () => props.open,
    defaultValue: untrack(() => Boolean(props.defaultOpen)),
    onChange: (next) => props.onOpenChange?.(next),
  });

  const [value, setValue] = useControlledState<unknown>({
    value: () => formItem.getValue(props.value),
    isControlled: () => formItem.isControlled(props.value),
    defaultValue: untrack(() =>
      props.defaultValue !== undefined ? props.defaultValue : isMulti() ? [] : undefined
    ),
  });

  const [search, setSearch] = createSignal("");
  const [focused, setFocused] = createSignal(false);
  const [activeNodeKey, setActiveNodeKey] = createSignal<TreeKey | null>(null);
  const [selectorEl, setSelectorEl] = createSignal<HTMLDivElement | undefined>();
  const [selectorWidth, setSelectorWidth] = createSignal(0);
  const [measureTick, setMeasureTick] = createSignal(0);
  const labeledCache = new Map<TreeKey, JSX.Element>();
  const tagWidthCache = new Map<string, number>();
  const [innerExpanded, setInnerExpanded] = createSignal<TreeKey[]>(
    untrack(
      () => props.treeDefaultExpandedKeys ?? (props.treeDefaultExpandAll ? maps().allKeys : [])
    )
  );
  let comboboxRef: HTMLDivElement | undefined;
  let searchInputRef: HTMLInputElement | undefined;
  let popupScrollRef: HTMLDivElement | undefined;

  const currentSearch = () => searchCfg()?.searchValue ?? props.searchValue ?? search();
  const emitSearch = (val: string) => {
    searchCfg()?.onSearch?.(val);
    props.onSearch?.(val);
  };

  const refApi: TreeSelectRef = {
    focus: () => (canSearch() ? searchInputRef : comboboxRef)?.focus(),
    blur: () => (canSearch() ? searchInputRef : comboboxRef)?.blur(),
  };
  onSettled(() => {
    if (typeof props.ref === "function") props.ref(refApi);
    return () => {
      comboboxRef = undefined;
      searchInputRef = undefined;
    };
  });

  const selectedList = createMemo<TreeKey[]>(() => {
    const v = value();
    if (isNullish(v)) return [];
    const arr = isArray(v) ? v : [v];
    return arr.map((item) => {
      if (isObject(item) && "value" in item) {
        const lv = item as TreeLabeledValue;
        if (lv.label !== undefined) {
          labeledCache.set(lv.value, lv.label);
        }
        return lv.value;
      }
      return item as TreeKey;
    });
  });

  const checkedSet = createMemo<Set<TreeKey>>(() => {
    const sel = selectedList();
    if (!props.treeCheckable || props.treeCheckStrictly) {
      return new Set(sel);
    }
    return new Set(conductCheck(sel, maps()).checkedKeys);
  });

  const getLabel = (key: TreeKey): JSX.Element => {
    const node = maps().nodeMap.get(key) as Record<string, unknown> | undefined;
    if (node) {
      if (props.treeNodeLabelProp && node[props.treeNodeLabelProp] !== undefined) {
        return node[props.treeNodeLabelProp] as JSX.Element;
      }
      const title = getTreeNodeTitle(node as DataNode, resolvedFieldNames()) as JSX.Element;
      if (title !== undefined) return title;
    }
    if (labeledCache.has(key)) return labeledCache.get(key)!;
    return String(key);
  };

  const formatTagText = (label: JSX.Element): JSX.Element => {
    const maxLen = props.maxTagTextLength;
    if (maxLen !== undefined && isString(label) && label.length > maxLen) {
      return `${label.slice(0, maxLen)}...`;
    }
    return label;
  };

  const isMaxCountEffective = () => {
    if (props.maxCount === undefined || !isMulti()) return false;
    if (props.treeCheckable && !props.treeCheckStrictly) {
      const strat = props.showCheckedStrategy ?? "SHOW_CHILD";
      if (strat === "SHOW_ALL" || strat === "SHOW_PARENT") return false;
    }
    return true;
  };

  const commitValue = (
    next: TreeKey | TreeKey[] | undefined,
    extra: TreeSelectChangeExtra = {}
  ) => {
    const keys: TreeKey[] = isArray(next) ? next : next !== undefined ? [next] : [];
    const labelList = keys.map((k) => {
      const lbl = getLabel(k);
      labeledCache.set(k, lbl);
      return lbl;
    });
    let outVal: unknown;
    if (isLabeledMode()) {
      if (isMulti()) {
        outVal = keys.map((k, idx) => ({ value: k, label: labelList[idx] }));
      } else {
        outVal = keys.length === 0 ? undefined : { value: keys[0], label: labelList[0] };
      }
    } else if (isMulti()) {
      outVal = keys;
    } else {
      outVal = keys.length === 0 ? undefined : keys[0];
    }
    const extraObj: TreeSelectChangeExtra = props.treeCheckable
      ? {
          ...extra,
          allCheckedNodes: keys.map((k) => maps().nodeMap.get(k)).filter(Boolean) as DataNode[],
        }
      : { ...extra };
    setValue(outVal);
    formItem.emitChange(outVal);
    (
      props.onChange as
        | ((val: unknown, labels: JSX.Element[], changeExtra: TreeSelectChangeExtra) => void)
        | undefined
    )?.(outVal, labelList, extraObj);
  };

  const filteredTreeResult = createMemo<{ data: DataNode[]; searchExpandedKeys: TreeKey[] }>(() => {
    const q = currentSearch().trim();
    const fNode = effectiveFilterTreeNode();
    if (!q || fNode === false) return { data: normalizedData(), searchExpandedKeys: [] };
    const ql = q.toLowerCase();
    const fn = resolvedFieldNames();
    const childKey = fn.children ?? "children";
    const filterProp = effectiveFilterProp();
    const searchExpandedKeys: TreeKey[] = [];
    const filter = (nodes: DataNode[], posPrefix: string): DataNode[] => {
      const out: DataNode[] = [];
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        const pos = `${posPrefix}-${i}`;
        let match = false;
        if (typeof fNode === "function") {
          match = fNode(q, n);
        } else if (filterProp) {
          match = String((n as Record<string, unknown>)[filterProp] ?? "")
            .toLowerCase()
            .includes(ql);
        } else {
          match = String(getTreeNodeTitle(n, fn) ?? "")
            .toLowerCase()
            .includes(ql);
        }
        const rawKids = (n as Record<string, unknown>)[childKey];
        const kids = isArray(rawKids) ? filter(rawKids as DataNode[], pos) : [];
        if (match || kids.length > 0) {
          searchExpandedKeys.push(getTreeNodeKey(n, fn, pos));
          out.push(kids.length > 0 ? { ...n, [childKey]: kids } : n);
        }
      }
      return out;
    };
    return { data: filter(normalizedData(), "0"), searchExpandedKeys };
  });
  const filteredData = () => filteredTreeResult().data;

  const effectiveExpandedKeys = createMemo<TreeKey[] | undefined>(() => {
    if (props.treeExpandedKeys !== undefined) return props.treeExpandedKeys;
    if (currentSearch().trim()) {
      return filteredTreeResult().searchExpandedKeys;
    }
    return innerExpanded();
  });

  const enabledVisibleNodes = createMemo(() => {
    const expKeys = effectiveExpandedKeys();
    const expandedSet = new Set<TreeKey>(expKeys ?? []);
    const expandAll = Boolean(
      props.treeDefaultExpandAll &&
      props.treeExpandedKeys === undefined &&
      !currentSearch().trim() &&
      (expKeys === undefined || expKeys.length === maps().allKeys.length)
    );
    return flattenVisibleTree(
      filteredData() as TreeNodeBase[],
      expandedSet,
      resolvedFieldNames(),
      expandAll,
      Boolean(props.loadData)
    ).filter((n) => !n.disabled);
  });

  const removeSelectedKey = (key: TreeKey) => {
    const triggerNode = maps().nodeMap.get(key) as DataNode | undefined;
    const extra: TreeSelectChangeExtra = props.treeCheckable
      ? { triggerValue: key, triggerNode, checked: false }
      : { triggerValue: key, triggerNode, selected: false };
    if (props.treeCheckable && !props.treeCheckStrictly) {
      const nextFull = conductCheck(selectedList(), maps(), {
        key,
        checked: false,
      }).checkedKeys;
      commitValue(
        filterCheckedKeysByStrategy(nextFull, maps(), props.showCheckedStrategy ?? "SHOW_CHILD"),
        extra
      );
    } else {
      commitValue(
        selectedList().filter((x) => x !== key),
        extra
      );
    }
  };

  createEffect(
    () => ({ isOpen: open(), active: activeNodeKey() }),
    ({ isOpen, active }) => {
      if (!popupScrollRef) return;
      const cls = `${untrack(tsPrefix)}-item-active`;
      const prev = popupScrollRef.querySelectorAll(`.${cls}`);
      prev.forEach((el) => el.classList.remove(cls));
      if (!isOpen || active === null) return;
      const nodes = untrack(enabledVisibleNodes);
      const idx = nodes.findIndex((n) => n.key === active);
      if (idx < 0) return;
      const targetKey = String(active);
      const items = popupScrollRef.querySelectorAll<HTMLElement>('[role="treeitem"]');
      const byAttr = Array.from(items).find(
        (el) =>
          el.getAttribute("data-key") === targetKey ||
          el.getAttribute("data-node-key") === targetKey
      );
      const target =
        byAttr ??
        untrack(() => {
          const expSet = new Set<TreeKey>(effectiveExpandedKeys() ?? []);
          const allVisible = flattenVisibleTree(
            filteredData() as TreeNodeBase[],
            expSet,
            resolvedFieldNames(),
            false,
            Boolean(props.loadData)
          );
          const rawIdx = allVisible.findIndex((n) => n.key === active);
          return rawIdx >= 0 ? items[rawIdx] : undefined;
        });
      if (target) {
        target.classList.add(cls);
        target.scrollIntoView?.({ block: "nearest" });
      }
    }
  );

  createEffect(
    () => ({
      active: Boolean(isMulti() && props.maxTagCount === "responsive"),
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

  const visibleTags = createMemo(() => {
    const all = selectedList();
    let maxTag: number | undefined;
    if (isNumber(props.maxTagCount)) {
      maxTag = props.maxTagCount;
    } else if (props.maxTagCount === "responsive" && isMulti()) {
      measureTick();
      maxTag = computeResponsiveTagCount(
        selectorWidth(),
        all.map((k) => formatTagText(getLabel(k))),
        {
          hasSearch: canSearch(),
          measuredWidths: all.map((k) => tagWidthCache.get(`${typeof k}:${String(k)}`)),
        }
      );
    }
    if (maxTag !== undefined && all.length > maxTag) {
      return { shown: all.slice(0, maxTag), omitted: all.slice(maxTag) };
    }
    return { shown: all, omitted: [] };
  });

  createEffect(
    () => ({
      active: Boolean(isMulti() && props.maxTagCount === "responsive" && selectorWidth() > 0),
      el: selectorEl(),
      keys: visibleTags().shown.map((k) => `${typeof k}:${String(k)}`),
    }),
    ({ active, el, keys }) => {
      if (!active || !el) return;
      if (measureTagChildren(el, keys, tagWidthCache)) {
        setMeasureTick((n) => n + 1);
      }
    }
  );

  const allowClearCfg = (): TreeSelectAllowClearConfig | undefined => {
    const raw = props.allowClear !== undefined ? props.allowClear : cfgPart()?.allowClear;
    return isObject(raw) ? (raw as TreeSelectAllowClearConfig) : undefined;
  };
  const canClear = () =>
    Boolean(
      !allowClearCfg()?.disabled &&
      (props.allowClear ?? cfgPart()?.allowClear) &&
      selectedList().length > 0 &&
      !formItem.disabled()
    );

  const renderOverlay = () => {
    const tree = (
      <Show
        when={filteredData().length > 0}
        fallback={
          props.notFoundContent !== undefined
            ? props.notFoundContent
            : (config().renderEmpty?.("TreeSelect") ?? (
                <Empty
                  image={Empty.PRESENTED_IMAGE_SIMPLE}
                  description={locale().notFoundContent}
                />
              ))
        }
      >
        <Tree
          treeData={filteredData() as TreeNodeBase[]}
          fieldNames={resolvedFieldNames()}
          checkable={props.treeCheckable}
          checkStrictly={props.treeCheckStrictly}
          checkedKeys={props.treeCheckable ? selectedList() : undefined}
          selectedKeys={!props.treeCheckable ? selectedList() : []}
          multiple={props.multiple}
          expandedKeys={effectiveExpandedKeys()}
          defaultExpandedKeys={props.treeDefaultExpandedKeys}
          defaultExpandAll={props.treeDefaultExpandAll}
          loadedKeys={props.treeLoadedKeys}
          showLine={props.treeLine}
          showIcon={props.treeIcon}
          switcherIcon={props.switcherIcon ?? cfgPart()?.switcherIcon}
          expandAction={props.treeExpandAction}
          virtual={props.virtual ?? config().virtual ?? true}
          height={props.listHeight ?? 256}
          blockNode
          titleRender={props.treeTitleRender as ((n: TreeNodeBase) => JSX.Element) | undefined}
          classes={{
            item: cx(semantic.cls("item"), semantic.cls("popup.item")),
            itemSwitcher: semantic.cls("popup.itemSwitcher"),
            itemTitle: semantic.cls("popup.itemTitle"),
          }}
          styles={{
            item: mergeStyle(semantic.sty("item"), semantic.sty("popup.item")),
            itemSwitcher: semantic.sty("popup.itemSwitcher"),
            itemTitle: semantic.sty("popup.itemTitle"),
          }}
          loadData={props.loadData as ((n: TreeNodeBase) => Promise<void>) | undefined}
          onExpand={(keys) => {
            if (props.treeExpandedKeys === undefined) setInnerExpanded(keys);
            props.onTreeExpand?.(keys);
          }}
          onCheck={(checked, info) => {
            const rawKeys = Array.isArray(checked) ? checked : checked.checked;
            const nodeKey = (info?.node?.[resolvedFieldNames().key ?? "key"] ?? info?.node?.key) as
              | TreeKey
              | undefined;
            const extra: TreeSelectChangeExtra = {
              triggerValue: nodeKey,
              triggerNode: info?.node as DataNode | undefined,
              checked: Boolean(info?.checked),
            };
            if (props.treeCheckStrictly) {
              if (
                isMaxCountEffective() &&
                rawKeys.length > selectedList().length &&
                rawKeys.length > props.maxCount!
              ) {
                return;
              }
              commitValue(rawKeys, extra);
              if (autoClearSearch()) setSearch("");
              return;
            }
            const fullResult =
              nodeKey !== undefined && currentSearch().trim()
                ? conductCheck(selectedList(), maps(), {
                    key: nodeKey,
                    checked: Boolean(info?.checked),
                  }).checkedKeys
                : conductCheck(rawKeys, maps()).checkedKeys;
            const finalKeys = filterCheckedKeysByStrategy(
              fullResult,
              maps(),
              props.showCheckedStrategy ?? "SHOW_CHILD"
            );
            if (
              isMaxCountEffective() &&
              finalKeys.length > selectedList().length &&
              finalKeys.length > props.maxCount!
            ) {
              return;
            }
            commitValue(finalKeys, extra);
            if (autoClearSearch()) setSearch("");
          }}
          onSelect={(keys, info) => {
            if (props.treeCheckable) return;
            const k = (info.node[resolvedFieldNames().key ?? "key"] ?? info.node.key) as TreeKey;
            props.onSelect?.(k, info.node as DataNode);
            if (isMulti()) {
              if (
                isMaxCountEffective() &&
                keys.length > selectedList().length &&
                keys.length > props.maxCount!
              ) {
                return;
              }
              commitValue(keys, {
                triggerValue: k,
                triggerNode: info.node as DataNode,
                selected: keys.includes(k),
              });
              if (autoClearSearch()) setSearch("");
            } else {
              commitValue(k, {
                triggerValue: k,
                triggerNode: info.node as DataNode,
                selected: true,
              });
              setOpen(false);
            }
          }}
        />
      </Show>
    );
    const renderPopup = props.popupRender ?? props.dropdownRender;
    return renderPopup ? renderPopup(tree) : tree;
  };

  const renderSuffix = () => {
    if (props.showArrow === false) return null;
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
    if (canSearch() && open()) return effectiveSearchIcon() ?? <Search size={12} />;
    return <ChevronDown size={13} />;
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
      toggleOnTriggerClick={!canSearch()}
      motion="slide"
      matchTriggerWidth={props.popupMatchSelectWidth ?? config().popupMatchSelectWidth ?? true}
      getPopupContainer={props.getPopupContainer}
      block
      disabled={formItem.disabled()}
      overlayId={popupId}
      overlayClass={semantic.cls(
        "popup.root",
        `${tsPrefix()}-dropdown`,
        `${prefix()}-dropdown`,
        config().direction === "rtl" && `${tsPrefix()}-dropdown-rtl`,
        config().direction === "rtl" && `${prefix()}-dropdown-rtl`
      )}
      overlayStyle={semantic.sty("popup.root")}
      overlay={() => (
        <div
          ref={(el) => {
            popupScrollRef = el;
          }}
          class={`${tsPrefix()}-popup-scroll`}
          onMouseDown={(e) => {
            if ((e.target as HTMLElement)?.tagName !== "INPUT") {
              e.preventDefault();
            }
          }}
          onScroll={(e) => props.onPopupScroll?.(e)}
        >
          {renderOverlay()}
        </div>
      )}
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
        tabindex={formItem.disabled() || canSearch() ? -1 : (props.tabIndex ?? 0)}
        class={semantic.cls(
          "root",
          prefix(),
          tsPrefix(),
          `${prefix()}-${size()}`,
          `${prefix()}-variant-${formItem.variant()}`,
          !isMulti() && `${prefix()}-single`,
          isMulti() && `${prefix()}-multiple`,
          canSearch() && `${prefix()}-show-search`,
          canClear() && `${prefix()}-has-clear`,
          formItem.hasFeedback() && `${prefix()}-has-feedback`,
          open() && `${prefix()}-open`,
          formItem.status() && `${prefix()}-status-${formItem.status()}`,
          formItem.disabled() && `${prefix()}-disabled`,
          config().direction === "rtl" && `${prefix()}-rtl`,
          config().direction === "rtl" && `${tsPrefix()}-rtl`
        )}
        style={semantic.sty("root")}
        onClick={() => {
          if (!formItem.disabled() && canSearch()) {
            searchInputRef?.focus();
          }
        }}
        onFocus={() => setFocused(true)}
        onBlur={() => {
          setFocused(false);
          formItem.emitBlur();
        }}
        onKeyDown={(e) => {
          if (formItem.disabled()) return;
          if (e.key === "Backspace" && isMulti() && !currentSearch() && selectedList().length > 0) {
            const cur = selectedList();
            removeSelectedKey(cur[cur.length - 1]);
            return;
          }
          if (e.key === "Escape" && open()) {
            e.preventDefault();
            e.stopPropagation();
            markOverlayEscapeHandled();
            setOpen(false);
            setSearch("");
            return;
          }
          if (e.key === "ArrowDown" || e.key === "ArrowUp") {
            e.preventDefault();
            const list = enabledVisibleNodes();
            if (!open()) {
              setOpen(true);
              if (list.length > 0) {
                const sel = selectedList()[0];
                const initial =
                  sel !== undefined && list.some((n) => n.key === sel)
                    ? sel
                    : e.key === "ArrowDown"
                      ? list[0].key
                      : list[list.length - 1].key;
                setActiveNodeKey(initial);
              }
              return;
            }
            if (list.length === 0) return;
            const curIdx = list.findIndex((n) => n.key === activeNodeKey());
            const nextIdx =
              curIdx === -1
                ? e.key === "ArrowDown"
                  ? 0
                  : list.length - 1
                : (curIdx + (e.key === "ArrowDown" ? 1 : -1) + list.length) % list.length;
            setActiveNodeKey(list[nextIdx].key);
            return;
          }
          if (e.key === "Enter" && !e.isComposing) {
            e.preventDefault();
            if (!open()) {
              setOpen(true);
              return;
            }
            const list = enabledVisibleNodes();
            const node = list.find((n) => n.key === activeNodeKey());
            if (!node) return;
            if (props.treeCheckable && !node.disableCheckbox) {
              const curSelected = selectedList();
              const isChecked = checkedSet().has(node.key);
              const extra: TreeSelectChangeExtra = {
                triggerValue: node.key,
                triggerNode: node.data as DataNode,
                checked: !isChecked,
              };
              if (props.treeCheckStrictly) {
                const next = isChecked
                  ? curSelected.filter((x) => x !== node.key)
                  : [...curSelected, node.key];
                if (
                  isMaxCountEffective() &&
                  next.length > curSelected.length &&
                  next.length > props.maxCount!
                ) {
                  return;
                }
                commitValue(next, extra);
              } else {
                const full = conductCheck(curSelected, maps(), {
                  key: node.key,
                  checked: !isChecked,
                }).checkedKeys;
                const finalKeys = filterCheckedKeysByStrategy(
                  full,
                  maps(),
                  props.showCheckedStrategy ?? "SHOW_CHILD"
                );
                if (
                  isMaxCountEffective() &&
                  finalKeys.length > curSelected.length &&
                  finalKeys.length > props.maxCount!
                ) {
                  return;
                }
                commitValue(finalKeys, extra);
              }
              if (autoClearSearch()) setSearch("");
              return;
            }
            if (node.data.selectable === false) return;
            props.onSelect?.(node.key, node.data as DataNode);
            if (isMulti()) {
              const cur = selectedList();
              const exists = cur.includes(node.key);
              const next = exists ? cur.filter((x) => x !== node.key) : [...cur, node.key];
              if (
                isMaxCountEffective() &&
                next.length > cur.length &&
                next.length > props.maxCount!
              ) {
                return;
              }
              commitValue(next, {
                triggerValue: node.key,
                triggerNode: node.data as DataNode,
                selected: !exists,
              });
              if (autoClearSearch()) setSearch("");
            } else {
              commitValue(node.key, {
                triggerValue: node.key,
                triggerNode: node.data as DataNode,
                selected: true,
              });
              setOpen(false);
            }
          }
        }}
      >
        <Show when={props.prefix !== undefined}>
          <span class={semantic.cls("prefix", `${prefix()}-prefix`)} style={semantic.sty("prefix")}>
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
          <Show when={isMulti()}>
            <For each={visibleTags().shown} keyed={(k) => `${typeof k}:${String(k)}`}>
              {(k) => {
                const removeKey = () => removeSelectedKey(k());
                const label = () => formatTagText(getLabel(k()));
                return (
                  <Show
                    when={!props.tagRender}
                    fallback={props.tagRender!({
                      label: label(),
                      value: k(),
                      closable: !formItem.disabled(),
                      onClose: removeKey,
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
                      closeIcon={cfgPart()?.removeIcon}
                      bordered={false}
                      onClose={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        removeKey();
                      }}
                    >
                      <span class={semantic.cls("itemContent")} style={semantic.sty("itemContent")}>
                        {label()}
                      </span>
                    </Tag>
                  </Show>
                );
              }}
            </For>
            <Show when={visibleTags().omitted.length > 0}>
              <Tag bordered={false}>
                {typeof props.maxTagPlaceholder === "function"
                  ? props.maxTagPlaceholder(
                      visibleTags().omitted.map(
                        (k) =>
                          (maps().nodeMap.get(k) as DataNode | undefined) ??
                          ({ key: k, value: k, title: getLabel(k) } as DataNode)
                      )
                    )
                  : (props.maxTagPlaceholder ?? `+ ${visibleTags().omitted.length} ...`)}
              </Tag>
            </Show>
          </Show>

          <Show when={!isMulti() && selectedList().length > 0 && !currentSearch()}>
            <span
              class={cx(
                `${prefix()}-selection-item`,
                open() && `${prefix()}-selection-item-open`,
                open() && canSearch() && `${prefix()}-selection-item-searching`
              )}
            >
              {getLabel(selectedList()[0])}
            </span>
          </Show>

          <Show when={canSearch()}>
            <input
              ref={(el) => {
                searchInputRef = el;
              }}
              id={formItem.id()}
              type="text"
              autocomplete={cfgPart()?.autoComplete ?? "new-password"}
              tabindex={props.tabIndex}
              class={semantic.cls("input", `${prefix()}-search-input`)}
              style={semantic.sty("input")}
              value={currentSearch()}
              disabled={formItem.disabled()}
              placeholder={
                selectedList().length === 0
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

          <Show when={selectedList().length === 0 && !canSearch()}>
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
            <span
              class={cx(
                `${prefix()}-arrow`,
                open() &&
                  !canSearch() &&
                  !(
                    props.suffixIcon ??
                    props.suffix ??
                    cfgPart()?.suffix ??
                    cfgPart()?.suffixIcon
                  ) &&
                  `${prefix()}-arrow-open`
              )}
            >
              {renderSuffix()}
            </span>
            <Show when={canClear()}>
              <button
                type="button"
                class={`${prefix()}-clear`}
                tabindex={allowClearCfg()?.tabIndex ?? 0}
                aria-label={allowClearCfg()?.label ?? "Clear"}
                onMouseDown={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                }}
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  commitValue(isMulti() ? [] : undefined, { clear: true });
                  setSearch("");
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
    </Popup>
  );
}

export const TreeSelect = Object.assign(TreeSelectBase, {
  TreeNode: TreeSelectTreeNode,
  SHOW_ALL: "SHOW_ALL" as const,
  SHOW_PARENT: "SHOW_PARENT" as const,
  SHOW_CHILD: "SHOW_CHILD" as const,
});
export { TreeSelectTreeNode };

export default TreeSelect;
