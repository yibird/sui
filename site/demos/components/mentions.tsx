import { createSignal } from "solid-js";
import { Button, Flex, Mentions, Radio, Space, Typography, type MentionsOptionProps } from "@sui";
import { t } from "../../state";
import type { ComponentDoc } from "../types";

const USERS: MentionsOptionProps[] = [
  { value: "alice", label: "Alice Chen" },
  { value: "bob", label: "Bob Wang" },
  { value: "carol", label: "Carol Lin" },
  { value: "david", label: "David Xu", disabled: true },
];

const TAGS: MentionsOptionProps[] = [
  { value: "solidjs", label: "#solidjs" },
  { value: "typescript", label: "#typescript" },
  { value: "design-system", label: "#design-system" },
  { value: "release", label: "#release" },
];

export const mentionsDoc: ComponentDoc = {
  name: "Mentions",
  slug: "mentions",
  category: "data-entry",
  importName: "Mentions",
  title: { zh: "提及", en: "Mentions" },
  description: {
    zh: "在多行文本输入中通过 @ 或自定义前缀触发候选菜单，快速提及成员、话题或命令。",
    en: "Mention people, tags, or commands inside a text area by typing @ or custom trigger prefixes.",
  },
  whenToUse: {
    zh: [
      "需要在评论、任务描述或消息编辑器中通过 @ 提及协作人员时。",
      "需要在同一输入框内支持多个触发前缀（如 @ 人员、# 话题标签）时。",
      "需要异步远程检索候选项或自定义提及分隔符时。",
    ],
    en: [
      "When referencing teammates with @ inside comments, task descriptions, or chat boxes.",
      "When a single input needs multiple trigger prefixes such as @ for users and # for tags.",
      "When loading mention suggestions asynchronously or customizing the trailing split delimiter.",
    ],
  },
  demos: [
    {
      id: "basic",
      title: { zh: "基本 @ 提及", en: "Basic @ Mention" },
      description: {
        zh: "输入 @ 弹出候选列表，支持上下方向键选择、回车确认与 ESC 关闭。",
        en: "Type @ to open the suggestion list; navigate with arrow keys, confirm with Enter, and dismiss with Escape.",
      },
      code: `import { createSignal } from "solid-js";
import { Flex, Mentions, Typography, type MentionsOptionProps } from "sui";

const USERS: MentionsOptionProps[] = [
  { value: "alice", label: "Alice Chen" },
  { value: "bob", label: "Bob Wang" },
  { value: "carol", label: "Carol Lin" },
  { value: "david", label: "David Xu", disabled: true },
];

export function BasicMentionsDemo() {
  const [text, setText] = createSignal("Hello @alice ");
  const [lastPicked, setLastPicked] = createSignal("None");

  return (
    <Flex vertical gap="small">
      <Mentions
        value={text()}
        options={USERS}
        placeholder="Type @ to mention someone"
        onChange={(val) => setText(val)}
        onSelect={(option, prefix) => setLastPicked(\`\${prefix}\${option.value}\`)}
      />
      <Typography.Text type="secondary">Last selected: {lastPicked()}</Typography.Text>
    </Flex>
  );
}`,
      render: () => {
        const [text, setText] = createSignal("Hello @alice ");
        const [lastPicked, setLastPicked] = createSignal(t("暂无", "None"));

        return (
          <Flex vertical gap="small">
            <Mentions
              value={text()}
              options={USERS}
              placeholder={t("输入 @ 提及成员", "Type @ to mention someone")}
              onChange={(val) => setText(val)}
              onSelect={(option, prefix) => setLastPicked(`${prefix}${option.value}`)}
            />
            <Typography.Text type="secondary">
              {t("最近选中", "Last selected")}: {lastPicked()}
            </Typography.Text>
          </Flex>
        );
      },
    },
    {
      id: "multi-prefix",
      title: { zh: "自定义多前缀 @ / #", en: "Custom Multi-Prefix @ / #" },
      description: {
        zh: '通过 prefix={["@", "#"]} 同时支持多个触发字符，并在 onSearch 中按当前前缀切换候选项。',
        en: 'Pass prefix={["@", "#"]} to support multiple trigger characters and switch options based on the active prefix.',
      },
      code: `import { createSignal } from "solid-js";
import { Flex, Mentions, Typography, type MentionsOptionProps } from "sui";

const USERS: MentionsOptionProps[] = [
  { value: "alice", label: "Alice Chen" },
  { value: "bob", label: "Bob Wang" },
  { value: "carol", label: "Carol Lin" },
];

const TAGS: MentionsOptionProps[] = [
  { value: "solidjs", label: "#solidjs" },
  { value: "typescript", label: "#typescript" },
  { value: "design-system", label: "#design-system" },
];

export function MultiPrefixMentionsDemo() {
  const [prefix, setPrefix] = createSignal("@");

  return (
    <Flex vertical gap="small">
      <Mentions
        prefix={["@", "#"]}
        options={prefix() === "#" ? TAGS : USERS}
        placeholder="Type @ for people or # for tags"
        onSearch={(_text, nextPrefix) => setPrefix(nextPrefix)}
      />
      <Typography.Text type="secondary">Active prefix: {prefix()}</Typography.Text>
    </Flex>
  );
}`,
      render: () => {
        const [prefix, setPrefix] = createSignal("@");

        return (
          <Flex vertical gap="small">
            <Mentions
              prefix={["@", "#"]}
              options={prefix() === "#" ? TAGS : USERS}
              placeholder={t(
                "输入 @ 提及成员，或输入 # 引用标签",
                "Type @ for people or # for tags"
              )}
              onSearch={(_text, nextPrefix) => setPrefix(nextPrefix)}
            />
            <Typography.Text type="secondary">
              {t("当前前缀", "Active prefix")}: {prefix()}
            </Typography.Text>
          </Flex>
        );
      },
    },
    {
      id: "async-loading",
      title: { zh: "动态异步加载选项", en: "Async Loading Options" },
      description: {
        zh: "配合 loading 与 filterOption={false} 实现服务端远程联想加载。",
        en: "Combine loading and filterOption={false} to fetch remote suggestions asynchronously.",
      },
      code: `import { createSignal } from "solid-js";
import { Mentions, type MentionsOptionProps } from "sui";

const DIRECTORY = ["alice.chen", "bob.wang", "carol.lin", "david.xu", "emma.zhao"];

export function AsyncMentionsDemo() {
  const [loading, setLoading] = createSignal(false);
  const [options, setOptions] = createSignal<MentionsOptionProps[]>([]);
  let timer: number | undefined;

  const handleSearch = (query: string) => {
    window.clearTimeout(timer);
    setLoading(true);
    timer = window.setTimeout(() => {
      const q = query.toLowerCase();
      setOptions(
        DIRECTORY.filter((name) => name.includes(q)).map((name) => ({
          value: name,
          label: name,
        }))
      );
      setLoading(false);
    }, 500);
  };

  return (
    <Mentions
      loading={loading()}
      filterOption={false}
      options={options()}
      onSearch={(text) => handleSearch(text)}
      placeholder="Type @ to query remote directory"
    />
  );
}`,
      render: () => {
        const directory = ["alice.chen", "bob.wang", "carol.lin", "david.xu", "emma.zhao"];
        const [loading, setLoading] = createSignal(false);
        const [options, setOptions] = createSignal<MentionsOptionProps[]>([]);
        let timer: number | undefined;

        const handleSearch = (query: string) => {
          window.clearTimeout(timer);
          setLoading(true);
          timer = window.setTimeout(() => {
            const q = query.toLowerCase();
            setOptions(
              directory
                .filter((name) => name.includes(q))
                .map((name) => ({
                  value: name,
                  label: name,
                }))
            );
            setLoading(false);
          }, 500);
        };

        return (
          <Mentions
            loading={loading()}
            filterOption={false}
            options={options()}
            onSearch={(text) => handleSearch(text)}
            placeholder={t("输入 @ 模拟异步加载成员", "Type @ to query remote directory")}
          />
        );
      },
    },
    {
      id: "placement-rows",
      title: { zh: "弹出方向与多行高度", en: "Placement & Multiline Rows" },
      description: {
        zh: "通过 placement 切换菜单弹出方向（如 top / bottom / topLeft / bottomLeft），通过 rows 控制文本域行数（当前组件使用 rows，不提供 autoSize 属性）。",
        en: "Switch popup placement (top, bottom, topLeft, bottomLeft) and set textarea height with rows (Mentions currently exposes rows rather than autoSize).",
      },
      code: `import { createSignal } from "solid-js";
import { Flex, Mentions, Radio, type MentionsOptionProps } from "sui";

const OPTIONS: MentionsOptionProps[] = [
  { value: "alice", label: "Alice Chen" },
  { value: "bob", label: "Bob Wang" },
  { value: "carol", label: "Carol Lin" },
];

export function PlacementMentionsDemo() {
  const [placement, setPlacement] = createSignal<"top" | "bottom" | "topLeft" | "bottomLeft">("topLeft");

  return (
    <Flex vertical gap="middle">
      <Radio.Group
        optionType="button"
        value={placement()}
        onChange={(e) => setPlacement(e.target.value as "top" | "bottom" | "topLeft" | "bottomLeft")}
        options={[
          { label: "topLeft", value: "topLeft" },
          { label: "top", value: "top" },
          { label: "bottomLeft", value: "bottomLeft" },
          { label: "bottom", value: "bottom" },
        ]}
      />
      <Mentions
        placement={placement()}
        rows={3}
        options={OPTIONS}
        placeholder="Type @ to inspect menu placement"
      />
    </Flex>
  );
}`,
      render: () => {
        const [placement, setPlacement] = createSignal<"top" | "bottom" | "topLeft" | "bottomLeft">(
          "topLeft"
        );

        return (
          <Flex vertical gap="middle">
            <Radio.Group
              optionType="button"
              value={placement()}
              onChange={(e) =>
                setPlacement(e.target.value as "top" | "bottom" | "topLeft" | "bottomLeft")
              }
              options={[
                { label: "topLeft", value: "topLeft" },
                { label: "top", value: "top" },
                { label: "bottomLeft", value: "bottomLeft" },
                { label: "bottom", value: "bottom" },
              ]}
            />
            <Mentions
              placement={placement()}
              rows={3}
              options={USERS}
              placeholder={t("输入 @ 观察菜单弹出方向", "Type @ to inspect menu placement")}
            />
          </Flex>
        );
      },
    },
    {
      id: "variants-status-disabled",
      title: { zh: "形态变体、校验状态与禁用只读", en: "Variants, Status, Disabled & ReadOnly" },
      description: {
        zh: "展示 outlined / filled / borderless / underlined 变体、error / warning 状态、allowClear 以及 disabled / readOnly。",
        en: "Demonstrates all four variants, error/warning validation statuses, allowClear, disabled, and readOnly.",
      },
      code: `import { Flex, Mentions, type MentionsOptionProps } from "sui";

const OPTIONS: MentionsOptionProps[] = [
  { value: "alice", label: "Alice Chen" },
  { value: "bob", label: "Bob Wang" },
];

export function StatesMentionsDemo() {
  return (
    <Flex vertical gap="middle">
      <Mentions variant="outlined" options={OPTIONS} placeholder="Outlined" />
      <Mentions variant="filled" options={OPTIONS} placeholder="Filled" />
      <Mentions variant="borderless" options={OPTIONS} placeholder="Borderless" />
      <Mentions variant="underlined" options={OPTIONS} placeholder="Underlined" />
      <Mentions status="error" options={OPTIONS} defaultValue="Missing @owner" />
      <Mentions status="warning" options={OPTIONS} defaultValue="Verify @bob" allowClear />
      <Mentions disabled options={OPTIONS} defaultValue="Disabled @alice" />
      <Mentions readOnly options={OPTIONS} defaultValue="Read-only @carol" />
    </Flex>
  );
}`,
      render: () => (
        <Flex vertical gap="middle">
          <Mentions variant="outlined" options={USERS} placeholder="Outlined" />
          <Mentions variant="filled" options={USERS} placeholder="Filled" />
          <Mentions variant="borderless" options={USERS} placeholder="Borderless" />
          <Mentions variant="underlined" options={USERS} placeholder="Underlined" />
          <Mentions status="error" options={USERS} defaultValue="Missing @owner" />
          <Mentions status="warning" options={USERS} defaultValue="Verify @bob" allowClear />
          <Mentions disabled options={USERS} defaultValue="Disabled @alice" />
          <Mentions readOnly options={USERS} defaultValue="Read-only @carol" />
        </Flex>
      ),
    },
    {
      id: "controlled-split",
      title: { zh: "受控值与自定义分隔符", en: "Controlled Value & Custom split" },
      description: {
        zh: '通过 value 与 onChange 完全受控，并使用 split="," 在选中选项后自动插入逗号而非空格。',
        en: 'Control the value explicitly with value/onChange and set split="," to insert a comma delimiter after each mention.',
      },
      code: `import { createSignal } from "solid-js";
import { Button, Flex, Mentions, Space, Typography, type MentionsOptionProps } from "sui";

const OPTIONS: MentionsOptionProps[] = [
  { value: "alice", label: "Alice Chen" },
  { value: "bob", label: "Bob Wang" },
  { value: "carol", label: "Carol Lin" },
];

export function ControlledSplitMentionsDemo() {
  const [value, setValue] = createSignal("@alice,");

  return (
    <Flex vertical gap="small">
      <Mentions
        value={value()}
        split=","
        allowClear
        rows={2}
        options={OPTIONS}
        placeholder="Mentions are separated by commas"
        onChange={setValue}
      />
      <Space wrap>
        <Button size="small" onClick={() => setValue("@alice,@bob,")}>
          Preset Recipients
        </Button>
        <Button size="small" onClick={() => setValue("")}>
          Clear
        </Button>
      </Space>
      <Typography.Text type="secondary">Value: {value() || "(empty)"}</Typography.Text>
    </Flex>
  );
}`,
      render: () => {
        const [value, setValue] = createSignal("@alice,");

        return (
          <Flex vertical gap="small">
            <Mentions
              value={value()}
              split=","
              allowClear
              rows={2}
              options={USERS}
              placeholder={t("选中后自动追加逗号分隔符", "Mentions are separated by commas")}
              onChange={setValue}
            />
            <Space wrap>
              <Button size="small" onClick={() => setValue("@alice,@bob,")}>
                {t("填充收件人", "Preset Recipients")}
              </Button>
              <Button size="small" onClick={() => setValue("")}>
                {t("清空", "Clear")}
              </Button>
            </Space>
            <Typography.Text type="secondary">
              {t("当前值", "Value")}: {value() || t("(空)", "(empty)")}
            </Typography.Text>
          </Flex>
        );
      },
    },
  ],
  props: [
    {
      name: "prefixCls",
      type: "string",
      description: { zh: "自定义样式类前缀。", en: "Custom CSS class prefix." },
    },
    {
      name: "id",
      type: "string",
      description: {
        zh: "文本域 id，在 Form.Item 中自动注入。",
        en: "Textarea id, auto-bound inside Form.Item.",
      },
    },
    {
      name: "value",
      type: "string",
      description: { zh: "受控文本值。", en: "Controlled textarea value." },
    },
    {
      name: "defaultValue",
      type: "string",
      default: `""`,
      description: { zh: "非受控初始值。", en: "Default uncontrolled value." },
    },
    {
      name: "options",
      type: "MentionsOptionProps[]",
      default: "[]",
      description: { zh: "候选提及项列表。", en: "Mention suggestion options." },
    },
    {
      name: "prefix",
      type: "string | string[]",
      default: `"@"`,
      description: {
        zh: "触发提及菜单的前缀字符，支持数组配置多个。",
        en: "Trigger prefix string or array of prefixes.",
      },
    },
    {
      name: "split",
      type: "string",
      default: `" "`,
      description: {
        zh: "选中项后自动插入的分隔字符。",
        en: "Delimiter appended after inserting a mention.",
      },
    },
    {
      name: "placeholder",
      type: "string",
      description: { zh: "占位文本。", en: "Placeholder text." },
    },
    {
      name: "rows",
      type: "number",
      default: "1",
      description: { zh: "文本域行数。", en: "Number of visible textarea rows." },
    },
    {
      name: "placement",
      type: "PopupPlacement",
      default: `"bottomLeft"`,
      description: { zh: "下拉菜单弹出位置。", en: "Popup placement for the suggestion menu." },
    },
    {
      name: "allowClear",
      type: "boolean",
      default: "false",
      description: { zh: "是否显示清除按钮。", en: "Show clear button when non-empty." },
    },
    {
      name: "loading",
      type: "boolean",
      default: "false",
      description: {
        zh: "异步加载时在菜单中展示 Spin 状态。",
        en: "Show loading spinner inside the suggestion popup.",
      },
    },
    {
      name: "notFoundContent",
      type: "JSX.Element",
      description: {
        zh: "无匹配选项时展示的内容（默认 Empty 简洁图示）。",
        en: "Custom empty state when no options match.",
      },
    },
    {
      name: "size",
      type: `"large" | "middle" | "small"`,
      default: `"middle"`,
      description: {
        zh: "声明的尺寸属性（注：当前 DOM 渲染未应用 size class）。",
        en: "Declared size prop (note: current DOM render does not apply size classes).",
      },
    },
    {
      name: "variant",
      type: `"outlined" | "filled" | "borderless" | "underlined"`,
      default: `"outlined"`,
      description: { zh: "输入框形态变体。", en: "Visual style variant." },
    },
    {
      name: "status",
      type: `"" | "error" | "warning"`,
      default: `""`,
      description: { zh: "校验状态。", en: "Validation status." },
    },
    {
      name: "disabled",
      type: "boolean",
      default: "false",
      description: { zh: "是否禁用。", en: "Whether disabled." },
    },
    {
      name: "readOnly",
      type: "boolean",
      default: "false",
      description: { zh: "是否只读。", en: "Whether read-only." },
    },
    {
      name: "filterOption",
      type: "false | ((input: string, option: MentionsOptionProps) => boolean)",
      description: {
        zh: "自定义过滤函数，传入 false 关闭内置过滤。",
        en: "Custom option filter predicate; pass false to disable filtering.",
      },
    },
    {
      name: "onChange",
      type: "(text: string) => void",
      description: { zh: "输入内容变化回调。", en: "Callback fired when textarea text changes." },
    },
    {
      name: "onSelect",
      type: "(option: MentionsOptionProps, prefix: string) => void",
      description: {
        zh: "选中某个候选项时触发，返回选项与当前前缀。",
        en: "Called when an option is selected, with the active prefix.",
      },
    },
    {
      name: "onSearch",
      type: "(text: string, prefix: string) => void",
      description: {
        zh: "触发前缀并输入关键字时回调。",
        en: "Called while searching after a trigger prefix.",
      },
    },
    {
      name: "onBlur",
      type: "(e: FocusEvent) => void",
      description: { zh: "失焦回调。", en: "Callback fired on blur." },
    },
    {
      name: "onFocus",
      type: "(e: FocusEvent) => void",
      description: { zh: "聚焦回调。", en: "Callback fired on focus." },
    },
    {
      name: "class",
      type: "string",
      description: { zh: "根元素类名。", en: "Custom root class name." },
    },
    {
      name: "style",
      type: "JSX.CSSProperties | string",
      description: { zh: "根元素内联样式。", en: "Custom root inline style." },
    },
    {
      name: "classes",
      type: "Partial<Record<MentionsSlots, string>>",
      description: { zh: "语义化插槽类名。", en: "Semantic slot class names." },
    },
    {
      name: "styles",
      type: "Partial<Record<MentionsSlots, JSX.CSSProperties>>",
      description: { zh: "语义化插槽样式。", en: "Semantic slot styles." },
    },
  ],
  extraTables: [
    {
      id: "mentions-option-props",
      title: { zh: "MentionsOptionProps", en: "MentionsOptionProps" },
      description: {
        zh: "options 数组中每个候选项的属性定义。",
        en: "Configuration object for each mention option.",
      },
      props: [
        {
          name: "value",
          type: "string",
          description: { zh: "插入文本中的值。", en: "Value inserted into the textarea." },
        },
        {
          name: "label",
          type: "JSX.Element",
          description: {
            zh: "下拉菜单中显示的内容，默认回退为 value。",
            en: "Display label in the popup; defaults to value.",
          },
        },
        {
          name: "disabled",
          type: "boolean",
          default: "false",
          description: { zh: "是否禁用该候选项。", en: "Whether this option is disabled." },
        },
        {
          name: "class",
          type: "string",
          description: { zh: "单个选项的自定义类名。", en: "Custom CSS class for this menu item." },
        },
      ],
    },
  ],
  semanticSlots: [
    { slot: "root", description: { zh: "组件外层容器。", en: "Root wrapper element." } },
    {
      slot: "textarea",
      description: { zh: "原生 <textarea> 编辑区。", en: "Inner <textarea> element." },
    },
    {
      slot: "popup",
      description: { zh: "候选提及项弹出层容器。", en: "Suggestion dropdown popup container." },
    },
  ],
  designTokens: [
    {
      name: "--s-color-bg-container",
      type: "color",
      default: "#ffffff",
      description: { zh: "编辑区背景色。", en: "Editor container background." },
    },
    {
      name: "--s-color-border",
      type: "color",
      default: "#d9d9d9",
      description: { zh: "默认边框色。", en: "Default border color." },
    },
    {
      name: "--s-primary",
      type: "color",
      default: "#1677ff",
      description: { zh: "聚焦边框主色。", en: "Focus border color." },
    },
    {
      name: "--s-color-bg-elevated",
      type: "color",
      default: "#ffffff",
      description: { zh: "弹出层背景色。", en: "Dropdown background color." },
    },
    {
      name: "--s-shadow-secondary",
      type: "shadow",
      default:
        "0 6px 16px 0 rgba(0, 0, 0, 0.08), 0 3px 6px -4px rgba(0, 0, 0, 0.12), 0 9px 28px 8px rgba(0, 0, 0, 0.05)",
      description: { zh: "弹出层阴影。", en: "Dropdown shadow." },
    },
    {
      name: "--s-color-bg-text-hover",
      type: "color",
      default: "rgba(0,0,0,0.06)",
      description: { zh: "选项悬停/激活背景色。", en: "Option hover/active background." },
    },
    {
      name: "--s-error",
      type: "color",
      default: "#ff4d4f",
      description: { zh: "error 状态边框色。", en: "Error border color." },
    },
    {
      name: "--s-warning",
      type: "color",
      default: "#faad14",
      description: { zh: "warning 状态边框色。", en: "Warning border color." },
    },
  ],
  faq: [
    {
      question: { zh: "Mentions 支持 autoSize 吗？", en: "Does Mentions support autoSize?" },
      answer: {
        zh: "当前 MentionsProps 仅暴露 rows 属性（默认为 1，textarea 自带 resize: vertical），尚未实现 autoSize。",
        en: "MentionsProps currently exposes rows (default 1, with vertical resize enabled) rather than autoSize.",
      },
    },
    {
      question: {
        zh: "如何在同一输入框中区分多个触发前缀？",
        en: "How do I switch options for multiple prefixes?",
      },
      answer: {
        zh: '设置 prefix={["@", "#"]} 后，监听 onSearch(text, prefix) 并更新本地 signal，再据此切换传入 options 的数组。',
        en: 'Pass prefix={["@", "#"]} and update a local signal inside onSearch(text, prefix) to swap the options array dynamically.',
      },
    },
    {
      question: {
        zh: "为什么设置 size 后高度没有变化？",
        en: "Why does setting size not resize Mentions?",
      },
      answer: {
        zh: "当前 Mentions.tsx 虽将 size 传给 useFormItemControl，但尚未在根节点附加 s-mentions-small / s-mentions-large 类名，也未附加 s-mentions-allow-clear 类名。",
        en: "Mentions.tsx accepts size in props and defines size/allow-clear CSS rules in style/index.less, but does not yet bind those modifier classes onto the root element.",
      },
    },
  ],
};
