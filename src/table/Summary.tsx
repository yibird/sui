import { createContext, createMemo, Show, useContext, type ParentProps } from "solid-js";
import type { JSX } from "@solidjs/web";
import { cx, mergeStyle } from "_utils/index";
import { useConfig } from "_hooks/useConfig";
import type { AlignType } from "./types";

export interface SummaryColumnMeta {
  fixedLeft?: number;
  fixedRight?: number;
  isLastFixedLeft?: boolean;
  isFirstFixedRight?: boolean;
}

export interface SummaryContextValue {
  prefix: () => string;
  columns: () => SummaryColumnMeta[];
}

export const SummaryContext = createContext<SummaryContextValue | undefined>(undefined);

export interface SummaryProps extends ParentProps {
  fixed?: boolean | "top" | "bottom";
}

export interface SummaryRowProps extends ParentProps {
  class?: string;
  style?: JSX.CSSProperties;
}

export interface SummaryCellProps extends ParentProps {
  index: number;
  colSpan?: number;
  rowSpan?: number;
  align?: AlignType;
  class?: string;
  style?: JSX.CSSProperties;
}

function SummaryRow(props: SummaryRowProps) {
  const config = useConfig();
  const ctx = useContext(SummaryContext);
  const prefix = () => ctx?.prefix() ?? config().getPrefixCls("table");
  return (
    <tr class={cx(`${prefix()}-summary-row`, props.class)} style={props.style}>
      {props.children}
    </tr>
  );
}

function SummaryCell(props: SummaryCellProps) {
  const config = useConfig();
  const ctx = useContext(SummaryContext);
  const prefix = () => ctx?.prefix() ?? config().getPrefixCls("table");

  const fixedInfo = createMemo<SummaryColumnMeta | undefined>(() => {
    if (!ctx) return undefined;
    const cols = ctx.columns();
    const startIdx = props.index;
    const span = Math.max(1, props.colSpan ?? 1);
    const endIdx = startIdx + span - 1;
    const firstCol = cols[startIdx];
    const lastCol = cols[endIdx];
    if (!firstCol || !lastCol) return undefined;
    if (firstCol.fixedLeft !== undefined && lastCol.fixedLeft !== undefined) {
      return {
        fixedLeft: firstCol.fixedLeft,
        isLastFixedLeft: lastCol.isLastFixedLeft,
      };
    }
    if (firstCol.fixedRight !== undefined && lastCol.fixedRight !== undefined) {
      return {
        fixedRight: lastCol.fixedRight,
        isFirstFixedRight: firstCol.isFirstFixedRight,
      };
    }
    return undefined;
  });

  const fixedStyleObj = createMemo<JSX.CSSProperties | undefined>(() => {
    const info = fixedInfo();
    if (!info) return undefined;
    const s: JSX.CSSProperties = {};
    if (info.fixedLeft !== undefined) s["inset-inline-start"] = `${info.fixedLeft}px`;
    if (info.fixedRight !== undefined) s["inset-inline-end"] = `${info.fixedRight}px`;
    return s;
  });

  return (
    <td
      colspan={props.colSpan}
      rowspan={props.rowSpan}
      class={cx(
        `${prefix()}-cell`,
        fixedInfo()?.fixedLeft !== undefined && `${prefix()}-cell-fix-left`,
        fixedInfo()?.isLastFixedLeft && `${prefix()}-cell-fix-left-last`,
        fixedInfo()?.fixedRight !== undefined && `${prefix()}-cell-fix-right`,
        fixedInfo()?.isFirstFixedRight && `${prefix()}-cell-fix-right-first`,
        props.class
      )}
      style={mergeStyle(
        props.align ? { "text-align": props.align } : undefined,
        fixedStyleObj(),
        props.style
      )}
    >
      {props.children}
    </td>
  );
}

function SummaryBase(props: SummaryProps) {
  const config = useConfig();
  const ctx = useContext(SummaryContext);
  const prefix = () => ctx?.prefix() ?? config().getPrefixCls("table");
  return (
    <Show
      when={props.fixed === "top"}
      fallback={
        <tfoot
          class={cx(`${prefix()}-summary`, Boolean(props.fixed) && `${prefix()}-summary-fixed`)}
        >
          {props.children}
        </tfoot>
      }
    >
      <tbody
        class={cx(
          `${prefix()}-summary`,
          `${prefix()}-summary-fixed`,
          `${prefix()}-summary-fixed-top`
        )}
        data-summary-fixed="top"
      >
        {props.children}
      </tbody>
    </Show>
  );
}

export const Summary = Object.assign(SummaryBase, {
  Row: SummaryRow,
  Cell: SummaryCell,
});

export { SummaryRow, SummaryCell };
export default Summary;
