import { createSignal, For } from "solid-js";
import {
  Avatar,
  Badge,
  Button,
  Card,
  Collapse,
  Descriptions,
  Empty,
  Flex,
  message,
  Segmented,
  Space,
  Tag,
} from "@sui";
import {
  BellIcon,
  CheckCircleFilled,
  CloseCircleFilled,
  ExclamationCircleFilled,
  FileTextIcon,
  InfoCircleFilled,
  PlusIcon,
  SearchIcon,
  SparklesIcon,
  UserIcon,
} from "_utils/icons";
import { t } from "../state";
import { calendarDoc } from "./components/calendar";
import { carouselDoc } from "./components/carousel";
import { imageDoc } from "./components/image";
import { listyDoc } from "./components/listy";
import { popoverDoc } from "./components/popover";
import { qrCodeDoc } from "./components/qr-code";
import { statisticDoc } from "./components/statistic";
import { tableDoc } from "./components/table";
import { timelineDoc } from "./components/timeline";
import { tooltipDoc } from "./components/tooltip";
import { tourDoc } from "./components/tour";
import { treeDoc } from "./components/tree";
import type { ComponentDoc } from "./types";

const SAMPLE_AVATAR_SVG =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80"><rect width="80" height="80" fill="#1677ff"/><circle cx="40" cy="30" r="14" fill="#fff"/><path d="M16 68c4-14 44-14 48 0" fill="#fff"/></svg>`
  );

export const displayDocs: ComponentDoc[] = [
  {
    name: "Avatar",
    slug: "avatar",
    category: "display",
    subComponents: ["Avatar.Group"],
    title: { zh: "头像", en: "Avatar" },
    description: {
      zh: "用来代表用户或事物，支持图片、图标、字符自适应缩放、加载失败回退以及 Avatar.Group Portal 浮层分组。",
      en: "Represents users or objects with image, icon, auto-scaling text, error fallback, and Avatar.Group overflow popovers.",
    },
    whenToUse: {
      zh: [
        "在导航栏、评论列表、卡片头部或成员列表中展示用户或实体标识时。",
        "需要在图片加载失败时优雅回退至字符或图标占位时。",
        "使用 Avatar.Group 紧凑展示多成员叠层，并在超出数量时弹出浮层查看全部。",
      ],
      en: [
        "To represent users or entities in navbars, comments, card headers, or member lists.",
        "When broken avatar images should fall back cleanly to characters or icons.",
        "With Avatar.Group to stack multiple members and reveal overflow avatars in a popover.",
      ],
    },
    howToUse: {
      description: {
        zh: "支持传入 src 图片地址、icon 图标或子文本，也可以通过 Avatar.Group 统一控制尺寸、形状和最大显示人数。",
        en: "Pass an image URL via src, an icon element, or short text children. Group multiple avatars with Avatar.Group.",
      },
      code: `import { Avatar, Space } from "sui";
import { UserIcon } from "_utils/icons";

export function App() {
  return (
    <Space size="middle">
      <Avatar icon={<UserIcon size={16} />} />
      <Avatar shape="square" size="large">
        SUI
      </Avatar>
    </Space>
  );
}`,
    },
    demos: [
      {
        id: "sizes-shapes",
        title: { zh: "形状与尺寸", en: "Sizes & Shapes" },
        description: {
          zh: "Antd 5 标准尺寸 24px / 32px / 40px 及任意数值。",
          en: "Exact Antd 5 sizes (24 / 32 / 40px) or custom numbers.",
        },
        code: `import { Avatar, Flex } from "sui";
import { UserIcon } from "_utils/icons";

export function AvatarSizesDemo() {
  return (
    <Flex gap="large" align="center" wrap>
      <Avatar size="small" icon={<UserIcon size={14} />} />
      <Avatar icon={<UserIcon size={16} />} />
      <Avatar size="large" icon={<UserIcon size={20} />} />
      <Avatar size={52} styles={{ root: { background: "var(--s-primary)" } }}>
        52
      </Avatar>
      <Avatar size="small" shape="square" icon={<UserIcon size={14} />} />
      <Avatar shape="square" icon={<UserIcon size={16} />} />
      <Avatar size="large" shape="square" icon={<UserIcon size={20} />} />
    </Flex>
  );
}`,
        render: () => (
          <Flex gap="large" align="center" wrap>
            <Avatar size="small" icon={<UserIcon size={14} />} />
            <Avatar icon={<UserIcon size={16} />} />
            <Avatar size="large" icon={<UserIcon size={20} />} />
            <Avatar size={52} styles={{ root: { background: "var(--s-primary)" } }}>
              52
            </Avatar>
            <Avatar size="small" shape="square" icon={<UserIcon size={14} />} />
            <Avatar shape="square" icon={<UserIcon size={16} />} />
            <Avatar size="large" shape="square" icon={<UserIcon size={20} />} />
          </Flex>
        ),
      },
      {
        id: "types-fallback",
        title: { zh: "类型与图片失败回退", en: "Types & Error Fallback" },
        description: {
          zh: "支持内联图片、图标、字符、自定义色，图片加载失败自动回退到字符/图标。",
          en: "Supports images, icons, letters, colors, and automatic broken-image fallback.",
        },
        code: `import { Avatar, Space } from "sui";
import { SparklesIcon, UserIcon } from "_utils/icons";

const avatarUrl =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80"><rect width="80" height="80" fill="#1677ff"/><circle cx="40" cy="30" r="14" fill="#fff"/><path d="M16 68c4-14 44-14 48 0" fill="#fff"/></svg>'
  );

export function AvatarTypesDemo() {
  return (
    <Space size="middle" wrap>
      <Avatar src={avatarUrl} alt="sui User" />
      <Avatar icon={<SparklesIcon size={16} />} styles={{ root: { background: "#722ed1" } }} />
      <Avatar styles={{ root: { background: "#f56a00" } }}>U</Avatar>
      <Avatar styles={{ root: { background: "#87d068" } }} icon={<UserIcon size={16} />} />
      <Avatar src="data:image/png;base64,invalid" alt="Broken">
        FB
      </Avatar>
    </Space>
  );
}`,
        render: () => (
          <Space size="middle" wrap>
            <Avatar src={SAMPLE_AVATAR_SVG} alt="sui User" />
            <Avatar
              icon={<SparklesIcon size={16} />}
              styles={{ root: { background: "#722ed1" } }}
            />
            <Avatar styles={{ root: { background: "#f56a00" } }}>U</Avatar>
            <Avatar styles={{ root: { background: "#87d068" } }} icon={<UserIcon size={16} />} />
            <Avatar src="data:image/png;base64,invalid" alt="Broken">
              FB
            </Avatar>
          </Space>
        ),
      },
      {
        id: "autosize",
        title: { zh: "字符自动缩放与 gap", en: "Auto-Scale Text & Gap" },
        description: {
          zh: "切换长短昵称和 gap，文字自动等比缩放适应圆内。",
          en: "Toggle usernames and gap padding to see automatic font scaling.",
        },
        code: `import { createSignal } from "solid-js";
import { Avatar, Button, Space } from "sui";

const names = ["U", "Tom", "Edward", "AntDesign"];

export function AvatarAutoScaleDemo() {
  const [idx, setIdx] = createSignal(2);
  const [gap, setGap] = createSignal(4);

  return (
    <Space size="middle" wrap>
      <Avatar size="large" gap={gap()} styles={{ root: { background: "#f56a00" } }}>
        {names[idx()]}
      </Avatar>
      <Button size="small" onClick={() => setIdx((i) => (i + 1) % names.length)}>
        Change User
      </Button>
      <Button size="small" onClick={() => setGap((g) => (g >= 8 ? 2 : g + 2))}>
        gap: {gap()}px
      </Button>
    </Space>
  );
}`,
        render: () => {
          const names = ["U", "Tom", "Edward", "AntDesign"];
          const [idx, setIdx] = createSignal(2);
          const [gap, setGap] = createSignal(4);
          return (
            <Space size="middle" wrap>
              <Avatar size="large" gap={gap()} styles={{ root: { background: "#f56a00" } }}>
                {names[idx()]}
              </Avatar>
              <Button size="small" onClick={() => setIdx((i) => (i + 1) % names.length)}>
                {t("切换用户名", "Change User")}
              </Button>
              <Button size="small" onClick={() => setGap((g) => (g >= 8 ? 2 : g + 2))}>
                gap: {gap()}px
              </Button>
            </Space>
          );
        },
      },
      {
        id: "with-badge",
        title: { zh: "带徽标头像", en: "With Badge" },
        description: {
          zh: "常用于显示未读消息数或在线状态红点。",
          en: "Combine Avatar with Badge for unread counts or presence dots.",
        },
        code: `import { Avatar, Badge, Space } from "sui";
import { UserIcon } from "_utils/icons";

export function AvatarWithBadgeDemo() {
  return (
    <Space size="large">
      <Badge count={3}>
        <Avatar shape="square" icon={<UserIcon size={18} />} />
      </Badge>
      <Badge dot>
        <Avatar shape="square" icon={<UserIcon size={18} />} />
      </Badge>
    </Space>
  );
}`,
        render: () => (
          <Space size="large">
            <Badge count={3}>
              <Avatar shape="square" icon={<UserIcon size={18} />} />
            </Badge>
            <Badge dot>
              <Avatar shape="square" icon={<UserIcon size={18} />} />
            </Badge>
          </Space>
        ),
      },
      {
        id: "group",
        title: { zh: "Avatar.Group 叠层分组与气泡", en: "Avatar.Group & Popover" },
        description: {
          zh: "悬停或点击 +2 弹出 Portal 浮层展示被折叠的头像。",
          en: "Hover or click +2 to inspect hidden avatars inside a portal popover.",
        },
        code: `import { Avatar, Flex } from "sui";

const avatarUrl =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80"><rect width="80" height="80" fill="#1677ff"/><circle cx="40" cy="30" r="14" fill="#fff"/><path d="M16 68c4-14 44-14 48 0" fill="#fff"/></svg>'
  );

export function AvatarGroupDemo() {
  return (
    <Flex gap="large" align="center" wrap>
      <Avatar.Group max={{ count: 3 }}>
        <Avatar styles={{ root: { background: "#1677ff" } }}>A</Avatar>
        <Avatar styles={{ root: { background: "#722ed1" } }}>B</Avatar>
        <Avatar styles={{ root: { background: "#13c2c2" } }}>C</Avatar>
        <Avatar styles={{ root: { background: "#52c41a" } }}>D</Avatar>
        <Avatar styles={{ root: { background: "#fa8c16" } }}>E</Avatar>
      </Avatar.Group>
      <Avatar.Group
        size={{ xs: 28, md: 36 }}
        max={{ count: 2, popover: { trigger: "click", placement: "bottom" } }}
      >
        <Avatar src={avatarUrl} alt="Member 1" />
        <Avatar styles={{ root: { background: "#eb2f96" } }}>K</Avatar>
        <Avatar styles={{ root: { background: "#faad14" } }}>M</Avatar>
        <Avatar styles={{ root: { background: "#2f54eb" } }}>Z</Avatar>
      </Avatar.Group>
    </Flex>
  );
}`,
        render: () => (
          <Flex gap="large" align="center" wrap>
            <Avatar.Group max={{ count: 3 }}>
              <Avatar styles={{ root: { background: "#1677ff" } }}>A</Avatar>
              <Avatar styles={{ root: { background: "#722ed1" } }}>B</Avatar>
              <Avatar styles={{ root: { background: "#13c2c2" } }}>C</Avatar>
              <Avatar styles={{ root: { background: "#52c41a" } }}>D</Avatar>
              <Avatar styles={{ root: { background: "#fa8c16" } }}>E</Avatar>
            </Avatar.Group>
            <Avatar.Group
              size={{ xs: 28, md: 36 }}
              max={{ count: 2, popover: { trigger: "click", placement: "bottom" } }}
            >
              <Avatar src={SAMPLE_AVATAR_SVG} alt="1" />
              <Avatar styles={{ root: { background: "#eb2f96" } }}>K</Avatar>
              <Avatar styles={{ root: { background: "#faad14" } }}>M</Avatar>
              <Avatar styles={{ root: { background: "#2f54eb" } }}>Z</Avatar>
            </Avatar.Group>
          </Flex>
        ),
      },
    ],
    props: [
      {
        name: "src",
        description: { zh: "图片类头像的资源地址", en: "Image URL for avatar" },
        type: "string",
      },
      {
        name: "srcSet",
        description: { zh: "设置图片类头像响应式资源地址", en: "Responsive image srcset" },
        type: "string",
      },
      {
        name: "alt",
        description: { zh: "图像无法显示时的替代文本", en: "Alternative text for the image" },
        type: "string",
        default: '""',
      },
      {
        name: "size",
        description: {
          zh: "头像尺寸（small: 24px, default: 32px, large: 40px）或断点对象",
          en: "Size preset (24 / 32 / 40px), number, or responsive breakpoint map",
        },
        type: "number | 'small' | 'default' | 'large' | Partial<Record<Breakpoint, number>>",
        default: "'default'",
      },
      {
        name: "shape",
        description: { zh: "指定头像形状", en: "Shape of the avatar" },
        type: "'circle' | 'square'",
        default: "'circle'",
      },
      {
        name: "icon",
        description: { zh: "设置头像图标元素", en: "Custom icon element" },
        type: "JSX.Element",
      },
      {
        name: "gap",
        description: {
          zh: "字符类型距离左右两侧边界的最小像素间距",
          en: "Minimum horizontal padding in px for auto-scaled text",
        },
        type: "number",
        default: "4",
      },
      {
        name: "draggable",
        description: { zh: "图片是否允许拖动", en: "Whether the image is draggable" },
        type: "boolean",
      },
      {
        name: "crossOrigin",
        description: {
          zh: "设置图片跨域属性",
          en: "CORS setting attribute for the image",
        },
        type: "'' | 'anonymous' | 'use-credentials'",
      },
      {
        name: "onError",
        description: {
          zh: "图片加载失败回调，返回 false 可阻止默认回退",
          en: "Image error callback; return false to prevent fallback",
        },
        type: "() => boolean | void",
      },
      {
        name: "prefixCls",
        description: { zh: "自定义类名前缀", en: "Custom class prefix" },
        type: "string",
        default: '"s-avatar"',
      },
      {
        name: "classes",
        description: { zh: "语义化插槽类名映射", en: "Semantic class names map" },
        type: "SemanticClassNames<AvatarSlots>",
      },
      {
        name: "styles",
        description: { zh: "语义化插槽样式映射", en: "Semantic inline styles map" },
        type: "SemanticStyles<AvatarSlots>",
      },
    ],
    extraTables: [
      {
        id: "avatar-group-props",
        title: { zh: "Avatar.Group API", en: "Avatar.Group API" },
        description: {
          zh: "叠层头像分组容器属性，支持向子 Avatar 传递 size 与 shape。语义插槽：root | excess。",
          en: "Stacked avatar group wrapper that propagates size and shape to child Avatars. Semantic slots: root | excess.",
        },
        props: [
          {
            name: "size",
            description: {
              zh: "统一设置组内头像尺寸",
              en: "Unified size for avatars inside the group",
            },
            type: "AvatarSize",
            default: "'default'",
          },
          {
            name: "shape",
            description: {
              zh: "统一设置组内头像形状",
              en: "Unified shape for avatars inside the group",
            },
            type: "'circle' | 'square'",
            default: "'circle'",
          },
          {
            name: "max",
            description: {
              zh: "超出数量时的折叠样式与弹出层配置",
              en: "Overflow cap, excess avatar styling, and popover config",
            },
            type: "{ count?: number; style?: CSSProperties; class?: string; popover?: { trigger?: 'hover' | 'click'; placement?: 'top' | 'bottom' } }",
          },
          {
            name: "maxCount",
            description: {
              zh: "最大显示头像数（旧版简写，等价于 max.count）",
              en: "Legacy shorthand for max.count",
            },
            type: "number",
          },
          {
            name: "maxStyle",
            description: {
              zh: "多余头像样式（旧版简写，等价于 max.style）",
              en: "Legacy shorthand for max.style",
            },
            type: "CSSProperties",
          },
          {
            name: "maxPopoverTrigger",
            description: {
              zh: "多余头像气泡触发方式（旧版简写）",
              en: "Legacy shorthand for max.popover.trigger",
            },
            type: "'hover' | 'click'",
            default: "'hover'",
          },
          {
            name: "prefixCls",
            description: { zh: "自定义类名前缀", en: "Custom class prefix" },
            type: "string",
            default: '"s-avatar-group"',
          },
          {
            name: "classes",
            description: { zh: "语义化插槽类名映射", en: "Semantic class names map" },
            type: "SemanticClassNames<'root' | 'excess'>",
          },
          {
            name: "styles",
            description: { zh: "语义化插槽样式映射", en: "Semantic inline styles map" },
            type: "SemanticStyles<'root' | 'excess'>",
          },
        ],
      },
      {
        id: "avatar-group-max-config",
        title: { zh: "Avatar.Group max 配置项", en: "Avatar.Group max Config" },
        props: [
          {
            name: "count",
            description: { zh: "最多显示的头像数量", en: "Maximum visible avatar count" },
            type: "number",
          },
          {
            name: "style",
            description: { zh: "多余计数头像的内联样式", en: "Inline style for the +N avatar" },
            type: "CSSProperties",
          },
          {
            name: "class",
            description: { zh: "多余计数头像的自定义类名", en: "Class name for the +N avatar" },
            type: "string",
          },
          {
            name: "popover",
            description: {
              zh: "弹出层触发方式与方向（视口顶部空间不足时自动向下翻转）",
              en: "Popover trigger mode and placement (flips bottom when near viewport top)",
            },
            type: "{ trigger?: 'hover' | 'click'; placement?: 'top' | 'bottom' }",
          },
        ],
      },
    ],
    semanticSlots: [
      {
        slot: "root",
        description: { zh: "头像根容器 (.s-avatar)", en: "Avatar root element (.s-avatar)" },
      },
      {
        slot: "image",
        description: { zh: "图片节点 (.s-avatar-img)", en: "Image element (.s-avatar-img)" },
      },
      {
        slot: "string",
        description: {
          zh: "自动缩放文本节点 (.s-avatar-string)",
          en: "Auto-scaled text span (.s-avatar-string)",
        },
      },
      {
        slot: "icon",
        description: { zh: "图标容器 (.s-avatar-icon)", en: "Icon wrapper (.s-avatar-icon)" },
      },
    ],
    designTokens: [
      {
        name: "--s-color-text-quaternary",
        description: { zh: "默认头像背景填充色", en: "Default neutral avatar background" },
        type: "color",
        default: "rgba(0, 0, 0, 0.25) / rgba(255, 255, 255, 0.25) (dark)",
      },
      {
        name: "--s-radius",
        description: { zh: "方形头像圆角", en: "Square avatar border radius" },
        type: "px",
        default: "6px",
      },
      {
        name: "--s-color-bg-container",
        description: { zh: "Group 叠层描边颜色", en: "Overlap ring border color in Avatar.Group" },
        type: "color",
        default: "#ffffff / #141414 (dark)",
      },
      {
        name: "--s-color-fill-secondary",
        description: {
          zh: "Group +N 头像背景色",
          en: "Excess +N avatar background in Avatar.Group",
        },
        type: "color",
        default: "rgba(0, 0, 0, 0.06) / rgba(255, 255, 255, 0.12) (dark)",
      },
      {
        name: "--s-color-text-secondary",
        description: { zh: "Group +N 头像文字颜色", en: "Excess +N avatar text color" },
        type: "color",
        default: "rgba(0, 0, 0, 0.65) / rgba(255, 255, 255, 0.65) (dark)",
      },
      {
        name: "--s-color-bg-elevated",
        description: { zh: "Group 溢出气泡背景色", en: "Overflow popover background" },
        type: "color",
        default: "#ffffff / #1f1f1f (dark)",
      },
      {
        name: "--s-radius-lg",
        description: { zh: "Group 溢出气泡圆角", en: "Overflow popover border radius" },
        type: "px",
        default: "8px",
      },
      {
        name: "--s-shadow-secondary",
        description: { zh: "Group 溢出气泡阴影", en: "Overflow popover shadow" },
        type: "shadow",
        default:
          "0 6px 16px 0 rgba(0, 0, 0, 0.08), 0 3px 6px -4px rgba(0, 0, 0, 0.12), 0 9px 28px 8px rgba(0, 0, 0, 0.05)",
      },
      {
        name: "--s-z-dropdown",
        description: { zh: "Group 溢出气泡层级", en: "Overflow popover z-index" },
        type: "number",
        default: "1050",
      },
    ],
    faq: [
      {
        question: {
          zh: "图片加载失败后如何阻止自动回退到字符或图标？",
          en: "How can I prevent automatic fallback when an avatar image fails to load?",
        },
        answer: {
          zh: "传入 onError 回调并在其中返回 false，组件将保留 <img> 节点而不切换为回退内容；同时在 src 变化后错误状态会自动重置。",
          en: "Return false from onError to keep the <img> element instead of switching to fallback content. The error state automatically resets when src changes.",
        },
      },
      {
        question: {
          zh: "Avatar.Group 中为何无需重复为每个子 Avatar 设置 size？",
          en: "Why don't I need to repeat size on each Avatar inside Avatar.Group?",
        },
        answer: {
          zh: "AvatarGroup 通过 AvatarGroupContext 向下共享 size 与 shape，包括溢出 Portal 气泡中的隐藏头像也会自动继承分组尺寸。",
          en: "AvatarGroup shares size and shape via context, including hidden avatars rendered inside the portal popover.",
        },
      },
    ],
  },
  {
    name: "Badge",
    slug: "badge",
    category: "display",
    subComponents: ["Badge.Ribbon"],
    title: { zh: "徽标数", en: "Badge" },
    description: {
      zh: "图标右上角的圆形徽标数字（pointer-events: none 不遮挡点击）、独立彩色计数、状态点与 3D 折角 Ribbon 丝带。",
      en: "Numeric counters (pointer-events: none so wrapped controls stay clickable), standalone counts, status dots, and 3D folded Ribbons.",
    },
    whenToUse: {
      zh: [
        "在头像、图标或按钮右上角展示未读数量、待办提示或红点提醒时。",
        "需要在列表项或表单中用小圆点配合文案标识运行状态（如运行中、异常、警告）时。",
        "使用 Badge.Ribbon 为卡片或图片区块添加立体折角丝带角标。",
      ],
      en: [
        "To show unread counts, pending alerts, or presence dots on icons, avatars, or buttons.",
        "When inline status dots with short text labels communicate service health or states.",
        "With Badge.Ribbon to highlight cards or media tiles using a folded corner ribbon.",
      ],
    },
    howToUse: {
      description: {
        zh: "包裹目标元素并传入 count 或 dot；若不传 children，则自动渲染为独立徽标或状态指示点。",
        en: "Wrap an element with Badge and pass count or dot. Without children, it renders as a standalone count pill or status indicator.",
      },
      code: `import { Avatar, Badge, Space } from "sui";
import { UserIcon } from "_utils/icons";

export function App() {
  return (
    <Space size="large">
      <Badge count={5}>
        <Avatar shape="square" icon={<UserIcon size={18} />} />
      </Badge>
      <Badge status="processing" text="Running" />
    </Space>
  );
}`,
    },
    demos: [
      {
        id: "basic-overflow",
        title: { zh: "基础、封顶、showZero 与自定义图标", en: "Basic, Overflow, showZero & Icon" },
        description: {
          zh: "count 超出 overflowCount 显示 +，也可传入自定义图标节点。",
          en: "Caps numbers with overflowCount and supports custom icon counts.",
        },
        code: `import { Badge, Button, Space, message } from "sui";
import { InfoCircleFilled } from "_utils/icons";

export function BadgeBasicDemo() {
  return (
    <Space size="large" wrap>
      <Badge count={5}>
        <Button onClick={() => message.info("Inbox clicked")}>Inbox</Button>
      </Badge>
      <Badge count={0} showZero>
        <Button>Show Zero</Button>
      </Badge>
      <Badge count={128} overflowCount={99}>
        <Button>Tasks</Button>
      </Badge>
      <Badge count={<InfoCircleFilled size={14} style={{ color: "#f5222d" }} />}>
        <Button>Custom Icon</Button>
      </Badge>
    </Space>
  );
}`,
        render: () => (
          <Space size="large" wrap>
            <Badge count={5}>
              <Button onClick={() => message.info(t("点击了消息按钮", "Inbox clicked"))}>
                {t("消息", "Inbox")}
              </Button>
            </Badge>
            <Badge count={0} showZero>
              <Button>{t("显示零", "Show Zero")}</Button>
            </Badge>
            <Badge count={128} overflowCount={99}>
              <Button>{t("待办", "Tasks")}</Button>
            </Badge>
            <Badge count={<InfoCircleFilled size={14} style={{ color: "#f5222d" }} />}>
              <Button>{t("自定义图标", "Custom Icon")}</Button>
            </Badge>
          </Space>
        ),
      },
      {
        id: "standalone",
        title: { zh: "独立使用与彩色计数", en: "Standalone & Colored Count" },
        description: {
          zh: "不包裹子元素时展示为独立胶囊计数。",
          en: "Render standalone pill badges with custom status colors.",
        },
        code: `import { Badge, Space } from "sui";

export function BadgeStandaloneDemo() {
  return (
    <Space size="middle" wrap>
      <Badge count={25} color="#52c41a" />
      <Badge count={4} color="#faad14" />
      <Badge count={109} overflowCount={99} color="#1677ff" />
      <Badge count={12} />
      <Badge count={0} showZero color="#8c8c8c" />
    </Space>
  );
}`,
        render: () => (
          <Space size="middle" wrap>
            <Badge count={25} color="#52c41a" />
            <Badge count={4} color="#faad14" />
            <Badge count={109} overflowCount={99} color="#1677ff" />
            <Badge count={12} />
            <Badge count={0} showZero color="#8c8c8c" />
          </Space>
        ),
      },
      {
        id: "dynamic",
        title: { zh: "动态增减与红点开关", en: "Dynamic Count & Dot Toggle" },
        description: {
          zh: "交互式增减计数，切换红点与 showZero。",
          en: "Increment/decrement live counts and toggle dot or showZero modes.",
        },
        code: `import { createSignal } from "solid-js";
import { Avatar, Badge, Button, Flex, Space } from "sui";
import { BellIcon } from "_utils/icons";

export function BadgeDynamicDemo() {
  const [count, setCount] = createSignal(5);
  const [dot, setDot] = createSignal(false);
  const [showZero, setShowZero] = createSignal(false);

  return (
    <Flex vertical gap="middle">
      <Space size="large" wrap>
        <Badge count={count()} dot={dot()} showZero={showZero()}>
          <Avatar shape="square" size="large" icon={<BellIcon size={18} />} />
        </Badge>
        <Space.Compact size="small">
          <Button onClick={() => setCount((c) => Math.max(0, c - 1))}>-</Button>
          <Button onClick={() => setCount((c) => c + 1)}>+</Button>
        </Space.Compact>
        <Button size="small" type={dot() ? "primary" : "default"} onClick={() => setDot((v) => !v)}>
          {dot() ? "Show Count" : "Show Dot"}
        </Button>
        <Button
          size="small"
          type={showZero() ? "primary" : "default"}
          onClick={() => setShowZero((v) => !v)}
        >
          showZero: {String(showZero())}
        </Button>
      </Space>
    </Flex>
  );
}`,
        render: () => {
          const [count, setCount] = createSignal(5);
          const [dot, setDot] = createSignal(false);
          const [showZero, setShowZero] = createSignal(false);
          return (
            <Flex vertical gap="middle">
              <Space size="large" wrap>
                <Badge count={count()} dot={dot()} showZero={showZero()}>
                  <Avatar shape="square" size="large" icon={<BellIcon size={18} />} />
                </Badge>
                <Space.Compact size="small">
                  <Button onClick={() => setCount((c) => Math.max(0, c - 1))}>-</Button>
                  <Button onClick={() => setCount((c) => c + 1)}>+</Button>
                </Space.Compact>
                <Button
                  size="small"
                  type={dot() ? "primary" : "default"}
                  onClick={() => setDot((v) => !v)}
                >
                  {dot() ? t("切换数字", "Show Count") : t("切换红点", "Show Dot")}
                </Button>
                <Button
                  size="small"
                  type={showZero() ? "primary" : "default"}
                  onClick={() => setShowZero((v) => !v)}
                >
                  showZero: {String(showZero())}
                </Button>
              </Space>
            </Flex>
          );
        },
      },
      {
        id: "status-offset",
        title: { zh: "小尺寸、偏移与状态点", en: "Small, Offset & Status Dots" },
        description: {
          zh: "支持 5 种状态点（含 processing 呼吸动画）及任意预设色。",
          en: "5 semantic status dots (processing pulses) plus preset colors.",
        },
        code: `import { Avatar, Badge, Button, Flex, Space } from "sui";
import { BellIcon, UserIcon } from "_utils/icons";

export function BadgeStatusOffsetDemo() {
  return (
    <Flex vertical gap="middle">
      <Space size="large" wrap>
        <Badge count={8} size="small">
          <Avatar shape="square" size="small" icon={<UserIcon size={14} />} />
        </Badge>
        <Badge count={6} offset={[-4, 4]}>
          <Button>Offset</Button>
        </Badge>
        <Badge dot>
          <Button shape="circle" icon={<BellIcon size={16} />} aria-label="Notifications" />
        </Badge>
      </Space>
      <Space size="large" wrap>
        <Badge status="success" text="Healthy" />
        <Badge status="processing" text="Building" />
        <Badge status="warning" text="Warning" />
        <Badge status="error" text="Error" />
        <Badge status="default" text="Offline" />
        <Badge color="purple" text="purple" />
        <Badge color="cyan" text="cyan" />
        <Badge color="#f50" text="#f50" />
      </Space>
    </Flex>
  );
}`,
        render: () => (
          <Flex vertical gap="middle">
            <Space size="large" wrap>
              <Badge count={8} size="small">
                <Avatar shape="square" size="small" icon={<UserIcon size={14} />} />
              </Badge>
              <Badge count={6} offset={[-4, 4]}>
                <Button>{t("向内偏移", "Offset")}</Button>
              </Badge>
              <Badge dot>
                <Button shape="circle" icon={<BellIcon size={16} />} aria-label="Notifications" />
              </Badge>
            </Space>
            <Space size="large" wrap>
              <Badge status="success" text={t("运行正常", "Healthy")} />
              <Badge status="processing" text={t("构建中", "Building")} />
              <Badge status="warning" text={t("警告", "Warning")} />
              <Badge status="error" text={t("异常", "Error")} />
              <Badge status="default" text={t("离线", "Offline")} />
              <Badge color="purple" text="purple" />
              <Badge color="cyan" text="cyan" />
              <Badge color="#f50" text="#f50" />
            </Space>
          </Flex>
        ),
      },
      {
        id: "ribbon",
        title: { zh: "Badge.Ribbon 丝带角标", en: "Ribbon" },
        description: {
          zh: "支持 start / end 两侧位置与自定义颜色。",
          en: "3D folded corner ribbon on start or end edges.",
        },
        code: `import { Badge, Card, Flex } from "sui";

export function BadgeRibbonDemo() {
  return (
    <Flex vertical gap="middle">
      <Badge.Ribbon text="Recommended">
        <Card size="small" title="End Ribbon">
          Highlight cards with an end-placed Ribbon.
        </Card>
      </Badge.Ribbon>
      <Badge.Ribbon text="NEW" color="pink" placement="start">
        <Card
          size="small"
          styles={{ title: { "padding-inline-start": "44px" } }}
          title="Start Ribbon"
        >
          Supports placement="start" and preset colors.
        </Card>
      </Badge.Ribbon>
    </Flex>
  );
}`,
        render: () => (
          <Flex vertical gap="middle">
            <Badge.Ribbon text={t("推荐", "Recommended")}>
              <Card size="small" title={t("右侧丝带卡片", "End Ribbon")}>
                {t(
                  "通过 Badge.Ribbon 突出展示卡片角标。",
                  "Highlight cards with end-placed Ribbon."
                )}
              </Card>
            </Badge.Ribbon>
            <Badge.Ribbon text="NEW" color="pink" placement="start">
              <Card
                size="small"
                styles={{ title: { "padding-inline-start": "44px" } }}
                title={t("左侧丝带卡片", "Start Ribbon")}
              >
                {t(
                  '支持 placement="start" 与自定义预设色。',
                  'Supports placement="start" and preset colors.'
                )}
              </Card>
            </Badge.Ribbon>
          </Flex>
        ),
      },
    ],
    props: [
      {
        name: "count",
        description: { zh: "展示的数字或自定义节点", en: "Badge count number or custom node" },
        type: "JSX.Element",
      },
      {
        name: "overflowCount",
        description: { zh: "展示封顶的数字值", en: "Maximum count shown before appending +" },
        type: "number",
        default: "99",
      },
      {
        name: "showZero",
        description: {
          zh: "当数值为 0 时，是否展示 Badge",
          en: "Whether to show the badge when count is 0",
        },
        type: "boolean",
        default: "false",
      },
      {
        name: "dot",
        description: { zh: "不展示数字，只有一个小红点", en: "Display a red dot without count" },
        type: "boolean",
        default: "false",
      },
      {
        name: "size",
        description: { zh: "在设置了 count 的前提下有效，设置小圆点的大小", en: "Badge size" },
        type: "'default' | 'small'",
        default: "'default'",
      },
      {
        name: "offset",
        description: {
          zh: "设置状态点的位置偏移 [x, y]",
          en: "Offset of the badge indicator [x, y]",
        },
        type: "[number, number]",
      },
      {
        name: "status",
        description: {
          zh: "设置 Badge 为状态点（包含 processing 脉冲动画）",
          en: "Status dot variant (processing includes pulse animation)",
        },
        type: "'success' | 'processing' | 'default' | 'error' | 'warning'",
      },
      {
        name: "color",
        description: {
          zh: "自定义小圆点或计数徽标的颜色",
          en: "Custom preset or CSS color for status dot or counter",
        },
        type: "AntdPresetColorKey | (string & {})",
      },
      {
        name: "text",
        description: {
          zh: "在独立状态点模式下显示的状态文本",
          en: "Text label shown next to standalone status dot",
        },
        type: "JSX.Element",
      },
      {
        name: "title",
        description: {
          zh: "设置鼠标放在状态点上时显示的原生 title",
          en: "Tooltip title attribute for the badge count indicator",
        },
        type: "string",
        default: "String(count)",
      },
      {
        name: "prefixCls",
        description: { zh: "自定义类名前缀", en: "Custom class prefix" },
        type: "string",
        default: '"s-badge"',
      },
      {
        name: "classes",
        description: { zh: "语义化插槽类名映射", en: "Semantic class names map" },
        type: "SemanticClassNames<BadgeSlots>",
      },
      {
        name: "styles",
        description: { zh: "语义化插槽样式映射", en: "Semantic inline styles map" },
        type: "SemanticStyles<BadgeSlots>",
      },
    ],
    extraTables: [
      {
        id: "badge-ribbon-props",
        title: { zh: "Badge.Ribbon API", en: "Badge.Ribbon API" },
        description: {
          zh: "3D 折角丝带角标。语义插槽：root | ribbon | content。",
          en: "3D folded corner ribbon overlay. Semantic slots: root | ribbon | content.",
        },
        props: [
          {
            name: "text",
            description: { zh: "缎带中填入的内容", en: "Content displayed inside the ribbon" },
            type: "JSX.Element",
          },
          {
            name: "color",
            description: {
              zh: "自定义缎带背景颜色（Hex 色值自动计算对比前景色）",
              en: "Custom preset or CSS background color (auto-contrasts hex text)",
            },
            type: "AntdPresetColorKey | (string & {})",
          },
          {
            name: "placement",
            description: {
              zh: "缎带的位置，start 或 end",
              en: "Horizontal edge placement of the ribbon",
            },
            type: "'start' | 'end'",
            default: "'end'",
          },
          {
            name: "prefixCls",
            description: { zh: "自定义类名前缀", en: "Custom class prefix" },
            type: "string",
            default: '"s-ribbon"',
          },
          {
            name: "classes",
            description: { zh: "语义化插槽类名映射", en: "Semantic class names map" },
            type: "SemanticClassNames<'root' | 'ribbon' | 'content'>",
          },
          {
            name: "styles",
            description: { zh: "语义化插槽样式映射", en: "Semantic inline styles map" },
            type: "SemanticStyles<'root' | 'ribbon' | 'content'>",
          },
        ],
      },
    ],
    semanticSlots: [
      {
        slot: "root",
        description: { zh: "包裹容器 (.s-badge)", en: "Root wrapper element (.s-badge)" },
      },
      {
        slot: "indicator",
        description: {
          zh: "角标/圆点节点 (.s-badge-count / .s-badge-dot / .s-badge-status-dot)",
          en: "Counter, dot, or status indicator element",
        },
      },
      {
        slot: "text",
        description: {
          zh: "状态文案 (.s-badge-status-text)",
          en: "Status text node (.s-badge-status-text)",
        },
      },
    ],
    designTokens: [
      {
        name: "--s-error",
        description: {
          zh: "默认数字徽标、红点及 error 状态点颜色",
          en: "Default badge and error dot color",
        },
        type: "color",
        default: "#ff4d4f / #dc4446 (dark)",
      },
      {
        name: "--s-success",
        description: { zh: "success 状态点颜色", en: "Success status dot color" },
        type: "color",
        default: "#52c41a / #49aa19 (dark)",
      },
      {
        name: "--s-warning",
        description: { zh: "warning 状态点颜色", en: "Warning status dot color" },
        type: "color",
        default: "#faad14 / #d89614 (dark)",
      },
      {
        name: "--s-primary",
        description: {
          zh: "processing 状态点与默认 Ribbon 背景色",
          en: "Processing dot and default Ribbon color",
        },
        type: "color",
        default: "#1677ff / #1668dc (dark)",
      },
      {
        name: "--s-color-bg-container",
        description: { zh: "徽标外圈白边颜色", en: "Badge outline ring color" },
        type: "color",
        default: "#ffffff / #141414 (dark)",
      },
      {
        name: "--s-color-text",
        description: { zh: "状态文本颜色", en: "Status label text color" },
        type: "color",
        default: "rgba(0, 0, 0, 0.88) / rgba(255, 255, 255, 0.85) (dark)",
      },
      {
        name: "--s-color-text-quaternary",
        description: { zh: "default 状态点颜色", en: "Default status dot color" },
        type: "color",
        default: "rgba(0, 0, 0, 0.25) / rgba(255, 255, 255, 0.25) (dark)",
      },
    ],
    faq: [
      {
        question: {
          zh: "徽标数字会挡住被包裹按钮或图标的点击事件吗？",
          en: "Does the floating badge count block clicks on the wrapped control?",
        },
        answer: {
          zh: "不会。角标定位节点设置了 pointer-events: none（仅独立使用模式下恢复为 auto），点击事件会直接穿透至下方的 Button 或 Avatar。",
          en: "No. Positioned badge indicators use pointer-events: none (only standalone pills restore auto), so clicks pass through to the wrapped element.",
        },
      },
    ],
  },
  {
    name: "Card",
    slug: "card",
    category: "display",
    subComponents: ["Card.Meta", "Card.Grid"],
    title: { zh: "卡片", en: "Card" },
    description: {
      zh: "Ant Design 5.x 风格通用信息容器，支持无边框、小尺寸、封面、操作栏、网格 Card.Grid、内嵌卡片、骨架加载态与页签。",
      en: "Ant Design 5.x container with borderless/small modes, cover, actions, Card.Grid, inner cards, loading skeleton, and tabs.",
    },
    whenToUse: {
      zh: [
        "将相关信息聚合成独立区块（如仪表盘摘要、设置分组、商品卡片）时。",
        "需要在同一容器内结合封面图、标题、描述与底部操作栏展示图文内容时。",
        "使用 Card.Grid 构建无双重边框的等分网格，或使用 tabList 在卡片头部切换视图。",
      ],
      en: [
        "To group related content into clear surfaces such as dashboard summaries or setting panels.",
        "When combining cover media, title, description, and footer action bars in one card.",
        "With Card.Grid for seamless hairline grids or tabList for multi-view card headers.",
      ],
    },
    howToUse: {
      description: {
        zh: "传入 title、extra 与正文 children 即可渲染基础卡片，也可组合 Card.Meta、Card.Grid、actions 和 tabList。",
        en: "Provide title, extra, and body children for a standard card, then compose Card.Meta, Card.Grid, actions, or tabList as needed.",
      },
      code: `import { Button, Card } from "sui";

export function App() {
  return (
    <Card
      title="Service Summary"
      extra={<Button type="link" size="small">More</Button>}
    >
      <p style={{ margin: 0 }}>All services are healthy.</p>
    </Card>
  );
}`,
    },
    demos: [
      {
        id: "basic",
        title: { zh: "基础、无边框与紧凑尺寸", en: "Basic, Borderless & Small" },
        description: {
          zh: 'variant="borderless" 适合浅灰背景上的悬浮卡片。',
          en: "Borderless cards work well over neutral layout backgrounds.",
        },
        code: `import { Button, Card, Flex, Tag } from "sui";

export function CardBasicDemo() {
  return (
    <Flex gap="middle" wrap>
      <div style={{ flex: "1", "min-width": "220px" }}>
        <Card
          title="Default Card"
          extra={
            <Button type="link" size="small">
              More
            </Button>
          }
        >
          <p style={{ margin: 0 }}>Standard 24px body padding and 56px header.</p>
        </Card>
      </div>
      <div style={{ flex: "1", "min-width": "220px" }}>
        <Card size="small" title="Small Card" extra={<Tag color="primary">small</Tag>}>
          <p style={{ margin: 0 }}>Compact 12px padding for dense dashboards.</p>
        </Card>
      </div>
      <div
        style={{
          width: "100%",
          padding: "16px",
          background: "var(--s-color-bg-layout)",
          "border-radius": "var(--s-radius)",
        }}
      >
        <Card variant="borderless" title="Borderless Card">
          Use variant="borderless" for clean cards over grey canvases.
        </Card>
      </div>
    </Flex>
  );
}`,
        render: () => (
          <Flex gap="middle" wrap>
            <div style={{ flex: "1", "min-width": "220px" }}>
              <Card
                title={t("标准卡片", "Default Card")}
                extra={
                  <Button type="link" size="small">
                    {t("更多", "More")}
                  </Button>
                }
              >
                <p style={{ margin: 0 }}>
                  {t(
                    "标准 24px 内边距与 56px 头部高度。",
                    "Standard 24px body padding and 56px header."
                  )}
                </p>
              </Card>
            </div>
            <div style={{ flex: "1", "min-width": "220px" }}>
              <Card
                size="small"
                title={t("紧凑卡片", "Small Card")}
                extra={<Tag color="primary">small</Tag>}
              >
                <p style={{ margin: 0 }}>
                  {t(
                    "紧凑 12px 内边距，适合高密度面板。",
                    "Compact 12px padding for dense dashboards."
                  )}
                </p>
              </Card>
            </div>
            <div
              style={{
                width: "100%",
                padding: "16px",
                background: "var(--s-color-bg-layout)",
                "border-radius": "var(--s-radius)",
              }}
            >
              <Card variant="borderless" title={t("无边框卡片", "Borderless Card")}>
                {t(
                  '通过 variant="borderless" 消除边框，适合置于灰色画布之上。',
                  'Use variant="borderless" to remove borders on muted/grey canvases.'
                )}
              </Card>
            </div>
          </Flex>
        ),
      },
      {
        id: "cover-meta",
        title: { zh: "封面、Meta、Hoverable 与操作栏", en: "Cover, Meta & Actions" },
        description: {
          zh: "展示经典图文卡片组合与底部操作栏分隔线。",
          en: "Card cover media, Card.Meta, hover lift, and footer actions.",
        },
        code: `import { Avatar, Card, message } from "sui";

const avatarUrl =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80"><rect width="80" height="80" fill="#1677ff"/><circle cx="40" cy="30" r="14" fill="#fff"/><path d="M16 68c4-14 44-14 48 0" fill="#fff"/></svg>'
  );

export function CardCoverMetaDemo() {
  return (
    <div style={{ "max-width": "320px" }}>
      <Card
        hoverable
        cover={
          <div
            style={{
              height: "128px",
              background: "linear-gradient(135deg, #1677ff 0%, #69b1ff 50%, #722ed1 100%)",
              display: "flex",
              "align-items": "center",
              "justify-content": "center",
              color: "#fff",
              "font-size": "20px",
              "font-weight": 700,
              "letter-spacing": "0.06em",
            }}
          >
            sui DESIGN
          </div>
        }
        actions={[
          <span onClick={() => message.info("Settings")}>Settings</span>,
          <span onClick={() => message.info("Edit")}>Edit</span>,
          <span onClick={() => message.success("Shared")}>Share</span>,
        ]}
      >
        <Card.Meta
          avatar={<Avatar src={avatarUrl} alt="Author" />}
          title="Ant Design 5.x Style"
          description="Fine-grained SolidJS 2.0 component library."
        />
      </Card>
    </div>
  );
}`,
        render: () => (
          <div style={{ "max-width": "320px" }}>
            <Card
              hoverable
              cover={
                <div
                  style={{
                    height: "128px",
                    background: "linear-gradient(135deg, #1677ff 0%, #69b1ff 50%, #722ed1 100%)",
                    display: "flex",
                    "align-items": "center",
                    "justify-content": "center",
                    color: "#fff",
                    "font-size": "20px",
                    "font-weight": 700,
                    "letter-spacing": "0.06em",
                  }}
                >
                  sui DESIGN
                </div>
              }
              actions={[
                <span onClick={() => message.info(t("已点击设置", "Settings"))}>
                  {t("设置", "Settings")}
                </span>,
                <span onClick={() => message.info(t("已点击编辑", "Edit"))}>
                  {t("编辑", "Edit")}
                </span>,
                <span onClick={() => message.success(t("已分享", "Shared"))}>
                  {t("分享", "Share")}
                </span>,
              ]}
            >
              <Card.Meta
                avatar={<Avatar src={SAMPLE_AVATAR_SVG} alt="Author" />}
                title="Ant Design 5.x Style"
                description={t(
                  "SolidJS 2.0 驱动的高性能组件库。",
                  "Fine-grained SolidJS 2.0 component library."
                )}
              />
            </Card>
          </div>
        ),
      },
      {
        id: "loading",
        title: { zh: "预加载骨架屏", en: "Loading Skeleton" },
        description: {
          zh: "切换 loading 属性呈现平滑 shimmer 骨架占位。",
          en: "Toggle loading to display a shimmer skeleton placeholder.",
        },
        code: `import { createSignal } from "solid-js";
import { Avatar, Button, Card, Flex } from "sui";
import { SparklesIcon } from "_utils/icons";

export function CardLoadingDemo() {
  const [loading, setLoading] = createSignal(true);

  return (
    <Flex vertical gap="middle">
      <div>
        <Button size="small" onClick={() => setLoading((v) => !v)}>
          {loading() ? "Show Content" : "Toggle Loading"}
        </Button>
      </div>
      <Card loading={loading()} title="Service Metrics">
        <Card.Meta
          avatar={<Avatar icon={<SparklesIcon size={16} />} />}
          title="Cluster Healthy"
          description="P99 latency 18ms · 99.98% uptime"
        />
      </Card>
    </Flex>
  );
}`,
        render: () => {
          const [loading, setLoading] = createSignal(true);
          return (
            <Flex vertical gap="middle">
              <div>
                <Button size="small" onClick={() => setLoading((v) => !v)}>
                  {loading() ? t("显示内容", "Show Content") : t("切换加载态", "Toggle Loading")}
                </Button>
              </div>
              <Card loading={loading()} title={t("服务监控摘要", "Service Metrics")}>
                <Card.Meta
                  avatar={<Avatar icon={<SparklesIcon size={16} />} />}
                  title={t("集群运行正常", "Cluster Healthy")}
                  description={t(
                    "P99 延迟 18ms · 可用性 99.98%",
                    "P99 latency 18ms · 99.98% uptime"
                  )}
                />
              </Card>
            </Flex>
          );
        },
      },
      {
        id: "grid",
        title: { zh: "Card.Grid 网格卡片", en: "Card.Grid" },
        description: {
          zh: "无双重边框的无缝三列网格布局。",
          en: "Seamless 3-column grid using inset shadow hairlines.",
        },
        code: `import { Card } from "sui";

export function CardGridDemo() {
  return (
    <Card title="Module Grid">
      <Card.Grid>Module 1</Card.Grid>
      <Card.Grid>Module 2</Card.Grid>
      <Card.Grid hoverable={false}>Static</Card.Grid>
      <Card.Grid>Module 4</Card.Grid>
      <Card.Grid>Module 5</Card.Grid>
      <Card.Grid>Module 6</Card.Grid>
    </Card>
  );
}`,
        render: () => (
          <Card title={t("模块网格", "Module Grid")}>
            <Card.Grid>{t("模块 1", "Module 1")}</Card.Grid>
            <Card.Grid>{t("模块 2", "Module 2")}</Card.Grid>
            <Card.Grid hoverable={false}>{t("静态模块", "Static")}</Card.Grid>
            <Card.Grid>{t("模块 4", "Module 4")}</Card.Grid>
            <Card.Grid>{t("模块 5", "Module 5")}</Card.Grid>
            <Card.Grid>{t("模块 6", "Module 6")}</Card.Grid>
          </Card>
        ),
      },
      {
        id: "inner",
        title: { zh: "内嵌卡片", en: "Inner Card" },
        description: {
          zh: 'type="inner" 用于在父卡片内区分次级分组。',
          en: 'Nest type="inner" cards cleanly inside a parent card.',
        },
        code: `import { Card, Tag } from "sui";

export function CardInnerDemo() {
  return (
    <Card title="Outer Card">
      <Card type="inner" title="Inner Card A" extra={<Tag color="green">Active</Tag>}>
        Subtle fill header bar for secondary grouping.
      </Card>
      <div style={{ "margin-top": "16px" }}>
        <Card type="inner" title="Inner Card B">
          Clear visual hierarchy inside complex panels.
        </Card>
      </div>
    </Card>
  );
}`,
        render: () => (
          <Card title={t("外部容器", "Outer Card")}>
            <Card
              type="inner"
              title={t("内部子卡片 A", "Inner Card A")}
              extra={<Tag color="green">Active</Tag>}
            >
              {t("内嵌灰底标题栏。", "Subtle fill header bar for secondary grouping.")}
            </Card>
            <div style={{ "margin-top": "16px" }}>
              <Card type="inner" title={t("内部子卡片 B", "Inner Card B")}>
                {t("层次清晰的信息区块。", "Clear visual hierarchy inside complex panels.")}
              </Card>
            </div>
          </Card>
        ),
      },
      {
        id: "tabs",
        title: { zh: "带页签卡片", en: "With Tabs" },
        description: {
          zh: "支持 tabList、activeTabKey 及 tabBarExtraContent。",
          en: "Interactive tabbed card header with extra action node.",
        },
        code: `import { createSignal } from "solid-js";
import { Button, Card, Tag } from "sui";

export function CardTabsDemo() {
  const [tab, setTab] = createSignal("overview");

  return (
    <Card
      title="Workspace Overview"
      extra={<Tag color="primary">v0.1.0</Tag>}
      tabList={[
        { key: "overview", label: "Overview" },
        { key: "members", label: "Members" },
        { key: "billing", label: "Billing", disabled: true },
      ]}
      activeTabKey={tab()}
      onTabChange={setTab}
      tabBarExtraContent={
        <Button size="small" type="link">
          Export
        </Button>
      }
    >
      {tab() === "overview"
        ? "23 core Ant Design 5 styled components."
        : "Core maintainers: 4 active contributors."}
    </Card>
  );
}`,
        render: () => {
          const [tab, setTab] = createSignal("overview");
          return (
            <Card
              title={t("工作区概览", "Workspace Overview")}
              extra={<Tag color="primary">v0.1.0</Tag>}
              tabList={[
                { key: "overview", label: t("概览", "Overview") },
                { key: "members", label: t("成员", "Members") },
                { key: "billing", label: t("账单 (禁用)", "Billing"), disabled: true },
              ]}
              activeTabKey={tab()}
              onTabChange={setTab}
              tabBarExtraContent={
                <Button size="small" type="link">
                  {t("导出", "Export")}
                </Button>
              }
            >
              {tab() === "overview"
                ? t(
                    "当前组件库包含 23 个核心 Ant Design 5 风格组件。",
                    "23 core Ant Design 5 styled components."
                  )
                : t("核心维护团队：4 位活跃贡献者。", "Core maintainers: 4 active contributors.")}
            </Card>
          );
        },
      },
    ],
    props: [
      { name: "title", description: { zh: "卡片标题", en: "Card title" }, type: "JSX.Element" },
      {
        name: "extra",
        description: {
          zh: "卡片右上角的操作区域",
          en: "Content rendered in the top-right corner",
        },
        type: "JSX.Element",
      },
      {
        name: "cover",
        description: { zh: "卡片封面", en: "Card cover media" },
        type: "JSX.Element",
      },
      {
        name: "actions",
        description: {
          zh: "卡片操作组，位置在卡片底部",
          en: "Action list rendered in the card footer",
        },
        type: "JSX.Element[]",
      },
      {
        name: "size",
        description: { zh: "卡片尺寸", en: "Card size density" },
        type: "'default' | 'small'",
        default: "'default'",
      },
      {
        name: "variant",
        description: { zh: "卡片形态变体", en: "Card border variant" },
        type: "'outlined' | 'borderless'",
        default: "'outlined'",
      },
      {
        name: "bordered",
        description: {
          zh: "是否显示边框（传入 false 等价于 variant='borderless'）",
          en: "Show border (false overrides variant to 'borderless')",
        },
        type: "boolean",
        default: "true",
      },
      {
        name: "type",
        description: { zh: "卡片类型，可设置为 inner 内嵌卡片", en: "Card type (inner nesting)" },
        type: "'inner'",
      },
      {
        name: "hoverable",
        description: { zh: "鼠标移过时可浮起阴影", en: "Lift card shadow on hover" },
        type: "boolean",
        default: "false",
      },
      {
        name: "loading",
        description: {
          zh: "当卡片内容还在加载中时，显示骨架占位",
          en: "Show shimmer skeleton lines while loading",
        },
        type: "boolean",
        default: "false",
      },
      {
        name: "tabList",
        description: { zh: "页签标题列表", en: "List of tab items in the header" },
        type: "CardTabListType[]",
      },
      {
        name: "activeTabKey",
        description: { zh: "当前激活页签的 key（受控）", en: "Controlled active tab key" },
        type: "string",
      },
      {
        name: "defaultActiveTabKey",
        description: {
          zh: "初始化选中页签的 key（默认取第一项）",
          en: "Initial active tab key (defaults to first tab)",
        },
        type: "string",
      },
      {
        name: "tabBarExtraContent",
        description: { zh: "tab bar 上额外的元素", en: "Extra element in the tab bar" },
        type: "JSX.Element",
      },
      {
        name: "onTabChange",
        description: { zh: "页签切换的回调", en: "Callback fired when active tab changes" },
        type: "(key: string) => void",
      },
      {
        name: "prefixCls",
        description: { zh: "自定义类名前缀", en: "Custom class prefix" },
        type: "string",
        default: '"s-card"',
      },
      {
        name: "classes",
        description: { zh: "语义化插槽类名映射", en: "Semantic class names map" },
        type: "SemanticClassNames<CardSlots>",
      },
      {
        name: "styles",
        description: { zh: "语义化插槽样式映射", en: "Semantic inline styles map" },
        type: "SemanticStyles<CardSlots>",
      },
    ],
    extraTables: [
      {
        id: "card-meta-props",
        title: { zh: "Card.Meta API", en: "Card.Meta API" },
        description: {
          zh: "用于承载头像、标题与描述。语义插槽：root | avatar | detail | title | description。",
          en: "Metadata row for avatar, title, and description. Semantic slots: root | avatar | detail | title | description.",
        },
        props: [
          {
            name: "avatar",
            description: { zh: "头像/图标", en: "Avatar or icon element" },
            type: "JSX.Element",
          },
          {
            name: "title",
            description: { zh: "标题内容", en: "Title content" },
            type: "JSX.Element",
          },
          {
            name: "description",
            description: { zh: "描述内容", en: "Description content" },
            type: "JSX.Element",
          },
          {
            name: "prefixCls",
            description: { zh: "自定义类名前缀", en: "Custom class prefix" },
            type: "string",
            default: '"s-card-meta"',
          },
          {
            name: "classes",
            description: { zh: "语义化插槽类名映射", en: "Semantic class names map" },
            type: "SemanticClassNames<'root' | 'avatar' | 'detail' | 'title' | 'description'>",
          },
          {
            name: "styles",
            description: { zh: "语义化插槽样式映射", en: "Semantic inline styles map" },
            type: "SemanticStyles<'root' | 'avatar' | 'detail' | 'title' | 'description'>",
          },
        ],
      },
      {
        id: "card-grid-props",
        title: { zh: "Card.Grid API", en: "Card.Grid API" },
        description: {
          zh: "无缝三列网格单元格。语义插槽：root。",
          en: "Seamless 3-column grid cell. Semantic slot: root.",
        },
        props: [
          {
            name: "hoverable",
            description: { zh: "鼠标移过时可浮起阴影", en: "Lift cell shadow on hover" },
            type: "boolean",
            default: "true",
          },
          {
            name: "prefixCls",
            description: { zh: "自定义类名前缀", en: "Custom class prefix" },
            type: "string",
            default: '"s-card-grid"',
          },
          {
            name: "classes",
            description: { zh: "语义化插槽类名映射", en: "Semantic class names map" },
            type: "SemanticClassNames<'root'>",
          },
          {
            name: "styles",
            description: { zh: "语义化插槽样式映射", en: "Semantic inline styles map" },
            type: "SemanticStyles<'root'>",
          },
        ],
      },
      {
        id: "card-tab-list-type",
        title: { zh: "CardTabListType", en: "CardTabListType" },
        props: [
          {
            name: "key",
            description: { zh: "页签唯一标识", en: "Unique tab key" },
            type: "string",
          },
          {
            name: "label",
            description: { zh: "页签显示文本或节点", en: "Tab label element" },
            type: "JSX.Element",
          },
          {
            name: "disabled",
            description: { zh: "是否禁用该页签", en: "Whether this tab is disabled" },
            type: "boolean",
            default: "false",
          },
        ],
      },
    ],
    semanticSlots: [
      {
        slot: "root",
        description: { zh: "卡片根容器 (.s-card)", en: "Root container (.s-card)" },
      },
      {
        slot: "header",
        description: { zh: "头部区域 (.s-card-head)", en: "Header section (.s-card-head)" },
      },
      {
        slot: "title",
        description: {
          zh: "标题节点 (.s-card-head-title)",
          en: "Title element (.s-card-head-title)",
        },
      },
      {
        slot: "extra",
        description: {
          zh: "右上角操作区 (.s-card-extra)",
          en: "Extra action wrapper (.s-card-extra)",
        },
      },
      {
        slot: "cover",
        description: { zh: "封面容器 (.s-card-cover)", en: "Cover wrapper (.s-card-cover)" },
      },
      {
        slot: "body",
        description: { zh: "正文容器 (.s-card-body)", en: "Body content area (.s-card-body)" },
      },
      {
        slot: "actions",
        description: {
          zh: "底部操作栏 (.s-card-actions)",
          en: "Footer actions list (.s-card-actions)",
        },
      },
      {
        slot: "tabs",
        description: { zh: "页签导航条 (.s-card-tabs)", en: "Tab bar wrapper (.s-card-tabs)" },
      },
    ],
    designTokens: [
      {
        name: "--s-color-bg-container",
        description: { zh: "卡片与底部操作栏背景色", en: "Card and footer actions background" },
        type: "color",
        default: "#ffffff / #141414 (dark)",
      },
      {
        name: "--s-color-border-secondary",
        description: { zh: "卡片边框与分割线颜色", en: "Card border and hairline divider color" },
        type: "color",
        default: "#f0f0f0 / #303030 (dark)",
      },
      {
        name: "--s-color-fill-alter",
        description: { zh: "inner 内嵌卡片头部背景色", en: "Inner card header background" },
        type: "color",
        default: "rgba(0, 0, 0, 0.02) / rgba(255, 255, 255, 0.04) (dark)",
      },
      {
        name: "--s-radius-lg",
        description: { zh: "卡片圆角", en: "Card border radius" },
        type: "px",
        default: "8px",
      },
      {
        name: "--s-font-size-lg",
        description: { zh: "卡片标题与 Meta 标题字号", en: "Card and Meta title font size" },
        type: "px",
        default: "16px",
      },
      {
        name: "--s-primary",
        description: {
          zh: "激活页签与操作栏悬停色",
          en: "Active tab and footer action hover color",
        },
        type: "color",
        default: "#1677ff / #1668dc (dark)",
      },
      {
        name: "--s-shadow-sm",
        description: { zh: "hoverable 悬停阴影", en: "Hover elevation shadow" },
        type: "shadow",
        default:
          "0 1px 2px 0 rgba(0, 0, 0, 0.03), 0 1px 6px -1px rgba(0, 0, 0, 0.02), 0 2px 4px 0 rgba(0, 0, 0, 0.02)",
      },
      {
        name: "--s-color-fill-tertiary",
        description: { zh: "loading 骨架渐变底色", en: "Loading skeleton base fill color" },
        type: "color",
        default: "rgba(0, 0, 0, 0.04) / rgba(255, 255, 255, 0.08) (dark)",
      },
    ],
    faq: [
      {
        question: {
          zh: "Card.Grid 为何不会出现双重边框？",
          en: "Why don't adjacent Card.Grid cells show double borders?",
        },
        answer: {
          zh: "Card.Grid 采用 inset box-shadow 描边，并在父容器包含 .s-card-grid 时自动移除 body 内边距与外侧 1px 偏移。",
          en: "Card.Grid draws hairlines with inset box-shadow, while the parent card body removes padding and applies a -1px offset when containing grids.",
        },
      },
    ],
  },
  {
    name: "Collapse",
    slug: "collapse",
    category: "display",
    subComponents: ["Collapse.Panel"],
    title: { zh: "折叠面板", en: "Collapse" },
    description: {
      zh: "采用 CSS Grid 固有高度过渡动画，支持 items 或 Collapse.Panel 声明式写法、手风琴、无边框/幽灵、箭头位置及可交互 extra 按钮。",
      en: "Smooth CSS grid height transitions supporting items or Collapse.Panel, accordion, borderless/ghost, icon placement, and interactive extra controls.",
    },
    whenToUse: {
      zh: [
        "需要对复杂区域进行分组和隐藏，保持页面信息简洁时。",
        "手风琴模式适用于 FAQ 或一次仅关注单个设置分组的场景。",
        "使用 ghost 幽灵模式融入透明侧栏或无边框详情抽屉。",
      ],
      en: [
        "To organize complex content into expandable groups and reduce visual clutter.",
        "Use accordion mode for FAQs or workflows where only one section should stay open.",
        "Use ghost mode to blend seamlessly into sidebars or borderless drawers.",
      ],
    },
    howToUse: {
      description: {
        zh: "推荐通过 items 数组配置面板，也兼容 Collapse.Panel 声明式子组件；注意 items 优先级高于子元素。",
        en: "Configure panels via the items array (recommended) or declarative Collapse.Panel children. Passing items takes precedence over children.",
      },
      code: `import { Collapse } from "sui";

export function App() {
  return (
    <Collapse
      defaultActiveKey={["1"]}
      items={[
        { key: "1", label: "Panel 1", children: "First section content." },
        { key: "2", label: "Panel 2", children: "Second section content." },
      ]}
    />
  );
}`,
    },
    demos: [
      {
        id: "basic-sizes",
        title: { zh: "基础与三种尺寸", en: "Basic & Sizes" },
        description: {
          zh: "切换 small / middle / large，也可同时展开多项。",
          en: "Switch sizes and expand multiple panels simultaneously.",
        },
        code: `import { createSignal } from "solid-js";
import { Collapse, Flex, Segmented } from "sui";

export function CollapseSizesDemo() {
  const [size, setSize] = createSignal<"small" | "middle" | "large">("middle");

  return (
    <Flex vertical gap="middle">
      <Segmented
        value={size()}
        onChange={(v) => setSize(v as "small" | "middle" | "large")}
        options={["small", "middle", "large"]}
      />
      <Collapse
        size={size()}
        defaultActiveKey={["1"]}
        items={[
          { key: "1", label: "Panel Header 1", children: "Content for panel 1." },
          { key: "2", label: "Panel Header 2", children: "Content for panel 2." },
          { key: "3", label: "Panel Header 3", children: "Content for panel 3." },
        ]}
      />
    </Flex>
  );
}`,
        render: () => {
          const [size, setSize] = createSignal<"small" | "middle" | "large">("middle");
          return (
            <Flex vertical gap="middle">
              <Segmented
                value={size()}
                onChange={(v) => setSize(v as "small" | "middle" | "large")}
                options={["small", "middle", "large"]}
              />
              <Collapse
                size={size()}
                defaultActiveKey={["1"]}
                items={[
                  {
                    key: "1",
                    label: t("面板标题 1", "Panel Header 1"),
                    children: t("这是第一段折叠面板内容。", "Content for panel 1."),
                  },
                  {
                    key: "2",
                    label: t("面板标题 2", "Panel Header 2"),
                    children: t("这是第二段折叠面板内容。", "Content for panel 2."),
                  },
                  {
                    key: "3",
                    label: t("面板标题 3", "Panel Header 3"),
                    children: t("这是第三段折叠面板内容。", "Content for panel 3."),
                  },
                ]}
              />
            </Flex>
          );
        },
      },
      {
        id: "accordion",
        title: { zh: "手风琴模式", en: "Accordion" },
        description: {
          zh: "每次只允许打开一个面板，同时支持 Collapse.Panel 声明式写法。",
          en: "Only one panel stays open at a time; also supports Collapse.Panel children.",
        },
        code: `import { Collapse } from "sui";

export function CollapseAccordionDemo() {
  return (
    <Collapse accordion defaultActiveKey="1">
      <Collapse.Panel key="1" header="How does sui differ from headless UI?">
        sui matches Ant Design 5.x visuals and behaviors with semantic slot styling built in.
      </Collapse.Panel>
      <Collapse.Panel key="2" header="How do I customize theme tokens?">
        Pass theme.token.colorPrimary and borderRadius to ConfigProvider.
      </Collapse.Panel>
      <Collapse.Panel key="3" header="Is tree-shaking supported?">
        Yes, each component ships an independent entry and split stylesheet.
      </Collapse.Panel>
    </Collapse>
  );
}`,
        render: () => (
          <Collapse accordion defaultActiveKey="1">
            <Collapse.Panel
              key="1"
              header={t("sui 与 headless UI 有什么区别？", "How does sui differ from headless UI?")}
            >
              {t(
                "sui 完整对齐 Ant Design 5.x 视觉规范与行为，同时内置语义化 classes/styles。",
                "sui matches Ant Design 5.x visuals and behaviors with semantic slot styling built in."
              )}
            </Collapse.Panel>
            <Collapse.Panel
              key="2"
              header={t("如何自定义主题色与圆角？", "How do I customize theme tokens?")}
            >
              {t(
                "通过 ConfigProvider 传入 theme.token.colorPrimary 与 borderRadius。",
                "Pass theme.token.colorPrimary and borderRadius to ConfigProvider."
              )}
            </Collapse.Panel>
            <Collapse.Panel key="3" header={t("是否支持按需加载？", "Is tree-shaking supported?")}>
              {t(
                "支持，每个组件均拥有独立入口与独立 CSS 文件。",
                "Yes, each component ships an independent entry and split stylesheet."
              )}
            </Collapse.Panel>
          </Collapse>
        ),
      },
      {
        id: "nested-ghost",
        title: { zh: "嵌套、无边框与幽灵模式", en: "Nested, Borderless & Ghost" },
        description: {
          zh: "灵活适应详情抽屉与轻量 FAQ 页面。",
          en: "Adaptable for nested settings, borderless lists, and ghost FAQs.",
        },
        code: `import { Collapse, Flex } from "sui";

export function CollapseNestedGhostDemo() {
  return (
    <Flex vertical gap="large">
      <Collapse
        bordered={false}
        defaultActiveKey="n1"
        items={[
          {
            key: "n1",
            label: "Borderless Outer (Nested)",
            children: (
              <Collapse
                size="small"
                defaultActiveKey="sub1"
                items={[
                  {
                    key: "sub1",
                    label: "Nested Panel",
                    children: "Clean nested collapse structure.",
                  },
                ]}
              />
            ),
          },
          { key: "n2", label: "Borderless Item 2", children: "Minimal hairline separation." },
        ]}
      />
      <Collapse
        ghost
        items={[
          {
            key: "g1",
            label: "Ghost Panel 1",
            children: "Transparent background blending seamlessly into surfaces.",
          },
          {
            key: "g2",
            label: "Ghost Panel 2",
            children: "Great for lightweight help sections.",
          },
        ]}
      />
    </Flex>
  );
}`,
        render: () => (
          <Flex vertical gap="large">
            <Collapse
              bordered={false}
              defaultActiveKey="n1"
              items={[
                {
                  key: "n1",
                  label: t("无边框外层（内嵌子面板）", "Borderless Outer (Nested)"),
                  children: (
                    <Collapse
                      size="small"
                      defaultActiveKey="sub1"
                      items={[
                        {
                          key: "sub1",
                          label: t("子面板", "Nested Panel"),
                          children: t("清晰的两级嵌套结构。", "Clean nested collapse structure."),
                        },
                      ]}
                    />
                  ),
                },
                {
                  key: "n2",
                  label: t("无边框项目 2", "Borderless Item 2"),
                  children: t("轻量分割线条。", "Minimal hairline separation."),
                },
              ]}
            />
            <Collapse
              ghost
              items={[
                {
                  key: "g1",
                  label: t("幽灵模式面板 1", "Ghost Panel 1"),
                  children: t(
                    "透明背景，融入任意表面。",
                    "Transparent background blending seamlessly into surfaces."
                  ),
                },
                {
                  key: "g2",
                  label: t("幽灵模式面板 2", "Ghost Panel 2"),
                  children: t("适合侧栏或轻量帮助列表。", "Great for lightweight help sections."),
                },
              ]}
            />
          </Flex>
        ),
      },
      {
        id: "icon-extra",
        title: {
          zh: "箭头位置、自定义图标与可点击 Extra",
          en: "Icon Position & Interactive Extra",
        },
        description: {
          zh: '标题采用 role="button" div，因此 extra 内可安全放置 <Button> 而不触发折叠。',
          en: "Headers use div[role='button'], allowing real <Button> controls in extra safely.",
        },
        code: `import { Button, Collapse, Tag, message } from "sui";
import { PlusIcon } from "_utils/icons";

export function CollapseIconExtraDemo() {
  return (
    <Collapse
      expandIconPosition="end"
      expandIcon={({ isActive }) => (
        <PlusIcon
          size={14}
          style={{
            transform: isActive ? "rotate(45deg)" : "none",
            transition: "transform 0.2s",
          }}
        />
      )}
      items={[
        {
          key: "e1",
          label: "Notification Rules",
          extra: (
            <Button
              size="small"
              type="link"
              onClick={() => message.success("Extra clicked without toggling")}
            >
              Edit
            </Button>
          ),
          children: "Clicking Edit won't toggle the panel.",
        },
        {
          key: "e2",
          label: "Security Audit",
          extra: <Tag color="green">ON</Tag>,
          children: "Custom rotating plus expand icon.",
        },
      ]}
    />
  );
}`,
        render: () => (
          <Collapse
            expandIconPosition="end"
            expandIcon={({ isActive }) => (
              <PlusIcon
                size={14}
                style={{
                  transform: isActive ? "rotate(45deg)" : "none",
                  transition: "transform 0.2s",
                }}
              />
            )}
            items={[
              {
                key: "e1",
                label: t("通知策略", "Notification Rules"),
                extra: (
                  <Button
                    size="small"
                    type="link"
                    onClick={() =>
                      message.success(
                        t("点击了 Extra 按钮（未折叠）", "Extra clicked without toggling")
                      )
                    }
                  >
                    {t("编辑", "Edit")}
                  </Button>
                ),
                children: t(
                  "点击右上角“编辑”不会触发展开/收起。",
                  "Clicking Edit won't toggle the panel."
                ),
              },
              {
                key: "e2",
                label: t("安全审计", "Security Audit"),
                extra: <Tag color="green">ON</Tag>,
                children: t("自定义旋转加号展开图标。", "Custom rotating plus expand icon."),
              },
            ]}
          />
        ),
      },
      {
        id: "collapsible",
        title: { zh: "可折叠区域控制 (header / icon / disabled)", en: "Collapsible Modes" },
        description: {
          zh: "限制仅点击箭头可展开，或完全禁用某项。",
          en: "Restrict toggling to the icon or disable specific panels.",
        },
        code: `import { Collapse } from "sui";

export function CollapseCollapsibleDemo() {
  return (
    <Collapse
      items={[
        {
          key: "h",
          collapsible: "header",
          label: "Collapsible: header",
          children: "Click anywhere on header.",
        },
        {
          key: "i",
          collapsible: "icon",
          label: "Collapsible: icon only",
          children: "Only the chevron button toggles this panel.",
        },
        {
          key: "d",
          collapsible: "disabled",
          label: "Disabled Panel",
          children: "Disabled.",
        },
      ]}
    />
  );
}`,
        render: () => (
          <Collapse
            items={[
              {
                key: "h",
                collapsible: "header",
                label: t("仅标题可折叠 (header)", "Collapsible: header"),
                children: t("点击整行标题可切换。", "Click anywhere on header."),
              },
              {
                key: "i",
                collapsible: "icon",
                label: t("仅点击左侧箭头折叠 (icon)", "Collapsible: icon only"),
                children: t(
                  "只有箭头按钮响应点击。",
                  "Only the chevron button toggles this panel."
                ),
              },
              {
                key: "d",
                collapsible: "disabled",
                label: t("已禁用 (disabled)", "Disabled Panel"),
                children: t("不可展开。", "Disabled."),
              },
            ]}
          />
        ),
      },
    ],
    props: [
      {
        name: "items",
        description: {
          zh: "面板配置项（亦支持 Collapse.Panel）",
          en: "Collapse items array (or Collapse.Panel children)",
        },
        type: "CollapseItemType[]",
      },
      {
        name: "activeKey",
        description: { zh: "当前激活面板的 key（受控）", en: "Controlled active panel key(s)" },
        type: "string | number | Array<string | number>",
      },
      {
        name: "defaultActiveKey",
        description: { zh: "初始化选中面板的 key", en: "Initial active panel key(s)" },
        type: "string | number | Array<string | number>",
      },
      {
        name: "accordion",
        description: {
          zh: "手风琴模式（一次仅展开一个面板）",
          en: "Accordion mode (only one panel open at a time)",
        },
        type: "boolean",
        default: "false",
      },
      {
        name: "bordered",
        description: { zh: "是否显示外边框", en: "Show outer border" },
        type: "boolean",
        default: "true",
      },
      {
        name: "ghost",
        description: { zh: "使折叠面板透明且无边框", en: "Transparent borderless ghost style" },
        type: "boolean",
        default: "false",
      },
      {
        name: "size",
        description: { zh: "面板尺寸", en: "Collapse panel size" },
        type: "'small' | 'middle' | 'large'",
        default: "'middle'",
      },
      {
        name: "expandIcon",
        description: { zh: "自定义切换图标", en: "Customize the expand icon renderer" },
        type: "(panelProps: { isActive: boolean; collapsible?: CollapseCollapsibleType }) => JSX.Element",
      },
      {
        name: "expandIconPosition",
        description: { zh: "设置图标位置", en: "Expand icon placement" },
        type: "'start' | 'end'",
        default: "'start'",
      },
      {
        name: "collapsible",
        description: {
          zh: "统一指定可触发折叠的区域",
          en: "Default toggle trigger zone for all panels",
        },
        type: "'header' | 'icon' | 'disabled'",
      },
      {
        name: "destroyOnHidden",
        description: {
          zh: "折叠收起后销毁隐藏面板内容",
          en: "Unmount hidden panel content after collapse",
        },
        type: "boolean",
        default: "false",
      },
      {
        name: "destroyInactivePanel",
        description: {
          zh: "destroyOnHidden 的别名（兼容旧版写法）",
          en: "Alias for destroyOnHidden (Antd v4/v5 compatibility)",
        },
        type: "boolean",
        default: "false",
      },
      {
        name: "onChange",
        description: {
          zh: "切换面板回调（手风琴模式返回 string，否则返回 string[]）",
          en: "Change handler (string in accordion mode, string[] otherwise)",
        },
        type: "(keys: string | string[]) => void",
      },
      {
        name: "prefixCls",
        description: { zh: "自定义类名前缀", en: "Custom class prefix" },
        type: "string",
        default: '"s-collapse"',
      },
      {
        name: "classes",
        description: { zh: "语义化插槽类名映射", en: "Semantic class names map" },
        type: "SemanticClassNames<CollapseSlots>",
      },
      {
        name: "styles",
        description: { zh: "语义化插槽样式映射", en: "Semantic inline styles map" },
        type: "SemanticStyles<CollapseSlots>",
      },
    ],
    extraTables: [
      {
        id: "collapse-item-type",
        title: { zh: "CollapseItemType", en: "CollapseItemType" },
        props: [
          {
            name: "key",
            description: { zh: "面板唯一标识", en: "Unique panel key" },
            type: "string | number",
          },
          {
            name: "label",
            description: { zh: "面板标题内容", en: "Panel header label" },
            type: "JSX.Element",
          },
          {
            name: "children",
            description: { zh: "面板展开内容", en: "Expanded body content" },
            type: "JSX.Element",
          },
          {
            name: "extra",
            description: { zh: "标题栏右侧自定义内容", en: "Extra element on the header end" },
            type: "JSX.Element",
          },
          {
            name: "showArrow",
            description: { zh: "是否显示展开箭头", en: "Whether to show the expand icon" },
            type: "boolean",
            default: "true",
          },
          {
            name: "collapsible",
            description: {
              zh: "单独控制此面板触发区域",
              en: "Override trigger zone for this item",
            },
            type: "'header' | 'icon' | 'disabled'",
          },
          {
            name: "class",
            description: { zh: "单项容器自定义类名", en: "Custom class name for this item" },
            type: "string",
          },
          {
            name: "style",
            description: { zh: "单项容器自定义样式", en: "Custom inline style for this item" },
            type: "CSSProperties",
          },
        ],
      },
      {
        id: "collapse-panel-props",
        title: { zh: "Collapse.Panel API", en: "Collapse.Panel API" },
        description: {
          zh: "声明式子组件写法，仅在未传递 items 属性时生效。",
          en: "Declarative child panel API; ignored when the items prop is provided.",
        },
        props: [
          {
            name: "key",
            description: { zh: "面板唯一标识", en: "Unique panel key" },
            type: "string | number",
          },
          {
            name: "header",
            description: {
              zh: "面板标题内容（对应 items.label）",
              en: "Panel header (maps to items.label)",
            },
            type: "JSX.Element",
          },
          {
            name: "extra",
            description: { zh: "标题栏右侧扩展区", en: "Extra element on the header end" },
            type: "JSX.Element",
          },
          {
            name: "showArrow",
            description: { zh: "是否显示展开箭头", en: "Whether to show the expand icon" },
            type: "boolean",
            default: "true",
          },
          {
            name: "collapsible",
            description: { zh: "单独控制触发区域", en: "Override trigger zone" },
            type: "'header' | 'icon' | 'disabled'",
          },
          {
            name: "class",
            description: {
              zh: "面板容器自定义类名",
              en: "Custom class name forwarded to the item",
            },
            type: "string",
          },
          {
            name: "style",
            description: {
              zh: "面板容器自定义样式",
              en: "Custom style object forwarded to the item",
            },
            type: "CSSProperties",
          },
        ],
      },
    ],
    semanticSlots: [
      {
        slot: "root",
        description: { zh: "根容器 (.s-collapse)", en: "Root wrapper (.s-collapse)" },
      },
      {
        slot: "item",
        description: {
          zh: "单个面板容器 (.s-collapse-item)",
          en: "Panel item wrapper (.s-collapse-item)",
        },
      },
      {
        slot: "header",
        description: {
          zh: "标题触发条 (.s-collapse-header)",
          en: "Header trigger bar (.s-collapse-header)",
        },
      },
      {
        slot: "title",
        description: {
          zh: "标题文案 (.s-collapse-header-text)",
          en: "Title span (.s-collapse-header-text)",
        },
      },
      {
        slot: "icon",
        description: {
          zh: "展开箭头 (.s-collapse-expand-icon)",
          en: "Expand icon wrapper (.s-collapse-expand-icon)",
        },
      },
      {
        slot: "extra",
        description: {
          zh: "右侧扩展区 (.s-collapse-extra)",
          en: "Extra slot wrapper (.s-collapse-extra)",
        },
      },
      {
        slot: "body",
        description: {
          zh: "展开内容区域 (.s-collapse-content-box)",
          en: "Expanded panel body (.s-collapse-content-box)",
        },
      },
    ],
    designTokens: [
      {
        name: "--s-color-border",
        description: { zh: "折叠面板边框与分割线颜色", en: "Collapse border and divider color" },
        type: "color",
        default: "#d9d9d9 / #424242 (dark)",
      },
      {
        name: "--s-color-fill-alter",
        description: { zh: "面板标题栏背景色", en: "Panel header background fill" },
        type: "color",
        default: "rgba(0, 0, 0, 0.02) / rgba(255, 255, 255, 0.04) (dark)",
      },
      {
        name: "--s-color-bg-container",
        description: { zh: "展开内容区域背景色", en: "Expanded panel body background" },
        type: "color",
        default: "#ffffff / #141414 (dark)",
      },
      {
        name: "--s-color-text",
        description: { zh: "标题与正文文字色", en: "Header and body text color" },
        type: "color",
        default: "rgba(0, 0, 0, 0.88) / rgba(255, 255, 255, 0.85) (dark)",
      },
      {
        name: "--s-color-text-disabled",
        description: { zh: "禁用项标题色", en: "Disabled header text color" },
        type: "color",
        default: "rgba(0, 0, 0, 0.25) / rgba(255, 255, 255, 0.25) (dark)",
      },
      {
        name: "--s-radius-lg",
        description: { zh: "外层容器圆角", en: "Outer container border radius" },
        type: "px",
        default: "8px",
      },
      {
        name: "--s-font-size",
        description: { zh: "常规与小尺寸字号", en: "Default and small font size" },
        type: "px",
        default: "14px",
      },
      {
        name: "--s-font-size-lg",
        description: { zh: "large 尺寸标题字号", en: "Large header font size" },
        type: "px",
        default: "16px",
      },
    ],
    faq: [
      {
        question: {
          zh: "onChange 在手风琴模式与普通模式下的参数类型有什么区别？",
          en: "How does onChange differ between accordion and normal mode?",
        },
        answer: {
          zh: '启用 accordion 时，onChange 接收当前激活的单个 string（收起为空字符串 ""）；普通模式下接收 string[]。',
          en: "In accordion mode, onChange receives a single string (empty string when collapsed). In standard mode, it receives string[].",
        },
      },
    ],
  },
  {
    name: "Descriptions",
    slug: "descriptions",
    category: "display",
    title: { zh: "描述列表", en: "Descriptions" },
    description: {
      zh: '成组展示只读字段信息，支持冒号开关、边框表格、尺寸切换、响应式列数、垂直布局及 span="filled" 自动补满。',
      en: 'Read-only key-value summary supporting colon toggle, bordered table, sizes, responsive columns, vertical layout, and span="filled".',
    },
    whenToUse: {
      zh: [
        "在详情页、抽屉或审核面板中成组展示多个只读字段时。",
        "需要在桌面端与移动端间自动调整每行列数（响应式 column 对象）时。",
        '使用 bordered 与 span="filled" 呈现对齐严谨的表格化配置摘要。',
      ],
      en: [
        "To present grouped read-only metadata in detail pages, drawers, or audit views.",
        "When column counts should adapt automatically across breakpoints.",
        'With bordered and span="filled" for structured summary tables with flush rows.',
      ],
    },
    howToUse: {
      description: {
        zh: "向 items 传入标签与内容数组，可通过 column 控制每行列数（支持断点对象），或设置 bordered 开启表格边框。",
        en: "Pass field definitions via items, control columns per row with column (number or breakpoint map), and toggle bordered for table borders.",
      },
      code: `import { Descriptions } from "sui";

export function App() {
  return (
    <Descriptions
      title="User Info"
      items={[
        { key: "name", label: "Name", children: "Lin Na" },
        { key: "city", label: "City", children: "Hangzhou" },
        { key: "role", label: "Role", children: "Maintainer" },
      ]}
    />
  );
}`,
    },
    demos: [
      {
        id: "basic",
        title: { zh: "基础用法与冒号控制", en: "Basic & Colon" },
        description: {
          zh: "无边框默认显示冒号，可通过 colon={false} 关闭。",
          en: "Displays colons by default; toggle with colon prop.",
        },
        code: `import { createSignal } from "solid-js";
import { Button, Descriptions, Flex } from "sui";

export function DescriptionsBasicDemo() {
  const [colon, setColon] = createSignal(true);

  return (
    <Flex vertical gap="small">
      <div>
        <Button size="small" onClick={() => setColon((v) => !v)}>
          colon: {String(colon())}
        </Button>
      </div>
      <Descriptions
        title="User Info"
        colon={colon()}
        items={[
          { key: "1", label: "Name", children: "Lin Na" },
          { key: "2", label: "Phone", children: "1810000000" },
          { key: "3", label: "City", children: "Hangzhou" },
          { key: "4", label: "Note", children: "Core maintainer" },
          { key: "5", label: "Address", span: 2, children: "West Lake District, Hangzhou" },
        ]}
      />
    </Flex>
  );
}`,
        render: () => {
          const [colon, setColon] = createSignal(true);
          return (
            <Flex vertical gap="small">
              <div>
                <Button size="small" onClick={() => setColon((v) => !v)}>
                  colon: {String(colon())}
                </Button>
              </div>
              <Descriptions
                title={t("用户信息", "User Info")}
                colon={colon()}
                items={[
                  { key: "1", label: t("用户名", "Name"), children: "Lin Na" },
                  { key: "2", label: t("电话", "Phone"), children: "1810000000" },
                  { key: "3", label: t("城市", "City"), children: "Hangzhou" },
                  {
                    key: "4",
                    label: t("备注", "Note"),
                    children: t("核心开发者", "Core maintainer"),
                  },
                  {
                    key: "5",
                    label: t("地址", "Address"),
                    span: 2,
                    children: t("浙江省杭州市西湖区", "West Lake District, Hangzhou"),
                  },
                ]}
              />
            </Flex>
          );
        },
      },
      {
        id: "bordered",
        title: { zh: '带边框与 span="filled"', en: 'Bordered & span="filled"' },
        description: {
          zh: '最后一行使用 span="filled" 自动占满剩余单元格。',
          en: 'Use span="filled" to stretch the final field across remaining columns.',
        },
        code: `import { Badge, Button, Descriptions } from "sui";

export function DescriptionsBorderedDemo() {
  return (
    <Descriptions
      title="Service Instance"
      extra={<Button size="small">Edit</Button>}
      bordered
      column={2}
      items={[
        { key: "name", label: "Name", children: "s-docs-prod" },
        { key: "status", label: "Status", children: <Badge status="success" text="Running" /> },
        { key: "stack", label: "Stack", children: "SolidJS 2.0 + Vite 8 + Less" },
        { key: "region", label: "Region", children: "ap-east-1" },
        {
          key: "notes",
          label: "Notes",
          span: "filled",
          children: "Automatic WCAG contrast token system powered by CSS variables.",
        },
      ]}
    />
  );
}`,
        render: () => (
          <Descriptions
            title={t("服务实例信息", "Service Instance")}
            extra={<Button size="small">{t("编辑", "Edit")}</Button>}
            bordered
            column={2}
            items={[
              { key: "name", label: t("名称", "Name"), children: "s-docs-prod" },
              {
                key: "status",
                label: t("状态", "Status"),
                children: <Badge status="success" text={t("运行中", "Running")} />,
              },
              {
                key: "stack",
                label: t("技术栈", "Stack"),
                children: "SolidJS 2.0 + Vite 8 + Less",
              },
              { key: "region", label: t("区域", "Region"), children: "ap-east-1" },
              {
                key: "notes",
                label: t("备注", "Notes"),
                span: "filled",
                children: t(
                  "自动生成对比前景色的 CSS 变量主题系统。",
                  "Automatic WCAG contrast token system powered by CSS variables."
                ),
              },
            ]}
          />
        ),
      },
      {
        id: "sizes",
        title: { zh: "尺寸与边框切换", en: "Sizes & Border Switch" },
        description: {
          zh: "实时切换 default / middle / small 与 bordered 模式。",
          en: "Toggle default, middle, small densities and border mode live.",
        },
        code: `import { createSignal } from "solid-js";
import { Descriptions, Flex, Segmented } from "sui";

export function DescriptionsSizesDemo() {
  const [size, setSize] = createSignal<"default" | "middle" | "small">("middle");
  const [bordered, setBordered] = createSignal(true);

  return (
    <Flex vertical gap="middle">
      <Flex gap="middle" wrap>
        <Segmented
          value={size()}
          onChange={(v) => setSize(v as "default" | "middle" | "small")}
          options={["default", "middle", "small"]}
        />
        <Segmented
          value={bordered() ? "bordered" : "plain"}
          onChange={(v) => setBordered(v === "bordered")}
          options={["bordered", "plain"]}
        />
      </Flex>
      <Descriptions
        size={size()}
        bordered={bordered()}
        column={3}
        items={[
          { key: "p", label: "Product", children: "Cloud DB" },
          { key: "b", label: "Billing", children: "Prepaid" },
          { key: "t", label: "Time", children: "18:00:00" },
          { key: "a", label: "Amount", children: "$80.00" },
          { key: "d", label: "Discount", children: "$20.00" },
          { key: "o", label: "Official", children: "$60.00" },
        ]}
      />
    </Flex>
  );
}`,
        render: () => {
          const [size, setSize] = createSignal<"default" | "middle" | "small">("middle");
          const [bordered, setBordered] = createSignal(true);
          return (
            <Flex vertical gap="middle">
              <Flex gap="middle" wrap>
                <Segmented
                  value={size()}
                  onChange={(v) => setSize(v as "default" | "middle" | "small")}
                  options={["default", "middle", "small"]}
                />
                <Segmented
                  value={bordered() ? "bordered" : "plain"}
                  onChange={(v) => setBordered(v === "bordered")}
                  options={["bordered", "plain"]}
                />
              </Flex>
              <Descriptions
                size={size()}
                bordered={bordered()}
                column={3}
                items={[
                  { key: "p", label: "Product", children: "Cloud DB" },
                  { key: "b", label: "Billing", children: "Prepaid" },
                  { key: "t", label: "Time", children: "18:00:00" },
                  { key: "a", label: "Amount", children: "$80.00" },
                  { key: "d", label: "Discount", children: "$20.00" },
                  { key: "o", label: "Official", children: "$60.00" },
                ]}
              />
            </Flex>
          );
        },
      },
      {
        id: "responsive",
        title: { zh: "响应式列数", en: "Responsive Columns" },
        description: {
          zh: "缩放窗口自动从 1 列自适应到 4 列。",
          en: "Reflows automatically from 1 column on mobile to 4 on desktop.",
        },
        code: `import { Descriptions } from "sui";

export function DescriptionsResponsiveDemo() {
  return (
    <Descriptions
      bordered
      size="small"
      column={{ xs: 1, sm: 2, md: 3, xl: 4 }}
      items={[
        { key: "1", label: "CPU", children: "4 vCPU" },
        { key: "2", label: "Memory", children: "16 GiB" },
        { key: "3", label: "Disk", children: "200 GiB" },
        { key: "4", label: "Network", children: "10 Gbps" },
      ]}
    />
  );
}`,
        render: () => (
          <Descriptions
            bordered
            size="small"
            column={{ xs: 1, sm: 2, md: 3, xl: 4 }}
            items={[
              { key: "1", label: "CPU", children: "4 vCPU" },
              { key: "2", label: "Memory", children: "16 GiB" },
              { key: "3", label: "Disk", children: "200 GiB" },
              { key: "4", label: "Network", children: "10 Gbps" },
            ]}
          />
        ),
      },
      {
        id: "vertical",
        title: { zh: "垂直布局（常规与带边框）", en: "Vertical Layout" },
        description: {
          zh: 'layout="vertical" 将标签置于内容上方。',
          en: "Stack labels cleanly above values in plain or bordered tables.",
        },
        code: `import { Descriptions, Flex, Tag } from "sui";

export function DescriptionsVerticalDemo() {
  return (
    <Flex vertical gap="large">
      <Descriptions
        layout="vertical"
        column={3}
        items={[
          { key: "1", label: "Plan", children: "Pro Team" },
          { key: "2", label: "Seats", children: "50" },
          { key: "3", label: "Status", children: <Tag color="green">Active</Tag> },
        ]}
      />
      <Descriptions
        layout="vertical"
        bordered
        size="small"
        column={2}
        items={[
          { key: "1", label: "Endpoint", children: "https://api.example.com" },
          { key: "2", label: "TLS", children: "1.3" },
          {
            key: "3",
            label: "Description",
            span: "filled",
            children: "Bordered vertical layout with clean single outer border.",
          },
        ]}
      />
    </Flex>
  );
}`,
        render: () => (
          <Flex vertical gap="large">
            <Descriptions
              layout="vertical"
              column={3}
              items={[
                { key: "1", label: t("方案名称", "Plan"), children: "Pro Team" },
                { key: "2", label: t("成员上限", "Seats"), children: "50" },
                { key: "3", label: t("状态", "Status"), children: <Tag color="green">Active</Tag> },
              ]}
            />
            <Descriptions
              layout="vertical"
              bordered
              size="small"
              column={2}
              items={[
                { key: "1", label: "Endpoint", children: "https://api.example.com" },
                { key: "2", label: "TLS", children: "1.3" },
                {
                  key: "3",
                  label: "Description",
                  span: "filled",
                  children: t(
                    "垂直带边框表格无多余右边界线。",
                    "Bordered vertical layout with clean single outer border."
                  ),
                },
              ]}
            />
          </Flex>
        ),
      },
    ],
    props: [
      {
        name: "title",
        description: { zh: "描述列表的标题，显示在最顶部", en: "Title displayed at the top" },
        type: "JSX.Element",
      },
      {
        name: "extra",
        description: {
          zh: "描述列表的操作区域，显示在右上方",
          en: "Action area at the top-right corner",
        },
        type: "JSX.Element",
      },
      {
        name: "items",
        description: { zh: "描述项配置数组", en: "Array of description items" },
        type: "DescriptionsItemType[]",
      },
      {
        name: "bordered",
        description: {
          zh: "是否展示边框（开启后强制隐藏冒号）",
          en: "Render bordered table layout (hides colons automatically)",
        },
        type: "boolean",
        default: "false",
      },
      {
        name: "colon",
        description: {
          zh: "配置 label 后是否显示冒号",
          en: "Display trailing colon after labels in borderless mode",
        },
        type: "boolean",
        default: "true",
      },
      {
        name: "column",
        description: {
          zh: "一行的项数，支持数字或响应式断点映射",
          en: "Items per row as a number or responsive breakpoint map",
        },
        type: "number | Partial<Record<Breakpoint, number>>",
        default: "3",
      },
      {
        name: "layout",
        description: { zh: "描述布局方向", en: "Horizontal or vertical item layout" },
        type: "'horizontal' | 'vertical'",
        default: "'horizontal'",
      },
      {
        name: "size",
        description: { zh: "设置列表密度尺寸", en: "List spacing density" },
        type: "'default' | 'middle' | 'small'",
        default: "'default'",
      },
      {
        name: "prefixCls",
        description: { zh: "自定义类名前缀", en: "Custom class prefix" },
        type: "string",
        default: '"s-descriptions"',
      },
      {
        name: "classes",
        description: { zh: "语义化插槽类名映射", en: "Semantic class names map" },
        type: "SemanticClassNames<DescriptionsSlots>",
      },
      {
        name: "styles",
        description: { zh: "语义化插槽样式映射", en: "Semantic inline styles map" },
        type: "SemanticStyles<DescriptionsSlots>",
      },
    ],
    extraTables: [
      {
        id: "descriptions-item-type",
        title: { zh: "DescriptionsItemType", en: "DescriptionsItemType" },
        props: [
          {
            name: "key",
            description: { zh: "条目可选键名", en: "Optional unique key" },
            type: "string | number",
          },
          {
            name: "label",
            description: { zh: "内容的描述标签", en: "Field label element" },
            type: "JSX.Element",
          },
          {
            name: "children",
            description: { zh: "描述项展示内容", en: "Field value element" },
            type: "JSX.Element",
          },
          {
            name: "span",
            description: {
              zh: '包含列的数量，传入 "filled" 自动铺满当前行剩余空间',
              en: 'Number of columns spanned; "filled" stretches across the rest of the row',
            },
            type: "number | 'filled'",
            default: "1",
          },
          {
            name: "labelStyle",
            description: { zh: "自定义标签单元格样式", en: "Inline style for the label cell" },
            type: "CSSProperties",
          },
          {
            name: "contentStyle",
            description: { zh: "自定义内容单元格样式", en: "Inline style for the content cell" },
            type: "CSSProperties",
          },
        ],
      },
    ],
    semanticSlots: [
      {
        slot: "root",
        description: { zh: "根容器 (.s-descriptions)", en: "Root wrapper (.s-descriptions)" },
      },
      {
        slot: "header",
        description: {
          zh: "头部栏 (.s-descriptions-header)",
          en: "Header container (.s-descriptions-header)",
        },
      },
      {
        slot: "title",
        description: {
          zh: "标题文本 (.s-descriptions-title)",
          en: "Title node (.s-descriptions-title)",
        },
      },
      {
        slot: "extra",
        description: {
          zh: "右上角操作区 (.s-descriptions-extra)",
          en: "Extra wrapper (.s-descriptions-extra)",
        },
      },
      {
        slot: "view",
        description: {
          zh: "表格外层容器 (.s-descriptions-view)",
          en: "Table viewport wrapper (.s-descriptions-view)",
        },
      },
      {
        slot: "row",
        description: {
          zh: "表格行 (.s-descriptions-row)",
          en: "Table row (.s-descriptions-row)",
        },
      },
      {
        slot: "label",
        description: {
          zh: "标签单元格 (.s-descriptions-item-label)",
          en: "Label cell (.s-descriptions-item-label)",
        },
      },
      {
        slot: "content",
        description: {
          zh: "内容单元格 (.s-descriptions-item-content)",
          en: "Content cell (.s-descriptions-item-content)",
        },
      },
    ],
    designTokens: [
      {
        name: "--s-color-text",
        description: { zh: "标题与字段值文字色", en: "Title and value text color" },
        type: "color",
        default: "rgba(0, 0, 0, 0.88) / rgba(255, 255, 255, 0.85) (dark)",
      },
      {
        name: "--s-color-text-tertiary",
        description: { zh: "字段标签文字色", en: "Field label text color" },
        type: "color",
        default: "rgba(0, 0, 0, 0.45) / rgba(255, 255, 255, 0.45) (dark)",
      },
      {
        name: "--s-color-split",
        description: { zh: "bordered 模式表格边框线色", en: "Bordered table grid divider color" },
        type: "color",
        default: "rgba(5, 5, 5, 0.06) / rgba(253, 253, 253, 0.12) (dark)",
      },
      {
        name: "--s-color-fill-alter",
        description: { zh: "bordered 模式标签列背景色", en: "Bordered label cell background" },
        type: "color",
        default: "rgba(0, 0, 0, 0.02) / rgba(255, 255, 255, 0.04) (dark)",
      },
      {
        name: "--s-radius-lg",
        description: { zh: "bordered 外框圆角", en: "Bordered outer container radius" },
        type: "px",
        default: "8px",
      },
      {
        name: "--s-font-size",
        description: { zh: "单元格文字字号", en: "Table cell font size" },
        type: "px",
        default: "14px",
      },
      {
        name: "--s-font-size-lg",
        description: { zh: "列表标题字号", en: "Header title font size" },
        type: "px",
        default: "16px",
      },
    ],
    faq: [
      {
        question: {
          zh: "为什么最后一项没有设置 span 也会占满整行？",
          en: "Why does the last item stretch to fill remaining columns even without span?",
        },
        answer: {
          zh: "Descriptions 在行排布计算中会自动将最后一项的 colSpan 扩展至 maxCols - used，避免 bordered 表格末尾出现空白缺角。",
          en: "Descriptions automatically expands the final item's colSpan to fill remaining columns so bordered rows remain flush.",
        },
      },
    ],
  },
  {
    name: "Empty",
    slug: "empty",
    category: "display",
    title: { zh: "空状态", en: "Empty" },
    description: {
      zh: "空数据状态占位图，文案自动跟随 ConfigProvider 国际化切换。",
      en: "Empty-state placeholder with automatic i18n description via ConfigProvider.",
    },
    whenToUse: {
      zh: [
        "当页面或列表暂无数据，需要友好提示用户时。",
        "搜索或筛选结果为空时，通过自定义 description 与操作按钮引导用户重置或新建。",
        "在紧凑卡片或下拉面板中使用 Empty.PRESENTED_IMAGE_SIMPLE 简约插图。",
      ],
      en: [
        "When a page or data list has no records to display yet.",
        "When search or filter criteria match nothing and you want to guide next actions.",
        "With Empty.PRESENTED_IMAGE_SIMPLE inside compact cards, tables, or dropdowns.",
      ],
    },
    howToUse: {
      description: {
        zh: "直接渲染 <Empty /> 即可显示本地化默认占位图，也可以自定义 image、description 和底部 children 操作区。",
        en: "Render <Empty /> for a localized default placeholder, or customize image, description, and footer children.",
      },
      code: `import { Empty } from "sui";

export function App() {
  return <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} />;
}`,
    },
    demos: [
      {
        id: "basic",
        title: { zh: "基础空状态（跟随国际化）", en: "Basic (Localized)" },
        description: {
          zh: "右上角切换中/英文观察默认文案自动更新。",
          en: "Toggle ZH/EN in the header to see the default description update.",
        },
        code: `import { Empty } from "sui";

export function EmptyBasicDemo() {
  return <Empty />;
}`,
        render: () => <Empty />,
      },
      {
        id: "simple",
        title: { zh: "简约插图", en: "Simple Image" },
        description: {
          zh: "使用 Empty.PRESENTED_IMAGE_SIMPLE 适用于紧凑卡片与弹窗。",
          en: "Compact built-in SVG suited for cards and popovers.",
        },
        code: `import { Empty } from "sui";

export function EmptySimpleDemo() {
  return <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} />;
}`,
        render: () => <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} />,
      },
      {
        id: "customize",
        title: { zh: "自定义图片、描述与操作按钮", en: "Customize & Footer Action" },
        description: {
          zh: "通过 image、description 与 children 定制空态引导。",
          en: "Provide custom SVG/image, rich description, and call-to-action children.",
        },
        code: `import { Button, Empty, message } from "sui";
import { SearchIcon } from "_utils/icons";

export function EmptyCustomizeDemo() {
  return (
    <Empty
      image={<SearchIcon size={48} style={{ color: "var(--s-color-text-quaternary)" }} />}
      imageStyle={{ height: "60px" }}
      description={<span>No matching records found.</span>}
    >
      <Button type="primary" size="small" onClick={() => message.success("Create flow triggered")}>
        Create Now
      </Button>
    </Empty>
  );
}`,
        render: () => (
          <Empty
            image={<SearchIcon size={48} style={{ color: "var(--s-color-text-quaternary)" }} />}
            imageStyle={{ height: "60px" }}
            description={
              <span>{t("未找到匹配记录，请调整筛选条件", "No matching records found.")}</span>
            }
          >
            <Button
              type="primary"
              size="small"
              onClick={() => message.success(t("触发新建引导", "Create flow triggered"))}
            >
              {t("立即创建", "Create Now")}
            </Button>
          </Empty>
        ),
      },
      {
        id: "no-desc",
        title: { zh: "无描述文案", en: "No Description" },
        description: {
          zh: "设置 description={false} 隐藏默认文本。",
          en: "Hide description text with description={false}.",
        },
        code: `import { Empty } from "sui";

export function EmptyNoDescriptionDemo() {
  return <Empty description={false} />;
}`,
        render: () => <Empty description={false} />,
      },
    ],
    props: [
      {
        name: "image",
        description: {
          zh: "设置显示图片，支持 URL 字符串、JSX 元素或内置常量",
          en: "Image URL, JSX element, or built-in preset symbol",
        },
        type: "JSX.Element",
        default: "Empty.PRESENTED_IMAGE_DEFAULT",
      },
      {
        name: "imageStyle",
        description: { zh: "图片容器样式", en: "Inline style applied to the image container" },
        type: "CSSProperties",
      },
      {
        name: "description",
        description: {
          zh: "自定义描述内容，传 false 或 null 时隐藏",
          en: "Custom description (localized by default; false/null hides it)",
        },
        type: "JSX.Element | false | null",
        default: "locale.Empty.description",
      },
      {
        name: "children",
        description: { zh: "底部操作区内容", en: "Footer action content" },
        type: "JSX.Element",
      },
      {
        name: "prefixCls",
        description: { zh: "自定义类名前缀", en: "Custom class prefix" },
        type: "string",
        default: '"s-empty"',
      },
      {
        name: "classes",
        description: { zh: "语义化插槽类名映射", en: "Semantic class names map" },
        type: "SemanticClassNames<EmptySlots>",
      },
      {
        name: "styles",
        description: { zh: "语义化插槽样式映射", en: "Semantic inline styles map" },
        type: "SemanticStyles<EmptySlots>",
      },
    ],
    extraTables: [
      {
        id: "empty-static-images",
        title: { zh: "内置静态插图常量", en: "Built-in Image Constants" },
        props: [
          {
            name: "Empty.PRESENTED_IMAGE_DEFAULT",
            description: {
              zh: "默认插图（高度 100px）",
              en: "Default illustration (100px height)",
            },
            type: "JSX.Element",
          },
          {
            name: "Empty.PRESENTED_IMAGE_SIMPLE",
            description: {
              zh: "简约插图（高度 41px，适用于卡片与选择器内部）",
              en: "Compact illustration (41px height for cards and selects)",
            },
            type: "JSX.Element",
          },
        ],
      },
    ],
    semanticSlots: [
      {
        slot: "root",
        description: { zh: "根容器 (.s-empty)", en: "Root wrapper (.s-empty)" },
      },
      {
        slot: "image",
        description: {
          zh: "图片容器 (.s-empty-image)",
          en: "Illustration container (.s-empty-image)",
        },
      },
      {
        slot: "description",
        description: {
          zh: "文案段落 (.s-empty-description)",
          en: "Description paragraph (.s-empty-description)",
        },
      },
      {
        slot: "footer",
        description: {
          zh: "底部操作区 (.s-empty-footer)",
          en: "Footer actions wrapper (.s-empty-footer)",
        },
      },
    ],
    designTokens: [
      {
        name: "--s-color-text-tertiary",
        description: { zh: "默认空状态描述文本颜色", en: "Default empty description text color" },
        type: "color",
        default: "rgba(0, 0, 0, 0.45) / rgba(255, 255, 255, 0.45) (dark)",
      },
      {
        name: "--s-color-text-quaternary",
        description: {
          zh: "simple 简约模式描述文本颜色",
          en: "Simple mode description text color",
        },
        type: "color",
        default: "rgba(0, 0, 0, 0.25) / rgba(255, 255, 255, 0.25) (dark)",
      },
      {
        name: "--s-font-size",
        description: { zh: "描述文字字号", en: "Description font size" },
        type: "px",
        default: "14px",
      },
      {
        name: "--s-line-height",
        description: { zh: "描述文字行高", en: "Description line height" },
        type: "number",
        default: "1.5714285714",
      },
    ],
  },
  {
    name: "Segmented",
    slug: "segmented",
    category: "display",
    title: { zh: "分段控制器", en: "Segmented" },
    description: {
      zh: "带滑动高亮滑块的分段选择器，默认自适应内容宽度（fit-content），基于 ResizeObserver 动态测量并支持键盘方向键切换。",
      en: "Fit-content segmented control with ResizeObserver sliding thumb and full keyboard arrow navigation.",
    },
    whenToUse: {
      zh: [
        "用于展示 2–5 个互斥选项，让用户在同一视图内快速切换（如日/周/月、列表/卡片）。",
        "相比 Radio.Group，滑块动画更适合工具栏与筛选栏的轻量视图切换。",
        "支持 vertical 垂直排列与纯图标切换器。",
      ],
      en: [
        "To let users switch quickly among 2–5 mutually exclusive views such as Daily / Weekly / Monthly.",
        "When a sliding pill indicator suits toolbars or filters better than traditional radio buttons.",
        "Supports vertical stacks and compact icon-only switchers.",
      ],
    },
    howToUse: {
      description: {
        zh: "通过 options 传入字符串/数字数组或 SegmentedLabeledOption 对象数组，使用 value / onChange 实现受控切换。",
        en: "Pass string/number primitives or SegmentedLabeledOption objects to options, and control state with value and onChange.",
      },
      code: `import { createSignal } from "solid-js";
import { Segmented } from "sui";

export function App() {
  const [period, setPeriod] = createSignal("Weekly");

  return (
    <Segmented
      options={["Daily", "Weekly", "Monthly"]}
      value={period()}
      onChange={(v) => setPeriod(String(v))}
    />
  );
}`,
    },
    demos: [
      {
        id: "basic-block",
        title: { zh: "基础与通栏 Block", en: "Basic & Block" },
        description: {
          zh: "非 block 模式下宽度自然贴合选项，block 模式下等宽铺满父容器。",
          en: "Wraps tightly around labels by default or stretches evenly with block.",
        },
        code: `import { createSignal } from "solid-js";
import { Flex, Segmented } from "sui";

export function SegmentedBasicBlockDemo() {
  const [val, setVal] = createSignal("weekly");

  return (
    <Flex vertical gap="middle">
      <Segmented
        value={val()}
        onChange={(v) => setVal(String(v))}
        options={[
          { label: "Daily", value: "daily" },
          { label: "Weekly", value: "weekly" },
          { label: "Monthly", value: "monthly" },
          { label: "Yearly", value: "yearly" },
        ]}
      />
      <Segmented
        block
        defaultValue="design"
        options={[
          { label: "Design", value: "design" },
          { label: "Build", value: "build" },
          { label: "Ship", value: "ship" },
        ]}
      />
    </Flex>
  );
}`,
        render: () => {
          const [val, setVal] = createSignal("weekly");
          return (
            <Flex vertical gap="middle">
              <Segmented
                value={val()}
                onChange={(v) => setVal(String(v))}
                options={[
                  { label: t("日", "Daily"), value: "daily" },
                  { label: t("周", "Weekly"), value: "weekly" },
                  { label: t("月", "Monthly"), value: "monthly" },
                  { label: t("年", "Yearly"), value: "yearly" },
                ]}
              />
              <Segmented
                block
                defaultValue="design"
                options={[
                  { label: t("设计", "Design"), value: "design" },
                  { label: t("开发", "Build"), value: "build" },
                  { label: t("发布", "Ship"), value: "ship" },
                ]}
              />
            </Flex>
          );
        },
      },
      {
        id: "disabled",
        title: { zh: "整体禁用与单项禁用", en: "Disabled" },
        description: {
          zh: "键盘导航自动跳过被禁用的选项。",
          en: "Keyboard arrow navigation skips disabled items automatically.",
        },
        code: `import { Flex, Segmented } from "sui";

export function SegmentedDisabledDemo() {
  return (
    <Flex vertical gap="middle">
      <Segmented disabled options={["Daily", "Weekly", "Monthly"]} defaultValue="Weekly" />
      <Segmented
        defaultValue="a"
        options={[
          { label: "Enabled A", value: "a" },
          { label: "Disabled B", value: "b", disabled: true },
          { label: "Enabled C", value: "c" },
        ]}
      />
    </Flex>
  );
}`,
        render: () => (
          <Flex vertical gap="middle">
            <Segmented disabled options={["Daily", "Weekly", "Monthly"]} defaultValue="Weekly" />
            <Segmented
              defaultValue="a"
              options={[
                { label: "Enabled A", value: "a" },
                { label: "Disabled B", value: "b", disabled: true },
                { label: "Enabled C", value: "c" },
              ]}
            />
          </Flex>
        ),
      },
      {
        id: "dynamic",
        title: { zh: "动态追加选项", en: "Dynamic Options" },
        description: {
          zh: "动态增加选项后滑块位置保持精确对齐。",
          en: "Adding options preserves accurate thumb alignment.",
        },
        code: `import { createSignal } from "solid-js";
import { Button, Flex, Segmented } from "sui";

export function SegmentedDynamicDemo() {
  const [opts, setOpts] = createSignal(["Daily", "Weekly", "Monthly"]);
  const [val, setVal] = createSignal("Daily");

  return (
    <Flex vertical gap="small">
      <Segmented options={opts()} value={val()} onChange={(v) => setVal(String(v))} />
      <div>
        <Button
          size="small"
          disabled={opts().length >= 5}
          onClick={() => setOpts((p) => [...p, \`Q\${p.length - 2}\`])}
        >
          Add Option
        </Button>
      </div>
    </Flex>
  );
}`,
        render: () => {
          const [opts, setOpts] = createSignal(["Daily", "Weekly", "Monthly"]);
          const [val, setVal] = createSignal("Daily");
          return (
            <Flex vertical gap="small">
              <Segmented options={opts()} value={val()} onChange={(v) => setVal(String(v))} />
              <div>
                <Button
                  size="small"
                  disabled={opts().length >= 5}
                  onClick={() => setOpts((p) => [...p, `Q${p.length - 2}`])}
                >
                  {t("追加选项", "Add Option")}
                </Button>
              </div>
            </Flex>
          );
        },
      },
      {
        id: "icons",
        title: { zh: "带图标与纯图标", en: "With Icons & Icon-Only" },
        description: {
          zh: "支持图标文字混排或紧凑纯图标切换器。",
          en: "Supports icon+label items and compact icon-only switchers.",
        },
        code: `import { Flex, Segmented } from "sui";
import { BellIcon, FileTextIcon, SearchIcon, SparklesIcon, UserIcon } from "_utils/icons";

export function SegmentedIconsDemo() {
  return (
    <Flex gap="middle" wrap align="center">
      <Segmented
        defaultValue="list"
        options={[
          { value: "list", label: "List", icon: <FileTextIcon size={14} /> },
          { value: "search", label: "Search", icon: <SearchIcon size={14} /> },
          { value: "spark", label: "AI", icon: <SparklesIcon size={14} /> },
        ]}
      />
      <Segmented
        defaultValue="bell"
        options={[
          { value: "bell", icon: <BellIcon size={14} />, title: "Alerts" },
          { value: "user", icon: <UserIcon size={14} />, title: "Users" },
          { value: "spark", icon: <SparklesIcon size={14} />, title: "AI" },
        ]}
      />
    </Flex>
  );
}`,
        render: () => (
          <Flex gap="middle" wrap align="center">
            <Segmented
              defaultValue="list"
              options={[
                { value: "list", label: t("列表", "List"), icon: <FileTextIcon size={14} /> },
                { value: "search", label: t("搜索", "Search"), icon: <SearchIcon size={14} /> },
                { value: "spark", label: t("智能", "AI"), icon: <SparklesIcon size={14} /> },
              ]}
            />
            <Segmented
              defaultValue="bell"
              options={[
                { value: "bell", icon: <BellIcon size={14} />, title: "Alerts" },
                { value: "user", icon: <UserIcon size={14} />, title: "Users" },
                { value: "spark", icon: <SparklesIcon size={14} />, title: "AI" },
              ]}
            />
          </Flex>
        ),
      },
      {
        id: "sizes-round",
        title: { zh: "三种尺寸与胶囊圆角", en: "Sizes & Round Shape" },
        description: {
          zh: '高度对齐 Antd 5：24px / 32px / 40px，支持 shape="round"。',
          en: "Heights match Antd 5 (24/32/40px) with optional round pill shape.",
        },
        code: `import { Flex, Segmented } from "sui";

export function SegmentedSizesRoundDemo() {
  return (
    <Flex vertical gap="middle">
      <Segmented size="small" options={["Small", "Compact", "Lite"]} />
      <Segmented size="middle" options={["Middle", "Default", "Auto"]} />
      <Segmented size="large" shape="round" options={["Large", "Comfort", "Wide"]} />
    </Flex>
  );
}`,
        render: () => (
          <Flex vertical gap="middle">
            <Segmented size="small" options={["Small", "Compact", "Lite"]} />
            <Segmented size="middle" options={["Middle", "Default", "Auto"]} />
            <Segmented size="large" shape="round" options={["Large", "Comfort", "Wide"]} />
          </Flex>
        ),
      },
      {
        id: "vertical",
        title: { zh: "垂直方向", en: "Vertical" },
        description: {
          zh: "聚焦后使用上下方向键切换选项。",
          en: "Supports Up/Down arrow navigation when vertical.",
        },
        code: `import { Segmented } from "sui";
import { BellIcon, FileTextIcon, UserIcon } from "_utils/icons";

export function SegmentedVerticalDemo() {
  return (
    <Segmented
      vertical
      defaultValue="overview"
      options={[
        { label: "Overview", value: "overview", icon: <FileTextIcon size={14} /> },
        { label: "Alerts", value: "alerts", icon: <BellIcon size={14} /> },
        { label: "Members", value: "members", icon: <UserIcon size={14} /> },
      ]}
    />
  );
}`,
        render: () => (
          <Segmented
            vertical
            defaultValue="overview"
            options={[
              { label: t("总览", "Overview"), value: "overview", icon: <FileTextIcon size={14} /> },
              { label: t("提醒", "Alerts"), value: "alerts", icon: <BellIcon size={14} /> },
              { label: t("成员", "Members"), value: "members", icon: <UserIcon size={14} /> },
            ]}
          />
        ),
      },
    ],
    props: [
      {
        name: "options",
        description: { zh: "选项数据数组", en: "Array of option values or labeled objects" },
        type: "Array<T | SegmentedLabeledOption<T>>",
      },
      {
        name: "value",
        description: { zh: "当前选中的值（受控）", en: "Controlled selected value" },
        type: "string | number",
      },
      {
        name: "defaultValue",
        description: {
          zh: "默认选中的值（未传时取首项）",
          en: "Initial selected value (defaults to first option)",
        },
        type: "string | number",
      },
      {
        name: "onChange",
        description: { zh: "选项变化时的回调函数", en: "Callback invoked when selection changes" },
        type: "(value: T) => void",
      },
      {
        name: "size",
        description: { zh: "控件尺寸（24 / 32 / 40px）", en: "Control size (24 / 32 / 40px)" },
        type: "'small' | 'middle' | 'large'",
        default: "'middle'",
      },
      {
        name: "block",
        description: {
          zh: "将宽度调整为父元素宽度并等分各选项",
          en: "Fit width to parent container with equal-width options",
        },
        type: "boolean",
        default: "false",
      },
      {
        name: "disabled",
        description: { zh: "是否整体禁用", en: "Disable all options" },
        type: "boolean",
        default: "false",
      },
      {
        name: "vertical",
        description: { zh: "是否垂直排列", en: "Arrange options vertically" },
        type: "boolean",
        default: "false",
      },
      {
        name: "shape",
        description: { zh: "外观形状（默认矩形或胶囊圆角）", en: "Default or round pill shape" },
        type: "'default' | 'round'",
        default: "'default'",
      },
      {
        name: "name",
        description: {
          zh: "类型声明中预留的表单分组名称（当前实现未渲染到 DOM）",
          en: "Declared in SegmentedProps type (not currently forwarded to DOM)",
        },
        type: "string",
      },
      {
        name: "prefixCls",
        description: { zh: "自定义类名前缀", en: "Custom class prefix" },
        type: "string",
        default: '"s-segmented"',
      },
      {
        name: "classes",
        description: { zh: "语义化插槽类名映射", en: "Semantic class names map" },
        type: "SemanticClassNames<SegmentedSlots>",
      },
      {
        name: "styles",
        description: { zh: "语义化插槽样式映射", en: "Semantic inline styles map" },
        type: "SemanticStyles<SegmentedSlots>",
      },
    ],
    extraTables: [
      {
        id: "segmented-labeled-option",
        title: { zh: "SegmentedLabeledOption", en: "SegmentedLabeledOption" },
        props: [
          {
            name: "value",
            description: { zh: "选项唯一值", en: "Unique option value" },
            type: "string | number",
          },
          {
            name: "label",
            description: { zh: "选项显示文本或节点", en: "Label content for the option" },
            type: "JSX.Element",
          },
          {
            name: "icon",
            description: { zh: "前置图标节点", en: "Icon element rendered before the label" },
            type: "JSX.Element",
          },
          {
            name: "disabled",
            description: { zh: "是否禁用该选项", en: "Whether this option is disabled" },
            type: "boolean",
            default: "false",
          },
          {
            name: "class",
            description: { zh: "选项按钮自定义类名", en: "Custom class name on the option button" },
            type: "string",
          },
          {
            name: "title",
            description: {
              zh: "选项按钮原生 title 提示",
              en: "Native title attribute on the option button",
            },
            type: "string",
          },
        ],
      },
    ],
    semanticSlots: [
      {
        slot: "root",
        description: { zh: "根容器 (.s-segmented)", en: "Outer container (.s-segmented)" },
      },
      {
        slot: "group",
        description: {
          zh: "radiogroup 容器 (.s-segmented-group)",
          en: "Radio group wrapper (.s-segmented-group)",
        },
      },
      {
        slot: "thumb",
        description: {
          zh: "滑动高亮背景 (.s-segmented-thumb)",
          en: "Sliding indicator pill (.s-segmented-thumb)",
        },
      },
      {
        slot: "item",
        description: {
          zh: "选项按钮 (.s-segmented-item)",
          en: "Option button (.s-segmented-item)",
        },
      },
      {
        slot: "icon",
        description: {
          zh: "选项图标 (.s-segmented-item-icon)",
          en: "Option icon (.s-segmented-item-icon)",
        },
      },
      {
        slot: "label",
        description: {
          zh: "选项标签 (.s-segmented-item-label)",
          en: "Option text (.s-segmented-item-label)",
        },
      },
    ],
    designTokens: [
      {
        name: "--s-color-fill-secondary",
        description: { zh: "Segmented 轨道背景色", en: "Segmented track background" },
        type: "color",
        default: "rgba(0, 0, 0, 0.06) / rgba(255, 255, 255, 0.12) (dark)",
      },
      {
        name: "--s-color-bg-container",
        description: { zh: "亮色模式滑块背景色", en: "Light mode sliding thumb background" },
        type: "color",
        default: "#ffffff",
      },
      {
        name: "--s-color-bg-elevated",
        description: { zh: "暗色模式滑块背景色", en: "Dark mode sliding thumb background" },
        type: "color",
        default: "#1f1f1f",
      },
      {
        name: "--s-color-bg-text-hover",
        description: { zh: "未选中选项悬停背景色", en: "Hover fill for unselected items" },
        type: "color",
        default: "rgba(0, 0, 0, 0.06) / rgba(255, 255, 255, 0.12) (dark)",
      },
      {
        name: "--s-color-text-secondary",
        description: { zh: "未选中选项文字色", en: "Unselected option text color" },
        type: "color",
        default: "rgba(0, 0, 0, 0.65) / rgba(255, 255, 255, 0.65) (dark)",
      },
      {
        name: "--s-color-text",
        description: { zh: "选中项与悬停文字色", en: "Selected and hovered item text color" },
        type: "color",
        default: "rgba(0, 0, 0, 0.88) / rgba(255, 255, 255, 0.85) (dark)",
      },
      {
        name: "--s-radius",
        description: { zh: "轨道圆角", en: "Track border radius" },
        type: "px",
        default: "6px",
      },
      {
        name: "--s-radius-sm",
        description: { zh: "选项与滑块圆角", en: "Option and thumb border radius" },
        type: "px",
        default: "4px",
      },
      {
        name: "--s-control-height-sm",
        description: { zh: "small 尺寸外框高度", en: "Small size outer height" },
        type: "px",
        default: "24px",
      },
      {
        name: "--s-control-height",
        description: { zh: "middle 尺寸外框高度", en: "Middle size outer height" },
        type: "px",
        default: "32px",
      },
      {
        name: "--s-control-height-lg",
        description: { zh: "large 尺寸外框高度", en: "Large size outer height" },
        type: "px",
        default: "40px",
      },
    ],
    faq: [
      {
        question: {
          zh: "动态增加选项或调整浏览器窗口大小时滑块会错位吗？",
          en: "Will the sliding thumb misalign when options change or the container resizes?",
        },
        answer: {
          zh: "不会。Segmented 内部通过 useResizeObserver 监听容器尺寸变化，并在选项/方向/尺寸变更后通过 requestAnimationFrame 重新测量选中按钮的位置。",
          en: "No. Segmented tracks container size changes via useResizeObserver and re-measures the active item on option, orientation, or size updates.",
        },
      },
    ],
  },
  {
    name: "Tag",
    slug: "tag",
    category: "display",
    subComponents: ["Tag.CheckableTag"],
    title: { zh: "标签", en: "Tag" },
    description: {
      zh: "用于标记和分类的标签，支持 13 套 Antd 预设色、自定义实心色、三种形态、状态图标、动态增删以及 CheckableTag 多选筛选。",
      en: "Tags with 13 Antd preset palettes, custom solid hex colors, variants, status icons, dynamic add/remove, and CheckableTag filters.",
    },
    whenToUse: {
      zh: [
        "用于标记事物的属性、分类或工作流状态。",
        "支持 closable 创建可移除的动态标签组。",
        "使用 Tag.CheckableTag 实现类似多选芯片的快速筛选栏。",
      ],
      en: [
        "To categorize items, attach metadata, or highlight workflow statuses.",
        "With closable for editable, dismissible tag lists.",
        "With Tag.CheckableTag to build multi-select filter chips.",
      ],
    },
    howToUse: {
      description: {
        zh: "预设色默认浅底描边，自定义 Hex 色值默认实心白字（可通过 variant 显式切换 outlined / filled / solid）。",
        en: "Preset colors render tinted outlined pills, while custom hex colors default to solid fills. Override anytime with variant.",
      },
      code: `import { Space, Tag } from "sui";

export function App() {
  return (
    <Space size="small">
      <Tag color="blue">Frontend</Tag>
      <Tag color="success" variant="solid">
        Passed
      </Tag>
    </Space>
  );
}`,
    },
    demos: [
      {
        id: "basic-dynamic",
        title: { zh: "基础与动态增删标签", en: "Basic & Dynamic Add/Remove" },
        description: {
          zh: "点击关闭按钮移除标签，点击 + New Tag 添加新标签。",
          en: "Dismiss tags or append new ones dynamically.",
        },
        code: `import { createSignal, For } from "solid-js";
import { Button, Space, Tag, message } from "sui";
import { PlusIcon } from "_utils/icons";

export function TagDynamicDemo() {
  const [tags, setTags] = createSignal(["SolidJS", "TypeScript", "Less"]);

  const addTag = () => {
    setTags((prev) => [...prev, \`Tag \${prev.length + 1}\`]);
  };

  return (
    <Space wrap size="small">
      <For each={tags()}>
        {(tag) => (
          <Tag
            closable
            onClose={() => {
              setTags((prev) => prev.filter((item) => item !== tag));
              message.info(\`Removed \${tag}\`);
            }}
          >
            {tag}
          </Tag>
        )}
      </For>
      <Button size="small" type="dashed" icon={<PlusIcon size={12} />} onClick={addTag}>
        New Tag
      </Button>
    </Space>
  );
}`,
        render: () => {
          const [tags, setTags] = createSignal(["SolidJS", "TypeScript", "Less"]);
          const addTag = () => {
            setTags((prev) => [...prev, `Tag ${prev.length + 1}`]);
          };
          return (
            <Space wrap size="small">
              <For each={tags()}>
                {(tag) => (
                  <Tag
                    closable
                    onClose={() => {
                      setTags((prev) => prev.filter((item) => item !== tag));
                      message.info(t(`已移除 ${tag}`, `Removed ${tag}`));
                    }}
                  >
                    {tag}
                  </Tag>
                )}
              </For>
              <Button size="small" type="dashed" icon={<PlusIcon size={12} />} onClick={addTag}>
                New Tag
              </Button>
            </Space>
          );
        },
      },
      {
        id: "colorful",
        title: { zh: "13 套预设色与自定义色", en: "Preset & Custom Colors" },
        description: {
          zh: "预设色默认浅底描边，自定义 Hex 默认实心白字（完全对齐 Antd 5）。",
          en: "Presets render tinted outlined pills; custom hex colors default to solid.",
        },
        code: `import { Flex, Space, Tag } from "sui";

export function TagColorfulDemo() {
  return (
    <Flex vertical gap="small">
      <Space wrap size="small">
        <Tag color="magenta">magenta</Tag>
        <Tag color="red">red</Tag>
        <Tag color="volcano">volcano</Tag>
        <Tag color="orange">orange</Tag>
        <Tag color="gold">gold</Tag>
        <Tag color="lime">lime</Tag>
        <Tag color="green">green</Tag>
        <Tag color="cyan">cyan</Tag>
        <Tag color="blue">blue</Tag>
        <Tag color="geekblue">geekblue</Tag>
        <Tag color="purple">purple</Tag>
      </Space>
      <Space wrap size="small">
        <Tag color="#f50">#f50</Tag>
        <Tag color="#2db7f5">#2db7f5</Tag>
        <Tag color="#87d068">#87d068</Tag>
        <Tag color="#108ee9">#108ee9</Tag>
        <Tag color="purple-inverse">purple-inverse</Tag>
      </Space>
    </Flex>
  );
}`,
        render: () => (
          <Flex vertical gap="small">
            <Space wrap size="small">
              <Tag color="magenta">magenta</Tag>
              <Tag color="red">red</Tag>
              <Tag color="volcano">volcano</Tag>
              <Tag color="orange">orange</Tag>
              <Tag color="gold">gold</Tag>
              <Tag color="lime">lime</Tag>
              <Tag color="green">green</Tag>
              <Tag color="cyan">cyan</Tag>
              <Tag color="blue">blue</Tag>
              <Tag color="geekblue">geekblue</Tag>
              <Tag color="purple">purple</Tag>
            </Space>
            <Space wrap size="small">
              <Tag color="#f50">#f50</Tag>
              <Tag color="#2db7f5">#2db7f5</Tag>
              <Tag color="#87d068">#87d068</Tag>
              <Tag color="#108ee9">#108ee9</Tag>
              <Tag color="purple-inverse">purple-inverse</Tag>
            </Space>
          </Flex>
        ),
      },
      {
        id: "status-icons",
        title: { zh: "状态标签与前置图标", en: "Status Tags & Icons" },
        description: {
          zh: "语义色配合 Antd 实心状态图标。",
          en: "Pair semantic colors with Antd filled status icons.",
        },
        code: `import { Space, Tag } from "sui";
import {
  CheckCircleFilled,
  CloseCircleFilled,
  ExclamationCircleFilled,
  InfoCircleFilled,
} from "_utils/icons";

export function TagStatusIconsDemo() {
  return (
    <Space wrap size="small">
      <Tag icon={<CheckCircleFilled size={12} />} color="success">
        success
      </Tag>
      <Tag icon={<InfoCircleFilled size={12} />} color="processing">
        processing
      </Tag>
      <Tag icon={<ExclamationCircleFilled size={12} />} color="warning">
        warning
      </Tag>
      <Tag icon={<CloseCircleFilled size={12} />} color="error">
        error
      </Tag>
      <Tag color="default">default</Tag>
    </Space>
  );
}`,
        render: () => (
          <Space wrap size="small">
            <Tag icon={<CheckCircleFilled size={12} />} color="success">
              success
            </Tag>
            <Tag icon={<InfoCircleFilled size={12} />} color="processing">
              processing
            </Tag>
            <Tag icon={<ExclamationCircleFilled size={12} />} color="warning">
              warning
            </Tag>
            <Tag icon={<CloseCircleFilled size={12} />} color="error">
              error
            </Tag>
            <Tag color="default">default</Tag>
          </Space>
        ),
      },
      {
        id: "variants",
        title: { zh: "Outlined / Filled / Solid 形态", en: "Variants & Borderless" },
        description: {
          zh: "对比描边、无框填充与实心三种视觉风格。",
          en: "Compare outlined, filled/borderless, and solid tag treatments.",
        },
        code: `import { Flex, Space, Tag } from "sui";

export function TagVariantsDemo() {
  return (
    <Flex vertical gap="small">
      <Space wrap size="small">
        <Tag color="blue" variant="outlined">Outlined</Tag>
        <Tag color="green" variant="outlined">Outlined</Tag>
        <Tag color="purple" variant="outlined">Outlined</Tag>
        <Tag color="red" variant="outlined">Outlined</Tag>
      </Space>
      <Space wrap size="small">
        <Tag color="blue" variant="filled">Filled</Tag>
        <Tag color="green" bordered={false}>Borderless</Tag>
        <Tag color="purple" variant="filled">Filled</Tag>
        <Tag color="red" variant="filled">Filled</Tag>
      </Space>
      <Space wrap size="small">
        <Tag color="blue" variant="solid">Solid</Tag>
        <Tag color="green" variant="solid">Solid</Tag>
        <Tag color="purple" variant="solid">Solid</Tag>
        <Tag color="red" variant="solid">Solid</Tag>
      </Space>
    </Flex>
  );
}`,
        render: () => (
          <Flex vertical gap="small">
            <Space wrap size="small">
              <Tag color="blue" variant="outlined">
                Outlined
              </Tag>
              <Tag color="green" variant="outlined">
                Outlined
              </Tag>
              <Tag color="purple" variant="outlined">
                Outlined
              </Tag>
              <Tag color="red" variant="outlined">
                Outlined
              </Tag>
            </Space>
            <Space wrap size="small">
              <Tag color="blue" variant="filled">
                Filled
              </Tag>
              <Tag color="green" bordered={false}>
                Borderless
              </Tag>
              <Tag color="purple" variant="filled">
                Filled
              </Tag>
              <Tag color="red" variant="filled">
                Filled
              </Tag>
            </Space>
            <Space wrap size="small">
              <Tag color="blue" variant="solid">
                Solid
              </Tag>
              <Tag color="green" variant="solid">
                Solid
              </Tag>
              <Tag color="purple" variant="solid">
                Solid
              </Tag>
              <Tag color="red" variant="solid">
                Solid
              </Tag>
            </Space>
          </Flex>
        ),
      },
      {
        id: "checkable",
        title: { zh: "CheckableTag 多选筛选", en: "CheckableTag Filter" },
        description: {
          zh: "点击切换选中状态，适合分类筛选栏。",
          en: "Interactive multi-select tag strip for filtering.",
        },
        code: `import { createSignal } from "solid-js";
import { Space, Tag } from "sui";

const categories = ["SolidJS 2.0", "TypeScript 7", "Less", "Vite 8", "Vitest"];

export function TagCheckableDemo() {
  const [selected, setSelected] = createSignal<string[]>(["SolidJS 2.0", "Less"]);

  const toggle = (name: string, checked: boolean) => {
    setSelected((prev) => (checked ? [...prev, name] : prev.filter((item) => item !== name)));
  };

  return (
    <Space wrap size="small">
      <span style={{ "font-size": "13px", color: "var(--s-color-text-tertiary)" }}>
        Categories:
      </span>
      {categories.map((cat) => (
        <Tag.CheckableTag checked={selected().includes(cat)} onChange={(ck) => toggle(cat, ck)}>
          {cat}
        </Tag.CheckableTag>
      ))}
    </Space>
  );
}`,
        render: () => {
          const cats = ["SolidJS 2.0", "TypeScript 7", "Less", "Vite 8", "Vitest"];
          const [selected, setSelected] = createSignal<string[]>(["SolidJS 2.0", "Less"]);
          const toggle = (name: string, checked: boolean) => {
            setSelected((prev) =>
              checked ? [...prev, name] : prev.filter((item) => item !== name)
            );
          };
          return (
            <Space wrap size="small">
              <span style={{ "font-size": "13px", color: "var(--s-color-text-tertiary)" }}>
                {t("技术栈筛选：", "Categories:")}
              </span>
              {cats.map((c) => (
                <Tag.CheckableTag checked={selected().includes(c)} onChange={(ck) => toggle(c, ck)}>
                  {c}
                </Tag.CheckableTag>
              ))}
            </Space>
          );
        },
      },
    ],
    props: [
      {
        name: "color",
        description: {
          zh: "预设状态色、预设色板、-inverse 反色或自定义 CSS 颜色",
          en: "Status, preset palette, -inverse preset, or custom CSS color",
        },
        type: "TagPresetColor | (string & {})",
        default: "'default'",
      },
      {
        name: "variant",
        description: {
          zh: "视觉形态（自定义色与反色默认 solid，bordered={false} 默认 filled，否则 outlined）",
          en: "Visual variant (defaults to solid for custom/inverse, filled if bordered=false, else outlined)",
        },
        type: "'outlined' | 'filled' | 'solid'",
        default: "'outlined'",
      },
      {
        name: "closable",
        description: {
          zh: "标签是否可以关闭，或传入对象配置图标与 aria-label",
          en: "Whether the tag is closable, or object config for icon/aria-label",
        },
        type: "boolean | { closeIcon?: JSX.Element; 'aria-label'?: string }",
        default: "false",
      },
      {
        name: "closeIcon",
        description: {
          zh: "自定义关闭图标（传入后自动启用可关闭，除非 closable={false}）",
          en: "Custom close icon element (enables closable unless closable=false)",
        },
        type: "JSX.Element",
      },
      {
        name: "icon",
        description: { zh: "前置图标", en: "Leading icon element" },
        type: "JSX.Element",
      },
      {
        name: "bordered",
        description: { zh: "是否有边框", en: "Whether to render a visible border" },
        type: "boolean",
        default: "true",
      },
      {
        name: "onClose",
        description: {
          zh: "关闭时的回调，调用 e.preventDefault() 可阻止内部隐藏",
          en: "Close callback; call e.preventDefault() to prevent built-in dismissal",
        },
        type: "(e: MouseEvent) => void",
      },
      {
        name: "onClick",
        description: { zh: "点击标签的回调", en: "Click handler on the tag root" },
        type: "(e: MouseEvent) => void",
      },
      {
        name: "prefixCls",
        description: { zh: "自定义类名前缀", en: "Custom class prefix" },
        type: "string",
        default: '"s-tag"',
      },
      {
        name: "classes",
        description: { zh: "语义化插槽类名映射", en: "Semantic class names map" },
        type: "SemanticClassNames<TagSlots>",
      },
      {
        name: "styles",
        description: { zh: "语义化插槽样式映射", en: "Semantic inline styles map" },
        type: "SemanticStyles<TagSlots>",
      },
    ],
    extraTables: [
      {
        id: "tag-checkable-props",
        title: { zh: "Tag.CheckableTag API", en: "Tag.CheckableTag API" },
        description: {
          zh: "可勾选筛选标签，支持点击波纹反馈。语义插槽：root。",
          en: "Interactive toggleable tag with click wave feedback. Semantic slot: root.",
        },
        props: [
          {
            name: "checked",
            description: { zh: "设置标签的选中状态", en: "Controlled checked state" },
            type: "boolean",
          },
          {
            name: "disabled",
            description: { zh: "是否禁用", en: "Whether the checkable tag is disabled" },
            type: "boolean",
            default: "false",
          },
          {
            name: "onChange",
            description: {
              zh: "点击标签时触发的回调",
              en: "Callback invoked when checked state toggles",
            },
            type: "(checked: boolean) => void",
          },
          {
            name: "prefixCls",
            description: { zh: "自定义类名前缀", en: "Custom class prefix" },
            type: "string",
            default: '"s-tag-checkable"',
          },
          {
            name: "classes",
            description: { zh: "语义化插槽类名映射", en: "Semantic class names map" },
            type: "SemanticClassNames<'root'>",
          },
          {
            name: "styles",
            description: { zh: "语义化插槽样式映射", en: "Semantic inline styles map" },
            type: "SemanticStyles<'root'>",
          },
        ],
      },
      {
        id: "tag-closable-config",
        title: { zh: "closable 对象配置", en: "closable Config" },
        props: [
          {
            name: "closeIcon",
            description: { zh: "自定义关闭图标", en: "Custom close icon node" },
            type: "JSX.Element",
          },
          {
            name: "aria-label",
            description: { zh: "关闭按钮无障碍标签", en: "Accessible label for the close button" },
            type: "string",
            default: '"Remove tag"',
          },
        ],
      },
    ],
    semanticSlots: [
      {
        slot: "root",
        description: { zh: "标签根元素 (.s-tag)", en: "Tag root element (.s-tag)" },
      },
      {
        slot: "icon",
        description: { zh: "图标容器 (.s-tag-icon)", en: "Icon wrapper (.s-tag-icon)" },
      },
      {
        slot: "content",
        description: { zh: "文字内容 (.s-tag-content)", en: "Label content (.s-tag-content)" },
      },
      {
        slot: "close",
        description: {
          zh: "关闭按钮 (.s-tag-close-icon)",
          en: "Close icon button (.s-tag-close-icon)",
        },
      },
    ],
    designTokens: [
      {
        name: "--s-radius-sm",
        description: { zh: "标签圆角", en: "Tag border radius" },
        type: "px",
        default: "4px",
      },
      {
        name: "--s-color-border",
        description: { zh: "默认描边色", en: "Default tag border color" },
        type: "color",
        default: "#d9d9d9 / #424242 (dark)",
      },
      {
        name: "--s-color-fill-alter",
        description: { zh: "默认标签背景色", en: "Default tag background fill" },
        type: "color",
        default: "rgba(0, 0, 0, 0.02) / rgba(255, 255, 255, 0.04) (dark)",
      },
      {
        name: "--s-color-fill-tertiary",
        description: { zh: "default filled 变体背景色", en: "Filled default tag background" },
        type: "color",
        default: "rgba(0, 0, 0, 0.04) / rgba(255, 255, 255, 0.08) (dark)",
      },
      {
        name: "--s-color-icon",
        description: { zh: "关闭按钮默认图标色", en: "Default close button icon color" },
        type: "color",
        default: "rgba(0, 0, 0, 0.45) / rgba(255, 255, 255, 0.45) (dark)",
      },
      {
        name: "--s-primary",
        description: {
          zh: "CheckableTag 选中背景色与 processing 语义色",
          en: "Checked CheckableTag and processing tag color",
        },
        type: "color",
        default: "#1677ff / #1668dc (dark)",
      },
      {
        name: "--s-success",
        description: { zh: "success 实心背景色", en: "Success solid tag background" },
        type: "color",
        default: "#52c41a / #49aa19 (dark)",
      },
      {
        name: "--s-warning",
        description: { zh: "warning 实心背景色", en: "Warning solid tag background" },
        type: "color",
        default: "#faad14 / #d89614 (dark)",
      },
      {
        name: "--s-error",
        description: { zh: "error 实心背景色", en: "Error solid tag background" },
        type: "color",
        default: "#ff4d4f / #dc4446 (dark)",
      },
    ],
    faq: [
      {
        question: {
          zh: "自定义 Hex 色值（如 #f50）为什么默认是实心背景？",
          en: "Why do custom hex colors such as #f50 render solid by default?",
        },
        answer: {
          zh: 'Tag 完整对齐 Ant Design 5.x 规则：预设色名默认 outlined 浅底描边，而自定义 Hex 色值与 -inverse 预设默认 solid 实心填充，并自动计算高对比度文字色。如需描边或浅底风格，请显式传入 variant="outlined" 或 variant="filled"。',
          en: 'Following Ant Design 5.x, preset names default to outlined tinted pills, while custom hex and -inverse colors default to solid fills with auto-contrast text. Pass variant="outlined" or "filled" to override.',
        },
      },
    ],
  },
  tooltipDoc,
  popoverDoc,
  carouselDoc,
  listyDoc,
  qrCodeDoc,
  statisticDoc,
  timelineDoc,
  imageDoc,
  tourDoc,
  treeDoc,
  calendarDoc,
  tableDoc,
];
