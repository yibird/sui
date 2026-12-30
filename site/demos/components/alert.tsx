import { createSignal, For } from "solid-js";
import { Alert, Button, ConfigProvider, Flex, message, Space, Switch } from "@s-design/sui";
import { SparklesIcon } from "@icons";
import { t } from "../../state";
import type { ComponentDoc } from "../types";

export const alertDoc: ComponentDoc = {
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
      id: "basic",
      title: { zh: "基本用法", en: "Basic" },
      description: {
        zh: "最简单的用法，适用于简短的警告提示。",
        en: "The simplest usage for short messages.",
      },
      code: `import { Alert } from "@s-design/sui";

export function AlertBasicDemo() {
  return <Alert title="Success Text" type="success" />;
}`,
      render: () => <Alert title={t("成功提示文案", "Success Text")} type="success" />,
    },
    {
      id: "style",
      title: { zh: "四种类型", en: "Four Types" },
      description: {
        zh: "info / success / warning / error 对应 Antd 5 柔和底色。",
        en: "Soft Antd 5 surface tints for info, success, warning, and error.",
      },
      code: `import { Alert, Flex } from "@s-design/sui";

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
      id: "description",
      title: { zh: "图标与辅助描述", en: "Icon & Description" },
      description: {
        zh: "showIcon 展示实心状态图标，搭配 description 提供更详尽的上下文解释。",
        en: "Pair showIcon filled icons with descriptive copy for richer feedback.",
      },
      code: `import { Alert, Flex } from "@s-design/sui";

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
      id: "filled",
      title: { zh: "无边框填充", en: "Filled Variant" },
      description: {
        zh: '通过 variant="filled" 隐藏边框。',
        en: 'Hide the border with variant="filled".',
      },
      code: `import { Alert } from "@s-design/sui";

export function AlertFilledDemo() {
  return <Alert title="Info Text" type="info" variant="filled" />;
}`,
      render: () => <Alert title={t("无边框信息提示", "Info Text")} type="info" variant="filled" />,
    },
    {
      id: "icon",
      title: { zh: "图标", en: "Icon" },
      description: {
        zh: "可口的图标让信息类型更加醒目。",
        en: "A relevant icon makes information clearer and more friendly.",
      },
      code: `import { Alert, Flex } from "@s-design/sui";

export function AlertIconDemo() {
  return (
    <Flex vertical gap="small">
      <Alert title="Success Tips" type="success" showIcon />
      <Alert title="Informational Notes" type="info" showIcon />
      <Alert title="Warning" type="warning" showIcon closable />
      <Alert title="Error" type="error" showIcon />
    </Flex>
  );
}`,
      render: () => (
        <Flex vertical gap="small">
          <Alert title={t("成功提示", "Success Tips")} type="success" showIcon />
          <Alert title={t("信息提示", "Informational Notes")} type="info" showIcon />
          <Alert title={t("警告提示", "Warning")} type="warning" showIcon closable />
          <Alert title={t("错误提示", "Error")} type="error" showIcon />
        </Flex>
      ),
    },
    {
      id: "loop-banner",
      title: { zh: "轮播公告", en: "Loop Banner" },
      description: {
        zh: "结合 banner 与自定义内容实现顶部滚动公告栏。",
        en: "Combine banner with marquee content to build a looping announcement bar.",
      },
      code: `import { Alert } from "@s-design/sui";

export function AlertLoopBannerDemo() {
  return (
    <Alert
      banner
      title={
        <div style={{ overflow: "hidden", "white-space": "nowrap" }}>
          I can be a component, multiple components, or just some text.
        </div>
      }
    />
  );
}`,
      render: () => (
        <Alert
          banner
          title={
            <div style={{ overflow: "hidden", "white-space": "nowrap" }}>
              {t(
                "我可以是任意组件、多个组件或滚动文本公告。",
                "I can be a component, multiple components, or just some text."
              )}
            </div>
          }
        />
      ),
    },
    {
      id: "smooth-closed",
      title: { zh: "平滑卸载", en: "Smooth Unmount" },
      description: {
        zh: "关闭时平滑折叠卸载，并可通过开关重新显示。",
        en: "Smoothly unmount Alert upon close and toggle it back with Switch.",
      },
      code: `import { createSignal, Show } from "solid-js";
import { Alert, Flex, Switch } from "@s-design/sui";

export function AlertSmoothClosedDemo() {
  const [visible, setVisible] = createSignal(true);
  return (
    <Flex vertical gap="small">
      <Show when={visible()}>
        <Alert
          title="Alert Message Text"
          type="success"
          closable
          afterClose={() => setVisible(false)}
        />
      </Show>
      <p style={{ margin: 0 }}>Click the close button to see the effect</p>
      <div>
        <Switch checked={visible()} disabled={visible()} onChange={setVisible} />
      </div>
    </Flex>
  );
}`,
      render: () => {
        const [visible, setVisible] = createSignal(true);
        return (
          <Flex vertical gap="small">
            <For each={visible() ? [1] : []}>
              {() => (
                <Alert
                  title={t("可平滑关闭的提示文本", "Alert Message Text")}
                  type="success"
                  closable
                  afterClose={() => setVisible(false)}
                />
              )}
            </For>
            <p style={{ margin: 0, "font-size": "13px", color: "var(--s-color-text-secondary)" }}>
              {t("点击关闭按钮查看平滑折叠效果", "Click the close button to see the effect")}
            </p>
            <div>
              <Switch checked={visible()} disabled={visible()} onChange={setVisible} />
            </div>
          </Flex>
        );
      },
    },
    {
      id: "closable",
      title: { zh: "可关闭与自定义关闭（含重置）", en: "Closable & Custom Close" },
      description: {
        zh: "关闭时触发平滑收起动画并回调 afterClose，支持对象形式配置 aria-label / closeIcon 或使用 closeText。",
        en: "Smooth CSS grid collapse animation firing afterClose, supporting closable object config or closeText.",
      },
      code: `import { createSignal, For } from "solid-js";
import { Alert, Button, Flex, message } from "@s-design/sui";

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
      code: `import { Alert } from "@s-design/sui";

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
      code: `import { Alert, Flex } from "@s-design/sui";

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
      code: `import { Alert, Button, Flex, message, Space } from "@s-design/sui";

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
      id: "style-class",
      title: { zh: "语义化样式定制", en: "Semantic Classes & Styles" },
      description: {
        zh: "通过 styles / classes 精准控制 root、icon、title、description、action 与 close 插槽。",
        en: "Target root, icon, title, description, action, and close slots cleanly with classes and styles.",
      },
      code: `import { Alert, Button, message } from "@s-design/sui";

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
    {
      id: "component-token",
      title: { zh: "自定义组件 Token", en: "Component Token" },
      description: {
        zh: "通过 ConfigProvider 的 theme.components 或 CSS 变量自定义 Alert 的图标尺寸与内边距。",
        en: "Customize Alert icon size and padding via ConfigProvider theme tokens.",
      },
      code: `import { Alert, ConfigProvider } from "@s-design/sui";
import { SparklesIcon } from "@icons";

export function AlertComponentTokenDemo() {
  return (
    <ConfigProvider
      theme={{
        token: {
          borderRadius: 12,
        },
      }}
    >
      <Alert
        icon={<SparklesIcon size={24} />}
        title="Success Tips"
        description="Detailed description and advice about successful copywriting."
        type="success"
        showIcon
        styles={{
          root: { padding: "16px 20px" },
          icon: { "font-size": "24px" },
        }}
      />
    </ConfigProvider>
  );
}`,
      render: () => (
        <ConfigProvider
          theme={{
            token: {
              borderRadius: 12,
            },
          }}
        >
          <Alert
            icon={<SparklesIcon size={24} />}
            title={t("成功提示", "Success Tips")}
            description={t(
              "关于成功文案的详细描述和建议。",
              "Detailed description and advice about successful copywriting."
            )}
            type="success"
            showIcon
            styles={{
              root: { padding: "16px 20px" },
              icon: { "font-size": "24px" },
            }}
          />
        </ConfigProvider>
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
      name: "successIcon",
      description: {
        zh: "自定义 success 类型默认图标（也支持通过 ConfigProvider alert.successIcon 全局配置）",
        en: "Custom default icon for success type (also configurable via ConfigProvider alert.successIcon)",
      },
      type: "JSX.Element",
    },
    {
      name: "infoIcon",
      description: {
        zh: "自定义 info 类型默认图标（也支持通过 ConfigProvider alert.infoIcon 全局配置）",
        en: "Custom default icon for info type (also configurable via ConfigProvider alert.infoIcon)",
      },
      type: "JSX.Element",
    },
    {
      name: "warningIcon",
      description: {
        zh: "自定义 warning 类型默认图标（也支持通过 ConfigProvider alert.warningIcon 全局配置）",
        en: "Custom default icon for warning type (also configurable via ConfigProvider alert.warningIcon)",
      },
      type: "JSX.Element",
    },
    {
      name: "errorIcon",
      description: {
        zh: "自定义 error 类型默认图标（也支持通过 ConfigProvider alert.errorIcon 全局配置）",
        en: "Custom default icon for error type (also configurable via ConfigProvider alert.errorIcon)",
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
    { slot: "section", description: { zh: "内容包裹区", en: "Section content wrapper" } },
    {
      slot: "content",
      description: { zh: "内容区域（section 别名）", en: "Content container (alias for section)" },
    },
    { slot: "title", description: { zh: "标题文本", en: "Title element" } },
    { slot: "description", description: { zh: "描述文本", en: "Description element" } },
    { slot: "actions", description: { zh: "操作区包裹容器", en: "Actions wrapper" } },
    {
      slot: "action",
      description: { zh: "操作区（actions 别名）", en: "Action wrapper (alias for actions)" },
    },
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
};
