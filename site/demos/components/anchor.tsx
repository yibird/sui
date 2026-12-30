import { createSignal } from "solid-js";
import { Anchor, Flex, message, Space, Tag, Typography } from "@s-design/sui";
import { t } from "../../state";
import type { ComponentDoc } from "../types";

function SectionBlock(props: { id: string; title: string; color: string; height?: number }) {
  return (
    <div
      id={props.id}
      style={{
        height: `${props.height ?? 130}px`,
        padding: "14px",
        "margin-bottom": "10px",
        background: props.color,
        "border-radius": "8px",
        border: "1px solid var(--s-color-border-secondary)",
      }}
    >
      <Typography.Text strong>{props.title}</Typography.Text>
      <div
        style={{ "margin-top": "4px", "font-size": "12px", color: "var(--s-color-text-secondary)" }}
      >
        #{props.id}
      </div>
    </div>
  );
}

export const anchorDoc: ComponentDoc = {
  name: "Anchor",
  slug: "anchor",
  category: "navigation",
  importName: "Anchor",
  subComponents: ["Anchor.Link"],
  title: { zh: "锚点", en: "Anchor" },
  description: {
    zh: "用于跳转到页面指定位置。",
    en: "Hyperlinks to scroll on one page.",
  },
  whenToUse: {
    zh: ["需要展现当前页面上可供跳转的锚点链接，以及快速在锚点之间跳转。"],
    en: ["For displaying anchor hyperlinks on page and jumping between them."],
  },
  howToUse: {
    description: {
      zh: "推荐使用 items 配置锚点数据（支持 children 嵌套）；也支持 Anchor.Link 声明式子组件。",
      en: "Use items for structured anchor links (supports nested children), or compose Anchor.Link children.",
    },
    code: `import { Anchor } from "@s-design/sui";

export function App() {
  return (
    <Anchor
      items={[
        { key: "part-1", href: "#part-1", title: "Part 1" },
        { key: "part-2", href: "#part-2", title: "Part 2" },
        { key: "part-3", href: "#part-3", title: "Part 3" },
      ]}
    />
  );
}`,
  },
  demos: [
    {
      id: "basic",
      title: { zh: "基本", en: "Basic" },
      description: {
        zh: "最简单的用法，配合 getContainer 监听局部滚动容器。",
        en: "The simplest usage listening to a scrollable container.",
      },
      code: `import { createSignal } from "solid-js";
import { Anchor, Flex } from "@s-design/sui";

export function Demo() {
  const [box, setBox] = createSignal<HTMLDivElement | null>(null);
  return (
    <Flex gap="large" align="start">
      <div ref={setBox} style={{ flex: 1, height: "200px", overflow: "auto" }}>
        <div id="anchor-basic-1" style={{ height: "140px" }}>Part 1</div>
        <div id="anchor-basic-2" style={{ height: "140px" }}>Part 2</div>
        <div id="anchor-basic-3" style={{ height: "140px" }}>Part 3</div>
      </div>
      <div style={{ width: "140px" }}>
        <Anchor
          affix={false}
          showInkInFixed
          getContainer={() => box() ?? window}
          items={[
            { key: "1", href: "#anchor-basic-1", title: "Part 1" },
            { key: "2", href: "#anchor-basic-2", title: "Part 2" },
            { key: "3", href: "#anchor-basic-3", title: "Part 3" },
          ]}
        />
      </div>
    </Flex>
  );
}`,
      render: () => {
        const [box, setBox] = createSignal<HTMLDivElement | null>(null);
        return (
          <Flex gap="large" align="start">
            <div
              ref={setBox}
              style={{
                flex: 1,
                height: "200px",
                overflow: "auto",
                padding: "8px",
                border: "1px solid var(--s-color-border-secondary)",
                "border-radius": "8px",
              }}
            >
              <SectionBlock id="anchor-basic-1" title="Part 1" color="rgba(22, 119, 255, 0.08)" />
              <SectionBlock id="anchor-basic-2" title="Part 2" color="rgba(82, 196, 26, 0.08)" />
              <SectionBlock id="anchor-basic-3" title="Part 3" color="rgba(250, 173, 20, 0.08)" />
            </div>
            <div style={{ width: "150px", "flex-shrink": 0 }}>
              <Anchor
                affix={false}
                showInkInFixed
                getContainer={() => box() ?? window}
                items={[
                  { key: "1", href: "#anchor-basic-1", title: "Part 1" },
                  { key: "2", href: "#anchor-basic-2", title: "Part 2" },
                  { key: "3", href: "#anchor-basic-3", title: "Part 3" },
                ]}
              />
            </div>
          </Flex>
        );
      },
    },
    {
      id: "horizontal",
      title: { zh: "横向 Anchor", en: "Horizontal Anchor" },
      description: {
        zh: "横向排列的锚点导航，指示条平滑横向滑动。",
        en: "Horizontal anchor navigation with sliding underline indicator.",
      },
      code: `import { Anchor } from "@s-design/sui";

export function Demo() {
  return (
    <Anchor
      direction="horizontal"
      items={[
        { key: "h1", href: "#anchor-h-1", title: "Part 1" },
        { key: "h2", href: "#anchor-h-2", title: "Part 2" },
        { key: "h3", href: "#anchor-h-3", title: "Part 3" },
      ]}
    />
  );
}`,
      render: () => {
        const [box, setBox] = createSignal<HTMLDivElement | null>(null);
        return (
          <Flex vertical gap="small">
            <Anchor
              direction="horizontal"
              affix={false}
              getContainer={() => box() ?? window}
              items={[
                { key: "h1", href: "#anchor-h-1", title: "Part 1" },
                { key: "h2", href: "#anchor-h-2", title: "Part 2" },
                { key: "h3", href: "#anchor-h-3", title: "Part 3" },
              ]}
            />
            <div
              ref={setBox}
              style={{
                height: "150px",
                overflow: "auto",
                padding: "8px",
                border: "1px solid var(--s-color-border-secondary)",
                "border-radius": "8px",
              }}
            >
              <SectionBlock
                id="anchor-h-1"
                title="Part 1"
                color="rgba(22, 119, 255, 0.08)"
                height={110}
              />
              <SectionBlock
                id="anchor-h-2"
                title="Part 2"
                color="rgba(82, 196, 26, 0.08)"
                height={110}
              />
              <SectionBlock
                id="anchor-h-3"
                title="Part 3"
                color="rgba(250, 173, 20, 0.08)"
                height={110}
              />
            </div>
          </Flex>
        );
      },
    },
    {
      id: "static",
      title: { zh: "静态位置", en: "Static Anchor" },
      description: {
        zh: "不浮动，状态不随页面滚动变化。",
        en: "Do not change state when page is scrolling.",
      },
      code: `import { Anchor } from "@s-design/sui";

export function Demo() {
  return (
    <Anchor
      affix={false}
      items={[
        { key: "s1", href: "#static-1", title: "Basic demo" },
        { key: "s2", href: "#static-2", title: "Static demo" },
        {
          key: "s3",
          href: "#static-3",
          title: "API",
          children: [
            { key: "s4", href: "#static-4", title: "Anchor Props" },
            { key: "s5", href: "#static-5", title: "Link Props" },
          ],
        },
      ]}
    />
  );
}`,
      render: () => (
        <Anchor
          affix={false}
          showInkInFixed
          items={[
            { key: "s1", href: "#static-1", title: "Basic demo" },
            { key: "s2", href: "#static-2", title: "Static demo" },
            {
              key: "s3",
              href: "#static-3",
              title: "API",
              children: [
                { key: "s4", href: "#static-4", title: "Anchor Props" },
                { key: "s5", href: "#static-5", title: "Link Props" },
              ],
            },
          ]}
        />
      ),
    },
    {
      id: "onClick",
      title: { zh: "自定义 onClick 事件", en: "Customize the onClick event" },
      description: {
        zh: "点击锚点不记录历史。",
        en: "Clicking on an anchor does not record history.",
      },
      code: `import { Anchor, message } from "@s-design/sui";

export function Demo() {
  return (
    <Anchor
      affix={false}
      onClick={(e, link) => {
        e.preventDefault();
        message.info(\`Clicked \${link.href}\`);
      }}
      items={[
        { key: "c1", href: "#click-1", title: "Basic demo" },
        { key: "c2", href: "#click-2", title: "Static demo" },
      ]}
    />
  );
}`,
      render: () => (
        <Anchor
          affix={false}
          onClick={(e, link) => {
            e.preventDefault();
            message.info(`${t("点击锚点：", "Clicked: ")}${link.href}`);
          }}
          items={[
            { key: "c1", href: "#click-1", title: "Basic demo" },
            { key: "c2", href: "#click-2", title: "Static demo" },
            {
              key: "c3",
              href: "#click-3",
              title: "API",
              children: [
                { key: "c4", href: "#click-4", title: "Anchor Props" },
                { key: "c5", href: "#click-5", title: "Link Props" },
              ],
            },
          ]}
        />
      ),
    },
    {
      id: "customizeHighlight",
      title: { zh: "自定义锚点高亮", en: "Customize the anchor highlight" },
      description: {
        zh: "通过 getCurrentAnchor 强制指定高亮链接。",
        en: "Force highlight target using getCurrentAnchor.",
      },
      code: `import { Anchor } from "@s-design/sui";

export function Demo() {
  return (
    <Anchor
      affix={false}
      getCurrentAnchor={() => "#components-anchor-demo-static"}
      items={[
        { key: "1", href: "#components-anchor-demo-basic", title: "Basic demo" },
        { key: "2", href: "#components-anchor-demo-static", title: "Static demo" },
        { key: "3", href: "#api", title: "API" },
      ]}
    />
  );
}`,
      render: () => (
        <Anchor
          affix={false}
          showInkInFixed
          getCurrentAnchor={() => "#components-anchor-demo-static"}
          items={[
            { key: "1", href: "#components-anchor-demo-basic", title: "Basic demo" },
            { key: "2", href: "#components-anchor-demo-static", title: "Static demo" },
            { key: "3", href: "#api", title: "API" },
          ]}
        />
      ),
    },
    {
      id: "targetOffset",
      title: { zh: "设置锚点滚动偏移量", en: "Set Anchor scroll offset" },
      description: {
        zh: "通过 targetOffset 与 bounds 精确控制滚动触发位置。",
        en: "Control active scroll threshold with targetOffset and bounds.",
      },
      code: `import { Anchor } from "@s-design/sui";

export function Demo() {
  return (
    <Anchor
      targetOffset={40}
      bounds={10}
      items={[
        { key: "t1", href: "#anchor-off-1", title: "Section 1" },
        { key: "t2", href: "#anchor-off-2", title: "Section 2" },
      ]}
    />
  );
}`,
      render: () => {
        const [box, setBox] = createSignal<HTMLDivElement | null>(null);
        return (
          <Flex gap="large" align="start">
            <div
              ref={setBox}
              style={{
                flex: 1,
                height: "180px",
                overflow: "auto",
                padding: "8px",
                border: "1px solid var(--s-color-border-secondary)",
                "border-radius": "8px",
              }}
            >
              <SectionBlock id="anchor-off-1" title="Section 1" color="rgba(22, 119, 255, 0.08)" />
              <SectionBlock id="anchor-off-2" title="Section 2" color="rgba(114, 46, 209, 0.08)" />
              <SectionBlock id="anchor-off-3" title="Section 3" color="rgba(235, 47, 150, 0.08)" />
            </div>
            <div style={{ width: "140px", "flex-shrink": 0 }}>
              <Anchor
                affix={false}
                showInkInFixed
                getContainer={() => box() ?? window}
                targetOffset={40}
                bounds={10}
                items={[
                  { key: "t1", href: "#anchor-off-1", title: "Section 1" },
                  { key: "t2", href: "#anchor-off-2", title: "Section 2" },
                  { key: "t3", href: "#anchor-off-3", title: "Section 3" },
                ]}
              />
            </div>
          </Flex>
        );
      },
    },
    {
      id: "onChange",
      title: { zh: "监听锚点链接改变", en: "Listening for anchor link change" },
      description: {
        zh: "监听当前高亮锚点变化。",
        en: "Listen for active anchor changes via onChange.",
      },
      code: `import { createSignal } from "solid-js";
import { Anchor, Space, Tag } from "@s-design/sui";

export function Demo() {
  const [active, setActive] = createSignal("#chg-1");
  return (
    <Space align="start" size="large">
      <Anchor
        affix={false}
        onChange={(link) => setActive(link)}
        items={[
          { key: "1", href: "#chg-1", title: "Basic demo" },
          { key: "2", href: "#chg-2", title: "Static demo" },
          { key: "3", href: "#chg-3", title: "API" },
        ]}
      />
      <Tag color="blue">{active()}</Tag>
    </Space>
  );
}`,
      render: () => {
        const [active, setActive] = createSignal("#chg-1");
        return (
          <Space align="start" size="large">
            <Anchor
              affix={false}
              onChange={(link) => setActive(link)}
              items={[
                { key: "1", href: "#chg-1", title: "Basic demo" },
                { key: "2", href: "#chg-2", title: "Static demo" },
                { key: "3", href: "#chg-3", title: "API" },
              ]}
            />
            <Tag color="blue">{t(`当前：${active()}`, `Active: ${active()}`)}</Tag>
          </Space>
        );
      },
    },
    {
      id: "replace",
      title: { zh: "替换历史中的 href", en: "Replace href in history" },
      description: {
        zh: "设置 replace 后点击锚点会替换浏览器历史记录而非推入新记录。",
        en: "Replace browser history entry instead of pushing a new one.",
      },
      code: `import { Anchor } from "@s-design/sui";

export function Demo() {
  return (
    <Anchor
      affix={false}
      replace
      items={[
        { key: "r1", href: "#replace-1", title: "Part 1" },
        { key: "r2", href: "#replace-2", title: "Part 2" },
      ]}
    />
  );
}`,
      render: () => (
        <Anchor
          affix={false}
          replace
          items={[
            { key: "r1", href: "#replace-1", title: "Part 1" },
            { key: "r2", href: "#replace-2", title: "Part 2" },
            { key: "r3", href: "#replace-3", title: "Part 3" },
          ]}
        />
      ),
    },
    {
      id: "style-class",
      title: { zh: "自定义语义结构的样式和类", en: "Custom semantic dom styling" },
      description: {
        zh: "通过 classes / styles（对象或函数）定制 root、item、itemTitle、indicator 等语义节点。",
        en: "Customize root, item, itemTitle, and indicator using classes/styles.",
      },
      code: `import { Anchor } from "@s-design/sui";

export function Demo() {
  return (
    <Anchor
      affix={false}
      showInkInFixed
      styles={{
        root: { padding: "8px 12px", background: "var(--s-color-fill-quaternary)", "border-radius": "8px" },
        itemTitle: { "font-weight": "500" },
        indicator: { background: "var(--s-success)" },
      }}
      items={[
        { key: "sc1", href: "#sc-1", title: "Overview" },
        { key: "sc2", href: "#sc-2", title: "API" },
      ]}
    />
  );
}`,
      render: () => (
        <Anchor
          affix={false}
          showInkInFixed
          styles={({ props }) => ({
            root: {
              padding: "8px 12px",
              background:
                props.direction === "horizontal" ? "transparent" : "var(--s-color-fill-quaternary)",
              "border-radius": "8px",
            },
            itemTitle: { "font-weight": "500" },
            indicator: { background: "var(--s-success)" },
          })}
          items={[
            { key: "sc1", href: "#sc-1", title: "Overview" },
            { key: "sc2", href: "#sc-2", title: "Tokens" },
            { key: "sc3", href: "#sc-3", title: "API" },
          ]}
        />
      ),
    },
  ],
  props: [
    {
      name: "affix",
      description: { zh: "固定模式", en: "Fixed mode of Anchor" },
      type: "boolean | Omit<AffixProps, 'offsetTop' | 'target' | 'children'>",
      default: "true",
    },
    {
      name: "bounds",
      description: { zh: "锚点区域边界", en: "Bounding distance of anchor area" },
      type: "number",
      default: "5",
    },
    {
      name: "direction",
      description: { zh: "设置导航方向", en: "Set Anchor direction" },
      type: '"vertical" | "horizontal"',
      default: '"vertical"',
    },
    {
      name: "getContainer",
      description: { zh: "指定滚动的容器", en: "Scrolling container" },
      type: "() => HTMLElement | Window",
      default: "() => window",
    },
    {
      name: "getCurrentAnchor",
      description: { zh: "自定义高亮的锚点", en: "Customize the anchor highlight" },
      type: "(activeLink: string) => string",
    },
    {
      name: "items",
      description: { zh: "数据化配置选项内容", en: "Data-driven anchor items" },
      type: "AnchorLinkItemProps[]",
    },
    {
      name: "itemRender",
      description: { zh: "自定义锚点项内容渲染", en: "Custom renderer for anchor item content" },
      type: "(item: AnchorLinkItemProps) => JSX.Element",
    },
    {
      name: "offsetTop",
      description: { zh: "距离窗口顶部达到指定偏移量后触发", en: "Pixels to offset from top" },
      type: "number",
      default: "0",
    },
    {
      name: "replace",
      description: {
        zh: "替换浏览器历史记录中的 href",
        en: "Replace href in history instead of pushing",
      },
      type: "boolean",
      default: "false",
    },
    {
      name: "showInkInFixed",
      description: { zh: "affix={false} 时是否显示指示条", en: "Show ink when affix is false" },
      type: "boolean",
      default: "false",
    },
    {
      name: "targetOffset",
      description: { zh: "锚点滚动偏移量", en: "Anchor scroll offset" },
      type: "number",
    },
    {
      name: "classes",
      description: { zh: "语义化结构类名（对象或函数）", en: "Semantic class names" },
      type: "Resolvable<Record<AnchorSlots, string>>",
    },
    {
      name: "styles",
      description: { zh: "语义化结构样式（对象或函数）", en: "Semantic inline styles" },
      type: "Resolvable<Record<AnchorSlots, JSX.CSSProperties>>",
    },
    {
      name: "onChange",
      description: { zh: "监听锚点链接改变", en: "Callback on active link change" },
      type: "(currentActiveLink: string) => void",
    },
    {
      name: "onClick",
      description: { zh: "click 事件回调", en: "Callback on link click" },
      type: "(e: MouseEvent, link: { title: JSX.Element; href: string }) => void",
    },
  ],
  extraTables: [
    {
      id: "anchor-item",
      title: { zh: "AnchorItem", en: "AnchorItem" },
      props: [
        { name: "key", description: { zh: "唯一标志", en: "Unique key" }, type: "string | number" },
        { name: "href", description: { zh: "锚点链接", en: "Target anchor href" }, type: "string" },
        { name: "title", description: { zh: "文字内容", en: "Link content" }, type: "JSX.Element" },
        { name: "target", description: { zh: "打开方式", en: "Anchor target" }, type: "string" },
        {
          name: "replace",
          description: { zh: "替换浏览器历史记录中的 href", en: "Replace history entry" },
          type: "boolean",
          default: "false",
        },
        {
          name: "children",
          description: {
            zh: "嵌套的 AnchorItem（仅垂直方向）",
            en: "Nested items (vertical only)",
          },
          type: "AnchorLinkItemProps[]",
        },
      ],
    },
  ],
  semanticSlots: [
    { slot: "root", description: { zh: "外层 nav 容器", en: "Outer nav wrapper" } },
    { slot: "item", description: { zh: "单个锚点项容器", en: "Anchor item wrapper" } },
    {
      slot: "link",
      description: {
        zh: "单个锚点项容器（item 兼容别名）",
        en: "Anchor item wrapper (alias of item)",
      },
    },
    { slot: "itemTitle", description: { zh: "锚点标题链接", en: "Anchor link title" } },
    {
      slot: "title",
      description: {
        zh: "锚点标题链接（itemTitle 兼容别名）",
        en: "Anchor link title (alias of itemTitle)",
      },
    },
    { slot: "indicator", description: { zh: "高亮滑块指示条", en: "Active ink indicator" } },
  ],
  designTokens: [
    {
      name: "--s-primary",
      description: { zh: "高亮锚点文字与指示条颜色", en: "Active link and ink color" },
      type: "color",
      default: "#1677ff",
    },
    {
      name: "--s-color-split",
      description: { zh: "垂直轨道与横向底边分割线", en: "Track and divider color" },
      type: "color",
      default: "rgba(5, 5, 5, 0.06)",
    },
  ],
  faq: [
    {
      question: {
        zh: "横向方向支持 children 嵌套吗？",
        en: "Are nested children supported in horizontal direction?",
      },
      answer: {
        zh: "不支持，与 antdv-next 保持一致，嵌套子锚点仅在 vertical 模式下渲染。",
        en: "No. Matching antdv-next, nested items only render in vertical mode.",
      },
    },
  ],
};
