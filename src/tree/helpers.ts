import {
  getTreeNodeChildren,
  getTreeNodeKey,
  isFunc,
  isNullish,
  isObject,
  type TreeFieldNames,
  type TreeKey,
  type TreeNodeBase,
} from "_utils/index";
import type { TreeProps } from "./types";

export const ROW_HEIGHT = 28;

export interface TreeLineMeta {
  isLast: boolean;
  ancestorHasLine: boolean[];
}

export function extractCheckedArray<T extends TreeNodeBase>(
  val: TreeProps<T>["checkedKeys"]
): TreeKey[] | undefined {
  if (val === undefined) return undefined;
  return Array.isArray(val) ? val : val.checked;
}

export function expandWithParents(
  keys: TreeKey[],
  parentMap: Map<TreeKey, TreeKey | null>
): TreeKey[] {
  const out = new Set<TreeKey>(keys);
  for (const k of keys) {
    let cur = parentMap.get(k);
    while (!isNullish(cur)) {
      if (out.has(cur)) break;
      out.add(cur);
      cur = parentMap.get(cur);
    }
  }
  return Array.from(out);
}

export function buildLineMeta<T extends TreeNodeBase>(
  treeData: T[],
  expanded: Set<TreeKey>,
  fieldNames: TreeFieldNames | undefined
): Map<TreeKey, TreeLineMeta> {
  const meta = new Map<TreeKey, TreeLineMeta>();
  const walk = (list: T[], ancestorHasLine: boolean[], posPrefix: string) => {
    for (let i = 0; i < list.length; i++) {
      const node = list[i];
      const pos = `${posPrefix}-${i}`;
      const key = getTreeNodeKey(node, fieldNames, pos);
      const isLast = i === list.length - 1;
      meta.set(key, { isLast, ancestorHasLine });
      const kids = getTreeNodeChildren(node, fieldNames);
      if (kids && kids.length > 0 && expanded.has(key)) {
        walk(kids, [...ancestorHasLine, !isLast], pos);
      }
    }
  };
  walk(treeData, [], "0");
  return meta;
}

export function isDescendantKey(
  childrenMap: Map<TreeKey, TreeKey[]>,
  ancestorKey: TreeKey,
  targetKey: TreeKey
): boolean {
  const children = childrenMap.get(ancestorKey) ?? [];
  for (const ck of children) {
    if (ck === targetKey || isDescendantKey(childrenMap, ck, targetKey)) return true;
  }
  return false;
}

export function isNodeDraggable<T extends TreeNodeBase>(
  draggable: TreeProps<T>["draggable"],
  data: T
): boolean {
  if (!draggable) return false;
  if (isFunc(draggable)) return draggable(data);
  if (isObject(draggable) && draggable.nodeDraggable) {
    return draggable.nodeDraggable(data);
  }
  return true;
}
