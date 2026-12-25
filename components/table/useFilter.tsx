import { createMemo, createSignal, For, Show, untrack } from "solid-js";
import { FilterFilledIcon, SearchIcon } from "_utils/index";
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
    return data.filter((record) => {
      for (const col of cols) {
        const k = String(getColumnKey(col));
        const values = filters[k];
        if (!values || values.length === 0 || !col.onFilter) continue;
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

export function FilterDropdown<T>(props: {
  column: ColumnType<T>;
  selectedKeys: FilterValue;
  onConfirm: (next: FilterValue) => void;
}) {
  const locale = useLocale("Table");
  const [open, setOpen] = createSignal(false);
  const [draft, setDraft] = createSignal<Array<TableKey | boolean>>([]);
  const [search, setSearch] = createSignal("");

  const isActive = () => Boolean(props.selectedKeys && props.selectedKeys.length > 0);
  const multiple = () => props.column.filterMultiple !== false;

  const visibleItems = createMemo(() => {
    const list = props.column.filters ?? [];
    const q = search().trim().toLowerCase();
    if (!q) return list;
    if (props.column.filterMode === "tree") return filterTreeItems(list, q);
    return list.filter((it) =>
      String(it.text ?? it.value)
        .toLowerCase()
        .includes(q)
    );
  });

  const confirm = (vals?: Array<TableKey | boolean>) => {
    const finalVals = vals ?? draft();
    props.onConfirm(finalVals.length > 0 ? finalVals : null);
    setOpen(false);
  };

  const reset = () => {
    setDraft([]);
    setSearch("");
    props.onConfirm(null);
    setOpen(false);
  };

  const config = useConfig();
  const tablePrefix = () => config().getPrefixCls("table");
  return (
    <Popover
      open={open()}
      onOpenChange={(n) => {
        setOpen(n);
        if (n) {
          setDraft(props.selectedKeys ? [...props.selectedKeys] : []);
          setSearch("");
        }
      }}
      trigger="click"
      placement="bottomRight"
      motion="slide"
      arrow={false}
      content={() => (
        <NoFormStyle override status>
          <Show
            when={!props.column.filterDropdown}
            fallback={props.column.filterDropdown!({
              selectedKeys: draft(),
              setSelectedKeys: setDraft,
              confirm: () => confirm(),
              clearFilters: reset,
              close: () => setOpen(false),
            })}
          >
            <div class={`${tablePrefix()}-filter-dropdown`} onClick={(e) => e.stopPropagation()}>
              <Show when={props.column.filterSearch}>
                <div class={`${tablePrefix()}-filter-search`}>
                  <Input
                    size="small"
                    prefix={<SearchIcon size={12} />}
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
                    <Tree
                      checkable
                      treeData={filtersToTree(visibleItems())}
                      checkedKeys={draft().map(String)}
                      onCheck={(keys) => {
                        const arr = Array.isArray(keys) ? keys : keys.checked;
                        setDraft(arr);
                      }}
                    />
                  </div>
                }
              >
                <div class={`${tablePrefix()}-filter-list`}>
                  <For each={visibleItems()} keyed={(item) => String(item.value)}>
                    {(item) => {
                      const checked = () => draft().includes(item().value);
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
                <Button type="link" size="small" disabled={draft().length === 0} onClick={reset}>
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
        <FilterFilledIcon size={12} />
      </button>
    </Popover>
  );
}
