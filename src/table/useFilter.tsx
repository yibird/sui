import { createMemo, createSignal, For, Show, untrack } from "solid-js";
import { cx, isFunc } from "_utils/index";
import { FilterFilled, Search } from "_icon";
import { useConfig } from "_hooks/useConfig";
import { useLocale } from "_hooks/useLocale";
import { Popover } from "../popover";
import { Checkbox } from "../checkbox";
import { Radio } from "../radio";
import { Input } from "../input";
import { Button } from "../button";
import { Tree, type DataNode } from "../tree";
import { NoFormStyle } from "../form/context";
import type { ColumnFilterItem, ColumnType, FilterValue, TableKey } from "./types";
import { getColumnKey } from "./types";

export function useTableFilter<T>(getLeafColumns: () => ColumnType<T>[]) {
  const [innerFilters, setInnerFilters] = createSignal<Record<string, FilterValue>>(
    untrack(() => {
      const init: Record<string, FilterValue> = {};
      for (const col of getLeafColumns()) {
        if (col.defaultFilteredValue) {
          init[String(getColumnKey(col))] = col.defaultFilteredValue;
        }
      }
      return init;
    })
  );

  const activeFilters = createMemo<Record<string, FilterValue>>(() => {
    const out: Record<string, FilterValue> = { ...innerFilters() };
    for (const col of getLeafColumns()) {
      const k = String(getColumnKey(col));
      if (col.filteredValue !== undefined) {
        out[k] = col.filteredValue;
      }
    }
    return out;
  });

  const setFilter = (col: ColumnType<T>, val: FilterValue) => {
    const k = String(getColumnKey(col));
    const next = { ...activeFilters(), [k]: val && val.length > 0 ? val : null };
    if (col.filteredValue === undefined) {
      setInnerFilters((prev) => ({ ...prev, [k]: val && val.length > 0 ? val : null }));
    }
    return next;
  };

  const filterData = (data: T[]): T[] => {
    const filters = activeFilters();
    const cols = getLeafColumns();
    const activeCols: Array<{ col: ColumnType<T>; values: Array<TableKey | boolean> }> = [];
    for (const col of cols) {
      if (!col.onFilter) continue;
      const values = filters[String(getColumnKey(col))];
      if (values && values.length > 0) {
        activeCols.push({ col, values });
      }
    }
    if (activeCols.length === 0) return data;
    return data.filter((record) => {
      for (const { col, values } of activeCols) {
        const matched = values.some((val) => col.onFilter!(val, record));
        if (!matched) return false;
      }
      return true;
    });
  };

  return { activeFilters, setFilter, filterData };
}

function filterTreeItems(items: ColumnFilterItem[], q: string): ColumnFilterItem[] {
  if (!q) return items;
  const out: ColumnFilterItem[] = [];
  for (const it of items) {
    const kids = it.children ? filterTreeItems(it.children, q) : undefined;
    const match = String(it.text ?? it.value)
      .toLowerCase()
      .includes(q);
    if (match || (kids && kids.length > 0)) {
      out.push({ ...it, children: kids });
    }
  }
  return out;
}

function filtersToTree(items: ColumnFilterItem[]): DataNode[] {
  return items.map((it) => ({
    key: String(it.value),
    title: it.text,
    children: it.children ? filtersToTree(it.children) : undefined,
  }));
}

function collectFilterEntries(
  items: ColumnFilterItem[]
): Array<{ key: string; value: TableKey | boolean }> {
  const out: Array<{ key: string; value: TableKey | boolean }> = [];
  const walk = (list: ColumnFilterItem[]) => {
    for (const it of list) {
      out.push({ key: String(it.value), value: it.value });
      if (it.children && it.children.length > 0) walk(it.children);
    }
  };
  walk(items);
  return out;
}

export function FilterDropdown<T>(props: {
  column: ColumnType<T>;
  selectedKeys: FilterValue;
  getPopupContainer?: (triggerNode?: HTMLElement) => HTMLElement;
  onConfirm: (next: FilterValue) => void;
}) {
  const locale = useLocale("Table");
  const [innerOpen, setInnerOpen] = createSignal(false);
  const open = () => props.column.filterDropdownProps?.open ?? innerOpen();
  const setOpen = (next: boolean) => {
    if (props.column.filterDropdownProps?.open === undefined) {
      setInnerOpen(next);
    }
    props.column.filterDropdownProps?.onOpenChange?.(next);
  };
  const [draft, setDraft] = createSignal<Array<TableKey | boolean>>([]);
  const draftSet = createMemo(() => new Set(draft()));
  const [search, setSearch] = createSignal("");

  const isActive = () =>
    Boolean(props.column.filtered ?? (props.selectedKeys && props.selectedKeys.length > 0));
  const multiple = () => props.column.filterMultiple !== false;

  const visibleItems = createMemo(() => {
    const list = props.column.filters ?? [];
    const q = search().trim();
    if (!q) return list;
    if (isFunc(props.column.filterSearch)) {
      return list.filter((it) =>
        (props.column.filterSearch as (i: string, r: ColumnFilterItem) => boolean)(q, it)
      );
    }
    const qLower = q.toLowerCase();
    if (props.column.filterMode === "tree") return filterTreeItems(list, qLower);
    return list.filter((it) =>
      String(it.text ?? it.value)
        .toLowerCase()
        .includes(qLower)
    );
  });

  const confirm = (param?: { closeDropdown?: boolean }, vals?: Array<TableKey | boolean>) => {
    const finalVals = vals ?? draft();
    props.onConfirm(finalVals.length > 0 ? finalVals : null);
    if (param?.closeDropdown !== false) {
      setOpen(false);
    }
  };

  const isResetDisabled = () => {
    if (
      props.column.filterResetToDefaultFilteredValue &&
      props.column.defaultFilteredValue &&
      props.column.defaultFilteredValue.length > 0
    ) {
      const def = props.column.defaultFilteredValue;
      const cur = draft();
      return cur.length === def.length && def.every((v) => cur.includes(v));
    }
    return draft().length === 0 && !isActive();
  };

  const reset = () => {
    const nextVals =
      props.column.filterResetToDefaultFilteredValue && props.column.defaultFilteredValue
        ? [...props.column.defaultFilteredValue]
        : [];
    setDraft(nextVals);
    setSearch("");
    props.onConfirm(nextVals.length > 0 ? nextVals : null);
    setOpen(false);
  };

  const config = useConfig();
  const tablePrefix = () => config().getPrefixCls("table");
  const allFilterValueMap = createMemo(() => {
    const map = new Map<string, TableKey | boolean>();
    for (const entry of collectFilterEntries(props.column.filters ?? [])) {
      map.set(entry.key, entry.value);
    }
    return map;
  });
  const treeEntries = createMemo(() => collectFilterEntries(visibleItems()));
  const draftKeySet = createMemo(() => new Set(draft().map(String)));
  const allTreeChecked = createMemo(
    () => treeEntries().length > 0 && treeEntries().every((e) => draftKeySet().has(e.key))
  );
  const someTreeChecked = createMemo(
    () => treeEntries().some((e) => draftKeySet().has(e.key)) && !allTreeChecked()
  );
  const selectAllLabel = () => (locale().filterReset === "重置" ? "全选" : "Select all items");
  const toggleSelectAllTree = (checked: boolean) => {
    const entries = treeEntries();
    if (checked) {
      const nextMap = new Map<string, TableKey | boolean>(draft().map((v) => [String(v), v]));
      for (const e of entries) nextMap.set(e.key, e.value);
      setDraft(Array.from(nextMap.values()));
    } else {
      const removeSet = new Set(entries.map((e) => e.key));
      setDraft((prev) => prev.filter((v) => !removeSet.has(String(v))));
    }
  };
  const filterIconNode = () => {
    const ic = props.column.filterIcon;
    if (typeof ic === "function") return ic(isActive());
    if (ic !== undefined) return ic;
    return <FilterFilled size={12} />;
  };

  return (
    <Popover
      open={open()}
      onOpenChange={(n) => {
        if (!n && props.column.filterOnClose) {
          props.onConfirm(draft().length > 0 ? draft() : null);
        }
        setOpen(n);
        if (n) {
          setDraft(props.selectedKeys ? [...props.selectedKeys] : []);
          setSearch("");
        }
      }}
      trigger="click"
      placement={props.column.filterDropdownProps?.placement ?? "bottomRight"}
      getPopupContainer={
        props.column.filterDropdownProps?.getPopupContainer ?? props.getPopupContainer
      }
      overlayClassName={cx(
        `${tablePrefix()}-filter-popover`,
        props.column.filterDropdownProps?.overlayClassName
      )}
      overlayStyle={props.column.filterDropdownProps?.overlayStyle}
      styles={{ container: { padding: 0 } }}
      motion="slide"
      arrow={false}
      content={() => (
        <NoFormStyle override status>
          <Show
            when={!props.column.filterDropdown}
            fallback={props.column.filterDropdown!({
              selectedKeys: draft(),
              setSelectedKeys: setDraft,
              confirm: (param) => confirm(param),
              clearFilters: reset,
              close: () => setOpen(false),
            })}
          >
            <div class={`${tablePrefix()}-filter-dropdown`} onClick={(e) => e.stopPropagation()}>
              <Show when={props.column.filterSearch}>
                <div class={`${tablePrefix()}-filter-search`}>
                  <Input
                    size="small"
                    prefix={<Search size={12} />}
                    placeholder={locale().filterSearchPlaceholder}
                    value={search()}
                    onInput={(e) => setSearch(e.currentTarget.value)}
                  />
                </div>
              </Show>

              <Show
                when={props.column.filterMode !== "tree"}
                fallback={
                  <div class={`${tablePrefix()}-filter-list`}>
                    <Show when={multiple() && treeEntries().length > 0}>
                      <div
                        class={`${tablePrefix()}-filter-dropdown-checkall`}
                        onClick={() => toggleSelectAllTree(!allTreeChecked())}
                      >
                        <span onClick={(e) => e.stopPropagation()}>
                          <Checkbox
                            checked={allTreeChecked()}
                            indeterminate={someTreeChecked()}
                            onChange={(e) => toggleSelectAllTree(e.target.checked)}
                          />
                        </span>
                        <span>{selectAllLabel()}</span>
                      </div>
                    </Show>
                    <Tree
                      checkable
                      treeData={filtersToTree(visibleItems())}
                      checkedKeys={draft().map(String)}
                      onCheck={(keys) => {
                        const arr = Array.isArray(keys) ? keys : keys.checked;
                        const map = allFilterValueMap();
                        setDraft(arr.map((k) => map.get(String(k)) ?? k));
                      }}
                    />
                  </div>
                }
              >
                <div class={`${tablePrefix()}-filter-list`}>
                  <For each={visibleItems()} keyed={(item) => String(item.value)}>
                    {(item) => {
                      const checked = () => draftSet().has(item().value);
                      const toggleItem = () => {
                        const val = item().value;
                        if (multiple()) {
                          setDraft((prev) =>
                            prev.includes(val) ? prev.filter((v) => v !== val) : [...prev, val]
                          );
                        } else {
                          setDraft([val]);
                        }
                      };
                      return (
                        <div class={`${tablePrefix()}-filter-item`} onClick={toggleItem}>
                          <span onClick={(e) => e.stopPropagation()}>
                            <Show
                              when={multiple()}
                              fallback={<Radio checked={checked()} onChange={toggleItem} />}
                            >
                              <Checkbox checked={checked()} onChange={toggleItem} />
                            </Show>
                          </span>
                          <span>{item().text}</span>
                        </div>
                      );
                    }}
                  </For>
                </div>
              </Show>

              <div class={`${tablePrefix()}-filter-btns`}>
                <Button type="link" size="small" disabled={isResetDisabled()} onClick={reset}>
                  {locale().filterReset}
                </Button>
                <Button type="primary" size="small" onClick={() => confirm()}>
                  {locale().filterConfirm}
                </Button>
              </div>
            </div>
          </Show>
        </NoFormStyle>
      )}
    >
      <button
        type="button"
        aria-label={locale().filterTitle}
        class={{
          [`${tablePrefix()}-filter-trigger`]: true,
          active: isActive(),
        }}
      >
        {filterIconNode()}
      </button>
    </Popover>
  );
}
