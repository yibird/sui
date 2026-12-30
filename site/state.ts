import { createSignal } from "solid-js";
import {
  enUS,
  zhCN,
  type Locale,
  type SizeType,
  type ThemeAlgorithm,
  type ThemeAlgorithmPreset,
} from "@s-design/sui";
import { isBrowser, THEME_PRESETS } from "./utils";

export type SiteLang = "zh" | "en";
export type SiteRoute =
  | { kind: "home" }
  | { kind: "docs"; section: string }
  | { kind: "themes" }
  | { kind: "component"; name: string };

function readStorage(key: string): string | null {
  if (!isBrowser) return null;
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeStorage(key: string, val: string): void {
  if (!isBrowser) return;
  try {
    localStorage.setItem(key, val);
  } catch {
    // ignore storage errors
  }
}

export function parseHash(hash: string): SiteRoute {
  const clean = hash.replace(/^#\/?/, "").trim();
  if (!clean || clean === "/") return { kind: "home" };
  if (clean === "themes") return { kind: "themes" };
  if (clean.startsWith("docs/")) {
    const sec = clean.slice(5);
    return { kind: "docs", section: !sec || sec === "introduction" ? "installation" : sec };
  }
  if (clean === "docs") return { kind: "docs", section: "installation" };
  if (clean.startsWith("components/")) return { kind: "component", name: clean.slice(11) };
  return { kind: "home" };
}

export function routeToHash(route: SiteRoute): string {
  switch (route.kind) {
    case "home":
      return "#/";
    case "themes":
      return "#/themes";
    case "docs":
      return `#/docs/${route.section}`;
    case "component":
      return `#/components/${route.name}`;
  }
}

const storedLang = readStorage("sui-lang");
export const [lang, setLangSignal] = createSignal<SiteLang>(storedLang === "en" ? "en" : "zh");
export const setLang = (next: SiteLang) => {
  setLangSignal(next);
  writeStorage("sui-lang", next);
  if (isBrowser) document.documentElement.lang = next === "zh" ? "zh-CN" : "en";
};
export const currentLocale = (): Locale => (lang() === "zh" ? zhCN : enUS);
export const t = (zh: string, en: string) => (lang() === "zh" ? zh : en);

const storedMode = readStorage("sui-theme-mode");
const initialMode: ThemeAlgorithm =
  storedMode === "light" || storedMode === "dark" || storedMode === "system" ? storedMode : "light";
export const [themeMode, setThemeModeSignal] = createSignal<ThemeAlgorithm>(initialMode);
export const setThemeMode = (next: ThemeAlgorithm) => {
  setThemeModeSignal(next);
  writeStorage("sui-theme-mode", next);
};

// Default Ant Design 5.x Daybreak Blue (#1677ff) & 6px borderRadius
const storedPreset = readStorage("sui-theme-preset") ?? "blue";
export const [themePreset, setThemePresetSignal] = createSignal<string>(
  THEME_PRESETS.some((p) => p.name === storedPreset) ? storedPreset : "blue"
);
export const [customPrimary, setCustomPrimary] = createSignal<string | undefined>(undefined);
export const setThemePreset = (name: string) => {
  setThemePresetSignal(name);
  setCustomPrimary(undefined);
  writeStorage("sui-theme-preset", name);
};

export const activePrimaryColor = (): string | undefined => {
  const custom = customPrimary();
  if (custom) return custom;
  const preset = THEME_PRESETS.find((p) => p.name === themePreset());
  if (!preset || preset.name === "blue") return undefined;
  return preset.color;
};

export const [compactMode, setCompactMode] = createSignal<boolean>(false);
export const [motionEnabled, setMotionEnabled] = createSignal<boolean>(true);
export const [maskBlur, setMaskBlur] = createSignal<number>(4);
export const [borderRadius, setBorderRadius] = createSignal<number>(6);
export const [componentSize, setComponentSize] = createSignal<SizeType>("middle");

export const activeAlgorithms = (): ThemeAlgorithmPreset[] => {
  const list: ThemeAlgorithmPreset[] = [];
  if (themeMode() === "dark") list.push("dark");
  else if (themeMode() === "light") list.push("default");
  if (compactMode()) list.push("compact");
  return list;
};

export const [route, setRouteSignal] = createSignal<SiteRoute>(
  isBrowser ? parseHash(window.location.hash) : { kind: "home" }
);

let pendingAnchor: string | undefined;

export const scrollToPendingAnchorOrTop = () => {
  if (!isBrowser) return;
  const anchor = pendingAnchor;
  pendingAnchor = undefined;
  requestAnimationFrame(() => {
    if (anchor) {
      const el = document.getElementById(anchor);
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "start" });
        return;
      }
    }
    window.scrollTo({ top: 0, behavior: "auto" });
  });
};

export const navigate = (next: SiteRoute, anchorId?: string) => {
  pendingAnchor = anchorId;
  setRouteSignal(next);
  if (isBrowser) {
    const nextHash = routeToHash(next);
    if (window.location.hash !== nextHash) {
      window.location.hash = nextHash;
    } else {
      scrollToPendingAnchorOrTop();
    }
  }
};

export const [searchOpen, setSearchOpen] = createSignal(false);
export const [mobileNavOpen, setMobileNavOpen] = createSignal(false);
