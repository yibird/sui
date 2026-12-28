import type { ParentProps } from "solid-js";
import type { JSX } from "@solidjs/web";
import type { SemanticProps } from "_utils/index";
import type { AffixProps } from "../affix/types";

export type AnchorSlots = "root" | "link" | "title" | "item" | "itemTitle" | "indicator";

export interface AnchorLinkItemProps {
  key: string | number;
  href: string;
  title: JSX.Element;
  target?: string;
  replace?: boolean;
  children?: AnchorLinkItemProps[];
}

export interface AnchorProps extends ParentProps, SemanticProps<AnchorSlots, AnchorProps> {
  items?: AnchorLinkItemProps[];
  direction?: "vertical" | "horizontal";
  affix?: boolean | Omit<AffixProps, "offsetTop" | "target" | "children">;
  bounds?: number;
  offsetTop?: number;
  targetOffset?: number;
  showInkInFixed?: boolean;
  getContainer?: () => HTMLElement | Window;
  getCurrentAnchor?: (activeLink: string) => string;
  replace?: boolean;
  itemRender?: (item: AnchorLinkItemProps) => JSX.Element;
  onChange?: (currentActiveLink: string) => void;
  onClick?: (e: MouseEvent, link: { title: JSX.Element; href: string }) => void;
}
