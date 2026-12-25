import { createSignal } from "solid-js";
import { Alert, Button, Card, Drawer, Flex, message, Segmented, Space, Spin, Watermark } from "@sui";
import type { DrawerPlacement } from "@sui";
import { t } from "../state";
import type { ComponentDoc } from "./types";

export const feedbackDocs: ComponentDoc[] = [
  {
    name: "Alert",
    slug: "alert",
    category: "feedback",
    title: { zh: "警告提示", en: "Alert" },
    description: {
      zh: "静态呈现的警告提示横幅，支持图标、描述、操作按钮以及平滑收起关闭动画。",
      en: "Inline alert banner with icons, descriptions, actions, and smooth collapse exit animation.",
    },
    demos: [
      {
        id: "types",
        title: { zh: "四类语义与可关闭", en: "Types & Closable" },
        description: { zh: "支持 info / success / warning / error 四种状态。", en: "Supports info, success, warning, and error states." },
        code: `<Alert type="success" showIcon title="Changes saved" description="..." closable />`,
        render: () => (
          <Flex vertical gap="small">
            <Alert type="info" showIcon title={t("系统已更新至 SolidJS 2.0", "Powered by SolidJS 2.0")} />
            <Alert
              type="success"
              showIcon
              title={t("主题配置已应用", "Theme tokens applied")}
              description={t("所有组件颜色与圆角均已通过 CSS 变量同步更新。", "All surfaces updated reactively through CSS variables.")}
              closable
            />
            <Alert
              type="warning"
              showIcon
              title={t("注意：当前为开发预览环境", "Preview environment notice")}
              action={<Button size="small" type="default">{t("了解详情", "Details")}</Button>}
            />
            <Alert type="error" showIcon title={t("请求超时，请检查网络连接", "Request timed out")} closable />
          </Flex>
        ),
      },
    ],
    props: [
      { name: "type", description: { zh: "提示类型", en: "Alert variant" }, type: "'info' | 'success' | 'warning' | 'error'", default: "'info'" },
      { name: "title / message", description: { zh: "标题内容", en: "Alert heading" }, type: "JSX.Element" },
      { name: "description", description: { zh: "辅助描述", en: "Description body" }, type: "JSX.Element" },
      { name: "showIcon", description: { zh: "显示状态图标", en: "Show status icon" }, type: "boolean", default: "false" },
      { name: "closable", description: { zh: "可关闭", en: "Dismissible" }, type: "boolean | object", default: "false" },
      { name: "action", description: { zh: "右侧操作节点", en: "Action node" }, type: "JSX.Element" },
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
  },
  {
    name: "Drawer",
    slug: "drawer",
    category: "feedback",
    title: { zh: "抽屉", en: "Drawer" },
    description: {
      zh: "基于原生 <dialog> Top Layer 实现的现代化抽屉，内置背景惰性、焦点恢复、Escape 关闭及 @starting-style 入场/离场过渡。",
      en: "Modern top-layer <dialog> drawer with native inert backdrop, focus restoration, Escape dismissal, and @starting-style transitions.",
    },
    demos: [
      {
        id: "placements",
        title: { zh: "四个方向与页脚", en: "Placements & Footer" },
        description: { zh: "支持 top / right / bottom / left 四个滑出方向。", en: "Choose any edge placement and open the native dialog drawer." },
        code: `<Drawer
  open={open()}
  placement="right"
  title="Preferences"
  onClose={() => setOpen(false)}
  footer={<Button type="primary" onClick={() => setOpen(false)}>Save</Button>}
>
  ...
</Drawer>`,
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
                title={t("工作区偏好设置", "Workspace Preferences")}
                extra={<Button size="small" type="text">{t("重置", "Reset")}</Button>}
                onClose={() => setOpen(false)}
                footer={
                  <>
                    <Button onClick={() => setOpen(false)}>{t("取消", "Cancel")}</Button>
                    <Button
                      type="primary"
                      onClick={() => {
                        setOpen(false);
                        message.success(t("设置已保存", "Preferences saved"));
                      }}
                    >
                      {t("保存", "Save")}
                    </Button>
                  </>
                }
              >
                <p style={{ margin: "0 0 12px" }}>
                  {t(
                    "此抽屉基于原生 <dialog> 的 showModal() 渲染于浏览器 Top Layer，无需依赖 z-index 堆叠上下文。",
                    "Rendered via native <dialog>.showModal() in the browser Top Layer with zero z-index hacks."
                  )}
                </p>
                <Alert
                  type="info"
                  showIcon
                  title={t("支持 Escape 快捷键与点击遮罩关闭", "Press Escape or click the backdrop to close")}
                />
              </Drawer>
            </Flex>
          );
        },
      },
    ],
    props: [
      { name: "open", description: { zh: "是否显示", en: "Open state" }, type: "boolean", default: "false" },
      { name: "placement", description: { zh: "弹出方向", en: "Edge placement" }, type: "'top' | 'right' | 'bottom' | 'left'", default: "'right'" },
      { name: "title / extra / footer", description: { zh: "标题、右上角与底部操作区", en: "Header title, extra, and footer" }, type: "JSX.Element" },
      { name: "size / width / height", description: { zh: "尺寸预设或自定义宽高", en: "Preset or dimension" }, type: "'default' | 'large' / number | string", default: "378" },
      { name: "mask / maskClosable", description: { zh: "是否显示遮罩/点击遮罩关闭", en: "Show mask / click outside to close" }, type: "boolean", default: "true" },
      { name: "keyboard", description: { zh: "支持 Esc 关闭", en: "Close on Escape" }, type: "boolean", default: "true" },
      { name: "destroyOnHidden", description: { zh: "关闭后销毁内容节点", en: "Unmount children when closed" }, type: "boolean", default: "false" },
    ],
    semanticSlots: [
      { slot: "root", description: { zh: "dialog / 容器根元素", en: "Dialog or portal root" } },
      { slot: "mask", description: { zh: "遮罩层（非原生模式）", en: "Backdrop mask" } },
      { slot: "content", description: { zh: "滑出面板主体", en: "Drawer sheet panel" } },
      { slot: "header", description: { zh: "头部容器", en: "Header bar" } },
      { slot: "title", description: { zh: "标题节点", en: "Title element" } },
      { slot: "extra", description: { zh: "头部扩展区", en: "Header extra slot" } },
      { slot: "body", description: { zh: "滚动内容区", en: "Scrollable body" } },
      { slot: "footer", description: { zh: "底部栏", en: "Footer container" } },
      { slot: "close", description: { zh: "关闭按钮", en: "Close button" } },
    ],
  },
  {
    name: "Message",
    slug: "message",
    category: "feedback",
    title: { zh: "全局提示", en: "Message" },
    description: {
      zh: "顶部轻量全局提示，基于 popover='manual' Top Layer 与无障碍播报，支持静态调用和 useMessage Hook。",
      en: "Top-layer toast notifications using popover='manual' and accessible announcements via static API or useMessage hook.",
    },
    demos: [
      {
        id: "types",
        title: { zh: "五种提示与 key 原位更新", en: "Types & Key Updating" },
        description: { zh: "鼠标悬停或焦点位于提示上时自动暂停倒计时。", en: "Hover or focus pauses auto-dismiss timers." },
        code: `message.success("Saved changes");
message.loading({ key: "save", content: "Saving..." });
setTimeout(() => message.success({ key: "save", content: "Done!" }), 1000);`,
        render: () => (
          <Space wrap size="small">
            <Button onClick={() => message.info(t("这是一条普通提示", "Here is an info message"))}>Info</Button>
            <Button type="primary" onClick={() => message.success(t("操作成功完成", "Changes saved successfully"))}>Success</Button>
            <Button onClick={() => message.warning(t("请注意检查输入内容", "Please review your changes"))}>Warning</Button>
            <Button danger onClick={() => message.error(t("保存失败，请重试", "Failed to save changes"))}>Error</Button>
            <Button
              onClick={() => {
                message.loading({ key: "demo-sync", content: t("正在同步配置...", "Syncing...") });
                setTimeout(() => {
                  message.success({ key: "demo-sync", content: t("同步完成！", "Synced!"), duration: 2.5 });
                }, 1000);
              }}
            >
              {t("更新式 Loading", "Updating Loading")}
            </Button>
          </Space>
        ),
      },
    ],
    props: [
      { name: "content", description: { zh: "提示内容", en: "Message content" }, type: "JSX.Element" },
      { name: "type", description: { zh: "提示类型", en: "Toast variant" }, type: "'info' | 'success' | 'warning' | 'error' | 'loading'" },
      { name: "duration", description: { zh: "自动关闭秒数（0 不自动关闭）", en: "Auto close delay in seconds" }, type: "number", default: "3" },
      { name: "key", description: { zh: "唯一标识，用于更新", en: "Unique key for updating" }, type: "string | number" },
      { name: "closable", description: { zh: "显示手动关闭按钮", en: "Show close button" }, type: "boolean", default: "false" },
    ],
    semanticSlots: [
      { slot: "root", description: { zh: "单条消息外壳", en: "Toast root element" } },
      { slot: "content", description: { zh: "内部 flex 容器", en: "Inner content wrapper" } },
      { slot: "icon", description: { zh: "状态图标", en: "Icon slot" } },
      { slot: "text", description: { zh: "文案容器", en: "Text wrapper" } },
    ],
  },
  {
    name: "Spin",
    slug: "spin",
    category: "feedback",
    title: { zh: "加载中", en: "Spin" },
    description: {
      zh: "用于页面或局部区域的加载状态展示，支持尺寸、百分比圆环、容器遮罩及全屏模式。",
      en: "Loading spinner supporting sizes, percent ring mode, container overlay, and fullscreen portal.",
    },
    demos: [
      {
        id: "basic",
        title: { zh: "尺寸、进度与局部遮罩", en: "Sizes, Percent & Overlay" },
        description: { zh: "包裹内容即可自动形成加载遮罩。", en: "Wrap content to render an overlay spinner." },
        code: `<Spin size="small" />
<Spin percent={72} />
<Spin spinning={loading()} tip="Loading..."><Card>...</Card></Spin>`,
        render: () => {
          const [spinning, setSpinning] = createSignal(true);
          return (
            <Flex vertical gap="large">
              <Space size="large" align="center">
                <Spin size="small" />
                <Spin />
                <Spin size="large" />
                <Spin percent={72} />
                <Spin percent="auto" />
              </Space>
              <Spin spinning={spinning()} tip={t("正在加载数据...", "Loading data...")}>
                <Card size="small" title={t("受保护的数据区域", "Async Content Area")}>
                  {t("切换下方开关体验局部加载遮罩过渡效果。", "Toggle the button below to test the overlay transition.")}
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
    ],
    props: [
      { name: "spinning", description: { zh: "是否加载中", en: "Active loading state" }, type: "boolean", default: "true" },
      { name: "size", description: { zh: "尺寸", en: "Size" }, type: "'small' | 'default' | 'large'", default: "'default'" },
      { name: "tip", description: { zh: "提示文案", en: "Loading label" }, type: "JSX.Element" },
      { name: "delay", description: { zh: "延迟显示毫秒数", en: "Delay in ms" }, type: "number", default: "0" },
      { name: "percent", description: { zh: "百分比进度环", en: "Progress percentage" }, type: "number | 'auto'" },
      { name: "fullscreen", description: { zh: "全屏遮罩模式", en: "Fullscreen portal overlay" }, type: "boolean", default: "false" },
    ],
    semanticSlots: [
      { slot: "root", description: { zh: "Spin 主体容器", en: "Spinner root" } },
      { slot: "wrapper", description: { zh: "嵌套模式外层", en: "Nested loading wrapper" } },
      { slot: "indicator", description: { zh: "指示器容器", en: "Indicator wrapper" } },
      { slot: "dot", description: { zh: "旋转 SVG 节点", en: "Spinner SVG element" } },
      { slot: "tip", description: { zh: "提示文案", en: "Tip text node" } },
      { slot: "container", description: { zh: "被包裹内容区", en: "Wrapped content container" } },
    ],
  },
  {
    name: "Watermark",
    slug: "watermark",
    category: "feedback",
    title: { zh: "水印", en: "Watermark" },
    description: {
      zh: "基于 HiDPI Canvas 动态绘制水印，自适应明暗主题色并内置 MutationObserver 防篡改保护。",
      en: "HiDPI canvas watermark with automatic light/dark ink adaptation and MutationObserver tamper guard.",
    },
    demos: [
      {
        id: "basic",
        title: { zh: "多行文本水印", en: "Multi-line Text Watermark" },
        description: { zh: "尝试切换明暗主题观察水印自动反色适配。", en: "Toggle dark mode to see watermark ink auto-adapt." },
        code: `<Watermark content={['sui Design', 'Internal Draft']}>
  <div style={{ height: '200px' }} />
</Watermark>`,
        render: () => (
          <Watermark content={["sui Design", "Confidential"]}>
            <div
              style={{
                height: "190px",
                padding: "24px",
                border: "1px solid var(--sui-border)",
                "border-radius": "var(--sui-radius-md)",
                display: "flex",
                "flex-direction": "column",
                "justify-content": "center",
              }}
            >
              <h4 style={{ margin: "0 0 6px", "font-size": "15px" }}>
                {t("受保护的文档视图", "Protected Document Preview")}
              </h4>
              <p style={{ margin: 0, color: "var(--sui-fg-muted)", "font-size": "13px" }}>
                {t(
                  "即使尝试通过 DevTools 删除水印节点，MutationObserver 也会立即重新绘制。",
                  "Removing the watermark layer triggers an immediate MutationObserver redraw."
                )}
              </p>
            </div>
          </Watermark>
        ),
      },
    ],
    props: [
      { name: "content", description: { zh: "水印文字内容", en: "Watermark text or lines" }, type: "string | string[]" },
      { name: "image", description: { zh: "水印图片地址", en: "Watermark image URL" }, type: "string" },
      { name: "width / height", description: { zh: "单个水印宽高", en: "Tile mark width / height" }, type: "number" },
      { name: "rotate", description: { zh: "旋转角度", en: "Rotation in degrees" }, type: "number", default: "-22" },
      { name: "gap", description: { zh: "水印间距 [x, y]", en: "Gap tuple [x, y]" }, type: "[number, number]", default: "[96, 84]" },
      { name: "font", description: { zh: "字体配置", en: "Font style options" }, type: "WatermarkFont" },
    ],
    semanticSlots: [
      { slot: "root", description: { zh: "外层容器", en: "Outer container" } },
      { slot: "layer", description: { zh: "水印覆盖层", en: "Watermark overlay layer" } },
    ],
  },
];
