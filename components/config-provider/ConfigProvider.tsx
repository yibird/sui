import { createEffect, createMemo, untrack, useContext, type ParentProps } from "solid-js";
import type { JSX } from "@solidjs/web";
import {
  cx,
  ensureRuntimePrefixStyles,
  generateThemeCssVars,
  isBrowser,
  mergeStyle,
  type ThemeAlgorithm,
  type ThemeConfig,
} from "_utils/index";
import type { Locale } from "../locale/types";
import {
  ConfigContext,
  createGetPrefixCls,
  defaultPrefixCls,
  type ComponentConfigMap,
  type ConfigContextValue,
  type DirectionType,
  type SizeType,
  type VariantType,
  type WaveConfig,
} from "./context";
import { useResolvedDark } from "_hooks/useTheme";
import "../style/index.less";

export interface GlobalConfigOptions {
  prefixCls?: string;
  theme?: ThemeConfig;
  locale?: Locale;
}

export interface ConfigProviderProps extends ParentProps, ComponentConfigMap {
  prefixCls?: string;
  componentSize?: SizeType;
  componentDisabled?: boolean;
  variant?: VariantType;
  wave?: WaveConfig;
  direction?: DirectionType;
  locale?: Locale;
  theme?: ThemeConfig;
  getPopupContainer?: (triggerNode?: HTMLElement) => HTMLElement;
  /** When true, syncs data-theme, data-compact, dir, and CSS variables onto document.documentElement */
  global?: boolean;
  class?: string;
  style?: JSX.CSSProperties | string;
}

const globalConfigState: GlobalConfigOptions = {};

function mergeComponentConfigs(
  parent: ComponentConfigMap,
  props: ConfigProviderProps
): ComponentConfigMap {
  const keys: (keyof ComponentConfigMap)[] = [
    "avatar",
    "button",
    "card",
    "empty",
    "divider",
    "floatButton",
    "flex",
    "grid",
    "layout",
    "space",
    "splitter",
    "breadcrumb",
    "steps",
    "badge",
    "collapse",
    "descriptions",
    "segmented",
    "tag",
    "alert",
    "drawer",
    "message",
    "spin",
    "watermark",
    "tooltip",
    "popover",
    "typography",
    "skeleton",
    "image",
    "tour",
    "masonry",
    "anchor",
    "menu",
    "dropdown",
    "pagination",
    "form",
    "input",
    "inputNumber",
    "checkbox",
    "radio",
    "switch",
    "slider",
    "rate",
    "mentions",
    "select",
    "autoComplete",
    "tree",
    "treeSelect",
    "cascader",
    "timePicker",
    "datePicker",
    "calendar",
    "colorPicker",
    "transfer",
    "upload",
    "table",
    "tabs",
    "carousel",
    "timeline",
    "listy",
    "qrCode",
    "statistic",
    "borderBeam",
    "modal",
    "notification",
    "popconfirm",
    "progress",
    "result",
    "affix",
    "app",
  ];
  const merged: ComponentConfigMap = { ...parent };
  for (const key of keys) {
    const pCfg = parent[key];
    const cCfg = props[key];
    if (pCfg && cCfg) {
      merged[key] = {
        ...pCfg,
        ...cCfg,
        class: cx(pCfg.class, cCfg.class) || undefined,
        style: mergeStyle(pCfg.style, cCfg.style),
        classes: { ...pCfg.classes, ...cCfg.classes },
        styles: { ...pCfg.styles, ...cCfg.styles },
      } as never;
    } else if (cCfg) {
      merged[key] = cCfg as never;
    }
  }
  return merged;
}

function resolveAlgorithms(theme: ThemeConfig | undefined): {
  mode: ThemeAlgorithm | undefined;
  isCompact: boolean;
} {
  if (!theme) return { mode: undefined, isCompact: false };
  const list = Array.isArray(theme.algorithm)
    ? theme.algorithm
    : theme.algorithm
      ? [theme.algorithm]
      : [];
  const isCompact = list.includes("compact");
  let mode = theme.mode;
  if (!mode) {
    if (list.includes("dark")) mode = "dark";
    else if (list.includes("default")) mode = "light";
  }
  return { mode, isCompact };
}

function ConfigProviderInner(props: ConfigProviderProps) {
  const parent = useContext(ConfigContext);

  const mergedTheme = createMemo<ThemeConfig | undefined>(() => {
    const p = parent().theme;
    const c = props.theme;
    if (!p && !c) return undefined;
    return {
      mode: c?.mode ?? p?.mode,
      algorithm: c?.algorithm ?? p?.algorithm,
      token: { ...p?.token, ...c?.token },
    };
  });

  const algos = createMemo(() => resolveAlgorithms(mergedTheme()));
  const isDark = useResolvedDark(() => algos().mode);

  const config = createMemo<ConfigContextValue>(() => {
    const p = parent();
    const prefixCls = props.prefixCls ?? p.prefixCls ?? defaultPrefixCls;
    return {
      prefixCls,
      getPrefixCls: createGetPrefixCls(prefixCls),
      componentSize: props.componentSize ?? p.componentSize,
      componentDisabled: props.componentDisabled ?? p.componentDisabled,
      variant: props.variant ?? p.variant,
      wave: props.wave ? { ...p.wave, ...props.wave } : p.wave,
      direction: props.direction ?? p.direction,
      locale: props.locale ?? p.locale,
      theme: mergedTheme(),
      getPopupContainer: props.getPopupContainer ?? p.getPopupContainer,
      components: mergeComponentConfigs(p.components, props),
    };
  });

  const cssVars = createMemo(() => generateThemeCssVars(mergedTheme()?.token, isDark()));
  const motionAttr = createMemo(() => (mergedTheme()?.token?.motion === false ? "off" : undefined));

  createEffect(
    () => config().prefixCls,
    (prefix) => {
      ensureRuntimePrefixStyles(prefix, defaultPrefixCls);
    }
  );
  const explicitThemeAttr = createMemo(() => {
    const mode = algos().mode;
    if (mode === "light" || mode === "dark") return mode;
    return undefined;
  });
  const compactAttr = createMemo(() => (algos().isCompact ? "true" : undefined));

  // Apply to documentElement when global={true}
  createEffect(
    () => ({
      global: Boolean(props.global),
      mode: algos().mode,
      compact: algos().isCompact,
      motion: motionAttr(),
      vars: cssVars(),
      direction: props.direction,
    }),
    ({ global, mode, compact, motion, vars, direction }) => {
      if (!isBrowser || !global) return;
      const root = document.documentElement;
      const prevTheme = root.getAttribute("data-theme");
      const prevCompact = root.getAttribute("data-compact");
      const prevMotion = root.getAttribute("data-motion");
      const prevDir = root.getAttribute("dir");
      const appliedKeys: string[] = [];

      if (mode === "light" || mode === "dark") {
        root.setAttribute("data-theme", mode);
      } else {
        root.removeAttribute("data-theme");
      }

      if (compact) {
        root.setAttribute("data-compact", "true");
      } else {
        root.removeAttribute("data-compact");
      }

      if (motion === "off") {
        root.setAttribute("data-motion", "off");
      } else {
        root.removeAttribute("data-motion");
      }

      if (direction) {
        root.setAttribute("dir", direction);
      }

      for (const [k, v] of Object.entries(vars)) {
        root.style.setProperty(k, v);
        appliedKeys.push(k);
      }

      return () => {
        for (const k of appliedKeys) {
          root.style.removeProperty(k);
        }
        if (prevTheme !== null) root.setAttribute("data-theme", prevTheme);
        else root.removeAttribute("data-theme");
        if (prevCompact !== null) root.setAttribute("data-compact", prevCompact);
        else root.removeAttribute("data-compact");
        if (prevMotion !== null) root.setAttribute("data-motion", prevMotion);
        else root.removeAttribute("data-motion");
        if (prevDir !== null) root.setAttribute("dir", prevDir);
        else root.removeAttribute("dir");
      };
    }
  );

  const shouldWrap = createMemo(
    () =>
      !props.global &&
      Boolean(
        props.class ||
        props.style ||
        props.direction ||
        explicitThemeAttr() ||
        compactAttr() ||
        motionAttr() ||
        Object.keys(cssVars()).length > 0
      )
  );

  const wrapperStyle = createMemo(() => mergeStyle(cssVars() as JSX.CSSProperties, props.style));

  if (isBrowser) {
    const initialPrefix = untrack(() => props.prefixCls ?? parent().prefixCls ?? defaultPrefixCls);
    if (initialPrefix && initialPrefix !== defaultPrefixCls) {
      ensureRuntimePrefixStyles(initialPrefix, defaultPrefixCls);
    }
  }

  return (
    <ConfigContext value={config}>
      {shouldWrap() ? (
        <div
          class={cx(`${config().prefixCls}-config-provider`, props.class)}
          style={wrapperStyle()}
          data-theme={explicitThemeAttr()}
          data-compact={compactAttr()}
          data-motion={motionAttr()}
          dir={props.direction}
        >
          {props.children}
        </div>
      ) : (
        props.children
      )}
    </ConfigContext>
  );
}

export const ConfigProvider = Object.assign(ConfigProviderInner, {
  config(options: GlobalConfigOptions) {
    Object.assign(globalConfigState, options);
  },
  getGlobalConfig(): GlobalConfigOptions {
    return globalConfigState;
  },
});

export default ConfigProvider;
