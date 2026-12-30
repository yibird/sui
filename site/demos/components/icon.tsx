import { createMemo, createSignal, For, Show } from "solid-js";
import type { Component } from "solid-js";
import { Button, Card, Empty, Flex, Input, message, Segmented, Space, Tag, Typography } from "@s-design/sui";
import Icon, {
  AccountBookFilled,
  AccountBookOutlined,
  AccountBookTwoTone,
  AlertFilled,
  AlertOutlined,
  AlertTwoTone,
  AndroidFilled,
  AndroidOutlined,
  AntDesignOutlined,
  ApiFilled,
  ApiOutlined,
  ApiTwoTone,
  AppleFilled,
  AppleOutlined,
  AppstoreFilled,
  AppstoreOutlined,
  AppstoreTwoTone,
  AreaChartOutlined,
  ArrowDownOutlined,
  ArrowLeftOutlined,
  ArrowRightOutlined,
  ArrowUpOutlined,
  ArrowsAltOutlined,
  BarChartOutlined,
  BellFilled,
  BellOutlined,
  BellTwoTone,
  BoldOutlined,
  BookFilled,
  BookOutlined,
  BookTwoTone,
  CalendarFilled,
  CalendarOutlined,
  CalendarTwoTone,
  CheckCircleFilled,
  CheckCircleOutlined,
  CheckCircleTwoTone,
  CheckOutlined,
  ClockCircleFilled,
  ClockCircleOutlined,
  ClockCircleTwoTone,
  CloseCircleFilled,
  CloseCircleOutlined,
  CloseCircleTwoTone,
  CloseOutlined,
  CloudFilled,
  CloudOutlined,
  CloudTwoTone,
  CodeFilled,
  CodeOutlined,
  CodeTwoTone,
  CopyFilled,
  CopyOutlined,
  CopyTwoTone,
  createFromIconfontCN,
  DashboardFilled,
  DashboardOutlined,
  DashboardTwoTone,
  DatabaseFilled,
  DatabaseOutlined,
  DatabaseTwoTone,
  DeleteFilled,
  DeleteOutlined,
  DeleteTwoTone,
  DotChartOutlined,
  DoubleLeftOutlined,
  DoubleRightOutlined,
  DownOutlined,
  DownloadOutlined,
  EditFilled,
  EditOutlined,
  EditTwoTone,
  ExclamationCircleFilled,
  ExclamationCircleOutlined,
  ExclamationCircleTwoTone,
  EyeFilled,
  EyeInvisibleOutlined,
  EyeOutlined,
  EyeTwoTone,
  FileFilled,
  FileOutlined,
  FileTextFilled,
  FileTextOutlined,
  FileTextTwoTone,
  FileTwoTone,
  FilterFilled,
  FilterOutlined,
  FilterTwoTone,
  FolderFilled,
  FolderOpenFilled,
  FolderOpenOutlined,
  FolderOpenTwoTone,
  FolderOutlined,
  FolderTwoTone,
  FormOutlined,
  FullscreenExitOutlined,
  FullscreenOutlined,
  getTwoToneColor,
  GithubFilled,
  GithubOutlined,
  GlobalOutlined,
  HeartFilled,
  HeartOutlined,
  HeartTwoTone,
  HomeFilled,
  HomeOutlined,
  HomeTwoTone,
  IconContextProvider,
  InfoCircleFilled,
  InfoCircleOutlined,
  InfoCircleTwoTone,
  ItalicOutlined,
  LeftOutlined,
  LineChartOutlined,
  LinkOutlined,
  LoadingOutlined,
  LockFilled,
  LockOutlined,
  LockTwoTone,
  LoginOutlined,
  LogoutOutlined,
  MailFilled,
  MailOutlined,
  MailTwoTone,
  MenuFoldOutlined,
  MenuOutlined,
  MenuUnfoldOutlined,
  MessageFilled,
  MessageOutlined,
  MessageTwoTone,
  MinusCircleFilled,
  MinusCircleOutlined,
  MinusCircleTwoTone,
  MinusOutlined,
  MoreOutlined,
  PieChartFilled,
  PieChartOutlined,
  PieChartTwoTone,
  PlusCircleFilled,
  PlusCircleOutlined,
  PlusCircleTwoTone,
  PlusOutlined,
  QuestionCircleFilled,
  QuestionCircleOutlined,
  QuestionCircleTwoTone,
  RadarChartOutlined,
  RedoOutlined,
  ReloadOutlined,
  RightOutlined,
  RocketFilled,
  RocketOutlined,
  RocketTwoTone,
  SafetyCertificateFilled,
  SafetyCertificateOutlined,
  SafetyCertificateTwoTone,
  SaveFilled,
  SaveOutlined,
  SaveTwoTone,
  ScissorOutlined,
  SearchOutlined,
  SendOutlined,
  SettingFilled,
  SettingOutlined,
  SettingTwoTone,
  setTwoToneColor,
  ShareAltOutlined,
  ShoppingCartOutlined,
  SmileFilled,
  SmileOutlined,
  SmileTwoTone,
  SortAscendingOutlined,
  SortDescendingOutlined,
  StarFilled,
  StarOutlined,
  StarTwoTone,
  SuiOutlined,
  SwapOutlined,
  SyncOutlined,
  TableOutlined,
  TagFilled,
  TagOutlined,
  TagTwoTone,
  TeamOutlined,
  ThunderboltFilled,
  ThunderboltOutlined,
  ThunderboltTwoTone,
  ToolFilled,
  ToolOutlined,
  ToolTwoTone,
  UnderlineOutlined,
  UndoOutlined,
  UnlockFilled,
  UnlockOutlined,
  UnlockTwoTone,
  UpOutlined,
  UploadOutlined,
  UserAddOutlined,
  UserOutlined,
  WarningFilled,
  WarningOutlined,
  WarningTwoTone,
  WindowsFilled,
  WindowsOutlined,
  ZoomInOutlined,
  ZoomOutOutlined,
  type AntdIconProps,
  type CustomIconComponentProps,
} from "@s-design/sui-icons";
import { copyToClipboard } from "../../utils";
import { t } from "../../state";
import type { ComponentDoc } from "../types";

type IconTheme = "outlined" | "filled" | "twotone";
type IconCategory =
  | "all"
  | "direction"
  | "suggestion"
  | "editor"
  | "data"
  | "brand"
  | "application";

interface IconEntry {
  name: string;
  theme: IconTheme;
  category: Exclude<IconCategory, "all">;
  component: Component<AntdIconProps>;
}

const ICON_ENTRIES: IconEntry[] = [
  // Direction
  { name: "UpOutlined", theme: "outlined", category: "direction", component: UpOutlined },
  { name: "DownOutlined", theme: "outlined", category: "direction", component: DownOutlined },
  { name: "LeftOutlined", theme: "outlined", category: "direction", component: LeftOutlined },
  { name: "RightOutlined", theme: "outlined", category: "direction", component: RightOutlined },
  { name: "ArrowUpOutlined", theme: "outlined", category: "direction", component: ArrowUpOutlined },
  {
    name: "ArrowDownOutlined",
    theme: "outlined",
    category: "direction",
    component: ArrowDownOutlined,
  },
  {
    name: "ArrowLeftOutlined",
    theme: "outlined",
    category: "direction",
    component: ArrowLeftOutlined,
  },
  {
    name: "ArrowRightOutlined",
    theme: "outlined",
    category: "direction",
    component: ArrowRightOutlined,
  },
  {
    name: "DoubleLeftOutlined",
    theme: "outlined",
    category: "direction",
    component: DoubleLeftOutlined,
  },
  {
    name: "DoubleRightOutlined",
    theme: "outlined",
    category: "direction",
    component: DoubleRightOutlined,
  },
  { name: "SwapOutlined", theme: "outlined", category: "direction", component: SwapOutlined },
  { name: "LoginOutlined", theme: "outlined", category: "direction", component: LoginOutlined },
  { name: "LogoutOutlined", theme: "outlined", category: "direction", component: LogoutOutlined },
  {
    name: "MenuFoldOutlined",
    theme: "outlined",
    category: "direction",
    component: MenuFoldOutlined,
  },
  {
    name: "MenuUnfoldOutlined",
    theme: "outlined",
    category: "direction",
    component: MenuUnfoldOutlined,
  },
  {
    name: "FullscreenOutlined",
    theme: "outlined",
    category: "direction",
    component: FullscreenOutlined,
  },
  {
    name: "FullscreenExitOutlined",
    theme: "outlined",
    category: "direction",
    component: FullscreenExitOutlined,
  },
  {
    name: "ArrowsAltOutlined",
    theme: "outlined",
    category: "direction",
    component: ArrowsAltOutlined,
  },

  // Suggestion
  { name: "PlusOutlined", theme: "outlined", category: "suggestion", component: PlusOutlined },
  { name: "MinusOutlined", theme: "outlined", category: "suggestion", component: MinusOutlined },
  { name: "CheckOutlined", theme: "outlined", category: "suggestion", component: CheckOutlined },
  { name: "CloseOutlined", theme: "outlined", category: "suggestion", component: CloseOutlined },
  {
    name: "PlusCircleOutlined",
    theme: "outlined",
    category: "suggestion",
    component: PlusCircleOutlined,
  },
  {
    name: "MinusCircleOutlined",
    theme: "outlined",
    category: "suggestion",
    component: MinusCircleOutlined,
  },
  {
    name: "CheckCircleOutlined",
    theme: "outlined",
    category: "suggestion",
    component: CheckCircleOutlined,
  },
  {
    name: "CloseCircleOutlined",
    theme: "outlined",
    category: "suggestion",
    component: CloseCircleOutlined,
  },
  {
    name: "InfoCircleOutlined",
    theme: "outlined",
    category: "suggestion",
    component: InfoCircleOutlined,
  },
  {
    name: "ExclamationCircleOutlined",
    theme: "outlined",
    category: "suggestion",
    component: ExclamationCircleOutlined,
  },
  {
    name: "QuestionCircleOutlined",
    theme: "outlined",
    category: "suggestion",
    component: QuestionCircleOutlined,
  },
  {
    name: "WarningOutlined",
    theme: "outlined",
    category: "suggestion",
    component: WarningOutlined,
  },
  {
    name: "ClockCircleOutlined",
    theme: "outlined",
    category: "suggestion",
    component: ClockCircleOutlined,
  },
  {
    name: "PlusCircleFilled",
    theme: "filled",
    category: "suggestion",
    component: PlusCircleFilled,
  },
  {
    name: "MinusCircleFilled",
    theme: "filled",
    category: "suggestion",
    component: MinusCircleFilled,
  },
  {
    name: "CheckCircleFilled",
    theme: "filled",
    category: "suggestion",
    component: CheckCircleFilled,
  },
  {
    name: "CloseCircleFilled",
    theme: "filled",
    category: "suggestion",
    component: CloseCircleFilled,
  },
  {
    name: "InfoCircleFilled",
    theme: "filled",
    category: "suggestion",
    component: InfoCircleFilled,
  },
  {
    name: "ExclamationCircleFilled",
    theme: "filled",
    category: "suggestion",
    component: ExclamationCircleFilled,
  },
  {
    name: "QuestionCircleFilled",
    theme: "filled",
    category: "suggestion",
    component: QuestionCircleFilled,
  },
  { name: "WarningFilled", theme: "filled", category: "suggestion", component: WarningFilled },
  {
    name: "ClockCircleFilled",
    theme: "filled",
    category: "suggestion",
    component: ClockCircleFilled,
  },
  {
    name: "PlusCircleTwoTone",
    theme: "twotone",
    category: "suggestion",
    component: PlusCircleTwoTone,
  },
  {
    name: "MinusCircleTwoTone",
    theme: "twotone",
    category: "suggestion",
    component: MinusCircleTwoTone,
  },
  {
    name: "CheckCircleTwoTone",
    theme: "twotone",
    category: "suggestion",
    component: CheckCircleTwoTone,
  },
  {
    name: "CloseCircleTwoTone",
    theme: "twotone",
    category: "suggestion",
    component: CloseCircleTwoTone,
  },
  {
    name: "InfoCircleTwoTone",
    theme: "twotone",
    category: "suggestion",
    component: InfoCircleTwoTone,
  },
  {
    name: "ExclamationCircleTwoTone",
    theme: "twotone",
    category: "suggestion",
    component: ExclamationCircleTwoTone,
  },
  {
    name: "QuestionCircleTwoTone",
    theme: "twotone",
    category: "suggestion",
    component: QuestionCircleTwoTone,
  },
  { name: "WarningTwoTone", theme: "twotone", category: "suggestion", component: WarningTwoTone },
  {
    name: "ClockCircleTwoTone",
    theme: "twotone",
    category: "suggestion",
    component: ClockCircleTwoTone,
  },

  // Editor
  { name: "EditOutlined", theme: "outlined", category: "editor", component: EditOutlined },
  { name: "CopyOutlined", theme: "outlined", category: "editor", component: CopyOutlined },
  { name: "ScissorOutlined", theme: "outlined", category: "editor", component: ScissorOutlined },
  { name: "DeleteOutlined", theme: "outlined", category: "editor", component: DeleteOutlined },
  { name: "FormOutlined", theme: "outlined", category: "editor", component: FormOutlined },
  { name: "BoldOutlined", theme: "outlined", category: "editor", component: BoldOutlined },
  { name: "ItalicOutlined", theme: "outlined", category: "editor", component: ItalicOutlined },
  {
    name: "UnderlineOutlined",
    theme: "outlined",
    category: "editor",
    component: UnderlineOutlined,
  },
  { name: "UndoOutlined", theme: "outlined", category: "editor", component: UndoOutlined },
  { name: "RedoOutlined", theme: "outlined", category: "editor", component: RedoOutlined },
  { name: "ZoomInOutlined", theme: "outlined", category: "editor", component: ZoomInOutlined },
  { name: "ZoomOutOutlined", theme: "outlined", category: "editor", component: ZoomOutOutlined },
  {
    name: "SortAscendingOutlined",
    theme: "outlined",
    category: "editor",
    component: SortAscendingOutlined,
  },
  {
    name: "SortDescendingOutlined",
    theme: "outlined",
    category: "editor",
    component: SortDescendingOutlined,
  },
  { name: "EditFilled", theme: "filled", category: "editor", component: EditFilled },
  { name: "CopyFilled", theme: "filled", category: "editor", component: CopyFilled },
  { name: "DeleteFilled", theme: "filled", category: "editor", component: DeleteFilled },
  { name: "EditTwoTone", theme: "twotone", category: "editor", component: EditTwoTone },
  { name: "CopyTwoTone", theme: "twotone", category: "editor", component: CopyTwoTone },
  { name: "DeleteTwoTone", theme: "twotone", category: "editor", component: DeleteTwoTone },

  // Data
  { name: "AreaChartOutlined", theme: "outlined", category: "data", component: AreaChartOutlined },
  { name: "PieChartOutlined", theme: "outlined", category: "data", component: PieChartOutlined },
  { name: "BarChartOutlined", theme: "outlined", category: "data", component: BarChartOutlined },
  { name: "DotChartOutlined", theme: "outlined", category: "data", component: DotChartOutlined },
  { name: "LineChartOutlined", theme: "outlined", category: "data", component: LineChartOutlined },
  {
    name: "RadarChartOutlined",
    theme: "outlined",
    category: "data",
    component: RadarChartOutlined,
  },
  { name: "TableOutlined", theme: "outlined", category: "data", component: TableOutlined },
  { name: "PieChartFilled", theme: "filled", category: "data", component: PieChartFilled },
  { name: "PieChartTwoTone", theme: "twotone", category: "data", component: PieChartTwoTone },

  // Brand & Logos
  { name: "SuiOutlined", theme: "outlined", category: "brand", component: SuiOutlined },
  { name: "AntDesignOutlined", theme: "outlined", category: "brand", component: AntDesignOutlined },
  { name: "GithubOutlined", theme: "outlined", category: "brand", component: GithubOutlined },
  { name: "AppleOutlined", theme: "outlined", category: "brand", component: AppleOutlined },
  { name: "AndroidOutlined", theme: "outlined", category: "brand", component: AndroidOutlined },
  { name: "WindowsOutlined", theme: "outlined", category: "brand", component: WindowsOutlined },
  { name: "GithubFilled", theme: "filled", category: "brand", component: GithubFilled },
  { name: "AppleFilled", theme: "filled", category: "brand", component: AppleFilled },
  { name: "AndroidFilled", theme: "filled", category: "brand", component: AndroidFilled },
  { name: "WindowsFilled", theme: "filled", category: "brand", component: WindowsFilled },

  // Application
  { name: "HomeOutlined", theme: "outlined", category: "application", component: HomeOutlined },
  {
    name: "SettingOutlined",
    theme: "outlined",
    category: "application",
    component: SettingOutlined,
  },
  { name: "SearchOutlined", theme: "outlined", category: "application", component: SearchOutlined },
  { name: "MenuOutlined", theme: "outlined", category: "application", component: MenuOutlined },
  { name: "MoreOutlined", theme: "outlined", category: "application", component: MoreOutlined },
  { name: "UserOutlined", theme: "outlined", category: "application", component: UserOutlined },
  {
    name: "UserAddOutlined",
    theme: "outlined",
    category: "application",
    component: UserAddOutlined,
  },
  { name: "TeamOutlined", theme: "outlined", category: "application", component: TeamOutlined },
  { name: "BellOutlined", theme: "outlined", category: "application", component: BellOutlined },
  { name: "MailOutlined", theme: "outlined", category: "application", component: MailOutlined },
  {
    name: "MessageOutlined",
    theme: "outlined",
    category: "application",
    component: MessageOutlined,
  },
  {
    name: "CalendarOutlined",
    theme: "outlined",
    category: "application",
    component: CalendarOutlined,
  },
  { name: "CloudOutlined", theme: "outlined", category: "application", component: CloudOutlined },
  { name: "CodeOutlined", theme: "outlined", category: "application", component: CodeOutlined },
  {
    name: "DatabaseOutlined",
    theme: "outlined",
    category: "application",
    component: DatabaseOutlined,
  },
  {
    name: "DashboardOutlined",
    theme: "outlined",
    category: "application",
    component: DashboardOutlined,
  },
  { name: "FileOutlined", theme: "outlined", category: "application", component: FileOutlined },
  {
    name: "FileTextOutlined",
    theme: "outlined",
    category: "application",
    component: FileTextOutlined,
  },
  { name: "FolderOutlined", theme: "outlined", category: "application", component: FolderOutlined },
  {
    name: "FolderOpenOutlined",
    theme: "outlined",
    category: "application",
    component: FolderOpenOutlined,
  },
  { name: "FilterOutlined", theme: "outlined", category: "application", component: FilterOutlined },
  { name: "EyeOutlined", theme: "outlined", category: "application", component: EyeOutlined },
  {
    name: "EyeInvisibleOutlined",
    theme: "outlined",
    category: "application",
    component: EyeInvisibleOutlined,
  },
  { name: "HeartOutlined", theme: "outlined", category: "application", component: HeartOutlined },
  { name: "StarOutlined", theme: "outlined", category: "application", component: StarOutlined },
  { name: "SmileOutlined", theme: "outlined", category: "application", component: SmileOutlined },
  { name: "LockOutlined", theme: "outlined", category: "application", component: LockOutlined },
  { name: "UnlockOutlined", theme: "outlined", category: "application", component: UnlockOutlined },
  { name: "LinkOutlined", theme: "outlined", category: "application", component: LinkOutlined },
  { name: "GlobalOutlined", theme: "outlined", category: "application", component: GlobalOutlined },
  {
    name: "DownloadOutlined",
    theme: "outlined",
    category: "application",
    component: DownloadOutlined,
  },
  { name: "UploadOutlined", theme: "outlined", category: "application", component: UploadOutlined },
  { name: "ReloadOutlined", theme: "outlined", category: "application", component: ReloadOutlined },
  { name: "SyncOutlined", theme: "outlined", category: "application", component: SyncOutlined },
  {
    name: "LoadingOutlined",
    theme: "outlined",
    category: "application",
    component: LoadingOutlined,
  },
  { name: "SaveOutlined", theme: "outlined", category: "application", component: SaveOutlined },
  { name: "SendOutlined", theme: "outlined", category: "application", component: SendOutlined },
  {
    name: "ShareAltOutlined",
    theme: "outlined",
    category: "application",
    component: ShareAltOutlined,
  },
  {
    name: "ShoppingCartOutlined",
    theme: "outlined",
    category: "application",
    component: ShoppingCartOutlined,
  },
  { name: "TagOutlined", theme: "outlined", category: "application", component: TagOutlined },
  { name: "ToolOutlined", theme: "outlined", category: "application", component: ToolOutlined },
  {
    name: "ThunderboltOutlined",
    theme: "outlined",
    category: "application",
    component: ThunderboltOutlined,
  },
  { name: "RocketOutlined", theme: "outlined", category: "application", component: RocketOutlined },
  {
    name: "SafetyCertificateOutlined",
    theme: "outlined",
    category: "application",
    component: SafetyCertificateOutlined,
  },
  {
    name: "AccountBookOutlined",
    theme: "outlined",
    category: "application",
    component: AccountBookOutlined,
  },
  { name: "AlertOutlined", theme: "outlined", category: "application", component: AlertOutlined },
  { name: "ApiOutlined", theme: "outlined", category: "application", component: ApiOutlined },
  {
    name: "AppstoreOutlined",
    theme: "outlined",
    category: "application",
    component: AppstoreOutlined,
  },
  { name: "BookOutlined", theme: "outlined", category: "application", component: BookOutlined },
  { name: "HomeFilled", theme: "filled", category: "application", component: HomeFilled },
  { name: "SettingFilled", theme: "filled", category: "application", component: SettingFilled },
  { name: "BellFilled", theme: "filled", category: "application", component: BellFilled },
  { name: "MailFilled", theme: "filled", category: "application", component: MailFilled },
  { name: "MessageFilled", theme: "filled", category: "application", component: MessageFilled },
  { name: "CalendarFilled", theme: "filled", category: "application", component: CalendarFilled },
  { name: "CloudFilled", theme: "filled", category: "application", component: CloudFilled },
  { name: "CodeFilled", theme: "filled", category: "application", component: CodeFilled },
  { name: "DatabaseFilled", theme: "filled", category: "application", component: DatabaseFilled },
  { name: "DashboardFilled", theme: "filled", category: "application", component: DashboardFilled },
  { name: "FileFilled", theme: "filled", category: "application", component: FileFilled },
  { name: "FileTextFilled", theme: "filled", category: "application", component: FileTextFilled },
  { name: "FolderFilled", theme: "filled", category: "application", component: FolderFilled },
  {
    name: "FolderOpenFilled",
    theme: "filled",
    category: "application",
    component: FolderOpenFilled,
  },
  { name: "FilterFilled", theme: "filled", category: "application", component: FilterFilled },
  { name: "EyeFilled", theme: "filled", category: "application", component: EyeFilled },
  { name: "HeartFilled", theme: "filled", category: "application", component: HeartFilled },
  { name: "StarFilled", theme: "filled", category: "application", component: StarFilled },
  { name: "SmileFilled", theme: "filled", category: "application", component: SmileFilled },
  { name: "LockFilled", theme: "filled", category: "application", component: LockFilled },
  { name: "UnlockFilled", theme: "filled", category: "application", component: UnlockFilled },
  { name: "SaveFilled", theme: "filled", category: "application", component: SaveFilled },
  { name: "TagFilled", theme: "filled", category: "application", component: TagFilled },
  { name: "ToolFilled", theme: "filled", category: "application", component: ToolFilled },
  {
    name: "ThunderboltFilled",
    theme: "filled",
    category: "application",
    component: ThunderboltFilled,
  },
  { name: "RocketFilled", theme: "filled", category: "application", component: RocketFilled },
  {
    name: "SafetyCertificateFilled",
    theme: "filled",
    category: "application",
    component: SafetyCertificateFilled,
  },
  {
    name: "AccountBookFilled",
    theme: "filled",
    category: "application",
    component: AccountBookFilled,
  },
  { name: "AlertFilled", theme: "filled", category: "application", component: AlertFilled },
  { name: "ApiFilled", theme: "filled", category: "application", component: ApiFilled },
  { name: "AppstoreFilled", theme: "filled", category: "application", component: AppstoreFilled },
  { name: "BookFilled", theme: "filled", category: "application", component: BookFilled },
  { name: "HomeTwoTone", theme: "twotone", category: "application", component: HomeTwoTone },
  { name: "SettingTwoTone", theme: "twotone", category: "application", component: SettingTwoTone },
  { name: "BellTwoTone", theme: "twotone", category: "application", component: BellTwoTone },
  { name: "MailTwoTone", theme: "twotone", category: "application", component: MailTwoTone },
  { name: "MessageTwoTone", theme: "twotone", category: "application", component: MessageTwoTone },
  {
    name: "CalendarTwoTone",
    theme: "twotone",
    category: "application",
    component: CalendarTwoTone,
  },
  { name: "CloudTwoTone", theme: "twotone", category: "application", component: CloudTwoTone },
  { name: "CodeTwoTone", theme: "twotone", category: "application", component: CodeTwoTone },
  {
    name: "DatabaseTwoTone",
    theme: "twotone",
    category: "application",
    component: DatabaseTwoTone,
  },
  {
    name: "DashboardTwoTone",
    theme: "twotone",
    category: "application",
    component: DashboardTwoTone,
  },
  { name: "FileTwoTone", theme: "twotone", category: "application", component: FileTwoTone },
  {
    name: "FileTextTwoTone",
    theme: "twotone",
    category: "application",
    component: FileTextTwoTone,
  },
  { name: "FolderTwoTone", theme: "twotone", category: "application", component: FolderTwoTone },
  {
    name: "FolderOpenTwoTone",
    theme: "twotone",
    category: "application",
    component: FolderOpenTwoTone,
  },
  { name: "FilterTwoTone", theme: "twotone", category: "application", component: FilterTwoTone },
  { name: "EyeTwoTone", theme: "twotone", category: "application", component: EyeTwoTone },
  { name: "HeartTwoTone", theme: "twotone", category: "application", component: HeartTwoTone },
  { name: "StarTwoTone", theme: "twotone", category: "application", component: StarTwoTone },
  { name: "SmileTwoTone", theme: "twotone", category: "application", component: SmileTwoTone },
  { name: "LockTwoTone", theme: "twotone", category: "application", component: LockTwoTone },
  { name: "UnlockTwoTone", theme: "twotone", category: "application", component: UnlockTwoTone },
  { name: "SaveTwoTone", theme: "twotone", category: "application", component: SaveTwoTone },
  { name: "TagTwoTone", theme: "twotone", category: "application", component: TagTwoTone },
  { name: "ToolTwoTone", theme: "twotone", category: "application", component: ToolTwoTone },
  {
    name: "ThunderboltTwoTone",
    theme: "twotone",
    category: "application",
    component: ThunderboltTwoTone,
  },
  { name: "RocketTwoTone", theme: "twotone", category: "application", component: RocketTwoTone },
  {
    name: "SafetyCertificateTwoTone",
    theme: "twotone",
    category: "application",
    component: SafetyCertificateTwoTone,
  },
  {
    name: "AccountBookTwoTone",
    theme: "twotone",
    category: "application",
    component: AccountBookTwoTone,
  },
  { name: "AlertTwoTone", theme: "twotone", category: "application", component: AlertTwoTone },
  { name: "ApiTwoTone", theme: "twotone", category: "application", component: ApiTwoTone },
  {
    name: "AppstoreTwoTone",
    theme: "twotone",
    category: "application",
    component: AppstoreTwoTone,
  },
  { name: "BookTwoTone", theme: "twotone", category: "application", component: BookTwoTone },
];

const HeartSvg = (props: CustomIconComponentProps) => (
  <svg
    width={props.width}
    height={props.height}
    fill={props.fill}
    class={props.class}
    style={props.style}
    viewBox="0 0 1024 1024"
  >
    <path d="M923 283.6a260.04 260.04 0 0 0-56.9-82.8 264.4 264.4 0 0 0-84-55.5A265.34 265.34 0 0 0 679.7 125c-49.3 0-97.4 13.5-139.2 39-10 6.1-19.5 12.8-28.5 20.1-9-7.3-18.5-14-28.5-20.1-41.8-25.5-89.9-39-139.2-39-35.5 0-69.9 6.8-102.4 20.3-31.4 13-59.7 31.7-84 55.5a258.44 258.44 0 0 0-56.9 82.8c-13.9 32.3-21 66.6-21 101.9 0 33.3 6.8 68 20.3 103.3 11.3 29.5 27.5 60.1 48.2 91 32.8 48.9 77.9 99.9 133.9 151.6 92.8 85.7 184.7 144.9 188.6 147.3l23.7 15.2c10.5 6.7 24 6.7 34.5 0l23.7-15.2c3.9-2.5 95.7-61.6 188.6-147.3 56-51.7 101.1-102.7 133.9-151.6 20.7-30.9 37-61.5 48.2-91 13.5-35.3 20.3-70 20.3-103.3.1-35.3-7-69.6-20.9-101.9z" />
  </svg>
);

const IconFontDemo = createFromIconfontCN({
  scriptUrl: [],
  extraCommonProps: { class: "demo-iconfont" },
});

const handleCopyIcon = async (name: string) => {
  const snippet = `<${name} />`;
  await copyToClipboard(snippet);
  message.success(t(`已复制 ${snippet}`, `Copied ${snippet}`));
};

function IconGalleryDemo() {
  const [theme, setTheme] = createSignal<IconTheme>("outlined");
  const [category, setCategory] = createSignal<IconCategory>("all");
  const [query, setQuery] = createSignal("");

  const filtered = createMemo(() => {
    const q = query().trim().toLowerCase();
    return ICON_ENTRIES.filter((entry) => {
      if (entry.theme !== theme()) return false;
      if (category() !== "all" && entry.category !== category()) return false;
      if (q && !entry.name.toLowerCase().includes(q)) return false;
      return true;
    });
  });

  return (
    <Flex vertical gap="middle">
      <Flex wrap gap="small" align="center" justify="space-between">
        <Segmented
          value={theme()}
          onChange={(v) => setTheme(v as IconTheme)}
          options={[
            { label: t("线框风格", "Outlined"), value: "outlined" },
            { label: t("实底风格", "Filled"), value: "filled" },
            { label: t("双色风格", "TwoTone"), value: "twotone" },
          ]}
        />
        <Input
          allowClear
          style={{ width: "260px", "max-width": "100%" }}
          placeholder={t("搜索图标名称，如 Home / Check", "Search icons, e.g. Home / Check")}
          prefix={<SearchOutlined />}
          value={query()}
          onInput={(e) => setQuery(e.currentTarget.value)}
        />
      </Flex>

      <Space wrap size={[6, 6]}>
        <For
          each={
            [
              { value: "all", zh: "全部", en: "All" },
              { value: "direction", zh: "方向性", en: "Direction" },
              { value: "suggestion", zh: "提示建议性", en: "Suggestion" },
              { value: "editor", zh: "编辑类", en: "Editor" },
              { value: "data", zh: "数据类", en: "Data" },
              { value: "brand", zh: "品牌和标识", en: "Brand" },
              { value: "application", zh: "网站通用", en: "Application" },
            ] as const
          }
        >
          {(cat) => (
            <Button
              size="small"
              type={category() === cat.value ? "primary" : "default"}
              onClick={() => setCategory(cat.value)}
            >
              {t(cat.zh, cat.en)}
            </Button>
          )}
        </For>
      </Space>

      <Show
        when={filtered().length > 0}
        fallback={<Empty description={t("未找到匹配图标", "No matching icons")} />}
      >
        <div
          style={{
            display: "grid",
            "grid-template-columns": "repeat(auto-fill, minmax(128px, 1fr))",
            gap: "8px",
          }}
        >
          <For each={filtered()}>
            {(entry) => {
              const IconComp = entry.component;
              return (
                <button
                  type="button"
                  onClick={() => handleCopyIcon(entry.name)}
                  style={{
                    display: "flex",
                    "flex-direction": "column",
                    "align-items": "center",
                    "justify-content": "center",
                    gap: "8px",
                    padding: "14px 8px",
                    border: "1px solid var(--s-color-border-secondary)",
                    "border-radius": "var(--s-radius)",
                    background: "var(--s-color-bg-container)",
                    color: "var(--s-color-text)",
                    cursor: "pointer",
                  }}
                >
                  <IconComp style={{ "font-size": "24px" }} />
                  <span
                    style={{
                      "font-size": "11px",
                      color: "var(--s-color-text-secondary)",
                      "word-break": "break-word",
                      "text-align": "center",
                    }}
                  >
                    {entry.name}
                  </span>
                </button>
              );
            }}
          </For>
        </div>
      </Show>
      <Typography.Text type="secondary" style={{ "font-size": "12px" }}>
        {t(
          `当前显示 ${filtered().length} 个常用图标；sui-icons 共内置 848+ 个 Ant Design 图标组件，支持全部按需导入。`,
          `Showing ${filtered().length} curated icons. sui-icons ships 848+ tree-shakeable Ant Design icon components.`
        )}
      </Typography.Text>
    </Flex>
  );
}

function TwoToneDemo() {
  const [globalColor, setGlobalColor] = createSignal("#1677ff");

  const applyGlobal = (color: string) => {
    setGlobalColor(color);
    setTwoToneColor(color);
  };

  return (
    <Flex vertical gap="middle">
      <Space wrap align="center">
        <Typography.Text>{t("全局双色主色：", "Global two-tone color:")}</Typography.Text>
        <For each={["#1677ff", "#eb2f96", "#52c41a", "#fa541c", "#722ed1"]}>
          {(hex) => (
            <Button
              size="small"
              type={globalColor() === hex ? "primary" : "default"}
              onClick={() => applyGlobal(hex)}
            >
              {hex}
            </Button>
          )}
        </For>
        <Tag color="blue">{String(getTwoToneColor())}</Tag>
      </Space>
      <Space size="large" wrap style={{ "font-size": "28px" }}>
        <SmileTwoTone />
        <HeartTwoTone twoToneColor="#eb2f96" />
        <CheckCircleTwoTone twoToneColor="#52c41a" />
        <SettingTwoTone twoToneColor={["#722ed1", "#d3adf7"]} />
      </Space>
    </Flex>
  );
}

export const iconDoc: ComponentDoc = {
  name: "Icon",
  slug: "icon",
  category: "general",
  importName: "Icon",
  subComponents: [
    "createFromIconfontCN",
    "setTwoToneColor",
    "getTwoToneColor",
    "IconContextProvider",
  ],
  title: { zh: "图标", en: "Icon" },
  description: {
    zh: "语义化的矢量图形组件，由配套独立包 sui-icons 提供，API 与图标命名完全对齐 Antdv Next（@antdv-next/icons），内置 848+ 个线框、实底与双色图标。",
    en: "Semantic vector icons provided by the companion sui-icons package, matching Antdv Next (@antdv-next/icons) with 848+ Outlined, Filled, and TwoTone icons.",
  },
  whenToUse: {
    zh: [
      "需要在按钮、导航、表单、状态提示或数据表格中表达清晰的操作与状态语义时。",
      "需要按需引入 Ant Design 标准线框、实底、双色图标或通过 iconfont.cn 加载自定义矢量符号时。",
      "需要将自定义 SVG 封装为统一的图标组件并复用旋转、旋转加载（spin）与无障碍属性时。",
    ],
    en: [
      "When conveying clear action or status meaning in buttons, navigation, forms, alerts, or tables.",
      "When importing tree-shakeable Outlined, Filled, or TwoTone Ant Design icons or loading iconfont.cn symbols.",
      "When wrapping custom SVGs with consistent sizing, spin animation, rotation, and accessibility.",
    ],
  },
  howToUse: {
    description: {
      zh: "安装配套包 sui-icons，并按需导入具体图标组件或核心工具方法。",
      en: "Install the companion sui-icons package and import icon components on demand.",
    },
    code: `pnpm add @s-design/sui-icons

import Icon, {
  HomeOutlined,
  SettingFilled,
  SmileTwoTone,
  createFromIconfontCN,
  setTwoToneColor,
} from "@s-design/sui-icons";

export function App() {
  return (
    <>
      <HomeOutlined />
      <SettingFilled rotate={90} />
      <SmileTwoTone twoToneColor="#eb2f96" />
    </>
  );
}`,
  },
  demos: [
    {
      id: "icon-gallery",
      title: { zh: "图标列表", en: "Icon Gallery" },
      description: {
        zh: "支持切换线框、实底与双色风格，按分类筛选或搜索图标名称，点击即可复制 JSX 代码。",
        en: "Switch between Outlined, Filled, and TwoTone styles, filter by category, search by name, and click any icon to copy its JSX.",
      },
      code: `import { HomeOutlined, SettingFilled, SmileTwoTone } from "@s-design/sui-icons";

export function IconListDemo() {
  return (
    <div style={{ display: "flex", gap: "16px", "font-size": "24px" }}>
      <HomeOutlined />
      <SettingFilled />
      <SmileTwoTone />
    </div>
  );
}`,
      render: () => <IconGalleryDemo />,
    },
    {
      id: "basic",
      title: { zh: "基本用法", en: "Basic Usage" },
      description: {
        zh: "展示常用图标、spin 旋转动画、LoadingOutlined 自动旋转以及 rotate 角度旋转。",
        en: "Basic icons with spin animation, automatic spin on LoadingOutlined, and custom rotate angles.",
      },
      code: `import { Space } from "@s-design/sui";
import {
  HomeOutlined,
  LoadingOutlined,
  SettingFilled,
  SmileOutlined,
  SyncOutlined,
} from "@s-design/sui-icons";

export function BasicIconDemo() {
  return (
    <Space size="large" style={{ "font-size": "24px" }}>
      <HomeOutlined />
      <SettingFilled />
      <SmileOutlined />
      <SyncOutlined spin />
      <SmileOutlined rotate={180} />
      <LoadingOutlined />
    </Space>
  );
}`,
      render: () => (
        <Space size="large" wrap style={{ "font-size": "24px" }}>
          <HomeOutlined />
          <SettingFilled />
          <SmileOutlined />
          <SyncOutlined spin />
          <SmileOutlined rotate={180} />
          <LoadingOutlined />
        </Space>
      ),
    },
    {
      id: "two-tone",
      title: { zh: "多色图标", en: "Two-tone Icons" },
      description: {
        zh: "双色图标支持通过 twoToneColor 设置单色或 [主色, 辅色] 元组，也支持通过 setTwoToneColor 响应式修改全局默认双色主色。",
        en: "Customize TwoTone icons per instance via twoToneColor (string or [primary, secondary] tuple) or globally via setTwoToneColor.",
      },
      code: `import { Space } from "@s-design/sui";
import {
  CheckCircleTwoTone,
  HeartTwoTone,
  SettingTwoTone,
  SmileTwoTone,
  setTwoToneColor,
} from "@s-design/sui-icons";

setTwoToneColor("#1677ff");

export function TwoToneDemo() {
  return (
    <Space size="large" style={{ "font-size": "28px" }}>
      <SmileTwoTone />
      <HeartTwoTone twoToneColor="#eb2f96" />
      <CheckCircleTwoTone twoToneColor="#52c41a" />
      <SettingTwoTone twoToneColor={["#722ed1", "#d3adf7"]} />
    </Space>
  );
}`,
      render: () => <TwoToneDemo />,
    },
    {
      id: "custom",
      title: { zh: "自定义 SVG 图标", en: "Custom SVG Icon" },
      description: {
        zh: "通过 Icon 的 component 属性或 children 插槽接入自定义 SVG，并复用旋转与颜色继承能力。",
        en: "Render custom SVG assets via the component prop or inline children with shared sizing, color inheritance, spin, and rotate.",
      },
      code: `import { Space } from "@s-design/sui";
import Icon, { SuiOutlined, type CustomIconComponentProps } from "@s-design/sui-icons";

const HeartSvg = (props: CustomIconComponentProps) => (
  <svg width={props.width} height={props.height} fill={props.fill} viewBox="0 0 1024 1024">
    <path d="M923 283.6c-13.4-31.1-32.6-58.9-56.9-82.8..." />
  </svg>
);

export function CustomIconDemo() {
  return (
    <Space size="large" style={{ "font-size": "26px" }}>
      <Icon component={HeartSvg} style={{ color: "#eb2f96" }} />
      <Icon component={HeartSvg} spin style={{ color: "#1677ff" }} />
      <SuiOutlined style={{ color: "#1677ff" }} />
      <Icon viewBox="0 0 24 24" style={{ color: "#52c41a" }}>
        <circle cx="12" cy="12" r="10" />
      </Icon>
    </Space>
  );
}`,
      render: () => (
        <Space size="large" wrap style={{ "font-size": "26px" }}>
          <Icon component={HeartSvg} style={{ color: "#eb2f96" }} />
          <Icon component={HeartSvg} spin style={{ color: "#1677ff" }} />
          <SuiOutlined style={{ color: "#1677ff" }} />
          <Icon viewBox="0 0 24 24" style={{ color: "#52c41a" }}>
            <circle cx="12" cy="12" r="10" />
          </Icon>
        </Space>
      ),
    },
    {
      id: "iconfont",
      title: { zh: "使用 iconfont.cn", en: "Use iconfont.cn" },
      description: {
        zh: "调用 createFromIconfontCN({ scriptUrl }) 即可加载一个或多个来自 iconfont.cn 的 SVG Symbol 资源，并自动去重。",
        en: "Use createFromIconfontCN({ scriptUrl }) to load one or more deduplicated SVG symbol scripts from iconfont.cn.",
      },
      code: `import { Space } from "@s-design/sui";
import { createFromIconfontCN } from "@s-design/sui-icons";

const IconFont = createFromIconfontCN({
  scriptUrl: [
    "//at.alicdn.com/t/font_1788044_0dwu4guekcwr.js",
    "//at.alicdn.com/t/font_1788592_a5xf2bdic3u.js",
  ],
  extraCommonProps: { class: "my-iconfont" },
});

export function IconFontDemo() {
  return (
    <Space size="large" style={{ "font-size": "24px" }}>
      <IconFont type="icon-tuichu" />
      <IconFont type="icon-facebook" style={{ color: "#1877f2" }} />
      <IconFont type="icon-twitter" />
    </Space>
  );
}`,
      render: () => (
        <Card size="small">
          <Flex align="center" gap="middle" wrap>
            <IconFontDemo
              viewBox="0 0 24 24"
              type="icon-demo"
              style={{ "font-size": "24px", color: "#1677ff" }}
            >
              <path d="M12 2L15 9H22L16.5 13.5L18.5 21L12 16.5L5.5 21L7.5 13.5L2 9H9L12 2Z" />
            </IconFontDemo>
            <Typography.Text type="secondary">
              {t(
                "createFromIconfontCN 会自动向 document.body 注入 <script> 并去重；此处使用内联 SVG 演示零网络依赖。",
                "createFromIconfontCN injects deduplicated <script> tags into document.body; inline SVG fallback is shown here for offline preview."
              )}
            </Typography.Text>
          </Flex>
        </Card>
      ),
    },
    {
      id: "context",
      title: { zh: "自定义图标前缀与上下文", en: "IconContextProvider" },
      description: {
        zh: "通过 IconContextProvider 统一配置 prefixCls、rootClass、csp.nonce、layer 与 zeroRuntime。",
        en: "Configure prefixCls, rootClass, csp.nonce, layer, and zeroRuntime for a subtree via IconContextProvider.",
      },
      code: `import { Space } from "@s-design/sui";
import { HomeOutlined, IconContextProvider, SettingOutlined } from "@s-design/sui-icons";

export function ContextDemo() {
  return (
    <IconContextProvider prefixCls="sicon" rootClass="custom-icon-root">
      <Space size="large" style={{ "font-size": "24px" }}>
        <HomeOutlined />
        <SettingOutlined />
      </Space>
    </IconContextProvider>
  );
}`,
      render: () => (
        <IconContextProvider prefixCls="sicon" rootClass="custom-icon-root">
          <Space size="large" wrap style={{ "font-size": "24px" }}>
            <HomeOutlined />
            <SettingOutlined />
            <Tag color="blue">prefixCls=&quot;sicon&quot;</Tag>
          </Space>
        </IconContextProvider>
      ),
    },
  ],
  props: [
    {
      name: "class",
      description: { zh: "设置图标的样式名", en: "Custom CSS class name of the icon wrapper" },
      type: "string",
    },
    {
      name: "style",
      description: {
        zh: "设置图标的样式，例如 font-size 和 color",
        en: "Style properties of the icon, e.g. font-size and color",
      },
      type: "JSX.CSSProperties | string",
    },
    {
      name: "rotate",
      description: { zh: "图标旋转角度", en: "Rotate icon by n degrees" },
      type: "number",
    },
    {
      name: "spin",
      description: { zh: "是否有旋转动画", en: "Rotate icon with infinite animation" },
      type: "boolean",
      default: "false",
    },
    {
      name: "twoToneColor",
      description: {
        zh: "仅适用双色图标，设置双色图标的主要颜色或 [主色, 辅色]",
        en: "Primary color or [primary, secondary] tuple for TwoTone icons",
      },
      type: "string | [string, string]",
    },
    {
      name: "tabIndex",
      description: {
        zh: "设置图标 tabIndex，绑定 onClick 时默认为 -1",
        en: "tabIndex for the icon wrapper; defaults to -1 when onClick is provided",
      },
      type: "number",
    },
    {
      name: "onClick",
      description: { zh: "点击图标的回调", en: "Click event handler" },
      type: "(e: MouseEvent) => void",
    },
  ],
  extraTables: [
    {
      id: "icon-custom-api",
      title: { zh: "自定义 Icon", en: "Custom Icon" },
      props: [
        {
          name: "component",
          description: {
            zh: "控制如何渲染图标，通常是一个自定义根标签为 <svg> 的组件",
            en: "Component used to render the root <svg> element",
          },
          type: "Component<CustomIconComponentProps>",
        },
        {
          name: "viewBox",
          description: {
            zh: "内部 <svg> 元素的 viewBox 属性",
            en: "viewBox attribute for the inner <svg>",
          },
          type: "string",
        },
        {
          name: "ariaLabel",
          description: { zh: "无障碍标签", en: "Accessible aria-label for the icon" },
          type: "string",
        },
      ],
    },
    {
      id: "iconfont-api",
      title: { zh: "createFromIconfontCN", en: "createFromIconfontCN" },
      props: [
        {
          name: "scriptUrl",
          description: {
            zh: "iconfont.cn 项目在线生成的 js 地址，支持字符串或数组",
            en: "URL or URLs generated from iconfont.cn",
          },
          type: "string | string[]",
        },
        {
          name: "extraCommonProps",
          description: {
            zh: "给所有的 <Icon /> 组件设置额外的属性",
            en: "Extra common props passed to every generated IconFont instance",
          },
          type: "Record<string, unknown>",
        },
      ],
    },
    {
      id: "icon-context-api",
      title: { zh: "IconContextProvider", en: "IconContextProvider" },
      props: [
        {
          name: "prefixCls",
          description: { zh: "自定义图标类名前缀", en: "Custom class prefix for icons" },
          type: "string",
          default: '"anticon"',
        },
        {
          name: "rootClass",
          description: {
            zh: "统一追加到图标根节点的类名",
            en: "Extra class name applied to every icon root",
          },
          type: "string",
        },
        {
          name: "csp",
          description: { zh: "设置内容安全策略 nonce", en: "Content Security Policy nonce" },
          type: "{ nonce?: string }",
        },
        {
          name: "layer",
          description: {
            zh: "将自动注入的图标样式包裹到指定的 CSS @layer 中",
            en: "Wrap injected icon CSS in a CSS @layer",
          },
          type: "string",
        },
        {
          name: "zeroRuntime",
          description: { zh: "禁用运行时 <style> 注入", en: "Disable runtime <style> injection" },
          type: "boolean",
          default: "false",
        },
      ],
    },
  ],
  semanticSlots: [
    {
      slot: "root",
      description: {
        zh: '图标外层 <span role="img"> 元素（默认类名 .anticon）',
        en: 'Outer <span role="img"> icon wrapper (.anticon by default)',
      },
    },
  ],
  designTokens: [
    {
      name: "--s-primary",
      description: {
        zh: "双色图标默认主色参考值（默认 #1677ff）",
        en: "Default primary reference color for TwoTone icons",
      },
      type: "string",
      default: "#1677ff",
    },
  ],
  faq: [
    {
      question: {
        zh: "sui-icons 与 @antdv-next/icons 有什么关系？",
        en: "How does sui-icons relate to @antdv-next/icons?",
      },
      answer: {
        zh: "sui-icons 是专为 SolidJS 2.x 与 SUI 打造的配套图标库，基于 @ant-design/icons-svg 生成全部 848+ 个图标组件，并完整对齐 Antdv Next 的 Icon、createFromIconfontCN、setTwoToneColor/getTwoToneColor 与 IconContextProvider API。",
        en: "sui-icons is the companion icon package for SolidJS 2.x and SUI. It generates all 848+ icons from @ant-design/icons-svg and mirrors Antdv Next's Icon, createFromIconfontCN, setTwoToneColor/getTwoToneColor, and IconContextProvider APIs.",
      },
    },
    {
      question: {
        zh: "按需加载需要额外配置吗？",
        en: "Do I need extra bundler setup for tree-shaking?",
      },
      answer: {
        zh: '不需要。sui-icons 声明了 "sideEffects": false，直接 import { HomeOutlined } from "@s-design/sui-icons" 或从 "sui-icons/icons/HomeOutlined" 引入即可自动按需打包。',
        en: 'No. sui-icons declares "sideEffects": false, so named imports from "@s-design/sui-icons" or direct imports from "@s-design/sui-icons/icons/HomeOutlined" tree-shake cleanly.',
      },
    },
  ],
};
