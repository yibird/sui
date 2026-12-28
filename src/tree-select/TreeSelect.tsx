import { createMemo, createSignal, createUniqueId, For, onSettled, Show, untrack } from "solid-js";
import type { JSX } from "@solidjs/web";
import {
  buildTreeKeyMaps,
  conductCheck,
  convertSimpleDataToTree,
  cx,
  filterCheckedKeysByStrategy,
  getTreeNodeTitle,
  isArray,
  isNullish,
  isNumber,
  isObject,
  isString,
  mergeStyle,
  resolveSemantic,
  type TreeFieldNames,
  type TreeKey,
  type TreeNodeBase,
} from "_utils/index";
import { ChevronDown, CloseCircleFilled, Search } from "_icon";
import { useComponentConfig, useConfig } from "_hooks/useConfig";
import { useControlledState } from "_hooks/useControlledState";
import { useFormItemControl } from "../form/useFormItem";
import { useLocale } from "_hooks/useLocale";
import { normalizeSize } from "../config-provider/context";
import { Popup } from "../_internal/Popup";
import { Tree, type DataNode } from "../tree";
import { Tag } from "../tag";
import { Empty } from "../empty";
import type {
  TreeSelectAllowClearConfig,
  TreeSelectProps,
  TreeSelectRef,
  TreeSelectSearchConfig,
} from "./types";
import "../select/style/index.less";
import "./style/index.less";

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
  const searchCfg = (): TreeSelectSearchConfig | undefined =>
    isObject(props.showSearch) ? props.showSearch : undefined;
  const canSearch = () => Boolean(props.showSearch);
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

  const [value, setValue] = useControlledState<TreeKey | TreeKey[] | undefined>({
    value: () => formItem.getValue<TreeKey | TreeKey[]>(props.value),
    isControlled: () => formItem.isControlled(props.value),
    defaultValue: untrack(() =>
      props.defaultValue !== undefined ? props.defaultValue : isMulti() ? [] : undefined
    ),
    onChange: (next) => props.onChange?.(next),
  });

  const [search, setSearch] = createSignal("");
  const [focused, setFocused] = createSignal(false);
  const [innerExpanded, setInnerExpanded] = createSignal<TreeKey[]>(
    untrack(
      () => props.treeDefaultExpandedKeys ?? (props.treeDefaultExpandAll ? maps().allKeys : [])
    )
  );
  let comboboxRef: HTMLDivElement | undefined;
  let searchInputRef: HTMLInputElement | undefined;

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
  });

  const selectedList = createMemo<TreeKey[]>(() => {
    const v = value();
    if (isNullish(v)) return [];
    return Array.isArray(v) ? v : [v];
  });

  const getLabel = (key: TreeKey): JSX.Element => {
    const node = maps().nodeMap.get(key) as Record<string, unknown> | undefined;
    if (!node) return String(key);
    if (props.treeNodeLabelProp && node[props.treeNodeLabelProp] !== undefined) {
      return node[props.treeNodeLabelProp] as JSX.Element;
    }
    return getTreeNodeTitle(node as DataNode, resolvedFieldNames()) as JSX.Element;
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

  const commitValue = (next: TreeKey | TreeKey[] | undefined) => {
    setValue(next);
    formItem.emitChange(next);
  };

  const filteredData = createMemo<DataNode[]>(() => {
    const q = currentSearch().trim();
    const fNode = effectiveFilterTreeNode();
    if (!q || fNode === false) return normalizedData();
    const ql = q.toLowerCase();
    const childKey = resolvedFieldNames().children ?? "children";
    const filterProp = effectiveFilterProp();
    const filter = (nodes: DataNode[]): DataNode[] => {
      const out: DataNode[] = [];
      for (const n of nodes) {
        let match = false;
        if (typeof fNode === "function") {
          match = fNode(q, n);
        } else if (filterProp) {
          match = String((n as Record<string, unknown>)[filterProp] ?? "")
            .toLowerCase()
            .includes(ql);
        } else {
          match = String(getTreeNodeTitle(n, resolvedFieldNames()) ?? "")
            .toLowerCase()
            .includes(ql);
        }
        const rawKids = (n as Record<string, unknown>)[childKey];
        const kids = isArray(rawKids) ? filter(rawKids as DataNode[]) : [];
        if (match || kids.length > 0) {
          out.push(kids.length > 0 ? { ...n, [childKey]: kids } : n);
        }
      }
      return out;
    };
    return filter(normalizedData());
  });

  const effectiveExpandedKeys = createMemo<TreeKey[] | undefined>(() => {
    if (props.treeExpandedKeys !== undefined) return props.treeExpandedKeys;
    if (currentSearch().trim()) {
      return buildTreeKeyMaps(filteredData(), resolvedFieldNames()).allKeys;
    }
    return innerExpanded();
  });

  const numericMaxTag = () => (isNumber(props.maxTagCount) ? props.maxTagCount : undefined);

  const visibleTags = createMemo(() => {
    const all = selectedList();
    const nm = numericMaxTag();
    if (nm !== undefined && all.length > nm) {
      return { shown: all.slice(0, nm), omitted: all.slice(nm) };
    }
    return { shown: all, omitted: [] };
  });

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
          props.notFoundContent ?? (
            <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description={locale().notFoundContent} />
          )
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
            if (props.treeCheckStrictly) {
              if (
                isMaxCountEffective() &&
                rawKeys.length > selectedList().length &&
                rawKeys.length > props.maxCount!
              ) {
                return;
              }
              commitValue(rawKeys);
              if (autoClearSearch()) setSearch("");
              return;
            }
            const nodeKey = (info?.node?.[resolvedFieldNames().key ?? "key"] ?? info?.node?.key) as
              | TreeKey
              | undefined;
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
            commitValue(finalKeys);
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
              commitValue(keys);
              if (autoClearSearch()) setSearch("");
            } else {
              commitValue(k);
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
    if (cfgPart()?.suffixIcon !== undefined) return cfgPart()?.suffixIcon;
    if (canSearch() && open()) return <Search size={12} />;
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
      toggleOnTriggerClick={false}
      motion="slide"
      matchTriggerWidth={props.popupMatchSelectWidth ?? config().popupMatchSelectWidth ?? true}
      getPopupContainer={props.getPopupContainer}
      block
      disabled={formItem.disabled()}
      overlayId={popupId}
      overlayClass={semantic.cls("popup.root", `${tsPrefix()}-dropdown`, `${prefix()}-dropdown`)}
      overlayStyle={semantic.sty("popup.root")}
      overlay={() => (
        <div class={`${tsPrefix()}-popup-scroll`} onScroll={(e) => props.onPopupScroll?.(e)}>
          {renderOverlay()}
        </div>
      )}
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
          isMulti() && `${prefix()}-multiple`,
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
        onKeyDown={(e) => {
          if (formItem.disabled()) return;
          if (e.key === "Escape" && open()) {
            e.preventDefault();
            setOpen(false);
            setSearch("");
          } else if ((e.key === "ArrowDown" || e.key === "Enter") && !open()) {
            e.preventDefault();
            setOpen(true);
          }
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
          <Show when={isMulti()}>
            <For each={visibleTags().shown} keyed={(k) => `${typeof k}:${String(k)}`}>
              {(k) => {
                const removeKey = () => {
                  if (props.treeCheckable && !props.treeCheckStrictly) {
                    const nextFull = conductCheck(selectedList(), maps(), {
                      key: k(),
                      checked: false,
                    }).checkedKeys;
                    commitValue(
                      filterCheckedKeysByStrategy(
                        nextFull,
                        maps(),
                        props.showCheckedStrategy ?? "SHOW_CHILD"
                      )
                    );
                  } else {
                    commitValue(selectedList().filter((x) => x !== k()));
                  }
                };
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
                      visibleTags()
                        .omitted.map((k) => maps().nodeMap.get(k))
                        .filter(Boolean) as DataNode[]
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
          <span class={`${prefix()}-suffix-icon`}>
            <span
              class={cx(
                `${prefix()}-arrow`,
                open() &&
                  !canSearch() &&
                  !(props.suffixIcon ?? props.suffix ?? cfgPart()?.suffixIcon) &&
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
                  commitValue(isMulti() ? [] : undefined);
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
