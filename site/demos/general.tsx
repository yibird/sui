import { createSignal } from "solid-js";
import { Button, Flex, FloatButton, message, Segmented, Space, Switch } from "@sui";
import {
  ArrowUpIcon,
  BellIcon,
  FileTextIcon,
  PlusIcon,
  SearchIcon,
  SparklesIcon,
} from "_utils/icons";
import { t } from "../state";
import { typographyDoc } from "./components/typography";
import type { ComponentDoc } from "./types";

const buttonDoc: ComponentDoc = {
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
    code: `import { Button, Space } from "sui";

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
      id: "types",
      title: { zh: "按钮类型", en: "Type" },
      description: {
        zh: "主按钮、默认按钮、填充按钮（secondary）、虚线按钮、文本按钮和链接按钮。",
        en: "Primary, default, filled (secondary), dashed, text, and link button presets.",
      },
      code: `import { Button, message, Space } from "sui";

export function TypesDemo() {
  return (
    <Space wrap size="small">
      <Button type="primary" onClick={() => message.success("Primary clicked")}>
        确定
      </Button>
      <Button type="default">Default</Button>
      <Button type="secondary">Filled</Button>
      <Button type="dashed">Dashed</Button>
      <Button type="text">Text</Button>
      <Button type="link" onClick={() => message.info("Link clicked")}>
        Link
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
            确定
          </Button>
          <Button type="default">Default</Button>
          <Button type="secondary">Filled</Button>
          <Button type="dashed">Dashed</Button>
          <Button type="text">Text</Button>
          <Button type="link" onClick={() => message.info(t("点击了链接按钮", "Link clicked"))}>
            Link
          </Button>
        </Space>
      ),
    },
    {
      id: "color-variant",
      title: { zh: "颜色与变体矩阵", en: "Color & Variant" },
      description: {
        zh: "通过 color 与 variant 自由组合语义色及预设色板；variant 优先级高于 type，danger 会强制覆盖 color。",
        en: "Combine color and variant freely across semantic and preset palettes; variant overrides type and danger overrides color.",
      },
      code: `import { Button, Flex, Space } from "sui";

export function ColorVariantDemo() {
  return (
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
        <Button color="success" variant="outlined">
          Success
        </Button>
        <Button color="warning" variant="filled">
          Warning
        </Button>
        <Button color="warning" variant="outlined">
          Warning
        </Button>
        <Button color="danger" variant="solid">
          Danger
        </Button>
        <Button color="danger" variant="filled">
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
            <Button color="success" variant="outlined">
              Success
            </Button>
            <Button color="warning" variant="filled">
              Warning
            </Button>
            <Button color="warning" variant="outlined">
              Warning
            </Button>
            <Button color="danger" variant="solid">
              Danger
            </Button>
            <Button color="danger" variant="filled">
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
      id: "icons-shapes",
      title: { zh: "图标、位置与形状", en: "Icons, Position & Shapes" },
      description: {
        zh: '支持 circle / round / default 形状以及 iconPosition（或其别名 iconPlacement）控制图标在 "start" 或 "end"。',
        en: 'Supports circle, round, and default shapes with iconPosition (or its alias iconPlacement) set to "start" or "end".',
      },
      code: `import { Button, Space } from "sui";
import { BellIcon, PlusIcon, SearchIcon, SparklesIcon } from "_utils/icons";

export function IconsShapesDemo() {
  return (
    <Space wrap size="middle">
      <Button
        type="primary"
        shape="circle"
        icon={<SearchIcon size={15} />}
        aria-label="Search"
      />
      <Button type="primary" icon={<SearchIcon size={15} />}>
        Search
      </Button>
      <Button shape="round" icon={<PlusIcon size={15} />} iconPosition="end">
        Create
      </Button>
      <Button shape="circle" icon={<BellIcon size={15} />} aria-label="Notifications" />
      <Button type="dashed" shape="round" icon={<SparklesIcon size={15} />} iconPlacement="start">
        Generate
      </Button>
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
          <Button shape="round" icon={<PlusIcon size={15} />} iconPosition="end">
            {t("新建项目", "Create")}
          </Button>
          <Button shape="circle" icon={<BellIcon size={15} />} aria-label="Notifications" />
          <Button
            type="dashed"
            shape="round"
            icon={<SparklesIcon size={15} />}
            iconPlacement="start"
          >
            {t("智能生成", "Generate")}
          </Button>
        </Space>
      ),
    },
    {
      id: "sizes",
      title: { zh: "交互式尺寸切换", en: "Sizes" },
      description: {
        zh: "对齐 Ant Design 的 24px / 32px / 40px 高度规范（紧凑模式下为 22px / 28px / 36px）。",
        en: "Matches Ant Design control heights: 24px / 32px / 40px (22px / 28px / 36px in compact mode).",
      },
      code: `import { createSignal } from "solid-js";
import { Button, Flex, Segmented, Space } from "sui";
import { PlusIcon, SearchIcon } from "_utils/icons";

export function SizesDemo() {
  const [size, setSize] = createSignal<"small" | "middle" | "large">("middle");

  return (
    <Flex vertical gap="middle">
      <Segmented
        value={size()}
        onChange={(v) => setSize(v as "small" | "middle" | "large")}
        options={[
          { label: "Small (24px)", value: "small" },
          { label: "Middle (32px)", value: "middle" },
          { label: "Large (40px)", value: "large" },
        ]}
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
          Add
        </Button>
        <Button size={size()} shape="circle" icon={<SearchIcon size={14} />} aria-label="Search" />
      </Space>
    </Flex>
  );
}`,
      render: () => {
        const [size, setSize] = createSignal<"small" | "middle" | "large">("middle");
        return (
          <Flex vertical gap="middle">
            <Segmented
              value={size()}
              onChange={(v) => setSize(v as "small" | "middle" | "large")}
              options={[
                { label: "Small (24px)", value: "small" },
                { label: "Middle (32px)", value: "middle" },
                { label: "Large (40px)", value: "large" },
              ]}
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
      id: "loading",
      title: { zh: "加载中与延迟加载", en: "Loading & Delay" },
      description: {
        zh: "支持常驻 loading、点击触发异步 loading、delay 延迟防闪烁以及自定义加载图标。",
        en: "Supports static loading, click-triggered loading, delay debounce to prevent flicker, and custom loading icons.",
      },
      code: `import { createSignal } from "solid-js";
import { Button, message, Space } from "sui";
import { SparklesIcon } from "_utils/icons";

export function LoadingDemo() {
  const [loading, setLoading] = createSignal(false);
  const [delayed, setDelayed] = createSignal(false);

  return (
    <Space wrap size="middle">
      <Button type="primary" loading>
        Loading
      </Button>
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
      <Button type="default" loading={{ icon: <SparklesIcon size={14} /> }}>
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
            <Button type="default" loading={{ icon: <SparklesIcon size={14} /> }}>
              {t("自定义图标", "Custom Icon")}
            </Button>
          </Space>
        );
      },
    },
    {
      id: "states-block-href",
      title: {
        zh: "危险、幽灵、禁用、Block 与链接",
        en: "Danger, Ghost, Disabled, Block & Link",
      },
      description: {
        zh: '展示 danger、深色背景 ghost、disabled、通栏 block 以及设置 href 时渲染为 <a>（target="_blank" 自动补充 rel）。',
        en: 'Shows danger, ghost on dark surfaces, disabled, full-width block, and href anchor rendering (with automatic rel for target="_blank").',
      },
      code: `import { Button, Flex, Space } from "sui";

export function StatesBlockHrefDemo() {
  return (
    <Flex vertical gap="middle">
      <Space wrap size="small">
        <Button type="primary" danger>
          Primary Danger
        </Button>
        <Button danger>Default Danger</Button>
        <Button type="dashed" danger>
          Dashed Danger
        </Button>
        <Button type="text" danger>
          Text Danger
        </Button>
        <Button disabled>Disabled</Button>
        <Button type="primary" disabled>
          Primary Disabled
        </Button>
        <Button type="link" href="#/themes" target="_blank">
          Go to Themes
        </Button>
      </Space>
      <div
        style={{
          padding: "16px",
          background: "rgba(0, 21, 41, 0.85)",
          "border-radius": "var(--s-radius)",
        }}
      >
        <Space wrap size="small">
          <Button ghost>Default Ghost</Button>
          <Button type="primary" ghost>
            Primary Ghost
          </Button>
          <Button danger ghost>
            Danger Ghost
          </Button>
          <Button disabled ghost>
            Disabled Ghost
          </Button>
        </Space>
      </div>
      <Button block type="primary">
        Block Primary Button
      </Button>
    </Flex>
  );
}`,
      render: () => (
        <Flex vertical gap="middle">
          <Space wrap size="small">
            <Button type="primary" danger>
              Primary Danger
            </Button>
            <Button danger>Default Danger</Button>
            <Button type="dashed" danger>
              Dashed Danger
            </Button>
            <Button type="text" danger>
              Text Danger
            </Button>
            <Button disabled>禁用</Button>
            <Button type="primary" disabled>
              Primary Disabled
            </Button>
            <Button type="link" href="#/themes" target="_blank">
              {t("跳转主题页 (<a>)", "Go to Themes (<a>)")}
            </Button>
          </Space>
          <div
            style={{
              padding: "16px",
              background: "rgba(0, 21, 41, 0.85)",
              "border-radius": "var(--s-radius)",
            }}
          >
            <Space wrap size="small">
              <Button ghost>Default Ghost</Button>
              <Button type="primary" ghost>
                Primary Ghost
              </Button>
              <Button danger ghost>
                Danger Ghost
              </Button>
              <Button disabled ghost>
                Disabled Ghost
              </Button>
            </Space>
          </div>
          <Button block type="primary">
            {t("通栏主按钮 (block)", "Block Primary Button")}
          </Button>
        </Flex>
      ),
    },
    {
      id: "auto-insert-space",
      title: { zh: "双汉字自动空格与原生类型", en: "Auto Insert Space & HTML Type" },
      description: {
        zh: "当按钮内仅有两个汉字且未传图标/加载中时，默认自动在中间插入空格；可通过 autoInsertSpace 关闭，并通过 htmlType 设置表单按钮行为。",
        en: "Automatically inserts a space between two CJK characters when no icon or spinner is shown; configure with autoInsertSpace and htmlType.",
      },
      code: `import { createSignal } from "solid-js";
import { Button, Flex, Space, Switch } from "sui";

export function AutoInsertSpaceDemo() {
  const [autoSpace, setAutoSpace] = createSignal(true);

  return (
    <Flex vertical gap="middle">
      <Space align="center">
        <span>autoInsertSpace:</span>
        <Switch checked={autoSpace()} onChange={setAutoSpace} />
      </Space>
      <Space wrap size="small">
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
}`,
      render: () => {
        const [autoSpace, setAutoSpace] = createSignal(true);
        return (
          <Flex vertical gap="middle">
            <Space align="center">
              <span>{t("自动插入空格：", "autoInsertSpace:")}</span>
              <Switch checked={autoSpace()} onChange={setAutoSpace} />
            </Space>
            <Space wrap size="small">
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
      id: "semantic",
      title: { zh: "语义化 classes / styles", en: "Semantic classes & styles" },
      description: {
        zh: "通过 classes 与 styles 精准定制 root、icon、content 插槽。",
        en: "Customize root, icon, and content slots precisely with classes and styles.",
      },
      code: `import { Button, Flex } from "sui";
import { SparklesIcon } from "_utils/icons";

export function SemanticDemo() {
  return (
    <Flex gap="middle" wrap>
      <Button
        type="default"
        icon={<SparklesIcon size={15} />}
        classes={{ root: "custom-btn-root" }}
        styles={{
          root: { "border-radius": "999px", "border-color": "var(--s-primary)" },
          icon: { color: "var(--s-primary)" },
          content: { "font-weight": 600, "letter-spacing": "0.02em" },
        }}
      >
        Semantic Button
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
              content: { "font-weight": 600, "letter-spacing": "0.02em" },
            }}
          >
            {t("自定义语义插槽", "Semantic Button")}
          </Button>
        </Flex>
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

const floatButtonDoc: ComponentDoc = {
  name: "FloatButton",
  slug: "float-button",
  category: "general",
  importName: "FloatButton",
  subComponents: ["FloatButton.Group", "FloatButton.BackTop"],
  title: { zh: "悬浮按钮", en: "FloatButton" },
  description: {
    zh: "悬浮于页面角落的全局快捷操作按钮，支持 Portal 提示气泡、徽标、click / hover 分组菜单以及 BackTop 平滑返回顶部。",
    en: "A floating button for global quick actions with portal tooltips, badges, click/hover Group menus, and smooth BackTop scrolling.",
  },
  whenToUse: {
    zh: [
      "用于页面全局性操作，如客服入口、快速新建、文档帮助或意见反馈。",
      "需要将多个相关全局动作收拢为圆形或方形一体式展开菜单（FloatButton.Group）时。",
      "长列表或长文档页面需要提供平滑返回顶部能力（FloatButton.BackTop）时。",
    ],
    en: [
      "For global page actions such as support, quick creation, help docs, or feedback.",
      "When grouping related floating actions into a collapsible circle or unified square menu bar via FloatButton.Group.",
      "When long pages or scrollable panels need a smooth scroll-to-top button via FloatButton.BackTop.",
    ],
  },
  howToUse: {
    description: {
      zh: "直接放置于页面根部即可固定在右下角；在局部容器中演示或布局时，可通过 styles.root 覆写定位。",
      en: "Place at the page root to pin to the bottom-right corner; override styles.root position when embedding inside a container.",
    },
    code: `import { FloatButton } from "sui";
import { FileTextIcon, PlusIcon } from "_utils/icons";

export function App() {
  return (
    <>
      <FloatButton type="primary" icon={<PlusIcon size={18} />} tooltip="Quick Create" />
      <FloatButton.Group trigger="hover" icon={<FileTextIcon size={18} />}>
        <FloatButton tooltip="Docs" />
        <FloatButton.BackTop visibilityHeight={200} />
      </FloatButton.Group>
    </>
  );
}`,
  },
  demos: [
    {
      id: "basic-tooltip",
      title: { zh: "基础类型与 Tooltip", en: "Basic & Tooltip" },
      description: {
        zh: "悬停或聚焦查看通过 Portal 渲染的深色提示气泡；传入 href 可渲染为 <a> 链接。",
        en: "Hover or focus to show the portal-rendered dark tooltip; pass href to render an <a> link.",
      },
      code: `import { Flex, FloatButton, message } from "sui";
import { FileTextIcon, PlusIcon, SparklesIcon } from "_utils/icons";

export function BasicTooltipDemo() {
  return (
    <Flex gap="large" align="center" wrap>
      <FloatButton
        styles={{ root: { position: "relative", inset: "auto" } }}
        tooltipPlacement="top"
        icon={<FileTextIcon size={18} />}
        tooltip="Docs"
        onClick={() => message.info("Docs clicked")}
      />
      <FloatButton
        type="primary"
        styles={{ root: { position: "relative", inset: "auto" } }}
        tooltipPlacement="top"
        icon={<PlusIcon size={18} />}
        tooltip="Quick Create"
        onClick={() => message.success("Quick create")}
      />
      <FloatButton
        href="#/themes"
        tooltipPlacement="right"
        styles={{ root: { position: "relative", inset: "auto" } }}
        icon={<SparklesIcon size={18} />}
        tooltip="Open Themes"
      />
    </Flex>
  );
}`,
      render: () => (
        <Flex gap="large" align="center" wrap>
          <FloatButton
            styles={{ root: { position: "relative", inset: "auto" } }}
            tooltipPlacement="top"
            icon={<FileTextIcon size={18} />}
            tooltip={t("文档", "Docs")}
            onClick={() => message.info(t("点击了文档按钮", "Docs clicked"))}
          />
          <FloatButton
            type="primary"
            styles={{ root: { position: "relative", inset: "auto" } }}
            tooltipPlacement="top"
            icon={<PlusIcon size={18} />}
            tooltip={t("快速创建", "Quick Create")}
            onClick={() => message.success(t("触发快速创建", "Quick create"))}
          />
          <FloatButton
            href="#/themes"
            tooltipPlacement="right"
            styles={{ root: { position: "relative", inset: "auto" } }}
            icon={<SparklesIcon size={18} />}
            tooltip={t("前往主题页", "Open Themes")}
          />
        </Flex>
      ),
    },
    {
      id: "square-description",
      title: { zh: "方形与文字描述", en: "Square & Description" },
      description: {
        zh: 'shape="square" 搭配 description 显示文字说明；仅传 description 时不显示默认图标。',
        en: 'Use shape="square" with description for concise text labels; the default icon is hidden when only description is set.',
      },
      code: `import { Flex, FloatButton, message } from "sui";
import { BellIcon, FileTextIcon } from "_utils/icons";

export function SquareDescriptionDemo() {
  return (
    <Flex gap="large" align="center" wrap>
      <FloatButton
        shape="square"
        styles={{ root: { position: "relative", inset: "auto" } }}
        description="HELP"
        tooltipPlacement="top"
        tooltip="Help Center"
        onClick={() => message.info("Help opened")}
      />
      <FloatButton
        shape="square"
        type="primary"
        styles={{ root: { position: "relative", inset: "auto" } }}
        icon={<FileTextIcon size={16} />}
        description="DOC"
        onClick={() => message.success("Docs opened")}
      />
      <FloatButton
        shape="square"
        styles={{ root: { position: "relative", inset: "auto" } }}
        icon={<BellIcon size={18} />}
        aria-label="Notifications"
      />
    </Flex>
  );
}`,
      render: () => (
        <Flex gap="large" align="center" wrap>
          <FloatButton
            shape="square"
            styles={{ root: { position: "relative", inset: "auto" } }}
            description="HELP"
            tooltipPlacement="top"
            tooltip={t("帮助中心", "Help Center")}
            onClick={() => message.info(t("打开帮助", "Help opened"))}
          />
          <FloatButton
            shape="square"
            type="primary"
            styles={{ root: { position: "relative", inset: "auto" } }}
            icon={<FileTextIcon size={16} />}
            description="DOC"
            onClick={() => message.success(t("打开文档", "Docs opened"))}
          />
          <FloatButton
            shape="square"
            styles={{ root: { position: "relative", inset: "auto" } }}
            icon={<BellIcon size={18} />}
            aria-label="Notifications"
          />
        </Flex>
      ),
    },
    {
      id: "badges",
      title: { zh: "徽标提示", en: "Badges" },
      description: {
        zh: "通过 badge 配置红点、数字计数（> 0 时展示）以及自定义徽标背景色。",
        en: "Configure dot indicators, positive numeric counts, and custom badge colors via badge.",
      },
      code: `import { Flex, FloatButton, message } from "sui";
import { BellIcon, PlusIcon } from "_utils/icons";

export function BadgesDemo() {
  return (
    <Flex gap="large" align="center" wrap>
      <FloatButton
        styles={{ root: { position: "relative", inset: "auto" } }}
        icon={<BellIcon size={18} />}
        badge={{ dot: true }}
        tooltipPlacement="top"
        tooltip="New alert"
      />
      <FloatButton
        type="primary"
        styles={{ root: { position: "relative", inset: "auto" } }}
        icon={<PlusIcon size={18} />}
        badge={{ count: 5 }}
        onClick={() => message.success("5 pending items")}
      />
      <FloatButton
        shape="square"
        styles={{ root: { position: "relative", inset: "auto" } }}
        description="MSG"
        badge={{ count: 12, color: "#52c41a" }}
      />
    </Flex>
  );
}`,
      render: () => (
        <Flex gap="large" align="center" wrap>
          <FloatButton
            styles={{ root: { position: "relative", inset: "auto" } }}
            icon={<BellIcon size={18} />}
            badge={{ dot: true }}
            tooltipPlacement="top"
            tooltip={t("有新消息", "New alert")}
          />
          <FloatButton
            type="primary"
            styles={{ root: { position: "relative", inset: "auto" } }}
            icon={<PlusIcon size={18} />}
            badge={{ count: 5 }}
            onClick={() => message.success(t("查看 5 条待办", "5 pending items"))}
          />
          <FloatButton
            shape="square"
            styles={{ root: { position: "relative", inset: "auto" } }}
            description="MSG"
            badge={{ count: 12, color: "#52c41a" }}
          />
        </Flex>
      ),
    },
    {
      id: "group-modes",
      title: { zh: "分组菜单（Click / Hover / Square）", en: "Group Menus" },
      description: {
        zh: "支持点击展开、悬停展开以及方形一体式工具条，支持点击外部或按 Escape 收起。",
        en: "Supports click trigger, hover trigger, and unified square button bars with outside-click and Escape dismiss.",
      },
      code: `import { Flex, FloatButton, message } from "sui";
import { BellIcon, FileTextIcon, SearchIcon, SparklesIcon } from "_utils/icons";

export function GroupModesDemo() {
  return (
    <Flex gap="large" align="center" wrap styles={{ root: { "min-height": "52px" } }}>
      <FloatButton.Group
        trigger="click"
        placement="right"
        styles={{ root: { position: "relative", inset: "auto" } }}
      >
        <FloatButton
          icon={<SearchIcon size={16} />}
          tooltipPlacement="top"
          tooltip="Search"
          onClick={() => message.info("Search clicked")}
        />
        <FloatButton
          icon={<BellIcon size={16} />}
          tooltipPlacement="top"
          tooltip="Alerts"
          onClick={() => message.info("Alerts clicked")}
        />
      </FloatButton.Group>

      <FloatButton.Group
        trigger="hover"
        shape="square"
        placement="right"
        type="default"
        styles={{ root: { position: "relative", inset: "auto" } }}
      >
        <FloatButton icon={<FileTextIcon size={16} />} tooltipPlacement="top" tooltip="Logs" />
        <FloatButton
          icon={<SparklesIcon size={16} />}
          tooltipPlacement="top"
          tooltip="Assistant"
        />
      </FloatButton.Group>
    </Flex>
  );
}`,
      render: () => (
        <Flex gap="large" align="center" wrap styles={{ root: { "min-height": "52px" } }}>
          <FloatButton.Group
            trigger="click"
            placement="right"
            styles={{ root: { position: "relative", inset: "auto" } }}
          >
            <FloatButton
              icon={<SearchIcon size={16} />}
              tooltipPlacement="top"
              tooltip={t("搜索", "Search")}
              onClick={() => message.info(t("点击搜索", "Search clicked"))}
            />
            <FloatButton
              icon={<BellIcon size={16} />}
              tooltipPlacement="top"
              tooltip={t("通知", "Alerts")}
              onClick={() => message.info(t("点击通知", "Alerts clicked"))}
            />
          </FloatButton.Group>

          <FloatButton.Group
            trigger="hover"
            shape="square"
            placement="right"
            type="default"
            styles={{ root: { position: "relative", inset: "auto" } }}
          >
            <FloatButton
              icon={<FileTextIcon size={16} />}
              tooltipPlacement="top"
              tooltip={t("日志", "Logs")}
            />
            <FloatButton
              icon={<SparklesIcon size={16} />}
              tooltipPlacement="top"
              tooltip={t("AI 助手", "Assistant")}
            />
          </FloatButton.Group>
        </Flex>
      ),
    },
    {
      id: "back-top",
      title: { zh: "BackTop 返回顶部（局部滚动容器）", en: "BackTop (Scoped Container)" },
      description: {
        zh: "向下滚动容器超过 80px 后浮现 BackTop 按钮，点击按 duration 平滑回到顶部。",
        en: "Scroll down past 80px to reveal the BackTop button targeting this container with smooth scrolling.",
      },
      code: `import { createSignal } from "solid-js";
import { FloatButton } from "sui";
import { ArrowUpIcon } from "_utils/icons";

export function BackTopDemo() {
  const [scrollBox, setScrollBox] = createSignal<HTMLDivElement | undefined>(undefined);

  return (
    <div style={{ position: "relative" }}>
      <div
        ref={setScrollBox}
        style={{
          height: "150px",
          overflow: "auto",
          padding: "16px",
          border: "1px solid var(--s-color-border-secondary)",
          "border-radius": "var(--s-radius-lg)",
          background: "var(--s-color-fill-alter)",
        }}
      >
        <p style={{ margin: "0 0 12px", "font-weight": 500 }}>
          Scroll down inside this box to reveal BackTop
        </p>
        <div
          style={{
            height: "360px",
            display: "flex",
            "flex-direction": "column",
            "justify-content": "space-between",
            color: "var(--s-color-text-tertiary)",
          }}
        >
          <span>Section 1</span>
          <span>Section 2 — Keep scrolling</span>
          <span>Section 3 — Bottom reached, click BackTop</span>
        </div>
      </div>
      <FloatButton.BackTop
        target={() => scrollBox()!}
        visibilityHeight={80}
        duration={450}
        tooltipPlacement="left"
        icon={<ArrowUpIcon size={18} />}
        styles={{
          root: { position: "absolute", "inset-inline-end": "16px", bottom: "16px" },
        }}
      />
    </div>
  );
}`,
      render: () => {
        const [scrollBox, setScrollBox] = createSignal<HTMLDivElement | undefined>(undefined);
        return (
          <div style={{ position: "relative" }}>
            <div
              ref={setScrollBox}
              style={{
                height: "150px",
                overflow: "auto",
                padding: "16px",
                border: "1px solid var(--s-color-border-secondary)",
                "border-radius": "var(--s-radius-lg)",
                background: "var(--s-color-fill-alter)",
              }}
            >
              <p style={{ margin: "0 0 12px", "font-weight": 500 }}>
                {t(
                  "向下滚动此容器查看 BackTop 按钮出现 ↓",
                  "Scroll down inside this box to reveal BackTop ↓"
                )}
              </p>
              <div
                style={{
                  height: "360px",
                  display: "flex",
                  "flex-direction": "column",
                  "justify-content": "space-between",
                  color: "var(--s-color-text-tertiary)",
                }}
              >
                <span>Section 1</span>
                <span>Section 2 — {t("继续向下滚动", "Keep scrolling")}</span>
                <span>
                  Section 3 —{" "}
                  {t("已经到达底部，点击右下角返回顶部", "Bottom reached — click BackTop")}
                </span>
              </div>
            </div>
            <FloatButton.BackTop
              target={() => scrollBox()!}
              visibilityHeight={80}
              duration={450}
              tooltipPlacement="left"
              icon={<ArrowUpIcon size={18} />}
              styles={{
                root: { position: "absolute", "inset-inline-end": "16px", bottom: "16px" },
              }}
            />
          </div>
        );
      },
    },
    {
      id: "semantic",
      title: { zh: "语义化 classes / styles", en: "Semantic classes & styles" },
      description: {
        zh: "通过 classes 与 styles 精准定制 FloatButton 的 root、body、content、icon 与 description 插槽。",
        en: "Customize root, body, content, icon, and description slots precisely via classes and styles.",
      },
      code: `import { FloatButton } from "sui";
import { SparklesIcon } from "_utils/icons";

export function SemanticDemo() {
  return (
    <FloatButton
      shape="square"
      icon={<SparklesIcon size={16} />}
      description="AI"
      tooltip="Assistant"
      tooltipPlacement="right"
      styles={{
        root: {
          position: "relative",
          inset: "auto",
          border: "1px solid var(--s-primary)",
          background: "var(--s-primary-bg)",
        },
        body: { padding: "6px 2px" },
        content: { gap: "2px" },
        icon: { color: "var(--s-primary)" },
        description: { color: "var(--s-primary)", "font-weight": 600 },
      }}
    />
  );
}`,
      render: () => (
        <FloatButton
          shape="square"
          icon={<SparklesIcon size={16} />}
          description="AI"
          tooltip={t("智能助手", "Assistant")}
          tooltipPlacement="right"
          styles={{
            root: {
              position: "relative",
              inset: "auto",
              border: "1px solid var(--s-primary)",
              background: "var(--s-primary-bg)",
            },
            body: { padding: "6px 2px" },
            content: { gap: "2px" },
            icon: { color: "var(--s-primary)" },
            description: { color: "var(--s-primary)", "font-weight": 600 },
          }}
        />
      ),
    },
  ],
  props: [
    {
      name: "type",
      description: { zh: "按钮类型", en: "Button visual type" },
      type: '"default" | "primary"',
      default: '"default"',
    },
    {
      name: "shape",
      description: {
        zh: "按钮形状（在 FloatButton.Group 内默认继承 Group.shape）",
        en: "Button shape (inherits Group.shape inside FloatButton.Group)",
      },
      type: '"circle" | "square"',
      default: '"circle"',
    },
    {
      name: "icon",
      description: {
        zh: "自定义图标元素；未传 icon 且未传 description 时默认显示 FileTextIcon",
        en: "Custom icon element; defaults to FileTextIcon when description is omitted",
      },
      type: "JSX.Element",
    },
    {
      name: "description",
      description: { zh: "文字描述内容", en: "Short label text displayed below the icon" },
      type: "JSX.Element",
    },
    {
      name: "badge",
      description: { zh: "徽标配置", en: "Badge indicator configuration" },
      type: "FloatButtonBadgeProps",
    },
    {
      name: "tooltip",
      description: {
        zh: "悬浮/聚焦提示内容（通过 Portal 渲染）",
        en: "Hover/focus tooltip rendered through a Portal",
      },
      type: "JSX.Element",
    },
    {
      name: "tooltipPlacement",
      description: {
        zh: '提示气泡位置；未指定且按钮距离视口左侧不足 110px 时自动切换为 "top"',
        en: 'Tooltip placement; auto-switches to "top" when omitted and rect.left < 110',
      },
      type: '"top" | "bottom" | "left" | "right"',
      default: '"left"',
    },
    {
      name: "href",
      description: {
        zh: "点击跳转的地址（指定后渲染为 <a>）",
        en: "Anchor destination URL (renders <a>)",
      },
      type: "string",
    },
    {
      name: "target",
      description: {
        zh: '相当于 a 链接的 target 属性；设为 "_blank" 时自动补充 rel="noopener noreferrer"',
        en: 'Target attribute of the rendered <a>; adds rel="noopener noreferrer" for "_blank"',
      },
      type: "string",
    },
    {
      name: "aria-label",
      description: {
        zh: "无障碍标签（未传时若 tooltip 为字符串则自动复用）",
        en: "Accessible label (defaults to string tooltip when omitted)",
      },
      type: "string",
    },
    {
      name: "aria-expanded",
      description: { zh: "ARIA 展开状态属性", en: "ARIA expanded state attribute" },
      type: '"true" | "false"',
    },
    {
      name: "onClick",
      description: { zh: "点击事件回调", en: "Click event handler" },
      type: "JSX.EventHandler<HTMLButtonElement | HTMLAnchorElement, MouseEvent>",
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
      type: 'SemanticClassNames<"root" | "body" | "content" | "icon" | "description">',
    },
    {
      name: "styles",
      description: { zh: "语义化插槽行内样式映射", en: "Semantic slot inline style map" },
      type: 'SemanticStyles<"root" | "body" | "content" | "icon" | "description">',
    },
  ],
  extraTables: [
    {
      id: "float-button-badge-props",
      title: { zh: "FloatButtonBadgeProps", en: "FloatButtonBadgeProps" },
      description: {
        zh: "badge 属性支持的徽标配置项。",
        en: "Configuration object for the badge prop.",
      },
      props: [
        {
          name: "dot",
          description: { zh: "仅展示红点提示", en: "Show a small status dot instead of a count" },
          type: "boolean",
        },
        {
          name: "count",
          description: {
            zh: "数字徽标（仅大于 0 时渲染）",
            en: "Numeric count (rendered only when > 0)",
          },
          type: "number",
        },
        {
          name: "color",
          description: { zh: "自定义徽标背景颜色", en: "Custom badge background color" },
          type: "string",
        },
      ],
    },
    {
      id: "float-button-group",
      title: { zh: "FloatButton.Group", en: "FloatButton.Group" },
      description: {
        zh: '悬浮按钮组，用于将多个 FloatButton 收纳为静态组或 click/hover 菜单；语义插槽为 "root" | "list" | "trigger"。',
        en: 'Groups multiple FloatButtons into a static bar or click/hover menu; semantic slots are "root" | "list" | "trigger".',
      },
      props: [
        {
          name: "shape",
          description: {
            zh: "组内按钮形状（通过上下文传递给子 FloatButton）",
            en: "Shape shared by the trigger and child FloatButtons",
          },
          type: '"circle" | "square"',
          default: '"circle"',
        },
        {
          name: "type",
          description: {
            zh: "展开触发按钮的类型（仅作用于 trigger 按钮，不透传给子按钮）",
            en: "Type of the trigger button only (not inherited by children)",
          },
          type: '"default" | "primary"',
          default: '"primary"',
        },
        {
          name: "trigger",
          description: {
            zh: "触发展开方式；不传时为常驻展开模式",
            en: "Menu expand trigger; always expanded when omitted",
          },
          type: '"click" | "hover"',
        },
        {
          name: "placement",
          description: { zh: "菜单展开方向", en: "Menu expansion direction" },
          type: '"top" | "bottom" | "left" | "right"',
          default: '"top"',
        },
        {
          name: "open",
          description: { zh: "受控展开状态", en: "Controlled open state" },
          type: "boolean",
        },
        {
          name: "defaultOpen",
          description: { zh: "默认展开状态", en: "Initial open state" },
          type: "boolean",
          default: "false",
        },
        {
          name: "icon",
          description: {
            zh: "触发按钮收起态图标",
            en: "Trigger icon when collapsed (defaults to PlusIcon)",
          },
          type: "JSX.Element",
        },
        {
          name: "closeIcon",
          description: {
            zh: "触发按钮展开态关闭图标",
            en: "Trigger icon when expanded (defaults to CloseIcon)",
          },
          type: "JSX.Element",
        },
        {
          name: "onOpenChange",
          description: { zh: "展开状态变化回调", en: "Callback invoked when open state changes" },
          type: "(open: boolean) => void",
        },
        {
          name: "class",
          description: {
            zh: "自定义根节点类名",
            en: "Custom class name on group root",
          },
          type: "string",
        },
        {
          name: "style",
          description: {
            zh: "自定义根节点行内样式",
            en: "Custom inline style on group root",
          },
          type: "JSX.CSSProperties | string",
        },
        {
          name: "classes",
          description: {
            zh: "分组语义化插槽类名映射（root 容器 / list 列表 / trigger 触发按钮）",
            en: "Semantic slot class name map (root container / list wrapper / trigger button)",
          },
          type: 'SemanticClassNames<"root" | "list" | "trigger">',
        },
        {
          name: "styles",
          description: {
            zh: "分组语义化插槽行内样式映射（root 容器 / list 列表 / trigger 触发按钮）",
            en: "Semantic slot inline style map (root container / list wrapper / trigger button)",
          },
          type: 'SemanticStyles<"root" | "list" | "trigger">',
        },
      ],
    },
    {
      id: "float-button-back-top",
      title: { zh: "FloatButton.BackTop", en: "FloatButton.BackTop" },
      description: {
        zh: "继承除 target 外的全部 FloatButtonProps，用于监听滚动并在达到阈值后平滑返回顶部。",
        en: "Inherits all FloatButtonProps except anchor target, appearing after scrolling past visibilityHeight.",
      },
      props: [
        {
          name: "visibilityHeight",
          description: {
            zh: "滚动高度达到此值（px）时出现 BackTop",
            en: "Scroll offset threshold (px) before appearing",
          },
          type: "number",
          default: "400",
        },
        {
          name: "target",
          description: {
            zh: "返回监听其滚动事件的容器 getter",
            en: "Getter returning the scrollable target element",
          },
          type: "() => HTMLElement | Window | Document",
          default: "() => window",
        },
        {
          name: "duration",
          description: {
            zh: "回到顶部动画耗时（毫秒）",
            en: "Scroll-to-top animation duration in milliseconds",
          },
          type: "number",
          default: "450",
        },
        {
          name: "icon",
          description: { zh: "自定义返回顶部图标", en: "Custom icon (defaults to ArrowUpIcon)" },
          type: "JSX.Element",
        },
        {
          name: "tooltip",
          description: {
            zh: "悬浮提示内容（默认读取 locale.FloatButton.backTop）",
            en: "Tooltip text (defaults to locale.FloatButton.backTop)",
          },
          type: "JSX.Element",
        },
      ],
    },
  ],
  semanticSlots: [
    { slot: "root", description: { zh: "按钮根元素", en: "Root button or anchor element" } },
    { slot: "body", description: { zh: "内容主容器", en: "Inner body wrapper" } },
    {
      slot: "content",
      description: { zh: "图标与描述布局容器", en: "Icon and description flex container" },
    },
    { slot: "icon", description: { zh: "图标插槽", en: "Icon slot" } },
    { slot: "description", description: { zh: "描述文字插槽", en: "Description text slot" } },
  ],
  designTokens: [
    {
      name: "--s-color-bg-elevated",
      description: { zh: "默认悬浮按钮背景色", en: "Elevated background of default FloatButton" },
      type: "color",
      default: "#ffffff",
    },
    {
      name: "--s-color-text",
      description: {
        zh: "默认悬浮按钮图标与文字色",
        en: "Default icon and description text color",
      },
      type: "color",
      default: "rgba(0, 0, 0, 0.88)",
    },
    {
      name: "--s-primary",
      description: { zh: "主色悬浮按钮背景色", en: "Background color of primary FloatButton" },
      type: "color",
      default: "#1677ff",
    },
    {
      name: "--s-primary-hover",
      description: { zh: "主色悬浮按钮悬停背景色", en: "Hover background of primary FloatButton" },
      type: "color",
      default: "#4096ff",
    },
    {
      name: "--s-primary-fg",
      description: { zh: "主色悬浮按钮前景文字色", en: "Foreground color of primary FloatButton" },
      type: "color",
      default: "#ffffff",
    },
    {
      name: "--s-error",
      description: { zh: "默认徽标红点与计数背景色", en: "Default badge dot and count background" },
      type: "color",
      default: "#ff4d4f",
    },
    {
      name: "--s-color-border-secondary",
      description: {
        zh: "方形分组按钮之间的分隔线颜色",
        en: "Hairline divider color inside square groups",
      },
      type: "color",
      default: "#f0f0f0",
    },
    {
      name: "--s-color-bg-spotlight",
      description: {
        zh: "Portal Tooltip 气泡背景色",
        en: "Background of the portal tooltip bubble",
      },
      type: "color",
      default: "rgba(0, 0, 0, 0.85)",
    },
    {
      name: "--s-radius-lg",
      description: {
        zh: "方形悬浮按钮与分组容器圆角",
        en: "Border radius for square buttons and groups",
      },
      type: "length",
      default: "8px",
    },
    {
      name: "--s-shadow-secondary",
      description: {
        zh: "悬浮按钮及提示气泡阴影",
        en: "Elevation shadow for buttons and tooltips",
      },
      type: "shadow",
      default:
        "0 6px 16px 0 rgba(0, 0, 0, 0.08), 0 3px 6px -4px rgba(0, 0, 0, 0.12), 0 9px 28px 8px rgba(0, 0, 0, 0.05)",
    },
    {
      name: "--s-z-fixed",
      description: { zh: "悬浮按钮与分组菜单层级", en: "z-index for FloatButton and Group" },
      type: "number",
      default: "1030",
    },
    {
      name: "--s-z-tooltip",
      description: { zh: "Portal 提示气泡层级", en: "z-index for the portal tooltip" },
      type: "number",
      default: "1070",
    },
  ],
  faq: [
    {
      question: {
        zh: "如何在局部容器内展示 FloatButton 而不是固定在视口右下角？",
        en: "How do I render FloatButton inside a container instead of fixed to the viewport?",
      },
      answer: {
        zh: 'FloatButton 默认使用 position: fixed；嵌入布局容器时可通过 styles={{ root: { position: "relative", inset: "auto" } }} 或 absolute 定位覆盖。',
        en: 'FloatButton uses position: fixed by default. Override it via styles={{ root: { position: "relative", inset: "auto" } }} or absolute positioning when embedding inside a container.',
      },
    },
    {
      question: {
        zh: "FloatButton.Group 的 type 会影响子按钮样式吗？",
        en: "Does FloatButton.Group's type prop apply to child FloatButtons?",
      },
      answer: {
        zh: '不会。Group 上下文仅共享 inGroup 与 shape，type 仅作用于 trigger 展开触发按钮；若需子按钮为主色，请在子按钮上显式传入 type="primary"。',
        en: 'No. Group context only shares inGroup and shape; type only styles the trigger button. Pass type="primary" directly to child FloatButtons when needed.',
      },
    },
  ],
};

export const generalDocs: ComponentDoc[] = [buttonDoc, floatButtonDoc, typographyDoc];
