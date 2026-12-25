import { createSignal, For } from "solid-js";
import {
  Alert,
  Button,
  Card,
  Drawer,
  Flex,
  message,
  Segmented,
  Space,
  Spin,
  Watermark,
} from "@sui";
import type { DrawerPlacement } from "@sui";
import { SparklesIcon } from "_utils/icons";
import { t } from "../state";
import { modalDoc } from "./components/modal";
import { notificationDoc } from "./components/notification";
import { popconfirmDoc } from "./components/popconfirm";
import { progressDoc } from "./components/progress";
import { resultDoc } from "./components/result";
import { skeletonDoc } from "./components/skeleton";
import type { ComponentDoc } from "./types";

const WATERMARK_SVG =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="120" height="32" viewBox="0 0 120 32"><rect x="2" y="6" width="20" height="20" rx="5" fill="#1677ff" fill-opacity="0.28"/><text x="12" y="21" font-family="sans-serif" font-size="13" font-weight="700" text-anchor="middle" fill="#1677ff" fill-opacity="0.45">s</text><text x="30" y="21" font-family="sans-serif" font-size="14" font-weight="600" fill="#888" fill-opacity="0.45">sui UI</text></svg>`
  );

function CounterSample(props: { label: string }) {
  const [count, setCount] = createSignal(0);
  return (
    <Space align="center">
      <span>
        {props.label}: <strong>{count()}</strong>
      </span>
      <Button size="small" onClick={() => setCount((c) => c + 1)}>
        +1
      </Button>
    </Space>
  );
}

function openManualMessageHandle() {
  const hide = message.loading({
    content: t("将在 2.5 秒后通过句柄关闭", "Closing via returned handle in 2.5s"),
    duration: 0,
  });
  window.setTimeout(() => {
    hide();
    message.success(t("已通过句柄关闭", "Closed programmatically via handle"));
  }, 2500);
}

export const feedbackDocs: ComponentDoc[] = [
  {
    name: "Alert",
    slug: "alert",
    category: "feedback",
    title: { zh: "警告提示", en: "Alert" },
    description: {
      zh: "静态呈现的警告提示横幅，支持四种语义、图标与描述、自定义图标、可关闭/文本关闭与平滑收起、顶部通栏 Banner 及右侧操作区。",
      en: "Inline alert banner with 4 types, icons/descriptions, custom icons, closable/closeText collapse animations, edge-to-edge banners, and action slots.",
    },
    whenToUse: {
      zh: [
        "当某个页面需要向用户显示警告、成功、错误或普通提示信息时。",
        "非浮层的静态展现形式，始终展现且不会自动消失，可由用户点击关闭。",
        "需要配合辅助描述、状态图标或快捷操作按钮引导用户处理问题时。",
      ],
      en: [
        "When you need to show warning, success, error, or informational alerts inline on a page.",
        "When you need a persistent static notice that does not auto-dismiss and can be closed by the user.",
        "When pairing status icons, detailed descriptions, or quick actions helps users resolve an issue.",
      ],
    },
    demos: [
      {
        id: "types",
        title: { zh: "四种类型", en: "Four Types" },
        description: {
          zh: "info / success / warning / error 对应 Antd 5 柔和底色。",
          en: "Soft Antd 5 surface tints for info, success, warning, and error.",
        },
        code: `import { Alert, Flex } from "sui";

export function AlertTypesDemo() {
  return (
    <Flex vertical gap="small">
      <Alert type="success" title="Success Text" />
      <Alert type="info" title="Info Text" />
      <Alert type="warning" title="Warning Text" />
      <Alert type="error" title="Error Text" />
    </Flex>
  );
}`,
        render: () => (
          <Flex vertical gap="small">
            <Alert type="success" title={t("操作成功提示", "Success Text")} />
            <Alert type="info" title={t("普通信息提示", "Info Text")} />
            <Alert type="warning" title={t("警告信息提示", "Warning Text")} />
            <Alert type="error" title={t("错误提示信息", "Error Text")} />
          </Flex>
        ),
      },
      {
        id: "description-icon",
        title: { zh: "图标与辅助描述", en: "Icon & Description" },
        description: {
          zh: "showIcon 展示实心状态图标，搭配 description 提供更详尽的上下文解释。",
          en: "Pair showIcon filled icons with descriptive copy for richer feedback.",
        },
        code: `import { Alert, Flex } from "sui";

export function AlertDescriptionIconDemo() {
  return (
    <Flex vertical gap="small">
      <Alert
        type="info"
        showIcon
        title="Powered by SolidJS 2.0"
        description="Fine-grained reactivity powered by split createEffect."
      />
      <Alert
        type="success"
        showIcon
        title="Theme tokens applied"
        description="All surfaces updated reactively through CSS variables."
      />
      <Alert
        type="warning"
        showIcon
        title="Storage approaching limit"
        description="Clean up archived artifacts before reaching 90% capacity."
      />
      <Alert
        type="error"
        showIcon
        title="Deployment failed"
        description="Check the build logs and verify environment variables before retrying."
      />
    </Flex>
  );
}`,
        render: () => (
          <Flex vertical gap="small">
            <Alert
              type="info"
              showIcon
              title={t("系统已更新至 SolidJS 2.0", "Powered by SolidJS 2.0")}
              description={t(
                "细粒度响应式与 Split createEffect 让渲染更高效。",
                "Fine-grained reactivity powered by split createEffect."
              )}
            />
            <Alert
              type="success"
              showIcon
              title={t("主题配置已应用", "Theme tokens applied")}
              description={t(
                "所有组件颜色与圆角均已通过 CSS 变量同步更新。",
                "All surfaces updated reactively through CSS variables."
              )}
            />
            <Alert
              type="warning"
              showIcon
              title={t("存储空间即将耗尽", "Storage approaching limit")}
              description={t(
                "请在达到 90% 容量上限前清理历史构建产物。",
                "Clean up archived artifacts before reaching 90% capacity."
              )}
            />
            <Alert
              type="error"
              showIcon
              title={t("部署失败", "Deployment failed")}
              description={t(
                "请检查构建日志并确认环境变量配置后重试。",
                "Check the build logs and verify environment variables before retrying."
              )}
            />
          </Flex>
        ),
      },
      {
        id: "closable",
        title: { zh: "可关闭与自定义关闭（含重置）", en: "Closable & Custom Close" },
        description: {
          zh: "关闭时触发平滑收起动画并回调 afterClose，支持对象形式配置 aria-label / closeIcon 或使用 closeText。",
          en: "Smooth CSS grid collapse animation firing afterClose, supporting closable object config or closeText.",
        },
        code: `import { createSignal, For } from "solid-js";
import { Alert, Button, Flex, message } from "sui";

export function AlertClosableDemo() {
  const [key, setKey] = createSignal(0);

  return (
    <Flex vertical gap="small">
      <For each={[key()]}>
        {() => (
          <Flex vertical gap="small">
            <Alert
              type="warning"
              showIcon
              closable={{ "aria-label": "Dismiss warning" }}
              title="Click × to collapse and dismiss"
              afterClose={() => message.info("Alert dismissed")}
            />
            <Alert
              type="error"
              showIcon
              closeText="Close Now"
              title="Custom closeText button"
              onClose={() => message.success("Closed with custom text")}
            />
          </Flex>
        )}
      </For>
      <div>
        <Button size="small" onClick={() => setKey((k) => k + 1)}>
          Restore Alerts
        </Button>
      </div>
    </Flex>
  );
}`,
        render: () => {
          const [key, setKey] = createSignal(0);
          return (
            <Flex vertical gap="small">
              <For each={[key()]}>
                {() => (
                  <Flex vertical gap="small">
                    <Alert
                      type="warning"
                      showIcon
                      closable={{ "aria-label": t("关闭警告提示", "Dismiss warning") }}
                      title={t("点击右侧 × 平滑关闭", "Click × to collapse and dismiss")}
                      afterClose={() => message.info(t("Alert 已卸载", "Alert dismissed"))}
                    />
                    <Alert
                      type="error"
                      showIcon
                      closeText={t("立即关闭", "Close Now")}
                      title={t("使用 closeText 替代图标", "Custom closeText button")}
                      onClose={() =>
                        message.success(t("已通过文本按钮关闭", "Closed with custom text"))
                      }
                    />
                  </Flex>
                )}
              </For>
              <div>
                <Button size="small" onClick={() => setKey((k) => k + 1)}>
                  {t("重置已关闭提示", "Restore Alerts")}
                </Button>
              </div>
            </Flex>
          );
        },
      },
      {
        id: "custom-icon",
        title: { zh: "自定义图标", en: "Custom Icon" },
        description: {
          zh: "通过 icon 属性替换默认实心状态图标，仍受 showIcon 控制显示。",
          en: "Override the default status icon via icon when showIcon is enabled.",
        },
        code: `import { Alert } from "sui";

function SparkIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
      <path d="M12 3l1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2L12 3z" />
    </svg>
  );
}

export function AlertCustomIconDemo() {
  return (
    <Alert
      type="info"
      showIcon
      icon={<SparkIcon />}
      title="Smart tips enabled"
      description="Custom icons inherit the semantic alert color automatically."
    />
  );
}`,
        render: () => (
          <Alert
            type="info"
            showIcon
            icon={<SparklesIcon size={16} />}
            title={t("智能提示已开启", "Smart tips enabled")}
            description={t(
              "自定义图标会自动继承当前 Alert 语义类型的颜色。",
              "Custom icons inherit the semantic alert color automatically."
            )}
          />
        ),
      },
      {
        id: "banner",
        title: { zh: "顶部通栏 Banner", en: "Banner Mode" },
        description: {
          zh: "无边框直角设计，未指定 type 与 showIcon 时默认 warning 并显示图标。",
          en: "Edge-to-edge banner defaulting to warning with icon unless overridden.",
        },
        code: `import { Alert, Flex } from "sui";

export function AlertBannerDemo() {
  return (
    <Flex vertical gap="small">
      <Alert banner title="Maintenance scheduled for 23:00 tonight." />
      <Alert
        banner
        type="info"
        closable
        title="Version 0.1.0 is now available!"
      />
    </Flex>
  );
}`,
        render: () => (
          <Flex vertical gap="small">
            <Alert
              banner
              title={t(
                "系统将于今晚 23:00 进行例行维护。",
                "Maintenance scheduled for 23:00 tonight."
              )}
            />
            <Alert
              banner
              type="info"
              closable
              title={t("新版本 0.1.0 已发布！", "Version 0.1.0 is now available!")}
            />
          </Flex>
        ),
      },
      {
        id: "action",
        title: { zh: "右侧操作按钮", en: "Custom Action" },
        description: {
          zh: "通过 action 插槽在提示条右侧放置按钮或按钮组。",
          en: "Embed action controls directly inside the alert bar via the action prop.",
        },
        code: `import { Alert, Button, Flex, message, Space } from "sui";

export function AlertActionDemo() {
  return (
    <Flex vertical gap="small">
      <Alert
        type="success"
        showIcon
        title="Config published"
        action={
          <Button size="small" type="text" onClick={() => message.info("Undo triggered")}>
            UNDO
          </Button>
        }
      />
      <Alert
        type="error"
        showIcon
        title="Certificate expiring"
        description="Renew within 7 days to avoid downtime."
        action={
          <Space direction="vertical" size="small">
            <Button size="small" danger type="primary" onClick={() => message.success("Renewal started")}>
              Renew
            </Button>
            <Button size="small" danger onClick={() => message.info("Opening certificate details")}>
              Details
            </Button>
          </Space>
        }
      />
    </Flex>
  );
}`,
        render: () => (
          <Flex vertical gap="small">
            <Alert
              type="success"
              showIcon
              title={t("配置已发布", "Config published")}
              action={
                <Button
                  size="small"
                  type="text"
                  onClick={() => message.info(t("已触发撤销", "Undo triggered"))}
                >
                  {t("撤销", "UNDO")}
                </Button>
              }
            />
            <Alert
              type="error"
              showIcon
              title={t("证书即将过期", "Certificate expiring")}
              description={t("请在 7 天内完成更新。", "Renew within 7 days to avoid downtime.")}
              action={
                <Space direction="vertical" size="small">
                  <Button
                    size="small"
                    danger
                    type="primary"
                    onClick={() => message.success(t("已发起续期", "Renewal started"))}
                  >
                    {t("立即续期", "Renew")}
                  </Button>
                  <Button
                    size="small"
                    danger
                    onClick={() => message.info(t("查看证书详情", "Opening certificate details"))}
                  >
                    {t("详情", "Details")}
                  </Button>
                </Space>
              }
            />
          </Flex>
        ),
      },
      {
        id: "semantic",
        title: { zh: "语义化样式定制", en: "Semantic Classes & Styles" },
        description: {
          zh: "通过 styles / classes 精准控制 root、icon、title、description、action 与 close 插槽。",
          en: "Target root, icon, title, description, action, and close slots cleanly with classes and styles.",
        },
        code: `import { Alert, Button, message } from "sui";

export function AlertSemanticDemo() {
  return (
    <Alert
      type="info"
      showIcon
      title="Semantic slot styling"
      description="Customize internal regions without fragile descendant CSS selectors."
      action={
        <Button size="small" type="primary" onClick={() => message.info("Action clicked")}>
          Got it
        </Button>
      }
      styles={{
        root: { "border-style": "dashed" },
        title: { "font-weight": 600 },
        description: { opacity: 0.85 },
      }}
    />
  );
}`,
        render: () => (
          <Alert
            type="info"
            showIcon
            title={t("语义化插槽样式定制", "Semantic slot styling")}
            description={t(
              "无需依赖脆弱的后代选择器，即可定制内部各个区域样式。",
              "Customize internal regions without fragile descendant CSS selectors."
            )}
            action={
              <Button
                size="small"
                type="primary"
                onClick={() => message.info(t("点击了操作按钮", "Action clicked"))}
              >
                {t("知道了", "Got it")}
              </Button>
            }
            styles={{
              root: { "border-style": "dashed" },
              title: { "font-weight": 600 },
              description: { opacity: 0.85 },
            }}
          />
        ),
      },
    ],
    props: [
      {
        name: "type",
        description: {
          zh: "指定警告提示的样式（banner 为 true 时默认为 'warning'）",
          en: "Alert variant (defaults to 'warning' when banner is true)",
        },
        type: "'success' | 'info' | 'warning' | 'error'",
        default: "'info'",
      },
      {
        name: "title",
        description: { zh: "警告提示内容", en: "Alert heading" },
        type: "JSX.Element",
      },
      {
        name: "message",
        description: { zh: "警告提示内容（title 别名）", en: "Alert heading (alias for title)" },
        type: "JSX.Element",
      },
      {
        name: "description",
        description: { zh: "警告提示的辅助性文字介绍", en: "Additional description text" },
        type: "JSX.Element",
      },
      {
        name: "showIcon",
        description: {
          zh: "是否显示辅助图标（banner 为 true 时默认为 true）",
          en: "Show status icon (defaults to true when banner is true)",
        },
        type: "boolean",
        default: "false",
      },
      {
        name: "icon",
        description: {
          zh: "自定义图标，showIcon 为 true 时有效",
          en: "Custom icon node when showIcon is true",
        },
        type: "JSX.Element",
      },
      {
        name: "closable",
        description: {
          zh: "是否显示关闭按钮或关闭配置对象",
          en: "Whether Alert can be closed, or close config object",
        },
        type: "boolean | { closeIcon?: JSX.Element; 'aria-label'?: string }",
        default: "false",
      },
      {
        name: "closeIcon",
        description: { zh: "自定义关闭图标", en: "Custom close icon node" },
        type: "JSX.Element",
      },
      {
        name: "closeText",
        description: { zh: "自定义关闭按钮文案", en: "Custom close button text" },
        type: "JSX.Element",
      },
      {
        name: "banner",
        description: {
          zh: "是否用作顶部通栏公告",
          en: "Whether to display as edge-to-edge banner",
        },
        type: "boolean",
        default: "false",
      },
      {
        name: "action",
        description: { zh: "自定义操作项", en: "Custom action node" },
        type: "JSX.Element",
      },
      {
        name: "onClose",
        description: {
          zh: "关闭时触发的回调函数（调用 e.preventDefault() 可阻止关闭）",
          en: "Called when closing (call e.preventDefault() to cancel)",
        },
        type: "(e: MouseEvent) => void",
      },
      {
        name: "afterClose",
        description: {
          zh: "关闭动画结束后触发的回调函数",
          en: "Called after close animation completes",
        },
        type: "() => void",
      },
      {
        name: "class",
        description: { zh: "根节点自定义类名", en: "Additional class name for root element" },
        type: "string",
      },
      {
        name: "style",
        description: { zh: "根节点自定义内联样式", en: "Inline style for root element" },
        type: "JSX.CSSProperties | string",
      },
      {
        name: "classes",
        description: { zh: "语义化插槽类名映射", en: "Semantic slot class names" },
        type: "Partial<Record<AlertSlots, string>>",
      },
      {
        name: "styles",
        description: { zh: "语义化插槽样式映射", en: "Semantic slot inline styles" },
        type: "Partial<Record<AlertSlots, JSX.CSSProperties>>",
      },
    ],
    extraTables: [
      {
        id: "alert-closable-config",
        title: { zh: "closable 对象配置", en: "closable Object Config" },
        description: {
          zh: "当 closable 传入对象时支持以下字段：",
          en: "Supported fields when passing an object to closable:",
        },
        props: [
          {
            name: "closeIcon",
            description: {
              zh: "自定义关闭图标（优先级低于顶层 closeText 与 closeIcon）",
              en: "Custom close icon (overridden by top-level closeText and closeIcon)",
            },
            type: "JSX.Element",
          },
          {
            name: "'aria-label'",
            description: {
              zh: "关闭按钮的无障碍标签（默认使用当前 Locale 文案）",
              en: "Accessible label for close button (falls back to locale close text)",
            },
            type: "string",
          },
        ],
      },
    ],
    semanticSlots: [
      { slot: "root", description: { zh: "根容器", en: "Alert root" } },
      { slot: "icon", description: { zh: "图标容器", en: "Status icon wrapper" } },
      { slot: "content", description: { zh: "内容区域", en: "Content container" } },
      { slot: "title", description: { zh: "标题文本", en: "Title element" } },
      { slot: "description", description: { zh: "描述文本", en: "Description element" } },
      { slot: "action", description: { zh: "操作区", en: "Action wrapper" } },
      { slot: "close", description: { zh: "关闭按钮", en: "Close button" } },
    ],
    designTokens: [
      {
        name: "--s-radius-lg",
        description: { zh: "Alert 圆角", en: "Alert border radius" },
        type: "string",
        default: "calc(var(--s-radius) + 2px)",
      },
      {
        name: "--s-color-text",
        description: { zh: "标题与描述文本颜色", en: "Heading and description text color" },
        type: "string",
        default: "rgba(0, 0, 0, 0.88)",
      },
      {
        name: "--s-color-icon",
        description: { zh: "关闭图标默认颜色", en: "Close icon color" },
        type: "string",
        default: "rgba(0, 0, 0, 0.45)",
      },
      {
        name: "--s-color-icon-hover",
        description: { zh: "关闭图标悬停颜色", en: "Close icon hover color" },
        type: "string",
        default: "rgba(0, 0, 0, 0.88)",
      },
      {
        name: "--s-info",
        description: { zh: "info 类型图标色", en: "Info icon color" },
        type: "string",
        default: "#1677ff",
      },
      {
        name: "--s-info-bg",
        description: { zh: "info 类型背景色", en: "Info background color" },
        type: "string",
        default: "#e6f4ff",
      },
      {
        name: "--s-info-border",
        description: { zh: "info 类型边框色", en: "Info border color" },
        type: "string",
        default: "#91caff",
      },
      {
        name: "--s-success",
        description: { zh: "success 类型图标色", en: "Success icon color" },
        type: "string",
        default: "#52c41a",
      },
      {
        name: "--s-success-bg",
        description: { zh: "success 类型背景色", en: "Success background color" },
        type: "string",
        default: "#f6ffed",
      },
      {
        name: "--s-success-border",
        description: { zh: "success 类型边框色", en: "Success border color" },
        type: "string",
        default: "#b7eb8f",
      },
      {
        name: "--s-warning",
        description: { zh: "warning 类型图标色", en: "Warning icon color" },
        type: "string",
        default: "#faad14",
      },
      {
        name: "--s-warning-bg",
        description: { zh: "warning 类型背景色", en: "Warning background color" },
        type: "string",
        default: "#fffbe6",
      },
      {
        name: "--s-warning-border",
        description: { zh: "warning 类型边框色", en: "Warning border color" },
        type: "string",
        default: "#ffe58f",
      },
      {
        name: "--s-error",
        description: { zh: "error 类型图标色", en: "Error icon color" },
        type: "string",
        default: "#ff4d4f",
      },
      {
        name: "--s-error-bg",
        description: { zh: "error 类型背景色", en: "Error background color" },
        type: "string",
        default: "#fff2f0",
      },
      {
        name: "--s-error-border",
        description: { zh: "error 类型边框色", en: "Error border color" },
        type: "string",
        default: "#ffccc7",
      },
    ],
    faq: [
      {
        question: {
          zh: "title 与 message 同时传入时哪个生效？",
          en: "Which takes precedence when both title and message are provided?",
        },
        answer: {
          zh: "组件内部通过 props.title ?? props.message 取值，title 优先级更高；推荐统一使用 title。",
          en: "Alert evaluates props.title ?? props.message, so title wins. Prefer title for new code.",
        },
      },
      {
        question: {
          zh: "如何在关闭前进行拦截？",
          en: "How can I prevent an Alert from closing?",
        },
        answer: {
          zh: "在 onClose(e) 回调中调用 e.preventDefault()，Alert 将不会触发收起动画或 unmount。",
          en: "Call e.preventDefault() inside onClose(e) to cancel both the collapse animation and dismissal.",
        },
      },
      {
        question: {
          zh: "关闭按钮渲染优先级是什么？",
          en: "What is the precedence order for close button content?",
        },
        answer: {
          zh: "优先级从高到低为：closeText > closeIcon > closable.closeIcon > 默认 CloseIcon。同时设置 closable={false} 会彻底禁用关闭按钮。",
          en: "Precedence is closeText > closeIcon > closable.closeIcon > default CloseIcon. Passing closable={false} disables closing completely.",
        },
      },
    ],
  },
  {
    name: "Drawer",
    slug: "drawer",
    category: "feedback",
    title: { zh: "抽屉", en: "Drawer" },
    description: {
      zh: "基于原生 <dialog> Top Layer 的现代化抽屉，支持四个方向、关闭按钮位置、无遮罩与模糊配置、预设尺寸、骨架加载态、多层嵌套、容器内渲染与关闭销毁。",
      en: "Modern <dialog> top-layer drawer with 4 placements, close placement, mask/blur config, preset sizes, loading skeleton, nesting, inline container rendering, and destroyOnHidden.",
    },
    whenToUse: {
      zh: [
        "需要从屏幕边缘滑出临时面板处理表单、详情或设置，同时保留当前页面上下文时。",
        "内容较多不适合放入轻量气泡，但又不需要跳转到独立路由页面时。",
        "需要逐层展开详情（嵌套抽屉）或在局部容器内渲染侧边面板时。",
      ],
      en: [
        "When you need a slide-out edge panel for forms, details, or settings while preserving page context.",
        "When content is too rich for a popover but does not warrant navigating to a separate route.",
        "When layering progressive details with nested drawers or scoping a panel inside a container.",
      ],
    },
    demos: [
      {
        id: "basic-close",
        title: { zh: "基础抽屉与关闭图标位置", en: "Basic & Close Placement" },
        description: {
          zh: "默认关闭图标位于标题左侧 (start)，可通过 closable.placement 切换至右侧 (end)。",
          en: "Close icon sits before the title by default (start) or after it (end).",
        },
        code: `import { createSignal } from "solid-js";
import { Button, Drawer, message, Segmented, Space } from "sui";

export function DrawerBasicCloseDemo() {
  const [open, setOpen] = createSignal(false);
  const [place, setPlace] = createSignal<"start" | "end">("start");

  return (
    <Space wrap>
      <Segmented
        size="small"
        value={place()}
        onChange={(v) => setPlace(v as "start" | "end")}
        options={["start", "end"]}
      />
      <Button type="primary" onClick={() => setOpen(true)}>
        Open Drawer
      </Button>
      <Drawer
        open={open()}
        closable={{ placement: place() }}
        title="Basic Drawer"
        onClose={() => setOpen(false)}
        afterOpenChange={(nextOpen) => message.info(nextOpen ? "Drawer opened" : "Drawer closed")}
      >
        <p>Close button placement: {place()}. Press Escape or click mask to close.</p>
      </Drawer>
    </Space>
  );
}`,
        render: () => {
          const [open, setOpen] = createSignal(false);
          const [place, setPlace] = createSignal<"start" | "end">("start");
          return (
            <Space wrap>
              <Segmented
                size="small"
                value={place()}
                onChange={(v) => setPlace(v as "start" | "end")}
                options={["start", "end"]}
              />
              <Button type="primary" onClick={() => setOpen(true)}>
                {t("打开抽屉", "Open Drawer")}
              </Button>
              <Drawer
                open={open()}
                closable={{ placement: place() }}
                title={t("基础抽屉", "Basic Drawer")}
                onClose={() => setOpen(false)}
                afterOpenChange={(nextOpen) =>
                  message.info(
                    nextOpen ? t("抽屉已打开", "Drawer opened") : t("抽屉已关闭", "Drawer closed")
                  )
                }
              >
                <p>
                  {t(
                    `关闭按钮位置：${place()}。支持 Escape 与点击遮罩关闭。`,
                    `Close button placement: ${place()}. Press Escape or click mask to close.`
                  )}
                </p>
              </Drawer>
            </Space>
          );
        },
      },
      {
        id: "placements",
        title: { zh: "四个弹出方向", en: "Placements" },
        description: {
          zh: "支持 top / right / bottom / left 四个滑出方向。",
          en: "Slide in from top, right, bottom, or left edges.",
        },
        code: `import { createSignal } from "solid-js";
import { Button, Drawer, Flex, Segmented } from "sui";
import type { DrawerPlacement } from "sui";

export function DrawerPlacementsDemo() {
  const [open, setOpen] = createSignal(false);
  const [placement, setPlacement] = createSignal<DrawerPlacement>("right");

  return (
    <Flex vertical gap="middle">
      <Segmented
        value={placement()}
        onChange={(v) => setPlacement(v as DrawerPlacement)}
        options={["right", "left", "top", "bottom"]}
      />
      <div>
        <Button type="primary" onClick={() => setOpen(true)}>
          Open Drawer ({placement()})
        </Button>
      </div>
      <Drawer
        open={open()}
        placement={placement()}
        title="Placement Preview"
        onClose={() => setOpen(false)}
      >
        <p style={{ margin: 0 }}>
          Rendered in the browser Top Layer via native &lt;dialog&gt;.showModal().
        </p>
      </Drawer>
    </Flex>
  );
}`,
        render: () => {
          const [open, setOpen] = createSignal(false);
          const [placement, setPlacement] = createSignal<DrawerPlacement>("right");
          return (
            <Flex vertical gap="middle">
              <Segmented
                value={placement()}
                onChange={(v) => setPlacement(v as DrawerPlacement)}
                options={["right", "left", "top", "bottom"]}
              />
              <div>
                <Button type="primary" onClick={() => setOpen(true)}>
                  {t("打开抽屉", "Open Drawer")} ({placement()})
                </Button>
              </div>
              <Drawer
                open={open()}
                placement={placement()}
                title={t("方向预览", "Placement Preview")}
                onClose={() => setOpen(false)}
              >
                <p style={{ margin: 0 }}>
                  {t(
                    "当前基于原生 <dialog>.showModal() 渲染于 Top Layer。",
                    "Rendered in the browser Top Layer via native <dialog>.showModal()."
                  )}
                </p>
              </Drawer>
            </Flex>
          );
        },
      },
      {
        id: "extra-footer-mask",
        title: { zh: "Extra、Footer 与遮罩配置", en: "Extra, Footer & Mask Options" },
        description: {
          zh: "展示头部扩展区、底部操作栏，以及 mask={false} 无遮罩或 mask={{ blur: false, closable: false }} 对象配置。",
          en: "Combine extra actions, footer buttons, maskless mode, or mask object options for blur and closable.",
        },
        code: `import { createSignal } from "solid-js";
import { Alert, Button, Drawer, message, Space } from "sui";

export function DrawerExtraFooterMaskDemo() {
  const [open, setOpen] = createSignal(false);
  const [mode, setMode] = createSignal<"modal" | "noBlur" | "maskless">("modal");

  const maskConfig = () => {
    if (mode() === "maskless") return false;
    if (mode() === "noBlur") return { blur: false, closable: false };
    return true;
  };

  return (
    <Space wrap>
      <Button
        type="primary"
        onClick={() => {
          setMode("modal");
          setOpen(true);
        }}
      >
        With Footer
      </Button>
      <Button
        onClick={() => {
          setMode("noBlur");
          setOpen(true);
        }}
      >
        No Blur &amp; Locked Mask
      </Button>
      <Button
        onClick={() => {
          setMode("maskless");
          setOpen(true);
        }}
      >
        Maskless
      </Button>
      <Drawer
        open={open()}
        mask={maskConfig()}
        title="Preferences"
        extra={
          <Button size="small" type="text" onClick={() => message.info("Preferences reset")}>
            Reset
          </Button>
        }
        onClose={() => setOpen(false)}
        footer={
          <>
            <Button onClick={() => setOpen(false)}>Cancel</Button>
            <Button
              type="primary"
              onClick={() => {
                setOpen(false);
                message.success("Saved");
              }}
            >
              Save
            </Button>
          </>
        }
      >
        <Alert
          type="info"
          showIcon
          title={
            mode() === "maskless"
              ? "Mask disabled — page stays interactive"
              : mode() === "noBlur"
                ? "Blur disabled and mask click disabled"
                : "Standard modal backdrop with blur"
          }
        />
      </Drawer>
    </Space>
  );
}`,
        render: () => {
          const [open, setOpen] = createSignal(false);
          const [mode, setMode] = createSignal<"modal" | "noBlur" | "maskless">("modal");
          const maskConfig = () => {
            if (mode() === "maskless") return false;
            if (mode() === "noBlur") return { blur: false, closable: false };
            return true;
          };
          return (
            <Space wrap>
              <Button
                type="primary"
                onClick={() => {
                  setMode("modal");
                  setOpen(true);
                }}
              >
                {t("带 Footer 抽屉", "With Footer")}
              </Button>
              <Button
                onClick={() => {
                  setMode("noBlur");
                  setOpen(true);
                }}
              >
                {t("无模糊且禁点遮罩", "No Blur & Locked Mask")}
              </Button>
              <Button
                onClick={() => {
                  setMode("maskless");
                  setOpen(true);
                }}
              >
                {t("无遮罩抽屉", "Maskless")}
              </Button>
              <Drawer
                open={open()}
                mask={maskConfig()}
                title={t("工作区偏好", "Preferences")}
                extra={
                  <Button
                    size="small"
                    type="text"
                    onClick={() => message.info(t("已重置偏好", "Preferences reset"))}
                  >
                    {t("重置", "Reset")}
                  </Button>
                }
                onClose={() => setOpen(false)}
                footer={
                  <>
                    <Button onClick={() => setOpen(false)}>{t("取消", "Cancel")}</Button>
                    <Button
                      type="primary"
                      onClick={() => {
                        setOpen(false);
                        message.success(t("已保存", "Saved"));
                      }}
                    >
                      {t("保存", "Save")}
                    </Button>
                  </>
                }
              >
                <Alert
                  type="info"
                  showIcon
                  title={
                    mode() === "maskless"
                      ? t(
                          "当前无遮罩，可与背后页面继续交互",
                          "Mask disabled — page stays interactive"
                        )
                      : mode() === "noBlur"
                        ? t(
                            "已关闭背景模糊且禁止点击遮罩关闭",
                            "Blur disabled and mask click disabled"
                          )
                        : t("标准模态毛玻璃遮罩抽屉", "Standard modal backdrop with blur")
                  }
                />
              </Drawer>
            </Space>
          );
        },
      },
      {
        id: "sizes",
        title: { zh: "预设宽度 (378px / 736px)", en: "Preset Sizes" },
        description: {
          zh: "Antd 5 标准 default (378px) 与 large (736px)。",
          en: "Exact Antd 5 default (378px) and large (736px) preset sizes.",
        },
        code: `import { createSignal } from "solid-js";
import { Button, Drawer, Space } from "sui";

export function DrawerSizesDemo() {
  const [open, setOpen] = createSignal(false);
  const [size, setSize] = createSignal<"default" | "large">("default");

  return (
    <Space>
      <Button
        onClick={() => {
          setSize("default");
          setOpen(true);
        }}
      >
        Default (378px)
      </Button>
      <Button
        type="primary"
        onClick={() => {
          setSize("large");
          setOpen(true);
        }}
      >
        Large (736px)
      </Button>
      <Drawer
        open={open()}
        size={size()}
        title={\`\${size()} Drawer\`}
        onClose={() => setOpen(false)}
      >
        <p>Drawer width preset: {size()}.</p>
      </Drawer>
    </Space>
  );
}`,
        render: () => {
          const [open, setOpen] = createSignal(false);
          const [sz, setSz] = createSignal<"default" | "large">("default");
          return (
            <Space>
              <Button
                onClick={() => {
                  setSz("default");
                  setOpen(true);
                }}
              >
                Default (378px)
              </Button>
              <Button
                type="primary"
                onClick={() => {
                  setSz("large");
                  setOpen(true);
                }}
              >
                Large (736px)
              </Button>
              <Drawer
                open={open()}
                size={sz()}
                title={`${sz()} Drawer`}
                onClose={() => setOpen(false)}
              >
                <p>{t(`当前抽屉尺寸预设为 ${sz()}。`, `Drawer width preset: ${sz()}.`)}</p>
              </Drawer>
            </Space>
          );
        },
      },
      {
        id: "loading",
        title: { zh: "加载态骨架屏", en: "Loading Skeleton" },
        description: {
          zh: "打开抽屉模拟异步拉取，1.2 秒后展示内容。",
          en: "Displays skeleton lines while simulating asynchronous content loading.",
        },
        code: `import { createSignal } from "solid-js";
import { Button, Drawer } from "sui";

export function DrawerLoadingDemo() {
  const [open, setOpen] = createSignal(false);
  const [loading, setLoading] = createSignal(false);

  const show = () => {
    setOpen(true);
    setLoading(true);
    window.setTimeout(() => setLoading(false), 1200);
  };

  return (
    <>
      <Button type="primary" onClick={show}>
        Open with Loading
      </Button>
      <Drawer
        open={open()}
        loading={loading()}
        title="Async Detail"
        extra={
          <Button size="small" onClick={show}>
            Reload
          </Button>
        }
        onClose={() => setOpen(false)}
      >
        <p>Data loaded successfully!</p>
      </Drawer>
    </>
  );
}`,
        render: () => {
          const [open, setOpen] = createSignal(false);
          const [loading, setLoading] = createSignal(false);
          const show = () => {
            setOpen(true);
            setLoading(true);
            setTimeout(() => setLoading(false), 1200);
          };
          return (
            <>
              <Button type="primary" onClick={show}>
                {t("打开并加载", "Open with Loading")}
              </Button>
              <Drawer
                open={open()}
                loading={loading()}
                title={t("异步详情", "Async Detail")}
                extra={
                  <Button size="small" onClick={show}>
                    {t("重新加载", "Reload")}
                  </Button>
                }
                onClose={() => setOpen(false)}
              >
                <p>{t("数据已加载完成！", "Data loaded successfully!")}</p>
              </Drawer>
            </>
          );
        },
      },
      {
        id: "nested-inline",
        title: { zh: "多层嵌套与容器内渲染", en: "Nested & Inline Container" },
        description: {
          zh: "支持多层抽屉推叠（可通过 push 配置位移距离）及 getContainer={false} 局域渲染。",
          en: "Supports nested multi-level drawers with push offset and scoped getContainer={false}.",
        },
        code: `import { createSignal } from "solid-js";
import { Button, Drawer, Flex } from "sui";

export function DrawerNestedInlineDemo() {
  const [lvl1, setLvl1] = createSignal(false);
  const [lvl2, setLvl2] = createSignal(false);
  const [inlineOpen, setInlineOpen] = createSignal(false);

  return (
    <Flex vertical gap="middle">
      <div>
        <Button type="primary" onClick={() => setLvl1(true)}>
          Open Nested Drawer
        </Button>
      </div>
      <Drawer
        open={lvl1()}
        width={460}
        title="Level 1 Drawer"
        onClose={() => setLvl1(false)}
      >
        <Button type="primary" onClick={() => setLvl2(true)}>
          Open Level 2
        </Button>
        <Drawer
          open={lvl2()}
          width={320}
          push={{ distance: 120 }}
          title="Level 2 Drawer"
          onClose={() => setLvl2(false)}
        >
          <p>Opening this drawer pushes Level 1 back by 120px.</p>
        </Drawer>
      </Drawer>

      <div
        style={{
          position: "relative",
          height: "180px",
          overflow: "hidden",
          padding: "24px",
          border: "1px solid var(--s-color-border-secondary)",
          "border-radius": "var(--s-radius-lg)",
          background: "var(--s-color-fill-alter)",
        }}
      >
        <Button onClick={() => setInlineOpen(true)}>Open Inline</Button>
        <Drawer
          getContainer={false}
          open={inlineOpen()}
          width={220}
          title="Inline Drawer"
          onClose={() => setInlineOpen(false)}
        >
          <p style={{ margin: 0 }}>Scoped cleanly to its parent box.</p>
        </Drawer>
      </div>
    </Flex>
  );
}`,
        render: () => {
          const [lvl1, setLvl1] = createSignal(false);
          const [lvl2, setLvl2] = createSignal(false);
          const [inlineOpen, setInlineOpen] = createSignal(false);
          return (
            <Flex vertical gap="middle">
              <div>
                <Button type="primary" onClick={() => setLvl1(true)}>
                  {t("打开多层抽屉", "Open Nested Drawer")}
                </Button>
              </div>
              <Drawer
                open={lvl1()}
                width={460}
                title={t("第一层抽屉", "Level 1 Drawer")}
                onClose={() => setLvl1(false)}
              >
                <Button type="primary" onClick={() => setLvl2(true)}>
                  {t("打开第二层", "Open Level 2")}
                </Button>
                <Drawer
                  open={lvl2()}
                  width={320}
                  push={{ distance: 120 }}
                  title={t("第二层抽屉", "Level 2 Drawer")}
                  onClose={() => setLvl2(false)}
                >
                  <p>
                    {t(
                      "打开第二层时，第一层抽屉自动向后推移 120px。",
                      "Opening this drawer pushes Level 1 back by 120px."
                    )}
                  </p>
                </Drawer>
              </Drawer>

              <div
                style={{
                  position: "relative",
                  height: "180px",
                  overflow: "hidden",
                  padding: "24px",
                  border: "1px solid var(--s-color-border-secondary)",
                  "border-radius": "var(--s-radius-lg)",
                  background: "var(--s-color-fill-alter)",
                }}
              >
                <Button onClick={() => setInlineOpen(true)}>
                  {t("在当前区域渲染", "Open Inline")}
                </Button>
                <Drawer
                  getContainer={false}
                  open={inlineOpen()}
                  width={220}
                  title={t("容器内抽屉", "Inline Drawer")}
                  onClose={() => setInlineOpen(false)}
                >
                  <p style={{ margin: 0 }}>
                    {t("仅局限于父容器内部展示。", "Scoped cleanly to its parent box.")}
                  </p>
                </Drawer>
              </div>
            </Flex>
          );
        },
      },
      {
        id: "destroy-on-hidden",
        title: { zh: "关闭时销毁内容", en: "Destroy on Hidden" },
        description: {
          zh: "对比默认保留状态与 destroyOnHidden={true} 在关闭动画结束后卸载子元素并重置状态。",
          en: "Compare preserved state vs destroyOnHidden={true}, which unmounts content after closing.",
        },
        code: `import { createSignal } from "solid-js";
import { Button, Drawer, Space } from "sui";

function CounterSample(props: { label: string }) {
  const [count, setCount] = createSignal(0);
  return (
    <Space align="center">
      <span>
        {props.label}: <strong>{count()}</strong>
      </span>
      <Button size="small" onClick={() => setCount((c) => c + 1)}>
        +1
      </Button>
    </Space>
  );
}

export function DrawerDestroyOnHiddenDemo() {
  const [openKeep, setOpenKeep] = createSignal(false);
  const [openDestroy, setOpenDestroy] = createSignal(false);

  return (
    <Space wrap>
      <Button onClick={() => setOpenKeep(true)}>Keep State</Button>
      <Button type="primary" onClick={() => setOpenDestroy(true)}>
        destroyOnHidden
      </Button>
      <Drawer
        open={openKeep()}
        title="State Preserved"
        onClose={() => setOpenKeep(false)}
      >
        <CounterSample label="Persisted counter" />
      </Drawer>
      <Drawer
        open={openDestroy()}
        destroyOnHidden
        title="State Reset on Close"
        onClose={() => setOpenDestroy(false)}
      >
        <CounterSample label="Reset counter" />
      </Drawer>
    </Space>
  );
}`,
        render: () => {
          const [openKeep, setOpenKeep] = createSignal(false);
          const [openDestroy, setOpenDestroy] = createSignal(false);
          return (
            <Space wrap>
              <Button onClick={() => setOpenKeep(true)}>{t("保留状态抽屉", "Keep State")}</Button>
              <Button type="primary" onClick={() => setOpenDestroy(true)}>
                {t("关闭销毁抽屉", "destroyOnHidden")}
              </Button>
              <Drawer
                open={openKeep()}
                title={t("保留子元素状态", "State Preserved")}
                onClose={() => setOpenKeep(false)}
              >
                <CounterSample label={t("持久计数器", "Persisted counter")} />
              </Drawer>
              <Drawer
                open={openDestroy()}
                destroyOnHidden
                title={t("关闭后重置状态", "State Reset on Close")}
                onClose={() => setOpenDestroy(false)}
              >
                <CounterSample label={t("重置计数器", "Reset counter")} />
              </Drawer>
            </Space>
          );
        },
      },
    ],
    props: [
      {
        name: "open",
        description: { zh: "Drawer 是否可见", en: "Whether the Drawer is visible" },
        type: "boolean",
        default: "false",
      },
      {
        name: "title",
        description: { zh: "标题", en: "Drawer title" },
        type: "JSX.Element",
      },
      {
        name: "extra",
        description: { zh: "抽屉右上角的操作区域", en: "Extra actions in the header" },
        type: "JSX.Element",
      },
      {
        name: "footer",
        description: { zh: "抽屉的页脚", en: "Drawer footer" },
        type: "JSX.Element",
      },
      {
        name: "placement",
        description: { zh: "抽屉的方向", en: "Placement edge of the Drawer" },
        type: "'top' | 'right' | 'bottom' | 'left'",
        default: "'right'",
      },
      {
        name: "size",
        description: {
          zh: "预设抽屉尺寸：default 为 378px，large 为 736px",
          en: "Preset Drawer size: default (378px) or large (736px)",
        },
        type: "'default' | 'large'",
        default: "'default'",
      },
      {
        name: "width",
        description: {
          zh: "宽度（placement 为 left/right 时生效，覆盖 size 预设）",
          en: "Width for left/right placement (overrides size preset)",
        },
        type: "number | string",
        default: "378",
      },
      {
        name: "height",
        description: {
          zh: "高度（placement 为 top/bottom 时生效，覆盖 size 预设）",
          en: "Height for top/bottom placement (overrides size preset)",
        },
        type: "number | string",
        default: "378",
      },
      {
        name: "closable",
        description: { zh: "关闭按钮显示与位置配置", en: "Close button config & placement" },
        type: "boolean | { placement?: 'start' | 'end'; closeIcon?: JSX.Element }",
        default: "{ placement: 'start' }",
      },
      {
        name: "closeIcon",
        description: {
          zh: "自定义关闭图标（传 null 时隐藏关闭按钮）",
          en: "Custom close icon (pass null to hide the button)",
        },
        type: "JSX.Element",
      },
      {
        name: "mask",
        description: { zh: "是否展示遮罩或遮罩配置对象", en: "Show mask or mask config object" },
        type: "boolean | { blur?: boolean; closable?: boolean }",
        default: "true",
      },
      {
        name: "maskClosable",
        description: {
          zh: "点击遮罩是否允许关闭（mask.closable 优先）",
          en: "Whether clicking mask closes Drawer (mask.closable takes precedence)",
        },
        type: "boolean",
        default: "true",
      },
      {
        name: "keyboard",
        description: { zh: "是否支持键盘 Esc 关闭", en: "Whether Escape closes the Drawer" },
        type: "boolean",
        default: "true",
      },
      {
        name: "push",
        description: {
          zh: "多层抽屉的推动行为配置",
          en: "Push distance behavior for nested drawers",
        },
        type: "boolean | { distance?: number }",
        default: "{ distance: 180 }",
      },
      {
        name: "zIndex",
        description: { zh: "设置 Drawer 的 z-index", en: "Custom z-index for Drawer" },
        type: "number",
      },
      {
        name: "destroyOnHidden",
        description: {
          zh: "关闭后销毁 Drawer 里的子元素",
          en: "Unmount child elements after Drawer closes",
        },
        type: "boolean",
        default: "false",
      },
      {
        name: "destroyOnClose",
        description: {
          zh: "关闭后销毁子元素（destroyOnHidden 别名）",
          en: "Legacy alias for destroyOnHidden",
        },
        type: "boolean",
        default: "false",
      },
      {
        name: "loading",
        description: { zh: "是否显示骨架屏加载状态", en: "Show skeleton loading state" },
        type: "boolean",
        default: "false",
      },
      {
        name: "getContainer",
        description: {
          zh: "指定 Drawer 挂载的节点，false 为原地渲染",
          en: "Mount container element, or false to render inline",
        },
        type: "HTMLElement | (() => HTMLElement) | false",
      },
      {
        name: "onClose",
        description: {
          zh: "点击遮罩、关闭按钮或按下 Esc 时的回调",
          en: "Triggered on mask click, close button click, or Escape key",
        },
        type: "(e: MouseEvent | KeyboardEvent | Event) => void",
      },
      {
        name: "afterOpenChange",
        description: {
          zh: "切换抽屉时动画结束后的回调",
          en: "Callback fired after open/close transition completes",
        },
        type: "(open: boolean) => void",
      },
      {
        name: "class",
        description: { zh: "根节点自定义类名", en: "Additional class name for root element" },
        type: "string",
      },
      {
        name: "style",
        description: { zh: "根节点自定义内联样式", en: "Inline style for root element" },
        type: "JSX.CSSProperties | string",
      },
      {
        name: "classes",
        description: { zh: "语义化插槽类名映射", en: "Semantic slot class names" },
        type: "Partial<Record<DrawerSlots, string>>",
      },
      {
        name: "styles",
        description: { zh: "语义化插槽样式映射", en: "Semantic slot inline styles" },
        type: "Partial<Record<DrawerSlots, JSX.CSSProperties>>",
      },
    ],
    extraTables: [
      {
        id: "drawer-closable-config",
        title: { zh: "DrawerClosableConfig", en: "DrawerClosableConfig" },
        description: {
          zh: "closable 传入对象时支持以下字段：",
          en: "Object configuration accepted by the closable prop:",
        },
        props: [
          {
            name: "placement",
            description: {
              zh: "关闭按钮位置：start 位于标题前，end 位于头部最右侧",
              en: "Close button placement: start (before title) or end (far right)",
            },
            type: "'start' | 'end'",
            default: "'start'",
          },
          {
            name: "closeIcon",
            description: {
              zh: "自定义关闭图标（顶层 closeIcon 优先级更高）",
              en: "Custom close icon (overridden by top-level closeIcon)",
            },
            type: "JSX.Element",
          },
        ],
      },
      {
        id: "drawer-mask-config",
        title: {
          zh: "mask 对象配置 (DrawerMaskConfig)",
          en: "mask Object Config (DrawerMaskConfig)",
        },
        description: {
          zh: "mask 传入对象时支持控制毛玻璃模糊与点击关闭行为：",
          en: "Object configuration accepted by the mask prop to control blur and click dismissal:",
        },
        props: [
          {
            name: "blur",
            description: { zh: "是否启用遮罩毛玻璃模糊", en: "Enable backdrop blur effect" },
            type: "boolean",
            default: "true",
          },
          {
            name: "closable",
            description: {
              zh: "点击遮罩是否关闭抽屉（优先级高于 maskClosable）",
              en: "Close drawer on mask click (overrides maskClosable)",
            },
            type: "boolean",
            default: "true",
          },
        ],
      },
      {
        id: "drawer-push-config",
        title: { zh: "push 对象配置", en: "push Object Config" },
        description: {
          zh: "嵌套抽屉打开时父层抽屉的位移配置：",
          en: "Displacement configuration applied to the parent drawer when a nested drawer opens:",
        },
        props: [
          {
            name: "distance",
            description: {
              zh: "父层抽屉推动位移距离（px），传 push={false} 则为 0",
              en: "Offset distance in pixels; set push={false} to disable",
            },
            type: "number",
            default: "180",
          },
        ],
      },
    ],
    semanticSlots: [
      { slot: "root", description: { zh: "dialog / 容器根元素", en: "Dialog or portal root" } },
      { slot: "mask", description: { zh: "遮罩层（非原生模式）", en: "Backdrop mask" } },
      {
        slot: "wrapper",
        description: { zh: "定位包裹层（非原生模式）", en: "Layout wrapper (non-native mode)" },
      },
      { slot: "content", description: { zh: "滑出面板主体", en: "Drawer sheet panel" } },
      { slot: "header", description: { zh: "头部容器", en: "Header bar" } },
      { slot: "title", description: { zh: "标题节点", en: "Title element" } },
      { slot: "extra", description: { zh: "头部扩展区", en: "Header extra slot" } },
      { slot: "body", description: { zh: "滚动内容区", en: "Scrollable body" } },
      { slot: "footer", description: { zh: "底部栏", en: "Footer container" } },
      { slot: "close", description: { zh: "关闭按钮", en: "Close button" } },
    ],
    designTokens: [
      {
        name: "--s-color-bg-mask",
        description: { zh: "遮罩背景颜色", en: "Backdrop mask color" },
        type: "string",
        default: "rgba(0, 0, 0, 0.45)",
      },
      {
        name: "--s-mask-blur",
        description: { zh: "遮罩毛玻璃模糊半径", en: "Backdrop blur radius" },
        type: "string",
        default: "4px",
      },
      {
        name: "--s-z-drawer",
        description: { zh: "Portal / 内联抽屉层级", en: "Portal and inline drawer z-index" },
        type: "number",
        default: "1000",
      },
      {
        name: "--s-color-bg-elevated",
        description: { zh: "面板与页脚背景色", en: "Panel and footer background color" },
        type: "string",
        default: "#ffffff",
      },
      {
        name: "--s-color-split",
        description: { zh: "头部与页脚分割线颜色", en: "Header and footer divider color" },
        type: "string",
        default: "rgba(5, 5, 5, 0.06)",
      },
      {
        name: "--s-color-icon",
        description: { zh: "关闭按钮默认图标色", en: "Close button default icon color" },
        type: "string",
        default: "rgba(0, 0, 0, 0.45)",
      },
      {
        name: "--s-color-icon-hover",
        description: { zh: "关闭按钮悬停图标色", en: "Close button hover icon color" },
        type: "string",
        default: "rgba(0, 0, 0, 0.88)",
      },
    ],
    faq: [
      {
        question: {
          zh: "何时使用原生 <dialog> Top Layer，何时降级为 Portal / 内联 div？",
          en: "When does Drawer use native <dialog> Top Layer vs Portal or inline div?",
        },
        answer: {
          zh: "当 mask !== false、未指定 getContainer 且不处于父级 Drawer 内部时，Drawer 会使用原生 <dialog>.showModal()；无遮罩、嵌套抽屉或指定 getContainer 时会切换为 Portal 或原地 div。",
          en: "Drawer uses native <dialog>.showModal() when mask !== false, no getContainer is set, and it is not nested inside another Drawer. Otherwise it renders via Portal or an inline div.",
        },
      },
      {
        question: {
          zh: "mask={{ closable: false }} 与 maskClosable 同时设置时以谁为准？",
          en: "Which wins if both mask={{ closable }} and maskClosable are set?",
        },
        answer: {
          zh: "mask.closable 优先级高于顶层 maskClosable；仅在 mask 为布尔值或 mask.closable 未定义时才读取 maskClosable。",
          en: "mask.closable takes precedence over maskClosable; maskClosable is used only when mask is boolean or mask.closable is undefined.",
        },
      },
    ],
  },
  {
    name: "Message",
    slug: "message",
    category: "feedback",
    importName: "message",
    subComponents: [
      "message.useMessage",
      "message.config",
      "message.open",
      "message.info",
      "message.success",
      "message.warning",
      "message.error",
      "message.loading",
      "message.destroy",
    ],
    title: { zh: "全局提示", en: "Message" },
    description: {
      zh: '顶部轻量全局提示，基于 popover="manual" Top Layer 与无障碍播报，支持静态调用、useMessage Hook、Promise 链式回调及 key 原位更新。',
      en: "Top-layer popover='manual' toast notifications with static API, useMessage hook, Promise chaining, and key in-place updates.",
    },
    whenToUse: {
      zh: [
        "可提供成功、警告、错误、信息或加载中的轻量级操作反馈。",
        "顶部居中显示并自动消失，不打断用户当前页面操作。",
        "需要继承 ConfigProvider 上下文、Locale 文本及语义化样式时，推荐优先使用 message.useMessage()。",
      ],
      en: [
        "To deliver lightweight success, warning, error, info, or loading feedback.",
        "Centered near the top with auto-dismissal so user workflow is never interrupted.",
        "Prefer message.useMessage() whenever ConfigProvider context, locale labels, or semantic styles are needed.",
      ],
    },
    howToUse: {
      description: {
        zh: "推荐通过 message.useMessage() 获取 API 与 contextHolder 挂载节点；简单场景也可直接调用静态方法 message.success()。",
        en: "Prefer message.useMessage() to obtain an instance API and contextHolder element; static message.success() also works for quick calls.",
      },
      code: `import { Button, message } from "sui";

export function App() {
  const [msgApi, contextHolder] = message.useMessage({ top: 72 });

  return (
    <>
      {contextHolder}
      <Button type="primary" onClick={() => msgApi.success("Saved!")}>
        Notify
      </Button>
    </>
  );
}`,
    },
    demos: [
      {
        id: "types",
        title: { zh: "五种状态提示", en: "Five Message Types" },
        description: {
          zh: "悬停或聚焦提示时自动暂停自动关闭倒计时，error 类型会以高优先级播报给屏幕阅读器。",
          en: "Hovering or focusing a toast pauses its auto-dismiss timer; error announcements use high screen-reader priority.",
        },
        code: `import { Button, message, Space } from "sui";

export function MessageTypesDemo() {
  return (
    <Space wrap size="small">
      <Button onClick={() => message.info("Info message")}>Info</Button>
      <Button type="primary" onClick={() => message.success("Success message")}>
        Success
      </Button>
      <Button onClick={() => message.warning("Warning message")}>Warning</Button>
      <Button danger onClick={() => message.error("Error message")}>
        Error
      </Button>
      <Button onClick={() => message.loading("Loading...", 1.5)}>
        Loading (1.5s)
      </Button>
    </Space>
  );
}`,
        render: () => (
          <Space wrap size="small">
            <Button onClick={() => message.info(t("这是一条普通提示", "Info message"))}>
              Info
            </Button>
            <Button
              type="primary"
              onClick={() => message.success(t("操作成功完成", "Success message"))}
            >
              Success
            </Button>
            <Button onClick={() => message.warning(t("请注意检查输入内容", "Warning message"))}>
              Warning
            </Button>
            <Button danger onClick={() => message.error(t("保存失败，请重试", "Error message"))}>
              Error
            </Button>
            <Button onClick={() => message.loading(t("正在加载...", "Loading..."), 1.5)}>
              Loading (1.5s)
            </Button>
          </Space>
        ),
      },
      {
        id: "hooks",
        title: { zh: "useMessage Hook（推荐）", en: "useMessage Hook" },
        description: {
          zh: "继承 ConfigProvider 上下文语义样式与 Locale，并支持局部配置（top / duration / maxCount / prefixCls）。",
          en: "Inherits ConfigProvider context and locale, with per-hook top, duration, maxCount, and prefixCls overrides.",
        },
        code: `import { Button, message, Space } from "sui";

export function MessageHooksDemo() {
  const [msgApi, contextHolder] = message.useMessage({ top: 72, maxCount: 3 });

  return (
    <>
      {contextHolder}
      <Space wrap size="small">
        <Button
          type="primary"
          onClick={() => msgApi.success("From useMessage (top: 72)")}
        >
          Hook Success
        </Button>
        <Button
          onClick={() =>
            msgApi.info({
              key: "hook-sticky",
              content: "Closable toast",
              closable: true,
              duration: 0,
            })
          }
        >
          Hook Persistent
        </Button>
        <Button onClick={() => msgApi.destroy("hook-sticky")}>
          Close Persistent
        </Button>
      </Space>
    </>
  );
}`,
        render: () => {
          const [msgApi, holder] = message.useMessage({ top: 72, maxCount: 3 });
          return (
            <>
              {holder}
              <Space wrap size="small">
                <Button
                  type="primary"
                  onClick={() =>
                    msgApi.success(
                      t("来自 useMessage 的提示 (top: 72)", "From useMessage (top: 72)")
                    )
                  }
                >
                  {t("Hook 成功提示", "Hook Success")}
                </Button>
                <Button
                  onClick={() =>
                    msgApi.info({
                      key: "hook-sticky",
                      content: t("可手动关闭", "Closable toast"),
                      closable: true,
                      duration: 0,
                    })
                  }
                >
                  {t("Hook 常驻可关闭", "Hook Persistent")}
                </Button>
                <Button onClick={() => msgApi.destroy("hook-sticky")}>
                  {t("关闭常驻提示", "Close Persistent")}
                </Button>
              </Space>
            </>
          );
        },
      },
      {
        id: "duration-destroy",
        title: { zh: "自定义时长、关闭按钮与销毁", en: "Duration, Closable & Destroy" },
        description: {
          zh: "duration={0} 不自动关闭，可通过关闭按钮、返回的关闭句柄函数或 message.destroy() 手动移除。",
          en: "Set duration={0} for persistent toasts dismissed via close button, returned handle, or message.destroy().",
        },
        code: `import { Button, message, Space } from "sui";

export function MessageDurationDestroyDemo() {
  const openManualHandle = () => {
    const hide = message.loading({
      content: "Closing via returned handle in 2.5s",
      duration: 0,
    });
    window.setTimeout(() => {
      hide();
      message.success("Closed programmatically via handle");
    }, 2500);
  };

  return (
    <Space wrap size="small">
      <Button onClick={() => message.info("6s duration", 6)}>6s Duration</Button>
      <Button
        onClick={() =>
          message.warning({
            key: "sticky",
            content: "Click × or Destroy",
            duration: 0,
            closable: true,
          })
        }
      >
        Closable Persistent
      </Button>
      <Button onClick={openManualHandle}>Close via Handle</Button>
      <Button danger onClick={() => message.destroy()}>
        Destroy All
      </Button>
    </Space>
  );
}`,
        render: () => (
          <Space wrap size="small">
            <Button onClick={() => message.info(t("显示 6 秒", "6s duration"), 6)}>
              {t("6 秒自动关闭", "6s Duration")}
            </Button>
            <Button
              onClick={() =>
                message.warning({
                  key: "sticky",
                  content: t("需手动关闭", "Click × or Destroy"),
                  duration: 0,
                  closable: true,
                })
              }
            >
              {t("可关闭常驻提示", "Closable Persistent")}
            </Button>
            <Button onClick={openManualMessageHandle}>
              {t("句柄手动关闭", "Close via Handle")}
            </Button>
            <Button danger onClick={() => message.destroy()}>
              {t("销毁全部", "Destroy All")}
            </Button>
          </Space>
        ),
      },
      {
        id: "promise",
        title: { zh: "Promise 链式回调", en: "Promise Interface" },
        description: {
          zh: "每条消息返回可 await / .then() 的 MessageTypeHandle 句柄，在提示关闭动画完成后 resolve。",
          en: "Every call returns a MessageTypeHandle supporting .then() and await after the notice exits.",
        },
        code: `import { Button, message } from "sui";

export function MessagePromiseDemo() {
  const runSequence = () => {
    message
      .loading("Step 1: Validating...", 1)
      .then(() => message.success("Step 2: Complete!", 1.5))
      .then(() => message.info("All done", 1.5));
  };

  return <Button onClick={runSequence}>Run Promise Sequence</Button>;
}`,
        render: () => (
          <Button
            onClick={() => {
              message
                .loading(t("第 1 步：校验中...", "Step 1: Validating..."), 1)
                .then(() => message.success(t("第 2 步：已完成！", "Step 2: Complete!"), 1.5))
                .then(() => message.info(t("流程结束", "All done"), 1.5));
            }}
          >
            {t("启动链式提示", "Run Promise Sequence")}
          </Button>
        ),
      },
      {
        id: "updatable",
        title: { zh: "通过唯一 key 原位更新", en: "Update by Key" },
        description: {
          zh: "复用同一个 key 将 Loading 原地切换为 Success，不产生重复节点。",
          en: "Reuse key to morph a loading toast into success in place without duplicates.",
        },
        code: `import { Button, message } from "sui";

export function MessageUpdatableDemo() {
  const syncConfig = () => {
    message.loading({ key: "demo-sync", content: "Syncing..." });
    window.setTimeout(() => {
      message.success({
        key: "demo-sync",
        content: "Synced!",
        duration: 2.5,
      });
    }, 1000);
  };

  return (
    <Button type="primary" onClick={syncConfig}>
      Updating Loading
    </Button>
  );
}`,
        render: () => (
          <Button
            type="primary"
            onClick={() => {
              message.loading({ key: "demo-sync", content: t("正在同步配置...", "Syncing...") });
              setTimeout(() => {
                message.success({
                  key: "demo-sync",
                  content: t("同步完成！", "Synced!"),
                  duration: 2.5,
                });
              }, 1000);
            }}
          >
            {t("更新式 Loading", "Updating Loading")}
          </Button>
        ),
      },
      {
        id: "custom-style",
        title: {
          zh: "自定义图标、点击事件与语义化样式",
          en: "Custom Icon, onClick & Semantic Styles",
        },
        description: {
          zh: "使用 open() 传入 icon、onClick 以及 classes / styles 定制单条提示外观。",
          en: "Use open() with icon, onClick, and semantic classes / styles to customize individual notices.",
        },
        code: `import { Button, message } from "sui";

function SparkIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
      <path d="M12 3l1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2L12 3z" />
    </svg>
  );
}

export function MessageCustomStyleDemo() {
  const [msgApi, contextHolder] = message.useMessage();

  const openCustom = () => {
    msgApi.open({
      key: "custom-toast",
      type: "info",
      icon: <SparkIcon />,
      content: "Custom styled notice (click me)",
      duration: 4,
      styles: {
        root: { "border-color": "var(--s-primary-border)" },
        text: { "font-weight": 500 },
      },
      onClick: () => {
        msgApi.success({ key: "custom-toast", content: "Toast clicked!" });
      },
    });
  };

  return (
    <>
      {contextHolder}
      <Button onClick={openCustom}>Custom Styled Message</Button>
    </>
  );
}`,
        render: () => {
          const [msgApi, holder] = message.useMessage();
          return (
            <>
              {holder}
              <Button
                onClick={() =>
                  msgApi.open({
                    key: "custom-toast",
                    type: "info",
                    icon: <SparklesIcon size={16} />,
                    content: t("自定义样式提示（点击交互）", "Custom styled notice (click me)"),
                    duration: 4,
                    styles: {
                      root: { "border-color": "var(--s-primary-border)" },
                      text: { "font-weight": 500 },
                    },
                    onClick: () => {
                      msgApi.success({
                        key: "custom-toast",
                        content: t("已点击该提示！", "Toast clicked!"),
                      });
                    },
                  })
                }
              >
                {t("自定义样式提示", "Custom Styled Message")}
              </Button>
            </>
          );
        },
      },
    ],
    props: [
      {
        name: "key",
        description: {
          zh: "当前提示的唯一标志，用于原位更新与指定销毁",
          en: "Unique key for updating or destroying a toast",
        },
        type: "string | number",
      },
      {
        name: "content",
        description: { zh: "提示内容", en: "Message content" },
        type: "JSX.Element",
      },
      {
        name: "duration",
        description: {
          zh: "自动关闭延时（秒），设为 0 不自动关闭；loading 默认为 0",
          en: "Auto close delay in seconds (0 disables auto-close; loading defaults to 0)",
        },
        type: "number",
        default: "3 (loading: 0)",
      },
      {
        name: "type",
        description: { zh: "提示类型", en: "Notice type" },
        type: "'info' | 'success' | 'warning' | 'error' | 'loading'",
        default: "'info'",
      },
      {
        name: "icon",
        description: { zh: "自定义图标", en: "Custom icon node" },
        type: "JSX.Element",
      },
      {
        name: "closable",
        description: { zh: "是否显示手动关闭按钮", en: "Show manual close button" },
        type: "boolean",
        default: "false",
      },
      {
        name: "onClose",
        description: {
          zh: "关闭动画结束时触发的回调函数",
          en: "Called when the notice finishes closing",
        },
        type: "() => void",
      },
      {
        name: "onClick",
        description: {
          zh: "点击提示容器时触发的回调函数",
          en: "Called when the notice is clicked",
        },
        type: "(e: MouseEvent) => void",
      },
      {
        name: "class",
        description: {
          zh: "单条提示根节点自定义类名",
          en: "Additional class name for notice root",
        },
        type: "string",
      },
      {
        name: "style",
        description: { zh: "单条提示根节点自定义内联样式", en: "Inline style for notice root" },
        type: "JSX.CSSProperties | string",
      },
      {
        name: "classes",
        description: { zh: "语义化插槽类名映射", en: "Semantic slot class names" },
        type: "Partial<Record<MessageSlots, string>>",
      },
      {
        name: "styles",
        description: { zh: "语义化插槽样式映射", en: "Semantic slot inline styles" },
        type: "Partial<Record<MessageSlots, JSX.CSSProperties>>",
      },
    ],
    extraTables: [
      {
        id: "message-static-methods",
        title: { zh: "静态方法 (message.*)", en: "Static Methods (message.*)" },
        description: {
          zh: "静态实例可直接全局调用；如需继承 ConfigProvider 上下文请使用 message.useMessage()。",
          en: "Imperative global helpers. Use message.useMessage() to inherit ConfigProvider context.",
        },
        props: [
          {
            name: "message.open(args)",
            description: {
              zh: "以完整对象参数打开一条提示",
              en: "Open a notice with full MessageArgsProps",
            },
            type: "(args: MessageArgsProps) => MessageTypeHandle",
          },
          {
            name: "message.info(content, [duration], [onClose])",
            description: {
              zh: "打开 info 类型提示（也支持传 MessageArgsProps）",
              en: "Open an info notice (also accepts MessageArgsProps)",
            },
            type: "(content: JSX.Element | MessageArgsProps, duration?: number, onClose?: () => void) => MessageTypeHandle",
          },
          {
            name: "message.success(content, [duration], [onClose])",
            description: { zh: "打开 success 类型提示", en: "Open a success notice" },
            type: "(content: JSX.Element | MessageArgsProps, duration?: number, onClose?: () => void) => MessageTypeHandle",
          },
          {
            name: "message.warning(content, [duration], [onClose])",
            description: { zh: "打开 warning 类型提示", en: "Open a warning notice" },
            type: "(content: JSX.Element | MessageArgsProps, duration?: number, onClose?: () => void) => MessageTypeHandle",
          },
          {
            name: "message.error(content, [duration], [onClose])",
            description: { zh: "打开 error 类型提示", en: "Open an error notice" },
            type: "(content: JSX.Element | MessageArgsProps, duration?: number, onClose?: () => void) => MessageTypeHandle",
          },
          {
            name: "message.loading(content, [duration], [onClose])",
            description: {
              zh: "打开 loading 类型提示（默认不自动关闭）",
              en: "Open a loading notice (persistent by default)",
            },
            type: "(content: JSX.Element | MessageArgsProps, duration?: number, onClose?: () => void) => MessageTypeHandle",
          },
          {
            name: "message.destroy([key])",
            description: {
              zh: "销毁指定 key 的提示，不传参数时销毁全部",
              en: "Dismiss notice by key, or all notices when omitted",
            },
            type: "(key?: string | number) => void",
          },
          {
            name: "message.config(options)",
            description: { zh: "修改全局默认配置", en: "Update global default options" },
            type: "(options: MessageConfigOptions) => void",
          },
          {
            name: "message.useMessage([options])",
            description: {
              zh: "创建受上下文管理的 [api, contextHolder] Hook",
              en: "Create context-aware [api, contextHolder] pair",
            },
            type: "(options?: MessageConfigOptions) => readonly [MessageInstance, JSX.Element]",
          },
        ],
      },
      {
        id: "message-config-options",
        title: { zh: "MessageConfigOptions", en: "MessageConfigOptions" },
        description: {
          zh: "供 message.config() 与 useMessage() 共用的配置选项：",
          en: "Shared configuration object for message.config() and useMessage():",
        },
        props: [
          {
            name: "top",
            description: {
              zh: "消息容器距离顶部位置（px）",
              en: "Offset from top of viewport in pixels",
            },
            type: "number",
            default: "8",
          },
          {
            name: "duration",
            description: {
              zh: "默认自动关闭延时（秒）",
              en: "Default auto-close delay in seconds",
            },
            type: "number",
            default: "3",
          },
          {
            name: "maxCount",
            description: {
              zh: "最大同时显示数量，超出时移除最早的一条",
              en: "Maximum simultaneous notices; drops oldest when exceeded",
            },
            type: "number",
            default: "6",
          },
          {
            name: "prefixCls",
            description: { zh: "自定义类名前缀", en: "Custom class prefix" },
            type: "string",
            default: "'s-message'",
          },
        ],
      },
      {
        id: "message-instance",
        title: { zh: "MessageInstance", en: "MessageInstance" },
        description: {
          zh: "useMessage() 返回的第一个元素 api 提供的方法集合：",
          en: "Methods exposed on the api object returned by useMessage():",
        },
        props: [
          {
            name: "open",
            description: { zh: "打开完整配置提示", en: "Open notice with MessageArgsProps" },
            type: "(args: MessageArgsProps) => MessageTypeHandle",
          },
          {
            name: "info",
            description: { zh: "快捷打开信息类型提示", en: "Open an info notice" },
            type: "(content: JSX.Element | MessageArgsProps, duration?: number, onClose?: () => void) => MessageTypeHandle",
          },
          {
            name: "success",
            description: { zh: "快捷打开成功类型提示", en: "Open a success notice" },
            type: "(content: JSX.Element | MessageArgsProps, duration?: number, onClose?: () => void) => MessageTypeHandle",
          },
          {
            name: "warning",
            description: { zh: "快捷打开警告类型提示", en: "Open a warning notice" },
            type: "(content: JSX.Element | MessageArgsProps, duration?: number, onClose?: () => void) => MessageTypeHandle",
          },
          {
            name: "error",
            description: { zh: "快捷打开错误类型提示", en: "Open an error notice" },
            type: "(content: JSX.Element | MessageArgsProps, duration?: number, onClose?: () => void) => MessageTypeHandle",
          },
          {
            name: "loading",
            description: { zh: "快捷打开加载中提示", en: "Open a loading notice" },
            type: "(content: JSX.Element | MessageArgsProps, duration?: number, onClose?: () => void) => MessageTypeHandle",
          },
          {
            name: "destroy",
            description: {
              zh: "销毁指定 key 或当前实例的全部提示",
              en: "Dismiss by key or clear all notices in this instance",
            },
            type: "(key?: string | number) => void",
          },
        ],
      },
      {
        id: "message-type-handle",
        title: { zh: "MessageTypeHandle", en: "MessageTypeHandle" },
        description: {
          zh: "每条提示调用返回的句柄兼具函数与类 Promise 接口：",
          en: "Handle returned from each notice call combining a close function with a Promise-like interface:",
        },
        props: [
          {
            name: "handle()",
            description: { zh: "立即触发关闭当前提示", en: "Programmatically dismiss this notice" },
            type: "() => void",
          },
          {
            name: "handle.then",
            description: {
              zh: "在关闭动画完成后 resolve，可用于链式调用或 await",
              en: "Resolves after close animation finishes for chaining or await",
            },
            type: "Promise<void>['then']",
          },
        ],
      },
    ],
    semanticSlots: [
      { slot: "root", description: { zh: "单条消息外壳", en: "Toast root element" } },
      { slot: "content", description: { zh: "内部 flex 容器", en: "Inner content wrapper" } },
      { slot: "icon", description: { zh: "状态图标", en: "Icon slot" } },
      { slot: "text", description: { zh: "文案容器", en: "Text wrapper" } },
    ],
    designTokens: [
      {
        name: "--s-z-message",
        description: { zh: "消息容器层级", en: "Message container z-index" },
        type: "number",
        default: "1010",
      },
      {
        name: "--s-color-bg-elevated",
        description: { zh: "提示气泡背景色", en: "Toast elevated background color" },
        type: "string",
        default: "#ffffff",
      },
      {
        name: "--s-color-bg-elevated-border",
        description: {
          zh: "提示气泡边框色（深色模式下显示微弱描边）",
          en: "Toast elevated border color",
        },
        type: "string",
        default: "transparent",
      },
      {
        name: "--s-shadow-secondary",
        description: { zh: "提示气泡阴影", en: "Toast elevation shadow" },
        type: "string",
        default:
          "0 6px 16px 0 rgba(0, 0, 0, 0.08), 0 3px 6px -4px rgba(0, 0, 0, 0.12), 0 9px 28px 8px rgba(0, 0, 0, 0.05)",
      },
      {
        name: "--s-radius-lg",
        description: { zh: "提示圆角", en: "Toast border radius" },
        type: "string",
        default: "calc(var(--s-radius) + 2px)",
      },
      {
        name: "--s-color-text",
        description: { zh: "提示文本颜色", en: "Notice text color" },
        type: "string",
        default: "rgba(0, 0, 0, 0.88)",
      },
      {
        name: "--s-info",
        description: { zh: "信息状态图标颜色", en: "Info status icon color" },
        type: "string",
        default: "#1677ff",
      },
      {
        name: "--s-success",
        description: { zh: "成功状态图标颜色", en: "Success status icon color" },
        type: "string",
        default: "#52c41a",
      },
      {
        name: "--s-warning",
        description: { zh: "警告状态图标颜色", en: "Warning status icon color" },
        type: "string",
        default: "#faad14",
      },
      {
        name: "--s-error",
        description: { zh: "错误状态图标颜色", en: "Error status icon color" },
        type: "string",
        default: "#ff4d4f",
      },
      {
        name: "--s-primary",
        description: { zh: "加载状态图标颜色", en: "Loading icon color" },
        type: "string",
        default: "#1677ff",
      },
    ],
    faq: [
      {
        question: {
          zh: "为什么推荐优先使用 message.useMessage()？",
          en: "Why is message.useMessage() recommended over static methods?",
        },
        answer: {
          zh: "静态 message.* 会挂载到独立的 document.body 单例中，无法读取 ConfigProvider 的 prefixCls、Locale 文本及全局语义化样式；而 useMessage() 返回的 holder 会随当前组件树继承上下文。",
          en: "Static message.* mounts into a standalone document.body root and cannot read ConfigProvider prefixCls, locale strings, or global semantic styles. The holder from useMessage() inherits your component tree context.",
        },
      },
      {
        question: {
          zh: "悬停提示时倒计时会怎样？",
          en: "What happens to the auto-dismiss timer while hovering?",
        },
        answer: {
          zh: "鼠标移入或焦点进入提示区域时会暂停倒计时；离开后按剩余时长恢复，且最短保留 200ms 避免瞬间消失。",
          en: "Hovering or focusing pauses the countdown timer. On leave/blur it resumes with the remaining time, clamped to at least 200ms.",
        },
      },
    ],
  },
  {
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
        id: "sizes",
        title: { zh: "基础与三种尺寸", en: "Basic & Sizes" },
        description: {
          zh: "严格对齐 Antd 5：small 14px / default 20px / large 32px。",
          en: "Matches Antd 5 dot sizes: small (14px), default (20px), and large (32px).",
        },
        code: `import { Space, Spin } from "sui";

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
        id: "overlay",
        title: { zh: "包裹容器与提示文案", en: "Nested Overlay & Tip" },
        description: {
          zh: "包裹任意内容形成半透明模糊加载遮罩与提示文案。",
          en: "Wrap content to apply a crisp translucent overlay and loading label.",
        },
        code: `import { createSignal } from "solid-js";
import { Button, Card, Flex, Spin } from "sui";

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
        id: "delay",
        title: { zh: "防闪烁延迟 (delay={500})", en: "Delay Debounce" },
        description: {
          zh: "如果请求在 500ms 内完成，则不会展示加载动画。",
          en: "Prevents spinner flash for fast operations completing under 500ms.",
        },
        code: `import { createSignal } from "solid-js";
import { Button, Card, Flex, Space, Spin } from "sui";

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
              <Spin
                spinning={loading()}
                delay={500}
                tip={t("延迟后显示...", "Shown after 500ms...")}
              >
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
        id: "percent-custom",
        title: { zh: "进度环与自定义指示器", en: "Percent Ring & Custom Indicator" },
        description: {
          zh: '支持固定 percent、percent="auto" 渐近进度环与自定义 indicator 节点。',
          en: "Fixed percent ring, asymptotic auto ring, or any custom indicator element.",
        },
        code: `import { createSignal } from "solid-js";
import { Button, Flex, Space, Spin } from "sui";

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
import { Button, Spin } from "sui";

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
        id: "semantic",
        title: { zh: "语义化样式定制", en: "Semantic Classes & Styles" },
        description: {
          zh: "通过 styles / classes 定制 wrapper、indicator、dot、tip 与 container 等插槽。",
          en: "Customize wrapper, indicator, dot, tip, and container slots via classes and styles.",
        },
        code: `import { Card, Spin } from "sui";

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
      { slot: "indicator", description: { zh: "指示器容器", en: "Indicator wrapper" } },
      {
        slot: "dot",
        description: { zh: "旋转指示节点 / 进度环 SVG", en: "Spinner dot or progress SVG element" },
      },
      { slot: "tip", description: { zh: "提示文案", en: "Tip text node" } },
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
  },
  {
    name: "Watermark",
    slug: "watermark",
    category: "feedback",
    title: { zh: "水印", en: "Watermark" },
    description: {
      zh: "基于 HiDPI Canvas 动态绘制水印，自适应明暗主题色、支持图片与失败回退，并内置 MutationObserver 防删防篡改保护。",
      en: "HiDPI canvas watermark with light/dark adaptation, image fallback, and MutationObserver tamper/deletion recovery.",
    },
    whenToUse: {
      zh: [
        "需要为页面或局部视图添加水印标识版权、归属或防止截图泄密时。",
        "适用于文档预览、财务报表、后台管理视图等敏感信息展示区域。",
        "需要自动适配明暗主题墨色，并在 DOM 被删改时自动恢复水印层。",
      ],
      en: [
        "When stamping copyright notices, ownership labels, or screenshot deterrence across a view.",
        "Ideal for document previews, financial reports, and internal admin dashboards.",
        "When automatic light/dark ink adaptation and DOM tamper recovery are desired.",
      ],
    },
    demos: [
      {
        id: "basic",
        title: { zh: "基础与多行文本水印", en: "Basic & Multi-line" },
        description: {
          zh: "切换明暗主题时自动反色重绘。",
          en: "Automatically adapts ink color between light and dark themes.",
        },
        code: `import { Watermark } from "sui";

export function WatermarkBasicDemo() {
  return (
    <Watermark content={["sui Design", "Confidential"]}>
      <div
        style={{
          height: "160px",
          padding: "24px",
          border: "1px solid var(--s-color-border-secondary)",
          "border-radius": "var(--s-radius-lg)",
        }}
      >
        <h4 style={{ margin: "0 0 6px" }}>Protected Document</h4>
        <p style={{ margin: 0, color: "var(--s-color-text-tertiary)", "font-size": "13px" }}>
          Toggle dark mode to verify automatic ink adaptation.
        </p>
      </div>
    </Watermark>
  );
}`,
        render: () => (
          <Watermark content={["sui Design", "Confidential"]}>
            <div
              style={{
                height: "160px",
                padding: "24px",
                border: "1px solid var(--s-color-border-secondary)",
                "border-radius": "var(--s-radius-lg)",
              }}
            >
              <h4 style={{ margin: "0 0 6px" }}>{t("受保护的文档视图", "Protected Document")}</h4>
              <p style={{ margin: 0, color: "var(--s-color-text-tertiary)", "font-size": "13px" }}>
                {t(
                  "尝试切换右上角深色模式观察水印反色。",
                  "Toggle dark mode to verify automatic ink adaptation."
                )}
              </p>
            </div>
          </Watermark>
        ),
      },
      {
        id: "image",
        title: { zh: "图片水印（内联 SVG）", en: "Image Watermark" },
        description: {
          zh: "传入 image 绘制品牌徽标，加载失败时自动回退到 content 文本。",
          en: "Draws logo images and automatically falls back to content text on load errors.",
        },
        code: `import { Watermark } from "sui";

const WATERMARK_SVG =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="120" height="32" viewBox="0 0 120 32">' +
      '<rect x="2" y="6" width="20" height="20" rx="5" fill="#1677ff" fill-opacity="0.28"/>' +
      '<text x="12" y="21" font-family="sans-serif" font-size="13" font-weight="700" text-anchor="middle" fill="#1677ff" fill-opacity="0.45">s</text>' +
      '<text x="30" y="21" font-family="sans-serif" font-size="14" font-weight="600" fill="#888" fill-opacity="0.45">sui UI</text>' +
      "</svg>"
  );

export function WatermarkImageDemo() {
  return (
    <Watermark width={120} height={32} image={WATERMARK_SVG} content="sui Fallback">
      <div
        style={{
          height: "150px",
          border: "1px solid var(--s-color-border-secondary)",
          "border-radius": "var(--s-radius-lg)",
          padding: "24px",
        }}
      >
        <span style={{ color: "var(--s-color-text-tertiary)", "font-size": "13px" }}>
          Crisp HiDPI watermark rendered from inline SVG data URI.
        </span>
      </div>
    </Watermark>
  );
}`,
        render: () => (
          <Watermark width={120} height={32} image={WATERMARK_SVG} content="sui Fallback">
            <div
              style={{
                height: "150px",
                border: "1px solid var(--s-color-border-secondary)",
                "border-radius": "var(--s-radius-lg)",
                padding: "24px",
              }}
            >
              <span style={{ color: "var(--s-color-text-tertiary)", "font-size": "13px" }}>
                {t(
                  "使用内联 SVG data URI 渲染高清晰度图片水印。",
                  "Crisp HiDPI watermark rendered from inline SVG data URI."
                )}
              </span>
            </div>
          </Watermark>
        ),
      },
      {
        id: "offset-font",
        title: { zh: "偏移量与完整字体配置", en: "Offset & Font Options" },
        description: {
          zh: "结合 offset、gap、zIndex 与 font 精细控制水印排版和层级。",
          en: "Fine-tune placement, tiling density, stacking order, and typography with offset, gap, zIndex, and font.",
        },
        code: `import { Watermark } from "sui";

export function WatermarkOffsetFontDemo() {
  return (
    <Watermark
      content={["DRAFT COPY", "Do Not Distribute"]}
      offset={[24, 18]}
      gap={[72, 64]}
      rotate={-16}
      zIndex={10}
      font={{
        fontSize: 15,
        fontWeight: 600,
        fontStyle: "italic",
        fontFamily: "Georgia, serif",
        color: "rgba(22, 119, 255, 0.22)",
      }}
    >
      <div
        style={{
          height: "150px",
          padding: "24px",
          border: "1px solid var(--s-color-border-secondary)",
          "border-radius": "var(--s-radius-lg)",
        }}
      >
        <span style={{ color: "var(--s-color-text-tertiary)", "font-size": "13px" }}>
          Custom offset [24, 18], gap [72, 64], italic serif font, and zIndex 10.
        </span>
      </div>
    </Watermark>
  );
}`,
        render: () => (
          <Watermark
            content={[t("内部草稿", "DRAFT COPY"), t("请勿外传", "Do Not Distribute")]}
            offset={[24, 18]}
            gap={[72, 64]}
            rotate={-16}
            zIndex={10}
            font={{
              fontSize: 15,
              fontWeight: 600,
              fontStyle: "italic",
              fontFamily: "Georgia, serif",
              color: "rgba(22, 119, 255, 0.22)",
            }}
          >
            <div
              style={{
                height: "150px",
                padding: "24px",
                border: "1px solid var(--s-color-border-secondary)",
                "border-radius": "var(--s-radius-lg)",
              }}
            >
              <span style={{ color: "var(--s-color-text-tertiary)", "font-size": "13px" }}>
                {t(
                  "自定义偏移 [24, 18]、间距 [72, 64]、斜体衬线字体与 zIndex 10。",
                  "Custom offset [24, 18], gap [72, 64], italic serif font, and zIndex 10."
                )}
              </span>
            </div>
          </Watermark>
        ),
      },
      {
        id: "playground",
        title: { zh: "交互式参数定制器", en: "Custom Config Playground" },
        description: {
          zh: "实时调整文字、旋转角度、字号、间距与颜色。",
          en: "Tune content, rotation, fontSize, gap, and color live.",
        },
        code: `import { createSignal } from "solid-js";
import { Button, Flex, Watermark } from "sui";

export function WatermarkPlaygroundDemo() {
  const [text, setText] = createSignal("sui Internal");
  const [rotate, setRotate] = createSignal(-22);
  const [fontSize, setFontSize] = createSignal(16);
  const [gapX, setGapX] = createSignal(90);
  const [accent, setAccent] = createSignal<string | undefined>(undefined);

  return (
    <Flex vertical gap="middle">
      <Flex gap="middle" wrap align="center">
        <input
          type="text"
          value={text()}
          aria-label="Watermark text"
          onInput={(e) => setText(e.currentTarget.value)}
          style={{
            padding: "4px 10px",
            border: "1px solid var(--s-color-border)",
            "border-radius": "6px",
            background: "var(--s-color-bg-container)",
            color: "var(--s-color-text)",
            width: "140px",
          }}
        />
        <label style={{ "font-size": "12px", display: "inline-flex", "align-items": "center", gap: "6px" }}>
          rotate ({rotate()}°)
          <input
            type="range"
            min="-60"
            max="60"
            value={rotate()}
            onInput={(e) => setRotate(Number(e.currentTarget.value))}
          />
        </label>
        <label style={{ "font-size": "12px", display: "inline-flex", "align-items": "center", gap: "6px" }}>
          size ({fontSize()}px)
          <input
            type="range"
            min="12"
            max="28"
            value={fontSize()}
            onInput={(e) => setFontSize(Number(e.currentTarget.value))}
          />
        </label>
        <label style={{ "font-size": "12px", display: "inline-flex", "align-items": "center", gap: "6px" }}>
          gap ({gapX()}px)
          <input
            type="range"
            min="40"
            max="160"
            value={gapX()}
            onInput={(e) => setGapX(Number(e.currentTarget.value))}
          />
        </label>
        <Button
          size="small"
          onClick={() => setAccent((c) => (c ? undefined : "rgba(22, 119, 255, 0.25)"))}
        >
          {accent() ? "Default Ink" : "Blue Ink"}
        </Button>
      </Flex>
      <Watermark
        content={text()}
        rotate={rotate()}
        gap={[gapX(), 80]}
        font={{ fontSize: fontSize(), color: accent() }}
      >
        <div
          style={{
            height: "160px",
            border: "1px solid var(--s-color-border-secondary)",
            "border-radius": "var(--s-radius-lg)",
            padding: "20px",
          }}
        >
          <span style={{ color: "var(--s-color-text-tertiary)", "font-size": "13px" }}>
            Live preview canvas
          </span>
        </div>
      </Watermark>
    </Flex>
  );
}`,
        render: () => {
          const [text, setText] = createSignal("sui Internal");
          const [rotate, setRotate] = createSignal(-22);
          const [fontSize, setFontSize] = createSignal(16);
          const [gapX, setGapX] = createSignal(90);
          const [accent, setAccent] = createSignal<string | undefined>(undefined);
          return (
            <Flex vertical gap="middle">
              <Flex gap="middle" wrap align="center">
                <input
                  type="text"
                  value={text()}
                  aria-label="Watermark text"
                  onInput={(e) => setText(e.currentTarget.value)}
                  style={{
                    padding: "4px 10px",
                    border: "1px solid var(--s-color-border)",
                    "border-radius": "6px",
                    background: "var(--s-color-bg-container)",
                    color: "var(--s-color-text)",
                    width: "140px",
                  }}
                />
                <label
                  style={{
                    "font-size": "12px",
                    display: "inline-flex",
                    "align-items": "center",
                    gap: "6px",
                  }}
                >
                  rotate ({rotate()}°)
                  <input
                    type="range"
                    min="-60"
                    max="60"
                    value={rotate()}
                    onInput={(e) => setRotate(Number(e.currentTarget.value))}
                  />
                </label>
                <label
                  style={{
                    "font-size": "12px",
                    display: "inline-flex",
                    "align-items": "center",
                    gap: "6px",
                  }}
                >
                  size ({fontSize()}px)
                  <input
                    type="range"
                    min="12"
                    max="28"
                    value={fontSize()}
                    onInput={(e) => setFontSize(Number(e.currentTarget.value))}
                  />
                </label>
                <label
                  style={{
                    "font-size": "12px",
                    display: "inline-flex",
                    "align-items": "center",
                    gap: "6px",
                  }}
                >
                  gap ({gapX()}px)
                  <input
                    type="range"
                    min="40"
                    max="160"
                    value={gapX()}
                    onInput={(e) => setGapX(Number(e.currentTarget.value))}
                  />
                </label>
                <Button
                  size="small"
                  onClick={() => setAccent((c) => (c ? undefined : "rgba(22, 119, 255, 0.25)"))}
                >
                  {accent() ? t("恢复默认色", "Default Ink") : t("蓝色水印", "Blue Ink")}
                </Button>
              </Flex>
              <Watermark
                content={text()}
                rotate={rotate()}
                gap={[gapX(), 80]}
                font={{ fontSize: fontSize(), color: accent() }}
              >
                <div
                  style={{
                    height: "160px",
                    border: "1px solid var(--s-color-border-secondary)",
                    "border-radius": "var(--s-radius-lg)",
                    padding: "20px",
                  }}
                >
                  <span style={{ color: "var(--s-color-text-tertiary)", "font-size": "13px" }}>
                    {t("实时预览区域", "Live preview canvas")}
                  </span>
                </div>
              </Watermark>
            </Flex>
          );
        },
      },
      {
        id: "anti-tamper",
        title: { zh: "防删防篡改自动恢复", en: "Anti-Tamper Recovery" },
        description: {
          zh: "点击测试按钮模拟删除水印 DOM 节点，观察 MutationObserver 立即重建水印层。",
          en: "Simulate deleting the watermark layer node and watch MutationObserver immediately restore it.",
        },
        code: `import { Button, Flex, message, Watermark } from "sui";

export function WatermarkAntiTamperDemo() {
  let boxEl: HTMLDivElement | undefined;

  const simulateDelete = () => {
    const layer = boxEl?.querySelector(".s-watermark-layer");
    if (layer) {
      layer.remove();
      message.success("Removed layer node — auto-recovery triggered");
    }
  };

  return (
    <Flex vertical gap="small">
      <div ref={boxEl}>
        <Watermark content="PROTECTED">
          <div
            style={{
              height: "130px",
              padding: "20px",
              border: "1px solid var(--s-color-border-secondary)",
              "border-radius": "var(--s-radius-lg)",
            }}
          >
            <span style={{ color: "var(--s-color-text-tertiary)", "font-size": "13px" }}>
              MutationObserver guard active.
            </span>
          </div>
        </Watermark>
      </div>
      <div>
        <Button size="small" danger onClick={simulateDelete}>
          Simulate Layer Deletion
        </Button>
      </div>
    </Flex>
  );
}`,
        render: () => {
          let boxEl: HTMLDivElement | undefined;
          const simulateDelete = () => {
            const layer = boxEl?.querySelector(".s-watermark-layer");
            if (layer) {
              layer.remove();
              message.success(
                t(
                  "已模拟删除节点，水印层将自动恢复",
                  "Removed layer node — auto-recovery triggered"
                )
              );
            }
          };
          return (
            <Flex vertical gap="small">
              <div ref={boxEl}>
                <Watermark content="PROTECTED">
                  <div
                    style={{
                      height: "130px",
                      padding: "20px",
                      border: "1px solid var(--s-color-border-secondary)",
                      "border-radius": "var(--s-radius-lg)",
                    }}
                  >
                    <span style={{ color: "var(--s-color-text-tertiary)", "font-size": "13px" }}>
                      {t("防篡改监控运行中。", "MutationObserver guard active.")}
                    </span>
                  </div>
                </Watermark>
              </div>
              <div>
                <Button size="small" danger onClick={simulateDelete}>
                  {t("模拟删除水印节点测试恢复", "Simulate Layer Deletion")}
                </Button>
              </div>
            </Flex>
          );
        },
      },
    ],
    props: [
      {
        name: "content",
        description: { zh: "水印文字内容（支持多行数组）", en: "Watermark text or array of lines" },
        type: "string | string[]",
      },
      {
        name: "image",
        description: {
          zh: "图片源地址，建议导出 2x/3x 高清图",
          en: "Image URL; falls back to content on load error",
        },
        type: "string",
      },
      {
        name: "width",
        description: {
          zh: "水印的宽度（文本未指定时自动测量）",
          en: "Watermark width (auto-measured for text when omitted)",
        },
        type: "number",
        default: "120",
      },
      {
        name: "height",
        description: {
          zh: "水印的高度（文本未指定时按行数自动计算）",
          en: "Watermark height (auto-calculated for text when omitted)",
        },
        type: "number",
        default: "64",
      },
      {
        name: "rotate",
        description: { zh: "水印绘制时旋转的角度（deg）", en: "Rotation angle in degrees" },
        type: "number",
        default: "-22",
      },
      {
        name: "zIndex",
        description: { zh: "追加的水印元素的 z-index", en: "Overlay layer z-index" },
        type: "number",
        default: "9",
      },
      {
        name: "font",
        description: { zh: "文字样式配置对象", en: "Text font configuration object" },
        type: "WatermarkFont",
      },
      {
        name: "gap",
        description: { zh: "水印之间的间距 [x, y]", en: "Gap tuple [x, y] between watermarks" },
        type: "[number, number]",
        default: "[100, 100]",
      },
      {
        name: "offset",
        description: {
          zh: "水印距离容器左上角的偏移量 [x, y]",
          en: "Background position offset tuple [x, y]",
        },
        type: "[number, number]",
      },
      {
        name: "class",
        description: { zh: "外层容器自定义类名", en: "Additional class name for outer container" },
        type: "string",
      },
      {
        name: "style",
        description: { zh: "外层容器自定义内联样式", en: "Inline style for outer container" },
        type: "JSX.CSSProperties | string",
      },
      {
        name: "classes",
        description: { zh: "语义化插槽类名映射", en: "Semantic slot class names" },
        type: "Partial<Record<WatermarkSlots, string>>",
      },
      {
        name: "styles",
        description: { zh: "语义化插槽样式映射", en: "Semantic slot inline styles" },
        type: "Partial<Record<WatermarkSlots, JSX.CSSProperties>>",
      },
    ],
    extraTables: [
      {
        id: "watermark-font",
        title: { zh: "WatermarkFont", en: "WatermarkFont" },
        description: {
          zh: "font 属性支持的 Canvas 文本绘制配置：",
          en: "Canvas typography options accepted by the font prop:",
        },
        props: [
          {
            name: "color",
            description: {
              zh: "字体颜色（未传时自动适配浅色 rgba(0, 0, 0, 0.15) / 深色 rgba(255, 255, 255, 0.15)）",
              en: "Text color (defaults to theme-aware rgba(0,0,0,0.15) or rgba(255,255,255,0.15))",
            },
            type: "string",
          },
          {
            name: "fontSize",
            description: { zh: "字体大小（px）", en: "Font size in pixels" },
            type: "number",
            default: "16",
          },
          {
            name: "fontWeight",
            description: {
              zh: "字体粗细（直接写入 Canvas ctx.font，推荐 normal / 400 / 600 等标准值）",
              en: "Font weight passed to Canvas ctx.font (prefer normal, 400, 600, etc.)",
            },
            type: "'normal' | 'light' | 'weight' | number",
            default: "'normal'",
          },
          {
            name: "fontFamily",
            description: { zh: "字体族", en: "Font family" },
            type: "string",
            default: "'sans-serif'",
          },
          {
            name: "fontStyle",
            description: { zh: "字体样式", en: "Font style" },
            type: "'none' | 'normal' | 'italic' | 'oblique'",
            default: "'normal'",
          },
        ],
      },
    ],
    semanticSlots: [
      { slot: "root", description: { zh: "外层容器", en: "Outer container" } },
      { slot: "layer", description: { zh: "水印覆盖层", en: "Watermark overlay layer" } },
    ],
    faq: [
      {
        question: {
          zh: "Watermark 为什么没有列出 Design Token？",
          en: "Why does Watermark have no CSS Design Tokens?",
        },
        answer: {
          zh: "Watermark 的覆盖层样式仅负责绝对定位与平铺；水印颜色通过 HiDPI Canvas 与 useResolvedDarkFromTheme() 在浅深主题间自动切换，如需自定义颜色请传入 font.color。",
          en: "Watermark's stylesheet handles only positioning and repeat tiling. Ink color is drawn onto a HiDPI Canvas using useResolvedDarkFromTheme() and can be overridden via font.color.",
        },
      },
      {
        question: {
          zh: "图片水印加载失败后会发生什么？",
          en: "What happens if the image URL fails to load?",
        },
        answer: {
          zh: "Image.onerror 会自动回退调用文字绘制逻辑，若同时提供了 content，将显示对应的文字水印作为降级。",
          en: "Image.onerror automatically falls back to drawing the text lines provided by content.",
        },
      },
    ],
  },
  modalDoc,
  notificationDoc,
  popconfirmDoc,
  progressDoc,
  resultDoc,
  skeletonDoc,
];
