import { createContext, type Accessor } from "solid-js";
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
