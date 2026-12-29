import { createEffect, createSignal, untrack, type Accessor } from "solid-js";
import { isBrowser } from "_utils/dom";
import { shallowEqualObj } from "_utils/shallowEqual";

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
const EMPTY_SCREENS: ScreenMap = {};

export function getInitialScreens(): ScreenMap {
  if (!isBrowser || !window.matchMedia) return { lg: true, md: true, sm: true };
  const map: ScreenMap = {};
  for (const key of Object.keys(BREAKPOINT_QUERIES) as Breakpoint[]) {
    map[key] = window.matchMedia(BREAKPOINT_QUERIES[key]).matches;
  }
  return map;
}

// Single shared module-level signal & ref-counted media-query observer across all responsive consumers.
// Tracks window.matchMedia identity so tests that replace window.matchMedia stay safe immediately.
const [sharedScreens, setSharedScreens] = createSignal<ScreenMap>(getInitialScreens());
let sharedEntries: Array<{
  bp: Breakpoint;
  mql: MediaQueryList;
  handler: (e: MediaQueryListEvent) => void;
}> | null = null;
let sharedState: ScreenMap | null = null;
let cachedMatchMediaFn: typeof window.matchMedia | null = null;
let cachedFallback: ScreenMap | null = null;
let cachedFallbackMM: typeof window.matchMedia | null = null;
let sharedRefCount = 0;

function teardownSharedObserver(): void {
  if (!sharedEntries) return;
  for (const { mql, handler } of sharedEntries) {
    mql.removeEventListener?.("change", handler);
  }
  sharedEntries = null;
  cachedMatchMediaFn = null;
  cachedFallback = null;
  cachedFallbackMM = null;
}

function getStaleScreensFallback(): ScreenMap {
  if (!cachedFallback || cachedFallbackMM !== window.matchMedia) {
    cachedFallbackMM = window.matchMedia;
    cachedFallback = getInitialScreens();
  }
  return cachedFallback;
}

function ensureSharedObserver(): void {
  if (!isBrowser || !window.matchMedia) return;
  if (sharedEntries && cachedMatchMediaFn !== window.matchMedia) {
    teardownSharedObserver();
  }
  if (sharedEntries) return;
  cachedMatchMediaFn = window.matchMedia;
  const initial = getInitialScreens();
  sharedState = initial;
  cachedFallback = null;
  cachedFallbackMM = null;
  if (!shallowEqualObj(untrack(sharedScreens), initial)) {
    setSharedScreens(initial);
  }
  sharedEntries = [];
  for (const bp of Object.keys(BREAKPOINT_QUERIES) as Breakpoint[]) {
    const mql = window.matchMedia(BREAKPOINT_QUERIES[bp]);
    const handler = (e: MediaQueryListEvent) => {
      const next = { ...(sharedState ?? untrack(sharedScreens)), [bp]: e.matches };
      sharedState = next;
      setSharedScreens(next);
    };
    mql.addEventListener?.("change", handler);
    sharedEntries.push({ bp, mql, handler });
  }
}

function acquireSharedBreakpoint(): () => void {
  ensureSharedObserver();
  sharedRefCount += 1;
  let released = false;
  return () => {
    if (released) return;
    released = true;
    sharedRefCount = Math.max(0, sharedRefCount - 1);
    if (sharedRefCount === 0) {
      teardownSharedObserver();
    }
  };
}

export function useBreakpoint(enabled?: Accessor<boolean>): Accessor<ScreenMap> {
  createEffect(
    () => (enabled ? enabled() : true),
    (active) => {
      if (!active || !isBrowser || !window.matchMedia) return;
      return acquireSharedBreakpoint();
    }
  );

  return () => {
    if (enabled && !enabled()) return EMPTY_SCREENS;
    const cur = sharedScreens();
    if (
      isBrowser &&
      window.matchMedia &&
      (!sharedEntries || cachedMatchMediaFn !== window.matchMedia)
    ) {
      return getStaleScreensFallback();
    }
    return cur;
  };
}

/** Alias for `useBreakpoint` matching antdv-next's `useResponsive`. */
export const useResponsive = useBreakpoint;
