import { Button, ConfigProvider, Empty, message } from "@s-design/sui";
import { SearchIcon } from "@icons";
import { t } from "../../state";
import type { ComponentDoc } from "../types";

export const emptyDoc: ComponentDoc = {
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
    code: `import { Empty } from "@s-design/sui";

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
      code: `import { Empty } from "@s-design/sui";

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
      code: `import { Empty } from "@s-design/sui";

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
      code: `import { Button, Empty, message } from "@s-design/sui";
import { SearchIcon } from "@icons";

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
      id: "config-provider",
      title: { zh: "ConfigProvider 全局配置", en: "ConfigProvider" },
      description: {
        zh: "通过 ConfigProvider 的 empty.image 或 renderEmpty 统一配置全局空状态占位。",
        en: "Configure default empty state globally via ConfigProvider empty or renderEmpty.",
      },
      code: `import { ConfigProvider, Empty } from "@s-design/sui";

export function EmptyConfigProviderDemo() {
  return (
    <ConfigProvider empty={{ image: Empty.PRESENTED_IMAGE_SIMPLE }}>
      <Empty description="Global empty state" />
    </ConfigProvider>
  );
}`,
      render: () => (
        <ConfigProvider empty={{ image: Empty.PRESENTED_IMAGE_SIMPLE }}>
          <Empty description={t("全局配置的空状态", "Global empty state")} />
        </ConfigProvider>
      ),
    },
    {
      id: "style-class",
      title: { zh: "自定义语义结构的样式和类", en: "Custom semantic styles & classes" },
      description: {
        zh: "通过 classes 和 styles（支持对象与函数）自定义 root、image、description、footer。",
        en: "Customize root, image, description, and footer slots via object or function classes/styles.",
      },
      code: `import { Empty } from "@s-design/sui";

export function EmptyStyleClassDemo() {
  return (
    <Empty
      description="Styled Empty"
      styles={{
        root: { padding: "16px", border: "1px dashed var(--s-color-border)", "border-radius": "8px" },
        description: { color: "var(--s-primary)", "font-weight": 500 },
      }}
    />
  );
}`,
      render: () => (
        <Empty
          description={t("自定义样式的空状态", "Styled Empty")}
          styles={{
            root: {
              padding: "16px",
              border: "1px dashed var(--s-color-border)",
              "border-radius": "8px",
            },
            description: { color: "var(--s-primary)", "font-weight": 500 },
          }}
        />
      ),
    },
    {
      id: "description",
      title: { zh: "无描述", en: "No Description" },
      description: {
        zh: "设置 description={false} 隐藏默认文本。",
        en: "Hide description text with description={false}.",
      },
      code: `import { Empty } from "@s-design/sui";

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
};
