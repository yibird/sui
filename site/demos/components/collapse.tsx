import { createSignal } from "solid-js";
import { Button, Collapse, Flex, message, Segmented, Tag } from "@s-design/sui";
import { PlusIcon } from "@icons";
import { t } from "../../state";
import type { ComponentDoc } from "../types";

export const collapseDoc: ComponentDoc = {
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
    code: `import { Collapse } from "@s-design/sui";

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
      id: "size",
      title: { zh: "基础与三种尺寸", en: "Basic & Sizes" },
      description: {
        zh: "切换 small / middle / large，也可同时展开多项。",
        en: "Switch sizes and expand multiple panels simultaneously.",
      },
      code: `import { createSignal } from "solid-js";
import { Collapse, Flex, Segmented } from "@s-design/sui";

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
      code: `import { Collapse } from "@s-design/sui";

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
      id: "mix",
      title: { zh: "嵌套、无边框与幽灵模式", en: "Nested, Borderless & Ghost" },
      description: {
        zh: "灵活适应详情抽屉与轻量 FAQ 页面。",
        en: "Adaptable for nested settings, borderless lists, and ghost FAQs.",
      },
      code: `import { Collapse, Flex } from "@s-design/sui";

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
      id: "extra",
      title: {
        zh: "箭头位置、自定义图标与可点击 Extra",
        en: "Icon Position & Interactive Extra",
      },
      description: {
        zh: '标题采用 role="button" div，因此 extra 内可安全放置 <Button> 而不触发折叠。',
        en: "Headers use div[role='button'], allowing real <Button> controls in extra safely.",
      },
      code: `import { Button, Collapse, Tag, message } from "@s-design/sui";
import { PlusIcon } from "@icons";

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
      id: "basic",
      title: { zh: "折叠面板", en: "Collapse" },
      description: {
        zh: "可以同时展开多个面板，这个例子默认展开了第一个。",
        en: "By default, any number of panels can be expanded at a time.",
      },
      code: `import { Collapse } from "@s-design/sui";

export function CollapseBasicDemo() {
  return (
    <Collapse
      defaultActiveKey={["1"]}
      items={[
        { key: "1", label: "This is panel header 1", children: "A dog is a type of domesticated animal." },
        { key: "2", label: "This is panel header 2", children: "Known for its loyalty and faithfulness." },
        { key: "3", label: "This is panel header 3", children: "It can be found as a welcome guest in many households." },
      ]}
    />
  );
}`,
      render: () => (
        <Collapse
          defaultActiveKey={["1"]}
          items={[
            {
              key: "1",
              label: t("面板标题 1", "This is panel header 1"),
              children: t("这是第一个折叠面板的内容。", "A dog is a type of domesticated animal."),
            },
            {
              key: "2",
              label: t("面板标题 2", "This is panel header 2"),
              children: t("这是第二个折叠面板的内容。", "Known for its loyalty and faithfulness."),
            },
            {
              key: "3",
              label: t("面板标题 3", "This is panel header 3"),
              children: t(
                "这是第三个折叠面板的内容。",
                "It can be found as a welcome guest in many households."
              ),
            },
          ]}
        />
      ),
    },
    {
      id: "borderless",
      title: { zh: "简洁风格", en: "Borderless" },
      description: {
        zh: "一套没有边框的简洁样式。",
        en: "A borderless style of Collapse.",
      },
      code: `import { Collapse } from "@s-design/sui";

export function CollapseBorderlessDemo() {
  return (
    <Collapse
      bordered={false}
      defaultActiveKey={["1"]}
      items={[
        { key: "1", label: "Panel 1", children: "Borderless panel content 1." },
        { key: "2", label: "Panel 2", children: "Borderless panel content 2." },
      ]}
    />
  );
}`,
      render: () => (
        <Collapse
          bordered={false}
          defaultActiveKey={["1"]}
          items={[
            { key: "1", label: t("面板 1", "Panel 1"), children: "Borderless panel content 1." },
            { key: "2", label: t("面板 2", "Panel 2"), children: "Borderless panel content 2." },
          ]}
        />
      ),
    },
    {
      id: "custom",
      title: { zh: "自定义面板", en: "Custom Panel" },
      description: {
        zh: "自定义各个面板的背景色、圆角、边距和图标。",
        en: "Customize the background, border, margin, and icon of each panel.",
      },
      code: `import { Collapse } from "@s-design/sui";

export function CollapseCustomDemo() {
  return (
    <Collapse
      bordered={false}
      defaultActiveKey={["1"]}
      items={[
        {
          key: "1",
          label: "Custom Panel",
          children: "Custom styled body",
          style: {
            "margin-bottom": "12px",
            background: "var(--s-color-fill-alter)",
            "border-radius": "8px",
            border: "none",
          },
        },
      ]}
    />
  );
}`,
      render: () => (
        <Collapse
          bordered={false}
          defaultActiveKey={["1"]}
          items={[
            {
              key: "1",
              label: t("自定义面板", "Custom Panel"),
              children: t("自定义样式内容区域", "Custom styled body"),
              style: {
                "margin-bottom": "12px",
                background: "var(--s-color-fill-alter)",
                "border-radius": "8px",
                border: "none",
              },
            },
          ]}
        />
      ),
    },
    {
      id: "icon",
      title: { zh: "面板图标", en: "Expand Icon" },
      description: {
        zh: "通过 expandIcon 自定义展开图标，expandIconPlacement 切换位置。",
        en: "Customize expand icon via expandIcon and position with expandIconPlacement.",
      },
      code: `import { Collapse } from "@s-design/sui";
import { PlusIcon } from "@icons";

export function CollapseIconDemo() {
  return (
    <Collapse
      expandIcon={({ isActive }) => (
        <PlusIcon
          size={14}
          style={{
            transform: isActive ? "rotate(45deg)" : undefined,
            transition: "transform 0.2s",
          }}
        />
      )}
      items={[
        { key: "1", label: "Custom icon panel", children: "Animated plus icon rotates on expand." },
      ]}
    />
  );
}`,
      render: () => (
        <Collapse
          expandIcon={({ isActive }) => (
            <PlusIcon
              size={14}
              style={{
                transform: isActive ? "rotate(45deg)" : undefined,
                transition: "transform 0.2s",
              }}
            />
          )}
          items={[
            {
              key: "1",
              label: t("自定义图标面板", "Custom icon panel"),
              children: t("展开时图标平滑旋转 45 度。", "Animated plus icon rotates on expand."),
            },
          ]}
        />
      ),
    },
    {
      id: "sfc",
      title: { zh: "标签模式", en: "Declarative Panel Mode" },
      description: {
        zh: "使用 Collapse.Panel 子组件声明式配置折叠面板。",
        en: "Configure panels declaratively with Collapse.Panel children.",
      },
      code: `import { Collapse } from "@s-design/sui";

export function CollapseDeclarativeDemo() {
  return (
    <Collapse defaultActiveKey={["1"]}>
      <Collapse.Panel key="1" header="Declarative Panel 1">
        Content rendered via Collapse.Panel.
      </Collapse.Panel>
      <Collapse.Panel key="2" header="Declarative Panel 2">
        Second declarative panel.
      </Collapse.Panel>
    </Collapse>
  );
}`,
      render: () => (
        <Collapse defaultActiveKey={["1"]}>
          <Collapse.Panel key="1" header={t("声明式面板 1", "Declarative Panel 1")}>
            {t("通过 Collapse.Panel 声明渲染。", "Content rendered via Collapse.Panel.")}
          </Collapse.Panel>
          <Collapse.Panel key="2" header={t("声明式面板 2", "Declarative Panel 2")}>
            {t("第二个声明式面板。", "Second declarative panel.")}
          </Collapse.Panel>
        </Collapse>
      ),
    },
    {
      id: "noarrow",
      title: { zh: "隐藏箭头", en: "No arrow" },
      description: {
        zh: "通过 showArrow={false} 隐藏折叠面板的箭头图标。",
        en: "You can hide the arrow icon by passing showArrow={false}.",
      },
      code: `import { Collapse } from "@s-design/sui";

export function CollapseNoArrowDemo() {
  return (
    <Collapse
      defaultActiveKey={["1"]}
      items={[
        { key: "1", label: "With arrow", children: "Standard panel with arrow." },
        { key: "2", label: "No arrow", showArrow: false, children: "Panel without arrow icon." },
      ]}
    />
  );
}`,
      render: () => (
        <Collapse
          defaultActiveKey={["1"]}
          items={[
            {
              key: "1",
              label: t("带箭头", "With arrow"),
              children: t("显示默认展开箭头。", "Standard panel with arrow."),
            },
            {
              key: "2",
              label: t("隐藏箭头", "No arrow"),
              showArrow: false,
              children: t("无箭头图标。", "Panel without arrow icon."),
            },
          ]}
        />
      ),
    },
    {
      id: "ghost",
      title: { zh: "幽灵折叠面板", en: "Ghost Collapse" },
      description: {
        zh: "将折叠面板的背景变成透明。",
        en: "Making collapse's background to transparent.",
      },
      code: `import { Collapse } from "@s-design/sui";

export function CollapseGhostDemo() {
  return (
    <Collapse
      ghost
      defaultActiveKey={["1"]}
      items={[
        { key: "1", label: "Ghost Panel 1", children: "Transparent background." },
        { key: "2", label: "Ghost Panel 2", children: "Seamless in sidebars." },
      ]}
    />
  );
}`,
      render: () => (
        <Collapse
          ghost
          defaultActiveKey={["1"]}
          items={[
            {
              key: "1",
              label: t("幽灵面板 1", "Ghost Panel 1"),
              children: t("透明背景。", "Transparent background."),
            },
            {
              key: "2",
              label: t("幽灵面板 2", "Ghost Panel 2"),
              children: t("适合融入侧栏或抽屉。", "Seamless in sidebars."),
            },
          ]}
        />
      ),
    },
    {
      id: "style-class",
      title: { zh: "自定义语义结构样式", en: "Custom semantic styles & classes" },
      description: {
        zh: "通过 classes 和 styles 自定义 root、header、title、body、icon 等语义插槽。",
        en: "Customize root, header, title, body, and icon semantic slots.",
      },
      code: `import { Collapse } from "@s-design/sui";

export function CollapseStyleClassDemo() {
  return (
    <Collapse
      defaultActiveKey={["1"]}
      styles={{
        header: { background: "var(--s-primary-bg)" },
        title: { color: "var(--s-primary)", "font-weight": 600 },
        body: { "font-style": "italic" },
      }}
      items={[
        { key: "1", label: "Semantic Styled Panel", children: "Customized semantic body." },
      ]}
    />
  );
}`,
      render: () => (
        <Collapse
          defaultActiveKey={["1"]}
          styles={{
            header: { background: "var(--s-primary-bg)" },
            title: { color: "var(--s-primary)", "font-weight": 600 },
            body: { "font-style": "italic" },
          }}
          items={[
            {
              key: "1",
              label: t("语义化自定义面板", "Semantic Styled Panel"),
              children: t("定制的语义化内容区域。", "Customized semantic body."),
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
      code: `import { Collapse } from "@s-design/sui";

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
              children: t("只有箭头按钮响应点击。", "Only the chevron button toggles this panel."),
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
};
