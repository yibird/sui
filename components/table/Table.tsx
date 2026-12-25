import { createMemo, createSignal, For, onSettled, Show, untrack } from "solid-js";
import type { JSX } from "@solidjs/web";
import {
  CaretDownIcon,
  CaretUpIcon,
  ChevronDownIcon,
  cx,
  mergeStyle,
  MinusIcon,
  PlusIcon,
  resolveSemantic,
  toPx,
} from "_utils/index";
import { useComponentConfig, useConfig } from "_hooks/useConfig";
import { useControlledState } from "_hooks/useControlledState";
import { useLocale } from "_hooks/useLocale";
import { Checkbox } from "../checkbox";
import { Radio } from "../radio";
import { Dropdown } from "../dropdown";
import { Pagination } from "../pagination";
import { Spin } from "../spin";
import { Empty } from "../empty";
import { Tooltip } from "../tooltip";
import { NoFormStyle } from "../form/context";
import { buildTableColumns, type HeaderCell, type LeafColumnInfo } from "./useColumns";
import { useTableSorter } from "./useSorter";
import { FilterDropdown, useTableFilter } from "./useFilter";
import { useTableSelection } from "./useSelection";
import { useTableExpand } from "./useExpand";
import { Summary } from "./Summary";
import {
  getColumnKey,
  getRecordValue,
  resolveRowKey,
  SELECTION_ALL,
  SELECTION_INVERT,
  SELECTION_NONE,
  type ColumnsType,
  type ColumnType,
  type RenderedCell,
  type SortOrder,
  type TableKey,
  type TablePaginationConfig,
  type TableProps,
} from "./types";
import "./style/index.less";

interface FlatRow<T> {
  record: T;
  index: number;
  key: TableKey;
  indent: number;
  hasChildren: boolean;
}

function isRenderedCell(val: unknown): val is RenderedCell {
  return (
    typeof val === "object" &&
    val !== null &&
    "props" in val &&
    ("children" in val || Object.keys(val).every((k) => k === "children" || k === "props"))
  );
}

function TableBase<T = Record<string, unknown>>(props: TableProps<T>) {
  const config = useConfig();
  const cfgPart = useComponentConfig("table");
  const locale = useLocale("Table");
  const semantic = resolveSemantic(cfgPart, () => props);
  const prefix = () => config().getPrefixCls("table");

  const [pingLeft, setPingLeft] = createSignal(false);
  const [pingRight, setPingRight] = createSignal(false);
  const [scrollTop, setScrollTop] = createSignal(0);
  let containerRef: HTMLDivElement | undefined;

  const hasSelection = () => Boolean(props.rowSelection);
  const hasExpandCol = () => Boolean(props.expandable?.expandedRowRender);
  const selectionWidth = () => {
    const w = props.rowSelection?.columnWidth;
    return typeof w === "number" ? w : typeof w === "string" ? parseFloat(w) || 48 : 48;
  };
  const expandWidth = () => {
    const w = props.expandable?.columnWidth;
    return typeof w === "number" ? w : typeof w === "string" ? parseFloat(w) || 48 : 48;
  };
  const leadingLeftOffset = () =>
    (hasSelection() ? selectionWidth() : 0) + (hasExpandCol() ? expandWidth() : 0);

  const hasFixedLeft = createMemo(() =>
    (props.columns ?? []).some((c) => c.fixed === true || c.fixed === "left" || c.fixed === "start")
  );

  const builtCols = createMemo(() =>
    buildTableColumns<T>(props.columns ?? [], hasFixedLeft() ? leadingLeftOffset() : 0)
  );
  const leafCols = createMemo<ColumnType<T>[]>(() => builtCols().leafColumns.map((l) => l.column));

  const sorter = useTableSorter<T>(leafCols, () => props.sortDirections);
  const filter = useTableFilter<T>(leafCols);

  const rawData = () => props.dataSource ?? [];
  const filteredData = createMemo(() => filter.filterData(rawData()));
  const sortedData = createMemo(() => sorter.sortData(filteredData()));

  // Pagination state
  const pagCfg = createMemo<TablePaginationConfig | null>(() =>
    props.pagination === false ? null : (props.pagination ?? {})
  );
  const [innerPage, setInnerPage] = useControlledState<number>({
    value: () => pagCfg()?.current,
    defaultValue: untrack(() => pagCfg()?.defaultCurrent ?? 1),
  });
  const [innerPageSize, setInnerPageSize] = useControlledState<number>({
    value: () => pagCfg()?.pageSize,
    defaultValue: untrack(() => pagCfg()?.defaultPageSize ?? 10),
  });

  const pagedData = createMemo<T[]>(() => {
    const cfg = pagCfg();
    const list = sortedData();
    if (!cfg) return list;
    const total = cfg.total ?? list.length;
    if (cfg.total !== undefined && list.length <= innerPageSize()) {
      return list;
    }
    const maxPage = Math.max(1, Math.ceil(total / Math.max(1, innerPageSize())));
    const cur = Math.min(Math.max(1, innerPage()), maxPage);
    return list.slice((cur - 1) * innerPageSize(), cur * innerPageSize());
  });

  const childColName = () => props.expandable?.childrenColumnName ?? "children";

  const selection = useTableSelection<T>(
    () => props.rowSelection,
    sortedData,
    pagedData,
    () => props.rowKey,
    childColName
  );

  const expand = useTableExpand<T>(
    () => props.expandable,
    rawData,
    () => props.rowKey
  );

  const hasTreeData = createMemo(() =>
    rawData().some((rec) => {
      const kids = (rec as Record<string, unknown>)[childColName()];
      return Array.isArray(kids) && kids.length > 0;
    })
  );

  const rowObjectCache = new Map<TableKey, FlatRow<T>>();
  const flatRows = createMemo<FlatRow<T>[]>(() => {
    const out: FlatRow<T>[] = [];
    const seen = new Set<TableKey>();
    const expSet = expand.expandedSet();
    const cName = childColName();
    const walk = (list: T[], indent: number) => {
      for (let i = 0; i < list.length; i++) {
        const rec = list[i];
        const key = resolveRowKey(rec, props.rowKey, i);
        const kids = (rec as Record<string, unknown>)[cName];
        const hasKids = Array.isArray(kids) && kids.length > 0;
        seen.add(key);
        const cached = rowObjectCache.get(key);
        if (
          cached &&
          cached.record === rec &&
          cached.index === i &&
          cached.indent === indent &&
          cached.hasChildren === hasKids
        ) {
          out.push(cached);
        } else {
          const item: FlatRow<T> = { record: rec, index: i, key, indent, hasChildren: hasKids };
          rowObjectCache.set(key, item);
          out.push(item);
        }
        if (hasKids && expSet.has(key)) {
          walk(kids as T[], indent + 1);
        }
      }
    };
    walk(pagedData(), 0);
    for (const k of rowObjectCache.keys()) {
      if (!seen.has(k)) rowObjectCache.delete(k);
    }
    return out;
  });

  const useVirtual = createMemo(() =>
    Boolean(props.virtual && props.scroll?.y && !hasExpandCol() && flatRows().length > 40)
  );
  const rowH = () => props.rowHeight ?? 48;
  const scrollYNum = () => (typeof props.scroll?.y === "number" ? props.scroll.y : 400);

  const virtualSlice = createMemo(() => {
    const all = flatRows();
    if (!useVirtual()) return { rows: all, topPad: 0, bottomPad: 0 };
    const start = Math.max(0, Math.floor(scrollTop() / rowH()) - 4);
    const count = Math.ceil(scrollYNum() / rowH()) + 8;
    const end = Math.min(all.length, start + count);
    return {
      rows: all.slice(start, end),
      topPad: start * rowH(),
      bottomPad: Math.max(0, (all.length - end) * rowH()),
    };
  });

  const updatePing = () => {
    if (!containerRef) return;
    setPingLeft(containerRef.scrollLeft > 1);
    setPingRight(containerRef.scrollLeft + containerRef.clientWidth < containerRef.scrollWidth - 1);
  };

  onSettled(() => {
    requestAnimationFrame(updatePing);
    if (typeof ResizeObserver !== "undefined" && containerRef) {
      const ro = new ResizeObserver(() => updatePing());
      ro.observe(containerRef);
      return () => ro.disconnect();
    }
  });

  const emitTableChange = (
    action: "paginate" | "sort" | "filter",
    nextPage?: number,
    nextSize?: number,
    nextFilters?: Record<string, unknown>,
    nextSorter?: unknown
  ) => {
    const currentDataSource = sorter.sortData(filter.filterData(rawData()));
    const curPag: TablePaginationConfig = {
      ...pagCfg(),
      current: nextPage ?? innerPage(),
      pageSize: nextSize ?? innerPageSize(),
      total: pagCfg()?.total ?? currentDataSource.length,
    };
    props.onChange?.(
      curPag,
      (nextFilters ?? filter.activeFilters()) as Record<string, Array<TableKey | boolean> | null>,
      (nextSorter ?? sorter.getSorterResult()) as ReturnType<typeof sorter.getSorterResult>,
      { currentDataSource, action }
    );
  };

  const totalLeafSpan = () =>
    builtCols().leafColumns.length + (hasSelection() ? 1 : 0) + (hasExpandCol() ? 1 : 0);

  const fixedStyle = (info: { fixedLeft?: number; fixedRight?: number }): JSX.CSSProperties => {
    const s: JSX.CSSProperties = {};
    if (info.fixedLeft !== undefined) s["inset-inline-start"] = `${info.fixedLeft}px`;
    if (info.fixedRight !== undefined) s["inset-inline-end"] = `${info.fixedRight}px`;
    return s;
  };

  const selectionMenuItems = createMemo(() => {
    const sel = props.rowSelection?.selections;
    if (!sel) return [];
    const list = sel === true ? [SELECTION_ALL, SELECTION_INVERT, SELECTION_NONE] : sel;
    return list.map((item) => {
      if (item === SELECTION_ALL) {
        return { key: "all", label: locale().selectAll, onClick: () => selection.toggleAll(true) };
      }
      if (item === SELECTION_INVERT) {
        return {
          key: "invert",
          label: locale().selectInvert,
          onClick: () => selection.invertPage(),
        };
      }
      if (item === SELECTION_NONE) {
        return { key: "none", label: locale().selectNone, onClick: () => selection.clearAll() };
      }
      return {
        key: item.key,
        label: item.text,
        onClick: () => item.onSelect?.(selection.headerState().selectableKeys),
      };
    });
  });

  const renderPagination = (alignKey: "top" | "bottom") => {
    const cfg = pagCfg();
    if (!cfg) return null;
    const positions = cfg.position ?? ["bottomRight"];
    const match = positions.find((p) => p.startsWith(alignKey));
    if (!match) return null;
    const align = match.endsWith("Left") ? "start" : match.endsWith("Center") ? "center" : "end";
    return (
      <div
        class={semantic.cls("pagination", `${prefix()}-pagination`)}
        style={semantic.sty("pagination")}
      >
        <NoFormStyle override status>
          <Pagination
            {...cfg}
            align={align}
            current={innerPage()}
            pageSize={innerPageSize()}
            total={cfg.total ?? sortedData().length}
            onChange={(p, ps) => {
              setInnerPage(p);
              setInnerPageSize(ps);
              cfg.onChange?.(p, ps);
              emitTableChange("paginate", p, ps);
            }}
          />
        </NoFormStyle>
      </div>
    );
  };

  const renderHeaderCell = (cell: HeaderCell<T>) => {
    const col = cell.column as ColumnType<T>;
    const order = () => sorter.getOrder(col);
    const hasSorter = Boolean(col.sorter);
    const hasFilters = Boolean(col.filters?.length || col.filterDropdown);
    const titleNode = (): JSX.Element => {
      const t = col.title;
      return typeof t === "function" && t.length > 0
        ? (t as (p: { sortOrder?: SortOrder }) => JSX.Element)({ sortOrder: order() })
        : (t as JSX.Element);
    };

    const innerContent = () => {
      if (hasSorter) {
        const colTip = col.showSorterTooltip;
        const tableTip = props.showSorterTooltip;
        const customTip =
          typeof colTip === "object" && colTip?.title !== undefined
            ? colTip.title
            : typeof tableTip === "object" && tableTip?.title !== undefined
              ? tableTip.title
              : undefined;
        const tipTitle =
          tableTip === false || colTip === false
            ? undefined
            : customTip !== undefined
              ? customTip
              : order() === "ascend"
                ? locale().triggerDesc
                : order() === "descend"
                  ? locale().cancelSort
                  : locale().triggerAsc;
        const sorterEl = (
          <div class={`${prefix()}-column-sorters`}>
            <span class={`${prefix()}-column-title`}>{titleNode()}</span>
            <span class={`${prefix()}-column-sorter`}>
              <span class={cx(`${prefix()}-column-sorter-up`, order() === "ascend" && "active")}>
                <CaretUpIcon size={9} />
              </span>
              <span class={cx(`${prefix()}-column-sorter-down`, order() === "descend" && "active")}>
                <CaretDownIcon size={9} />
              </span>
            </span>
          </div>
        );
        return (
          <Show
            when={tipTitle !== undefined && tipTitle !== null && tipTitle !== ""}
            fallback={sorterEl}
          >
            <Tooltip title={tipTitle}>{sorterEl}</Tooltip>
          </Show>
        );
      }
      return <span class={`${prefix()}-column-title`}>{titleNode()}</span>;
    };

    const userHeaderProps = (col.onHeaderCell?.(col) ??
      {}) as JSX.ThHTMLAttributes<HTMLTableCellElement> & {
      class?: string;
      style?: JSX.CSSProperties;
      onClick?: (ev: MouseEvent) => void;
    };
    const { class: uhClass, style: uhStyle, onClick: uhClick, ...uhRest } = userHeaderProps;

    return (
      <th
        {...uhRest}
        colspan={cell.colSpan}
        rowspan={cell.rowSpan}
        aria-sort={
          hasSorter
            ? order() === "ascend"
              ? "ascending"
              : order() === "descend"
                ? "descending"
                : "none"
            : undefined
        }
        class={cx(
          col.class,
          uhClass,
          hasSorter && `${prefix()}-column-has-sorters`,
          order() && `${prefix()}-column-sort`,
          cell.fixedLeft !== undefined && `${prefix()}-cell-fix-left`,
          cell.isLastFixedLeft && `${prefix()}-cell-fix-left-last`,
          cell.fixedRight !== undefined && `${prefix()}-cell-fix-right`,
          cell.isFirstFixedRight && `${prefix()}-cell-fix-right-first`
        )}
        style={mergeStyle(
          {
            width: toPx(col.width),
            "min-width": toPx(col.minWidth),
            "text-align": col.align ?? (cell.colSpan > 1 ? "center" : undefined),
            ...fixedStyle(cell),
          },
          uhStyle
        )}
        onClick={(e) => {
          if (hasSorter) {
            const res = sorter.toggleSort(col);
            emitTableChange("sort", undefined, undefined, undefined, res);
          }
          uhClick?.(e);
        }}
      >
        <Show when={hasFilters} fallback={innerContent()}>
          <div class={`${prefix()}-filter-column`}>
            <div style={{ flex: "1 1 auto", "min-width": "0" }}>{innerContent()}</div>
            <div class={`${prefix()}-filter-trigger-wrap`} onClick={(e) => e.stopPropagation()}>
              <FilterDropdown
                column={col}
                selectedKeys={filter.activeFilters()[String(getColumnKey(col))] ?? null}
                onConfirm={(nextVals) => {
                  const nextAll = filter.setFilter(col, nextVals);
                  setInnerPage(1);
                  emitTableChange("filter", 1, undefined, nextAll);
                }}
              />
            </div>
          </div>
        </Show>
      </th>
    );
  };

  const renderDataCell = (info: LeafColumnInfo<T>, row: FlatRow<T>, colIdx: number) => {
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
      (typeof col.ellipsis !== "object" || col.ellipsis.showTitle !== false) &&
      typeof content === "string"
        ? content
        : undefined;

    const showTreeExpander = colIdx === 0 && hasTreeData();
    const userCellProps = (col.onCell?.(row.record, row.index) ??
      {}) as JSX.TdHTMLAttributes<HTMLTableCellElement> & {
      class?: string;
      style?: JSX.CSSProperties;
    };
    const { class: ucClass, style: ucStyle, ...ucRest } = userCellProps;

    return (
      <td
        {...ucRest}
        colspan={cellProps?.colSpan}
        rowspan={cellProps?.rowSpan}
        title={cellTitle}
        class={semantic.cls(
          "cell",
          col.class,
          cellProps?.class,
          ucClass,
          showEllipsis && `${prefix()}-cell-ellipsis`,
          info.fixedLeft !== undefined && `${prefix()}-cell-fix-left`,
          info.isLastFixedLeft && `${prefix()}-cell-fix-left-last`,
          info.fixedRight !== undefined && `${prefix()}-cell-fix-right`,
          info.isFirstFixedRight && `${prefix()}-cell-fix-right-first`
        )}
        style={semantic.sty(
          "cell",
          mergeStyle(
            {
              "text-align": col.align,
              ...fixedStyle(info),
              ...cellProps?.style,
            },
            ucStyle
          )
        )}
      >
        <Show when={showTreeExpander} fallback={content}>
          <span
            style={{
              display: "inline-flex",
              "align-items": "center",
              gap: "6px",
              "padding-inline-start": `${row.indent * (props.expandable?.indentSize ?? 15)}px`,
            }}
          >
            <Show
              when={row.hasChildren}
              fallback={
                <span class={`${prefix()}-row-expand-icon ${prefix()}-row-expand-icon-spaced`} />
              }
            >
              <button
                type="button"
                class={`${prefix()}-row-expand-icon`}
                aria-label={expand.expandedSet().has(row.key) ? locale().collapse : locale().expand}
                onClick={(e) => {
                  e.stopPropagation();
                  expand.toggleExpand(row.record, row.index);
                }}
              >
                {expand.expandedSet().has(row.key) ? (
                  <MinusIcon size={10} />
                ) : (
                  <PlusIcon size={10} />
                )}
              </button>
            </Show>
            <span>{content}</span>
          </span>
        </Show>
      </td>
    );
  };

  const containerStyle = createMemo<JSX.CSSProperties>(() => {
    const s: JSX.CSSProperties = {};
    if (props.scroll?.y !== undefined) s["max-height"] = toPx(props.scroll.y);
    return s;
  });

  const headerRowEntries = createMemo(() =>
    builtCols().headerRows.map((cells, idx) => ({ key: idx, cells }))
  );

  const tableStyle = createMemo<JSX.CSSProperties>(() => {
    const s: JSX.CSSProperties = {
      "table-layout": props.tableLayout ?? (props.scroll?.x ? "fixed" : undefined),
    };
    if (props.scroll?.x === true) s.width = "max-content";
    else if (props.scroll?.x !== undefined) s["min-width"] = toPx(props.scroll.x);
    return s;
  });

  return (
    <div
      class={semantic.cls(
        "root",
        `${prefix()}-wrapper`,
        props.bordered && `${prefix()}-bordered`,
        props.size && props.size !== "large" && `${prefix()}-${props.size}`,
        pingLeft() && `${prefix()}-ping-left`,
        pingRight() && `${prefix()}-ping-right`,
        (props.sticky || props.scroll?.y !== undefined) && `${prefix()}-sticky-header`,
        config().direction === "rtl" && `${prefix()}-rtl`
      )}
      style={semantic.sty(
        "root",
        typeof props.sticky === "object" && props.sticky.offsetHeader !== undefined
          ? ({ "--s-table-sticky-offset": toPx(props.sticky.offsetHeader) } as JSX.CSSProperties)
          : undefined
      )}
    >
      <Spin spinning={Boolean(props.loading)}>
        {renderPagination("top")}

        <Show when={props.title}>
          <div class={semantic.cls("title", `${prefix()}-title`)} style={semantic.sty("title")}>
            {props.title!(sortedData())}
          </div>
        </Show>

        <div
          ref={(el) => {
            containerRef = el;
          }}
          class={`${prefix()}-container`}
          style={containerStyle()}
          onScroll={(e) => {
            updatePing();
            if (useVirtual()) setScrollTop(e.currentTarget.scrollTop);
          }}
        >
          <table class={prefix()} style={tableStyle()}>
            <Show when={props.showHeader !== false}>
              <thead
                class={semantic.cls("header", `${prefix()}-thead`)}
                style={semantic.sty("header")}
              >
                <For each={headerRowEntries()} keyed={(r) => r.key}>
                  {(rowEntry, rowIdx) => (
                    <tr {...(props.onHeaderRow?.(leafCols(), rowIdx()) ?? {})}>
                      <Show when={rowIdx() === 0 && hasSelection()}>
                        <th
                          rowspan={builtCols().headerRows.length}
                          class={cx(
                            `${prefix()}-selection-column`,
                            hasFixedLeft() && `${prefix()}-cell-fix-left`
                          )}
                          style={{
                            width: toPx(selectionWidth()),
                            ...(hasFixedLeft() ? { "inset-inline-start": "0px" } : {}),
                          }}
                        >
                          <Show
                            when={props.rowSelection?.columnTitle === undefined}
                            fallback={props.rowSelection!.columnTitle}
                          >
                            <Show
                              when={
                                props.rowSelection?.type !== "radio" &&
                                !props.rowSelection?.hideSelectAll
                              }
                            >
                              <NoFormStyle override status>
                                <div class={`${prefix()}-selection`}>
                                  <Checkbox
                                    checked={selection.headerState().allChecked}
                                    indeterminate={selection.headerState().indeterminate}
                                    onChange={(e) => selection.toggleAll(e.target.checked)}
                                  />
                                  <Show when={selectionMenuItems().length > 0}>
                                    <Dropdown
                                      menu={{ items: selectionMenuItems() }}
                                      trigger="click"
                                    >
                                      <button
                                        type="button"
                                        class={`${prefix()}-selection-extra`}
                                        aria-label="Selection options"
                                      >
                                        <ChevronDownIcon size={12} />
                                      </button>
                                    </Dropdown>
                                  </Show>
                                </div>
                              </NoFormStyle>
                            </Show>
                          </Show>
                        </th>
                      </Show>

                      <Show when={rowIdx() === 0 && hasExpandCol()}>
                        <th
                          rowspan={builtCols().headerRows.length}
                          class={cx(hasFixedLeft() && `${prefix()}-cell-fix-left`)}
                          style={{
                            width: toPx(expandWidth()),
                            ...(hasFixedLeft()
                              ? {
                                  "inset-inline-start": `${hasSelection() ? selectionWidth() : 0}px`,
                                }
                              : {}),
                          }}
                        />
                      </Show>

                      <For each={rowEntry().cells} keyed={(cell) => cell.key}>
                        {(cell) => <>{() => renderHeaderCell(cell())}</>}
                      </For>
                    </tr>
                  )}
                </For>
              </thead>
            </Show>

            <tbody class={semantic.cls("body", `${prefix()}-tbody`)} style={semantic.sty("body")}>
              <Show
                when={flatRows().length > 0}
                fallback={
                  <tr>
                    <td colspan={totalLeafSpan()}>
                      {props.locale?.emptyText ?? (
                        <Empty
                          image={Empty.PRESENTED_IMAGE_SIMPLE}
                          description={locale().emptyText}
                        />
                      )}
                    </td>
                  </tr>
                }
              >
                <Show when={virtualSlice().topPad > 0}>
                  <tr aria-hidden="true" class={`${prefix()}-virtual-spacer`}>
                    <td
                      colspan={totalLeafSpan()}
                      style={{ height: `${virtualSlice().topPad}px`, padding: "0", border: "0" }}
                    />
                  </tr>
                </Show>

                <For each={virtualSlice().rows} keyed={(row) => row.key}>
                  {(row) => {
                    const isSelected = () => selection.selectedSet().has(row().key);
                    const isIndeterminate = () => selection.indeterminateSet().has(row().key);
                    const isExpanded = () => expand.expandedSet().has(row().key);
                    const canExpand = () =>
                      hasExpandCol() &&
                      (props.expandable?.rowExpandable
                        ? props.expandable.rowExpandable(row().record)
                        : true);
                    const cbProps = () =>
                      props.rowSelection?.getCheckboxProps?.(row().record) ?? {};
                    const extraCls = () =>
                      typeof props.rowClassName === "function"
                        ? props.rowClassName(row().record, row().index)
                        : props.rowClassName;
                    const rowEvents = () => props.onRow?.(row().record, row().index) ?? {};

                    return (
                      <>
                        <tr
                          class={semantic.cls(
                            "row",
                            isSelected() && `${prefix()}-row-selected`,
                            useVirtual() && `${prefix()}-row-virtual`,
                            !useVirtual() &&
                              flatRows().length > 100 &&
                              `${prefix()}-row-virtual-perf`,
                            extraCls()
                          )}
                          style={semantic.sty("row")}
                          onClick={(e) => {
                            if (props.expandable?.expandRowByClick && canExpand()) {
                              expand.toggleExpand(row().record, row().index);
                            }
                            rowEvents().onClick?.(e);
                          }}
                          onDblClick={(e) => rowEvents().onDoubleClick?.(e)}
                          onContextMenu={(e) => rowEvents().onContextMenu?.(e)}
                          onMouseEnter={(e) => rowEvents().onMouseEnter?.(e)}
                          onMouseLeave={(e) => rowEvents().onMouseLeave?.(e)}
                        >
                          <Show when={hasSelection()}>
                            <td
                              class={cx(
                                `${prefix()}-selection-column`,
                                hasFixedLeft() && `${prefix()}-cell-fix-left`
                              )}
                              style={hasFixedLeft() ? { "inset-inline-start": "0px" } : undefined}
                              onClick={(e) => e.stopPropagation()}
                            >
                              <NoFormStyle override status>
                                <Show
                                  when={props.rowSelection?.type === "radio"}
                                  fallback={
                                    <Checkbox
                                      checked={isSelected()}
                                      indeterminate={isIndeterminate()}
                                      disabled={cbProps().disabled}
                                      name={cbProps().name}
                                      onChange={(e) =>
                                        selection.toggleRow(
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
                                    name={cbProps().name ?? selection.radioName}
                                    onChange={(e) =>
                                      selection.toggleRow(
                                        row().record,
                                        row().index,
                                        true,
                                        e.nativeEvent
                                      )
                                    }
                                  />
                                </Show>
                              </NoFormStyle>
                            </td>
                          </Show>

                          <Show when={hasExpandCol()}>
                            <td
                              class={cx(
                                `${prefix()}-row-expand-icon-cell`,
                                hasFixedLeft() && `${prefix()}-cell-fix-left`
                              )}
                              style={
                                hasFixedLeft()
                                  ? {
                                      "inset-inline-start": `${hasSelection() ? selectionWidth() : 0}px`,
                                    }
                                  : undefined
                              }
                              onClick={(e) => e.stopPropagation()}
                            >
                              <Show when={canExpand()}>
                                <Show
                                  when={!props.expandable?.expandIcon}
                                  fallback={props.expandable!.expandIcon!({
                                    expanded: isExpanded(),
                                    onExpand: (rec, e) => {
                                      e.stopPropagation();
                                      expand.toggleExpand(rec, row().index);
                                    },
                                    record: row().record,
                                    expandable: canExpand(),
                                  })}
                                >
                                  <button
                                    type="button"
                                    class={`${prefix()}-row-expand-icon`}
                                    aria-label={isExpanded() ? locale().collapse : locale().expand}
                                    onClick={() => expand.toggleExpand(row().record, row().index)}
                                  >
                                    {isExpanded() ? (
                                      <MinusIcon size={10} />
                                    ) : (
                                      <PlusIcon size={10} />
                                    )}
                                  </button>
                                </Show>
                              </Show>
                            </td>
                          </Show>

                          <For each={builtCols().leafColumns} keyed={(info) => info.key}>
                            {(info, colIdx) => <>{renderDataCell(info(), row(), colIdx())}</>}
                          </For>
                        </tr>

                        <Show when={hasExpandCol() && isExpanded()}>
                          <tr class={`${prefix()}-expanded-row`}>
                            <td colspan={totalLeafSpan()}>
                              <div class={`${prefix()}-expanded-row-motion`}>
                                <div class={`${prefix()}-expanded-row-content`}>
                                  {props.expandable!.expandedRowRender!(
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

                <Show when={virtualSlice().bottomPad > 0}>
                  <tr aria-hidden="true" class={`${prefix()}-virtual-spacer`}>
                    <td
                      colspan={totalLeafSpan()}
                      style={{ height: `${virtualSlice().bottomPad}px`, padding: "0", border: "0" }}
                    />
                  </tr>
                </Show>
              </Show>
            </tbody>

            {props.summary?.(pagedData())}
          </table>
        </div>

        <Show when={props.footer}>
          <div class={semantic.cls("footer", `${prefix()}-footer`)} style={semantic.sty("footer")}>
            {props.footer!(sortedData())}
          </div>
        </Show>

        {renderPagination("bottom")}
      </Spin>
    </div>
  );
}

// Declarative Column & ColumnGroup placeholders for API parity
function TableColumn<T>(_props: ColumnType<T>) {
  return null;
}
function TableColumnGroup(_props: { title?: JSX.Element; children?: JSX.Element }) {
  return null;
}

export const Table = Object.assign(TableBase, {
  Summary,
  Column: TableColumn,
  ColumnGroup: TableColumnGroup,
  SELECTION_ALL,
  SELECTION_INVERT,
  SELECTION_NONE,
});

export { Summary as TableSummary, TableColumn, TableColumnGroup };
export type { ColumnsType, ColumnType, TableProps };
export default Table;
