import { createSignal } from "solid-js";
import { Avatar, Badge, Button, Card, Flex, message, Space } from "@s-design/sui";
import { BellIcon, InfoCircleFilled, UserIcon } from "@icons";
import { t } from "../../state";
import type { ComponentDoc } from "../types";

export const badgeDoc: ComponentDoc = {
  name: "Badge",
  slug: "badge",
  category: "display",
  subComponents: ["Badge.Ribbon"],
  title: { zh: "徽标数", en: "Badge" },
  description: {
    zh: "图标右上角的圆形徽标数字（pointer-events: none 不遮挡点击）、独立彩色计数、状态点与 3D 折角 Ribbon 丝带。",
    en: "Numeric counters (pointer-events: none so wrapped controls stay clickable), standalone counts, status dots, and 3D folded Ribbons.",
  },
  whenToUse: {
    zh: [
      "在头像、图标或按钮右上角展示未读数量、待办提示或红点提醒时。",
      "需要在列表项或表单中用小圆点配合文案标识运行状态（如运行中、异常、警告）时。",
      "使用 Badge.Ribbon 为卡片或图片区块添加立体折角丝带角标。",
    ],
    en: [
      "To show unread counts, pending alerts, or presence dots on icons, avatars, or buttons.",
      "When inline status dots with short text labels communicate service health or states.",
      "With Badge.Ribbon to highlight cards or media tiles using a folded corner ribbon.",
    ],
  },
  howToUse: {
    description: {
      zh: "包裹目标元素并传入 count 或 dot；若不传 children，则自动渲染为独立徽标或状态指示点。",
      en: "Wrap an element with Badge and pass count or dot. Without children, it renders as a standalone count pill or status indicator.",
    },
    code: `import { Avatar, Badge, Space } from "@s-design/sui";
import { UserIcon } from "@icons";

export function App() {
return (
  <Space size="large">
    <Badge count={5}>
      <Avatar shape="square" icon={<UserIcon size={18} />} />
    </Badge>
    <Badge status="processing" text="Running" />
  </Space>
);
}`,
  },
  demos: [
    {
      id: "basic",
      title: { zh: "基本", en: "Basic" },
      description: {
        zh: "简单的徽章展示，当 count 为 0 时，默认不显示，但是可以使用 showZero 修改为显示。",
        en: "Simplest usage. Badge will be hidden when count is 0, but we can use showZero to show it.",
      },
      code: `import { Badge, Button, Space, message } from "@s-design/sui";
import { InfoCircleFilled } from "@icons";

export function BadgeBasicDemo() {
return (
  <Space size="large" wrap>
    <Badge count={5}>
      <Button onClick={() => message.info("Inbox clicked")}>Inbox</Button>
    </Badge>
    <Badge count={0} showZero>
      <Button>Show Zero</Button>
    </Badge>
    <Badge count={<InfoCircleFilled size={14} style={{ color: "#f5222d" }} />}>
      <Button>Custom Icon</Button>
    </Badge>
  </Space>
);
}`,
      render: () => (
        <Space size="large" wrap>
          <Badge count={5}>
            <Button onClick={() => message.info(t("点击了消息按钮", "Inbox clicked"))}>
              {t("消息", "Inbox")}
            </Button>
          </Badge>
          <Badge count={0} showZero>
            <Button>{t("显示零", "Show Zero")}</Button>
          </Badge>
          <Badge count={<InfoCircleFilled size={14} style={{ color: "#f5222d" }} />}>
            <Button>{t("自定义图标", "Custom Icon")}</Button>
          </Badge>
        </Space>
      ),
    },
    {
      id: "overflow",
      title: { zh: "封顶数字", en: "Overflow Count" },
      description: {
        zh: "超过 overflowCount 的会显示为 ${overflowCount}+，默认的 overflowCount 为 99。",
        en: "Displays ${overflowCount}+ when count exceeds overflowCount (default 99).",
      },
      code: `import { Avatar, Badge, Space } from "@s-design/sui";
import { UserIcon } from "@icons";

export function BadgeOverflowDemo() {
  return (
    <Space size="large" wrap>
      <Badge count={99}>
        <Avatar shape="square" icon={<UserIcon size={18} />} />
      </Badge>
      <Badge count={100}>
        <Avatar shape="square" icon={<UserIcon size={18} />} />
      </Badge>
      <Badge count={99} overflowCount={10}>
        <Avatar shape="square" icon={<UserIcon size={18} />} />
      </Badge>
      <Badge count={1000} overflowCount={999}>
        <Avatar shape="square" icon={<UserIcon size={18} />} />
      </Badge>
    </Space>
  );
}`,
      render: () => (
        <Space size="large" wrap>
          <Badge count={99}>
            <Avatar shape="square" icon={<UserIcon size={18} />} />
          </Badge>
          <Badge count={100}>
            <Avatar shape="square" icon={<UserIcon size={18} />} />
          </Badge>
          <Badge count={99} overflowCount={10}>
            <Avatar shape="square" icon={<UserIcon size={18} />} />
          </Badge>
          <Badge count={1000} overflowCount={999}>
            <Avatar shape="square" icon={<UserIcon size={18} />} />
          </Badge>
        </Space>
      ),
    },
    {
      id: "no-wrapper",
      title: { zh: "独立使用", en: "Standalone" },
      description: {
        zh: "不包裹子元素时展示为独立胶囊计数。",
        en: "Render standalone pill badges with custom status colors.",
      },
      code: `import { Badge, Space } from "@s-design/sui";

export function BadgeStandaloneDemo() {
return (
  <Space size="middle" wrap>
    <Badge count={25} color="#52c41a" />
    <Badge count={4} color="#faad14" />
    <Badge count={109} overflowCount={99} color="#1677ff" />
    <Badge count={12} />
    <Badge count={0} showZero color="#8c8c8c" />
  </Space>
);
}`,
      render: () => (
        <Space size="middle" wrap>
          <Badge count={25} color="#52c41a" />
          <Badge count={4} color="#faad14" />
          <Badge count={109} overflowCount={99} color="#1677ff" />
          <Badge count={12} />
          <Badge count={0} showZero color="#8c8c8c" />
        </Space>
      ),
    },
    {
      id: "dot",
      title: { zh: "讨嫌的小红点", en: "Red badge" },
      description: {
        zh: "没有具体的数字。",
        en: "This will simply display a red badge, without a specific count.",
      },
      code: `import { Badge, Space } from "@s-design/sui";
import { BellIcon } from "@icons";

export function BadgeDotDemo() {
  return (
    <Space size="large">
      <Badge dot><BellIcon size={18} /></Badge>
      <Badge dot><a href="#">Link something</a></Badge>
    </Space>
  );
}`,
      render: () => (
        <Space size="large">
          <Badge dot>
            <BellIcon size={18} />
          </Badge>
          <Badge dot>
            <a href="#badge-dot" onClick={(e) => e.preventDefault()}>
              {t("一个链接", "Link something")}
            </a>
          </Badge>
        </Space>
      ),
    },
    {
      id: "link",
      title: { zh: "可点击", en: "Clickable" },
      description: {
        zh: "用 a 标签包裹即可支持点击跳转。",
        en: "The badge can be wrapped with an anchor tag to make it clickable.",
      },
      code: `import { Avatar, Badge } from "@s-design/sui";
import { UserIcon } from "@icons";

export function BadgeLinkDemo() {
  return (
    <a href="#badge-link">
      <Badge count={5}>
        <Avatar shape="square" icon={<UserIcon size={18} />} />
      </Badge>
    </a>
  );
}`,
      render: () => (
        <a href="#badge-link" onClick={(e) => e.preventDefault()}>
          <Badge count={5}>
            <Avatar shape="square" icon={<UserIcon size={18} />} />
          </Badge>
        </a>
      ),
    },
    {
      id: "change",
      title: { zh: "动态", en: "Dynamic" },
      description: {
        zh: "展示动态变化的效果。",
        en: "The count will be animated as it changes.",
      },
      code: `import { createSignal } from "solid-js";
import { Avatar, Badge, Button, Flex, Space } from "@s-design/sui";
import { BellIcon } from "@icons";

export function BadgeDynamicDemo() {
const [count, setCount] = createSignal(5);
const [dot, setDot] = createSignal(false);
const [showZero, setShowZero] = createSignal(false);

return (
  <Flex vertical gap="middle">
    <Space size="large" wrap>
      <Badge count={count()} dot={dot()} showZero={showZero()}>
        <Avatar shape="square" size="large" icon={<BellIcon size={18} />} />
      </Badge>
      <Space.Compact size="small">
        <Button onClick={() => setCount((c) => Math.max(0, c - 1))}>-</Button>
        <Button onClick={() => setCount((c) => c + 1)}>+</Button>
      </Space.Compact>
      <Button size="small" type={dot() ? "primary" : "default"} onClick={() => setDot((v) => !v)}>
        {dot() ? "Show Count" : "Show Dot"}
      </Button>
    </Space>
  </Flex>
);
}`,
      render: () => {
        const [count, setCount] = createSignal(5);
        const [dot, setDot] = createSignal(false);
        const [showZero, setShowZero] = createSignal(false);
        return (
          <Flex vertical gap="middle">
            <Space size="large" wrap>
              <Badge count={count()} dot={dot()} showZero={showZero()}>
                <Avatar shape="square" size="large" icon={<BellIcon size={18} />} />
              </Badge>
              <Space.Compact size="small">
                <Button onClick={() => setCount((c) => Math.max(0, c - 1))}>-</Button>
                <Button onClick={() => setCount((c) => c + 1)}>+</Button>
              </Space.Compact>
              <Button
                size="small"
                type={dot() ? "primary" : "default"}
                onClick={() => setDot((v) => !v)}
              >
                {dot() ? t("切换数字", "Show Count") : t("切换红点", "Show Dot")}
              </Button>
              <Button
                size="small"
                type={showZero() ? "primary" : "default"}
                onClick={() => setShowZero((v) => !v)}
              >
                showZero: {String(showZero())}
              </Button>
            </Space>
          </Flex>
        );
      },
    },
    {
      id: "offset",
      title: { zh: "位置偏移", en: "Offset" },
      description: {
        zh: "设置状态点的位置偏移，格式为 [left, top]。",
        en: "Set offset of the badge dot with [left, top].",
      },
      code: `import { Avatar, Badge } from "@s-design/sui";
import { UserIcon } from "@icons";

export function BadgeOffsetDemo() {
  return (
    <Badge count={5} offset={[10, 10]}>
      <Avatar shape="square" size="large" icon={<UserIcon size={18} />} />
    </Badge>
  );
}`,
      render: () => (
        <Badge count={5} offset={[10, 10]}>
          <Avatar shape="square" size="large" icon={<UserIcon size={18} />} />
        </Badge>
      ),
    },
    {
      id: "size",
      title: { zh: "大小", en: "Size" },
      description: {
        zh: "可以设置有数字徽标的大小。",
        en: "Set size of numeral Badge.",
      },
      code: `import { Avatar, Badge, Space } from "@s-design/sui";
import { UserIcon } from "@icons";

export function BadgeSizeDemo() {
  return (
    <Space size="middle">
      <Badge size="medium" count={5}>
        <Avatar shape="square" icon={<UserIcon size={18} />} />
      </Badge>
      <Badge size="small" count={5}>
        <Avatar shape="square" icon={<UserIcon size={18} />} />
      </Badge>
    </Space>
  );
}`,
      render: () => (
        <Space size="middle">
          <Badge size="medium" count={5}>
            <Avatar shape="square" icon={<UserIcon size={18} />} />
          </Badge>
          <Badge size="small" count={5}>
            <Avatar shape="square" icon={<UserIcon size={18} />} />
          </Badge>
        </Space>
      ),
    },
    {
      id: "status",
      title: { zh: "状态点", en: "Status" },
      description: {
        zh: "用于表示状态的小圆点，processing 含呼吸脉冲动画。",
        en: "Standalone badge with status dots (processing pulses).",
      },
      code: `import { Badge, Flex, Space } from "@s-design/sui";

export function BadgeStatusDemo() {
  return (
    <Flex vertical gap="small">
      <Space wrap>
        <Badge status="success" text="Success" />
        <Badge status="error" text="Error" />
        <Badge status="default" text="Default" />
        <Badge status="processing" text="Processing" />
        <Badge status="warning" text="Warning" />
      </Space>
    </Flex>
  );
}`,
      render: () => (
        <Space wrap size="large">
          <Badge status="success" text={t("成功", "Success")} />
          <Badge status="error" text={t("错误", "Error")} />
          <Badge status="default" text={t("默认", "Default")} />
          <Badge status="processing" text={t("进行中", "Processing")} />
          <Badge status="warning" text={t("警告", "Warning")} />
        </Space>
      ),
    },
    {
      id: "colorful",
      title: { zh: "多彩徽标", en: "Colorful Badge" },
      description: {
        zh: "我们添加了多种预设色彩的徽标样式，也支持自定义色值。",
        en: "Preset color badges and arbitrary CSS color strings.",
      },
      code: `import { Badge, Space } from "@s-design/sui";

export function BadgeColorfulDemo() {
  return (
    <Space wrap size="middle">
      <Badge color="pink" text="pink" />
      <Badge color="red" text="red" />
      <Badge color="yellow" text="yellow" />
      <Badge color="orange" text="orange" />
      <Badge color="cyan" text="cyan" />
      <Badge color="green" text="green" />
      <Badge color="blue" text="blue" />
      <Badge color="purple" text="purple" />
      <Badge color="geekblue" text="geekblue" />
      <Badge color="magenta" text="magenta" />
      <Badge color="volcano" text="volcano" />
      <Badge color="gold" text="gold" />
      <Badge color="lime" text="lime" />
      <Badge color="#f50" text="#f50" />
      <Badge color="#2db7f5" text="#2db7f5" />
    </Space>
  );
}`,
      render: () => (
        <Space wrap size="middle">
          {[
            "pink",
            "red",
            "yellow",
            "orange",
            "cyan",
            "green",
            "blue",
            "purple",
            "geekblue",
            "magenta",
            "volcano",
            "gold",
            "lime",
          ].map((c) => (
            <Badge color={c} text={c} />
          ))}
          <Badge color="#f50" text="#f50" />
          <Badge color="#2db7f5" text="#2db7f5" />
        </Space>
      ),
    },
    {
      id: "style-class",
      title: { zh: "自定义语义结构的样式和类", en: "Custom semantic styles & classes" },
      description: {
        zh: "通过 classes 与 styles 对象或函数形式定制 root、indicator 等插槽。",
        en: "Customize root and indicator semantic slots via object or function classes/styles.",
      },
      code: `import { Avatar, Badge, Space } from "@s-design/sui";
import { UserIcon } from "@icons";

export function BadgeStyleClassDemo() {
  return (
    <Space size="large">
      <Badge
        count={12}
        styles={{ indicator: { background: "#722ed1", "box-shadow": "0 0 0 2px #f9f0ff" } }}
      >
        <Avatar shape="square" icon={<UserIcon size={18} />} />
      </Badge>
      <Badge
        count={8}
        styles={({ props }) => ({
          indicator: {
            background: Number(props.count) > 5 ? "#13c2c2" : "#52c41a",
          },
        })}
      >
        <Avatar shape="square" icon={<UserIcon size={18} />} />
      </Badge>
    </Space>
  );
}`,
      render: () => (
        <Space size="large">
          <Badge
            count={12}
            styles={{ indicator: { background: "#722ed1", "box-shadow": "0 0 0 2px #f9f0ff" } }}
          >
            <Avatar shape="square" icon={<UserIcon size={18} />} />
          </Badge>
          <Badge
            count={8}
            styles={({ props }) => ({
              indicator: {
                background: Number(props.count) > 5 ? "#13c2c2" : "#52c41a",
              },
            })}
          >
            <Avatar shape="square" icon={<UserIcon size={18} />} />
          </Badge>
        </Space>
      ),
    },
    {
      id: "ribbon",
      title: { zh: "Badge.Ribbon 丝带角标", en: "Ribbon" },
      description: {
        zh: "支持 start / end 两侧位置与自定义颜色。",
        en: "3D folded corner ribbon on start or end edges.",
      },
      code: `import { Badge, Card, Flex } from "@s-design/sui";

export function BadgeRibbonDemo() {
return (
  <Flex vertical gap="middle">
    <Badge.Ribbon text="Recommended">
      <Card size="small" title="End Ribbon">
        Highlight cards with an end-placed Ribbon.
      </Card>
    </Badge.Ribbon>
    <Badge.Ribbon text="NEW" color="pink" placement="start">
      <Card
        size="small"
        styles={{ title: { "padding-inline-start": "44px" } }}
        title="Start Ribbon"
      >
        Supports placement="start" and preset colors.
      </Card>
    </Badge.Ribbon>
  </Flex>
);
}`,
      render: () => (
        <Flex vertical gap="middle">
          <Badge.Ribbon text={t("推荐", "Recommended")}>
            <Card size="small" title={t("右侧丝带卡片", "End Ribbon")}>
              {t("通过 Badge.Ribbon 突出展示卡片角标。", "Highlight cards with end-placed Ribbon.")}
            </Card>
          </Badge.Ribbon>
          <Badge.Ribbon text="NEW" color="pink" placement="start">
            <Card
              size="small"
              styles={{ title: { "padding-inline-start": "44px" } }}
              title={t("左侧丝带卡片", "Start Ribbon")}
            >
              {t(
                '支持 placement="start" 与自定义预设色。',
                'Supports placement="start" and preset colors.'
              )}
            </Card>
          </Badge.Ribbon>
        </Flex>
      ),
    },
    {
      id: "title",
      title: { zh: "自定义标题", en: "Title" },
      description: {
        zh: "设置鼠标放在状态点上时显示的文字。",
        en: "The badge will display title when hovered over, instead of count.",
      },
      code: `import { Avatar, Badge, Space } from "@s-design/sui";

export function BadgeTitleDemo() {
  return (
    <Space size="large">
      <Badge count={5} title="Custom hover text">
        <Avatar shape="square" size="large" />
      </Badge>
      <Badge count={-5} title="Negative">
        <Avatar shape="square" size="large" />
      </Badge>
    </Space>
  );
}`,
      render: () => (
        <Space size="large">
          <Badge count={5} title="Custom hover text">
            <Avatar shape="square" size="large" />
          </Badge>
          <Badge count={-5} title="Negative">
            <Avatar shape="square" size="large" />
          </Badge>
        </Space>
      ),
    },
  ],
  props: [
    {
      name: "count",
      description: { zh: "展示的数字或自定义节点", en: "Badge count number or custom node" },
      type: "JSX.Element",
    },
    {
      name: "overflowCount",
      description: { zh: "展示封顶的数字值", en: "Maximum count shown before appending +" },
      type: "number",
      default: "99",
    },
    {
      name: "showZero",
      description: {
        zh: "当数值为 0 时，是否展示 Badge",
        en: "Whether to show the badge when count is 0",
      },
      type: "boolean",
      default: "false",
    },
    {
      name: "dot",
      description: { zh: "不展示数字，只有一个小红点", en: "Display a red dot without count" },
      type: "boolean",
      default: "false",
    },
    {
      name: "size",
      description: { zh: "在设置了 count 的前提下有效，设置小圆点的大小", en: "Badge size" },
      type: "'default' | 'small'",
      default: "'default'",
    },
    {
      name: "offset",
      description: {
        zh: "设置状态点的位置偏移 [x, y]",
        en: "Offset of the badge indicator [x, y]",
      },
      type: "[number, number]",
    },
    {
      name: "status",
      description: {
        zh: "设置 Badge 为状态点（包含 processing 脉冲动画）",
        en: "Status dot variant (processing includes pulse animation)",
      },
      type: "'success' | 'processing' | 'default' | 'error' | 'warning'",
    },
    {
      name: "color",
      description: {
        zh: "自定义小圆点或计数徽标的颜色",
        en: "Custom preset or CSS color for status dot or counter",
      },
      type: "AntdPresetColorKey | (string & {})",
    },
    {
      name: "text",
      description: {
        zh: "在独立状态点模式下显示的状态文本",
        en: "Text label shown next to standalone status dot",
      },
      type: "JSX.Element",
    },
    {
      name: "title",
      description: {
        zh: "设置鼠标放在状态点上时显示的原生 title",
        en: "Tooltip title attribute for the badge count indicator",
      },
      type: "string",
      default: "String(count)",
    },
    {
      name: "classes",
      description: { zh: "语义化插槽类名映射", en: "Semantic class names map" },
      type: "SemanticClassNames<BadgeSlots>",
    },
    {
      name: "styles",
      description: { zh: "语义化插槽样式映射", en: "Semantic inline styles map" },
      type: "SemanticStyles<BadgeSlots>",
    },
  ],
  extraTables: [
    {
      id: "badge-ribbon-props",
      title: { zh: "Badge.Ribbon API", en: "Badge.Ribbon API" },
      description: {
        zh: "3D 折角丝带角标。语义插槽：root | ribbon | content。",
        en: "3D folded corner ribbon overlay. Semantic slots: root | ribbon | content.",
      },
      props: [
        {
          name: "text",
          description: { zh: "缎带中填入的内容", en: "Content displayed inside the ribbon" },
          type: "JSX.Element",
        },
        {
          name: "color",
          description: {
            zh: "自定义缎带背景颜色（Hex 色值自动计算对比前景色）",
            en: "Custom preset or CSS background color (auto-contrasts hex text)",
          },
          type: "AntdPresetColorKey | (string & {})",
        },
        {
          name: "placement",
          description: {
            zh: "缎带的位置，start 或 end",
            en: "Horizontal edge placement of the ribbon",
          },
          type: "'start' | 'end'",
          default: "'end'",
        },
        {
          name: "classes",
          description: { zh: "语义化插槽类名映射", en: "Semantic class names map" },
          type: "SemanticClassNames<'root' | 'ribbon' | 'content'>",
        },
        {
          name: "styles",
          description: { zh: "语义化插槽样式映射", en: "Semantic inline styles map" },
          type: "SemanticStyles<'root' | 'ribbon' | 'content'>",
        },
      ],
    },
  ],
  semanticSlots: [
    {
      slot: "root",
      description: { zh: "包裹容器 (.s-badge)", en: "Root wrapper element (.s-badge)" },
    },
    {
      slot: "indicator",
      description: {
        zh: "角标/圆点节点 (.s-badge-count / .s-badge-dot / .s-badge-status-dot)",
        en: "Counter, dot, or status indicator element",
      },
    },
    {
      slot: "text",
      description: {
        zh: "状态文案 (.s-badge-status-text)",
        en: "Status text node (.s-badge-status-text)",
      },
    },
    {
      slot: "content",
      description: {
        zh: "Badge.Ribbon 被包裹的内容区域 (.s-ribbon-content)",
        en: "Badge.Ribbon wrapped content area (.s-ribbon-content)",
      },
    },
  ],
  designTokens: [
    {
      name: "--s-error",
      description: {
        zh: "默认数字徽标、红点及 error 状态点颜色",
        en: "Default badge and error dot color",
      },
      type: "color",
      default: "#ff4d4f / #dc4446 (dark)",
    },
    {
      name: "--s-success",
      description: { zh: "success 状态点颜色", en: "Success status dot color" },
      type: "color",
      default: "#52c41a / #49aa19 (dark)",
    },
    {
      name: "--s-warning",
      description: { zh: "warning 状态点颜色", en: "Warning status dot color" },
      type: "color",
      default: "#faad14 / #d89614 (dark)",
    },
    {
      name: "--s-primary",
      description: {
        zh: "processing 状态点与默认 Ribbon 背景色",
        en: "Processing dot and default Ribbon color",
      },
      type: "color",
      default: "#1677ff / #1668dc (dark)",
    },
    {
      name: "--s-color-bg-container",
      description: { zh: "徽标外圈白边颜色", en: "Badge outline ring color" },
      type: "color",
      default: "#ffffff / #141414 (dark)",
    },
    {
      name: "--s-color-text",
      description: { zh: "状态文本颜色", en: "Status label text color" },
      type: "color",
      default: "rgba(0, 0, 0, 0.88) / rgba(255, 255, 255, 0.85) (dark)",
    },
    {
      name: "--s-color-text-quaternary",
      description: { zh: "default 状态点颜色", en: "Default status dot color" },
      type: "color",
      default: "rgba(0, 0, 0, 0.25) / rgba(255, 255, 255, 0.25) (dark)",
    },
  ],
  faq: [
    {
      question: {
        zh: "徽标数字会挡住被包裹按钮或图标的点击事件吗？",
        en: "Does the floating badge count block clicks on the wrapped control?",
      },
      answer: {
        zh: "不会。角标定位节点设置了 pointer-events: none（仅独立使用模式下恢复为 auto），点击事件会直接穿透至下方的 Button 或 Avatar。",
        en: "No. Positioned badge indicators use pointer-events: none (only standalone pills restore auto), so clicks pass through to the wrapped element.",
      },
    },
  ],
};
