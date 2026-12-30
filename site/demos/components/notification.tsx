import { createSignal } from "solid-js";
import {
  Button,
  Flex,
  InputNumber,
  message,
  notification,
  Space,
  Switch,
  Typography,
  useNotification,
} from "@s-design/sui";
import { SparklesIcon, XCircleIcon } from "@icons";
import { t } from "../../state";
import type { ComponentDoc } from "../types";

export const notificationDoc: ComponentDoc = {
  name: "Notification",
  slug: "notification",
  category: "feedback",
  importName: "notification",
  subComponents: [
    "notification.open",
    "notification.info",
    "notification.success",
    "notification.warning",
    "notification.error",
    "notification.destroy",
    "notification.config",
    "useNotification",
  ],
  title: { zh: "通知提醒框", en: "Notification" },
  description: {
    zh: "全局展示通知提醒信息的浮层卡片，支持六个弹出位置、倒计时进度条、悬停暂停、自定义操作按钮、堆叠折叠与上下文感知 Hook。",
    en: "Floating notification cards for system-wide alerts, supporting six placements, countdown progress bars, hover pause, custom actions, stacked deck mode, and a context-aware hook.",
  },
  whenToUse: {
    zh: [
      "需要从页面四角或顶部/底部边缘弹出较完整的标题与描述信息时。",
      "异步任务、后台导入导出或系统状态变化需要主动推送给用户时。",
      "通知需要附带操作按钮（如立即查看、重试、确认）或常驻展示直到手动关闭时。",
    ],
    en: [
      "When alerts need a richer title and description anchored to screen edges or corners.",
      "When pushing background job results, sync updates, or system events proactively.",
      "When notifications include inline action buttons or stay visible until manually dismissed.",
    ],
  },
  howToUse: {
    description: {
      zh: "既可以直接调用静态 notification.open/info/success/warning/error，也推荐在组件内使用 useNotification() 获取 [api, ContextHolder] 以继承 ConfigProvider 主题与语言。",
      en: "Call static notification helpers directly, or prefer useNotification() returning [api, ContextHolder] to inherit ConfigProvider theme and locale.",
    },
    code: `import { Button, notification } from "@s-design/sui";

export function App() {
  return (
    <Button
      type="primary"
      onClick={() =>
        notification.success({
          title: "Build Complete",
          description: "Production bundle finished in 14.2 seconds with zero warnings.",
        })
      }
    >
      Show Notification
    </Button>
  );
}`,
  },
  demos: [
    {
      id: "basic",
      title: { zh: "基本用法", en: "Basic" },
      description: {
        zh: "最简单的用法，4.5 秒后自动关闭。",
        en: "The simplest usage that closes the notification box after 4.5s.",
      },
      code: `import { Button, notification } from "@s-design/sui";

export function NotificationBasicDemo() {
  return (
    <Button
      type="primary"
      onClick={() =>
        notification.open({
          title: "Notification Title",
          description: "This is the content of the notification.",
        })
      }
    >
      Open the notification box
    </Button>
  );
}`,
      render: () => (
        <Button
          type="primary"
          onClick={() =>
            notification.open({
              title: t("通知标题", "Notification Title"),
              description: t(
                "这是通知提醒框的默认内容。",
                "This is the content of the notification."
              ),
            })
          }
        >
          {t("打开通知提醒框", "Open the notification box")}
        </Button>
      ),
    },
    {
      id: "with-icon",
      title: { zh: "带有图标的通知提醒框", en: "Notification with Icon" },
      description: {
        zh: "通知提醒框左侧有图标。",
        en: "A notification box with an icon at the left side.",
      },
      code: `import { Button, notification, Space } from "@s-design/sui";

export function NotificationWithIconDemo() {
  return (
    <Space>
      <Button onClick={() => notification.success({ title: "Success", description: "Saved!" })}>Success</Button>
      <Button onClick={() => notification.info({ title: "Info", description: "FYI" })}>Info</Button>
      <Button onClick={() => notification.warning({ title: "Warning", description: "Check settings" })}>Warning</Button>
      <Button onClick={() => notification.error({ title: "Error", description: "Failed to save" })}>Error</Button>
    </Space>
  );
}`,
      render: () => (
        <Space wrap>
          <Button
            onClick={() =>
              notification.success({
                title: t("成功", "Success"),
                description: t("操作已保存。", "Saved!"),
              })
            }
          >
            Success
          </Button>
          <Button
            onClick={() =>
              notification.info({
                title: t("信息", "Info"),
                description: t("这是一条通知信息。", "FYI"),
              })
            }
          >
            Info
          </Button>
          <Button
            onClick={() =>
              notification.warning({
                title: t("警告", "Warning"),
                description: t("请检查当前配置。", "Check settings"),
              })
            }
          >
            Warning
          </Button>
          <Button
            onClick={() =>
              notification.error({
                title: t("错误", "Error"),
                description: t("保存失败，请重试。", "Failed to save"),
              })
            }
          >
            Error
          </Button>
        </Space>
      ),
    },
    {
      id: "custom-icon",
      title: { zh: "自定义图标", en: "Customized Icon" },
      description: {
        zh: "图标可以被设置为任意自定义内容。",
        en: "The icon can be customized to any node.",
      },
      code: `import { Button, notification } from "@s-design/sui";

export function NotificationCustomIconDemo() {
  return (
    <Button
      type="primary"
      onClick={() =>
        notification.open({
          title: "Custom Icon",
          description: "Rendered with a custom icon node.",
          icon: <span style={{ color: "#108ee9" }}>★</span>,
        })
      }
    >
      Open Custom Icon
    </Button>
  );
}`,
      render: () => (
        <Button
          type="primary"
          onClick={() =>
            notification.open({
              title: t("自定义图标", "Custom Icon"),
              description: t("使用自定义图标组件渲染。", "Rendered with a custom icon node."),
              icon: <SparklesIcon size={20} style={{ color: "var(--s-primary)" }} />,
            })
          }
        >
          {t("自定义图标通知", "Open Custom Icon")}
        </Button>
      ),
    },
    {
      id: "custom-style",
      title: { zh: "自定义样式", en: "Customized Style" },
      description: {
        zh: "使用 style 与 class 自定义通知框样式。",
        en: "Use style and class to customize the notification box.",
      },
      code: `import { Button, notification } from "@s-design/sui";

export function NotificationCustomStyleDemo() {
  return (
    <Button
      type="primary"
      onClick={() =>
        notification.open({
          title: "Custom Style",
          description: "With custom width and border color.",
          style: { width: "420px", "border-color": "var(--s-primary)" },
        })
      }
    >
      Open Custom Style
    </Button>
  );
}`,
      render: () => (
        <Button
          type="primary"
          onClick={() =>
            notification.open({
              title: t("自定义样式", "Custom Style"),
              description: t("自定义宽度与边框颜色。", "With custom width and border color."),
              style: { width: "420px", "border-color": "var(--s-primary)" },
            })
          }
        >
          {t("自定义样式通知", "Open Custom Style")}
        </Button>
      ),
    },
    {
      id: "update",
      title: { zh: "更新消息内容", en: "Update Message Content" },
      description: {
        zh: "通过唯一的 key 来更新已展示的通知内容。",
        en: "Update content with a unique key.",
      },
      code: `import { Button, notification } from "@s-design/sui";

export function NotificationUpdateDemo() {
  const key = "updatable";
  const open = () => {
    notification.open({ key, title: "Loading...", description: "Fetching data." });
    setTimeout(() => {
      notification.success({ key, title: "Loaded!", description: "New description." });
    }, 1000);
  };
  return <Button type="primary" onClick={open}>Open Notification</Button>;
}`,
      render: () => {
        const key = "notif-updatable";
        return (
          <Button
            type="primary"
            onClick={() => {
              notification.open({
                key,
                title: t("加载中...", "Loading..."),
                description: t("正在获取数据。", "Fetching data."),
              });
              window.setTimeout(() => {
                notification.success({
                  key,
                  title: t("已更新！", "Loaded!"),
                  description: t("通知内容已通过 key 原地更新。", "New description."),
                });
              }, 1000);
            }}
          >
            {t("触发可更新通知", "Open Notification")}
          </Button>
        );
      },
    },
    {
      id: "show-with-progress",
      title: { zh: "显示倒计时进度条", en: "Show Progress" },
      description: {
        zh: "设置 showProgress 展示自动关闭倒计时进度条。",
        en: "Show an auto-dismiss countdown progress bar via showProgress.",
      },
      code: `import { Button, notification, Space } from "@s-design/sui";

export function NotificationProgressDemo() {
  return (
    <Space>
      <Button
        type="primary"
        onClick={() =>
          notification.info({
            title: "Notification Title",
            description: "Hover to pause the countdown.",
            showProgress: true,
            pauseOnHover: true,
          })
        }
      >
        Pause on hover
      </Button>
      <Button
        type="primary"
        onClick={() =>
          notification.info({
            title: "Notification Title",
            description: "Countdown continues while hovering.",
            showProgress: true,
            pauseOnHover: false,
          })
        }
      >
        Don't pause on hover
      </Button>
    </Space>
  );
}`,
      render: () => (
        <Space wrap>
          <Button
            type="primary"
            onClick={() =>
              notification.info({
                title: t("自动关闭通知", "Notification Title"),
                description: t("悬停可暂停倒计时进度条。", "Hover to pause the countdown."),
                showProgress: true,
                pauseOnHover: true,
              })
            }
          >
            {t("悬停暂停", "Pause on hover")}
          </Button>
          <Button
            type="primary"
            onClick={() =>
              notification.info({
                title: t("持续倒计时", "Notification Title"),
                description: t(
                  "悬停时倒计时进度条继续推进。",
                  "Countdown continues while hovering."
                ),
                showProgress: true,
                pauseOnHover: false,
              })
            }
          >
            {t("悬停不暂停", "Don't pause on hover")}
          </Button>
        </Space>
      ),
    },
    {
      id: "progress-color",
      title: { zh: "自定义进度条颜色", en: "Custom Progress Color" },
      description: {
        zh: "通过 styles.progress 自定义倒计时进度条颜色。",
        en: "Customize the countdown progress bar via styles.progress.",
      },
      code: `import { Button, notification } from "@s-design/sui";

export function NotificationProgressColorDemo() {
  return (
    <Button
      type="primary"
      onClick={() =>
        notification.open({
          title: "Custom Progress Color",
          description: "Styled via styles.progress.",
          showProgress: true,
          styles: { progress: { background: "linear-gradient(90deg, #1677ff, #722ed1)" } },
        })
      }
    >
      Custom Progress Color
    </Button>
  );
}`,
      render: () => (
        <Button
          type="primary"
          onClick={() =>
            notification.open({
              title: t("自定义进度条颜色", "Custom Progress Color"),
              description: t("通过 styles.progress 设置渐变色。", "Styled via styles.progress."),
              showProgress: true,
              styles: { progress: { background: "linear-gradient(90deg, #1677ff, #722ed1)" } },
            })
          }
        >
          {t("渐变进度条", "Custom Progress Color")}
        </Button>
      ),
    },
    {
      id: "style-class",
      title: { zh: "自定义语义结构的样式和类", en: "Custom Semantic Styles & Classes" },
      description: {
        zh: "通过 classes 与 styles 对象或函数定制各语义节点。",
        en: "Customize Notification semantic DOM slots with classes and styles.",
      },
      code: `import { Button, notification } from "@s-design/sui";

export function NotificationStyleClassDemo() {
  return (
    <Button
      onClick={() =>
        notification.info({
          title: "Semantic Notice",
          description: "Styled via classes and styles.",
          classes: { root: "demo-notif-root", title: "demo-notif-title" },
          styles: { title: { color: "var(--s-primary)" } },
        })
      }
    >
      Semantic Styles
    </Button>
  );
}`,
      render: () => (
        <Button
          onClick={() =>
            notification.info({
              title: t("语义化通知", "Semantic Notice"),
              description: t("通过 classes 与 styles 定制。", "Styled via classes and styles."),
              classes: { root: "demo-notif-root", title: "demo-notif-title" },
              styles: { title: { color: "var(--s-primary)" } },
            })
          }
        >
          {t("语义化样式", "Semantic Styles")}
        </Button>
      ),
    },
    {
      id: "basic-types",
      title: { zh: "基础用法与语义类型", en: "Basic & Semantic Types" },
      description: {
        zh: "使用 notification.open 展示纯文本通知，或使用 info / success / warning / error 展示带语义图标的提醒。",
        en: "Use notification.open for neutral notices, or info, success, warning, and error to display semantic status icons.",
      },
      code: `import { Button, notification, Space } from "@s-design/sui";
import { SparklesIcon } from "@icons";

export function NotificationTypesDemo() {
  return (
    <Space wrap>
      <Button
        onClick={() =>
          notification.open({
            title: "Workspace Updated",
            description: "Member permissions were synced across 3 linked teams.",
          })
        }
      >
        Basic
      </Button>
      <Button
        onClick={() =>
          notification.info({
            title: "New Release Available",
            description: "Version 2.4.0 introduces faster streaming rendering.",
          })
        }
      >
        Info
      </Button>
      <Button
        onClick={() =>
          notification.success({
            title: "Backup Completed",
            description: "Database snapshot stored in us-west-2 archive bucket.",
          })
        }
      >
        Success
      </Button>
      <Button
        onClick={() =>
          notification.warning({
            title: "Certificate Expiring",
            description: "TLS certificate for api.example.com expires in 7 days.",
          })
        }
      >
        Warning
      </Button>
      <Button
        danger
        onClick={() =>
          notification.error({
            title: "Webhook Delivery Failed",
            description: "Endpoint returned HTTP 503 after 3 retry attempts.",
          })
        }
      >
        Error
      </Button>
      <Button
        onClick={() =>
          notification.open({
            title: "Custom Icon",
            description: "You unlocked early access to the analytics dashboard.",
            icon: <SparklesIcon size={24} style={{ color: "var(--s-primary)" }} />,
          })
        }
      >
        Custom Icon
      </Button>
    </Space>
  );
}`,
      render: () => (
        <Space wrap>
          <Button
            onClick={() =>
              notification.open({
                title: t("工作空间已更新", "Workspace Updated"),
                description: t(
                  "成员权限已同步至 3 个关联团队。",
                  "Member permissions were synced across 3 linked teams."
                ),
              })
            }
          >
            {t("基础通知", "Basic")}
          </Button>
          <Button
            onClick={() =>
              notification.info({
                title: t("发现新版本", "New Release Available"),
                description: t(
                  "v2.4.0 带来了更快的流式渲染管线。",
                  "Version 2.4.0 introduces faster streaming rendering."
                ),
              })
            }
          >
            Info
          </Button>
          <Button
            onClick={() =>
              notification.success({
                title: t("备份完成", "Backup Completed"),
                description: t(
                  "数据库快照已归档至 us-west-2 存储桶。",
                  "Database snapshot stored in us-west-2 archive bucket."
                ),
              })
            }
          >
            Success
          </Button>
          <Button
            onClick={() =>
              notification.warning({
                title: t("证书即将过期", "Certificate Expiring"),
                description: t(
                  "api.example.com 的 TLS 证书将在 7 天后过期。",
                  "TLS certificate for api.example.com expires in 7 days."
                ),
              })
            }
          >
            Warning
          </Button>
          <Button
            danger
            onClick={() =>
              notification.error({
                title: t("Webhook 推送失败", "Webhook Delivery Failed"),
                description: t(
                  "目标接口在重试 3 次后仍返回 HTTP 503。",
                  "Endpoint returned HTTP 503 after 3 retry attempts."
                ),
              })
            }
          >
            Error
          </Button>
          <Button
            onClick={() =>
              notification.open({
                title: t("自定义图标", "Custom Icon"),
                description: t(
                  "已为你开通新版分析看板内测权限。",
                  "You unlocked early access to the analytics dashboard."
                ),
                icon: <SparklesIcon size={24} style={{ color: "var(--s-primary)" }} />,
              })
            }
          >
            {t("自定义图标", "Custom Icon")}
          </Button>
        </Space>
      ),
    },
    {
      id: "placement",
      title: { zh: "六个弹出位置", en: "Six Placements" },
      description: {
        zh: "通过 placement 指定通知从 top / topLeft / topRight / bottom / bottomLeft / bottomRight 任意位置弹出。",
        en: "Control screen anchoring with top, topLeft, topRight, bottom, bottomLeft, or bottomRight.",
      },
      code: `import { Button, Flex, notification, Space } from "@s-design/sui";
import type { NotificationPlacement } from "@s-design/sui";

export function NotificationPlacementsDemo() {
  const openAt = (placement: NotificationPlacement) => {
    notification.info({
      title: "Placement: " + placement,
      description: "Anchored cleanly to the " + placement + " edge of the viewport.",
      placement,
    });
  };

  return (
    <Flex vertical gap="small">
      <Space wrap>
        <Button onClick={() => openAt("topLeft")}>topLeft</Button>
        <Button onClick={() => openAt("top")}>top</Button>
        <Button onClick={() => openAt("topRight")}>topRight</Button>
      </Space>
      <Space wrap>
        <Button onClick={() => openAt("bottomLeft")}>bottomLeft</Button>
        <Button onClick={() => openAt("bottom")}>bottom</Button>
        <Button onClick={() => openAt("bottomRight")}>bottomRight</Button>
      </Space>
    </Flex>
  );
}`,
      render: () => {
        const [api, ContextHolder] = useNotification();
        const openAt = (
          placement: "top" | "topLeft" | "topRight" | "bottom" | "bottomLeft" | "bottomRight"
        ) => {
          api.info({
            title: `${t("弹出位置：", "Placement: ")}${placement}`,
            description: t(
              `通知已锚定在视口的 ${placement} 区域。`,
              `Anchored cleanly to the ${placement} edge of the viewport.`
            ),
            placement,
          });
        };

        return (
          <Flex vertical gap="small">
            <ContextHolder />
            <Space wrap>
              <Button onClick={() => openAt("topLeft")}>topLeft</Button>
              <Button onClick={() => openAt("top")}>top</Button>
              <Button onClick={() => openAt("topRight")}>topRight</Button>
            </Space>
            <Space wrap>
              <Button onClick={() => openAt("bottomLeft")}>bottomLeft</Button>
              <Button onClick={() => openAt("bottom")}>bottom</Button>
              <Button onClick={() => openAt("bottomRight")}>bottomRight</Button>
            </Space>
          </Flex>
        );
      },
    },
    {
      id: "duration",
      title: { zh: "自动关闭时长与倒计时进度条", en: "Duration, Progress Bar & Pause on Hover" },
      description: {
        zh: "设置 showProgress 显示底部倒计时进度条；配合 duration 控制秒数（0 / false / null 表示不自动关闭），并通过 pauseOnHover 控制悬停时是否暂停计时。",
        en: "Enable showProgress for a countdown bar synced with duration (0, false, or null disables auto-close). Toggle pauseOnHover to pause both timer and bar animation on pointer hover.",
      },
      code: `import { createSignal } from "solid-js";
import { Button, Flex, Space, Switch, useNotification } from "@s-design/sui";

export function ProgressNotificationDemo() {
  const [api, ContextHolder] = useNotification();
  const [pauseOnHover, setPauseOnHover] = createSignal(true);

  return (
    <Flex vertical gap="small" align="flex-start">
      <ContextHolder />
      <Space>
        <span>Pause on hover</span>
        <Switch checked={pauseOnHover()} onChange={(checked) => setPauseOnHover(checked)} />
      </Space>
      <Space wrap>
        <Button
          type="primary"
          onClick={() =>
            api.info({
              title: "Syncing Documents",
              description: "Hover this card to pause the countdown bar when enabled.",
              duration: 5,
              showProgress: true,
              pauseOnHover: pauseOnHover(),
            })
          }
        >
          5s with Progress
        </Button>
        <Button
          onClick={() =>
            api.success({
              title: "Quick Toast",
              description: "Dismisses automatically after 2 seconds.",
              duration: 2,
              showProgress: true,
              pauseOnHover: pauseOnHover(),
            })
          }
        >
          2s Fast Close
        </Button>
        <Button
          onClick={() =>
            api.warning({
              title: "Action Required",
              description: "This notice stays open until closed manually (duration: 0).",
              duration: 0,
            })
          }
        >
          Persistent (duration: 0)
        </Button>
      </Space>
    </Flex>
  );
}`,
      render: () => {
        const [api, ContextHolder] = useNotification();
        const [pauseOnHover, setPauseOnHover] = createSignal(true);

        return (
          <Flex vertical gap="small" align="flex-start">
            <ContextHolder />
            <Space>
              <span>{t("悬停暂停倒计时 (pauseOnHover)", "Pause on hover")}</span>
              <Switch checked={pauseOnHover()} onChange={(checked) => setPauseOnHover(checked)} />
            </Space>
            <Space wrap>
              <Button
                type="primary"
                onClick={() =>
                  api.info({
                    title: t("正在同步文档", "Syncing Documents"),
                    description: pauseOnHover()
                      ? t(
                          "鼠标移入卡片即可暂停倒计时进度条。",
                          "Hover this card to pause the countdown bar."
                        )
                      : t(
                          "当前已关闭悬停暂停，倒计时将持续走完。",
                          "Hover pause is disabled; timer runs continuously."
                        ),
                    duration: 5,
                    showProgress: true,
                    pauseOnHover: pauseOnHover(),
                  })
                }
              >
                {t("5 秒 + 进度条", "5s with Progress")}
              </Button>
              <Button
                onClick={() =>
                  api.success({
                    title: t("快速提示", "Quick Toast"),
                    description: t("2 秒后自动关闭。", "Dismisses automatically after 2 seconds."),
                    duration: 2,
                    showProgress: true,
                    pauseOnHover: pauseOnHover(),
                  })
                }
              >
                {t("2 秒自动关闭", "2s Fast Close")}
              </Button>
              <Button
                onClick={() =>
                  api.warning({
                    title: t("需要手动确认", "Action Required"),
                    description: t(
                      "duration 为 0 时不会自动关闭，请点击右上角关闭按钮。",
                      "This notice stays open until closed manually (duration: 0)."
                    ),
                    duration: 0,
                  })
                }
              >
                {t("常驻不关闭", "Persistent (duration: 0)")}
              </Button>
            </Space>
          </Flex>
        );
      },
    },
    {
      id: "with-btn",
      title: { zh: "自定义操作按钮与关闭图标", en: "Custom Actions & Close Button" },
      description: {
        zh: "通过 actions（或别名 btn）注入操作按钮，并通过 closeIcon / closable 控制关闭交互，同时支持监听 onClick 与 onClose。",
        en: "Render custom buttons via actions (alias btn), customize or disable the close icon with closeIcon and closable, and listen to onClick and onClose callbacks.",
      },
      code: `import { Button, message, Space, useNotification } from "@s-design/sui";
import { XCircleIcon } from "@icons";

export function CustomActionNotificationDemo() {
  const [api, ContextHolder] = useNotification();

  const openWithActions = () => {
    const key = "invite-request";
    api.info({
      key,
      title: "Access Request",
      description: "Alex Chen requested editor access to the Billing service.",
      duration: 0,
      closeIcon: <XCircleIcon size={16} />,
      onClick: () => message.info("Notification body clicked"),
      onClose: () => message.info("Notification closed"),
      actions: (
        <Space>
          <Button
            size="small"
            onClick={(e) => {
              e.stopPropagation();
              api.destroy(key);
              message.info("Request declined");
            }}
          >
            Decline
          </Button>
          <Button
            type="primary"
            size="small"
            onClick={(e) => {
              e.stopPropagation();
              api.destroy(key);
              message.success("Access approved");
            }}
          >
            Approve
          </Button>
        </Space>
      ),
    });
  };

  const openNonClosable = () => {
    api.open({
      title: "Auto-saving Draft",
      description: "No close button is rendered (closable: false); closes in 3s.",
      closable: false,
      duration: 3,
      showProgress: true,
    });
  };

  return (
    <Space wrap>
      <ContextHolder />
      <Button type="primary" onClick={openWithActions}>
        Notification with Actions
      </Button>
      <Button onClick={openNonClosable}>Without Close Icon</Button>
    </Space>
  );
}`,
      render: () => {
        const [api, ContextHolder] = useNotification();

        const openWithActions = () => {
          const key = "invite-request-demo";
          api.info({
            key,
            title: t("权限申请", "Access Request"),
            description: t(
              "Alex Chen 申请获取计费服务的编辑权限。",
              "Alex Chen requested editor access to the Billing service."
            ),
            duration: 0,
            closeIcon: <XCircleIcon size={16} />,
            onClick: () => message.info(t("点击了通知卡片", "Notification body clicked")),
            onClose: () => message.info(t("通知已关闭", "Notification closed")),
            actions: (
              <Space>
                <Button
                  size="small"
                  onClick={(e) => {
                    e.stopPropagation();
                    api.destroy(key);
                    message.info(t("已拒绝申请", "Request declined"));
                  }}
                >
                  {t("拒绝", "Decline")}
                </Button>
                <Button
                  type="primary"
                  size="small"
                  onClick={(e) => {
                    e.stopPropagation();
                    api.destroy(key);
                    message.success(t("已批准编辑权限", "Access approved"));
                  }}
                >
                  {t("批准", "Approve")}
                </Button>
              </Space>
            ),
          });
        };

        const openNonClosable = () => {
          api.open({
            title: t("自动保存草稿", "Auto-saving Draft"),
            description: t(
              "设置了 closable: false 隐藏关闭按钮，3 秒后自动移除。",
              "No close button is rendered (closable: false); closes in 3s."
            ),
            closable: false,
            duration: 3,
            showProgress: true,
          });
        };

        return (
          <Space wrap>
            <ContextHolder />
            <Button type="primary" onClick={openWithActions}>
              {t("带操作按钮与自定义关闭图标", "Notification with Actions")}
            </Button>
            <Button onClick={openNonClosable}>{t("无关闭按钮", "Without Close Icon")}</Button>
          </Space>
        );
      },
    },
    {
      id: "stack",
      title: { zh: "堆叠折叠模式（stack）", en: "Stacked Deck Mode" },
      description: {
        zh: "同一位置的通知数量超过 stack.threshold（默认 3）时自动折叠成堆叠卡片；鼠标悬停或键盘聚焦列表区域时平滑展开。",
        en: "When notices in a placement exceed stack.threshold (default 3), older cards fold into a compact deck and expand smoothly on hover or focus.",
      },
      code: `import { createSignal } from "solid-js";
import { Button, Space, useNotification } from "@s-design/sui";
import { BellIcon } from "@icons";

export function StackedNotificationDemo() {
  const [api, ContextHolder] = useNotification({
    placement: "bottomRight",
    stack: { threshold: 2 },
    maxCount: 6,
  });
  const [seq, setSeq] = createSignal(1);

  const pushOne = () => {
    const n = seq();
    setSeq(n + 1);
    api.info({
      title: "Event #" + n,
      description: "Hover the stack in the bottom-right corner to expand all notices.",
      duration: 12,
      icon: <BellIcon size={20} />,
    });
  };

  const pushBurst = () => {
    pushOne();
    pushOne();
    pushOne();
  };

  return (
    <Space wrap>
      <ContextHolder />
      <Button type="primary" onClick={pushBurst}>
        Push 3 Notices (Stack)
      </Button>
      <Button onClick={pushOne}>Push 1 Notice</Button>
      <Button onClick={() => api.destroy()}>Clear All</Button>
    </Space>
  );
}`,
      render: () => {
        const [enabled, setEnabled] = createSignal(true);
        const [threshold, setThreshold] = createSignal(3);
        const [api, ContextHolder] = useNotification(() => ({
          placement: "topRight",
          stack: enabled() ? { threshold: threshold() } : false,
          maxCount: 10,
        }));
        const [seq, setSeq] = createSignal(1);

        const pushOne = () => {
          const n = seq();
          setSeq(n + 1);
          api.open({
            title: `${t("通知标题 #", "Notification Title #")}${n}`,
            description: t(
              "将鼠标移至右上角通知叠层上即可平滑展开全部卡片，移出自动折叠。",
              "Hover the stacked deck in the top-right corner to expand smoothly."
            ),
            duration: 0,
          });
        };

        const pushBurst = () => {
          pushOne();
          pushOne();
          pushOne();
          pushOne();
        };

        return (
          <Flex vertical gap="small" align="flex-start">
            <ContextHolder />
            <Space wrap align="center">
              <span>{t("启用堆叠 (Enabled)", "Enabled")}</span>
              <Switch checked={enabled()} onChange={setEnabled} />
              <span>{t("阈值 (Threshold)", "Threshold")}</span>
              <InputNumber
                min={1}
                max={10}
                value={threshold()}
                disabled={!enabled()}
                style={{ width: "80px" }}
                onChange={(v) => setThreshold(typeof v === "number" ? v : 3)}
              />
            </Space>
            <Space wrap>
              <Button type="primary" onClick={pushOne}>
                {t("打开通知提醒框", "Open the notification box")}
              </Button>
              <Button onClick={pushBurst}>
                {t("连续推送 4 条（触发堆叠）", "Push 4 Notices (Stack)")}
              </Button>
              <Button onClick={() => api.destroy()}>{t("清空通知", "Clear All")}</Button>
            </Space>
          </Flex>
        );
      },
    },
    {
      id: "hooks",
      title: { zh: "useNotification 与动态更新", en: "useNotification Hook & Live Update" },
      description: {
        zh: "通过相同的 key 再次调用 api.open / api.success 可原地更新已有通知内容并重置进度条。",
        en: "Calling api.open or api.success with the same key updates the existing card in place and resets its countdown progress.",
      },
      code: `import { Button, Flex, Space, Typography, useNotification } from "@s-design/sui";

export function UseNotificationDemo() {
  const [api, ContextHolder] = useNotification({
    placement: "topRight",
    maxCount: 3,
  });

  const startUpload = () => {
    const key = "upload-job";
    api.info({
      key,
      title: "Uploading report.pdf",
      description: "Transferring file chunks to cloud storage.",
      duration: 0,
    });

    window.setTimeout(() => {
      api.success({
        key,
        title: "Upload Finished",
        description: "report.pdf is now available to share with your team.",
        duration: 4,
        showProgress: true,
      });
    }, 1500);
  };

  return (
    <Flex vertical gap="small" align="flex-start">
      <ContextHolder />
      <Typography.Text type="secondary">
        Shares key="upload-job" to morph the loading alert into a success notice.
      </Typography.Text>
      <Space wrap>
        <Button type="primary" onClick={startUpload}>
          Start Updatable Task
        </Button>
        <Button onClick={() => api.destroy("upload-job")}>Dismiss Job Notice</Button>
      </Space>
    </Flex>
  );
}`,
      render: () => {
        const [api, ContextHolder] = useNotification({
          placement: "topRight",
          maxCount: 3,
        });

        const startUpload = () => {
          const key = "upload-job-demo";
          api.info({
            key,
            title: t("正在上传 report.pdf", "Uploading report.pdf"),
            description: t(
              "正在将文件分片传输至云存储。",
              "Transferring file chunks to cloud storage."
            ),
            duration: 0,
          });

          window.setTimeout(() => {
            api.success({
              key,
              title: t("上传完成", "Upload Finished"),
              description: t(
                "report.pdf 已就绪，现可分享给团队成员。",
                "report.pdf is now available to share with your team."
              ),
              duration: 4,
              showProgress: true,
            });
          }, 1500);
        };

        return (
          <Flex vertical gap="small" align="flex-start">
            <ContextHolder />
            <Typography.Text type="secondary">
              {t(
                '复用相同的 key="upload-job-demo"，1.5 秒后原地更新为成功态并显示进度条。',
                'Reuses key="upload-job-demo" to morph the notice into a success card after 1.5s.'
              )}
            </Typography.Text>
            <Space wrap>
              <Button type="primary" onClick={startUpload}>
                {t("发起可更新任务", "Start Updatable Task")}
              </Button>
              <Button onClick={() => api.destroy("upload-job-demo")}>
                {t("关闭此通知", "Dismiss Job Notice")}
              </Button>
            </Space>
          </Flex>
        );
      },
    },
  ],
  props: [
    {
      name: "key",
      description: {
        zh: "通知唯一标识，传相同 key 可原地更新已有通知并用于 destroy(key)",
        en: "Unique identifier used to update a notice in place or dismiss via destroy(key)",
      },
      type: "string | number",
    },
    {
      name: "title",
      description: { zh: "通知标题内容", en: "Notification heading text or element" },
      type: "JSX.Element",
    },
    {
      name: "message",
      description: { zh: "title 的兼容别名", en: "Alias for title" },
      type: "JSX.Element",
    },
    {
      name: "description",
      description: { zh: "通知正文描述内容", en: "Notification body description" },
      type: "JSX.Element",
    },
    {
      name: "actions",
      description: {
        zh: "通知右下角自定义操作按钮区域",
        en: "Custom action elements rendered at the bottom-right",
      },
      type: "JSX.Element",
    },
    {
      name: "btn",
      description: { zh: "actions 的兼容别名", en: "Alias for actions" },
      type: "JSX.Element",
    },
    {
      name: "icon",
      description: { zh: "自定义左侧图标", en: "Custom icon displayed on the left" },
      type: "JSX.Element",
    },
    {
      name: "type",
      description: {
        zh: "语义化状态类型（通过 open 调用时可选）",
        en: "Semantic alert type when calling open()",
      },
      type: '"info" | "success" | "warning" | "error"',
    },
    {
      name: "placement",
      description: { zh: "弹出位置", en: "Viewport anchor position" },
      type: '"top" | "topLeft" | "topRight" | "bottom" | "bottomLeft" | "bottomRight"',
      default: '"topRight"',
    },
    {
      name: "duration",
      description: {
        zh: "自动关闭延时（秒）；传 0、false 或 null 不自动关闭",
        en: "Auto-close delay in seconds; pass 0, false, or null to disable auto-close",
      },
      type: "number | false | null",
      default: "4.5",
    },
    {
      name: "showProgress",
      description: {
        zh: "是否在底部显示倒计时进度条",
        en: "Show animated countdown progress bar at the bottom",
      },
      type: "boolean",
      default: "false",
    },
    {
      name: "pauseOnHover",
      description: {
        zh: "鼠标悬停时是否暂停自动关闭计时器与进度条",
        en: "Pause countdown timer and progress animation on hover",
      },
      type: "boolean",
      default: "true",
    },
    {
      name: "closable",
      description: { zh: "是否显示关闭按钮", en: "Whether to display the close button" },
      type: "boolean",
      default: "true",
    },
    {
      name: "closeIcon",
      description: { zh: "自定义关闭图标", en: "Custom close button icon" },
      type: "JSX.Element",
    },
    {
      name: "role",
      description: { zh: "无障碍语义角色", en: "ARIA role attribute on the notice card" },
      type: '"alert" | "status"',
      default: '"alert"',
    },
    {
      name: "onClose",
      description: {
        zh: "通知关闭动画结束并移除后的回调",
        en: "Callback invoked after the notice closes and is removed",
      },
      type: "() => void",
    },
    {
      name: "onClick",
      description: {
        zh: "点击通知卡片主体时的回调",
        en: "Callback invoked when clicking the notice body",
      },
      type: "() => void",
    },
    {
      name: "class",
      description: {
        zh: "单条通知卡片类名（映射至 root 插槽）",
        en: "Class name on the notice card (root slot)",
      },
      type: "string",
    },
    {
      name: "style",
      description: {
        zh: "单条通知卡片行内样式（映射至 root 插槽）",
        en: "Inline style on the notice card (root slot)",
      },
      type: "JSX.CSSProperties | string",
    },
    {
      name: "classes",
      description: { zh: "语义化插槽类名映射", en: "Semantic slot class name map" },
      type: "SemanticClassNames<NotificationSlots>",
    },
    {
      name: "styles",
      description: { zh: "语义化插槽样式映射", en: "Semantic slot inline style map" },
      type: "SemanticStyles<NotificationSlots>",
    },
  ],
  extraTables: [
    {
      id: "notification-config-options",
      title: {
        zh: "NotificationConfigOptions（notification.config 与 useNotification 参数）",
        en: "NotificationConfigOptions (config & useNotification)",
      },
      props: [
        {
          name: "placement",
          description: { zh: "默认弹出位置", en: "Default placement" },
          type: "NotificationPlacement",
          default: '"topRight"',
        },
        {
          name: "top",
          description: {
            zh: "顶部弹出时距视口上边缘距离（px）",
            en: "Offset from top edge for top placements (px)",
          },
          type: "number",
          default: "24",
        },
        {
          name: "bottom",
          description: {
            zh: "底部弹出时距视口下边缘距离（px）",
            en: "Offset from bottom edge for bottom placements (px)",
          },
          type: "number",
          default: "24",
        },
        {
          name: "duration",
          description: {
            zh: "全局默认自动关闭时长（秒）",
            en: "Default auto-close duration in seconds",
          },
          type: "number | false | null",
          default: "4.5",
        },
        {
          name: "maxCount",
          description: {
            zh: "最大同时显示通知数，超出时移除最早的通知",
            en: "Maximum simultaneous notices before dropping the oldest",
          },
          type: "number",
        },
        {
          name: "stack",
          description: {
            zh: "堆叠折叠配置；传 false 禁用，传 true 默认 threshold 为 3",
            en: "Stacked deck config; false disables, true defaults to threshold 3",
          },
          type: "boolean | { threshold?: number }",
          default: "{ threshold: 3 }",
        },
        {
          name: "pauseOnHover",
          description: { zh: "全局默认悬停暂停行为", en: "Default hover pause behavior" },
          type: "boolean",
          default: "true",
        },
        {
          name: "rtl",
          description: { zh: "是否启用从右到左布局", en: "Enable right-to-left layout" },
          type: "boolean",
          default: "false",
        },
        {
          name: "prefixCls",
          description: { zh: "自定义前缀类名", en: "Custom class prefix" },
          type: "string",
          default: '"s-notification"',
        },
        {
          name: "getContainer",
          description: {
            zh: "静态 API 挂载容器（仅 notification.config 生效）",
            en: "Mount container getter (used by static notification.config)",
          },
          type: "() => HTMLElement",
          default: "() => document.body",
        },
      ],
    },
    {
      id: "notification-instance-methods",
      title: { zh: "静态方法与实例 API", en: "Static Methods & Instance API" },
      props: [
        {
          name: "open",
          description: {
            zh: "弹出通用通知卡片",
            en: "Open a notification card",
          },
          type: "(args: NotificationArgsProps) => void",
        },
        {
          name: "info",
          description: {
            zh: "弹出信息语义通知卡片",
            en: "Open an info notification card",
          },
          type: "(args: NotificationArgsProps) => void",
        },
        {
          name: "success",
          description: {
            zh: "弹出成功语义通知卡片",
            en: "Open a success notification card",
          },
          type: "(args: NotificationArgsProps) => void",
        },
        {
          name: "warning",
          description: {
            zh: "弹出警告语义通知卡片",
            en: "Open a warning notification card",
          },
          type: "(args: NotificationArgsProps) => void",
        },
        {
          name: "error",
          description: {
            zh: "弹出错误语义通知卡片",
            en: "Open an error notification card",
          },
          type: "(args: NotificationArgsProps) => void",
        },
        {
          name: "destroy",
          description: {
            zh: "关闭指定 key 的通知；不传参数时关闭全部通知",
            en: "Dismiss a notice by key, or all notices when omitted",
          },
          type: "(key?: string | number) => void",
        },
        {
          name: "notification.config",
          description: {
            zh: "合并更新静态 API 的全局默认配置",
            en: "Merge global defaults for the static notification API",
          },
          type: "(options: NotificationConfigOptions) => void",
        },
        {
          name: "useNotification",
          description: {
            zh: "返回 [api, ContextHolder] 以在组件树内渲染并继承上下文",
            en: "Returns [api, ContextHolder] scoped to your component tree",
          },
          type: "(options?: NotificationConfigOptions) => [NotificationInstance, () => JSX.Element]",
        },
        {
          name: "notification.useNotification",
          description: {
            zh: "挂载在 notification 上的 useNotification 静态别名",
            en: "Static alias of useNotification on notification",
          },
          type: "(options?: NotificationConfigOptions) => [NotificationInstance, () => JSX.Element]",
        },
      ],
    },
  ],
  semanticSlots: [
    {
      slot: "list",
      description: {
        zh: "每个弹出位置的固定定位列表宿主容器",
        en: "Fixed-position host container per placement",
      },
    },
    {
      slot: "listContent",
      description: {
        zh: "管理卡片间距与堆叠网格的内部列表容器",
        en: "Inner flex/grid container managing gaps and deck stacking",
      },
    },
    {
      slot: "wrapper",
      description: {
        zh: "每条通知用于堆叠位移过渡的外层包裹元素",
        en: "Outer wrapper per notice handling stack transform transitions",
      },
    },
    {
      slot: "root",
      description: { zh: "通知卡片主体容器", en: "Notification card surface element" },
    },
    { slot: "icon", description: { zh: "左侧语义状态或自定义图标容器", en: "Left icon wrapper" } },
    {
      slot: "section",
      description: {
        zh: "标题、描述与操作区的文本内容列",
        en: "Content column holding title, description, and actions",
      },
    },
    { slot: "title", description: { zh: "标题元素", en: "Title element" } },
    { slot: "description", description: { zh: "描述正文元素", en: "Description body element" } },
    {
      slot: "actions",
      description: { zh: "自定义操作按钮容器", en: "Action buttons row container" },
    },
    { slot: "close", description: { zh: "右上角关闭按钮", en: "Top-right close icon button" } },
    {
      slot: "progress",
      description: { zh: "底部自动关闭倒计时进度条", en: "Bottom countdown progress bar" },
    },
  ],
  designTokens: [
    {
      name: "--s-color-bg-elevated",
      description: { zh: "通知卡片背景色", en: "Notification card background color" },
      type: "color",
      default: "#ffffff",
    },
    {
      name: "--s-color-bg-elevated-border",
      description: { zh: "通知卡片描边色", en: "Notification card subtle border color" },
      type: "color",
      default: "transparent",
    },
    {
      name: "--s-shadow-secondary",
      description: { zh: "通知卡片浮层阴影", en: "Notification elevation shadow" },
      type: "shadow",
      default:
        "0 6px 16px 0 rgba(0,0,0,0.08), 0 3px 6px -4px rgba(0,0,0,0.12), 0 9px 28px 8px rgba(0,0,0,0.05)",
    },
    {
      name: "--s-radius-lg",
      description: { zh: "通知卡片圆角", en: "Card border radius" },
      type: "length",
      default: "8px",
    },
    {
      name: "--s-font-size-lg",
      description: { zh: "通知标题字号", en: "Title font size" },
      type: "length",
      default: "16px",
    },
    {
      name: "--s-color-icon",
      description: { zh: "关闭按钮图标色", en: "Default close button icon color" },
      type: "color",
      default: "rgba(0, 0, 0, 0.45)",
    },
    {
      name: "--s-primary",
      description: {
        zh: "默认通知进度条主色",
        en: "Primary color for default countdown progress bar",
      },
      type: "color",
      default: "#1677ff",
    },
    {
      name: "--s-info",
      description: {
        zh: "信息类型图标与进度条语义色",
        en: "Info semantic icon and progress bar color",
      },
      type: "color",
      default: "#1677ff",
    },
    {
      name: "--s-success",
      description: {
        zh: "成功类型图标与进度条语义色",
        en: "Success semantic icon and progress bar color",
      },
      type: "color",
      default: "#52c41a",
    },
    {
      name: "--s-warning",
      description: {
        zh: "警告类型图标与进度条语义色",
        en: "Warning semantic icon and progress bar color",
      },
      type: "color",
      default: "#faad14",
    },
    {
      name: "--s-error",
      description: {
        zh: "错误类型图标与进度条语义色",
        en: "Error semantic icon and progress bar color",
      },
      type: "color",
      default: "#ff4d4f",
    },
    {
      name: "--s-z-notification",
      description: { zh: "通知容器默认层级", en: "Notification stack z-index token" },
      type: "number",
      default: "2050",
    },
  ],
  faq: [
    {
      question: {
        zh: "如何在已有 Modal 打开时依然让通知显示在最上层？",
        en: "How does Notification stay visible above an open native <dialog> Modal?",
      },
      answer: {
        zh: '在支持 Popover API 的浏览器中，通知列表宿主容器会自动调用 showPopover() 并标记 popover="manual"，进入浏览器的 Top Layer，因此即使存在原生模态对话框也不会被遮挡。',
        en: 'In browsers supporting the Popover API, each placement host promotes itself into the Top Layer via popover="manual" and showPopover(), keeping notifications visible above native modal dialogs.',
      },
    },
    {
      question: {
        zh: "为什么 notification.info / open 的进度条没有显示？",
        en: "Why is the countdown progress bar hidden even when showProgress is true?",
      },
      answer: {
        zh: "进度条依赖有限的自动关闭时间来计算动画时长；当 duration 为 0、false 或 null 时表示常驻通知，组件不会渲染倒计时进度条。",
        en: "The progress bar requires a positive auto-close duration. When duration is set to 0, false, or null (persistent mode), no progress bar is rendered.",
      },
    },
    {
      question: {
        zh: "为什么静态 notification 不会读取 ConfigProvider 里的主题样式与语言？",
        en: "Why doesn't the static notification API reflect ConfigProvider theme or locale overrides?",
      },
      answer: {
        zh: "静态 API 懒挂载在独立的 body 子节点中，位于应用树外部。如需继承 ConfigProvider 的 classes/styles、direction、prefixCls 与无障碍文案，请改用 useNotification() 并渲染返回的 ContextHolder。",
        en: "The static singleton mounts outside your component tree directly under document.body. Use useNotification() and mount its ContextHolder to inherit ConfigProvider theme classes, RTL direction, prefixCls, and locale labels.",
      },
    },
  ],
};
