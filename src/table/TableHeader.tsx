import { For, Show } from "solid-js";
import { Dynamic, type JSX } from "@solidjs/web";
import { cx, isFunc, isNullish, isObject, mergeStyle, toPx } from "_utils/index";
import { CaretDown, CaretUp, ChevronDown, Minus, Plus } from "_icon";
import { Checkbox } from "../checkbox";
import { Dropdown } from "../dropdown";
import { Tooltip } from "../tooltip";
import { NoFormStyle } from "../form/context";
import type { HeaderCell } from "./useColumns";
import type { useTableSorter } from "./useSorter";
import { FilterDropdown, type useTableFilter } from "./useFilter";
import type { useTableSelection } from "./useSelection";
import type { useTableExpand } from "./useExpand";
import {
  getColumnKey,
  type ColumnType,
  type ExpandableConfig,
  type SortOrder,
  type TableKey,
  type TableProps,
} from "./types";

export interface TableHeaderSemantic {
  cls: (...args: any[]) => string | undefined;
  sty: (...args: any[]) => JSX.CSSProperties | undefined;
}

export interface TableHeaderLocale {
  triggerAsc: string;
  triggerDesc: string;
  cancelSort: string;
  expand: string;
  collapse: string;
}

export interface TableHeaderProps<T> {
  prefix: () => string;
  tableProps: TableProps<T>;
  locale: () => TableHeaderLocale;
  semantic: TableHeaderSemantic;
  headerRowEntries: () => Array<{ key: number; cells: HeaderCell<T>[] }>;
  leafCols: () => ColumnType<T>[];
  hasSelection: () => boolean;
  hasExpandCol: () => boolean;
  hasFixedLeft: () => boolean;
  selectionWidth: () => number;
  expandWidth: () => number;
  sorter: ReturnType<typeof useTableSorter<T>>;
  filter: ReturnType<typeof useTableFilter<T>>;
  selection: ReturnType<typeof useTableSelection<T>>;
  expand: ReturnType<typeof useTableExpand<T>>;
  effectiveExpandable: () => ExpandableConfig<T> | undefined;
  selectionMenuItems: () => Array<{
    key: string;
    label: JSX.Element;
    onClick: () => void;
  }>;
  expandablePageKeys: () => TableKey[];
  allPageExpanded: () => boolean;
  onSortChange: (res: ReturnType<ReturnType<typeof useTableSorter<T>>["toggleSort"]>) => void;
  onFilterChange: (nextAll: Record<string, unknown>) => void;
}

export function TableHeader<T>(p: TableHeaderProps<T>) {
  const renderHeaderCell = (cell: HeaderCell<T>) => {
    if (cell.colSpan === 0 || cell.rowSpan === 0) return null;
    const col = cell.column as ColumnType<T>;
    const order = () => p.sorter.getOrder(col);
    const hasSorter = Boolean(col.sorter);
    const hasFilters = Boolean(col.filters?.length || col.filterDropdown);
    const titleNode = (): JSX.Element => {
      const t = col.title;
      return isFunc(t) && t.length > 0
        ? (t as (props: { sortOrder?: SortOrder }) => JSX.Element)({ sortOrder: order() })
        : (t as JSX.Element);
    };

    const innerContent = () => {
      if (hasSorter) {
        const colTip = col.showSorterTooltip;
        const tableTip = p.tableProps.showSorterTooltip;
        const customTip =
          isObject(colTip) && colTip?.title !== undefined
            ? colTip.title
            : isObject(tableTip) && tableTip?.title !== undefined
              ? tableTip.title
              : undefined;
        const tipTitle =
          tableTip === false || colTip === false
            ? undefined
            : customTip !== undefined
              ? customTip
              : order() === "ascend"
                ? p.locale().triggerDesc
                : order() === "descend"
                  ? p.locale().cancelSort
                  : p.locale().triggerAsc;
        const sorterEl = (
          <div class={`${p.prefix()}-column-sorters`}>
            <span class={`${p.prefix()}-column-title`}>{titleNode()}</span>
            {col.sortIcon ? (
              col.sortIcon({ sortOrder: order() })
            ) : (
              <span class={`${p.prefix()}-column-sorter`}>
                <span
                  class={cx(`${p.prefix()}-column-sorter-up`, order() === "ascend" && "active")}
                >
                  <CaretUp size={9} />
                </span>
                <span
                  class={cx(`${p.prefix()}-column-sorter-down`, order() === "descend" && "active")}
                >
                  <CaretDown size={9} />
                </span>
              </span>
            )}
          </div>
        );
        return (
          <Show when={!isNullish(tipTitle) && tipTitle !== ""} fallback={sorterEl}>
            <Tooltip title={tipTitle}>{sorterEl}</Tooltip>
          </Show>
        );
      }
      return <span class={`${p.prefix()}-column-title`}>{titleNode()}</span>;
    };

    const userHeaderProps = col.onHeaderCell
      ? (col.onHeaderCell(col) as JSX.ThHTMLAttributes<HTMLTableCellElement> & {
          class?: string;
          style?: JSX.CSSProperties;
          onClick?: (ev: MouseEvent) => void;
        })
      : undefined;
    let uhClass: string | undefined;
    let uhStyle: JSX.CSSProperties | undefined;
    let uhClick: ((ev: MouseEvent) => void) | undefined;
    let uhRest: JSX.ThHTMLAttributes<HTMLTableCellElement> | undefined;
    if (userHeaderProps) {
      const { class: c, style: s, onClick: oc, ...rest } = userHeaderProps;
      uhClass = c;
      uhStyle = s;
      uhClick = oc;
      uhRest = rest;
    }

    const alignVal = col.align ?? (cell.colSpan > 1 ? "center" : undefined);
    const baseHeaderStyle =
      col.width !== undefined ||
      col.minWidth !== undefined ||
      alignVal ||
      cell.fixedStyle ||
      uhStyle
        ? mergeStyle(
            col.width !== undefined || col.minWidth !== undefined || alignVal
              ? {
                  width: toPx(col.width),
                  "min-width": toPx(col.minWidth),
                  "text-align": alignVal,
                }
              : undefined,
            cell.fixedStyle,
            uhStyle
          )
        : undefined;

    return (
      <Dynamic
        component={p.tableProps.components?.header?.cell ?? "th"}
        {...uhRest}
        colspan={cell.colSpan}
        rowspan={cell.rowSpan}
        tabindex={hasSorter ? 0 : undefined}
        aria-sort={
          hasSorter
            ? order() === "ascend"
              ? "ascending"
              : order() === "descend"
                ? "descending"
                : "none"
            : undefined
        }
        class={p.semantic.cls(
          "header.cell",
          `${p.prefix()}-cell`,
          col.class,
          col.className,
          uhClass,
          hasSorter && `${p.prefix()}-column-has-sorters`,
          order() && `${p.prefix()}-column-sort`,
          cell.fixedLeft !== undefined && `${p.prefix()}-cell-fix-left`,
          cell.isLastFixedLeft && `${p.prefix()}-cell-fix-left-last`,
          cell.fixedRight !== undefined && `${p.prefix()}-cell-fix-right`,
          cell.isFirstFixedRight && `${p.prefix()}-cell-fix-right-first`
        )}
        style={p.semantic.sty("header.cell", baseHeaderStyle)}
        onClick={(e: MouseEvent) => {
          if (hasSorter) {
            const res = p.sorter.toggleSort(col);
            p.onSortChange(res);
          }
          uhClick?.(e);
        }}
        onKeyDown={(e: KeyboardEvent) => {
          if (hasSorter && e.target === e.currentTarget && (e.key === "Enter" || e.key === " ")) {
            e.preventDefault();
            const res = p.sorter.toggleSort(col);
            p.onSortChange(res);
          }
        }}
      >
        <Show when={hasFilters} fallback={innerContent()}>
          <div class={`${p.prefix()}-filter-column`}>
            <div style={{ flex: "1 1 auto", "min-width": "0" }}>{innerContent()}</div>
            <div class={`${p.prefix()}-filter-trigger-wrap`} onClick={(e) => e.stopPropagation()}>
              <FilterDropdown
                column={col}
                selectedKeys={p.filter.activeFilters()[String(getColumnKey(col))] ?? null}
                getPopupContainer={p.tableProps.getPopupContainer}
                onConfirm={(nextVals) => {
                  const nextAll = p.filter.setFilter(col, nextVals);
                  p.onFilterChange(nextAll);
                }}
              />
            </div>
          </div>
        </Show>
      </Dynamic>
    );
  };

  return (
    <Dynamic
      component={p.tableProps.components?.header?.wrapper ?? "thead"}
      class={p.semantic.cls("header.wrapper", `${p.prefix()}-thead`)}
      style={p.semantic.sty("header.wrapper")}
    >
      <For each={p.headerRowEntries()} keyed={(r) => r.key}>
        {(rowEntry, rowIdx) => {
          const hdrRowProps = () =>
            p.tableProps.onHeaderRow
              ? (p.tableProps.onHeaderRow(p.leafCols(), rowIdx()) as Record<string, any>)
              : undefined;
          return (
            <Dynamic
              component={p.tableProps.components?.header?.row ?? "tr"}
              {...hdrRowProps()}
              class={p.semantic.cls("header.row", hdrRowProps()?.class)}
              style={p.semantic.sty("header.row", hdrRowProps()?.style)}
            >
              <Show when={rowIdx() === 0 && p.hasSelection()}>
                <th
                  rowspan={p.headerRowEntries().length}
                  class={cx(
                    `${p.prefix()}-cell`,
                    `${p.prefix()}-selection-column`,
                    p.hasFixedLeft() && `${p.prefix()}-cell-fix-left`
                  )}
                  style={{
                    width: toPx(p.selectionWidth()),
                    ...(p.hasFixedLeft() ? { "inset-inline-start": "0px" } : {}),
                  }}
                >
                  <Show
                    when={p.tableProps.rowSelection?.columnTitle === undefined}
                    fallback={p.tableProps.rowSelection!.columnTitle}
                  >
                    <Show
                      when={
                        p.tableProps.rowSelection?.type !== "radio" &&
                        !p.tableProps.rowSelection?.hideSelectAll
                      }
                    >
                      <NoFormStyle override status>
                        <div class={`${p.prefix()}-selection`}>
                          <Checkbox
                            checked={p.selection.headerState().allChecked}
                            indeterminate={p.selection.headerState().indeterminate}
                            disabled={p.tableProps.rowSelection?.getTitleCheckboxProps?.().disabled}
                            onChange={(e) => p.selection.toggleAll(e.target.checked)}
                          />
                          <Show when={p.selectionMenuItems().length > 0}>
                            <span class={`${p.prefix()}-selection-extra`}>
                              <Dropdown
                                menu={{ items: p.selectionMenuItems() }}
                                trigger="click"
                                getPopupContainer={p.tableProps.getPopupContainer}
                              >
                                <button
                                  type="button"
                                  class={`${p.prefix()}-selection-extra-trigger`}
                                  aria-label="Selection options"
                                >
                                  <ChevronDown size={12} />
                                </button>
                              </Dropdown>
                            </span>
                          </Show>
                        </div>
                      </NoFormStyle>
                    </Show>
                  </Show>
                </th>
              </Show>

              <Show when={rowIdx() === 0 && p.hasExpandCol()}>
                <th
                  rowspan={p.headerRowEntries().length}
                  class={cx(
                    `${p.prefix()}-cell`,
                    `${p.prefix()}-row-expand-icon-cell`,
                    p.hasFixedLeft() && `${p.prefix()}-cell-fix-left`
                  )}
                  style={{
                    width: toPx(p.expandWidth()),
                    ...(p.hasFixedLeft()
                      ? {
                          "inset-inline-start": `${p.hasSelection() ? p.selectionWidth() : 0}px`,
                        }
                      : {}),
                  }}
                >
                  {(() => {
                    const expCfg = p.effectiveExpandable();
                    const expandAllBtn = expCfg?.showExpandAll ? (
                      p.tableProps.components?.ExpandIcon ? (
                        <Dynamic
                          component={p.tableProps.components.ExpandIcon}
                          type="all"
                          prefixCls={p.prefix()}
                          expanded={p.allPageExpanded()}
                          expandable={p.expandablePageKeys().length > 0}
                          onClick={(e: MouseEvent) => {
                            e.stopPropagation();
                            p.expand.toggleExpandAll(p.expandablePageKeys(), !p.allPageExpanded());
                          }}
                        />
                      ) : (
                        <button
                          type="button"
                          class={cx(
                            `${p.prefix()}-row-expand-icon`,
                            `${p.prefix()}-row-expand-all-icon`,
                            p.allPageExpanded()
                              ? `${p.prefix()}-row-expand-icon-expanded`
                              : `${p.prefix()}-row-expand-icon-collapsed`
                          )}
                          disabled={p.expandablePageKeys().length === 0}
                          aria-expanded={p.allPageExpanded() ? "true" : "false"}
                          aria-label={p.allPageExpanded() ? p.locale().collapse : p.locale().expand}
                          onClick={(e) => {
                            e.stopPropagation();
                            p.expand.toggleExpandAll(p.expandablePageKeys(), !p.allPageExpanded());
                          }}
                        >
                          {p.allPageExpanded() ? <Minus size={10} /> : <Plus size={10} />}
                        </button>
                      )
                    ) : null;
                    if (typeof expCfg?.columnTitle === "function") {
                      return expCfg.columnTitle({ expandIcon: expandAllBtn });
                    }
                    if (expCfg?.columnTitle !== undefined) return expCfg.columnTitle;
                    return expandAllBtn;
                  })()}
                </th>
              </Show>

              <For each={rowEntry().cells} keyed={(cell) => cell.key}>
                {(cell) => <>{() => renderHeaderCell(cell())}</>}
              </For>
            </Dynamic>
          );
        }}
      </For>
    </Dynamic>
  );
}
