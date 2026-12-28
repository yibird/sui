import type { JSX } from "@solidjs/web";
import type { SemanticProps } from "_utils/index";

export type StatisticSlots =
  | "root"
  | "header"
  | "title"
  | "prefix"
  | "content"
  | "value"
  | "suffix";

export interface StatisticProps extends SemanticProps<StatisticSlots, StatisticProps> {
  title?: JSX.Element;
  value?: string | number;
  valueStyle?: JSX.CSSProperties;
  valueRender?: (node: JSX.Element) => JSX.Element;
  precision?: number;
  decimalSeparator?: string;
  groupSeparator?: string;
  prefix?: JSX.Element;
  suffix?: JSX.Element;
  loading?: boolean;
  formatter?: (value: string | number) => JSX.Element;
  onMouseEnter?: (e: MouseEvent) => void;
  onMouseLeave?: (e: MouseEvent) => void;
}

export type StatisticTimerType = "countdown" | "countup";

export interface StatisticTimerProps extends Omit<StatisticProps, "value"> {
  type?: StatisticTimerType;
  value?: number | string | Date;
  format?: string;
  onChange?: (value: number) => void;
  onFinish?: () => void;
}

export interface StatisticCountdownProps extends StatisticTimerProps {}
