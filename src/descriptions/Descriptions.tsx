import {
  createContext,
  createEffect,
  createMemo,
  createSignal,
  For,
  Show,
  useContext,
} from "solid-js";
import { cx, isNumber, isObject, resolveSemantic } from "_utils/index";
import { RESPONSIVE_ARRAY, useBreakpoint, type Breakpoint } from "_hooks/useBreakpoint";
import { useComponentConfig, useConfig } from "_hooks/useConfig";
import type { DescriptionsItemProps, DescriptionsItemType, DescriptionsProps } from "./types";
import "./style/index.less";

interface DescriptionsItemRegistry {
  register: (id: number, item: DescriptionsItemType) => void;
  unregister: (id: number) => void;
}

const DescriptionsContext = createContext<DescriptionsItemRegistry>({
  register: () => {},
  unregister: () => {},
});

let descItemSeq = 0;

export function DescriptionsItem(props: DescriptionsItemProps) {
  const ctx = useContext(DescriptionsContext);
  const id = ++descItemSeq;
  createEffect(
    () => ({
      key: props.key,
      label: props.label,
      children: props.content ?? props.children,
      content: props.content,
      span: props.span,
      labelStyle: props.labelStyle,
      contentStyle: props.contentStyle,
      class: props.class,
      style: props.style,
    }),
    (item) => {
      ctx.register(id, item);
      return () => ctx.unregister(id);
    }
  );
  return null;
}

const DEFAULT_COLUMN_MAP: Partial<Record<Breakpoint, number>> = {
  xxxl: 4,
  xxl: 3,
  xl: 3,
  lg: 3,
  md: 3,
  sm: 2,
  xs: 1,
};

function resolveColumn(
  col: number | Partial<Record<Breakpoint, number>> | undefined,
  screens: Partial<Record<Breakpoint, boolean>>
): number {
  if (isNumber(col)) return Math.max(1, col);
  const map = isObject(col) ? col : DEFAULT_COLUMN_MAP;
  for (const bp of RESPONSIVE_ARRAY) {
    if (screens[bp] && map[bp] !== undefined) return Math.max(1, map[bp] as number);
  }
  if (map.xs !== undefined) return Math.max(1, map.xs);
  return 3;
}

function resolveSpan(
  rawSpan: DescriptionsItemType["span"],
  remaining: number,
  screens: Partial<Record<Breakpoint, boolean>>
): number {
  let val: number | "filled" | undefined;
  if (isObject(rawSpan)) {
    for (const bp of RESPONSIVE_ARRAY) {
      if (screens[bp] && rawSpan[bp] !== undefined) {
        val = rawSpan[bp];
        break;
      }
    }
    if (val === undefined) val = rawSpan.xs ?? 1;
  } else {
    val = rawSpan;
  }
  if (val === "filled") return remaining;
  return Math.max(1, val ?? 1);
}

interface RowCell {
  key: string | number;
  item: DescriptionsItemType;
  index: number;
  colSpan: number;
}

interface RowEntry {
  key: number;
  cells: RowCell[];
}

function DescriptionsBase(props: DescriptionsProps) {
  const config = useConfig();
  const cfgPart = useComponentConfig("descriptions");
  const semantic = resolveSemantic(cfgPart, () => props);
  const prefix = () => config().getPrefixCls("descriptions", props.prefixCls);

  const [childItems, setChildItems] = createSignal<
    Array<{ id: number; item: DescriptionsItemType }>
  >([]);
  const registry: DescriptionsItemRegistry = {
    register: (id, item) =>
      setChildItems((prev) => {
        const idx = prev.findIndex((p) => p.id === id);
        if (idx === -1) return [...prev, { id, item }];
        const copy = [...prev];
        copy[idx] = { id, item };
        return copy;
      }),
    unregister: (id) => setChildItems((prev) => prev.filter((p) => p.id !== id)),
  };

  const resolvedItems = createMemo<DescriptionsItemType[]>(() =>
    props.items !== undefined ? props.items : childItems().map((c) => c.item)
  );

  const screens = useBreakpoint(
    () => !isNumber(props.column) || resolvedItems().some((it) => isObject(it.span))
  );

  const colCount = createMemo(() => resolveColumn(props.column, screens()));
  const layout = () => props.layout ?? "horizontal";
  const size = () => {
    const s = props.size;
    if (s === "small") return "small";
    if (s === "middle" || s === "medium") return "middle";
    return "default";
  };
  const colon = () => (props.bordered ? false : (props.colon ?? true));

  const rows = createMemo<RowEntry[]>(() => {
    const items = resolvedItems();
    const maxCols = colCount();
    const currentScreens = screens();
    const out: RowEntry[] = [];
    let currentRow: RowCell[] = [];
    let used = 0;

    for (let i = 0; i < items.length; i++) {
      const item = items[i];
      const remaining = maxCols - used;
      const isLast = i === items.length - 1;
      const rawSpan = resolveSpan(item.span, remaining, currentScreens);
      const span = Math.min(rawSpan, maxCols);

      if (span > remaining && currentRow.length > 0) {
        currentRow[currentRow.length - 1].colSpan += remaining;
        out.push({ key: out.length, cells: currentRow });
        currentRow = [];
        used = 0;
      }

      const finalSpan = isLast ? maxCols - used : Math.min(span, maxCols - used);
      currentRow.push({ key: item.key ?? i, item, index: i, colSpan: Math.max(1, finalSpan) });
      used += finalSpan;

      if (used >= maxCols) {
        out.push({ key: out.length, cells: currentRow });
        currentRow = [];
        used = 0;
      }
    }

    if (currentRow.length > 0) {
      out.push({ key: out.length, cells: currentRow });
    }
    return out;
  });

  const renderLabel = (cell: RowCell) =>
    props.labelRender
      ? props.labelRender({ item: cell.item, index: cell.index, value: cell.item.label })
      : cell.item.label;

  const renderContent = (cell: RowCell) => {
    const val = cell.item.content ?? cell.item.children;
    return props.contentRender
      ? props.contentRender({ item: cell.item, index: cell.index, value: val })
      : val;
  };

  return (
    <DescriptionsContext value={registry}>
      <Show when={props.items === undefined}>
        <div style={{ display: "none" }}>{props.children}</div>
      </Show>
      <div
        id={props.id}
        class={semantic.cls(
          "root",
          prefix(),
          `${prefix()}-${size()}`,
          size() === "middle" && `${prefix()}-medium`,
          props.bordered && `${prefix()}-bordered`,
          !colon() && `${prefix()}-no-colon`,
          config().direction === "rtl" && `${prefix()}-rtl`
        )}
        style={semantic.sty("root")}
      >
        <Show when={props.title !== undefined || props.extra !== undefined}>
          <div class={semantic.cls("header", `${prefix()}-header`)} style={semantic.sty("header")}>
            <Show when={props.title !== undefined}>
              <div class={semantic.cls("title", `${prefix()}-title`)} style={semantic.sty("title")}>
                {props.title}
              </div>
            </Show>
            <Show when={props.extra !== undefined}>
              <div class={semantic.cls("extra", `${prefix()}-extra`)} style={semantic.sty("extra")}>
                {props.extra}
              </div>
            </Show>
          </div>
        </Show>

        <div class={semantic.cls("view", `${prefix()}-view`)} style={semantic.sty("view")}>
          <table class={`${prefix()}-table`}>
            <tbody>
              <For each={rows()} keyed={(r) => r.key}>
                {(row) => (
                  <Show
                    when={layout() === "vertical"}
                    fallback={
                      <tr
                        class={semantic.cls("row", `${prefix()}-row`)}
                        style={semantic.sty("row")}
                      >
                        <For each={row().cells} keyed={(c) => c.key}>
                          {(cell) => (
                            <Show
                              when={props.bordered}
                              fallback={
                                <td
                                  class={cx(`${prefix()}-item`, cell().item.class)}
                                  style={cell().item.style}
                                  colspan={cell().colSpan}
                                >
                                  <div class={`${prefix()}-item-container`}>
                                    <Show when={cell().item.label !== undefined}>
                                      <span
                                        class={semantic.cls("label", `${prefix()}-item-label`)}
                                        style={semantic.sty("label", cell().item.labelStyle)}
                                      >
                                        {renderLabel(cell())}
                                      </span>
                                    </Show>
                                    <span
                                      class={semantic.cls("content", `${prefix()}-item-content`)}
                                      style={semantic.sty("content", cell().item.contentStyle)}
                                    >
                                      {renderContent(cell())}
                                    </span>
                                  </div>
                                </td>
                              }
                            >
                              <>
                                <th
                                  scope="row"
                                  class={semantic.cls("label", `${prefix()}-item-label`)}
                                  style={semantic.sty("label", cell().item.labelStyle)}
                                >
                                  {renderLabel(cell())}
                                </th>
                                <td
                                  class={semantic.cls(
                                    "content",
                                    `${prefix()}-item-content`,
                                    cell().item.class
                                  )}
                                  style={semantic.sty(
                                    "content",
                                    cell().item.style,
                                    cell().item.contentStyle
                                  )}
                                  colspan={Math.max(1, cell().colSpan * 2 - 1)}
                                >
                                  {renderContent(cell())}
                                </td>
                              </>
                            </Show>
                          )}
                        </For>
                      </tr>
                    }
                  >
                    <>
                      <tr
                        class={semantic.cls("row", `${prefix()}-row`)}
                        style={semantic.sty("row")}
                      >
                        <For each={row().cells} keyed={(c) => c.key}>
                          {(cell) => (
                            <th
                              scope="col"
                              class={semantic.cls("label", `${prefix()}-item-label`)}
                              style={semantic.sty("label", cell().item.labelStyle)}
                              colspan={cell().colSpan}
                            >
                              {renderLabel(cell())}
                            </th>
                          )}
                        </For>
                      </tr>
                      <tr
                        class={semantic.cls("row", `${prefix()}-row`)}
                        style={semantic.sty("row")}
                      >
                        <For each={row().cells} keyed={(c) => c.key}>
                          {(cell) => (
                            <td
                              class={semantic.cls(
                                "content",
                                `${prefix()}-item-content`,
                                cell().item.class
                              )}
                              style={semantic.sty(
                                "content",
                                cell().item.style,
                                cell().item.contentStyle
                              )}
                              colspan={cell().colSpan}
                            >
                              {renderContent(cell())}
                            </td>
                          )}
                        </For>
                      </tr>
                    </>
                  </Show>
                )}
              </For>
            </tbody>
          </table>
        </div>
      </div>
    </DescriptionsContext>
  );
}

export const Descriptions = Object.assign(DescriptionsBase, { Item: DescriptionsItem });
export default Descriptions;
