import { createSignal } from "solid-js";
import { Avatar, Badge, Button, Flex, Space } from "@s-design/sui";
import { SparklesIcon, UserIcon } from "@icons";
import { t } from "../../state";
import type { ComponentDoc } from "../types";

const SAMPLE_AVATAR_SVG =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80"><rect width="80" height="80" fill="#1677ff"/><circle cx="40" cy="30" r="14" fill="#fff"/><path d="M16 68c4-14 44-14 48 0" fill="#fff"/></svg>`
  );

export const avatarDoc: ComponentDoc = {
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
    code: `import { Avatar, Space } from "@s-design/sui";
import { UserIcon } from "@icons";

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
      id: "basic",
      title: { zh: "基本", en: "Basic" },
      description: {
        zh: "头像有三种尺寸，两种形状可选。",
        en: "Three sizes and two shapes are available.",
      },
      code: `import { Avatar, Flex } from "@s-design/sui";
import { UserIcon } from "@icons";

export function AvatarSizesDemo() {
return (
  <Flex gap="large" align="center" wrap>
    <Avatar size={64} icon={<UserIcon size={32} />} />
    <Avatar size="large" icon={<UserIcon size={20} />} />
    <Avatar icon={<UserIcon size={16} />} />
    <Avatar size="small" icon={<UserIcon size={14} />} />
    <Avatar shape="square" size={64} icon={<UserIcon size={32} />} />
    <Avatar shape="square" size="large" icon={<UserIcon size={20} />} />
    <Avatar shape="square" icon={<UserIcon size={16} />} />
    <Avatar shape="square" size="small" icon={<UserIcon size={14} />} />
  </Flex>
);
}`,
      render: () => (
        <Flex gap="large" align="center" wrap>
          <Avatar size={64} icon={<UserIcon size={32} />} />
          <Avatar size="large" icon={<UserIcon size={20} />} />
          <Avatar icon={<UserIcon size={16} />} />
          <Avatar size="small" icon={<UserIcon size={14} />} />
          <Avatar shape="square" size={64} icon={<UserIcon size={32} />} />
          <Avatar shape="square" size="large" icon={<UserIcon size={20} />} />
          <Avatar shape="square" icon={<UserIcon size={16} />} />
          <Avatar shape="square" size="small" icon={<UserIcon size={14} />} />
        </Flex>
      ),
    },
    {
      id: "type",
      title: { zh: "类型", en: "Type" },
      description: {
        zh: "支持三种类型：图片、Icon 以及字符，其中 Icon 和字符型可以自定义图标颜色及背景色。",
        en: "Image, Icon and letter are supported, and the latter two kinds avatar can have custom colors and background colors.",
      },
      code: `import { Avatar, Space } from "@s-design/sui";
import { SparklesIcon, UserIcon } from "@icons";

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
          <Avatar icon={<SparklesIcon size={16} />} styles={{ root: { background: "#722ed1" } }} />
          <Avatar styles={{ root: { background: "#f56a00" } }}>U</Avatar>
          <Avatar styles={{ root: { background: "#87d068" } }} icon={<UserIcon size={16} />} />
          <Avatar src="data:image/png;base64,invalid" alt="Broken">
            FB
          </Avatar>
        </Space>
      ),
    },
    {
      id: "dynamic",
      title: { zh: "自动调整字符大小", en: "Autoset Font Size" },
      description: {
        zh: "切换长短昵称和 gap，文字自动等比缩放适应圆内。",
        en: "Toggle usernames and gap padding to see automatic font scaling.",
      },
      code: `import { createSignal } from "solid-js";
import { Avatar, Button, Space } from "@s-design/sui";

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
      id: "badge",
      title: { zh: "带徽标的头像", en: "With Badge" },
      description: {
        zh: "常用于显示未读消息数或在线状态红点。",
        en: "Combine Avatar with Badge for unread counts or presence dots.",
      },
      code: `import { Avatar, Badge, Space } from "@s-design/sui";
import { UserIcon } from "@icons";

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
      code: `import { Avatar, Flex } from "@s-design/sui";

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
  </Flex>
);
}`,
      render: () => (
        <Avatar.Group max={{ count: 3 }}>
          <Avatar styles={{ root: { background: "#1677ff" } }}>A</Avatar>
          <Avatar styles={{ root: { background: "#722ed1" } }}>B</Avatar>
          <Avatar styles={{ root: { background: "#13c2c2" } }}>C</Avatar>
          <Avatar styles={{ root: { background: "#52c41a" } }}>D</Avatar>
          <Avatar styles={{ root: { background: "#fa8c16" } }}>E</Avatar>
        </Avatar.Group>
      ),
    },
    {
      id: "max-count",
      title: { zh: "maxCount 包含溢出元素", en: "maxCount" },
      description: {
        zh: "设置 max.count 与点击触发 Popover 样式自定义。",
        en: "Configure max.count and excess popover trigger/placement.",
      },
      code: `import { Avatar } from "@s-design/sui";

export function AvatarMaxCountDemo() {
  return (
    <Avatar.Group
      max={{
        count: 2,
        style: { color: "#f56a00", background: "#fde3cf" },
        popover: { trigger: "click", placement: "bottom" },
      }}
    >
      <Avatar styles={{ root: { background: "#1677ff" } }}>A</Avatar>
      <Avatar styles={{ root: { background: "#eb2f96" } }}>K</Avatar>
      <Avatar styles={{ root: { background: "#faad14" } }}>M</Avatar>
      <Avatar styles={{ root: { background: "#2f54eb" } }}>Z</Avatar>
    </Avatar.Group>
  );
}`,
      render: () => (
        <Avatar.Group
          max={{
            count: 2,
            style: { color: "#f56a00", background: "#fde3cf" },
            popover: { trigger: "click", placement: "bottom" },
          }}
        >
          <Avatar styles={{ root: { background: "#1677ff" } }}>A</Avatar>
          <Avatar styles={{ root: { background: "#eb2f96" } }}>K</Avatar>
          <Avatar styles={{ root: { background: "#faad14" } }}>M</Avatar>
          <Avatar styles={{ root: { background: "#2f54eb" } }}>Z</Avatar>
        </Avatar.Group>
      ),
    },
    {
      id: "responsive",
      title: { zh: "响应式尺寸", en: "Responsive Size" },
      description: {
        zh: "size 支持按 xs / sm / md / lg / xl / xxl 断点对象动态调整尺寸。",
        en: "Responsive avatar size across viewport breakpoints.",
      },
      code: `import { Avatar } from "@s-design/sui";
import { UserIcon } from "@icons";

export function AvatarResponsiveDemo() {
  return (
    <Avatar
      size={{ xs: 24, sm: 32, md: 40, lg: 64, xl: 80, xxl: 100 }}
      icon={<UserIcon size={20} />}
    />
  );
}`,
      render: () => (
        <Avatar
          size={{ xs: 24, sm: 32, md: 40, lg: 64, xl: 80, xxl: 100 }}
          icon={<UserIcon size={20} />}
        />
      ),
    },
    {
      id: "fallback",
      title: { zh: "图片不存在时", en: "Fallback" },
      description: {
        zh: "图片不存在时，如果 src 本身是个元素会尝试回退到 src，否则尝试回退到 icon，最后回退到显示 children。",
        en: "When the image fails to load, falls back to icon or children text.",
      },
      code: `import { Avatar, Space } from "@s-design/sui";

export function AvatarFallbackDemo() {
  return (
    <Space>
      <Avatar shape="circle" src="http://abc.com/not-exist.jpg">
        A
      </Avatar>
      <Avatar shape="circle" src="http://abc.com/not-exist.jpg">
        ABC
      </Avatar>
    </Space>
  );
}`,
      render: () => (
        <Space>
          <Avatar shape="circle" src="http://abc.com/not-exist.jpg">
            A
          </Avatar>
          <Avatar shape="circle" src="http://abc.com/not-exist.jpg">
            ABC
          </Avatar>
        </Space>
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
      name: "--s-avatar-bg",
      description: { zh: "默认头像不透明背景填充色", en: "Default opaque neutral avatar background" },
      type: "color",
      default: "#bfbfbf / #4f4f4f (dark)",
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
      name: "--s-color-border-secondary",
      description: {
        zh: "Group +N 头像不透明背景色",
        en: "Opaque excess +N avatar background in Avatar.Group",
      },
      type: "color",
      default: "#f0f0f0 / #303030 (dark)",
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
};
