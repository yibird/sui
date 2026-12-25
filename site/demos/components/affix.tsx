import { createSignal } from "solid-js";
import { Affix, Badge, Button, Flex, message, Space, Tag } from "@sui";
import type { AffixRef } from "@sui";
import { t } from "../../state";
import type { ComponentDoc } from "../types";

export const affixDoc: ComponentDoc = {
  name: "Affix",
  slug: "affix",
  category: "other",
  importName: "Affix",
  title: { zh: "固钉", en: "Affix" },
  description: {
    zh: "将页面元素固定在可视区域顶部或底部，并在滚动到达阈值时切换为 fixed 定位。",
    en: "Pins elements to the top or bottom of a viewport or scrollable target container when scrolling passes a threshold.",
  },
  whenToUse: {
    zh: [
      "当页面内容较长，需要让导航栏、筛选条或核心操作按钮始终停留在可视范围内时。",
      "当局部滚动区域（如编辑器、设置面板、长表单）需要固定工具栏或保存按钮时。",
      "需要在元素进入或退出固定状态时通过 onChange 同步更新样式、徽标或状态栏时。",
    ],
    en: [
      "When long pages need navigation bars, filters, or primary actions to stay reachable during scrolling.",
      "When a scrollable panel such as an editor or form needs a pinned toolbar or submit bar.",
      "When UI indicators should react to pinned state transitions via the onChange callback.",
    ],
  },
  howToUse: {
    description: {
      zh: "包裹需要固定的元素并设置 offsetTop 或 offsetBottom；未指定二者时默认 offsetTop={0}，滚动容器默认为 window。",
      en: "Wrap the element to pin and set offsetTop or offsetBottom. Defaults to offsetTop={0} relative to window when neither is passed.",
    },
    code: `import { Affix, Button } from "sui";

export function App() {
  return (
    <Affix offsetTop={100}>
      <Button type="primary">Affix Top</Button>
    </Affix>
  );
}`,
  },
  demos: [
    {
      id: "offset-top",
      title: { zh: "顶部固定（offsetTop）", en: "Offset Top" },
      description: {
        zh: "滚动下方容器并调整 offsetTop，按钮到达指定顶部偏移后自动固定并添加 .s-affix 类名。",
        en: "Scroll inside the container and adjust offsetTop. The button fixes once it hits the top threshold.",
      },
      code: `import { createSignal } from "solid-js";
import { Affix, Button, Flex, Space } from "sui";

export function AffixOffsetTopDemo() {
  const [top, setTop] = createSignal(16);
  const [container, setContainer] = createSignal<HTMLDivElement | null>(null);

  return (
    <Flex vertical gap="small">
      <Space>
        <Button size="small" onClick={() => setTop((v) => v + 12)}>
          offsetTop +12 ({top()}px)
        </Button>
        <Button size="small" onClick={() => setTop(16)}>
          Reset
        </Button>
      </Space>
      <div
        ref={setContainer}
        style={{
          height: "200px",
          overflow: "auto",
          border: "1px solid var(--s-color-border-secondary)",
          "border-radius": "var(--s-radius-lg)",
          background: "var(--s-color-fill-quaternary)",
        }}
      >
        <div style={{ height: "520px", padding: "24px" }}>
          <div style={{ "margin-bottom": "16px", color: "var(--s-color-text-secondary)" }}>
            Scroll down inside this box to pin the button.
          </div>
          <Affix offsetTop={top()} target={() => container()}>
            <Button type="primary">Affix top ({top()}px)</Button>
          </Affix>
        </div>
      </div>
    </Flex>
  );
}`,
      render: () => {
        const [top, setTop] = createSignal(16);
        const [container, setContainer] = createSignal<HTMLDivElement | null>(null);
        return (
          <Flex vertical gap="small">
            <Space wrap>
              <Button size="small" onClick={() => setTop((v) => v + 12)}>
                {t(`增加偏移 +12 (${top()}px)`, `offsetTop +12 (${top()}px)`)}
              </Button>
              <Button size="small" onClick={() => setTop(16)}>
                {t("重置", "Reset")}
              </Button>
            </Space>
            <div
              ref={setContainer}
              style={{
                height: "200px",
                overflow: "auto",
                border: "1px solid var(--s-color-border-secondary)",
                "border-radius": "var(--s-radius-lg)",
                background: "var(--s-color-fill-quaternary)",
              }}
            >
              <div style={{ height: "520px", padding: "24px" }}>
                <div
                  style={{
                    "margin-bottom": "16px",
                    "font-size": "13px",
                    color: "var(--s-color-text-secondary)",
                  }}
                >
                  {t(
                    "向下滚动此容器以观察顶部固钉效果 ↓",
                    "Scroll down inside this box to pin the button ↓"
                  )}
                </div>
                <Affix offsetTop={top()} target={() => container()}>
                  <Button type="primary">
                    {t(`顶部固定 (${top()}px)`, `Affix top (${top()}px)`)}
                  </Button>
                </Affix>
                <div
                  style={{
                    "margin-top": "32px",
                    "font-size": "12px",
                    color: "var(--s-color-text-tertiary)",
                  }}
                >
                  {t("继续向下滚动保持按钮吸顶。", "Keep scrolling to see the button stay pinned.")}
                </div>
              </div>
            </div>
          </Flex>
        );
      },
    },
    {
      id: "offset-bottom",
      title: { zh: "底部固定（offsetBottom）", en: "Offset Bottom" },
      description: {
        zh: "设置 offsetBottom 后，当元素底边低于容器底部阈值时会固定在底部；继续向下滚动到元素原位时解除固定。",
        en: "Pin content to the bottom threshold via offsetBottom until scrolling brings its placeholder back into view.",
      },
      code: `import { createSignal } from "solid-js";
import { Affix, Button, Flex, Space } from "sui";

export function AffixOffsetBottomDemo() {
  const [bottom, setBottom] = createSignal(16);
  const [container, setContainer] = createSignal<HTMLDivElement | null>(null);

  return (
    <Flex vertical gap="small">
      <Space>
        <Button size="small" onClick={() => setBottom((v) => v + 12)}>
          offsetBottom +12 ({bottom()}px)
        </Button>
        <Button size="small" onClick={() => setBottom(16)}>
          Reset
        </Button>
      </Space>
      <div
        ref={setContainer}
        style={{
          height: "200px",
          overflow: "auto",
          border: "1px solid var(--s-color-border-secondary)",
          "border-radius": "var(--s-radius-lg)",
          background: "var(--s-color-fill-quaternary)",
        }}
      >
        <div style={{ height: "520px", padding: "24px", display: "flex", "flex-direction": "column", "justify-content": "space-between" }}>
          <div style={{ color: "var(--s-color-text-secondary)" }}>
            Scroll down to reach the bottom button placeholder.
          </div>
          <Affix offsetBottom={bottom()} target={() => container()}>
            <Button type="primary">Affix bottom ({bottom()}px)</Button>
          </Affix>
        </div>
      </div>
    </Flex>
  );
}`,
      render: () => {
        const [bottom, setBottom] = createSignal(16);
        const [container, setContainer] = createSignal<HTMLDivElement | null>(null);
        return (
          <Flex vertical gap="small">
            <Space wrap>
              <Button size="small" onClick={() => setBottom((v) => v + 12)}>
                {t(`增加底部偏移 +12 (${bottom()}px)`, `offsetBottom +12 (${bottom()}px)`)}
              </Button>
              <Button size="small" onClick={() => setBottom(16)}>
                {t("重置", "Reset")}
              </Button>
            </Space>
            <div
              ref={setContainer}
              style={{
                height: "200px",
                overflow: "auto",
                border: "1px solid var(--s-color-border-secondary)",
                "border-radius": "var(--s-radius-lg)",
                background: "var(--s-color-fill-quaternary)",
              }}
            >
              <div
                style={{
                  height: "520px",
                  padding: "24px",
                  display: "flex",
                  "flex-direction": "column",
                  "justify-content": "space-between",
                }}
              >
                <div
                  style={{
                    "font-size": "13px",
                    color: "var(--s-color-text-secondary)",
                  }}
                >
                  {t(
                    "初始状态下按钮吸附在容器底部，向下滚动到底部即可释放。",
                    "The button pins to the bottom edge until you scroll to the end."
                  )}
                </div>
                <Affix offsetBottom={bottom()} target={() => container()}>
                  <Button type="primary">
                    {t(`底部固定 (${bottom()}px)`, `Affix bottom (${bottom()}px)`)}
                  </Button>
                </Affix>
              </div>
            </div>
          </Flex>
        );
      },
    },
    {
      id: "on-change",
      title: { zh: "固定状态监听（onChange）", en: "onChange Status Callback" },
      description: {
        zh: "在固定状态切换时触发 onChange(affixed)，便于同步徽标、阴影或状态计数。",
        en: "Listen to onChange(affixed) to update status badges, borders, or counters when pinning toggles.",
      },
      code: `import { createSignal } from "solid-js";
import { Affix, Badge, Button, Flex, message, Space, Tag } from "sui";

export function AffixOnChangeDemo() {
  const [affixed, setAffixed] = createSignal(false);
  const [changes, setChanges] = createSignal(0);
  const [container, setContainer] = createSignal<HTMLDivElement | null>(null);

  return (
    <Flex vertical gap="small">
      <Space align="center">
        <Badge
          status={affixed() ? "processing" : "default"}
          text={affixed() ? "Affixed" : "Normal flow"}
        />
        <Tag color={affixed() ? "blue" : "default"}>Changes: {changes()}</Tag>
      </Space>
      <div
        ref={setContainer}
        style={{
          height: "190px",
          overflow: "auto",
          border: "1px solid var(--s-color-border-secondary)",
          "border-radius": "var(--s-radius-lg)",
          background: "var(--s-color-fill-quaternary)",
        }}
      >
        <div style={{ height: "480px", padding: "24px" }}>
          <div style={{ height: "48px", color: "var(--s-color-text-secondary)" }}>
            Scroll past this header to toggle affixed state.
          </div>
          <Affix
            offsetTop={12}
            target={() => container()}
            onChange={(next) => {
              setAffixed(next);
              setChanges((c) => c + 1);
              message.info(next ? "Pinned to top" : "Released");
            }}
          >
            <Button type={affixed() ? "primary" : "default"}>
              {affixed() ? "Pinned" : "Pin on scroll"}
            </Button>
          </Affix>
        </div>
      </div>
    </Flex>
  );
}`,
      render: () => {
        const [affixed, setAffixed] = createSignal(false);
        const [changes, setChanges] = createSignal(0);
        const [container, setContainer] = createSignal<HTMLDivElement | null>(null);
        return (
          <Flex vertical gap="small">
            <Space align="center" wrap>
              <Badge
                status={affixed() ? "processing" : "default"}
                text={
                  affixed()
                    ? t("已固定 (affixed: true)", "Affixed (true)")
                    : t("文档流 (affixed: false)", "Normal flow (false)")
                }
              />
              <Tag color={affixed() ? "blue" : "default"}>
                {t(`切换次数：${changes()}`, `Changes: ${changes()}`)}
              </Tag>
            </Space>
            <div
              ref={setContainer}
              style={{
                height: "190px",
                overflow: "auto",
                border: "1px solid var(--s-color-border-secondary)",
                "border-radius": "var(--s-radius-lg)",
                background: "var(--s-color-fill-quaternary)",
              }}
            >
              <div style={{ height: "480px", padding: "24px" }}>
                <div
                  style={{
                    height: "48px",
                    "font-size": "13px",
                    color: "var(--s-color-text-secondary)",
                  }}
                >
                  {t(
                    "滚动超过此标题区域以触发 onChange 状态切换 ↓",
                    "Scroll past this header to toggle affixed state ↓"
                  )}
                </div>
                <Affix
                  offsetTop={12}
                  target={() => container()}
                  onChange={(next) => {
                    setAffixed(next);
                    setChanges((c) => c + 1);
                    message.info(
                      next ? t("已进入固定状态", "Pinned to top") : t("已解除固定", "Released")
                    );
                  }}
                >
                  <Button type={affixed() ? "primary" : "default"}>
                    {affixed() ? t("当前已吸顶", "Pinned") : t("滚动固定我", "Pin on scroll")}
                  </Button>
                </Affix>
              </div>
            </div>
          </Flex>
        );
      },
    },
    {
      id: "target-container",
      title: { zh: "滚动容器与手动更新位置", en: "Custom Target & updatePosition" },
      description: {
        zh: "通过 target 指定局部滚动节点，并结合 ref 暴露的 updatePosition() 在外部布局变更后强制重算。",
        en: "Bind a custom scrollable element via target and invoke ref.updatePosition() after dynamic layout shifts.",
      },
      code: `import { createSignal } from "solid-js";
import { Affix, Button, Flex, message, Space } from "sui";
import type { AffixRef } from "sui";

export function AffixTargetDemo() {
  const [container, setContainer] = createSignal<HTMLDivElement | null>(null);
  const [spacer, setSpacer] = createSignal(56);
  let affixApi: AffixRef | undefined;

  return (
    <Flex vertical gap="small">
      <Space wrap>
        <Button size="small" onClick={() => setSpacer((h) => (h === 56 ? 120 : 56))}>
          Toggle Header Height ({spacer()}px)
        </Button>
        <Button
          size="small"
          onClick={() => {
            affixApi?.updatePosition();
            message.success("Position recalculated");
          }}
        >
          Call updatePosition()
        </Button>
      </Space>
      <div
        ref={setContainer}
        style={{
          height: "200px",
          overflow: "auto",
          border: "1px solid var(--s-color-border-secondary)",
          "border-radius": "var(--s-radius-lg)",
        }}
      >
        <div
          style={{
            height: "560px",
            padding: "16px",
            "background-image":
              "linear-gradient(180deg, var(--s-primary-bg) 0%, var(--s-color-bg-container) 60%)",
          }}
        >
          <div style={{ height: \`\${spacer()}px\`, transition: "height 0.2s" }}>
            Dynamic header ({spacer()}px)
          </div>
          <Affix
            offsetTop={8}
            target={() => container()}
            ref={(api) => {
              affixApi = api;
            }}
          >
            <Button type="primary">Fixed inside target</Button>
          </Affix>
        </div>
      </div>
    </Flex>
  );
}`,
      render: () => {
        const [container, setContainer] = createSignal<HTMLDivElement | null>(null);
        const [spacer, setSpacer] = createSignal(56);
        let affixApi: AffixRef | undefined;
        return (
          <Flex vertical gap="small">
            <Space wrap>
              <Button size="small" onClick={() => setSpacer((h) => (h === 56 ? 120 : 56))}>
                {t(`切换头部高度 (${spacer()}px)`, `Toggle Header Height (${spacer()}px)`)}
              </Button>
              <Button
                size="small"
                onClick={() => {
                  affixApi?.updatePosition();
                  message.success(t("已重新计算固钉位置", "Position recalculated"));
                }}
              >
                {t("调用 updatePosition()", "Call updatePosition()")}
              </Button>
            </Space>
            <div
              ref={setContainer}
              style={{
                height: "200px",
                overflow: "auto",
                border: "1px solid var(--s-color-border-secondary)",
                "border-radius": "var(--s-radius-lg)",
              }}
            >
              <div
                style={{
                  height: "560px",
                  padding: "16px",
                  "background-image":
                    "linear-gradient(180deg, var(--s-primary-bg) 0%, var(--s-color-bg-container) 60%)",
                }}
              >
                <div
                  style={{
                    height: `${spacer()}px`,
                    "font-size": "13px",
                    color: "var(--s-color-text-secondary)",
                    transition: "height 0.2s",
                  }}
                >
                  {t(`动态头部占位区 (${spacer()}px)`, `Dynamic header (${spacer()}px)`)}
                </div>
                <Affix
                  offsetTop={8}
                  target={() => container()}
                  ref={(api) => {
                    affixApi = api;
                  }}
                >
                  <Button type="primary">{t("容器内固钉", "Fixed inside target")}</Button>
                </Affix>
              </div>
            </div>
          </Flex>
        );
      },
    },
  ],
  props: [
    {
      name: "offsetTop",
      description: {
        zh: "距离目标容器顶部到达指定偏移量（px）后触发固定；与 offsetBottom 均未传时默认 0",
        en: "Pixels from target top to trigger pinning; defaults to 0 when offsetBottom is also omitted",
      },
      type: "number",
      default: "0",
    },
    {
      name: "offsetBottom",
      description: {
        zh: "距离目标容器底部到达指定偏移量（px）后触发固定（仅在未传 offsetTop 时生效）",
        en: "Pixels from target bottom to trigger pinning (used when offsetTop is undefined)",
      },
      type: "number",
    },
    {
      name: "target",
      description: {
        zh: "返回需要监听滚动事件的容器元素或 window",
        en: "Returns the scroll container element or window to observe",
      },
      type: "() => HTMLElement | Window | null",
      default: "() => window",
    },
    {
      name: "onChange",
      description: {
        zh: "固定状态改变时触发的回调函数",
        en: "Callback invoked when affixed state changes",
      },
      type: "(affixed: boolean) => void",
    },
    {
      name: "ref",
      description: {
        zh: "获取命令式句柄，包含 updatePosition() 方法",
        en: "Imperative ref callback receiving AffixRef",
      },
      type: "(api: AffixRef) => void",
    },
    {
      name: "prefixCls",
      description: { zh: "自定义固定态前缀类名", en: "Custom class prefix applied when affixed" },
      type: "string",
      default: '"s-affix"',
    },
    {
      name: "class",
      description: {
        zh: "外层占位容器自定义类名",
        en: "Class name applied to the outer placeholder wrapper",
      },
      type: "string",
    },
    {
      name: "style",
      description: {
        zh: "外层占位容器自定义样式（会与占位宽高合并）",
        en: "Inline style merged onto the outer placeholder wrapper",
      },
      type: "JSX.CSSProperties | string",
    },
    {
      name: "children",
      description: { zh: "需要固定的子元素内容", en: "Content to affix" },
      type: "JSX.Element",
    },
  ],
  extraTables: [
    {
      id: "affix-ref",
      title: { zh: "AffixRef 实例方法", en: "AffixRef Methods" },
      description: {
        zh: "通过 ref={(api) => { affixRef = api; }} 获取的对象包含以下方法：",
        en: "Object passed to the ref callback:",
      },
      props: [
        {
          name: "updatePosition",
          description: {
            zh: "立即重新测量占位框与目标容器并更新固定状态与位置",
            en: "Recomputes placeholder and target geometry and updates affixed state/style immediately",
          },
          type: "() => void",
        },
      ],
    },
  ],
  semanticSlots: [
    {
      slot: "root",
      description: {
        zh: "外层占位容器（通过 class / style 定制；固定态内层节点会自动添加 .s-affix）",
        en: "Outer placeholder element styled via class/style (the inner fixed node receives .s-affix when pinned)",
      },
    },
  ],
  designTokens: [
    {
      name: "--s-z-sticky",
      description: {
        zh: "固钉元素处于固定态（.s-affix）时的 z-index 层级",
        en: "z-index applied when .s-affix is active",
      },
      type: "number",
      default: "1020",
    },
  ],
  faq: [
    {
      question: {
        zh: "同时传入 offsetTop 与 offsetBottom 时哪个生效？",
        en: "Which offset takes precedence if both offsetTop and offsetBottom are passed?",
      },
      answer: {
        zh: "源码优先判断 offsetTop !== undefined，因此同时传入时以 offsetTop 为准。",
        en: "The implementation checks offsetTop !== undefined first, so offsetTop takes precedence.",
      },
    },
    {
      question: {
        zh: "为什么在祖先元素带 transform 或 overflow 时固定位置可能超出预期？",
        en: "Why can fixed positioning behave unexpectedly inside transformed or overflowed containers?",
      },
      answer: {
        zh: "Affix 使用 position: fixed 结合 getBoundingClientRect() 计算视口坐标；祖先存在 transform/filter/perspective 会改变 fixed 的包含块，同时 overflow: auto 不会裁剪视口 fixed 元素。",
        en: "Affix computes viewport coordinates with getBoundingClientRect() and applies position: fixed. Transformed ancestors redefine the containing block, and overflow: auto does not clip fixed children.",
      },
    },
    {
      question: {
        zh: "Affix 是否支持 classes / styles 语义化属性？",
        en: "Does Affix currently consume classes / styles props?",
      },
      answer: {
        zh: "当前组件源码仅接受 class、style 与 prefixCls（未读取 classes/styles）。请直接通过 class / style 定制外层占位容器，或通过 .s-affix 定制固定态样式。",
        en: "Currently Affix reads class, style, and prefixCls only (not classes/styles). Style the placeholder wrapper via class/style or target .s-affix for pinned styles.",
      },
    },
  ],
};
