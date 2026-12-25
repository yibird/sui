import { createSignal } from "solid-js";
import { Button, Flex, message, Result, Segmented, Space, Typography } from "@sui";
import { CloseCircleFilled, SparklesIcon } from "_utils/icons";
import { t } from "../../state";
import type { ComponentDoc } from "../types";

export const resultDoc: ComponentDoc = {
  name: "Result",
  slug: "result",
  category: "feedback",
  importName: "Result",
  title: { zh: "结果", en: "Result" },
  description: {
    zh: "用于反馈一系列操作任务的处理结果，内置 4 种状态图标与 3 种异常插画。",
    en: "Feedback view summarizing the outcome of a user operation, with 4 status icons and 3 exception illustrations.",
  },
  whenToUse: {
    zh: [
      "当有重要操作（如提交订单、配置发布、权限申请）完成需要向用户明确反馈结果时。",
      "用于展示 403 无权限、404 页面不存在、500 服务异常等整页级状态提示时。",
      "需要在结果摘要下方补充错误详情清单或提供下一步引导按钮时。",
    ],
    en: [
      "When important actions such as checkout, deployment, or approval require clear completion feedback.",
      "When rendering page-level exception states for 403 Forbidden, 404 Not Found, or 500 Server Error.",
      "When pairing a status summary with detailed error reasons or follow-up action buttons.",
    ],
  },
  howToUse: {
    description: {
      zh: "通过 status 选择预设状态图标或异常插画，配合 title、subTitle、extra 与 children 组织结果页面。",
      en: "Pick a built-in status icon or exception illustration via status, and compose title, subTitle, extra, and children.",
    },
    code: `import { Button, Result } from "sui";

export function App() {
  return (
    <Result
      status="success"
      title="Successfully Purchased Cloud Server ECS!"
      subTitle="Order number: 2017182818828182881 Cloud server configuration takes 1-5 minutes."
      extra={[
        <Button type="primary">Go Console</Button>,
        <Button>Buy Again</Button>,
      ]}
    />
  );
}`,
  },
  demos: [
    {
      id: "success",
      title: { zh: "成功状态", en: "Success" },
      description: {
        zh: "展示操作顺利完成的结果提示，并在 extra 区域提供后续操作入口。",
        en: "Shows a completed action state with follow-up actions in the extra slot.",
      },
      code: `import { Button, message, Result } from "sui";

export function ResultSuccessDemo() {
  return (
    <Result
      status="success"
      title="Successfully Purchased Cloud Server ECS!"
      subTitle="Order number: 2017182818828182881. Cloud server provisioning takes 1-5 minutes, please wait."
      extra={[
        <Button type="primary" onClick={() => message.success("Opening console")}>
          Go Console
        </Button>,
        <Button onClick={() => message.info("Starting a new order")}>
          Buy Again
        </Button>,
      ]}
    />
  );
}`,
      render: () => (
        <Result
          status="success"
          title={t("云服务器 ECS 购买成功！", "Successfully Purchased Cloud Server ECS!")}
          subTitle={t(
            "订单号：2017182818828182881。服务器初始化需要 1–5 分钟，请稍候。",
            "Order number: 2017182818828182881. Cloud server provisioning takes 1-5 minutes, please wait."
          )}
          extra={[
            <Button
              type="primary"
              onClick={() => message.success(t("正在进入控制台", "Opening console"))}
            >
              {t("返回控制台", "Go Console")}
            </Button>,
            <Button onClick={() => message.info(t("已跳转到再次购买", "Starting a new order"))}>
              {t("再次购买", "Buy Again")}
            </Button>,
          ]}
        />
      ),
    },
    {
      id: "info",
      title: { zh: "信息状态", en: "Info" },
      description: {
        zh: "默认的 info 状态，适合展示中性确认或处理中说明。",
        en: "The default info status for neutral confirmations and operational updates.",
      },
      code: `import { Button, message, Result } from "sui";

export function ResultInfoDemo() {
  return (
    <Result
      status="info"
      title="Your operation has been executed"
      subTitle="Background sync is running and you will be notified once complete."
      extra={
        <Button type="primary" onClick={() => message.info("Opening console")}>
          Go Console
        </Button>
      }
    />
  );
}`,
      render: () => (
        <Result
          status="info"
          title={t("操作已提交执行", "Your operation has been executed")}
          subTitle={t(
            "后台同步任务正在处理中，完成后将自动发送通知。",
            "Background sync is running and you will be notified once complete."
          )}
          extra={
            <Button
              type="primary"
              onClick={() => message.info(t("正在前往控制台", "Opening console"))}
            >
              {t("进入控制台", "Go Console")}
            </Button>
          }
        />
      ),
    },
    {
      id: "warning",
      title: { zh: "警告状态", en: "Warning" },
      description: {
        zh: "提示当前流程存在需要注意的问题或前置条件尚未满足。",
        en: "Highlights an operational issue or unmet prerequisite requiring attention.",
      },
      code: `import { Button, message, Result } from "sui";

export function ResultWarningDemo() {
  return (
    <Result
      status="warning"
      title="There are some problems with your operation."
      subTitle="Please verify quota limits and DNS records before continuing."
      extra={
        <Button type="primary" onClick={() => message.warning("Navigating to settings")}>
          Go Console
        </Button>
      }
    />
  );
}`,
      render: () => (
        <Result
          status="warning"
          title={t("当前操作存在部分问题需要处理", "There are some problems with your operation.")}
          subTitle={t(
            "请检查资源配额限制及域名解析记录后再继续执行。",
            "Please verify quota limits and DNS records before continuing."
          )}
          extra={
            <Button
              type="primary"
              onClick={() => message.warning(t("正在打开配额设置", "Navigating to settings"))}
            >
              {t("前往检查", "Go Console")}
            </Button>
          }
        />
      ),
    },
    {
      id: "403",
      title: { zh: "403 无权限", en: "403 Forbidden" },
      description: {
        zh: "内置主题响应式的 403 SVG 插画，适用于无访问权限页面。",
        en: "Built-in theme-aware 403 SVG illustration for unauthorized access pages.",
      },
      code: `import { Button, message, Result } from "sui";

export function Result403Demo() {
  return (
    <Result
      status="403"
      title="403"
      subTitle="Sorry, you are not authorized to access this page."
      extra={
        <Button type="primary" onClick={() => message.info("Returning home")}>
          Back Home
        </Button>
      }
    />
  );
}`,
      render: () => (
        <Result
          status="403"
          title="403"
          subTitle={t(
            "抱歉，您暂无权限访问此页面。",
            "Sorry, you are not authorized to access this page."
          )}
          extra={
            <Button type="primary" onClick={() => message.info(t("返回首页", "Returning home"))}>
              {t("返回首页", "Back Home")}
            </Button>
          }
        />
      ),
    },
    {
      id: "404",
      title: { zh: "404 页面不存在", en: "404 Not Found" },
      description: {
        zh: "内置 404 SVG 插画，适用于路由缺失或资源已删除场景。",
        en: "Built-in 404 SVG illustration for missing routes or removed resources.",
      },
      code: `import { Button, message, Result } from "sui";

export function Result404Demo() {
  return (
    <Result
      status="404"
      title="404"
      subTitle="Sorry, the page you visited does not exist."
      extra={
        <Button type="primary" onClick={() => message.info("Returning home")}>
          Back Home
        </Button>
      }
    />
  );
}`,
      render: () => (
        <Result
          status="404"
          title="404"
          subTitle={t("抱歉，您访问的页面不存在。", "Sorry, the page you visited does not exist.")}
          extra={
            <Button type="primary" onClick={() => message.info(t("返回首页", "Returning home"))}>
              {t("返回首页", "Back Home")}
            </Button>
          }
        />
      ),
    },
    {
      id: "500",
      title: { zh: "500 服务器错误", en: "500 Server Error" },
      description: {
        zh: "内置 500 SVG 插画，适用于服务端异常或上游超时页面。",
        en: "Built-in 500 SVG illustration for server failures or upstream timeouts.",
      },
      code: `import { Button, message, Result } from "sui";

export function Result500Demo() {
  return (
    <Result
      status="500"
      title="500"
      subTitle="Sorry, something went wrong on the server."
      extra={
        <Button type="primary" onClick={() => message.info("Retrying request")}>
          Back Home
        </Button>
      }
    />
  );
}`,
      render: () => (
        <Result
          status="500"
          title="500"
          subTitle={t(
            "抱歉，服务器遇到异常，请稍后重试。",
            "Sorry, something went wrong on the server."
          )}
          extra={
            <Button
              type="primary"
              onClick={() => message.info(t("正在重新加载", "Retrying request"))}
            >
              {t("返回首页", "Back Home")}
            </Button>
          }
        />
      ),
    },
    {
      id: "error-detail-list",
      title: { zh: "错误详情列表", en: "Error Detail List" },
      description: {
        zh: '在 status="error" 下通过 children 展示具体错误原因与修复入口，渲染在浅灰底色内容区（.s-result-content）。',
        en: 'Combine status="error" with children to render structured error reasons inside the .s-result-content panel.',
      },
      code: `import { Button, Flex, message, Result, Typography } from "sui";
import { CloseCircleFilled } from "_utils/icons";

export function ResultErrorDetailDemo() {
  return (
    <Result
      status="error"
      title="Submission Failed"
      subTitle="Please check and modify the following information before resubmitting."
      extra={[
        <Button type="primary" onClick={() => message.info("Opening editor")}>
          Go Console
        </Button>,
        <Button onClick={() => message.info("Starting a new request")}>
          Buy Again
        </Button>,
      ]}
    >
      <Flex vertical gap="small">
        <Typography.Text strong style={{ "font-size": "16px" }}>
          The content you submitted has the following errors:
        </Typography.Text>
        <Flex align="center" gap="small">
          <CloseCircleFilled size={14} style={{ color: "var(--s-error)" }} />
          <span>Your account has been frozen.</span>
          <Button type="link" size="small" onClick={() => message.warning("Requesting unfreeze")}>
            Thaw immediately &gt;
          </Button>
        </Flex>
        <Flex align="center" gap="small">
          <CloseCircleFilled size={14} style={{ color: "var(--s-error)" }} />
          <span>Your account is not yet eligible to apply.</span>
          <Button type="link" size="small" onClick={() => message.info("Opening upgrade guide")}>
            Apply Unlock &gt;
          </Button>
        </Flex>
      </Flex>
    </Result>
  );
}`,
      render: () => (
        <Result
          status="error"
          title={t("提交失败", "Submission Failed")}
          subTitle={t(
            "请在重新提交前核对并修改以下信息。",
            "Please check and modify the following information before resubmitting."
          )}
          extra={[
            <Button
              type="primary"
              onClick={() => message.info(t("返回修改页面", "Opening editor"))}
            >
              {t("返回控制台", "Go Console")}
            </Button>,
            <Button onClick={() => message.info(t("重新发起申请", "Starting a new request"))}>
              {t("重新申请", "Buy Again")}
            </Button>,
          ]}
        >
          <Flex vertical gap="small">
            <Typography.Text strong style={{ "font-size": "16px" }}>
              {t(
                "您提交的内容包含以下错误：",
                "The content you submitted has the following errors:"
              )}
            </Typography.Text>
            <Flex align="center" gap="small" wrap="wrap">
              <CloseCircleFilled size={14} style={{ color: "var(--s-error)" }} />
              <span>{t("您的账户已被冻结。", "Your account has been frozen.")}</span>
              <Button
                type="link"
                size="small"
                onClick={() => message.warning(t("已提交解冻申请", "Requesting unfreeze"))}
              >
                {t("立即解冻 >", "Thaw immediately >")}
              </Button>
            </Flex>
            <Flex align="center" gap="small" wrap="wrap">
              <CloseCircleFilled size={14} style={{ color: "var(--s-error)" }} />
              <span>
                {t("您的账户暂不符合申请资格。", "Your account is not yet eligible to apply.")}
              </span>
              <Button
                type="link"
                size="small"
                onClick={() => message.info(t("正在打开升级说明", "Opening upgrade guide"))}
              >
                {t("申请解锁 >", "Apply Unlock >")}
              </Button>
            </Flex>
          </Flex>
        </Result>
      ),
    },
    {
      id: "custom-icon",
      title: { zh: "自定义图标与隐藏图标", en: "Custom Icon & Hidden Icon" },
      description: {
        zh: "通过 icon 属性传入自定义图标节点；显式传入 icon={null} 时完全隐藏图标区域。",
        en: "Replace the default status icon via icon, or pass icon={null} to omit the icon container completely.",
      },
      code: `import { createSignal } from "solid-js";
import { Button, Flex, message, Result, Segmented } from "sui";
import { SparklesIcon } from "_utils/icons";

export function ResultCustomIconDemo() {
  const [mode, setMode] = createSignal<"custom" | "default" | "hidden">("custom");

  return (
    <Flex vertical gap="middle">
      <Segmented
        options={[
          { label: "Custom Icon", value: "custom" },
          { label: "Default Icon", value: "default" },
          { label: "icon={null}", value: "hidden" },
        ]}
        value={mode()}
        onChange={(v) => setMode(v as "custom" | "default" | "hidden")}
      />
      <Result
        status="info"
        icon={
          mode() === "hidden"
            ? null
            : mode() === "custom"
              ? <SparklesIcon size={72} />
              : undefined
        }
        title="Great, we have done all the operations!"
        subTitle="Switch modes above to compare custom icon, default status icon, and icon={null}."
        extra={
          <Button type="primary" onClick={() => message.success("Proceeding to next step")}>
            Next
          </Button>
        }
      />
    </Flex>
  );
}`,
      render: () => {
        const [mode, setMode] = createSignal<"custom" | "default" | "hidden">("custom");
        return (
          <Flex vertical gap="middle">
            <div>
              <Segmented
                options={[
                  { label: t("自定义图标", "Custom Icon"), value: "custom" },
                  { label: t("默认图标", "Default Icon"), value: "default" },
                  { label: "icon={null}", value: "hidden" },
                ]}
                value={mode()}
                onChange={(v) => setMode(v as "custom" | "default" | "hidden")}
              />
            </div>
            <Result
              status="info"
              icon={
                mode() === "hidden" ? null : mode() === "custom" ? (
                  <SparklesIcon size={72} />
                ) : undefined
              }
              title={t("太棒了，所有配置步骤已完成！", "Great, we have done all the operations!")}
              subTitle={t(
                "切换上方选项对比自定义图标、默认图标以及 icon={null} 的效果。",
                "Switch modes above to compare custom icon, default status icon, and icon={null}."
              )}
              extra={
                <Button
                  type="primary"
                  onClick={() => message.success(t("进入下一步", "Proceeding to next step"))}
                >
                  {t("下一步", "Next")}
                </Button>
              }
            />
          </Flex>
        );
      },
    },
    {
      id: "semantic-slots",
      title: { zh: "语义化插槽样式", en: "Semantic Classes & Styles" },
      description: {
        zh: "通过 styles 精准控制 root、icon、title、subTitle、extra 与 body 六个插槽。",
        en: "Target root, icon, title, subTitle, extra, and body directly via styles and classes.",
      },
      code: `import { Button, message, Result, Space } from "sui";

export function ResultSemanticDemo() {
  return (
    <Result
      status="success"
      title="Release v2.4.0 Deployed"
      subTitle="All 12 edge regions passed health checks."
      extra={
        <Space>
          <Button type="primary" onClick={() => message.success("Viewing deployment")}>
            View Rollout
          </Button>
          <Button onClick={() => message.info("Opening release notes")}>
            Release Notes
          </Button>
        </Space>
      }
      styles={{
        root: {
          border: "1px dashed var(--s-success-border)",
          "border-radius": "var(--s-radius-lg)",
          background: "var(--s-success-bg)",
        },
        title: { "font-weight": 600 },
        subTitle: { color: "var(--s-color-text-secondary)" },
        body: { background: "var(--s-color-bg-container)" },
      }}
    >
      <div style={{ "text-align": "center", "font-size": "13px" }}>
        Build ID: rel-2026-1225-09a1 · Duration: 42s
      </div>
    </Result>
  );
}`,
      render: () => (
        <Result
          status="success"
          title={t("版本 v2.4.0 已发布", "Release v2.4.0 Deployed")}
          subTitle={t(
            "全部 12 个边缘节点已通过健康检查。",
            "All 12 edge regions passed health checks."
          )}
          extra={
            <Space>
              <Button
                type="primary"
                onClick={() => message.success(t("正在查看发布详情", "Viewing deployment"))}
              >
                {t("查看灰度", "View Rollout")}
              </Button>
              <Button onClick={() => message.info(t("已打开更新日志", "Opening release notes"))}>
                {t("更新日志", "Release Notes")}
              </Button>
            </Space>
          }
          styles={{
            root: {
              border: "1px dashed var(--s-success-border)",
              "border-radius": "var(--s-radius-lg)",
              background: "var(--s-success-bg)",
            },
            title: { "font-weight": 600 },
            subTitle: { color: "var(--s-color-text-secondary)" },
            body: { background: "var(--s-color-bg-container)" },
          }}
        >
          <div style={{ "text-align": "center", "font-size": "13px" }}>
            {t(
              "构建编号：rel-2026-1225-09a1 · 耗时：42s",
              "Build ID: rel-2026-1225-09a1 · Duration: 42s"
            )}
          </div>
        </Result>
      ),
    },
  ],
  props: [
    {
      name: "status",
      description: {
        zh: "结果状态，决定预设图标或异常插画以及图标配色",
        en: "Result status controlling default icon or exception illustration and color",
      },
      type: '"success" | "error" | "info" | "warning" | "403" | "404" | "500"',
      default: '"info"',
    },
    {
      name: "title",
      description: { zh: "结果主标题", en: "Main heading content" },
      type: "JSX.Element",
    },
    {
      name: "subTitle",
      description: { zh: "结果副标题说明文字", en: "Subtitle description below title" },
      type: "JSX.Element",
    },
    {
      name: "icon",
      description: {
        zh: "自定义图标元素；传入 null 时不渲染图标区域",
        en: "Custom icon node; pass null to hide the icon container",
      },
      type: "JSX.Element | null",
    },
    {
      name: "extra",
      description: {
        zh: "操作区，通常放置按钮或按钮数组",
        en: "Operating area typically containing buttons",
      },
      type: "JSX.Element",
    },
    {
      name: "children",
      description: {
        zh: "结果内容详情区，渲染在浅灰底色卡片（.s-result-content）内",
        en: "Detail content rendered inside the .s-result-content container",
      },
      type: "JSX.Element",
    },
    {
      name: "prefixCls",
      description: { zh: "自定义前缀类名", en: "Custom class prefix" },
      type: "string",
      default: '"s-result"',
    },
    {
      name: "class",
      description: { zh: "根节点自定义类名", en: "Root element class name" },
      type: "string",
    },
    {
      name: "style",
      description: { zh: "根节点自定义内联样式", en: "Root element inline style" },
      type: "JSX.CSSProperties | string",
    },
    {
      name: "classes",
      description: { zh: "语义化插槽类名映射", en: "Semantic slot class name map" },
      type: "SemanticClassNames<ResultSlots>",
    },
    {
      name: "styles",
      description: { zh: "语义化插槽内联样式映射", en: "Semantic slot inline style map" },
      type: "SemanticStyles<ResultSlots>",
    },
  ],
  extraTables: [
    {
      id: "result-status-types",
      title: { zh: "ResultStatusType 状态值", en: "ResultStatusType Values" },
      description: {
        zh: "分为图标类（ResultIconStatus）与异常插画类（ResultExceptionStatus）两组：",
        en: "Grouped into status icons (ResultIconStatus) and exception illustrations (ResultExceptionStatus):",
      },
      props: [
        {
          name: '"success"',
          description: {
            zh: "实心成功图标，使用 --s-success 配色",
            en: "Filled check circle icon colored with --s-success",
          },
          type: "ResultIconStatus",
        },
        {
          name: '"info"',
          description: {
            zh: "实心信息图标，使用 --s-primary 配色",
            en: "Filled info circle icon colored with --s-primary",
          },
          type: "ResultIconStatus",
        },
        {
          name: '"warning"',
          description: {
            zh: "实心警告图标，使用 --s-warning 配色",
            en: "Filled exclamation circle icon colored with --s-warning",
          },
          type: "ResultIconStatus",
        },
        {
          name: '"error"',
          description: {
            zh: "实心错误图标，使用 --s-error 配色",
            en: "Filled close circle icon colored with --s-error",
          },
          type: "ResultIconStatus",
        },
        {
          name: '"403"',
          description: {
            zh: "无权限访问内置 SVG 插画（自动添加 .s-result-image）",
            en: "Built-in forbidden SVG illustration (adds .s-result-image)",
          },
          type: "ResultExceptionStatus",
        },
        {
          name: '"404"',
          description: {
            zh: "页面不存在内置 SVG 插画（自动添加 .s-result-image）",
            en: "Built-in not-found SVG illustration (adds .s-result-image)",
          },
          type: "ResultExceptionStatus",
        },
        {
          name: '"500"',
          description: {
            zh: "服务端异常内置 SVG 插画（自动添加 .s-result-image）",
            en: "Built-in server-error SVG illustration (adds .s-result-image)",
          },
          type: "ResultExceptionStatus",
        },
      ],
    },
  ],
  semanticSlots: [
    {
      slot: "root",
      description: { zh: "最外层结果容器（.s-result）", en: "Outer container (.s-result)" },
    },
    {
      slot: "icon",
      description: {
        zh: "图标或异常插画包裹容器（.s-result-icon）",
        en: "Icon or illustration wrapper (.s-result-icon)",
      },
    },
    {
      slot: "title",
      description: {
        zh: "主标题文本区域（.s-result-title）",
        en: "Title container (.s-result-title)",
      },
    },
    {
      slot: "subTitle",
      description: {
        zh: "副标题文本区域（.s-result-subtitle）",
        en: "Subtitle container (.s-result-subtitle)",
      },
    },
    {
      slot: "extra",
      description: {
        zh: "底部操作按钮区域（.s-result-extra）",
        en: "Extra action area (.s-result-extra)",
      },
    },
    {
      slot: "body",
      description: {
        zh: "children 内容详情区域（.s-result-content）",
        en: "Children detail panel (.s-result-content)",
      },
    },
  ],
  designTokens: [
    {
      name: "--s-color-text",
      description: { zh: "主标题文字颜色", en: "Title text color" },
      type: "color",
      default: "rgba(0, 0, 0, 0.88)",
    },
    {
      name: "--s-color-text-tertiary",
      description: { zh: "副标题文字颜色", en: "Subtitle text color" },
      type: "color",
      default: "rgba(0, 0, 0, 0.45)",
    },
    {
      name: "--s-color-fill-alter",
      description: {
        zh: "children 内容详情区（.s-result-content）背景色",
        en: "Background fill for the .s-result-content panel",
      },
      type: "color",
      default: "rgba(0, 0, 0, 0.02)",
    },
    {
      name: "--s-radius-lg",
      description: { zh: "内容详情区圆角", en: "Border radius for detail content box" },
      type: "string",
      default: "calc(var(--s-radius) + 2px)",
    },
    {
      name: "--s-success",
      description: { zh: "success 状态图标颜色", en: "Icon color when status is success" },
      type: "color",
      default: "#52c41a",
    },
    {
      name: "--s-primary",
      description: {
        zh: "info 状态图标及异常插画主色",
        en: "Info icon color and primary stroke/fill inside exception illustrations",
      },
      type: "color",
      default: "#1677ff",
    },
    {
      name: "--s-warning",
      description: { zh: "warning 状态图标颜色", en: "Icon color when status is warning" },
      type: "color",
      default: "#faad14",
    },
    {
      name: "--s-error",
      description: {
        zh: "error 状态图标与 500 插画警示色",
        en: "Error icon color and alert accent in 500 illustration",
      },
      type: "color",
      default: "#ff4d4f",
    },
  ],
  faq: [
    {
      question: {
        zh: "icon={null} 和不传 icon 有什么区别？",
        en: "What is the difference between icon={null} and omitting icon?",
      },
      answer: {
        zh: "不传（undefined）时根据 status 渲染预设图标或 403/404/500 插画；传入 null 时通过 Show 条件彻底跳过图标 DOM 节点。",
        en: "Omitting icon (undefined) renders the status icon or exception SVG. Passing icon={null} completely omits the icon wrapper element.",
      },
    },
    {
      question: {
        zh: "如何同时自定义错误页面插画并保留状态样式？",
        en: "How can I replace the 403/404/500 illustration while keeping layout styling?",
      },
      answer: {
        zh: "传入 icon={<CustomGraphic />} 即可覆盖默认 SVG；组件仍会应用 .s-result-icon 与对应状态类。",
        en: "Pass a custom element to icon; Result keeps .s-result-icon and status classes while omitting the .s-result-image preset width constraint.",
      },
    },
    {
      question: {
        zh: "children 内容区和 extra 区域的位置顺序是什么？",
        en: "In what order are extra and children rendered?",
      },
      answer: {
        zh: "按从上到下依次为 icon → title → subTitle → extra → children（对应 semantic slot 为 body）。",
        en: "They render top-to-bottom as icon, title, subTitle, extra, and then children (the body semantic slot).",
      },
    },
  ],
};
