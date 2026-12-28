import { createMemo, createSignal, For, onSettled, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import { cx, isFunc, isNumber, isObject, isString, resolveSemantic, toPx } from "_utils/index";
import { useComponentConfig, useConfig } from "_hooks/useConfig";
import type { ListyProps, ListyRef, ListyScrollAlign } from "./types";
import "./style/index.less";

interface ListyGroupRow<T> {
  kind: "group";
  id: string;
  groupKey: string | number;
  items: T[];
  top: number;
  height: number;
}

interface ListyItemRow<T> {
  kind: "item";
  id: string;
  item: T;
  index: number;
  itemKey: string | number;
  top: number;
  height: number;
}

type ListyRow<T> = ListyGroupRow<T> | ListyItemRow<T>;

const OVERSCAN = 6;
const DEFAULT_ITEM_HEIGHT = 48;
const DEFAULT_GROUP_HEADER_HEIGHT = 38;

function resolveRowKey<T>(
  item: T,
  index: number,
  rowKey?: keyof T | ((item: T, index: number) => string | number)
): string | number {
  if (isFunc(rowKey)) return rowKey(item, index);
  if (rowKey !== undefined && isObject(item)) {
    const val = (item as Record<PropertyKey, unknown>)[rowKey];
    if (isString(val) || isNumber(val)) return val;
  }
  return index;
}

function findStartIndex<T>(rows: ListyRow<T>[], scrollTop: number): number {
  let lo = 0;
  let hi = rows.length - 1;
  let ans = rows.length;
  while (lo <= hi) {
    const mid = (lo + hi) >>> 1;
    if (rows[mid].top + rows[mid].height > scrollTop) {
      ans = mid;
      hi = mid - 1;
    } else {
      lo = mid + 1;
    }
  }
  return ans;
}

function findEndIndex<T>(rows: ListyRow<T>[], scrollBottom: number, from: number): number {
  let lo = from;
  let hi = rows.length - 1;
  let ans = rows.length;
  while (lo <= hi) {
    const mid = (lo + hi) >>> 1;
    if (rows[mid].top >= scrollBottom) {
      ans = mid;
      hi = mid - 1;
    } else {
      lo = mid + 1;
    }
  }
  return ans;
}

export function Listy<T = unknown>(props: ListyProps<T>) {
  const config = useConfig();
  const cfgPart = useComponentConfig("listy");
  const semantic = resolveSemantic(cfgPart, () => props);
  const prefix = () => config().getPrefixCls("listy", props.prefixCls);

  const [scrollTop, setScrollTop] = createSignal(0);
  let holderRef: HTMLDivElement | undefined;
  const rowRefs = new Map<string, HTMLDivElement>();
  onSettled(() => () => {
    holderRef = undefined;
    rowRefs.clear();
  });

  const estItemHeight = () => {
    const h = props.itemHeight ?? DEFAULT_ITEM_HEIGHT;
    return h > 0 ? h : DEFAULT_ITEM_HEIGHT;
  };

  const isVirtual = () => Boolean(props.virtual && isNumber(props.height));

  const flatRows = createMemo<{
    rows: ListyRow<T>[];
    groupRows: ListyGroupRow<T>[];
    itemRowByKey: Map<string | number, ListyItemRow<T>>;
    groupRowByKey: Map<string | number, ListyGroupRow<T>>;
    totalHeight: number;
  }>(() => {
    const items = props.items ?? [];
    const itemH = estItemHeight();
    const grp = props.group;
    const rows: ListyRow<T>[] = [];
    const groupRows: ListyGroupRow<T>[] = [];
    const itemRowByKey = new Map<string | number, ListyItemRow<T>>();
    const groupRowByKey = new Map<string | number, ListyGroupRow<T>>();
    let top = 0;

    if (!grp) {
      for (let i = 0; i < items.length; i++) {
        const item = items[i];
        const key = resolveRowKey(item, i, props.rowKey);
        const row: ListyItemRow<T> = {
          kind: "item",
          id: `i:${String(key)}:${i}`,
          item,
          index: i,
          itemKey: key,
          top,
          height: itemH,
        };
        rows.push(row);
        if (!itemRowByKey.has(key)) itemRowByKey.set(key, row);
        top += itemH;
      }
      return { rows, groupRows, itemRowByKey, groupRowByKey, totalHeight: top };
    }

    const groups = new Map<string | number, Array<{ item: T; index: number }>>();
    for (let i = 0; i < items.length; i++) {
      const item = items[i];
      const gk = grp.key(item, i);
      let bucket = groups.get(gk);
      if (!bucket) {
        bucket = [];
        groups.set(gk, bucket);
      }
      bucket.push({ item, index: i });
    }

    for (const [gk, entries] of groups.entries()) {
      const groupItems = entries.map((e) => e.item);
      const groupRow: ListyGroupRow<T> = {
        kind: "group",
        id: `g:${String(gk)}`,
        groupKey: gk,
        items: groupItems,
        top,
        height: DEFAULT_GROUP_HEADER_HEIGHT,
      };
      rows.push(groupRow);
      groupRows.push(groupRow);
      if (!groupRowByKey.has(gk)) groupRowByKey.set(gk, groupRow);
      top += DEFAULT_GROUP_HEADER_HEIGHT;
      for (const entry of entries) {
        const key = resolveRowKey(entry.item, entry.index, props.rowKey);
        const itemRow: ListyItemRow<T> = {
          kind: "item",
          id: `i:${String(gk)}:${String(key)}:${entry.index}`,
          item: entry.item,
          index: entry.index,
          itemKey: key,
          top,
          height: itemH,
        };
        rows.push(itemRow);
        if (!itemRowByKey.has(key)) itemRowByKey.set(key, itemRow);
        top += itemH;
      }
    }

    return { rows, groupRows, itemRowByKey, groupRowByKey, totalHeight: top };
  });

  const windowSlice = createMemo<{ rows: ListyRow<T>[]; offsetY: number }>(() => {
    const { rows } = flatRows();
    if (!isVirtual()) {
      return { rows, offsetY: 0 };
    }
    const viewH = props.height as number;
    const top = scrollTop();
    const first = findStartIndex(rows, top);
    const startIdx = Math.max(0, first - OVERSCAN);
    const last = findEndIndex(rows, top + viewH, Math.min(first, rows.length));
    const endIdx = Math.min(rows.length, last + OVERSCAN);
    const offsetY = startIdx < rows.length ? rows[startIdx].top : 0;
    return { rows: rows.slice(startIdx, endIdx), offsetY };
  });

  const activeStickyState = createMemo<{ group: ListyGroupRow<T>; pushOffset: number } | undefined>(
    () => {
      if (!isVirtual() || !props.group || !props.sticky) return undefined;
      const top = scrollTop();
      if (top <= 0) return undefined;
      const { groupRows } = flatRows();
      if (groupRows.length === 0) return undefined;
      let lo = 0;
      let hi = groupRows.length - 1;
      let curIdx = -1;
      while (lo <= hi) {
        const mid = (lo + hi) >>> 1;
        if (groupRows[mid].top <= top) {
          curIdx = mid;
          lo = mid + 1;
        } else {
          hi = mid - 1;
        }
      }
      if (curIdx < 0) return undefined;
      const current = groupRows[curIdx];
      const nextGroup = groupRows[curIdx + 1];
      const dist = nextGroup ? nextGroup.top - top : Infinity;
      const pushOffset =
        dist < DEFAULT_GROUP_HEADER_HEIGHT ? dist - DEFAULT_GROUP_HEADER_HEIGHT : 0;
      return { group: current, pushOffset };
    }
  );

  const scrollToRow = (row: ListyRow<T>, align: ListyScrollAlign = "auto", offset = 0) => {
    if (!holderRef) return;
    let rowTop = row.top;
    let rowHeight = row.height;
    if (!isVirtual()) {
      const el = rowRefs.get(row.id);
      if (el && el.offsetHeight > 0) {
        rowTop = el.offsetTop;
        rowHeight = el.offsetHeight;
      }
    }
    const viewH = isNumber(props.height) ? props.height : holderRef.clientHeight || rowHeight;
    const currentTop = holderRef.scrollTop;
    let nextTop = currentTop;

    if (align === "top") {
      nextTop = rowTop + offset;
    } else if (align === "bottom") {
      nextTop = rowTop + rowHeight - viewH + offset;
    } else {
      if (rowTop < currentTop) {
        nextTop = rowTop + offset;
      } else if (rowTop + rowHeight > currentTop + viewH) {
        nextTop = rowTop + rowHeight - viewH + offset;
      } else {
        nextTop = currentTop + offset;
      }
    }

    const clamped = Math.max(0, nextTop);
    holderRef.scrollTop = clamped;
    setScrollTop(clamped);
  };

  const api: ListyRef = {
    scrollTo(arg) {
      if (!holderRef || arg === undefined) return;
      if (isNumber(arg)) {
        const clamped = Math.max(0, arg);
        holderRef.scrollTop = clamped;
        setScrollTop(clamped);
        return;
      }
      if ("key" in arg) {
        const target = flatRows().itemRowByKey.get(arg.key);
        if (target) scrollToRow(target, arg.align, arg.offset);
        return;
      }
      if ("groupKey" in arg) {
        const target = flatRows().groupRowByKey.get(arg.groupKey);
        if (target) scrollToRow(target, arg.align, arg.offset);
        return;
      }
      if (arg.top !== undefined) {
        const clamped = Math.max(0, arg.top);
        holderRef.scrollTop = clamped;
        setScrollTop(clamped);
      }
      if (arg.left !== undefined) {
        holderRef.scrollLeft = Math.max(0, arg.left);
      }
    },
  };

  props.ref?.(api);

  const handleScroll = (e: Event) => {
    const el = e.currentTarget as HTMLDivElement | null;
    if (el) {
      setScrollTop(el.scrollTop);
    }
    props.onScroll?.(e);
  };

  const holderStyle = (): JSX.CSSProperties => ({
    height: toPx(props.height),
    "overflow-y": props.height !== undefined ? "auto" : undefined,
    "overflow-x": props.scrollWidth !== undefined ? "auto" : undefined,
  });

  const spacerStyle = (): JSX.CSSProperties => ({
    height: isVirtual() ? `${flatRows().totalHeight}px` : undefined,
    "min-width": toPx(props.scrollWidth),
  });

  const innerStyle = (): JSX.CSSProperties =>
    isVirtual() ? { transform: `translateY(${windowSlice().offsetY}px)` } : {};

  const renderGroupTitle = (row: ListyGroupRow<T>) =>
    props.group?.title ? props.group.title(row.groupKey, row.items) : String(row.groupKey);

  return (
    <div
      class={semantic.cls(
        "root",
        prefix(),
        props.rowHoverable !== false && `${prefix()}-hoverable`,
        config().direction === "rtl" && `${prefix()}-rtl`
      )}
      style={semantic.sty("root")}
    >
      <div
        ref={(el) => {
          holderRef = el;
        }}
        class={`${prefix()}-holder`}
        style={holderStyle()}
        onScroll={handleScroll}
      >
        <Show when={activeStickyState()}>
          {(sticky) => (
            <div
              class={`${prefix()}-group-header-overlay`}
              style={{
                height: `${DEFAULT_GROUP_HEADER_HEIGHT}px`,
                "margin-bottom": `${-DEFAULT_GROUP_HEADER_HEIGHT}px`,
              }}
            >
              <div
                data-key={`group:${String(sticky().group.groupKey)}`}
                class={semantic.cls(
                  "groupHeader",
                  `${prefix()}-group-header`,
                  `${prefix()}-group-header-sticky`
                )}
                style={semantic.sty("groupHeader", {
                  height: `${DEFAULT_GROUP_HEADER_HEIGHT}px`,
                  transform:
                    sticky().pushOffset !== 0 ? `translateY(${sticky().pushOffset}px)` : undefined,
                })}
              >
                {renderGroupTitle(sticky().group)}
              </div>
            </div>
          )}
        </Show>

        <div class={`${prefix()}-holder-spacer`} style={spacerStyle()}>
          <div
            class={cx(
              `${prefix()}-holder-inner`,
              isVirtual() && `${prefix()}-holder-inner-virtual`
            )}
            style={innerStyle()}
          >
            <For each={windowSlice().rows} keyed={(row) => row.id}>
              {(row) => (
                <Show
                  when={row().kind === "group"}
                  fallback={
                    <div
                      ref={(el) => {
                        rowRefs.set(row().id, el);
                      }}
                      data-key={`item:${String((row() as ListyItemRow<T>).itemKey)}`}
                      class={semantic.cls("item", `${prefix()}-item`)}
                      style={semantic.sty(
                        "item",
                        isVirtual() ? { height: `${row().height}px` } : undefined
                      )}
                    >
                      {props.itemRender(
                        (row() as ListyItemRow<T>).item,
                        (row() as ListyItemRow<T>).index
                      )}
                    </div>
                  }
                >
                  <div
                    ref={(el) => {
                      rowRefs.set(row().id, el);
                    }}
                    data-key={`group:${String((row() as ListyGroupRow<T>).groupKey)}`}
                    class={semantic.cls(
                      "groupHeader",
                      `${prefix()}-group-header`,
                      !isVirtual() && props.sticky && `${prefix()}-group-header-sticky`
                    )}
                    style={semantic.sty(
                      "groupHeader",
                      isVirtual() ? { height: `${row().height}px` } : undefined
                    )}
                  >
                    {renderGroupTitle(row() as ListyGroupRow<T>)}
                  </div>
                </Show>
              )}
            </For>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Listy;
