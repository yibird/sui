import { createContext, type Accessor } from "solid-js";
import type { ComponentStyleConfig, ThemeConfig } from "_utils/index";
import type { Locale } from "../locale/types";
import zhCN from "../locale/zh_CN";

export type SizeType = "small" | "middle" | "large";
export type DirectionType = "ltr" | "rtl";
export type VariantType = "outlined" | "borderless" | "filled";

export interface ButtonGlobalConfig extends ComponentStyleConfig<"root" | "icon" | "content"> {
  autoInsertSpace?: boolean;
}

export interface WaveConfig {
  disabled?: boolean;
}

export interface ComponentConfigMap {
  avatar?: ComponentStyleConfig<"root" | "image" | "string" | "icon">;
  button?: ButtonGlobalConfig;
  card?: ComponentStyleConfig<"root" | "header" | "title" | "extra" | "cover" | "body" | "actions" | "tabs">;
  empty?: ComponentStyleConfig<"root" | "image" | "description" | "footer">;
  divider?: ComponentStyleConfig<"root" | "rail" | "content">;
  floatButton?: ComponentStyleConfig<"root" | "body" | "content" | "icon" | "description">;
  flex?: ComponentStyleConfig<"root">;
  grid?: ComponentStyleConfig<"root">;
  layout?: ComponentStyleConfig<"root">;
  space?: ComponentStyleConfig<"root" | "item" | "separator">;
  splitter?: ComponentStyleConfig<"root" | "bar" | "dragger">;
  breadcrumb?: ComponentStyleConfig<"root" | "list" | "item" | "link" | "separator">;
  steps?: ComponentStyleConfig<"root" | "item" | "icon" | "content" | "title" | "subtitle" | "description" | "rail">;
  badge?: ComponentStyleConfig<"root" | "indicator" | "text">;
  collapse?: ComponentStyleConfig<"root" | "item" | "header" | "title" | "icon" | "extra" | "body">;
  descriptions?: ComponentStyleConfig<"root" | "header" | "title" | "extra" | "view" | "row" | "label" | "content">;
  segmented?: ComponentStyleConfig<"root" | "group" | "thumb" | "item" | "icon" | "label">;
  tag?: ComponentStyleConfig<"root" | "icon" | "content" | "close">;
  alert?: ComponentStyleConfig<"root" | "icon" | "content" | "title" | "description" | "action" | "close">;
  drawer?: ComponentStyleConfig<"root" | "mask" | "wrapper" | "content" | "header" | "title" | "extra" | "body" | "footer" | "close">;
  message?: ComponentStyleConfig<"root" | "content" | "icon" | "text">;
  spin?: ComponentStyleConfig<"root" | "wrapper" | "indicator" | "dot" | "tip" | "container">;
  watermark?: ComponentStyleConfig<"root" | "layer">;
}

export interface ConfigContextValue {
  prefixCls: string;
  getPrefixCls: (suffixCls?: string, customizePrefixCls?: string) => string;
  componentSize?: SizeType;
  componentDisabled?: boolean;
  variant?: VariantType;
  wave?: WaveConfig;
  direction: DirectionType;
  locale: Locale;
  theme?: ThemeConfig;
  getPopupContainer?: (triggerNode?: HTMLElement) => HTMLElement;
  components: ComponentConfigMap;
}

export const defaultPrefixCls = "sui";

export function createGetPrefixCls(prefixCls: string) {
  return (suffixCls?: string, customizePrefixCls?: string) => {
    if (customizePrefixCls) return customizePrefixCls;
    return suffixCls ? `${prefixCls}-${suffixCls}` : prefixCls;
  };
}

export const defaultConfig: ConfigContextValue = {
  prefixCls: defaultPrefixCls,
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
