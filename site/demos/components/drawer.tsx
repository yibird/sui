import { createSignal } from "solid-js";
import {
  Alert,
  Button,
  ConfigProvider,
  Descriptions,
  Drawer,
  Flex,
  Input,
  message,
  Segmented,
  Space,
} from "@s-design/sui";
import type { DrawerPlacement } from "@s-design/sui";
import { t } from "../../state";
import type { ComponentDoc } from "../types";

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

export const drawerDoc: ComponentDoc = {
  name: "Drawer",
  slug: "drawer",
  category: "feedback",
  title: { zh: "抽屉", en: "Drawer" },
  description: {
    zh: "与 Antdv Next 一致的 Portal 抽屉组件，支持四个方向滑入滑出、关闭按钮位置、无遮罩与模糊配置、预设尺寸、骨架加载态、多层嵌套、容器内渲染与关闭销毁。",
    en: "Portal-mounted drawer matching Antdv Next with 4 slide placements, close placement, mask/blur config, preset sizes, loading skeleton, nesting, inline container rendering, and destroyOnHidden.",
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
      id: "basic-right",
      title: { zh: "基础抽屉与关闭图标位置", en: "Basic & Close Placement" },
      description: {
        zh: "默认关闭图标位于标题左侧 (start)，可通过 closable.placement 切换至右侧 (end)。",
        en: "Close icon sits before the title by default (start) or after it (end).",
      },
      code: `import { createSignal } from "solid-js";
import { Button, Drawer, message, Segmented, Space } from "@s-design/sui";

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
      id: "placement",
      title: { zh: "四个弹出方向", en: "Placements" },
      description: {
        zh: "支持 top / right / bottom / left 四个滑出方向。",
        en: "Slide in from top, right, bottom, or left edges.",
      },
      code: `import { createSignal } from "solid-js";
import { Button, Drawer, Flex, Segmented } from "@s-design/sui";
import type { DrawerPlacement } from "@s-design/sui";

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
        Slides smoothly from the edge matching Antdv Next.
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
                  "从屏幕边缘平滑滑入滑出，动画与行为对齐 Antdv Next。",
                  "Slides smoothly from the edge matching Antdv Next."
                )}
              </p>
            </Drawer>
          </Flex>
        );
      },
    },
    {
      id: "extra",
      title: { zh: "Extra、Footer 与遮罩配置", en: "Extra, Footer & Mask Options" },
      description: {
        zh: "展示头部扩展区、底部操作栏，以及 mask={false} 无遮罩或 mask={{ blur: false, closable: false }} 对象配置。",
        en: "Combine extra actions, footer buttons, maskless mode, or mask object options for blur and closable.",
      },
      code: `import { createSignal } from "solid-js";
import { Alert, Button, Drawer, message, Space } from "@s-design/sui";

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
              : "Standard semi-transparent modal backdrop"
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
                      : t("标准模态半透明遮罩抽屉", "Standard semi-transparent modal backdrop")
                }
              />
            </Drawer>
          </Space>
        );
      },
    },
    {
      id: "size",
      title: { zh: "预设宽度 (378px / 736px)", en: "Preset Sizes" },
      description: {
        zh: "Antd 5 标准 default (378px) 与 large (736px)。",
        en: "Exact Antd 5 default (378px) and large (736px) preset sizes.",
      },
      code: `import { createSignal } from "solid-js";
import { Button, Drawer, Space } from "@s-design/sui";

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
      id: "resizable",
      title: { zh: "可拖拽调整尺寸", en: "Resizable Drawer" },
      description: {
        zh: "设置 resizable 后可拖拽抽屉边缘实时调整宽度或高度。",
        en: "Enable resizable to drag the drawer edge and resize dynamically.",
      },
      code: `import { createSignal } from "solid-js";
import { Button, Drawer } from "@s-design/sui";

export function DrawerResizableDemo() {
  const [open, setOpen] = createSignal(false);
  return (
    <>
      <Button type="primary" onClick={() => setOpen(true)}>Open Resizable</Button>
      <Drawer
        title="Resizable Drawer"
        open={open()}
        resizable
        onClose={() => setOpen(false)}
      >
        Drag the left edge of this drawer to resize.
      </Drawer>
    </>
  );
}`,
      render: () => {
        const [open, setOpen] = createSignal(false);
        return (
          <>
            <Button type="primary" onClick={() => setOpen(true)}>
              {t("打开可调整尺寸抽屉", "Open Resizable")}
            </Button>
            <Drawer
              title={t("可拖拽调整尺寸抽屉", "Resizable Drawer")}
              open={open()}
              resizable
              onClose={() => setOpen(false)}
            >
              {t(
                "拖动抽屉左边缘即可实时调整宽度。",
                "Drag the left edge of this drawer to resize."
              )}
            </Drawer>
          </>
        );
      },
    },
    {
      id: "render-in-current",
      title: { zh: "渲染在当前 DOM", en: "Render in current dom" },
      description: {
        zh: "设置 getContainer={false} 将抽屉内联渲染在当前容器内。",
        en: "Render inside the current container via getContainer={false}.",
      },
      code: `import { createSignal } from "solid-js";
import { Button, Drawer } from "@s-design/sui";

export function DrawerRenderInCurrentDemo() {
  const [open, setOpen] = createSignal(false);
  return (
    <div style={{ position: "relative", height: "200px", overflow: "hidden", border: "1px solid var(--s-color-border)", padding: "24px", "border-radius": "8px" }}>
      <Button type="primary" onClick={() => setOpen(true)}>Open</Button>
      <Drawer
        title="Inline Drawer"
        placement="right"
        getContainer={false}
        open={open()}
        onClose={() => setOpen(false)}
      >
        Rendered inside current container.
      </Drawer>
    </div>
  );
}`,
      render: () => {
        const [open, setOpen] = createSignal(false);
        return (
          <div
            style={{
              position: "relative",
              height: "200px",
              overflow: "hidden",
              border: "1px solid var(--s-color-border)",
              padding: "24px",
              "border-radius": "8px",
            }}
          >
            <Button type="primary" onClick={() => setOpen(true)}>
              {t("打开内联抽屉", "Open")}
            </Button>
            <Drawer
              title={t("内联抽屉", "Inline Drawer")}
              placement="right"
              getContainer={false}
              open={open()}
              onClose={() => setOpen(false)}
            >
              {t("当前抽屉渲染在局部容器内。", "Rendered inside current container.")}
            </Drawer>
          </div>
        );
      },
    },
    {
      id: "form-in-drawer",
      title: { zh: "抽屉表单", en: "Submit form in drawer" },
      description: {
        zh: "在抽屉中使用表单创建新账号或编辑记录。",
        en: "Use a form inside Drawer to create or edit records.",
      },
      code: `import { createSignal } from "solid-js";
import { Button, Drawer, Flex, Input, Space } from "@s-design/sui";

export function DrawerFormDemo() {
  const [open, setOpen] = createSignal(false);
  return (
    <>
      <Button type="primary" onClick={() => setOpen(true)}>New Account</Button>
      <Drawer
        title="Create a new account"
        width={480}
        open={open()}
        onClose={() => setOpen(false)}
        extra={
          <Space>
            <Button onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="primary" onClick={() => setOpen(false)}>Submit</Button>
          </Space>
        }
      >
        <Flex vertical gap="middle">
          <Input placeholder="Please enter user name" />
          <Input placeholder="Please enter email" />
        </Flex>
      </Drawer>
    </>
  );
}`,
      render: () => {
        const [open, setOpen] = createSignal(false);
        return (
          <>
            <Button type="primary" onClick={() => setOpen(true)}>
              {t("新建账号", "New Account")}
            </Button>
            <Drawer
              title={t("创建新账号", "Create a new account")}
              width={480}
              open={open()}
              onClose={() => setOpen(false)}
              extra={
                <Space>
                  <Button onClick={() => setOpen(false)}>{t("取消", "Cancel")}</Button>
                  <Button
                    type="primary"
                    onClick={() => {
                      message.success(t("已提交", "Submitted"));
                      setOpen(false);
                    }}
                  >
                    {t("提交", "Submit")}
                  </Button>
                </Space>
              }
            >
              <Flex vertical gap="middle">
                <Input placeholder={t("请输入用户名", "Please enter user name")} />
                <Input placeholder={t("请输入邮箱地址", "Please enter email")} />
              </Flex>
            </Drawer>
          </>
        );
      },
    },
    {
      id: "user-profile",
      title: { zh: "信息预览抽屉", en: "Preview Drawer" },
      description: {
        zh: "在列表旁通过抽屉快速预览用户详细信息。",
        en: "Quickly preview user details alongside a list.",
      },
      code: `import { createSignal } from "solid-js";
import { Button, Descriptions, Drawer } from "@s-design/sui";

export function DrawerUserProfileDemo() {
  const [open, setOpen] = createSignal(false);
  return (
    <>
      <Button type="link" onClick={() => setOpen(true)}>View Profile</Button>
      <Drawer width={460} title="User Profile" open={open()} onClose={() => setOpen(false)}>
        <Descriptions column={1} items={[
          { key: "name", label: "Full Name", children: "Lily" },
          { key: "role", label: "Role", children: "Frontend Engineer" },
          { key: "city", label: "City", children: "Hangzhou" },
        ]} />
      </Drawer>
    </>
  );
}`,
      render: () => {
        const [open, setOpen] = createSignal(false);
        return (
          <>
            <Button type="link" onClick={() => setOpen(true)}>
              {t("查看详情", "View Profile")}
            </Button>
            <Drawer
              width={460}
              title={t("用户信息", "User Profile")}
              open={open()}
              onClose={() => setOpen(false)}
            >
              <Descriptions
                column={1}
                items={[
                  { key: "name", label: t("姓名", "Full Name"), children: "Lily" },
                  { key: "role", label: t("职位", "Role"), children: "Frontend Engineer" },
                  { key: "city", label: t("城市", "City"), children: "Hangzhou" },
                ]}
              />
            </Drawer>
          </>
        );
      },
    },
    {
      id: "mask",
      title: { zh: "遮罩效果", en: "Mask Configuration" },
      description: {
        zh: "通过 mask={{ blur: true }} 开启毛玻璃遮罩，或 mask={false} 关闭遮罩。",
        en: "Enable frosted backdrop blur with mask={{ blur: true }} or hide mask via mask={false}.",
      },
      code: `import { createSignal } from "solid-js";
import { Button, Drawer, Space } from "@s-design/sui";

export function DrawerMaskDemo() {
  const [mode, setMode] = createSignal<"none" | "blur" | "off">("none");
  return (
    <Space>
      <Button onClick={() => setMode("blur")}>Blur Mask</Button>
      <Button onClick={() => setMode("off")}>No Mask</Button>
      <Drawer
        title="Mask Demo"
        open={mode() !== "none"}
        mask={mode() === "off" ? false : { blur: true }}
        onClose={() => setMode("none")}
      >
        Mask mode: {mode()}
      </Drawer>
    </Space>
  );
}`,
      render: () => {
        const [mode, setMode] = createSignal<"none" | "blur" | "off">("none");
        return (
          <Space>
            <Button onClick={() => setMode("blur")}>{t("毛玻璃遮罩", "Blur Mask")}</Button>
            <Button onClick={() => setMode("off")}>{t("无遮罩", "No Mask")}</Button>
            <Drawer
              title={t("遮罩效果演示", "Mask Demo")}
              open={mode() !== "none"}
              mask={mode() === "off" ? false : { blur: true }}
              onClose={() => setMode("none")}
            >
              {t("当前模式：", "Mask mode: ")}
              {mode()}
            </Drawer>
          </Space>
        );
      },
    },
    {
      id: "closable-placement",
      title: { zh: "关闭按钮位置", en: "Closable Placement" },
      description: {
        zh: "通过 closable={{ placement: 'end' }} 将关闭按钮置于标题栏右侧。",
        en: "Place the close button on the trailing side via closable={{ placement: 'end' }}.",
      },
      code: `import { createSignal } from "solid-js";
import { Button, Drawer } from "@s-design/sui";

export function DrawerClosablePlacementDemo() {
  const [open, setOpen] = createSignal(false);
  return (
    <>
      <Button type="primary" onClick={() => setOpen(true)}>Close at End</Button>
      <Drawer
        title="Trailing Close Button"
        open={open()}
        closable={{ placement: "end" }}
        onClose={() => setOpen(false)}
      >
        Close icon is rendered at the end of header.
      </Drawer>
    </>
  );
}`,
      render: () => {
        const [open, setOpen] = createSignal(false);
        return (
          <>
            <Button type="primary" onClick={() => setOpen(true)}>
              {t("右侧关闭按钮", "Close at End")}
            </Button>
            <Drawer
              title={t("关闭按钮在右侧", "Trailing Close Button")}
              open={open()}
              closable={{ placement: "end" }}
              onClose={() => setOpen(false)}
            >
              {t("关闭图标渲染在标题栏右侧。", "Close icon is rendered at the end of header.")}
            </Drawer>
          </>
        );
      },
    },
    {
      id: "style-class",
      title: { zh: "自定义语义结构的样式和类", en: "Custom Semantic Styles & Classes" },
      description: {
        zh: "通过 classes 与 styles 定制抽屉各语义结构。",
        en: "Customize Drawer semantic DOM slots with classes and styles.",
      },
      code: `import { createSignal } from "solid-js";
import { Button, Drawer } from "@s-design/sui";

export function DrawerStyleClassDemo() {
  const [open, setOpen] = createSignal(false);
  return (
    <>
      <Button type="primary" onClick={() => setOpen(true)}>Styled Drawer</Button>
      <Drawer
        title="Semantic Drawer"
        open={open()}
        onClose={() => setOpen(false)}
        classes={{ header: "demo-drawer-header", body: "demo-drawer-body" }}
        styles={{ header: { background: "var(--s-color-fill-alter)" } }}
      >
        Customized via semantic classes & styles.
      </Drawer>
    </>
  );
}`,
      render: () => {
        const [open, setOpen] = createSignal(false);
        return (
          <>
            <Button type="primary" onClick={() => setOpen(true)}>
              {t("语义化样式抽屉", "Styled Drawer")}
            </Button>
            <Drawer
              title={t("语义化样式抽屉", "Semantic Drawer")}
              open={open()}
              onClose={() => setOpen(false)}
              classes={{ header: "demo-drawer-header", body: "demo-drawer-body" }}
              styles={{ header: { background: "var(--s-color-fill-alter)" } }}
            >
              {t(
                "通过语义化 classes 与 styles 定制。",
                "Customized via semantic classes & styles."
              )}
            </Drawer>
          </>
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
import { Button, Drawer } from "@s-design/sui";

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
      id: "multi-level-drawer",
      title: { zh: "多层嵌套与容器内渲染", en: "Nested & Inline Container" },
      description: {
        zh: "支持多层抽屉推叠（可通过 push 配置位移距离）及 getContainer={false} 局域渲染。",
        en: "Supports nested multi-level drawers with push offset and scoped getContainer={false}.",
      },
      code: `import { createSignal } from "solid-js";
import { Button, Drawer, Flex } from "@s-design/sui";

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
import { Button, Drawer, Space } from "@s-design/sui";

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
    {
      id: "config-provider",
      title: { zh: "配合 ConfigProvider 使用", en: "ConfigProvider Integration" },
      description: {
        zh: "通过 ConfigProvider 的 getPopupContainer 将抽屉挂载到指定容器内。",
        en: "Mount Drawer inside a scoped DOM container via ConfigProvider getPopupContainer.",
      },
      code: `import { createSignal } from "solid-js";
import { Button, ConfigProvider, Drawer } from "@s-design/sui";

export function DrawerConfigProviderDemo() {
  const [open, setOpen] = createSignal(false);
  let domRef: HTMLDivElement | undefined;

  return (
    <ConfigProvider getPopupContainer={() => domRef || document.body}>
      <div
        ref={domRef}
        style={{
          position: "relative",
          height: "200px",
          padding: "48px",
          overflow: "hidden",
          "text-align": "center",
          background: "var(--s-color-fill-alter)",
          border: "1px solid var(--s-color-border-secondary)",
          "border-radius": "var(--s-radius-lg)",
        }}
      >
        <Button type="primary" onClick={() => setOpen(true)}>
          Open
        </Button>
        <Drawer
          open={open()}
          title="ConfigProvider"
          placement="right"
          rootStyle={{ position: "absolute" }}
          onClose={() => setOpen(false)}
        >
          <p>Some contents...</p>
          <p>Some contents...</p>
          <p>Some contents...</p>
        </Drawer>
      </div>
    </ConfigProvider>
  );
}`,
      render: () => {
        const [open, setOpen] = createSignal(false);
        let domRef: HTMLDivElement | undefined;
        return (
          <ConfigProvider getPopupContainer={() => domRef || document.body}>
            <div
              ref={(el) => {
                domRef = el;
              }}
              style={{
                position: "relative",
                height: "200px",
                padding: "48px",
                overflow: "hidden",
                "text-align": "center",
                background: "var(--s-color-fill-alter)",
                border: "1px solid var(--s-color-border-secondary)",
                "border-radius": "var(--s-radius-lg)",
              }}
            >
              <Button type="primary" onClick={() => setOpen(true)}>
                {t("打开", "Open")}
              </Button>
              <Drawer
                open={open()}
                title="ConfigProvider"
                placement="right"
                rootStyle={{ position: "absolute" }}
                onClose={() => setOpen(false)}
              >
                <p>Some contents...</p>
                <p>Some contents...</p>
                <p>Some contents...</p>
              </Drawer>
            </div>
          </ConfigProvider>
        );
      },
    },
    {
      id: "no-mask",
      title: { zh: "无遮罩抽屉", en: "No Mask" },
      description: {
        zh: "通过 mask={false} 去掉遮罩层。",
        en: "Remove the backdrop mask by setting mask={false}.",
      },
      code: `import { createSignal } from "solid-js";
import { Button, Drawer } from "@s-design/sui";

export function DrawerNoMaskDemo() {
  const [open, setOpen] = createSignal(false);

  return (
    <>
      <Button type="primary" onClick={() => setOpen(true)}>
        Open
      </Button>
      <Drawer
        open={open()}
        title="Drawer without mask"
        placement="right"
        mask={false}
        onClose={() => setOpen(false)}
      >
        <p>Some contents...</p>
        <p>Some contents...</p>
        <p>Some contents...</p>
      </Drawer>
    </>
  );
}`,
      render: () => {
        const [open, setOpen] = createSignal(false);
        return (
          <>
            <Button type="primary" onClick={() => setOpen(true)}>
              {t("打开无遮罩抽屉", "Open")}
            </Button>
            <Drawer
              open={open()}
              title={t("无遮罩抽屉", "Drawer without mask")}
              placement="right"
              mask={false}
              onClose={() => setOpen(false)}
            >
              <p>Some contents...</p>
              <p>Some contents...</p>
              <p>Some contents...</p>
            </Drawer>
          </>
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
    { slot: "root", description: { zh: "抽屉根元素（Portal / 内联容器）", en: "Drawer root element (portal or inline)" } },
    { slot: "mask", description: { zh: "遮罩层", en: "Backdrop mask" } },
    {
      slot: "wrapper",
      description: { zh: "滑出定位包裹层", en: "Sliding wrapper element" },
    },
    { slot: "content", description: { zh: "滑出面板主体", en: "Drawer sheet panel" } },
    {
      slot: "section",
      description: {
        zh: "抽屉面板区块（content 语义别名）",
        en: "Drawer section panel (semantic alias for content)",
      },
    },
    { slot: "header", description: { zh: "头部容器", en: "Header bar" } },
    { slot: "title", description: { zh: "标题节点", en: "Title element" } },
    { slot: "extra", description: { zh: "头部扩展区", en: "Header extra slot" } },
    { slot: "body", description: { zh: "滚动内容区", en: "Scrollable body" } },
    { slot: "footer", description: { zh: "底部栏", en: "Footer container" } },
    {
      slot: "dragger",
      description: {
        zh: "resizable 拖拽调整尺寸手柄",
        en: "Resize dragger handle when resizable is enabled",
      },
    },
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
        zh: "Drawer 如何渲染与锁定页面滚动？",
        en: "How does Drawer mount and lock page scrolling?",
      },
      answer: {
        zh: "Drawer 默认通过 Portal 挂载到 document.body（可通过 getContainer 自定义或设为 false 原地渲染），打开带遮罩的抽屉时通过引用计数的 <style> 锁定 body 滚动并补偿滚动条宽度，避免直接修改 body.style.overflow。",
        en: "Drawer mounts into document.body via Portal by default (customizable via getContainer or false for inline). Masked portaled drawers lock scrolling via a ref-counted <style> tag with scrollbar width compensation instead of mutating body.style.overflow.",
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
};
