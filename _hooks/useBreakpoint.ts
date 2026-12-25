import { createSignal, onSettled, type Accessor } from "solid-js";
import { isBrowser } from "_utils/dom";

export type Breakpoint = "xs" | "sm" | "md" | "lg" | "xl" | "xxl";
export type ScreenMap = Partial<Record<Breakpoint, boolean>>;

export const BREAKPOINT_QUERIES: Record<Breakpoint, string> = {
  xs: "(max-width: 575px)",
  sm: "(min-width: 576px)",
  md: "(min-width: 768px)",
  lg: "(min-width: 992px)",
  xl: "(min-width: 1200px)",
  xxl: "(min-width: 1600px)",
};

export const RESPONSIVE_ARRAY: Breakpoint[] = ["xxl", "xl", "lg", "md", "sm", "xs"];

export function getInitialScreens(): ScreenMap {
  if (!isBrowser || !window.matchMedia) return { lg: true, md: true, sm: true };
  const map: ScreenMap = {};
  for (const key of Object.keys(BREAKPOINT_QUERIES) as Breakpoint[]) {
    map[key] = window.matchMedia(BREAKPOINT_QUERIES[key]).matches;
  }
  return map;
}

export function useBreakpoint(): Accessor<ScreenMap> {
  const [screens, setScreens] = createSignal<ScreenMap>(getInitialScreens());

  onSettled(() => {
    if (!isBrowser || !window.matchMedia) return;
    const entries: Array<{ mql: MediaQueryList; handler: (e: MediaQueryListEvent) => void }> = [];

    for (const bp of Object.keys(BREAKPOINT_QUERIES) as Breakpoint[]) {
      const mql = window.matchMedia(BREAKPOINT_QUERIES[bp]);
      const handler = (e: MediaQueryListEvent) => {
        setScreens((prev) => ({ ...prev, [bp]: e.matches }));
      };
      mql.addEventListener("change", handler);
      entries.push({ mql, handler });
    }

    return () => {
      for (const { mql, handler } of entries) {
        mql.removeEventListener("change", handler);
      }
    };
  });

  return screens;
}
