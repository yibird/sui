import { createSignal } from "solid-js";
import { Button, Flex, message, Segmented, Space, Switch } from "@s-design/sui";
import { BellIcon, PlusIcon, SearchIcon, SparklesIcon } from "@icons";
import { t } from "../../state";
import type { ComponentDoc } from "../types";

export const buttonDoc: ComponentDoc = {
  name: "Button",
  slug: "button",
  category: "general",
  importName: "Button",
  title: { zh: "按钮", en: "Button" },
  description: {
    zh: "按钮用于开始一个即时操作。对齐 Ant Design 视觉规范与点击水波纹，支持 type / variant / color 组合、双汉字自动空格、加载延迟与语义化插槽。",
    en: "To trigger an operation. Matches Ant Design visuals and click wave feedback with type/variant/color combinations, autoInsertSpace, loading delay, and semantic slots.",
  },
  whenToUse: {
    zh: [
      "标记了一个或封装一组操作命令，响应用户点击行为，触发相应的业务逻辑。",
      "在表单提交、对话框确认、列表行内操作或工具栏中引导用户完成主要或次要动作。",
      "需要通过颜色、变体、图标或加载态区分操作层级与危险程度时。",
    ],
    en: [
      "To label or wrap an action command that responds to user clicks and triggers business logic.",
      "To guide users through primary or secondary actions in forms, modals, table rows, and toolbars.",
      "When actions need clear visual hierarchy, loading feedback, or semantic danger emphasis.",
    ],
  },
  howToUse: {
    description: {
      zh: "通过 type 快速使用预设样式，或组合 color 与 variant 构建更细粒度的按钮矩阵。",
      en: "Use type for preset button styles, or combine color and variant for fine-grained control.",
    },
    code: `import { Button, Space } from "@s-design/sui";

export function App() {
  return (
    <Space wrap>
      <Button type="primary">Primary</Button>
      <Button>Default</Button>
      <Button color="danger" variant="filled">
        Delete
      </Button>
    </Space>
  );
}`,
  },
  demos: [
    {
      id: "basic",
      title: { zh: "语法糖", en: "Type" },
      description: {
        zh: "主按钮、默认按钮、虚线按钮、文本按钮和链接按钮。",
        en: "Primary, default, dashed, text, and link button presets.",
      },
      code: `import { Button, message, Space } from "@s-design/sui";

export function BasicButtonDemo() {
  return (
    <Space wrap size="small">
      <Button type="primary" onClick={() => message.success("Primary clicked")}>
        Primary Button
      </Button>
      <Button type="default">Default Button</Button>
      <Button type="dashed">Dashed Button</Button>
      <Button type="text">Text Button</Button>
      <Button type="link" onClick={() => message.info("Link clicked")}>
        Link Button
      </Button>
    </Space>
  );
}`,
      render: () => (
        <Space wrap size="small">
          <Button
            type="primary"
            onClick={() => message.success(t("点击了主按钮", "Primary clicked"))}
          >
            Primary Button
          </Button>
          <Button type="default">Default Button</Button>
          <Button type="dashed">Dashed Button</Button>
          <Button type="text">Text Button</Button>
          <Button type="link" onClick={() => message.info(t("点击了链接按钮", "Link clicked"))}>
            Link Button
          </Button>
        </Space>
      ),
    },
    {
      id: "color-variant",
      title: { zh: "颜色与变体", en: "Color & Variant" },
      description: {
        zh: "通过 color 与 variant 自由组合语义色及预设色板。",
        en: "Combine color and variant freely across semantic and preset palettes.",
      },
      code: `import { Button, Flex, Space } from "@s-design/sui";

export function ColorVariantDemo() {
  return (
    <Flex vertical gap="small">
      <Space wrap size="small">
        <Button color="default" variant="solid">Default Solid</Button>
        <Button color="primary" variant="solid">Solid</Button>
        <Button color="primary" variant="outlined">Outlined</Button>
        <Button color="primary" variant="dashed">Dashed</Button>
        <Button color="primary" variant="filled">Filled</Button>
        <Button color="primary" variant="text">Text</Button>
        <Button color="primary" variant="link">Link</Button>
      </Space>
      <Space wrap size="small">
        <Button color="success" variant="solid">Success</Button>
        <Button color="warning" variant="filled">Warning</Button>
        <Button color="danger" variant="solid">Danger</Button>
        <Button color="cyan" variant="solid">Cyan</Button>
        <Button color="purple" variant="filled">Purple</Button>
      </Space>
    </Flex>
  );
}`,
      render: () => (
        <Flex vertical gap="small">
          <Space wrap size="small">
            <Button color="default" variant="solid">
              Default Solid
            </Button>
            <Button color="primary" variant="solid">
              Solid
            </Button>
            <Button color="primary" variant="outlined">
              Outlined
            </Button>
            <Button color="primary" variant="dashed">
              Dashed
            </Button>
            <Button color="primary" variant="filled">
              Filled
            </Button>
            <Button color="primary" variant="text">
              Text
            </Button>
            <Button color="primary" variant="link">
              Link
            </Button>
          </Space>
          <Space wrap size="small">
            <Button color="success" variant="solid">
              Success
            </Button>
            <Button color="warning" variant="filled">
              Warning
            </Button>
            <Button color="danger" variant="solid">
              Danger
            </Button>
            <Button color="cyan" variant="solid">
              Cyan
            </Button>
            <Button color="purple" variant="filled">
              Purple
            </Button>
          </Space>
        </Flex>
      ),
    },
    {
      id: "icon",
      title: { zh: "按钮图标", en: "Icon" },
      description: {
        zh: "支持 default / circle / round / square 形状与图标按钮组合。",
        en: "Supports default, circle, round, and square shapes with icons.",
      },
      code: `import { Button, Space } from "@s-design/sui";
import { BellIcon, PlusIcon, SearchIcon } from "@icons";

export function IconButtonDemo() {
  return (
    <Space wrap size="middle">
      <Button type="primary" shape="circle" icon={<SearchIcon size={15} />} aria-label="Search" />
      <Button type="primary" icon={<SearchIcon size={15} />}>Search</Button>
      <Button shape="square" icon={<PlusIcon size={15} />} aria-label="Add" />
      <Button shape="round" icon={<BellIcon size={15} />}>Alerts</Button>
    </Space>
  );
}`,
      render: () => (
        <Space wrap size="middle">
          <Button
            type="primary"
            shape="circle"
            icon={<SearchIcon size={15} />}
            aria-label="Search"
          />
          <Button type="primary" icon={<SearchIcon size={15} />}>
            {t("搜索", "Search")}
          </Button>
          <Button shape="square" icon={<PlusIcon size={15} />} aria-label="Add" />
          <Button shape="round" icon={<BellIcon size={15} />}>
            {t("通知", "Alerts")}
          </Button>
        </Space>
      ),
    },
    {
      id: "icon-placement",
      title: { zh: "按钮图标位置", en: "Icon Placement" },
      description: {
        zh: '通过 iconPlacement（或别名 iconPosition）控制图标位于 "start" 或 "end"。',
        en: 'Place icons at "start" or "end" via iconPlacement (or alias iconPosition).',
      },
      code: `import { createSignal } from "solid-js";
import { Button, Flex, Segmented, Space } from "@s-design/sui";
import { PlusIcon, SearchIcon, SparklesIcon } from "@icons";

export function IconPlacementDemo() {
  const [placement, setPlacement] = createSignal<"start" | "end">("end");
  return (
    <Flex vertical gap="middle">
      <Segmented
        value={placement()}
        onChange={(v) => setPlacement(v as "start" | "end")}
        options={["start", "end"]}
      />
      <Space wrap>
        <Button type="primary" icon={<SearchIcon size={15} />} iconPlacement={placement()}>
          Search
        </Button>
        <Button icon={<PlusIcon size={15} />} iconPlacement={placement()}>
          Create
        </Button>
        <Button type="dashed" icon={<SparklesIcon size={15} />} iconPlacement={placement()}>
          Generate
        </Button>
      </Space>
    </Flex>
  );
}`,
      render: () => {
        const [placement, setPlacement] = createSignal<"start" | "end">("end");
        return (
          <Flex vertical gap="middle">
            <Segmented
              value={placement()}
              onChange={(v) => setPlacement(v as "start" | "end")}
              options={["start", "end"]}
            />
            <Space wrap>
              <Button type="primary" icon={<SearchIcon size={15} />} iconPlacement={placement()}>
                {t("搜索", "Search")}
              </Button>
              <Button icon={<PlusIcon size={15} />} iconPlacement={placement()}>
                {t("新建", "Create")}
              </Button>
              <Button type="dashed" icon={<SparklesIcon size={15} />} iconPlacement={placement()}>
                {t("生成", "Generate")}
              </Button>
            </Space>
          </Flex>
        );
      },
    },
    {
      id: "disabled",
      title: { zh: "不可用状态", en: "Disabled" },
      description: {
        zh: "添加 disabled 属性即可让按钮处于不可用状态，同时支持 href 链接禁用。",
        en: "Mark a button or link button as disabled.",
      },
      code: `import { Button, Flex, Space } from "@s-design/sui";

export function DisabledButtonDemo() {
  return (
    <Flex vertical gap="small">
      <Space wrap>
        <Button type="primary">Primary</Button>
        <Button type="primary" disabled>Primary (disabled)</Button>
      </Space>
      <Space wrap>
        <Button>Default</Button>
        <Button disabled>Default (disabled)</Button>
      </Space>
      <Space wrap>
        <Button type="dashed">Dashed</Button>
        <Button type="dashed" disabled>Dashed (disabled)</Button>
      </Space>
      <Space wrap>
        <Button type="text">Text</Button>
        <Button type="text" disabled>Text (disabled)</Button>
      </Space>
      <Space wrap>
        <Button type="link" href="#/themes">Link</Button>
        <Button type="link" href="#/themes" disabled>Link (disabled)</Button>
      </Space>
    </Flex>
  );
}`,
      render: () => (
        <Flex vertical gap="small">
          <Space wrap>
            <Button type="primary">Primary</Button>
            <Button type="primary" disabled>
              Primary (disabled)
            </Button>
          </Space>
          <Space wrap>
            <Button>Default</Button>
            <Button disabled>Default (disabled)</Button>
          </Space>
          <Space wrap>
            <Button type="dashed">Dashed</Button>
            <Button type="dashed" disabled>
              Dashed (disabled)
            </Button>
          </Space>
          <Space wrap>
            <Button type="text">Text</Button>
            <Button type="text" disabled>
              Text (disabled)
            </Button>
          </Space>
          <Space wrap>
            <Button type="link" href="#/themes">
              Link
            </Button>
            <Button type="link" href="#/themes" disabled>
              Link (disabled)
            </Button>
          </Space>
        </Flex>
      ),
    },
    {
      id: "loading",
      title: { zh: "加载中状态", en: "Loading" },
      description: {
        zh: "支持常驻 loading、点击触发异步 loading、delay 延迟防闪烁以及自定义 loadingIcon。",
        en: "Supports static loading, click-triggered loading, delay debounce, and custom loadingIcon.",
      },
      code: `import { createSignal } from "solid-js";
import { Button, message, Space } from "@s-design/sui";
import { SparklesIcon } from "@icons";

export function LoadingDemo() {
  const [loading, setLoading] = createSignal(false);
  const [delayed, setDelayed] = createSignal(false);

  return (
    <Space wrap size="middle">
      <Button type="primary" loading>Loading</Button>
      <Button type="primary" loading shape="circle" aria-label="Loading" />
      <Button
        type="primary"
        loading={loading()}
        onClick={() => {
          setLoading(true);
          window.setTimeout(() => {
            setLoading(false);
            message.success("Submitted");
          }, 1200);
        }}
      >
        {loading() ? "Submitting..." : "Click to Load"}
      </Button>
      <Button
        loading={delayed() ? { delay: 500 } : false}
        onClick={() => {
          setDelayed(true);
          window.setTimeout(() => setDelayed(false), 1800);
        }}
      >
        {delayed() ? "Delayed..." : "Delay 500ms"}
      </Button>
      <Button type="default" loading loadingIcon={<SparklesIcon size={14} />}>
        Custom Icon
      </Button>
    </Space>
  );
}`,
      render: () => {
        const [loading, setLoading] = createSignal(false);
        const [delayed, setDelayed] = createSignal(false);
        return (
          <Space wrap size="middle">
            <Button type="primary" loading>
              {t("加载中", "Loading")}
            </Button>
            <Button type="primary" loading shape="circle" aria-label="Loading" />
            <Button
              type="primary"
              loading={loading()}
              onClick={() => {
                setLoading(true);
                window.setTimeout(() => {
                  setLoading(false);
                  message.success(t("提交完成", "Submitted"));
                }, 1200);
              }}
            >
              {loading() ? t("提交中...", "Submitting...") : t("点击加载", "Click to Load")}
            </Button>
            <Button
              loading={delayed() ? { delay: 500 } : false}
              onClick={() => {
                setDelayed(true);
                window.setTimeout(() => setDelayed(false), 1800);
              }}
            >
              {delayed() ? t("延迟触发中...", "Delayed...") : t("延迟 500ms", "Delay 500ms")}
            </Button>
            <Button type="default" loading loadingIcon={<SparklesIcon size={14} />}>
              {t("自定义图标", "Custom Icon")}
            </Button>
          </Space>
        );
      },
    },
    {
      id: "ghost",
      title: { zh: "幽灵按钮", en: "Ghost Button" },
      description: {
        zh: "幽灵按钮将背景设为透明，常用于深色或复杂背景。",
        en: "Ghost property makes button background transparent for dark surfaces.",
      },
      code: `import { Button, Space } from "@s-design/sui";

export function GhostButtonDemo() {
  return (
    <div style={{ padding: "16px", background: "rgb(190, 200, 200)", "border-radius": "var(--s-radius)" }}>
      <Space wrap>
        <Button type="primary" ghost>Primary</Button>
        <Button ghost>Default</Button>
        <Button type="dashed" ghost>Dashed</Button>
        <Button type="primary" danger ghost>Danger</Button>
        <Button disabled ghost>Disabled</Button>
      </Space>
    </div>
  );
}`,
      render: () => (
        <div
          style={{
            padding: "16px",
            background: "rgba(0, 21, 41, 0.85)",
            "border-radius": "var(--s-radius)",
          }}
        >
          <Space wrap>
            <Button type="primary" ghost>
              Primary
            </Button>
            <Button ghost>Default</Button>
            <Button type="dashed" ghost>
              Dashed
            </Button>
            <Button type="primary" danger ghost>
              Danger
            </Button>
            <Button disabled ghost>
              Disabled
            </Button>
          </Space>
        </div>
      ),
    },
    {
      id: "size",
      title: { zh: "按钮尺寸", en: "Size" },
      description: {
        zh: "大（40px）、中（32px，medium/middle）、小（24px）三种尺寸。",
        en: "Large (40px), medium/middle (32px), and small (24px) button sizes.",
      },
      code: `import { createSignal } from "solid-js";
import { Button, Flex, Segmented, Space } from "@s-design/sui";
import { PlusIcon, SearchIcon } from "@icons";

export function SizeDemo() {
  const [size, setSize] = createSignal<"small" | "medium" | "large">("medium");
  return (
    <Flex vertical gap="middle">
      <Segmented
        value={size()}
        onChange={(v) => setSize(v as "small" | "medium" | "large")}
        options={["small", "medium", "large"]}
      />
      <Space wrap size="small">
        <Button type="primary" size={size()}>Primary</Button>
        <Button size={size()}>Default</Button>
        <Button type="dashed" size={size()}>Dashed</Button>
        <Button type="link" size={size()}>Link</Button>
        <Button size={size()} shape="round" icon={<PlusIcon size={14} />}>Add</Button>
        <Button size={size()} shape="circle" icon={<SearchIcon size={14} />} aria-label="Search" />
      </Space>
    </Flex>
  );
}`,
      render: () => {
        const [size, setSize] = createSignal<"small" | "medium" | "large">("medium");
        return (
          <Flex vertical gap="middle">
            <Segmented
              value={size()}
              onChange={(v) => setSize(v as "small" | "medium" | "large")}
              options={["small", "medium", "large"]}
            />
            <Space wrap size="small">
              <Button type="primary" size={size()}>
                Primary
              </Button>
              <Button size={size()}>Default</Button>
              <Button type="dashed" size={size()}>
                Dashed
              </Button>
              <Button type="link" size={size()}>
                Link
              </Button>
              <Button size={size()} shape="round" icon={<PlusIcon size={14} />}>
                {t("新增", "Add")}
              </Button>
              <Button
                size={size()}
                shape="circle"
                icon={<SearchIcon size={14} />}
                aria-label="Search"
              />
            </Space>
          </Flex>
        );
      },
    },
    {
      id: "danger",
      title: { zh: "危险按钮", en: "Danger Buttons" },
      description: {
        zh: "danger 属性用于标识删除、撤销等高风险操作。",
        en: "Use danger to highlight destructive actions.",
      },
      code: `import { Button, Space } from "@s-design/sui";

export function DangerButtonDemo() {
  return (
    <Space wrap>
      <Button type="primary" danger>Primary</Button>
      <Button danger>Default</Button>
      <Button type="dashed" danger>Dashed</Button>
      <Button type="text" danger>Text</Button>
      <Button type="link" danger>Link</Button>
    </Space>
  );
}`,
      render: () => (
        <Space wrap>
          <Button type="primary" danger>
            Primary
          </Button>
          <Button danger>Default</Button>
          <Button type="dashed" danger>
            Dashed
          </Button>
          <Button type="text" danger>
            Text
          </Button>
          <Button type="link" danger>
            Link
          </Button>
        </Space>
      ),
    },
    {
      id: "multiple",
      title: { zh: "多个按钮组合", en: "Multiple Buttons" },
      description: {
        zh: "一个操作区域建议最多有一个主按钮，其余使用次级按钮或紧凑按钮组。",
        en: "Combine primary and secondary buttons cleanly with Space or Space.Compact.",
      },
      code: `import { Button, Space } from "@s-design/sui";

export function MultipleButtonDemo() {
  return (
    <Space>
      <Button type="primary">Primary</Button>
      <Button>Secondary</Button>
      <Space.Compact>
        <Button>Actions</Button>
        <Button>More</Button>
      </Space.Compact>
    </Space>
  );
}`,
      render: () => (
        <Space wrap>
          <Button type="primary">Primary</Button>
          <Button>Secondary</Button>
          <Space.Compact>
            <Button>Actions</Button>
            <Button>More</Button>
          </Space.Compact>
        </Space>
      ),
    },
    {
      id: "block",
      title: { zh: "Block 按钮", en: "Block Button" },
      description: {
        zh: "block 属性将使按钮宽度适合其父宽度。",
        en: "block makes the button fill the width of its parent container.",
      },
      code: `import { Button, Flex } from "@s-design/sui";

export function BlockButtonDemo() {
  return (
    <Flex vertical gap="small" style={{ "max-width": "360px" }}>
      <Button type="primary" block>Primary</Button>
      <Button block>Default</Button>
      <Button type="dashed" block>Dashed</Button>
      <Button disabled block>Disabled</Button>
      <Button type="link" block>Link</Button>
    </Flex>
  );
}`,
      render: () => (
        <Flex vertical gap="small" style={{ "max-width": "360px" }}>
          <Button type="primary" block>
            Primary
          </Button>
          <Button block>Default</Button>
          <Button type="dashed" block>
            Dashed
          </Button>
          <Button disabled block>
            Disabled
          </Button>
          <Button type="link" block>
            Link
          </Button>
        </Flex>
      ),
    },
    {
      id: "linear-gradient",
      title: { zh: "渐变按钮", en: "Gradient Button" },
      description: {
        zh: "通过 style 或 classes 自定义渐变背景色按钮。",
        en: "Create gradient CTA buttons using custom style or classes.",
      },
      code: `import { Button, Space } from "@s-design/sui";
import { SparklesIcon } from "@icons";

export function LinearGradientButtonDemo() {
  return (
    <Space wrap>
      <Button
        type="primary"
        size="large"
        icon={<SparklesIcon size={16} />}
        style={{
          background: "linear-gradient(135deg, #6253e1, #04befe)",
          "border-color": "transparent",
          "box-shadow": "0 4px 12px rgba(98, 83, 225, 0.35)",
        }}
      >
        Gradient Button
      </Button>
      <Button
        type="primary"
        href="#/themes"
        style={{
          background: "linear-gradient(90deg, #ff6b6b, #ffa94d)",
          "border-color": "transparent",
        }}
      >
        Explore Themes
      </Button>
    </Space>
  );
}`,
      render: () => (
        <Space wrap>
          <Button
            type="primary"
            size="large"
            icon={<SparklesIcon size={16} />}
            style={{
              background: "linear-gradient(135deg, #6253e1, #04befe)",
              "border-color": "transparent",
              "box-shadow": "0 4px 12px rgba(98, 83, 225, 0.35)",
            }}
          >
            Gradient Button
          </Button>
          <Button
            type="primary"
            href="#/themes"
            style={{
              background: "linear-gradient(90deg, #ff6b6b, #ffa94d)",
              "border-color": "transparent",
            }}
          >
            {t("探索主题", "Explore Themes")}
          </Button>
        </Space>
      ),
    },
    {
      id: "chinese-space",
      title: { zh: "移除两个汉字之间的空格", en: "Chinese Characters Space" },
      description: {
        zh: "当按钮内仅有两个汉字时默认自动插入空格，可通过 autoInsertSpace={false} 关闭。",
        en: "Automatically inserts a space between two CJK chars unless autoInsertSpace={false}.",
      },
      code: `import { createSignal } from "solid-js";
import { Button, Flex, Space, Switch } from "@s-design/sui";

export function ChineseSpaceDemo() {
  const [autoSpace, setAutoSpace] = createSignal(true);
  return (
    <Flex vertical gap="middle">
      <Space align="center">
        <span>autoInsertSpace:</span>
        <Switch checked={autoSpace()} onChange={setAutoSpace} />
      </Space>
      <Space wrap>
        <Button type="primary" htmlType="submit" autoInsertSpace={autoSpace()}>确定</Button>
        <Button htmlType="reset" autoInsertSpace={autoSpace()}>取消</Button>
        <Button type="dashed" autoInsertSpace={autoSpace()}>保存草稿</Button>
      </Space>
    </Flex>
  );
}`,
      render: () => {
        const [autoSpace, setAutoSpace] = createSignal(true);
        return (
          <Flex vertical gap="middle">
            <Space align="center">
              <span>{t("自动插入空格：", "autoInsertSpace:")}</span>
              <Switch checked={autoSpace()} onChange={setAutoSpace} />
            </Space>
            <Space wrap>
              <Button type="primary" htmlType="submit" autoInsertSpace={autoSpace()}>
                确定
              </Button>
              <Button htmlType="reset" autoInsertSpace={autoSpace()}>
                取消
              </Button>
              <Button type="dashed" autoInsertSpace={autoSpace()}>
                保存草稿
              </Button>
            </Space>
          </Flex>
        );
      },
    },
    {
      id: "style-class",
      title: { zh: "自定义语义结构的样式和类", en: "Custom semantic dom styling" },
      description: {
        zh: "通过 classes 与 styles（对象或函数）精准定制 root、icon、content 插槽。",
        en: "Customize root, icon, and content slots via object or function classes and styles.",
      },
      code: `import { Button, Flex } from "@s-design/sui";
import { SparklesIcon } from "@icons";

export function StyleClassButtonDemo() {
  return (
    <Flex gap="middle" wrap>
      <Button
        type="default"
        icon={<SparklesIcon size={15} />}
        classes={{ root: "custom-btn-root" }}
        styles={{
          root: { "border-radius": "999px", "border-color": "var(--s-primary)" },
          icon: { color: "var(--s-primary)" },
          content: { "font-weight": 600 },
        }}
      >
        Object Semantic
      </Button>
      <Button
        type="primary"
        icon={<SparklesIcon size={15} />}
        styles={({ props }) => ({
          root: {
            "border-radius": props.type === "primary" ? "999px" : "6px",
          },
          content: { "letter-spacing": "0.03em" },
        })}
      >
        Function Semantic
      </Button>
    </Flex>
  );
}`,
      render: () => (
        <Flex gap="middle" wrap>
          <Button
            type="default"
            icon={<SparklesIcon size={15} />}
            classes={{ root: "custom-btn-root" }}
            styles={{
              root: { "border-radius": "999px", "border-color": "var(--s-primary)" },
              icon: { color: "var(--s-primary)" },
              content: { "font-weight": 600 },
            }}
          >
            {t("对象语义插槽", "Object Semantic")}
          </Button>
          <Button
            type="primary"
            icon={<SparklesIcon size={15} />}
            styles={({ props }) => ({
              root: {
                "border-radius": props.type === "primary" ? "999px" : "6px",
              },
              content: { "letter-spacing": "0.03em" },
            })}
          >
            {t("函数语义插槽", "Function Semantic")}
          </Button>
        </Flex>
      ),
    },
    {
      id: "component-token",
      title: { zh: "组件 Token", en: "Component Token" },
      description: {
        zh: "通过 CSS 变量自定义按钮高度、圆角与主色令牌。",
        en: "Customize button height, radius, and color tokens via CSS custom properties.",
      },
      code: `import { Button, Space } from "@s-design/sui";

export function TokenButtonDemo() {
  return (
    <div style={{ "--s-primary": "#722ed1", "--s-primary-hover": "#9254de", "--s-radius": "10px" } as any}>
      <Space wrap>
        <Button type="primary">Purple Primary</Button>
        <Button>Rounded Default</Button>
        <Button type="dashed">Rounded Dashed</Button>
      </Space>
    </div>
  );
}`,
      render: () => (
        <div
          style={{ "--s-primary": "#722ed1", "--s-primary-hover": "#9254de", "--s-radius": "10px" }}
        >
          <Space wrap>
            <Button type="primary">Purple Primary</Button>
            <Button>Rounded Default</Button>
            <Button type="dashed">Rounded Dashed</Button>
          </Space>
        </div>
      ),
    },
  ],
  props: [
    {
      name: "type",
      description: {
        zh: "按钮预设类型；未传入 variant 时决定默认变体与颜色",
        en: "Button preset type; selects default variant and color when variant is omitted",
      },
      type: '"primary" | "default" | "dashed" | "text" | "link" | "secondary" | "ghost"',
      default: '"default"',
    },
    {
      name: "variant",
      description: { zh: "视觉变体（优先级高于 type）", en: "Visual variant (overrides type)" },
      type: '"solid" | "outlined" | "dashed" | "filled" | "text" | "link"',
    },
    {
      name: "color",
      description: {
        zh: "按钮语义色或 Ant Design 预设色（blue、purple、cyan、green、magenta、pink、red、orange、yellow、volcano、geekblue、lime、gold）",
        en: "Semantic color or Ant Design preset color key (blue, purple, cyan, green, magenta, pink, red, orange, yellow, volcano, geekblue, lime, gold)",
      },
      type: '"default" | "primary" | "danger" | "success" | "warning" | AntdPresetColorKey',
    },
    {
      name: "danger",
      description: {
        zh: "危险操作态（强制将 color 设为 danger）",
        en: 'Danger state (forces color to "danger")',
      },
      type: "boolean",
      default: "false",
    },
    {
      name: "ghost",
      description: {
        zh: "幽灵属性，使按钮背景透明",
        en: "Make button background transparent for dark surfaces",
      },
      type: "boolean",
      default: "false",
    },
    {
      name: "size",
      description: {
        zh: "按钮尺寸，缺省继承 Space.Compact 或 ConfigProvider",
        en: "Button size; falls back to Space.Compact or ConfigProvider",
      },
      type: '"small" | "middle" | "large"',
      default: '"middle"',
    },
    {
      name: "shape",
      description: { zh: "按钮形状", en: "Shape of the button" },
      type: '"default" | "circle" | "round"',
      default: '"default"',
    },
    {
      name: "icon",
      description: { zh: "设置按钮的图标元素", en: "Icon element rendered inside the button" },
      type: "JSX.Element",
    },
    {
      name: "iconPosition",
      description: { zh: "设置按钮图标组件的位置", en: "Position of the icon relative to content" },
      type: '"start" | "end"',
      default: '"start"',
    },
    {
      name: "iconPlacement",
      description: {
        zh: "iconPosition 的别名（优先级高于 iconPosition）",
        en: "Alias for iconPosition (takes precedence over iconPosition)",
      },
      type: '"start" | "end"',
      default: '"start"',
    },
    {
      name: "loading",
      description: {
        zh: "加载状态或延迟/自定义图标配置",
        en: "Loading state or delay/icon config",
      },
      type: "boolean | ButtonLoadingConfig",
      default: "false",
    },
    {
      name: "loadingIcon",
      description: {
        zh: "自定义按钮加载图标（也支持通过 ConfigProvider 全局配置）",
        en: "Custom loading icon (also configurable globally via ConfigProvider)",
      },
      type: "JSX.Element",
    },
    {
      name: "disabled",
      description: {
        zh: "禁用状态，缺省继承 ConfigProvider.componentDisabled",
        en: "Disabled state; falls back to ConfigProvider.componentDisabled",
      },
      type: "boolean",
      default: "false",
    },
    {
      name: "block",
      description: { zh: "将按钮宽度调整为其父宽度的选项", en: "Fit button width to parent" },
      type: "boolean",
      default: "false",
    },
    {
      name: "autoInsertSpace",
      description: {
        zh: "按钮仅包含两个汉字且无图标/加载态时自动添加空格",
        en: "Automatically insert a space between 2 CJK chars when no icon/spinner is present",
      },
      type: "boolean",
      default: "true",
    },
    {
      name: "href",
      description: {
        zh: "点击跳转的地址（指定后渲染为 <a> 元素，禁用时省略 href 并设 tabindex=-1）",
        en: "Redirect URL; renders an <a> element when defined (omitted with tabindex=-1 when disabled)",
      },
      type: "string",
    },
    {
      name: "target",
      description: {
        zh: '相当于 a 链接的 target 属性，href 存在时生效；设为 "_blank" 时自动补充 rel="noopener noreferrer"',
        en: 'Target attribute of the rendered <a>; automatically adds rel="noopener noreferrer" for "_blank"',
      },
      type: "string",
    },
    {
      name: "htmlType",
      description: {
        zh: "设置 button 原生的 type 值（仅非 href 模式下生效）",
        en: "Native HTML button type attribute (button mode only)",
      },
      type: '"submit" | "button" | "reset"',
      default: '"button"',
    },
    {
      name: "title",
      description: { zh: "原生 title 提示属性", en: "Native title attribute" },
      type: "string",
    },
    {
      name: "tabindex",
      description: { zh: "原生 tabindex 属性", en: "Native tabindex attribute" },
      type: "number",
    },
    {
      name: "aria-label",
      description: {
        zh: "透传无障碍标签（图标按钮建议配置）",
        en: "ARIA accessible label (recommended for icon-only buttons)",
      },
      type: "string",
    },
    {
      name: "aria-expanded",
      description: {
        zh: "透传 ARIA 展开状态属性",
        en: "ARIA expanded state attribute",
      },
      type: '"true" | "false" | boolean',
    },
    {
      name: "aria-controls",
      description: {
        zh: "透传受控区域元素 ID",
        en: "ARIA controls target element ID",
      },
      type: "string",
    },
    {
      name: "aria-pressed",
      description: {
        zh: "透传 ARIA 切换按钮按下状态",
        en: "ARIA toggle button pressed state",
      },
      type: '"true" | "false" | "mixed" | boolean',
    },
    {
      name: "onClick",
      description: {
        zh: "点击回调（禁用或加载态下自动阻止）",
        en: "Click handler (ignored when disabled or loading)",
      },
      type: "JSX.EventHandler<HTMLButtonElement | HTMLAnchorElement, MouseEvent>",
    },
    {
      name: "ref",
      description: {
        zh: "获取底层 <button> 或 <a> DOM 元素引用",
        en: "Callback ref receiving the underlying button or anchor element",
      },
      type: "(el: HTMLButtonElement | HTMLAnchorElement) => void",
    },
    {
      name: "class",
      description: {
        zh: "自定义根节点类名",
        en: "Custom class name on root element",
      },
      type: "string",
    },
    {
      name: "style",
      description: {
        zh: "自定义根节点行内样式",
        en: "Custom inline style on root element",
      },
      type: "JSX.CSSProperties | string",
    },
    {
      name: "classes",
      description: { zh: "语义化插槽类名映射", en: "Semantic slot class name map" },
      type: 'SemanticClassNames<"root" | "icon" | "content">',
    },
    {
      name: "styles",
      description: { zh: "语义化插槽行内样式映射", en: "Semantic slot inline style map" },
      type: 'SemanticStyles<"root" | "icon" | "content">',
    },
  ],
  extraTables: [
    {
      id: "button-loading-config",
      title: { zh: "ButtonLoadingConfig", en: "ButtonLoadingConfig" },
      description: {
        zh: "loading 为对象时的配置结构。",
        en: "Configuration object accepted when loading is an object.",
      },
      props: [
        {
          name: "delay",
          description: {
            zh: "延迟显示加载效果的时间（毫秒），用于防止短暂请求闪烁",
            en: "Delay in milliseconds before showing the loading indicator",
          },
          type: "number",
          default: "0",
        },
        {
          name: "icon",
          description: {
            zh: "自定义加载中图标元素（默认旋转 LoaderIcon）",
            en: "Custom loading icon element (defaults to spinning LoaderIcon)",
          },
          type: "JSX.Element",
        },
      ],
    },
  ],
  semanticSlots: [
    {
      slot: "root",
      description: { zh: "按钮根元素 (<button> / <a>)", en: "Root button or anchor element" },
    },
    { slot: "icon", description: { zh: "图标容器节点", en: "Icon wrapper element" } },
    { slot: "content", description: { zh: "文本内容容器", en: "Label content wrapper" } },
  ],
  designTokens: [
    {
      name: "--s-control-height",
      description: {
        zh: "默认按钮高度（紧凑模式下 28px）",
        en: "Middle button height (28px in compact mode)",
      },
      type: "length",
      default: "32px",
    },
    {
      name: "--s-control-height-sm",
      description: {
        zh: "小号按钮高度（紧凑模式下 22px）",
        en: "Small button height (22px in compact mode)",
      },
      type: "length",
      default: "24px",
    },
    {
      name: "--s-control-height-lg",
      description: {
        zh: "大号按钮高度（紧凑模式下 36px）",
        en: "Large button height (36px in compact mode)",
      },
      type: "length",
      default: "40px",
    },
    {
      name: "--s-radius",
      description: { zh: "默认圆角半径", en: "Default border radius" },
      type: "length",
      default: "6px",
    },
    {
      name: "--s-primary",
      description: {
        zh: "主色按钮填充、描边与文字色",
        en: "Primary solid fill, border, and text color",
      },
      type: "color",
      default: "#1677ff",
    },
    {
      name: "--s-primary-hover",
      description: { zh: "主色悬停态颜色", en: "Primary hover state color" },
      type: "color",
      default: "#4096ff",
    },
    {
      name: "--s-primary-fg",
      description: { zh: "主色实心按钮前景文字色", en: "Primary solid button foreground color" },
      type: "color",
      default: "#ffffff",
    },
    {
      name: "--s-error",
      description: { zh: "危险按钮颜色", en: "Danger button color" },
      type: "color",
      default: "#ff4d4f",
    },
    {
      name: "--s-success",
      description: { zh: "成功语义色按钮颜色", en: "Success semantic button color" },
      type: "color",
      default: "#52c41a",
    },
    {
      name: "--s-warning",
      description: { zh: "警告语义色按钮颜色", en: "Warning semantic button color" },
      type: "color",
      default: "#faad14",
    },
    {
      name: "--s-color-bg-container",
      description: { zh: "描边/虚线按钮背景色", en: "Background for outlined and dashed buttons" },
      type: "color",
      default: "#ffffff",
    },
    {
      name: "--s-color-border",
      description: { zh: "默认按钮边框色", en: "Default button border color" },
      type: "color",
      default: "#d9d9d9",
    },
    {
      name: "--s-color-bg-disabled",
      description: { zh: "禁用态按钮背景色", en: "Disabled button background color" },
      type: "color",
      default: "rgba(0, 0, 0, 0.04)",
    },
    {
      name: "--s-shadow-primary",
      description: { zh: "主按钮微阴影", en: "Subtle drop shadow for solid primary button" },
      type: "shadow",
      default: "0 2px 0 rgba(5, 145, 255, 0.1)",
    },
  ],
  faq: [
    {
      question: {
        zh: '为什么设置了 type="primary" 同时传 variant="outlined" 时显示的是描边样式？',
        en: 'Why does variant="outlined" override type="primary"?',
      },
      answer: {
        zh: '源码中仅当未传 variant 时才会根据 type 映射默认变体与颜色；传入 variant 后优先使用 variant，若仍需主色请显式传 color="primary"。',
        en: 'In Button.tsx, type only maps to a default variant and color when variant is omitted. Pass color="primary" explicitly alongside variant when you want a primary-tinted variant.',
      },
    },
    {
      question: {
        zh: 'ghost 属性与 type="ghost" 有什么区别？',
        en: 'What is the difference between the ghost prop and type="ghost"?',
      },
      answer: {
        zh: '两者都会添加 .s-btn-background-ghost 透明背景样式，但 type="ghost" 还会将 variant 设为 "text"；若需带白色或主题色描边的幽灵按钮，建议配合 ghost 属性使用（例如 <Button type="primary" ghost>）。',
        en: 'Both apply .s-btn-background-ghost for transparent background, while type="ghost" also maps variant to "text". Use the boolean ghost prop (e.g. <Button type="primary" ghost>) for outlined ghost buttons.',
      },
    },
  ],
};
