import type { Accessor } from "solid-js";
import type { JSX } from "@solidjs/web";
import type { SemanticProps, TreeFieldNames, TreeKey, TreeNodeBase } from "_utils/index";

export type TreeSlots = "root" | "item" | "itemIcon" | "itemTitle" | "itemSwitcher";

export interface DataNode extends TreeNodeBase {
  key: TreeKey;
  title?: JSX.Element;
  icon?:
    | JSX.Element
    | ((props: { expanded: boolean; selected: boolean; isLeaf: boolean }) => JSX.Element);
  children?: DataNode[];
}

export interface TreeRef {
  nativeElement: HTMLDivElement | undefined;
  scrollTo: (config: { key?: TreeKey; align?: "top" | "bottom" | "auto"; offset?: number }) => void;
}

export type DraggableFn<T extends TreeNodeBase = DataNode> = (node: T) => boolean;

export interface DraggableConfig<T extends TreeNodeBase = DataNode> {
  icon?: JSX.Element | false;
  nodeDraggable?: DraggableFn<T>;
}

export interface TreeProps<T extends TreeNodeBase = DataNode> extends SemanticProps<
  TreeSlots,
  TreeProps<T>
> {
  ref?: (instance: TreeRef) => void;
  treeData?: T[];
  fieldNames?: TreeFieldNames;
  checkable?: boolean;
  checkStrictly?: boolean;
  checkedKeys?: TreeKey[] | { checked: TreeKey[]; halfChecked: TreeKey[] };
  defaultCheckedKeys?: TreeKey[];
  expandedKeys?: TreeKey[];
  defaultExpandedKeys?: TreeKey[];
  defaultExpandAll?: boolean;
  autoExpandParent?: boolean;
  defaultExpandParent?: boolean;
  selectedKeys?: TreeKey[];
  defaultSelectedKeys?: TreeKey[];
  loadedKeys?: TreeKey[];
  multiple?: boolean;
  selectable?: boolean;
  blockNode?: boolean;
  expandAction?: false | "click" | "doubleClick";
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
  switcherLoadingIcon?: JSX.Element;
  disabled?: boolean;
  draggable?: boolean | DraggableFn<T> | DraggableConfig<T>;
  tabindex?: number;
  allowDrop?: (info: { dragNode: T; dropNode: T; dropPosition: -1 | 0 | 1 }) => boolean;
  height?: number;
  virtual?: boolean;
  titleRender?: (nodeData: T) => JSX.Element;
  filterTreeNode?: (node: T) => boolean;
  loadData?: (node: T) => Promise<void>;
  onClick?: (e: MouseEvent, node: T) => void;
  onExpand?: (expandedKeys: TreeKey[], info: { node: T; expanded: boolean }) => void;
  onSelect?: (selectedKeys: TreeKey[], info: { node: T; selected: boolean }) => void;
  onCheck?: (
    checked: TreeKey[] | { checked: TreeKey[]; halfChecked: TreeKey[] },
    info: { node: T; checked: boolean; halfCheckedKeys: TreeKey[] }
  ) => void;
  onLoad?: (loadedKeys: TreeKey[], info: { event: "load"; node: T }) => void;
  onDoubleClick?: (e: MouseEvent, node: T) => void;
  onRightClick?: (info: { event: MouseEvent; node: T }) => void;
  onDragStart?: (info: { event: DragEvent; node: T }) => void;
  onDragEnter?: (info: { event: DragEvent; node: T; expandedKeys: TreeKey[] }) => void;
  onDragOver?: (info: { event: DragEvent; node: T }) => void;
  onDragLeave?: (info: { event: DragEvent; node: T }) => void;
  onDragEnd?: (info: { event: DragEvent; node: T }) => void;
  onDrop?: (info: {
    event: DragEvent;
    node: T;
    dragNode: T;
    dragNodesKeys: TreeKey[];
    dropPosition: number;
    dropToGap: boolean;
  }) => void;
}

export interface UseTreeConfig {
  defaultExpandedKeys?: TreeKey[];
  defaultSelectedKeys?: TreeKey[];
  defaultCheckedKeys?: TreeKey[];
}

export interface TreeInstance {
  expandedKeys: Accessor<TreeKey[]>;
  selectedKeys: Accessor<TreeKey[]>;
  checkedKeys: Accessor<TreeKey[]>;
  setExpandedKeys: (keys: TreeKey[]) => void;
  setSelectedKeys: (keys: TreeKey[]) => void;
  setCheckedKeys: (keys: TreeKey[]) => void;
  expandAll: (keys: TreeKey[]) => void;
  collapseAll: () => void;
  reset: () => void;
}
