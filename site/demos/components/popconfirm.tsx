import { createSignal } from "solid-js";
import { Button, Flex, message, Popconfirm, Segmented, Space, Switch, Tag, Typography } from "@s-design/sui";
import { QuestionCircleIcon, TrashIcon } from "@icons";
import { t } from "../../state";
import type { ComponentDoc } from "../types";

const renderPopconfirmPlacementBtn = (
  placement: Parameters<typeof Popconfirm>[0]["placement"],
  label: string
) => (
  <Popconfirm
    placement={placement}
    title={t("确认执行此操作？", "Confirm action?")}
    description={`${t("当前位置：", "Placement: ")}${placement}`}
    onConfirm={() => {
      message.success(`${t("已确认：", "Confirmed: ")}${placement}`);
    }}
  >
    <Button style={{ width: "76px" }}>{label}</Button>
  </Popconfirm>
);

export const popconfirmDoc: ComponentDoc = {
  name: "Popconfirm",
  slug: "popconfirm",
  category: "feedback",
  importName: "Popconfirm",
  title: { zh: "气泡确认框", en: "Popconfirm" },
  description: {
    zh: "点击目标元素后在其周围弹出轻量确认气泡，无需打断整页视线即可完成二次确认，支持异步 Promise loading、十二方位与受控状态。",
    en: "A lightweight inline confirmation popover anchored to the trigger element, supporting async Promise loading, 12 placements, custom icons, and controlled visibility.",
  },
  whenToUse: {
    zh: [
      "需要在表格行、工具栏或卡片按钮旁进行轻量级二次确认时。",
      "相比全屏居中的 Modal.confirm，希望减少视觉打断并保持操作上下文时。",
      "确认回调包含异步请求，希望确认按钮自动进入加载状态直到请求完成时。",
    ],
    en: [
      "When confirming actions directly beside table rows, toolbar icons, or card buttons.",
      "When you want a less intrusive confirmation prompt than a full-screen Modal.confirm.",
      "When onConfirm returns a Promise and the OK button should stay loading until settled.",
    ],
  },
  howToUse: {
    description: {
      zh: "将触发元素包裹在 <Popconfirm> 内，配置 title、description 与 onConfirm / onCancel 回调即可。",
      en: "Wrap any trigger element inside <Popconfirm> and provide title, optional description, and onConfirm/onCancel handlers.",
    },
    code: `import { Button, message, Popconfirm } from "@s-design/sui";

export function App() {
  return (
    <Popconfirm
      title="Delete this record?"
      description="This action cannot be undone."
      okText="Yes"
      cancelText="No"
      onConfirm={() => message.success("Record deleted")}
      onCancel={() => message.info("Cancelled")}
    >
      <Button danger>Delete</Button>
    </Popconfirm>
  );
}`,
  },
  demos: [
    {
      id: "basic",
      title: { zh: "基础用法", en: "Basic Usage" },
      description: {
        zh: "点击按钮弹出确认气泡，支持分别监听确认（onConfirm）与取消（onCancel）回调。",
        en: "Click the trigger to open an inline confirmation bubble with separate onConfirm and onCancel callbacks.",
      },
      code: `import { Button, message, Popconfirm } from "@s-design/sui";

export function BasicPopconfirmDemo() {
  return (
    <Popconfirm
      title="Delete the task?"
      description="Are you sure you want to remove this task from the sprint?"
      okText="Delete"
      cancelText="Cancel"
      onConfirm={() => message.success("Task deleted")}
      onCancel={() => message.info("Action cancelled")}
    >
      <Button danger>Delete Task</Button>
    </Popconfirm>
  );
}`,
      render: () => (
        <Popconfirm
          title={t("确认删除该任务？", "Delete the task?")}
          description={t(
            "删除后该任务将从当前迭代看板中永久移除。",
            "Are you sure you want to remove this task from the sprint?"
          )}
          okText={t("确认", "Delete")}
          cancelText={t("取消", "Cancel")}
          onConfirm={() => {
            message.success(t("任务已删除", "Task deleted"));
          }}
          onCancel={() => {
            message.info(t("已取消删除", "Action cancelled"));
          }}
        >
          <Button danger>{t("删除任务", "Delete Task")}</Button>
        </Popconfirm>
      ),
    },
    {
      id: "async",
      title: { zh: "异步关闭（Promise）", en: "Async Close with Promise" },
      description: {
        zh: "当 onConfirm 返回 Promise 时，确认按钮会自动显示 loading 且阻止提前关闭；若 Promise 被 reject，气泡将保持打开以便重试。",
        en: "Returning a Promise from onConfirm shows a loading spinner and locks dismissal. If the Promise rejects, the popconfirm stays open so the user can retry.",
      },
      code: `import { createSignal } from "solid-js";
import { Button, Flex, message, Popconfirm, Space, Switch } from "@s-design/sui";

export function AsyncPopconfirmDemo() {
  const [simulateError, setSimulateError] = createSignal(false);

  const handleConfirm = () =>
    new Promise<void>((resolve, reject) => {
      window.setTimeout(() => {
        if (simulateError()) {
          message.error("Server error — please try again");
          reject(new Error("Simulated failure"));
          return;
        }
        message.success("Webhook endpoint revoked");
        resolve();
      }, 1500);
    });

  return (
    <Flex vertical gap="small" align="flex-start">
      <Space>
        <span>Simulate network error</span>
        <Switch checked={simulateError()} onChange={(checked) => setSimulateError(checked)} />
      </Space>
      <Popconfirm
        title="Revoke webhook key?"
        description="Pending deliveries signed with this key will fail."
        okButtonProps={{ danger: true }}
        onConfirm={handleConfirm}
        onCancel={() => message.info("Revoke cancelled")}
      >
        <Button type="primary">Revoke Key (Async)</Button>
      </Popconfirm>
    </Flex>
  );
}`,
      render: () => {
        const [simulateError, setSimulateError] = createSignal(false);

        const handleConfirm = () =>
          new Promise<void>((resolve, reject) => {
            window.setTimeout(() => {
              if (simulateError()) {
                message.error(
                  t("接口异常，气泡保持打开以便重试", "Server error — kept open for retry")
                );
                reject(new Error("Simulated failure"));
                return;
              }
              message.success(t("Webhook 密钥已吊销", "Webhook endpoint revoked"));
              resolve();
            }, 1500);
          });

        return (
          <Flex vertical gap="small" align="flex-start">
            <Space>
              <span>{t("模拟请求失败（reject）", "Simulate network error (reject)")}</span>
              <Switch checked={simulateError()} onChange={(checked) => setSimulateError(checked)} />
            </Space>
            <Popconfirm
              title={t("确认吊销 Webhook 密钥？", "Revoke webhook key?")}
              description={t(
                "吊销期间确认按钮自动 loading，且禁止点击取消或外部关闭。",
                "The OK button shows loading and blocks dismissal while the Promise is pending."
              )}
              okButtonProps={{ danger: true }}
              onConfirm={handleConfirm}
              onCancel={() => message.info(t("已取消操作", "Revoke cancelled"))}
            >
              <Button type="primary">{t("吊销密钥（异步 Promise）", "Revoke Key (Async)")}</Button>
            </Popconfirm>
          </Flex>
        );
      },
    },
    {
      id: "placement",
      title: { zh: "十二种弹出位置", en: "Twelve Placements" },
      description: {
        zh: "基于 Popover 引擎，支持上、下、左、右四个方向各三个对齐方位（共 12 种常用位置）。",
        en: "Inherits Popover positioning with 12 standard placements across top, bottom, left, and right edges.",
      },
      code: `import { Button, Flex, message, Popconfirm } from "@s-design/sui";
import type { PopconfirmProps } from "@s-design/sui";

export function PlacementsPopconfirmDemo() {
  const confirm = () => message.success("Confirmed");

  const renderBtn = (placement: PopconfirmProps["placement"], label: string) => (
    <Popconfirm
      placement={placement}
      title="Confirm action?"
      description={"Placement: " + placement}
      onConfirm={confirm}
    >
      <Button style={{ width: "80px" }}>{label}</Button>
    </Popconfirm>
  );

  return (
    <Flex vertical gap="small" align="center">
      <Flex gap="small">
        {renderBtn("topLeft", "TL")}
        {renderBtn("top", "Top")}
        {renderBtn("topRight", "TR")}
      </Flex>
      <Flex justify="space-between" style={{ width: "360px", "max-width": "100%" }}>
        <Flex vertical gap="small">
          {renderBtn("leftTop", "LT")}
          {renderBtn("left", "Left")}
          {renderBtn("leftBottom", "LB")}
        </Flex>
        <Flex vertical gap="small">
          {renderBtn("rightTop", "RT")}
          {renderBtn("right", "Right")}
          {renderBtn("rightBottom", "RB")}
        </Flex>
      </Flex>
      <Flex gap="small">
        {renderBtn("bottomLeft", "BL")}
        {renderBtn("bottom", "Bottom")}
        {renderBtn("bottomRight", "BR")}
      </Flex>
    </Flex>
  );
}`,
      render: () => {
        const renderBtn = renderPopconfirmPlacementBtn;

        return (
          <Flex vertical gap="small" align="center">
            <Flex gap="small">
              {renderBtn("topLeft", "TL")}
              {renderBtn("top", "Top")}
              {renderBtn("topRight", "TR")}
            </Flex>
            <Flex justify="space-between" style={{ width: "340px", "max-width": "100%" }}>
              <Flex vertical gap="small">
                {renderBtn("leftTop", "LT")}
                {renderBtn("left", "Left")}
                {renderBtn("leftBottom", "LB")}
              </Flex>
              <Flex vertical gap="small">
                {renderBtn("rightTop", "RT")}
                {renderBtn("right", "Right")}
                {renderBtn("rightBottom", "RB")}
              </Flex>
            </Flex>
            <Flex gap="small">
              {renderBtn("bottomLeft", "BL")}
              {renderBtn("bottom", "Bottom")}
              {renderBtn("bottomRight", "BR")}
            </Flex>
          </Flex>
        );
      },
    },
    {
      id: "icon",
      title: { zh: "自定义图标、按钮样式与描述", en: "Custom Icon, Button Style & Description" },
      description: {
        zh: "通过 icon 替换或传入 null 隐藏左侧图标；使用 okButtonProps={{ danger: true }} 或 okType 设置确认按钮风格；showCancel={false} 可隐藏取消按钮。",
        en: "Replace or hide the icon via icon={null}. Style the confirm button with okType and okButtonProps={{ danger: true }}, and hide Cancel with showCancel={false}.",
      },
      code: `import { Button, message, Popconfirm, Space } from "@s-design/sui";
import { QuestionCircleIcon, TrashIcon } from "@icons";

export function CustomPopconfirmDemo() {
  return (
    <Space wrap>
      <Popconfirm
        title="Purge CDN cache?"
        description="Edge nodes will re-fetch origin assets on the next request."
        icon={<QuestionCircleIcon size={14} style={{ color: "var(--s-error)" }} />}
        okText="Purge"
        okButtonProps={{ danger: true }}
        onConfirm={() => message.success("Cache purged")}
      >
        <Button icon={<TrashIcon size={14} />} danger>
          Custom Danger Icon
        </Button>
      </Popconfirm>

      <Popconfirm
        title="Apply preset filter?"
        description="Updates the visible columns without modifying saved views."
        icon={null}
        okType="dashed"
        okText="Apply"
        onConfirm={() => message.info("Preset filter applied")}
      >
        <Button>No Icon & Dashed OK</Button>
      </Popconfirm>

      <Popconfirm
        title="Read-only preview"
        description="Single-button notice without a cancel button."
        showCancel={false}
        okText="Got it"
        onConfirm={() => message.info("Acknowledged")}
      >
        <Button type="primary">Single OK Button</Button>
      </Popconfirm>
    </Space>
  );
}`,
      render: () => (
        <Space wrap>
          <Popconfirm
            title={t("清空 CDN 缓存？", "Purge CDN cache?")}
            description={t(
              "下次访问时边缘节点将重新回源拉取资源。",
              "Edge nodes will re-fetch origin assets on the next request."
            )}
            icon={<QuestionCircleIcon size={14} style={{ color: "var(--s-error)" }} />}
            okText={t("立即清空", "Purge")}
            okButtonProps={{ danger: true }}
            onConfirm={() => {
              message.success(t("已清空 CDN 缓存", "Cache purged"));
            }}
          >
            <Button icon={<TrashIcon size={14} />} danger>
              {t("自定义危险图标", "Custom Danger Icon")}
            </Button>
          </Popconfirm>

          <Popconfirm
            title={t("应用预设筛选？", "Apply preset filter?")}
            description={t(
              "仅更新当前显示列，不会改动已保存视图。",
              "Updates visible columns without modifying saved views."
            )}
            icon={null}
            okType="dashed"
            okText={t("应用", "Apply")}
            onConfirm={() => {
              message.info(t("已应用预设筛选", "Preset filter applied"));
            }}
          >
            <Button>{t("隐藏图标与虚线按钮", "No Icon & Dashed OK")}</Button>
          </Popconfirm>

          <Popconfirm
            title={t("只读提醒", "Read-only preview")}
            description={t(
              "设置 showCancel={false} 仅保留确认按钮。",
              "Single-button notice without a cancel button."
            )}
            showCancel={false}
            okText={t("知道了", "Got it")}
            onConfirm={() => {
              message.info(t("已确认提示", "Acknowledged"));
            }}
          >
            <Button type="primary">{t("仅确认按钮", "Single OK Button")}</Button>
          </Popconfirm>
        </Space>
      ),
    },
    {
      id: "controlled-disabled",
      title: { zh: "受控显示与禁用跳过确认", en: "Controlled & Conditional Skip" },
      description: {
        zh: "通过 open 与 onOpenChange 完全受控开关状态；开启 disabled 时会强制关闭气泡，适合根据开关条件跳过二次确认。",
        en: "Control visibility via open and onOpenChange. Setting disabled forces the popover closed, ideal for conditionally skipping confirmation.",
      },
      code: `import { createSignal } from "solid-js";
import { Button, Flex, message, Popconfirm, Space, Switch, Tag } from "@s-design/sui";

export function ControlledPopconfirmDemo() {
  const [open, setOpen] = createSignal(false);
  const [skipConfirm, setSkipConfirm] = createSignal(false);

  const handleOpenChange = (nextOpen: boolean) => {
    if (!nextOpen) {
      setOpen(false);
      return;
    }
    if (skipConfirm()) {
      message.success("Deleted immediately without confirmation");
      return;
    }
    setOpen(true);
  };

  return (
    <Flex vertical gap="small" align="flex-start">
      <Space wrap>
        <span>Skip confirmation (disabled)</span>
        <Switch checked={skipConfirm()} onChange={(checked) => setSkipConfirm(checked)} />
        <Tag color={open() ? "blue" : "default"}>{open() ? "open: true" : "open: false"}</Tag>
      </Space>
      <Space wrap>
        <Popconfirm
          title="Delete selected item?"
          open={open()}
          disabled={skipConfirm()}
          onOpenChange={handleOpenChange}
          onConfirm={() => {
            setOpen(false);
            message.success("Confirmed and deleted");
          }}
          onCancel={() => {
            setOpen(false);
            message.info("Cancelled");
          }}
        >
          <Button
            danger
            onClick={() => {
              if (skipConfirm()) {
                message.success("Deleted immediately without confirmation");
              }
            }}
          >
            Delete Item
          </Button>
        </Popconfirm>
        <Button onClick={() => setOpen((prev) => !prev)} disabled={skipConfirm()}>
          Toggle Open Externally
        </Button>
      </Space>
    </Flex>
  );
}`,
      render: () => {
        const [open, setOpen] = createSignal(false);
        const [skipConfirm, setSkipConfirm] = createSignal(false);

        return (
          <Flex vertical gap="small" align="flex-start">
            <Space wrap>
              <span>{t("跳过二次确认 (disabled)", "Skip confirmation (disabled)")}</span>
              <Switch checked={skipConfirm()} onChange={(checked) => setSkipConfirm(checked)} />
              <Tag color={open() ? "blue" : "default"}>{open() ? "open: true" : "open: false"}</Tag>
            </Space>
            <Space wrap>
              <Popconfirm
                title={t("确认删除所选项？", "Delete selected item?")}
                description={t(
                  "当前为受控 open 状态。",
                  "Visibility is controlled through open and onOpenChange."
                )}
                open={open()}
                disabled={skipConfirm()}
                onOpenChange={(next) => setOpen(next)}
                onConfirm={() => {
                  setOpen(false);
                  message.success(t("已确认并删除", "Confirmed and deleted"));
                }}
                onCancel={() => {
                  setOpen(false);
                  message.info(t("已取消", "Cancelled"));
                }}
              >
                <Button
                  danger
                  onClick={() => {
                    if (skipConfirm()) {
                      message.success(
                        t("已跳过确认直接执行删除", "Deleted immediately without confirmation")
                      );
                    }
                  }}
                >
                  {t("删除条目", "Delete Item")}
                </Button>
              </Popconfirm>
              <Button disabled={skipConfirm()} onClick={() => setOpen((prev) => !prev)}>
                {t("外部切换开关", "Toggle Open Externally")}
              </Button>
            </Space>
          </Flex>
        );
      },
    },
    {
      id: "locale",
      title: { zh: "国际化", en: "Locale Text" },
      description: {
        zh: "使用 okText 和 cancelText 自定义按钮文字。",
        en: "Use okText and cancelText props to customize the button labels.",
      },
      code: `import { Popconfirm } from "@s-design/sui";

export function PopconfirmLocaleDemo() {
  return (
    <Popconfirm
      title="Delete the task"
      description="Are you sure to delete this task?"
      okText="Yes"
      cancelText="No"
    >
      <a href="#delete" onClick={(e) => e.preventDefault()}>Delete</a>
    </Popconfirm>
  );
}`,
      render: () => (
        <Popconfirm
          title={t("删除任务", "Delete the task")}
          description={t("确认要删除这个任务吗？", "Are you sure to delete this task?")}
          okText={t("确定", "Yes")}
          cancelText={t("取消", "No")}
        >
          <Button type="link" danger>
            {t("删除", "Delete")}
          </Button>
        </Popconfirm>
      ),
    },
    {
      id: "shift",
      title: { zh: "自动调整位置", en: "Auto Adjust Overflow" },
      description: {
        zh: "当气泡靠近视口边缘时自动调整位置以保持可见。",
        en: "Automatically shifts the popup to remain visible near viewport edges.",
      },
      code: `import { Button, Popconfirm } from "@s-design/sui";

export function PopconfirmShiftDemo() {
  return (
    <Popconfirm title="Auto-adjusted popup position" placement="topLeft">
      <Button>Shift Check</Button>
    </Popconfirm>
  );
}`,
      render: () => (
        <Popconfirm
          title={t("自动调整气泡位置", "Auto-adjusted popup position")}
          placement="topLeft"
        >
          <Button>{t("边缘位置测试", "Shift Check")}</Button>
        </Popconfirm>
      ),
    },
    {
      id: "dynamic-trigger",
      title: { zh: "条件触发", en: "Conditional Trigger" },
      description: {
        zh: "可以判断是否需要弹出确认框。",
        en: "Make it pop up under specific conditions.",
      },
      code: `import { createSignal } from "solid-js";
import { Button, Flex, message, Popconfirm, Switch } from "@s-design/sui";

export function PopconfirmDynamicTriggerDemo() {
  const [open, setOpen] = createSignal(false);
  const [condition, setCondition] = createSignal(true);
  const confirm = () => {
    setOpen(false);
    message.success("Next step.");
  };
  const handleOpenChange = (newOpen: boolean) => {
    if (!newOpen) {
      setOpen(false);
      return;
    }
    if (condition()) {
      confirm();
    } else {
      setOpen(true);
    }
  };
  return (
    <Flex gap="middle" align="center">
      <Popconfirm
        title="Delete the task"
        description="Are you sure to delete this task?"
        open={open()}
        onOpenChange={handleOpenChange}
        onConfirm={confirm}
        onCancel={() => setOpen(false)}
      >
        <Button danger>Delete a task</Button>
      </Popconfirm>
      <span>Whether directly execute:</span>
      <Switch checked={condition()} onChange={setCondition} />
    </Flex>
  );
}`,
      render: () => {
        const [open, setOpen] = createSignal(false);
        const [condition, setCondition] = createSignal(true);
        const confirm = () => {
          setOpen(false);
          message.success(t("已直接执行", "Next step."));
        };
        const handleOpenChange = (newOpen: boolean) => {
          if (!newOpen) {
            setOpen(false);
            return;
          }
          if (condition()) confirm();
          else setOpen(true);
        };
        return (
          <Flex gap="middle" align="center" wrap="wrap">
            <Popconfirm
              title={t("删除任务", "Delete the task")}
              description={t("确认要删除这个任务吗？", "Are you sure to delete this task?")}
              open={open()}
              onOpenChange={handleOpenChange}
              onConfirm={confirm}
              onCancel={() => setOpen(false)}
            >
              <Button danger>{t("删除任务", "Delete a task")}</Button>
            </Popconfirm>
            <span style={{ "font-size": "13px" }}>
              {t("是否直接执行：", "Whether directly execute:")}
            </span>
            <Switch checked={condition()} onChange={setCondition} />
          </Flex>
        );
      },
    },
    {
      id: "promise",
      title: { zh: "基于 Promise 的异步关闭", en: "Asynchronously Close on Promise" },
      description: {
        zh: "onConfirm 返回 Promise 时，自动展示按钮 loading 并在 resolve 后关闭。",
        en: "When onConfirm returns a Promise, the OK button shows loading until resolved.",
      },
      code: `import { Button, Popconfirm } from "@s-design/sui";

export function PopconfirmPromiseDemo() {
  const confirm = () => new Promise<void>((resolve) => setTimeout(resolve, 1500));
  return (
    <Popconfirm title="Title" description="Open Popconfirm with Promise" onConfirm={confirm}>
      <Button type="primary">Open Popconfirm with Promise</Button>
    </Popconfirm>
  );
}`,
      render: () => (
        <Popconfirm
          title={t("异步确认", "Title")}
          description={t("点击确定后等待 1.5s 自动关闭", "Open Popconfirm with Promise")}
          onConfirm={() => new Promise<void>((resolve) => window.setTimeout(resolve, 1500))}
        >
          <Button type="primary">{t("Promise 异步关闭", "Open Popconfirm with Promise")}</Button>
        </Popconfirm>
      ),
    },
    {
      id: "style-class",
      title: { zh: "自定义语义结构的样式和类", en: "Custom Semantic Styles & Classes" },
      description: {
        zh: "通过 classes 与 styles 定制气泡各语义节点。",
        en: "Customize Popconfirm semantic DOM slots with classes and styles.",
      },
      code: `import { Button, Popconfirm } from "@s-design/sui";

export function PopconfirmStyleClassDemo() {
  return (
    <Popconfirm
      title="Semantic Popconfirm"
      description="Styled via classes and styles."
      classes={{ root: "demo-popconfirm-root", title: "demo-popconfirm-title" }}
      styles={{ title: { color: "var(--s-primary)" } }}
    >
      <Button>Styled Popconfirm</Button>
    </Popconfirm>
  );
}`,
      render: () => (
        <Popconfirm
          title={t("语义化气泡确认框", "Semantic Popconfirm")}
          description={t("通过 classes 与 styles 定制样式。", "Styled via classes and styles.")}
          classes={{ root: "demo-popconfirm-root", title: "demo-popconfirm-title" }}
          styles={{ title: { color: "var(--s-primary)" } }}
        >
          <Button>{t("语义化样式", "Styled Popconfirm")}</Button>
        </Popconfirm>
      ),
    },
    {
      id: "triggers-arrow",
      title: { zh: "触发方式与箭头配置", en: "Trigger & Arrow Options" },
      description: {
        zh: "支持 click / hover / focus / contextMenu 触发方式，并通过 arrow={false} 或 arrow={{ pointAtCenter: true }} 控制箭头。",
        en: "Switch trigger behavior between click, hover, focus, and contextMenu, and configure arrows with false or { pointAtCenter: true }.",
      },
      code: `import { createSignal } from "solid-js";
import { Button, Flex, message, Popconfirm, Segmented, Space, Typography } from "@s-design/sui";

export function TriggerArrowPopconfirmDemo() {
  const [arrowMode, setArrowMode] = createSignal("default");

  const arrowConfig = () => {
    if (arrowMode() === "hidden") return false;
    if (arrowMode() === "center") return { pointAtCenter: true };
    return true;
  };

  return (
    <Flex vertical gap="small" align="flex-start">
      <Segmented
        options={[
          { label: "Arrow On", value: "default" },
          { label: "Point At Center", value: "center" },
          { label: "Arrow Hidden", value: "hidden" },
        ]}
        value={arrowMode()}
        onChange={(v) => setArrowMode(String(v))}
      />
      <Space wrap>
        <Popconfirm
          trigger="hover"
          arrow={arrowConfig()}
          title="Triggered by hover"
          onConfirm={() => message.success("Hover confirmed")}
        >
          <Button>Hover Trigger</Button>
        </Popconfirm>
        <Popconfirm
          trigger="contextMenu"
          arrow={arrowConfig()}
          title="Triggered by right-click"
          onConfirm={() => message.success("Context menu confirmed")}
        >
          <Button>Right-Click Trigger</Button>
        </Popconfirm>
      </Space>
      <Typography.Text type="secondary">
        Try right-clicking the second button to open its confirmation bubble.
      </Typography.Text>
    </Flex>
  );
}`,
      render: () => {
        const [arrowMode, setArrowMode] = createSignal("default");
        const arrowConfig = () => {
          if (arrowMode() === "hidden") return false;
          if (arrowMode() === "center") return { pointAtCenter: true };
          return true;
        };

        return (
          <Flex vertical gap="small" align="flex-start">
            <Segmented
              options={[
                { label: t("默认箭头", "Arrow On"), value: "default" },
                { label: t("箭头指向中心", "Point At Center"), value: "center" },
                { label: t("隐藏箭头", "Arrow Hidden"), value: "hidden" },
              ]}
              value={arrowMode()}
              onChange={(v) => setArrowMode(String(v))}
            />
            <Space wrap>
              <Popconfirm
                trigger="hover"
                arrow={arrowConfig()}
                title={t("悬停触发确认框", "Triggered by hover")}
                onConfirm={() => {
                  message.success(t("悬停确认完成", "Hover confirmed"));
                }}
              >
                <Button>{t("悬停触发", "Hover Trigger")}</Button>
              </Popconfirm>
              <Popconfirm
                trigger="contextMenu"
                arrow={arrowConfig()}
                title={t("右键触发确认框", "Triggered by right-click")}
                onConfirm={() => {
                  message.success(t("右键确认完成", "Context menu confirmed"));
                }}
              >
                <Button>{t("右键触发", "Right-Click Trigger")}</Button>
              </Popconfirm>
            </Space>
            <Typography.Text type="secondary">
              {t(
                "可在第二个按钮上点击鼠标右键弹出确认气泡。",
                "Try right-clicking the second button to open its confirmation bubble."
              )}
            </Typography.Text>
          </Flex>
        );
      },
    },
  ],
  props: [
    {
      name: "title",
      description: { zh: "确认框标题，支持响应式函数形式", en: "Title content or getter function" },
      type: "JSX.Element | (() => JSX.Element)",
    },
    {
      name: "description",
      description: {
        zh: "确认框描述文案，支持响应式函数形式",
        en: "Description content or getter function",
      },
      type: "JSX.Element | (() => JSX.Element)",
    },
    {
      name: "icon",
      description: {
        zh: "自定义左侧图标；传 null 隐藏图标，默认显示警告圆点图标",
        en: "Custom icon element; null hides the icon",
      },
      type: "JSX.Element | null",
      default: "<ExclamationCircleFilled />",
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
        zh: "确认按钮类型（危险风格请使用 okButtonProps={{ danger: true }}）",
        en: "Button type of OK button (use okButtonProps={{ danger: true }} for danger style)",
      },
      type: "ButtonType",
      default: '"primary"',
    },
    {
      name: "okButtonProps",
      description: { zh: "透传给确认按钮的 ButtonProps", en: "Props forwarded to the OK Button" },
      type: "ButtonProps",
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
        en: "Props forwarded to the Cancel Button",
      },
      type: "ButtonProps",
    },
    {
      name: "showCancel",
      description: { zh: "是否显示取消按钮", en: "Whether to render the Cancel button" },
      type: "boolean",
      default: "true",
    },
    {
      name: "disabled",
      description: {
        zh: "禁用确认框弹出并强制将显示状态置为 false",
        en: "Disable opening and force visible state to false",
      },
      type: "boolean",
      default: "false",
    },
    {
      name: "onConfirm",
      description: {
        zh: "点击确认按钮时的回调；返回 Promise 时按钮自动进入 loading",
        en: "Confirm callback; returning a Promise automatically toggles loading on OK",
      },
      type: "(e?: MouseEvent) => void | Promise<unknown>",
    },
    {
      name: "onCancel",
      description: { zh: "点击取消按钮时的回调", en: "Cancel callback" },
      type: "(e?: MouseEvent) => void",
    },
    {
      name: "open",
      description: { zh: "受控显示状态", en: "Controlled visibility state" },
      type: "boolean",
    },
    {
      name: "defaultOpen",
      description: { zh: "非受控初始显示状态", en: "Initial uncontrolled visibility state" },
      type: "boolean",
      default: "false",
    },
    {
      name: "onOpenChange",
      description: { zh: "显示状态变化时的回调", en: "Callback invoked when visibility changes" },
      type: "(open: boolean) => void",
    },
    {
      name: "placement",
      description: { zh: "气泡弹出位置", en: "Popover placement relative to the trigger" },
      type: "PopupPlacement",
      default: '"top"',
    },
    {
      name: "trigger",
      description: { zh: "触发方式，支持单个或数组", en: "Trigger event(s)" },
      type: "PopupTrigger | PopupTrigger[]",
      default: '"click"',
    },
    {
      name: "arrow",
      description: {
        zh: "是否显示箭头，或配置指向触发元素中心",
        en: "Show arrow or pass { pointAtCenter: true }",
      },
      type: "boolean | { pointAtCenter?: boolean }",
      default: "true",
    },
    {
      name: "zIndex",
      description: { zh: "气泡层级", en: "Overlay z-index" },
      type: "number",
      default: "1060",
    },
    {
      name: "getPopupContainer",
      description: {
        zh: "指定浮层挂载的父容器",
        en: "Return container element for the popover overlay",
      },
      type: "(el: HTMLElement) => HTMLElement",
    },
    {
      name: "destroyOnHidden",
      description: { zh: "隐藏后是否销毁浮层内容节点", en: "Unmount overlay content when hidden" },
      type: "boolean",
    },
    {
      name: "class",
      description: {
        zh: "浮层根节点类名（映射至 root 插槽）",
        en: "Overlay root class name (mapped to root slot)",
      },
      type: "string",
    },
    {
      name: "style",
      description: {
        zh: "浮层根节点行内样式（映射至 root 插槽）",
        en: "Overlay root inline style (mapped to root slot)",
      },
      type: "JSX.CSSProperties | string",
    },
    {
      name: "classes",
      description: { zh: "语义化插槽类名映射", en: "Semantic slot class name map" },
      type: "SemanticClassNames<PopconfirmSlots>",
    },
    {
      name: "styles",
      description: { zh: "语义化插槽样式映射", en: "Semantic slot inline style map" },
      type: "SemanticStyles<PopconfirmSlots>",
    },
  ],
  extraTables: [
    {
      id: "popconfirm-popup-types",
      title: { zh: "PopupPlacement 与 PopupTrigger", en: "PopupPlacement & PopupTrigger" },
      props: [
        {
          name: "PopupPlacement",
          description: { zh: "全部支持的定位方位", en: "All supported placement values" },
          type: '"top" | "topLeft" | "topRight" | "topCenter" | "bottom" | "bottomLeft" | "bottomRight" | "bottomCenter" | "left" | "leftTop" | "leftBottom" | "right" | "rightTop" | "rightBottom"',
        },
        {
          name: "PopupTrigger",
          description: { zh: "全部支持的触发方式", en: "All supported trigger events" },
          type: '"hover" | "click" | "focus" | "contextMenu"',
        },
      ],
    },
  ],
  semanticSlots: [
    {
      slot: "root",
      description: {
        zh: "气泡外层浮层根节点（透传至 Popover.classes.root）",
        en: "Outer overlay root element (forwarded to Popover root)",
      },
    },
    {
      slot: "container",
      description: {
        zh: "气泡卡片背景容器（透传至 Popover.classes.container）",
        en: "Popover surface container element",
      },
    },
    {
      slot: "arrow",
      description: { zh: "指向触发元素的指示箭头", en: "Directional popover arrow" },
    },
    {
      slot: "content",
      description: {
        zh: "确认框内部消息与按钮包裹容器",
        en: "Inner wrapper around message and buttons",
      },
    },
    { slot: "icon", description: { zh: "左侧提示图标容器", en: "Leading message icon wrapper" } },
    { slot: "title", description: { zh: "确认框标题元素", en: "Confirmation title element" } },
  ],
  designTokens: [
    {
      name: "--s-warning",
      description: { zh: "默认警告确认图标颜色", en: "Default confirmation icon color" },
      type: "color",
      default: "#faad14",
    },
    {
      name: "--s-color-text",
      description: { zh: "标题与描述文字颜色", en: "Title and description text color" },
      type: "color",
      default: "rgba(0, 0, 0, 0.88)",
    },
    {
      name: "--s-font-size",
      description: { zh: "确认框正文与图标字号", en: "Message text and icon font size" },
      type: "length",
      default: "14px",
    },
    {
      name: "--s-line-height",
      description: { zh: "确认框文本行高", en: "Line height for message copy" },
      type: "number",
      default: "1.5714285714",
    },
    {
      name: "--s-z-popconfirm",
      description: { zh: "气泡确认框默认层级", en: "Default Popconfirm z-index token" },
      type: "number",
      default: "1060",
    },
    {
      name: "--s-color-bg-elevated",
      description: { zh: "底层 Popover 卡片背景色", en: "Underlying Popover surface color" },
      type: "color",
      default: "#ffffff",
    },
  ],
  faq: [
    {
      question: {
        zh: "如何将确认按钮设置为红色危险样式？",
        en: "How do I style the OK button as a red danger button?",
      },
      answer: {
        zh: '本库的 ButtonType 不包含 "danger"，因此 okType 仅接收 primary / default / dashed / text / link / secondary / ghost。如需危险样式按钮，请传入 okButtonProps={{ danger: true }}。',
        en: 'ButtonType does not include "danger". Pass okButtonProps={{ danger: true }} instead of okType="danger" to render a red danger OK button.',
      },
    },
    {
      question: {
        zh: "onConfirm 返回的 Promise 被 reject 后会发生什么？",
        en: "What happens when the Promise returned by onConfirm rejects?",
      },
      answer: {
        zh: "组件内部会捕获 rejection 并将确认按钮的 loading 状态恢复为 false，同时保持气泡处于打开状态，方便用户查看错误提示后重试。",
        en: "Popconfirm resets the OK button loading spinner back to false and keeps the confirmation bubble open so the user can see the error and retry.",
      },
    },
    {
      question: {
        zh: "为什么异步请求期间点击外部或取消按钮无法关闭气泡？",
        en: "Why can't users dismiss Popconfirm via Cancel or outside click while loading?",
      },
      answer: {
        zh: "为防止用户在异步提交尚未结束时意外关闭并丢失操作状态，Popconfirm 在 confirmLoading 为 true 时会拦截 handleOpenChange(false) 与 handleCancel。",
        en: "While confirmLoading is true, both handleOpenChange(false) and handleCancel return early to prevent accidental dismissal before the async request settles.",
      },
    },
  ],
};
