import type { ParentProps } from "solid-js";
import type { JSX } from "@solidjs/web";
import type { SemanticProps } from "_utils/index";

export type BreadcrumbSlots = "root" | "list" | "item" | "link" | "separator";

export interface BreadcrumbMenuItem {
  key?: string | number;
  label: JSX.Element;
  href?: string;
  disabled?: boolean;
  onClick?: () => void;
}

export interface BreadcrumbItemType {
  key?: string | number;
  type?: "separator";
  separator?: JSX.Element;
  title?: JSX.Element;
  href?: string;
  path?: string;
  class?: string;
  menu?: {
    items: BreadcrumbMenuItem[];
    onClick?: (info: { key?: string | number; item: BreadcrumbMenuItem }) => void;
  };
  dropdownProps?: Record<string, any>;
  onClick?: (e: MouseEvent) => void;
}

export interface BreadcrumbProps
  extends ParentProps, SemanticProps<BreadcrumbSlots, BreadcrumbProps> {
  items?: BreadcrumbItemType[];
  separator?: JSX.Element;
  dropdownIcon?: JSX.Element;
  params?: Record<string, string | number>;
  itemRender?: (
    route: BreadcrumbItemType,
    params: Record<string, string | number>,
    routes: BreadcrumbItemType[],
    paths: string[]
  ) => JSX.Element;
  onClickItem?: (item: BreadcrumbItemType, event: MouseEvent) => void;
}
