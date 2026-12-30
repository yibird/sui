import { createMemo, For, Show } from "solid-js";
import { Dynamic, type JSX } from "@solidjs/web";
import { cx, isFunc, isObject, isString, mergeStyle, toPx } from "_utils/index";
import { CaretDown, CaretUp, ChevronDown, Minus, Plus } from "_icon";
import { useConfig } from "_hooks/useConfig";
import { Checkbox } from "../checkbox";
import { Dropdown } from "../dropdown";
import { Tooltip, type TooltipProps } from "../tooltip";
import { NoFormStyle } from "../form/context";
import type { HeaderCell } from "./useColumns";
import { getNextSortOrder, type useTableSorter } from "./useSorter";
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
  isSelectionFixed: () => boolean;
  isExpandFixed: () => boolean;
  selectionIsLastFixedLeft: () => boolean;
  expandIsLastFixedLeft: () => boolean;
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
  const config = useConfig();
  const isZh = () => config().locale?.locale?.toLowerCase().startsWith("zh") ?? false;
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

    const showTip = createMemo(() => {
      if (!hasSorter) return false;
      const colTip = col.showSorterTooltip;
      if (colTip !== undefined) return colTip !== false;
      return p.tableProps.showSorterTooltip !== false;
    });

    const tipConfigObj = createMemo<Partial<TooltipProps> | undefined>(() => {
      if (!hasSorter) return undefined;
      const colTip = col.showSorterTooltip;
      const tableTip = p.tableProps.showSorterTooltip;
      if (colTip === false || (colTip === undefined && tableTip === false)) return undefined;
      if (isObject(colTip)) {
        return isObject(tableTip)
          ? { ...(tableTip as Partial<TooltipProps>), ...(colTip as Partial<TooltipProps>) }
          : (colTip as Partial<TooltipProps>);
      }
      if (colTip === true) return undefined;
      if (isObject(tableTip)) return tableTip as Partial<TooltipProps>;
      return undefined;
    });

    const tipExtraProps = createMemo<Partial<TooltipProps>>(() => {
      const cfg = tipConfigObj();
      if (!cfg) return {};
      const { title: _t, children: _c, ...rest } = cfg;
      return rest;
    });

    const tipTitle = (): TooltipProps["title"] => {
      const cfg = tipConfigObj();
      if (cfg && cfg.title !== undefined) return cfg.title;
      const nextOrder = getNextSortOrder(
        col.sortDirections ?? p.tableProps.sortDirections,
        order()
      );
      if (nextOrder === "ascend") return p.locale().triggerAsc;
      if (nextOrder === "descend") return p.locale().triggerDesc;
      return p.locale().cancelSort;
    };

    const renderSorterBody = () => (
      <div class={`${p.prefix()}-column-sorters`}>
        <span class={`${p.prefix()}-column-title`}>{titleNode()}</span>
        {col.sortIcon ? (
          col.sortIcon({ sortOrder: order() })
        ) : (
          <span class={`${p.prefix()}-column-sorter`}>
            <span class={cx(`${p.prefix()}-column-sorter-up`, order() === "ascend" && "active")}>
              <CaretUp size={9} />
            </span>
            <span class={cx(`${p.prefix()}-column-sorter-down`, order() === "descend" && "active")}>
              <CaretDown size={9} />
            </span>
          </span>
        )}
      </div>
    );

    const renderInnerContent = () => {
      if (hasSorter) {
        return (
          <Show when={showTip()} fallback={renderSorterBody()}>
            <Tooltip
              {...tipExtraProps()}
              wrapperStyle={mergeStyle(
                { display: "block", width: "100%" },
                tipExtraProps().wrapperStyle
              )}
              getPopupContainer={
                tipExtraProps().getPopupContainer ?? p.tableProps.getPopupContainer
              }
              title={tipTitle()}
            >
              {renderSorterBody()}
            </Tooltip>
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
    const showEllipsis = Boolean(col.ellipsis);
    const headerTitleAttr = () => {
      if (!showEllipsis || (isObject(col.ellipsis) && col.ellipsis.showTitle === false)) {
        return undefined;
      }
      const tn = titleNode();
      return isString(tn) ? tn : undefined;
    };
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
        title={headerTitleAttr()}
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
          showEllipsis && `${p.prefix()}-cell-ellipsis`,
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
        {hasFilters ? (
          <div class={`${p.prefix()}-filter-column`}>
            <div style={{ flex: "1 1 auto", "min-width": "0" }}>{renderInnerContent()}</div>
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
        ) : (
          renderInnerContent()
        )}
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
                    p.isSelectionFixed() && `${p.prefix()}-cell-fix-left`,
                    p.selectionIsLastFixedLeft() && `${p.prefix()}-cell-fix-left-last`
                  )}
                  style={{
                    width: toPx(p.selectionWidth()),
                    ...(p.isSelectionFixed() ? { "inset-inline-start": "0px" } : {}),
                  }}
                >
                  {(() => {
                    const originSelectionNode = (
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
                              disabled={
                                p.tableProps.rowSelection?.getTitleCheckboxProps?.().disabled
                              }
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
                                    aria-label={isZh() ? "选择选项" : "Selection options"}
                                  >
                                    <ChevronDown size={20} strokeWidth={1.8} />
                                  </button>
                                </Dropdown>
                              </span>
                            </Show>
                          </div>
                        </NoFormStyle>
                      </Show>
                    );
                    const colTitle = p.tableProps.rowSelection?.columnTitle;
                    if (typeof colTitle === "function") return colTitle(originSelectionNode);
                    if (colTitle !== undefined) return colTitle;
                    return originSelectionNode;
                  })()}
                </th>
              </Show>

              <Show when={rowIdx() === 0 && p.hasExpandCol()}>
                <th
                  rowspan={p.headerRowEntries().length}
                  class={cx(
                    `${p.prefix()}-cell`,
                    `${p.prefix()}-row-expand-icon-cell`,
                    p.isExpandFixed() && `${p.prefix()}-cell-fix-left`,
                    p.expandIsLastFixedLeft() && `${p.prefix()}-cell-fix-left-last`
                  )}
                  style={{
                    width: toPx(p.expandWidth()),
                    ...(p.isExpandFixed()
                      ? {
                          "inset-inline-start": `${p.isSelectionFixed() ? p.selectionWidth() : 0}px`,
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
                      ) : expCfg.expandIcon ? (
                        expCfg.expandIcon({
                          expanded: p.allPageExpanded(),
                          onExpand: (_rec, e) => {
                            e.stopPropagation();
                            p.expand.toggleExpandAll(p.expandablePageKeys(), !p.allPageExpanded());
                          },
                          record: undefined as unknown as T,
                          expandable: p.expandablePageKeys().length > 0,
                        })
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
