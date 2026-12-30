import { createSignal } from "solid-js";
import { Flex, Rate, Space, Typography } from "@s-design/sui";
import { CheckCircleFilled, SparklesIcon, UserIcon } from "@icons";
import { t } from "../../state";
import type { ComponentDoc } from "../types";

export const rateDoc: ComponentDoc = {
  name: "Rate",
  slug: "rate",
  category: "data-entry",
  importName: "Rate",
  title: { zh: "评分", en: "Rate" },
  description: {
    zh: "评分组件，支持整星、半星、提示文案、只读展示以及自定义字符或图标。",
    en: "A star-rating control supporting half stars, tooltips, read-only display, and custom characters.",
  },
  whenToUse: {
    zh: [
      "对评价、满意度或内容质量进行快速打分时使用。",
      "设置为 disabled 可用于纯展示只读星级（如商品详情页平均分）。",
      "通过 character 支持替换为字母、数字、图标或基于索引的动态节点。",
    ],
    en: [
      "Use to capture quick qualitative ratings such as satisfaction or reviews.",
      "Set disabled for read-only displays such as average product scores.",
      "Replace stars with text, icons, or index-based elements via character.",
    ],
  },
  howToUse: {
    description: {
      zh: "导入 Rate 即可渲染 5 星评分组件，支持键盘方向键与 Home/End 调节。",
      en: "Import Rate for an accessible 5-star control with full keyboard navigation.",
    },
    code: `import { Rate } from "@s-design/sui";

export default function App() {
  return <Rate defaultValue={3} />;
}`,
  },
  demos: [
    {
      id: "basic",
      title: { zh: "基本用法", en: "Basic" },
      description: {
        zh: "最简单的评分组件，默认 5 颗星，点击选择并回调 onChange。",
        en: "The simplest Rate usage with 5 stars and live onChange feedback.",
      },
      code: `import { createSignal } from "solid-js";
import { Flex, Rate, Typography } from "@s-design/sui";

export default function BasicRateDemo() {
  const [value, setValue] = createSignal(3);

  return (
    <Flex align="center" gap="middle">
      <Rate value={value()} onChange={setValue} />
      <Typography.Text type="secondary">Score: {value()}</Typography.Text>
    </Flex>
  );
}`,
      render: () => {
        const [value, setValue] = createSignal(3);
        return (
          <Flex align="center" gap="middle">
            <Rate value={value()} onChange={setValue} />
            <Typography.Text type="secondary">
              {t("当前评分：", "Score: ")}
              {value()}
            </Typography.Text>
          </Flex>
        );
      },
    },
    {
      id: "half",
      title: { zh: "半星", en: "Half Star" },
      description: {
        zh: "设置 allowHalf 支持选中 0.5 步长评分，并配合 onHoverChange 预览当前悬浮分值。",
        en: "Enable allowHalf for 0.5-star increments and track live preview values with onHoverChange.",
      },
      code: `import { createSignal } from "solid-js";
import { Flex, Rate, Typography } from "@s-design/sui";

export default function HalfRateDemo() {
  const [value, setValue] = createSignal(2.5);
  const [hovered, setHovered] = createSignal(0);

  return (
    <Flex align="center" gap="middle" wrap>
      <Rate
        allowHalf
        value={value()}
        onChange={setValue}
        onHoverChange={setHovered}
      />
      <Typography.Text type="secondary">
        Selected: {value()} | Hover: {hovered()}
      </Typography.Text>
    </Flex>
  );
}`,
      render: () => {
        const [value, setValue] = createSignal(2.5);
        const [hovered, setHovered] = createSignal(0);
        return (
          <Flex align="center" gap="middle" wrap>
            <Rate allowHalf value={value()} onChange={setValue} onHoverChange={setHovered} />
            <Typography.Text type="secondary">
              {t("已选：", "Selected: ")}
              {value()} | {t("悬浮：", "Hover: ")}
              {hovered()}
            </Typography.Text>
          </Flex>
        );
      },
    },
    {
      id: "text",
      title: { zh: "文案展现", en: "Show Copywriting" },
      description: {
        zh: "通过 tooltips 为每颗星添加悬浮提示文案，并在右侧同步展示当前等级描述。",
        en: "Attach per-star hover tooltips and display the selected label alongside the stars.",
      },
      code: `import { createSignal } from "solid-js";
import { Flex, Rate, Typography } from "@s-design/sui";

const desc = ["terrible", "bad", "normal", "good", "wonderful"];

export default function TooltipsRateDemo() {
  const [value, setValue] = createSignal(3);

  return (
    <Flex align="center" gap="middle">
      <Rate tooltips={desc} value={value()} onChange={setValue} />
      <Typography.Text>{value() > 0 ? desc[value() - 1] : "No rating"}</Typography.Text>
    </Flex>
  );
}`,
      render: () => {
        const desc = [
          t("非常差", "terrible"),
          t("较差", "bad"),
          t("一般", "normal"),
          t("满意", "good"),
          t("非常满意", "wonderful"),
        ];
        const [value, setValue] = createSignal(3);
        return (
          <Flex align="center" gap="middle">
            <Rate tooltips={desc} value={value()} onChange={setValue} />
            <Typography.Text>
              {value() > 0 ? desc[Math.ceil(value()) - 1] : t("未评分", "No rating")}
            </Typography.Text>
          </Flex>
        );
      },
    },
    {
      id: "disabled",
      title: { zh: "只读与尺寸", en: "Read-only & Sizes" },
      description: {
        zh: "设置 disabled 进入只读展示态，不可点击或聚焦；同时支持 small、middle、large 三种尺寸。",
        en: "Use disabled for read-only display, alongside small, middle, and large size options.",
      },
      code: `import { Flex, Rate, Typography } from "@s-design/sui";

export default function ReadOnlyRateDemo() {
  return (
    <Flex vertical gap="small">
      <Flex align="center" gap="middle">
        <Rate disabled defaultValue={2.5} allowHalf size="small" />
        <Typography.Text type="secondary">small (2.5)</Typography.Text>
      </Flex>
      <Flex align="center" gap="middle">
        <Rate disabled defaultValue={4} size="middle" />
        <Typography.Text type="secondary">middle (4.0)</Typography.Text>
      </Flex>
      <Flex align="center" gap="middle">
        <Rate disabled defaultValue={5} size="large" />
        <Typography.Text type="secondary">large (5.0)</Typography.Text>
      </Flex>
    </Flex>
  );
}`,
      render: () => (
        <Flex vertical gap="small">
          <Flex align="center" gap="middle">
            <Rate disabled defaultValue={2.5} allowHalf size="small" />
            <Typography.Text type="secondary">small (2.5)</Typography.Text>
          </Flex>
          <Flex align="center" gap="middle">
            <Rate disabled defaultValue={4} size="middle" />
            <Typography.Text type="secondary">middle (4.0)</Typography.Text>
          </Flex>
          <Flex align="center" gap="middle">
            <Rate disabled defaultValue={5} size="large" />
            <Typography.Text type="secondary">large (5.0)</Typography.Text>
          </Flex>
        </Flex>
      ),
    },
    {
      id: "clear",
      title: { zh: "清除评分", en: "Clear Star" },
      description: {
        zh: "默认 allowClear={true}，再次点击当前已选星级可清零；设为 false 后不可点击清除。",
        en: "Clicking the active star clears the score when allowClear is true (default). Set false to lock clearing.",
      },
      code: `import { Flex, Rate, Typography } from "@s-design/sui";

export default function ClearRateDemo() {
  return (
    <Flex vertical gap="small">
      <Flex align="center" gap="middle">
        <Rate defaultValue={3} />
        <Typography.Text type="secondary">allowClear: true (default)</Typography.Text>
      </Flex>
      <Flex align="center" gap="middle">
        <Rate allowClear={false} defaultValue={3} />
        <Typography.Text type="secondary">allowClear: false</Typography.Text>
      </Flex>
    </Flex>
  );
}`,
      render: () => (
        <Flex vertical gap="small">
          <Flex align="center" gap="middle" wrap>
            <Rate defaultValue={3} />
            <Typography.Text type="secondary">
              {t("allowClear: true（再次点击可清除）", "allowClear: true (default)")}
            </Typography.Text>
          </Flex>
          <Flex align="center" gap="middle" wrap>
            <Rate allowClear={false} defaultValue={3} />
            <Typography.Text type="secondary">
              {t("allowClear: false（不可清除）", "allowClear: false")}
            </Typography.Text>
          </Flex>
        </Flex>
      ),
    },
    {
      id: "character",
      title: { zh: "自定义字符", en: "Other Character" },
      description: {
        zh: "character 支持传入字符串、JSX 图标，或接收 { index, value, disabled, allowHalf } 的渲染函数。",
        en: "Pass a string, icon JSX element, or render callback receiving { index, value, disabled, allowHalf }.",
      },
      code: `import { Flex, Rate, Space, Typography } from "@s-design/sui";
import { CheckCircleFilled, SparklesIcon, UserIcon } from "@icons";

export default function CharacterRateDemo() {
  return (
    <Flex vertical gap="middle">
      <Space size="middle" align="center">
        <Rate character="A" allowHalf defaultValue={3.5} style={{ "font-weight": "600" }} />
        <Typography.Text type="secondary">String</Typography.Text>
      </Space>
      <Space size="middle" align="center">
        <Rate character={<SparklesIcon size={20} />} allowHalf defaultValue={4} />
        <Typography.Text type="secondary">SparklesIcon</Typography.Text>
      </Space>
      <Space size="middle" align="center">
        <Rate character={<CheckCircleFilled size={20} />} defaultValue={3} />
        <Typography.Text type="secondary">CheckCircleFilled</Typography.Text>
      </Space>
      <Space size="middle" align="center">
        <Rate
          defaultValue={3}
          character={({ index }) => <span style={{ "font-size": "16px", "font-weight": "600" }}>{index + 1}</span>}
        />
        <Typography.Text type="secondary">Function (index + 1)</Typography.Text>
      </Space>
      <Space size="middle" align="center">
        <Rate
          defaultValue={2}
          character={({ index }) => (index < 2 ? <UserIcon size={20} /> : <SparklesIcon size={20} />)}
        />
        <Typography.Text type="secondary">Dynamic icon by index</Typography.Text>
      </Space>
    </Flex>
  );
}`,
      render: () => (
        <Flex vertical gap="middle">
          <Space size="middle" align="center">
            <Rate character="A" allowHalf defaultValue={3.5} style={{ "font-weight": "600" }} />
            <Typography.Text type="secondary">{t("字符串", "String")}</Typography.Text>
          </Space>
          <Space size="middle" align="center">
            <Rate character={<SparklesIcon size={20} />} allowHalf defaultValue={4} />
            <Typography.Text type="secondary">SparklesIcon</Typography.Text>
          </Space>
          <Space size="middle" align="center">
            <Rate character={<CheckCircleFilled size={20} />} defaultValue={3} />
            <Typography.Text type="secondary">CheckCircleFilled</Typography.Text>
          </Space>
          <Space size="middle" align="center">
            <Rate
              defaultValue={3}
              character={({ index }) => (
                <span style={{ "font-size": "16px", "font-weight": "600" }}>{index + 1}</span>
              )}
            />
            <Typography.Text type="secondary">
              {t("渲染函数（数字索引）", "Function (index + 1)")}
            </Typography.Text>
          </Space>
          <Space size="middle" align="center">
            <Rate
              defaultValue={2}
              character={({ index }) =>
                index < 2 ? <UserIcon size={20} /> : <SparklesIcon size={20} />
              }
            />
            <Typography.Text type="secondary">
              {t("按索引动态图标", "Dynamic icon by index")}
            </Typography.Text>
          </Space>
        </Flex>
      ),
    },
    {
      id: "character-function",
      title: { zh: "自定义字符函数", en: "Custom Character Function" },
      description: {
        zh: "character 支持传入函数，根据 index 动态渲染不同数字或字母。",
        en: "Pass a function to character to render custom glyphs per star index.",
      },
      code: `import { Flex, Rate } from "@s-design/sui";

export default function RateCharFnDemo() {
  return (
    <Flex vertical gap="small">
      <Rate defaultValue={2} character={({ index }) => index + 1} />
      <Rate defaultValue={3} character={({ index }) => ["A", "B", "C", "D", "E"][index]} />
    </Flex>
  );
}`,
      render: () => (
        <Flex vertical gap="small">
          <Rate defaultValue={2} character={({ index }) => index + 1} />
          <Rate defaultValue={3} character={({ index }) => ["A", "B", "C", "D", "E"][index]} />
        </Flex>
      ),
    },
    {
      id: "size",
      title: { zh: "三种尺寸", en: "Sizes" },
      description: {
        zh: "支持 small、middle、large 三种尺寸。",
        en: "Supports small, middle, and large sizes.",
      },
      code: `import { Flex, Rate } from "@s-design/sui";

export default function RateSizeDemo() {
  return (
    <Flex vertical gap="small">
      <Rate size="large" defaultValue={3} />
      <Rate defaultValue={3} />
      <Rate size="small" defaultValue={3} />
    </Flex>
  );
}`,
      render: () => (
        <Flex vertical gap="small">
          <Rate size="large" defaultValue={3} />
          <Rate defaultValue={3} />
          <Rate size="small" defaultValue={3} />
        </Flex>
      ),
    },
    {
      id: "component-token",
      title: { zh: "自定义主题变量", en: "Custom Token" },
      description: {
        zh: "通过 CSS 变量定制评分星星颜色。",
        en: "Customize active star color via CSS variable --s-color-rate-star.",
      },
      code: `import { Rate } from "@s-design/sui";

export default function RateTokenDemo() {
  return <Rate defaultValue={3} style={{ "--s-color-rate-star": "#eb2f96" }} />;
}`,
      render: () => <Rate defaultValue={3} style={{ "--s-color-rate-star": "#eb2f96" } as never} />,
    },
  ],
  props: [
    {
      name: "allowClear",
      description: {
        zh: "是否允许再次点击后清除评分",
        en: "Allow clearing by re-clicking the current score",
      },
      type: "boolean",
      default: "true",
    },
    {
      name: "allowHalf",
      description: {
        zh: "是否允许半选（0.5 步长）",
        en: "Allow half-star selection (0.5 increments)",
      },
      type: "boolean",
      default: "false",
    },
    {
      name: "autoFocus",
      description: { zh: "挂载时自动获取焦点", en: "Focus the radiogroup on mount" },
      type: "boolean",
      default: "false",
    },
    {
      name: "character",
      description: {
        zh: "自定义评分字符或渲染函数",
        en: "Custom character node or render callback",
      },
      type: "JSX.Element | ((info: RateCharacterInfo) => JSX.Element)",
      default: "<StarFilledIcon />",
    },
    {
      name: "count",
      description: { zh: "star 总数", en: "Total number of stars" },
      type: "number",
      default: "5",
    },
    {
      name: "defaultValue",
      description: { zh: "默认值", en: "Initial rating value" },
      type: "number",
      default: "0",
    },
    {
      name: "disabled",
      description: { zh: "只读模式，无法交互", en: "Read-only mode; disables interaction" },
      type: "boolean",
      default: "false",
    },
    {
      name: "id",
      description: { zh: "根 ul 元素 id", en: "Native ul element id attribute" },
      type: "string",
      default: "-",
    },
    {
      name: "keyboard",
      description: { zh: "是否允许键盘方向键操作", en: "Enable keyboard arrow navigation" },
      type: "boolean",
      default: "true",
    },
    {
      name: "size",
      description: { zh: "评分图标尺寸", en: "Star size preset" },
      type: '"small" | "middle" | "large"',
      default: '"middle"',
    },
    {
      name: "tooltips",
      description: {
        zh: "自定义每项的悬浮提示文本数组",
        en: "Tooltip labels indexed by star position",
      },
      type: "string[]",
      default: "-",
    },
    {
      name: "value",
      description: { zh: "当前评分值（受控）", en: "Controlled rating value" },
      type: "number",
      default: "-",
    },
    {
      name: "onChange",
      description: { zh: "选择时的回调", en: "Callback invoked when value changes" },
      type: "(value: number) => void",
      default: "-",
    },
    {
      name: "onHoverChange",
      description: {
        zh: "鼠标悬浮经过星星或离开时触发（离开传 0）",
        en: "Callback invoked when hovering a star or leaving (0 on leave)",
      },
      type: "(value: number) => void",
      default: "-",
    },
    {
      name: "classes",
      description: { zh: "语义化插槽类名映射", en: "Semantic slot class names" },
      type: 'Partial<Record<"root" | "item", string>>',
      default: "-",
    },
    {
      name: "styles",
      description: { zh: "语义化插槽内联样式映射", en: "Semantic slot inline styles" },
      type: 'Partial<Record<"root" | "item", JSX.CSSProperties>>',
      default: "-",
    },
    {
      name: "class",
      description: { zh: "根元素自定义类名", en: "Additional class name on root ul" },
      type: "string",
      default: "-",
    },
    {
      name: "style",
      description: { zh: "根元素自定义样式", en: "Additional inline style on root ul" },
      type: "JSX.CSSProperties",
      default: "-",
    },
  ],
  extraTables: [
    {
      id: "rate-character-info",
      title: { zh: "RateCharacterInfo", en: "RateCharacterInfo" },
      description: {
        zh: "character 回调函数接收的参数对象（定义在 Rate.tsx 中，暂未从根入口 re-export）。",
        en: "Argument passed to the character render callback (defined in Rate.tsx; not currently re-exported from root index).",
      },
      props: [
        {
          name: "index",
          description: { zh: "从 0 开始的星星索引", en: "Zero-based star index" },
          type: "number",
          default: "-",
        },
        {
          name: "value",
          description: { zh: "当前已选分值", en: "Current rating value" },
          type: "number",
          default: "-",
        },
        {
          name: "disabled",
          description: { zh: "是否处于只读禁用状态", en: "Whether Rate is disabled" },
          type: "boolean",
          default: "false",
        },
        {
          name: "allowHalf",
          description: { zh: "是否开启了半星模式", en: "Whether allowHalf is enabled" },
          type: "boolean",
          default: "false",
        },
      ],
    },
  ],
  semanticSlots: [
    {
      slot: "root",
      description: {
        zh: "外层 ul 列表容器（.s-rate）",
        en: "Outer ul radiogroup container (.s-rate)",
      },
    },
    {
      slot: "item",
      description: {
        zh: "每个评分项 li 元素（.s-rate-star）",
        en: "Individual star li element (.s-rate-star)",
      },
    },
  ],
  designTokens: [
    {
      name: "--s-color-rate-star",
      description: { zh: "已选中星星与半星激活颜色", en: "Active filled and half-star color" },
      type: "color",
      default: "#fadb14 / #d89614",
    },
    {
      name: "--s-color-fill-secondary",
      description: { zh: "未选中背景星颜色", en: "Inactive star background color" },
      type: "color",
      default: "rgba(0,0,0,0.06) / rgba(255,255,255,0.12)",
    },
    {
      name: "--s-motion-ease-out-back",
      description: { zh: "悬浮放大过渡缓动曲线", en: "Hover scale transition easing" },
      type: "easing",
      default: "cubic-bezier(0.12, 0.4, 0.29, 1.46)",
    },
  ],
  faq: [
    {
      question: {
        zh: "只读展示小数评分（如 2.5）需要同时传 allowHalf 吗？",
        en: "Do I need allowHalf when displaying a fractional read-only score like 2.5?",
      },
      answer: {
        zh: "需要。组件内部仅在 allowHalf 为 true 时计算半星渲染态；否则 2.5 只会点亮前 2 颗整星。",
        en: "Yes. Half-star rendering is only activated when allowHalf is true; otherwise 2.5 displays only 2 full stars.",
      },
    },
    {
      question: {
        zh: "Rate 是否支持键盘操作与 RTL 方向？",
        en: "Does Rate support keyboard navigation and RTL?",
      },
      answer: {
        zh: "支持。聚焦后可使用方向键微调（开启 allowHalf 时步长 0.5）、Home 清零、End 设为满分；在 RTL 配置下会同步反转左右方向键与半星点击判定。",
        en: "Yes. Use Arrow keys (0.5 step when allowHalf), Home (0), and End (count). RTL direction reverses both left/right keys and half-star hit detection.",
      },
    },
  ],
};
