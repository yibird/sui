import { createContext } from "solid-js";
import type { JSX } from "@solidjs/web";
import {
  isArray,
  isBrowser,
  isFunc,
  isNode,
  isNumber,
  isObject,
  prefersReducedMotion,
} from "_utils/index";
import type { TabItemType, TabPlacement, TabPosition, TabsProps } from "./types";

export interface TabsPaneRegistry {
  register: (id: number, item: TabItemType) => void;
  unregister: (id: number) => void;
}

export const TabsContext = createContext<TabsPaneRegistry>({
  register: () => {},
  unregister: () => {},
});

let tabsSeq = 0;
let paneSeq = 0;

export function nextTabsId(): number {
  return ++tabsSeq;
}

export function nextPaneId(): number {
  return ++paneSeq;
}

export function normalizePlacement(placement?: TabPlacement, position?: TabPosition): TabPlacement {
  if (placement) return placement;
  if (position === "left") return "start";
  if (position === "right") return "end";
  if (position === "bottom") return "bottom";
  return "top";
}

export function isExtraPair(
  val: TabsProps["tabBarExtraContent"]
): val is { left?: JSX.Element; right?: JSX.Element } {
  return isObject(val) && !isArray(val) && !isNode(val) && ("left" in val || "right" in val);
}

export function getMorePlacement(placement: TabPlacement) {
  if (placement === "bottom") return "topRight" as const;
  if (placement === "start") return "rightTop" as const;
  if (placement === "end") return "leftTop" as const;
  return "bottomRight" as const;
}

export interface InkBarState {
  offset: number;
  size: number;
  ready: boolean;
  animate: boolean;
}

export interface OverflowState {
  hasOverflow: boolean;
  canScrollPrev: boolean;
  canScrollNext: boolean;
  hiddenKeys: string[];
}

export function computeInkBarMetrics(
  el: HTMLElement,
  vertical: boolean,
  indicator?: TabsProps["indicator"],
  indicatorSizeProp?: TabsProps["indicatorSize"]
): { offset: number; size: number; ready: boolean } {
  const origin = vertical ? el.offsetHeight : el.offsetWidth;
  const baseOffset = vertical ? el.offsetTop : el.offsetLeft;
  const indSize = indicator?.size ?? indicatorSizeProp;

  let resolvedLen = origin;
  if (isFunc(indSize)) {
    resolvedLen = indSize(origin);
  } else if (isNumber(indSize)) {
    resolvedLen = indSize;
  }
  resolvedLen = Math.max(0, resolvedLen);

  const align = indicator?.align ?? "center";
  let offset = baseOffset;
  if (align === "end") {
    offset = baseOffset + origin - resolvedLen;
  } else if (align === "center") {
    offset = baseOffset + (origin - resolvedLen) / 2;
  }

  return { offset, size: resolvedLen, ready: origin > 0 };
}

export function computeOverflowState(
  wrap: HTMLDivElement | null,
  vertical: boolean,
  items: TabItemType[],
  tabRefs: Map<string, HTMLElement>
): OverflowState {
  if (!wrap) {
    return {
      hasOverflow: false,
      canScrollPrev: false,
      canScrollNext: false,
      hiddenKeys: [],
    };
  }

  const hasOverflow = vertical
    ? wrap.scrollHeight > wrap.clientHeight + 1
    : wrap.scrollWidth > wrap.clientWidth + 1;

  let canScrollPrev = false;
  let canScrollNext = false;
  const hiddenKeys: string[] = [];

  if (hasOverflow) {
    if (vertical) {
      const max = wrap.scrollHeight - wrap.clientHeight;
      canScrollPrev = wrap.scrollTop > 1;
      canScrollNext = wrap.scrollTop < max - 1;
    } else {
      const max = wrap.scrollWidth - wrap.clientWidth;
      const sl = Math.abs(wrap.scrollLeft);
      canScrollPrev = sl > 1;
      canScrollNext = sl < max - 1;
    }

    const wrapRect = wrap.getBoundingClientRect();
    for (const item of items) {
      const el = tabRefs.get(item.key);
      if (!el) continue;
      const r = el.getBoundingClientRect();
      const clipped = vertical
        ? r.top < wrapRect.top - 1 || r.bottom > wrapRect.bottom + 1
        : r.left < wrapRect.left - 1 || r.right > wrapRect.right + 1;
      if (clipped) hiddenKeys.push(item.key);
    }
  }

  return { hasOverflow, canScrollPrev, canScrollNext, hiddenKeys };
}

export function scrollTabIntoView(
  wrap: HTMLDivElement | null,
  el: HTMLElement | undefined,
  vertical: boolean,
  pos: "auto" | "start" | "center" | "end" | number,
  isRtl = false
): void {
  if (!wrap || !el || !isBrowser) return;

  const wrapRect = wrap.getBoundingClientRect();
  const elRect = el.getBoundingClientRect();
  const behavior: ScrollBehavior = prefersReducedMotion() ? "auto" : "smooth";

  if (isNumber(pos)) {
    if (vertical) {
      wrap.scrollTo({ top: Math.max(0, el.offsetTop - pos), behavior });
    } else {
      const delta = isRtl ? elRect.right - wrapRect.right + pos : elRect.left - wrapRect.left - pos;
      wrap.scrollTo({ left: wrap.scrollLeft + delta, behavior });
    }
    return;
  }

  if (pos === "start") {
    if (vertical) {
      wrap.scrollTo({ top: Math.max(0, el.offsetTop), behavior });
    } else {
      const delta = isRtl ? elRect.right - wrapRect.right : elRect.left - wrapRect.left;
      wrap.scrollTo({ left: wrap.scrollLeft + delta, behavior });
    }
    return;
  }

  if (pos === "center") {
    if (vertical) {
      wrap.scrollTo({
        top: Math.max(0, el.offsetTop - (wrap.clientHeight - el.offsetHeight) / 2),
        behavior,
      });
    } else {
      const delta = elRect.left + elRect.width / 2 - (wrapRect.left + wrapRect.width / 2);
      wrap.scrollTo({
        left: wrap.scrollLeft + delta,
        behavior,
      });
    }
    return;
  }

  if (pos === "end") {
    if (vertical) {
      wrap.scrollTo({
        top: Math.max(0, el.offsetTop + el.offsetHeight - wrap.clientHeight),
        behavior,
      });
    } else {
      const delta = isRtl ? elRect.left - wrapRect.left : elRect.right - wrapRect.right;
      wrap.scrollTo({
        left: wrap.scrollLeft + delta,
        behavior,
      });
    }
    return;
  }

  if (vertical) {
    if (elRect.top < wrapRect.top) {
      wrap.scrollTo({
        top: wrap.scrollTop - (wrapRect.top - elRect.top),
        behavior,
      });
    } else if (elRect.bottom > wrapRect.bottom) {
      wrap.scrollTo({
        top: wrap.scrollTop + (elRect.bottom - wrapRect.bottom),
        behavior,
      });
    }
  } else if (isRtl) {
    if (elRect.right > wrapRect.right) {
      wrap.scrollTo({
        left: wrap.scrollLeft + (elRect.right - wrapRect.right),
        behavior,
      });
    } else if (elRect.left < wrapRect.left) {
      wrap.scrollTo({
        left: wrap.scrollLeft - (wrapRect.left - elRect.left),
        behavior,
      });
    }
  } else if (elRect.left < wrapRect.left) {
    wrap.scrollTo({
      left: wrap.scrollLeft - (wrapRect.left - elRect.left),
      behavior,
    });
  } else if (elRect.right > wrapRect.right) {
    wrap.scrollTo({
      left: wrap.scrollLeft + (elRect.right - wrapRect.right),
      behavior,
    });
  }
}

export function scrollTabStrip(
  wrap: HTMLDivElement | null,
  dir: "prev" | "next",
  vertical: boolean,
  isRtl: boolean,
  onTabScroll?: TabsProps["onTabScroll"]
): void {
  if (!wrap) return;
  const step = Math.max(80, Math.round((vertical ? wrap.clientHeight : wrap.clientWidth) * 0.8));

  if (vertical) {
    const delta = dir === "prev" ? -step : step;
    wrap.scrollBy({ top: delta, behavior: prefersReducedMotion() ? "auto" : "smooth" });
    onTabScroll?.({ direction: dir === "prev" ? "top" : "bottom" });
  } else {
    const rtlSign = isRtl ? -1 : 1;
    const delta = (dir === "prev" ? -step : step) * rtlSign;
    wrap.scrollBy({ left: delta, behavior: prefersReducedMotion() ? "auto" : "smooth" });
    onTabScroll?.({
      direction: dir === "prev" ? (isRtl ? "right" : "left") : isRtl ? "left" : "right",
    });
  }
}
