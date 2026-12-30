import { createSignal } from "solid-js";
import { Divider, Flex, message, Steps } from "@s-design/sui";
import { t } from "../../state";
import type { ComponentDoc } from "../types";

const UserSvg = () => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="2"
    stroke-linecap="round"
    stroke-linejoin="round"
  >
    <circle cx="12" cy="8" r="4" />
    <path d="M4 20c1.5-4 14.5-4 16 0" />
  </svg>
);

const ShieldSvg = () => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="2"
    stroke-linecap="round"
    stroke-linejoin="round"
  >
    <path d="M12 3 4 6v6c0 5 3.5 8.5 8 9 4.5-.5 8-4 8-9V6z" />
    <path d="m9 12 2 2 4-4" />
  </svg>
);

const CheckSvg = () => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="2"
    stroke-linecap="round"
    stroke-linejoin="round"
  >
    <circle cx="12" cy="12" r="9" />
    <path d="m8.5 12.5 2.5 2.5 4.5-5" />
  </svg>
);

export const stepsDoc: ComponentDoc = {
  name: "Steps",
  slug: "steps",
  category: "navigation",
  importName: "Steps",
  title: { zh: "步骤条", en: "Steps" },
  description: {
    zh: "引导用户按照流程完成任务的导航条。",
    en: "Steps is a navigation bar that guides users through the steps of a task.",
  },
  whenToUse: {
    zh: ["当任务复杂或者存在先后关系时，将其分解成一系列步骤，从而简化任务。"],
    en: ["When a given task is complicated or has a certain sequence, divide it into steps."],
  },
  howToUse: {
    description: {
      zh: "通过 items 与 current 驱动步骤展示，支持 default / dot / navigation / inline / panel 等多种形态及 filled / outlined 变体。",
      en: "Configure items and current with default, dot, navigation, inline, or panel layouts and filled/outlined variants.",
    },
    code: `import { Steps } from "@s-design/sui";

export function App() {
  return (
    <Steps
      current={1}
      items={[
        { title: "Finished", content: "This is a content." },
        { title: "In Progress", subTitle: "Left 00:00:08", content: "This is a content." },
        { title: "Waiting", content: "This is a content." },
      ]}
    />
  );
}`,
  },
  demos: [
    {
      id: "basic",
      title: { zh: "基本用法", en: "Basic" },
      description: { zh: "简单的步骤条。", en: "The most basic step bar." },
      code: `import { Steps } from "@s-design/sui";

export function Demo() {
  return (
    <Steps
      current={1}
      items={[
        { title: "Finished", content: "This is a description." },
        { title: "In Progress", subTitle: "Left 00:00:08", content: "This is a description." },
        { title: "Waiting", content: "This is a description." },
      ]}
    />
  );
}`,
      render: () => (
        <Flex vertical gap="large">
          <Steps
            current={1}
            items={[
              { title: "Finished", content: "This is a description." },
              {
                title: "In Progress",
                subTitle: "Left 00:00:08",
                content: "This is a description.",
              },
              { title: "Waiting", content: "This is a description." },
            ]}
          />
          <Steps
            size="small"
            current={1}
            items={[{ title: "Finished" }, { title: "In Progress" }, { title: "Waiting" }]}
          />
        </Flex>
      ),
    },
    {
      id: "error",
      title: { zh: "步骤运行错误", en: "Error status" },
      description: {
        zh: "使用 status 指定当前步骤的状态。",
        en: "Use status to specify error state.",
      },
      code: `import { Steps } from "@s-design/sui";

export function Demo() {
  return (
    <Steps
      current={1}
      status="error"
      items={[
        { title: "Finished", content: "This is a description." },
        { title: "In Process", content: "This is a description." },
        { title: "Waiting", content: "This is a description." },
      ]}
    />
  );
}`,
      render: () => (
        <Steps
          current={1}
          status="error"
          items={[
            { title: "Finished", content: "This is a description." },
            { title: "In Process", content: "This is a description." },
            { title: "Waiting", content: "This is a description." },
          ]}
        />
      ),
    },
    {
      id: "vertical",
      title: { zh: "竖直方向的步骤条", en: "Vertical" },
      description: {
        zh: "简单的竖直方向的步骤条（orientation='vertical'）。",
        en: "A simple vertical steps bar.",
      },
      code: `import { Steps } from "@s-design/sui";

export function Demo() {
  return (
    <Steps
      orientation="vertical"
      current={1}
      items={[
        { title: "Finished", content: "This is a description." },
        { title: "In Progress", content: "This is a description." },
        { title: "Waiting", content: "This is a description." },
      ]}
    />
  );
}`,
      render: () => (
        <Steps
          orientation="vertical"
          current={1}
          items={[
            { title: "Finished", content: "This is a description." },
            { title: "In Progress", content: "This is a description." },
            { title: "Waiting", content: "This is a description." },
          ]}
        />
      ),
    },
    {
      id: "clickable",
      title: { zh: "可点击", en: "Clickable" },
      description: {
        zh: "设置 onChange 后 Steps 变为可点击状态，支持键盘方向键与 Enter 切换。",
        en: "Setting onChange makes Steps clickable and keyboard navigable.",
      },
      code: `import { createSignal } from "solid-js";
import { Divider, Steps } from "@s-design/sui";

export function Demo() {
  const [current, setCurrent] = createSignal(0);
  const items = [
    { title: "Step 1", content: "First step content." },
    { title: "Step 2", content: "Second step content." },
    { title: "Step 3", content: "Third step content." },
  ];
  return (
    <>
      <Steps current={current()} onChange={setCurrent} items={items} />
      <Divider />
      <Steps current={current()} onChange={setCurrent} orientation="vertical" items={items} />
    </>
  );
}`,
      render: () => {
        const [current, setCurrent] = createSignal(0);
        const items = [
          { title: "Step 1", content: "First step content." },
          { title: "Step 2", content: "Second step content." },
          { title: "Step 3", content: "Third step content." },
        ];
        return (
          <>
            <Steps current={current()} onChange={setCurrent} items={items} />
            <Divider />
            <Steps current={current()} onChange={setCurrent} orientation="vertical" items={items} />
          </>
        );
      },
    },
    {
      id: "panel",
      title: { zh: "面板式步骤", en: "Panel Steps" },
      description: {
        zh: "面板类型的步骤条，支持 filled 与 outlined 两种变体。",
        en: "Panel style steps supporting filled and outlined variants.",
      },
      code: `import { createSignal } from "solid-js";
import { Flex, Steps } from "@s-design/sui";

export function Demo() {
  const [current, setCurrent] = createSignal(0);
  const items = [
    { title: "Step 1", subTitle: "00:00", content: "This is a content." },
    { title: "Step 2", status: "error" as const, content: "This is a content." },
    { title: "Step 3", content: "This is a content." },
  ];
  return (
    <Flex vertical gap="middle">
      <Steps type="panel" current={current()} onChange={setCurrent} items={items} />
      <Steps
        type="panel"
        variant="outlined"
        current={current()}
        onChange={setCurrent}
        items={items}
      />
    </Flex>
  );
}`,
      render: () => {
        const [current, setCurrent] = createSignal(0);
        const items = [
          { title: "Step 1", subTitle: "00:00", content: "This is a content." },
          { title: "Step 2", status: "error" as const, content: "This is a content." },
          { title: "Step 3", content: "This is a content." },
        ];
        return (
          <Flex vertical gap="middle">
            <Steps type="panel" current={current()} onChange={setCurrent} items={items} />
            <Steps
              type="panel"
              variant="outlined"
              current={current()}
              onChange={setCurrent}
              items={items}
            />
          </Flex>
        );
      },
    },
    {
      id: "icon",
      title: { zh: "带图标的步骤条", en: "With icon" },
      description: {
        zh: "通过 items.icon 自定义步骤图标。",
        en: "Customize icons via items.icon.",
      },
      code: `import { Steps } from "@s-design/sui";

export function Demo() {
  return (
    <Steps
      items={[
        { title: "Login", status: "finish" },
        { title: "Verification", status: "process" },
        { title: "Done", status: "wait" },
      ]}
    />
  );
}`,
      render: () => (
        <Steps
          items={[
            { title: "Login", status: "finish", icon: <UserSvg /> },
            { title: "Verification", status: "process", icon: <ShieldSvg /> },
            { title: "Done", status: "wait", icon: <CheckSvg /> },
          ]}
        />
      ),
    },
    {
      id: "title-placement",
      title: { zh: "标签放置位置与进度", en: "Title placement & progress" },
      description: {
        zh: "设置 titlePlacement='vertical' 将标题放在图标下方，并配合 percent 显示进度环。",
        en: "Vertical title placement with percent ring.",
      },
      code: `import { Steps } from "@s-design/sui";

export function Demo() {
  return (
    <Steps
      current={1}
      percent={65}
      titlePlacement="vertical"
      items={[
        { title: "Finished", content: "Done." },
        { title: "In Progress", content: "Uploading 65%." },
        { title: "Waiting", content: "Pending." },
      ]}
    />
  );
}`,
      render: () => (
        <Steps
          current={1}
          percent={65}
          titlePlacement="vertical"
          items={[
            { title: "Finished", content: "Done." },
            { title: "In Progress", content: "Uploading 65%." },
            { title: "Waiting", content: "Pending." },
          ]}
        />
      ),
    },
    {
      id: "progress-dot",
      title: { zh: "点状步骤条", en: "Dot Style" },
      description: {
        zh: "设置 progressDot 或 type='dot' 展示点状进度。",
        en: "Steps with progress dots.",
      },
      code: `import { Steps } from "@s-design/sui";

export function Demo() {
  return (
    <Steps
      progressDot
      current={1}
      items={[
        { title: "Finished", content: "This is a description." },
        { title: "In Progress", content: "This is a description." },
        { title: "Waiting", content: "This is a description." },
      ]}
    />
  );
}`,
      render: () => (
        <Steps
          progressDot
          current={1}
          items={[
            { title: "Finished", content: "This is a description." },
            { title: "In Progress", content: "This is a description." },
            { title: "Waiting", content: "This is a description." },
          ]}
        />
      ),
    },
    {
      id: "nav",
      title: { zh: "导航步骤", en: "Navigation Steps" },
      description: {
        zh: "设置 type='navigation' 呈现带箭头与底边高亮的导航步骤。",
        en: "Navigation style steps.",
      },
      code: `import { createSignal } from "solid-js";
import { Steps } from "@s-design/sui";

export function Demo() {
  const [current, setCurrent] = createSignal(0);
  return (
    <Steps
      type="navigation"
      size="small"
      current={current()}
      onChange={setCurrent}
      items={[
        { title: "Step 1", subTitle: "00:00:05", status: "finish", content: "This is a description." },
        { title: "Step 2", subTitle: "00:01:02", status: "process", content: "This is a description." },
        { title: "Step 3", status: "wait", content: "This is a description." },
      ]}
    />
  );
}`,
      render: () => {
        const [current, setCurrent] = createSignal(0);
        return (
          <Steps
            type="navigation"
            size="small"
            current={current()}
            onChange={setCurrent}
            items={[
              {
                title: "Step 1",
                subTitle: "00:00:05",
                status: "finish",
                content: "This is a description.",
              },
              {
                title: "Step 2",
                subTitle: "00:01:02",
                status: "process",
                content: "This is a description.",
              },
              { title: "Step 3", status: "wait", content: "This is a description." },
            ]}
          />
        );
      },
    },
    {
      id: "inline",
      title: { zh: "内联步骤", en: "Inline Steps" },
      description: {
        zh: "适合嵌入表格或紧凑区域的胶囊式步骤条。",
        en: "Compact inline pill steps.",
      },
      code: `import { Steps } from "@s-design/sui";

export function Demo() {
  return (
    <Steps
      type="inline"
      current={1}
      items={[
        { title: "Step 1", status: "finish" },
        { title: "Step 2", status: "process" },
        { title: "Step 3", status: "wait" },
      ]}
    />
  );
}`,
      render: () => (
        <Steps
          type="inline"
          current={1}
          offset={1}
          items={[
            { title: "Draft", status: "finish" },
            { title: "Review", status: "process" },
            { title: "Approved", status: "wait" },
          ]}
        />
      ),
    },
    {
      id: "inline-variant",
      title: { zh: "内联样式与变体组合", en: "Inline & Variant" },
      description: {
        zh: "对比 filled 与 outlined 两种图标变体及 maxCount 省略折叠。",
        en: "Compare filled vs outlined variants and maxCount collapsing.",
      },
      code: `import { Flex, Steps } from "@s-design/sui";

export function Demo() {
  const items = [
    { title: "Init" },
    { title: "Build" },
    { title: "Test" },
    { title: "Stage" },
    { title: "Deploy" },
  ];
  return (
    <Flex vertical gap="large">
      <Steps variant="outlined" current={2} items={items} />
      <Steps maxCount={4} current={2} items={items} />
    </Flex>
  );
}`,
      render: () => {
        const items = [
          { title: "Init" },
          { title: "Build" },
          { title: "Test" },
          { title: "Stage" },
          { title: "Deploy" },
        ];
        return (
          <Flex vertical gap="large">
            <Steps variant="outlined" current={2} items={items} />
            <Steps maxCount={4} current={2} items={items} />
          </Flex>
        );
      },
    },
    {
      id: "filled-icon",
      title: { zh: "填充样式下的自定义图标", en: "Filled variant with custom icons" },
      description: {
        zh: "使用 variant='filled' 配合 iconRender 自定义图标渲染。",
        en: "Filled variant combined with iconRender.",
      },
      code: `import { Steps } from "@s-design/sui";

export function Demo() {
  return (
    <Steps
      variant="filled"
      current={1}
      onChange={(i) => console.log("step", i)}
      items={[
        { title: "Account" },
        { title: "Security" },
        { title: "Complete" },
      ]}
    />
  );
}`,
      render: () => (
        <Steps
          variant="filled"
          current={1}
          onChange={(i) => message.info(`${t("切换到步骤", "Step")}: ${i}`)}
          iconRender={(ori, info) => (
            <span style={{ "font-weight": info.active ? "700" : "400" }}>{ori}</span>
          )}
          items={[
            { title: "Account", icon: <UserSvg /> },
            { title: "Security", icon: <ShieldSvg /> },
            { title: "Complete", icon: <CheckSvg /> },
          ]}
        />
      ),
    },
    {
      id: "style-class",
      title: { zh: "自定义语义结构的样式和类", en: "Custom semantic dom styling" },
      description: {
        zh: "通过 classes / styles（对象或函数）定制 root、item、itemIcon、itemTitle、itemContent 等语义槽。",
        en: "Customize root, item, itemIcon, itemTitle, itemContent slots.",
      },
      code: `import { Steps } from "@s-design/sui";

export function Demo() {
  return (
    <Steps
      current={1}
      styles={{
        itemTitle: { "font-weight": "600" },
        itemContent: { color: "var(--s-color-text-secondary)" },
        itemIcon: { "border-radius": "8px" },
      }}
      items={[
        { title: "First", content: "Prepare" },
        { title: "Second", content: "Execute" },
        { title: "Third", content: "Verify" },
      ]}
    />
  );
}`,
      render: () => (
        <Steps
          current={1}
          styles={({ props }) => ({
            itemTitle: { "font-weight": "600" },
            itemContent: {
              color:
                props.size === "small"
                  ? "var(--s-color-text-tertiary)"
                  : "var(--s-color-text-secondary)",
            },
            itemIcon: { "border-radius": "8px" },
          })}
          items={[
            { title: "First", content: "Prepare" },
            { title: "Second", content: "Execute" },
            { title: "Third", content: "Verify" },
          ]}
        />
      ),
    },
  ],
  props: [
    {
      name: "current",
      description: { zh: "当前步骤索引（从 0 开始）", en: "Current step index (0-based)" },
      type: "number",
      default: "0",
    },
    {
      name: "initial",
      description: { zh: "起始序号", en: "Initial step index" },
      type: "number",
      default: "0",
    },
    {
      name: "items",
      description: { zh: "步骤配置项", en: "Step item list" },
      type: "StepItem[]",
      default: "[]",
    },
    {
      name: "orientation",
      description: { zh: "步骤条方向（兼容 direction）", en: "Direction of steps" },
      type: '"horizontal" | "vertical"',
      default: '"horizontal"',
    },
    {
      name: "titlePlacement",
      description: { zh: "标签放置位置（兼容 labelPlacement）", en: "Title placement" },
      type: '"horizontal" | "vertical"',
      default: '"horizontal"',
    },
    {
      name: "size",
      description: { zh: "步骤条尺寸", en: "Size of steps" },
      type: '"default" | "medium" | "small"',
      default: '"default"',
    },
    {
      name: "status",
      description: { zh: "当前步骤状态", en: "Status of current step" },
      type: '"wait" | "process" | "finish" | "error"',
      default: '"process"',
    },
    {
      name: "type",
      description: { zh: "步骤条类型", en: "Type of steps" },
      type: '"default" | "dot" | "inline" | "navigation" | "panel"',
      default: '"default"',
    },
    {
      name: "variant",
      description: { zh: "样式变体", en: "Icon variant" },
      type: '"filled" | "outlined"',
      default: '"filled"',
    },
    {
      name: "progressDot",
      description: { zh: "点状步骤条或自定义渲染函数", en: "Dot mode or custom renderer" },
      type: "boolean | StepsProgressDotRender",
      default: "false",
    },
    {
      name: "iconRender",
      description: { zh: "自定义图标渲染", en: "Custom icon render function" },
      type: "(oriNode, info) => JSX.Element",
    },
    {
      name: "maxCount",
      description: {
        zh: "最大可见步骤数量（>= 3），超出折叠为省略号",
        en: "Max visible steps (>= 3)",
      },
      type: "number",
    },
    {
      name: "offset",
      description: { zh: "内联步骤偏移单元格", en: "Offset for inline steps" },
      type: "number",
      default: "0",
    },
    {
      name: "percent",
      description: { zh: "当前 process 步骤进度百分比", en: "Progress percentage ring" },
      type: "number",
    },
    {
      name: "responsive",
      description: { zh: "小屏自动转为垂直", en: "Auto vertical on xs viewport" },
      type: "boolean",
      default: "true",
    },
    {
      name: "classes",
      description: { zh: "语义化类名（对象或函数）", en: "Semantic class names" },
      type: "Resolvable<Record<StepsSlots, string>>",
    },
    {
      name: "styles",
      description: { zh: "语义化样式（对象或函数）", en: "Semantic inline styles" },
      type: "Resolvable<Record<StepsSlots, JSX.CSSProperties>>",
    },
    {
      name: "onChange",
      description: { zh: "点击步骤回调", en: "Callback when step clicked" },
      type: "(current: number) => void",
    },
  ],
  extraTables: [
    {
      id: "step-item",
      title: { zh: "StepItem", en: "StepItem" },
      props: [
        { name: "key", description: { zh: "唯一标识", en: "Unique key" }, type: "string | number" },
        { name: "title", description: { zh: "标题", en: "Step title" }, type: "JSX.Element" },
        {
          name: "subTitle",
          description: { zh: "子标题", en: "Step subtitle" },
          type: "JSX.Element",
        },
        {
          name: "content",
          description: {
            zh: "步骤详情内容（antdv-next 新名称）",
            en: "Step detail content (antdv-next)",
          },
          type: "JSX.Element",
        },
        {
          name: "description",
          description: { zh: "步骤详情描述（兼容别名）", en: "Step description (alias)" },
          type: "JSX.Element",
        },
        { name: "icon", description: { zh: "自定义图标", en: "Custom icon" }, type: "JSX.Element" },
        { name: "status", description: { zh: "步骤状态", en: "Step status" }, type: "StepStatus" },
        {
          name: "disabled",
          description: { zh: "是否禁用", en: "Disable click" },
          type: "boolean",
          default: "false",
        },
        {
          name: "onClick",
          description: { zh: "步骤点击回调", en: "Item click handler" },
          type: "(e: MouseEvent) => void",
        },
      ],
    },
  ],
  semanticSlots: [
    { slot: "root", description: { zh: "步骤条根节点", en: "Steps root element" } },
    { slot: "item", description: { zh: "单个步骤容器", en: "Step item container" } },
    { slot: "itemWrapper", description: { zh: "指示器与连接线容器", en: "Indicator wrapper" } },
    { slot: "itemIcon", description: { zh: "步骤图标圆圈", en: "Step icon circle" } },
    {
      slot: "icon",
      description: {
        zh: "步骤图标圆圈（itemIcon 兼容别名）",
        en: "Step icon circle (alias of itemIcon)",
      },
    },
    { slot: "itemRail", description: { zh: "步骤连接线", en: "Connector rail" } },
    {
      slot: "rail",
      description: {
        zh: "步骤连接线（itemRail 兼容别名）",
        en: "Connector rail (alias of itemRail)",
      },
    },
    { slot: "itemSection", description: { zh: "标题与内容区域", en: "Text section" } },
    {
      slot: "content",
      description: {
        zh: "标题与内容区域（itemSection 兼容别名）",
        en: "Text section (alias of itemSection)",
      },
    },
    { slot: "itemHeader", description: { zh: "标题行容器", en: "Header container" } },
    { slot: "itemTitle", description: { zh: "步骤标题", en: "Step title" } },
    {
      slot: "title",
      description: { zh: "步骤标题（itemTitle 兼容别名）", en: "Step title (alias of itemTitle)" },
    },
    { slot: "itemSubtitle", description: { zh: "步骤子标题", en: "Step subtitle" } },
    {
      slot: "subtitle",
      description: {
        zh: "步骤子标题（itemSubtitle 兼容别名）",
        en: "Step subtitle (alias of itemSubtitle)",
      },
    },
    { slot: "itemContent", description: { zh: "步骤描述内容", en: "Step description content" } },
    {
      slot: "description",
      description: {
        zh: "步骤描述内容（itemContent 兼容别名）",
        en: "Step description content (alias of itemContent)",
      },
    },
  ],
  designTokens: [
    {
      name: "--s-primary",
      description: { zh: "当前步骤与完成态主色", en: "Active/finish accent color" },
      type: "color",
      default: "#1677ff",
    },
    {
      name: "--s-error",
      description: { zh: "错误态步骤颜色", en: "Error step color" },
      type: "color",
      default: "#ff4d4f",
    },
  ],
  faq: [
    {
      question: {
        zh: "maxCount 小于 3 时会怎样？",
        en: "What happens if maxCount is less than 3?",
      },
      answer: {
        zh: "仅在 maxCount >= 3 且 steps 总数超过 maxCount 时生效，否则完整展示所有步骤。",
        en: "Ellipsis collapsing activates only when maxCount >= 3 and items.length > maxCount.",
      },
    },
  ],
};
