import { createMemo, createSignal, onSettled, Show, untrack } from "solid-js";
import { Dynamic, type JSX } from "@solidjs/web";
import {
  clamp,
  cx,
  isArray,
  isNumber,
  isObject,
  mergeStyle,
  resolveSemantic,
  toPx,
} from "_utils/index";
import { useComponentConfig, useConfig } from "_hooks/useConfig";
import { useControlledState } from "_hooks/useControlledState";
import { useLocale } from "_hooks/useLocale";
import { useBreakpoint } from "_hooks/useBreakpoint";
import { useRafFn } from "_hooks/useRafFn";
import { observeResize } from "_hooks/useResizeObserver";
import { Pagination } from "../pagination";
import { Spin } from "../spin";
import { NoFormStyle } from "../form/context";
import { useVirtualRange } from "../_internal/virtual-list";
import { buildTableColumns } from "./useColumns";
import { useTableSorter } from "./useSorter";
import { useTableFilter } from "./useFilter";
import { useTableSelection } from "./useSelection";
import { useTableExpand } from "./useExpand";
import { Summary } from "./Summary";
import { TableHeader } from "./TableHeader";
import { TableBody } from "./TableBody";
import {
  mergePaginationClasses,
  mergePaginationStyles,
  resolveColumnWidthPx,
  type FlatRow,
} from "./helpers";
import {
  resolveRowKey,
  SELECTION_ALL,
  SELECTION_INVERT,
  SELECTION_NONE,
  type ColumnsType,
  type ColumnType,
  type TableKey,
  type TablePaginationConfig,
  type TableProps,
} from "./types";
import "./style/index.less";

function TableBase<T = Record<string, unknown>>(props: TableProps<T>) {
  const config = useConfig();
  const cfgPart = useComponentConfig("table");
  const locale = useLocale("Table");
  const semantic = resolveSemantic(cfgPart, () => props);
  const prefix = () => config().getPrefixCls("table", props.prefixCls);
  const effectiveRowKey = () => props.rowKey ?? cfgPart()?.rowKey;
  const effectiveExpandable = () =>
    (props.expandable ?? cfgPart()?.expandable) as TableProps<T>["expandable"];
  const effectiveScroll = () => (props.scroll ?? cfgPart()?.scroll) as TableProps<T>["scroll"];

  const [pingLeft, setPingLeft] = createSignal(false);
  const [pingRight, setPingRight] = createSignal(false);
  const [scrollTop, setScrollTop] = createSignal(0);
  let containerRef: HTMLDivElement | undefined;

  const hasSelection = () => Boolean(props.rowSelection);
  const hasExpandedRowRender = () => Boolean(effectiveExpandable()?.expandedRowRender);
  const hasExpandCol = () =>
    hasExpandedRowRender() && effectiveExpandable()?.showExpandColumn !== false;
  const normalizedSize = () => (props.size === "medium" ? "middle" : props.size);
  const selectionWidth = () =>
    resolveColumnWidthPx(props.rowSelection?.columnWidth, props.rowSelection?.selections ? 60 : 32);
  const expandWidth = () => resolveColumnWidthPx(effectiveExpandable()?.columnWidth);
  const leadingLeftOffset = () =>
    (hasSelection() ? selectionWidth() : 0) + (hasExpandCol() ? expandWidth() : 0);

  const hasFixedLeft = createMemo(() => {
    const check = (cols: ColumnsType<T>): boolean =>
      cols.some(
        (c) =>
          c.fixed === true ||
          c.fixed === "left" ||
          c.fixed === "start" ||
          ("children" in c && Array.isArray(c.children) && check(c.children))
      );
    return check(props.columns ?? []);
  });

  const hasResponsiveCols = createMemo(() => {
    const check = (cols: ColumnsType<T>): boolean =>
      cols.some(
        (c) =>
          Boolean(c.responsive?.length) ||
          ("children" in c && Array.isArray(c.children) && check(c.children))
      );
    return check(props.columns ?? []);
  });
  const screens = useBreakpoint(hasResponsiveCols);

  const filterResponsiveColumns = (cols: ColumnsType<T>): ColumnsType<T> => {
    const active = screens();
    return cols.reduce<ColumnsType<T>>((acc, col) => {
      if (col.responsive?.length && !col.responsive.some((bp) => active[bp])) {
        return acc;
      }
      if ("children" in col && Array.isArray(col.children)) {
        const nextChildren = filterResponsiveColumns(col.children);
        if (nextChildren.length === 0) return acc;
        acc.push({ ...col, children: nextChildren });
      } else {
        acc.push(col);
      }
      return acc;
    }, []);
  };

  // Keep pre-responsive columns for sorter/filter state (matches antdv-next #32847 / #59198)
  const baseBuiltCols = createMemo(() =>
    buildTableColumns<T>(props.columns ?? [], hasFixedLeft() ? leadingLeftOffset() : 0)
  );
  const baseLeafCols = createMemo<ColumnType<T>[]>(() =>
    baseBuiltCols().leafColumns.map((l) => l.column)
  );

  const visibleColumns = createMemo<ColumnsType<T>>(() =>
    hasResponsiveCols() ? filterResponsiveColumns(props.columns ?? []) : (props.columns ?? [])
  );
  const builtCols = createMemo(() =>
    hasResponsiveCols()
      ? buildTableColumns<T>(visibleColumns(), hasFixedLeft() ? leadingLeftOffset() : 0)
      : baseBuiltCols()
  );
  const leafCols = createMemo<ColumnType<T>[]>(() =>
    hasResponsiveCols() ? builtCols().leafColumns.map((l) => l.column) : baseLeafCols()
  );

  const sorter = useTableSorter<T>(baseLeafCols, () => props.sortDirections);
  const filter = useTableFilter<T>(baseLeafCols);

  const rawData = () => props.dataSource ?? [];
  const filteredData = createMemo(() => filter.filterData(rawData()));
  const sortedData = createMemo(() => sorter.sortData(filteredData()));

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
    const cur = clamp(innerPage(), 1, maxPage);
    return list.slice((cur - 1) * innerPageSize(), cur * innerPageSize());
  });

  const childColName = () => props.expandable?.childrenColumnName ?? "children";

  const selection = useTableSelection<T>(
    () => props.rowSelection,
    sortedData,
    pagedData,
    effectiveRowKey,
    childColName
  );

  const expand = useTableExpand<T>(effectiveExpandable, rawData, effectiveRowKey);

  const hasTreeData = createMemo(() =>
    rawData().some((rec) => {
      const kids = (rec as Record<string, unknown>)[childColName()];
      return isArray(kids) && kids.length > 0;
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
        const key = resolveRowKey(rec, effectiveRowKey(), i);
        const kids = (rec as Record<string, unknown>)[cName];
        const hasKids = isArray(kids) && kids.length > 0;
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

  const rowH = () => props.rowHeight ?? 48;
  const scrollYNum = () => {
    const y = effectiveScroll()?.y;
    return isNumber(y) ? y : 400;
  };

  const virtualRange = useVirtualRange<FlatRow<T>>({
    items: flatRows,
    scrollTop,
    viewportHeight: scrollYNum,
    itemHeight: rowH,
    enabled: () => Boolean(props.virtual && effectiveScroll()?.y && !hasExpandedRowRender()),
    threshold: () => 40,
    overscan: () => 4,
  });
  const useVirtual = virtualRange.isVirtual;

  const virtualSlice = createMemo(() => {
    const w = virtualRange.range();
    return {
      rows: virtualRange.visibleItems() as FlatRow<T>[],
      topPad: w.offsetTop,
      bottomPad: w.bottomPad,
    };
  });

  const updatePing = () => {
    if (!containerRef) return;
    const absScrollLeft = Math.abs(containerRef.scrollLeft);
    setPingLeft(absScrollLeft > 1);
    setPingRight(absScrollLeft + containerRef.clientWidth < containerRef.scrollWidth - 1);
  };

  const scheduleScroll = useRafFn(
    (top: number) => {
      updatePing();
      if (untrack(useVirtual)) setScrollTop(top);
    },
    { leading: true }
  );

  const schedulePing = useRafFn(updatePing, { leading: true });

  onSettled(() => {
    const raf = requestAnimationFrame(updatePing);
    const unsub = containerRef ? observeResize(containerRef, schedulePing) : undefined;
    return () => {
      cancelAnimationFrame(raf);
      unsub?.();
      rowObjectCache.clear();
      containerRef = undefined;
    };
  });

  const emitTableChange = (
    action: "paginate" | "sort" | "filter",
    nextPage?: number,
    nextSize?: number,
    nextFilters?: Record<string, unknown>,
    nextSorter?: unknown
  ) => {
    const currentDataSource =
      action === "paginate" ? sortedData() : sorter.sortData(filter.filterData(rawData()));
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
    if (effectiveScroll()?.scrollToFirstRowOnChange && containerRef) {
      containerRef.scrollTop = 0;
      setScrollTop(0);
    }
  };

  const totalLeafSpan = () =>
    builtCols().leafColumns.length + (hasSelection() ? 1 : 0) + (hasExpandCol() ? 1 : 0);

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
    const positions = cfg.placement ?? cfg.position ?? ["bottomEnd"];
    if (positions.includes("none")) return null;
    const match = positions.find((p) => p.startsWith(alignKey));
    if (!match) return null;
    const align =
      match.endsWith("Left") || match.endsWith("Start")
        ? "start"
        : match.endsWith("Center")
          ? "center"
          : "end";
    return (
      <div
        class={semantic.cls("pagination.root", `${prefix()}-pagination`)}
        style={semantic.sty("pagination.root")}
      >
        <NoFormStyle override status>
          <Pagination
            {...cfg}
            classes={mergePaginationClasses(cfg.classes, semantic.cls("pagination.item"))}
            styles={mergePaginationStyles(cfg.styles, semantic.sty("pagination.item"))}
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

  const containerStyle = createMemo<JSX.CSSProperties>(() => {
    const s: JSX.CSSProperties = {};
    const y = effectiveScroll()?.y;
    if (y !== undefined) s["max-height"] = toPx(y);
    return s;
  });

  const headerRowEntries = createMemo(() =>
    builtCols().headerRows.map((cells, idx) => ({ key: idx, cells }))
  );

  const tableStyle = createMemo<JSX.CSSProperties>(() => {
    const x = effectiveScroll()?.x;
    const hasEllipsis = leafCols().some((c) => Boolean(c.ellipsis));
    const s: JSX.CSSProperties = {
      "table-layout":
        props.tableLayout ?? (x || effectiveScroll()?.y || hasEllipsis ? "fixed" : undefined),
    };
    if (x === true) s.width = "max-content";
    else if (x !== undefined) s["min-width"] = toPx(x);
    return s;
  });

  const expandablePageKeys = createMemo(() => {
    const expCfg = effectiveExpandable();
    if (!expCfg?.expandedRowRender) return [] as TableKey[];
    const rk = effectiveRowKey();
    const out: TableKey[] = [];
    const list = pagedData();
    for (let i = 0; i < list.length; i++) {
      const rec = list[i];
      if (!expCfg.rowExpandable || expCfg.rowExpandable(rec)) {
        out.push(resolveRowKey(rec, rk, i));
      }
    }
    return out;
  });

  const allPageExpanded = createMemo(() => {
    const keys = expandablePageKeys();
    if (keys.length === 0) return false;
    const expSet = expand.expandedSet();
    return keys.every((k) => expSet.has(k));
  });

  const bodyRenderFn = () =>
    typeof props.components?.body === "function" ? props.components.body : undefined;

  return (
    <div
      class={semantic.cls(
        "root",
        `${prefix()}-wrapper`,
        props.bordered && `${prefix()}-bordered`,
        props.rowHoverable === false && `${prefix()}-row-no-hover`,
        normalizedSize() && normalizedSize() !== "large" && `${prefix()}-${normalizedSize()}`,
        pingLeft() && `${prefix()}-ping-left`,
        pingRight() && `${prefix()}-ping-right`,
        (props.sticky || effectiveScroll()?.y !== undefined) && `${prefix()}-sticky-header`,
        Boolean(props.sticky && effectiveScroll()?.y === undefined && !effectiveScroll()?.x) &&
          `${prefix()}-sticky-page`,
        config().direction === "rtl" && `${prefix()}-rtl`
      )}
      style={semantic.sty(
        "root",
        isObject(props.sticky) && props.sticky.offsetHeader !== undefined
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
          class={semantic.cls("section", `${prefix()}-container`)}
          style={semantic.sty("section", containerStyle())}
          onScroll={(e) => {
            scheduleScroll(e.currentTarget.scrollTop);
          }}
        >
          <Dynamic
            component={props.components?.table ?? props.components?.header?.table ?? "table"}
            class={cx(semantic.cls("content", prefix()), semantic.cls("header.table"))}
            style={mergeStyle(semantic.sty("content", tableStyle()), semantic.sty("header.table"))}
          >
            <Show when={props.showHeader !== false}>
              <TableHeader<T>
                prefix={prefix}
                tableProps={props}
                locale={locale}
                semantic={semantic}
                headerRowEntries={headerRowEntries}
                leafCols={leafCols}
                hasSelection={hasSelection}
                hasExpandCol={hasExpandCol}
                hasFixedLeft={hasFixedLeft}
                selectionWidth={selectionWidth}
                expandWidth={expandWidth}
                sorter={sorter}
                filter={filter}
                selection={selection}
                expand={expand}
                effectiveExpandable={effectiveExpandable}
                selectionMenuItems={selectionMenuItems}
                expandablePageKeys={expandablePageKeys}
                allPageExpanded={allPageExpanded}
                onSortChange={(res) =>
                  emitTableChange("sort", undefined, undefined, undefined, res)
                }
                onFilterChange={(nextAll) => {
                  setInnerPage(1);
                  emitTableChange("filter", 1, undefined, nextAll);
                }}
              />
            </Show>

            <Show
              when={!bodyRenderFn()}
              fallback={bodyRenderFn()!(pagedData(), { scrollbarSize: 0 })}
            >
              <TableBody<T>
                prefix={prefix}
                tableProps={props}
                locale={locale}
                semantic={semantic}
                builtLeafColumns={() => builtCols().leafColumns}
                flatRows={flatRows}
                virtualSlice={virtualSlice}
                totalLeafSpan={totalLeafSpan}
                useVirtual={useVirtual}
                hasSelection={hasSelection}
                hasExpandCol={hasExpandCol}
                hasExpandedRowRender={hasExpandedRowRender}
                hasFixedLeft={hasFixedLeft}
                hasTreeData={hasTreeData}
                selectionWidth={selectionWidth}
                sorter={sorter}
                selection={selection}
                expand={expand}
                effectiveExpandable={effectiveExpandable}
              />
            </Show>

            {props.summary?.(pagedData())}
          </Dynamic>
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
