import { createSignal, For } from "solid-js";
import { Button, Divider, Flex, message, Space, Tag } from "@s-design/sui";
import {
  CheckCircleFilled,
  CloseCircleFilled,
  ExclamationCircleFilled,
  InfoCircleFilled,
  PlusIcon,
} from "@icons";
import { t } from "../../state";
import type { ComponentDoc } from "../types";

export const tagDoc: ComponentDoc = {
  name: "Tag",
  slug: "tag",
  category: "display",
  subComponents: ["Tag.CheckableTag"],
  title: { zh: "标签", en: "Tag" },
  description: {
    zh: "用于标记和分类的标签，支持 13 套 Antd 预设色、自定义实心色、三种形态、状态图标、动态增删以及 CheckableTag 多选筛选。",
    en: "Tags with 13 Antd preset palettes, custom solid hex colors, variants, status icons, dynamic add/remove, and CheckableTag filters.",
  },
  whenToUse: {
    zh: [
      "用于标记事物的属性、分类或工作流状态。",
      "支持 closable 创建可移除的动态标签组。",
      "使用 Tag.CheckableTag 实现类似多选芯片的快速筛选栏。",
    ],
    en: [
      "To categorize items, attach metadata, or highlight workflow statuses.",
      "With closable for editable, dismissible tag lists.",
      "With Tag.CheckableTag to build multi-select filter chips.",
    ],
  },
  howToUse: {
    description: {
      zh: "预设色默认浅底描边，自定义 Hex 色值默认实心白字（可通过 variant 显式切换 outlined / filled / solid）。",
      en: "Preset colors render tinted outlined pills, while custom hex colors default to solid fills. Override anytime with variant.",
    },
    code: `import { Space, Tag } from "@s-design/sui";

export function App() {
return (
  <Space size="small">
    <Tag color="blue">Frontend</Tag>
    <Tag color="success" variant="solid">
      Passed
    </Tag>
  </Space>
);
}`,
  },
  demos: [
    {
      id: "basic-dynamic",
      title: { zh: "基础与动态增删标签", en: "Basic & Dynamic Add/Remove" },
      description: {
        zh: "点击关闭按钮移除标签，点击 + New Tag 添加新标签。",
        en: "Dismiss tags or append new ones dynamically.",
      },
      code: `import { createSignal, For } from "solid-js";
import { Button, Space, Tag, message } from "@s-design/sui";
import { PlusIcon } from "@icons";

export function TagDynamicDemo() {
const [tags, setTags] = createSignal(["SolidJS", "TypeScript", "Less"]);

const addTag = () => {
  setTags((prev) => [...prev, \`Tag \${prev.length + 1}\`]);
};

return (
  <Space wrap size="small">
    <For each={tags()}>
      {(tag) => (
        <Tag
          closable
          onClose={() => {
            setTags((prev) => prev.filter((item) => item !== tag));
            message.info(\`Removed \${tag}\`);
          }}
        >
          {tag}
        </Tag>
      )}
    </For>
    <Button size="small" type="dashed" icon={<PlusIcon size={12} />} onClick={addTag}>
      New Tag
    </Button>
  </Space>
);
}`,
      render: () => {
        const [tags, setTags] = createSignal(["SolidJS", "TypeScript", "Less"]);
        const addTag = () => {
          setTags((prev) => [...prev, `Tag ${prev.length + 1}`]);
        };
        return (
          <Space wrap size="small">
            <For each={tags()}>
              {(tag) => (
                <Tag
                  closable
                  onClose={() => {
                    setTags((prev) => prev.filter((item) => item !== tag));
                    message.info(t(`已移除 ${tag}`, `Removed ${tag}`));
                  }}
                >
                  {tag}
                </Tag>
              )}
            </For>
            <Button size="small" type="dashed" icon={<PlusIcon size={12} />} onClick={addTag}>
              New Tag
            </Button>
          </Space>
        );
      },
    },
    {
      id: "colorful",
      title: { zh: "13 套预设色与自定义色", en: "Preset & Custom Colors" },
      description: {
        zh: "预设色默认浅底描边，自定义 Hex 默认实心白字（完全对齐 Antd 5）。",
        en: "Presets render tinted outlined pills; custom hex colors default to solid.",
      },
      code: `import { Flex, Space, Tag } from "@s-design/sui";

export function TagColorfulDemo() {
return (
  <Flex vertical gap="small">
    <Space wrap size="small">
      <Tag color="magenta">magenta</Tag>
      <Tag color="red">red</Tag>
      <Tag color="volcano">volcano</Tag>
      <Tag color="orange">orange</Tag>
      <Tag color="gold">gold</Tag>
      <Tag color="lime">lime</Tag>
      <Tag color="green">green</Tag>
      <Tag color="cyan">cyan</Tag>
      <Tag color="blue">blue</Tag>
      <Tag color="geekblue">geekblue</Tag>
      <Tag color="purple">purple</Tag>
    </Space>
    <Space wrap size="small">
      <Tag color="#f50">#f50</Tag>
      <Tag color="#2db7f5">#2db7f5</Tag>
      <Tag color="#87d068">#87d068</Tag>
      <Tag color="#108ee9">#108ee9</Tag>
      <Tag color="purple-inverse">purple-inverse</Tag>
    </Space>
  </Flex>
);
}`,
      render: () => (
        <Flex vertical gap="small">
          <Space wrap size="small">
            <Tag color="magenta">magenta</Tag>
            <Tag color="red">red</Tag>
            <Tag color="volcano">volcano</Tag>
            <Tag color="orange">orange</Tag>
            <Tag color="gold">gold</Tag>
            <Tag color="lime">lime</Tag>
            <Tag color="green">green</Tag>
            <Tag color="cyan">cyan</Tag>
            <Tag color="blue">blue</Tag>
            <Tag color="geekblue">geekblue</Tag>
            <Tag color="purple">purple</Tag>
          </Space>
          <Space wrap size="small">
            <Tag color="#f50">#f50</Tag>
            <Tag color="#2db7f5">#2db7f5</Tag>
            <Tag color="#87d068">#87d068</Tag>
            <Tag color="#108ee9">#108ee9</Tag>
            <Tag color="purple-inverse">purple-inverse</Tag>
          </Space>
        </Flex>
      ),
    },
    {
      id: "status-icons",
      title: { zh: "状态标签与前置图标", en: "Status Tags & Icons" },
      description: {
        zh: "语义色配合 Antd 实心状态图标。",
        en: "Pair semantic colors with Antd filled status icons.",
      },
      code: `import { Space, Tag } from "@s-design/sui";
import { CheckCircleFilled, CloseCircleFilled, ExclamationCircleFilled, InfoCircleFilled } from "@icons";

export function TagStatusIconsDemo() {
return (
  <Space wrap size="small">
    <Tag icon={<CheckCircleFilled size={12} />} color="success">
      success
    </Tag>
    <Tag icon={<InfoCircleFilled size={12} />} color="processing">
      processing
    </Tag>
    <Tag icon={<ExclamationCircleFilled size={12} />} color="warning">
      warning
    </Tag>
    <Tag icon={<CloseCircleFilled size={12} />} color="error">
      error
    </Tag>
    <Tag color="default">default</Tag>
  </Space>
);
}`,
      render: () => (
        <Space wrap size="small">
          <Tag icon={<CheckCircleFilled size={12} />} color="success">
            success
          </Tag>
          <Tag icon={<InfoCircleFilled size={12} />} color="processing">
            processing
          </Tag>
          <Tag icon={<ExclamationCircleFilled size={12} />} color="warning">
            warning
          </Tag>
          <Tag icon={<CloseCircleFilled size={12} />} color="error">
            error
          </Tag>
          <Tag color="default">default</Tag>
        </Space>
      ),
    },
    {
      id: "variants",
      title: { zh: "Outlined / Filled / Solid 形态", en: "Variants & Borderless" },
      description: {
        zh: "对比描边、无框填充与实心三种视觉风格。",
        en: "Compare outlined, filled/borderless, and solid tag treatments.",
      },
      code: `import { Flex, Space, Tag } from "@s-design/sui";

export function TagVariantsDemo() {
return (
  <Flex vertical gap="small">
    <Space wrap size="small">
      <Tag color="blue" variant="outlined">Outlined</Tag>
      <Tag color="green" variant="outlined">Outlined</Tag>
      <Tag color="purple" variant="outlined">Outlined</Tag>
      <Tag color="red" variant="outlined">Outlined</Tag>
    </Space>
    <Space wrap size="small">
      <Tag color="blue" variant="filled">Filled</Tag>
      <Tag color="green" bordered={false}>Borderless</Tag>
      <Tag color="purple" variant="filled">Filled</Tag>
      <Tag color="red" variant="filled">Filled</Tag>
    </Space>
    <Space wrap size="small">
      <Tag color="blue" variant="solid">Solid</Tag>
      <Tag color="green" variant="solid">Solid</Tag>
      <Tag color="purple" variant="solid">Solid</Tag>
      <Tag color="red" variant="solid">Solid</Tag>
    </Space>
  </Flex>
);
}`,
      render: () => (
        <Flex vertical gap="small">
          <Space wrap size="small">
            <Tag color="blue" variant="outlined">
              Outlined
            </Tag>
            <Tag color="green" variant="outlined">
              Outlined
            </Tag>
            <Tag color="purple" variant="outlined">
              Outlined
            </Tag>
            <Tag color="red" variant="outlined">
              Outlined
            </Tag>
          </Space>
          <Space wrap size="small">
            <Tag color="blue" variant="filled">
              Filled
            </Tag>
            <Tag color="green" bordered={false}>
              Borderless
            </Tag>
            <Tag color="purple" variant="filled">
              Filled
            </Tag>
            <Tag color="red" variant="filled">
              Filled
            </Tag>
          </Space>
          <Space wrap size="small">
            <Tag color="blue" variant="solid">
              Solid
            </Tag>
            <Tag color="green" variant="solid">
              Solid
            </Tag>
            <Tag color="purple" variant="solid">
              Solid
            </Tag>
            <Tag color="red" variant="solid">
              Solid
            </Tag>
          </Space>
        </Flex>
      ),
    },
    {
      id: "checkable",
      title: { zh: "CheckableTag 多选筛选", en: "CheckableTag Filter" },
      description: {
        zh: "点击切换选中状态，适合分类筛选栏。",
        en: "Interactive multi-select tag strip for filtering.",
      },
      code: `import { createSignal } from "solid-js";
import { Space, Tag } from "@s-design/sui";

const categories = ["SolidJS 2.0", "TypeScript 7", "Less", "Vite 8", "Vitest"];

export function TagCheckableDemo() {
const [selected, setSelected] = createSignal<string[]>(["SolidJS 2.0", "Less"]);

const toggle = (name: string, checked: boolean) => {
  setSelected((prev) => (checked ? [...prev, name] : prev.filter((item) => item !== name)));
};

return (
  <Space wrap size="small">
    <span style={{ "font-size": "13px", color: "var(--s-color-text-tertiary)" }}>
      Categories:
    </span>
    {categories.map((cat) => (
      <Tag.CheckableTag checked={selected().includes(cat)} onChange={(ck) => toggle(cat, ck)}>
        {cat}
      </Tag.CheckableTag>
    ))}
  </Space>
);
}`,
      render: () => {
        const cats = ["SolidJS 2.0", "TypeScript 7", "Less", "Vite 8", "Vitest"];
        const [selected, setSelected] = createSignal<string[]>(["SolidJS 2.0", "Less"]);
        const toggle = (name: string, checked: boolean) => {
          setSelected((prev) => (checked ? [...prev, name] : prev.filter((item) => item !== name)));
        };
        return (
          <Space wrap size="small">
            <span style={{ "font-size": "13px", color: "var(--s-color-text-tertiary)" }}>
              {t("技术栈筛选：", "Categories:")}
            </span>
            {cats.map((c) => (
              <Tag.CheckableTag checked={selected().includes(c)} onChange={(ck) => toggle(c, ck)}>
                {c}
              </Tag.CheckableTag>
            ))}
          </Space>
        );
      },
    },
    {
      id: "basic",
      title: { zh: "基本", en: "Basic" },
      description: {
        zh: "基本标签的用法，支持链接跳转与关闭回调。",
        en: "Usage of basic Tag, including links and close callbacks.",
      },
      code: `import { Space, Tag } from "@s-design/sui";

export function TagBasicDemo() {
  return (
    <Space wrap>
      <Tag>Tag 1</Tag>
      <Tag href="https://github.com/solidjs/solid" target="_blank">Link</Tag>
      <Tag closable onClose={() => console.log("closed")}>Closable</Tag>
      <Tag closable onClose={(e) => e.preventDefault()}>Prevent Default</Tag>
    </Space>
  );
}`,
      render: () => (
        <Space wrap>
          <Tag>Tag 1</Tag>
          <Tag href="https://github.com/solidjs/solid" target="_blank">
            Link
          </Tag>
          <Tag closable onClose={() => message.info(t("已关闭", "Closed"))}>
            Closable
          </Tag>
          <Tag closable onClose={(e) => e.preventDefault()}>
            Prevent Default
          </Tag>
        </Space>
      ),
    },
    {
      id: "control",
      title: { zh: "动态添加和删除", en: "Add & Remove Dynamically" },
      description: {
        zh: "用数组生成一组标签，可以动态添加和删除。",
        en: "Generate a set of tags dynamically from an array.",
      },
      code: `import { createSignal, For } from "solid-js";
import { Button, Space, Tag } from "@s-design/sui";
import { PlusIcon } from "@icons";

export function TagControlDemo() {
  const [tags, setTags] = createSignal(["Unremovable", "Tag 2", "Tag 3"]);
  return (
    <Space wrap>
      <For each={tags()}>
        {(tag, i) => (
          <Tag closable={i() !== 0} onClose={() => setTags((prev) => prev.filter((x) => x !== tag))}>
            {tag}
          </Tag>
        )}
      </For>
      <Button size="small" type="dashed" icon={<PlusIcon size={12} />} onClick={() => setTags((p) => [...p, \`Tag \${p.length + 1}\`])}>
        New Tag
      </Button>
    </Space>
  );
}`,
      render: () => {
        const [tags, setTags] = createSignal(["Unremovable", "Tag 2", "Tag 3"]);
        return (
          <Space wrap>
            <For each={tags()}>
              {(tag, i) => (
                <Tag
                  closable={i() !== 0}
                  onClose={() => setTags((prev) => prev.filter((x) => x !== tag))}
                >
                  {tag}
                </Tag>
              )}
            </For>
            <Button
              size="small"
              type="dashed"
              icon={<PlusIcon size={12} />}
              onClick={() => setTags((p) => [...p, `Tag ${p.length + 1}`])}
            >
              New Tag
            </Button>
          </Space>
        );
      },
    },
    {
      id: "icon",
      title: { zh: "图标按钮", en: "Icon" },
      description: {
        zh: "当需要在 Tag 内嵌入 Icon 时，可以设置 icon 属性。",
        en: "Embed icons directly inside Tag using the icon prop.",
      },
      code: `import { Space, Tag } from "@s-design/sui";
import { CheckCircleFilled, InfoCircleFilled } from "@icons";

export function TagIconDemo() {
  return (
    <Space>
      <Tag icon={<CheckCircleFilled size={12} />} color="#55acee">Verified</Tag>
      <Tag icon={<InfoCircleFilled size={12} />} color="#3b5999">Info</Tag>
    </Space>
  );
}`,
      render: () => (
        <Space>
          <Tag icon={<CheckCircleFilled size={12} />} color="#55acee">
            Verified
          </Tag>
          <Tag icon={<InfoCircleFilled size={12} />} color="#3b5999">
            Info
          </Tag>
        </Space>
      ),
    },
    {
      id: "status",
      title: { zh: "预设状态的标签", en: "Status Tag" },
      description: {
        zh: "预设五种状态颜色，可以通过设置 color 为 success、processing、error、default、warning 来代表不同的状态。",
        en: "Preset status colors for success, processing, error, default, and warning.",
      },
      code: `import { Space, Tag } from "@s-design/sui";
import { CheckCircleFilled, CloseCircleFilled, ExclamationCircleFilled, InfoCircleFilled } from "@icons";

export function TagStatusDemo() {
  return (
    <Space wrap>
      <Tag icon={<CheckCircleFilled size={12} />} color="success">success</Tag>
      <Tag icon={<InfoCircleFilled size={12} />} color="processing">processing</Tag>
      <Tag icon={<CloseCircleFilled size={12} />} color="error">error</Tag>
      <Tag icon={<ExclamationCircleFilled size={12} />} color="warning">warning</Tag>
      <Tag color="default">default</Tag>
    </Space>
  );
}`,
      render: () => (
        <Space wrap>
          <Tag icon={<CheckCircleFilled size={12} />} color="success">
            success
          </Tag>
          <Tag icon={<InfoCircleFilled size={12} />} color="processing">
            processing
          </Tag>
          <Tag icon={<CloseCircleFilled size={12} />} color="error">
            error
          </Tag>
          <Tag icon={<ExclamationCircleFilled size={12} />} color="warning">
            warning
          </Tag>
          <Tag color="default">default</Tag>
        </Space>
      ),
    },
    {
      id: "customize",
      title: { zh: "自定义关闭按钮", en: "Custom Close Icon" },
      description: {
        zh: "可用 closeIcon 自定义关闭按钮图标或配置 closable 对象。",
        en: "Customize the close icon using closeIcon or closable config object.",
      },
      code: `import { Space, Tag } from "@s-design/sui";
import { CloseCircleFilled } from "@icons";

export function TagCustomizeDemo() {
  return (
    <Space>
      <Tag closable={{ "aria-label": "Close tag" }} closeIcon={<CloseCircleFilled size={12} />}>
        Custom Close
      </Tag>
    </Space>
  );
}`,
      render: () => (
        <Space>
          <Tag closable={{ "aria-label": "Close tag" }} closeIcon={<CloseCircleFilled size={12} />}>
            Custom Close
          </Tag>
        </Space>
      ),
    },
    {
      id: "disabled",
      title: { zh: "禁用状态", en: "Disabled" },
      description: {
        zh: "添加 disabled 属性禁用标签、链接和关闭按钮。",
        en: "Use disabled to disable tags, links, and close actions.",
      },
      code: `import { Space, Tag } from "@s-design/sui";

export function TagDisabledDemo() {
  return (
    <Space wrap>
      <Tag disabled>Default</Tag>
      <Tag disabled variant="outlined">Outlined</Tag>
      <Tag disabled closable>Closable</Tag>
      <Tag disabled href="https://example.com">Link</Tag>
    </Space>
  );
}`,
      render: () => (
        <Space wrap>
          <Tag disabled>Default</Tag>
          <Tag disabled variant="outlined">
            Outlined
          </Tag>
          <Tag disabled closable>
            Closable
          </Tag>
          <Tag disabled href="https://example.com">
            Link
          </Tag>
        </Space>
      ),
    },
    {
      id: "style-class",
      title: { zh: "自定义语义化样式", en: "Custom Semantic Styling" },
      description: {
        zh: "通过 classes 与 styles（对象或函数）精细定制 Tag 的 root、icon、content 与 close 插槽。",
        en: "Customize Tag semantic slots via object or function classes and styles.",
      },
      code: `import { Space, Tag } from "@s-design/sui";
import { CheckCircleFilled } from "@icons";

export function TagStyleClassDemo() {
  return (
    <Space>
      <Tag
        color="blue"
        icon={<CheckCircleFilled size={12} />}
        closable
        styles={{
          root: { "border-radius": "999px", "padding-inline": "10px" },
          content: { "font-weight": "600" },
        }}
      >
        Pill Tag
      </Tag>
      <Tag
        variant="solid"
        color="purple"
        styles={({ props }) => ({
          root: { opacity: props.disabled ? "0.5" : "0.95" },
        })}
      >
        Fn Style
      </Tag>
    </Space>
  );
}`,
      render: () => (
        <Space>
          <Tag
            color="blue"
            icon={<CheckCircleFilled size={12} />}
            closable
            styles={{
              root: { "border-radius": "999px", "padding-inline": "10px" },
              content: { "font-weight": "600" },
            }}
          >
            Pill Tag
          </Tag>
          <Tag
            variant="solid"
            color="purple"
            styles={({ props }) => ({
              root: { opacity: props.disabled ? "0.5" : "0.95" },
            })}
          >
            Fn Style
          </Tag>
        </Space>
      ),
    },
    {
      id: "borderless",
      title: { zh: "无边框", en: "Borderless" },
      description: {
        zh: "通过 bordered={false} 去掉标签边框。",
        en: "Remove tag borders by setting bordered={false}.",
      },
      code: `import { Divider, Flex, Tag } from "@s-design/sui";

export function TagBorderlessDemo() {
  return (
    <>
      <Flex gap="4px 0" wrap>
        <Tag bordered={false}>Tag 1</Tag>
        <Tag bordered={false}>Tag 2</Tag>
        <Tag bordered={false} closable>Tag 3</Tag>
        <Tag bordered={false} closable>Tag 4</Tag>
      </Flex>
      <Divider />
      <Flex gap="4px 0" wrap>
        <Tag bordered={false} color="processing">processing</Tag>
        <Tag bordered={false} color="success">success</Tag>
        <Tag bordered={false} color="error">error</Tag>
        <Tag bordered={false} color="warning">warning</Tag>
        <Tag bordered={false} color="magenta">magenta</Tag>
        <Tag bordered={false} color="red">red</Tag>
        <Tag bordered={false} color="volcano">volcano</Tag>
        <Tag bordered={false} color="orange">orange</Tag>
        <Tag bordered={false} color="gold">gold</Tag>
        <Tag bordered={false} color="lime">lime</Tag>
        <Tag bordered={false} color="green">green</Tag>
        <Tag bordered={false} color="cyan">cyan</Tag>
        <Tag bordered={false} color="blue">blue</Tag>
        <Tag bordered={false} color="geekblue">geekblue</Tag>
        <Tag bordered={false} color="purple">purple</Tag>
      </Flex>
    </>
  );
}`,
      render: () => (
        <>
          <Flex gap="4px 0" wrap>
            <Tag bordered={false}>Tag 1</Tag>
            <Tag bordered={false}>Tag 2</Tag>
            <Tag bordered={false} closable>
              Tag 3
            </Tag>
            <Tag bordered={false} closable>
              Tag 4
            </Tag>
          </Flex>
          <Divider />
          <Flex gap="4px 0" wrap>
            <For
              each={[
                "processing",
                "success",
                "error",
                "warning",
                "magenta",
                "red",
                "volcano",
                "orange",
                "gold",
                "lime",
                "green",
                "cyan",
                "blue",
                "geekblue",
                "purple",
              ]}
            >
              {(c) => (
                <Tag bordered={false} color={c}>
                  {c}
                </Tag>
              )}
            </For>
          </Flex>
        </>
      ),
    },
  ],
  props: [
    {
      name: "color",
      description: {
        zh: "预设状态色、预设色板、-inverse 反色或自定义 CSS 颜色",
        en: "Status, preset palette, -inverse preset, or custom CSS color",
      },
      type: "TagPresetColor | (string & {})",
      default: "'default'",
    },
    {
      name: "variant",
      description: {
        zh: "视觉形态（自定义色与反色默认 solid，bordered={false} 默认 filled，否则 outlined）",
        en: "Visual variant (defaults to solid for custom/inverse, filled if bordered=false, else outlined)",
      },
      type: "'outlined' | 'filled' | 'solid'",
      default: "'outlined'",
    },
    {
      name: "closable",
      description: {
        zh: "标签是否可以关闭，或传入对象配置图标与 aria-label",
        en: "Whether the tag is closable, or object config for icon/aria-label",
      },
      type: "boolean | { closeIcon?: JSX.Element; 'aria-label'?: string }",
      default: "false",
    },
    {
      name: "closeIcon",
      description: {
        zh: "自定义关闭图标（传入后自动启用可关闭，除非 closable={false}）",
        en: "Custom close icon element (enables closable unless closable=false)",
      },
      type: "JSX.Element",
    },
    {
      name: "icon",
      description: { zh: "前置图标", en: "Leading icon element" },
      type: "JSX.Element",
    },
    {
      name: "bordered",
      description: { zh: "是否有边框", en: "Whether to render a visible border" },
      type: "boolean",
      default: "true",
    },
    {
      name: "onClose",
      description: {
        zh: "关闭时的回调，调用 e.preventDefault() 可阻止内部隐藏",
        en: "Close callback; call e.preventDefault() to prevent built-in dismissal",
      },
      type: "(e: MouseEvent) => void",
    },
    {
      name: "onClick",
      description: { zh: "点击标签的回调", en: "Click handler on the tag root" },
      type: "(e: MouseEvent) => void",
    },
    {
      name: "classes",
      description: { zh: "语义化插槽类名映射", en: "Semantic class names map" },
      type: "SemanticClassNames<TagSlots>",
    },
    {
      name: "styles",
      description: { zh: "语义化插槽样式映射", en: "Semantic inline styles map" },
      type: "SemanticStyles<TagSlots>",
    },
  ],
  extraTables: [
    {
      id: "tag-checkable-props",
      title: { zh: "Tag.CheckableTag API", en: "Tag.CheckableTag API" },
      description: {
        zh: "可勾选筛选标签，支持点击波纹反馈。语义插槽：root。",
        en: "Interactive toggleable tag with click wave feedback. Semantic slot: root.",
      },
      props: [
        {
          name: "checked",
          description: { zh: "设置标签的选中状态", en: "Controlled checked state" },
          type: "boolean",
        },
        {
          name: "disabled",
          description: { zh: "是否禁用", en: "Whether the checkable tag is disabled" },
          type: "boolean",
          default: "false",
        },
        {
          name: "onChange",
          description: {
            zh: "点击标签时触发的回调",
            en: "Callback invoked when checked state toggles",
          },
          type: "(checked: boolean) => void",
        },
        {
          name: "classes",
          description: { zh: "语义化插槽类名映射", en: "Semantic class names map" },
          type: "SemanticClassNames<'root'>",
        },
        {
          name: "styles",
          description: { zh: "语义化插槽样式映射", en: "Semantic inline styles map" },
          type: "SemanticStyles<'root'>",
        },
      ],
    },
    {
      id: "tag-closable-config",
      title: { zh: "closable 对象配置", en: "closable Config" },
      props: [
        {
          name: "closeIcon",
          description: { zh: "自定义关闭图标", en: "Custom close icon node" },
          type: "JSX.Element",
        },
        {
          name: "aria-label",
          description: { zh: "关闭按钮无障碍标签", en: "Accessible label for the close button" },
          type: "string",
          default: '"Remove tag"',
        },
      ],
    },
  ],
  semanticSlots: [
    {
      slot: "root",
      description: { zh: "标签根元素 (.s-tag)", en: "Tag root element (.s-tag)" },
    },
    {
      slot: "icon",
      description: { zh: "图标容器 (.s-tag-icon)", en: "Icon wrapper (.s-tag-icon)" },
    },
    {
      slot: "content",
      description: { zh: "文字内容 (.s-tag-content)", en: "Label content (.s-tag-content)" },
    },
    {
      slot: "close",
      description: {
        zh: "关闭按钮 (.s-tag-close-icon)",
        en: "Close icon button (.s-tag-close-icon)",
      },
    },
  ],
  designTokens: [
    {
      name: "--s-radius-sm",
      description: { zh: "标签圆角", en: "Tag border radius" },
      type: "px",
      default: "4px",
    },
    {
      name: "--s-color-border",
      description: { zh: "默认描边色", en: "Default tag border color" },
      type: "color",
      default: "#d9d9d9 / #424242 (dark)",
    },
    {
      name: "--s-color-fill-alter",
      description: { zh: "默认标签背景色", en: "Default tag background fill" },
      type: "color",
      default: "rgba(0, 0, 0, 0.02) / rgba(255, 255, 255, 0.04) (dark)",
    },
    {
      name: "--s-color-fill-tertiary",
      description: { zh: "default filled 变体背景色", en: "Filled default tag background" },
      type: "color",
      default: "rgba(0, 0, 0, 0.04) / rgba(255, 255, 255, 0.08) (dark)",
    },
    {
      name: "--s-color-icon",
      description: { zh: "关闭按钮默认图标色", en: "Default close button icon color" },
      type: "color",
      default: "rgba(0, 0, 0, 0.45) / rgba(255, 255, 255, 0.45) (dark)",
    },
    {
      name: "--s-primary",
      description: {
        zh: "CheckableTag 选中背景色与 processing 语义色",
        en: "Checked CheckableTag and processing tag color",
      },
      type: "color",
      default: "#1677ff / #1668dc (dark)",
    },
    {
      name: "--s-success",
      description: { zh: "success 实心背景色", en: "Success solid tag background" },
      type: "color",
      default: "#52c41a / #49aa19 (dark)",
    },
    {
      name: "--s-warning",
      description: { zh: "warning 实心背景色", en: "Warning solid tag background" },
      type: "color",
      default: "#faad14 / #d89614 (dark)",
    },
    {
      name: "--s-error",
      description: { zh: "error 实心背景色", en: "Error solid tag background" },
      type: "color",
      default: "#ff4d4f / #dc4446 (dark)",
    },
  ],
  faq: [
    {
      question: {
        zh: "自定义 Hex 色值（如 #f50）为什么默认是实心背景？",
        en: "Why do custom hex colors such as #f50 render solid by default?",
      },
      answer: {
        zh: 'Tag 完整对齐 Ant Design 5.x 规则：预设色名默认 outlined 浅底描边，而自定义 Hex 色值与 -inverse 预设默认 solid 实心填充，并自动计算高对比度文字色。如需描边或浅底风格，请显式传入 variant="outlined" 或 variant="filled"。',
        en: 'Following Ant Design 5.x, preset names default to outlined tinted pills, while custom hex and -inverse colors default to solid fills with auto-contrast text. Pass variant="outlined" or "filled" to override.',
      },
    },
  ],
};
