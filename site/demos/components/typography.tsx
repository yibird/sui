import { createSignal } from "solid-js";
import { Flex, Segmented, Space, Switch, Typography } from "@s-design/sui";
import { CheckIcon, CopyIcon, EditIcon, LinkIcon } from "@icons";
import { t } from "../../state";
import type { ComponentDoc } from "../types";

const { Title, Paragraph, Text, Link } = Typography;

const LONG_ARTICLE =
  "Ant Design, a design language for background applications, is refined by Ant UED Team. " +
  "It helps designers and developers build consistent, accessible, and high-efficiency enterprise interfaces " +
  "with carefully crafted typography scales, predictable spacing rhythms, and resilient responsive layouts " +
  "across light, dark, and compact density modes.";

export const typographyDoc: ComponentDoc = {
  name: "Typography",
  slug: "typography",
  category: "general",
  importName: "Typography",
  subComponents: ["Typography.Title", "Typography.Text", "Typography.Paragraph", "Typography.Link"],
  title: { zh: "排版", en: "Typography" },
  description: {
    zh: "文本的基本格式，提供标题、段落、行内文本与链接等语义化排版组件，并内置闪烁加载态、可编辑、一键复制与多行省略能力。",
    en: "Basic text writing component providing headings, paragraphs, inline text, and links with shimmer, editing, copying, and ellipsis.",
  },
  whenToUse: {
    zh: [
      "需要展示标题、段落、代码片段、快捷键或状态色文本等基础排版内容时。",
      "需要让文本支持闪烁等待态、行内编辑、一键复制或带展开/收起的省略时。",
      "需要统一管理中英文混合排版字号、行高与深浅色主题对比度时。",
    ],
    en: [
      "When displaying headings, paragraphs, code snippets, keyboard shortcuts, or semantic status text.",
      "When text needs shimmer state, inline editing, one-click copying, or expandable ellipsis.",
      "When consistent font scales, line heights, and light/dark contrast are needed across pages.",
    ],
  },
  howToUse: {
    description: {
      zh: "通过 Typography 及其子组件 Title、Paragraph、Text、Link 组织页面文案。",
      en: "Compose structured page copy using Typography and its Title, Paragraph, Text, and Link sub-components.",
    },
    code: `import { Typography } from "@s-design/sui";

const { Title, Paragraph, Text, Link } = Typography;

export function App() {
  return (
    <Typography>
      <Title level={2}>Introduction</Title>
      <Paragraph>
        In enterprise design systems, <Text strong>clear hierarchy</Text> reduces scanning cost.
        See the <Link href="#design-tokens">token specification</Link> for details.
      </Paragraph>
    </Typography>
  );
}`,
  },
  demos: [
    {
      id: "basic",
      title: { zh: "基本", en: "Basic" },
      description: {
        zh: "展示完整的文档排版结构，包含多级标题、段落、高亮文本与内联链接。",
        en: "Complete article layout combining headings, paragraphs, decorated inline text, and links.",
      },
      code: `import { Typography } from "@s-design/sui";
const { Title, Paragraph, Text, Link } = Typography;

export function BasicDemo() {
  return (
    <Typography>
      <Title level={2}>Introduction</Title>
      <Paragraph>
        Enterprise applications rely on clear hierarchy and predictable density.{" "}
        <Text strong>Typography</Text> ships semantic headings, paragraphs, inline styles, and built-in actions.
      </Paragraph>
      <Paragraph>
        Press <Text keyboard>Ctrl</Text> + <Text keyboard>K</Text> to search, or customize <Text code>ConfigProvider</Text>.{" "}
        <Link href="#/docs/installation">Getting Started</Link>
      </Paragraph>
    </Typography>
  );
}`,
      render: () => (
        <Typography>
          <Title level={2}>{t("设计规范简介", "Introduction")}</Title>
          <Paragraph>
            {t(
              "中后台产品需要清晰的信息层级与稳定的视觉密度。",
              "Enterprise applications rely on clear hierarchy and predictable density. "
            )}
            <Text strong>Typography</Text>{" "}
            {t(
              "内置语义化标题、段落、行内样式以及编辑、复制与省略交互。",
              "ships semantic headings, paragraphs, inline styles, and built-in actions."
            )}
          </Paragraph>
          <Paragraph>
            {t("按下 ", "Press ")}
            <Text keyboard>Ctrl</Text> + <Text keyboard>K</Text>{" "}
            {t("快速检索组件，或在 ", "to search, or customize ")}
            <Text code>ConfigProvider</Text>
            {t(" 中自定义主题变量。查看 ", ". ")}
            <Link href="#/docs/installation">{t("快速开始文档", "Getting Started Guide")}</Link>
          </Paragraph>
        </Typography>
      ),
    },
    {
      id: "title",
      title: { zh: "标题组件", en: "Title Component" },
      description: {
        zh: "Typography.Title 支持 level 1 至 5。",
        en: "Typography.Title supports levels 1 through 5.",
      },
      code: `import { Typography } from "@s-design/sui";
const { Title } = Typography;

export function TitleDemo() {
  return (
    <div>
      <Title level={1}>h1. SUI Design System</Title>
      <Title level={2}>h2. SUI Design System</Title>
      <Title level={3}>h3. SUI Design System</Title>
      <Title level={4}>h4. SUI Design System</Title>
      <Title level={5}>h5. SUI Design System</Title>
    </div>
  );
}`,
      render: () => (
        <div>
          <Title level={1}>h1. SUI Design System</Title>
          <Title level={2}>h2. SUI Design System</Title>
          <Title level={3}>h3. SUI Design System</Title>
          <Title level={4}>h4. SUI Design System</Title>
          <Title level={5}>h5. SUI Design System</Title>
        </div>
      ),
    },
    {
      id: "text",
      title: { zh: "文本与超链接组件", en: "Text and Link Component" },
      description: {
        zh: "通过 type、disabled、mark、code、keyboard、underline、delete、strong、italic 组合不同视觉语义。",
        en: "Combine semantic colors and inline text decorations.",
      },
      code: `import { Space, Typography } from "@s-design/sui";
const { Text, Link } = Typography;

export function TextDemo() {
  return (
    <Space orientation="vertical" size="small">
      <Text>SUI Design (default)</Text>
      <Text type="secondary">SUI Design (secondary)</Text>
      <Text type="success">SUI Design (success)</Text>
      <Text type="warning">SUI Design (warning)</Text>
      <Text type="danger">SUI Design (danger)</Text>
      <Text disabled>SUI Design (disabled)</Text>
      <Text mark>SUI Design (mark)</Text>
      <Text code>SUI Design (code)</Text>
      <Text keyboard>SUI Design (keyboard)</Text>
      <Text underline>SUI Design (underline)</Text>
      <Text delete>SUI Design (delete)</Text>
      <Text strong>SUI Design (strong)</Text>
      <Text italic>SUI Design (italic)</Text>
      <Link href="https://www.antdv-next.com/" target="_blank">SUI Link</Link>
      <Link href="https://www.antdv-next.com/" disabled>SUI Link (disabled)</Link>
    </Space>
  );
}`,
      render: () => (
        <Space orientation="vertical" size="small">
          <Text>SUI Design (default)</Text>
          <Text type="secondary">SUI Design (secondary)</Text>
          <Text type="success">SUI Design (success)</Text>
          <Text type="warning">SUI Design (warning)</Text>
          <Text type="danger">SUI Design (danger)</Text>
          <Text disabled>SUI Design (disabled)</Text>
          <Text mark>SUI Design (mark)</Text>
          <Text code>SUI Design (code)</Text>
          <Text keyboard>SUI Design (keyboard)</Text>
          <Text underline>SUI Design (underline)</Text>
          <Text delete>SUI Design (delete)</Text>
          <Text strong>SUI Design (strong)</Text>
          <Text italic>SUI Design (italic)</Text>
          <Link href="https://www.antdv-next.com/" target="_blank">
            <span style={{ display: "inline-flex", "align-items": "center", gap: "4px" }}>
              <LinkIcon size={13} />
              SUI Link (external)
            </span>
          </Link>
          <Link href="https://www.antdv-next.com/" disabled>
            SUI Link (disabled)
          </Link>
        </Space>
      ),
    },
    {
      id: "shimmer",
      title: { zh: "闪烁文字", en: "Shimmer Text" },
      description: {
        zh: "通过 shimmer 开启文字光泽扫过动画，常用于“正在思考/加载”提示。",
        en: "Shimmering text animation commonly used for thinking or loading indicators.",
      },
      code: `import { Space, Typography } from "@s-design/sui";
const { Text, Title } = Typography;

export function ShimmerDemo() {
  return (
    <Space orientation="vertical" size="small">
      <Text shimmer>Thinking...</Text>
      <Text shimmer={{ duration: 0.8 }} type="secondary">Generating response...</Text>
      <Title level={4} shimmer>Loading Workspace</Title>
    </Space>
  );
}`,
      render: () => (
        <Space orientation="vertical" size="small">
          <Text shimmer>{t("正在思考...", "Thinking...")}</Text>
          <Text shimmer={{ duration: 0.8 }} type="secondary">
            {t("正在生成内容...", "Generating response...")}
          </Text>
          <Title level={4} shimmer>
            {t("正在加载工作区", "Loading Workspace")}
          </Title>
        </Space>
      ),
    },
    {
      id: "editable",
      title: { zh: "可编辑", en: "Editable" },
      description: {
        zh: "支持行内编辑、自定义图标与提示、triggerType、autoSize、maxLength 与 enterIcon。",
        en: "Inline editing with custom icon, tooltip, triggerType, autoSize, maxLength, and enterIcon.",
      },
      code: `import { createSignal } from "solid-js";
import { Space, Typography } from "@s-design/sui";
import { CheckIcon, EditIcon } from "@icons";
const { Paragraph } = Typography;

export function EditableDemo() {
  const [text, setText] = createSignal("This is an editable text.");
  const [custom, setCustom] = createSignal("Click icon or text to edit.");
  return (
    <Space orientation="vertical" size="middle" style={{ width: "100%" }}>
      <Paragraph editable={{ onChange: setText }}>{text()}</Paragraph>
      <Paragraph
        editable={{
          icon: <EditIcon size={14} />,
          tooltip: "Click to edit",
          triggerType: ["icon", "text"],
          enterIcon: <CheckIcon size={13} />,
          autoSize: { minRows: 1, maxRows: 3 },
          onChange: setCustom,
        }}
      >
        {custom()}
      </Paragraph>
    </Space>
  );
}`,
      render: () => {
        const [text, setText] = createSignal("This is an editable text.");
        const [custom, setCustom] = createSignal("Click icon or text to edit.");
        return (
          <Space orientation="vertical" size="middle" style={{ width: "100%" }}>
            <Paragraph editable={{ onChange: setText }}>{text()}</Paragraph>
            <Paragraph
              editable={{
                icon: <EditIcon size={14} />,
                tooltip: t("点击编辑文案", "Click to edit"),
                triggerType: ["icon", "text"],
                enterIcon: <CheckIcon size={13} />,
                autoSize: { minRows: 1, maxRows: 3 },
                onChange: setCustom,
              }}
            >
              {custom()}
            </Paragraph>
          </Space>
        );
      },
    },
    {
      id: "copyable",
      title: { zh: "可复制", en: "Copyable" },
      description: {
        zh: "支持一键复制文本、自定义复制内容、自定义图标与提示语。",
        en: "One-click clipboard copy with custom payload, icons, and tooltips.",
      },
      code: `import { Space, Typography } from "@s-design/sui";
import { CheckIcon, CopyIcon } from "@icons";
const { Paragraph } = Typography;

export function CopyableDemo() {
  return (
    <Space orientation="vertical" size="small">
      <Paragraph copyable>This is a copyable text.</Paragraph>
      <Paragraph copyable={{ text: "Hello, SUI!" }}>Replace copy text.</Paragraph>
      <Paragraph
        copyable={{
          icon: [<CopyIcon size={14} />, <CheckIcon size={14} />],
          tooltips: ["Click here", "You clicked!!"],
        }}
      >
        Custom copy icon and tooltips.
      </Paragraph>
    </Space>
  );
}`,
      render: () => (
        <Space orientation="vertical" size="small">
          <Paragraph copyable>This is a copyable text.</Paragraph>
          <Paragraph copyable={{ text: "Hello, SUI!" }}>Replace copy text.</Paragraph>
          <Paragraph
            copyable={{
              icon: [<CopyIcon size={14} />, <CheckIcon size={14} />],
              tooltips: ["Click here", "You clicked!!"],
            }}
          >
            Custom copy icon and tooltips.
          </Paragraph>
        </Space>
      ),
    },
    {
      id: "ellipsis",
      title: { zh: "省略号", en: "Ellipsis" },
      description: {
        zh: "单行或多行自动溢出省略，可配置 expandable 与 tooltip。",
        en: "Single and multi-line ellipsis with optional expansion and tooltip.",
      },
      code: `import { Flex, Typography } from "@s-design/sui";
const { Paragraph } = Typography;

export function EllipsisDemo() {
  return (
    <Flex vertical gap="middle" style={{ "max-width": "480px" }}>
      <Paragraph ellipsis>
        {longText}
      </Paragraph>
      <Paragraph ellipsis={{ rows: 2, expandable: true, tooltip: true }}>
        {longText}
      </Paragraph>
    </Flex>
  );
}`,
      render: () => (
        <Flex vertical gap="middle" style={{ "max-width": "480px" }}>
          <Paragraph ellipsis>{LONG_ARTICLE}</Paragraph>
          <Paragraph ellipsis={{ rows: 2, expandable: true, tooltip: true }}>
            {LONG_ARTICLE}
          </Paragraph>
        </Flex>
      ),
    },
    {
      id: "ellipsis-controlled",
      title: { zh: "受控省略展开/收起", en: "Controlled Ellipsis" },
      description: {
        zh: '使用 expanded、onExpand 与 expandable="collapsible" 受控切换展开与收起。',
        en: 'Control ellipsis expansion externally with expanded, onExpand, and expandable="collapsible".',
      },
      code: `import { createSignal } from "solid-js";
import { Flex, Segmented, Space, Switch, Typography } from "@s-design/sui";
const { Paragraph } = Typography;

export function ControlledEllipsisDemo() {
  const [expanded, setExpanded] = createSignal(false);
  const [rows, setRows] = createSignal(2);
  return (
    <Flex vertical gap="middle" style={{ "max-width": "480px" }}>
      <Space wrap>
        <span>Expanded:</span>
        <Switch checked={expanded()} onChange={setExpanded} />
        <Segmented
          size="small"
          value={String(rows())}
          onChange={(v) => setRows(Number(v))}
          options={["1", "2", "3"]}
        />
      </Space>
      <Paragraph
        ellipsis={{
          rows: rows(),
          expandable: "collapsible",
          expanded: expanded(),
          onExpand: (_, info) => setExpanded(info.expanded),
        }}
      >
        {longText}
      </Paragraph>
    </Flex>
  );
}`,
      render: () => {
        const [expanded, setExpanded] = createSignal(false);
        const [rows, setRows] = createSignal(2);
        return (
          <Flex vertical gap="middle" style={{ "max-width": "480px" }}>
            <Space wrap>
              <span>{t("展开状态：", "Expanded:")}</span>
              <Switch checked={expanded()} onChange={setExpanded} />
              <Segmented
                size="small"
                value={String(rows())}
                onChange={(v) => setRows(Number(v))}
                options={["1", "2", "3"]}
              />
            </Space>
            <Paragraph
              ellipsis={{
                rows: rows(),
                expandable: "collapsible",
                expanded: expanded(),
                onExpand: (_, info) => setExpanded(info.expanded),
              }}
            >
              {LONG_ARTICLE}
            </Paragraph>
          </Flex>
        );
      },
    },
    {
      id: "ellipsis-middle",
      title: { zh: "省略中间", en: "Ellipsis from middle" },
      description: {
        zh: "通过 suffix 保留尾部关键信息，适合文件名、哈希或路径展示。",
        en: "Preserve trailing suffix text when truncating long filenames or paths.",
      },
      code: `import { Typography } from "@s-design/sui";
const { Text } = Typography;

export function EllipsisMiddleDemo() {
  return (
    <div style={{ "max-width": "280px" }}>
      <Text ellipsis={{ suffix: "design-tokens-v6.json" }}>
        /packages/ui/themes/enterprise/light-and-dark/
      </Text>
    </div>
  );
}`,
      render: () => (
        <div style={{ "max-width": "280px" }}>
          <Text ellipsis={{ suffix: "design-tokens-v6.json" }}>
            /packages/ui/themes/enterprise/light-and-dark/
          </Text>
        </div>
      ),
    },
    {
      id: "suffix",
      title: { zh: "后缀", en: "Suffix" },
      description: {
        zh: "在省略文本后附加固定后缀（suffix）与自定义展开符号（symbol），并演示语义插槽。",
        en: "Append a fixed suffix and custom expand/collapse symbol alongside semantic slot styling.",
      },
      code: `import { Typography } from "@s-design/sui";
const { Paragraph } = Typography;

export function SuffixDemo() {
  return (
    <Paragraph
      style={{ "max-width": "480px" }}
      ellipsis={{
        rows: 2,
        expandable: "collapsible",
        suffix: " -- William Shakespeare",
        symbol: (expanded) => (expanded ? "Collapse" : "Read more"),
      }}
      classes={{ root: "typo-demo-root", action: "typo-demo-action" }}
      styles={{ expand: { "font-weight": 600 } }}
    >
      To be, or not to be, that is a question: Whether it is nobler in the mind to suffer
      the slings and arrows of outrageous fortune, or to take arms against a sea of troubles.
    </Paragraph>
  );
}`,
      render: () => (
        <Paragraph
          style={{ "max-width": "480px" }}
          ellipsis={{
            rows: 2,
            expandable: "collapsible",
            suffix: " -- William Shakespeare",
            symbol: (expanded) => (expanded ? t("收起", "Collapse") : t("阅读更多", "Read more")),
          }}
          classes={{ root: "typo-demo-root", action: "typo-demo-action" }}
          styles={{ expand: { "font-weight": 600 } }}
        >
          To be, or not to be, that is a question: Whether it is nobler in the mind to suffer the
          slings and arrows of outrageous fortune, or to take arms against a sea of troubles, and by
          opposing end them.
        </Paragraph>
      ),
    },
  ],
  props: [
    {
      name: "type",
      description: { zh: "文本类型语义色", en: "Semantic text type" },
      type: '"secondary" | "success" | "warning" | "danger"',
    },
    {
      name: "direction",
      description: { zh: "方向控制", en: "Text direction" },
      type: '"ltr" | "rtl"',
    },
    {
      name: "disabled",
      description: { zh: "禁用文本", en: "Disabled content" },
      type: "boolean",
      default: "false",
    },
    {
      name: "mark",
      description: { zh: "标记高亮", en: "Marked style" },
      type: "boolean",
      default: "false",
    },
    {
      name: "code",
      description: { zh: "代码样式", en: "Code style" },
      type: "boolean",
      default: "false",
    },
    {
      name: "keyboard",
      description: { zh: "键盘样式", en: "Keyboard style" },
      type: "boolean",
      default: "false",
    },
    {
      name: "underline",
      description: { zh: "下划线样式", en: "Underlined style" },
      type: "boolean",
      default: "false",
    },
    {
      name: "delete",
      description: { zh: "删除线样式", en: "Deleted style" },
      type: "boolean",
      default: "false",
    },
    {
      name: "strong",
      description: { zh: "加粗", en: "Bold style" },
      type: "boolean",
      default: "false",
    },
    {
      name: "italic",
      description: { zh: "斜体", en: "Italic style" },
      type: "boolean",
      default: "false",
    },
    {
      name: "shimmer",
      description: { zh: "闪烁文字动画效果", en: "Shimmer loading text effect" },
      type: "boolean | { duration?: number | [number, number] }",
      default: "false",
    },
    {
      name: "copyable",
      description: { zh: "可复制配置", en: "Copyable config" },
      type: "boolean | CopyConfig",
      default: "false",
    },
    {
      name: "editable",
      description: { zh: "可编辑配置", en: "Editable config" },
      type: "boolean | EditConfig",
      default: "false",
    },
    {
      name: "ellipsis",
      description: { zh: "自动溢出省略配置（含 onEllipsis / onExpand）", en: "Ellipsis config" },
      type: "boolean | EllipsisConfig",
      default: "false",
    },
    {
      name: "actions",
      description: { zh: "操作区位置配置", en: "Actions placement config" },
      type: '{ placement?: "start" | "end" }',
    },
    {
      name: "classes",
      description: {
        zh: "语义化插槽类名映射（支持对象或函数）",
        en: "Semantic slot class name map (object or function)",
      },
      type: "Resolvable<SemanticClassNames<TypographySlots>>",
    },
    {
      name: "styles",
      description: {
        zh: "语义化插槽行内样式映射（支持对象或函数）",
        en: "Semantic slot inline style map (object or function)",
      },
      type: "Resolvable<SemanticStyles<TypographySlots>>",
    },
  ],
  semanticSlots: [
    { slot: "root", description: { zh: "排版根元素", en: "Root element" } },
    { slot: "actions", description: { zh: "操作按钮容器", en: "Actions container" } },
    {
      slot: "action",
      description: { zh: "所有操作按钮通用插槽", en: "Generic action button slot" },
    },
    { slot: "copy", description: { zh: "复制按钮", en: "Copy button" } },
    { slot: "edit", description: { zh: "编辑按钮", en: "Edit button" } },
    { slot: "expand", description: { zh: "展开/收起按钮", en: "Expand/collapse button" } },
    { slot: "textarea", description: { zh: "编辑模式下的文本框", en: "Edit mode textarea" } },
  ],
  designTokens: [
    {
      name: "--s-color-text",
      description: { zh: "基础文本色", en: "Base text color" },
      type: "color",
      default: "rgba(0,0,0,0.88)",
    },
    {
      name: "--s-color-text-secondary",
      description: { zh: "次要文本色", en: "Secondary text color" },
      type: "color",
      default: "rgba(0,0,0,0.65)",
    },
    {
      name: "--s-primary-text",
      description: { zh: "链接与操作按钮色", en: "Link and action color" },
      type: "color",
      default: "#1677ff",
    },
    {
      name: "--s-font-mono",
      description: { zh: "code / kbd 等宽字体", en: "Monospace font for code/kbd" },
      type: "string",
      default: "ui-monospace, monospace",
    },
  ],
  faq: [
    {
      question: {
        zh: "如何隐藏编辑模式下的回车图标？",
        en: "How to hide the enter icon in edit mode?",
      },
      answer: {
        zh: "在 editable 对象中设置 enterIcon: null 即可隐藏。",
        en: "Pass enterIcon: null in the editable configuration object.",
      },
    },
  ],
};
