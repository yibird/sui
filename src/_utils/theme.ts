// Ant Design 5.x HSV 10-step palette algorithm + 13 preset colors
import { parseColorToRgb } from "./color";
import { createLruCache } from "./lruCache";

export type ThemeAlgorithm = "light" | "dark" | "system";
export type ThemeAlgorithmPreset = "default" | "dark" | "compact";
export type ThemeAlgorithmFn = (token: ThemeToken) => ThemeToken;

export interface ThemeToken {
  colorPrimary?: string;
  colorPrimaryHover?: string;
  colorPrimaryActive?: string;
  colorPrimaryBg?: string;
  colorPrimaryBorder?: string;
  colorPrimaryFg?: string;
  colorSuccess?: string;
  colorWarning?: string;
  colorError?: string;
  colorInfo?: string;
  colorBg?: string;
  colorBgContainer?: string;
  colorBgLayout?: string;
  colorBgSubtle?: string;
  colorBgElevated?: string;
  colorText?: string;
  colorTextSecondary?: string;
  colorTextMuted?: string;
  colorBorder?: string;
  borderRadius?: number;
  controlHeight?: number;
  fontSize?: number;
  fontFamily?: string;
  fontFamilyCode?: string;
  /** Ant Design v6 global motion toggle. Set false to disable structural animations & transitions. */
  motion?: boolean;
  /** Ant Design v6 frosted-glass backdrop blur radius (px) for modal/drawer/image preview masks. */
  maskBlur?: number;
  /** Optional wireframe rendering flag matching Antdv Next seed tokens. */
  wireframe?: boolean;
}

export interface ThemeConfig {
  mode?: ThemeAlgorithm;
  algorithm?:
    | ThemeAlgorithmPreset
    | ThemeAlgorithmFn
    | Array<ThemeAlgorithmPreset | ThemeAlgorithmFn>;
  token?: ThemeToken;
  components?: Record<string, Record<string, string | number | boolean | undefined>>;
}

function normalizeHex(hex: string): string | null {
  const clean = hex.trim().replace(/^#/, "");
  if (/^[0-9a-fA-F]{3}$/.test(clean)) {
    return (
      "#" +
      clean
        .split("")
        .map((c) => c + c)
        .join("")
    );
  }
  if (/^[0-9a-fA-F]{6}$/.test(clean)) {
    return "#" + clean.toLowerCase();
  }
  return null;
}

function hexToRgb(hex: string): [number, number, number] | null {
  const norm = normalizeHex(hex);
  if (!norm) return null;
  const n = parseInt(norm.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

const clampByte = (v: number) => Math.max(0, Math.min(255, Math.round(v)));

function rgbToHex(r: number, g: number, b: number): string {
  return (
    "#" +
    [clampByte(r), clampByte(g), clampByte(b)].map((v) => v.toString(16).padStart(2, "0")).join("")
  );
}

function rgbToHsv(r: number, g: number, b: number): { h: number; s: number; v: number } {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const d = max - min;
  let h = 0;
  const s = max === 0 ? 0 : d / max;
  const v = max;

  if (d !== 0) {
    switch (max) {
      case rn:
        h = (gn - bn) / d + (gn < bn ? 6 : 0);
        break;
      case gn:
        h = (bn - rn) / d + 2;
        break;
      default:
        h = (rn - gn) / d + 4;
        break;
    }
    h *= 60;
  }
  return { h, s, v };
}

function hsvToRgb(h: number, s: number, v: number): [number, number, number] {
  const hn = ((h % 360) + 360) % 360;
  const c = v * s;
  const x = c * (1 - Math.abs(((hn / 60) % 2) - 1));
  const m = v - c;
  let r = 0;
  let g = 0;
  let b = 0;
  if (hn < 60) [r, g, b] = [c, x, 0];
  else if (hn < 120) [r, g, b] = [x, c, 0];
  else if (hn < 180) [r, g, b] = [0, c, x];
  else if (hn < 240) [r, g, b] = [0, x, c];
  else if (hn < 300) [r, g, b] = [x, 0, c];
  else [r, g, b] = [c, 0, x];
  return [(r + m) * 255, (g + m) * 255, (b + m) * 255];
}

// Ant Design @ant-design/colors palette generation constants
const HUE_STEP = 2;
const SATURATION_STEP = 0.16;
const SATURATION_STEP_2 = 0.05;
const BRIGHTNESS_STEP_1 = 0.05;
const BRIGHTNESS_STEP_2 = 0.15;
const LIGHT_COLOR_COUNT = 5;
const DARK_COLOR_COUNT = 4;

const DARK_COLOR_MAP = [
  { index: 7, opacity: 0.15 },
  { index: 6, opacity: 0.25 },
  { index: 5, opacity: 0.3 },
  { index: 5, opacity: 0.45 },
  { index: 5, opacity: 0.65 },
  { index: 5, opacity: 0.85 },
  { index: 4, opacity: 0.9 },
  { index: 3, opacity: 0.95 },
  { index: 2, opacity: 0.97 },
  { index: 1, opacity: 0.98 },
];

function getHue(hsv: { h: number; s: number; v: number }, i: number, light: boolean): number {
  let hue: number;
  if (Math.round(hsv.h) >= 60 && Math.round(hsv.h) <= 240) {
    hue = light ? Math.round(hsv.h) - HUE_STEP * i : Math.round(hsv.h) + HUE_STEP * i;
  } else {
    hue = light ? Math.round(hsv.h) + HUE_STEP * i : Math.round(hsv.h) - HUE_STEP * i;
  }
  if (hue < 0) hue += 360;
  else if (hue >= 360) hue -= 360;
  return hue;
}

function getSaturation(
  hsv: { h: number; s: number; v: number },
  i: number,
  light: boolean
): number {
  if (hsv.h === 0 && hsv.s === 0) return hsv.s;
  let saturation = light
    ? hsv.s - SATURATION_STEP * i
    : i === DARK_COLOR_COUNT
      ? hsv.s + SATURATION_STEP
      : hsv.s + SATURATION_STEP_2 * i;
  if (saturation > 1) saturation = 1;
  if (light && i === LIGHT_COLOR_COUNT && saturation > 0.1) saturation = 0.1;
  if (saturation < 0.06) saturation = 0.06;
  return Number(saturation.toFixed(2));
}

function getValue(hsv: { h: number; s: number; v: number }, i: number, light: boolean): number {
  const val = light ? hsv.v + BRIGHTNESS_STEP_1 * i : hsv.v - BRIGHTNESS_STEP_2 * i;
  return Number(Math.max(0, Math.min(1, val)).toFixed(2));
}

function mixHex(hex1: string, hex2: string, amount: number): string {
  const rgb1 = hexToRgb(hex1) ?? [20, 20, 20];
  const rgb2 = hexToRgb(hex2) ?? [22, 119, 255];
  const p = Math.max(0, Math.min(1, amount));
  return rgbToHex(
    rgb1[0] + (rgb2[0] - rgb1[0]) * p,
    rgb1[1] + (rgb2[1] - rgb1[1]) * p,
    rgb1[2] + (rgb2[2] - rgb1[2]) * p
  );
}

/**
 * Generates Ant Design 5.x 10-step color palette (index 0..9 corresponds to color-1..color-10).
 * Primary base is index 5 (color-6).
 */
const paletteCache = createLruCache<string, string[]>(64);

export function generateAntdPalette(hex: string, isDark = false): string[] {
  const cacheKey = `${hex.trim().toLowerCase()}|${isDark ? 1 : 0}`;
  const cached = paletteCache.get(cacheKey);
  if (cached) return cached;

  const rgb = hexToRgb(hex);
  if (!rgb) return Array(10).fill(hex);
  const hsv = rgbToHsv(rgb[0], rgb[1], rgb[2]);
  const patterns: string[] = [];

  for (let i = LIGHT_COLOR_COUNT; i > 0; i--) {
    const [r, g, b] = hsvToRgb(
      getHue(hsv, i, true),
      getSaturation(hsv, i, true),
      getValue(hsv, i, true)
    );
    patterns.push(rgbToHex(r, g, b));
  }
  patterns.push(normalizeHex(hex) ?? hex);
  for (let i = 1; i <= DARK_COLOR_COUNT; i++) {
    const [r, g, b] = hsvToRgb(
      getHue(hsv, i, false),
      getSaturation(hsv, i, false),
      getValue(hsv, i, false)
    );
    patterns.push(rgbToHex(r, g, b));
  }

  const result = isDark
    ? DARK_COLOR_MAP.map(({ index, opacity }) => mixHex("#141414", patterns[index], opacity))
    : patterns;

  paletteCache.set(cacheKey, result);
  return result;
}

const toLinear = (v: number) => {
  const s = v / 255;
  return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
};

function relativeLuminance(r: number, g: number, b: number): number {
  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
}

export function computeContrastForeground(hex: string): string {
  const rgb = hexToRgb(hex);
  if (!rgb) return "#ffffff";
  const lum = relativeLuminance(rgb[0], rgb[1], rgb[2]);
  return lum > 0.56 ? "rgba(0, 0, 0, 0.88)" : "#ffffff";
}

const NAMED_LIGHT_COLOR_HEX: Record<string, string> = {
  white: "#ffffff",
  yellow: "#ffff00",
  cyan: "#00ffff",
  aqua: "#00ffff",
  lime: "#00ff00",
  gold: "#ffd700",
  ivory: "#fffff0",
  beige: "#f5f5dc",
  snow: "#fffafa",
  honeydew: "#f0fff0",
  mintcream: "#f5fffa",
  azure: "#f0ffff",
  aliceblue: "#f0f8ff",
  ghostwhite: "#f8f8ff",
  whitesmoke: "#f5f5f5",
  seashell: "#fff5ee",
  oldlace: "#fdf5e6",
  floralwhite: "#fffaf0",
  cornsilk: "#fff8dc",
  lemonchiffon: "#fffacd",
  lightyellow: "#ffffe0",
  lightcyan: "#e0ffff",
  palegreen: "#98fb98",
  lightgreen: "#90ee90",
  khaki: "#f0e68c",
  wheat: "#f5deb3",
  lavender: "#e6e6fa",
  mistyrose: "#ffe4e1",
  pink: "#ffc0cb",
  lightpink: "#ffb6c1",
  silver: "#c0c0c0",
  lightgray: "#d3d3d3",
  lightgrey: "#d3d3d3",
  gainsboro: "#dcdcdc",
};

function parseHueDegrees(val: number, unit?: string): number {
  switch (unit) {
    case "rad":
      return (val * 180) / Math.PI;
    case "grad":
      return val * 0.9;
    case "turn":
      return val * 360;
    default:
      return val;
  }
}

function hslToRgb(h: number, s: number, l: number): [number, number, number] {
  const hn = ((h % 360) + 360) % 360;
  const sn = Math.min(Math.max(s, 0), 1);
  const ln = Math.min(Math.max(l, 0), 1);
  const c = (1 - Math.abs(2 * ln - 1)) * sn;
  const x = c * (1 - Math.abs(((hn / 60) % 2) - 1));
  const m = ln - c / 2;
  let r = 0;
  let g = 0;
  let b = 0;
  if (hn < 60) [r, g, b] = [c, x, 0];
  else if (hn < 120) [r, g, b] = [x, c, 0];
  else if (hn < 180) [r, g, b] = [0, c, x];
  else if (hn < 240) [r, g, b] = [0, x, c];
  else if (hn < 300) [r, g, b] = [x, 0, c];
  else [r, g, b] = [c, 0, x];
  return [(r + m) * 255, (g + m) * 255, (b + m) * 255];
}

function parseRgbChannel(token: string): number {
  if (token.endsWith("%")) {
    return clampByte((parseFloat(token) / 100) * 255);
  }
  return clampByte(parseFloat(token));
}

/**
 * Computes readable foreground text color for overlay surfaces (Tooltip / Popover / Tag)
 * supporting named light CSS colors, hex, comma/space rgb/rgba, hsl/hsla, and hsb/hsba strings.
 */
export function computeOverlayForeground(color: string): string {
  const trimmed = color.trim();
  const lower = trimmed.toLowerCase();

  if (lower in NAMED_LIGHT_COLOR_HEX) {
    const rgb = hexToRgb(NAMED_LIGHT_COLOR_HEX[lower]);
    if (rgb) {
      return relativeLuminance(rgb[0], rgb[1], rgb[2]) > 0.45 ? "rgba(0, 0, 0, 0.88)" : "#ffffff";
    }
  }

  const hslMatch = lower.match(
    /^hsla?\(\s*([+-]?(?:\d+\.?\d*|\.\d+))(deg|rad|grad|turn)?(?:\s*,\s*|\s+)((?:\d+\.?\d*|\.\d+))%(?:\s*,\s*|\s+)((?:\d+\.?\d*|\.\d+))%(?:\s*(?:,|\/)\s*(?:\d+\.?\d*|\.\d+)%?)?\s*\)$/
  );
  if (hslMatch) {
    const hue = parseHueDegrees(parseFloat(hslMatch[1]), hslMatch[2]);
    const [r, g, b] = hslToRgb(hue, parseFloat(hslMatch[3]) / 100, parseFloat(hslMatch[4]) / 100);
    return relativeLuminance(r, g, b) > 0.45 ? "rgba(0, 0, 0, 0.88)" : "#ffffff";
  }

  const rgbSpaceMatch = lower.match(
    /^rgba?\(\s*((?:\d+\.?\d*|\.\d+)%?)\s+((?:\d+\.?\d*|\.\d+)%?)\s+((?:\d+\.?\d*|\.\d+)%?)(?:\s*\/\s*(?:\d+\.?\d*|\.\d+)%?)?\s*\)$/
  );
  if (rgbSpaceMatch) {
    const r = parseRgbChannel(rgbSpaceMatch[1]);
    const g = parseRgbChannel(rgbSpaceMatch[2]);
    const b = parseRgbChannel(rgbSpaceMatch[3]);
    return relativeLuminance(r, g, b) > 0.45 ? "rgba(0, 0, 0, 0.88)" : "#ffffff";
  }

  if (trimmed.startsWith("#") || /^(rgba?|hsba?)\(/i.test(trimmed)) {
    const rgb = parseColorToRgb(trimmed);
    const lum = relativeLuminance(rgb.r, rgb.g, rgb.b);
    return lum > 0.45 ? "rgba(0, 0, 0, 0.88)" : "#ffffff";
  }
  return computeContrastForeground(trimmed);
}

function calcLineHeight(size: number): string {
  return `${Number(((size + 8) / size).toFixed(10))}`;
}

export function generateThemeCssVars(
  token: ThemeToken | undefined,
  isDark: boolean
): Record<string, string> {
  if (!token) return {};
  const vars: Record<string, string> = {};

  if (token.colorPrimary) {
    const lightPal = generateAntdPalette(token.colorPrimary, false);
    const darkPal = generateAntdPalette(token.colorPrimary, true);
    const p = isDark ? darkPal : lightPal;
    const base = isDark ? darkPal[5] : token.colorPrimary;
    const fg = token.colorPrimaryFg ?? computeContrastForeground(base);
    vars["--s-primary"] = base;
    vars["--s-primary-light"] = lightPal[5];
    vars["--s-primary-dark"] = darkPal[5];
    vars["--s-primary-bg"] = token.colorPrimaryBg ?? p[0];
    vars["--s-primary-bg-hover"] = p[1];
    vars["--s-primary-border"] = token.colorPrimaryBorder ?? p[2];
    vars["--s-primary-border-hover"] = p[3];
    vars["--s-primary-hover"] = token.colorPrimaryHover ?? p[4];
    vars["--s-primary-active"] = token.colorPrimaryActive ?? p[6];
    vars["--s-primary-text"] = base;
    vars["--s-primary-text-hover"] = token.colorPrimaryHover ?? p[4];
    vars["--s-primary-text-active"] = token.colorPrimaryActive ?? p[6];
    vars["--s-primary-fg"] = fg;
    vars["--s-primary-subtle"] = token.colorPrimaryBg ?? p[0];
    vars["--s-ring"] = token.colorPrimaryBorder ?? p[2];

    vars["--s-primary-bg-light"] = lightPal[0];
    vars["--s-primary-bg-dark"] = darkPal[0];
    vars["--s-primary-bg-hover-light"] = lightPal[1];
    vars["--s-primary-bg-hover-dark"] = darkPal[1];
    vars["--s-primary-border-light"] = lightPal[2];
    vars["--s-primary-border-dark"] = darkPal[2];
    vars["--s-primary-border-hover-light"] = lightPal[3];
    vars["--s-primary-border-hover-dark"] = darkPal[3];
    vars["--s-primary-hover-light"] = lightPal[4];
    vars["--s-primary-hover-dark"] = darkPal[4];
    vars["--s-primary-active-light"] = lightPal[6];
    vars["--s-primary-active-dark"] = darkPal[6];
    vars["--s-primary-text-light"] = lightPal[5];
    vars["--s-primary-text-dark"] = darkPal[5];
    vars["--s-primary-fg-light"] = computeContrastForeground(lightPal[5]);
    vars["--s-primary-fg-dark"] = computeContrastForeground(darkPal[5]);
  }

  const applyStatus = (name: "success" | "warning" | "error" | "info", hex?: string) => {
    if (!hex) return;
    const lightPal = generateAntdPalette(hex, false);
    const darkPal = generateAntdPalette(hex, true);
    const p = isDark ? darkPal : lightPal;
    const base = isDark ? darkPal[5] : hex;
    const lightBase = lightPal[5];
    const darkBase = darkPal[5];
    vars[`--s-${name}`] = base;
    vars[`--s-${name}-light`] = lightBase;
    vars[`--s-${name}-dark`] = darkBase;
    vars[`--s-${name}-fg`] = base;
    vars[`--s-${name}-fg-light`] = lightBase;
    vars[`--s-${name}-fg-dark`] = darkBase;
    vars[`--s-${name}-bg`] = p[0];
    vars[`--s-${name}-bg-light`] = lightPal[0];
    vars[`--s-${name}-bg-dark`] = darkPal[0];
    vars[`--s-${name}-border`] = p[2];
    vars[`--s-${name}-border-light`] = lightPal[2];
    vars[`--s-${name}-border-dark`] = darkPal[2];
    if (name !== "info") {
      vars[`--s-${name}-bg-hover`] = p[1];
      vars[`--s-${name}-bg-hover-light`] = lightPal[1];
      vars[`--s-${name}-bg-hover-dark`] = darkPal[1];
      vars[`--s-${name}-hover`] = p[4];
      vars[`--s-${name}-hover-light`] = lightPal[4];
      vars[`--s-${name}-hover-dark`] = darkPal[4];
      vars[`--s-${name}-active`] = p[6];
      vars[`--s-${name}-active-light`] = lightPal[6];
      vars[`--s-${name}-active-dark`] = darkPal[6];
    }
  };

  applyStatus("success", token.colorSuccess);
  applyStatus("warning", token.colorWarning);
  applyStatus("error", token.colorError);
  applyStatus("info", token.colorInfo);

  if (token.colorBgContainer || token.colorBg) {
    const bg = token.colorBgContainer ?? token.colorBg!;
    vars["--s-color-bg-container"] = bg;
    vars["--s-bg"] = bg;
  }
  if (token.colorBgLayout) vars["--s-color-bg-layout"] = token.colorBgLayout;
  if (token.colorBgSubtle) vars["--s-bg-subtle"] = token.colorBgSubtle;
  if (token.colorBgElevated) {
    vars["--s-color-bg-elevated"] = token.colorBgElevated;
    vars["--s-bg-elevated"] = token.colorBgElevated;
  }
  if (token.colorText) {
    vars["--s-color-text"] = token.colorText;
    vars["--s-fg"] = token.colorText;
  }
  if (token.colorTextSecondary) {
    vars["--s-color-text-secondary"] = token.colorTextSecondary;
    vars["--s-fg-secondary"] = token.colorTextSecondary;
  }
  if (token.colorTextMuted) {
    vars["--s-color-text-tertiary"] = token.colorTextMuted;
    vars["--s-fg-muted"] = token.colorTextMuted;
  }
  if (token.colorBorder) {
    vars["--s-color-border"] = token.colorBorder;
    vars["--s-border"] = token.colorBorder;
  }

  if (token.borderRadius !== undefined) {
    vars["--s-radius"] = `${token.borderRadius}px`;
  }
  if (token.controlHeight !== undefined) {
    const h = token.controlHeight;
    vars["--s-control-height"] = `${h}px`;
    vars["--s-control-height-sm"] = `${Math.round(h * 0.75)}px`;
    vars["--s-control-height-lg"] = `${Math.round(h * 1.25)}px`;
  }
  if (token.fontSize !== undefined) {
    const fs = Math.max(1, token.fontSize);
    const fsSM = Math.max(1, fs - 2);
    const fsLG = fs + 2;
    vars["--s-font-size"] = `${fs}px`;
    vars["--s-font-size-sm"] = `${fsSM}px`;
    vars["--s-font-size-lg"] = `${fsLG}px`;
    vars["--s-line-height"] = calcLineHeight(fs);
    vars["--s-line-height-sm"] = calcLineHeight(fsSM);
    vars["--s-line-height-lg"] = calcLineHeight(fsLG);
  }
  if (token.fontFamily) {
    vars["--s-font-sans"] = token.fontFamily;
  }
  if (token.fontFamilyCode) {
    vars["--s-font-mono"] = token.fontFamilyCode;
  }
  if (token.maskBlur !== undefined) {
    vars["--s-mask-blur"] = `${Math.max(0, token.maskBlur)}px`;
  }

  return vars;
}

export interface AntdPresetColorToken {
  light: { text: string; bg: string; border: string; solid: string; hover: string; active: string };
  dark: { text: string; bg: string; border: string; solid: string; hover: string; active: string };
}

function buildPreset(hex: string): AntdPresetColorToken {
  const l = generateAntdPalette(hex, false);
  const d = generateAntdPalette(hex, true);
  return {
    light: { text: l[6], bg: l[0], border: l[2], solid: l[5], hover: l[4], active: l[6] },
    dark: { text: d[6], bg: d[0], border: d[2], solid: d[5], hover: d[4], active: d[6] },
  };
}

/** Exact Ant Design 5.x 13 preset color names */
export const ANTD_PRESET_COLOR_HEX = {
  blue: "#1677ff",
  purple: "#722ed1",
  cyan: "#13c2c2",
  green: "#52c41a",
  magenta: "#eb2f96",
  pink: "#eb2f96",
  red: "#f5222d",
  orange: "#fa8c16",
  yellow: "#fadb14",
  volcano: "#fa541c",
  geekblue: "#2f54eb",
  lime: "#a0d911",
  gold: "#faad14",
} as const;

export type AntdPresetColorKey = keyof typeof ANTD_PRESET_COLOR_HEX;

export const ANTD_PRESET_COLORS: Record<AntdPresetColorKey, AntdPresetColorToken> = {
  blue: buildPreset(ANTD_PRESET_COLOR_HEX.blue),
  purple: buildPreset(ANTD_PRESET_COLOR_HEX.purple),
  cyan: buildPreset(ANTD_PRESET_COLOR_HEX.cyan),
  green: buildPreset(ANTD_PRESET_COLOR_HEX.green),
  magenta: buildPreset(ANTD_PRESET_COLOR_HEX.magenta),
  pink: buildPreset(ANTD_PRESET_COLOR_HEX.pink),
  red: buildPreset(ANTD_PRESET_COLOR_HEX.red),
  orange: buildPreset(ANTD_PRESET_COLOR_HEX.orange),
  yellow: buildPreset(ANTD_PRESET_COLOR_HEX.yellow),
  volcano: buildPreset(ANTD_PRESET_COLOR_HEX.volcano),
  geekblue: buildPreset(ANTD_PRESET_COLOR_HEX.geekblue),
  lime: buildPreset(ANTD_PRESET_COLOR_HEX.lime),
  gold: buildPreset(ANTD_PRESET_COLOR_HEX.gold),
};

export const THEME_PRESETS = [
  {
    name: "blue",
    label: { zh: "拂晓蓝", en: "Daybreak Blue" },
    color: "#1677ff",
    darkColor: "#1668dc",
  },
  { name: "cyan", label: { zh: "明青", en: "Cyan" }, color: "#13c2c2", darkColor: "#13a8a8" },
  {
    name: "green",
    label: { zh: "极光绿", en: "Polar Green" },
    color: "#52c41a",
    darkColor: "#49aa19",
  },
  {
    name: "purple",
    label: { zh: "酱紫", en: "Golden Purple" },
    color: "#722ed1",
    darkColor: "#642ab5",
  },
  { name: "magenta", label: { zh: "洋红", en: "Magenta" }, color: "#eb2f96", darkColor: "#cb2b83" },
  {
    name: "orange",
    label: { zh: "日暮橙", en: "Sunset Orange" },
    color: "#fa8c16",
    darkColor: "#d87a16",
  },
  { name: "red", label: { zh: "薄暮红", en: "Dust Red" }, color: "#f5222d", darkColor: "#d32029" },
] as const;
