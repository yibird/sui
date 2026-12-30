import { createEffect, createMemo, createSignal, onSettled, untrack, useContext } from "solid-js";
import type { JSX } from "@solidjs/web";
import {
  cx,
  ensureRuntimePrefixStyles,
  generateThemeCssVars,
  isBrowser,
  isFunc,
  mergeSemanticObjects,
  mergeStyle,
  registerRuntimeCspNonce,
  type ComponentStyleConfig,
  type ThemeAlgorithm,
  type ThemeConfig,
} from "_utils/index";
import { useConfig } from "_hooks/useConfig";
import { useResolvedDark } from "_hooks/useTheme";
import { ConfigContext, createGetPrefixCls, defaultPrefixCls } from "./context";
import type {
  ComponentConfigMap,
  ConfigContextValue,
  ConfigProviderProps,
  DirectionType,
  GlobalConfigOptions,
} from "./types";
import "../style/index.less";

const globalConfigState: GlobalConfigOptions = {};
const [globalConfigTick, setGlobalConfigTick] = createSignal(0);

export function getReactiveGlobalConfig(): GlobalConfigOptions & { direction?: DirectionType } {
  globalConfigTick();
  return globalConfigState as GlobalConfigOptions & { direction?: DirectionType };
}

const COMPONENT_CONFIG_KEYS: Array<keyof ComponentConfigMap> = [
  "avatar",
  "button",
  "card",
  "cardMeta",
  "empty",
  "divider",
  "floatButton",
  "floatButtonGroup",
  "flex",
  "grid",
  "layout",
  "space",
  "splitter",
  "breadcrumb",
  "steps",
  "badge",
  "ribbon",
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
  "popconfirm",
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
  "textArea",
  "inputSearch",
  "inputPassword",
  "otp",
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
  "rangePicker",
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
  "qrcode",
  "statistic",
  "borderBeam",
  "modal",
  "notification",
  "progress",
  "result",
  "affix",
  "app",
];

function mergeResolvableSemantic(parentVal: unknown, childVal: unknown): unknown {
  if (!parentVal) return childVal;
  if (!childVal) return parentVal;
  if (isFunc(parentVal) || isFunc(childVal)) {
    return (info: { props: Record<string, any> }) => {
      const pRes = isFunc(parentVal) ? parentVal(info) : parentVal;
      const cRes = isFunc(childVal) ? childVal(info) : childVal;
      return mergeSemanticObjects(
        pRes as Record<string, any> | undefined,
        cRes as Record<string, any> | undefined
      );
    };
  }
  return mergeSemanticObjects(parentVal as Record<string, any>, childVal as Record<string, any>);
}

function mergeComponentConfigs(
  parent: ComponentConfigMap,
  props: ConfigProviderProps
): ComponentConfigMap {
  let merged: Record<string, unknown> | null = null;
  const propsRec = props as Record<string, unknown>;
  const parentRec = parent as Record<string, unknown>;

  for (let i = 0; i < COMPONENT_CONFIG_KEYS.length; i++) {
    const key = COMPONENT_CONFIG_KEYS[i];
    const cCfg = propsRec[key] as (ComponentStyleConfig & Record<string, unknown>) | undefined;
    if (!cCfg) continue;
    if (!merged) merged = { ...parent };
    const pCfg = parentRec[key] as (ComponentStyleConfig & Record<string, unknown>) | undefined;
    if (pCfg) {
      merged[key] = {
        ...pCfg,
        ...cCfg,
        class: cx(pCfg.class, cCfg.class) || undefined,
        style: mergeStyle(pCfg.style, cCfg.style),
        classes: mergeResolvableSemantic(pCfg.classes, cCfg.classes),
        styles: mergeResolvableSemantic(pCfg.styles, cCfg.styles),
      };
    } else {
      merged[key] = cCfg;
    }
  }
  if (!merged) return parent;
  // Keep `qrcode` (antdv-next) and `qrCode` (sui) aliases synced
  if (merged.qrcode && !merged.qrCode) merged.qrCode = merged.qrcode;
  if (merged.qrCode && !merged.qrcode) merged.qrcode = merged.qrCode;
  return merged as ComponentConfigMap;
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

  const cssVars = createMemo(() => generateThemeCssVars(mergedTheme()?.token, isDark()));
  const motionAttr = createMemo(() => (mergedTheme()?.token?.motion === false ? "off" : undefined));
  const explicitThemeAttr = createMemo(() => {
    const mode = algos().mode;
    if (mode === "light" || mode === "dark") return mode;
    return undefined;
  });
  const compactAttr = createMemo<"true" | "false" | undefined>(() => {
    if (algos().isCompact) return "true";
    const parentIsCompact =
      parent().portalAttrs?.["data-compact"] === "true" ||
      resolveAlgorithms(parent().theme).isCompact;
    if (parentIsCompact || props.theme?.algorithm !== undefined) {
      return "false";
    }
    return undefined;
  });
  const hasCssVars = createMemo(() => {
    const vars = cssVars();
    for (const _ in vars) return true;
    return false;
  });

  const portalAttrs = createMemo<ConfigContextValue["portalAttrs"]>(() => {
    if (props.global) return undefined;
    const pAttrs = parent().portalAttrs;
    const themeAttr = explicitThemeAttr() ?? pAttrs?.["data-theme"];
    const compact = compactAttr() ?? (pAttrs?.["data-compact"] as "true" | "false" | undefined);
    const motion = motionAttr() ?? pAttrs?.["data-motion"];
    const dir = props.direction ?? pAttrs?.dir;
    if (!themeAttr && !compact && !motion && !dir) return undefined;
    const next: Omit<NonNullable<ConfigContextValue["portalAttrs"]>, "data-compact"> & {
      "data-compact"?: "true" | "false";
    } = {};
    if (themeAttr) next["data-theme"] = themeAttr;
    if (compact) next["data-compact"] = compact;
    if (motion) next["data-motion"] = motion;
    if (dir) next.dir = dir;
    return next as ConfigContextValue["portalAttrs"];
  });

  const portalStyle = createMemo<JSX.CSSProperties | undefined>(() => {
    if (props.global) return undefined;
    const vars = cssVars() as JSX.CSSProperties;
    const pStyle = parent().portalStyle;
    if (!hasCssVars()) return pStyle;
    return pStyle ? { ...pStyle, ...vars } : vars;
  });

  const config = createMemo<ConfigContextValue>(() => {
    const p = parent();
    const prefixCls = props.prefixCls ?? p.prefixCls ?? defaultPrefixCls;
    return {
      prefixCls,
      iconPrefixCls: props.iconPrefixCls ?? p.iconPrefixCls,
      getPrefixCls: createGetPrefixCls(prefixCls),
      componentSize: props.componentSize ?? p.componentSize,
      componentDisabled: props.componentDisabled ?? p.componentDisabled,
      variant: props.variant ?? p.variant,
      wave: props.wave ? { ...p.wave, ...props.wave } : p.wave,
      direction: props.direction ?? p.direction,
      locale: props.locale ?? p.locale,
      theme: mergedTheme(),
      csp: props.csp ?? p.csp,
      virtual: props.virtual ?? p.virtual,
      popupMatchSelectWidth: props.popupMatchSelectWidth ?? p.popupMatchSelectWidth,
      popupOverflow: props.popupOverflow ?? p.popupOverflow,
      renderEmpty: props.renderEmpty ?? p.renderEmpty,
      getTargetContainer: props.getTargetContainer ?? p.getTargetContainer,
      getPopupContainer: props.getPopupContainer ?? p.getPopupContainer,
      transformCellText: props.transformCellText ?? p.transformCellText,
      components: mergeComponentConfigs(p.components, props),
      portalAttrs: portalAttrs(),
      portalStyle: portalStyle(),
    };
  });

  createEffect(
    () => ({ prefix: config().prefixCls, nonce: config().csp?.nonce }),
    ({ prefix, nonce }) => {
      ensureRuntimePrefixStyles(prefix, defaultPrefixCls, nonce);
    }
  );

  createEffect(
    () => config().csp?.nonce,
    (nonce) => {
      if (!nonce) return;
      return registerRuntimeCspNonce(nonce);
    }
  );

  // Apply to documentElement when global={true}; diff CSS vars in place to avoid churning unchanged tokens
  let prevAppliedVars: Record<string, string> | null = null;
  let globalSnapshot: {
    theme: string | null;
    compact: string | null;
    motion: string | null;
    dir: string | null;
  } | null = null;

  const restoreGlobalRoot = () => {
    if (!isBrowser || !globalSnapshot) return;
    const root = document.documentElement;
    if (prevAppliedVars) {
      for (const k in prevAppliedVars) {
        if (Object.hasOwn(prevAppliedVars, k)) {
          root.style.removeProperty(k);
        }
      }
      prevAppliedVars = null;
    }
    if (globalSnapshot.theme !== null) root.setAttribute("data-theme", globalSnapshot.theme);
    else root.removeAttribute("data-theme");
    if (globalSnapshot.compact !== null) root.setAttribute("data-compact", globalSnapshot.compact);
    else root.removeAttribute("data-compact");
    if (globalSnapshot.motion !== null) root.setAttribute("data-motion", globalSnapshot.motion);
    else root.removeAttribute("data-motion");
    if (globalSnapshot.dir !== null) root.setAttribute("dir", globalSnapshot.dir);
    else root.removeAttribute("dir");
    globalSnapshot = null;
  };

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
      if (!isBrowser) return;
      if (!global) {
        restoreGlobalRoot();
        return;
      }
      const root = document.documentElement;
      if (!globalSnapshot) {
        globalSnapshot = {
          theme: root.getAttribute("data-theme"),
          compact: root.getAttribute("data-compact"),
          motion: root.getAttribute("data-motion"),
          dir: root.getAttribute("dir"),
        };
      }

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
      } else if (globalSnapshot.dir !== null) {
        root.setAttribute("dir", globalSnapshot.dir);
      } else {
        root.removeAttribute("dir");
      }

      const prevVars = prevAppliedVars;
      if (prevVars) {
        for (const k in prevVars) {
          if (Object.hasOwn(prevVars, k) && !Object.hasOwn(vars, k)) {
            root.style.removeProperty(k);
          }
        }
      }
      for (const k in vars) {
        if (!Object.hasOwn(vars, k)) continue;
        const v = vars[k];
        if (!prevVars || prevVars[k] !== v) {
          root.style.setProperty(k, v);
        }
      }
      prevAppliedVars = vars;
    }
  );

  onSettled(() => () => {
    restoreGlobalRoot();
  });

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
        hasCssVars()
      )
  );

  const wrapperStyle = createMemo(() => mergeStyle(cssVars() as JSX.CSSProperties, props.style));

  if (isBrowser) {
    const initialPrefix = untrack(() => props.prefixCls ?? parent().prefixCls ?? defaultPrefixCls);
    const initialNonce = untrack(() => props.csp?.nonce ?? parent().csp?.nonce);
    if (initialPrefix && initialPrefix !== defaultPrefixCls) {
      ensureRuntimePrefixStyles(initialPrefix, defaultPrefixCls, initialNonce);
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
  config(options: GlobalConfigOptions & { direction?: DirectionType }) {
    Object.assign(globalConfigState, options);
    if (isBrowser && options.prefixCls && options.prefixCls !== defaultPrefixCls) {
      ensureRuntimePrefixStyles(options.prefixCls, defaultPrefixCls);
    }
    setGlobalConfigTick((n) => n + 1);
  },
  getGlobalConfig(): GlobalConfigOptions & { direction?: DirectionType } {
    return globalConfigState as GlobalConfigOptions & { direction?: DirectionType };
  },
  useConfig,
});

export type { ConfigProviderProps, GlobalConfigOptions };
export default ConfigProvider;
