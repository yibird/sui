import { createEffect, createSignal } from "solid-js";
import {
  Alert,
  Badge,
  Button,
  Card,
  Checkbox,
  ConfigProvider,
  Empty,
  enUS,
  Flex,
  FormItem,
  Input,
  message,
  Pagination,
  Popconfirm,
  Radio,
  Segmented,
  Select,
  Space,
  SpaceCompact,
  Switch,
  Tag,
  Typography,
  zhCN,
} from "@s-design/sui";
import type { DirectionType, SizeType, ThemeAlgorithmPreset, VariantType } from "@s-design/sui";
import { BellIcon, SearchIcon, SparklesIcon } from "@icons";
import { t } from "../../state";
import type { ComponentDoc } from "../types";

const SELECT_OPTIONS = [
  { label: "SolidJS 2.0", value: "solid" },
  { label: "TypeScript 5", value: "ts" },
  { label: "Vite 8", value: "vite" },
];

function ConfigConsumerDemoNode() {
  const cfg = ConfigProvider.useConfig();
  return (
    <Tag color="processing">
      prefix: {cfg().prefixCls} / dir: {cfg().direction} / size: {cfg().componentSize ?? "middle"}
    </Tag>
  );
}

export const configProviderDoc: ComponentDoc = {
  name: "ConfigProvider",
  slug: "config-provider",
  category: "other",
  importName: "ConfigProvider",
  subComponents: ["ConfigProvider.config", "ConfigProvider.getGlobalConfig"],
  title: { zh: "全局化配置", en: "ConfigProvider" },
  description: {
    zh: "为组件树提供统一的全局化配置，包括动态 prefixCls、国际化语言包、组件尺寸/禁用/变体、RTL 方向、主题令牌与算法以及组件级语义样式。",
    en: "Provides unified configuration across a component subtree: dynamic prefixCls, locale packs, size/disabled/variant defaults, RTL direction, theme tokens & algorithms, and component semantic overrides.",
  },
  whenToUse: {
    zh: [
      "需要在微前端或多品牌宿主中动态切换组件类名前缀（prefixCls）并自动重写运行时样式时。",
      "需要在应用级或局部区域切换中英文语言包（zhCN / enUS）、暗色/紧凑算法或自定义品牌主色时。",
      "需要统一控制表单与基础控件的默认尺寸、禁用态、变体风格或 RTL 阅读方向时。",
      "需要通过组件级配置（如 button.autoInsertSpace、classes、styles）集中治理样式时。",
    ],
    en: [
      "When dynamically isolating CSS class prefixes (prefixCls) in micro-frontends or multi-brand apps with automatic runtime style rewriting.",
      "When switching locales (zhCN / enUS), dark/compact theme algorithms, or brand color tokens globally or for a subtree.",
      "When enforcing default componentSize, componentDisabled, variant, or RTL direction across nested controls.",
      "When applying centralized semantic overrides across the 70 keys in ComponentConfigMap.",
    ],
  },
  howToUse: {
    description: {
      zh: "将应用或局部子树包裹在 <ConfigProvider> 中；多层嵌套时会自动合并父级主题与组件配置。传入 global={true} 可将 data-theme、data-compact、dir 与 CSS 变量同步至 document.documentElement。",
      en: "Wrap your app or subtree in <ConfigProvider>. Nested providers merge parent themes and component configs automatically. Set global={true} to sync attributes and CSS variables onto document.documentElement.",
    },
    code: `import { Button, ConfigProvider, enUS, Space } from "@s-design/sui";

export function App() {
  return (
    <ConfigProvider
      prefixCls="s"
      locale={enUS}
      direction="ltr"
      componentSize="middle"
      theme={{
        algorithm: "default",
        token: {
          colorPrimary: "#1677ff",
          borderRadius: 6,
        },
      }}
    >
      <Space>
        <Button type="primary">Primary Action</Button>
        <Button>Secondary Action</Button>
      </Space>
    </ConfigProvider>
  );
}`,
  },
  demos: [
    {
      id: "dynamic-prefix-cls",
      title: { zh: "动态切换 prefixCls（全组件联动）", en: "Dynamic prefixCls Switcher" },
      description: {
        zh: '切换 "s" / "my" / "acme" 后，ConfigProvider 会自动调用 ensureRuntimePrefixStyles 重写运行时样式表，内部嵌套的 Button、Input、Select、Tag、Alert、Badge、Card 均保留完整样式并实时更新 DOM 类名。',
        en: 'Toggle between "s", "my", and "acme". ConfigProvider invokes ensureRuntimePrefixStyles so nested Button, Input, Select, Tag, Alert, Badge, and Card keep full styling while updating live DOM class names.',
      },
      code: `import { createEffect, createSignal } from "solid-js";
import {
  Alert,
  Badge,
  Button,
  Card,
  ConfigProvider,
  Flex,
  Input,
  Segmented,
  Select,
  Space,
  Tag,
} from "@s-design/sui";

const OPTIONS = [
  { label: "SolidJS 2.0", value: "solid" },
  { label: "TypeScript 5", value: "ts" },
  { label: "Vite 8", value: "vite" },
];

export function DynamicPrefixClsDemo() {
  const [prefix, setPrefix] = createSignal("s");
  const [btnClass, setBtnClass] = createSignal("s-btn");
  const [inputClass, setInputClass] = createSignal("s-input");
  let btnWrap: HTMLSpanElement | undefined;
  let inputWrap: HTMLSpanElement | undefined;

  createEffect(
    () => prefix(),
    () => {
      queueMicrotask(() => {
        setBtnClass(btnWrap?.firstElementChild?.className.split(" ")[0] ?? "");
        setInputClass(inputWrap?.firstElementChild?.className.split(" ")[0] ?? "");
      });
    }
  );

  return (
    <Flex vertical gap="middle">
      <Segmented
        options={[
          { label: 'prefixCls="s"', value: "s" },
          { label: 'prefixCls="my"', value: "my" },
          { label: 'prefixCls="acme"', value: "acme" },
        ]}
        value={prefix()}
        onChange={(v) => setPrefix(String(v))}
      />
      <Space wrap>
        <Tag color="blue">Button DOM: {btnClass()}</Tag>
        <Tag color="cyan">Input DOM: {inputClass()}</Tag>
        <Tag>{prefix()}-select</Tag>
        <Tag>{prefix()}-tag</Tag>
        <Tag>{prefix()}-alert</Tag>
        <Tag>{prefix()}-badge</Tag>
        <Tag>{prefix()}-card</Tag>
      </Space>
      <ConfigProvider prefixCls={prefix()}>
        <Card
          size="small"
          title={"Scoped Card (." + prefix() + "-card)"}
          extra={
            <Badge count={5} color="#1677ff">
              <Tag color="processing">{prefix()}-badge</Tag>
            </Badge>
          }
        >
          <Flex vertical gap="small">
            <Alert
              type="info"
              showIcon
              title={"Active prefixCls: " + prefix()}
              description={"Runtime rules rewritten for ." + prefix() + "-* without touching --s-* tokens."}
            />
            <Space wrap align="center">
              <span ref={btnWrap}>
                <Button type="primary">{prefix()}-btn</Button>
              </span>
              <span ref={inputWrap}>
                <Input placeholder={prefix() + "-input"} style={{ width: "160px" }} />
              </span>
              <Select
                options={OPTIONS}
                defaultValue="solid"
                style={{ width: "150px" }}
              />
              <Tag color="success">{prefix()}-tag</Tag>
            </Space>
          </Flex>
        </Card>
      </ConfigProvider>
    </Flex>
  );
}`,
      render: () => {
        const [prefix, setPrefix] = createSignal("s");
        const [domClasses, setDomClasses] = createSignal({
          btn: "s-btn",
          input: "s-input",
          select: "s-select",
          tag: "s-tag",
          alert: "s-alert",
          badge: "s-badge",
          card: "s-card",
        });
        let scopeEl: HTMLDivElement | undefined;

        createEffect(
          () => prefix(),
          (p) => {
            queueMicrotask(() => {
              if (!scopeEl) return;
              const read = (cls: string) =>
                scopeEl?.querySelector(`.${cls}`)?.className.split(" ")[0] ?? cls;
              setDomClasses({
                btn: read(`${p}-btn`),
                input: read(`${p}-input`),
                select: read(`${p}-select`),
                tag: read(`${p}-tag`),
                alert: read(`${p}-alert`),
                badge: read(`${p}-badge`),
                card: read(`${p}-card`),
              });
            });
          }
        );

        return (
          <Flex vertical gap="middle">
            <div>
              <Segmented
                options={[
                  { label: 'prefixCls="s"', value: "s" },
                  { label: 'prefixCls="my"', value: "my" },
                  { label: 'prefixCls="acme"', value: "acme" },
                ]}
                value={prefix()}
                onChange={(v) => setPrefix(String(v))}
              />
            </div>
            <Space wrap>
              <Tag color="blue">{`btn: .${domClasses().btn}`}</Tag>
              <Tag color="cyan">{`input: .${domClasses().input}`}</Tag>
              <Tag color="purple">{`select: .${domClasses().select}`}</Tag>
              <Tag color="green">{`tag: .${domClasses().tag}`}</Tag>
              <Tag color="orange">{`alert: .${domClasses().alert}`}</Tag>
              <Tag color="magenta">{`badge: .${domClasses().badge}`}</Tag>
              <Tag>{`card: .${domClasses().card}`}</Tag>
            </Space>
            <div ref={scopeEl}>
              <ConfigProvider prefixCls={prefix()}>
                <Card
                  size="small"
                  title={t(`作用域卡片 (.${prefix()}-card)`, `Scoped Card (.${prefix()}-card)`)}
                  extra={
                    <Badge count={5} color="#1677ff">
                      <Tag color="processing">
                        <Space size={4} align="center">
                          <BellIcon size={12} />
                          <span>{`${prefix()}-badge`}</span>
                        </Space>
                      </Tag>
                    </Badge>
                  }
                >
                  <Flex vertical gap="small">
                    <Alert
                      type="info"
                      showIcon
                      title={t(`当前全局 prefixCls：${prefix()}`, `Active prefixCls: ${prefix()}`)}
                      description={t(
                        `已为 .${prefix()}-* 动态生成运行时样式规则，所有 --s-* 设计令牌保持不变。`,
                        `Runtime rules rewritten for .${prefix()}-* without modifying --s-* tokens.`
                      )}
                    />
                    <Space wrap align="center">
                      <Button
                        type="primary"
                        onClick={() =>
                          message.success(
                            t(
                              `按钮实际类名：.${domClasses().btn}`,
                              `Live button class: .${domClasses().btn}`
                            )
                          )
                        }
                      >
                        {`${prefix()}-btn`}
                      </Button>
                      <Input
                        placeholder={`${prefix()}-input`}
                        prefix={<SearchIcon size={14} />}
                        style={{ width: "164px" }}
                      />
                      <Select
                        options={SELECT_OPTIONS}
                        defaultValue="solid"
                        style={{ width: "148px" }}
                      />
                      <Tag color="success">{`${prefix()}-tag`}</Tag>
                    </Space>
                  </Flex>
                </Card>
              </ConfigProvider>
            </div>
          </Flex>
        );
      },
    },
    {
      id: "wave",
      title: { zh: "自定义水波纹", en: "Custom Wave" },
      description: {
        zh: "通过 wave 属性控制或禁用按钮点击水波纹动画。",
        en: "Control or disable click wave animation via the wave prop.",
      },
      code: `import { Button, ConfigProvider, Space } from "@s-design/sui";

export function ConfigWaveDemo() {
  return (
    <Space>
      <ConfigProvider wave={{ disabled: true }}>
        <Button type="primary">Disabled Wave</Button>
      </ConfigProvider>
      <ConfigProvider>
        <Button type="primary">Default Wave</Button>
      </ConfigProvider>
    </Space>
  );
}`,
      render: () => (
        <Space>
          <ConfigProvider wave={{ disabled: true }}>
            <Button type="primary">{t("禁用水波纹", "Disabled Wave")}</Button>
          </ConfigProvider>
          <ConfigProvider>
            <Button type="primary">{t("默认水波纹", "Default Wave")}</Button>
          </ConfigProvider>
        </Space>
      ),
    },
    {
      id: "holder-render",
      title: { zh: "静态方法容器", en: "Static holderRender" },
      description: {
        zh: "通过 ConfigProvider.config 配置全局 prefixCls 与 holderRender。",
        en: "Configure global prefixCls and holderRender via ConfigProvider.config.",
      },
      code: `import { Button, ConfigProvider, message, Space } from "@s-design/sui";

export function ConfigHolderRenderDemo() {
  return (
    <Space>
      <Button
        type="primary"
        onClick={() => message.info("Global config message")}
      >
        Open Message
      </Button>
      <Button
        onClick={() =>
          ConfigProvider.config({
            holderRender: (children) => (
              <ConfigProvider prefixCls="s">{children}</ConfigProvider>
            ),
          })
        }
      >
        Apply Config
      </Button>
    </Space>
  );
}`,
      render: () => (
        <Space>
          <Button
            type="primary"
            onClick={() => message.info(t("全局配置消息提示", "Global config message"))}
          >
            {t("触发消息", "Open Message")}
          </Button>
          <Button
            onClick={() => {
              ConfigProvider.config({
                holderRender: (children) => (
                  <ConfigProvider prefixCls="s">{children}</ConfigProvider>
                ),
              });
              message.success(t("已应用全局配置", "Applied global config"));
            }}
          >
            {t("应用全局配置", "Apply Config")}
          </Button>
        </Space>
      ),
    },
    {
      id: "use-config",
      title: { zh: "useConfig 读取上下文", en: "Read Config via useConfig" },
      description: {
        zh: "通过 ConfigProvider.useConfig 读取当前 prefixCls、direction 与组件尺寸。",
        en: "Read active prefixCls, direction, and componentSize via ConfigProvider.useConfig.",
      },
      code: `import { ConfigProvider, Tag } from "@s-design/sui";

function ConfigConsumer() {
  const cfg = ConfigProvider.useConfig();
  return (
    <Tag color="processing">
      prefix: {cfg().prefixCls} / dir: {cfg().direction} / size: {cfg().componentSize ?? "middle"}
    </Tag>
  );
}

export function ConfigUseConfigDemo() {
  return (
    <ConfigProvider prefixCls="sui" direction="ltr" componentSize="small">
      <ConfigConsumer />
    </ConfigProvider>
  );
}`,
      render: () => {
        return (
          <ConfigProvider prefixCls="s" direction="ltr" componentSize="small">
            <ConfigConsumerDemoNode />
          </ConfigProvider>
        );
      },
    },
    {
      id: "focus-outline",
      title: { zh: "焦点轮廓", en: "Focus Outline" },
      description: {
        zh: "使用 Tab 键导航按钮与输入框，体验统一的焦点轮廓样式。",
        en: "Navigate with Tab to verify consistent keyboard focus outline styles.",
      },
      code: `import { Button, ConfigProvider, Input, Space } from "@s-design/sui";

export function ConfigFocusOutlineDemo() {
  return (
    <ConfigProvider>
      <Space>
        <Button type="primary">Primary</Button>
        <Button>Default</Button>
        <Input placeholder="Focus me" style={{ width: "160px" }} />
      </Space>
    </ConfigProvider>
  );
}`,
      render: () => (
        <ConfigProvider>
          <Space>
            <Button type="primary">{t("主按钮", "Primary")}</Button>
            <Button>{t("默认按钮", "Default")}</Button>
            <Input placeholder={t("聚焦查看轮廓", "Focus me")} style={{ width: "160px" }} />
          </Space>
        </ConfigProvider>
      ),
    },
    {
      id: "locale",
      title: { zh: "国际化（zhCN / enUS）", en: "Locale Switching (zhCN / enUS)" },
      description: {
        zh: "通过 locale 传入内置中文（zhCN）或英文（enUS）语言包，Pagination、Select、Empty 与 Popconfirm 等组件自动切换内置文案。",
        en: "Pass built-in zhCN or enUS packs via locale so Pagination, Select, Empty, and Popconfirm update copy reactively.",
      },
      code: `import { createSignal } from "solid-js";
import {
  Button,
  ConfigProvider,
  Empty,
  enUS,
  Flex,
  Pagination,
  Popconfirm,
  Segmented,
  Select,
  Space,
  zhCN,
} from "@s-design/sui";

export function LocaleDemo() {
  const [lang, setLang] = createSignal<"zh" | "en">("zh");

  return (
    <Flex vertical gap="middle">
      <Segmented
        options={[
          { label: "中文 (zhCN)", value: "zh" },
          { label: "English (enUS)", value: "en" },
        ]}
        value={lang()}
        onChange={(v) => setLang(v as "zh" | "en")}
      />
      <ConfigProvider locale={lang() === "zh" ? zhCN : enUS}>
        <Flex vertical gap="middle">
          <Space wrap>
            <Select options={[]} style={{ width: "180px" }} />
            <Popconfirm title="Confirm action?">
              <Button>Open Popconfirm</Button>
            </Popconfirm>
          </Space>
          <Pagination defaultCurrent={1} total={85} showSizeChanger showQuickJumper />
          <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} />
        </Flex>
      </ConfigProvider>
    </Flex>
  );
}`,
      render: () => {
        const [lang, setLang] = createSignal<"zh" | "en">("zh");
        return (
          <Flex vertical gap="middle">
            <div>
              <Segmented
                options={[
                  { label: "中文 (zhCN)", value: "zh" },
                  { label: "English (enUS)", value: "en" },
                ]}
                value={lang()}
                onChange={(v) => setLang(v as "zh" | "en")}
              />
            </div>
            <ConfigProvider locale={lang() === "zh" ? zhCN : enUS}>
              <Flex vertical gap="middle">
                <Space wrap>
                  <Select options={[]} style={{ width: "180px" }} />
                  <Popconfirm
                    title={t("确定要执行此操作吗？", "Confirm this action?")}
                    onConfirm={() => {
                      message.success(t("已确认", "Confirmed"));
                    }}
                  >
                    <Button>{t("打开气泡确认", "Open Popconfirm")}</Button>
                  </Popconfirm>
                </Space>
                <Pagination defaultCurrent={1} total={85} showSizeChanger showQuickJumper />
                <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} />
              </Flex>
            </ConfigProvider>
          </Flex>
        );
      },
    },
    {
      id: "size",
      title: {
        zh: "全局尺寸、禁用态与输入变体",
        en: "componentSize, componentDisabled & variant",
      },
      description: {
        zh: "集中控制作用域内所有兼容表单与操作控件的默认尺寸、禁用态以及 outlined / filled / borderless / underlined 变体。",
        en: "Centralize default control size, disabled state, and outlined / filled / borderless / underlined variants across nested widgets.",
      },
      code: `import { createSignal } from "solid-js";
import {
  Button,
  Card,
  ConfigProvider,
  Flex,
  Input,
  Segmented,
  Select,
  Space,
  Switch,
} from "@s-design/sui";
import type { SizeType, VariantType } from "@s-design/sui";

const OPTIONS = [
  { label: "SolidJS 2.0", value: "solid" },
  { label: "TypeScript 5", value: "ts" },
];

export function GlobalControlsDemo() {
  const [size, setSize] = createSignal<SizeType>("middle");
  const [disabled, setDisabled] = createSignal(false);
  const [variant, setVariant] = createSignal<VariantType>("outlined");

  return (
    <Flex vertical gap="middle">
      <Space wrap align="center">
        <Segmented
          options={["small", "middle", "large"]}
          value={size()}
          onChange={(v) => setSize(v as SizeType)}
        />
        <Segmented
          options={["outlined", "filled", "borderless", "underlined"]}
          value={variant()}
          onChange={(v) => setVariant(v as VariantType)}
        />
        <Space size={6} align="center">
          <span>Disabled:</span>
          <Switch checked={disabled()} onChange={setDisabled} />
        </Space>
      </Space>
      <ConfigProvider
        componentSize={size()}
        componentDisabled={disabled()}
        variant={variant()}
      >
        <Card size="small">
          <Space wrap align="center">
            <Input placeholder="Inherited input" style={{ width: "180px" }} />
            <Select options={OPTIONS} defaultValue="solid" style={{ width: "150px" }} />
            <Button type="primary">Submit</Button>
            <Button>Cancel</Button>
          </Space>
        </Card>
      </ConfigProvider>
    </Flex>
  );
}`,
      render: () => {
        const [size, setSize] = createSignal<SizeType>("middle");
        const [disabled, setDisabled] = createSignal(false);
        const [variant, setVariant] = createSignal<VariantType>("outlined");
        return (
          <Flex vertical gap="middle">
            <Space wrap align="center">
              <Segmented
                options={["small", "middle", "large"]}
                value={size()}
                onChange={(v) => setSize(v as SizeType)}
              />
              <Segmented
                options={["outlined", "filled", "borderless", "underlined"]}
                value={variant()}
                onChange={(v) => setVariant(v as VariantType)}
              />
              <Space size={6} align="center">
                <span style={{ "font-size": "13px" }}>{t("全局禁用：", "Disabled:")}</span>
                <Switch checked={disabled()} onChange={setDisabled} />
              </Space>
            </Space>
            <ConfigProvider
              componentSize={size()}
              componentDisabled={disabled()}
              variant={variant()}
            >
              <Card size="small">
                <Space wrap align="center">
                  <Input
                    placeholder={t("继承默认配置", "Inherited input")}
                    style={{ width: "180px" }}
                  />
                  <Select
                    options={SELECT_OPTIONS}
                    defaultValue="solid"
                    style={{ width: "150px" }}
                  />
                  <Button type="primary">{t("提交", "Submit")}</Button>
                  <Button>{t("取消", "Cancel")}</Button>
                </Space>
              </Card>
            </ConfigProvider>
          </Flex>
        );
      },
    },
    {
      id: "direction",
      title: { zh: "RTL 文本方向", en: "RTL Direction" },
      description: {
        zh: '切换 direction="rtl" 后，ConfigProvider 会自动在作用域容器设置 dir="rtl" 并让子组件应用镜像布局。',
        en: 'Switch direction to "rtl" to set dir="rtl" on the scoped wrapper and mirror child component layouts.',
      },
      code: `import { createSignal } from "solid-js";
import {
  Alert,
  Button,
  Card,
  ConfigProvider,
  Flex,
  Input,
  Pagination,
  Segmented,
  Select,
  Space,
  Tag,
} from "@s-design/sui";
import type { DirectionType } from "@s-design/sui";

export function RtlDirectionDemo() {
  const [dir, setDir] = createSignal<DirectionType>("ltr");

  return (
    <Flex vertical gap="middle">
      <Segmented
        options={[
          { label: "LTR", value: "ltr" },
          { label: "RTL", value: "rtl" },
        ]}
        value={dir()}
        onChange={(v) => setDir(v as DirectionType)}
      />
      <ConfigProvider direction={dir()}>
        <Card
          size="small"
          title="Direction Preview"
          extra={<Tag color="blue">{dir().toUpperCase()}</Tag>}
        >
          <Flex vertical gap="small">
            <Alert
              type="info"
              showIcon
              title="Layout direction follows ConfigProvider"
            />
            <Space wrap>
              <Input placeholder="Search..." style={{ width: "180px" }} />
              <Select
                options={[
                  { label: "Option A", value: "a" },
                  { label: "Option B", value: "b" },
                ]}
                defaultValue="a"
                style={{ width: "140px" }}
              />
              <Button type="primary">Confirm</Button>
            </Space>
            <Pagination defaultCurrent={2} total={50} />
          </Flex>
        </Card>
      </ConfigProvider>
    </Flex>
  );
}`,
      render: () => {
        const [dir, setDir] = createSignal<DirectionType>("ltr");
        return (
          <Flex vertical gap="middle">
            <div>
              <Segmented
                options={[
                  { label: "LTR", value: "ltr" },
                  { label: "RTL", value: "rtl" },
                ]}
                value={dir()}
                onChange={(v) => setDir(v as DirectionType)}
              />
            </div>
            <ConfigProvider direction={dir()}>
              <Card
                size="small"
                title={t("方向预览容器", "Direction Preview")}
                extra={<Tag color="blue">{dir().toUpperCase()}</Tag>}
              >
                <Flex vertical gap="small">
                  <Alert
                    type="info"
                    showIcon
                    title={t(
                      "当前区域文本与控件流向跟随 ConfigProvider direction。",
                      "Layout direction follows ConfigProvider direction."
                    )}
                  />
                  <Space wrap>
                    <Input
                      placeholder={t("输入关键词...", "Search...")}
                      prefix={<SearchIcon size={14} />}
                      style={{ width: "180px" }}
                    />
                    <Select
                      options={SELECT_OPTIONS}
                      defaultValue="solid"
                      style={{ width: "140px" }}
                    />
                    <Button type="primary">{t("确认", "Confirm")}</Button>
                  </Space>
                  <Pagination defaultCurrent={2} total={50} />
                </Flex>
              </Card>
            </ConfigProvider>
          </Flex>
        );
      },
    },
    {
      id: "theme",
      title: {
        zh: "主题算法、Design Token 与 CSS 变量覆盖",
        en: "Theme Algorithm, Tokens & --s-* Overrides",
      },
      description: {
        zh: '支持 "default"、"dark"、"compact" 算法组合，自动推导 10 阶调色板与 --s-* 变量；同时展示局部覆盖 --s-error-outline 等 CSS 变量的用法。',
        en: 'Combine "default", "dark", and "compact" algorithms with brand tokens to derive 10-step --s-* palettes, plus scoped CSS var overrides such as --s-error-outline.',
      },
      code: `import { createSignal } from "solid-js";
import {
  Alert,
  Button,
  Card,
  ConfigProvider,
  Flex,
  Input,
  Segmented,
  Space,
  Switch,
  Tag,
} from "@s-design/sui";
import type { ThemeAlgorithmPreset } from "@s-design/sui";

export function ThemeTokensDemo() {
  const [algo, setAlgo] = createSignal<"default" | "dark" | "compact" | "dark-compact">("default");
  const [primary, setPrimary] = createSignal("#722ed1");
  const [radius, setRadius] = createSignal(8);
  const [motion, setMotion] = createSignal(true);

  const algorithm = (): ThemeAlgorithmPreset | ThemeAlgorithmPreset[] => {
    if (algo() === "dark-compact") return ["dark", "compact"];
    return algo();
  };

  return (
    <Flex vertical gap="middle">
      <Space wrap align="center">
        <Segmented
          options={[
            { label: "default", value: "default" },
            { label: "dark", value: "dark" },
            { label: "compact", value: "compact" },
            { label: "dark + compact", value: "dark-compact" },
          ]}
          value={algo()}
          onChange={(v) => setAlgo(v as "default" | "dark" | "compact" | "dark-compact")}
        />
        <Segmented
          options={[
            { label: "Blue", value: "#1677ff" },
            { label: "Purple", value: "#722ed1" },
            { label: "Green", value: "#52c41a" },
            { label: "Orange", value: "#fa541c" },
          ]}
          value={primary()}
          onChange={(v) => setPrimary(String(v))}
        />
        <Segmented
          options={[
            { label: "radius 2", value: 2 },
            { label: "radius 8", value: 8 },
            { label: "radius 14", value: 14 },
          ]}
          value={radius()}
          onChange={(v) => setRadius(Number(v))}
        />
        <Space size={6} align="center">
          <span>Motion:</span>
          <Switch checked={motion()} onChange={setMotion} />
        </Space>
      </Space>
      <ConfigProvider
        theme={{
          algorithm: algorithm(),
          token: {
            colorPrimary: primary(),
            borderRadius: radius(),
            motion: motion(),
          },
        }}
        style={{
          "--s-error-outline": "rgba(255, 77, 79, 0.28)",
          padding: "16px",
          "border-radius": "var(--s-radius-lg)",
          background: "var(--s-color-bg-layout)",
        }}
      >
        <Card size="small" title="Scoped Theme Subtree">
          <Flex vertical gap="small">
            <Alert
              type="info"
              showIcon
              title="All --s-* palette variables are computed reactively"
              description="Focus the error input below to inspect the overridden --s-error-outline ring."
            />
            <Space wrap align="center">
              <Button type="primary">Primary</Button>
              <Button>Default</Button>
              <Input status="error" placeholder="Error outline demo" style={{ width: "200px" }} />
              <Tag color="blue">radius: {radius()}px</Tag>
            </Space>
          </Flex>
        </Card>
      </ConfigProvider>
    </Flex>
  );
}`,
      render: () => {
        const [algo, setAlgo] = createSignal<"default" | "dark" | "compact" | "dark-compact">(
          "default"
        );
        const [primary, setPrimary] = createSignal("#722ed1");
        const [radius, setRadius] = createSignal(8);
        const [motion, setMotion] = createSignal(true);

        const algorithm = (): ThemeAlgorithmPreset | ThemeAlgorithmPreset[] => {
          const v = algo();
          if (v === "dark-compact") return ["dark", "compact"];
          return v;
        };

        return (
          <Flex vertical gap="middle">
            <Space wrap align="center">
              <Segmented
                options={[
                  { label: "default", value: "default" },
                  { label: "dark", value: "dark" },
                  { label: "compact", value: "compact" },
                  { label: "dark + compact", value: "dark-compact" },
                ]}
                value={algo()}
                onChange={(v) => setAlgo(v as "default" | "dark" | "compact" | "dark-compact")}
              />
              <Segmented
                options={[
                  { label: t("蓝", "Blue"), value: "#1677ff" },
                  { label: t("紫", "Purple"), value: "#722ed1" },
                  { label: t("绿", "Green"), value: "#52c41a" },
                  { label: t("橙", "Orange"), value: "#fa541c" },
                ]}
                value={primary()}
                onChange={(v) => setPrimary(String(v))}
              />
              <Segmented
                options={[
                  { label: "radius 2", value: 2 },
                  { label: "radius 8", value: 8 },
                  { label: "radius 14", value: 14 },
                ]}
                value={radius()}
                onChange={(v) => setRadius(Number(v))}
              />
              <Space size={6} align="center">
                <span style={{ "font-size": "13px" }}>{t("动效：", "Motion:")}</span>
                <Switch checked={motion()} onChange={setMotion} />
              </Space>
            </Space>
            <ConfigProvider
              theme={{
                algorithm: algorithm(),
                token: {
                  colorPrimary: primary(),
                  borderRadius: radius(),
                  motion: motion(),
                },
              }}
              style={{
                "--s-error-outline": "rgba(255, 77, 79, 0.28)",
                padding: "16px",
                "border-radius": "var(--s-radius-lg)",
                background: "var(--s-color-bg-layout)",
              }}
            >
              <Card size="small" title={t("作用域主题容器", "Scoped Theme Subtree")}>
                <Flex vertical gap="small">
                  <Alert
                    type="info"
                    showIcon
                    title={t(
                      "10 阶 --s-* 调色板由算法自动推导",
                      "All --s-* palette variables are computed reactively"
                    )}
                    description={t(
                      "聚焦下方错误状态输入框可体验局部覆盖的 --s-error-outline 光晕效果。",
                      "Focus the error input below to inspect the overridden --s-error-outline ring."
                    )}
                  />
                  <Space wrap align="center">
                    <Button type="primary">{t("主按钮", "Primary")}</Button>
                    <Button>{t("默认按钮", "Default")}</Button>
                    <Input
                      status="error"
                      placeholder={t("聚焦查看 --s-error-outline", "Focus for --s-error-outline")}
                      style={{ width: "220px" }}
                    />
                    <Tag color="blue">{`radius: ${radius()}px`}</Tag>
                    {!motion() && <Tag color="warning">data-motion="off"</Tag>}
                  </Space>
                  <Typography.Text type="secondary" style={{ "font-size": "12px" }}>
                    {t(
                      `当前算法：${Array.isArray(algorithm()) ? "dark + compact" : algorithm()} · 主色：${primary()}`,
                      `Algorithm: ${Array.isArray(algorithm()) ? "dark + compact" : algorithm()} · Primary: ${primary()}`
                    )}
                  </Typography.Text>
                </Flex>
              </Card>
            </ConfigProvider>
          </Flex>
        );
      },
    },
    {
      id: "prefix-cls",
      title: { zh: "动态切换前缀（prefixCls）", en: "Dynamic prefixCls" },
      description: {
        zh: "通过 ConfigProvider 的 prefixCls 与 iconPrefixCls 动态切换组件类名前缀。",
        en: "Dynamically switch component and icon class prefixes via prefixCls and iconPrefixCls.",
      },
      code: `import { createSignal } from "solid-js";
import { Button, Checkbox, ConfigProvider, Flex, Radio, Select, Space } from "@s-design/sui";
import { SparklesIcon } from "@icons";

export function PrefixClsDemo() {
  const [prefix, setPrefix] = createSignal("light");

  return (
    <Flex vertical gap="middle">
      <Button
        type="primary"
        onClick={() => setPrefix((p) => (p === "light" ? "dark" : "light"))}
      >
        toggle prefixCls ({prefix()})
      </Button>
      <ConfigProvider prefixCls={prefix()} iconPrefixCls="bamboo">
        <Space wrap align="center">
          <SparklesIcon size={18} />
          <Select style={{ width: "120px" }} options={[{ label: "One", value: "1" }]} />
          <Radio>test</Radio>
          <Checkbox>test</Checkbox>
        </Space>
      </ConfigProvider>
    </Flex>
  );
}`,
      render: () => {
        const [prefix, setPrefix] = createSignal("light");
        return (
          <Flex vertical gap="middle">
            <div>
              <Button
                type="primary"
                onClick={() => setPrefix((p) => (p === "light" ? "dark" : "light"))}
              >
                {t(`切换 prefixCls（当前：${prefix()}）`, `toggle prefixCls (${prefix()})`)}
              </Button>
            </div>
            <ConfigProvider prefixCls={prefix()} iconPrefixCls="bamboo">
              <Space wrap align="center">
                <SparklesIcon size={18} />
                <Select
                  style={{ width: "120px" }}
                  options={[
                    { label: "One", value: "1" },
                    { label: "Two", value: "2" },
                  ]}
                />
                <Radio>test</Radio>
                <Checkbox>test</Checkbox>
              </Space>
            </ConfigProvider>
          </Flex>
        );
      },
    },
    {
      id: "use-config-display",
      title: { zh: "读取全局尺寸与禁用态", en: "Display useConfig Values" },
      description: {
        zh: "通过 ConfigProvider.useConfig() 读取当前作用域下的 componentSize 与 componentDisabled。",
        en: "Read componentSize and componentDisabled from the active ConfigProvider using ConfigProvider.useConfig().",
      },
      code: `import { ConfigProvider, Flex, FormItem, Input } from "@s-design/sui";

export function UseConfigDisplayDemo() {
  const cfg = ConfigProvider.useConfig();

  return (
    <Flex vertical gap="small">
      <FormItem label="componentSize value">
        <Input value={cfg().componentSize ?? "undefined"} readOnly />
      </FormItem>
      <FormItem label="componentDisabled value">
        <Input
          value={String(Boolean(cfg().componentDisabled))}
          disabled={cfg().componentDisabled}
          readOnly
        />
      </FormItem>
    </Flex>
  );
}`,
      render: () => {
        const cfg = ConfigProvider.useConfig();
        return (
          <Flex vertical gap="small">
            <FormItem label="componentSize value">
              <Input value={cfg().componentSize ?? "undefined"} readOnly />
            </FormItem>
            <FormItem label="componentDisabled value">
              <Input
                value={String(Boolean(cfg().componentDisabled))}
                disabled={cfg().componentDisabled}
                readOnly
              />
            </FormItem>
          </Flex>
        );
      },
    },
    {
      id: "warning",
      title: { zh: "Warning 策略示例", en: "Warning Strategy" },
      description: {
        zh: "配合 Alert 与 SpaceCompact 展示在 ConfigProvider 子树中配置组件提示与紧凑布局。",
        en: "Demonstrates Alert and SpaceCompact inside a scoped ConfigProvider subtree.",
      },
      code: `import { Alert, ConfigProvider, Flex, Input, SpaceCompact, Typography } from "@s-design/sui";

export function ConfigWarningDemo() {
  return (
    <Flex vertical gap="small">
      <Typography.Title level={4} style={{ margin: 0 }}>
        Open console to inspect diagnostics
      </Typography.Title>
      <ConfigProvider>
        <Flex vertical gap="small">
          <Alert closeText="deprecated" title="Warning strategy scope" />
          <SpaceCompact>
            <Input placeholder="Before" />
            <Input placeholder="After" />
          </SpaceCompact>
        </Flex>
      </ConfigProvider>
    </Flex>
  );
}`,
      render: () => (
        <Flex vertical gap="small">
          <Typography.Title level={4} style={{ margin: 0 }}>
            {t("可打开控制台查看运行时诊断信息", "Open console to inspect diagnostics")}
          </Typography.Title>
          <ConfigProvider>
            <Flex vertical gap="small">
              <Alert
                closeText="deprecated"
                title={t("Warning 策略作用域", "Warning strategy scope")}
              />
              <SpaceCompact>
                <Input placeholder="Before" />
                <Input placeholder="After" />
              </SpaceCompact>
            </Flex>
          </ConfigProvider>
        </Flex>
      ),
    },
  ],
  props: [
    {
      name: "prefixCls",
      description: {
        zh: "全局组件类名前缀；动态变更时会自动重写运行时样式规则",
        en: "Global component class prefix; runtime CSS rules rewrite automatically on change",
      },
      type: "string",
      default: '"s"',
    },
    {
      name: "componentSize",
      description: { zh: "子组件默认尺寸", en: "Default size for descendant components" },
      type: '"small" | "middle" | "medium" | "large"',
      default: '"middle"',
    },
    {
      name: "componentDisabled",
      description: {
        zh: "子组件默认禁用状态",
        en: "Default disabled state for descendant controls",
      },
      type: "boolean",
      default: "false",
    },
    {
      name: "variant",
      description: {
        zh: "输入类组件默认外观变体",
        en: "Default visual variant for input controls",
      },
      type: '"outlined" | "borderless" | "filled" | "underlined"',
      default: '"outlined"',
    },
    {
      name: "wave",
      description: { zh: "点击波纹效果全局配置", en: "Global click wave effect configuration" },
      type: "{ disabled?: boolean }",
    },
    {
      name: "direction",
      description: {
        zh: '文本与布局方向；设为 "rtl" 会同步设置容器 dir="rtl"',
        en: 'Layout direction; applies dir="rtl" when set to "rtl"',
      },
      type: '"ltr" | "rtl"',
      default: '"ltr"',
    },
    {
      name: "locale",
      description: {
        zh: "国际化语言包对象（如 zhCN / enUS）",
        en: "Locale pack object (e.g. zhCN / enUS)",
      },
      type: "Locale",
      default: "zhCN",
    },
    {
      name: "theme",
      description: {
        zh: "主题模式、算法预设与 Design Token 配置",
        en: "Theme mode, algorithm preset(s), and Design Token overrides",
      },
      type: "ThemeConfig",
    },
    {
      name: "getPopupContainer",
      description: {
        zh: "浮层渲染父节点工厂函数",
        en: "Factory returning mount container for popups",
      },
      type: "(triggerNode?: HTMLElement) => HTMLElement",
    },
    {
      name: "global",
      description: {
        zh: "为 true 时将 data-theme、data-compact、data-motion、dir 与 CSS 变量同步到 document.documentElement",
        en: "When true, syncs data-theme, data-compact, data-motion, dir, and CSS variables onto document.documentElement",
      },
      type: "boolean",
      default: "false",
    },
    {
      name: "class",
      description: { zh: "作用域包裹节点自定义类名", en: "Custom class on scoped wrapper div" },
      type: "string",
    },
    {
      name: "style",
      description: {
        zh: "作用域包裹节点自定义样式（支持覆盖 --s-* CSS 变量）",
        en: "Inline style on scoped wrapper div (supports --s-* CSS variable overrides)",
      },
      type: "JSX.CSSProperties | string",
    },
    {
      name: "children",
      description: { zh: "受配置影响的子组件树", en: "Subtree inheriting configuration" },
      type: "JSX.Element",
    },
  ],
  extraTables: [
    {
      id: "config-theme-config",
      title: { zh: "ThemeConfig", en: "ThemeConfig" },
      props: [
        {
          name: "mode",
          description: {
            zh: "显式主题模式（优先于 algorithm 推断）",
            en: "Explicit theme mode (overrides mode inferred from algorithm)",
          },
          type: '"light" | "dark" | "system"',
        },
        {
          name: "algorithm",
          description: {
            zh: '主题算法预设，可传数组组合（如 ["dark", "compact"]）',
            en: 'Theme algorithm preset or array combination (e.g. ["dark", "compact"])',
          },
          type: '"default" | "dark" | "compact" | ThemeAlgorithmPreset[]',
        },
        {
          name: "token",
          description: { zh: "设计令牌覆盖项", en: "Design token overrides" },
          type: "ThemeToken",
        },
      ],
    },
    {
      id: "config-theme-token",
      title: { zh: "ThemeToken", en: "ThemeToken" },
      description: {
        zh: "所有受支持的语义化令牌，传入后自动生成对应的 --s-* CSS 变量及 10 阶色板：",
        en: "Supported tokens converted into --s-* CSS variables and 10-step palettes:",
      },
      props: [
        {
          name: "colorPrimary",
          description: { zh: "主品牌色", en: "Brand primary color" },
          type: "string",
        },
        {
          name: "colorPrimaryHover",
          description: { zh: "主品牌色悬停态", en: "Primary color hover state" },
          type: "string",
        },
        {
          name: "colorPrimaryActive",
          description: { zh: "主品牌色激活态", en: "Primary color active state" },
          type: "string",
        },
        {
          name: "colorPrimaryBg",
          description: { zh: "主品牌色浅色背景", en: "Primary subtle background color" },
          type: "string",
        },
        {
          name: "colorPrimaryBorder",
          description: { zh: "主品牌色边框", en: "Primary border color" },
          type: "string",
        },
        {
          name: "colorPrimaryFg",
          description: { zh: "主品牌色前景文字色", en: "Primary foreground text color" },
          type: "string",
        },
        {
          name: "colorSuccess",
          description: { zh: "成功语义状态色", en: "Success semantic color" },
          type: "string",
        },
        {
          name: "colorWarning",
          description: { zh: "警告语义状态色", en: "Warning semantic color" },
          type: "string",
        },
        {
          name: "colorError",
          description: { zh: "错误语义状态色", en: "Error semantic color" },
          type: "string",
        },
        {
          name: "colorInfo",
          description: { zh: "信息语义状态色", en: "Info semantic color" },
          type: "string",
        },
        {
          name: "colorBg",
          description: { zh: "基础背景色", en: "Base background color" },
          type: "string",
        },
        {
          name: "colorBgContainer",
          description: { zh: "组件容器背景色", en: "Component container background color" },
          type: "string",
        },
        {
          name: "colorBgLayout",
          description: { zh: "页面布局背景色", en: "Page layout background color" },
          type: "string",
        },
        {
          name: "colorBgSubtle",
          description: { zh: "次级柔和背景色", en: "Subtle surface background color" },
          type: "string",
        },
        {
          name: "colorBgElevated",
          description: { zh: "浮层容器背景色", en: "Elevated surface background color" },
          type: "string",
        },
        {
          name: "colorText",
          description: { zh: "主文本色", en: "Primary text color" },
          type: "string",
        },
        {
          name: "colorTextSecondary",
          description: { zh: "次级文本色", en: "Secondary text color" },
          type: "string",
        },
        {
          name: "colorTextMuted",
          description: { zh: "辅助/弱化文本色", en: "Muted helper text color" },
          type: "string",
        },
        {
          name: "colorBorder",
          description: { zh: "默认边框色", en: "Default border color" },
          type: "string",
        },
        {
          name: "borderRadius",
          description: {
            zh: "基础圆角（px，映射至 --s-radius）",
            en: "Base border radius in px (--s-radius)",
          },
          type: "number",
          default: "6",
        },
        {
          name: "controlHeight",
          description: {
            zh: "控件标准高度（px，自动推导 sm/lg）",
            en: "Base control height in px (derives sm/lg)",
          },
          type: "number",
          default: "32",
        },
        {
          name: "fontSize",
          description: {
            zh: "基础字号（px，映射至 --s-font-size）",
            en: "Base font size in px (--s-font-size)",
          },
          type: "number",
          default: "14",
        },
        {
          name: "fontFamily",
          description: { zh: "无衬线字体栈", en: "Sans-serif font stack" },
          type: "string",
        },
        {
          name: "fontFamilyCode",
          description: { zh: "等宽代码字体栈", en: "Monospace code font stack" },
          type: "string",
        },
        {
          name: "motion",
          description: {
            zh: '设为 false 时注入 data-motion="off" 以关闭结构动画与过渡',
            en: 'Set false to emit data-motion="off" disabling structural motion',
          },
          type: "boolean",
          default: "true",
        },
        {
          name: "maskBlur",
          description: {
            zh: "遮罩背景毛玻璃模糊半径（px，映射至 --s-mask-blur）",
            en: "Backdrop blur radius in px for masks (--s-mask-blur)",
          },
          type: "number",
          default: "4",
        },
      ],
    },
    {
      id: "config-component-map",
      title: {
        zh: "ComponentConfigMap 常用组件配置",
        en: "ComponentConfigMap (Representative Keys)",
      },
      description: {
        zh: "ConfigProviderProps 继承了 ComponentConfigMap 的全部 70 个组件键，均支持 class、style、classes 与 styles；button 额外支持 autoInsertSpace。",
        en: "ConfigProviderProps extends all 70 keys of ComponentConfigMap with class, style, classes, and styles; button also accepts autoInsertSpace.",
      },
      props: [
        {
          name: "button",
          description: {
            zh: "Button 全局配置（额外支持 autoInsertSpace?: boolean）",
            en: "Global Button config (adds autoInsertSpace?: boolean)",
          },
          type: "ButtonGlobalConfig",
        },
        {
          name: "input",
          description: { zh: "Input 全局语义类名与样式", en: "Global semantic config for Input" },
          type: "ComponentStyleConfig<InputSlots>",
        },
        {
          name: "select",
          description: { zh: "Select 全局语义类名与样式", en: "Global semantic config for Select" },
          type: "ComponentStyleConfig<SelectSlots>",
        },
        {
          name: "form",
          description: { zh: "Form 全局语义类名与样式", en: "Global semantic config for Form" },
          type: "ComponentStyleConfig<FormSlots>",
        },
        {
          name: "card",
          description: { zh: "Card 全局语义类名与样式", en: "Global semantic config for Card" },
          type: "ComponentStyleConfig<CardSlots>",
        },
        {
          name: "alert",
          description: {
            zh: "Alert 全局配置（支持 variant、closable、closeIcon、successIcon、infoIcon、warningIcon、errorIcon 及语义化 classes/styles）",
            en: "Global Alert config (supports variant, closable, closeIcon, successIcon, infoIcon, warningIcon, errorIcon, and semantic classes/styles)",
          },
          type: "AlertGlobalConfig",
        },
        {
          name: "badge",
          description: { zh: "Badge 全局语义类名与样式", en: "Global semantic config for Badge" },
          type: "ComponentStyleConfig<BadgeSlots>",
        },
        {
          name: "tag",
          description: { zh: "Tag 全局语义类名与样式", en: "Global semantic config for Tag" },
          type: "ComponentStyleConfig<TagSlots>",
        },
        {
          name: "modal",
          description: { zh: "Modal 全局语义类名与样式", en: "Global semantic config for Modal" },
          type: "ComponentStyleConfig<ModalSlots>",
        },
        {
          name: "drawer",
          description: { zh: "Drawer 全局语义类名与样式", en: "Global semantic config for Drawer" },
          type: "ComponentStyleConfig<DrawerSlots>",
        },
        {
          name: "message",
          description: {
            zh: "Message 全局语义类名与样式",
            en: "Global semantic config for Message",
          },
          type: "ComponentStyleConfig<MessageSlots>",
        },
        {
          name: "notification",
          description: {
            zh: "Notification 全局语义类名与样式",
            en: "Global semantic config for Notification",
          },
          type: "ComponentStyleConfig<NotificationSlots>",
        },
        {
          name: "popconfirm",
          description: {
            zh: "Popconfirm 全局语义类名与样式",
            en: "Global semantic config for Popconfirm",
          },
          type: "ComponentStyleConfig<PopconfirmSlots>",
        },
        {
          name: "result",
          description: { zh: "Result 全局语义类名与样式", en: "Global semantic config for Result" },
          type: "ComponentStyleConfig<ResultSlots>",
        },
        {
          name: "affix",
          description: {
            zh: "Affix 全局配置项（类型已声明 root 槽位，当前源码暂未读取）",
            en: "Declared root slot config for Affix (not yet read inside Affix source)",
          },
          type: 'ComponentStyleConfig<"root">',
        },
        {
          name: "app",
          description: {
            zh: "App 全局配置项（类型已声明 root 槽位，当前源码暂未读取）",
            en: "Declared root slot config for App (not yet read inside App source)",
          },
          type: 'ComponentStyleConfig<"root">',
        },
      ],
    },
    {
      id: "config-static-methods",
      title: { zh: "静态方法", en: "Static Methods" },
      props: [
        {
          name: "ConfigProvider.config(options)",
          description: {
            zh: "合并选项（prefixCls / theme / locale）至模块级 globalConfigState（注意：ConfigProviderInner 当前仅读取 props 与父级 Context，不自动消费 globalConfigState）",
            en: "Merges GlobalConfigOptions into module-level globalConfigState (note: ConfigProviderInner reads props and parent context, not globalConfigState)",
          },
          type: "(options: GlobalConfigOptions) => void",
        },
        {
          name: "ConfigProvider.getGlobalConfig()",
          description: {
            zh: "返回当前存储的 globalConfigState 对象",
            en: "Returns the stored globalConfigState object",
          },
          type: "() => GlobalConfigOptions",
        },
      ],
    },
  ],
  semanticSlots: [
    {
      slot: "root",
      description: {
        zh: "当 global 为 false 且传入 class / style / direction / theme token / algorithm 时渲染的包裹容器（默认类名为 .s-config-provider，随 prefixCls 动态变化）",
        en: "Wrapper div rendered when global is false and class, style, direction, or theme overrides are present (.s-config-provider by default, dynamically prefixed)",
      },
    },
  ],
  designTokens: [
    {
      name: "--s-primary",
      description: {
        zh: "品牌主色（同时推导 hover/active/bg/border 十阶色板）",
        en: "Brand primary color (derives 10-step hover/active/bg/border palette)",
      },
      type: "color",
      default: "#1677ff",
    },
    {
      name: "--s-error-outline",
      description: {
        zh: "错误状态控件聚焦光晕色",
        en: "Focus ring outline color for error-status controls",
      },
      type: "color",
      default: "rgba(255, 38, 5, 0.06)",
    },
    {
      name: "--s-control-outline",
      description: { zh: "默认控件聚焦光晕色", en: "Default focus outline color for controls" },
      type: "color",
      default: "rgba(5, 145, 255, 0.1)",
    },
    {
      name: "--s-radius",
      description: {
        zh: "基础圆角（映射 token.borderRadius）",
        en: "Base radius mapped from token.borderRadius",
      },
      type: "string",
      default: "6px",
    },
    {
      name: "--s-control-height",
      description: {
        zh: "基础控件高度（映射 token.controlHeight）",
        en: "Control height mapped from token.controlHeight",
      },
      type: "string",
      default: "32px",
    },
    {
      name: "--s-font-size",
      description: {
        zh: "基础字号（映射 token.fontSize）",
        en: "Base font size mapped from token.fontSize",
      },
      type: "string",
      default: "14px",
    },
    {
      name: "--s-mask-blur",
      description: {
        zh: "遮罩背景模糊半径（映射 token.maskBlur）",
        en: "Backdrop blur radius mapped from token.maskBlur",
      },
      type: "string",
      default: "4px",
    },
  ],
  faq: [
    {
      question: {
        zh: "动态修改 prefixCls 后为什么不需要重新打包 Less/CSS？",
        en: "Why does changing prefixCls dynamically keep styles intact without rebuilding Less/CSS?",
      },
      answer: {
        zh: 'ConfigProvider 会在 prefixCls 变更时调用 ensureRuntimePrefixStyles，将已加载样式表中 .s-* 选择器实时重写至 <style data-s-prefix="..."> 标签，同时保留所有 --s-* CSS 变量与 @keyframes。',
        en: 'When prefixCls changes, ConfigProvider runs ensureRuntimePrefixStyles to rewrite loaded .s-* selectors into a managed <style data-s-prefix="..."> sheet while leaving --s-* CSS variables and @keyframes untouched.',
      },
    },
    {
      question: {
        zh: "何时应该设置 global={true}？",
        en: "When should I pass global={true}?",
      },
      answer: {
        zh: "当你希望主题模式（data-theme）、紧凑模式（data-compact）、动效开关（data-motion）、阅读方向（dir）与 --s-* 变量同步到 document.documentElement 并影响 Portal 挂载的浮层时设置 global={true}。",
        en: "Set global={true} at your application root so data-theme, data-compact, data-motion, dir, and --s-* variables apply to document.documentElement, covering portaled overlays as well.",
      },
    },
    {
      question: {
        zh: "ConfigProvider.config() 会自动影响已渲染的 <ConfigProvider> 吗？",
        en: "Does ConfigProvider.config() automatically affect rendered <ConfigProvider> trees?",
      },
      answer: {
        zh: "当前版本中 ConfigProvider.config() 与 getGlobalConfig() 仅读写模块内 globalConfigState，ConfigProvider 组件本身以 props 和父级 Context 为唯一来源。需要生效请直接通过顶层 <ConfigProvider> 传入 props。",
        en: "In the current implementation, ConfigProvider.config() and getGlobalConfig() only store/read module-level globalConfigState; ConfigProvider itself reads props and parent context. Pass settings directly as props on your root <ConfigProvider>.",
      },
    },
  ],
};
