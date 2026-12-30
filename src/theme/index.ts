import { createMemo, type Accessor } from "solid-js";
import { ANTD_PRESET_COLOR_HEX, type ThemeConfig, type ThemeToken } from "_utils/theme";
import { useConfig } from "_hooks/useConfig";
import { useResolvedDarkFromTheme } from "_hooks/useTheme";
import type { GlobalToken, MappingAlgorithm, ThemeSeedToken } from "./types";

/** Default seed tokens matching antdv-next@1.8.7 `src/theme/themes/seed.ts`. */
export const defaultSeed: ThemeSeedToken = {
  ...ANTD_PRESET_COLOR_HEX,
  blue: "#1677FF",
  purple: "#722ED1",
  cyan: "#13C2C2",
  green: "#52C41A",
  magenta: "#EB2F96",
  pink: "#EB2F96",
  red: "#F5222D",
  orange: "#FA8C16",
  yellow: "#FADB14",
  volcano: "#FA541C",
  geekblue: "#2F54EB",
  gold: "#FAAD14",
  lime: "#A0D911",
  colorPrimary: "#1677ff",
  colorSuccess: "#52c41a",
  colorWarning: "#faad14",
  colorError: "#ff4d4f",
  colorInfo: "#1677ff",
  colorLink: "",
  colorTextBase: "",
  colorBgBase: "",
  fontFamily:
    '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, "Noto Sans", sans-serif, "Apple Color Emoji", "Segoe UI Emoji", "Segoe UI Symbol", "Noto Color Emoji"',
  fontFamilyCode: '"SFMono-Regular", Consolas, "Liberation Mono", Menlo, Courier, monospace',
  fontSize: 14,
  lineWidth: 1,
  lineType: "solid",
  motionUnit: 0.1,
  motionBase: 0,
  motionEaseOutCirc: "cubic-bezier(0.08, 0.82, 0.17, 1)",
  motionEaseInOutCirc: "cubic-bezier(0.78, 0.14, 0.15, 0.86)",
  motionEaseOut: "cubic-bezier(0.215, 0.61, 0.355, 1)",
  motionEaseInOut: "cubic-bezier(0.645, 0.045, 0.355, 1)",
  motionEaseOutBack: "cubic-bezier(0.12, 0.4, 0.29, 1.46)",
  motionEaseInBack: "cubic-bezier(0.71, -0.46, 0.88, 0.6)",
  motionEaseInQuint: "cubic-bezier(0.755, 0.05, 0.855, 0.06)",
  motionEaseOutQuint: "cubic-bezier(0.23, 1, 0.32, 1)",
  borderRadius: 6,
  sizeUnit: 4,
  sizeStep: 4,
  sizePopupArrow: 16,
  controlHeight: 32,
  zIndexBase: 0,
  zIndexPopupBase: 1000,
  opacityImage: 1,
  wireframe: false,
  focusOutline: true,
  motion: true,
  maskBlur: 4,
};

const SCREEN_TOKENS = {
  screenXS: 480,
  screenXSMax: 575,
  screenSM: 576,
  screenSMMin: 576,
  screenSMMax: 767,
  screenMD: 768,
  screenMDMin: 768,
  screenMDMax: 991,
  screenLG: 992,
  screenLGMin: 992,
  screenLGMax: 1199,
  screenXL: 1200,
  screenXLMin: 1200,
  screenXLMax: 1599,
  screenXXL: 1600,
  screenXXLMin: 1600,
  screenXXLMax: 1919,
  screenXXXL: 1920,
  screenXXXLMin: 1920,
};

function buildBaseGlobalToken(overrides?: ThemeToken, dark = false, compact = false): GlobalToken {
  const controlHeight = overrides?.controlHeight ?? (compact ? 28 : defaultSeed.controlHeight);
  return {
    ...defaultSeed,
    ...SCREEN_TOKENS,
    sizeStep: compact ? 2 : defaultSeed.sizeStep,
    colorBgContainer: dark ? "#141414" : "#ffffff",
    colorBgElevated: dark ? "#1f1f1f" : "#ffffff",
    colorBgLayout: dark ? "#000000" : "#f5f5f5",
    colorText: dark ? "rgba(255, 255, 255, 0.85)" : "rgba(0, 0, 0, 0.88)",
    colorTextSecondary: dark ? "rgba(255, 255, 255, 0.65)" : "rgba(0, 0, 0, 0.65)",
    colorBorder: dark ? "#424242" : "#d9d9d9",
    ...overrides,
    fontSize: overrides?.fontSize ?? (compact ? 12 : defaultSeed.fontSize),
    controlHeight,
    controlHeightSM: Math.round(controlHeight * 0.75),
    controlHeightLG: Math.round(controlHeight * 1.25),
    motion: overrides?.motion ?? defaultSeed.motion,
    maskBlur: overrides?.maskBlur ?? defaultSeed.maskBlur,
  };
}

/** Light algorithm preset matching `theme.defaultAlgorithm` in antdv-next. */
export const defaultAlgorithm = "default" as const;
/** Dark algorithm preset matching `theme.darkAlgorithm` in antdv-next. */
export const darkAlgorithm = "dark" as const;
/** Compact algorithm preset matching `theme.compactAlgorithm` in antdv-next. */
export const compactAlgorithm = "compact" as const;

export function getDesignToken(config?: ThemeConfig): GlobalToken {
  const algos = config?.algorithm
    ? Array.isArray(config.algorithm)
      ? config.algorithm
      : [config.algorithm]
    : [];
  const isDark = config?.mode === "dark" || algos.includes("dark");
  const isCompact = algos.includes("compact");
  let token = buildBaseGlobalToken(config?.token, isDark, isCompact);
  for (const algo of algos) {
    if (typeof algo === "function") {
      token = { ...token, ...(algo as (t: ThemeToken) => ThemeToken)(token) };
    }
  }
  return token;
}

/** Get current reactive Design Token from ConfigProvider context. */
export function useToken(): {
  theme: Accessor<ThemeConfig | undefined>;
  token: Accessor<GlobalToken>;
} {
  const config = useConfig();
  const isDark = useResolvedDarkFromTheme(() => config().theme);
  const token = createMemo<GlobalToken>(() => {
    const t = config().theme;
    const algos = t?.algorithm ? (Array.isArray(t.algorithm) ? t.algorithm : [t.algorithm]) : [];
    const isCompact = algos.includes("compact");
    let resolved = buildBaseGlobalToken(t?.token, isDark(), isCompact);
    for (const algo of algos) {
      if (typeof algo === "function") {
        resolved = { ...resolved, ...(algo as (tk: ThemeToken) => ThemeToken)(resolved) };
      }
    }
    return resolved;
  });
  return {
    theme: () => config().theme,
    token,
  };
}

export const theme = {
  defaultSeed,
  useToken,
  defaultAlgorithm,
  darkAlgorithm,
  compactAlgorithm,
  getDesignToken,
  defaultConfig: {
    token: defaultSeed,
    override: {
      override: defaultSeed,
    },
    hashed: false,
  },
};

export type { GlobalToken, MappingAlgorithm, ThemeSeedToken, ThemeConfig, ThemeToken };
export default theme;
