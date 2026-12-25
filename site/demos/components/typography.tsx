import { createSignal } from "solid-js";
import { Flex, message, Segmented, Space, Switch, Typography } from "@sui";
import {
  CheckCircleIcon,
  CheckIcon,
  CopyIcon,
  EditIcon,
  LinkIcon,
  SparklesIcon,
} from "_utils/icons";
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
    zh: "文本的基本格式，提供标题、段落、行内文本与链接等语义化排版组件，并内置可编辑、一键复制与多行省略能力。",
    en: "Basic text writing component providing headings, paragraphs, inline text, and links with built-in editing, copying, and ellipsis.",
  },
  whenToUse: {
    zh: [
      "需要展示标题、段落、代码片段、快捷键或状态色文本等基础排版内容时。",
      "需要让文本支持行内编辑、一键复制或带展开/收起的单行与多行省略时。",
      "需要统一管理中英文混合排版字号、行高与深浅色主题对比度时。",
    ],
    en: [
      "When displaying headings, paragraphs, code snippets, keyboard shortcuts, or semantic status text.",
      "When text needs inline editing, one-click copying, or expandable single/multi-line ellipsis.",
      "When consistent font scales, line heights, and light/dark contrast are needed across pages.",
    ],
  },
  howToUse: {
    description: {
      zh: "通过 Typography 及其子组件 Title、Paragraph、Text、Link 组织页面文案。",
      en: "Compose structured page copy using Typography and its Title, Paragraph, Text, and Link sub-components.",
    },
    code: `import { Typography } from "sui";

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
      title: { zh: "基本排版", en: "Basic" },
      description: {
        zh: "展示完整的文档排版结构，包含多级标题、段落、高亮文本与内联链接。",
        en: "Complete article layout combining headings, paragraphs, decorated inline text, and links.",
      },
      code: `import { Typography } from "sui";

const { Title, Paragraph, Text, Link } = Typography;

export function BasicDemo() {
  return (
    <Typography>
      <Title level={2}>Introduction</Title>
      <Paragraph>
        Enterprise applications rely on clear hierarchy and predictable density.{" "}
        <Text strong>Typography</Text> ships semantic headings, paragraphs, inline styles, and
        built-in actions so teams can focus on content rather than CSS boilerplate.
      </Paragraph>
      <Paragraph>
        Press <Text keyboard>Ctrl</Text> + <Text keyboard>K</Text> to open command search, or
        customize theme variables inside <Text code>ConfigProvider</Text>. Read more in the{" "}
        <Link href="#/docs/installation">Getting Started Guide</Link>.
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
              "内置语义化标题、段落、行内样式以及编辑、复制与省略交互，帮助团队专注业务内容而非重复样式。",
              "ships semantic headings, paragraphs, inline styles, and built-in actions so teams can focus on content rather than CSS boilerplate."
            )}
          </Paragraph>
          <Paragraph>
            {t("按下 ", "Press ")}
            <Text keyboard>Ctrl</Text> + <Text keyboard>K</Text>{" "}
            {t(
              "快速检索组件，或在 ",
              "to open command search, or customize theme variables inside "
            )}
            <Text code>ConfigProvider</Text>
            {t(" 中自定义主题变量。查看 ", ". Read more in the ")}
            <Link href="#/docs/installation">{t("快速开始文档", "Getting Started Guide")}</Link>
            {t("。", ".")}
          </Paragraph>
        </Typography>
      ),
    },
    {
      id: "title-levels",
      title: { zh: "标题组件", en: "Title Component" },
      description: {
        zh: "Typography.Title 支持 level 1 至 5，分别对应 h1–h5 标签与 38/30/24/20/16px 字号梯度。",
        en: "Typography.Title supports levels 1 through 5, mapping to h1–h5 with 38/30/24/20/16px scales.",
      },
      code: `import { Typography } from "sui";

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
      id: "text-link-variants",
      title: { zh: "文本与超链接变体", en: "Text and Link Component" },
      description: {
        zh: "通过 type、disabled、mark、code、keyboard、underline、delete、strong、italic 组合不同视觉语义。",
        en: "Combine type, disabled, mark, code, keyboard, underline, delete, strong, and italic props for rich semantics.",
      },
      code: `import { Space, Typography } from "sui";

const { Text, Link } = Typography;

export function VariantsDemo() {
  return (
    <Space direction="vertical" size="small">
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
        SUI Link (external)
      </Link>
      <Link href="https://www.antdv-next.com/" disabled>
        SUI Link (disabled)
      </Link>
    </Space>
  );
}`,
      render: () => (
        <Space direction="vertical" size="small">
          <Text>{t("SUI Design (默认)", "SUI Design (default)")}</Text>
          <Text type="secondary">{t("SUI Design (次要)", "SUI Design (secondary)")}</Text>
          <Text type="success">{t("SUI Design (成功)", "SUI Design (success)")}</Text>
          <Text type="warning">{t("SUI Design (警告)", "SUI Design (warning)")}</Text>
          <Text type="danger">{t("SUI Design (危险)", "SUI Design (danger)")}</Text>
          <Text disabled>{t("SUI Design (禁用)", "SUI Design (disabled)")}</Text>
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
              {t("SUI 外部链接 (新窗口)", "SUI Link (external)")}
            </span>
          </Link>
          <Link href="https://www.antdv-next.com/" disabled>
            {t("SUI 链接 (禁用)", "SUI Link (disabled)")}
          </Link>
        </Space>
      ),
    },
    {
      id: "editable",
      title: { zh: "可编辑", en: "Editable" },
      description: {
        zh: "支持基础行内编辑、自定义图标与提示语、指定 triggerType 触发方式、maxLength 以及自定义 enterIcon 提示。",
        en: "Inline editing with custom icons, tooltips, triggerType, maxLength, and custom enterIcon hint.",
      },
      code: `import { createSignal } from "solid-js";
import { Space, Typography } from "sui";
import { CheckIcon, EditIcon } from "_utils/icons";

const { Paragraph } = Typography;

export function EditableDemo() {
  const [text, setText] = createSignal("This is an editable text.");
  const [customText, setCustomText] = createSignal("Click icon or text to edit.");
  const [lengthText, setLengthText] = createSignal("Max length 50 characters.");

  return (
    <Space direction="vertical" size="middle" style={{ width: "100%" }}>
      <Paragraph editable={{ onChange: setText }}>{text()}</Paragraph>
      <Paragraph
        editable={{
          icon: <EditIcon size={14} />,
          tooltip: "Click to edit copy",
          triggerType: ["icon", "text"],
          enterIcon: <CheckIcon size={13} />,
          onChange: setCustomText,
        }}
      >
        {customText()}
      </Paragraph>
      <Paragraph
        editable={{
          maxLength: 50,
          tooltip: false,
          onChange: setLengthText,
        }}
      >
        {lengthText()}
      </Paragraph>
    </Space>
  );
}`,
      render: () => {
        const [text, setText] = createSignal(
          t("这是一段可直接编辑的文本。", "This is an editable text.")
        );
        const [customText, setCustomText] = createSignal(
          t("点击文本或图标即可进入编辑。", "Click icon or text to edit.")
        );
        const [lengthText, setLengthText] = createSignal(
          t("限制最多输入 50 个字符。", "Max length 50 characters.")
        );
        const [status, setStatus] = createSignal("");

        return (
          <Space direction="vertical" size="middle" style={{ width: "100%" }}>
            <Paragraph
              editable={{
                onStart: () => setStatus(t("开始编辑", "Editing started")),
                onChange: (val) => {
                  setText(val);
                  setStatus(t(`已保存：${val}`, `Saved: ${val}`));
                },
                onCancel: () => setStatus(t("已取消编辑", "Edit cancelled")),
              }}
            >
              {text()}
            </Paragraph>
            <Paragraph
              editable={{
                icon: <EditIcon size={14} />,
                tooltip: t("点击编辑文案", "Click to edit copy"),
                triggerType: ["icon", "text"],
                enterIcon: <CheckIcon size={13} />,
                onChange: setCustomText,
              }}
            >
              {customText()}
            </Paragraph>
            <Paragraph
              editable={{
                maxLength: 50,
                tooltip: false,
                onChange: setLengthText,
              }}
            >
              {lengthText()}
            </Paragraph>
            {status() && (
              <Text type="secondary" style={{ "font-size": "12px" }}>
                {status()}
              </Text>
            )}
          </Space>
        );
      },
    },
    {
      id: "copyable",
      title: { zh: "可复制", en: "Copyable" },
      description: {
        zh: "提供一键复制、自定义复制文本（支持异步函数）、自定义复制图标与提示文案。",
        en: "One-click copy with custom text (including async getter), icons, and tooltip messages.",
      },
      code: `import { Space, Typography } from "sui";
import { CheckCircleIcon, CopyIcon } from "_utils/icons";

const { Paragraph } = Typography;

export function CopyableDemo() {
  return (
    <Space direction="vertical" size="small">
      <Paragraph copyable>This is a copyable text.</Paragraph>
      <Paragraph copyable={{ text: "Hello, SUI SolidJS 2.0!" }}>
        Replace copy text with custom content.
      </Paragraph>
      <Paragraph
        copyable={{
          text: async () => {
            return "token_" + Date.now();
          },
          icon: [<CopyIcon size={14} />, <CheckCircleIcon size={14} />],
          tooltips: ["Click to generate & copy", "Copied!"],
        }}
      >
        Async copy with custom icons and tooltips.
      </Paragraph>
      <Paragraph copyable={{ tooltips: false }}>Hide copy tooltip.</Paragraph>
    </Space>
  );
}`,
      render: () => (
        <Space direction="vertical" size="small">
          <Paragraph
            copyable={{
              onCopy: () => message.success(t("已复制文本", "Copied text")),
            }}
          >
            {t("这是一段可复制的文本。", "This is a copyable text.")}
          </Paragraph>
          <Paragraph copyable={{ text: "Hello, SUI SolidJS 2.0!" }}>
            {t("复制时替换为自定义内容。", "Replace copy text with custom content.")}
          </Paragraph>
          <Paragraph
            copyable={{
              text: async () => `sui_token_${Date.now()}`,
              icon: [<CopyIcon size={14} />, <CheckCircleIcon size={14} />],
              tooltips: [t("点击生成并复制", "Click to generate & copy"), t("已复制！", "Copied!")],
            }}
          >
            {t(
              "异步生成复制内容并自定义图标与提示。",
              "Async copy with custom icons and tooltips."
            )}
          </Paragraph>
          <Paragraph copyable={{ tooltips: false }}>
            {t("隐藏复制提示气泡。", "Hide copy tooltip.")}
          </Paragraph>
        </Space>
      ),
    },
    {
      id: "ellipsis",
      title: { zh: "省略号", en: "Ellipsis" },
      description: {
        zh: "支持单行与多行文本省略，并可在省略时通过 tooltip 展示完整内容。",
        en: "Single-line and multi-line text truncation with optional tooltip showing full text.",
      },
      code: `import { createSignal } from "solid-js";
import { Space, Switch, Typography } from "sui";

const { Paragraph, Text } = Typography;

export function EllipsisDemo() {
  const [enabled, setEnabled] = createSignal(true);
  const content =
    "Ant Design, a design language for background applications, is refined by Ant UED Team. " +
    "It helps designers and developers build consistent, accessible, and high-efficiency enterprise interfaces.";

  return (
    <Space direction="vertical" size="middle" style={{ width: "100%", "max-width": "480px" }}>
      <Space>
        <span>Ellipsis:</span>
        <Switch checked={enabled()} onChange={setEnabled} />
      </Space>
      <Paragraph ellipsis={enabled() ? { tooltip: true } : false}>{content}</Paragraph>
      <Paragraph ellipsis={enabled() ? { rows: 2, expandable: true } : false}>
        {content}
      </Paragraph>
      <Text
        style={{ width: "220px" }}
        ellipsis={enabled() ? { tooltip: "Full tooltip content for truncated inline text" } : false}
      >
        Full tooltip content for truncated inline text
      </Text>
    </Space>
  );
}`,
      render: () => {
        const [enabled, setEnabled] = createSignal(true);
        return (
          <Space direction="vertical" size="middle" style={{ width: "100%", "max-width": "480px" }}>
            <Space>
              <Text>{t("开启省略：", "Ellipsis:")}</Text>
              <Switch checked={enabled()} onChange={setEnabled} />
            </Space>
            <Paragraph ellipsis={enabled() ? { tooltip: true } : false}>{LONG_ARTICLE}</Paragraph>
            <Paragraph ellipsis={enabled() ? { rows: 2, expandable: true } : false}>
              {LONG_ARTICLE}
            </Paragraph>
            <Text
              style={{ width: "220px" }}
              ellipsis={
                enabled()
                  ? {
                      tooltip: t(
                        "这是行内文本被截断后通过气泡展示的完整内容。",
                        "Full tooltip content for truncated inline text"
                      ),
                    }
                  : false
              }
            >
              {t(
                "这是行内文本被截断后通过气泡展示的完整内容。",
                "Full tooltip content for truncated inline text"
              )}
            </Text>
          </Space>
        );
      },
    },
    {
      id: "controlled-ellipsis",
      title: { zh: "受控展开/收起", en: "Controlled Ellipsis" },
      description: {
        zh: '将 expandable 设为 "collapsible" 并结合 expanded 与 onExpand，即可外部控制展开与收起状态。',
        en: 'Set expandable to "collapsible" and pair expanded with onExpand to control expand/collapse externally.',
      },
      code: `import { createSignal } from "solid-js";
import { Flex, Segmented, Typography } from "sui";

const { Paragraph } = Typography;

export function ControlledEllipsisDemo() {
  const [expanded, setExpanded] = createSignal(false);
  const content =
    "Ant Design, a design language for background applications, is refined by Ant UED Team. " +
    "It helps designers and developers build consistent, accessible, and high-efficiency enterprise interfaces " +
    "across light, dark, and compact density modes.";

  return (
    <Flex vertical gap="small" style={{ "max-width": "480px" }}>
      <Segmented
        options={[
          { label: "Collapsed", value: "collapsed" },
          { label: "Expanded", value: "expanded" },
        ]}
        value={expanded() ? "expanded" : "collapsed"}
        onChange={(v) => setExpanded(v === "expanded")}
      />
      <Paragraph
        ellipsis={{
          rows: 2,
          expandable: "collapsible",
          expanded: expanded(),
          onExpand: (_e, info) => setExpanded(info.expanded),
        }}
      >
        {content}
      </Paragraph>
    </Flex>
  );
}`,
      render: () => {
        const [expanded, setExpanded] = createSignal(false);
        return (
          <Flex vertical gap="small" style={{ "max-width": "480px" }}>
            <Segmented
              options={[
                { label: t("收起状态", "Collapsed"), value: "collapsed" },
                { label: t("展开状态", "Expanded"), value: "expanded" },
              ]}
              value={expanded() ? "expanded" : "collapsed"}
              onChange={(v) => setExpanded(v === "expanded")}
            />
            <Paragraph
              ellipsis={{
                rows: 2,
                expandable: "collapsible",
                expanded: expanded(),
                onExpand: (_e, info) => setExpanded(info.expanded),
              }}
            >
              {LONG_ARTICLE}
            </Paragraph>
          </Flex>
        );
      },
    },
    {
      id: "suffix-symbol",
      title: { zh: "后缀与自定义符号", en: "Suffix & Custom Symbol" },
      description: {
        zh: "通过 suffix 追加省略后缀，通过 symbol 函数根据展开状态定制切换按钮。",
        en: "Append trailing content via suffix and customize the toggle button via symbol.",
      },
      code: `import { Typography } from "sui";

const { Paragraph } = Typography;

export function SuffixDemo() {
  const article =
    "Ant Design, a design language for background applications, is refined by Ant UED Team. " +
    "It helps designers and developers build consistent, accessible, and high-efficiency enterprise interfaces.";

  return (
    <Paragraph
      style={{ "max-width": "460px" }}
      ellipsis={{
        rows: 2,
        expandable: "collapsible",
        suffix: " — William Shakespeare",
        symbol: (expanded) => (expanded ? "Show less" : "Read more"),
      }}
    >
      {article}
    </Paragraph>
  );
}`,
      render: () => (
        <Paragraph
          style={{ "max-width": "460px" }}
          ellipsis={{
            rows: 2,
            expandable: "collapsible",
            suffix: t(" —— 摘自设计系统规范", " — SUI Design Spec"),
            symbol: (expanded) =>
              expanded ? t("收起全文", "Show less") : t("阅读更多", "Read more"),
          }}
        >
          {LONG_ARTICLE}
        </Paragraph>
      ),
    },
    {
      id: "semantic-styling",
      title: { zh: "语义化样式", en: "Semantic Styling" },
      description: {
        zh: "通过 classes 与 styles 精准定制 root、copy、edit、expand 插槽。",
        en: "Customize root, copy, edit, and expand slots precisely with classes and styles.",
      },
      code: `import { Typography } from "sui";
import { SparklesIcon } from "_utils/icons";

const { Paragraph } = Typography;

export function SemanticDemo() {
  return (
    <Paragraph
      copyable
      editable={{ icon: <SparklesIcon size={14} /> }}
      ellipsis={{ rows: 1, expandable: "collapsible" }}
      styles={{
        root: {
          padding: "12px 16px",
          background: "var(--s-primary-bg)",
          border: "1px solid var(--s-primary-border)",
          "border-radius": "8px",
        },
        copy: { color: "var(--s-success-fg)" },
        edit: { color: "var(--s-warning-fg)" },
        expand: { "font-weight": 600 },
      }}
    >
      Semantic slots let you style the container and every built-in action button without fragile CSS overrides.
    </Paragraph>
  );
}`,
      render: () => (
        <Paragraph
          copyable
          editable={{ icon: <SparklesIcon size={14} /> }}
          ellipsis={{ rows: 1, expandable: "collapsible" }}
          styles={{
            root: {
              padding: "12px 16px",
              background: "var(--s-primary-bg)",
              border: "1px solid var(--s-primary-border)",
              "border-radius": "8px",
              "max-width": "520px",
            },
            copy: { color: "var(--s-success-fg)" },
            edit: { color: "var(--s-warning-fg)" },
            expand: { "font-weight": 600 },
          }}
        >
          {t(
            "语义化插槽让你无需脆弱的样式覆盖，即可直接控制容器以及复制、编辑、展开按钮的样式。",
            "Semantic slots let you style the container and every built-in action button without fragile CSS overrides."
          )}
        </Paragraph>
      ),
    },
  ],
  props: [
    {
      name: "type",
      description: { zh: "文本类型语义色", en: "Content type semantic color" },
      type: '"secondary" | "success" | "warning" | "danger"',
    },
    {
      name: "disabled",
      description: { zh: "禁用文本", en: "Disabled content" },
      type: "boolean",
      default: "false",
    },
    {
      name: "mark",
      description: { zh: "添加标记高亮样式", en: "Marked style" },
      type: "boolean",
      default: "false",
    },
    {
      name: "code",
      description: { zh: "添加代码样式", en: "Code style" },
      type: "boolean",
      default: "false",
    },
    {
      name: "keyboard",
      description: { zh: "添加键盘样式", en: "Keyboard style" },
      type: "boolean",
      default: "false",
    },
    {
      name: "underline",
      description: { zh: "添加下划线样式", en: "Underlined style" },
      type: "boolean",
      default: "false",
    },
    {
      name: "delete",
      description: { zh: "添加删除线样式", en: "Deleted style" },
      type: "boolean",
      default: "false",
    },
    {
      name: "strong",
      description: { zh: "是否加粗", en: "Bold style" },
      type: "boolean",
      default: "false",
    },
    {
      name: "italic",
      description: { zh: "是否斜体", en: "Italic style" },
      type: "boolean",
      default: "false",
    },
    {
      name: "copyable",
      description: {
        zh: "是否可拷贝，为对象时可进行各种自定义",
        en: "Whether to be copyable; pass CopyConfig to customize",
      },
      type: "boolean | CopyConfig",
      default: "false",
    },
    {
      name: "editable",
      description: {
        zh: "是否可编辑，为对象时可控制编辑状态与行为",
        en: "Whether to be editable; pass EditConfig to customize",
      },
      type: "boolean | EditConfig",
      default: "false",
    },
    {
      name: "ellipsis",
      description: {
        zh: "自动溢出省略，为对象时可设置行数、展开与后缀",
        en: "Display ellipsis when text overflows; pass EllipsisConfig to customize",
      },
      type: "boolean | EllipsisConfig",
      default: "false",
    },
    {
      name: "title",
      description: { zh: "原生 title 属性", en: "Native title attribute" },
      type: "string",
    },
    {
      name: "class",
      description: { zh: "自定义根节点类名", en: "Custom class name on root element" },
      type: "string",
    },
    {
      name: "style",
      description: { zh: "自定义根节点行内样式", en: "Custom inline style on root element" },
      type: "JSX.CSSProperties | string",
    },
    {
      name: "classes",
      description: {
        zh: "语义化插槽类名映射",
        en: "Semantic slot class name map",
      },
      type: "SemanticClassNames<TypographySlots>",
    },
    {
      name: "styles",
      description: {
        zh: "语义化插槽样式映射",
        en: "Semantic slot inline style map",
      },
      type: "SemanticStyles<TypographySlots>",
    },
  ],
  extraTables: [
    {
      id: "typography-title",
      title: { zh: "Typography.Title", en: "Typography.Title" },
      description: {
        zh: "继承 BaseTypographyProps 的全部属性，并增加 level 标题级别。",
        en: "Inherits all BaseTypographyProps and adds heading level.",
      },
      props: [
        {
          name: "level",
          description: {
            zh: "重要程度，相当于 h1、h2、h3、h4、h5",
            en: "Set heading level corresponding to h1–h5",
          },
          type: "1 | 2 | 3 | 4 | 5",
          default: "1",
        },
      ],
    },
    {
      id: "typography-text",
      title: { zh: "Typography.Text", en: "Typography.Text" },
      description: {
        zh: "渲染为行内 <span> 元素，支持全部 BaseTypographyProps。",
        en: "Renders as an inline <span> element and accepts all BaseTypographyProps.",
      },
      props: [
        {
          name: "type",
          description: { zh: "文本语义类型", en: "Semantic text type" },
          type: "TypographyType",
        },
        {
          name: "disabled",
          description: { zh: "禁用文本样式", en: "Disabled text style" },
          type: "boolean",
          default: "false",
        },
        {
          name: "mark",
          description: { zh: "添加标记高亮样式", en: "Marked highlight style" },
          type: "boolean",
          default: "false",
        },
        {
          name: "code",
          description: { zh: "添加行内代码样式", en: "Inline code style" },
          type: "boolean",
          default: "false",
        },
        {
          name: "keyboard",
          description: { zh: "添加键盘按键样式", en: "Keyboard key style" },
          type: "boolean",
          default: "false",
        },
        {
          name: "underline",
          description: { zh: "添加下划线样式", en: "Underline style" },
          type: "boolean",
          default: "false",
        },
        {
          name: "delete",
          description: { zh: "添加删除线样式", en: "Strikethrough style" },
          type: "boolean",
          default: "false",
        },
        {
          name: "strong",
          description: { zh: "是否加粗", en: "Bold text" },
          type: "boolean",
          default: "false",
        },
        {
          name: "italic",
          description: { zh: "是否斜体", en: "Italic text" },
          type: "boolean",
          default: "false",
        },
        {
          name: "copyable",
          description: {
            zh: "是否可拷贝，详见下方 CopyConfig",
            en: "Enable copy action (see CopyConfig)",
          },
          type: "boolean | CopyConfig",
          default: "false",
        },
        {
          name: "editable",
          description: {
            zh: "是否可编辑，详见下方 EditConfig",
            en: "Enable inline editing (see EditConfig)",
          },
          type: "boolean | EditConfig",
          default: "false",
        },
        {
          name: "ellipsis",
          description: {
            zh: "单行或多行省略，详见下方 EllipsisConfig",
            en: "Single or multi-line ellipsis (see EllipsisConfig)",
          },
          type: "boolean | EllipsisConfig",
          default: "false",
        },
      ],
    },
    {
      id: "typography-paragraph",
      title: { zh: "Typography.Paragraph", en: "Typography.Paragraph" },
      description: {
        zh: "渲染为块级 <div> 元素（带底部间距 1em），支持全部 BaseTypographyProps。",
        en: "Renders as a block <div> element (margin-bottom: 1em) with all BaseTypographyProps.",
      },
      props: [
        {
          name: "copyable",
          description: {
            zh: "是否可拷贝，继承自 BaseTypographyProps",
            en: "Enable copy action, inherited from BaseTypographyProps",
          },
          type: "boolean | CopyConfig",
          default: "false",
        },
        {
          name: "editable",
          description: {
            zh: "是否可编辑，继承自 BaseTypographyProps",
            en: "Enable inline editing, inherited from BaseTypographyProps",
          },
          type: "boolean | EditConfig",
          default: "false",
        },
        {
          name: "ellipsis",
          description: {
            zh: "单行或多行省略，继承自 BaseTypographyProps",
            en: "Single or multi-line ellipsis, inherited from BaseTypographyProps",
          },
          type: "boolean | EllipsisConfig",
          default: "false",
        },
      ],
    },
    {
      id: "typography-link",
      title: { zh: "Typography.Link", en: "Typography.Link" },
      description: {
        zh: '渲染为 <a> 元素，继承全部 BaseTypographyProps；当 target="_blank" 且未传入 rel 时自动补充 noopener noreferrer。',
        en: 'Renders as an <a> element with all BaseTypographyProps; automatically sets rel="noopener noreferrer" when target="_blank".',
      },
      props: [
        {
          name: "href",
          description: { zh: "链接地址（禁用时不输出）", en: "Link URL (omitted when disabled)" },
          type: "string",
        },
        {
          name: "target",
          description: { zh: "链接打开目标", en: "Browsing context target" },
          type: "string",
        },
        {
          name: "rel",
          description: { zh: "链接关系属性", en: "Link relationship attribute" },
          type: "string",
        },
        {
          name: "onClick",
          description: { zh: "点击事件回调", en: "Click event handler" },
          type: "JSX.EventHandler<HTMLAnchorElement, MouseEvent>",
        },
      ],
    },
    {
      id: "copy-config",
      title: { zh: "CopyConfig", en: "CopyConfig" },
      description: {
        zh: "copyable 为对象时的配置项。",
        en: "Configuration object when copyable is set to an object.",
      },
      props: [
        {
          name: "text",
          description: {
            zh: "拷贝到剪切板里的文本，支持异步函数",
            en: "Text to copy; supports sync or async getter function",
          },
          type: "string | (() => Promise<string> | string)",
        },
        {
          name: "onCopy",
          description: { zh: "拷贝成功的回调函数", en: "Callback invoked after copying" },
          type: "(e?: MouseEvent) => void",
        },
        {
          name: "icon",
          description: {
            zh: "自定义拷贝图标：[默认图标, 复制成功图标]",
            en: "Custom copy icon: [defaultIcon, copiedIcon] or single element",
          },
          type: "[JSX.Element, JSX.Element] | JSX.Element",
        },
        {
          name: "tooltips",
          description: {
            zh: "自定义提示文案，设为 false 可隐藏提示",
            en: "Custom tooltip texts; pass false to hide tooltip",
          },
          type: "boolean | [JSX.Element, JSX.Element]",
        },
        {
          name: "format",
          description: {
            zh: "类型定义保留字段（当前源码统一调用 copyToClipboard(text) 纯文本复制，尚未透传 format）",
            en: "Declared MIME format field (current implementation calls copyToClipboard(text) without passing format)",
          },
          type: '"text/plain" | "text/html"',
        },
        {
          name: "tabIndex",
          description: {
            zh: "自定义复制按钮 tabindex",
            en: "Custom tabindex on copy button",
          },
          type: "number",
        },
      ],
    },
    {
      id: "edit-config",
      title: { zh: "EditConfig", en: "EditConfig" },
      description: {
        zh: "editable 为对象时的配置项。",
        en: "Configuration object when editable is set to an object.",
      },
      props: [
        {
          name: "editing",
          description: { zh: "受控控制编辑状态", en: "Controlled editing state" },
          type: "boolean",
        },
        {
          name: "icon",
          description: { zh: "自定义编辑图标", en: "Custom edit trigger icon" },
          type: "JSX.Element",
        },
        {
          name: "tooltip",
          description: {
            zh: "自定义编辑提示，为 false 时隐藏",
            en: "Custom tooltip content; pass false to hide",
          },
          type: "boolean | JSX.Element",
        },
        {
          name: "text",
          description: {
            zh: "指定进入编辑态时的初始文本",
            en: "Initial text when entering edit mode",
          },
          type: "string",
        },
        {
          name: "maxLength",
          description: { zh: "编辑框最大字符长度", en: "Maximum input length" },
          type: "number",
        },
        {
          name: "autoSize",
          description: {
            zh: "类型定义保留字段（当前源码编辑框始终按 scrollHeight 自动高度，尚未按 minRows/maxRows 约束）",
            en: "Declared field (textarea currently auto-sizes via scrollHeight without enforcing minRows/maxRows)",
          },
          type: "boolean | { minRows?: number; maxRows?: number }",
        },
        {
          name: "triggerType",
          description: {
            zh: "触发编辑状态的方式",
            en: "Trigger mode(s) for entering edit state",
          },
          type: 'Array<"icon" | "text">',
          default: '["icon"]',
        },
        {
          name: "enterIcon",
          description: { zh: "编辑框右下角确认提示图标", en: "Trailing enter hint icon" },
          type: "JSX.Element",
          default: '"↵"',
        },
        {
          name: "onStart",
          description: { zh: "进入编辑状态时触发", en: "Called when editing starts" },
          type: "() => void",
        },
        {
          name: "onChange",
          description: {
            zh: "提交编辑（按 Enter 或失焦）时触发",
            en: "Called when committing edit (Enter or blur)",
          },
          type: "(value: string) => void",
        },
        {
          name: "onCancel",
          description: { zh: "按 Escape 取消编辑时触发", en: "Called when cancelling with Escape" },
          type: "() => void",
        },
        {
          name: "onEnd",
          description: { zh: "编辑提交结束时触发", en: "Called after edit commit ends" },
          type: "() => void",
        },
      ],
    },
    {
      id: "ellipsis-config",
      title: { zh: "EllipsisConfig", en: "EllipsisConfig" },
      description: {
        zh: "ellipsis 为对象时的配置项。",
        en: "Configuration object when ellipsis is set to an object.",
      },
      props: [
        {
          name: "rows",
          description: { zh: "最多显示的行数", en: "Maximum number of visible lines" },
          type: "number",
          default: "1",
        },
        {
          name: "expandable",
          description: {
            zh: '是否可展开；设为 "collapsible" 同时允许收起',
            en: 'Enable expand button; set "collapsible" to also allow collapsing',
          },
          type: 'boolean | "collapsible"',
          default: "false",
        },
        {
          name: "expanded",
          description: { zh: "受控展开状态", en: "Controlled expanded state" },
          type: "boolean",
        },
        {
          name: "defaultExpanded",
          description: { zh: "默认展开状态", en: "Initial expanded state" },
          type: "boolean",
          default: "false",
        },
        {
          name: "suffix",
          description: { zh: "自定义省略内容后缀", en: "Suffix appended while collapsed" },
          type: "string",
        },
        {
          name: "symbol",
          description: {
            zh: "自定义展开/收起按钮文案或节点",
            en: "Custom expand/collapse toggle label or element",
          },
          type: "JSX.Element | ((expanded: boolean) => JSX.Element)",
        },
        {
          name: "tooltip",
          description: {
            zh: "省略时展示的 Tooltip 内容；设为 true 自动使用文本内容",
            en: "Tooltip shown while truncated; true uses string children",
          },
          type: "boolean | JSX.Element",
        },
        {
          name: "onExpand",
          description: {
            zh: "点击展开或收起按钮时触发",
            en: "Callback invoked when toggling expanded state",
          },
          type: "(e: MouseEvent, info: { expanded: boolean }) => void",
        },
      ],
    },
  ],
  semanticSlots: [
    {
      slot: "root",
      description: { zh: "排版组件根元素", en: "Root element of Typography" },
    },
    {
      slot: "copy",
      description: { zh: "复制操作按钮", en: "Copy action button" },
    },
    {
      slot: "edit",
      description: { zh: "编辑操作按钮", en: "Edit action button" },
    },
    {
      slot: "expand",
      description: { zh: "展开/收起操作按钮", en: "Expand/collapse toggle button" },
    },
  ],
  designTokens: [
    {
      name: "--s-color-text",
      description: { zh: "默认正文颜色", en: "Default text color" },
      type: "color",
      default: "rgba(0, 0, 0, 0.88)",
    },
    {
      name: "--s-color-text-secondary",
      description: { zh: "次要文本颜色", en: "Secondary text color" },
      type: "color",
      default: "rgba(0, 0, 0, 0.65)",
    },
    {
      name: "--s-success-fg",
      description: {
        zh: "成功文本与复制成功图标颜色",
        en: "Success text and copied icon color",
      },
      type: "color",
      default: "#52c41a",
    },
    {
      name: "--s-warning-fg",
      description: { zh: "警告文本颜色", en: "Warning text color" },
      type: "color",
      default: "#faad14",
    },
    {
      name: "--s-error-fg",
      description: { zh: "危险文本颜色", en: "Danger text color" },
      type: "color",
      default: "#ff4d4f",
    },
    {
      name: "--s-primary-text",
      description: {
        zh: "链接及操作按钮默认颜色",
        en: "Link and action button default color",
      },
      type: "color",
      default: "#1677ff",
    },
    {
      name: "--s-warning-bg",
      description: { zh: "mark 高亮背景色", en: "Highlight background for mark" },
      type: "color",
      default: "#fffbe6",
    },
    {
      name: "--s-font-mono",
      description: { zh: "code 与 kbd 等宽字体", en: "Monospace font for code and kbd" },
      type: "string",
      default: "SFMono-Regular, Consolas, monospace",
    },
  ],
  faq: [
    {
      question: {
        zh: "为什么 EditConfig.onChange 不会在每次敲击键盘时触发？",
        en: "Why does EditConfig.onChange not fire on every keystroke?",
      },
      answer: {
        zh: "组件内部使用 draft 信号维护编辑草稿，仅在按 Enter 或失焦提交时触发 onChange 与 onEnd；按 Escape 则触发 onCancel 并丢弃草稿。",
        en: "Typography keeps an internal draft signal while typing and commits via onChange and onEnd on Enter or blur; pressing Escape invokes onCancel and discards the draft.",
      },
    },
    {
      question: {
        zh: "单行/多行省略时如何避免展开按钮被裁切？",
        en: "How does Typography keep expand/copy/edit buttons visible during ellipsis?",
      },
      answer: {
        zh: "组件把操作按钮放在独立的 .s-typography-actions 容器中，位于被 overflow: hidden 截断的文本 span 之外，确保任何宽度下都可点击。",
        en: "Action buttons render in a sibling .s-typography-actions container outside the clipped text span, so they remain accessible at narrow widths.",
      },
    },
  ],
};
