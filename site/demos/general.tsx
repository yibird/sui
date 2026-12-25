import { createSignal } from "solid-js";
import { Button, Flex, FloatButton, message, Space } from "@sui";
import { BellIcon, FileTextIcon, PlusIcon, SearchIcon, SparklesIcon } from "_utils/icons";
import { t } from "../state";
import type { ComponentDoc } from "./types";

export const generalDocs: ComponentDoc[] = [
  {
    name: "Button",
    slug: "button",
    category: "general",
    title: { zh: "按钮", en: "Button" },
    description: {
      zh: "严格对齐 Ant Design 5.x 视觉规范、交互水波纹与双汉字自动空格，完整支持 type / variant / color / loading / shape / 语义化插槽。",
      en: "Matches Ant Design 5.x visuals, click waves, and autoInsertSpace with full type, variant, color, loading, shape, and semantic slots.",
    },
    demos: [
      {
        id: "variants",
        title: { zh: "变体与类型", en: "Variants" },
        description: {
          zh: "通过 type 或 variant + color 切换按钮外观。",
          en: "Switch button appearance using type or variant + color.",
        },
        code: `<Space wrap>
  <Button type="primary">Primary</Button>
  <Button type="default">Default</Button>
  <Button type="secondary">Secondary</Button>
  <Button type="dashed">Dashed</Button>
  <Button type="text">Text</Button>
  <Button type="link">Link</Button>
  <Button type="primary" danger>Danger</Button>
</Space>`,
        render: () => (
          <Space wrap size="small">
            <Button type="primary" onClick={() => message.success("Primary clicked")}>确定</Button>
            <Button type="default">Default</Button>
            <Button type="secondary">Filled</Button>
            <Button type="dashed">Dashed</Button>
            <Button type="text">Text</Button>
            <Button type="link">Link</Button>
            <Button type="primary" danger>Danger</Button>
            <Button variant="solid" color="cyan">Cyan</Button>
            <Button variant="filled" color="purple">Purple</Button>
          </Space>
        ),
      },
      {
        id: "sizes-loading",
        title: { zh: "尺寸、图标与加载态", en: "Sizes, Icons & Loading" },
        description: {
          zh: "支持 small / middle / large 三种尺寸，以及可交互的延迟 loading 与 iconPosition。",
          en: "Supports small, middle, large sizes, interactive loading state, and iconPosition.",
        },
        code: `const [loading, setLoading] = createSignal(false);
<Space wrap>
  <Button size="small" type="primary">Small</Button>
  <Button size="middle" type="primary" icon={<PlusIcon size={15} />}>Create</Button>
  <Button size="large" type="default" shape="round" icon={<SearchIcon size={15} />}>Search</Button>
  <Button
    type="primary"
    loading={loading()}
    onClick={() => {
      setLoading(true);
      setTimeout(() => setLoading(false), 1200);
    }}
  >
    Click to Load
  </Button>
</Space>`,
        render: () => {
          const [loading, setLoading] = createSignal(false);
          return (
            <Space wrap size="middle">
              <Button size="small" type="primary">Small</Button>
              <Button size="middle" type="primary" icon={<PlusIcon size={15} />}>
                {t("新建项目", "Create")}
              </Button>
              <Button size="large" shape="round" icon={<SearchIcon size={15} />}>
                {t("搜索", "Search")}
              </Button>
              <Button shape="circle" icon={<BellIcon size={15} />} aria-label="Notifications" />
              <Button
                type="primary"
                loading={loading()}
                onClick={() => {
                  setLoading(true);
                  setTimeout(() => {
                    setLoading(false);
                    message.success(t("提交完成", "Submitted"));
                  }, 1200);
                }}
              >
                {loading() ? t("提交中...", "Submitting...") : t("点击加载", "Click to Load")}
              </Button>
              <Button disabled>{t("禁用", "Disabled")}</Button>
            </Space>
          );
        },
      },
      {
        id: "semantic",
        title: { zh: "语义化 classes / styles", en: "Semantic classes & styles" },
        description: {
          zh: "通过 classes 与 styles 精准定制 root、icon、content 插槽。",
          en: "Customize root, icon, and content slots precisely with classes and styles.",
        },
        code: `<Button
  type="default"
  icon={<SparklesIcon size={15} />}
  styles={{
    root: { "border-radius": "999px", "border-color": "var(--sui-primary)" },
    icon: { color: "var(--sui-primary)" },
    content: { "font-weight": 600, "letter-spacing": "0.02em" },
  }}
>
  Semantic Button
</Button>`,
        render: () => (
          <Flex gap="middle" wrap>
            <Button
              type="default"
              icon={<SparklesIcon size={15} />}
              classes={{ root: "custom-btn-root" }}
              styles={{
                root: { "border-radius": "999px", "border-color": "var(--sui-primary)" },
                icon: { color: "var(--sui-primary)" },
                content: { "font-weight": 600, "letter-spacing": "0.02em" },
              }}
            >
              {t("自定义语义插槽", "Semantic Button")}
            </Button>
          </Flex>
        ),
      },
    ],
    props: [
      { name: "type", description: { zh: "按钮类型", en: "Button preset type" }, type: "'primary' | 'default' | 'secondary' | 'dashed' | 'text' | 'link' | 'ghost'", default: "'default'" },
      { name: "variant", description: { zh: "变体形态（优先级高于 type）", en: "Visual variant" }, type: "'solid' | 'outlined' | 'dashed' | 'filled' | 'text' | 'link'" },
      { name: "color", description: { zh: "按钮语义色", en: "Color palette" }, type: "'default' | 'primary' | 'danger' | 'success' | 'warning'" },
      { name: "danger", description: { zh: "危险操作态", en: "Danger button style" }, type: "boolean", default: "false" },
      { name: "size", description: { zh: "尺寸", en: "Size" }, type: "'small' | 'middle' | 'large'", default: "'middle'" },
      { name: "shape", description: { zh: "形状", en: "Shape" }, type: "'default' | 'circle' | 'round'", default: "'default'" },
      { name: "loading", description: { zh: "加载状态或延迟配置", en: "Loading state or delay config" }, type: "boolean | { delay?: number; icon?: JSX.Element }", default: "false" },
      { name: "icon", description: { zh: "图标元素", en: "Icon element" }, type: "JSX.Element" },
      { name: "iconPosition", description: { zh: "图标位置", en: "Icon position" }, type: "'start' | 'end'", default: "'start'" },
      { name: "block", description: { zh: "宽度撑满父容器", en: "Fit parent width" }, type: "boolean", default: "false" },
      { name: "href", description: { zh: "链接地址（渲染为 <a>）", en: "Redirect URL (renders <a>)" }, type: "string" },
      { name: "classes / styles", description: { zh: "语义化插槽类名与行内样式", en: "Semantic slot classes and styles" }, type: "SemanticProps<'root' | 'icon' | 'content'>" },
    ],
    semanticSlots: [
      { slot: "root", description: { zh: "按钮根元素 (<button> / <a>)", en: "Root button or anchor element" } },
      { slot: "icon", description: { zh: "图标容器节点", en: "Icon wrapper element" } },
      { slot: "content", description: { zh: "文本内容容器", en: "Label content wrapper" } },
    ],
  },
  {
    name: "FloatButton",
    slug: "float-button",
    category: "general",
    title: { zh: "悬浮按钮", en: "FloatButton" },
    description: {
      zh: "悬浮于页面角落的快捷操作按钮，支持 Group 分组菜单与 BackTop 返回顶部。",
      en: "Floating action button with Group menu trigger and BackTop utility.",
    },
    demos: [
      {
        id: "inline-preview",
        title: { zh: "基础与分组（局域预览）", en: "Basic & Group (Scoped Preview)" },
        description: {
          zh: "通过 semantic styles 将悬浮按钮定位在展示容器内预览。",
          en: "Preview FloatButton types, badges, and Group inside a container.",
        },
        code: `<FloatButton
  type="primary"
  icon={<PlusIcon size={18} />}
  badge={{ count: 3 }}
  tooltip="Quick Create"
/>`,
        render: () => (
          <Flex gap="large" align="center" wrap>
            <FloatButton
              styles={{ root: { position: "relative", inset: "auto" } }}
              icon={<FileTextIcon size={18} />}
              tooltip={t("文档", "Docs")}
              onClick={() => message.info(t("点击了文档按钮", "Docs clicked"))}
            />
            <FloatButton
              type="primary"
              styles={{ root: { position: "relative", inset: "auto" } }}
              icon={<PlusIcon size={18} />}
              badge={{ count: 5 }}
              tooltip={t("创建", "Create")}
              onClick={() => message.success(t("触发快速创建", "Quick create"))}
            />
            <FloatButton
              shape="square"
              styles={{ root: { position: "relative", inset: "auto" } }}
              description="HELP"
              badge={{ dot: true }}
            />
            <FloatButton.Group
              trigger="click"
              placement="right"
              styles={{ root: { position: "relative", inset: "auto" } }}
            >
              <FloatButton icon={<SearchIcon size={16} />} tooltip={t("搜索", "Search")} />
              <FloatButton icon={<BellIcon size={16} />} tooltip={t("通知", "Alerts")} />
            </FloatButton.Group>
          </Flex>
        ),
      },
    ],
    props: [
      { name: "type", description: { zh: "按钮类型", en: "Button type" }, type: "'default' | 'primary'", default: "'default'" },
      { name: "shape", description: { zh: "按钮形状", en: "Shape" }, type: "'circle' | 'square'", default: "'circle'" },
      { name: "icon", description: { zh: "自定义图标", en: "Icon element" }, type: "JSX.Element" },
      { name: "description", description: { zh: "文字描述", en: "Short label text" }, type: "JSX.Element" },
      { name: "badge", description: { zh: "徽标配置", en: "Badge indicator config" }, type: "{ dot?: boolean; count?: number; color?: string }" },
      { name: "tooltip", description: { zh: "悬浮提示文本", en: "Tooltip title" }, type: "string" },
      { name: "classes / styles", description: { zh: "语义化插槽", en: "Semantic slots" }, type: "SemanticProps<'root' | 'body' | 'content' | 'icon' | 'description'>" },
    ],
    semanticSlots: [
      { slot: "root", description: { zh: "按钮根元素", en: "Root element" } },
      { slot: "body", description: { zh: "内容主容器", en: "Inner body wrapper" } },
      { slot: "content", description: { zh: "图标与描述布局容器", en: "Icon & description flex container" } },
      { slot: "icon", description: { zh: "图标插槽", en: "Icon slot" } },
      { slot: "description", description: { zh: "描述文字插槽", en: "Description text slot" } },
    ],
  },
];
