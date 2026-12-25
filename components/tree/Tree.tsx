import { createMemo, createSignal, For, Repeat, Show, untrack } from "solid-js";
import type { JSX } from "@solidjs/web";
import {
  buildTreeKeyMaps,
  CaretRightIcon,
  conductCheck,
  cx,
  FileIcon,
  flattenVisibleTree,
  FolderIcon,
  FolderOpenIcon,
  getTreeNodeChildren,
  getTreeNodeKey,
  getTreeNodeTitle,
  LoaderIcon,
  MinusIcon,
  PlusIcon,
  resolveSemantic,
  type FlatTreeNode,
  type SemanticProps,
  type TreeFieldNames,
  type TreeKey,
  type TreeNodeBase,
} from "_utils/index";
import { useComponentConfig, useConfig } from "_hooks/useConfig";
import { useControlledState } from "_hooks/useControlledState";
import { useLocale } from "_hooks/useLocale";
import { Checkbox } from "../checkbox";
import { Empty } from "../empty";
import "./style/index.less";

export type TreeSlots = "root" | "item" | "itemIcon" | "itemTitle";

export interface DataNode extends TreeNodeBase {
  key: TreeKey;
  title?: JSX.Element;
  icon?:
    | JSX.Element
    | ((props: { expanded: boolean; selected: boolean; isLeaf: boolean }) => JSX.Element);
  children?: DataNode[];
}

export interface TreeProps<T extends TreeNodeBase = DataNode> extends SemanticProps<TreeSlots> {
  prefixCls?: string;
  treeData?: T[];
  fieldNames?: TreeFieldNames;
  checkable?: boolean;
  checkStrictly?: boolean;
  checkedKeys?: TreeKey[] | { checked: TreeKey[]; halfChecked: TreeKey[] };
  defaultCheckedKeys?: TreeKey[];
  expandedKeys?: TreeKey[];
  defaultExpandedKeys?: TreeKey[];
  defaultExpandAll?: boolean;
  selectedKeys?: TreeKey[];
  defaultSelectedKeys?: TreeKey[];
  multiple?: boolean;
  selectable?: boolean;
  blockNode?: boolean;
  showLine?:
    | boolean
    | {
        showLeafIcon?:
          | boolean
          | JSX.Element
          | ((props: { isLeaf?: boolean; expanded?: boolean }) => JSX.Element);
      };
  showIcon?: boolean;
  icon?:
    | JSX.Element
    | ((props: { expanded: boolean; selected: boolean; isLeaf: boolean }) => JSX.Element);
  switcherIcon?: JSX.Element | ((props: { expanded: boolean }) => JSX.Element);
  disabled?: boolean;
  draggable?: boolean;
  height?: number;
  virtual?: boolean;
  titleRender?: (nodeData: T) => JSX.Element;
  filterTreeNode?: (node: T) => boolean;
  loadData?: (node: T) => Promise<void>;
  onExpand?: (expandedKeys: TreeKey[], info: { node: T; expanded: boolean }) => void;
  onSelect?: (selectedKeys: TreeKey[], info: { node: T; selected: boolean }) => void;
  onCheck?: (
    checked: TreeKey[] | { checked: TreeKey[]; halfChecked: TreeKey[] },
    info: { node: T; checked: boolean; halfCheckedKeys: TreeKey[] }
  ) => void;
  onDrop?: (info: { node: T; dragNode: T; dropPosition: number }) => void;
}

const ROW_HEIGHT = 28;

function TreeBase<T extends TreeNodeBase = DataNode>(props: TreeProps<T>) {
  const config = useConfig();
  const cfgPart = useComponentConfig("tree");
  const locale = useLocale("Tree");
  const semantic = resolveSemantic(cfgPart, () => props);
  const prefix = () => config().getPrefixCls("tree", props.prefixCls);

  const maps = createMemo(() => buildTreeKeyMaps(props.treeData ?? [], props.fieldNames));

  const [expandedKeys, setExpandedKeys] = useControlledState<TreeKey[]>({
    value: () => props.expandedKeys,
    defaultValue: untrack(() => {
      if (props.defaultExpandedKeys) return props.defaultExpandedKeys;
      if (props.defaultExpandAll)
        return buildTreeKeyMaps(props.treeData ?? [], props.fieldNames).allKeys;
      return [];
    }),
  });

  const [selectedKeys, setSelectedKeys] = useControlledState<TreeKey[]>({
    value: () => props.selectedKeys,
    defaultValue: untrack(() => props.defaultSelectedKeys ?? []),
  });

  const extractCheckedArray = (val: TreeProps["checkedKeys"]): TreeKey[] | undefined => {
    if (val === undefined) return undefined;
    return Array.isArray(val) ? val : val.checked;
  };

  const [rawChecked, setRawChecked] = useControlledState<TreeKey[]>({
    value: () => extractCheckedArray(props.checkedKeys),
    defaultValue: untrack(() => props.defaultCheckedKeys ?? []),
  });

  const [loadingKeys, setLoadingKeys] = createSignal<Set<TreeKey>>(new Set());
  const [loadedKeys, setLoadedKeys] = createSignal<Set<TreeKey>>(new Set());
  const [dragKey, setDragKey] = createSignal<TreeKey | null>(null);
  const [dragOverKey, setDragOverKey] = createSignal<TreeKey | null>(null);
  const [focusedKey, setFocusedKey] = createSignal<TreeKey | null>(null);
  const [scrollTop, setScrollTop] = createSignal(0);
  const itemRefs = new Map<TreeKey, HTMLElement>();
  const nodeCache = new Map<TreeKey, FlatTreeNode<T>>();

  const checkState = createMemo(() => {
    const ck = rawChecked() ?? [];
    if (props.checkStrictly) {
      const half =
        !Array.isArray(props.checkedKeys) && props.checkedKeys?.halfChecked
          ? props.checkedKeys.halfChecked
          : [];
      return {
        checkedSet: new Set(ck),
        halfCheckedSet: new Set(half),
        checkedKeys: ck,
        halfCheckedKeys: half,
      };
    }
    const res = conductCheck(ck, maps());
    return {
      checkedSet: new Set(res.checkedKeys),
      halfCheckedSet: new Set(res.halfCheckedKeys),
      checkedKeys: res.checkedKeys,
      halfCheckedKeys: res.halfCheckedKeys,
    };
  });

  const hasShowLine = () => Boolean(props.showLine);
  const showLeafIcon = () =>
    typeof props.showLine === "object" ? props.showLine.showLeafIcon !== false : hasShowLine();

  const expandedSet = createMemo(() => new Set(expandedKeys() ?? []));
  const selectedSet = createMemo(() => new Set(selectedKeys() ?? []));

  const flatNodes = createMemo<FlatTreeNode<T>[]>(() => {
    const raw = flattenVisibleTree(
      props.treeData ?? [],
      expandedSet(),
      props.fieldNames,
      false,
      Boolean(props.loadData)
    );
    const seen = new Set<TreeKey>();
    const out = raw.map((item) => {
      seen.add(item.key);
      const cached = nodeCache.get(item.key);
      if (
        cached &&
        cached.data === item.data &&
        cached.isLeaf === item.isLeaf &&
        cached.level === item.level &&
        cached.parentKey === item.parentKey &&
        cached.disabled === item.disabled &&
        cached.disableCheckbox === item.disableCheckbox &&
        cached.childKeys.length === item.childKeys.length
      ) {
        Object.assign(cached, item);
        return cached;
      }
      nodeCache.set(item.key, item);
      return item;
    });
    for (const k of nodeCache.keys()) {
      if (!seen.has(k)) {
        nodeCache.delete(k);
        itemRefs.delete(k);
      }
    }
    return out;
  });

  const lineMeta = createMemo(() => {
    const meta = new Map<TreeKey, { isLast: boolean; ancestorHasLine: boolean[] }>();
    if (!hasShowLine()) return meta;
    const expanded = expandedSet();
    const walk = (list: T[], ancestorHasLine: boolean[], posPrefix: string) => {
      for (let i = 0; i < list.length; i++) {
        const node = list[i];
        const pos = `${posPrefix}-${i}`;
        const key = getTreeNodeKey(node, props.fieldNames, pos);
        const isLast = i === list.length - 1;
        meta.set(key, { isLast, ancestorHasLine });
        const kids = getTreeNodeChildren(node, props.fieldNames);
        if (kids && kids.length > 0 && expanded.has(key)) {
          walk(kids, [...ancestorHasLine, !isLast], pos);
        }
      }
    };
    walk(props.treeData ?? [], [], "0");
    return meta;
  });

  const isDescendant = (ancestorKey: TreeKey, targetKey: TreeKey): boolean => {
    const children = maps().childrenMap.get(ancestorKey) ?? [];
    for (const ck of children) {
      if (ck === targetKey || isDescendant(ck, targetKey)) return true;
    }
    return false;
  };

  const useVirtual = createMemo(() =>
    Boolean(props.virtual && props.height && flatNodes().length > 60)
  );

  const visibleSlice = createMemo(() => {
    const all = flatNodes();
    if (!useVirtual() || !props.height) {
      return { nodes: all, offsetTop: 0, totalHeight: undefined };
    }
    const start = Math.max(0, Math.floor(scrollTop() / ROW_HEIGHT) - 4);
    const count = Math.ceil(props.height / ROW_HEIGHT) + 8;
    const end = Math.min(all.length, start + count);
    return {
      nodes: all.slice(start, end),
      offsetTop: start * ROW_HEIGHT,
      totalHeight: all.length * ROW_HEIGHT,
    };
  });

  const toggleExpand = async (node: FlatTreeNode<T>) => {
    const cur = expandedKeys() ?? [];
    const isOpen = cur.includes(node.key);
    if (
      !isOpen &&
      props.loadData &&
      !node.isLeaf &&
      node.childKeys.length === 0 &&
      !loadedKeys().has(node.key)
    ) {
      setLoadingKeys((prev) => new Set(prev).add(node.key));
      try {
        await props.loadData(node.data);
        setLoadedKeys((prev) => new Set(prev).add(node.key));
      } finally {
        setLoadingKeys((prev) => {
          const next = new Set(prev);
          next.delete(node.key);
          return next;
        });
      }
      const latest = expandedKeys() ?? [];
      if (!latest.includes(node.key)) {
        const next = [...latest, node.key];
        setExpandedKeys(next);
        props.onExpand?.(next, { node: node.data, expanded: true });
      }
      return;
    }
    const next = isOpen ? cur.filter((k) => k !== node.key) : [...cur, node.key];
    setExpandedKeys(next);
    props.onExpand?.(next, { node: node.data, expanded: !isOpen });
  };

  const handleSelect = (node: FlatTreeNode<T>) => {
    if (
      props.selectable === false ||
      props.disabled ||
      node.disabled ||
      node.data.selectable === false
    )
      return;
    const cur = selectedKeys() ?? [];
    const exists = cur.includes(node.key);
    const next = props.multiple
      ? exists
        ? cur.filter((k) => k !== node.key)
        : [...cur, node.key]
      : exists
        ? []
        : [node.key];
    setSelectedKeys(next);
    props.onSelect?.(next, { node: node.data, selected: !exists });
  };

  const handleCheck = (node: FlatTreeNode<T>, checked: boolean) => {
    if (props.disabled || node.disabled || node.disableCheckbox) return;
    if (props.checkStrictly) {
      const cur = rawChecked() ?? [];
      const next = checked
        ? cur.includes(node.key)
          ? cur
          : [...cur, node.key]
        : cur.filter((k) => k !== node.key);
      const half =
        !Array.isArray(props.checkedKeys) && props.checkedKeys?.halfChecked
          ? props.checkedKeys.halfChecked
          : [];
      setRawChecked(next);
      props.onCheck?.(
        { checked: next, halfChecked: half },
        { node: node.data, checked, halfCheckedKeys: half }
      );
      return;
    }
    const result = conductCheck(checkState().checkedKeys, maps(), { key: node.key, checked });
    setRawChecked(result.checkedKeys);
    props.onCheck?.(result.checkedKeys, {
      node: node.data,
      checked,
      halfCheckedKeys: result.halfCheckedKeys,
    });
  };

  const renderNodeIcon = (node: FlatTreeNode<T>, expanded: boolean, selected: boolean) => {
    const ic = (node.data as DataNode).icon ?? props.icon;
    if (typeof ic === "function") return ic({ expanded, selected, isLeaf: node.isLeaf });
    return ic;
  };

  return (
    <div
      role="tree"
      class={semantic.cls(
        "root",
        prefix(),
        props.blockNode && `${prefix()}-block-node`,
        props.showLine && `${prefix()}-show-line`,
        config().direction === "rtl" && `${prefix()}-rtl`
      )}
      style={semantic.sty("root")}
    >
      <Show
        when={(props.treeData?.length ?? 0) > 0}
        fallback={<Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description={locale().emptyText} />}
      >
        <div
          class={`${prefix()}-list-holder`}
          style={props.height ? { "max-height": `${props.height}px` } : undefined}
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
              <For each={visibleSlice().nodes}>
                {(node, idx) => {
                  const isExpanded = () => expandedSet().has(node.key);
                  const isSelected = () => selectedSet().has(node.key);
                  const isChecked = () => checkState().checkedSet.has(node.key);
                  const isHalfChecked = () =>
                    !isChecked() && checkState().halfCheckedSet.has(node.key);
                  const isDisabled = () => Boolean(props.disabled || node.disabled);
                  const isLoading = () => loadingKeys().has(node.key);
                  const isFiltered = () => Boolean(props.filterTreeNode?.(node.data));
                  const canCheck = () => Boolean(props.checkable && node.data.checkable !== false);
                  const nodeLineMeta = () => lineMeta().get(node.key);
                  const isRoving = () => {
                    const fk = focusedKey();
                    if (fk !== null) return fk === node.key;
                    return idx() === 0;
                  };

                  const focusNode = (k: TreeKey | undefined) => {
                    if (k === undefined) return;
                    setFocusedKey(k);
                    itemRefs.get(k)?.focus();
                  };

                  return (
                    <div
                      ref={(el) => {
                        itemRefs.set(node.key, el);
                      }}
                      role="treeitem"
                      aria-level={node.level + 1}
                      aria-expanded={!node.isLeaf ? (isExpanded() ? "true" : "false") : undefined}
                      aria-selected={isSelected() ? "true" : "false"}
                      aria-checked={
                        canCheck()
                          ? isHalfChecked()
                            ? "mixed"
                            : isChecked()
                              ? "true"
                              : "false"
                          : undefined
                      }
                      aria-disabled={isDisabled() ? "true" : undefined}
                      tabindex={isDisabled() ? -1 : isRoving() ? 0 : -1}
                      draggable={props.draggable && !isDisabled() ? "true" : undefined}
                      class={semantic.cls(
                        "item",
                        `${prefix()}-treenode`,
                        isSelected() && `${prefix()}-treenode-selected`,
                        isDisabled() && `${prefix()}-treenode-disabled`,
                        isFiltered() && `${prefix()}-treenode-filter`,
                        dragOverKey() === node.key && `${prefix()}-treenode-drag-over`
                      )}
                      style={semantic.sty("item")}
                      onFocus={() => setFocusedKey(node.key)}
                      onKeyDown={(e) => {
                        const list = flatNodes();
                        const curIdx = list.findIndex((n) => n.key === node.key);
                        if (e.key === "ArrowDown") {
                          e.preventDefault();
                          for (let i = curIdx + 1; i < list.length; i++) {
                            if (!list[i].disabled) {
                              focusNode(list[i].key);
                              break;
                            }
                          }
                          return;
                        }
                        if (e.key === "ArrowUp") {
                          e.preventDefault();
                          for (let i = curIdx - 1; i >= 0; i--) {
                            if (!list[i].disabled) {
                              focusNode(list[i].key);
                              break;
                            }
                          }
                          return;
                        }
                        if (e.key === "Home") {
                          e.preventDefault();
                          const first = list.find((n) => !n.disabled);
                          focusNode(first?.key);
                          return;
                        }
                        if (e.key === "End") {
                          e.preventDefault();
                          for (let i = list.length - 1; i >= 0; i--) {
                            if (!list[i].disabled) {
                              focusNode(list[i].key);
                              break;
                            }
                          }
                          return;
                        }
                        if (isDisabled()) return;
                        if (e.key === "ArrowRight") {
                          e.preventDefault();
                          if (!node.isLeaf && !isExpanded()) {
                            void toggleExpand(node);
                          } else if (isExpanded() && node.childKeys.length > 0) {
                            focusNode(node.childKeys[0]);
                          }
                        } else if (e.key === "ArrowLeft") {
                          e.preventDefault();
                          if (isExpanded()) {
                            void toggleExpand(node);
                          } else {
                            const pk = maps().parentMap.get(node.key);
                            if (pk !== undefined && pk !== null) focusNode(pk);
                          }
                        } else if (e.key === "Enter") {
                          e.preventDefault();
                          handleSelect(node);
                        } else if (e.key === " ") {
                          e.preventDefault();
                          if (canCheck()) handleCheck(node, !isChecked());
                          else handleSelect(node);
                        }
                      }}
                      onDragStart={() => {
                        if (props.draggable) setDragKey(node.key);
                      }}
                      onDragOver={(e) => {
                        const dk = dragKey();
                        if (
                          props.draggable &&
                          dk !== null &&
                          dk !== node.key &&
                          !isDescendant(dk, node.key)
                        ) {
                          e.preventDefault();
                          setDragOverKey(node.key);
                        }
                      }}
                      onDragLeave={() => {
                        if (dragOverKey() === node.key) setDragOverKey(null);
                      }}
                      onDrop={(e) => {
                        e.preventDefault();
                        const dk = dragKey();
                        setDragOverKey(null);
                        setDragKey(null);
                        if (dk !== null && dk !== node.key && !isDescendant(dk, node.key)) {
                          const dragNode = maps().nodeMap.get(dk);
                          if (dragNode) {
                            props.onDrop?.({ node: node.data, dragNode, dropPosition: 0 });
                          }
                        }
                      }}
                    >
                      <Show when={node.level > 0}>
                        <span class={`${prefix()}-indent`} aria-hidden="true">
                          <Repeat count={node.level}>
                            {(lvl) => {
                              const isConnector = () => lvl === node.level - 1;
                              const isEnd = () => isConnector() && Boolean(nodeLineMeta()?.isLast);
                              const isMid = () => isConnector() && !nodeLineMeta()?.isLast;
                              const isNoop = () =>
                                hasShowLine() &&
                                !isConnector() &&
                                nodeLineMeta()?.ancestorHasLine[lvl + 1] === false;
                              return (
                                <span
                                  class={cx(
                                    `${prefix()}-indent-unit`,
                                    hasShowLine() && isEnd() && `${prefix()}-indent-unit-end`,
                                    hasShowLine() && isMid() && `${prefix()}-indent-unit-mid`,
                                    isNoop() && `${prefix()}-indent-unit-noop`
                                  )}
                                />
                              );
                            }}
                          </Repeat>
                        </span>
                      </Show>

                      <Show
                        when={!node.isLeaf}
                        fallback={
                          <span
                            class={cx(
                              `${prefix()}-switcher`,
                              `${prefix()}-switcher-noop`,
                              hasShowLine() && showLeafIcon() && `${prefix()}-switcher-leaf`
                            )}
                            aria-hidden="true"
                          >
                            <Show when={hasShowLine() && showLeafIcon()}>
                              {(() => {
                                const leafCfg =
                                  typeof props.showLine === "object"
                                    ? props.showLine.showLeafIcon
                                    : true;
                                if (typeof leafCfg === "function") {
                                  return leafCfg({ isLeaf: true, expanded: false });
                                }
                                if (leafCfg !== undefined && typeof leafCfg !== "boolean") {
                                  return leafCfg;
                                }
                                return (
                                  <FileIcon size={14} class={`${prefix()}-switcher-leaf-icon`} />
                                );
                              })()}
                            </Show>
                          </span>
                        }
                      >
                        <button
                          type="button"
                          tabindex={-1}
                          aria-label={isExpanded() ? "Collapse" : "Expand"}
                          class={cx(
                            `${prefix()}-switcher`,
                            isExpanded() && `${prefix()}-switcher-open`,
                            hasShowLine() &&
                              isExpanded() &&
                              node.childKeys.length > 0 &&
                              `${prefix()}-switcher-has-children`
                          )}
                          onClick={(e) => {
                            e.stopPropagation();
                            void toggleExpand(node);
                          }}
                        >
                          <Show
                            when={!isLoading()}
                            fallback={<LoaderIcon size={12} class={`${prefix()}-loading-icon`} />}
                          >
                            <span class={`${prefix()}-switcher-icon`}>
                              {(() => {
                                const icon = props.switcherIcon;
                                if (typeof icon === "function") {
                                  return (icon as (p: { expanded: boolean }) => JSX.Element)({
                                    expanded: isExpanded(),
                                  });
                                }
                                if (icon !== undefined && icon !== null) {
                                  return icon;
                                }
                                if (hasShowLine()) {
                                  return (
                                    <span class={`${prefix()}-switcher-line-icon`}>
                                      {isExpanded() ? (
                                        <MinusIcon size={9} />
                                      ) : (
                                        <PlusIcon size={9} />
                                      )}
                                    </span>
                                  );
                                }
                                return <CaretRightIcon size={10} />;
                              })()}
                            </span>
                          </Show>
                        </button>
                      </Show>

                      <Show when={canCheck()}>
                        <span
                          class={`${prefix()}-checkbox-wrap`}
                          onClick={(e) => e.stopPropagation()}
                        >
                          <Checkbox
                            checked={isChecked()}
                            indeterminate={isHalfChecked()}
                            disabled={isDisabled() || node.disableCheckbox}
                            onChange={(ev) => handleCheck(node, ev.target.checked)}
                          />
                        </span>
                      </Show>

                      <span
                        class={cx(
                          `${prefix()}-node-content-wrapper`,
                          isSelected() && `${prefix()}-node-selected`
                        )}
                        onClick={() => handleSelect(node)}
                      >
                        <Show when={props.showIcon}>
                          <span
                            class={semantic.cls("itemIcon", `${prefix()}-iconEle`)}
                            style={semantic.sty("itemIcon")}
                          >
                            {renderNodeIcon(node, isExpanded(), isSelected())}
                          </span>
                        </Show>
                        <span
                          class={semantic.cls("itemTitle", `${prefix()}-title`)}
                          style={semantic.sty("itemTitle")}
                        >
                          {props.titleRender
                            ? props.titleRender(node.data)
                            : (getTreeNodeTitle(node.data, props.fieldNames) as JSX.Element)}
                        </span>
                      </span>
                    </div>
                  );
                }}
              </For>
            </div>
          </div>
        </div>
      </Show>
    </div>
  );
}

function DirectoryTree<T extends TreeNodeBase = DataNode>(props: TreeProps<T>) {
  const config = useConfig();
  return (
    <TreeBase
      {...props}
      blockNode
      showIcon={props.showIcon !== false}
      icon={
        props.icon ??
        (({ expanded, isLeaf }) =>
          isLeaf ? (
            <FileIcon size={14} />
          ) : expanded ? (
            <FolderOpenIcon size={14} />
          ) : (
            <FolderIcon size={14} />
          ))
      }
      classes={{
        ...props.classes,
        root: [`${config().getPrefixCls("tree")}-directory`, props.classes?.root]
          .filter(Boolean)
          .join(" "),
      }}
    />
  );
}

export const Tree = Object.assign(TreeBase, { DirectoryTree });
export { DirectoryTree };
export default Tree;
