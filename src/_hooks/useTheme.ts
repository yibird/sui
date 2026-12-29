import { createEffect, createSignal, untrack, type Accessor } from "solid-js";
import { isArray, isBrowser, type ThemeAlgorithm, type ThemeConfig } from "_utils/index";

function getSystemDark(): boolean {
  if (!isBrowser || !window.matchMedia) return false;
  return window.matchMedia("(prefers-color-scheme: dark)").matches;
}

const [sharedDark, setSharedDark] = createSignal<boolean>(getSystemDark());
let sharedDarkMql: MediaQueryList | null = null;
let cachedDarkMatchMediaFn: typeof window.matchMedia | null = null;
let cachedDarkFallback: boolean | null = null;
let cachedDarkFallbackMM: typeof window.matchMedia | null = null;
let sharedDarkRefCount = 0;

function onSharedDarkChange(e: MediaQueryListEvent) {
  setSharedDark(e.matches);
}

function teardownSharedDark(): void {
  if (sharedDarkMql) {
    sharedDarkMql.removeEventListener?.("change", onSharedDarkChange);
    sharedDarkMql = null;
  }
  cachedDarkMatchMediaFn = null;
  cachedDarkFallback = null;
  cachedDarkFallbackMM = null;
}

function getStaleDarkFallback(): boolean {
  if (cachedDarkFallback === null || cachedDarkFallbackMM !== window.matchMedia) {
    cachedDarkFallbackMM = window.matchMedia;
    cachedDarkFallback = getSystemDark();
  }
  return cachedDarkFallback;
}

function acquireSharedDark(): () => void {
  if (sharedDarkMql && cachedDarkMatchMediaFn !== window.matchMedia) {
    teardownSharedDark();
  }
  if (!sharedDarkMql) {
    cachedDarkMatchMediaFn = window.matchMedia;
    cachedDarkFallback = null;
    cachedDarkFallbackMM = null;
    sharedDarkMql = window.matchMedia("(prefers-color-scheme: dark)");
    const next = Boolean(sharedDarkMql?.matches);
    if (untrack(sharedDark) !== next) setSharedDark(next);
    sharedDarkMql?.addEventListener?.("change", onSharedDarkChange);
  }
  sharedDarkRefCount += 1;
  let released = false;
  return () => {
    if (released) return;
    released = true;
    sharedDarkRefCount = Math.max(0, sharedDarkRefCount - 1);
    if (sharedDarkRefCount === 0) {
      teardownSharedDark();
    }
  };
}

export function useSystemDark(enabled?: Accessor<boolean>): Accessor<boolean> {
  createEffect(
    () => (enabled ? enabled() : true),
    (active) => {
      if (!active || !isBrowser || !window.matchMedia) return;
      return acquireSharedDark();
    }
  );

  return () => {
    if (enabled && !enabled()) return false;
    const cur = sharedDark();
    if (
      isBrowser &&
      window.matchMedia &&
      (!sharedDarkMql || cachedDarkMatchMediaFn !== window.matchMedia)
    ) {
      return getStaleDarkFallback();
    }
    return cur;
  };
}

export function resolveThemeMode(theme?: ThemeConfig): ThemeAlgorithm | undefined {
  if (!theme) return undefined;
  if (theme.mode) return theme.mode;
  const alg = theme.algorithm;
  const list: unknown[] = isArray(alg) ? alg : alg ? [alg] : [];
  if (list.includes("dark")) return "dark";
  if (list.includes("default")) return "light";
  return undefined;
}

export function useResolvedDark(mode: Accessor<ThemeAlgorithm | undefined>): Accessor<boolean> {
  const systemDark = useSystemDark(() => {
    const m = mode();
    return m !== "light" && m !== "dark";
  });
  return () => {
    const m = mode();
    if (m === "dark") return true;
    if (m === "light") return false;
    return systemDark();
  };
}

export function useResolvedDarkFromTheme(
  theme: Accessor<ThemeConfig | undefined>
): Accessor<boolean> {
  return useResolvedDark(() => resolveThemeMode(theme()));
}
