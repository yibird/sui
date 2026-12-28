import type { ParentProps } from "solid-js";
import type { JSX } from "@solidjs/web";
import type { SemanticProps } from "_utils/index";

export type ResultSlots = "root" | "icon" | "title" | "subTitle" | "extra" | "body";
export type ResultIconStatus = "success" | "error" | "info" | "warning";
export type ResultExceptionStatus = "403" | "404" | "500" | 403 | 404 | 500;
export type ResultStatusType = ResultIconStatus | ResultExceptionStatus;

export interface ResultRef {
  nativeElement: HTMLDivElement | undefined;
}

export interface ResultProps extends ParentProps, SemanticProps<ResultSlots, ResultProps> {
  status?: ResultStatusType;
  title?: JSX.Element;
  subTitle?: JSX.Element;
  icon?: JSX.Element | null | false;
  extra?: JSX.Element;
  ref?: (api: ResultRef) => void;
}
