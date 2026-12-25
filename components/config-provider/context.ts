import { createContext, type Accessor } from "solid-js";
import {
  DEFAULT_PREFIX,
  ensureComponentPrefixStyles,
  type ComponentStyleConfig,
  type ThemeConfig,
} from "_utils/index";
import type { Locale } from "../locale/types";
import zhCN from "../locale/zh_CN";

export type SizeType = "small" | "middle" | "medium" | "large";
export type NormalizedSizeType = "small" | "middle" | "large";
export type DirectionType = "ltr" | "rtl";
export type VariantType = "outlined" | "borderless" | "filled" | "underlined";

export function normalizeSize(size?: SizeType): NormalizedSizeType {
  if (size === "small" || size === "large") return size;
  return "middle";
}

export interface ButtonGlobalConfig extends ComponentStyleConfig<"root" | "icon" | "content"> {
  autoInsertSpace?: boolean;
}

export interface WaveConfig {
  disabled?: boolean;
}

export interface ComponentConfigMap {
  avatar?: ComponentStyleConfig<"root" | "image" | "string" | "icon">;
  button?: ButtonGlobalConfig;
  card?: ComponentStyleConfig<
    "root" | "header" | "title" | "extra" | "cover" | "body" | "actions" | "tabs"
  >;
  empty?: ComponentStyleConfig<"root" | "image" | "description" | "footer">;
  divider?: ComponentStyleConfig<"root" | "rail" | "content">;
  floatButton?: ComponentStyleConfig<"root" | "body" | "content" | "icon" | "description">;
  flex?: ComponentStyleConfig<"root">;
  grid?: ComponentStyleConfig<"root">;
  layout?: ComponentStyleConfig<"root">;
  space?: ComponentStyleConfig<"root" | "item" | "separator">;
  splitter?: ComponentStyleConfig<"root" | "bar" | "dragger">;
  breadcrumb?: ComponentStyleConfig<"root" | "list" | "item" | "link" | "separator">;
  steps?: ComponentStyleConfig<
    "root" | "item" | "icon" | "content" | "title" | "subtitle" | "description" | "rail"
  >;
  badge?: ComponentStyleConfig<"root" | "indicator" | "text">;
  collapse?: ComponentStyleConfig<"root" | "item" | "header" | "title" | "icon" | "extra" | "body">;
  descriptions?: ComponentStyleConfig<
    "root" | "header" | "title" | "extra" | "view" | "row" | "label" | "content"
  >;
  segmented?: ComponentStyleConfig<"root" | "group" | "thumb" | "item" | "icon" | "label">;
  tag?: ComponentStyleConfig<"root" | "icon" | "content" | "close">;
  alert?: ComponentStyleConfig<
    "root" | "icon" | "content" | "title" | "description" | "action" | "close"
  >;
  drawer?: ComponentStyleConfig<
    | "root"
    | "mask"
    | "wrapper"
    | "content"
    | "header"
    | "title"
    | "extra"
    | "body"
    | "footer"
    | "close"
  >;
  message?: ComponentStyleConfig<"root" | "content" | "icon" | "text">;
  spin?: ComponentStyleConfig<"root" | "wrapper" | "indicator" | "dot" | "tip" | "container">;
  watermark?: ComponentStyleConfig<"root" | "layer">;
  // New Ant Design v5/v6 components
  tooltip?: ComponentStyleConfig<"root" | "body" | "arrow">;
  popover?: ComponentStyleConfig<"root" | "container" | "title" | "content" | "arrow">;
  typography?: ComponentStyleConfig<"root" | "copy" | "edit" | "expand">;
  skeleton?: ComponentStyleConfig<"root" | "header" | "section" | "avatar" | "title" | "paragraph">;
  image?: ComponentStyleConfig<"root" | "image" | "cover" | "popup" | "toolbar">;
  tour?: ComponentStyleConfig<
    | "root"
    | "mask"
    | "section"
    | "header"
    | "title"
    | "description"
    | "cover"
    | "footer"
    | "indicators"
    | "actions"
  >;
  masonry?: ComponentStyleConfig<"root" | "item">;
  anchor?: ComponentStyleConfig<"root" | "link" | "title" | "indicator">;
  menu?: ComponentStyleConfig<
    "root" | "item" | "itemTitle" | "itemIcon" | "itemContent" | "subMenu" | "popup"
  >;
  dropdown?: ComponentStyleConfig<
    "root" | "menu" | "item" | "itemTitle" | "itemIcon" | "itemContent"
  >;
  pagination?: ComponentStyleConfig<"root" | "item">;
  form?: ComponentStyleConfig<"root" | "label" | "content">;
  input?: ComponentStyleConfig<"root" | "input" | "prefix" | "suffix" | "count">;
  inputNumber?: ComponentStyleConfig<"root" | "input" | "prefix" | "suffix" | "actions" | "action">;
  checkbox?: ComponentStyleConfig<"root" | "icon" | "label">;
  radio?: ComponentStyleConfig<"root" | "icon" | "label">;
  switch?: ComponentStyleConfig<"root" | "handle" | "content">;
  slider?: ComponentStyleConfig<"root" | "rail" | "track" | "tracks" | "handle">;
  rate?: ComponentStyleConfig<"root" | "item">;
  mentions?: ComponentStyleConfig<"root" | "textarea" | "popup">;
  select?: ComponentStyleConfig<"root" | "prefix" | "suffix" | "popup" | "item">;
  autoComplete?: ComponentStyleConfig<"root" | "input" | "popup">;
  tree?: ComponentStyleConfig<"root" | "item" | "itemIcon" | "itemTitle">;
  treeSelect?: ComponentStyleConfig<"root" | "popup" | "item">;
  cascader?: ComponentStyleConfig<"root" | "popup" | "column" | "option">;
  timePicker?: ComponentStyleConfig<"root" | "input" | "suffix" | "popup">;
  datePicker?: ComponentStyleConfig<"root" | "input" | "suffix" | "popup">;
  calendar?: ComponentStyleConfig<"root" | "header" | "body" | "cell">;
  colorPicker?: ComponentStyleConfig<"root" | "trigger" | "popup">;
  transfer?: ComponentStyleConfig<
    "root" | "section" | "header" | "body" | "list" | "item" | "footer" | "actions"
  >;
  upload?: ComponentStyleConfig<"root" | "trigger" | "list" | "item">;
  table?: ComponentStyleConfig<
    "root" | "title" | "header" | "body" | "row" | "cell" | "footer" | "pagination"
  >;
  // Remaining Ant Design v6 / antdv-next v1.8.7 components
  tabs?: ComponentStyleConfig<
    "root" | "header" | "item" | "remove" | "indicator" | "body" | "content" | "popup"
  >;
  carousel?: ComponentStyleConfig<"root" | "list" | "track" | "slide" | "dots" | "dot" | "arrow">;
  timeline?: ComponentStyleConfig<
    | "root"
    | "item"
    | "itemWrapper"
    | "itemIcon"
    | "itemSection"
    | "itemHeader"
    | "itemTitle"
    | "itemContent"
    | "itemRail"
  >;
  listy?: ComponentStyleConfig<"root" | "item" | "groupHeader">;
  qrCode?: ComponentStyleConfig<"root" | "cover">;
  statistic?: ComponentStyleConfig<
    "root" | "header" | "title" | "prefix" | "content" | "value" | "suffix"
  >;
  borderBeam?: ComponentStyleConfig<"root" | "track">;
  modal?: ComponentStyleConfig<
    "root" | "mask" | "container" | "wrapper" | "header" | "title" | "body" | "footer" | "close"
  >;
  notification?: ComponentStyleConfig<
    | "root"
    | "wrapper"
    | "icon"
    | "section"
    | "title"
    | "description"
    | "close"
    | "actions"
    | "progress"
    | "list"
    | "listContent"
  >;
  popconfirm?: ComponentStyleConfig<"root" | "container" | "title" | "content" | "icon" | "arrow">;
  progress?: ComponentStyleConfig<"root" | "body" | "rail" | "track" | "indicator">;
  result?: ComponentStyleConfig<"root" | "icon" | "title" | "subTitle" | "extra" | "body">;
  affix?: ComponentStyleConfig<"root">;
  app?: ComponentStyleConfig<"root">;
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

export const defaultPrefixCls = DEFAULT_PREFIX;

export function createGetPrefixCls(prefixCls: string) {
  return (suffixCls?: string, customizePrefixCls?: string) => {
    if (customizePrefixCls) {
      if (suffixCls) {
        ensureComponentPrefixStyles(suffixCls, customizePrefixCls, DEFAULT_PREFIX);
      }
      return customizePrefixCls;
    }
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
