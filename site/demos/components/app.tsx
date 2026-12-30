import { createSignal } from "solid-js";
import { App, Button, Card, ConfigProvider, Flex, Segmented, Space, Tag } from "@s-design/sui";
import type { NotificationPlacement } from "@s-design/sui";
import { t } from "../../state";
import type { ComponentDoc } from "../types";

function BasicAppConsumer() {
  const { message, modal, notification } = App.useApp();
  const [lastAction, setLastAction] = createSignal<string | null>(null);

  return (
    <Flex vertical gap="small">
      <Space wrap>
        <Button
          type="primary"
          onClick={() => {
            message.success(
              t("已通过 App.useApp() 发送消息", "Message triggered via App.useApp()")
            );
            setLastAction("message.success()");
          }}
        >
          {t("打开消息", "Open Message")}
        </Button>
        <Button
          onClick={() => {
            modal.confirm({
              title: t("确认删除该条目？", "Delete this item?"),
              content: t(
                "此对话框由 App.useApp().modal.confirm 渲染，自动继承上下文。",
                "Rendered via App.useApp().modal.confirm and inherits ConfigProvider context."
              ),
              onOk: () => {
                message.info(t("已确认操作", "Confirmed"));
                setLastAction("modal.confirm() -> OK");
              },
              onCancel: () => {
                setLastAction("modal.confirm() -> Cancel");
              },
            });
          }}
        >
          {t("确认对话框", "Open Modal Confirm")}
        </Button>
        <Button
          onClick={() => {
            notification.info({
              title: t("通知提醒", "Notification"),
              description: t(
                "来自 App.useApp().notification.info 的提示信息。",
                "Triggered via App.useApp().notification.info."
              ),
            });
            setLastAction("notification.info()");
          }}
        >
          {t("打开通知", "Open Notification")}
        </Button>
      </Space>
      <div style={{ "font-size": "12px", color: "var(--s-color-text-secondary)" }}>
        {t("最近调用：", "Last call:")}{" "}
        <Tag color="blue">{lastAction() ?? t("等待操作", "Waiting for action")}</Tag>
      </div>
    </Flex>
  );
}

function ContextInheritedConsumer(props: { prefix: () => string; color: () => string }) {
  const { message, modal, notification } = App.useApp();

  return (
    <Space wrap>
      <Button
        type="primary"
        onClick={() =>
          message.success(
            t(
              `消息前缀：${props.prefix()}-message`,
              `Message class prefix: ${props.prefix()}-message`
            )
          )
        }
      >
        {t("触发消息", "Trigger Message")}
      </Button>
      <Button
        onClick={() =>
          modal.confirm({
            title: t("继承主题与前缀的确认框", "Context-Aware Confirm"),
            content: t(
              `主色 ${props.color()}，类名前缀 ${props.prefix()}-modal。`,
              `Primary ${props.color()}, modal prefix ${props.prefix()}-modal.`
            ),
            onOk: () => {
              message.info(
                t("确认按钮颜色已继承 ConfigProvider", "OK button inherited ConfigProvider theme")
              );
            },
          })
        }
      >
        {t("触发确认框", "Trigger Confirm")}
      </Button>
      <Button
        onClick={() =>
          notification.success({
            title: t("继承上下文的通知", "Context-Aware Notice"),
            description: t(
              `当前类名前缀：${props.prefix()}-notification`,
              `Active class prefix: ${props.prefix()}-notification`
            ),
          })
        }
      >
        {t("触发通知", "Trigger Notification")}
      </Button>
    </Space>
  );
}

function ConfiguredAppConsumer(props: { placement: () => NotificationPlacement }) {
  const { message, notification } = App.useApp();
  const [seq, setSeq] = createSignal(1);

  return (
    <Space wrap>
      <Button
        type="primary"
        onClick={() => {
          const n = seq();
          setSeq(n + 1);
          message.info(
            t(
              `第 ${n} 条消息（maxCount=2, duration=2s）`,
              `Message #${n} (maxCount=2, duration=2s)`
            )
          );
        }}
      >
        {t("连发受限消息", "Push Message (max 2)")}
      </Button>
      <Button
        onClick={() => {
          const n = seq();
          setSeq(n + 1);
          notification.open({
            type: "info",
            title: t(`通知 #${n}`, `Notice #${n}`),
            description: t(
              `位置：${props.placement()}，带进度条自动关闭。`,
              `Placement: ${props.placement()}, auto-closes with progress bar.`
            ),
            showProgress: true,
          });
        }}
      >
        {t("发送配置通知", "Push Notification")}
      </Button>
    </Space>
  );
}

function MyPageContent() {
  const { message, modal, notification } = App.useApp();

  return (
    <Space wrap>
      <Button type="primary" onClick={() => message.success(t("成功！", "Success!"))}>
        {t("打开消息", "Open message")}
      </Button>
      <Button
        type="primary"
        onClick={() =>
          modal.warning({
            title: t("这是一条警告信息", "This is a warning message"),
            content: t("一些提示内容...", "some messages...some messages..."),
          })
        }
      >
        {t("打开弹窗", "Open modal")}
      </Button>
      <Button
        type="primary"
        onClick={() =>
          notification.info({
            title: "Notification topLeft",
            description: "Hello, sui!",
            placement: "topLeft",
          })
        }
      >
        {t("打开通知", "Open notification")}
      </Button>
    </Space>
  );
}

function MyPage2Content() {
  const { message, notification } = App.useApp();

  return (
    <Space wrap>
      <Button type="primary" onClick={() => message.success(t("成功！", "Success!"))}>
        {t("最多显示一条消息", "Message for only one")}
      </Button>
      <Button
        type="primary"
        onClick={() =>
          notification.info({
            title: "Notification",
            description: "Hello, sui!",
          })
        }
      >
        {t("左下角通知", "Notification for bottomLeft")}
      </Button>
    </Space>
  );
}

export const appDoc: ComponentDoc = {
  name: "App",
  slug: "app",
  category: "other",
  importName: "App",
  subComponents: ["App.useApp"],
  title: { zh: "包裹组件", en: "App" },
  description: {
    zh: "提供上下文感知的 message、modal 与 notification 静态方法替代方案，自动继承 ConfigProvider 的主题、语言与动态 prefixCls。",
    en: "Wrapper providing context-aware message, modal, and notification APIs via App.useApp(), inheriting ConfigProvider theme, locale, and dynamic prefixCls.",
  },
  whenToUse: {
    zh: [
      "需要在 message、Modal.confirm、notification 中读取 ConfigProvider 的动态主题色、暗色模式或国际化文案时。",
      "需要在应用顶层统一配置 message 与 notification 的默认位置、最大数量与展示时长时。",
      "需要动态切换 prefixCls 并确保弹出的提示框与对话框同步切换类名前缀时。",
    ],
    en: [
      "When message, Modal.confirm, and notification must inherit ConfigProvider theme tokens, dark mode, or locale.",
      "When defining shared default options for message and notification at the root of an app.",
      "When dynamically switching prefixCls so feedback overlays use the updated class prefix.",
    ],
  },
  howToUse: {
    description: {
      zh: "在应用根节点包裹 <App>（通常放在 <ConfigProvider> 内层），在子组件中调用 App.useApp() 获取实例。",
      en: "Wrap your app root with <App> inside <ConfigProvider>, then call App.useApp() in any descendant component.",
    },
    code: `import { App, Button, ConfigProvider } from "@s-design/sui";

function Page() {
  const { message, modal, notification } = App.useApp();

  return (
    <Button
      type="primary"
      onClick={() => {
        message.success("Saved!");
        notification.info({ title: "Sync complete", description: "All records updated." });
        modal.confirm({ title: "Continue?", content: "Proceed to publish." });
      }}
    >
      Run Actions
    </Button>
  );
}

export function Root() {
  return (
    <ConfigProvider>
      <App>
        <Page />
      </App>
    </ConfigProvider>
  );
}`,
  },
  demos: [
    {
      id: "basic",
      title: { zh: "基础用法（App.useApp）", en: "Basic App.useApp()" },
      description: {
        zh: "在 <App> 包裹的子组件中调用 App.useApp()，一次性获取 message、modal 与 notification 实例。",
        en: "Call App.useApp() inside an <App> descendant to access context-bound message, modal, and notification APIs.",
      },
      code: `import { createSignal } from "solid-js";
import { App, Button, Flex, Space, Tag } from "@s-design/sui";

function ActionButtons() {
  const { message, modal, notification } = App.useApp();
  const [lastAction, setLastAction] = createSignal("Waiting for action");

  return (
    <Flex vertical gap="small">
      <Space wrap>
        <Button
          type="primary"
          onClick={() => {
            message.success("Message triggered via App.useApp()");
            setLastAction("message.success()");
          }}
        >
          Open Message
        </Button>
        <Button
          onClick={() => {
            modal.confirm({
              title: "Delete this item?",
              content: "Rendered via App.useApp().modal.confirm.",
              onOk: () => {
                message.info("Confirmed");
                setLastAction("modal.confirm() -> OK");
              },
              onCancel: () => setLastAction("modal.confirm() -> Cancel"),
            });
          }}
        >
          Open Modal Confirm
        </Button>
        <Button
          onClick={() => {
            notification.info({
              title: "Notification",
              description: "Triggered via App.useApp().notification.info.",
            });
            setLastAction("notification.info()");
          }}
        >
          Open Notification
        </Button>
      </Space>
      <div>
        Last call: <Tag color="blue">{lastAction()}</Tag>
      </div>
    </Flex>
  );
}

export function BasicAppDemo() {
  return (
    <App>
      <ActionButtons />
    </App>
  );
}`,
      render: () => (
        <App>
          <BasicAppConsumer />
        </App>
      ),
    },
    {
      id: "inherit-config-provider",
      title: {
        zh: "继承 ConfigProvider 主题与动态 prefixCls",
        en: "Inheriting ConfigProvider Theme & Dynamic prefixCls",
      },
      description: {
        zh: "切换外层 ConfigProvider 的 prefixCls 与主色 token，通过 App.useApp() 唤起的消息、确认框与通知会同步应用最新前缀与主题色。",
        en: "Toggle ConfigProvider prefixCls and colorPrimary to see message, modal.confirm, and notification from App.useApp() inherit them live.",
      },
      code: `import { createSignal } from "solid-js";
import { App, Button, Card, ConfigProvider, Flex, Segmented, Space, Tag } from "@s-design/sui";

function TriggerPanel(props: { prefix: () => string; color: () => string }) {
  const { message, modal, notification } = App.useApp();

  return (
    <Space wrap>
      <Button
        type="primary"
        onClick={() => message.success("Message prefix: " + props.prefix() + "-message")}
      >
        Trigger Message
      </Button>
      <Button
        onClick={() =>
          modal.confirm({
            title: "Context-Aware Confirm",
            content: "Primary " + props.color() + ", modal prefix " + props.prefix() + "-modal.",
            onOk: () => message.info("OK button inherited ConfigProvider theme"),
          })
        }
      >
        Trigger Confirm
      </Button>
      <Button
        onClick={() =>
          notification.success({
            title: "Context-Aware Notice",
            description: "Active class prefix: " + props.prefix() + "-notification",
          })
        }
      >
        Trigger Notification
      </Button>
    </Space>
  );
}

export function AppInheritContextDemo() {
  const [prefix, setPrefix] = createSignal("s");
  const [color, setColor] = createSignal("#1677ff");

  return (
    <Flex vertical gap="middle">
      <Space wrap>
        <Segmented
          options={[
            { label: 'prefixCls="s"', value: "s" },
            { label: 'prefixCls="acme"', value: "acme" },
          ]}
          value={prefix()}
          onChange={(v) => setPrefix(String(v))}
        />
        <Segmented
          options={[
            { label: "Blue", value: "#1677ff" },
            { label: "Purple", value: "#722ed1" },
            { label: "Cyan", value: "#13c2c2" },
          ]}
          value={color()}
          onChange={(v) => setColor(String(v))}
        />
      </Space>
      <ConfigProvider prefixCls={prefix()} theme={{ token: { colorPrimary: color() } }}>
        <App>
          <Card size="small" title="Scoped App Context">
            <Flex vertical gap="small">
              <Space wrap>
                <Tag color="blue">{prefix()}-app</Tag>
                <Tag>{prefix()}-message</Tag>
                <Tag>{prefix()}-modal</Tag>
                <Tag>{prefix()}-notification</Tag>
              </Space>
              <TriggerPanel prefix={prefix} color={color} />
            </Flex>
          </Card>
        </App>
      </ConfigProvider>
    </Flex>
  );
}`,
      render: () => {
        const [prefix, setPrefix] = createSignal("s");
        const [color, setColor] = createSignal("#1677ff");
        return (
          <Flex vertical gap="middle">
            <Space wrap>
              <Segmented
                options={[
                  { label: 'prefixCls="s"', value: "s" },
                  { label: 'prefixCls="acme"', value: "acme" },
                ]}
                value={prefix()}
                onChange={(v) => setPrefix(String(v))}
              />
              <Segmented
                options={[
                  { label: t("拂晓蓝", "Blue"), value: "#1677ff" },
                  { label: t("酱紫", "Purple"), value: "#722ed1" },
                  { label: t("明青", "Cyan"), value: "#13c2c2" },
                ]}
                value={color()}
                onChange={(v) => setColor(String(v))}
              />
            </Space>
            <ConfigProvider prefixCls={prefix()} theme={{ token: { colorPrimary: color() } }}>
              <App>
                <Card size="small" title={t("作用域 App 上下文", "Scoped App Context")}>
                  <Flex vertical gap="small">
                    <Space wrap>
                      <Tag color="blue">{`${prefix()}-app`}</Tag>
                      <Tag>{`${prefix()}-message`}</Tag>
                      <Tag>{`${prefix()}-modal`}</Tag>
                      <Tag>{`${prefix()}-notification`}</Tag>
                    </Space>
                    <ContextInheritedConsumer prefix={prefix} color={color} />
                  </Flex>
                </Card>
              </App>
            </ConfigProvider>
          </Flex>
        );
      },
    },
    {
      id: "config",
      title: { zh: "全局消息与通知配置", en: "Custom message & notification Config" },
      description: {
        zh: "通过 App 的 message 与 notification 属性统一设置 maxCount、duration、top/bottom 与 placement。",
        en: "Configure shared defaults for message and notification instances directly via props on <App>.",
      },
      code: `import { createSignal } from "solid-js";
import { App, Button, Flex, Segmented, Space } from "@s-design/sui";
import type { NotificationPlacement } from "@s-design/sui";

function ConfiguredButtons(props: { placement: () => NotificationPlacement }) {
  const { message, notification } = App.useApp();
  const [seq, setSeq] = createSignal(1);

  return (
    <Space wrap>
      <Button
        type="primary"
        onClick={() => {
          const n = seq();
          setSeq(n + 1);
          message.info("Message #" + n + " (maxCount=2, duration=2s)");
        }}
      >
        Push Message (max 2)
      </Button>
      <Button
        onClick={() => {
          const n = seq();
          setSeq(n + 1);
          notification.open({
            type: "info",
            title: "Notice #" + n,
            description: "Placement: " + props.placement() + ", auto-closes with progress bar.",
            showProgress: true,
          });
        }}
      >
        Push Notification
      </Button>
    </Space>
  );
}

export function AppConfigDemo() {
  const [placement, setPlacement] = createSignal<NotificationPlacement>("bottomRight");

  return (
    <Flex vertical gap="middle">
      <Segmented
        options={[
          { label: "topRight", value: "topRight" },
          { label: "bottomRight", value: "bottomRight" },
          { label: "bottomLeft", value: "bottomLeft" },
        ]}
        value={placement()}
        onChange={(v) => setPlacement(v as NotificationPlacement)}
      />
      <App
        message={{ maxCount: 2, duration: 2, top: 64 }}
        notification={{ placement: placement(), duration: 3, maxCount: 2, bottom: 32 }}
      >
        <ConfiguredButtons placement={placement} />
      </App>
    </Flex>
  );
}`,
      render: () => {
        const [placement, setPlacement] = createSignal<NotificationPlacement>("bottomRight");
        return (
          <Flex vertical gap="middle">
            <div>
              <Segmented
                options={[
                  { label: "topRight", value: "topRight" },
                  { label: "bottomRight", value: "bottomRight" },
                  { label: "bottomLeft", value: "bottomLeft" },
                ]}
                value={placement()}
                onChange={(v) => setPlacement(v as NotificationPlacement)}
              />
            </div>
            <App
              message={{ maxCount: 2, duration: 2, top: 64 }}
              notification={{
                placement: placement(),
                duration: 3,
                maxCount: 2,
                bottom: 32,
              }}
            >
              <ConfiguredAppConsumer placement={placement} />
            </App>
          </Flex>
        );
      },
    },
    {
      id: "custom-wrapper-element",
      title: { zh: "自定义包裹元素", en: "Custom Wrapper Element" },
      description: {
        zh: 'component 默认渲染 <div>；可改为语义化标签（如 "section"）或设为 false 移除多余 DOM 节点。',
        en: 'component defaults to "div". Pass an intrinsic tag name such as "section" or false to skip rendering a wrapper node.',
      },
      code: `import { createSignal } from "solid-js";
import { App, Flex, Segmented, Tag } from "@s-design/sui";

export function AppWrapperDemo() {
  const [tag, setTag] = createSignal<"div" | "section" | "none">("section");

  return (
    <Flex vertical gap="small">
      <Segmented
        options={[
          { label: 'component="div"', value: "div" },
          { label: 'component="section"', value: "section" },
          { label: "component={false}", value: "none" },
        ]}
        value={tag()}
        onChange={(v) => setTag(v as "div" | "section" | "none")}
      />
      <App
        component={tag() === "none" ? false : tag()}
        style={{
          padding: "12px 16px",
          border: "1px dashed var(--s-color-border)",
          "border-radius": "var(--s-radius-lg)",
        }}
      >
        <Tag color={tag() === "none" ? "default" : "blue"}>
          {tag() === "none" ? "No wrapper element" : "<" + tag() + ' class="s-app">'}
        </Tag>
      </App>
    </Flex>
  );
}`,
      render: () => {
        const [tag, setTag] = createSignal<"div" | "section" | "none">("section");
        return (
          <Flex vertical gap="small">
            <div>
              <Segmented
                options={[
                  { label: 'component="div"', value: "div" },
                  { label: 'component="section"', value: "section" },
                  { label: "component={false}", value: "none" },
                ]}
                value={tag()}
                onChange={(v) => setTag(v as "div" | "section" | "none")}
              />
            </div>
            <App
              component={(() => {
                const v = tag();
                return v === "none" ? false : v;
              })()}
              style={{
                padding: "12px 16px",
                border: "1px dashed var(--s-color-border)",
                "border-radius": "var(--s-radius-lg)",
              }}
            >
              <Tag color={tag() === "none" ? "default" : "blue"}>
                {tag() === "none"
                  ? t("无外层包裹节点", "No wrapper element")
                  : `<${tag()} class="s-app">`}
              </Tag>
            </App>
          </Flex>
        );
      },
    },
    {
      id: "myPage",
      title: { zh: "子页面使用 useApp（myPage）", en: "Sub-page with useApp (myPage)" },
      description: {
        zh: "演示在嵌套子页面组件中通过 App.useApp() 同时调用 message、modal.warning 与 notification.info。",
        en: "Shows calling message, modal.warning, and notification.info together from a sub-page component using App.useApp().",
      },
      code: `import { App, Button, Space } from "@s-design/sui";

function MyPage() {
  const { message, modal, notification } = App.useApp();

  return (
    <Space wrap>
      <Button type="primary" onClick={() => message.success("Success!")}>
        Open message
      </Button>
      <Button
        type="primary"
        onClick={() =>
          modal.warning({
            title: "This is a warning message",
            content: "some messages...some messages...",
          })
        }
      >
        Open modal
      </Button>
      <Button
        type="primary"
        onClick={() =>
          notification.info({
            title: "Notification topLeft",
            description: "Hello, sui!",
            placement: "topLeft",
          })
        }
      >
        Open notification
      </Button>
    </Space>
  );
}

export function AppMyPageDemo() {
  return (
    <App>
      <MyPage />
    </App>
  );
}`,
      render: () => (
        <App>
          <MyPageContent />
        </App>
      ),
    },
    {
      id: "myPage2",
      title: { zh: "独立配置子页面（myPage2）", en: "Configured Sub-page (myPage2)" },
      description: {
        zh: "配合外层 <App message={{ maxCount: 1 }} notification={{ placement: 'bottomLeft' }}> 在子页面中触发单条消息与左下角通知。",
        en: "Pairs with <App message={{ maxCount: 1 }} notification={{ placement: 'bottomLeft' }}> to restrict messages and pin notifications.",
      },
      code: `import { App, Button, Space } from "@s-design/sui";

function MyPage2() {
  const { message, notification } = App.useApp();

  return (
    <Space wrap>
      <Button type="primary" onClick={() => message.success("Success!")}>
        Message for only one
      </Button>
      <Button
        type="primary"
        onClick={() =>
          notification.info({
            title: "Notification",
            description: "Hello, sui!",
          })
        }
      >
        Notification for bottomLeft
      </Button>
    </Space>
  );
}

export function AppMyPage2Demo() {
  return (
    <App message={{ maxCount: 1 }} notification={{ placement: "bottomLeft" }}>
      <MyPage2 />
    </App>
  );
}`,
      render: () => (
        <App message={{ maxCount: 1 }} notification={{ placement: "bottomLeft" }}>
          <MyPage2Content />
        </App>
      ),
    },
  ],
  props: [
    {
      name: "message",
      description: {
        zh: "传递给内部 useMessage() 的默认配置",
        en: "Default options forwarded to internal useMessage()",
      },
      type: "MessageConfigOptions",
    },
    {
      name: "notification",
      description: {
        zh: "传递给内部 useNotification() 的默认配置",
        en: "Default options forwarded to internal useNotification()",
      },
      type: "NotificationConfigOptions",
    },
    {
      name: "component",
      description: {
        zh: "包裹元素的 HTML 标签名，传 false 时不渲染额外包裹节点",
        en: "Intrinsic tag name for the wrapper, or false to omit the wrapper DOM node",
      },
      type: "keyof JSX.IntrinsicElements | false",
      default: '"div"',
    },
    {
      name: "class",
      description: {
        zh: "包裹容器自定义类名（仅在 component !== false 时生效）",
        en: "Additional class name on wrapper element (when component !== false)",
      },
      type: "string",
    },
    {
      name: "style",
      description: {
        zh: "包裹容器自定义内联样式（仅在 component !== false 时生效）",
        en: "Inline style on wrapper element (when component !== false)",
      },
      type: "JSX.CSSProperties | string",
    },
    {
      name: "children",
      description: { zh: "应用子树内容", en: "Application subtree" },
      type: "JSX.Element",
    },
  ],
  extraTables: [
    {
      id: "use-app-return",
      title: { zh: "App.useApp() 返回值（UseAppProps）", en: "App.useApp() Return (UseAppProps)" },
      description: {
        zh: "在 <App> 子树中调用 App.useApp() 返回上下文绑定实例；在 <App> 外部调用时回退到静态默认实例。",
        en: "Returns context-bound APIs inside <App>, or falls back to static singletons outside <App>.",
      },
      props: [
        {
          name: "message",
          description: {
            zh: "消息实例，含 open / info / success / warning / error / loading / destroy",
            en: "Message instance with open / info / success / warning / error / loading / destroy",
          },
          type: "MessageInstance",
        },
        {
          name: "modal",
          description: {
            zh: "确认框实例，含 info / success / error / warning / warn / confirm",
            en: "Modal functions with info / success / error / warning / warn / confirm",
          },
          type: "ModalStaticFunctions",
        },
        {
          name: "notification",
          description: {
            zh: "通知实例，含 open / info / success / warning / error / destroy",
            en: "Notification instance with open / info / success / warning / error / destroy",
          },
          type: "NotificationInstance",
        },
      ],
    },
    {
      id: "app-message-config",
      title: { zh: "MessageConfigOptions", en: "MessageConfigOptions" },
      props: [
        {
          name: "top",
          description: { zh: "消息距顶部偏移（px）", en: "Top offset in pixels" },
          type: "number",
          default: "8",
        },
        {
          name: "duration",
          description: { zh: "默认自动关闭秒数", en: "Default auto-close duration (seconds)" },
          type: "number",
          default: "3",
        },
        {
          name: "maxCount",
          description: { zh: "最大同时显示数量", en: "Maximum simultaneous messages" },
          type: "number",
          default: "6",
        },
        {
          name: "pauseOnHover",
          description: { zh: "悬停时暂停计时", en: "Pause auto-dismiss timer on hover" },
          type: "boolean",
          default: "true",
        },
        {
          name: "prefixCls",
          description: { zh: "覆盖消息组件前缀类名", en: "Override message class prefix" },
          type: "string",
        },
      ],
    },
    {
      id: "app-notification-config",
      title: { zh: "NotificationConfigOptions", en: "NotificationConfigOptions" },
      props: [
        {
          name: "placement",
          description: { zh: "默认弹出位置", en: "Default corner placement" },
          type: '"top" | "topLeft" | "topRight" | "bottom" | "bottomLeft" | "bottomRight"',
          default: '"topRight"',
        },
        {
          name: "top",
          description: { zh: "顶部弹出时距顶偏移（px）", en: "Offset from top edge in pixels" },
          type: "number",
          default: "24",
        },
        {
          name: "bottom",
          description: { zh: "底部弹出时距底偏移（px）", en: "Offset from bottom edge in pixels" },
          type: "number",
          default: "24",
        },
        {
          name: "duration",
          description: {
            zh: "默认自动关闭秒数（传 false 或 null 禁用自动关闭）",
            en: "Auto-close duration in seconds (false/null disables)",
          },
          type: "number | false | null",
          default: "4.5",
        },
        {
          name: "maxCount",
          description: { zh: "最大同时显示数量", en: "Maximum simultaneous notifications" },
          type: "number",
        },
        {
          name: "stack",
          description: {
            zh: "堆叠折叠配置",
            en: "Notification stack folding config",
          },
          type: "boolean | { threshold?: number }",
          default: "{ threshold: 3 }",
        },
        {
          name: "pauseOnHover",
          description: { zh: "悬停时暂停计时与进度条", en: "Pause timer and progress on hover" },
          type: "boolean",
          default: "true",
        },
        {
          name: "rtl",
          description: {
            zh: "是否启用 RTL 方向（未传时跟随 ConfigProvider direction）",
            en: "Enable RTL layout (defaults to ConfigProvider direction)",
          },
          type: "boolean",
        },
        {
          name: "prefixCls",
          description: { zh: "覆盖通知组件前缀类名", en: "Override notification class prefix" },
          type: "string",
        },
        {
          name: "getContainer",
          description: {
            zh: "静态单例模式下的挂载容器（useNotification 使用上下文挂载点）",
            en: "Mount node for static singleton API (hook mode renders inside App)",
          },
          type: "() => HTMLElement",
        },
      ],
    },
  ],
  semanticSlots: [
    {
      slot: "root",
      description: {
        zh: "包裹元素（component !== false 时渲染，类名默认为 .s-app，通过 class / style 定制）",
        en: "Wrapper element rendered when component !== false (.s-app by default, styled via class/style)",
      },
    },
  ],
  designTokens: [
    {
      name: "--s-color-text",
      description: { zh: "包裹容器默认文本颜色", en: "Default text color inside wrapper" },
      type: "color",
      default: "rgba(0, 0, 0, 0.88)",
    },
    {
      name: "--s-font-size",
      description: { zh: "包裹容器基础字号", en: "Base font size inside wrapper" },
      type: "string",
      default: "14px",
    },
    {
      name: "--s-line-height",
      description: { zh: "包裹容器基础行高", en: "Base line height inside wrapper" },
      type: "number",
      default: "1.5714285714",
    },
    {
      name: "--s-font-sans",
      description: { zh: "包裹容器默认字体栈", en: "Default sans-serif font stack" },
      type: "string",
      default:
        '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, "Noto Sans", sans-serif',
    },
  ],
  faq: [
    {
      question: {
        zh: "为什么必须将 App.useApp() 写在 <App> 的子组件里？",
        en: "Why must App.useApp() be called inside a descendant component of <App>?",
      },
      answer: {
        zh: "AppContext 的值由 <App> 提供。如果在渲染 <App> 的同一组件中调用 App.useApp()，会读取到默认回退的静态单例，从而无法继承 ConfigProvider 的主题与前缀。",
        en: "AppContext is provided by <App>. Calling App.useApp() in the same component that renders <App> reads the default static fallback instead of the context-bound instances.",
      },
    },
    {
      question: {
        zh: "直接调用静态 message.success() 和 App.useApp().message.success() 有什么区别？",
        en: "How does static message.success() differ from App.useApp().message.success()?",
      },
      answer: {
        zh: "静态方法直接挂载到 document.body 的独立根节点，脱离了组件树中的 ConfigContext；App.useApp() 挂载在 <App> 内部，能够实时读取主题、国际化与动态 prefixCls。",
        en: "Static methods mount outside the component tree onto document.body and cannot read ConfigContext. App.useApp() renders inside <App> and inherits theme, locale, and prefixCls.",
      },
    },
    {
      question: {
        zh: "设置 component={false} 会有什么影响？",
        en: "What happens when component={false} is set?",
      },
      answer: {
        zh: "将不再渲染外层 .s-app 包裹标签（class、style 不会落到容器 DOM），仅保留 Fragment 中的 holder 节点与子组件。",
        en: "The outer .s-app element is omitted (so class and style are not attached to a wrapper DOM node); only the holders and children render.",
      },
    },
  ],
};
