import { createMemo, For, Show } from "solid-js";
import { Dynamic, type JSX } from "@solidjs/web";
import { cx, isObject, isString, mergeStyle } from "_utils/index";
import { Minus, Plus } from "_icon";
import { Checkbox } from "../checkbox";
import { Radio } from "../radio";
import { Empty } from "../empty";
import { NoFormStyle } from "../form/context";
import type { LeafColumnInfo } from "./useColumns";
import type { useTableSorter } from "./useSorter";
import type { useTableSelection } from "./useSelection";
import type { useTableExpand } from "./useExpand";
import { isRenderedCell, type FlatRow } from "./helpers";
import { getRecordValue, type ExpandableConfig, type TableProps } from "./types";

export interface TableBodySemantic {
  cls: (...args: any[]) => string | undefined;
  sty: (...args: any[]) => JSX.CSSProperties | undefined;
}

export interface TableBodyLocale {
  emptyText: string;
  expand: string;
  collapse: string;
}

export interface TableBodyProps<T> {
  prefix: () => string;
  tableProps: TableProps<T>;
  locale: () => TableBodyLocale;
  semantic: TableBodySemantic;
  builtLeafColumns: () => LeafColumnInfo<T>[];
  flatRows: () => FlatRow<T>[];
  virtualSlice: () => { rows: FlatRow<T>[]; topPad: number; bottomPad: number };
  totalLeafSpan: () => number;
  useVirtual: () => boolean;
  hasSelection: () => boolean;
  hasExpandCol: () => boolean;
  hasExpandedRowRender: () => boolean;
  hasFixedLeft: () => boolean;
  hasTreeData: () => boolean;
  selectionWidth: () => number;
  sorter: ReturnType<typeof useTableSorter<T>>;
  selection: ReturnType<typeof useTableSelection<T>>;
  expand: ReturnType<typeof useTableExpand<T>>;
  effectiveExpandable: () => ExpandableConfig<T> | undefined;
}

const EMPTY_CB_PROPS: { disabled?: boolean; name?: string } = {};

export function TableBody<T>(p: TableBodyProps<T>) {
  const bodyCompObj = () =>
    typeof p.tableProps.components?.body === "object" ? p.tableProps.components.body : undefined;

  const renderDataCell = (
    info: LeafColumnInfo<T>,
    row: FlatRow<T>,
    colIdx: number,
    isRowExpanded: () => boolean
  ) => {
    const col = info.column;
    const rawVal = getRecordValue(row.record, col.dataIndex);
    const rendered = col.render
      ? col.render(rawVal, row.record, row.index)
      : (rawVal as JSX.Element);
    const cellObj = isRenderedCell(rendered) ? rendered : undefined;
    const cellProps = cellObj?.props;

    if (cellProps?.colSpan === 0 || cellProps?.rowSpan === 0) return null;

    const content = cellObj ? cellObj.children : rendered;
    const showEllipsis = Boolean(col.ellipsis);
    const cellTitle =
      showEllipsis &&
      (!isObject(col.ellipsis) || col.ellipsis.showTitle !== false) &&
      isString(content)
        ? content
        : undefined;

    const showTreeExpander = colIdx === 0 && p.hasTreeData();
    const sortOrder = () => p.sorter.getOrder(col);
    const userCellProps = col.onCell
      ? (col.onCell(row.record, row.index) as JSX.TdHTMLAttributes<HTMLTableCellElement> & {
          class?: string;
          style?: JSX.CSSProperties;
        })
      : undefined;
    let ucClass: string | undefined;
    let ucStyle: JSX.CSSProperties | undefined;
    let ucRest: JSX.TdHTMLAttributes<HTMLTableCellElement> | undefined;
    if (userCellProps) {
      const { class: c, style: s, ...rest } = userCellProps;
      ucClass = c;
      ucStyle = s;
      ucRest = rest;
    }

    const baseCellStyle =
      col.align || info.fixedStyle || cellProps?.style || ucStyle
        ? mergeStyle(
            col.align ? { "text-align": col.align } : undefined,
            info.fixedStyle,
            cellProps?.style,
            ucStyle
          )
        : undefined;

    return (
      <Dynamic
        component={bodyCompObj()?.cell ?? "td"}
        {...ucRest}
        scope={col.rowScope}
        colspan={cellProps?.colSpan}
        rowspan={cellProps?.rowSpan}
        title={cellTitle}
        class={p.semantic.cls(
          "body.cell",
          p.semantic.cls(
            "cell",
            `${p.prefix()}-cell`,
            col.class,
            col.className,
            cellProps?.class,
            ucClass,
            sortOrder() && `${p.prefix()}-column-sort`,
            showEllipsis && `${p.prefix()}-cell-ellipsis`,
            info.fixedLeft !== undefined && `${p.prefix()}-cell-fix-left`,
            info.isLastFixedLeft && `${p.prefix()}-cell-fix-left-last`,
            info.fixedRight !== undefined && `${p.prefix()}-cell-fix-right`,
            info.isFirstFixedRight && `${p.prefix()}-cell-fix-right-first`
          )
        )}
        style={p.semantic.sty("body.cell", p.semantic.sty("cell", baseCellStyle))}
      >
        <Show when={showTreeExpander} fallback={content}>
          <span class={`${p.prefix()}-row-tree-cell`}>
            <span
              class={`${p.prefix()}-row-indent indent-level-${row.indent}`}
              style={{
                "padding-inline-start": `${row.indent * (p.effectiveExpandable()?.indentSize ?? 15)}px`,
              }}
            />
            <Show
              when={row.hasChildren}
              fallback={
                <span
                  class={`${p.prefix()}-row-expand-icon ${p.prefix()}-row-expand-icon-spaced`}
                />
              }
            >
              {p.tableProps.components?.ExpandIcon ? (
                <Dynamic
                  component={p.tableProps.components.ExpandIcon}
                  type="row"
                  prefixCls={p.prefix()}
                  record={row.record}
                  expanded={isRowExpanded()}
                  expandable={true}
                  onClick={(e: MouseEvent) => {
                    e.stopPropagation();
                    p.expand.toggleExpand(row.record, row.index);
                  }}
                />
              ) : (
                <button
                  type="button"
                  class={cx(
                    `${p.prefix()}-row-expand-icon`,
                    isRowExpanded()
                      ? `${p.prefix()}-row-expand-icon-expanded`
                      : `${p.prefix()}-row-expand-icon-collapsed`
                  )}
                  aria-expanded={isRowExpanded() ? "true" : "false"}
                  aria-label={isRowExpanded() ? p.locale().collapse : p.locale().expand}
                  onClick={(e) => {
                    e.stopPropagation();
                    p.expand.toggleExpand(row.record, row.index);
                  }}
                >
                  {isRowExpanded() ? <Minus size={10} /> : <Plus size={10} />}
                </button>
              )}
            </Show>
            <span>{content}</span>
          </span>
        </Show>
      </Dynamic>
    );
  };

  return (
    <Dynamic
      component={bodyCompObj()?.wrapper ?? "tbody"}
      class={p.semantic.cls("body.wrapper", `${p.prefix()}-tbody`)}
      style={p.semantic.sty("body.wrapper")}
    >
      <Show
        when={p.flatRows().length > 0}
        fallback={
          <tr class={`${p.prefix()}-placeholder`}>
            <td colspan={p.totalLeafSpan()} class={`${p.prefix()}-cell`}>
              {p.tableProps.locale?.emptyText ?? (
                <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description={p.locale().emptyText} />
              )}
            </td>
          </tr>
        }
      >
        <Show when={p.virtualSlice().topPad > 0}>
          <tr aria-hidden="true" class={`${p.prefix()}-virtual-spacer`}>
            <td
              colspan={p.totalLeafSpan()}
              style={{ height: `${p.virtualSlice().topPad}px`, padding: "0", border: "0" }}
            />
          </tr>
        </Show>

        <For each={p.virtualSlice().rows} keyed={(row) => row.key}>
          {(row) => {
            const isSelected = createMemo(() => p.selection.selectedSet().has(row().key));
            const isIndeterminate = createMemo(() => p.selection.indeterminateSet().has(row().key));
            const isExpanded = createMemo(() => p.expand.expandedSet().has(row().key));
            const canExpand = () =>
              p.hasExpandedRowRender() &&
              (p.effectiveExpandable()?.rowExpandable
                ? p.effectiveExpandable()!.rowExpandable!(row().record)
                : true);
            const cbProps = createMemo(() =>
              p.hasSelection() ? p.selection.getRowCheckboxProps(row().key) : EMPTY_CB_PROPS
            );
            const extraCls = () =>
              typeof p.tableProps.rowClassName === "function"
                ? p.tableProps.rowClassName(row().record, row().index)
                : p.tableProps.rowClassName;
            const getRowEvents = () =>
              p.tableProps.onRow ? p.tableProps.onRow(row().record, row().index) : undefined;

            return (
              <>
                <Dynamic
                  component={bodyCompObj()?.row ?? "tr"}
                  class={p.semantic.cls(
                    "body.row",
                    p.semantic.cls(
                      "row",
                      isSelected() && `${p.prefix()}-row-selected`,
                      p.useVirtual() && `${p.prefix()}-row-virtual`,
                      !p.useVirtual() &&
                        p.flatRows().length > 100 &&
                        `${p.prefix()}-row-virtual-perf`,
                      extraCls()
                    )
                  )}
                  style={p.semantic.sty("body.row", p.semantic.sty("row"))}
                  onClick={(e: MouseEvent) => {
                    if (
                      p.effectiveExpandable()?.expandRowByClick &&
                      (canExpand() || row().hasChildren)
                    ) {
                      p.expand.toggleExpand(row().record, row().index);
                    }
                    getRowEvents()?.onClick?.(e);
                  }}
                  onDblClick={(e: MouseEvent) => getRowEvents()?.onDoubleClick?.(e)}
                  onContextMenu={(e: MouseEvent) => getRowEvents()?.onContextMenu?.(e)}
                  onMouseEnter={(e: MouseEvent) => getRowEvents()?.onMouseEnter?.(e)}
                  onMouseLeave={(e: MouseEvent) => getRowEvents()?.onMouseLeave?.(e)}
                >
                  <Show when={p.hasSelection()}>
                    <td
                      class={cx(
                        `${p.prefix()}-cell`,
                        `${p.prefix()}-selection-column`,
                        p.hasFixedLeft() && `${p.prefix()}-cell-fix-left`
                      )}
                      style={p.hasFixedLeft() ? { "inset-inline-start": "0px" } : undefined}
                      onClick={(e) => e.stopPropagation()}
                    >
                      <NoFormStyle override status>
                        {(() => {
                          const originNode = (
                            <Show
                              when={p.tableProps.rowSelection?.type === "radio"}
                              fallback={
                                <Checkbox
                                  checked={isSelected()}
                                  indeterminate={isIndeterminate()}
                                  disabled={cbProps().disabled}
                                  name={cbProps().name}
                                  onChange={(e) =>
                                    p.selection.toggleRow(
                                      row().record,
                                      row().index,
                                      e.target.checked,
                                      e.nativeEvent
                                    )
                                  }
                                />
                              }
                            >
                              <Radio
                                checked={isSelected()}
                                disabled={cbProps().disabled}
                                name={cbProps().name ?? p.selection.radioName}
                                onChange={(e) =>
                                  p.selection.toggleRow(
                                    row().record,
                                    row().index,
                                    true,
                                    e.nativeEvent
                                  )
                                }
                              />
                            </Show>
                          );
                          if (p.tableProps.rowSelection?.renderCell) {
                            const out = p.tableProps.rowSelection.renderCell(
                              isSelected(),
                              row().record,
                              row().index,
                              originNode
                            );
                            return isRenderedCell(out) ? out.children : out;
                          }
                          return originNode;
                        })()}
                      </NoFormStyle>
                    </td>
                  </Show>

                  <Show when={p.hasExpandCol()}>
                    <td
                      class={cx(
                        `${p.prefix()}-cell`,
                        `${p.prefix()}-row-expand-icon-cell`,
                        p.hasFixedLeft() && `${p.prefix()}-cell-fix-left`
                      )}
                      style={
                        p.hasFixedLeft()
                          ? {
                              "inset-inline-start": `${p.hasSelection() ? p.selectionWidth() : 0}px`,
                            }
                          : undefined
                      }
                      onClick={(e) => e.stopPropagation()}
                    >
                      <Show when={canExpand()}>
                        <Show
                          when={!p.tableProps.components?.ExpandIcon}
                          fallback={
                            <Dynamic
                              component={p.tableProps.components!.ExpandIcon}
                              type="row"
                              prefixCls={p.prefix()}
                              record={row().record}
                              expanded={isExpanded()}
                              expandable={canExpand()}
                              onClick={(e: MouseEvent) => {
                                e.stopPropagation();
                                p.expand.toggleExpand(row().record, row().index);
                              }}
                            />
                          }
                        >
                          <Show
                            when={!p.effectiveExpandable()?.expandIcon}
                            fallback={p.effectiveExpandable()!.expandIcon!({
                              expanded: isExpanded(),
                              onExpand: (rec, e) => {
                                e.stopPropagation();
                                p.expand.toggleExpand(rec, row().index);
                              },
                              record: row().record,
                              expandable: canExpand(),
                            })}
                          >
                            <button
                              type="button"
                              class={cx(
                                `${p.prefix()}-row-expand-icon`,
                                isExpanded()
                                  ? `${p.prefix()}-row-expand-icon-expanded`
                                  : `${p.prefix()}-row-expand-icon-collapsed`
                              )}
                              aria-expanded={isExpanded() ? "true" : "false"}
                              aria-label={isExpanded() ? p.locale().collapse : p.locale().expand}
                              onClick={() => p.expand.toggleExpand(row().record, row().index)}
                            >
                              {isExpanded() ? <Minus size={10} /> : <Plus size={10} />}
                            </button>
                          </Show>
                        </Show>
                      </Show>
                    </td>
                  </Show>

                  <For each={p.builtLeafColumns()} keyed={(info) => info.key}>
                    {(info, colIdx) => <>{renderDataCell(info(), row(), colIdx(), isExpanded)}</>}
                  </For>
                </Dynamic>

                <Show when={p.hasExpandedRowRender() && isExpanded()}>
                  <tr
                    class={cx(
                      `${p.prefix()}-expanded-row`,
                      (() => {
                        const cls = p.effectiveExpandable()?.expandedRowClassName;
                        return typeof cls === "function"
                          ? cls(row().record, row().index, row().indent)
                          : cls;
                      })()
                    )}
                  >
                    <td colspan={p.totalLeafSpan()} class={`${p.prefix()}-cell`}>
                      <div class={`${p.prefix()}-expanded-row-motion`}>
                        <div class={`${p.prefix()}-expanded-row-content`}>
                          {p.effectiveExpandable()!.expandedRowRender!(
                            row().record,
                            row().index,
                            row().indent,
                            true
                          )}
                        </div>
                      </div>
                    </td>
                  </tr>
                </Show>
              </>
            );
          }}
        </For>

        <Show when={p.virtualSlice().bottomPad > 0}>
          <tr aria-hidden="true" class={`${p.prefix()}-virtual-spacer`}>
            <td
              colspan={p.totalLeafSpan()}
              style={{ height: `${p.virtualSlice().bottomPad}px`, padding: "0", border: "0" }}
            />
          </tr>
        </Show>
      </Show>
    </Dynamic>
  );
}
