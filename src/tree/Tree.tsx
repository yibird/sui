import {
  createEffect,
  createMemo,
  createSignal,
  For,
  onSettled,
  Show,
  untrack,
  type Accessor,
} from "solid-js";
import {
  buildTreeKeyMaps,
  conductCheck,
  cx,
  flattenVisibleTree,
  getTreeNodeChildren,
  getTreeNodeKey,
  isArray,
  isFunc,
  isNumber,
  isObject,
  prefersReducedMotion,
  resolveSemantic,
  type FlatTreeNode,
  type TreeKey,
  type TreeNodeBase,
} from "_utils/index";
import { File as FileIcon, Folder, FolderOpen } from "_icon";
import { useComponentConfig, useConfig } from "_hooks/useConfig";
import { useControlledState } from "_hooks/useControlledState";
import { useLocale } from "_hooks/useLocale";
import { useRafFn } from "_hooks/useRafFn";
import { Empty } from "../empty";
import { useVirtualRange } from "../_internal/virtual-list";
import {
  buildLineMeta,
  expandWithParents,
  extractCheckedArray,
  isDescendantKey,
  ROW_HEIGHT,
} from "./helpers";
import { TreeNodeItem } from "./TreeNodeItem";
import type { DataNode, TreeInstance, TreeProps, UseTreeConfig } from "./types";
import "./style/index.less";

const EMPTY_KEY_SET = new Set<TreeKey>();
const EMPTY_KEY_ARR: TreeKey[] = [];
const EMPTY_LINE_META = new Map<TreeKey, any>();

export function useTree(config?: UseTreeConfig): TreeInstance {
  const [expandedKeys, setExpandedKeys] = createSignal<TreeKey[]>(
    config?.defaultExpandedKeys ?? []
  );
  const [selectedKeys, setSelectedKeys] = createSignal<TreeKey[]>(
    config?.defaultSelectedKeys ?? []
  );
  const [checkedKeys, setCheckedKeys] = createSignal<TreeKey[]>(config?.defaultCheckedKeys ?? []);
  return {
    expandedKeys,
    selectedKeys,
    checkedKeys,
    setExpandedKeys: (keys) => setExpandedKeys(keys),
    setSelectedKeys: (keys) => setSelectedKeys(keys),
    setCheckedKeys: (keys) => setCheckedKeys(keys),
    expandAll: (keys) => setExpandedKeys(keys),
    collapseAll: () => setExpandedKeys([]),
    reset: () => {
      setExpandedKeys(config?.defaultExpandedKeys ?? []);
      setSelectedKeys(config?.defaultSelectedKeys ?? []);
      setCheckedKeys(config?.defaultCheckedKeys ?? []);
    },
  };
}

export function TreeNode(_props: Record<string, any>) {
  return null;
}

function TreeBase<T extends TreeNodeBase = DataNode>(props: TreeProps<T>) {
  const config = useConfig();
  const cfgPart = useComponentConfig("tree");
  const locale = useLocale("Tree");
  const semantic = resolveSemantic(cfgPart, () => props);
  const prefix = () => config().getPrefixCls("tree", props.prefixCls);
  const isZh = () => Boolean(config().locale?.locale?.toLowerCase().startsWith("zh"));
  const isDisabled = () => Boolean(props.disabled ?? config().componentDisabled);
  const effectiveTreeProps = new Proxy(props, {
    get(target, key) {
      if (key === "disabled") return isDisabled();
      return Reflect.get(target, key, target);
    },
  });

  const maps = createMemo(() => buildTreeKeyMaps(props.treeData ?? [], props.fieldNames));

  const [expandedKeys, setExpandedKeys] = useControlledState<TreeKey[]>({
    value: () => props.expandedKeys,
    defaultValue: untrack(() => {
      const m = buildTreeKeyMaps(props.treeData ?? [], props.fieldNames);
      if (props.defaultExpandedKeys) {
        return props.defaultExpandParent === false || props.autoExpandParent === false
          ? props.defaultExpandedKeys
          : expandWithParents(props.defaultExpandedKeys, m.parentMap);
      }
      if (props.defaultExpandAll) return m.allKeys;
      return [];
    }),
  });

  const [selectedKeys, setSelectedKeys] = useControlledState<TreeKey[]>({
    value: () => props.selectedKeys,
    defaultValue: untrack(() => props.defaultSelectedKeys ?? []),
  });

  const [rawChecked, setRawChecked] = useControlledState<TreeKey[]>({
    value: () => extractCheckedArray(props.checkedKeys),
    defaultValue: untrack(() => props.defaultCheckedKeys ?? []),
  });

  const [loadingKeys, setLoadingKeys] = createSignal<Set<TreeKey>>(new Set());
  const [innerLoadedKeys, setInnerLoadedKeys] = createSignal<TreeKey[]>([]);
  const effectiveLoadedSet = createMemo(() => new Set(props.loadedKeys ?? innerLoadedKeys()));
  const [dragKey, setDragKey] = createSignal<TreeKey | null>(null);
  const [dragOverKey, setDragOverKey] = createSignal<TreeKey | null>(null);
  const [dropPosition, setDropPosition] = createSignal<-1 | 0 | 1 | null>(null);
  const [focusedKey, setFocusedKey] = createSignal<TreeKey | null>(null);
  const [scrollTop, setScrollTop] = createSignal(0);
  const scheduleScrollTop = useRafFn((top: number) => setScrollTop(top), { leading: true });
  let rootRef: HTMLDivElement | undefined;
  let holderRef: HTMLDivElement | undefined;
  const itemRefs = new Map<TreeKey, HTMLElement>();
  const nodeCache = new Map<TreeKey, FlatTreeNode<T>>();
  let disposed = false;

  onSettled(() => () => {
    disposed = true;
    itemRefs.clear();
    nodeCache.clear();
    rootRef = undefined;
    holderRef = undefined;
  });

  createEffect(
    () => props.ref,
    (refFn) => {
      if (!refFn) return;
      refFn({
        get nativeElement() {
          return rootRef;
        },
        scrollTo: ({ key, align, offset }) => {
          if (!holderRef) return;
          if (key === undefined && isNumber(offset)) {
            const clamped = Math.max(0, offset);
            scheduleScrollTop.cancel();
            holderRef.scrollTop = clamped;
            setScrollTop(clamped);
            return;
          }
          if (key === undefined) return;
          const idx = flatIndexMap().get(key) ?? -1;
          if (idx >= 0 && useVirtual()) {
            const viewH = props.height ?? (holderRef.clientHeight || ROW_HEIGHT);
            const top = virtualRange.resolveScrollTop(
              idx,
              holderRef.scrollTop,
              viewH,
              align ?? "top",
              offset ?? 0
            );
            scheduleScrollTop.cancel();
            holderRef.scrollTop = top;
            setScrollTop(top);
          } else {
            itemRefs.get(key)?.scrollIntoView?.({ block: "nearest" });
          }
        },
      });
    }
  );

  const checkState = createMemo(() => {
    const ck = rawChecked() ?? EMPTY_KEY_ARR;
    if (ck.length === 0 && !props.checkStrictly) {
      return {
        checkedSet: EMPTY_KEY_SET,
        halfCheckedSet: EMPTY_KEY_SET,
        checkedKeys: EMPTY_KEY_ARR,
        halfCheckedKeys: EMPTY_KEY_ARR,
      };
    }
    if (props.checkStrictly) {
      const half =
        !isArray(props.checkedKeys) && props.checkedKeys?.halfChecked
          ? props.checkedKeys.halfChecked
          : EMPTY_KEY_ARR;
      return {
        checkedSet: ck.length > 0 ? new Set(ck) : EMPTY_KEY_SET,
        halfCheckedSet: half.length > 0 ? new Set(half) : EMPTY_KEY_SET,
        checkedKeys: ck,
        halfCheckedKeys: half,
      };
    }
    const res = conductCheck(ck, maps());
    return {
      checkedSet: res.checkedKeys.length > 0 ? new Set(res.checkedKeys) : EMPTY_KEY_SET,
      halfCheckedSet: res.halfCheckedKeys.length > 0 ? new Set(res.halfCheckedKeys) : EMPTY_KEY_SET,
      checkedKeys: res.checkedKeys,
      halfCheckedKeys: res.halfCheckedKeys,
    };
  });

  const hasShowLine = () => Boolean(props.showLine);
  const showLeafIcon = () =>
    isObject(props.showLine) ? props.showLine.showLeafIcon !== false : hasShowLine();

  const expandedSet = createMemo(() => {
    const keys = expandedKeys() ?? [];
    if (props.expandedKeys !== undefined && props.autoExpandParent === true && keys.length > 0) {
      return new Set(expandWithParents(keys, maps().parentMap));
    }
    return new Set(keys);
  });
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
        cached.pos === item.pos &&
        cached.disabled === item.disabled &&
        cached.disableCheckbox === item.disableCheckbox &&
        cached.childKeys.length === item.childKeys.length &&
        cached.childKeys.every((ck, i) => ck === item.childKeys[i])
      ) {
        return cached;
      }
      nodeCache.set(item.key, item);
      return item;
    });
    for (const k of nodeCache.keys()) {
      if (!seen.has(k)) {
        nodeCache.delete(k);
      }
    }
    return out;
  });

  const flatIndexMap = createMemo(() => {
    const map = new Map<TreeKey, number>();
    const all = flatNodes();
    for (let i = 0; i < all.length; i++) {
      map.set(all[i].key, i);
    }
    return map;
  });

  const lineMeta = createMemo(() => {
    if (!hasShowLine()) return EMPTY_LINE_META;
    return buildLineMeta(props.treeData ?? [], expandedSet(), props.fieldNames);
  });

  const isDescendant = (ancestorKey: TreeKey, targetKey: TreeKey) =>
    isDescendantKey(maps().childrenMap, ancestorKey, targetKey);

  const virtualRange = useVirtualRange<FlatTreeNode<T>>({
    items: flatNodes,
    scrollTop,
    viewportHeight: () => props.height,
    itemHeight: () => ROW_HEIGHT,
    enabled: () => Boolean((props.virtual ?? config().virtual ?? true) && props.height),
    threshold: () => 60,
    overscan: () => 4,
  });
  const useVirtual = virtualRange.isVirtual;

  const toggleExpand = async (node: FlatTreeNode<T>) => {
    const cur = expandedKeys() ?? [];
    const isOpen = expandedSet().has(node.key);
    if (
      !isOpen &&
      props.loadData &&
      !node.isLeaf &&
      node.childKeys.length === 0 &&
      !effectiveLoadedSet().has(node.key)
    ) {
      setLoadingKeys((prev) => new Set(prev).add(node.key));
      try {
        await props.loadData(node.data);
        if (disposed) return;
        const curLoaded = props.loadedKeys ?? innerLoadedKeys();
        const nextLoaded = effectiveLoadedSet().has(node.key)
          ? curLoaded
          : [...curLoaded, node.key];
        if (props.loadedKeys === undefined) {
          setInnerLoadedKeys(nextLoaded);
        }
        props.onLoad?.(nextLoaded, { event: "load", node: node.data });
      } finally {
        if (!disposed) {
          setLoadingKeys((prev) => {
            const next = new Set(prev);
            next.delete(node.key);
            return next;
          });
        }
      }
      if (disposed) return;
      const latest = expandedKeys() ?? [];
      if (!expandedSet().has(node.key)) {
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
      isDisabled() ||
      node.disabled ||
      node.data.selectable === false
    )
      return;
    const cur = selectedKeys() ?? [];
    const exists = selectedSet().has(node.key);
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
    if (isDisabled() || node.disabled || node.disableCheckbox) return;
    if (props.checkStrictly) {
      const cur = rawChecked() ?? [];
      const next = checked
        ? checkState().checkedSet.has(node.key)
          ? cur
          : [...cur, node.key]
        : cur.filter((k) => k !== node.key);
      const half =
        !isArray(props.checkedKeys) && props.checkedKeys?.halfChecked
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

  const focusNode = (k: TreeKey | undefined) => {
    if (k === undefined) return;
    setFocusedKey(k);
    itemRefs.get(k)?.focus();
  };

  const rovingKey = createMemo<TreeKey | null>(() => {
    if (isDisabled()) return null;
    const nodes = flatNodes();
    const fk = focusedKey();
    if (fk !== null) {
      const idx = flatIndexMap().get(fk);
      if (idx !== undefined && !nodes[idx].disabled) return fk;
    }
    const first = nodes.find((n) => !n.disabled);
    return first ? first.key : null;
  });

  const renderTreeRow = (node: Accessor<FlatTreeNode<T>>, idx: Accessor<number>) => {
    const isExpanded = createMemo(() => expandedSet().has(node().key));
    const isSelected = createMemo(() => selectedSet().has(node().key));
    const isChecked = createMemo(() => checkState().checkedSet.has(node().key));
    const isHalfChecked = createMemo(
      () => !isChecked() && checkState().halfCheckedSet.has(node().key)
    );
    const isLoading = createMemo(() => loadingKeys().has(node().key));
    const isFiltered = createMemo(() => Boolean(props.filterTreeNode?.(node().data)));
    const isDragOver = createMemo(() => dragOverKey() === node().key);
    const isRoving = createMemo(() => rovingKey() === node().key);
    return (
      <TreeNodeItem
        node={node()}
        index={idx()}
        treeProps={effectiveTreeProps}
        prefix={prefix()}
        semantic={semantic}
        isExpanded={isExpanded()}
        isSelected={isSelected()}
        isChecked={isChecked()}
        isHalfChecked={isHalfChecked()}
        isLoading={isLoading()}
        isFiltered={isFiltered()}
        isDragOver={isDragOver()}
        dropPosition={isDragOver() ? dropPosition() : null}
        isRtl={config().direction === "rtl"}
        isZh={isZh()}
        hasShowLine={hasShowLine()}
        showLeafIcon={showLeafIcon()}
        lineMeta={lineMeta().get(node().key)}
        isRoving={isRoving()}
        itemRefs={itemRefs}
        flatNodes={flatNodes}
        flatIndexMap={flatIndexMap}
        parentMap={() => maps().parentMap}
        nodeMap={() => maps().nodeMap}
        expandedKeys={expandedKeys}
        dragKey={dragKey}
        setDragKey={setDragKey}
        setDragOverKey={setDragOverKey}
        setDropPosition={setDropPosition}
        setFocusedKey={setFocusedKey}
        isDescendant={isDescendant}
        focusNode={focusNode}
        onToggleExpand={toggleExpand}
        onSelectNode={handleSelect}
        onCheckNode={handleCheck}
      />
    );
  };

  function SubtreeList(listProps: {
    nodes: T[];
    level: number;
    parentKey: TreeKey | null;
    posPrefix: string;
  }) {
    const entries = createMemo<FlatTreeNode<T>[]>(() => {
      const out: FlatTreeNode<T>[] = [];
      const list = listProps.nodes;
      for (let i = 0; i < list.length; i++) {
        const raw = list[i];
        const pos = `${listProps.posPrefix}-${i}`;
        const key = getTreeNodeKey(raw, props.fieldNames, pos);
        const kids = getTreeNodeChildren(raw, props.fieldNames) ?? [];
        const childKeys = kids.map((c, ci) => getTreeNodeKey(c, props.fieldNames, `${pos}-${ci}`));
        const isLeaf =
          raw.isLeaf !== undefined
            ? Boolean(raw.isLeaf)
            : props.loadData
              ? false
              : kids.length === 0;
        out.push({
          key,
          data: raw,
          level: listProps.level,
          parentKey: listProps.parentKey,
          pos,
          isLeaf,
          disabled: Boolean(raw.disabled),
          disableCheckbox: Boolean(raw.disableCheckbox),
          childKeys,
        });
      }
      return out;
    });

    return (
      <For each={entries()} keyed={(n) => n.key}>
        {(node) => {
          const childrenData = () => getTreeNodeChildren(node().data, props.fieldNames) ?? [];
          const hasKids = () => !node().isLeaf && childrenData().length > 0;
          const isExpanded = createMemo(() => expandedSet().has(node().key));
          const [mounted, setMounted] = createSignal(untrack(() => isExpanded() && hasKids()));
          const [visualOpen, setVisualOpen] = createSignal(
            untrack(() => isExpanded() && hasKids())
          );
          let motionRef: HTMLDivElement | undefined;
          onSettled(() => () => {
            motionRef = undefined;
          });

          createEffect(
            () => isExpanded() && hasKids(),
            (open) => {
              if (open) {
                if (!untrack(mounted)) {
                  setMounted(true);
                  const raf = requestAnimationFrame(() => {
                    void motionRef?.getBoundingClientRect();
                    if (untrack(isExpanded)) setVisualOpen(true);
                  });
                  return () => cancelAnimationFrame(raf);
                }
                setVisualOpen(true);
              } else {
                setVisualOpen(false);
                if (untrack(mounted)) {
                  if (
                    prefersReducedMotion() ||
                    Boolean(motionRef?.closest('[data-motion="off"]'))
                  ) {
                    setMounted(false);
                    return;
                  }
                  const t = window.setTimeout(() => {
                    if (!untrack(isExpanded)) setMounted(false);
                  }, 240);
                  return () => window.clearTimeout(t);
                }
              }
            }
          );

          return (
            <>
              {renderTreeRow(node, () => (node().pos === "0-0" ? 0 : 1))}
              <Show when={hasKids() && mounted()}>
                <div
                  ref={(el) => {
                    motionRef = el;
                  }}
                  role="group"
                  inert={!isExpanded() ? true : undefined}
                  class={cx(
                    `${prefix()}-subtree-motion`,
                    visualOpen() && `${prefix()}-subtree-motion-open`
                  )}
                >
                  <div class={`${prefix()}-subtree-motion-inner`}>
                    <SubtreeList
                      nodes={childrenData()}
                      level={node().level + 1}
                      parentKey={node().key}
                      posPrefix={node().pos}
                    />
                  </div>
                </div>
              </Show>
            </>
          );
        }}
      </For>
    );
  }

  return (
    <div
      ref={(el) => {
        rootRef = el;
      }}
      role="tree"
      tabindex={props.tabindex}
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
          ref={(el) => {
            holderRef = el;
          }}
          class={`${prefix()}-list-holder`}
          style={props.height ? { "max-height": `${props.height}px` } : undefined}
          onScroll={(e) => {
            if (useVirtual()) scheduleScrollTop(e.currentTarget.scrollTop);
          }}
        >
          <Show
            when={useVirtual()}
            fallback={
              <SubtreeList nodes={props.treeData ?? []} level={0} parentKey={null} posPrefix="0" />
            }
          >
            <div
              style={
                virtualRange.range().totalHeight !== undefined
                  ? { height: `${virtualRange.range().totalHeight}px`, position: "relative" }
                  : undefined
              }
            >
              <div
                style={
                  virtualRange.range().totalHeight !== undefined
                    ? {
                        transform: `translateY(${virtualRange.range().offsetTop}px)`,
                        "will-change": "transform",
                      }
                    : undefined
                }
              >
                <For each={virtualRange.visibleItems()} keyed={(n) => n.key}>
                  {(node, localIdx) => {
                    const absIdx = createMemo(() => virtualRange.range().startIndex + localIdx());
                    return renderTreeRow(node, absIdx);
                  }}
                </For>
              </div>
            </div>
          </Show>
        </div>
      </Show>
    </div>
  );
}

function DirectoryTree<T extends TreeNodeBase = DataNode>(props: TreeProps<T>) {
  const config = useConfig();
  const dirPrefix = () => `${config().getPrefixCls("tree", props.prefixCls)}-directory`;
  return (
    <TreeBase
      {...props}
      blockNode
      expandAction={props.expandAction ?? "click"}
      showIcon={props.showIcon !== false}
      icon={
        props.icon ??
        (({ expanded, isLeaf }) =>
          isLeaf ? (
            <FileIcon size={14} />
          ) : expanded ? (
            <FolderOpen size={14} />
          ) : (
            <Folder size={14} />
          ))
      }
      classes={
        isFunc(props.classes)
          ? (info) => {
              const res = (props.classes as (i: typeof info) => Record<string, string | undefined>)(
                info
              );
              return {
                ...res,
                root: [dirPrefix(), res?.root].filter(Boolean).join(" "),
              };
            }
          : {
              ...props.classes,
              root: [dirPrefix(), props.classes?.root].filter(Boolean).join(" "),
            }
      }
    />
  );
}

export const Tree = Object.assign(TreeBase, { DirectoryTree, TreeNode, useTree });
export { DirectoryTree };
export default Tree;
