import { createSignal } from "solid-js";
import { Affix, Badge, Button, Flex, message, Space, Tag } from "@s-design/sui";
import type { AffixRef } from "@s-design/sui";
import { t } from "../../state";
import type { ComponentDoc } from "../types";

export const affixDoc: ComponentDoc = {
  name: "Affix",
  slug: "affix",
  category: "other",
  importName: "Affix",
  title: { zh: "固钉", en: "Affix" },
  description: {
    zh: "将页面元素钉在可视范围。",
    en: "Make an element stick to viewport.",
  },
  whenToUse: {
    zh: [
      "当内容区域比较长，需要滚动页面时，这部分内容对应的操作或者导航需要在滚动范围内始终展现。常用于侧边菜单和按钮组合。",
      "页面可视范围过小时，慎用此功能以免出现遮挡页面内容的情况。",
      "当内容较长，希望某个元素始终在可视区域内时，可以使用 Affix 固钉组件。",
    ],
    en: [
      "When long pages need navigation bars, filters, or primary actions to stay reachable during scrolling.",
      "Avoid affixing large blocks on short viewports so content is not obscured.",
      "When a scrollable container needs a pinned toolbar or action button.",
    ],
  },
  howToUse: {
    description: {
      zh: "包裹需要固定的元素并设置 offsetTop 或 offsetBottom；未指定二者时默认 offsetTop={0}，滚动容器默认为 window。",
      en: "Wrap the element to pin and set offsetTop or offsetBottom. Defaults to offsetTop={0} relative to window when neither is passed.",
    },
    code: `import { Affix, Button } from "@s-design/sui";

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
      id: "basic",
      title: { zh: "基本", en: "Basic" },
      description: {
        zh: "最简单的用法：支持顶部固定与底部固定。",
        en: "The simplest usage with offsetTop and offsetBottom.",
      },
      code: `import { createSignal } from "solid-js";
import { Affix, Button, Flex } from "@s-design/sui";

export function Demo() {
  const [top, setTop] = createSignal(10);
  const [bottom, setBottom] = createSignal(10);

  return (
    <Flex vertical gap="small">
      <Affix offsetTop={top()}>
        <Button type="primary" onClick={() => setTop((v) => v + 10)}>
          Affix top ({top()}px)
        </Button>
      </Affix>
      <Affix offsetBottom={bottom()}>
        <Button type="primary" onClick={() => setBottom((v) => v + 10)}>
          Affix bottom ({bottom()}px)
        </Button>
      </Affix>
    </Flex>
  );
}`,
      render: () => {
        const [top, setTop] = createSignal(16);
        const [bottom, setBottom] = createSignal(16);
        const [container, setContainer] = createSignal<HTMLDivElement | null>(null);
        return (
          <div
            ref={setContainer}
            style={{
              height: "210px",
              overflow: "auto",
              border: "1px solid var(--s-color-border-secondary)",
              "border-radius": "var(--s-radius-lg)",
              background: "var(--s-color-fill-quaternary)",
            }}
          >
            <div
              style={{
                height: "520px",
                padding: "20px",
                display: "flex",
                "flex-direction": "column",
                "justify-content": "space-between",
              }}
            >
              <Affix offsetTop={top()} target={() => container()}>
                <Button type="primary" onClick={() => setTop((v) => v + 10)}>
                  {t(`顶部固定 (${top()}px)`, `Affix top (${top()}px)`)}
                </Button>
              </Affix>
              <div style={{ "font-size": "12px", color: "var(--s-color-text-secondary)" }}>
                {t(
                  "上下滚动此容器以查看顶部与底部固钉效果。",
                  "Scroll inside to see top and bottom affix."
                )}
              </div>
              <Affix offsetBottom={bottom()} target={() => container()}>
                <Button type="primary" onClick={() => setBottom((v) => v + 10)}>
                  {t(`底部固定 (${bottom()}px)`, `Affix bottom (${bottom()}px)`)}
                </Button>
              </Affix>
            </div>
          </div>
        );
      },
    },
    {
      id: "on-change",
      title: { zh: "固定状态改变的回调", en: "Callback" },
      description: {
        zh: "可以获得是否固定的状态。",
        en: "Callback with affixed state.",
      },
      code: `import { createSignal } from "solid-js";
import { Affix, Badge, Button, Flex, message, Space, Tag } from "@s-design/sui";

export function Demo() {
  const [affixed, setAffixed] = createSignal(false);
  const [changes, setChanges] = createSignal(0);
  const [container, setContainer] = createSignal<HTMLDivElement | null>(null);

  return (
    <Flex vertical gap="small">
      <Space align="center">
        <Badge status={affixed() ? "processing" : "default"} text={affixed() ? "Affixed" : "Normal"} />
        <Tag color={affixed() ? "blue" : "default"}>Changes: {changes()}</Tag>
      </Space>
      <div ref={setContainer} style={{ height: "180px", overflow: "auto" }}>
        <div style={{ height: "460px", padding: "24px" }}>
          <div style={{ height: "48px" }}>Scroll past this area</div>
          <Affix
            offsetTop={12}
            target={() => container()}
            onChange={(next) => {
              setAffixed(next);
              setChanges((c) => c + 1);
              message.info(next ? "Pinned" : "Released");
            }}
          >
            <Button type={affixed() ? "primary" : "default"}>12px to the top</Button>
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
                text={affixed() ? t("已固定", "Affixed") : t("文档流", "Normal flow")}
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
                  {t("滚动超过此区域触发 onChange", "Scroll past this header to trigger onChange")}
                </div>
                <Affix
                  offsetTop={12}
                  target={() => container()}
                  onChange={(next) => {
                    setAffixed(next);
                    setChanges((c) => c + 1);
                    message.info(next ? t("已固定", "Pinned") : t("已释放", "Released"));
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
      id: "target",
      title: { zh: "滚动容器", en: "Container to scroll" },
      description: {
        zh: "用 target 设置 Affix 需要监听其滚动事件的元素，默认为 window，并通过 ref.updatePosition() 在布局变更后手动刷新。",
        en: "Set a target for Affix to listen to its scroll event instead of window, and use ref.updatePosition() after layout shifts.",
      },
      code: `import { createSignal } from "solid-js";
import { Affix, Button, Flex, message, Space } from "@s-design/sui";
import type { AffixRef } from "@s-design/sui";

export function Demo() {
  const [container, setContainer] = createSignal<HTMLDivElement | null>(null);
  const [spacer, setSpacer] = createSignal(56);
  let affixApi: AffixRef | undefined;

  return (
    <Flex vertical gap="small">
      <Space wrap>
        <Button size="small" onClick={() => setSpacer((h) => (h === 56 ? 120 : 56))}>
          Toggle Header ({spacer()}px)
        </Button>
        <Button size="small" onClick={() => { affixApi?.updatePosition(); message.success("Updated"); }}>
          updatePosition()
        </Button>
      </Space>
      <div ref={setContainer} style={{ height: "180px", overflow: "auto" }}>
        <div style={{ height: "520px", padding: "16px" }}>
          <div style={{ height: \`\${spacer()}px\` }}>Header</div>
          <Affix offsetTop={8} target={() => container()} ref={(api) => { affixApi = api; }}>
            <Button type="primary">Fixed at the top of container</Button>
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
                {t(`切换头部高度 (${spacer()}px)`, `Toggle Header (${spacer()}px)`)}
              </Button>
              <Button
                size="small"
                onClick={() => {
                  affixApi?.updatePosition();
                  message.success(t("已重新计算位置", "Position updated"));
                }}
              >
                updatePosition()
              </Button>
            </Space>
            <div
              ref={setContainer}
              style={{
                height: "190px",
                overflow: "auto",
                border: "1px solid var(--s-color-border-secondary)",
                "border-radius": "var(--s-radius-lg)",
              }}
            >
              <div
                style={{
                  height: "520px",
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
                  <Button type="primary">{t("容器内固钉", "Fixed at the top of container")}</Button>
                </Affix>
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
import { Affix, Button } from "@s-design/sui";

export function Demo() {
  const [container, setContainer] = createSignal<HTMLDivElement | null>(null);
  return (
    <div ref={setContainer} style={{ height: "180px", overflow: "auto" }}>
      <div style={{ height: "480px", display: "flex", "flex-direction": "column", "justify-content": "space-between", padding: "16px" }}>
        <span>Scroll down to release</span>
        <Affix offsetBottom={16} target={() => container()}>
          <Button type="primary">Affix bottom</Button>
        </Affix>
      </div>
    </div>
  );
}`,
      render: () => {
        const [container, setContainer] = createSignal<HTMLDivElement | null>(null);
        return (
          <div
            ref={setContainer}
            style={{
              height: "180px",
              overflow: "auto",
              border: "1px solid var(--s-color-border-secondary)",
              "border-radius": "var(--s-radius-lg)",
              background: "var(--s-color-fill-quaternary)",
            }}
          >
            <div
              style={{
                height: "480px",
                padding: "20px",
                display: "flex",
                "flex-direction": "column",
                "justify-content": "space-between",
              }}
            >
              <div style={{ "font-size": "13px", color: "var(--s-color-text-secondary)" }}>
                {t(
                  "初始吸附在容器底部，滚到底部释放。",
                  "Pinned to the bottom until you scroll down."
                )}
              </div>
              <Affix offsetBottom={16} target={() => container()}>
                <Button type="primary">{t("底部固定 (16px)", "Affix bottom (16px)")}</Button>
              </Affix>
            </div>
          </div>
        );
      },
    },
  ],
  props: [
    {
      name: "offsetTop",
      description: {
        zh: "距离目标容器顶部到达指定偏移量（px）后触发固定",
        en: "Pixels from target top to trigger pinning",
      },
      type: "number",
      default: "0",
    },
    {
      name: "offsetBottom",
      description: {
        zh: "距离目标容器底部到达指定偏移量（px）后触发固定",
        en: "Pixels from target bottom to trigger pinning",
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
      name: "rootClass",
      description: { zh: "根节点自定义类名", en: "Custom root class name" },
      type: "string",
    },
    {
      name: "class",
      description: { zh: "外层占位容器自定义类名", en: "Outer wrapper class name" },
      type: "string",
    },
    {
      name: "style",
      description: { zh: "外层占位容器自定义样式", en: "Outer wrapper inline style" },
      type: "JSX.CSSProperties | string",
    },
  ],
  extraTables: [
    {
      id: "affix-ref",
      title: { zh: "AffixRef 实例方法", en: "AffixRef Methods" },
      props: [
        {
          name: "updatePosition",
          description: {
            zh: "立即重新测量并更新固定状态与位置",
            en: "Recomputes geometry and updates affixed state",
          },
          type: "() => void",
        },
      ],
    },
  ],
  semanticSlots: [
    {
      slot: "root",
      description: { zh: "外层占位容器", en: "Outer placeholder wrapper" },
    },
  ],
  designTokens: [
    {
      name: "--s-z-sticky",
      description: { zh: "固定态时的 z-index 层级", en: "z-index when affixed" },
      type: "number",
      default: "1020",
    },
  ],
  faq: [
    {
      question: {
        zh: "同时传入 offsetTop 与 offsetBottom 时哪个生效？",
        en: "Which offset takes precedence when both are passed?",
      },
      answer: {
        zh: "优先判断 offsetTop !== undefined，因此同时传入时以 offsetTop 为准。",
        en: "offsetTop takes precedence when both offsetTop and offsetBottom are specified.",
      },
    },
    {
      question: {
        zh: "Affix 使用 target 绑定容器时元素会跑到容器外怎么办？",
        en: "Why does Affix overflow outside a custom scroll target?",
      },
      answer: {
        zh: "Affix 使用 position: fixed 计算视口坐标，overflow: auto 不会裁剪 fixed 元素。如需裁剪效果请使用原生 position: sticky。",
        en: "Affix uses position: fixed; overflow: auto does not clip fixed children. Use native position: sticky if clipping is required.",
      },
    },
  ],
};
