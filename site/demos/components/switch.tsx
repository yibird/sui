import { createSignal } from "solid-js";
import { Button, Flex, Space, Switch, Typography } from "@s-design/sui";
import { CheckIcon, CloseIcon } from "@icons";
import { t } from "../../state";
import type { ComponentDoc } from "../types";

export const switchDoc: ComponentDoc = {
  name: "Switch",
  slug: "switch",
  category: "data-entry",
  importName: "Switch",
  title: { zh: "开关", en: "Switch" },
  description: {
    zh: "开关选择器，用于在两种互斥状态间进行即时切换。",
    en: "A toggle control that switches directly between two mutually exclusive states.",
  },
  whenToUse: {
    zh: [
      "需要表示开关状态或两种状态之间的即时切换时使用。",
      "与 Checkbox 的区别在于，切换 Switch 会直接触发状态变化并立即生效，而 Checkbox 一般需要提交操作。",
      "异步请求尚未返回前可开启 loading 状态避免重复点击。",
    ],
    en: [
      "Use when representing an on/off toggle or switching between two states.",
      "Unlike Checkbox, toggling Switch takes effect immediately without requiring a separate submit action.",
      "Enable loading during asynchronous requests to prevent duplicate toggles.",
    ],
  },
  howToUse: {
    description: {
      zh: "导入 Switch 并使用 defaultChecked 或 checked / onChange 控制状态。",
      en: "Import Switch and use defaultChecked or controlled checked / onChange props.",
    },
    code: `import { Switch } from "@s-design/sui";

export default function App() {
  return <Switch defaultChecked aria-label="Enable notifications" />;
}`,
  },
  demos: [
    {
      id: "basic",
      title: { zh: "基本用法", en: "Basic" },
      description: {
        zh: "最简单的开关用法，点击即切换并触发 onChange。",
        en: "The simplest Switch usage, firing onChange immediately on toggle.",
      },
      code: `import { createSignal } from "solid-js";
import { Flex, Switch, Typography } from "@s-design/sui";

export default function BasicSwitchDemo() {
  const [status, setStatus] = createSignal(true);

  return (
    <Flex align="center" gap="middle">
      <Switch
        defaultChecked
        aria-label="Basic switch"
        onChange={(checked) => setStatus(checked)}
      />
      <Typography.Text type="secondary">
        onChange: {status() ? "true" : "false"}
      </Typography.Text>
    </Flex>
  );
}`,
      render: () => {
        const [status, setStatus] = createSignal(true);
        return (
          <Flex align="center" gap="middle">
            <Switch
              defaultChecked
              aria-label={t("基础开关", "Basic switch")}
              onChange={(checked) => setStatus(checked)}
            />
            <Typography.Text type="secondary">
              onChange: {status() ? "true" : "false"}
            </Typography.Text>
          </Flex>
        );
      },
    },
    {
      id: "disabled",
      title: { zh: "不可用", en: "Disabled" },
      description: {
        zh: "设置 disabled 禁用开关交互，可通过按钮动态切换禁用状态。",
        en: "Set disabled to prevent toggling. Click the button to toggle disabled state.",
      },
      code: `import { createSignal } from "solid-js";
import { Flex, Button, Switch } from "@s-design/sui";

export default function DisabledSwitchDemo() {
  const [disabled, setDisabled] = createSignal(true);

  return (
    <Flex vertical gap="middle">
      <Switch disabled={disabled()} defaultChecked aria-label="Disabled switch" />
      <div>
        <Button type="primary" size="small" onClick={() => setDisabled((prev) => !prev)}>
          Toggle disabled
        </Button>
      </div>
    </Flex>
  );
}`,
      render: () => {
        const [disabled, setDisabled] = createSignal(true);
        return (
          <Flex vertical gap="middle">
            <Space size="middle">
              <Switch disabled={disabled()} aria-label={t("禁用开关", "Disabled switch")} />
              <Switch
                disabled={disabled()}
                defaultChecked
                aria-label={t("禁用已开启开关", "Disabled checked switch")}
              />
            </Space>
            <div>
              <Button type="primary" size="small" onClick={() => setDisabled((prev) => !prev)}>
                {disabled() ? t("启用开关", "Enable") : t("禁用开关", "Disable")}
              </Button>
            </div>
          </Flex>
        );
      },
    },
    {
      id: "text",
      title: { zh: "文字和图标", en: "Text & Icon" },
      description: {
        zh: "通过 checkedChildren 和 unCheckedChildren 在开关轨道内展示文字或图标。",
        en: "Display labels or icons inside the track using checkedChildren and unCheckedChildren.",
      },
      code: `import { Space, Switch } from "@s-design/sui";
import { CheckIcon, CloseIcon } from "@icons";

export default function SwitchChildrenDemo() {
  return (
    <Space size="middle" wrap>
      <Switch checkedChildren="ON" unCheckedChildren="OFF" defaultChecked />
      <Switch checkedChildren="1" unCheckedChildren="0" />
      <Switch
        checkedChildren={<CheckIcon size={12} />}
        unCheckedChildren={<CloseIcon size={12} />}
        defaultChecked
        aria-label="Icon switch"
      />
    </Space>
  );
}`,
      render: () => (
        <Space size="middle" wrap>
          <Switch
            checkedChildren={t("开启", "ON")}
            unCheckedChildren={t("关闭", "OFF")}
            defaultChecked
          />
          <Switch checkedChildren="1" unCheckedChildren="0" />
          <Switch
            checkedChildren={<CheckIcon size={12} />}
            unCheckedChildren={<CloseIcon size={12} />}
            defaultChecked
            aria-label={t("图标开关", "Icon switch")}
          />
        </Space>
      ),
    },
    {
      id: "size",
      title: { zh: "两种尺寸", en: "Two Sizes" },
      description: {
        zh: "size 支持 default（默认）和 small 两种尺寸，适应常规表单与紧凑表格场景。",
        en: "Two sizes are available: default and small for compact toolbars or table cells.",
      },
      code: `import { Space, Switch } from "@s-design/sui";

export default function SwitchSizeDemo() {
  return (
    <Space size="middle" align="center">
      <Switch defaultChecked aria-label="Default switch" />
      <Switch size="small" defaultChecked aria-label="Small switch" />
      <Switch size="small" checkedChildren="1" unCheckedChildren="0" defaultChecked />
    </Space>
  );
}`,
      render: () => (
        <Space size="middle" align="center" wrap>
          <Switch defaultChecked aria-label={t("默认尺寸开关", "Default switch")} />
          <Switch size="small" defaultChecked aria-label={t("小尺寸开关", "Small switch")} />
          <Switch size="small" checkedChildren="1" unCheckedChildren="0" defaultChecked />
        </Space>
      ),
    },
    {
      id: "loading",
      title: { zh: "加载中", en: "Loading" },
      description: {
        zh: "loading 为 true 时在滑块内展示加载图标并自动禁用交互，适合异步保存场景。",
        en: "When loading is true, a spinner renders inside the handle and clicks are disabled.",
      },
      code: `import { createSignal } from "solid-js";
import { Flex, Space, Switch, Typography } from "@s-design/sui";

export default function SwitchLoadingDemo() {
  const [checked, setChecked] = createSignal(false);
  const [pending, setPending] = createSignal(false);

  const handleAsyncChange = (next: boolean) => {
    setPending(true);
    window.setTimeout(() => {
      setChecked(next);
      setPending(false);
    }, 600);
  };

  return (
    <Flex vertical gap="middle">
      <Space size="middle" align="center">
        <Switch loading defaultChecked aria-label="Loading checked" />
        <Switch size="small" loading aria-label="Loading small" />
      </Space>
      <Flex align="center" gap="small">
        <Switch
          checked={checked()}
          loading={pending()}
          onChange={handleAsyncChange}
          aria-label="Async switch"
        />
        <Typography.Text type="secondary">
          {pending() ? "Saving..." : checked() ? "Enabled" : "Disabled"}
        </Typography.Text>
      </Flex>
    </Flex>
  );
}`,
      render: () => {
        const [checked, setChecked] = createSignal(false);
        const [pending, setPending] = createSignal(false);
        const handleAsyncChange = (next: boolean) => {
          setPending(true);
          window.setTimeout(() => {
            setChecked(next);
            setPending(false);
          }, 600);
        };
        return (
          <Flex vertical gap="middle">
            <Space size="middle" align="center">
              <Switch loading defaultChecked aria-label={t("加载中开启", "Loading checked")} />
              <Switch size="small" loading aria-label={t("小号加载中", "Loading small")} />
            </Space>
            <Flex align="center" gap="small">
              <Switch
                checked={checked()}
                loading={pending()}
                onChange={handleAsyncChange}
                aria-label={t("异步保存开关", "Async switch")}
              />
              <Typography.Text type="secondary">
                {pending()
                  ? t("保存中...", "Saving...")
                  : checked()
                    ? t("已开启（点击异步切换）", "Enabled (click to toggle async)")
                    : t("已关闭（点击异步切换）", "Disabled (click to toggle async)")}
              </Typography.Text>
            </Flex>
          </Flex>
        );
      },
    },
    {
      id: "component-token",
      title: { zh: "自定义主题变量", en: "Custom Token" },
      description: {
        zh: "通过 CSS 变量定制开关的轨道颜色与圆球样式。",
        en: "Customize track and handle appearance via CSS variables.",
      },
      code: `import { Space, Switch } from "@s-design/sui";

export default function SwitchTokenDemo() {
  return (
    <Space size="middle">
      <Switch
        defaultChecked
        style={{ "--s-primary": "#52c41a", "--s-primary-hover": "#73d13d" }}
        checkedChildren="ON"
        unCheckedChildren="OFF"
      />
      <Switch
        defaultChecked
        style={{ "--s-primary": "#722ed1", "--s-primary-hover": "#9254de" }}
      />
    </Space>
  );
}`,
      render: () => (
        <Space size="middle">
          <Switch
            defaultChecked
            style={{ "--s-primary": "#52c41a", "--s-primary-hover": "#73d13d" } as never}
            checkedChildren="ON"
            unCheckedChildren="OFF"
          />
          <Switch
            defaultChecked
            style={{ "--s-primary": "#722ed1", "--s-primary-hover": "#9254de" } as never}
          />
        </Space>
      ),
    },
    {
      id: "style-class",
      title: { zh: "自定义语义化样式", en: "Custom Semantic DOM Styling" },
      description: {
        zh: "通过 classes / styles（对象或函数）定制 root、handle、indicator、content 语义插槽。",
        en: "Use object or function classes / styles to customize root, handle, indicator, and content slots.",
      },
      code: `import { Space, Switch } from "@s-design/sui";

export default function SwitchStyleClassDemo() {
  return (
    <Space size="middle">
      <Switch
        defaultChecked
        classes={{ root: "custom-switch-root", indicator: "custom-switch-indicator" }}
        styles={{
          root: { "box-shadow": "0 0 0 2px rgba(22,119,255,0.2)" },
          content: { "font-weight": "600" },
        }}
        checkedChildren="ON"
        unCheckedChildren="OFF"
      />
      <Switch
        size="small"
        styles={({ props }) => ({
          root: { opacity: props.size === "small" ? 0.92 : 1 },
        })}
      />
    </Space>
  );
}`,
      render: () => (
        <Space size="middle">
          <Switch
            defaultChecked
            classes={{ root: "custom-switch-root", indicator: "custom-switch-indicator" }}
            styles={{
              root: { "box-shadow": "0 0 0 2px rgba(22,119,255,0.2)" },
              content: { "font-weight": "600" },
            }}
            checkedChildren="ON"
            unCheckedChildren="OFF"
          />
          <Switch
            size="small"
            styles={({ props }) => ({
              root: { opacity: props.size === "small" ? 0.92 : 1 },
            })}
          />
        </Space>
      ),
    },
    {
      id: "controlled",
      title: { zh: "受控状态与 onChange", en: "Controlled Value" },
      description: {
        zh: "受控模式下由外部信号决定开关状态，Switch 同时兼容 value / defaultValue 别名。",
        en: "Drive Switch from external signals via checked and onChange. value and defaultValue aliases are also supported.",
      },
      code: `import { createSignal } from "solid-js";
import { Button, Flex, Space, Switch, Typography } from "@s-design/sui";

export default function ControlledSwitchDemo() {
  const [checked, setChecked] = createSignal(false);
  const [count, setCount] = createSignal(0);

  const handleChange = (next: boolean) => {
    setChecked(next);
    setCount((c) => c + 1);
  };

  return (
    <Flex vertical gap="middle">
      <Flex align="center" gap="middle">
        <Switch
          checked={checked()}
          onChange={handleChange}
          checkedChildren="ON"
          unCheckedChildren="OFF"
        />
        <Typography.Text type="secondary">
          State: {checked() ? "true" : "false"} | Changes: {count()}
        </Typography.Text>
      </Flex>
      <Space size="small">
        <Button size="small" onClick={() => setChecked(true)}>
          Turn On
        </Button>
        <Button size="small" onClick={() => setChecked(false)}>
          Turn Off
        </Button>
      </Space>
    </Flex>
  );
}`,
      render: () => {
        const [checked, setChecked] = createSignal(false);
        const [count, setCount] = createSignal(0);
        const handleChange = (next: boolean) => {
          setChecked(next);
          setCount((c) => c + 1);
        };
        return (
          <Flex vertical gap="middle">
            <Flex align="center" gap="middle" wrap>
              <Switch
                checked={checked()}
                onChange={handleChange}
                checkedChildren={t("开", "ON")}
                unCheckedChildren={t("关", "OFF")}
              />
              <Typography.Text type="secondary">
                {t("状态：", "State: ")}
                {checked() ? "true" : "false"} | {t("切换次数：", "Changes: ")}
                {count()}
              </Typography.Text>
            </Flex>
            <Space size="small">
              <Button size="small" onClick={() => setChecked(true)}>
                {t("设为开启", "Turn On")}
              </Button>
              <Button size="small" onClick={() => setChecked(false)}>
                {t("设为关闭", "Turn Off")}
              </Button>
            </Space>
          </Flex>
        );
      },
    },
  ],
  props: [
    {
      name: "aria-label",
      description: {
        zh: "无文本标签时提供的无障碍名称",
        en: "Accessible label when no external label is associated",
      },
      type: "string",
      default: "-",
    },
    {
      name: "autoFocus",
      description: { zh: "组件挂载时自动获取焦点", en: "Focus the button on mount" },
      type: "boolean",
      default: "false",
    },
    {
      name: "checked",
      description: { zh: "指定当前是否选中（受控）", en: "Whether the switch is checked" },
      type: "boolean",
      default: "-",
    },
    {
      name: "checkedChildren",
      description: { zh: "选中时的内容", en: "Content displayed when checked" },
      type: "JSX.Element",
      default: "-",
    },
    {
      name: "checkedValue",
      description: { zh: "选中时的自定义值", en: "Custom value when checked" },
      type: "boolean | string | number",
      default: "true",
    },
    {
      name: "unCheckedValue",
      description: { zh: "非选中时的自定义值", en: "Custom value when unchecked" },
      type: "boolean | string | number",
      default: "false",
    },
    {
      name: "defaultChecked",
      description: { zh: "初始是否选中", en: "Initial checked state" },
      type: "boolean",
      default: "false",
    },
    {
      name: "defaultValue",
      description: { zh: "defaultChecked 的别名", en: "Alias for defaultChecked" },
      type: "boolean",
      default: "false",
    },
    {
      name: "disabled",
      description: { zh: "是否禁用", en: "Disable interaction" },
      type: "boolean",
      default: "false",
    },
    {
      name: "id",
      description: { zh: "原生 button 元素 id", en: "Native button id attribute" },
      type: "string",
      default: "-",
    },
    {
      name: "loading",
      description: {
        zh: "加载中状态，会显示旋转图标并自动禁用按钮",
        en: "Show loading spinner inside handle and disable interaction",
      },
      type: "boolean",
      default: "false",
    },
    {
      name: "size",
      description: { zh: "开关尺寸", en: "Switch size" },
      type: '"default" | "small"',
      default: '"default"',
    },
    {
      name: "unCheckedChildren",
      description: { zh: "非选中时的内容", en: "Content displayed when unchecked" },
      type: "JSX.Element",
      default: "-",
    },
    {
      name: "value",
      description: { zh: "checked 的别名（受控）", en: "Alias for checked" },
      type: "boolean",
      default: "-",
    },
    {
      name: "onChange",
      description: { zh: "状态变化时的回调", en: "Callback invoked when checked state changes" },
      type: "(checked: boolean, event: MouseEvent) => void",
      default: "-",
    },
    {
      name: "onClick",
      description: { zh: "点击开关时的回调", en: "Callback invoked when the switch is clicked" },
      type: "(checked: boolean, event: MouseEvent) => void",
      default: "-",
    },
    {
      name: "classes",
      description: { zh: "语义化插槽类名映射", en: "Semantic slot class names" },
      type: 'Partial<Record<"root" | "handle" | "content", string>>',
      default: "-",
    },
    {
      name: "styles",
      description: { zh: "语义化插槽内联样式映射", en: "Semantic slot inline styles" },
      type: 'Partial<Record<"root" | "handle" | "content", JSX.CSSProperties>>',
      default: "-",
    },
    {
      name: "class",
      description: { zh: "根元素自定义类名", en: "Additional class name on root button" },
      type: "string",
      default: "-",
    },
    {
      name: "style",
      description: { zh: "根元素自定义样式", en: "Additional inline style on root button" },
      type: "JSX.CSSProperties",
      default: "-",
    },
  ],
  semanticSlots: [
    {
      slot: "root",
      description: {
        zh: "开关根 button 元素（.s-switch）",
        en: "Outer button element (.s-switch)",
      },
    },
    {
      slot: "handle",
      description: {
        zh: "滑动圆球节点（.s-switch-handle）",
        en: "Sliding thumb handle (.s-switch-handle)",
      },
    },
    {
      slot: "indicator",
      description: {
        zh: "指示器节点（与 handle 对应）",
        en: "Handle indicator node (alias alongside handle)",
      },
    },
    {
      slot: "content",
      description: {
        zh: "轨道内文案/图标容器（.s-switch-inner）",
        en: "Inner track content container (.s-switch-inner)",
      },
    },
  ],
  designTokens: [
    {
      name: "--s-primary",
      description: {
        zh: "开启态轨道背景与加载图标色",
        en: "Checked track background and spinner color",
      },
      type: "color",
      default: "#1677ff / #1668dc",
    },
    {
      name: "--s-primary-hover",
      description: { zh: "开启态悬浮背景色", en: "Hover background when checked" },
      type: "color",
      default: "#4096ff / #3c89e8",
    },
    {
      name: "--s-color-text-quaternary",
      description: { zh: "关闭态默认轨道背景色", en: "Unchecked track background" },
      type: "color",
      default: "rgba(0,0,0,0.25) / rgba(255,255,255,0.25)",
    },
    {
      name: "--s-color-text-tertiary",
      description: {
        zh: "关闭态悬浮轨道背景与加载图标色",
        en: "Unchecked hover background and spinner color",
      },
      type: "color",
      default: "rgba(0,0,0,0.45) / rgba(255,255,255,0.45)",
    },
    {
      name: "--s-motion-ease-out",
      description: {
        zh: "轨道变色与滑块按压拉伸缓动函数",
        en: "Track color and handle stretch easing",
      },
      type: "easing",
      default: "cubic-bezier(0.215, 0.61, 0.355, 1)",
    },
    {
      name: "--s-motion-ease-in-out",
      description: { zh: "滑块位移动画缓动函数", en: "Handle slide transition easing" },
      type: "easing",
      default: "cubic-bezier(0.645, 0.045, 0.355, 1)",
    },
  ],
  faq: [
    {
      question: {
        zh: "Switch 和 Checkbox 该如何选择？",
        en: "When should I use Switch instead of Checkbox?",
      },
      answer: {
        zh: "当选项切换需要立即生效（如系统偏好设置、启用/停用功能）时使用 Switch；当需要勾选多项或配合表单按钮统一提交时使用 Checkbox。",
        en: "Use Switch for toggles that take effect immediately (settings, feature flags). Use Checkbox for multi-select options or choices submitted via a form.",
      },
    },
    {
      question: {
        zh: "checked 和 value 可以同时传吗？",
        en: "What is the precedence between checked and value?",
      },
      answer: {
        zh: "checked 优先级高于 value，defaultChecked 优先级高于 defaultValue。若在 Form.Item 中绑定，会自动以 checked 作为受控属性名。",
        en: "checked takes precedence over value, and defaultChecked over defaultValue. Inside Form.Item, Switch binds to the checked prop automatically.",
      },
    },
  ],
};
