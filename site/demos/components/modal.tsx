import { createSignal, onSettled } from "solid-js";
import {
  Button,
  Flex,
  message,
  Modal,
  notification,
  Segmented,
  Select,
  Space,
  Switch,
  Tag,
  Typography,
} from "@s-design/sui";
import { SparklesIcon } from "@icons";
import { t } from "../../state";
import type { ComponentDoc } from "../types";

const showInfo = () => {
  Modal.info({
    title: t("计划维护通知", "Scheduled Maintenance"),
    content: t(
      "主数据库集群将于本周日 02:00 UTC 执行例行主从切换。",
      "Primary database clusters will switch over on Sunday at 02:00 UTC."
    ),
    onOk: () => {
      message.info(t("已确认维护通知", "Maintenance notice acknowledged"));
    },
  });
};

const showSuccess = () => {
  Modal.success({
    title: t("备份校验完成", "Backup Verified"),
    content: t(
      "快照 #482 已通过全部可用区的完整性校验。",
      "Snapshot #482 passed checksum verification across all regions."
    ),
  });
};

const showError = () => {
  Modal.error({
    title: t("凭证已过期", "Token Expired"),
    content: t(
      "当前 API 会话已失效，请重新认证后再继续发布。",
      "Your API session expired. Re-authenticate to continue publishing."
    ),
  });
};

const showWarning = () => {
  Modal.warning({
    title: t("配额即将耗尽", "Rate Limit Approaching"),
    content: t(
      "当前工作空间已消耗本小时 92% 的 Webhook 调用配额。",
      "This workspace has consumed 92% of its hourly webhook quota."
    ),
  });
};

const showConfirm = () => {
  Modal.confirm({
    title: t("确认删除预发环境？", "Delete staging environment?"),
    content: t(
      "点击确认后将返回 Promise，按钮自动进入 loading 状态并在 1.2 秒后关闭。",
      "Returning a Promise from onOk keeps the OK button loading until resolved."
    ),
    okText: t("确认删除", "Delete"),
    okButtonProps: { danger: true },
    onOk: () =>
      new Promise<void>((resolve) => {
        window.setTimeout(() => {
          message.success(t("已删除预发环境", "Staging environment deleted"));
          resolve();
        }, 1200);
      }),
    onCancel: () => message.info(t("已取消删除", "Deletion cancelled")),
  });
};

export const modalDoc: ComponentDoc = {
  name: "Modal",
  slug: "modal",
  category: "feedback",
  importName: "Modal",
  subComponents: [
    "Modal.info",
    "Modal.success",
    "Modal.error",
    "Modal.warning",
    "Modal.warn",
    "Modal.confirm",
    "Modal.destroyAll",
    "Modal.useModal",
  ],
  title: { zh: "对话框", en: "Modal" },
  description: {
    zh: "展示需要用户关注或确认的模态对话框，基于原生 <dialog> Top Layer 实现，支持毛玻璃遮罩、响应式宽度、骨架屏加载与命令式确认弹窗。",
    en: "A modal dialog built on the native <dialog> Top Layer, supporting frosted-glass mask blur, responsive widths, skeleton loading, and imperative confirmation dialogs.",
  },
  whenToUse: {
    zh: [
      "需要用户在不离开当前页面的前提下完成创建、编辑或查看详情等任务时。",
      "需要用户对重要或不可逆操作进行二次确认（如删除资源、发布配置）时。",
      "需要以独立层级突出展示状态通知或异步提交结果时。",
    ],
    en: [
      "When users need to create, edit, or inspect details without losing context on the current page.",
      "When critical or irreversible actions require explicit confirmation before proceeding.",
      "When highlighting an important status notice or async submission outcome above all page layers.",
    ],
  },
  howToUse: {
    description: {
      zh: "声明式用法通过 open 与 onOk/onCancel 控制显示；命令式确认框推荐使用 Modal.useModal() 以继承应用上下文，或直接调用 Modal.confirm 等静态方法。",
      en: "Control declarative dialogs with open, onOk, and onCancel. For imperative confirms, prefer Modal.useModal() to inherit app context, or call static helpers like Modal.confirm.",
    },
    code: `import { createSignal } from "solid-js";
import { Button, Modal } from "@s-design/sui";

export function App() {
  const [open, setOpen] = createSignal(false);

  return (
    <>
      <Button type="primary" onClick={() => setOpen(true)}>
        Open Modal
      </Button>
      <Modal
        title="Release Checklist"
        open={open()}
        onOk={() => setOpen(false)}
        onCancel={() => setOpen(false)}
      >
        <p>All integration checks have passed. Ready to promote to production.</p>
      </Modal>
    </>
  );
}`,
  },
  demos: [
    {
      id: "footer-render",
      title: { zh: "自定义页脚渲染函数", en: "Custom Footer Render" },
      description: {
        zh: "通过 footer 函数组合默认 OkBtn / CancelBtn 与额外操作。",
        en: "Use footer render function with { OkBtn, CancelBtn } to extend the default footer.",
      },
      code: `import { createSignal } from "solid-js";
import { Button, Modal } from "@s-design/sui";

export function ModalFooterRenderDemo() {
  const [open, setOpen] = createSignal(false);
  return (
    <>
      <Button type="primary" onClick={() => setOpen(true)}>Open Modal</Button>
      <Modal
        open={open()}
        title="Custom Footer Render"
        onOk={() => setOpen(false)}
        onCancel={() => setOpen(false)}
        footer={(_, { OkBtn, CancelBtn }) => (
          <>
            <Button onClick={() => setOpen(false)}>Custom</Button>
            <CancelBtn />
            <OkBtn />
          </>
        )}
      >
        <p>Some contents...</p>
      </Modal>
    </>
  );
}`,
      render: () => {
        const [open, setOpen] = createSignal(false);
        return (
          <>
            <Button type="primary" onClick={() => setOpen(true)}>
              {t("自定义页脚渲染", "Open Modal")}
            </Button>
            <Modal
              open={open()}
              title={t("自定义页脚渲染函数", "Custom Footer Render")}
              onOk={() => {
                setOpen(false);
              }}
              onCancel={() => setOpen(false)}
              footer={(_, { OkBtn, CancelBtn }) => (
                <>
                  <Button onClick={() => setOpen(false)}>{t("自定义按钮", "Custom")}</Button>
                  <CancelBtn />
                  <OkBtn />
                </>
              )}
            >
              <p>{t("使用 OkBtn 与 CancelBtn 保留默认行为。", "Some contents...")}</p>
            </Modal>
          </>
        );
      },
    },
    {
      id: "locale",
      title: { zh: "国际化", en: "Internationalization" },
      description: {
        zh: "设置 okText 与 cancelText 自定义按钮文字。",
        en: "Use okText and cancelText props to customize the button's labels.",
      },
      code: `import { createSignal } from "solid-js";
import { Button, Modal, Space } from "@s-design/sui";

export function ModalLocaleDemo() {
  const [open, setOpen] = createSignal(false);
  return (
    <Space>
      <Button type="primary" onClick={() => setOpen(true)}>Modal</Button>
      <Button onClick={() => Modal.confirm({ title: "Confirm", content: "Bla bla ...", okText: "OK", cancelText: "Cancel" })}>
        Confirm
      </Button>
      <Modal
        title="Locale Modal"
        open={open()}
        okText="Confirm"
        cancelText="Cancel"
        onOk={() => setOpen(false)}
        onCancel={() => setOpen(false)}
      >
        <p>Bla bla ...</p>
      </Modal>
    </Space>
  );
}`,
      render: () => {
        const [open, setOpen] = createSignal(false);
        return (
          <Space>
            <Button type="primary" onClick={() => setOpen(true)}>
              Modal
            </Button>
            <Button
              onClick={() =>
                Modal.confirm({
                  title: "Confirm",
                  content: "Bla bla ...",
                  okText: t("确认", "OK"),
                  cancelText: t("取消", "Cancel"),
                })
              }
            >
              Confirm
            </Button>
            <Modal
              title={t("国际化弹窗", "Locale Modal")}
              open={open()}
              okText={t("确认", "Confirm")}
              cancelText={t("取消", "Cancel")}
              onOk={() => {
                setOpen(false);
              }}
              onCancel={() => setOpen(false)}
            >
              <p>Bla bla ...</p>
            </Modal>
          </Space>
        );
      },
    },
    {
      id: "manual",
      title: { zh: "手动更新和移除", en: "Manual to update destroy" },
      description: {
        zh: "手动更新和移除通过 Modal.success 创建的对话框。",
        en: "Manually updating and destroying a modal through the returned instance.",
      },
      code: `import { Button, Modal } from "@s-design/sui";

export function ModalManualDemo() {
  const countDown = () => {
    let seconds = 5;
    const instance = Modal.success({
      title: "This is a notification message",
      content: \`This modal will be destroyed after \${seconds} second.\`,
    });
    const timer = window.setInterval(() => {
      seconds -= 1;
      instance.update({ content: \`This modal will be destroyed after \${seconds} second.\` });
    }, 1000);
    window.setTimeout(() => {
      window.clearInterval(timer);
      instance.destroy();
    }, seconds * 1000);
  };
  return <Button onClick={countDown}>Open modal to close in 5s</Button>;
}`,
      render: () => (
        <Button
          onClick={() => {
            let seconds = 5;
            const instance = Modal.success({
              title: t("倒计时提醒", "This is a notification message"),
              content: t(
                `弹窗将在 ${seconds} 秒后自动销毁。`,
                `This modal will be destroyed after ${seconds} second.`
              ),
            });
            const timer = window.setInterval(() => {
              seconds -= 1;
              instance.update({
                content: t(
                  `弹窗将在 ${seconds} 秒后自动销毁。`,
                  `This modal will be destroyed after ${seconds} second.`
                ),
              });
            }, 1000);
            window.setTimeout(() => {
              window.clearInterval(timer);
              instance.destroy();
            }, 5000);
          }}
        >
          {t("5 秒后自动关闭", "Open modal to close in 5s")}
        </Button>
      ),
    },
    {
      id: "button-props",
      title: { zh: "自定义页脚按钮属性", en: "Customize footer buttons props" },
      description: {
        zh: "传入 okButtonProps 和 cancelButtonProps 可分别自定义按钮属性。",
        en: "Passing okButtonProps and cancelButtonProps will customize the OK and Cancel buttons.",
      },
      code: `import { createSignal } from "solid-js";
import { Button, Modal } from "@s-design/sui";

export function ModalButtonPropsDemo() {
  const [open, setOpen] = createSignal(false);
  return (
    <>
      <Button type="primary" onClick={() => setOpen(true)}>Open Modal with customized button props</Button>
      <Modal
        title="Basic Modal"
        open={open()}
        onOk={() => setOpen(false)}
        onCancel={() => setOpen(false)}
        okButtonProps={{ disabled: true }}
        cancelButtonProps={{ disabled: true }}
      >
        <p>Both buttons are disabled.</p>
      </Modal>
    </>
  );
}`,
      render: () => {
        const [open, setOpen] = createSignal(false);
        return (
          <>
            <Button type="primary" onClick={() => setOpen(true)}>
              {t("自定义按钮属性", "Open Modal with customized button props")}
            </Button>
            <Modal
              title={t("自定义按钮属性", "Basic Modal")}
              open={open()}
              onOk={() => {
                setOpen(false);
              }}
              onCancel={() => setOpen(false)}
              okButtonProps={{ disabled: true }}
              cancelButtonProps={{ disabled: true }}
            >
              <p>{t("确定与取消按钮均已禁用。", "Both buttons are disabled.")}</p>
            </Modal>
          </>
        );
      },
    },
    {
      id: "modal-render",
      title: { zh: "自定义渲染对话框", en: "Custom modal content render" },
      description: {
        zh: "使用 modalRender 自定义渲染整个对话框容器。",
        en: "Use modalRender to wrap or customize the dialog container node.",
      },
      code: `import { createSignal } from "solid-js";
import { Button, Modal } from "@s-design/sui";

export function ModalRenderDemo() {
  const [open, setOpen] = createSignal(false);
  return (
    <>
      <Button onClick={() => setOpen(true)}>Custom Rendered Modal</Button>
      <Modal
        title="Wrapped via modalRender"
        open={open()}
        onOk={() => setOpen(false)}
        onCancel={() => setOpen(false)}
        modalRender={(node) => (
          <div style={{ border: "2px dashed var(--s-primary)", "border-radius": "12px" }}>
            {node}
          </div>
        )}
      >
        <p>Custom wrapper around the dialog content.</p>
      </Modal>
    </>
  );
}`,
      render: () => {
        const [open, setOpen] = createSignal(false);
        return (
          <>
            <Button onClick={() => setOpen(true)}>
              {t("自定义渲染容器", "Custom Rendered Modal")}
            </Button>
            <Modal
              title={t("通过 modalRender 包装", "Wrapped via modalRender")}
              open={open()}
              onOk={() => {
                setOpen(false);
              }}
              onCancel={() => setOpen(false)}
              modalRender={(node) => (
                <div style={{ border: "2px dashed var(--s-primary)", "border-radius": "12px" }}>
                  {node}
                </div>
              )}
            >
              <p>{t("自定义包裹对话框内容。", "Custom wrapper around the dialog content.")}</p>
            </Modal>
          </>
        );
      },
    },
    {
      id: "width",
      title: { zh: "自定义宽度", en: "To customize the width of modal" },
      description: {
        zh: "支持数值、百分比字符串及响应式断点对象。",
        en: "Supports numeric, string, and responsive breakpoint width objects.",
      },
      code: `import { createSignal } from "solid-js";
import { Button, Modal } from "@s-design/sui";

export function ModalWidthDemo() {
  const [open, setOpen] = createSignal(false);
  return (
    <>
      <Button type="primary" onClick={() => setOpen(true)}>Open Modal of 1000px width</Button>
      <Modal
        title="Modal 1000px width"
        centered
        open={open()}
        onOk={() => setOpen(false)}
        onCancel={() => setOpen(false)}
        width={1000}
      >
        <p>Some contents...</p>
      </Modal>
    </>
  );
}`,
      render: () => {
        const [open, setOpen] = createSignal(false);
        return (
          <>
            <Button type="primary" onClick={() => setOpen(true)}>
              {t("打开 1000px 宽弹窗", "Open Modal of 1000px width")}
            </Button>
            <Modal
              title="Modal 1000px width"
              centered
              open={open()}
              onOk={() => {
                setOpen(false);
              }}
              onCancel={() => setOpen(false)}
              width={1000}
            >
              <p>{t("弹窗宽度已设置为 1000px。", "Some contents...")}</p>
            </Modal>
          </>
        );
      },
    },
    {
      id: "confirm",
      title: { zh: "确认对话框", en: "Confirmation modal dialog" },
      description: {
        zh: "使用 confirm() 可以快捷地弹出确认框。",
        en: "Use confirm() to show a confirmation modal dialog.",
      },
      code: `import { Button, Modal, Space } from "@s-design/sui";

export function ModalConfirmDemo() {
  return (
    <Space>
      <Button onClick={() => Modal.confirm({ title: "Do you want to delete these items?", content: "Some descriptions" })}>
        Confirm
      </Button>
      <Button onClick={() => Modal.confirm({ title: "Are you sure delete this task?", okType: "danger", okText: "Yes", cancelText: "No" })}>
        Delete
      </Button>
    </Space>
  );
}`,
      render: () => (
        <Space>
          <Button
            onClick={() =>
              Modal.confirm({
                title: t("确定要删除这些项吗？", "Do you want to delete these items?"),
                content: t("删除后数据将无法恢复。", "Some descriptions"),
              })
            }
          >
            Confirm
          </Button>
          <Button
            onClick={() =>
              Modal.confirm({
                title: t("确认删除此任务？", "Are you sure delete this task?"),
                okButtonProps: { danger: true },
                okText: t("是", "Yes"),
                cancelText: t("否", "No"),
              })
            }
          >
            Delete
          </Button>
        </Space>
      ),
    },
    {
      id: "confirm-router",
      title: { zh: "销毁确认对话框", en: "Destroy confirmation modal dialog" },
      description: {
        zh: "使用 Modal.destroyAll() 可以销毁弹出的确认窗。",
        en: "Modal.destroyAll() will destroy all confirmation modal dialogs.",
      },
      code: `import { Button, Modal } from "@s-design/sui";

export function ModalConfirmRouterDemo() {
  const showConfirm = () => {
    for (let i = 0; i < 3; i += 1) {
      Modal.confirm({
        title: \`Confirm #\${i + 1}\`,
        content: <Button onClick={() => Modal.destroyAll()}>Destroy all</Button>,
      });
    }
  };
  return <Button onClick={showConfirm}>Confirm</Button>;
}`,
      render: () => (
        <Button
          onClick={() => {
            for (let i = 0; i < 3; i += 1) {
              Modal.confirm({
                title: t(`确认框 #${i + 1}`, `Confirm #${i + 1}`),
                content: (
                  <Button onClick={() => Modal.destroyAll()}>{t("销毁全部", "Destroy all")}</Button>
                ),
              });
            }
          }}
        >
          {t("打开多个确认框", "Open 3 Confirms")}
        </Button>
      ),
    },
    {
      id: "style-class",
      title: { zh: "自定义语义结构的样式和类", en: "Custom Semantic Styles & Classes" },
      description: {
        zh: "通过 classes 和 styles 定制弹窗各语义节点。",
        en: "Customize Modal semantic DOM slots with classes and styles.",
      },
      code: `import { createSignal } from "solid-js";
import { Button, Modal } from "@s-design/sui";

export function ModalStyleClassDemo() {
  const [open, setOpen] = createSignal(false);
  return (
    <>
      <Button type="primary" onClick={() => setOpen(true)}>Semantic Modal</Button>
      <Modal
        title="Semantic Modal"
        open={open()}
        onOk={() => setOpen(false)}
        onCancel={() => setOpen(false)}
        classes={{ header: "demo-modal-header", body: "demo-modal-body" }}
        styles={{ header: { background: "var(--s-color-fill-alter)" } }}
      >
        <p>Styled via semantic classes and styles.</p>
      </Modal>
    </>
  );
}`,
      render: () => {
        const [open, setOpen] = createSignal(false);
        return (
          <>
            <Button type="primary" onClick={() => setOpen(true)}>
              {t("语义化样式弹窗", "Semantic Modal")}
            </Button>
            <Modal
              title={t("语义化样式弹窗", "Semantic Modal")}
              open={open()}
              onOk={() => {
                setOpen(false);
              }}
              onCancel={() => setOpen(false)}
              classes={{ header: "demo-modal-header", body: "demo-modal-body" }}
              styles={{ header: { background: "var(--s-color-fill-alter)" } }}
            >
              <p>
                {t(
                  "通过 classes 和 styles 定制语义节点。",
                  "Styled via semantic classes and styles."
                )}
              </p>
            </Modal>
          </>
        );
      },
    },
    {
      id: "basic",
      title: { zh: "基础用法", en: "Basic Usage" },
      description: {
        zh: "通过 open 信号控制对话框打开与关闭，点击确定、取消、关闭按钮或按下 Esc 键触发回调。",
        en: "Drive dialog visibility with the open signal. Clicking OK, Cancel, the close icon, or pressing Escape invokes the matching callback.",
      },
      code: `import { createSignal } from "solid-js";
import { Button, message, Modal, Typography } from "@s-design/sui";

export function BasicModalDemo() {
  const [open, setOpen] = createSignal(false);

  const handleOk = () => {
    setOpen(false);
    message.success("Changes saved");
  };

  return (
    <>
      <Button type="primary" onClick={() => setOpen(true)}>
        Open Modal
      </Button>
      <Modal
        title="Project Settings"
        open={open()}
        onOk={handleOk}
        onCancel={() => setOpen(false)}
      >
        <Typography.Paragraph>
          Update the deployment region and retention policy for this workspace.
        </Typography.Paragraph>
        <Typography.Text type="secondary">
          Press Esc or click outside the dialog to dismiss.
        </Typography.Text>
      </Modal>
    </>
  );
}`,
      render: () => {
        const [open, setOpen] = createSignal(false);
        return (
          <>
            <Button type="primary" onClick={() => setOpen(true)}>
              {t("打开对话框", "Open Modal")}
            </Button>
            <Modal
              title={t("项目设置", "Project Settings")}
              open={open()}
              onOk={() => {
                setOpen(false);
                message.success(t("已保存设置", "Changes saved"));
              }}
              onCancel={() => setOpen(false)}
            >
              <Typography.Paragraph>
                {t(
                  "在此更新当前工作空间的部署区域与日志保留策略。",
                  "Update the deployment region and retention policy for this workspace."
                )}
              </Typography.Paragraph>
              <Typography.Text type="secondary">
                {t(
                  "按 Esc 键或点击遮罩层可关闭对话框。",
                  "Press Esc or click outside the dialog to dismiss."
                )}
              </Typography.Text>
            </Modal>
          </>
        );
      },
    },
    {
      id: "async",
      title: { zh: "异步关闭（confirmLoading）", en: "Async Close with confirmLoading" },
      description: {
        zh: "在提交表单或调用接口时设置 confirmLoading={true} 让确认按钮进入加载状态，待异步任务完成后再关闭对话框。",
        en: "Set confirmLoading={true} while an async submission runs, then close the modal once the operation completes.",
      },
      code: `import { createSignal, onSettled } from "solid-js";
import { Button, message, Modal, Typography } from "@s-design/sui";

export function AsyncModalDemo() {
  const [open, setOpen] = createSignal(false);
  const [confirmLoading, setConfirmLoading] = createSignal(false);
  let timer: number | undefined;

  onSettled(() => () => {
    if (timer !== undefined) window.clearTimeout(timer);
  });

  const handleOk = () => {
    setConfirmLoading(true);
    timer = window.setTimeout(() => {
      setConfirmLoading(false);
      setOpen(false);
      message.success("Deployment triggered");
    }, 1500);
  };

  const handleCancel = () => {
    if (confirmLoading()) return;
    setOpen(false);
  };

  return (
    <>
      <Button type="primary" onClick={() => setOpen(true)}>
        Deploy Release
      </Button>
      <Modal
        title="Confirm Production Deploy"
        open={open()}
        confirmLoading={confirmLoading()}
        okText="Deploy Now"
        maskClosable={!confirmLoading()}
        keyboard={!confirmLoading()}
        onOk={handleOk}
        onCancel={handleCancel}
      >
        <Typography.Paragraph>
          {confirmLoading()
            ? "Uploading build artifacts and notifying edge nodes..."
            : "This action promotes build v2.4.0 to all production clusters."}
        </Typography.Paragraph>
      </Modal>
    </>
  );
}`,
      render: () => {
        const [open, setOpen] = createSignal(false);
        const [confirmLoading, setConfirmLoading] = createSignal(false);
        let timer: number | undefined;

        onSettled(() => () => {
          if (timer !== undefined) window.clearTimeout(timer);
        });

        const handleOk = () => {
          if (confirmLoading()) return;
          setConfirmLoading(true);
          timer = window.setTimeout(() => {
            setConfirmLoading(false);
            setOpen(false);
            message.success(t("已触发生产环境发布", "Deployment triggered"));
          }, 1500);
        };

        const handleCancel = () => {
          if (confirmLoading()) return;
          setOpen(false);
        };

        return (
          <>
            <Button type="primary" onClick={() => setOpen(true)}>
              {t("发布版本（异步确认）", "Deploy Release (Async)")}
            </Button>
            <Modal
              title={t("确认发布生产环境", "Confirm Production Deploy")}
              open={open()}
              confirmLoading={confirmLoading()}
              okText={t("立即发布", "Deploy Now")}
              maskClosable={!confirmLoading()}
              keyboard={!confirmLoading()}
              onOk={handleOk}
              onCancel={handleCancel}
            >
              <Typography.Paragraph>
                {confirmLoading()
                  ? t(
                      "正在上传构建产物并同步至边缘节点，请稍候。",
                      "Uploading build artifacts and notifying edge nodes."
                    )
                  : t(
                      "即将把 v2.4.0 版本推送至所有生产集群，预计耗时 1.5 秒完成校验。",
                      "This action promotes build v2.4.0 to all production clusters."
                    )}
              </Typography.Paragraph>
            </Modal>
          </>
        );
      },
    },
    {
      id: "footer",
      title: { zh: "自定义页脚渲染函数", en: "Custom Footer Render Function" },
      description: {
        zh: "通过 footer={(originNode, { OkBtn, CancelBtn }) => ...} 在保留默认按钮行为的前提下插入自定义操作，或传入 footer={null} 完全隐藏页脚。",
        en: "Use footer={(originNode, { OkBtn, CancelBtn }) => ...} to compose extra actions alongside the built-in buttons, or pass footer={null} to hide the footer.",
      },
      code: `import { createSignal } from "solid-js";
import { Button, message, Modal, Space, Typography } from "@s-design/sui";

export function CustomFooterModalDemo() {
  const [open, setOpen] = createSignal(false);
  const [hideFooter, setHideFooter] = createSignal(false);

  return (
    <Space wrap>
      <Button
        type="primary"
        onClick={() => {
          setHideFooter(false);
          setOpen(true);
        }}
      >
        Custom Footer Render
      </Button>
      <Button
        onClick={() => {
          setHideFooter(true);
          setOpen(true);
        }}
      >
        Without Footer
      </Button>
      <Modal
        title="Publish Article"
        open={open()}
        okText="Publish"
        onOk={() => {
          setOpen(false);
          message.success("Article published");
        }}
        onCancel={() => setOpen(false)}
        footer={
          hideFooter()
            ? null
            : (_originNode, { OkBtn, CancelBtn }) => (
                <Space style={{ width: "100%", "justify-content": "space-between" }}>
                  <Button
                    type="text"
                    onClick={() => {
                      message.info("Saved as draft");
                      setOpen(false);
                    }}
                  >
                    Save Draft
                  </Button>
                  <Space>
                    <CancelBtn />
                    <Button
                      onClick={() => message.info("Preview opened")}
                    >
                      Preview
                    </Button>
                    <OkBtn />
                  </Space>
                </Space>
              )
        }
      >
        <Typography.Paragraph>
          Review metadata tags and visibility before publishing this article to the public feed.
        </Typography.Paragraph>
      </Modal>
    </Space>
  );
}`,
      render: () => {
        const [open, setOpen] = createSignal(false);
        const [hideFooter, setHideFooter] = createSignal(false);

        return (
          <Space wrap>
            <Button
              type="primary"
              onClick={() => {
                setHideFooter(false);
                setOpen(true);
              }}
            >
              {t("自定义页脚按钮", "Custom Footer Render")}
            </Button>
            <Button
              onClick={() => {
                setHideFooter(true);
                setOpen(true);
              }}
            >
              {t("隐藏页脚 (footer={null})", "Without Footer")}
            </Button>
            <Modal
              title={t("发布文章", "Publish Article")}
              open={open()}
              okText={t("立即发布", "Publish")}
              onOk={() => {
                setOpen(false);
                message.success(t("文章已发布", "Article published"));
              }}
              onCancel={() => setOpen(false)}
              footer={
                hideFooter()
                  ? null
                  : (_originNode, { OkBtn, CancelBtn }) => (
                      <Flex justify="space-between" align="center" style={{ width: "100%" }}>
                        <Button
                          type="text"
                          onClick={() => {
                            message.info(t("已保存为草稿", "Saved as draft"));
                            setOpen(false);
                          }}
                        >
                          {t("存为草稿", "Save Draft")}
                        </Button>
                        <Space>
                          <CancelBtn />
                          <Button
                            onClick={() => message.info(t("已生成预览链接", "Preview opened"))}
                          >
                            {t("预览", "Preview")}
                          </Button>
                          <OkBtn />
                        </Space>
                      </Flex>
                    )
              }
            >
              <Typography.Paragraph>
                {hideFooter()
                  ? t(
                      "传入 footer={null} 时页脚区域不会渲染，适合纯展示类弹窗。",
                      "Passing footer={null} omits the footer container for read-only content."
                    )
                  : t(
                      "通过渲染函数获取 OkBtn 与 CancelBtn，可无缝保留确认按钮的 loading 与默认样式。",
                      "Reuse OkBtn and CancelBtn inside the footer render function to preserve loading states and button props."
                    )}
              </Typography.Paragraph>
            </Modal>
          </Space>
        );
      },
    },
    {
      id: "position",
      title: { zh: "垂直居中与响应式宽度", en: "Centered & Responsive Width" },
      description: {
        zh: "开启 centered 使弹窗在视口中垂直居中；width 支持按 xs / sm / md / lg / xl / xxl 断点对象动态调整宽度。",
        en: "Enable centered to align the dialog vertically. Pass a breakpoint map to width to adapt across xs, sm, md, lg, xl, and xxl viewports.",
      },
      code: `import { createSignal } from "solid-js";
import { Button, Flex, Modal, Segmented, Tag, Typography } from "@s-design/sui";

export function ResponsiveModalDemo() {
  const [open, setOpen] = createSignal(false);
  const [centered, setCentered] = createSignal("centered");

  return (
    <Flex vertical gap="small" align="flex-start">
      <Segmented
        options={[
          { label: "Vertically Centered", value: "centered" },
          { label: "Top Offset (100px)", value: "top" },
        ]}
        value={centered()}
        onChange={(v) => setCentered(String(v))}
      />
      <Button type="primary" onClick={() => setOpen(true)}>
        Open Responsive Modal
      </Button>
      <Modal
        title="Audit Export Preview"
        open={open()}
        centered={centered() === "centered"}
        width={{
          xs: "92%",
          sm: 480,
          md: 640,
          lg: 760,
          xl: 900,
        }}
        onOk={() => setOpen(false)}
        onCancel={() => setOpen(false)}
      >
        <Flex vertical gap="small">
          <div>
            Active breakpoints: <Tag color="blue">xs: 92%</Tag>{" "}
            <Tag color="blue">sm: 480px</Tag> <Tag color="blue">md: 640px</Tag>{" "}
            <Tag color="blue">lg: 760px</Tag> <Tag color="blue">xl: 900px</Tag>
          </div>
          <Typography.Paragraph>
            Resize the browser window to observe the container width updating smoothly across breakpoints.
          </Typography.Paragraph>
        </Flex>
      </Modal>
    </Flex>
  );
}`,
      render: () => {
        const [open, setOpen] = createSignal(false);
        const [mode, setMode] = createSignal("centered");

        return (
          <Flex vertical gap="small" align="flex-start">
            <Segmented
              options={[
                { label: t("垂直居中", "Vertically Centered"), value: "centered" },
                { label: t("默认顶部偏移", "Top Offset (100px)"), value: "top" },
              ]}
              value={mode()}
              onChange={(v) => setMode(String(v))}
            />
            <Button type="primary" onClick={() => setOpen(true)}>
              {t("打开响应式对话框", "Open Responsive Modal")}
            </Button>
            <Modal
              title={t("审计日志导出预览", "Audit Export Preview")}
              open={open()}
              centered={mode() === "centered"}
              width={{ xs: "92%", sm: 480, md: 640, lg: 760, xl: 900 }}
              onOk={() => {
                setOpen(false);
              }}
              onCancel={() => {
                setOpen(false);
              }}
            >
              <Flex vertical gap="small">
                <Space wrap>
                  <Tag color="blue">xs: 92%</Tag>
                  <Tag color="blue">sm: 480px</Tag>
                  <Tag color="blue">md: 640px</Tag>
                  <Tag color="blue">lg: 760px</Tag>
                  <Tag color="blue">xl: 900px</Tag>
                </Space>
                <Typography.Paragraph>
                  {t(
                    "调整浏览器窗口宽度时，对话框容器会自动匹配当前断点宽度。",
                    "Resize the browser window to observe the container width adapting to each breakpoint."
                  )}
                </Typography.Paragraph>
              </Flex>
            </Modal>
          </Flex>
        );
      },
    },
    {
      id: "static-info",
      title: { zh: "静态方法与确认对话框", en: "Static Methods & Confirm" },
      description: {
        zh: "调用 Modal.info / success / error / warning / confirm 可快速弹出信息框或确认框；onOk 返回 Promise 时会自动进入按钮加载状态。",
        en: "Use Modal.info, success, error, warning, and confirm for quick imperative dialogs. Returning a Promise from onOk automatically shows loading state on the OK button.",
      },
      code: `import { Button, message, Modal, Space } from "@s-design/sui";

export function StaticModalDemo() {
  const showInfo = () => {
    Modal.info({
      title: "Scheduled Maintenance",
      content: "Primary database clusters will switch over on Sunday at 02:00 UTC.",
      onOk: () => message.info("Maintenance notice acknowledged"),
    });
  };

  const showSuccess = () => {
    Modal.success({
      title: "Backup Verified",
      content: "Snapshot #482 passed checksum verification across all regions.",
    });
  };

  const showError = () => {
    Modal.error({
      title: "Token Expired",
      content: "Your API session expired. Re-authenticate to continue publishing.",
    });
  };

  const showWarning = () => {
    Modal.warning({
      title: "Rate Limit Approaching",
      content: "This workspace has consumed 92% of its hourly webhook quota.",
    });
  };

  const showConfirm = () => {
    Modal.confirm({
      title: "Delete staging environment?",
      content: "All temporary preview deployments will be removed within 2 minutes.",
      okText: "Delete",
      okButtonProps: { danger: true },
      onOk: () =>
        new Promise<void>((resolve) => {
          window.setTimeout(() => {
            message.success("Staging environment deleted");
            resolve();
          }, 1200);
        }),
      onCancel: () => message.info("Deletion cancelled"),
    });
  };

  return (
    <Space wrap>
      <Button onClick={showInfo}>Info</Button>
      <Button onClick={showSuccess}>Success</Button>
      <Button onClick={showError}>Error</Button>
      <Button onClick={showWarning}>Warning</Button>
      <Button type="primary" danger onClick={showConfirm}>
        Confirm (Promise)
      </Button>
    </Space>
  );
}`,
      render: () => {
        return (
          <Space wrap>
            <Button onClick={showInfo}>{t("信息 (info)", "Info")}</Button>
            <Button onClick={showSuccess}>{t("成功 (success)", "Success")}</Button>
            <Button onClick={showError}>{t("错误 (error)", "Error")}</Button>
            <Button onClick={showWarning}>{t("警告 (warning)", "Warning")}</Button>
            <Button type="primary" danger onClick={showConfirm}>
              {t("确认框（Promise）", "Confirm (Promise)")}
            </Button>
          </Space>
        );
      },
    },
    {
      id: "hooks",
      title: { zh: "使用 Modal.useModal 钩子", en: "Context-Aware Modal.useModal" },
      description: {
        zh: "Modal.useModal() 返回 [modal, ContextHolder]，在组件树内挂载 ContextHolder 后可继承 ConfigProvider 主题与国际化，并支持实例 update / destroy 动态更新内容。",
        en: "Modal.useModal() returns [modal, ContextHolder]. Rendering ContextHolder keeps dialogs inside ConfigProvider theme and locale context while supporting live instance.update() and destroy().",
      },
      code: `import { Button, message, Modal, Space, Tag } from "@s-design/sui";
import { SparklesIcon } from "@icons";

export function UseModalHookDemo() {
  const [modal, ContextHolder] = Modal.useModal();

  const openCountdownModal = () => {
    let seconds = 5;
    const instance = modal.success({
      title: "Certificate Issued",
      icon: <SparklesIcon size={22} />,
      content: (
        <span>
          Auto-closing in <Tag color="green">{seconds}s</Tag>
        </span>
      ),
    });

    const interval = window.setInterval(() => {
      seconds -= 1;
      if (seconds <= 0) {
        window.clearInterval(interval);
        instance.destroy();
        message.info("Modal destroyed automatically");
        return;
      }
      instance.update((prev) => ({
        ...prev,
        content: (
          <span>
            Auto-closing in <Tag color="green">{seconds}s</Tag>
          </span>
        ),
      }));
    }, 1000);
  };

  const openContextConfirm = () => {
    modal.confirm({
      title: "Sync Workspace Locale?",
      content: "This dialog inherits the surrounding ConfigProvider locale and theme tokens.",
      onOk: () => message.success("Locale synchronized"),
    });
  };

  return (
    <Space wrap>
      <ContextHolder />
      <Button type="primary" onClick={openCountdownModal}>
        Auto-Update & Destroy
      </Button>
      <Button onClick={openContextConfirm}>Open Confirm via Hook</Button>
    </Space>
  );
}`,
      render: () => {
        const [modal, ContextHolder] = Modal.useModal();
        let activeInterval: number | undefined;

        onSettled(() => () => {
          if (activeInterval !== undefined) window.clearInterval(activeInterval);
        });

        const openCountdownModal = () => {
          if (activeInterval !== undefined) window.clearInterval(activeInterval);
          let seconds = 5;
          const instance = modal.success({
            title: t("证书签发成功", "Certificate Issued"),
            icon: <SparklesIcon size={22} />,
            content: (
              <span>
                {t("将于 ", "Auto-closing in ")}
                <Tag color="green">{seconds}s</Tag>
                {t(" 后自动关闭", "")}
              </span>
            ),
            onOk: () => {
              if (activeInterval !== undefined) window.clearInterval(activeInterval);
            },
          });

          activeInterval = window.setInterval(() => {
            seconds -= 1;
            if (seconds <= 0) {
              window.clearInterval(activeInterval);
              activeInterval = undefined;
              instance.destroy();
              message.info(t("实例已自动销毁", "Modal destroyed automatically"));
              return;
            }
            instance.update((prev) => ({
              ...prev,
              content: (
                <span>
                  {t("将于 ", "Auto-closing in ")}
                  <Tag color="green">{seconds}s</Tag>
                  {t(" 后自动关闭", "")}
                </span>
              ),
            }));
          }, 1000);
        };

        const openContextConfirm = () => {
          modal.confirm({
            title: t("同步工作空间主题？", "Sync Workspace Theme?"),
            content: t(
              "通过 useModal 创建的对话框会随 ContextHolder 自动继承当前主题与语言配置。",
              "Dialogs created via useModal inherit theme tokens and locale from the surrounding ConfigProvider."
            ),
            onOk: () => {
              message.success(t("已同步配置", "Configuration synchronized"));
            },
          });
        };

        return (
          <Space wrap>
            <ContextHolder />
            <Button type="primary" onClick={openCountdownModal}>
              {t("倒计时自动更新与销毁", "Auto-Update & Destroy")}
            </Button>
            <Button onClick={openContextConfirm}>
              {t("Hook 确认框", "Open Confirm via Hook")}
            </Button>
          </Space>
        );
      },
    },
    {
      id: "loading",
      title: { zh: "加载中骨架屏", en: "Loading Skeleton" },
      description: {
        zh: "设置 loading={true} 时内容区自动渲染内置 Skeleton 占位骨架，适合详情弹窗异步拉取数据。",
        en: "Setting loading={true} replaces the modal body with an animated Skeleton placeholder while detail data is fetched.",
      },
      code: `import { createSignal, onSettled } from "solid-js";
import { Button, Flex, Modal, Tag, Typography } from "@s-design/sui";

export function LoadingModalDemo() {
  const [open, setOpen] = createSignal(false);
  const [loading, setLoading] = createSignal(false);
  let timer: number | undefined;

  onSettled(() => () => {
    if (timer !== undefined) window.clearTimeout(timer);
  });

  const loadDetail = () => {
    if (timer !== undefined) window.clearTimeout(timer);
    setOpen(true);
    setLoading(true);
    timer = window.setTimeout(() => {
      setLoading(false);
    }, 1500);
  };

  return (
    <>
      <Button type="primary" onClick={loadDetail}>
        Load Server Detail
      </Button>
      <Modal
        title="Node Status"
        open={open()}
        loading={loading()}
        onCancel={() => setOpen(false)}
        footer={
          <Button type="primary" disabled={loading()} onClick={loadDetail}>
            Reload Data
          </Button>
        }
      >
        <Flex vertical gap="small">
          <div>
            Region: <Tag color="blue">us-east-1</Tag>
          </div>
          <Typography.Paragraph>
            Memory usage is steady at 41% with zero failed health checks over the past 24 hours.
          </Typography.Paragraph>
        </Flex>
      </Modal>
    </>
  );
}`,
      render: () => {
        const [open, setOpen] = createSignal(false);
        const [loading, setLoading] = createSignal(false);
        let timer: number | undefined;

        onSettled(() => () => {
          if (timer !== undefined) window.clearTimeout(timer);
        });

        const loadDetail = () => {
          if (timer !== undefined) window.clearTimeout(timer);
          setOpen(true);
          setLoading(true);
          timer = window.setTimeout(() => setLoading(false), 1500);
        };

        return (
          <>
            <Button type="primary" onClick={loadDetail}>
              {t("加载节点详情", "Load Server Detail")}
            </Button>
            <Modal
              title={t("节点运行状态", "Node Status")}
              open={open()}
              loading={loading()}
              onCancel={() => setOpen(false)}
              footer={
                <Button type="primary" disabled={loading()} onClick={loadDetail}>
                  {t("重新加载", "Reload Data")}
                </Button>
              }
            >
              <Flex vertical gap="small">
                <div>
                  {t("可用区：", "Region: ")}
                  <Tag color="blue">us-east-1</Tag>
                </div>
                <Typography.Paragraph>
                  {t(
                    "当前内存占用稳定在 41%，过去 24 小时内无异常健康检查告警。",
                    "Memory usage is steady at 41% with zero failed health checks over the past 24 hours."
                  )}
                </Typography.Paragraph>
              </Flex>
            </Modal>
          </>
        );
      },
    },
    {
      id: "mask",
      title: { zh: "遮罩配置与毛玻璃模糊", en: "Mask & Backdrop Blur Toggle" },
      description: {
        zh: "mask 支持对象形式配置 { enabled, blur, closable }，可在毛玻璃模糊、纯色遮罩与无遮罩非阻塞浮层之间自由切换。",
        en: "Pass an object { enabled, blur, closable } to mask to toggle frosted-glass backdrop blur, click-to-close behavior, or a maskless non-blocking dialog.",
      },
      code: `import { createSignal } from "solid-js";
import { Button, Flex, Modal, Space, Switch, Typography } from "@s-design/sui";

export function MaskBlurModalDemo() {
  const [open, setOpen] = createSignal(false);
  const [enabled, setEnabled] = createSignal(true);
  const [blur, setBlur] = createSignal(true);
  const [closable, setClosable] = createSignal(true);

  return (
    <Flex vertical gap="middle" align="flex-start">
      <Space wrap>
        <span>Mask enabled</span>
        <Switch checked={enabled()} onChange={(checked) => setEnabled(checked)} />
        <span>Backdrop blur</span>
        <Switch checked={blur()} disabled={!enabled()} onChange={(checked) => setBlur(checked)} />
        <span>Click mask to close</span>
        <Switch
          checked={closable()}
          disabled={!enabled()}
          onChange={(checked) => setClosable(checked)}
        />
      </Space>
      <Button type="primary" onClick={() => setOpen(true)}>
        Preview Mask Configuration
      </Button>
      <Modal
        title="Mask Options Preview"
        open={open()}
        mask={{ enabled: enabled(), blur: blur(), closable: closable() }}
        onOk={() => setOpen(false)}
        onCancel={() => setOpen(false)}
      >
        <Typography.Paragraph>
          Inspect how the overlay changes with blur enabled, sharp dimming, or mask disabled.
        </Typography.Paragraph>
      </Modal>
    </Flex>
  );
}`,
      render: () => {
        const [open, setOpen] = createSignal(false);
        const [enabled, setEnabled] = createSignal(true);
        const [blur, setBlur] = createSignal(true);
        const [closable, setClosable] = createSignal(true);

        return (
          <Flex vertical gap="middle" align="flex-start">
            <Space wrap>
              <span>{t("启用遮罩", "Mask enabled")}</span>
              <Switch checked={enabled()} onChange={(checked) => setEnabled(checked)} />
              <span>{t("毛玻璃模糊", "Backdrop blur")}</span>
              <Switch
                checked={blur()}
                disabled={!enabled()}
                onChange={(checked) => setBlur(checked)}
              />
              <span>{t("点击遮罩关闭", "Mask closable")}</span>
              <Switch
                checked={closable()}
                disabled={!enabled()}
                onChange={(checked) => setClosable(checked)}
              />
            </Space>
            <Button type="primary" onClick={() => setOpen(true)}>
              {t("预览遮罩效果", "Preview Mask Configuration")}
            </Button>
            <Modal
              title={t("遮罩配置预览", "Mask Options Preview")}
              open={open()}
              mask={{ enabled: enabled(), blur: blur(), closable: closable() }}
              onOk={() => {
                setOpen(false);
              }}
              onCancel={() => {
                setOpen(false);
              }}
            >
              <Typography.Paragraph>
                {enabled()
                  ? blur()
                    ? t(
                        "当前已开启毛玻璃模糊遮罩（blur: var(--s-mask-blur)）。",
                        "Backdrop blur is active using --s-mask-blur."
                      )
                    : t(
                        "当前为纯半透明遮罩（blur: false）。",
                        "Plain dim backdrop is active (blur: false)."
                      )
                  : t(
                      "当前为无遮罩模式，对话框降级为非阻塞 Portal 浮层，背景元素仍可交互。",
                      "Mask is disabled, rendering a non-blocking portal dialog so background elements remain interactive."
                    )}
              </Typography.Paragraph>
            </Modal>
          </Flex>
        );
      },
    },
    {
      id: "nested",
      title: { zh: "嵌套弹窗", en: "Nested Modals" },
      description: {
        zh: "展示多层嵌套 Modal 中 Select 弹层、静态方法与 Hook 消息通知的层级表现。",
        en: "Demonstrates stacking order for Select popups, static modals, and hook message/notification APIs inside nested modals.",
      },
      code: `import { createSignal } from "solid-js";
import { Button, message, Modal, notification, Select, Space, Switch } from "@s-design/sui";

const options = [
  { label: "Option 1", value: "1" },
  { label: "Option 2", value: "2" },
];

export function NestedModalDemo() {
  const [open, setOpen] = createSignal(false);
  const [messageApi, messageHolder] = message.useMessage();
  const [notificationApi, notificationHolder] = notification.useNotification();

  return (
    <Space>
      <Switch
        style={{ position: "relative", "z-index": open() ? 4000 : 0 }}
        checkedChildren="Open"
        unCheckedChildren="Close"
        checked={open()}
        onChange={setOpen}
      />
      <Button
        onClick={() =>
          Modal.confirm({
            title: "Static Confirm",
            content: <Select value="1" options={options} style={{ width: "160px" }} />,
          })
        }
      >
        Static
      </Button>
      <Modal
        title="Basic Modal"
        open={open()}
        footer={null}
        destroyOnHidden
        maskClosable={false}
        closable={false}
        onCancel={() => setOpen(false)}
      >
        <Select value="1" options={options} style={{ width: "160px" }} />
        <Modal
          title="Nested Modal"
          open={open()}
          footer={null}
          destroyOnHidden
          mask={false}
          maskClosable={false}
          closable={false}
          onCancel={() => setOpen(false)}
        >
          <Space wrap>
            <Button
              onClick={() =>
                Modal.confirm({ title: "Are you OK?", content: "I am OK" })
              }
            >
              Static Confirm
            </Button>
            <Button
              onClick={() => {
                messageApi.success("Hello World");
                notificationApi.success({ title: "Hello World" });
              }}
            >
              Hook Message & Notification
            </Button>
          </Space>
        </Modal>
      </Modal>
      {messageHolder}
      {notificationHolder}
    </Space>
  );
}`,
      render: () => {
        const [open, setOpen] = createSignal(false);
        const [messageApi, messageHolder] = message.useMessage();
        const [notificationApi, notificationHolder] = notification.useNotification();
        const options = [
          { label: "Option 1", value: "1" },
          { label: "Option 2", value: "2" },
        ];
        return (
          <Space>
            <Switch
              style={{ position: "relative", "z-index": open() ? 4000 : 0 }}
              checkedChildren="Open"
              unCheckedChildren="Close"
              checked={open()}
              onChange={setOpen}
            />
            <Button
              onClick={() =>
                Modal.confirm({
                  title: "Static Confirm",
                  content: <Select value="1" options={options} style={{ width: "160px" }} />,
                })
              }
            >
              Static
            </Button>
            <Modal
              title="Basic Modal"
              open={open()}
              footer={null}
              destroyOnHidden
              maskClosable={false}
              closable={false}
              styles={{ container: { "margin-top": "60px" } }}
              onCancel={() => setOpen(false)}
            >
              <Select value="1" options={options} style={{ width: "160px" }} />
              <Modal
                title="Nested Modal"
                open={open()}
                footer={null}
                destroyOnHidden
                mask={false}
                maskClosable={false}
                closable={false}
                styles={{ container: { "margin-top": "200px" } }}
                onCancel={() => setOpen(false)}
              >
                <Space wrap>
                  <Button
                    onClick={() => Modal.confirm({ title: "Are you OK?", content: "I am OK" })}
                  >
                    Static Confirm
                  </Button>
                  <Button
                    onClick={() => {
                      messageApi.success("Hello World");
                      notificationApi.success({ title: "Hello World" });
                    }}
                  >
                    Hook Message & Notification
                  </Button>
                </Space>
              </Modal>
            </Modal>
            {messageHolder}
            {notificationHolder}
          </Space>
        );
      },
    },
  ],
  props: [
    {
      name: "open",
      description: { zh: "对话框是否可见", en: "Whether the modal dialog is visible" },
      type: "boolean",
      default: "false",
    },
    {
      name: "title",
      description: { zh: "对话框标题", en: "Title displayed in the modal header" },
      type: "JSX.Element",
    },
    {
      name: "footer",
      description: {
        zh: "底部内容；传 null 不显示底部按钮，传函数可基于默认节点与 { OkBtn, CancelBtn } 组合",
        en: "Footer content; pass null to hide, or a render function receiving originNode and { OkBtn, CancelBtn }",
      },
      type: "JSX.Element | null | ((originNode: JSX.Element, extra: ModalFooterExtra) => JSX.Element)",
    },
    {
      name: "width",
      description: {
        zh: "宽度，支持数字、CSS 字符串或按断点映射的对象",
        en: "Dialog width as number, CSS string, or responsive breakpoint map",
      },
      type: "ModalWidth",
      default: "520",
    },
    {
      name: "centered",
      description: {
        zh: "是否垂直居中展示对话框",
        en: "Vertically center the modal in the viewport",
      },
      type: "boolean",
      default: "false",
    },
    {
      name: "closable",
      description: {
        zh: "是否显示右上角关闭按钮，或传入配置对象自定义图标、禁用状态与无障碍标签",
        en: "Show close button or pass config object for custom icon, disabled state, and aria-label",
      },
      type: "ModalClosableConfig",
      default: "true",
    },
    {
      name: "closeIcon",
      description: {
        zh: "自定义关闭图标；传入 null 等价于隐藏关闭按钮",
        en: "Custom close icon element; null hides the close button",
      },
      type: "JSX.Element",
    },
    {
      name: "okText",
      description: { zh: "确认按钮文字", en: "Text of the OK button" },
      type: "JSX.Element",
      default: "locale.okText",
    },
    {
      name: "okType",
      description: {
        zh: "确认按钮类型（危险按钮请通过 okButtonProps={{ danger: true }} 设置）",
        en: "Button type of OK button (use okButtonProps={{ danger: true }} for danger style)",
      },
      type: "ButtonType",
      default: '"primary"',
    },
    {
      name: "okButtonProps",
      description: {
        zh: "透传给确认按钮的 ButtonProps",
        en: "Props passed through to the OK Button",
      },
      type: "ButtonProps",
    },
    {
      name: "confirmLoading",
      description: { zh: "确定按钮 loading 状态", en: "Loading state on the OK button" },
      type: "boolean",
      default: "false",
    },
    {
      name: "cancelText",
      description: { zh: "取消按钮文字", en: "Text of the Cancel button" },
      type: "JSX.Element",
      default: "locale.cancelText",
    },
    {
      name: "cancelButtonProps",
      description: {
        zh: "透传给取消按钮的 ButtonProps",
        en: "Props passed through to the Cancel Button",
      },
      type: "ButtonProps",
    },
    {
      name: "mask",
      description: {
        zh: "遮罩配置，支持布尔值或 { enabled, blur, closable } 对象",
        en: "Mask configuration as boolean or { enabled, blur, closable }",
      },
      type: "ModalMaskConfig",
      default: "true",
    },
    {
      name: "maskClosable",
      description: {
        zh: "点击遮罩是否允许关闭（当 mask 对象内指定 closable 时以其为准）",
        en: "Whether clicking the mask closes the modal (overridden by mask.closable when set)",
      },
      type: "boolean",
      default: "true",
    },
    {
      name: "keyboard",
      description: {
        zh: "是否支持按下 Esc 键关闭对话框",
        en: "Whether pressing Escape closes the modal",
      },
      type: "boolean",
      default: "true",
    },
    {
      name: "loading",
      description: {
        zh: "是否在内容区显示骨架屏占位",
        en: "Render a Skeleton placeholder in the body",
      },
      type: "boolean",
      default: "false",
    },
    {
      name: "destroyOnHidden",
      description: {
        zh: "关闭动画完成后卸载内容节点",
        en: "Unmount body content after closing animation",
      },
      type: "boolean",
      default: "false",
    },
    {
      name: "forceRender",
      description: { zh: "强制提前渲染 Modal DOM", en: "Force render modal DOM before first open" },
      type: "boolean",
      default: "false",
    },
    {
      name: "scrollLock",
      description: {
        zh: "打开原生全屏对话框时是否锁定 document.body 滚动",
        en: "Lock document.body scroll while an active full-screen masked modal is open",
      },
      type: "boolean",
      default: "true",
    },
    {
      name: "modalRender",
      description: {
        zh: "自定义渲染对话框容器节点",
        en: "Custom wrapper renderer around the dialog container",
      },
      type: "(node: JSX.Element) => JSX.Element",
    },
    {
      name: "afterClose",
      description: {
        zh: "对话框完全关闭后的回调",
        en: "Callback invoked after closing animation completes",
      },
      type: "() => void",
    },
    {
      name: "afterOpenChange",
      description: {
        zh: "打开/关闭状态完成切换后的回调",
        en: "Callback invoked when open/close transition completes",
      },
      type: "(open: boolean) => void",
    },
    {
      name: "zIndex",
      description: { zh: "设置对话框层级", en: "z-index of the modal wrapper" },
      type: "number",
      default: "1000",
    },
    {
      name: "getContainer",
      description: {
        zh: "指定挂载容器；传入 false 时内联渲染，不走原生 <dialog> Portal",
        en: "Mount container element or getter; false renders inline without Portal",
      },
      type: "false | HTMLElement | (() => HTMLElement)",
    },
    {
      name: "wrapClassName",
      description: {
        zh: "外层滚动包裹容器 wrapper 的额外类名",
        en: "Additional class name for the wrapper element",
      },
      type: "string",
    },
    {
      name: "rootClass",
      description: {
        zh: "根节点额外类名",
        en: "Extra class name for the root element",
      },
      type: "string",
    },
    {
      name: "rootStyle",
      description: {
        zh: "根节点额外行内样式",
        en: "Extra inline style for the root element",
      },
      type: "JSX.CSSProperties",
    },
    {
      name: "onOk",
      description: {
        zh: "点击确定按钮时的回调",
        en: "Callback invoked when clicking the OK button",
      },
      type: "(e: MouseEvent) => void | Promise<unknown>",
    },
    {
      name: "onCancel",
      description: {
        zh: "点击遮罩、右上角关闭按钮、取消按钮或按下 Esc 键时的回调",
        en: "Callback invoked on mask click, close button, Cancel button, or Escape key",
      },
      type: "(e: MouseEvent | KeyboardEvent) => void",
    },
    {
      name: "class",
      description: {
        zh: "根节点类名（映射至 root 插槽）",
        en: "Root element class name (mapped to root slot)",
      },
      type: "string",
    },
    {
      name: "style",
      description: {
        zh: "根节点行内样式（映射至 root 插槽）",
        en: "Root element inline style (mapped to root slot)",
      },
      type: "JSX.CSSProperties | string",
    },
    {
      name: "classes",
      description: { zh: "语义化插槽类名映射", en: "Semantic slot class name map" },
      type: "SemanticClassNames<ModalSlots>",
    },
    {
      name: "styles",
      description: { zh: "语义化插槽样式映射", en: "Semantic slot inline style map" },
      type: "SemanticStyles<ModalSlots>",
    },
  ],
  extraTables: [
    {
      id: "modal-func-props",
      title: {
        zh: "ModalFuncProps（静态方法与 useModal）",
        en: "ModalFuncProps (Static Methods & useModal)",
      },
      description: {
        zh: "继承自 Omit<ModalProps, 'open' | 'children' | 'footer'>，以下为额外字段及默认值差异。",
        en: "Extends Omit<ModalProps, 'open' | 'children' | 'footer'> with these additional options and defaults.",
      },
      props: [
        {
          name: "type",
          description: {
            zh: "弹框语义类型（由各静态方法自动填充）",
            en: "Semantic dialog type (set automatically by helper methods)",
          },
          type: '"info" | "success" | "error" | "warning" | "warn" | "confirm"',
          default: '"confirm"',
        },
        {
          name: "content",
          description: { zh: "弹框正文内容", en: "Dialog body content" },
          type: "JSX.Element",
        },
        {
          name: "icon",
          description: {
            zh: "自定义左侧状态图标；传入 null 隐藏图标",
            en: "Custom status icon; null hides the icon",
          },
          type: "JSX.Element | null",
        },
        {
          name: "okCancel",
          description: {
            zh: "是否显示取消按钮（confirm 类型默认 true，其余类型默认 false）",
            en: "Show Cancel button (defaults to true for confirm, false otherwise)",
          },
          type: "boolean",
        },
        {
          name: "width",
          description: { zh: "确认对话框默认宽度", en: "Default width for confirm dialogs" },
          type: "ModalWidth",
          default: "416",
        },
        {
          name: "closable",
          description: {
            zh: "是否显示右上角关闭按钮（确认框默认关闭，需显式开启）",
            en: "Show top-right close button (defaults to false in confirm dialogs)",
          },
          type: "ModalClosableConfig",
          default: "false",
        },
        {
          name: "maskClosable",
          description: {
            zh: "点击遮罩是否允许关闭（确认框默认关闭，需显式开启）",
            en: "Whether clicking the mask closes the dialog (defaults to false in confirm dialogs)",
          },
          type: "boolean",
          default: "false",
        },
        {
          name: "destroyOnHidden",
          description: {
            zh: "确认框关闭后默认卸载",
            en: "Unmounts after closing by default in confirm dialogs",
          },
          type: "boolean",
          default: "true",
        },
        {
          name: "autoFocusButton",
          description: {
            zh: "类型定义保留字段（当前 ConfirmDialog 实现未自动聚焦按钮）",
            en: "Declared option type (auto-focus is not currently wired in ConfirmDialog)",
          },
          type: 'null | "ok" | "cancel"',
        },
      ],
    },
    {
      id: "modal-instance-methods",
      title: { zh: "静态方法与实例控制", en: "Static Methods & Instance Control" },
      description: {
        zh: "每个静态方法及 useModal() API 均返回 { destroy, update } 实例句柄。",
        en: "Every static method and useModal() helper returns an instance handle with destroy and update.",
      },
      props: [
        {
          name: "Modal.info",
          description: {
            zh: "弹出信息提示对话框",
            en: "Open an imperative info dialog",
          },
          type: "(props: ModalFuncProps) => ModalInstance",
        },
        {
          name: "Modal.success",
          description: {
            zh: "弹出成功提示对话框",
            en: "Open an imperative success dialog",
          },
          type: "(props: ModalFuncProps) => ModalInstance",
        },
        {
          name: "Modal.error",
          description: {
            zh: "弹出错误提示对话框",
            en: "Open an imperative error dialog",
          },
          type: "(props: ModalFuncProps) => ModalInstance",
        },
        {
          name: "Modal.warning",
          description: {
            zh: "弹出警告提示对话框",
            en: "Open an imperative warning dialog",
          },
          type: "(props: ModalFuncProps) => ModalInstance",
        },
        {
          name: "Modal.warn",
          description: {
            zh: "弹出警告提示对话框（Modal.warning 别名）",
            en: "Open an imperative warning dialog (alias of Modal.warning)",
          },
          type: "(props: ModalFuncProps) => ModalInstance",
        },
        {
          name: "Modal.confirm",
          description: {
            zh: "弹出确认对话框（默认展示确定与取消按钮）",
            en: "Open an imperative confirmation dialog (shows both OK and Cancel by default)",
          },
          type: "(props: ModalFuncProps) => ModalInstance",
        },
        {
          name: "Modal.destroyAll",
          description: {
            zh: "关闭并销毁所有通过静态方法打开的对话框",
            en: "Close and clean up all active static dialogs",
          },
          type: "() => void",
        },
        {
          name: "Modal.useModal",
          description: {
            zh: "创建绑定组件上下文的命令式调用钩子",
            en: "Create context-aware [api, ContextHolder] modal hook",
          },
          type: "() => [ModalStaticFunctions, () => JSX.Element]",
        },
        {
          name: "instance.update",
          description: {
            zh: "动态更新已打开对话框的配置（支持函数式更新）",
            en: "Patch an open dialog config with an object or updater function",
          },
          type: "(configUpdate: ModalFuncProps | ((prev: ModalFuncProps) => ModalFuncProps)) => void",
        },
        {
          name: "instance.destroy",
          description: {
            zh: "立即触发关闭并在动画结束后移除节点",
            en: "Close and unmount the dialog instance",
          },
          type: "() => void",
        },
      ],
    },
    {
      id: "modal-config-types",
      title: { zh: "辅助配置类型", en: "Helper Configuration Types" },
      props: [
        {
          name: "ModalClosableConfig",
          description: { zh: "关闭按钮配置对象", en: "Close button configuration object" },
          type: 'boolean | { closeIcon?: JSX.Element; disabled?: boolean; "aria-label"?: string }',
        },
        {
          name: "ModalMaskConfig",
          description: {
            zh: "遮罩启用、毛玻璃模糊与点击关闭配置",
            en: "Mask visibility, blur, and click-outside options",
          },
          type: "boolean | { enabled?: boolean; blur?: boolean; closable?: boolean }",
        },
        {
          name: "ModalFooterExtra",
          description: {
            zh: "footer 渲染函数第二个参数",
            en: "Second argument passed to the footer render function",
          },
          type: "{ OkBtn: () => JSX.Element; CancelBtn: () => JSX.Element }",
        },
        {
          name: "ModalWidth",
          description: {
            zh: "响应式断点宽度（xs: 0, sm: 576, md: 768, lg: 992, xl: 1200, xxl: 1600）",
            en: "Responsive breakpoint width map (xs: 0, sm: 576, md: 768, lg: 992, xl: 1200, xxl: 1600)",
          },
          type: "number | string | Partial<Record<ModalBreakpoint, number | string>>",
        },
      ],
    },
  ],
  semanticSlots: [
    {
      slot: "root",
      description: {
        zh: "最外层 <dialog> 或 Portal/内联容器",
        en: "Outer <dialog>, portal, or inline root element",
      },
    },
    { slot: "mask", description: { zh: "背景遮罩层", en: "Backdrop mask layer" } },
    {
      slot: "wrapper",
      description: {
        zh: "定位与滚动包裹容器",
        en: "Scrollable positioning wrapper around the dialog container",
      },
    },
    {
      slot: "container",
      description: { zh: "对话框主体卡片容器", en: "Main dialog surface container" },
    },
    {
      slot: "header",
      description: { zh: "头部标题区域容器", en: "Header container wrapping the title" },
    },
    { slot: "title", description: { zh: "标题 <h2> 元素", en: "Heading <h2> title element" } },
    {
      slot: "body",
      description: {
        zh: "正文内容区域（loading 时渲染骨架屏）",
        en: "Body content region (renders Skeleton when loading)",
      },
    },
    { slot: "footer", description: { zh: "底部操作按钮区域", en: "Footer action bar container" } },
    { slot: "close", description: { zh: "右上角关闭按钮", en: "Top-right close icon button" } },
  ],
  designTokens: [
    {
      name: "--s-color-bg-elevated",
      description: { zh: "对话框容器背景色", en: "Modal container background color" },
      type: "color",
      default: "#ffffff",
    },
    {
      name: "--s-color-bg-elevated-border",
      description: {
        zh: "对话框容器描边色（深色模式下增强层级）",
        en: "Modal container border color (subtle rim in dark mode)",
      },
      type: "color",
      default: "transparent",
    },
    {
      name: "--s-color-bg-mask",
      description: { zh: "遮罩层背景色", en: "Backdrop mask color" },
      type: "color",
      default: "rgba(0, 0, 0, 0.45)",
    },
    {
      name: "--s-mask-blur",
      description: {
        zh: "遮罩毛玻璃模糊半径",
        en: "Backdrop blur radius when mask.blur is enabled",
      },
      type: "length",
      default: "4px",
    },
    {
      name: "--s-shadow-secondary",
      description: { zh: "对话框浮层阴影", en: "Modal elevation shadow" },
      type: "shadow",
      default:
        "0 6px 16px 0 rgba(0,0,0,0.08), 0 3px 6px -4px rgba(0,0,0,0.12), 0 9px 28px 8px rgba(0,0,0,0.05)",
    },
    {
      name: "--s-radius-lg",
      description: { zh: "对话框圆角", en: "Modal container border radius" },
      type: "length",
      default: "8px",
    },
    {
      name: "--s-font-size-lg",
      description: { zh: "标题字号", en: "Modal title font size" },
      type: "length",
      default: "16px",
    },
    {
      name: "--s-color-icon",
      description: { zh: "关闭按钮默认图标色", en: "Default close button icon color" },
      type: "color",
      default: "rgba(0, 0, 0, 0.45)",
    },
    {
      name: "--s-info",
      description: {
        zh: "信息类型确认框状态图标色",
        en: "Status icon color for info dialogs",
      },
      type: "color",
      default: "#1677ff",
    },
    {
      name: "--s-success",
      description: {
        zh: "成功类型确认框状态图标色",
        en: "Status icon color for success dialogs",
      },
      type: "color",
      default: "#52c41a",
    },
    {
      name: "--s-warning",
      description: {
        zh: "警告与确认类型弹框状态图标色",
        en: "Status icon color for warning and confirm dialogs",
      },
      type: "color",
      default: "#faad14",
    },
    {
      name: "--s-error",
      description: {
        zh: "错误类型确认框状态图标色",
        en: "Status icon color for error dialogs",
      },
      type: "color",
      default: "#ff4d4f",
    },
  ],
  faq: [
    {
      question: {
        zh: "为什么声明式 <Modal> 的 onOk 返回 Promise 不会自动开启 loading？",
        en: "Why doesn't returning a Promise from <Modal> onOk toggle confirmLoading automatically?",
      },
      answer: {
        zh: "声明式 <Modal> 由业务代码完全掌控 open 与 confirmLoading 状态，不会拦截 onOk 返回值；而命令式 Modal.confirm / Modal.useModal() 内部的 ConfirmDialog 会自动识别 Promise/thenable 并切换加载状态，直到 Promise resolve 后关闭。",
        en: "Declarative <Modal> leaves open and confirmLoading strictly controlled by your state. Imperative dialogs (Modal.confirm and Modal.useModal()) run inside ConfirmDialog, which automatically tracks Promise/thenable return values and closes once resolved.",
      },
    },
    {
      question: {
        zh: "Modal 何时使用原生 <dialog> Top Layer，何时使用 Portal？",
        en: "When does Modal use native <dialog> Top Layer vs. a Portal container?",
      },
      answer: {
        zh: "当启用遮罩且未指定 getContainer 时，Modal 通过原生 <dialog>.showModal() 渲染在浏览器 Top Layer，天然避免父级 overflow 或 z-index 裁剪。传入 mask={false}、getContainer={false} 或自定义 getContainer 时，则切换为常规 Portal 或内联渲染。",
        en: "When the mask is enabled and no custom getContainer is supplied, Modal renders inside a native <dialog> via showModal() so it sits on the browser Top Layer above stacking contexts. Setting mask={false}, getContainer={false}, or a custom getContainer switches to a standard Portal or inline div.",
      },
    },
    {
      question: {
        zh: "静态方法 Modal.confirm 与 Modal.useModal() 有什么区别？",
        en: "What is the difference between static Modal.confirm and Modal.useModal()?",
      },
      answer: {
        zh: "静态方法挂载在独立根节点上，无法读取组件树中的 ConfigProvider 主题、前缀与语言上下文；需要继承上下文或跟随组件卸载自动清理时，请使用 Modal.useModal() 并渲染返回的 ContextHolder。",
        en: "Static methods mount outside your app root and cannot read ConfigProvider theme, prefix, or locale context. Use Modal.useModal() and render its ContextHolder when you need inherited context or automatic cleanup on unmount.",
      },
    },
  ],
};
