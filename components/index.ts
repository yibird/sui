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
export {
  useConfig,
  usePrefixCls,
  useComponentConfig,
  useLocale,
  useClickOutside,
} from "_hooks/index";
export {
  ANTD_PRESET_COLORS,
  ANTD_PRESET_COLOR_HEX,
  generateAntdPalette,
  triggerWave,
  ensureRuntimePrefixStyles,
  ensureComponentPrefixStyles,
  clearRuntimePrefixStyles,
  DEFAULT_PREFIX,
  SuiColor,
  formatDate,
  parseDate,
  formatTime,
  type AntdPresetColorKey,
  type SemanticProps,
  type SemanticClassNames,
  type SemanticStyles,
  type ThemeConfig,
  type ThemeToken,
  type ThemeAlgorithm,
  type ThemeAlgorithmPreset,
  type DateInput,
  type TreeKey,
  type TreeFieldNames,
  type TreeNodeBase,
  type CheckedStrategy,
} from "_utils/index";

// General & Layout
export {
  Button,
  type ButtonProps,
  type ButtonSlots,
  type ButtonType,
  type ButtonVariant,
  type ButtonColor,
  type ButtonShape,
} from "./button";
export {
  FloatButton,
  FloatButtonGroup,
  BackTop,
  type FloatButtonProps,
  type FloatButtonGroupProps,
  type BackTopProps,
} from "./float-button";
export {
  Typography,
  TypographyText,
  TypographyTitle,
  TypographyParagraph,
  TypographyLink,
  type BaseTypographyProps,
  type TypographyTitleProps,
  type TypographyLinkProps,
  type TypographySlots,
  type TypographyType,
  type CopyConfig,
  type EditConfig,
  type EllipsisConfig,
} from "./typography";
export { Divider, type DividerProps, type DividerSlots } from "./divider";
export { Flex, type FlexProps, type FlexSlots } from "./flex";
export { Grid, Row, Col, type RowProps, type ColProps, type ColSize, type Gutter } from "./grid";
export {
  Layout,
  LayoutHeader,
  LayoutFooter,
  LayoutContent,
  LayoutSider,
  type BasicLayoutProps,
  type SiderProps,
} from "./layout";
export { Masonry, type MasonryProps, type MasonrySlots, type MasonryItemType } from "./masonry";
export {
  Space,
  SpaceCompact,
  type SpaceProps,
  type SpaceCompactProps,
  type SpaceSize,
} from "./space";
export {
  Splitter,
  SplitterPanel,
  type SplitterProps,
  type SplitterPanelProps,
  type SplitterSlots,
} from "./splitter";

// Navigation
export {
  Anchor,
  AnchorLink,
  type AnchorProps,
  type AnchorSlots,
  type AnchorLinkItemProps,
} from "./anchor";
export {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbSeparator,
  type BreadcrumbProps,
  type BreadcrumbItemType,
  type BreadcrumbMenuItem,
} from "./breadcrumb";
export {
  Dropdown,
  DropdownButton,
  type DropdownProps,
  type DropdownButtonProps,
  type DropdownSlots,
} from "./dropdown";
export {
  Menu,
  MenuItem,
  MenuSubMenu,
  MenuItemGroup,
  MenuDivider,
  MenuContext,
  MenuOverrideContext,
  type MenuProps,
  type MenuSlots,
  type MenuMode,
  type MenuTheme,
  type MenuInfo,
  type SelectInfo,
  type ItemType,
  type MenuItemType,
  type SubMenuType,
  type MenuItemGroupType,
  type MenuDividerType,
} from "./menu";
export { Pagination, type PaginationProps, type PaginationSlots } from "./pagination";
export { Steps, type StepsProps, type StepItem, type StepStatus } from "./steps";
export {
  Tabs,
  TabPane,
  type TabsProps,
  type TabItemType,
  type TabPaneProps,
  type TabsSlots,
  type TabsType,
  type TabPlacement,
  type TabPosition,
  type TabBarRenderProps,
} from "./tabs";

// Data Entry
export {
  AutoComplete,
  type AutoCompleteProps,
  type AutoCompleteSlots,
  type AutoCompleteOption,
} from "./auto-complete";
export {
  Cascader,
  CascaderPanel,
  type CascaderProps,
  type CascaderSlots,
  type CascaderOption,
  type CascaderFieldNames,
  type CascaderValue,
} from "./cascader";
export {
  Checkbox,
  CheckboxGroup,
  type CheckboxProps,
  type CheckboxGroupProps,
  type CheckboxOptionType,
  type CheckboxChangeEvent,
  type CheckboxSlots,
  type CheckboxValueType,
} from "./checkbox";
export {
  ColorPicker,
  type ColorPickerProps,
  type ColorPickerSlots,
  type ColorFormat,
  type ColorPreset,
} from "./color-picker";
export {
  DatePicker,
  RangePicker,
  WeekPicker,
  MonthPicker,
  QuarterPicker,
  YearPicker,
  type DatePickerProps,
  type RangePickerProps,
  type DatePickerSlots,
  type DatePickerPreset,
  type PickerMode,
} from "./date-picker";
export {
  Form,
  FormItem,
  FormList,
  ErrorList,
  FormProvider,
  useForm,
  useFormInstance,
  useWatch,
  useFormItemControl,
  type InputStatus,
  type UseFormItemOptions,
  type FormProps,
  type FormSlots,
  type FormItemProps,
  type FormListProps,
  type FormListFieldData,
  type FormListOperation,
  type FormProviderProps,
  type FormInstance,
  type NamePath,
  type ValidateStatus,
  type Rule,
  type RuleObject,
  type FieldError,
  type FieldData,
  type ValidateErrorEntity,
} from "./form";
export {
  Input,
  TextArea,
  Password,
  Search,
  OTP,
  InputGroup,
  type InputProps,
  type InputSlots,
  type TextAreaProps,
  type PasswordProps,
  type SearchProps,
  type OTPProps,
} from "./input";
export { InputNumber, type InputNumberProps, type InputNumberSlots } from "./input-number";
export {
  Mentions,
  type MentionsProps,
  type MentionsSlots,
  type MentionsOptionProps,
} from "./mentions";
export {
  Radio,
  RadioGroup,
  RadioButton,
  type RadioProps,
  type RadioGroupProps,
  type RadioOptionType,
  type RadioSlots,
  type RadioValueType,
} from "./radio";
export { Rate, type RateProps, type RateSlots } from "./rate";
export {
  Select,
  SelectOption,
  SelectOptGroup,
  type SelectProps,
  type SelectSlots,
  type SelectOptionType,
  type SelectFieldNames,
  type SelectValueRaw,
  type LabeledValue,
} from "./select";
export { Slider, type SliderProps, type SliderSlots, type SliderMarks } from "./slider";
export { Switch, type SwitchProps, type SwitchSlots } from "./switch";
export {
  TimePicker,
  TimeRangePicker,
  type TimePickerProps,
  type TimeRangePickerProps,
  type TimePickerSlots,
} from "./time-picker";
export {
  Transfer,
  type TransferProps,
  type TransferSlots,
  type TransferItem,
  type TransferDirection,
} from "./transfer";
export { TreeSelect, type TreeSelectProps, type TreeSelectSlots } from "./tree-select";
export {
  Upload,
  UploadDragger,
  LIST_IGNORE,
  type UploadProps,
  type UploadSlots,
  type UploadFile,
  type UploadFileStatus,
  type UploadListType,
  type UploadRequestOption,
} from "./upload";

// Data Display
export {
  Avatar,
  AvatarGroup,
  type AvatarProps,
  type AvatarGroupProps,
  type AvatarSize,
  type AvatarShape,
} from "./avatar";
export { Badge, BadgeRibbon, type BadgeProps, type RibbonProps, type BadgeStatus } from "./badge";
export { Calendar, type CalendarProps, type CalendarSlots, type CalendarMode } from "./calendar";
export {
  Card,
  CardMeta,
  CardGrid,
  type CardProps,
  type CardMetaProps,
  type CardGridProps,
  type CardTabListType,
} from "./card";
export {
  Carousel,
  type CarouselProps,
  type CarouselRef,
  type CarouselSlots,
  type CarouselEffect,
  type DotPlacement,
} from "./carousel";
export {
  Listy,
  type ListyProps,
  type ListyRef,
  type ListySlots,
  type ListyGroupConfig,
  type ListyScrollAlign,
  type ListyScrollConfig,
} from "./listy";
export {
  QRCode,
  encodeQRCode,
  type QRCodeProps,
  type QRCodeSlots,
  type QRCodeStatus,
  type QRCodeType,
  type QRCodeStatusRenderInfo,
  type QRErrorLevel,
} from "./qr-code";
export {
  Statistic,
  StatisticTimer,
  StatisticCountdown,
  type StatisticProps,
  type StatisticSlots,
  type StatisticTimerProps,
  type StatisticTimerType,
  type StatisticCountdownProps,
} from "./statistic";
export {
  Timeline,
  TimelineItem,
  type TimelineProps,
  type TimelineItemType,
  type TimelineSlots,
  type TimelineMode,
  type TimelineOrientation,
  type TimelineVariant,
} from "./timeline";
export {
  Collapse,
  CollapsePanel,
  type CollapseProps,
  type CollapseItemType,
  type CollapsePanelProps,
} from "./collapse";
export { Descriptions, type DescriptionsProps, type DescriptionsItemType } from "./descriptions";
export { Empty, type EmptyProps, type EmptySlots } from "./empty";
export {
  Image,
  ImagePreviewGroup,
  type ImageProps,
  type ImageSlots,
  type ImagePreviewConfig,
  type ImagePreviewGroupProps,
  type PreviewGroupItem,
} from "./image";
export { Popover, type PopoverProps, type PopoverSlots } from "./popover";
export {
  Segmented,
  type SegmentedProps,
  type SegmentedOption,
  type SegmentedLabeledOption,
  type SegmentedValue,
} from "./segmented";
export {
  Skeleton,
  SkeletonButton,
  SkeletonAvatar,
  SkeletonInput,
  SkeletonImage,
  SkeletonNode,
  type SkeletonProps,
  type SkeletonSlots,
  type SkeletonAvatarProps,
  type SkeletonTitleProps,
  type SkeletonParagraphProps,
  type SkeletonButtonProps,
  type SkeletonInputProps,
  type SkeletonNodeProps,
} from "./skeleton";
export {
  Table,
  TableSummary,
  TableColumn,
  TableColumnGroup,
  Summary,
  SummaryRow,
  SummaryCell,
  SELECTION_ALL,
  SELECTION_INVERT,
  SELECTION_NONE,
  EXPAND_COLUMN,
  SELECTION_COLUMN,
  type TableProps,
  type TableSlots,
  type TableKey,
  type SortOrder,
  type FilterValue,
  type AlignType,
  type FixedType,
  type ColumnFilterItem,
  type RenderedCell,
  type CompareFn,
  type ColumnType,
  type ColumnGroupType,
  type ColumnsType,
  type SorterResult,
  type SelectionItem,
  type TableRowSelection,
  type ExpandableConfig,
  type TablePaginationConfig,
  type TableCurrentDataSource,
} from "./table";
export {
  Tag,
  CheckableTag,
  type TagProps,
  type CheckableTagProps,
  type TagPresetColor,
  type TagStatusColor,
  type TagInverseColor,
  type TagVariant,
} from "./tag";
export { Tooltip, type TooltipProps, type TooltipSlots, type TooltipPlacement } from "./tooltip";
export {
  Tour,
  type TourProps,
  type TourSlots,
  type TourStepProps,
  type TourPlacement,
} from "./tour";
export { Tree, DirectoryTree, type TreeProps, type TreeSlots, type DataNode } from "./tree";

// Feedback
export { Alert, type AlertProps, type AlertType, type AlertSlots } from "./alert";
export {
  Drawer,
  type DrawerProps,
  type DrawerPlacement,
  type DrawerClosableConfig,
  type DrawerSlots,
} from "./drawer";
export {
  message,
  useMessage,
  type MessageArgsProps,
  type MessageConfigOptions,
  type MessageInstance,
  type MessageType,
} from "./message";
export { Spin, type SpinProps, type SpinSlots } from "./spin";
export {
  Watermark,
  type WatermarkProps,
  type WatermarkFont,
  type WatermarkSlots,
} from "./watermark";
export {
  Modal,
  useModal,
  type ModalProps,
  type ModalSlots,
  type ModalWidth,
  type ModalBreakpoint,
  type ModalClosableConfig,
  type ModalMaskConfig,
  type ModalFooterExtra,
  type ModalFuncProps,
  type ModalInstance,
  type ModalStaticFunctions,
  type ModalStaticFunc,
  type ModalConfigUpdate,
  type ModalConfirmType,
} from "./modal";
export {
  notification,
  useNotification,
  type NotificationArgsProps,
  type NotificationConfigOptions,
  type NotificationInstance,
  type NotificationPlacement,
  type NotificationType,
  type NotificationSlots,
} from "./notification";
export { Popconfirm, type PopconfirmProps, type PopconfirmSlots } from "./popconfirm";
export {
  Progress,
  type ProgressProps,
  type ProgressSlots,
  type ProgressType,
  type ProgressStatus,
  type ProgressGapPlacement,
  type ProgressGapPosition,
  type ProgressSize,
  type ProgressGradient,
  type ProgressStrokeColor,
  type ProgressStepsConfig,
  type PercentPositionType,
  type SuccessProps,
} from "./progress";
export {
  Result,
  type ResultProps,
  type ResultSlots,
  type ResultStatusType,
  type ResultIconStatus,
  type ResultExceptionStatus,
} from "./result";

// Other
export { Affix, type AffixProps, type AffixRef } from "./affix";
export { App, AppContext, useApp, type AppProps, type UseAppProps } from "./app";
export {
  BorderBeam,
  type BorderBeamProps,
  type BorderBeamSlots,
  type BorderBeamItem,
  type BorderBeamColorStop,
} from "./border-beam";
