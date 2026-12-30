import { createSignal } from "solid-js";
import { Button, Flex, Segmented } from "@s-design/sui";
import { BellIcon, FileTextIcon, SearchIcon, SparklesIcon, UserIcon } from "@icons";
import { t } from "../../state";
import type { ComponentDoc } from "../types";

export const segmentedDoc: ComponentDoc = {
  name: "Segmented",
  slug: "segmented",
  category: "display",
  title: { zh: "分段控制器", en: "Segmented" },
  description: {
    zh: "带滑动高亮滑块的分段选择器，默认自适应内容宽度（fit-content），基于 ResizeObserver 动态测量并支持键盘方向键切换。",
    en: "Fit-content segmented control with ResizeObserver sliding thumb and full keyboard arrow navigation.",
  },
  whenToUse: {
    zh: [
      "用于展示 2–5 个互斥选项，让用户在同一视图内快速切换（如日/周/月、列表/卡片）。",
      "相比 Radio.Group，滑块动画更适合工具栏与筛选栏的轻量视图切换。",
      "支持 vertical 垂直排列与纯图标切换器。",
    ],
    en: [
      "To let users switch quickly among 2–5 mutually exclusive views such as Daily / Weekly / Monthly.",
      "When a sliding pill indicator suits toolbars or filters better than traditional radio buttons.",
      "Supports vertical stacks and compact icon-only switchers.",
    ],
  },
  howToUse: {
    description: {
      zh: "通过 options 传入字符串/数字数组或 SegmentedLabeledOption 对象数组，使用 value / onChange 实现受控切换。",
      en: "Pass string/number primitives or SegmentedLabeledOption objects to options, and control state with value and onChange.",
    },
    code: `import { createSignal } from "solid-js";
import { Segmented } from "@s-design/sui";

export function App() {
const [period, setPeriod] = createSignal("Weekly");

return (
  <Segmented
    options={["Daily", "Weekly", "Monthly"]}
    value={period()}
    onChange={(v) => setPeriod(String(v))}
  />
);
}`,
  },
  demos: [
    {
      id: "basic",
      title: { zh: "基础与通栏 Block", en: "Basic & Block" },
      description: {
        zh: "非 block 模式下宽度自然贴合选项，block 模式下等宽铺满父容器。",
        en: "Wraps tightly around labels by default or stretches evenly with block.",
      },
      code: `import { createSignal } from "solid-js";
import { Flex, Segmented } from "@s-design/sui";

export function SegmentedBasicBlockDemo() {
const [val, setVal] = createSignal("weekly");

return (
  <Flex vertical gap="middle">
    <Segmented
      value={val()}
      onChange={(v) => setVal(String(v))}
      options={[
        { label: "Daily", value: "daily" },
        { label: "Weekly", value: "weekly" },
        { label: "Monthly", value: "monthly" },
        { label: "Yearly", value: "yearly" },
      ]}
    />
    <Segmented
      block
      defaultValue="design"
      options={[
        { label: "Design", value: "design" },
        { label: "Build", value: "build" },
        { label: "Ship", value: "ship" },
      ]}
    />
  </Flex>
);
}`,
      render: () => {
        const [val, setVal] = createSignal("weekly");
        return (
          <Flex vertical gap="middle">
            <Segmented
              value={val()}
              onChange={(v) => setVal(String(v))}
              options={[
                { label: t("日", "Daily"), value: "daily" },
                { label: t("周", "Weekly"), value: "weekly" },
                { label: t("月", "Monthly"), value: "monthly" },
                { label: t("年", "Yearly"), value: "yearly" },
              ]}
            />
            <Segmented
              block
              defaultValue="design"
              options={[
                { label: t("设计", "Design"), value: "design" },
                { label: t("开发", "Build"), value: "build" },
                { label: t("发布", "Ship"), value: "ship" },
              ]}
            />
          </Flex>
        );
      },
    },
    {
      id: "disabled",
      title: { zh: "整体禁用与单项禁用", en: "Disabled" },
      description: {
        zh: "键盘导航自动跳过被禁用的选项。",
        en: "Keyboard arrow navigation skips disabled items automatically.",
      },
      code: `import { Flex, Segmented } from "@s-design/sui";

export function SegmentedDisabledDemo() {
return (
  <Flex vertical gap="middle">
    <Segmented disabled options={["Daily", "Weekly", "Monthly"]} defaultValue="Weekly" />
    <Segmented
      defaultValue="a"
      options={[
        { label: "Enabled A", value: "a" },
        { label: "Disabled B", value: "b", disabled: true },
        { label: "Enabled C", value: "c" },
      ]}
    />
  </Flex>
);
}`,
      render: () => (
        <Flex vertical gap="middle">
          <Segmented disabled options={["Daily", "Weekly", "Monthly"]} defaultValue="Weekly" />
          <Segmented
            defaultValue="a"
            options={[
              { label: "Enabled A", value: "a" },
              { label: "Disabled B", value: "b", disabled: true },
              { label: "Enabled C", value: "c" },
            ]}
          />
        </Flex>
      ),
    },
    {
      id: "dynamic",
      title: { zh: "动态追加选项", en: "Dynamic Options" },
      description: {
        zh: "动态增加选项后滑块位置保持精确对齐。",
        en: "Adding options preserves accurate thumb alignment.",
      },
      code: `import { createSignal } from "solid-js";
import { Button, Flex, Segmented } from "@s-design/sui";

export function SegmentedDynamicDemo() {
const [opts, setOpts] = createSignal(["Daily", "Weekly", "Monthly"]);
const [val, setVal] = createSignal("Daily");

return (
  <Flex vertical gap="small">
    <Segmented options={opts()} value={val()} onChange={(v) => setVal(String(v))} />
    <div>
      <Button
        size="small"
        disabled={opts().length >= 5}
        onClick={() => setOpts((p) => [...p, \`Q\${p.length - 2}\`])}
      >
        Add Option
      </Button>
    </div>
  </Flex>
);
}`,
      render: () => {
        const [opts, setOpts] = createSignal(["Daily", "Weekly", "Monthly"]);
        const [val, setVal] = createSignal("Daily");
        return (
          <Flex vertical gap="small">
            <Segmented options={opts()} value={val()} onChange={(v) => setVal(String(v))} />
            <div>
              <Button
                size="small"
                disabled={opts().length >= 5}
                onClick={() => setOpts((p) => [...p, `Q${p.length - 2}`])}
              >
                {t("追加选项", "Add Option")}
              </Button>
            </div>
          </Flex>
        );
      },
    },
    {
      id: "with-icon",
      title: { zh: "带图标与纯图标", en: "With Icons & Icon-Only" },
      description: {
        zh: "支持图标文字混排或紧凑纯图标切换器。",
        en: "Supports icon+label items and compact icon-only switchers.",
      },
      code: `import { Flex, Segmented } from "@s-design/sui";
import { BellIcon, FileTextIcon, SearchIcon, SparklesIcon, UserIcon } from "@icons";

export function SegmentedIconsDemo() {
return (
  <Flex gap="middle" wrap align="center">
    <Segmented
      defaultValue="list"
      options={[
        { value: "list", label: "List", icon: <FileTextIcon size={14} /> },
        { value: "search", label: "Search", icon: <SearchIcon size={14} /> },
        { value: "spark", label: "AI", icon: <SparklesIcon size={14} /> },
      ]}
    />
    <Segmented
      defaultValue="bell"
      options={[
        { value: "bell", icon: <BellIcon size={14} />, title: "Alerts" },
        { value: "user", icon: <UserIcon size={14} />, title: "Users" },
        { value: "spark", icon: <SparklesIcon size={14} />, title: "AI" },
      ]}
    />
  </Flex>
);
}`,
      render: () => (
        <Flex gap="middle" wrap align="center">
          <Segmented
            defaultValue="list"
            options={[
              { value: "list", label: t("列表", "List"), icon: <FileTextIcon size={14} /> },
              { value: "search", label: t("搜索", "Search"), icon: <SearchIcon size={14} /> },
              { value: "spark", label: t("智能", "AI"), icon: <SparklesIcon size={14} /> },
            ]}
          />
          <Segmented
            defaultValue="bell"
            options={[
              { value: "bell", icon: <BellIcon size={14} />, title: "Alerts" },
              { value: "user", icon: <UserIcon size={14} />, title: "Users" },
              { value: "spark", icon: <SparklesIcon size={14} />, title: "AI" },
            ]}
          />
        </Flex>
      ),
    },
    {
      id: "size",
      title: { zh: "三种尺寸与胶囊圆角", en: "Sizes & Round Shape" },
      description: {
        zh: '高度对齐 Antd 5：24px / 32px / 40px，支持 shape="round"。',
        en: "Heights match Antd 5 (24/32/40px) with optional round pill shape.",
      },
      code: `import { Flex, Segmented } from "@s-design/sui";

export function SegmentedSizesRoundDemo() {
return (
  <Flex vertical gap="middle">
    <Segmented size="small" options={["Small", "Compact", "Lite"]} />
    <Segmented size="middle" options={["Middle", "Default", "Auto"]} />
    <Segmented size="large" shape="round" options={["Large", "Comfort", "Wide"]} />
  </Flex>
);
}`,
      render: () => (
        <Flex vertical gap="middle">
          <Segmented size="small" options={["Small", "Compact", "Lite"]} />
          <Segmented size="middle" options={["Middle", "Default", "Auto"]} />
          <Segmented size="large" shape="round" options={["Large", "Comfort", "Wide"]} />
        </Flex>
      ),
    },
    {
      id: "block",
      title: { zh: "block 分段选择器", en: "Block Segmented" },
      description: {
        zh: "block 属性使其适合父元素宽度。",
        en: "block property will make the Segmented fit to its parent width.",
      },
      code: `import { Segmented } from "@s-design/sui";

export function SegmentedBlockDemo() {
  return <Segmented block options={["Daily", "Weekly", "Monthly", "Quarterly", "Yearly"]} />;
}`,
      render: () => (
        <Segmented block options={["Daily", "Weekly", "Monthly", "Quarterly", "Yearly"]} />
      ),
    },
    {
      id: "shape",
      title: { zh: "胶囊形状", en: "Round Shape" },
      description: {
        zh: '使用 shape="round" 展示圆润胶囊风格。',
        en: 'Use shape="round" for pill-shaped Segmented controls.',
      },
      code: `import { Segmented } from "@s-design/sui";

export function SegmentedShapeDemo() {
  return <Segmented shape="round" options={["Daily", "Weekly", "Monthly"]} />;
}`,
      render: () => <Segmented shape="round" options={["Daily", "Weekly", "Monthly"]} />,
    },
    {
      id: "custom",
      title: { zh: "自定义渲染", en: "Custom" },
      description: {
        zh: "自定义每一个 Segmented Item 的内容。",
        en: "Custom each Segmented item label.",
      },
      code: `import { Segmented } from "@s-design/sui";

export function SegmentedCustomDemo() {
  return (
    <Segmented
      options={[
        { value: "spring", label: <div><strong>Spring</strong></div> },
        { value: "summer", label: <div><strong>Summer</strong></div> },
        { value: "autumn", label: <div><strong>Autumn</strong></div> },
      ]}
    />
  );
}`,
      render: () => (
        <Segmented
          options={[
            { value: "spring", label: <strong>Spring</strong> },
            { value: "summer", label: <strong>Summer</strong> },
            { value: "autumn", label: <strong>Autumn</strong> },
          ]}
        />
      ),
    },
    {
      id: "icon-only",
      title: { zh: "只设置图标", en: "Icon only" },
      description: {
        zh: "仅传 icon 与 tooltip，适合紧凑工具栏。",
        en: "Icon-only options with tooltips for compact toolbars.",
      },
      code: `import { Segmented } from "@s-design/sui";
import { FileTextIcon, SearchIcon } from "@icons";

export function SegmentedIconOnlyDemo() {
  return (
    <Segmented
      options={[
        { value: "list", icon: <FileTextIcon size={14} />, tooltip: "List View" },
        { value: "search", icon: <SearchIcon size={14} />, tooltip: "Search View" },
      ]}
    />
  );
}`,
      render: () => (
        <Segmented
          options={[
            { value: "list", icon: <FileTextIcon size={14} />, tooltip: "List View" },
            { value: "search", icon: <SearchIcon size={14} />, tooltip: "Search View" },
          ]}
        />
      ),
    },
    {
      id: "with-name",
      title: { zh: "配合 name 使用", en: "With name" },
      description: {
        zh: "为内部单选按钮组指定原生 name 属性。",
        en: "Assign a native name attribute to the underlying radio inputs.",
      },
      code: `import { Segmented } from "@s-design/sui";

export function SegmentedWithNameDemo() {
  return <Segmented name="period" options={["Daily", "Weekly", "Monthly"]} />;
}`,
      render: () => <Segmented name="period" options={["Daily", "Weekly", "Monthly"]} />,
    },
    {
      id: "style-class",
      title: { zh: "自定义语义结构的样式和类", en: "Custom semantic styles & classes" },
      description: {
        zh: "通过 classes 和 styles 自定义 root、group、thumb、item、icon、label。",
        en: "Customize root, group, thumb, item, icon, and label semantic slots.",
      },
      code: `import { Segmented } from "@s-design/sui";

export function SegmentedStyleClassDemo() {
  return (
    <Segmented
      options={["Daily", "Weekly", "Monthly"]}
      styles={{
        root: { background: "var(--s-primary-bg)" },
        thumb: { background: "var(--s-primary)" },
        item: { "font-weight": 500 },
      }}
    />
  );
}`,
      render: () => (
        <Segmented
          options={["Daily", "Weekly", "Monthly"]}
          styles={{
            root: { background: "var(--s-primary-bg)" },
            thumb: { background: "var(--s-primary)" },
            item: { "font-weight": 500 },
          }}
        />
      ),
    },
    {
      id: "vertical",
      title: { zh: "垂直方向", en: "Vertical" },
      description: {
        zh: "聚焦后使用上下方向键切换选项。",
        en: "Supports Up/Down arrow navigation when vertical.",
      },
      code: `import { Segmented } from "@s-design/sui";
import { BellIcon, FileTextIcon, UserIcon } from "@icons";

export function SegmentedVerticalDemo() {
return (
  <Segmented
    vertical
    defaultValue="overview"
    options={[
      { label: "Overview", value: "overview", icon: <FileTextIcon size={14} /> },
      { label: "Alerts", value: "alerts", icon: <BellIcon size={14} /> },
      { label: "Members", value: "members", icon: <UserIcon size={14} /> },
    ]}
  />
);
}`,
      render: () => (
        <Segmented
          vertical
          defaultValue="overview"
          options={[
            { label: t("总览", "Overview"), value: "overview", icon: <FileTextIcon size={14} /> },
            { label: t("提醒", "Alerts"), value: "alerts", icon: <BellIcon size={14} /> },
            { label: t("成员", "Members"), value: "members", icon: <UserIcon size={14} /> },
          ]}
        />
      ),
    },
  ],
  props: [
    {
      name: "options",
      description: { zh: "选项数据数组", en: "Array of option values or labeled objects" },
      type: "Array<T | SegmentedLabeledOption<T>>",
    },
    {
      name: "value",
      description: { zh: "当前选中的值（受控）", en: "Controlled selected value" },
      type: "string | number",
    },
    {
      name: "defaultValue",
      description: {
        zh: "默认选中的值（未传时取首项）",
        en: "Initial selected value (defaults to first option)",
      },
      type: "string | number",
    },
    {
      name: "onChange",
      description: { zh: "选项变化时的回调函数", en: "Callback invoked when selection changes" },
      type: "(value: T) => void",
    },
    {
      name: "size",
      description: { zh: "控件尺寸（24 / 32 / 40px）", en: "Control size (24 / 32 / 40px)" },
      type: "'small' | 'middle' | 'large'",
      default: "'middle'",
    },
    {
      name: "block",
      description: {
        zh: "将宽度调整为父元素宽度并等分各选项",
        en: "Fit width to parent container with equal-width options",
      },
      type: "boolean",
      default: "false",
    },
    {
      name: "disabled",
      description: { zh: "是否整体禁用", en: "Disable all options" },
      type: "boolean",
      default: "false",
    },
    {
      name: "vertical",
      description: { zh: "是否垂直排列", en: "Arrange options vertically" },
      type: "boolean",
      default: "false",
    },
    {
      name: "shape",
      description: { zh: "外观形状（默认矩形或胶囊圆角）", en: "Default or round pill shape" },
      type: "'default' | 'round'",
      default: "'default'",
    },
    {
      name: "name",
      description: {
        zh: "类型声明中预留的表单分组名称（当前实现未渲染到 DOM）",
        en: "Declared in SegmentedProps type (not currently forwarded to DOM)",
      },
      type: "string",
    },
    {
      name: "classes",
      description: { zh: "语义化插槽类名映射", en: "Semantic class names map" },
      type: "SemanticClassNames<SegmentedSlots>",
    },
    {
      name: "styles",
      description: { zh: "语义化插槽样式映射", en: "Semantic inline styles map" },
      type: "SemanticStyles<SegmentedSlots>",
    },
  ],
  extraTables: [
    {
      id: "segmented-labeled-option",
      title: { zh: "SegmentedLabeledOption", en: "SegmentedLabeledOption" },
      props: [
        {
          name: "value",
          description: { zh: "选项唯一值", en: "Unique option value" },
          type: "string | number",
        },
        {
          name: "label",
          description: { zh: "选项显示文本或节点", en: "Label content for the option" },
          type: "JSX.Element",
        },
        {
          name: "icon",
          description: { zh: "前置图标节点", en: "Icon element rendered before the label" },
          type: "JSX.Element",
        },
        {
          name: "disabled",
          description: { zh: "是否禁用该选项", en: "Whether this option is disabled" },
          type: "boolean",
          default: "false",
        },
        {
          name: "class",
          description: { zh: "选项按钮自定义类名", en: "Custom class name on the option button" },
          type: "string",
        },
        {
          name: "title",
          description: {
            zh: "选项按钮原生 title 提示",
            en: "Native title attribute on the option button",
          },
          type: "string",
        },
      ],
    },
  ],
  semanticSlots: [
    {
      slot: "root",
      description: { zh: "根容器 (.s-segmented)", en: "Outer container (.s-segmented)" },
    },
    {
      slot: "group",
      description: {
        zh: "radiogroup 容器 (.s-segmented-group)",
        en: "Radio group wrapper (.s-segmented-group)",
      },
    },
    {
      slot: "thumb",
      description: {
        zh: "滑动高亮背景 (.s-segmented-thumb)",
        en: "Sliding indicator pill (.s-segmented-thumb)",
      },
    },
    {
      slot: "item",
      description: {
        zh: "选项按钮 (.s-segmented-item)",
        en: "Option button (.s-segmented-item)",
      },
    },
    {
      slot: "icon",
      description: {
        zh: "选项图标 (.s-segmented-item-icon)",
        en: "Option icon (.s-segmented-item-icon)",
      },
    },
    {
      slot: "label",
      description: {
        zh: "选项标签 (.s-segmented-item-label)",
        en: "Option text (.s-segmented-item-label)",
      },
    },
  ],
  designTokens: [
    {
      name: "--s-color-fill-secondary",
      description: { zh: "Segmented 轨道背景色", en: "Segmented track background" },
      type: "color",
      default: "rgba(0, 0, 0, 0.06) / rgba(255, 255, 255, 0.12) (dark)",
    },
    {
      name: "--s-color-bg-container",
      description: { zh: "亮色模式滑块背景色", en: "Light mode sliding thumb background" },
      type: "color",
      default: "#ffffff",
    },
    {
      name: "--s-color-bg-elevated",
      description: { zh: "暗色模式滑块背景色", en: "Dark mode sliding thumb background" },
      type: "color",
      default: "#1f1f1f",
    },
    {
      name: "--s-color-bg-text-hover",
      description: { zh: "未选中选项悬停背景色", en: "Hover fill for unselected items" },
      type: "color",
      default: "rgba(0, 0, 0, 0.06) / rgba(255, 255, 255, 0.12) (dark)",
    },
    {
      name: "--s-color-text-secondary",
      description: { zh: "未选中选项文字色", en: "Unselected option text color" },
      type: "color",
      default: "rgba(0, 0, 0, 0.65) / rgba(255, 255, 255, 0.65) (dark)",
    },
    {
      name: "--s-color-text",
      description: { zh: "选中项与悬停文字色", en: "Selected and hovered item text color" },
      type: "color",
      default: "rgba(0, 0, 0, 0.88) / rgba(255, 255, 255, 0.85) (dark)",
    },
    {
      name: "--s-radius",
      description: { zh: "轨道圆角", en: "Track border radius" },
      type: "px",
      default: "6px",
    },
    {
      name: "--s-radius-sm",
      description: { zh: "选项与滑块圆角", en: "Option and thumb border radius" },
      type: "px",
      default: "4px",
    },
    {
      name: "--s-control-height-sm",
      description: { zh: "small 尺寸外框高度", en: "Small size outer height" },
      type: "px",
      default: "24px",
    },
    {
      name: "--s-control-height",
      description: { zh: "middle 尺寸外框高度", en: "Middle size outer height" },
      type: "px",
      default: "32px",
    },
    {
      name: "--s-control-height-lg",
      description: { zh: "large 尺寸外框高度", en: "Large size outer height" },
      type: "px",
      default: "40px",
    },
  ],
  faq: [
    {
      question: {
        zh: "动态增加选项或调整浏览器窗口大小时滑块会错位吗？",
        en: "Will the sliding thumb misalign when options change or the container resizes?",
      },
      answer: {
        zh: "不会。Segmented 内部通过 useResizeObserver 监听容器尺寸变化，并在选项/方向/尺寸变更后通过 requestAnimationFrame 重新测量选中按钮的位置。",
        en: "No. Segmented tracks container size changes via useResizeObserver and re-measures the active item on option, orientation, or size updates.",
      },
    },
  ],
};
