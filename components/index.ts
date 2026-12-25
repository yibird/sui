import "./style/index.less";

// ConfigProvider & Locale
export {
  ConfigProvider,
  ConfigContext,
  defaultConfig,
  defaultPrefixCls,
  createGetPrefixCls,
  type ConfigProviderProps,
  type ConfigContextValue,
  type ComponentConfigMap,
  type GlobalConfigOptions,
  type ButtonGlobalConfig,
  type WaveConfig,
  type VariantType,
  type DirectionType,
  type SizeType,
} from "./config-provider";
export { zhCN, enUS, type Locale } from "./locale";

// Shared hooks & utilities
export { useConfig, usePrefixCls, useComponentConfig, useLocale } from "_hooks/index";
export {
  ANTD_PRESET_COLORS,
  ANTD_PRESET_COLOR_HEX,
  generateAntdPalette,
  triggerWave,
  type AntdPresetColorKey,
  type SemanticProps,
  type SemanticClassNames,
  type SemanticStyles,
  type ThemeConfig,
  type ThemeToken,
  type ThemeAlgorithm,
  type ThemeAlgorithmPreset,
} from "_utils/index";

// General & Layout
export { Button, type ButtonProps, type ButtonSlots, type ButtonType, type ButtonVariant, type ButtonColor, type ButtonShape } from "./button";
export { FloatButton, FloatButtonGroup, BackTop, type FloatButtonProps, type FloatButtonGroupProps, type BackTopProps } from "./float-button";
export { Divider, type DividerProps, type DividerSlots } from "./divider";
export { Flex, type FlexProps, type FlexSlots } from "./flex";
export { Grid, Row, Col, type RowProps, type ColProps, type ColSize, type Gutter } from "./grid";
export { Layout, LayoutHeader, LayoutFooter, LayoutContent, LayoutSider, type BasicLayoutProps, type SiderProps } from "./layout";
export { Space, SpaceCompact, type SpaceProps, type SpaceCompactProps, type SpaceSize } from "./space";
export { Splitter, SplitterPanel, type SplitterProps, type SplitterPanelProps, type SplitterSlots } from "./splitter";

// Navigation & Data Display
export { Breadcrumb, BreadcrumbItem, BreadcrumbSeparator, type BreadcrumbProps, type BreadcrumbItemType, type BreadcrumbMenuItem } from "./breadcrumb";
export { Steps, type StepsProps, type StepItem, type StepStatus } from "./steps";
export { Avatar, AvatarGroup, type AvatarProps, type AvatarGroupProps, type AvatarSize, type AvatarShape } from "./avatar";
export { Badge, BadgeRibbon, type BadgeProps, type RibbonProps, type BadgeStatus } from "./badge";
export { Card, CardMeta, CardGrid, type CardProps, type CardMetaProps, type CardGridProps, type CardTabListType } from "./card";
export { Collapse, CollapsePanel, type CollapseProps, type CollapseItemType, type CollapsePanelProps } from "./collapse";
export { Descriptions, type DescriptionsProps, type DescriptionsItemType } from "./descriptions";
export { Empty, type EmptyProps, type EmptySlots } from "./empty";
export { Segmented, type SegmentedProps, type SegmentedOption, type SegmentedLabeledOption, type SegmentedValue } from "./segmented";
export { Tag, CheckableTag, type TagProps, type CheckableTagProps, type TagPresetColor, type TagStatusColor, type TagInverseColor, type TagVariant } from "./tag";

// Feedback
export { Alert, type AlertProps, type AlertType, type AlertSlots } from "./alert";
export { Drawer, type DrawerProps, type DrawerPlacement, type DrawerClosableConfig, type DrawerSlots } from "./drawer";
export { message, useMessage, type MessageArgsProps, type MessageConfigOptions, type MessageInstance, type MessageType } from "./message";
export { Spin, type SpinProps, type SpinSlots } from "./spin";
export { Watermark, type WatermarkProps, type WatermarkFont, type WatermarkSlots } from "./watermark";
