import { createSignal, onSettled, type Accessor } from "solid-js";
import { isBrowser } from "_utils/dom";

export type Breakpoint = "xs" | "sm" | "md" | "lg" | "xl" | "xxl" | "xxxl";
export type ScreenMap = Partial<Record<Breakpoint, boolean>>;

export const BREAKPOINT_QUERIES: Record<Breakpoint, string> = {
  xs: "(max-width: 575px)",
  sm: "(min-width: 576px)",
  md: "(min-width: 768px)",
  lg: "(min-width: 992px)",
  xl: "(min-width: 1200px)",
  xxl: "(min-width: 1600px)",
  xxxl: "(min-width: 1920px)",
};

export const RESPONSIVE_ARRAY: Breakpoint[] = ["xxxl", "xxl", "xl", "lg", "md", "sm", "xs"];

export function getInitialScreens(): ScreenMap {
  if (!isBrowser || !window.matchMedia) return { lg: true, md: true, sm: true };
  const map: ScreenMap = {};
  for (const key of Object.keys(BREAKPOINT_QUERIES) as Breakpoint[]) {
    map[key] = window.matchMedia(BREAKPOINT_QUERIES[key]).matches;
  }
  return map;
}

// Singleton ref-counted media-query observer shared across all Row/Col/Sider/Masonry instances
let sharedEntries: Array<{
  bp: Breakpoint;
  mql: MediaQueryList;
  handler: (e: MediaQueryListEvent) => void;
}> | null = null;
let sharedState: ScreenMap | null = null;
const sharedSubscribers = new Set<(map: ScreenMap) => void>();

function ensureSharedObserver() {
  if (sharedEntries || !isBrowser || !window.matchMedia) return;
  sharedState = getInitialScreens();
  sharedEntries = [];
  for (const bp of Object.keys(BREAKPOINT_QUERIES) as Breakpoint[]) {
    const mql = window.matchMedia(BREAKPOINT_QUERIES[bp]);
    const handler = (e: MediaQueryListEvent) => {
      sharedState = { ...sharedState, [bp]: e.matches };
      for (const fn of sharedSubscribers) fn(sharedState);
    };
    mql.addEventListener("change", handler);
    sharedEntries.push({ bp, mql, handler });
  }
}

function teardownSharedObserver() {
  if (!sharedEntries) return;
  for (const { mql, handler } of sharedEntries) {
    mql.removeEventListener("change", handler);
  }
  sharedEntries = null;
}

export function useBreakpoint(): Accessor<ScreenMap> {
  const [screens, setScreens] = createSignal<ScreenMap>(sharedState ?? getInitialScreens());

  onSettled(() => {
    if (!isBrowser || !window.matchMedia) return;
    ensureSharedObserver();
    if (sharedState) setScreens(sharedState);
    const sub = (map: ScreenMap) => setScreens(map);
    sharedSubscribers.add(sub);
    return () => {
      sharedSubscribers.delete(sub);
      if (sharedSubscribers.size === 0) {
        teardownSharedObserver();
      }
    };
  });

  return screens;
}

/** Alias for `useBreakpoint` matching antdv-next's `useResponsive`. */
export const useResponsive = useBreakpoint;
