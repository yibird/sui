import { createSignal } from "solid-js";
import { Anchor, Flex, message, Segmented, Space, Tag, Typography } from "@sui";
import { t } from "../../state";
import type { ComponentDoc } from "../types";

function SectionBlock(props: { id: string; title: string; color: string; height?: number }) {
  return (
    <div
      id={props.id}
      style={{
        height: `${props.height ?? 140}px`,
        padding: "16px",
        "margin-bottom": "12px",
        background: props.color,
        "border-radius": "8px",
        border: "1px solid var(--s-color-border-secondary)",
      }}
    >
      <Typography.Text strong>{props.title}</Typography.Text>
      <div
        style={{
          "margin-top": "6px",
          "font-size": "12px",
          color: "var(--s-color-text-secondary)",
        }}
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
    zh: "用于跳转到页面指定位置并实时高亮当前可视区域的导航组件，支持纵向、横向与嵌套层级。",
    en: "Navigation links that jump to page sections and highlight the active scroll position in vertical, horizontal, or nested layouts.",
  },
  whenToUse: {
    zh: [
      "需要在长文档或详情页中快速定位多个章节并显示阅读进度时。",
      "需要在局部滚动容器内或页面顶部展示横向章节导航栏时。",
      "需要展示多级嵌套标题目录（如 API 文档大纲）时。",
    ],
    en: [
      "When long documents or detail views need quick jumps across sections with scroll-spy feedback.",
      "When a local scroll container or sticky top bar needs horizontal section navigation.",
      "When displaying multi-level nested tables of contents for guides or API references.",
    ],
  },
  howToUse: {
    description: {
      zh: "推荐通过 items 配置锚点链接；也可使用 Anchor.Link 声明式组合。",
      en: "Pass link definitions via items (recommended) or compose declaratively with Anchor.Link.",
    },
    code: `import { Anchor } from "sui";

export function App() {
  return (
    <Anchor
      items={[
        { key: "part-1", href: "#part-1", title: "Overview" },
        { key: "part-2", href: "#part-2", title: "Usage" },
        { key: "part-3", href: "#part-3", title: "API Reference" },
      ]}
    />
  );
}`,
  },
  demos: [
    {
      id: "basic-container",
      title: { zh: "基础用法（指定滚动容器）", en: "Basic Scroll Container" },
      description: {
        zh: "通过 getContainer 绑定局部滚动容器，滚动右侧内容区即可实时驱动左侧指示条移动。",
        en: "Bind a local scrollable element via getContainer so scrolling drives the active ink indicator.",
      },
      code: `import { Anchor, Flex } from "sui";

export function BasicAnchorDemo() {
  let containerRef: HTMLDivElement | undefined;

  return (
    <Flex gap="large" align="flex-start">
      <div style={{ width: "140px", "flex-shrink": 0 }}>
        <Anchor
          getContainer={() => containerRef ?? window}
          items={[
            { key: "overview", href: "#anchor-basic-overview", title: "Overview" },
            { key: "tokens", href: "#anchor-basic-tokens", title: "Design Tokens" },
            { key: "usage", href: "#anchor-basic-usage", title: "Usage Guide" },
            { key: "faq", href: "#anchor-basic-faq", title: "FAQ" },
          ]}
        />
      </div>
      <div
        ref={(el) => {
          containerRef = el;
        }}
        style={{ flex: 1, height: "220px", overflow: "auto", "padding-right": "8px" }}
      >
        <div id="anchor-basic-overview" style={{ height: "140px", padding: "16px" }}>Overview</div>
        <div id="anchor-basic-tokens" style={{ height: "140px", padding: "16px" }}>Design Tokens</div>
        <div id="anchor-basic-usage" style={{ height: "140px", padding: "16px" }}>Usage Guide</div>
        <div id="anchor-basic-faq" style={{ height: "140px", padding: "16px" }}>FAQ</div>
      </div>
    </Flex>
  );
}`,
      render: () => {
        const [scrollEl, setScrollEl] = createSignal<HTMLDivElement | null>(null);
        return (
          <Flex gap="large" align="flex-start">
            <div style={{ width: "140px", "flex-shrink": 0 }}>
              <Anchor
                getContainer={() => scrollEl() ?? window}
                items={[
                  {
                    key: "overview",
                    href: "#anchor-basic-overview",
                    title: t("组件概述", "Overview"),
                  },
                  {
                    key: "tokens",
                    href: "#anchor-basic-tokens",
                    title: t("设计令牌", "Design Tokens"),
                  },
                  {
                    key: "usage",
                    href: "#anchor-basic-usage",
                    title: t("使用指南", "Usage Guide"),
                  },
                  { key: "faq", href: "#anchor-basic-faq", title: t("常见问题", "FAQ") },
                ]}
              />
            </div>
            <div
              ref={setScrollEl}
              style={{
                flex: 1,
                height: "220px",
                overflow: "auto",
                "padding-right": "8px",
                position: "relative",
              }}
            >
              <SectionBlock
                id="anchor-basic-overview"
                title={t("组件概述", "Overview")}
                color="var(--s-color-fill-quaternary)"
              />
              <SectionBlock
                id="anchor-basic-tokens"
                title={t("设计令牌", "Design Tokens")}
                color="var(--s-primary-bg)"
              />
              <SectionBlock
                id="anchor-basic-usage"
                title={t("使用指南", "Usage Guide")}
                color="var(--s-success-bg)"
              />
              <SectionBlock
                id="anchor-basic-faq"
                title={t("常见问题", "FAQ")}
                color="var(--s-warning-bg)"
              />
            </div>
          </Flex>
        );
      },
    },
    {
      id: "static",
      title: { zh: "静态位置", en: "Static Position" },
      description: {
        zh: "设置 affix={false} 后取消粘性定位（position: sticky），适合嵌入普通文档流或侧栏卡片。",
        en: "Set affix={false} to disable sticky positioning when placing Anchor inside regular flow.",
      },
      code: `import { Anchor } from "sui";

export function StaticAnchorDemo() {
  return (
    <Anchor
      affix={false}
      items={[
        { key: "s1", href: "#static-intro", title: "Introduction" },
        { key: "s2", href: "#static-install", title: "Installation" },
        { key: "s3", href: "#static-theme", title: "Theming" },
      ]}
    />
  );
}`,
      render: () => (
        <div
          style={{
            padding: "16px",
            background: "var(--s-color-fill-quaternary)",
            "border-radius": "8px",
            "max-width": "240px",
          }}
        >
          <Anchor
            affix={false}
            items={[
              { key: "s1", href: "#anchor-basic-overview", title: t("简介", "Introduction") },
              { key: "s2", href: "#anchor-basic-tokens", title: t("安装", "Installation") },
              { key: "s3", href: "#anchor-basic-usage", title: t("主题定制", "Theming") },
            ]}
          />
        </div>
      ),
    },
    {
      id: "horizontal",
      title: { zh: "横向锚点", en: "Horizontal Direction" },
      description: {
        zh: '设置 direction="horizontal" 后切换为水平标签式锚点，底栏指示条平滑跟随当前章节。',
        en: 'Use direction="horizontal" for tab-like horizontal navigation with an animated bottom ink bar.',
      },
      code: `import { Anchor, Flex } from "sui";

export function HorizontalAnchorDemo() {
  let boxRef: HTMLDivElement | undefined;

  return (
    <Flex vertical gap="small">
      <Anchor
        direction="horizontal"
        affix={false}
        getContainer={() => boxRef ?? window}
        items={[
          { key: "h1", href: "#anchor-horiz-1", title: "Summary" },
          { key: "h2", href: "#anchor-horiz-2", title: "Metrics" },
          { key: "h3", href: "#anchor-horiz-3", title: "Logs" },
        ]}
      />
      <div
        ref={(el) => {
          boxRef = el;
        }}
        style={{ height: "160px", overflow: "auto" }}
      >
        <div id="anchor-horiz-1" style={{ height: "130px", padding: "12px" }}>Summary</div>
        <div id="anchor-horiz-2" style={{ height: "130px", padding: "12px" }}>Metrics</div>
        <div id="anchor-horiz-3" style={{ height: "130px", padding: "12px" }}>Logs</div>
      </div>
    </Flex>
  );
}`,
      render: () => {
        const [boxEl, setBoxEl] = createSignal<HTMLDivElement | null>(null);
        return (
          <Flex vertical gap="small">
            <Anchor
              direction="horizontal"
              affix={false}
              getContainer={() => boxEl() ?? window}
              items={[
                { key: "h1", href: "#anchor-horiz-1", title: t("概览", "Summary") },
                { key: "h2", href: "#anchor-horiz-2", title: t("指标监控", "Metrics") },
                { key: "h3", href: "#anchor-horiz-3", title: t("运行日志", "Logs") },
              ]}
            />
            <div
              ref={setBoxEl}
              style={{ height: "160px", overflow: "auto", "padding-right": "6px" }}
            >
              <SectionBlock
                id="anchor-horiz-1"
                title={t("概览", "Summary")}
                color="var(--s-color-fill-quaternary)"
                height={120}
              />
              <SectionBlock
                id="anchor-horiz-2"
                title={t("指标监控", "Metrics")}
                color="var(--s-primary-bg)"
                height={120}
              />
              <SectionBlock
                id="anchor-horiz-3"
                title={t("运行日志", "Logs")}
                color="var(--s-success-bg)"
                height={120}
              />
            </div>
          </Flex>
        );
      },
    },
    {
      id: "offset-bounds",
      title: { zh: "自定义偏移与边界", en: "Custom targetOffset & bounds" },
      description: {
        zh: "通过 targetOffset 控制点击滚动后预留的顶部偏移量，通过 bounds 调整触发高亮的阈值距离。",
        en: "Adjust scroll landing offset via targetOffset and active highlight threshold via bounds.",
      },
      code: `import { createSignal } from "solid-js";
import { Anchor, Flex, Segmented } from "sui";

export function OffsetAnchorDemo() {
  const [offset, setOffset] = createSignal(0);
  let containerRef: HTMLDivElement | undefined;

  return (
    <Flex vertical gap="small">
      <Segmented
        options={[
          { label: "offset 0px", value: 0 },
          { label: "offset 40px", value: 40 },
          { label: "offset 80px", value: 80 },
        ]}
        value={offset()}
        onChange={(v) => setOffset(Number(v))}
      />
      <Flex gap="large" align="flex-start">
        <Anchor
          affix={false}
          targetOffset={offset()}
          bounds={16}
          getContainer={() => containerRef ?? window}
          items={[
            { key: "o1", href: "#anchor-offset-1", title: "Chapter 1" },
            { key: "o2", href: "#anchor-offset-2", title: "Chapter 2" },
            { key: "o3", href: "#anchor-offset-3", title: "Chapter 3" },
          ]}
        />
        <div
          ref={(el) => {
            containerRef = el;
          }}
          style={{ flex: 1, height: "180px", overflow: "auto" }}
        >
          <div id="anchor-offset-1" style={{ height: "120px", padding: "12px" }}>Chapter 1</div>
          <div id="anchor-offset-2" style={{ height: "120px", padding: "12px" }}>Chapter 2</div>
          <div id="anchor-offset-3" style={{ height: "120px", padding: "12px" }}>Chapter 3</div>
        </div>
      </Flex>
    </Flex>
  );
}`,
      render: () => {
        const [offset, setOffset] = createSignal(0);
        const [scrollEl, setScrollEl] = createSignal<HTMLDivElement | null>(null);
        return (
          <Flex vertical gap="small">
            <Segmented
              options={[
                { label: "targetOffset: 0px", value: 0 },
                { label: "targetOffset: 36px", value: 36 },
                { label: "targetOffset: 72px", value: 72 },
              ]}
              value={offset()}
              onChange={(v) => setOffset(Number(v))}
            />
            <Flex gap="large" align="flex-start">
              <div style={{ width: "132px", "flex-shrink": 0 }}>
                <Anchor
                  affix={false}
                  targetOffset={offset()}
                  bounds={16}
                  getContainer={() => scrollEl() ?? window}
                  items={[
                    { key: "o1", href: "#anchor-offset-1", title: t("第一章", "Chapter 1") },
                    { key: "o2", href: "#anchor-offset-2", title: t("第二章", "Chapter 2") },
                    { key: "o3", href: "#anchor-offset-3", title: t("第三章", "Chapter 3") },
                  ]}
                />
              </div>
              <div
                ref={setScrollEl}
                style={{ flex: 1, height: "180px", overflow: "auto", "padding-right": "6px" }}
              >
                <SectionBlock
                  id="anchor-offset-1"
                  title={t("第一章", "Chapter 1")}
                  color="var(--s-color-fill-quaternary)"
                  height={120}
                />
                <SectionBlock
                  id="anchor-offset-2"
                  title={t("第二章", "Chapter 2")}
                  color="var(--s-primary-bg)"
                  height={120}
                />
                <SectionBlock
                  id="anchor-offset-3"
                  title={t("第三章", "Chapter 3")}
                  color="var(--s-warning-bg)"
                  height={120}
                />
              </div>
            </Flex>
          </Flex>
        );
      },
    },
    {
      id: "events",
      title: { zh: "监听点击与切换", en: "onClick & onChange Tracking" },
      description: {
        zh: "结合 onClick 与 onChange 记录点击历史与当前激活的锚点链接。",
        en: "Track clicked links and active scroll targets using onClick and onChange callbacks.",
      },
      code: `import { createSignal } from "solid-js";
import { Anchor, Flex, message, Tag } from "sui";

export function AnchorEventsDemo() {
  const [active, setActive] = createSignal("#anchor-ev-a");

  return (
    <Flex vertical gap="small">
      <div>
        Active link: <Tag color="blue">{active()}</Tag>
      </div>
      <Anchor
        affix={false}
        onChange={(link) => setActive(link)}
        onClick={(e, link) => {
          e.preventDefault();
          message.info("Clicked " + link.href);
        }}
        items={[
          { key: "a", href: "#anchor-ev-a", title: "Architecture" },
          { key: "b", href: "#anchor-ev-b", title: "Performance" },
          { key: "c", href: "#anchor-ev-c", title: "Security" },
        ]}
      />
    </Flex>
  );
}`,
      render: () => {
        const [active, setActive] = createSignal("#anchor-ev-a");
        const [lastClick, setLastClick] = createSignal(t("尚未点击", "None yet"));
        return (
          <Flex vertical gap="small">
            <Space wrap>
              <span>{t("当前激活：", "Active:")}</span>
              <Tag color="blue">{active()}</Tag>
              <span>{t("最近点击：", "Last clicked:")}</span>
              <Tag>{lastClick()}</Tag>
            </Space>
            <Anchor
              affix={false}
              onChange={(link) => setActive(link)}
              onClick={(e, link) => {
                e.preventDefault();
                setLastClick(link.href);
                message.info(`${t("点击锚点：", "Clicked ")}${link.href}`);
              }}
              items={[
                { key: "a", href: "#anchor-ev-a", title: t("架构设计", "Architecture") },
                { key: "b", href: "#anchor-ev-b", title: t("性能优化", "Performance") },
                { key: "c", href: "#anchor-ev-c", title: t("安全策略", "Security") },
              ]}
            />
          </Flex>
        );
      },
    },
    {
      id: "nested-links",
      title: { zh: "嵌套锚点", en: "Nested Links" },
      description: {
        zh: "在 items 中通过 children 嵌套子章节链接；横向模式自动隐藏子节点仅展示顶级目录。",
        en: "Nest sub-section links through children inside items; horizontal mode displays top-level links only.",
      },
      code: `import { Anchor } from "sui";

export function NestedAnchorDemo() {
  return (
    <Anchor
      affix={false}
      items={[
        {
          key: "guide",
          href: "#nested-guide",
          title: "Guide",
          children: [
            { key: "install", href: "#nested-install", title: "Installation" },
            { key: "quick", href: "#nested-quick", title: "Quick Start" },
          ],
        },
        {
          key: "api",
          href: "#nested-api",
          title: "API",
          children: [
            { key: "props", href: "#nested-props", title: "Props" },
            { key: "slots", href: "#nested-slots", title: "Semantic Slots" },
          ],
        },
      ]}
    />
  );
}`,
      render: () => {
        const [scrollEl, setScrollEl] = createSignal<HTMLDivElement | null>(null);
        return (
          <Flex gap="large" align="flex-start">
            <div style={{ width: "160px", "flex-shrink": 0 }}>
              <Anchor
                affix={false}
                getContainer={() => scrollEl() ?? window}
                items={[
                  {
                    key: "guide",
                    href: "#nested-guide",
                    title: t("使用指南", "Guide"),
                    children: [
                      { key: "install", href: "#nested-install", title: t("安装", "Installation") },
                      { key: "quick", href: "#nested-quick", title: t("快速上手", "Quick Start") },
                    ],
                  },
                  {
                    key: "api",
                    href: "#nested-api",
                    title: "API",
                    children: [
                      { key: "props", href: "#nested-props", title: t("属性说明", "Props") },
                      {
                        key: "slots",
                        href: "#nested-slots",
                        title: t("语义化插槽", "Semantic Slots"),
                      },
                    ],
                  },
                ]}
              />
            </div>
            <div
              ref={setScrollEl}
              style={{ flex: 1, height: "220px", overflow: "auto", "padding-right": "6px" }}
            >
              <SectionBlock
                id="nested-guide"
                title={t("使用指南", "Guide")}
                color="var(--s-color-fill-quaternary)"
                height={90}
              />
              <SectionBlock
                id="nested-install"
                title={t("安装", "Installation")}
                color="var(--s-primary-bg)"
                height={90}
              />
              <SectionBlock
                id="nested-quick"
                title={t("快速上手", "Quick Start")}
                color="var(--s-primary-bg)"
                height={90}
              />
              <SectionBlock id="nested-api" title="API" color="var(--s-success-bg)" height={90} />
              <SectionBlock
                id="nested-props"
                title={t("属性说明", "Props")}
                color="var(--s-warning-bg)"
                height={90}
              />
              <SectionBlock
                id="nested-slots"
                title={t("语义化插槽", "Semantic Slots")}
                color="var(--s-warning-bg)"
                height={90}
              />
            </div>
          </Flex>
        );
      },
    },
  ],
  props: [
    {
      name: "items",
      description: {
        zh: "数据化配置选项内容，支持通过 children 嵌套",
        en: "Anchor link items array; supports nested children",
      },
      type: "AnchorLinkItemProps[]",
    },
    {
      name: "direction",
      description: { zh: "设置锚点方向", en: "Orientation of anchor navigation" },
      type: '"vertical" | "horizontal"',
      default: '"vertical"',
    },
    {
      name: "affix",
      description: {
        zh: "是否开启粘性固定（sticky）定位",
        en: "Whether to enable sticky positioning",
      },
      type: "boolean",
      default: "true",
    },
    {
      name: "bounds",
      description: {
        zh: "锚点区域边界阈值（px）",
        en: "Bounding distance of anchor area (px)",
      },
      type: "number",
      default: "5",
    },
    {
      name: "offsetTop",
      description: {
        zh: "距离窗口顶部触发固定及默认滚动偏移的像素值",
        en: "Top sticky offset and fallback scroll target offset (px)",
      },
      type: "number",
    },
    {
      name: "targetOffset",
      description: {
        zh: "点击跳转后目标距离容器顶部的偏移量（优先于 offsetTop）",
        en: "Scroll landing offset from container top (overrides offsetTop)",
      },
      type: "number",
    },
    {
      name: "showInkInFixed",
      description: {
        zh: "类型定义保留字段（当前源码指示条始终展示）",
        en: "Declared prop (the ink indicator is always rendered in current implementation)",
      },
      type: "boolean",
    },
    {
      name: "getContainer",
      description: {
        zh: "指定滚动容器，默认为 window",
        en: "Returns the scrolling container element or window",
      },
      type: "() => HTMLElement | Window",
      default: "() => window",
    },
    {
      name: "getCurrentAnchor",
      description: {
        zh: "自定义高亮的锚点链接",
        en: "Customize the highlighted anchor link",
      },
      type: "(activeLink: string) => string",
    },
    {
      name: "replace",
      description: {
        zh: "点击锚点时使用 history.replaceState 替换 URL hash",
        en: "Use history.replaceState when updating URL hash on click",
      },
      type: "boolean",
      default: "false",
    },
    {
      name: "onChange",
      description: {
        zh: "监听高亮锚点变化",
        en: "Callback invoked when active anchor link changes",
      },
      type: "(currentActiveLink: string) => void",
    },
    {
      name: "onClick",
      description: {
        zh: "点击锚点链接时的回调",
        en: "Callback invoked when clicking an anchor link",
      },
      type: "(e: MouseEvent, link: { title: JSX.Element; href: string }) => void",
    },
    {
      name: "class",
      description: { zh: "根节点类名", en: "Root element class name" },
      type: "string",
    },
    {
      name: "style",
      description: { zh: "根节点行内样式", en: "Root element inline style" },
      type: "JSX.CSSProperties | string",
    },
    {
      name: "classes",
      description: { zh: "语义化插槽类名映射", en: "Semantic slot class name map" },
      type: "SemanticClassNames<AnchorSlots>",
    },
    {
      name: "styles",
      description: { zh: "语义化插槽样式映射", en: "Semantic slot inline style map" },
      type: "SemanticStyles<AnchorSlots>",
    },
  ],
  extraTables: [
    {
      id: "anchor-link-item-props",
      title: { zh: "AnchorLinkItemProps", en: "AnchorLinkItemProps" },
      description: {
        zh: "items 数组中每个锚点项的配置结构；使用声明式 Anchor.Link 时可传入 href、title、target 与 children。",
        en: "Item schema for the items array; declarative Anchor.Link accepts href, title, target, and children.",
      },
      props: [
        {
          name: "key",
          description: { zh: "唯一标识键", en: "Unique key" },
          type: "string | number",
        },
        {
          name: "href",
          description: {
            zh: "锚点目标地址（如 #section-id）",
            en: "Target fragment identifier (e.g. #section-id)",
          },
          type: "string",
        },
        {
          name: "title",
          description: { zh: "锚点标题内容", en: "Anchor link label" },
          type: "JSX.Element",
        },
        {
          name: "target",
          description: { zh: "链接打开目标（同 <a> target）", en: "Anchor target attribute" },
          type: "string",
        },
        {
          name: "children",
          description: {
            zh: "嵌套子锚点项（仅 vertical 模式渲染）",
            en: "Nested child anchor items (vertical mode only)",
          },
          type: "AnchorLinkItemProps[]",
        },
      ],
    },
  ],
  semanticSlots: [
    {
      slot: "root",
      description: { zh: "最外层 <nav> 容器元素", en: "Outer <nav> wrapper element" },
    },
    {
      slot: "link",
      description: {
        zh: "每个锚点项容器（通过 items 渲染时应用）",
        en: "Each link item wrapper (applied when rendering via items)",
      },
    },
    {
      slot: "title",
      description: {
        zh: "每个锚点 <a> 标题元素（通过 items 渲染时应用）",
        en: "Each <a> link title element (applied when rendering via items)",
      },
    },
    {
      slot: "indicator",
      description: { zh: "高亮滑块指示条", en: "Active ink indicator bar" },
    },
  ],
  designTokens: [
    {
      name: "--s-primary",
      description: {
        zh: "指示条及当前激活链接文字颜色",
        en: "Ink bar and active link text color",
      },
      type: "color",
      default: "#1677ff",
    },
    {
      name: "--s-primary-hover",
      description: { zh: "锚点标题悬停颜色", en: "Link title hover color" },
      type: "color",
      default: "#4096ff",
    },
    {
      name: "--s-color-split",
      description: {
        zh: "纵向轨道线及横向底部分割线颜色",
        en: "Vertical rail and horizontal bottom rule color",
      },
      type: "color",
      default: "rgba(5, 5, 5, 0.06)",
    },
    {
      name: "--s-color-bg-container",
      description: { zh: "粘性固定态背景色", en: "Background color when affixed" },
      type: "color",
      default: "#ffffff",
    },
    {
      name: "--s-z-sticky",
      description: { zh: "粘性固定层级", en: "Sticky wrapper z-index" },
      type: "number",
      default: "1020",
    },
  ],
  faq: [
    {
      question: {
        zh: "为什么使用 Anchor.Link 时 classes.link 和 classes.title 不生效？",
        en: "Why are classes.link and classes.title ignored when using Anchor.Link?",
      },
      answer: {
        zh: "当前实现仅在通过 items 数组渲染链接时注入语义化插槽类名与样式；如需精准样式定制，推荐使用 items 属性。",
        en: "Semantic slot classes and styles for link and title are only wired in the items renderer. Prefer the items prop when using semantic slots.",
      },
    },
  ],
};
