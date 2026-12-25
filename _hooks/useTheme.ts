import { createSignal, onSettled, type Accessor } from "solid-js";
import { isBrowser, type ThemeAlgorithm } from "_utils/index";

function getSystemDark(): boolean {
  if (!isBrowser || !window.matchMedia) return false;
  return window.matchMedia("(prefers-color-scheme: dark)").matches;
}

export function useSystemDark(): Accessor<boolean> {
  const [dark, setDark] = createSignal<boolean>(getSystemDark());

  onSettled(() => {
    if (!isBrowser || !window.matchMedia) return;
    const mql = window.matchMedia("(prefers-color-scheme: dark)");
    const handler = (e: MediaQueryListEvent) => setDark(e.matches);
    mql.addEventListener("change", handler);
    return () => mql.removeEventListener("change", handler);
  });

  return dark;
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
