import { isArray, isNullish } from "./is";

// Shared O(N) tree data flattening, cascading check, and strategy utilities for sui

export type TreeKey = string | number;

export interface TreeFieldNames {
  title?: string;
  key?: string;
  children?: string;
}

export interface TreeNodeBase {
  key?: TreeKey;
  title?: unknown;
  children?: TreeNodeBase[];
  disabled?: boolean;
  disableCheckbox?: boolean;
  checkable?: boolean;
  isLeaf?: boolean;
  selectable?: boolean;
  [k: string]: unknown;
}

export interface FlatTreeNode<T extends TreeNodeBase = TreeNodeBase> {
  key: TreeKey;
  data: T;
  level: number;
  parentKey: TreeKey | null;
  pos: string;
  isLeaf: boolean;
  disabled: boolean;
  disableCheckbox: boolean;
  childKeys: TreeKey[];
}

export interface TreeKeyMaps<T extends TreeNodeBase = TreeNodeBase> {
  nodeMap: Map<TreeKey, T>;
  parentMap: Map<TreeKey, TreeKey | null>;
  childrenMap: Map<TreeKey, TreeKey[]>;
  disabledMap: Map<TreeKey, boolean>;
  allKeys: TreeKey[];
}

export type CheckedStrategy = "SHOW_ALL" | "SHOW_PARENT" | "SHOW_CHILD";

export function getTreeNodeKey<T extends TreeNodeBase>(
  node: T,
  fieldNames?: TreeFieldNames,
  fallback?: TreeKey
): TreeKey {
  const kField = fieldNames?.key ?? "key";
  const val = node[kField];
  if (!isNullish(val)) return val as TreeKey;
  if (kField !== "key" && !isNullish(node.key)) {
    return node.key as TreeKey;
  }
  if ("value" in node && !isNullish(node.value)) {
    return node.value as TreeKey;
  }
  return fallback ?? "";
}

export function getTreeNodeChildren<T extends TreeNodeBase>(
  node: T,
  fieldNames?: TreeFieldNames
): T[] | undefined {
  const cField = fieldNames?.children ?? "children";
  const val = node[cField];
  return isArray(val) ? (val as T[]) : undefined;
}

export function getTreeNodeTitle<T extends TreeNodeBase>(
  node: T,
  fieldNames?: TreeFieldNames
): unknown {
  const tField = fieldNames?.title ?? "title";
  if (node[tField] !== undefined) return node[tField];
  return node.label ?? node.title;
}

export function buildTreeKeyMaps<T extends TreeNodeBase>(
  nodes: T[],
  fieldNames?: TreeFieldNames
): TreeKeyMaps<T> {
  const nodeMap = new Map<TreeKey, T>();
  const parentMap = new Map<TreeKey, TreeKey | null>();
  const childrenMap = new Map<TreeKey, TreeKey[]>();
  const disabledMap = new Map<TreeKey, boolean>();
  const allKeys: TreeKey[] = [];

  const visit = (list: T[], parentKey: TreeKey | null, prefix: string) => {
    for (let i = 0; i < list.length; i++) {
      const node = list[i];
      const key = getTreeNodeKey(node, fieldNames, `${prefix}-${i}`);
      const kids = getTreeNodeChildren(node, fieldNames) ?? [];
      const childKeys = kids.map((c, idx) =>
        getTreeNodeKey(c, fieldNames, `${prefix}-${i}-${idx}`)
      );
      const isDis = Boolean(node.disabled || node.disableCheckbox || node.checkable === false);

      nodeMap.set(key, node);
      parentMap.set(key, parentKey);
      childrenMap.set(key, childKeys);
      disabledMap.set(key, isDis);
      allKeys.push(key);

      if (kids.length > 0) {
        visit(kids, key, `${prefix}-${i}`);
      }
    }
  };

  visit(nodes, null, "0");
  return { nodeMap, parentMap, childrenMap, disabledMap, allKeys };
}

export function flattenVisibleTree<T extends TreeNodeBase>(
  nodes: T[],
  expandedSet: Set<TreeKey>,
  fieldNames?: TreeFieldNames,
  expandAll = false,
  hasLoadData = false
): FlatTreeNode<T>[] {
  const result: FlatTreeNode<T>[] = [];

  const walk = (list: T[], level: number, parentKey: TreeKey | null, prefix: string) => {
    for (let i = 0; i < list.length; i++) {
      const node = list[i];
      const pos = `${prefix}-${i}`;
      const key = getTreeNodeKey(node, fieldNames, pos);
      const kids = getTreeNodeChildren(node, fieldNames) ?? [];
      const childKeys = kids.map((c, idx) => getTreeNodeKey(c, fieldNames, `${pos}-${idx}`));
      const isLeaf =
        node.isLeaf !== undefined ? Boolean(node.isLeaf) : hasLoadData ? false : kids.length === 0;

      result.push({
        key,
        data: node,
        level,
        parentKey,
        pos,
        isLeaf,
        disabled: Boolean(node.disabled),
        disableCheckbox: Boolean(node.disableCheckbox),
        childKeys,
      });

      if (kids.length > 0 && (expandAll || expandedSet.has(key))) {
        walk(kids, level + 1, key, pos);
      }
    }
  };

  walk(nodes, 0, null, "0");
  return result;
}

export function getDescendantKeys(maps: TreeKeyMaps, key: TreeKey): TreeKey[] {
  const out: TreeKey[] = [];
  const stack = [...(maps.childrenMap.get(key) ?? [])];
  while (stack.length > 0) {
    const k = stack.pop()!;
    out.push(k);
    const kids = maps.childrenMap.get(k);
    if (kids && kids.length > 0) {
      for (const c of kids) stack.push(c);
    }
  }
  return out;
}

export function getPathToKey<T extends TreeNodeBase>(
  maps: TreeKeyMaps<T>,
  key: TreeKey
): TreeKey[] {
  const path: TreeKey[] = [];
  let cur: TreeKey | null | undefined = key;
  while (!isNullish(cur)) {
    path.push(cur);
    cur = maps.parentMap.get(cur);
  }
  path.reverse();
  return path;
}

/**
 * Ant Design cascading check conduction algorithm (O(N)).
 * Handles both checking (propagates down then up) and unchecking cleanly,
 * skipping disabled / disableCheckbox nodes.
 */
export function conductCheck(
  checkedKeysInput: TreeKey[],
  maps: TreeKeyMaps,
  toggle?: { key: TreeKey; checked: boolean }
): { checkedKeys: TreeKey[]; halfCheckedKeys: TreeKey[] } {
  const checkedSet = new Set<TreeKey>(checkedKeysInput);

  // Single visited-guarded DFS expands all initially checked parents down to non-disabled
  // descendants in O(N) instead of re-walking nested subtrees per ancestor key.
  const expanded = new Set<TreeKey>();
  const stack: TreeKey[] = [];
  for (let i = 0; i < checkedKeysInput.length; i++) {
    const startKey = checkedKeysInput[i];
    if (expanded.has(startKey)) continue;
    expanded.add(startKey);
    const kids = maps.childrenMap.get(startKey);
    if (kids && kids.length > 0) {
      for (let j = 0; j < kids.length; j++) {
        if (!expanded.has(kids[j])) stack.push(kids[j]);
      }
    }
  }
  while (stack.length > 0) {
    const k = stack.pop()!;
    if (expanded.has(k)) continue;
    expanded.add(k);
    if (!maps.disabledMap.get(k)) checkedSet.add(k);
    const kids = maps.childrenMap.get(k);
    if (kids && kids.length > 0) {
      for (let j = 0; j < kids.length; j++) {
        if (!expanded.has(kids[j])) stack.push(kids[j]);
      }
    }
  }

  if (toggle) {
    const { key, checked } = toggle;
    if (checked) {
      if (!maps.disabledMap.get(key)) checkedSet.add(key);
      for (const desc of getDescendantKeys(maps, key)) {
        if (!maps.disabledMap.get(desc)) checkedSet.add(desc);
      }
    } else {
      if (!maps.disabledMap.get(key)) checkedSet.delete(key);
      for (const desc of getDescendantKeys(maps, key)) {
        if (!maps.disabledMap.get(desc)) checkedSet.delete(desc);
      }
    }
  }

  // Bottom-up reconciliation for checked & halfChecked (in-place reverse loop, zero clone)
  const halfCheckedSet = new Set<TreeKey>();
  const allKeys = maps.allKeys;
  for (let i = allKeys.length - 1; i >= 0; i--) {
    const key = allKeys[i];
    const kids = maps.childrenMap.get(key);
    if (!kids || kids.length === 0) continue;
    if (maps.disabledMap.get(key)) {
      halfCheckedSet.delete(key);
      continue;
    }

    let allChecked = true;
    let someChecked = false;
    let enabledCount = 0;

    for (let j = 0; j < kids.length; j++) {
      const child = kids[j];
      const childDis = maps.disabledMap.get(child);
      if (!childDis) enabledCount++;
      if (checkedSet.has(child)) {
        someChecked = true;
      } else {
        if (!childDis) allChecked = false;
        if (halfCheckedSet.has(child)) someChecked = true;
      }
    }

    if (enabledCount > 0 && allChecked && someChecked) {
      checkedSet.add(key);
      halfCheckedSet.delete(key);
    } else if (someChecked) {
      checkedSet.delete(key);
      halfCheckedSet.add(key);
    } else {
      checkedSet.delete(key);
      halfCheckedSet.delete(key);
    }
  }

  return {
    checkedKeys: allKeys.filter((k) => checkedSet.has(k)),
    halfCheckedKeys: allKeys.filter((k) => halfCheckedSet.has(k)),
  };
}

export function filterCheckedKeysByStrategy(
  checkedKeys: TreeKey[],
  maps: TreeKeyMaps,
  strategy: CheckedStrategy = "SHOW_CHILD"
): TreeKey[] {
  if (strategy === "SHOW_ALL") return checkedKeys;
  const set = new Set(checkedKeys);
  if (strategy === "SHOW_PARENT") {
    return checkedKeys.filter((k) => {
      const parent = maps.parentMap.get(k);
      if (isNullish(parent) || !set.has(parent)) {
        return true;
      }
      return false;
    });
  }
  // SHOW_CHILD
  return checkedKeys.filter((k) => {
    const kids = maps.childrenMap.get(k);
    return !kids || kids.length === 0;
  });
}

export function convertSimpleDataToTree<
  T extends {
    id?: TreeKey;
    pId?: TreeKey | null;
    value?: TreeKey;
    title?: unknown;
    [k: string]: unknown;
  },
>(list: T[], config: { id?: string; pId?: string; rootPId?: TreeKey | null } = {}): T[] {
  const idKey = config.id ?? "id";
  const pIdKey = config.pId ?? "pId";
  const rootPId = config.rootPId ?? null;

  const map = new Map<TreeKey, T & { children?: T[] }>();
  const roots: T[] = [];

  for (const item of list) {
    const id = (item[idKey] ?? item.value ?? "") as TreeKey;
    map.set(id, { ...item });
  }
  for (const item of list) {
    const id = (item[idKey] ?? item.value ?? "") as TreeKey;
    const pId = (item[pIdKey] ?? null) as TreeKey | null;
    const node = map.get(id)!;
    if (pId === rootPId || pId === null || pId === undefined || !map.has(pId)) {
      roots.push(node);
    } else {
      const parent = map.get(pId)!;
      if (!parent.children) parent.children = [];
      parent.children.push(node);
    }
  }
  return roots;
}
