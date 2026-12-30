import type { ParentProps } from "solid-js";
import type { JSX } from "@solidjs/web";
import type { ComponentStyleConfig, ThemeConfig } from "_utils/index";
import type { Locale } from "../locale/types";

export type SizeType = "small" | "middle" | "medium" | "large";
export type NormalizedSizeType = "small" | "middle" | "large";
export type DirectionType = "ltr" | "rtl";
export type VariantType = "outlined" | "borderless" | "filled" | "underlined";
export type PopupOverflow = "viewport" | "scroll";

export interface CSPConfig {
  nonce?: string;
}

export type RenderEmptyHandler = (componentName?: string) => JSX.Element;

export interface WaveConfig {
  disabled?: boolean;
  triggerType?: "click" | "pointerdown" | "pointerup" | "mousedown" | "mouseup";
}

export interface ButtonGlobalConfig extends ComponentStyleConfig<"root" | "icon" | "content"> {
  autoInsertSpace?: boolean;
  variant?: "solid" | "outlined" | "dashed" | "filled" | "text" | "link";
  color?: string;
  shape?: "default" | "circle" | "round" | "square";
  loadingIcon?: JSX.Element;
}

export interface AlertGlobalConfig extends ComponentStyleConfig<
  "root" | "icon" | "section" | "content" | "title" | "description" | "actions" | "action" | "close"
> {
  variant?: "outlined" | "filled" | "borderless";
  closable?: boolean | { closeIcon?: JSX.Element; "aria-label"?: string };
  closeIcon?: JSX.Element;
  successIcon?: JSX.Element;
  infoIcon?: JSX.Element;
  warningIcon?: JSX.Element;
  errorIcon?: JSX.Element;
}

export interface TagGlobalConfig extends ComponentStyleConfig<
  "root" | "icon" | "content" | "close"
> {
  variant?: "filled" | "outlined" | "solid";
  closable?: boolean | { closeIcon?: JSX.Element; "aria-label"?: string };
  closeIcon?: JSX.Element;
}

export interface TooltipGlobalConfig extends ComponentStyleConfig<string> {
  arrow?: boolean | { pointAtCenter?: boolean };
  trigger?: string | string[];
  mouseEnterDelay?: number;
  mouseLeaveDelay?: number;
  unique?: boolean;
}

export interface ModalGlobalConfig extends ComponentStyleConfig<string> {
  closeIcon?: JSX.Element;
  closable?: boolean | Record<string, any>;
  centered?: boolean;
  okButtonProps?: Record<string, any>;
  cancelButtonProps?: Record<string, any>;
  mask?: boolean | { enabled?: boolean; blur?: boolean; closable?: boolean };
  focusable?: Record<string, any>;
  infoIcon?: JSX.Element;
  successIcon?: JSX.Element;
  warningIcon?: JSX.Element;
  errorIcon?: JSX.Element;
}

export interface DrawerGlobalConfig extends ComponentStyleConfig<string> {
  closeIcon?: JSX.Element;
  closable?: boolean | Record<string, any>;
  mask?: boolean | { enabled?: boolean; blur?: boolean; closable?: boolean };
  focusable?: Record<string, any>;
}

export interface InputGlobalConfig extends ComponentStyleConfig<string> {
  variant?: VariantType;
  allowClear?:
    | boolean
    | { clearIcon?: JSX.Element; disabled?: boolean; tabIndex?: number; label?: string };
  autoComplete?: string;
  autocomplete?: string;
  changeOnComposing?: boolean;
  searchIcon?: JSX.Element;
}

export interface SelectGlobalConfig extends ComponentStyleConfig<string> {
  variant?: VariantType;
  allowClear?:
    | boolean
    | { clearIcon?: JSX.Element; disabled?: boolean; label?: string; tabIndex?: number };
  showSearch?: boolean | Record<string, any>;
  autoComplete?: string;
  suffix?: JSX.Element;
  suffixIcon?: JSX.Element;
  clearIcon?: JSX.Element;
  removeIcon?: JSX.Element;
  loadingIcon?: JSX.Element;
  expandIcon?: JSX.Element;
  searchIcon?: JSX.Element;
  switcherIcon?: JSX.Element;
  menuItemSelectedIcon?: JSX.Element;
  separator?: JSX.Element;
}

export interface FormGlobalConfig extends ComponentStyleConfig<string> {
  requiredMark?:
    | boolean
    | "optional"
    | ((label: JSX.Element, info: { required: boolean }) => JSX.Element);
  colon?: boolean;
  scrollToFirstError?: boolean | Record<string, any>;
  validateMessages?: Record<string, any>;
  variant?: VariantType;
  tooltip?: Record<string, any>;
  autoComplete?: string;
  autocomplete?: string;
  labelAlign?: "left" | "right" | "start" | "end";
  labelWrap?: boolean;
}

export interface TableGlobalConfig extends ComponentStyleConfig<string> {
  rowKey?: string | ((record: any, index?: number) => string | number);
  expandable?: { expandIcon?: (props: any) => JSX.Element };
  scroll?: Record<string, any>;
  column?: Record<string, any>;
  bodyCell?: (info: any) => JSX.Element;
  headerCell?: (info: any) => JSX.Element;
}

export interface ComponentConfigMap {
  avatar?: ComponentStyleConfig<string>;
  button?: ButtonGlobalConfig;
  card?: ComponentStyleConfig<string> & { variant?: "outlined" | "borderless" };
  cardMeta?: ComponentStyleConfig<string>;
  empty?: ComponentStyleConfig<string> & { image?: JSX.Element };
  divider?: ComponentStyleConfig<string> & { variant?: "solid" | "dashed" | "dotted" };
  floatButton?: ComponentStyleConfig<string> & { backTopIcon?: JSX.Element };
  floatButtonGroup?: ComponentStyleConfig<string> & { closeIcon?: JSX.Element };
  flex?: ComponentStyleConfig<"root"> & { vertical?: boolean };
  grid?: ComponentStyleConfig<"root">;
  layout?: ComponentStyleConfig<string>;
  space?: ComponentStyleConfig<string> & {
    size?: SizeType | number | [SizeType | number, SizeType | number];
  };
  splitter?: ComponentStyleConfig<string>;
  breadcrumb?: ComponentStyleConfig<string> & {
    separator?: JSX.Element;
    dropdownIcon?: JSX.Element;
  };
  steps?: ComponentStyleConfig<string> & { variant?: "filled" | "outlined" };
  badge?: ComponentStyleConfig<string>;
  ribbon?: ComponentStyleConfig<string>;
  collapse?: ComponentStyleConfig<string> & { expandIcon?: (props: any) => JSX.Element };
  descriptions?: ComponentStyleConfig<string>;
  segmented?: ComponentStyleConfig<string>;
  tag?: TagGlobalConfig;
  alert?: AlertGlobalConfig;
  drawer?: DrawerGlobalConfig;
  message?: ComponentStyleConfig<string>;
  spin?: ComponentStyleConfig<string> & { indicator?: JSX.Element };
  watermark?: ComponentStyleConfig<string>;
  tooltip?: TooltipGlobalConfig;
  popover?: Omit<TooltipGlobalConfig, "unique">;
  popconfirm?: Omit<TooltipGlobalConfig, "unique">;
  typography?: ComponentStyleConfig<string>;
  skeleton?: ComponentStyleConfig<string>;
  image?: ComponentStyleConfig<string> & {
    fallback?: string;
    preview?: boolean | Record<string, any>;
  };
  tour?: ComponentStyleConfig<string> & { closeIcon?: JSX.Element };
  masonry?: ComponentStyleConfig<string>;
  anchor?: ComponentStyleConfig<string>;
  menu?: ComponentStyleConfig<string> & {
    expandIcon?: JSX.Element | ((props: { isOpen: boolean }) => JSX.Element);
  };
  dropdown?: ComponentStyleConfig<string>;
  pagination?: ComponentStyleConfig<string> & { showSizeChanger?: boolean | Record<string, any> };
  form?: FormGlobalConfig;
  input?: InputGlobalConfig;
  textArea?: InputGlobalConfig;
  inputSearch?: InputGlobalConfig;
  inputPassword?: { variant?: VariantType };
  otp?: InputGlobalConfig;
  inputNumber?: InputGlobalConfig;
  checkbox?: ComponentStyleConfig<string>;
  radio?: ComponentStyleConfig<string>;
  switch?: ComponentStyleConfig<string>;
  slider?: ComponentStyleConfig<string>;
  rate?: ComponentStyleConfig<string>;
  mentions?: InputGlobalConfig;
  select?: SelectGlobalConfig;
  autoComplete?: ComponentStyleConfig<string> & {
    allowClear?:
      | boolean
      | { clearIcon?: JSX.Element; disabled?: boolean; tabIndex?: number; label?: string };
  };
  tree?: ComponentStyleConfig<string>;
  treeSelect?: SelectGlobalConfig;
  cascader?: SelectGlobalConfig;
  timePicker?: SelectGlobalConfig;
  datePicker?: SelectGlobalConfig;
  rangePicker?: { variant?: VariantType; separator?: JSX.Element };
  calendar?: ComponentStyleConfig<string>;
  colorPicker?: ComponentStyleConfig<string> & { arrow?: boolean | { pointAtCenter?: boolean } };
  transfer?: ComponentStyleConfig<string> & { selectionsIcon?: JSX.Element };
  upload?: ComponentStyleConfig<string> & {
    customRequest?: (options: any) => void;
    progress?: Record<string, any>;
    accept?: string;
  };
  table?: TableGlobalConfig;
  tabs?: ComponentStyleConfig<string> & {
    indicator?: Record<string, any>;
    indicatorSize?: number | ((origin: number) => number);
    moreIcon?: JSX.Element;
    addIcon?: JSX.Element;
    removeIcon?: JSX.Element;
    scrollPosition?: string;
    more?: Record<string, any>;
  };
  carousel?: ComponentStyleConfig<string>;
  timeline?: ComponentStyleConfig<string> & { variant?: "outlined" | "filled" };
  listy?: ComponentStyleConfig<string>;
  qrCode?: ComponentStyleConfig<string>;
  qrcode?: ComponentStyleConfig<string>;
  statistic?: ComponentStyleConfig<string>;
  borderBeam?: ComponentStyleConfig<string>;
  modal?: ModalGlobalConfig;
  notification?: ComponentStyleConfig<string> & { closeIcon?: JSX.Element };
  progress?: ComponentStyleConfig<string>;
  result?: ComponentStyleConfig<string>;
  affix?: ComponentStyleConfig<"root">;
  app?: ComponentStyleConfig<"root">;
}

export interface ConfigContextValue {
  prefixCls: string;
  iconPrefixCls?: string;
  getPrefixCls: (suffixCls?: string, customizePrefixCls?: string) => string;
  componentSize?: SizeType;
  componentDisabled?: boolean;
  variant?: VariantType;
  wave?: WaveConfig;
  direction: DirectionType;
  locale: Locale;
  theme?: ThemeConfig;
  csp?: CSPConfig;
  virtual?: boolean;
  popupMatchSelectWidth?: boolean | number;
  popupOverflow?: PopupOverflow;
  renderEmpty?: RenderEmptyHandler;
  getTargetContainer?: () => HTMLElement | Window;
  getPopupContainer?: (triggerNode?: HTMLElement) => HTMLElement;
  transformCellText?: (ctx: {
    text: any;
    column: Record<string, any>;
    record: Record<string, any>;
    index: number;
  }) => any;
  components: ComponentConfigMap;
  portalAttrs?: {
    "data-theme"?: "light" | "dark";
    "data-compact"?: "true" | "false";
    "data-motion"?: "off";
    dir?: DirectionType;
  };
  portalStyle?: JSX.CSSProperties;
}

export interface GlobalConfigOptions {
  prefixCls?: string;
  iconPrefixCls?: string;
  theme?: ThemeConfig;
  locale?: Locale;
  holderRender?: (children: JSX.Element) => JSX.Element;
}

export interface ConfigProviderProps extends ParentProps, ComponentConfigMap {
  prefixCls?: string;
  iconPrefixCls?: string;
  componentSize?: SizeType;
  componentDisabled?: boolean;
  variant?: VariantType;
  wave?: WaveConfig;
  direction?: DirectionType;
  locale?: Locale;
  theme?: ThemeConfig;
  csp?: CSPConfig;
  virtual?: boolean;
  popupMatchSelectWidth?: boolean | number;
  popupOverflow?: PopupOverflow;
  renderEmpty?: RenderEmptyHandler;
  getTargetContainer?: () => HTMLElement | Window;
  getPopupContainer?: (triggerNode?: HTMLElement) => HTMLElement;
  transformCellText?: ConfigContextValue["transformCellText"];
  /** When true, syncs data-theme, data-compact, dir, and CSS variables onto document.documentElement */
  global?: boolean;
  class?: string;
  style?: JSX.CSSProperties | string;
}
