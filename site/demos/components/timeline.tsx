import { createSignal } from "solid-js";
import { ConfigProvider, Flex, Segmented, Space, Switch, Tag, Timeline, Typography } from "@s-design/sui";
import { CheckCircleFilled, ClockIcon, ExclamationCircleFilled, SparklesIcon } from "@icons";
import { t } from "../../state";
import type { ComponentDoc } from "../types";

export const timelineDoc: ComponentDoc = {
  name: "Timeline",
  slug: "timeline",
  category: "display",
  importName: "Timeline",
  subComponents: ["Timeline.Item"],
  title: { zh: "时间轴", en: "Timeline" },
  description: {
    zh: "垂直或水平展示的时间流信息组件，支持空心/实心节点、交替排布、进行中虚线态、倒序及自定义渲染器。",
    en: "Chronological event list in vertical or horizontal orientation with outlined/filled dots, alternate modes, dashed pending state, reverse sorting, and custom renderers.",
  },
  whenToUse: {
    zh: [
      "需要按时间先后顺序记录发布日志、审批流转或订单轨迹时。",
      "需要同时展示时间戳/标题与详情内容，并支持左右对齐或交替排布时。",
      "需要在流程末尾展示进行中加载态（pending）或使用水平步骤时间轴时。",
    ],
    en: [
      "When presenting release notes, audit logs, or order histories chronologically.",
      "When pairing timestamps/labels with event bodies in start, end, or alternate layouts.",
      "When displaying an ongoing dashed pending item or a horizontal milestone timeline.",
    ],
  },
  howToUse: {
    description: {
      zh: "推荐通过 items 数据数组传入事件节点；也支持使用 Timeline.Item 声明式组合。",
      en: "Pass timeline entries via the items array (recommended) or compose declaratively with Timeline.Item children.",
    },
    code: `import { Timeline } from "@s-design/sui";

export function App() {
  return (
    <Timeline
      items={[
        { content: "Create a services site 2026-01-01" },
        { content: "Solve initial network problems 2026-01-05" },
        { content: "Technical testing 2026-01-10" },
        { color: "green", content: "Production launch 2026-01-15" },
      ]}
    />
  );
}`,
  },
  demos: [
    {
      id: "basic",
      title: { zh: "基础时间轴与圆点颜色", en: "Basic & Dot Colors" },
      description: {
        zh: "支持 preset 颜色（blue / green / red / orange / gray / grey）以及任意合法 CSS 颜色值。",
        en: "Use preset color keywords (blue, green, red, orange, gray, grey) or any valid CSS color string.",
      },
      code: `import { Timeline } from "@s-design/sui";

export function BasicTimelineDemo() {
  return (
    <Timeline
      items={[
        { color: "green", content: "Repository initialized — 2026-01-02" },
        { color: "blue", content: "Design tokens aligned — 2026-01-08" },
        { color: "orange", content: "Load test warning observed — 2026-01-12" },
        { color: "red", content: "Rollback rehearsal completed — 2026-01-14" },
        { color: "#722ed1", content: "Canary rollout started — 2026-01-18" },
        { color: "gray", content: "Archived legacy cluster — 2026-01-20" },
      ]}
    />
  );
}`,
      render: () => (
        <Timeline
          items={[
            {
              color: "green",
              content: t("仓库初始化完成 — 2026-01-02", "Repository initialized — 2026-01-02"),
            },
            {
              color: "blue",
              content: t("设计令牌对齐完成 — 2026-01-08", "Design tokens aligned — 2026-01-08"),
            },
            {
              color: "orange",
              content: t("压测告警复核中 — 2026-01-12", "Load test warning observed — 2026-01-12"),
            },
            {
              color: "red",
              content: t(
                "回滚演练执行完毕 — 2026-01-14",
                "Rollback rehearsal completed — 2026-01-14"
              ),
            },
            {
              color: "#722ed1",
              content: t("灰度发布启动 — 2026-01-18", "Canary rollout started — 2026-01-18"),
            },
            {
              color: "gray",
              content: t("旧集群归档下线 — 2026-01-20", "Archived legacy cluster — 2026-01-20"),
            },
          ]}
        />
      ),
    },
    {
      id: "variant-and-orientation",
      title: { zh: "节点变体与方向", en: "Variant & Orientation" },
      description: {
        zh: "通过 variant 切换 outlined（空心圆环）或 filled（实心圆点）；orientation 切换 vertical 纵向或 horizontal 横向时间轴。",
        en: "Switch variant between outlined (hollow ring) and filled (solid dot), and orientation between vertical and horizontal.",
      },
      code: `import { createSignal } from "solid-js";
import { Flex, Segmented, Space, Timeline } from "@s-design/sui";

export function VariantOrientationTimelineDemo() {
  const [variant, setVariant] = createSignal<"outlined" | "filled">("filled");
  const [orientation, setOrientation] = createSignal<"vertical" | "horizontal">("horizontal");

  return (
    <Flex vertical gap="large">
      <Space wrap align="center">
        <Segmented
          options={[
            { label: "outlined", value: "outlined" },
            { label: "filled", value: "filled" },
          ]}
          value={variant()}
          onChange={(v) => setVariant(v as "outlined" | "filled")}
        />
        <Segmented
          options={[
            { label: "vertical", value: "vertical" },
            { label: "horizontal", value: "horizontal" },
          ]}
          value={orientation()}
          onChange={(v) => setOrientation(v as "vertical" | "horizontal")}
        />
      </Space>
      <Timeline
        variant={variant()}
        orientation={orientation()}
        items={[
          { color: "green", title: "Q1", content: "Core primitives shipped" },
          { color: "blue", title: "Q2", content: "Form & table suite" },
          { color: "orange", title: "Q3", content: "Accessibility audit" },
          { color: "#722ed1", title: "Q4", content: "Public 1.0 release" },
        ]}
      />
    </Flex>
  );
}`,
      render: () => {
        const [variant, setVariant] = createSignal<"outlined" | "filled">("filled");
        const [orientation, setOrientation] = createSignal<"vertical" | "horizontal">("horizontal");
        return (
          <Flex vertical gap="large">
            <Space wrap align="center">
              <Segmented
                options={[
                  { label: "outlined", value: "outlined" },
                  { label: "filled", value: "filled" },
                ]}
                value={variant()}
                onChange={(v) => setVariant(v as "outlined" | "filled")}
              />
              <Segmented
                options={[
                  { label: "vertical", value: "vertical" },
                  { label: "horizontal", value: "horizontal" },
                ]}
                value={orientation()}
                onChange={(v) => setOrientation(v as "vertical" | "horizontal")}
              />
            </Space>
            <Timeline
              variant={variant()}
              orientation={orientation()}
              items={[
                {
                  color: "green",
                  title: "Q1",
                  content: t("基础原子组件上线", "Core primitives shipped"),
                },
                {
                  color: "blue",
                  title: "Q2",
                  content: t("表单与表格套件", "Form & table suite"),
                },
                {
                  color: "orange",
                  title: "Q3",
                  content: t("无障碍专项审计", "Accessibility audit"),
                },
                {
                  color: "#722ed1",
                  title: "Q4",
                  content: t("正式发布 1.0", "Public 1.0 release"),
                },
              ]}
            />
          </Flex>
        );
      },
    },
    {
      id: "pending-and-reverse",
      title: { zh: "最后一个及排序（pending / reverse）", en: "Pending State & Reverse" },
      description: {
        zh: "设置 pending 在末尾追加虚线加载节点（支持自定义 pendingDot）；开启 reverse 会将包含 pending 项在内的整个列表倒序展示。",
        en: "Append a dashed pending item with pending (customize its icon with pendingDot). Enabling reverse flips the full list including the pending item.",
      },
      code: `import { createSignal } from "solid-js";
import { Flex, Space, Switch, Timeline } from "@s-design/sui";

export function PendingReverseTimelineDemo() {
  const [reverse, setReverse] = createSignal(false);
  const [showPending, setShowPending] = createSignal(true);

  return (
    <Flex vertical gap="middle">
      <Space wrap align="center">
        <span>pending:</span>
        <Switch checked={showPending()} onChange={(v) => setShowPending(v)} />
        <span>reverse:</span>
        <Switch checked={reverse()} onChange={(v) => setReverse(v)} />
      </Space>
      <Timeline
        reverse={reverse()}
        pending={showPending() ? "Deploying to edge nodes" : false}
        items={[
          { content: "Build passed — 10:02" },
          { content: "Unit tests green — 10:05" },
          { content: "Container image pushed — 10:08" },
        ]}
      />
    </Flex>
  );
}`,
      render: () => {
        const [reverse, setReverse] = createSignal(false);
        const [showPending, setShowPending] = createSignal(true);
        const [customDot, setCustomDot] = createSignal(false);
        return (
          <Flex vertical gap="middle">
            <Space wrap align="center">
              <span>pending:</span>
              <Switch checked={showPending()} onChange={(v) => setShowPending(v)} />
              <span>reverse:</span>
              <Switch checked={reverse()} onChange={(v) => setReverse(v)} />
              <span>{t("自定义 pendingDot：", "Custom pendingDot:")}</span>
              <Switch checked={customDot()} onChange={(v) => setCustomDot(v)} />
            </Space>
            <Timeline
              reverse={reverse()}
              pending={
                showPending() ? t("正在分发至边缘节点…", "Deploying to edge nodes...") : false
              }
              pendingDot={customDot() ? <ClockIcon size={14} /> : undefined}
              items={[
                { content: t("构建成功 — 10:02", "Build passed — 10:02") },
                { content: t("单元测试通过 — 10:05", "Unit tests green — 10:05") },
                { content: t("镜像推送完成 — 10:08", "Container image pushed — 10:08") },
              ]}
            />
          </Flex>
        );
      },
    },
    {
      id: "modes-and-title",
      title: { zh: "排布模式、时间戳与 titleSpan", en: "Modes, Titles & titleSpan" },
      description: {
        zh: "支持 start / end / alternate 模式（兼容 left / right 别名），结合 title 切换为三列布局；可通过 titleSpan 控制标题列宽，并支持单项 placement 覆盖。",
        en: "Switch mode across start, end, and alternate (left/right aliases supported). Items with title trigger a 3-column layout where titleSpan sets the title column width.",
      },
      code: `import { createSignal } from "solid-js";
import { Flex, Segmented, Space, Timeline, type TimelineMode } from "@s-design/sui";

export function ModesTimelineDemo() {
  const [mode, setMode] = createSignal<TimelineMode>("alternate");
  const [span, setSpan] = createSignal<string | number>("120px");

  return (
    <Flex vertical gap="middle">
      <Space wrap align="center">
        <Segmented
          options={[
            { label: "start", value: "start" },
            { label: "alternate", value: "alternate" },
            { label: "end", value: "end" },
          ]}
          value={mode()}
          onChange={(v) => setMode(v as TimelineMode)}
        />
        <Segmented
          options={[
            { label: "96px", value: "96px" },
            { label: "120px", value: "120px" },
            { label: "160px", value: "160px" },
          ]}
          value={span()}
          onChange={(v) => setSpan(String(v))}
        />
      </Space>
      <Timeline
        mode={mode()}
        titleSpan={span()}
        items={[
          { title: "2026-01-01", content: "Kickoff & scope finalized" },
          { title: "2026-01-12", color: "green", content: "API schema frozen" },
          { title: "2026-01-24", color: "orange", placement: "end", content: "Security review (forced end)" },
          { title: "2026-02-01", color: "blue", content: "General availability" },
        ]}
      />
    </Flex>
  );
}`,
      render: () => {
        const [mode, setMode] = createSignal<"start" | "alternate" | "end">("alternate");
        const [span, setSpan] = createSignal<string>("default");
        return (
          <Flex vertical gap="middle">
            <Space wrap align="center">
              <Segmented
                options={[
                  { label: "start", value: "start" },
                  { label: "alternate", value: "alternate" },
                  { label: "end", value: "end" },
                ]}
                value={mode()}
                onChange={(v) => setMode(v as "start" | "alternate" | "end")}
              />
              <span>titleSpan:</span>
              <Segmented
                options={[
                  { label: t("默认", "Default"), value: "default" },
                  { label: "100px", value: "100px" },
                  { label: "150px", value: "150px" },
                ]}
                value={span()}
                onChange={(v) => setSpan(String(v))}
              />
            </Space>
            <Timeline
              mode={mode()}
              titleSpan={span() === "default" ? undefined : span()}
              items={[
                {
                  title: "2026-01-01",
                  content: t("项目启动并确认范围", "Kickoff & scope finalized"),
                },
                {
                  title: "2026-01-12",
                  color: "green",
                  content: t("API 契约冻结", "API schema frozen"),
                },
                {
                  title: "2026-01-24",
                  color: "orange",
                  placement: "end",
                  content: t("安全评审（强制 end 侧）", "Security review (forced end)"),
                },
                {
                  title: "2026-02-01",
                  color: "blue",
                  content: t("正式全面发布", "General availability"),
                },
              ]}
            />
          </Flex>
        );
      },
    },
    {
      id: "custom-icons",
      title: { zh: "自定义节点图标与单项加载态", en: "Custom Icons & Item Loading" },
      description: {
        zh: "通过 icon（或 dot 别名）替换为自定义图标，也可为单个节点设置 loading: true 显示内置旋转加载图标。",
        en: "Replace timeline dots via icon (or dot alias), or set loading: true on an individual item to render the built-in spinner.",
      },
      code: `import { Icon, Timeline } from "@s-design/sui";

export function CustomIconTimelineDemo() {
  return (
    <Timeline
      items={[
        {
          color: "green",
          icon: (
            <Icon viewBox="0 0 24 24" aria-label="done">
              <path d="M9 16.2L4.8 12l-1.4 1.4L9 19 21 7l-1.4-1.4L9 16.2z" />
            </Icon>
          ),
          content: "Order confirmed and paid",
        },
        {
          color: "blue",
          loading: true,
          content: "Packaging items at warehouse",
        },
        {
          color: "orange",
          icon: (
            <Icon viewBox="0 0 24 24" aria-label="pending">
              <path d="M12 2a10 10 0 1010 10A10 10 0 0012 2zm1 11h-5V7h2v4h3v2z" />
            </Icon>
          ),
          content: "Awaiting carrier pickup",
        },
      ]}
    />
  );
}`,
      render: () => (
        <Timeline
          items={[
            {
              color: "green",
              icon: <CheckCircleFilled size={16} />,
              content: t("订单已确认并完成支付", "Order confirmed and paid"),
            },
            {
              color: "blue",
              loading: true,
              content: t("仓库正在分拣打包", "Packaging items at warehouse"),
            },
            {
              color: "orange",
              icon: <ExclamationCircleFilled size={16} />,
              content: t("等待承运商揽收", "Awaiting carrier pickup"),
            },
            {
              color: "#722ed1",
              icon: <SparklesIcon size={15} />,
              content: t("预计明日送达", "Estimated delivery tomorrow"),
            },
          ]}
        />
      ),
    },
    {
      id: "custom-renderers",
      title: {
        zh: "自定义渲染器（dotRender / labelRender / contentRender）",
        en: "Custom Renderers",
      },
      description: {
        zh: "通过 dotRender、labelRender 与 contentRender 统一接管节点图标、标题与内容渲染，无需逐项重复拼接 JSX。",
        en: "Centralize dot, title, and content formatting across structured items using dotRender, labelRender, and contentRender.",
      },
      code: `import { Tag, Timeline, Typography } from "@s-design/sui";

const releases = [
  { key: "v2.1", title: "v2.1.0", content: "Added adaptiveHeight support", color: "green" },
  { key: "v2.0", title: "v2.0.0", content: "Migrated to SolidJS 2.0 signals", color: "blue" },
  { key: "v1.9", title: "v1.9.4", content: "Patched keyboard navigation focus", color: "orange" },
];

export function RendererTimelineDemo() {
  return (
    <Timeline
      items={releases}
      labelRender={({ item }) => <Tag color={item.color}>{item.title}</Tag>}
      contentRender={({ item, index }) => (
        <Typography.Text>
          #{index + 1} — {item.content}
        </Typography.Text>
      )}
    />
  );
}`,
      render: () => {
        const releases = [
          {
            key: "v2.1",
            title: "v2.1.0",
            content: t("新增走马灯自适应高度", "Added adaptiveHeight support"),
            color: "green",
          },
          {
            key: "v2.0",
            title: "v2.0.0",
            content: t("全面升级至 SolidJS 2.0 信号模型", "Migrated to SolidJS 2.0 signals"),
            color: "blue",
          },
          {
            key: "v1.9",
            title: "v1.9.4",
            content: t("修复键盘方向键焦点跳过问题", "Patched keyboard navigation focus"),
            color: "orange",
          },
        ];
        return (
          <Timeline
            items={releases}
            dotRender={({ item }) => (
              <span
                style={{
                  width: "12px",
                  height: "12px",
                  "border-radius": "3px",
                  background:
                    item.color === "green"
                      ? "var(--s-success)"
                      : item.color === "blue"
                        ? "var(--s-primary)"
                        : "var(--s-warning)",
                  display: "inline-block",
                }}
              />
            )}
            labelRender={({ item }) => <Tag color={item.color}>{item.title}</Tag>}
            contentRender={({ item, index }) => (
              <Typography.Text>
                {`#${index + 1} — `}
                {item.content}
              </Typography.Text>
            )}
          />
        );
      },
    },
    {
      id: "declarative-items",
      title: { zh: "声明式 Timeline.Item 用法", en: "Declarative Timeline.Item" },
      description: {
        zh: "当未传入 items 属性时，可使用 Timeline.Item 子组件声明节点，支持 dot、label 与丰富 JSX 内容。",
        en: "Compose nodes declaratively with Timeline.Item when the items prop is omitted, supporting dot, label, and rich JSX children.",
      },
      code: `import { Tag, Timeline } from "@s-design/sui";

export function DeclarativeTimelineDemo() {
  return (
    <Timeline>
      <Timeline.Item color="green" label="09:00">
        Draft reviewed by <Tag>Frontend</Tag>
      </Timeline.Item>
      <Timeline.Item color="blue" label="11:30">
        API integration completed
      </Timeline.Item>
      <Timeline.Item color="gray" label="14:00">
        Scheduled QA verification
      </Timeline.Item>
    </Timeline>
  );
}`,
      render: () => (
        <Timeline>
          <Timeline.Item color="green" label="09:00">
            {t("前端评审通过 ", "Draft reviewed by ")}
            <Tag color="green">Frontend</Tag>
          </Timeline.Item>
          <Timeline.Item color="blue" label="11:30" dot={<ClockIcon size={14} />}>
            {t("完成接口联调与错误处理", "API integration completed")}
          </Timeline.Item>
          <Timeline.Item color="gray" label="14:00">
            {t("计划进行 QA 回归验证", "Scheduled QA verification")}
          </Timeline.Item>
        </Timeline>
      ),
    },
    {
      id: "variant",
      title: { zh: "形态变体", en: "Variant" },
      description: {
        zh: "支持 outlined 与 filled 两种节点形态。",
        en: "Switch between outlined and filled dot variants.",
      },
      code: `import { Space, Timeline } from "@s-design/sui";

export function TimelineVariantDemo() {
  const items = [
    { content: "Create a services site 2015-09-01" },
    { content: "Solve initial network problems 2015-09-01", color: "green" },
  ];
  return (
    <Space size="large">
      <Timeline variant="outlined" items={items} />
      <Timeline variant="filled" items={items} />
    </Space>
  );
}`,
      render: () => {
        const items = [
          { content: "Create a services site 2015-09-01" },
          { content: "Solve initial network problems 2015-09-01", color: "green" },
        ];
        return (
          <Space size="large">
            <Timeline variant="outlined" items={items} />
            <Timeline variant="filled" items={items} />
          </Space>
        );
      },
    },
    {
      id: "filled-icon",
      title: { zh: "实心图标时间轴", en: "Filled Icon" },
      description: {
        zh: "在 filled 模式下展示自定义实心图标。",
        en: "Display custom filled icons in filled variant mode.",
      },
      code: `import { Timeline } from "@s-design/sui";
import { CheckCircleFilled, ExclamationCircleFilled } from "@icons";

export function TimelineFilledIconDemo() {
  return (
    <Timeline
      variant="filled"
      items={[
        { content: "Build passed", icon: <CheckCircleFilled size={14} />, color: "green" },
        { content: "Warning detected", icon: <ExclamationCircleFilled size={14} />, color: "orange" },
      ]}
    />
  );
}`,
      render: () => (
        <Timeline
          variant="filled"
          items={[
            { content: "Build passed", icon: <CheckCircleFilled size={14} />, color: "green" },
            {
              content: "Warning detected",
              icon: <ExclamationCircleFilled size={14} />,
              color: "orange",
            },
          ]}
        />
      ),
    },
    {
      id: "pending",
      title: { zh: "最后一个及排序", en: "Last Node and Reversing" },
      description: {
        zh: "通过 pending 展示进行中节点，配合 reverse 倒序排列。",
        en: "Use pending for an in-progress node and reverse to toggle ordering.",
      },
      code: `import { Timeline } from "@s-design/sui";

export function TimelinePendingDemo() {
  return (
    <Timeline
      pending="Recording..."
      reverse
      items={[
        { content: "Create a services site" },
        { content: "Solve initial network problems" },
      ]}
    />
  );
}`,
      render: () => (
        <Timeline
          pending="Recording..."
          reverse
          items={[
            { content: "Create a services site" },
            { content: "Solve initial network problems" },
          ]}
        />
      ),
    },
    {
      id: "alternate",
      title: { zh: "交替展现", en: "Alternate" },
      description: {
        zh: "内容在时间轴两侧交替出现。",
        en: "Alternate timeline entries on both sides of the axis.",
      },
      code: `import { Timeline } from "@s-design/sui";

export function TimelineAlternateDemo() {
  return (
    <Timeline
      mode="alternate"
      items={[
        { content: "Create a services site" },
        { content: "Solve initial network problems", color: "green" },
        { content: "Technical testing", color: "red" },
      ]}
    />
  );
}`,
      render: () => (
        <Timeline
          mode="alternate"
          items={[
            { content: "Create a services site" },
            { content: "Solve initial network problems", color: "green" },
            { content: "Technical testing", color: "red" },
          ]}
        />
      ),
    },
    {
      id: "horizontal",
      title: { zh: "水平时间轴", en: "Horizontal" },
      description: {
        zh: "设置 orientation='horizontal' 实现水平时间轴布局。",
        en: "Set orientation='horizontal' for horizontal timeline layout.",
      },
      code: `import { Timeline } from "@s-design/sui";

export function TimelineHorizontalDemo() {
  return (
    <Timeline
      orientation="horizontal"
      items={[
        { title: "Step 1", content: "Plan" },
        { title: "Step 2", content: "Build" },
        { title: "Step 3", content: "Ship" },
      ]}
    />
  );
}`,
      render: () => (
        <Timeline
          orientation="horizontal"
          items={[
            { title: "Step 1", content: "Plan" },
            { title: "Step 2", content: "Build" },
            { title: "Step 3", content: "Ship" },
          ]}
        />
      ),
    },
    {
      id: "custom",
      title: { zh: "自定义时间轴点", en: "Custom Dot" },
      description: {
        zh: "可以设置为图标或其他自定义元素。",
        en: "Set a node's icon to a custom icon or element.",
      },
      code: `import { Timeline } from "@s-design/sui";
import { ClockIcon } from "@icons";

export function TimelineCustomDemo() {
  return (
    <Timeline
      items={[
        { content: "Create a services site" },
        { content: "Technical testing", icon: <ClockIcon size={14} />, color: "red" },
      ]}
    />
  );
}`,
      render: () => (
        <Timeline
          items={[
            { content: "Create a services site" },
            { content: "Technical testing", icon: <ClockIcon size={14} />, color: "red" },
          ]}
        />
      ),
    },
    {
      id: "dot-render",
      title: { zh: "统一渲染节点点位", en: "dotRender Callback" },
      description: {
        zh: "通过 dotRender({ item, index }) 统一渲染点位图标，返回空值时回退到 item.icon。",
        en: "Use dotRender({ item, index }) to customize dots globally with fallback to item.icon.",
      },
      code: `import { Timeline } from "@s-design/sui";
import { CheckCircleFilled, ExclamationCircleFilled } from "@icons";

export function TimelineDotRenderDemo() {
  const items = [
    { content: "Done step", state: "done" },
    { content: "Warning step", state: "warn" },
    { content: "Default dot" },
  ];
  return (
    <Timeline
      items={items}
      dotRender={({ index }) => {
        if (items[index]?.state === "done") return <CheckCircleFilled size={14} />;
        if (items[index]?.state === "warn") return <ExclamationCircleFilled size={14} />;
        return undefined;
      }}
    />
  );
}`,
      render: () => {
        const items = [
          { content: "Done step", state: "done" },
          { content: "Warning step", state: "warn" },
          { content: "Default dot" },
        ];
        return (
          <Timeline
            items={items}
            dotRender={({ index }) => {
              if (items[index]?.state === "done") return <CheckCircleFilled size={14} />;
              if (items[index]?.state === "warn") return <ExclamationCircleFilled size={14} />;
              return undefined;
            }}
          />
        );
      },
    },
    {
      id: "sfc",
      title: { zh: "声明式子节点", en: "Declarative Items" },
      description: {
        zh: "使用 Timeline.Item 子组件声明时间轴节点。",
        en: "Declare timeline entries with Timeline.Item children.",
      },
      code: `import { Timeline } from "@s-design/sui";

export function TimelineSfcDemo() {
  return (
    <Timeline>
      <Timeline.Item>Step A</Timeline.Item>
      <Timeline.Item color="green">Step B</Timeline.Item>
    </Timeline>
  );
}`,
      render: () => (
        <Timeline>
          <Timeline.Item>Step A</Timeline.Item>
          <Timeline.Item color="green">Step B</Timeline.Item>
        </Timeline>
      ),
    },
    {
      id: "end",
      title: { zh: "右侧对齐", en: "End Aligned" },
      description: {
        zh: "设置 mode='end' 将内容展示在右侧（时间轴居右）。",
        en: "Use mode='end' to align timeline content on the end side.",
      },
      code: `import { Timeline } from "@s-design/sui";

export function TimelineEndDemo() {
  return (
    <Timeline
      mode="end"
      items={[
        { content: "Create a services site" },
        { content: "Solve initial network problems" },
      ]}
    />
  );
}`,
      render: () => (
        <Timeline
          mode="end"
          items={[
            { content: "Create a services site" },
            { content: "Solve initial network problems" },
          ]}
        />
      ),
    },
    {
      id: "title",
      title: { zh: "带标签时间轴", en: "With Title / Label" },
      description: {
        zh: "使用 title 在时间轴另一侧展示时间标签。",
        en: "Display date or stage labels on the opposite side via title.",
      },
      code: `import { Timeline } from "@s-design/sui";

export function TimelineTitleDemo() {
  return (
    <Timeline
      items={[
        { title: "2026-01-01", content: "Create a services site" },
        { title: "2026-02-01", content: "Solve initial network problems" },
      ]}
    />
  );
}`,
      render: () => (
        <Timeline
          items={[
            { title: "2026-01-01", content: "Create a services site" },
            { title: "2026-02-01", content: "Solve initial network problems" },
          ]}
        />
      ),
    },
    {
      id: "title-span",
      title: { zh: "自定义标题列宽", en: "Custom Title Span" },
      description: {
        zh: "使用 titleSpan 指定时间标签列的宽度。",
        en: "Control the width of the title column using titleSpan.",
      },
      code: `import { Timeline } from "@s-design/sui";

export function TimelineTitleSpanDemo() {
  return (
    <Timeline
      titleSpan={120}
      items={[
        { title: "09:00 AM", content: "Kickoff meeting" },
        { title: "11:30 AM", content: "Design review" },
      ]}
    />
  );
}`,
      render: () => (
        <Timeline
          titleSpan={120}
          items={[
            { title: "09:00 AM", content: "Kickoff meeting" },
            { title: "11:30 AM", content: "Design review" },
          ]}
        />
      ),
    },
    {
      id: "style-class",
      title: { zh: "自定义语义化样式", en: "Custom Semantic Styling" },
      description: {
        zh: "通过 classes 与 styles（对象或函数）定制 Timeline 各语义插槽。",
        en: "Customize Timeline semantic slots via object or function classes and styles.",
      },
      code: `import { Timeline } from "@s-design/sui";

export function TimelineStyleClassDemo() {
  return (
    <Timeline
      items={[
        { title: "T1", content: "Alpha" },
        { title: "T2", content: "Beta" },
      ]}
      styles={{
        itemTitle: { color: "#1677ff", "font-weight": "600" },
        itemContent: { "font-style": "italic" },
      }}
    />
  );
}`,
      render: () => (
        <Timeline
          items={[
            { title: "T1", content: "Alpha" },
            { title: "T2", content: "Beta" },
          ]}
          styles={{
            itemTitle: { color: "#1677ff", "font-weight": "600" },
            itemContent: { "font-style": "italic" },
          }}
        />
      ),
    },
    {
      id: "semantic",
      title: { zh: "语义化插槽结构", en: "Semantic Slots" },
      description: {
        zh: "展示 item、itemIcon、itemRail、itemHeader、itemTitle、itemContent 语义插槽的函数式样式。",
        en: "Demonstrates function-based semantic styles across Timeline item slots.",
      },
      code: `import { Timeline } from "@s-design/sui";

export function TimelineSemanticDemo() {
  return (
    <Timeline
      variant="filled"
      items={[
        { title: "Start", content: "Initialized" },
        { title: "Finish", content: "Deployed" },
      ]}
      styles={({ props }) => ({
        itemRail: { opacity: props.variant === "filled" ? "0.6" : "1" },
        itemIcon: { transform: "scale(1.15)" },
      })}
    />
  );
}`,
      render: () => (
        <Timeline
          variant="filled"
          items={[
            { title: "Start", content: "Initialized" },
            { title: "Finish", content: "Deployed" },
          ]}
          styles={({ props }) => ({
            itemRail: { opacity: props.variant === "filled" ? "0.6" : "1" },
            itemIcon: { transform: "scale(1.15)" },
          })}
        />
      ),
    },
    {
      id: "component-token",
      title: { zh: "自定义组件 Token", en: "Component Token" },
      description: {
        zh: "通过 ConfigProvider 主题变量与语义样式定制时间轴线条与节点样式。",
        en: "Customize Timeline rail and icon appearance using ConfigProvider theme tokens and semantic styles.",
      },
      code: `import { ConfigProvider, Timeline } from "@s-design/sui";

const items = [
  { content: "Create a services site 2015-09-01" },
  { content: "Solve initial network problems 2015-09-01" },
  { content: "Technical testing 2015-09-01" },
  { content: "Network problems being solved 2015-09-01" },
];

export function TimelineComponentTokenDemo() {
  return (
    <ConfigProvider theme={{ token: { colorPrimary: "#ff4d4f" } }}>
      <Timeline
        items={items}
        styles={{
          itemRail: { "border-color": "red", "border-inline-start-width": "4px" },
          itemIcon: { width: "16px", height: "16px", background: "yellow" },
        }}
      />
    </ConfigProvider>
  );
}`,
      render: () => (
        <ConfigProvider theme={{ token: { colorPrimary: "#ff4d4f" } }}>
          <Timeline
            items={[
              { content: "Create a services site 2015-09-01" },
              { content: "Solve initial network problems 2015-09-01" },
              { content: "Technical testing 2015-09-01" },
              { content: "Network problems being solved 2015-09-01" },
            ]}
            styles={{
              itemRail: { "border-color": "red", "border-inline-start-width": "4px" },
              itemIcon: { width: "16px", height: "16px", background: "yellow" },
            }}
          />
        </ConfigProvider>
      ),
    },
  ],
  props: [
    {
      name: "items",
      description: {
        zh: "时间轴节点数据数组（优先于 Timeline.Item 子节点）",
        en: "Timeline items array (overrides Timeline.Item children)",
      },
      type: "TimelineItemType[]",
    },
    {
      name: "mode",
      description: {
        zh: "节点与内容相对轴线的位置（left→start，right→end）",
        en: "Placement mode relative to the axis (left maps to start, right to end)",
      },
      type: '"left" | "alternate" | "right" | "start" | "end"',
      default: '"start"',
    },
    {
      name: "orientation",
      description: { zh: "时间轴排列方向", en: "Layout orientation" },
      type: '"vertical" | "horizontal"',
      default: '"vertical"',
    },
    {
      name: "variant",
      description: {
        zh: "默认圆点外观风格（空心描边 / 实心填充）",
        en: "Default dot appearance (outlined ring or filled circle)",
      },
      type: '"outlined" | "filled"',
      default: '"outlined"',
    },
    {
      name: "reverse",
      description: {
        zh: "是否倒序排列（包含 pending 节点一起反转）",
        en: "Reverse order of displayed items (including the pending node)",
      },
      type: "boolean",
      default: "false",
    },
    {
      name: "titleSpan",
      description: {
        zh: "三列垂直布局下的标题列宽，写入 --s-timeline-title-span（数字按 px 处理）",
        en: "Title column width in 3-column vertical layout via --s-timeline-title-span (numbers become px)",
      },
      type: "string | number",
    },
    {
      name: "pending",
      description: {
        zh: "在末尾追加虚线加载节点；传 true 时显示空内容加载项",
        en: "Appends a dashed loading item; true renders spinner only",
      },
      type: "JSX.Element | boolean",
    },
    {
      name: "pendingDot",
      description: {
        zh: "自定义 pending 节点的图标（缺省使用旋转 LoaderIcon）",
        en: "Custom icon for the pending node (defaults to spinning LoaderIcon)",
      },
      type: "JSX.Element",
    },
    {
      name: "dotRender",
      description: {
        zh: "全局自定义节点图标渲染函数（优先于 item.icon / dot 及 loading）",
        en: "Global dot renderer overriding item.icon/dot and loading spinner",
      },
      type: "(item: TimelineItemType, index: number) => JSX.Element",
    },
    {
      name: "labelRender",
      description: {
        zh: "全局自定义标题/时间戳渲染函数（优先于 item.title / label）",
        en: "Global title/label renderer overriding item.title/label",
      },
      type: "(item: TimelineItemType, index: number) => JSX.Element",
    },
    {
      name: "contentRender",
      description: {
        zh: "全局自定义内容渲染函数（优先于 item.content / children）",
        en: "Global content renderer overriding item.content/children",
      },
      type: "(item: TimelineItemType, index: number) => JSX.Element",
    },
    {
      name: "class",
      description: { zh: "根节点 <ol> 类名", en: "Root <ol> class name" },
      type: "string",
    },
    {
      name: "style",
      description: { zh: "根节点 <ol> 行内样式", en: "Root <ol> inline style" },
      type: "JSX.CSSProperties | string",
    },
    {
      name: "classes",
      description: { zh: "语义化插槽类名映射", en: "Semantic slot class name map" },
      type: "SemanticClassNames<TimelineSlots>",
    },
    {
      name: "styles",
      description: { zh: "语义化插槽样式映射", en: "Semantic slot inline style map" },
      type: "SemanticStyles<TimelineSlots>",
    },
  ],
  extraTables: [
    {
      id: "timeline-item-type",
      title: { zh: "TimelineItemType / Timeline.Item", en: "TimelineItemType / Timeline.Item" },
      description: {
        zh: "items 数组元素与声明式 Timeline.Item 共用同一套属性接口。",
        en: "Shared schema used by both items array entries and declarative Timeline.Item.",
      },
      props: [
        {
          name: "key",
          description: { zh: "可选节点键", en: "Optional node key" },
          type: "string | number",
        },
        {
          name: "color",
          description: {
            zh: "节点圆点颜色（预设 blue / red / green / gray / grey / orange 或任意 CSS 颜色）",
            en: "Dot color (preset keyword or any CSS color)",
          },
          type: "string",
          default: '"var(--s-primary)"',
        },
        {
          name: "content",
          description: {
            zh: "节点正文内容（优先于 children）",
            en: "Item body content (takes precedence over children)",
          },
          type: "JSX.Element",
        },
        {
          name: "children",
          description: {
            zh: "节点正文内容（未设置 content 时使用）",
            en: "Item body content (used when content is omitted)",
          },
          type: "JSX.Element",
        },
        {
          name: "title",
          description: {
            zh: "节点标题或时间戳（优先于 label）",
            en: "Item title or timestamp (takes precedence over label)",
          },
          type: "JSX.Element",
        },
        {
          name: "label",
          description: {
            zh: "节点时间戳标签（title 的兼容别名）",
            en: "Item timestamp label (alias of title)",
          },
          type: "JSX.Element",
        },
        {
          name: "icon",
          description: {
            zh: "自定义节点图标（优先于 dot）",
            en: "Custom node icon (takes precedence over dot)",
          },
          type: "JSX.Element",
        },
        {
          name: "dot",
          description: {
            zh: "自定义节点图标（icon 的兼容别名）",
            en: "Custom node dot icon (alias of icon)",
          },
          type: "JSX.Element",
        },
        {
          name: "loading",
          description: {
            zh: "是否显示旋转 LoaderIcon（未传自定义图标时生效）",
            en: "Show spinning LoaderIcon when no custom icon/dot is set",
          },
          type: "boolean",
          default: "false",
        },
        {
          name: "pending",
          description: {
            zh: "标记节点为虚线 pending 样式",
            en: "Marks item rail with dashed pending style",
          },
          type: "boolean",
          default: "false",
        },
        {
          name: "placement",
          description: {
            zh: "覆盖时间轴 mode，指定单项排布侧（优先于 position）",
            en: "Per-item side override (takes precedence over position)",
          },
          type: '"start" | "end" | "left" | "right"',
        },
        {
          name: "position",
          description: {
            zh: "指定单项排布侧（placement 的兼容别名）",
            en: "Per-item side override (alias of placement)",
          },
          type: '"start" | "end" | "left" | "right"',
        },
        {
          name: "class",
          description: { zh: "单项 <li> 类名", en: "Item <li> class name" },
          type: "string",
        },
        {
          name: "style",
          description: { zh: "单项 <li> 内联样式", en: "Item <li> inline style" },
          type: "JSX.CSSProperties",
        },
      ],
    },
  ],
  semanticSlots: [
    { slot: "root", description: { zh: "最外层 <ol> 容器", en: "Outer <ol> timeline element" } },
    {
      slot: "item",
      description: { zh: "单个事件 <li> 节点", en: "Individual event <li> element" },
    },
    {
      slot: "itemWrapper",
      description: { zh: "节点内部网格/弹性布局包装层", en: "Inner layout wrapper per item" },
    },
    {
      slot: "itemIcon",
      description: { zh: "节点圆点或自定义图标容器", en: "Dot or custom icon container" },
    },
    {
      slot: "itemSection",
      description: { zh: "标题与内容区域容器", en: "Section wrapping header and content" },
    },
    {
      slot: "itemHeader",
      description: {
        zh: "标题外层容器（有标题时渲染）",
        en: "Header wrapper rendered when title exists",
      },
    },
    {
      slot: "itemTitle",
      description: { zh: "标题/时间戳文本元素", en: "Title or timestamp text node" },
    },
    {
      slot: "itemContent",
      description: { zh: "节点正文内容元素", en: "Item body content element" },
    },
    {
      slot: "itemRail",
      description: {
        zh: "连接相邻节点的轨道线（末项不渲染）",
        en: "Connecting rail line between nodes (omitted on last item)",
      },
    },
  ],
  designTokens: [
    {
      name: "--s-timeline-dot-color",
      description: {
        zh: "节点圆点与自定义图标前景色（每项动态写入）",
        en: "Per-item dot and icon color (set dynamically)",
      },
      type: "color",
      default: "var(--s-primary)",
    },
    {
      name: "--s-timeline-title-span",
      description: {
        zh: "垂直三列布局下的标题列宽（由 titleSpan 写入）",
        en: "Title column width for 3-column vertical mode",
      },
      type: "dimension",
      default: "minmax(0, 1fr)",
    },
    {
      name: "--s-color-split",
      description: {
        zh: "节点间连接线及虚线 pending 轨道色",
        en: "Connecting rail and dashed pending rail color",
      },
      type: "color",
      default: "rgba(5, 5, 5, 0.06)",
    },
    {
      name: "--s-color-bg-container",
      description: {
        zh: "空心圆点内部填充与自定义图标底色",
        en: "Hollow dot fill and custom icon backdrop",
      },
      type: "color",
      default: "#ffffff",
    },
    {
      name: "--s-color-text-secondary",
      description: { zh: "标题/时间戳文字颜色", en: "Title/timestamp text color" },
      type: "color",
      default: "rgba(0, 0, 0, 0.65)",
    },
    {
      name: "--s-primary",
      description: { zh: "默认及 blue 预设圆点色", en: "Default and blue preset dot color" },
      type: "color",
      default: "#1677ff",
    },
    {
      name: "--s-success",
      description: { zh: "green 预设圆点色", en: "green preset dot color" },
      type: "color",
      default: "#52c41a",
    },
    {
      name: "--s-warning",
      description: { zh: "orange 预设圆点色", en: "orange preset dot color" },
      type: "color",
      default: "#faad14",
    },
    {
      name: "--s-error",
      description: { zh: "red 预设圆点色", en: "red preset dot color" },
      type: "color",
      default: "#ff4d4f",
    },
  ],
  faq: [
    {
      question: {
        zh: "同时传入 titleSpan 和百分比/关键字值时轨道线会偏移吗？",
        en: "Should titleSpan use fixed lengths rather than keywords like auto?",
      },
      answer: {
        zh: '是的。样式表中轨道对齐公式为 calc(var(--s-timeline-title-span) + 12px + 7px)，因此请传入固定长度（如 120 或 "120px"）以确保圆点与轨道精确居中对齐。',
        en: 'Yes. The rail alignment rule computes calc(var(--s-timeline-title-span) + 12px + 7px), so pass a concrete length such as 120 or "120px" to keep the rail centered through each dot.',
      },
    },
    {
      question: {
        zh: "开启 reverse={true} 时 pending 节点会停在底部还是移到顶部？",
        en: "Where does the pending item appear when reverse={true}?",
      },
      answer: {
        zh: "移到顶部。组件先追加 pending 节点再执行 toReversed()，同时其相邻连接线保持虚线样式。",
        en: "At the top. Timeline appends the pending node before calling toReversed(), and preserves the dashed rail style.",
      },
    },
    {
      question: {
        zh: "dotRender 与单项 loading: true 同时存在时谁优先生效？",
        en: "Which takes priority if both dotRender and item.loading are set?",
      },
      answer: {
        zh: "dotRender 优先生效。只有当 customIcon（dotRender 或 item.icon / item.dot）为空值时才会回退渲染旋转 LoaderIcon。",
        en: "dotRender wins. The spinning LoaderIcon only renders when no custom icon (from dotRender, item.icon, or item.dot) is returned.",
      },
    },
  ],
};
