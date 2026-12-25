import { createSignal, onSettled, type Accessor } from "solid-js";
import { isBrowser, type ThemeAlgorithm, type ThemeConfig } from "_utils/index";

function getSystemDark(): boolean {
  if (!isBrowser || !window.matchMedia) return false;
  return window.matchMedia("(prefers-color-scheme: dark)").matches;
}

let sharedDarkMql: MediaQueryList | null = null;
let sharedDarkRefCount = 0;
const sharedDarkListeners = new Set<(dark: boolean) => void>();

function onSharedDarkChange(e: MediaQueryListEvent) {
  for (const fn of sharedDarkListeners) fn(e.matches);
}

export function useSystemDark(): Accessor<boolean> {
  const [dark, setDark] = createSignal<boolean>(getSystemDark());

  onSettled(() => {
    if (!isBrowser || !window.matchMedia) return;
    if (!sharedDarkMql) {
      sharedDarkMql = window.matchMedia("(prefers-color-scheme: dark)");
    }
    setDark(sharedDarkMql.matches);
    if (sharedDarkRefCount === 0) {
      sharedDarkMql.addEventListener("change", onSharedDarkChange);
    }
    sharedDarkRefCount++;
    const listener = (val: boolean) => setDark(val);
    sharedDarkListeners.add(listener);
    return () => {
      sharedDarkListeners.delete(listener);
      sharedDarkRefCount = Math.max(0, sharedDarkRefCount - 1);
      if (sharedDarkRefCount === 0 && sharedDarkMql) {
        sharedDarkMql.removeEventListener("change", onSharedDarkChange);
      }
    };
  });

  return dark;
}

export function resolveThemeMode(theme?: ThemeConfig): ThemeAlgorithm | undefined {
  if (!theme) return undefined;
  if (theme.mode) return theme.mode;
  const list = Array.isArray(theme.algorithm)
    ? theme.algorithm
    : theme.algorithm
      ? [theme.algorithm]
      : [];
  if (list.includes("dark")) return "dark";
  if (list.includes("default")) return "light";
  return undefined;
}

export function useResolvedDark(mode: Accessor<ThemeAlgorithm | undefined>): Accessor<boolean> {
  const systemDark = useSystemDark();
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
