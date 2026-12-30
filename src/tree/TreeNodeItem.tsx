import { onSettled, Repeat, Show, untrack } from "solid-js";
import type { JSX } from "@solidjs/web";
import {
  cx,
  getTreeNodeTitle,
  isBool,
  isFunc,
  isNullish,
  isObject,
  type FlatTreeNode,
  type TreeKey,
  type TreeNodeBase,
  type resolveSemantic,
} from "_utils/index";
import { CaretRight, File as FileIcon, GripVertical, Loader, Minus, Plus } from "_icon";
import { Checkbox } from "../checkbox";
import { NoFormStyle } from "../form/context";
import { isNodeDraggable, type TreeLineMeta } from "./helpers";
import type { DataNode, TreeProps, TreeSlots } from "./types";

function getDropPosition(e: DragEvent): -1 | 0 | 1 {
  const el = e.currentTarget as HTMLElement | null;
  if (!el) return 0;
  const rect = el.getBoundingClientRect();
  if (rect.height <= 0) return 0;
  const ratio = (e.clientY - rect.top) / rect.height;
  if (ratio < 0.25) return -1;
  if (ratio > 0.75) return 1;
  return 0;
}

export interface TreeNodeItemProps<T extends TreeNodeBase = DataNode> {
  node: FlatTreeNode<T>;
  index: number;
  treeProps: TreeProps<T>;
  prefix: string;
  semantic: ReturnType<typeof resolveSemantic<TreeSlots, TreeProps<T>>>;
  isExpanded: boolean;
  isSelected: boolean;
  isChecked: boolean;
  isHalfChecked: boolean;
  isLoading: boolean;
  isFiltered: boolean;
  isDragOver: boolean;
  dropPosition: -1 | 0 | 1 | null;
  isRtl: boolean;
  isZh?: boolean;
  hasShowLine: boolean;
  showLeafIcon: boolean;
  lineMeta?: TreeLineMeta;
  isRoving: boolean;
  itemRefs: Map<TreeKey, HTMLElement>;
  flatNodes: () => FlatTreeNode<T>[];
  flatIndexMap: () => Map<TreeKey, number>;
  parentMap: () => Map<TreeKey, TreeKey | null>;
  nodeMap: () => Map<TreeKey, T>;
  expandedKeys: () => TreeKey[] | undefined;
  dragKey: () => TreeKey | null;
  setDragKey: (key: TreeKey | null) => void;
  setDragOverKey: (key: TreeKey | null) => void;
  setDropPosition: (pos: -1 | 0 | 1 | null) => void;
  setFocusedKey: (key: TreeKey | null) => void;
  isDescendant: (ancestorKey: TreeKey, targetKey: TreeKey) => boolean;
  focusNode: (key: TreeKey | undefined) => void;
  onToggleExpand: (node: FlatTreeNode<T>) => Promise<void>;
  onSelectNode: (node: FlatTreeNode<T>) => void;
  onCheckNode: (node: FlatTreeNode<T>, checked: boolean) => void;
}

export function TreeNodeItem<T extends TreeNodeBase = DataNode>(props: TreeNodeItemProps<T>) {
  const isDisabled = () => Boolean(props.treeProps.disabled || props.node.disabled);
  const canCheck = () => Boolean(props.treeProps.checkable && props.node.data.checkable !== false);
  const isDefaultSwitcherIcon = () => isNullish(props.treeProps.switcherIcon) && !props.hasShowLine;
  let rowEl: HTMLDivElement | undefined;

  onSettled(() => {
    const key = untrack(() => props.node.key);
    const refs = untrack(() => props.itemRefs);
    const el = rowEl;
    if (el) {
      refs.set(key, el);
    }
    return () => {
      if (el && refs.get(key) === el) {
        refs.delete(key);
      }
      rowEl = undefined;
    };
  });

  const dragIconNode = () => {
    const d = props.treeProps.draggable;
    if (typeof d === "object" && d !== null) {
      if (d.icon === false) return null;
      if (d.icon !== undefined) return d.icon;
    }
    return <GripVertical size={12} />;
  };

  const renderNodeIcon = () => {
    const ic = (props.node.data as DataNode).icon ?? props.treeProps.icon;
    if (isFunc(ic)) {
      return ic({
        expanded: props.isExpanded,
        selected: props.isSelected,
        isLeaf: props.node.isLeaf,
      });
    }
    return ic;
  };

  const renderLeafIcon = () => {
    const leafCfg = isObject(props.treeProps.showLine)
      ? props.treeProps.showLine.showLeafIcon
      : true;
    if (isFunc(leafCfg)) {
      return leafCfg({ isLeaf: true, expanded: false });
    }
    if (leafCfg !== undefined && !isBool(leafCfg)) {
      return leafCfg;
    }
    return <FileIcon size={14} class={`${props.prefix}-switcher-leaf-icon`} />;
  };

  const renderSwitcherIcon = () => {
    const icon = props.treeProps.switcherIcon;
    if (isFunc(icon)) {
      return (icon as (p: { expanded: boolean }) => JSX.Element)({
        expanded: props.isExpanded,
      });
    }
    if (!isNullish(icon)) {
      return icon;
    }
    if (props.hasShowLine) {
      return (
        <span class={`${props.prefix}-switcher-line-icon`}>
          {props.isExpanded ? <Minus size={9} /> : <Plus size={9} />}
        </span>
      );
    }
    return <CaretRight size={10} />;
  };

  return (
    <div
      ref={(el) => {
        rowEl = el;
      }}
      role="treeitem"
      aria-level={props.node.level + 1}
      aria-expanded={!props.node.isLeaf ? (props.isExpanded ? "true" : "false") : undefined}
      aria-selected={props.isSelected ? "true" : "false"}
      aria-checked={
        canCheck()
          ? props.isHalfChecked
            ? "mixed"
            : props.isChecked
              ? "true"
              : "false"
          : undefined
      }
      aria-disabled={isDisabled() ? "true" : undefined}
      tabindex={isDisabled() ? -1 : props.isRoving ? 0 : -1}
      draggable={
        props.treeProps.draggable &&
        !isDisabled() &&
        isNodeDraggable(props.treeProps.draggable, props.node.data)
          ? "true"
          : undefined
      }
      class={props.semantic.cls(
        "item",
        `${props.prefix}-treenode`,
        props.isSelected && `${props.prefix}-treenode-selected`,
        isDisabled() && `${props.prefix}-treenode-disabled`,
        props.isFiltered && `${props.prefix}-treenode-filter`,
        props.isDragOver &&
          (props.dropPosition === -1
            ? `${props.prefix}-treenode-drag-over-gap-top`
            : props.dropPosition === 1
              ? `${props.prefix}-treenode-drag-over-gap-bottom`
              : `${props.prefix}-treenode-drag-over`)
      )}
      style={props.semantic.sty("item")}
      onFocus={() => props.setFocusedKey(props.node.key)}
      onContextMenu={(e) => {
        props.treeProps.onRightClick?.({ event: e, node: props.node.data });
      }}
      onDblClick={(e) => {
        props.treeProps.onDoubleClick?.(e, props.node.data);
      }}
      onKeyDown={(e) => {
        const cur = props.node;
        const list = props.flatNodes();
        const curIdx = props.flatIndexMap().get(cur.key) ?? -1;
        if (e.key === "ArrowDown") {
          e.preventDefault();
          for (let i = curIdx + 1; i < list.length; i++) {
            if (!list[i].disabled) {
              props.focusNode(list[i].key);
              break;
            }
          }
          return;
        }
        if (e.key === "ArrowUp") {
          e.preventDefault();
          for (let i = curIdx - 1; i >= 0; i--) {
            if (!list[i].disabled) {
              props.focusNode(list[i].key);
              break;
            }
          }
          return;
        }
        if (e.key === "Home") {
          e.preventDefault();
          const first = list.find((n) => !n.disabled);
          props.focusNode(first?.key);
          return;
        }
        if (e.key === "End") {
          e.preventDefault();
          for (let i = list.length - 1; i >= 0; i--) {
            if (!list[i].disabled) {
              props.focusNode(list[i].key);
              break;
            }
          }
          return;
        }
        if (isDisabled()) return;
        const expandKey = props.isRtl ? "ArrowLeft" : "ArrowRight";
        const collapseKey = props.isRtl ? "ArrowRight" : "ArrowLeft";
        if (e.key === expandKey) {
          e.preventDefault();
          if (!cur.isLeaf && !props.isExpanded) {
            void props.onToggleExpand(cur);
          } else if (props.isExpanded && cur.childKeys.length > 0) {
            props.focusNode(cur.childKeys[0]);
          }
        } else if (e.key === collapseKey) {
          e.preventDefault();
          if (props.isExpanded) {
            void props.onToggleExpand(cur);
          } else {
            const pk = props.parentMap().get(cur.key);
            if (!isNullish(pk)) props.focusNode(pk);
          }
        } else if (e.key === "Enter") {
          e.preventDefault();
          props.onSelectNode(cur);
        } else if (e.key === " ") {
          e.preventDefault();
          if (canCheck()) props.onCheckNode(cur, !props.isChecked);
          else props.onSelectNode(cur);
        }
      }}
      onDragStart={(e) => {
        if (
          props.treeProps.draggable &&
          isNodeDraggable(props.treeProps.draggable, props.node.data)
        ) {
          props.setDragKey(props.node.key);
          props.treeProps.onDragStart?.({ event: e, node: props.node.data });
        }
      }}
      onDragEnter={(e) => {
        const dk = props.dragKey();
        const curKey = props.node.key;
        if (
          props.treeProps.draggable &&
          dk !== null &&
          dk !== curKey &&
          !props.isDescendant(dk, curKey)
        ) {
          props.treeProps.onDragEnter?.({
            event: e,
            node: props.node.data,
            expandedKeys: props.expandedKeys() ?? [],
          });
        }
      }}
      onDragOver={(e) => {
        const dk = props.dragKey();
        const curKey = props.node.key;
        if (
          props.treeProps.draggable &&
          dk !== null &&
          dk !== curKey &&
          !props.isDescendant(dk, curKey)
        ) {
          const pos = getDropPosition(e);
          const dragNode = props.nodeMap().get(dk);
          const allowed =
            !props.treeProps.allowDrop ||
            !dragNode ||
            props.treeProps.allowDrop({ dragNode, dropNode: props.node.data, dropPosition: pos });
          if (allowed) {
            e.preventDefault();
            props.setDragOverKey(curKey);
            props.setDropPosition(pos);
            props.treeProps.onDragOver?.({ event: e, node: props.node.data });
          } else if (props.isDragOver) {
            props.setDragOverKey(null);
            props.setDropPosition(null);
          }
        }
      }}
      onDragLeave={(e) => {
        if (props.isDragOver) {
          props.setDragOverKey(null);
          props.setDropPosition(null);
        }
        props.treeProps.onDragLeave?.({ event: e, node: props.node.data });
      }}
      onDragEnd={(e) => {
        props.setDragOverKey(null);
        props.setDropPosition(null);
        props.setDragKey(null);
        props.treeProps.onDragEnd?.({ event: e, node: props.node.data });
      }}
      onDrop={(e) => {
        e.preventDefault();
        const dk = props.dragKey();
        const cur = props.node;
        const pos = getDropPosition(e);
        props.setDragOverKey(null);
        props.setDropPosition(null);
        props.setDragKey(null);
        if (dk !== null && dk !== cur.key && !props.isDescendant(dk, cur.key)) {
          const dragNode = props.nodeMap().get(dk);
          if (
            dragNode &&
            (!props.treeProps.allowDrop ||
              props.treeProps.allowDrop({ dragNode, dropNode: cur.data, dropPosition: pos }))
          ) {
            props.treeProps.onDrop?.({
              event: e,
              node: cur.data,
              dragNode,
              dragNodesKeys: [dk],
              dropPosition: pos,
              dropToGap: pos !== 0,
            });
          }
        }
      }}
    >
      <Show when={props.node.level > 0}>
        <span class={`${props.prefix}-indent`} aria-hidden="true">
          <Repeat count={props.node.level}>
            {(lvl) => {
              const isConnector = () => lvl === props.node.level - 1;
              const isEnd = () => isConnector() && Boolean(props.lineMeta?.isLast);
              const isMid = () => isConnector() && !props.lineMeta?.isLast;
              const isNoop = () =>
                props.hasShowLine &&
                !isConnector() &&
                props.lineMeta?.ancestorHasLine[lvl + 1] === false;
              return (
                <span
                  class={cx(
                    `${props.prefix}-indent-unit`,
                    props.hasShowLine && isEnd() && `${props.prefix}-indent-unit-end`,
                    props.hasShowLine && isMid() && `${props.prefix}-indent-unit-mid`,
                    isNoop() && `${props.prefix}-indent-unit-noop`
                  )}
                />
              );
            }}
          </Repeat>
        </span>
      </Show>

      <Show when={props.treeProps.draggable && dragIconNode() !== null}>
        <span class={`${props.prefix}-draggable-icon`} aria-hidden="true">
          {dragIconNode()}
        </span>
      </Show>

      <Show
        when={!props.node.isLeaf}
        fallback={
          <span
            class={props.semantic.cls(
              "itemSwitcher",
              `${props.prefix}-switcher`,
              `${props.prefix}-switcher-noop`,
              props.hasShowLine && props.showLeafIcon && `${props.prefix}-switcher-leaf`
            )}
            style={props.semantic.sty("itemSwitcher")}
            aria-hidden="true"
          >
            <Show when={props.hasShowLine && props.showLeafIcon}>{renderLeafIcon()}</Show>
          </span>
        }
      >
        <button
          type="button"
          tabindex={-1}
          aria-label={
            props.isZh
              ? props.isExpanded
                ? "收起"
                : "展开"
              : props.isExpanded
                ? "Collapse"
                : "Expand"
          }
          class={props.semantic.cls(
            "itemSwitcher",
            `${props.prefix}-switcher`,
            props.isExpanded && `${props.prefix}-switcher-open`,
            props.hasShowLine &&
              props.isExpanded &&
              props.node.childKeys.length > 0 &&
              `${props.prefix}-switcher-has-children`
          )}
          style={props.semantic.sty("itemSwitcher")}
          onClick={(e) => {
            e.stopPropagation();
            void props.onToggleExpand(props.node);
          }}
        >
          <Show
            when={!props.isLoading}
            fallback={
              props.treeProps.switcherLoadingIcon ?? (
                <Loader size={12} class={`${props.prefix}-loading-icon`} />
              )
            }
          >
            <span
              class={cx(
                `${props.prefix}-switcher-icon`,
                isDefaultSwitcherIcon() && `${props.prefix}-switcher-icon-default`
              )}
            >
              {renderSwitcherIcon()}
            </span>
          </Show>
        </button>
      </Show>

      <Show when={canCheck()}>
        <span class={`${props.prefix}-checkbox-wrap`} onClick={(e) => e.stopPropagation()}>
          <NoFormStyle override status>
            <Checkbox
              checked={props.isChecked}
              indeterminate={props.isHalfChecked}
              disabled={isDisabled() || props.node.disableCheckbox}
              onChange={(ev) => props.onCheckNode(props.node, ev.target.checked)}
            />
          </NoFormStyle>
        </span>
      </Show>

      <span
        class={cx(
          `${props.prefix}-node-content-wrapper`,
          props.isSelected && `${props.prefix}-node-selected`
        )}
        onClick={(e) => {
          props.treeProps.onClick?.(e, props.node.data);
          props.onSelectNode(props.node);
          if (props.treeProps.expandAction === "click" && !props.node.isLeaf && !isDisabled()) {
            void props.onToggleExpand(props.node);
          }
        }}
        onDblClick={() => {
          if (
            props.treeProps.expandAction === "doubleClick" &&
            !props.node.isLeaf &&
            !isDisabled()
          ) {
            void props.onToggleExpand(props.node);
          }
        }}
      >
        <Show when={props.treeProps.showIcon}>
          <span
            class={props.semantic.cls("itemIcon", `${props.prefix}-iconEle`)}
            style={props.semantic.sty("itemIcon")}
          >
            {renderNodeIcon()}
          </span>
        </Show>
        <span
          class={props.semantic.cls("itemTitle", `${props.prefix}-title`)}
          style={props.semantic.sty("itemTitle")}
        >
          {props.treeProps.titleRender
            ? props.treeProps.titleRender(props.node.data)
            : (getTreeNodeTitle(props.node.data, props.treeProps.fieldNames) as JSX.Element)}
        </span>
      </span>
    </div>
  );
}
