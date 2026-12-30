import { createSignal } from "solid-js";
import { Button, Card, Flex, Space, Spin } from "@s-design/sui";
import { SparklesIcon } from "@icons";
import { t } from "../../state";
import type { ComponentDoc } from "../types";

export const spinDoc: ComponentDoc = {
  name: "Spin",
  slug: "spin",
  category: "feedback",
  title: { zh: "加载中", en: "Spin" },
  description: {
    zh: "经典四点旋转脉冲加载指示器，支持三种尺寸、局部遮罩、防闪烁 delay、自定义图标、percent 进度环与全屏模式。",
    en: "Iconic 4-dot pulsing spinner with 3 sizes, overlay masking, delay debounce, custom indicators, percent rings, and fullscreen portal.",
  },
  whenToUse: {
    zh: [
      "页面局部处于等待异步数据或正在渲染过程时，通过加载动效提供清晰反馈。",
      "包裹卡片、表格等容器形成半透明模糊遮罩，或开启 fullscreen 覆盖整个视口。",
      "对响应极快的请求配合 delay 使用，避免短时间内出现闪烁。",
    ],
    en: [
      "When a region is waiting for asynchronous data or rendering to finish.",
      "Wrap cards or tables with a translucent blurred overlay, or cover the viewport with fullscreen.",
      "Combine with delay for fast requests to avoid distracting spinner flashes.",
    ],
  },
  demos: [
    {
      id: "basic",
      title: { zh: "基本用法", en: "Basic Usage" },
      description: {
        zh: "一个简单的 loading 状态。",
        en: "A simple loading status.",
      },
      code: `import { Spin } from "@s-design/sui";

export function SpinBasicDemo() {
  return <Spin />;
}`,
      render: () => <Spin />,
    },
    {
      id: "size",
      title: { zh: "基础与三种尺寸", en: "Basic & Sizes" },
      description: {
        zh: "严格对齐 Antd 5：small 14px / default 20px / large 32px。",
        en: "Matches Antd 5 dot sizes: small (14px), default (20px), and large (32px).",
      },
      code: `import { Space, Spin } from "@s-design/sui";

export function SpinSizesDemo() {
return (
  <Space size="large" align="center">
    <Spin size="small" />
    <Spin />
    <Spin size="large" />
  </Space>
);
}`,
      render: () => (
        <Space size="large" align="center">
          <Spin size="small" />
          <Spin />
          <Spin size="large" />
        </Space>
      ),
    },
    {
      id: "nested",
      title: { zh: "包裹容器与提示文案", en: "Nested Overlay & Tip" },
      description: {
        zh: "包裹任意内容形成半透明模糊加载遮罩与提示文案。",
        en: "Wrap content to apply a crisp translucent overlay and loading label.",
      },
      code: `import { createSignal } from "solid-js";
import { Button, Card, Flex, Spin } from "@s-design/sui";

export function SpinOverlayDemo() {
const [spinning, setSpinning] = createSignal(true);

return (
  <Flex vertical gap="middle">
    <Spin spinning={spinning()} tip="Loading data...">
      <Card size="small" title="Async Content Area">
        Toggle the button below to test the overlay transition.
      </Card>
    </Spin>
    <div>
      <Button size="small" onClick={() => setSpinning((v) => !v)}>
        {spinning() ? "Stop Spinning" : "Start Spinning"}
      </Button>
    </div>
  </Flex>
);
}`,
      render: () => {
        const [spinning, setSpinning] = createSignal(true);
        return (
          <Flex vertical gap="middle">
            <Spin spinning={spinning()} tip={t("正在加载数据...", "Loading data...")}>
              <Card size="small" title={t("受保护的数据区域", "Async Content Area")}>
                {t(
                  "切换下方开关体验局部加载遮罩过渡效果。",
                  "Toggle the button below to test the overlay transition."
                )}
              </Card>
            </Spin>
            <div>
              <Button size="small" onClick={() => setSpinning((v) => !v)}>
                {spinning() ? t("停止加载", "Stop Spinning") : t("开始加载", "Start Spinning")}
              </Button>
            </div>
          </Flex>
        );
      },
    },
    {
      id: "delay-and-debounce",
      title: { zh: "防闪烁延迟 (delay={500})", en: "Delay Debounce" },
      description: {
        zh: "如果请求在 500ms 内完成，则不会展示加载动画。",
        en: "Prevents spinner flash for fast operations completing under 500ms.",
      },
      code: `import { createSignal } from "solid-js";
import { Button, Card, Flex, Space, Spin } from "@s-design/sui";

export function SpinDelayDemo() {
const [loading, setLoading] = createSignal(false);

const runRequest = (durationMs: number) => {
  setLoading(true);
  window.setTimeout(() => setLoading(false), durationMs);
};

return (
  <Flex vertical gap="small">
    <Spin spinning={loading()} delay={500} tip="Shown after 500ms...">
      <Card size="small" title="Debounce Demo">
        {loading() ? "Processing..." : "Click to trigger delayed spin."}
      </Card>
    </Spin>
    <Space>
      <Button size="small" onClick={() => runRequest(300)}>
        Fast (300ms)
      </Button>
      <Button size="small" type="primary" onClick={() => runRequest(1800)}>
        Slow (1.8s)
      </Button>
    </Space>
  </Flex>
);
}`,
      render: () => {
        const [loading, setLoading] = createSignal(false);
        return (
          <Flex vertical gap="small">
            <Spin spinning={loading()} delay={500} tip={t("延迟后显示...", "Shown after 500ms...")}>
              <Card size="small" title={t("防闪烁示例", "Debounce Demo")}>
                {loading()
                  ? t("请求处理中（等待 500ms）...", "Processing...")
                  : t("点击下方按钮体验 delay。", "Click to trigger delayed spin.")}
              </Card>
            </Spin>
            <Space>
              <Button
                size="small"
                onClick={() => {
                  setLoading(true);
                  setTimeout(() => setLoading(false), 300);
                }}
              >
                {t("快请求 (300ms 不闪烁)", "Fast (300ms)")}
              </Button>
              <Button
                size="small"
                type="primary"
                onClick={() => {
                  setLoading(true);
                  setTimeout(() => setLoading(false), 1800);
                }}
              >
                {t("慢请求 (1.8s 显示)", "Slow (1.8s)")}
              </Button>
            </Space>
          </Flex>
        );
      },
    },
    {
      id: "tip",
      title: { zh: "自定义描述文案", en: "Customized Description" },
      description: {
        zh: "通过 description 自定义加载时的辅助文案。",
        en: "Use description to customize loading copy.",
      },
      code: `import { Flex, Spin } from "@s-design/sui";

export function SpinTipDemo() {
  return (
    <Flex gap="large" align="center">
      <Spin description="Loading" size="small" />
      <Spin description="Loading" />
      <Spin description="Loading" size="large" />
    </Flex>
  );
}`,
      render: () => (
        <Flex gap="large" align="center">
          <Spin description={t("加载中", "Loading")} size="small" />
          <Spin description={t("加载中", "Loading")} />
          <Spin description={t("加载中", "Loading")} size="large" />
        </Flex>
      ),
    },
    {
      id: "custom-indicator",
      title: { zh: "自定义指示符", en: "Custom Indicator" },
      description: {
        zh: "使用自定义指示符替换默认四点旋转动画。",
        en: "Replace the default 4-dot indicator with a custom element.",
      },
      code: `import { Spin } from "@s-design/sui";

export function SpinCustomIndicatorDemo() {
  return <Spin indicator={<span style={{ "font-size": "24px" }}>◌</span>} />;
}`,
      render: () => <Spin indicator={<SparklesIcon size={24} />} />,
    },
    {
      id: "percent",
      title: { zh: "进度环加载", en: "Percent Progress" },
      description: {
        zh: '传入数值或 "auto" 展示圆形加载进度。',
        en: 'Pass a number or "auto" to display a circular progress ring.',
      },
      code: `import { Flex, Spin } from "@s-design/sui";

export function SpinPercentDemo() {
  return (
    <Flex gap="large" align="center">
      <Spin percent={35} />
      <Spin percent={70} />
      <Spin percent="auto" />
    </Flex>
  );
}`,
      render: () => (
        <Flex gap="large" align="center">
          <Spin percent={35} />
          <Spin percent={70} />
          <Spin percent="auto" />
        </Flex>
      ),
    },
    {
      id: "percent-custom",
      title: { zh: "进度环与自定义指示器", en: "Percent Ring & Custom Indicator" },
      description: {
        zh: '支持固定 percent、percent="auto" 渐近进度环与自定义 indicator 节点。',
        en: "Fixed percent ring, asymptotic auto ring, or any custom indicator element.",
      },
      code: `import { createSignal } from "solid-js";
import { Button, Flex, Space, Spin } from "@s-design/sui";

function CustomSpinner() {
return (
  <svg
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="2"
    style={{ animation: "s-spin 1.4s linear infinite" }}
  >
    <path d="M12 3l1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2L12 3z" />
  </svg>
);
}

export function SpinPercentCustomDemo() {
const [pct, setPct] = createSignal(45);

return (
  <Flex gap="large" align="center" wrap>
    <Spin percent={pct()} />
    <Spin percent="auto" size="large" />
    <Spin indicator={<CustomSpinner />} />
    <Space>
      <Button size="small" onClick={() => setPct((p) => Math.max(0, p - 20))}>
        -20%
      </Button>
      <Button size="small" onClick={() => setPct((p) => Math.min(100, p + 20))}>
        +20%
      </Button>
    </Space>
  </Flex>
);
}`,
      render: () => {
        const [pct, setPct] = createSignal(45);
        return (
          <Flex gap="large" align="center" wrap>
            <Spin percent={pct()} />
            <Spin percent="auto" size="large" />
            <Spin
              indicator={
                <SparklesIcon size={24} style={{ animation: "s-spin 1.4s linear infinite" }} />
              }
            />
            <Space>
              <Button size="small" onClick={() => setPct((p) => Math.max(0, p - 20))}>
                -20%
              </Button>
              <Button size="small" onClick={() => setPct((p) => Math.min(100, p + 20))}>
                +20%
              </Button>
            </Space>
          </Flex>
        );
      },
    },
    {
      id: "fullscreen",
      title: { zh: "全屏遮罩模式", en: "Fullscreen" },
      description: {
        zh: "开启 fullscreen 后通过 Portal 覆盖整个视口（示例 2 秒自动关闭）。",
        en: "Covers the viewport via Portal; auto-closes after 2 seconds in this demo.",
      },
      code: `import { createSignal } from "solid-js";
import { Button, Spin } from "@s-design/sui";

export function SpinFullscreenDemo() {
const [open, setOpen] = createSignal(false);

const showFullscreen = () => {
  setOpen(true);
  window.setTimeout(() => setOpen(false), 2000);
};

return (
  <>
    <Button type="primary" onClick={showFullscreen}>
      Show Fullscreen (2s)
    </Button>
    <Spin fullscreen spinning={open()} tip="Preparing workspace..." />
  </>
);
}`,
      render: () => {
        const [open, setOpen] = createSignal(false);
        return (
          <>
            <Button
              type="primary"
              onClick={() => {
                setOpen(true);
                setTimeout(() => setOpen(false), 2000);
              }}
            >
              {t("展示全屏加载 (2s)", "Show Fullscreen (2s)")}
            </Button>
            <Spin
              fullscreen
              spinning={open()}
              tip={t("正在准备环境...", "Preparing workspace...")}
            />
          </>
        );
      },
    },
    {
      id: "style-class",
      title: { zh: "语义化样式定制", en: "Semantic Classes & Styles" },
      description: {
        zh: "通过 styles / classes 定制 wrapper、indicator、dot、tip 与 container 等插槽。",
        en: "Customize wrapper, indicator, dot, tip, and container slots via classes and styles.",
      },
      code: `import { Card, Spin } from "@s-design/sui";

export function SpinSemanticDemo() {
return (
  <Spin
    spinning
    tip="Syncing report..."
    styles={{
      root: { color: "var(--s-success)" },
      tip: { color: "var(--s-success)", "font-weight": 500 },
      container: { "border-radius": "var(--s-radius-lg)" },
    }}
  >
    <Card size="small" title="Quarterly Report">
      Styled with semantic slots for custom status color.
    </Card>
  </Spin>
);
}`,
      render: () => (
        <Spin
          spinning
          tip={t("正在同步报表...", "Syncing report...")}
          styles={{
            root: { color: "var(--s-success)" },
            tip: { color: "var(--s-success)", "font-weight": 500 },
            container: { "border-radius": "var(--s-radius-lg)" },
          }}
        >
          <Card size="small" title={t("季度报表", "Quarterly Report")}>
            {t(
              "通过语义化插槽自定义加载指示与提示文案颜色。",
              "Styled with semantic slots for custom status color."
            )}
          </Card>
        </Spin>
      ),
    },
  ],
  props: [
    {
      name: "spinning",
      description: { zh: "是否为加载中状态", en: "Whether Spin is actively spinning" },
      type: "boolean",
      default: "true",
    },
    {
      name: "size",
      description: {
        zh: "组件大小（14px / 20px / 32px）",
        en: "Spinner size (14px / 20px / 32px)",
      },
      type: "'small' | 'default' | 'large'",
      default: "'default'",
    },
    {
      name: "tip",
      description: { zh: "加载提示文案", en: "Descriptive loading label" },
      type: "JSX.Element",
    },
    {
      name: "delay",
      description: {
        zh: "延迟显示加载效果的毫秒数（防止闪烁）",
        en: "Delay in ms before displaying spinner",
      },
      type: "number",
      default: "0",
    },
    {
      name: "indicator",
      description: { zh: "自定义加载指示符", en: "Custom indicator element" },
      type: "JSX.Element",
    },
    {
      name: "fullscreen",
      description: {
        zh: "是否通过 Portal 展示全屏遮罩背景",
        en: "Display fullscreen portal overlay",
      },
      type: "boolean",
      default: "false",
    },
    {
      name: "percent",
      description: {
        zh: "显示进度环百分比，传入 'auto' 开启渐近自动递增",
        en: "Progress ring percentage or 'auto' asymptotic mode",
      },
      type: "number | 'auto'",
    },
    {
      name: "class",
      description: { zh: "Spin 主体根元素类名", en: "Additional class name for spinner root" },
      type: "string",
    },
    {
      name: "style",
      description: { zh: "Spin 主体根元素样式", en: "Inline style for spinner root" },
      type: "JSX.CSSProperties | string",
    },
    {
      name: "classes",
      description: { zh: "语义化插槽类名映射", en: "Semantic slot class names" },
      type: "Partial<Record<SpinSlots, string>>",
    },
    {
      name: "styles",
      description: { zh: "语义化插槽样式映射", en: "Semantic slot inline styles" },
      type: "Partial<Record<SpinSlots, JSX.CSSProperties>>",
    },
  ],
  semanticSlots: [
    { slot: "root", description: { zh: "Spin 主体容器", en: "Spinner root" } },
    { slot: "wrapper", description: { zh: "嵌套模式外层", en: "Nested loading wrapper" } },
    {
      slot: "section",
      description: {
        zh: "指示器与描述文字包裹区块",
        en: "Section wrapping indicator and description",
      },
    },
    { slot: "indicator", description: { zh: "指示器容器", en: "Indicator wrapper" } },
    {
      slot: "dot",
      description: { zh: "旋转指示节点 / 进度环 SVG", en: "Spinner dot or progress SVG element" },
    },
    { slot: "description", description: { zh: "描述提示文案", en: "Description text node" } },
    {
      slot: "tip",
      description: {
        zh: "提示文案（description 别名）",
        en: "Tip text node (alias for description)",
      },
    },
    { slot: "container", description: { zh: "被包裹内容区", en: "Wrapped content container" } },
  ],
  designTokens: [
    {
      name: "--s-primary",
      description: { zh: "指示器与提示文字默认色", en: "Default spinner and tip text color" },
      type: "string",
      default: "#1677ff",
    },
    {
      name: "--s-color-fill-secondary",
      description: { zh: "percent 进度环轨道底色", en: "Progress ring track color" },
      type: "string",
      default: "rgba(0, 0, 0, 0.06)",
    },
    {
      name: "--s-color-bg-container",
      description: {
        zh: "嵌套模式遮罩白纱层与文字阴影底色",
        en: "Nested container veil and tip shadow color",
      },
      type: "string",
      default: "#ffffff",
    },
    {
      name: "--s-color-bg-mask",
      description: { zh: "全屏模式背景遮罩色", en: "Fullscreen backdrop color" },
      type: "string",
      default: "rgba(0, 0, 0, 0.45)",
    },
    {
      name: "--s-mask-blur",
      description: { zh: "全屏模式背景毛玻璃模糊半径", en: "Fullscreen backdrop blur radius" },
      type: "string",
      default: "4px",
    },
    {
      name: "--s-z-message",
      description: { zh: "全屏模式层级", en: "Fullscreen overlay z-index" },
      type: "number",
      default: "1010",
    },
  ],
  faq: [
    {
      question: {
        zh: "单独使用 <Spin tip='Loading' /> 不包裹子元素时文案会显示吗？",
        en: "Does tip render when Spin has no children?",
      },
      answer: {
        zh: "会显示。本库的 Spin 在独立模式、嵌套模式与全屏模式下都会渲染 tip 文案，并且当 tip 为字符串时会自动将其用作 aria-label。",
        en: "Yes. Spin renders tip in standalone, nested, and fullscreen modes, and uses string tips automatically as the status aria-label.",
      },
    },
    {
      question: {
        zh: "percent='auto' 的增长策略是什么？",
        en: "How does percent='auto' advance?",
      },
      answer: {
        zh: "在加载态激活时每 200ms 按剩余距离的 14%（至少 1%）渐近递增并上限停留在 99%；spinning 变为 false 时自动归零。",
        en: "While active, it advances every 200ms by max(1, (100 - prev) * 0.14) up to 99%, and resets to 0% once spinning becomes false.",
      },
    },
  ],
};
