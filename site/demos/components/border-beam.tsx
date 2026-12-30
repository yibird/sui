import { createSignal } from "solid-js";
import {
  BorderBeam,
  Button,
  Card,
  ConfigProvider,
  Flex,
  Segmented,
  Slider,
  Tag,
  Typography,
  type BorderBeamColorStop,
} from "@s-design/sui";
import { SparklesIcon } from "@icons";
import { t } from "../../state";
import type { ComponentDoc } from "../types";

const GRADIENT_PRESETS: Record<string, string | BorderBeamColorStop[]> = {
  ocean: [
    { color: "#1677ff", percent: 0 },
    { color: "#722ed1", percent: 100 },
  ],
  sunset: [
    { color: "#ff4d4f", percent: 0 },
    { color: "#faad14", percent: 55 },
    { color: "#ffd666", percent: 100 },
  ],
  emerald: [
    { color: "#13c2c2", percent: 0 },
    { color: "#52c41a", percent: 100 },
  ],
  solid: "#eb2f96",
};

export const borderBeamDoc: ComponentDoc = {
  name: "BorderBeam",
  slug: "border-beam",
  category: "other",
  importName: "BorderBeam",
  title: { zh: "边框流光", en: "BorderBeam" },
  description: {
    zh: "基于 CSS offset-path 与遮罩合成的边框扫光装饰组件，可为卡片、输入框或按钮外框增添轻量动效。",
    en: "Decorative animated light beam that traces a container's rounded perimeter using CSS offset-path and mask compositing.",
  },
  whenToUse: {
    zh: [
      "需要突出展示推荐卡片、AI 生成面板或关键 CTA 按钮的视觉焦点时。",
      "需要在不引入 Canvas 或额外 DOM 包裹的情况下实现环绕边框的渐变流光时。",
      "需要叠加多条不同速度、宽度或外扩偏移的流光轨道时。",
    ],
    en: [
      "When spotlighting featured pricing cards, AI composer panels, or primary call-to-action containers.",
      "When you want a pure-CSS gradient sweep around rounded corners with zero canvas overhead.",
      "When layering multiple beams with independent speeds, colors, stroke widths, or outsets.",
    ],
  },
  howToUse: {
    description: {
      zh: "将 BorderBeam 放入设置了 position: relative 与 border-radius 的容器内部即可自动贴合外框运行。",
      en: "Place BorderBeam inside any element with position: relative and border-radius; it inherits the radius automatically.",
    },
    code: `import { BorderBeam } from "@s-design/sui";

export function App() {
  return (
    <div
      style={{
        position: "relative",
        padding: "24px",
        "border-radius": "12px",
        border: "1px solid var(--s-color-border-secondary)",
        background: "var(--s-color-bg-container)",
      }}
    >
      <BorderBeam />
      Featured Card
    </div>
  );
}`,
  },
  demos: [
    {
      id: "basic",
      title: { zh: "基本用法", en: "Basic Usage" },
      description: {
        zh: "父容器需要设置 position: relative 并定义 border-radius；BorderBeam 会继承圆角并沿边框循环流动。",
        en: "Give the parent position: relative and a border-radius. BorderBeam inherits the radius and traces the perimeter seamlessly.",
      },
      code: `import { BorderBeam, Flex, Tag, Typography } from "@s-design/sui";

export function BasicBorderBeamDemo() {
  return (
    <div
      style={{
        position: "relative",
        "max-width": "420px",
        padding: "24px",
        "border-radius": "12px",
        border: "1px solid var(--s-color-border-secondary)",
        background: "var(--s-color-bg-container)",
      }}
    >
      <BorderBeam />
      <Flex vertical gap="small">
        <Flex align="center" justify="space-between">
          <Typography.Text strong>Pro Workspace</Typography.Text>
          <Tag color="blue">Recommended</Tag>
        </Flex>
        <Typography.Text type="secondary">
          Unlimited component previews, shared theme tokens, and instant team feedback.
        </Typography.Text>
      </Flex>
    </div>
  );
}`,
      render: () => (
        <div
          style={{
            position: "relative",
            "max-width": "420px",
            padding: "24px",
            "border-radius": "12px",
            border: "1px solid var(--s-color-border-secondary)",
            background: "var(--s-color-bg-container)",
          }}
        >
          <BorderBeam />
          <Flex vertical gap="small">
            <Flex align="center" justify="space-between">
              <Typography.Text strong>{t("专业工作区", "Pro Workspace")}</Typography.Text>
              <Tag color="blue">{t("推荐", "Recommended")}</Tag>
            </Flex>
            <Typography.Text type="secondary">
              {t(
                "支持无限组件预览、共享主题令牌与团队实时反馈。",
                "Unlimited component previews, shared theme tokens, and instant team feedback."
              )}
            </Typography.Text>
          </Flex>
        </div>
      ),
    },
    {
      id: "customized-color",
      title: { zh: "自定义渐变色阶", en: "Custom Color Stops" },
      description: {
        zh: "color 支持单个颜色字符串，或传入 BorderBeamColorStop[] 数组定义多段渐变色标。",
        en: "Pass a single CSS color string or an array of BorderBeamColorStop objects to define custom gradients.",
      },
      code: `import { createSignal } from "solid-js";
import { BorderBeam, Flex, Segmented, Typography, type BorderBeamColorStop } from "@s-design/sui";

const PRESETS: Record<string, string | BorderBeamColorStop[]> = {
  ocean: [
    { color: "#1677ff", percent: 0 },
    { color: "#722ed1", percent: 100 },
  ],
  sunset: [
    { color: "#ff4d4f", percent: 0 },
    { color: "#faad14", percent: 55 },
    { color: "#ffd666", percent: 100 },
  ],
  emerald: [
    { color: "#13c2c2", percent: 0 },
    { color: "#52c41a", percent: 100 },
  ],
  solid: "#eb2f96",
};

export function GradientBorderBeamDemo() {
  const [preset, setPreset] = createSignal("sunset");

  return (
    <Flex vertical gap="middle" align="flex-start">
      <Segmented
        value={preset()}
        onChange={(v) => setPreset(String(v))}
        options={[
          { label: "Ocean", value: "ocean" },
          { label: "Sunset", value: "sunset" },
          { label: "Emerald", value: "emerald" },
          { label: "Solid Pink", value: "solid" },
        ]}
      />
      <div
        style={{
          position: "relative",
          width: "100%",
          "max-width": "420px",
          padding: "24px",
          "border-radius": "12px",
          border: "1px solid var(--s-color-border-secondary)",
          background: "var(--s-color-bg-container)",
        }}
      >
        <BorderBeam color={PRESETS[preset()]} lineWidth={2} duration={4.5} />
        <Typography.Text strong>Active gradient preset: {preset()}</Typography.Text>
      </div>
    </Flex>
  );
}`,
      render: () => {
        const [preset, setPreset] = createSignal("sunset");
        return (
          <Flex vertical gap="middle" align="flex-start">
            <Segmented
              value={preset()}
              onChange={(v) => setPreset(String(v))}
              options={[
                { label: "Ocean", value: "ocean" },
                { label: "Sunset", value: "sunset" },
                { label: "Emerald", value: "emerald" },
                { label: t("纯色粉", "Solid Pink"), value: "solid" },
              ]}
            />
            <div
              style={{
                position: "relative",
                width: "100%",
                "max-width": "420px",
                padding: "24px",
                "border-radius": "12px",
                border: "1px solid var(--s-color-border-secondary)",
                background: "var(--s-color-bg-container)",
              }}
            >
              <BorderBeam color={GRADIENT_PRESETS[preset()]} lineWidth={2} duration={4.5} />
              <Typography.Text strong>
                {t("当前渐变方案：", "Active gradient preset: ")}
                {preset()}
              </Typography.Text>
            </div>
          </Flex>
        );
      },
    },
    {
      id: "multi-beam-items",
      title: { zh: "items 多轨道分层流光", en: "Multi-Beam items Config" },
      description: {
        zh: "通过 items 同时配置多条流光；当子项覆写 lineWidth 或 outset 时，组件自动切换到分层遮罩模式（.s-border-beam-multi）。",
        en: "Layer multiple beams via items. When any entry overrides lineWidth or outset, BorderBeam automatically enables multi-layer mask mode (.s-border-beam-multi).",
      },
      code: `import { BorderBeam, Flex, Typography } from "@s-design/sui";
import { SparklesIcon } from "@icons";

export function MultiBeamDemo() {
  return (
    <div
      style={{
        position: "relative",
        "max-width": "440px",
        padding: "28px",
        "border-radius": "14px",
        border: "1px solid var(--s-color-border-secondary)",
        background: "var(--s-color-bg-container)",
      }}
    >
      <BorderBeam
        items={[
          {
            color: [
              { color: "#1677ff", percent: 0 },
              { color: "#13c2c2", percent: 100 },
            ],
            duration: 5,
            size: 130,
            lineWidth: 2,
            outset: -1,
          },
          {
            color: [
              { color: "#722ed1", percent: 0 },
              { color: "#eb2f96", percent: 100 },
            ],
            duration: 8,
            size: 100,
            lineWidth: 1,
            outset: -5,
            count: 2,
          },
        ]}
      />
      <Flex align="center" gap="small">
        <SparklesIcon style={{ color: "var(--s-primary)" }} />
        <Typography.Text strong>Dual-layer perimeter rings</Typography.Text>
      </Flex>
      <Typography.Text type="secondary" style={{ display: "block", "margin-top": "8px" }}>
        Inner 2px cyan sweep paired with an outer 1px dual-violet halo.
      </Typography.Text>
    </div>
  );
}`,
      render: () => (
        <div
          style={{
            position: "relative",
            "max-width": "440px",
            padding: "28px",
            "border-radius": "14px",
            border: "1px solid var(--s-color-border-secondary)",
            background: "var(--s-color-bg-container)",
          }}
        >
          <BorderBeam
            items={[
              {
                color: [
                  { color: "#1677ff", percent: 0 },
                  { color: "#13c2c2", percent: 100 },
                ],
                duration: 5,
                size: 130,
                lineWidth: 2,
                outset: -1,
              },
              {
                color: [
                  { color: "#722ed1", percent: 0 },
                  { color: "#eb2f96", percent: 100 },
                ],
                duration: 8,
                size: 100,
                lineWidth: 1,
                outset: -5,
                count: 2,
              },
            ]}
          />
          <Flex align="center" gap="small">
            <SparklesIcon style={{ color: "var(--s-primary)" }} />
            <Typography.Text strong>
              {t("双层环绕流光轨道", "Dual-layer perimeter rings")}
            </Typography.Text>
          </Flex>
          <Typography.Text type="secondary" style={{ display: "block", "margin-top": "8px" }}>
            {t(
              "内圈 2px 蓝青高速扫光叠加外扩 5px 的 1px 双紫光晕。",
              "Inner 2px cyan sweep paired with an outer 1px dual-violet halo offset by -5px."
            )}
          </Typography.Text>
        </div>
      ),
    },
    {
      id: "playground-controls",
      title: { zh: "速度、尺寸、线宽与外扩调节", en: "Duration, Size, lineWidth & Outset" },
      description: {
        zh: "交互式调节 duration、size、lineWidth、outset 与 count，直观预览不同参数对流光轨迹的影响。",
        en: "Interactively tune duration, size, lineWidth, outset, and count to preview their effect on the beam path.",
      },
      code: `import { createSignal } from "solid-js";
import { BorderBeam, Flex, Slider, Typography } from "@s-design/sui";

export function PlaygroundBorderBeamDemo() {
  const [duration, setDuration] = createSignal(6);
  const [size, setSize] = createSignal(120);
  const [lineWidth, setLineWidth] = createSignal(2);
  const [outset, setOutset] = createSignal(-1);
  const [count, setCount] = createSignal(1);

  return (
    <Flex vertical gap="large">
      <div
        style={{
          position: "relative",
          "max-width": "460px",
          padding: "28px",
          "border-radius": "12px",
          border: "1px solid var(--s-color-border-secondary)",
          background: "var(--s-color-bg-container)",
        }}
      >
        <BorderBeam
          duration={duration()}
          size={size()}
          lineWidth={lineWidth()}
          outset={outset()}
          count={count()}
        />
        <Typography.Text strong>Live Preview Surface</Typography.Text>
        <div style={{ "margin-top": "6px", "font-size": "12px", color: "var(--s-color-text-secondary)" }}>
          duration: {duration()}s · size: {size()}px · lineWidth: {lineWidth()}px · outset: {outset()}px · count: {count()}
        </div>
      </div>

      <Flex gap="large" wrap>
        <div style={{ width: "160px" }}>
          <Typography.Text type="secondary">duration: {duration()}s</Typography.Text>
          <Slider min={1} max={12} value={duration()} onChange={(v) => setDuration(Array.isArray(v) ? v[0] : v)} />
        </div>
        <div style={{ width: "160px" }}>
          <Typography.Text type="secondary">size: {size()}px</Typography.Text>
          <Slider min={40} max={220} value={size()} onChange={(v) => setSize(Array.isArray(v) ? v[0] : v)} />
        </div>
        <div style={{ width: "160px" }}>
          <Typography.Text type="secondary">lineWidth: {lineWidth()}px</Typography.Text>
          <Slider min={1} max={4} value={lineWidth()} onChange={(v) => setLineWidth(Array.isArray(v) ? v[0] : v)} />
        </div>
        <div style={{ width: "160px" }}>
          <Typography.Text type="secondary">outset: {outset()}px</Typography.Text>
          <Slider min={-6} max={6} value={outset()} onChange={(v) => setOutset(Array.isArray(v) ? v[0] : v)} />
        </div>
        <div style={{ width: "160px" }}>
          <Typography.Text type="secondary">count: {count()}</Typography.Text>
          <Slider min={1} max={4} value={count()} onChange={(v) => setCount(Array.isArray(v) ? v[0] : v)} />
        </div>
      </Flex>
    </Flex>
  );
}`,
      render: () => {
        const [duration, setDuration] = createSignal(6);
        const [size, setSize] = createSignal(120);
        const [lineWidth, setLineWidth] = createSignal(2);
        const [outset, setOutset] = createSignal(-1);
        const [count, setCount] = createSignal(1);

        return (
          <Flex vertical gap="large">
            <div
              style={{
                position: "relative",
                "max-width": "460px",
                padding: "28px",
                "border-radius": "12px",
                border: "1px solid var(--s-color-border-secondary)",
                background: "var(--s-color-bg-container)",
              }}
            >
              <BorderBeam
                duration={duration()}
                size={size()}
                lineWidth={lineWidth()}
                outset={outset()}
                count={count()}
              />
              <Typography.Text strong>{t("实时预览容器", "Live Preview Surface")}</Typography.Text>
              <div
                style={{
                  "margin-top": "6px",
                  "font-size": "12px",
                  color: "var(--s-color-text-secondary)",
                }}
              >
                duration: {duration()}s · size: {size()}px · lineWidth: {lineWidth()}px · outset:{" "}
                {outset()}px · count: {count()}
              </div>
            </div>

            <Flex gap="large" wrap>
              <div style={{ width: "156px" }}>
                <Typography.Text type="secondary">duration: {duration()}s</Typography.Text>
                <Slider
                  min={1}
                  max={12}
                  value={duration()}
                  onChange={(v) => setDuration(Array.isArray(v) ? v[0] : v)}
                />
              </div>
              <div style={{ width: "156px" }}>
                <Typography.Text type="secondary">size: {size()}px</Typography.Text>
                <Slider
                  min={40}
                  max={220}
                  value={size()}
                  onChange={(v) => setSize(Array.isArray(v) ? v[0] : v)}
                />
              </div>
              <div style={{ width: "156px" }}>
                <Typography.Text type="secondary">lineWidth: {lineWidth()}px</Typography.Text>
                <Slider
                  min={1}
                  max={4}
                  value={lineWidth()}
                  onChange={(v) => setLineWidth(Array.isArray(v) ? v[0] : v)}
                />
              </div>
              <div style={{ width: "156px" }}>
                <Typography.Text type="secondary">outset: {outset()}px</Typography.Text>
                <Slider
                  min={-6}
                  max={6}
                  value={outset()}
                  onChange={(v) => setOutset(Array.isArray(v) ? v[0] : v)}
                />
              </div>
              <div style={{ width: "156px" }}>
                <Typography.Text type="secondary">count: {count()}</Typography.Text>
                <Slider
                  min={1}
                  max={4}
                  value={count()}
                  onChange={(v) => setCount(Array.isArray(v) ? v[0] : v)}
                />
              </div>
            </Flex>
          </Flex>
        );
      },
    },
    {
      id: "count",
      title: { zh: "对称光束与胶囊按钮", en: "Staggered Count & Pill Surface" },
      description: {
        zh: "count 控制等距分布在轨迹上的光束数量（自动计算负 animation-delay）；同样适用于全圆角胶囊按钮外层。",
        en: "count evenly staggers multiple beams via negative animation-delay. Works seamlessly on pill-shaped button wrappers.",
      },
      code: `import { BorderBeam, Button, Flex } from "@s-design/sui";
import { SparklesIcon } from "@icons";

export function PillBorderBeamDemo() {
  return (
    <Flex gap="large" align="center" wrap>
      <div style={{ position: "relative", "border-radius": "9999px", display: "inline-flex" }}>
        <Button shape="round" icon={<SparklesIcon />}>
          Ask AI Assistant
        </Button>
        <BorderBeam count={2} size={64} duration={4} lineWidth={1.5} />
      </div>

      <div
        style={{
          position: "relative",
          padding: "16px 24px",
          "border-radius": "10px",
          border: "1px solid var(--s-color-border-secondary)",
          background: "var(--s-color-bg-container)",
        }}
      >
        <BorderBeam count={3} size={72} duration={6} color="#13c2c2" />
        3 symmetrical beams
      </div>
    </Flex>
  );
}`,
      render: () => (
        <Flex gap="large" align="center" wrap>
          <div style={{ position: "relative", "border-radius": "9999px", display: "inline-flex" }}>
            <Button shape="round" icon={<SparklesIcon />}>
              {t("询问 AI 助手", "Ask AI Assistant")}
            </Button>
            <BorderBeam count={2} size={64} duration={4} lineWidth={1.5} />
          </div>

          <div
            style={{
              position: "relative",
              padding: "16px 24px",
              "border-radius": "10px",
              border: "1px solid var(--s-color-border-secondary)",
              background: "var(--s-color-bg-container)",
            }}
          >
            <BorderBeam count={3} size={72} duration={6} color="#13c2c2" />
            {t("3 条等距对称光束", "3 symmetrical beams")}
          </div>
        </Flex>
      ),
    },
    {
      id: "hover",
      title: { zh: "悬停触发", en: "Hover Trigger" },
      description: {
        zh: "悬停容器时展示流光边框。",
        en: "Show the border beam when hovering the container.",
      },
      code: `import { createSignal } from "solid-js";
import { BorderBeam, Button } from "@s-design/sui";

export function BorderBeamHoverDemo() {
  const [hovered, setHovered] = createSignal(false);
  return (
    <div
      style={{ position: "relative", display: "inline-block", "border-radius": "8px" }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <Button>Hover me</Button>
      {hovered() && <BorderBeam size={48} duration={3} />}
    </div>
  );
}`,
      render: () => {
        const [hovered, setHovered] = createSignal(false);
        return (
          <div
            style={{ position: "relative", display: "inline-block", "border-radius": "8px" }}
            onMouseEnter={() => setHovered(true)}
            onMouseLeave={() => setHovered(false)}
          >
            <Button>{t("悬停查看流光", "Hover me")}</Button>
            {hovered() && <BorderBeam size={48} duration={3} />}
          </div>
        );
      },
    },
    {
      id: "custom-container",
      title: { zh: "自定义容器", en: "Custom Container" },
      description: {
        zh: "将 BorderBeam 直接包裹或置于任意圆角容器中。",
        en: "Wrap any rounded container directly with BorderBeam.",
      },
      code: `import { BorderBeam } from "@s-design/sui";

export function BorderBeamCustomContainerDemo() {
  return (
    <BorderBeam duration={5} size={90}>
      <div
        style={{
          padding: "20px 28px",
          "border-radius": "12px",
          border: "1px solid var(--s-color-border)",
          background: "var(--s-color-bg-container)",
        }}
      >
        Custom Container
      </div>
    </BorderBeam>
  );
}`,
      render: () => (
        <BorderBeam duration={5} size={90}>
          <div
            style={{
              padding: "20px 28px",
              "border-radius": "12px",
              border: "1px solid var(--s-color-border)",
              background: "var(--s-color-bg-container)",
            }}
          >
            {t("自定义容器", "Custom Container")}
          </div>
        </BorderBeam>
      ),
    },
    {
      id: "duration",
      title: { zh: "流光速度", en: "Duration" },
      description: {
        zh: "通过 duration 设置流光环绕一圈的秒数。",
        en: "Configure beam speed with duration in seconds.",
      },
      code: `import { BorderBeam, Flex } from "@s-design/sui";

export function BorderBeamDurationDemo() {
  return (
    <Flex gap="middle" wrap="wrap">
      {[2, 6, 12].map((d) => (
        <div
          style={{
            position: "relative",
            padding: "16px 24px",
            "border-radius": "8px",
            border: "1px solid var(--s-color-border)",
          }}
        >
          {d}s
          <BorderBeam duration={d} />
        </div>
      ))}
    </Flex>
  );
}`,
      render: () => (
        <Flex gap="middle" wrap="wrap">
          {[2, 6, 12].map((d) => (
            <div
              style={{
                position: "relative",
                padding: "16px 24px",
                "border-radius": "8px",
                border: "1px solid var(--s-color-border)",
              }}
            >
              {d}s
              <BorderBeam duration={d} />
            </div>
          ))}
        </Flex>
      ),
    },
    {
      id: "size",
      title: { zh: "流光尺寸", en: "Size" },
      description: {
        zh: "通过 size 控制光斑大小。",
        en: "Control beam length with size.",
      },
      code: `import { BorderBeam, Flex } from "@s-design/sui";

export function BorderBeamSizeDemo() {
  return (
    <Flex gap="middle" wrap="wrap">
      {[40, 100, 180].map((s) => (
        <div
          style={{
            position: "relative",
            padding: "16px 24px",
            "border-radius": "8px",
            border: "1px solid var(--s-color-border)",
          }}
        >
          {s}px
          <BorderBeam size={s} />
        </div>
      ))}
    </Flex>
  );
}`,
      render: () => (
        <Flex gap="middle" wrap="wrap">
          {[40, 100, 180].map((s) => (
            <div
              style={{
                position: "relative",
                padding: "16px 24px",
                "border-radius": "8px",
                border: "1px solid var(--s-color-border)",
              }}
            >
              {s}px
              <BorderBeam size={s} />
            </div>
          ))}
        </Flex>
      ),
    },
    {
      id: "line-width",
      title: { zh: "线宽", en: "Line Width" },
      description: {
        zh: "通过 lineWidth 调整流光线条粗细。",
        en: "Adjust beam stroke width with lineWidth.",
      },
      code: `import { BorderBeam, Flex } from "@s-design/sui";

export function BorderBeamLineWidthDemo() {
  return (
    <Flex gap="middle" wrap="wrap">
      {[1, 2, 4].map((w) => (
        <div
          style={{
            position: "relative",
            padding: "16px 24px",
            "border-radius": "8px",
            border: "1px solid var(--s-color-border)",
          }}
        >
          {w}px
          <BorderBeam lineWidth={w} outset={-w} />
        </div>
      ))}
    </Flex>
  );
}`,
      render: () => (
        <Flex gap="middle" wrap="wrap">
          {[1, 2, 4].map((w) => (
            <div
              style={{
                position: "relative",
                padding: "16px 24px",
                "border-radius": "8px",
                border: "1px solid var(--s-color-border)",
              }}
            >
              {w}px
              <BorderBeam lineWidth={w} outset={-w} />
            </div>
          ))}
        </Flex>
      ),
    },
    {
      id: "semantic-styles",
      title: { zh: "语义化插槽样式", en: "Semantic Slot Styling" },
      description: {
        zh: "通过 styles.root 与 styles.track 微调透明度、滤镜或自定义 CSS 变量。",
        en: "Fine-tune opacity, blur filters, or CSS custom properties on the root and track semantic slots.",
      },
      code: `import { BorderBeam, Typography } from "@s-design/sui";

export function SemanticBorderBeamDemo() {
  return (
    <div
      style={{
        position: "relative",
        "max-width": "380px",
        padding: "24px",
        "border-radius": "12px",
        border: "1px solid var(--s-color-border-secondary)",
        background: "var(--s-color-bg-container)",
      }}
    >
      <BorderBeam
        lineWidth={2}
        size={140}
        styles={{
          root: { opacity: 0.85 },
          track: { filter: "blur(0.5px)" },
        }}
      />
      <Typography.Text strong>Softened glow track</Typography.Text>
    </div>
  );
}`,
      render: () => (
        <div
          style={{
            position: "relative",
            "max-width": "380px",
            padding: "24px",
            "border-radius": "12px",
            border: "1px solid var(--s-color-border-secondary)",
            background: "var(--s-color-bg-container)",
          }}
        >
          <BorderBeam
            lineWidth={2}
            size={140}
            styles={{
              root: { opacity: 0.85 },
              track: { filter: "blur(0.5px)" },
            }}
          />
          <Typography.Text strong>{t("柔化光晕轨迹", "Softened glow track")}</Typography.Text>
        </div>
      ),
    },
    {
      id: "non-uniform-radius",
      title: { zh: "非规则圆角", en: "Non-uniform radius" },
      description: {
        zh: "对于裁剪容器或非规则圆角，可以通过 outset 控制流光层的外扩距离。设为 0 时，流光层完全贴合容器边界。",
        en: "For clipped containers or non-uniform radii, set outset={0} to align the beam exactly with the container border.",
      },
      code: `import { BorderBeam, Button, Card, Flex, Typography } from "@s-design/sui";

export function BorderBeamNonUniformRadiusDemo() {
  return (
    <div style={{ width: "360px" }}>
      <BorderBeam outset={0}>
        <Card
          title="Activity stream"
          style={{ "border-radius": "20px 20px 0 0", overflow: "hidden" }}
          styles={{ body: { display: "flex", "flex-direction": "column", gap: "16px" } }}
        >
          <Typography.Text type="secondary">
            Use a multi-value <code>border-radius</code> like <code>20px 20px 0 0</code> to keep
            the beam aligned with non-uniform corners.
          </Typography.Text>
          <Flex align="center" justify="space-between">
            <Typography.Text strong>12 running jobs</Typography.Text>
            <Button type="primary">View queue</Button>
          </Flex>
        </Card>
      </BorderBeam>
    </div>
  );
}`,
      render: () => (
        <div style={{ width: "360px", "max-width": "100%" }}>
          <BorderBeam outset={0}>
            <Card
              title="Activity stream"
              styles={{
                root: { "border-radius": "20px 20px 0 0", overflow: "hidden" },
                body: { display: "flex", "flex-direction": "column", gap: "16px" },
              }}
            >
              <Typography.Text type="secondary">
                {t(
                  "使用如 20px 20px 0 0 的多值圆角，配合 outset={0} 让流光贴合非规则圆角边缘。",
                  "Use a multi-value border-radius like 20px 20px 0 0 to keep the beam aligned with non-uniform corners."
                )}
              </Typography.Text>
              <Flex align="center" justify="space-between">
                <Typography.Text strong>12 running jobs</Typography.Text>
                <Button type="primary">View queue</Button>
              </Flex>
            </Card>
          </BorderBeam>
        </div>
      ),
    },
    {
      id: "component-token",
      title: { zh: "组件 Token", en: "Component Token" },
      description: {
        zh: "通过 ConfigProvider 的组件级配置覆盖 BorderBeam 样式，或通过 lineWidth 属性调整流光线宽。",
        en: "Override BorderBeam thickness via ConfigProvider component config or the lineWidth prop.",
      },
      code: `import { BorderBeam, Card, ConfigProvider, Flex, Typography } from "@s-design/sui";

export function BorderBeamComponentTokenDemo() {
  return (
    <Flex gap={24} wrap>
      <div style={{ width: "320px" }}>
        <BorderBeam>
          <Card title="Default line width">
            <Typography.Text type="secondary">
              Uses the default global lineWidth token from the current theme.
            </Typography.Text>
          </Card>
        </BorderBeam>
      </div>
      <ConfigProvider
        borderBeam={{
          styles: {
            root: { "--s-border-beam-line-width": "3px" },
          },
        }}
      >
        <div style={{ width: "320px" }}>
          <BorderBeam lineWidth={3}>
            <Card title="Custom line width">
              <Typography.Text type="secondary">
                Override lineWidth for a thicker glowing border.
              </Typography.Text>
            </Card>
          </BorderBeam>
        </div>
      </ConfigProvider>
    </Flex>
  );
}`,
      render: () => (
        <Flex gap={24} wrap>
          <div style={{ width: "320px", "max-width": "100%" }}>
            <BorderBeam>
              <Card title="Default line width">
                <Typography.Text type="secondary">
                  {t(
                    "使用当前主题默认的流光线宽（1px）。",
                    "Uses the default global lineWidth token from the current theme."
                  )}
                </Typography.Text>
              </Card>
            </BorderBeam>
          </div>
          <ConfigProvider
            borderBeam={{
              styles: {
                root: { "--s-border-beam-line-width": "3px" } as any,
              },
            }}
          >
            <div style={{ width: "320px", "max-width": "100%" }}>
              <BorderBeam lineWidth={3}>
                <Card title="Custom line width">
                  <Typography.Text type="secondary">
                    {t(
                      "覆盖 lineWidth 为 3px，获得更醒目的流光边框。",
                      "Override lineWidth for a thicker glowing border."
                    )}
                  </Typography.Text>
                </Card>
              </BorderBeam>
            </div>
          </ConfigProvider>
        </Flex>
      ),
    },
  ],
  props: [
    {
      name: "color",
      description: {
        zh: "流光颜色，支持纯色字符串或多段渐变色标数组",
        en: "Beam color as a solid CSS color or array of gradient stops",
      },
      type: "string | BorderBeamColorStop[]",
      default: '[{ color: "#1677ff", percent: 0 }, { color: "#722ed1", percent: 100 }]',
    },
    {
      name: "count",
      description: {
        zh: "单组配置中并发运行的光束数量（自动等距错开）",
        en: "Number of evenly staggered beams per item",
      },
      type: "number",
      default: "1",
    },
    {
      name: "duration",
      description: {
        zh: "绕边框一周的动画时长（秒，<= 0 时回退为 6）",
        en: "Cycle duration in seconds (values <= 0 fall back to 6)",
      },
      type: "number",
      default: "6",
    },
    {
      name: "items",
      description: {
        zh: "多组流光配置数组，子项缺省字段自动继承根属性",
        en: "Array of independent beam configs; omitted fields inherit root props",
      },
      type: "BorderBeamItem[]",
    },
    {
      name: "lineWidth",
      description: {
        zh: "边框流光描边宽度（数值自动转为 px）",
        en: "Stroke width of the beam ring (numbers become px)",
      },
      type: "string | number",
      default: '"1px"',
    },
    {
      name: "outset",
      description: {
        zh: "相对父容器边界的 inset 偏移（负值向外扩展）",
        en: "Inset offset relative to parent bounds (negative extends outward)",
      },
      type: "string | number",
      default: '"-1px"',
    },
    {
      name: "size",
      description: {
        zh: "单个光点轨迹方块尺寸（px）",
        en: "Size of each moving gradient segment in pixels",
      },
      type: "number",
      default: "100",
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
      type: "SemanticClassNames<BorderBeamSlots>",
    },
    {
      name: "styles",
      description: { zh: "语义化插槽样式映射", en: "Semantic slot inline style map" },
      type: "SemanticStyles<BorderBeamSlots>",
    },
  ],
  extraTables: [
    {
      id: "border-beam-color-stop",
      title: { zh: "BorderBeamColorStop", en: "BorderBeamColorStop" },
      description: {
        zh: "多段渐变色标结构；内部将 percent 按 0.7 比例映射至尾部淡出区间。",
        en: "Gradient stop entry; internally maps percent × 0.7% before fading to transparent.",
      },
      props: [
        {
          name: "color",
          description: { zh: "CSS 颜色值", en: "CSS color value" },
          type: "string",
        },
        {
          name: "percent",
          description: { zh: "色标百分比位置（0–100）", en: "Stop position percentage (0–100)" },
          type: "number",
        },
      ],
    },
    {
      id: "border-beam-item",
      title: { zh: "BorderBeamItem", en: "BorderBeamItem" },
      description: {
        zh: "items 数组中单个流光配置项；所有字段均可省略以继承根级默认值。",
        en: "Entry inside the items array; omitted fields inherit root BorderBeam props.",
      },
      props: [
        {
          name: "color",
          description: { zh: "该轨道颜色或色标数组", en: "Beam color or gradient stops" },
          type: "string | BorderBeamColorStop[]",
        },
        {
          name: "count",
          description: { zh: "该轨道并发光束数", en: "Staggered beam count" },
          type: "number",
        },
        {
          name: "duration",
          description: { zh: "该轨道动画周期（秒）", en: "Animation duration in seconds" },
          type: "number",
        },
        {
          name: "lineWidth",
          description: {
            zh: "该轨道线宽（覆写时会开启分层遮罩）",
            en: "Stroke width (triggers multi-layer mode when different from root)",
          },
          type: "string | number",
        },
        {
          name: "outset",
          description: {
            zh: "该轨道 inset 偏移（覆写时会开启分层遮罩）",
            en: "Inset offset (triggers multi-layer mode when different from root)",
          },
          type: "string | number",
        },
        {
          name: "size",
          description: { zh: "该轨道光点尺寸（px）", en: "Moving segment size in pixels" },
          type: "number",
        },
      ],
    },
  ],
  semanticSlots: [
    {
      slot: "root",
      description: {
        zh: "外层绝对定位遮罩容器（.s-border-beam）",
        en: "Outer absolutely positioned mask wrapper (.s-border-beam)",
      },
    },
    {
      slot: "track",
      description: {
        zh: "沿 offset-path 移动的单个渐变光束元素（.s-border-beam-track）",
        en: "Each animated gradient segment moving along offset-path (.s-border-beam-track)",
      },
    },
  ],
  designTokens: [
    {
      name: "--s-border-beam-line-width",
      description: { zh: "流光描边宽度", en: "Beam border stroke width" },
      type: "size",
      default: "1px",
    },
    {
      name: "--s-border-beam-outset",
      description: { zh: "相对父容器的 inset 偏移", en: "Inset offset relative to parent" },
      type: "size",
      default: "-1px",
    },
    {
      name: "--s-border-beam-size",
      description: {
        zh: "光束渐变块宽度与轨迹圆角参考值",
        en: "Beam segment size and path corner radius hint",
      },
      type: "size",
      default: "100px",
    },
    {
      name: "--s-border-beam-duration",
      description: { zh: "环绕一周的动画时长", en: "Full perimeter animation duration" },
      type: "time",
      default: "6s",
    },
  ],
  faq: [
    {
      question: {
        zh: "为什么把 BorderBeam 放进卡片后看不到流光？",
        en: "Why isn't the beam visible after placing BorderBeam inside a card?",
      },
      answer: {
        zh: '请检查两点：1) 父容器必须设置 position: relative（否则绝对定位会跑向更外层祖先）；2) 默认 outset="-1px" 会向外突出 1px，若父容器设置了 overflow: hidden 会把光束裁切掉，可改用 outset={0} 或移除父级裁剪。',
        en: "Verify that the parent has position: relative and does not clip negative outset offsets with overflow: hidden (or pass outset={0} when clipping is required).",
      },
    },
    {
      question: {
        zh: "为什么在开启系统“减少动态效果”后光束消失了？",
        en: "Why is BorderBeam hidden when reduced motion is enabled?",
      },
      answer: {
        zh: '组件样式内置了 @media (prefers-reduced-motion: reduce) 与 [data-motion="off"] 规则，会在偏好减弱动效的环境中自动隐藏装饰性流光以保障无障碍体验。',
        en: 'BorderBeam automatically hides itself under @media (prefers-reduced-motion: reduce) and [data-motion="off"] to respect user motion preferences.',
      },
    },
  ],
};
