import type { Component } from "solid-js";
import type { JSX } from "@solidjs/web";
import type { SemanticProps } from "_utils/index";

export type PaginationSlots = "root" | "item";

export interface PaginationLocale {
  itemsPerPage?: string;
  jumpTo?: string;
  page?: string;
  prevPage?: string;
  nextPage?: string;
  prev5?: string;
  next5?: string;
}

export interface PaginationSizeChangerProps {
  value: number;
  disabled?: boolean;
  size?: "small" | "middle" | "large";
  options: Array<{ value: number; label: string }>;
  onChange: (value: number) => void;
}

export interface PaginationComponents {
  sizeChanger?: Component<PaginationSizeChangerProps>;
}

export interface PaginationProps extends SemanticProps<PaginationSlots, PaginationProps> {
  current?: number;
  defaultCurrent?: number;
  total?: number;
  pageSize?: number;
  defaultPageSize?: number;
  pageSizeOptions?: Array<string | number>;
  showSizeChanger?: boolean | Record<string, any>;
  totalBoundaryShowSizeChanger?: number;
  showQuickJumper?: boolean | { goButton?: boolean | JSX.Element };
  showTotal?: (total: number, range: [number, number]) => JSX.Element;
  showLessItems?: boolean;
  responsive?: boolean;
  simple?: boolean | { readOnly?: boolean };
  size?: "small" | "default" | "medium" | "large";
  align?: "start" | "center" | "end";
  disabled?: boolean;
  hideOnSinglePage?: boolean;
  showTitle?: boolean;
  locale?: PaginationLocale;
  components?: PaginationComponents;
  prevIcon?: JSX.Element;
  nextIcon?: JSX.Element;
  jumpPrevIcon?: JSX.Element;
  jumpNextIcon?: JSX.Element;
  itemRender?: (
    page: number,
    type: "page" | "prev" | "next" | "jump-prev" | "jump-next",
    originalElement: JSX.Element
  ) => JSX.Element;
  onChange?: (page: number, pageSize: number, info?: { recommendPage?: number }) => void;
  onShowSizeChange?: (current: number, size: number) => void;
}
