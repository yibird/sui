import { isArray } from "_utils/index";
import type { ItemType, MenuDividerType, MenuItemGroupType, SubMenuType } from "./types";

export function isDivider(item: ItemType): item is MenuDividerType {
  return (item as MenuDividerType).type === "divider";
}

export function isGroup(item: ItemType): item is MenuItemGroupType {
  return (item as MenuItemGroupType).type === "group";
}

export function isSubMenu(item: ItemType): item is SubMenuType {
  return !isDivider(item) && !isGroup(item) && isArray((item as SubMenuType).children);
}

export function getMenuItemKey(item: ItemType, idx: number): string {
  return item.key !== undefined
    ? String(item.key)
    : `__${(item as MenuDividerType | MenuItemGroupType).type ?? "item"}_${idx}`;
}

export function hasSelectedDescendant(
  list: ItemType[] | undefined,
  selected: ReadonlySet<string>
): boolean {
  if (!list || selected.size === 0) return false;
  for (const c of list) {
    if (isDivider(c)) continue;
    if (isGroup(c) || isSubMenu(c)) {
      if (hasSelectedDescendant(c.children, selected)) return true;
    } else if (selected.has(String(c.key))) {
      return true;
    }
  }
  return false;
}

export function isElementOutOfScrollView(el: HTMLElement): boolean {
  const rect = el.getBoundingClientRect();
  const vh = window.innerHeight;
  const vw = window.innerWidth;
  if (rect.bottom <= 0 || rect.top >= vh || rect.right <= 0 || rect.left >= vw) {
    return true;
  }
  let parent = el.parentElement;
  while (parent && parent !== document.body && parent !== document.documentElement) {
    const cs = getComputedStyle(parent);
    if (/(auto|scroll|clip|hidden)/.test(cs.overflowY + cs.overflowX)) {
      const pr = parent.getBoundingClientRect();
      if (
        rect.bottom <= pr.top ||
        rect.top >= pr.bottom ||
        rect.right <= pr.left ||
        rect.left >= pr.right
      ) {
        return true;
      }
    }
    parent = parent.parentElement;
  }
  return false;
}

export function getNextMenuFocusIndex(
  currentIdx: number,
  length: number,
  key: string,
  isHorizontal: boolean,
  isRtl: boolean
): number | null {
  if (length <= 0) return null;
  const nextKey = isHorizontal ? (isRtl ? "ArrowLeft" : "ArrowRight") : "ArrowDown";
  const prevKey = isHorizontal ? (isRtl ? "ArrowRight" : "ArrowLeft") : "ArrowUp";

  if (key === nextKey) {
    return currentIdx < 0 ? 0 : (currentIdx + 1) % length;
  }
  if (key === prevKey) {
    return currentIdx < 0 ? length - 1 : (currentIdx - 1 + length) % length;
  }
  if (key === "Home") {
    return 0;
  }
  if (key === "End") {
    return length - 1;
  }
  return null;
}
