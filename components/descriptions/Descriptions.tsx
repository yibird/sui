import { createMemo, For, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import { resolveSemantic, type SemanticProps } from "_utils/index";
import { RESPONSIVE_ARRAY, useBreakpoint, type Breakpoint } from "_hooks/useBreakpoint";
import { useComponentConfig, useConfig } from "_hooks/useConfig";
import "./style/index.less";

export type DescriptionsSlots =
  | "root"
  | "header"
  | "title"
  | "extra"
  | "view"
  | "row"
  | "label"
  | "content";

export interface DescriptionsItemType {
  key?: string | number;
  label?: JSX.Element;
  children?: JSX.Element;
  span?: number | "filled";
  labelStyle?: JSX.CSSProperties;
  contentStyle?: JSX.CSSProperties;
}

export interface DescriptionsProps extends SemanticProps<DescriptionsSlots> {
  prefixCls?: string;
  title?: JSX.Element;
  extra?: JSX.Element;
  bordered?: boolean;
  column?: number | Partial<Record<Breakpoint, number>>;
  size?: "default" | "middle" | "small";
  layout?: "horizontal" | "vertical";
  colon?: boolean;
  items?: DescriptionsItemType[];
}

function resolveColumn(
  col: number | Partial<Record<Breakpoint, number>> | undefined,
  screens: Partial<Record<Breakpoint, boolean>>
): number {
  if (typeof col === "number") return Math.max(1, col);
  if (col && typeof col === "object") {
    for (const bp of RESPONSIVE_ARRAY) {
      if (screens[bp] && col[bp] !== undefined) return Math.max(1, col[bp] as number);
    }
  }
  return 3;
}

interface RowCell {
  item: DescriptionsItemType;
  colSpan: number;
}

export function Descriptions(props: DescriptionsProps) {
  const config = useConfig();
  const cfgPart = useComponentConfig("descriptions");
  const screens = useBreakpoint();
  const semantic = resolveSemantic(cfgPart, () => props);
  const prefix = () => config().getPrefixCls("descriptions", props.prefixCls);

  const colCount = createMemo(() => resolveColumn(props.column, screens()));
  const layout = () => props.layout ?? "horizontal";
  const size = () => props.size ?? "default";
  const colon = () => (props.bordered ? false : (props.colon ?? true));

  const rows = createMemo<RowCell[][]>(() => {
    const items = props.items ?? [];
    const maxCols = colCount();
    const out: RowCell[][] = [];
    let currentRow: RowCell[] = [];
    let used = 0;

    for (let i = 0; i < items.length; i++) {
      const item = items[i];
      const remaining = maxCols - used;
      const isLast = i === items.length - 1;
      const rawSpan = item.span === "filled" ? remaining : (item.span ?? 1);
      const span = Math.min(rawSpan, maxCols);

      if (span > remaining && currentRow.length > 0) {
        currentRow[currentRow.length - 1].colSpan += remaining;
        out.push(currentRow);
        currentRow = [];
        used = 0;
      }

      const finalSpan = isLast ? maxCols - used : Math.min(span, maxCols - used);
      currentRow.push({ item, colSpan: Math.max(1, finalSpan) });
      used += finalSpan;

      if (used >= maxCols) {
        out.push(currentRow);
        currentRow = [];
        used = 0;
      }
    }

    if (currentRow.length > 0) {
      out.push(currentRow);
    }
    return out;
  });

  return (
    <div
      class={semantic.cls(
        "root",
        prefix(),
        `${prefix()}-${size()}`,
        props.bordered && `${prefix()}-bordered`,
        !colon() && `${prefix()}-no-colon`
      )}
      style={semantic.sty("root")}
    >
      <Show when={props.title !== undefined || props.extra !== undefined}>
        <div
          class={semantic.cls("header", `${prefix()}-header`)}
          style={semantic.sty("header")}
        >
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
            <For each={rows()}>
              {(row) => (
                <Show
                  when={layout() === "vertical"}
                  fallback={
                    <tr class={semantic.cls("row", `${prefix()}-row`)} style={semantic.sty("row")}>
                      <For each={row}>
                        {(cell) => (
                          <Show
                            when={props.bordered}
                            fallback={
                              <td class={`${prefix()}-item`} colspan={cell.colSpan}>
                                <div class={`${prefix()}-item-container`}>
                                  <span
                                    class={semantic.cls("label", `${prefix()}-item-label`)}
                                    style={semantic.sty("label", cell.item.labelStyle)}
                                  >
                                    {cell.item.label}
                                  </span>
                                  <span
                                    class={semantic.cls("content", `${prefix()}-item-content`)}
                                    style={semantic.sty("content", cell.item.contentStyle)}
                                  >
                                    {cell.item.children}
                                  </span>
                                </div>
                              </td>
                            }
                          >
                            <>
                              <th
                                scope="row"
                                class={semantic.cls("label", `${prefix()}-item-label`)}
                                style={semantic.sty("label", cell.item.labelStyle)}
                              >
                                {cell.item.label}
                              </th>
                              <td
                                class={semantic.cls("content", `${prefix()}-item-content`)}
                                style={semantic.sty("content", cell.item.contentStyle)}
                                colspan={Math.max(1, cell.colSpan * 2 - 1)}
                              >
                                {cell.item.children}
                              </td>
                            </>
                          </Show>
                        )}
                      </For>
                    </tr>
                  }
                >
                  <>
                    <tr class={semantic.cls("row", `${prefix()}-row`)} style={semantic.sty("row")}>
                      <For each={row}>
                        {(cell) => (
                          <th
                            scope="col"
                            class={semantic.cls("label", `${prefix()}-item-label`)}
                            style={semantic.sty("label", cell.item.labelStyle)}
                            colspan={cell.colSpan}
                          >
                            {cell.item.label}
                          </th>
                        )}
                      </For>
                    </tr>
                    <tr class={semantic.cls("row", `${prefix()}-row`)} style={semantic.sty("row")}>
                      <For each={row}>
                        {(cell) => (
                          <td
                            class={semantic.cls("content", `${prefix()}-item-content`)}
                            style={semantic.sty("content", cell.item.contentStyle)}
                            colspan={cell.colSpan}
                          >
                            {cell.item.children}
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
  );
}

export default Descriptions;
