import { createSignal } from "solid-js";
import {
  Avatar,
  Button,
  Card,
  ConfigProvider,
  Divider,
  Flex,
  RadioGroup,
  Skeleton,
  Space,
  Switch,
} from "@s-design/sui";
import { SparklesIcon, UserIcon } from "@icons";
import { t } from "../../state";
import type { ComponentDoc } from "../types";

export const skeletonDoc: ComponentDoc = {
  name: "Skeleton",
  slug: "skeleton",
  category: "feedback",
  subComponents: [
    "Skeleton.Button",
    "Skeleton.Avatar",
    "Skeleton.Input",
    "Skeleton.Image",
    "Skeleton.Node",
  ],
  title: { zh: "骨架屏", en: "Skeleton" },
  description: {
    zh: "在需要等待加载内容的位置提供一个占位图形组合，提升页面感知加载速度。",
    en: "Provides a placeholder graphic combination while content is loading to improve perceived performance.",
  },
  whenToUse: {
    zh: [
      "网络较慢、需要长时间等待加载处理的情况下。",
      "图文信息较多的列表或卡片模块。",
      "只在第一次加载数据时使用，且与真实布局结构尽量保持一致。",
    ],
    en: [
      "When a resource takes a noticeable amount of time to load.",
      "For content-heavy cards, articles, or list items.",
      "Use on initial load and mirror the final content layout closely.",
    ],
  },
  howToUse: {
    description: {
      zh: "直接使用 Skeleton 作为占位，或通过 loading 属性包裹真实内容，也可单独组合 Button/Avatar/Input/Image/Node 子组件。",
      en: "Render Skeleton directly, wrap real content with loading, or compose Skeleton.Button/Avatar/Input/Image/Node individually.",
    },
    code: `import { Skeleton } from "@s-design/sui";

export function App() {
  return <Skeleton active avatar paragraph={{ rows: 4 }} />;
}`,
  },
  demos: [
    {
      id: "basic",
      title: { zh: "基本用法", en: "Basic" },
      description: {
        zh: "最简单的占位效果，默认包含标题与三行段落。",
        en: "The simplest placeholder with a title and three paragraph rows.",
      },
      code: `import { Skeleton } from "@s-design/sui";

export function BasicSkeletonDemo() {
  return <Skeleton />;
}`,
      render: () => <Skeleton />,
    },
    {
      id: "complex",
      title: { zh: "复杂的组合", en: "Complex Combination" },
      description: {
        zh: "更复杂的组合，包含圆形头像与 4 行段落。",
        en: "A richer placeholder combining an avatar and four paragraph rows.",
      },
      code: `import { Skeleton } from "@s-design/sui";

export function ComplexSkeletonDemo() {
  return <Skeleton avatar paragraph={{ rows: 4 }} />;
}`,
      render: () => <Skeleton avatar paragraph={{ rows: 4 }} />,
    },
    {
      id: "active",
      title: { zh: "动画效果", en: "Active Animation" },
      description: {
        zh: "设置 active 开启流光闪烁动画；在系统开启减弱动画偏好时会自动停用。",
        en: "Enable the shimmer animation with active. Automatically disabled when prefers-reduced-motion is set.",
      },
      code: `import { Flex, Skeleton } from "@s-design/sui";

export function ActiveSkeletonDemo() {
  return (
    <Flex vertical gap="large">
      <Skeleton active />
      <Skeleton active round avatar={{ shape: "square", size: "large" }} paragraph={{ rows: 2 }} />
    </Flex>
  );
}`,
      render: () => (
        <Flex vertical gap="large">
          <Skeleton active />
          <Skeleton
            active
            round
            avatar={{ shape: "square", size: "large" }}
            paragraph={{ rows: 2 }}
          />
        </Flex>
      ),
    },
    {
      id: "element",
      title: { zh: "原子子组件", en: "Button / Avatar / Input / Image / Node" },
      description: {
        zh: "灵活组合 Skeleton.Button、Skeleton.Avatar、Skeleton.Input、Skeleton.Image 与 Skeleton.Node。",
        en: "Compose standalone Skeleton.Button, Skeleton.Avatar, Skeleton.Input, Skeleton.Image, and Skeleton.Node elements.",
      },
      code: `import { createSignal } from "solid-js";
import { Divider, Flex, RadioGroup, Skeleton, Space, Switch } from "@s-design/sui";
import { SparklesIcon } from "@icons";

export function SkeletonElementsDemo() {
  const [active, setActive] = createSignal(false);
  const [block, setBlock] = createSignal(false);
  const [size, setSize] = createSignal<"small" | "default" | "large">("default");
  const [buttonShape, setButtonShape] = createSignal<"default" | "circle" | "round" | "square">("default");
  const [avatarShape, setAvatarShape] = createSignal<"circle" | "square">("circle");

  return (
    <Flex vertical gap="middle">
      <Flex gap="large" wrap align="center">
        <Space size="small" align="center">
          <span>Active:</span>
          <Switch checked={active()} onChange={setActive} />
        </Space>
        <Space size="small" align="center">
          <span>Block:</span>
          <Switch checked={block()} onChange={setBlock} />
        </Space>
        <RadioGroup
          size="small"
          optionType="button"
          value={size()}
          options={["small", "default", "large"]}
          onChange={(e) => setSize(e.target.value as "small" | "default" | "large")}
        />
        <RadioGroup
          size="small"
          optionType="button"
          value={buttonShape()}
          options={["default", "circle", "round", "square"]}
          onChange={(e) => setButtonShape(e.target.value as "default" | "circle" | "round" | "square")}
        />
        <RadioGroup
          size="small"
          optionType="button"
          value={avatarShape()}
          options={["circle", "square"]}
          onChange={(e) => setAvatarShape(e.target.value as "circle" | "square")}
        />
      </Flex>
      <Divider />
      <Space size="middle" wrap>
        <Skeleton.Button active={active()} size={size()} shape={buttonShape()} block={block()} />
        <Skeleton.Avatar active={active()} size={size()} shape={avatarShape()} />
        <Skeleton.Input active={active()} size={size()} block={block()} />
      </Space>
      <Skeleton.Button active={active()} size={size()} shape={buttonShape()} block={block()} />
      <Skeleton.Input active={active()} size={size()} block={block()} />
      <Space size="middle" wrap>
        <Skeleton.Image active={active()} />
        <Skeleton.Node active={active()}>
          <SparklesIcon size={28} />
        </Skeleton.Node>
      </Space>
    </Flex>
  );
}`,
      render: () => {
        const [active, setActive] = createSignal(false);
        const [block, setBlock] = createSignal(false);
        const [size, setSize] = createSignal<"small" | "default" | "large">("default");
        const [buttonShape, setButtonShape] = createSignal<
          "default" | "circle" | "round" | "square"
        >("default");
        const [avatarShape, setAvatarShape] = createSignal<"circle" | "square">("circle");
        return (
          <Flex vertical gap="middle">
            <Flex gap="large" wrap align="center">
              <Space size="small" align="center">
                <span>Active</span>
                <Switch checked={active()} onChange={setActive} />
              </Space>
              <Space size="small" align="center">
                <span>Block</span>
                <Switch checked={block()} onChange={setBlock} />
              </Space>
              <RadioGroup
                size="small"
                optionType="button"
                value={size()}
                options={[
                  { label: "Small", value: "small" },
                  { label: "Default", value: "default" },
                  { label: "Large", value: "large" },
                ]}
                onChange={(e) => setSize(e.target.value as "small" | "default" | "large")}
              />
              <RadioGroup
                size="small"
                optionType="button"
                value={buttonShape()}
                options={[
                  { label: "Default", value: "default" },
                  { label: "Round", value: "round" },
                  { label: "Circle", value: "circle" },
                  { label: "Square", value: "square" },
                ]}
                onChange={(e) =>
                  setButtonShape(e.target.value as "default" | "circle" | "round" | "square")
                }
              />
              <RadioGroup
                size="small"
                optionType="button"
                value={avatarShape()}
                options={[
                  { label: "Circle", value: "circle" },
                  { label: "Square", value: "square" },
                ]}
                onChange={(e) => setAvatarShape(e.target.value as "circle" | "square")}
              />
            </Flex>
            <Divider />
            <Space size="middle" wrap>
              <Skeleton.Button
                active={active()}
                size={size()}
                shape={buttonShape()}
                block={block()}
              />
              <Skeleton.Avatar active={active()} size={size()} shape={avatarShape()} />
              <Skeleton.Input active={active()} size={size()} block={block()} />
            </Space>
            <Skeleton.Button
              active={active()}
              size={size()}
              shape={buttonShape()}
              block={block()}
            />
            <Skeleton.Input active={active()} size={size()} block={block()} />
            <Space size="middle" wrap>
              <Skeleton.Image active={active()} />
              <Skeleton.Node active={active()}>
                <SparklesIcon size={28} />
              </Skeleton.Node>
            </Space>
          </Flex>
        );
      },
    },
    {
      id: "children",
      title: { zh: "包含子组件", en: "Contains Sub-Component" },
      description: {
        zh: "通过 loading 属性在占位骨架与真实内容之间平滑切换。",
        en: "Switch seamlessly between placeholder skeleton and loaded children via loading.",
      },
      code: `import { createSignal } from "solid-js";
import { Button, Flex, Skeleton } from "@s-design/sui";

export function SkeletonChildrenDemo() {
  const [loading, setLoading] = createSignal(false);

  const showSkeleton = () => {
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
    }, 2000);
  };

  return (
    <Flex vertical gap="middle" align="start">
      <Skeleton loading={loading()} active paragraph={{ rows: 2 }}>
        <div>
          <h4 style={{ margin: "0 0 8px" }}>sui, SolidJS 2.0 Component Library</h4>
          <p style={{ margin: 0, color: "var(--s-color-text-secondary)" }}>
            Fine-grained reactivity paired with authentic Ant Design tokens and zero runtime overhead.
          </p>
        </div>
      </Skeleton>
      <Button onClick={showSkeleton} disabled={loading()}>
        Show Skeleton (2s)
      </Button>
    </Flex>
  );
}`,
      render: () => {
        const [loading, setLoading] = createSignal(false);
        const showSkeleton = () => {
          setLoading(true);
          window.setTimeout(() => setLoading(false), 2000);
        };
        return (
          <Flex vertical gap="middle" align="start">
            <Skeleton loading={loading()} active paragraph={{ rows: 2 }}>
              <div>
                <h4 style={{ margin: "0 0 8px" }}>
                  {t("sui — SolidJS 2.0 组件库", "sui, SolidJS 2.0 Component Library")}
                </h4>
                <p style={{ margin: 0, color: "var(--s-color-text-secondary)" }}>
                  {t(
                    "基于细粒度响应式与 Ant Design 设计令牌体系构建，提供开箱即用的企业级体验。",
                    "Fine-grained reactivity paired with authentic Ant Design tokens and clean architecture."
                  )}
                </p>
              </div>
            </Skeleton>
            <Button onClick={showSkeleton} disabled={loading()}>
              {t("显示骨架屏 (2 秒)", "Show Skeleton (2s)")}
            </Button>
          </Flex>
        );
      },
    },
    {
      id: "list",
      title: { zh: "卡片与列表占位", en: "Card / List Layout" },
      description: {
        zh: "在多卡片或列表视图中复用 Skeleton，模拟真实数据加载完成前后的结构对照。",
        en: "Compose Skeleton inside card/list layouts to match real data geometry before loading completes.",
      },
      code: `import { createSignal } from "solid-js";
import { Avatar, Card, Flex, Skeleton, Space, Switch } from "@s-design/sui";
import { UserIcon } from "@icons";

const ARTICLES = [
  { id: 1, title: "Design Tokens Guide", author: "Alice", desc: "Mapping light and dark pairs cleanly." },
  { id: 2, title: "Fine-Grained Forms", author: "Bob", desc: "Building responsive validation flows in Solid 2.0." },
];

export function SkeletonListDemo() {
  const [loading, setLoading] = createSignal(true);

  return (
    <Flex vertical gap="middle">
      <Space size="small" align="center">
        <Switch checked={!loading()} onChange={(checked) => setLoading(!checked)} />
        <span>Loaded</span>
      </Space>
      <Flex gap="middle" wrap>
        {ARTICLES.map((item) => (
          <Card style={{ width: "280px" }}>
            <Skeleton loading={loading()} active avatar paragraph={{ rows: 2 }}>
              <Card.Meta
                avatar={<Avatar icon={<UserIcon size={16} />} />}
                title={item.title}
                description={\`\${item.author} — \${item.desc}\`}
              />
            </Skeleton>
          </Card>
        ))}
      </Flex>
    </Flex>
  );
}`,
      render: () => {
        const [loading, setLoading] = createSignal(true);
        const articles = [
          {
            id: 1,
            title: t("设计令牌指南", "Design Tokens Guide"),
            desc: t(
              "Alice · 轻松维护亮暗双色令牌",
              "Alice — Mapping light and dark pairs cleanly."
            ),
          },
          {
            id: 2,
            title: t("细粒度表单", "Fine-Grained Forms"),
            desc: t("Bob · 构建高性能响应式表单", "Bob — Building responsive validation flows."),
          },
        ];
        return (
          <Flex vertical gap="middle">
            <Space size="small" align="center">
              <Switch checked={!loading()} onChange={(checked) => setLoading(!checked)} />
              <span>{loading() ? t("加载中", "Loading") : t("已加载", "Loaded")}</span>
            </Space>
            <Flex gap="middle" wrap>
              {articles.map((item) => (
                <Card style={{ width: "280px" }}>
                  <Skeleton loading={loading()} active avatar paragraph={{ rows: 2 }}>
                    <Card.Meta
                      avatar={<Avatar icon={<UserIcon size={16} />} />}
                      title={item.title}
                      description={item.desc}
                    />
                  </Skeleton>
                </Card>
              ))}
            </Flex>
          </Flex>
        );
      },
    },
    {
      id: "style-class",
      title: { zh: "自定义语义化样式", en: "Custom Semantic Styling" },
      description: {
        zh: "通过 classes 与 styles（对象或函数）精细定制 Skeleton 各语义插槽。",
        en: "Customize Skeleton semantic slots via object or function classes and styles.",
      },
      code: `import { Flex, Skeleton } from "@s-design/sui";

export function SkeletonStyleClassDemo() {
  return (
    <Flex vertical gap="large">
      <Skeleton
        avatar
        paragraph={{ rows: 2 }}
        styles={{
          avatar: { "border-radius": "8px", border: "1px solid #1677ff" },
          title: { height: "20px", "border-radius": "6px" },
          paragraph: { opacity: "0.75" },
        }}
      />
      <Skeleton
        active
        avatar
        styles={({ props }) => ({
          root: {
            padding: "12px",
            "border-radius": "8px",
            border: props.active ? "1px dashed #722ed1" : "1px solid #d9d9d9",
          },
        })}
      />
    </Flex>
  );
}`,
      render: () => (
        <Flex vertical gap="large">
          <Skeleton
            avatar
            paragraph={{ rows: 2 }}
            styles={{
              avatar: { "border-radius": "8px", border: "1px solid #1677ff" },
              title: { height: "20px", "border-radius": "6px" },
              paragraph: { opacity: "0.75" },
            }}
          />
          <Skeleton
            active
            avatar
            styles={({ props }) => ({
              root: {
                padding: "12px",
                "border-radius": "8px",
                border: props.active ? "1px dashed #722ed1" : "1px solid #d9d9d9",
              },
            })}
          />
        </Flex>
      ),
    },
    {
      id: "componentToken",
      title: { zh: "自定义组件 Token", en: "Component Token" },
      description: {
        zh: "通过 ConfigProvider 主题变量自定义骨架屏的圆角与配色。",
        en: "Customize Skeleton appearance using ConfigProvider theme tokens and semantic styles.",
      },
      code: `import { ConfigProvider, Skeleton } from "@s-design/sui";

export function SkeletonComponentTokenDemo() {
  return (
    <ConfigProvider
      theme={{
        token: {
          borderRadius: 16,
        },
      }}
    >
      <Skeleton
        loading
        active
        styles={{
          title: { height: "28px", "border-radius": "14px" },
          paragraph: { "margin-top": "20px" },
        }}
      />
    </ConfigProvider>
  );
}`,
      render: () => (
        <ConfigProvider
          theme={{
            token: {
              borderRadius: 16,
            },
          }}
        >
          <Skeleton
            loading
            active
            styles={{
              title: { height: "28px", "border-radius": "14px" },
              paragraph: { "margin-top": "20px" },
            }}
          />
        </ConfigProvider>
      ),
    },
  ],
  props: [
    {
      name: "active",
      description: { zh: "是否展示流光动画效果", en: "Show shimmer animation effect" },
      type: "boolean",
      default: "false",
    },
    {
      name: "loading",
      description: {
        zh: "为 true 时显示占位图，为 false 时直接渲染 children",
        en: "Display skeleton when true, or render children when false",
      },
      type: "boolean",
      default: "true",
    },
    {
      name: "round",
      description: {
        zh: "为 true 时标题和段落显示圆角",
        en: "Render rounded corners for title and paragraph lines",
      },
      type: "boolean",
      default: "false",
    },
    {
      name: "avatar",
      description: {
        zh: "是否显示头像占位图，或传入配置对象",
        en: "Show avatar placeholder or configure SkeletonAvatarProps",
      },
      type: "boolean | SkeletonAvatarProps",
      default: "false",
    },
    {
      name: "title",
      description: {
        zh: "是否显示标题占位图，或传入配置对象",
        en: "Show title placeholder or configure SkeletonTitleProps",
      },
      type: "boolean | SkeletonTitleProps",
      default: "true",
    },
    {
      name: "paragraph",
      description: {
        zh: "是否显示段落占位图，或传入配置对象",
        en: "Show paragraph placeholder or configure SkeletonParagraphProps",
      },
      type: "boolean | SkeletonParagraphProps",
      default: "true",
    },
    {
      name: "classes",
      description: { zh: "语义化插槽类名映射", en: "Semantic class name map for slots" },
      type: "SemanticClassNames<SkeletonSlots>",
    },
    {
      name: "styles",
      description: { zh: "语义化插槽内联样式映射", en: "Semantic style map for slots" },
      type: "SemanticStyles<SkeletonSlots>",
    },
  ],
  extraTables: [
    {
      id: "skeleton-avatar-props",
      title: { zh: "SkeletonAvatarProps", en: "SkeletonAvatarProps" },
      description: {
        zh: "用于 Skeleton 的 avatar 对象属性。",
        en: "Configuration object for Skeleton's avatar prop.",
      },
      props: [
        {
          name: "active",
          description: {
            zh: "是否展示动画（仅独立组件 Skeleton.Avatar 生效）",
            en: "Show shimmer animation (used on standalone Skeleton.Avatar)",
          },
          type: "boolean",
          default: "false",
        },
        {
          name: "shape",
          description: { zh: "指定头像形状", en: "Shape of the avatar placeholder" },
          type: '"circle" | "square"',
          default: '"circle"',
        },
        {
          name: "size",
          description: {
            zh: "设置头像占位图大小（像素或预设）",
            en: "Size of the avatar placeholder",
          },
          type: '"small" | "default" | "large" | number',
          default: '"default"',
        },
        {
          name: "class",
          description: {
            zh: "附加类名（独立 Skeleton.Avatar 生效）",
            en: "Extra CSS class (standalone Skeleton.Avatar)",
          },
          type: "string",
        },
      ],
    },
    {
      id: "skeleton-title-props",
      title: { zh: "SkeletonTitleProps", en: "SkeletonTitleProps" },
      description: {
        zh: "用于 Skeleton 的 title 对象属性。",
        en: "Configuration object for Skeleton's title prop.",
      },
      props: [
        {
          name: "width",
          description: {
            zh: "设置标题占位图宽度（有头像默认 50%，无头像默认 38%）",
            en: "Width of title bar (defaults to 50% with avatar, 38% without)",
          },
          type: "number | string",
        },
      ],
    },
    {
      id: "skeleton-paragraph-props",
      title: { zh: "SkeletonParagraphProps", en: "SkeletonParagraphProps" },
      description: {
        zh: "用于 Skeleton 的 paragraph 对象属性。",
        en: "Configuration object for Skeleton's paragraph prop.",
      },
      props: [
        {
          name: "rows",
          description: {
            zh: "设置段落占位图行数（有头像默认 2，无头像默认 3）",
            en: "Number of paragraph rows (defaults to 2 with avatar, 3 without)",
          },
          type: "number",
        },
        {
          name: "width",
          description: {
            zh: "设置每行宽度；传单值时仅作用于最后一行，传数组时分别对应每行",
            en: "Row width; single value applies to the last row, array maps per row",
          },
          type: "number | string | Array<number | string>",
        },
      ],
    },
    {
      id: "skeleton-button",
      title: { zh: "Skeleton.Button", en: "Skeleton.Button" },
      props: [
        {
          name: "active",
          description: { zh: "是否展示流光动画", en: "Show shimmer animation" },
          type: "boolean",
          default: "false",
        },
        {
          name: "block",
          description: {
            zh: "将按钮占位调整为父容器宽度",
            en: "Stretch button skeleton to container width",
          },
          type: "boolean",
          default: "false",
        },
        {
          name: "size",
          description: { zh: "设置按钮占位尺寸", en: "Size of the button placeholder" },
          type: '"small" | "default" | "large"',
          default: '"default"',
        },
        {
          name: "shape",
          description: { zh: "指定按钮占位形状", en: "Shape of the button placeholder" },
          type: '"default" | "circle" | "round" | "square"',
          default: '"default"',
        },
        {
          name: "classes",
          description: {
            zh: "语义化插槽类名映射（仅 root）",
            en: "Semantic slot class map (root slot)",
          },
          type: 'SemanticClassNames<"root">',
        },
        {
          name: "styles",
          description: {
            zh: "语义化插槽样式映射（仅 root）",
            en: "Semantic slot style map (root slot)",
          },
          type: 'SemanticStyles<"root">',
        },
      ],
    },
    {
      id: "skeleton-avatar",
      title: { zh: "Skeleton.Avatar", en: "Skeleton.Avatar" },
      props: [
        {
          name: "active",
          description: { zh: "是否展示流光动画", en: "Show shimmer animation" },
          type: "boolean",
          default: "false",
        },
        {
          name: "shape",
          description: { zh: "指定头像形状", en: "Shape of the avatar placeholder" },
          type: '"circle" | "square"',
          default: '"circle"',
        },
        {
          name: "size",
          description: { zh: "设置头像占位大小", en: "Size of the avatar placeholder" },
          type: '"small" | "default" | "large" | number',
          default: '"default"',
        },
        {
          name: "class",
          description: { zh: "附加类名", en: "Extra CSS class" },
          type: "string",
        },
      ],
    },
    {
      id: "skeleton-input",
      title: { zh: "Skeleton.Input", en: "Skeleton.Input" },
      props: [
        {
          name: "active",
          description: { zh: "是否展示流光动画", en: "Show shimmer animation" },
          type: "boolean",
          default: "false",
        },
        {
          name: "block",
          description: {
            zh: "将输入框占位调整为父容器宽度",
            en: "Stretch input skeleton to container width",
          },
          type: "boolean",
          default: "false",
        },
        {
          name: "size",
          description: { zh: "设置输入框占位尺寸", en: "Size of the input placeholder" },
          type: '"small" | "default" | "large"',
          default: '"default"',
        },
        {
          name: "classes",
          description: {
            zh: "语义化插槽类名映射（仅 root）",
            en: "Semantic slot class map (root slot)",
          },
          type: 'SemanticClassNames<"root">',
        },
        {
          name: "styles",
          description: {
            zh: "语义化插槽样式映射（仅 root）",
            en: "Semantic slot style map (root slot)",
          },
          type: 'SemanticStyles<"root">',
        },
      ],
    },
    {
      id: "skeleton-image",
      title: { zh: "Skeleton.Image", en: "Skeleton.Image" },
      props: [
        {
          name: "active",
          description: { zh: "是否展示流光动画", en: "Show shimmer animation" },
          type: "boolean",
          default: "false",
        },
        {
          name: "class",
          description: { zh: "附加类名", en: "Extra CSS class" },
          type: "string",
        },
      ],
    },
    {
      id: "skeleton-node",
      title: { zh: "Skeleton.Node", en: "Skeleton.Node" },
      props: [
        {
          name: "active",
          description: { zh: "是否展示流光动画", en: "Show shimmer animation" },
          type: "boolean",
          default: "false",
        },
        {
          name: "fullSize",
          description: {
            zh: "设置为 true 时铺满父容器宽高",
            en: "Expand node skeleton to fill parent dimensions",
          },
          type: "boolean",
          default: "false",
        },
        {
          name: "children",
          description: {
            zh: "自定义占位内容（如图标或 SVG）",
            en: "Custom placeholder content such as an icon or SVG",
          },
          type: "JSX.Element",
        },
        {
          name: "classes",
          description: {
            zh: "语义化插槽类名映射（仅 root）",
            en: "Semantic slot class map (root slot)",
          },
          type: 'SemanticClassNames<"root">',
        },
        {
          name: "styles",
          description: {
            zh: "语义化插槽样式映射（仅 root）",
            en: "Semantic slot style map (root slot)",
          },
          type: 'SemanticStyles<"root">',
        },
      ],
    },
  ],
  semanticSlots: [
    {
      slot: "root",
      description: {
        zh: "骨架屏根容器 (.s-skeleton)",
        en: "Skeleton root container (.s-skeleton)",
      },
    },
    {
      slot: "header",
      description: {
        zh: "头像所在头部单元格 (.s-skeleton-header)",
        en: "Header cell wrapping avatar (.s-skeleton-header)",
      },
    },
    {
      slot: "section",
      description: {
        zh: "标题与段落内容容器 (.s-skeleton-content)",
        en: "Section wrapping title and paragraph (.s-skeleton-content)",
      },
    },
    {
      slot: "content",
      description: {
        zh: "标题与段落内容容器（section 别名）",
        en: "Content wrapper for title and paragraph (alias for section)",
      },
    },
    {
      slot: "avatar",
      description: {
        zh: "头像占位块 (.s-skeleton-avatar)",
        en: "Avatar placeholder block (.s-skeleton-avatar)",
      },
    },
    {
      slot: "title",
      description: {
        zh: "标题占位行 (.s-skeleton-title)",
        en: "Title placeholder bar (.s-skeleton-title)",
      },
    },
    {
      slot: "paragraph",
      description: {
        zh: "段落占位列表 (.s-skeleton-paragraph)",
        en: "Paragraph placeholder list (.s-skeleton-paragraph)",
      },
    },
  ],
  designTokens: [
    {
      name: "--s-color-fill-tertiary",
      description: {
        zh: "占位块默认填充色及动画起始色",
        en: "Base placeholder fill and shimmer start color",
      },
      type: "color",
      default: "rgba(0, 0, 0, 0.04) / rgba(255, 255, 255, 0.08) (dark)",
    },
    {
      name: "--s-color-fill",
      description: { zh: "流光动画高光色", en: "Shimmer highlight gradient color" },
      type: "color",
      default: "rgba(0, 0, 0, 0.15) / rgba(255, 255, 255, 0.18) (dark)",
    },
    {
      name: "--s-color-text-quaternary",
      description: {
        zh: "Skeleton.Image / Skeleton.Node 内置图标颜色",
        en: "Icon color inside Skeleton.Image and Skeleton.Node",
      },
      type: "color",
      default: "rgba(0, 0, 0, 0.25) / rgba(255, 255, 255, 0.25) (dark)",
    },
    {
      name: "--s-control-height",
      description: {
        zh: "默认尺寸按钮/输入框占位高度",
        en: "Default height for button and input skeletons",
      },
      type: "px",
      default: "32px (compact: 28px)",
    },
    {
      name: "--s-control-height-sm",
      description: {
        zh: "小尺寸按钮/输入框占位高度",
        en: "Small height for button and input skeletons",
      },
      type: "px",
      default: "24px (compact: 22px)",
    },
    {
      name: "--s-control-height-lg",
      description: {
        zh: "大尺寸按钮/输入框占位高度",
        en: "Large height for button and input skeletons",
      },
      type: "px",
      default: "40px (compact: 36px)",
    },
    {
      name: "--s-radius",
      description: {
        zh: "方形头像、按钮、输入框与图片占位圆角",
        en: "Border radius for square avatar, button, input, and image skeletons",
      },
      type: "px",
      default: "6px",
    },
  ],
  faq: [
    {
      question: {
        zh: "为何 Skeleton.Avatar 和 Skeleton.Image 不支持 styles？",
        en: "Why do Skeleton.Avatar and Skeleton.Image not accept styles or classes?",
      },
      answer: {
        zh: '当前实现中 Skeleton.Avatar 与 Skeleton.Image 仅接受 class，而 Skeleton.Button、Skeleton.Input 和 Skeleton.Node 支持 SemanticProps<"root">。',
        en: 'In the current implementation, Skeleton.Avatar and Skeleton.Image accept class only, while Skeleton.Button, Skeleton.Input, and Skeleton.Node support SemanticProps<"root">.',
      },
    },
    {
      question: {
        zh: "如何控制段落每一行的不同宽度？",
        en: "How do I give each paragraph row a custom width?",
      },
      answer: {
        zh: "向 paragraph={{ rows: 3, width: ['40%', '80%', '60%'] }} 传入数组即可分别为每一行指定宽度。",
        en: "Pass an array to paragraph.width, e.g. paragraph={{ rows: 3, width: ['40%', '80%', '60%'] }}.",
      },
    },
  ],
};
