import { createContext, type Accessor } from "solid-js";
import type { JSX } from "@solidjs/web";
import { DEFAULT_PREFIX } from "_utils/index";
import zhCN from "../locale/zh_CN";
import type { ConfigContextValue, NormalizedSizeType, SizeType } from "./types";

export function normalizeSize(size?: SizeType): NormalizedSizeType {
  if (size === "small" || size === "large") return size;
  return "middle";
}

export const defaultPrefixCls = DEFAULT_PREFIX;

export function createGetPrefixCls(prefixCls: string) {
  return (suffixCls?: string, customizePrefixCls?: string) => {
    if (customizePrefixCls) return customizePrefixCls;
    return suffixCls ? `${prefixCls}-${suffixCls}` : prefixCls;
  };
}

export const defaultConfig: ConfigContextValue = {
  prefixCls: defaultPrefixCls,
  iconPrefixCls: "anticon",
  getPrefixCls: createGetPrefixCls(defaultPrefixCls),
  componentSize: "middle",
  componentDisabled: false,
  variant: "outlined",
  wave: undefined,
  direction: "ltr",
  locale: zhCN,
  theme: undefined,
  getPopupContainer: undefined,
  components: {},
};

export const ConfigContext = createContext<Accessor<ConfigContextValue>>(() => defaultConfig);

export function getPortalScopeAttrs(cfg: ConfigContextValue): {
  "data-theme"?: "light" | "dark";
  "data-compact"?: "true" | "false";
  "data-motion"?: "off";
  dir?: "ltr" | "rtl";
} {
  const attrs = cfg.portalAttrs;
  if (!attrs) return {};
  const out: {
    "data-theme"?: "light" | "dark";
    "data-compact"?: "true" | "false";
    "data-motion"?: "off";
    dir?: "ltr" | "rtl";
  } = {};
  if (attrs["data-theme"]) out["data-theme"] = attrs["data-theme"];
  if (attrs["data-compact"]) out["data-compact"] = attrs["data-compact"];
  if (attrs["data-motion"]) out["data-motion"] = attrs["data-motion"];
  if (attrs.dir) out.dir = attrs.dir;
  return out;
}

export function mergePortalScopeStyle(
  cfg: ConfigContextValue,
  style?: JSX.CSSProperties
): JSX.CSSProperties | undefined {
  if (!cfg.portalStyle) return style;
  if (!style) return cfg.portalStyle;
  return { ...cfg.portalStyle, ...style };
}

export type {
  AlertGlobalConfig,
  ButtonGlobalConfig,
  ComponentConfigMap,
  ConfigContextValue,
  CSPConfig,
  DirectionType,
  DrawerGlobalConfig,
  FormGlobalConfig,
  InputGlobalConfig,
  ModalGlobalConfig,
  NormalizedSizeType,
  PopupOverflow,
  RenderEmptyHandler,
  SelectGlobalConfig,
  SizeType,
  TableGlobalConfig,
  TagGlobalConfig,
  TooltipGlobalConfig,
  VariantType,
  WaveConfig,
} from "./types";
