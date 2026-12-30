import { Button, message, Space } from "@s-design/sui";
import { SparklesIcon } from "@icons";
import { t } from "../../state";
import type { ComponentDoc } from "../types";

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

export const messageDoc: ComponentDoc = {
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
    code: `import { Button, message } from "@s-design/sui";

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
      id: "info",
      title: { zh: "普通提示", en: "Normal Prompt" },
      description: {
        zh: "信息提醒反馈。",
        en: "Normal message for information.",
      },
      code: `import { Button, message } from "@s-design/sui";

export function MessageInfoDemo() {
  return (
    <Button type="primary" onClick={() => message.info("This is a normal message")}>
      Display normal message
    </Button>
  );
}`,
      render: () => (
        <Button
          type="primary"
          onClick={() => message.info(t("这是一条普通提示", "This is a normal message"))}
        >
          {t("显示普通提醒", "Display normal message")}
        </Button>
      ),
    },
    {
      id: "other",
      title: { zh: "五种状态提示", en: "Five Message Types" },
      description: {
        zh: "悬停或聚焦提示时自动暂停自动关闭倒计时，error 类型会以高优先级播报给屏幕阅读器。",
        en: "Hovering or focusing a toast pauses its auto-dismiss timer; error announcements use high screen-reader priority.",
      },
      code: `import { Button, message, Space } from "@s-design/sui";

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
          <Button onClick={() => message.info(t("这是一条普通提示", "Info message"))}>Info</Button>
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
      code: `import { Button, message, Space } from "@s-design/sui";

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
                  msgApi.success(t("来自 useMessage 的提示 (top: 72)", "From useMessage (top: 72)"))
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
      id: "duration",
      title: { zh: "自定义时长、关闭按钮与销毁", en: "Duration, Closable & Destroy" },
      description: {
        zh: "duration={0} 不自动关闭，可通过关闭按钮、返回的关闭句柄函数或 message.destroy() 手动移除。",
        en: "Set duration={0} for persistent toasts dismissed via close button, returned handle, or message.destroy().",
      },
      code: `import { Button, message, Space } from "@s-design/sui";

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
          <Button onClick={openManualMessageHandle}>{t("句柄手动关闭", "Close via Handle")}</Button>
          <Button danger onClick={() => message.destroy()}>
            {t("销毁全部", "Destroy All")}
          </Button>
        </Space>
      ),
    },
    {
      id: "thenable",
      title: { zh: "Promise 链式回调", en: "Promise Interface" },
      description: {
        zh: "每条消息返回可 await / .then() 的 MessageTypeHandle 句柄，在提示关闭动画完成后 resolve。",
        en: "Every call returns a MessageTypeHandle supporting .then() and await after the notice exits.",
      },
      code: `import { Button, message } from "@s-design/sui";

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
      id: "update",
      title: { zh: "通过唯一 key 原位更新", en: "Update by Key" },
      description: {
        zh: "复用同一个 key 将 Loading 原地切换为 Success，不产生重复节点。",
        en: "Reuse key to morph a loading toast into success in place without duplicates.",
      },
      code: `import { Button, message } from "@s-design/sui";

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
      id: "loading",
      title: { zh: "加载中", en: "Message with loading indicator" },
      description: {
        zh: "进行全局 loading，异步自行移除。",
        en: "Display a global loading indicator that removes itself asynchronously.",
      },
      code: `import { Button, message } from "@s-design/sui";

export function MessageLoadingDemo() {
  const show = () => {
    const hide = message.loading("Action in progress...", 0);
    setTimeout(hide, 2500);
  };
  return <Button onClick={show}>Display a loading indicator</Button>;
}`,
      render: () => (
        <Button
          onClick={() => {
            const hide = message.loading(t("正在加载中...", "Action in progress..."), 0);
            window.setTimeout(hide, 2500);
          }}
        >
          {t("显示加载中", "Display a loading indicator")}
        </Button>
      ),
    },
    {
      id: "stack",
      title: { zh: "堆叠展示", en: "Stacked Messages" },
      description: {
        zh: "连续触发多条消息时自动垂直排列并平滑过渡。",
        en: "Multiple messages stack smoothly with vertical glide transitions.",
      },
      code: `import { Button, message } from "@s-design/sui";

export function MessageStackDemo() {
  let count = 0;
  return (
    <Button
      type="primary"
      onClick={() => {
        count += 1;
        message.info(\`Stacked message #\${count}\`);
      }}
    >
      Push Message
    </Button>
  );
}`,
      render: () => {
        let count = 0;
        return (
          <Button
            type="primary"
            onClick={() => {
              count += 1;
              message.info(t(`堆叠消息 #${count}`, `Stacked message #${count}`));
            }}
          >
            {t("连续推入消息", "Push Message")}
          </Button>
        );
      },
    },
    {
      id: "style-class",
      title: { zh: "自定义语义结构的样式和类", en: "Custom Semantic Styles & Classes" },
      description: {
        zh: "通过 classes 与 styles 传入对象或函数定制语义节点。",
        en: "Customize semantic DOM slots using classes and styles as objects or functions.",
      },
      code: `import { Button, message, Space } from "@s-design/sui";

export function MessageStyleClassDemo() {
  return (
    <Space>
      <Button
        onClick={() =>
          message.info({
            content: "Object semantic styles",
            classes: { root: "demo-msg-root" },
            styles: { root: { "border-color": "var(--s-primary)" } },
          })
        }
      >
        Object Styles
      </Button>
      <Button
        type="primary"
        onClick={() =>
          message.success({
            content: "Function semantic styles",
            styles: ({ props }) => ({
              root: {
                "font-weight": props.type === "success" ? 600 : 400,
              },
            }),
          })
        }
      >
        Function Styles
      </Button>
    </Space>
  );
}`,
      render: () => (
        <Space>
          <Button
            onClick={() =>
              message.info({
                content: t("对象形式语义化样式", "Object semantic styles"),
                classes: { root: "demo-msg-root" },
                styles: { root: { "border-color": "var(--s-primary)" } },
              })
            }
          >
            {t("对象样式", "Object Styles")}
          </Button>
          <Button
            type="primary"
            onClick={() =>
              message.success({
                content: t("函数形式语义化样式", "Function semantic styles"),
                styles: ({ props }) => ({
                  root: {
                    "font-weight": props.type === "success" ? 600 : 400,
                  },
                }),
              })
            }
          >
            {t("函数样式", "Function Styles")}
          </Button>
        </Space>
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
      code: `import { Button, message } from "@s-design/sui";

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
    { slot: "list", description: { zh: "消息列表根容器", en: "Message list container" } },
    {
      slot: "listContent",
      description: {
        zh: "消息列表动态高度内容区",
        en: "Message list animated height content wrapper",
      },
    },
    {
      slot: "wrapper",
      description: { zh: "单条消息定位包裹层", en: "Individual message positioning wrapper" },
    },
    { slot: "content", description: { zh: "内部 flex 容器", en: "Inner content wrapper" } },
    { slot: "icon", description: { zh: "状态图标", en: "Icon slot" } },
    {
      slot: "title",
      description: {
        zh: "消息标题文本（text 语义别名）",
        en: "Message title text (semantic alias for text)",
      },
    },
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
};
