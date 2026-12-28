import type { ParentProps } from "solid-js";
import type { JSX } from "@solidjs/web";
import { cx } from "_utils/index";
import { useConfig } from "_hooks/useConfig";
import type { AlignType } from "./types";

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
  return (
    <tr
      class={cx(`${config().getPrefixCls("table")}-summary-row`, props.class)}
      style={props.style}
    >
      {props.children}
    </tr>
  );
}

function SummaryCell(props: SummaryCellProps) {
  const config = useConfig();
  return (
    <td
      colspan={props.colSpan}
      rowspan={props.rowSpan}
      class={cx(`${config().getPrefixCls("table")}-cell`, props.class)}
      style={{
        "text-align": props.align,
        ...props.style,
      }}
    >
      {props.children}
    </td>
  );
}

function SummaryBase(props: SummaryProps) {
  const config = useConfig();
  const prefix = () => config().getPrefixCls("table");
  return (
    <tfoot
      class={{ [`${prefix()}-summary`]: true, [`${prefix()}-summary-fixed`]: Boolean(props.fixed) }}
    >
      {props.children}
    </tfoot>
  );
}

export const Summary = Object.assign(SummaryBase, {
  Row: SummaryRow,
  Cell: SummaryCell,
});

export { SummaryRow, SummaryCell };
export default Summary;
