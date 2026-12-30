import { createSignal } from "solid-js";
import {
  AutoComplete,
  Button,
  Cascader,
  Checkbox,
  ColorPicker,
  ConfigProvider,
  DatePicker,
  Flex,
  Form,
  Input,
  InputNumber,
  Mentions,
  Modal,
  Radio,
  Rate,
  Segmented,
  Select,
  Slider,
  Space,
  Switch,
  Tag,
  TimePicker,
  Tooltip,
  TreeSelect,
  Typography,
  Upload,
  message,
  useForm,
  useFormInstance,
  useWatch,
} from "@s-design/sui";
import {
  AlertTriangleIcon,
  ArrowUpIcon,
  ChevronDownIcon,
  CloseCircleFilled,
  PlusIcon,
  TrashIcon,
  UploadIcon,
  UserIcon,
} from "@icons";
import { t } from "../../state";
import type { ComponentDoc } from "../types";

function FillEnterpriseButton() {
  const form = useFormInstance();
  return (
    <Button
      size="small"
      onClick={() => form.setFieldsValue({ plan: "enterprise", seats: 25, coupon: "SAVE20" })}
    >
      {t("通过 useFormInstance 设为企业版", "Preset Enterprise via useFormInstance")}
    </Button>
  );
}

function renderFeedbackErrorLines(errors?: unknown[]) {
  return (errors ?? []).map((err) => <div>{String(err)}</div>);
}

function formLevelFeedbackIcons({ errors }: { errors?: unknown[] }) {
  return {
    error: (
      <Tooltip color="red" title={renderFeedbackErrorLines(errors)}>
        <CloseCircleFilled size={14} style={{ color: "var(--s-error)" }} />
      </Tooltip>
    ),
  };
}

function itemLevelFeedbackIcons({ errors }: { errors?: unknown[] }) {
  return {
    error: (
      <Tooltip color="pink" title={renderFeedbackErrorLines(errors)}>
        <AlertTriangleIcon size={14} style={{ color: "#eb2f96" }} />
      </Tooltip>
    ),
    success: false as const,
  };
}

function StatusReadout() {
  const info = Form.Item.useStatus();
  return (
    <Typography.Text type="secondary" style={{ "font-size": "12px" }}>
      useStatus(): status=&quot;{info().status || "none"}&quot;
    </Typography.Text>
  );
}

function MinusCircleIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="1.8"
      stroke-linecap="round"
      stroke-linejoin="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="9" />
      <line x1="8" y1="12" x2="16" y2="12" />
    </svg>
  );
}

export const formDoc: ComponentDoc = {
  name: "Form",
  slug: "form",
  category: "data-entry",
  importName: "Form, useForm, useWatch, useFormInstance",
  subComponents: ["Form.Item", "Form.List", "Form.Provider", "Form.ErrorList"],
  title: { zh: "表单", en: "Form" },
  description: {
    zh: "高性能表单控件，自带数据域管理、同步/异步校验、字段联动监听（useWatch）、动态增减表单项（Form.List）与多表单协同（Form.Provider）。",
    en: "High-performance form management with field store, sync/async validation, reactive watching (useWatch), dynamic lists (Form.List), and multi-form coordination (Form.Provider).",
  },
  whenToUse: {
    zh: [
      "需要收集用户信息、配置项或业务数据并进行结构化校验与提交时。",
      "需要 horizontal / vertical / inline 三种布局以及全局 size / disabled / variant 透传时。",
      "需要动态增减、移动重复字段组（Form.List）或跨字段实时联动计算（useWatch）时。",
      "需要在同一页面协调多个命名表单的变更与提交事件（Form.Provider）时。",
    ],
    en: [
      "When collecting structured input with synchronous or asynchronous validation rules.",
      "When switching layouts (horizontal, vertical, inline) or propagating size, disabled, and variant across controls.",
      "When managing dynamic repeatable field groups (Form.List) or reactive cross-field logic (useWatch).",
      "When coordinating multiple named forms together via Form.Provider.",
    ],
  },
  howToUse: {
    description: {
      zh: "通过 useForm 创建表单实例，搭配 Form.Item 的 name 与 rules 即可自动完成数据绑定与校验。",
      en: "Create a form instance with useForm and bind controls automatically using Form.Item name and rules.",
    },
    code: `import { Button, Form, Input, message, useForm } from "@s-design/sui";

export function QuickStartForm() {
  const [form] = useForm<{ email: string }>();

  return (
    <Form
      form={form}
      layout="vertical"
      onFinish={(values) => message.success(\`Welcome, \${values.email}\`)}
    >
      <Form.Item
        name="email"
        label="Email"
        rules={[{ required: true }, { type: "email", message: "Invalid email" }]}
      >
        <Input placeholder="you@example.com" />
      </Form.Item>
      <Button type="primary" htmlType="submit">
        Subscribe
      </Button>
    </Form>
  );
}`,
  },
  demos: [
    {
      id: "basic",
      title: { zh: "基础登录表单", en: "Basic Login Form" },
      description: {
        zh: '最常用的登录表单场景，演示校验必填项、密码框与 Checkbox 的 valuePropName="checked" 绑定。',
        en: 'Classic login form demonstrating required rules, Input.Password, and Checkbox bound with valuePropName="checked".',
      },
      code: `import { createSignal } from "solid-js";
import { Button, Checkbox, Form, Input, message } from "@s-design/sui";
import { UserIcon } from "@icons";

interface LoginValues {
  username: string;
  password: string;
  remember: boolean;
}

export function BasicLoginFormDemo() {
  const [result, setResult] = createSignal("");

  return (
    <Form<LoginValues>
      name="basic-login"
      labelCol={{ span: 6 }}
      wrapperCol={{ span: 16 }}
      initialValues={{ remember: true }}
      onFinish={(values) => {
        setResult(JSON.stringify(values, null, 2));
        message.success("Login submitted");
      }}
      onFinishFailed={(errorInfo) => {
        message.error(\`\${errorInfo.errorFields.length} field(s) need attention\`);
      }}
      style={{ "max-width": "480px" }}
    >
      <Form.Item
        label="Username"
        name="username"
        rules={[{ required: true, message: "Please input your username" }]}
      >
        <Input prefix={<UserIcon size={14} />} placeholder="Username" />
      </Form.Item>
      <Form.Item
        label="Password"
        name="password"
        rules={[{ required: true, min: 6, message: "Minimum 6 characters" }]}
      >
        <Input.Password placeholder="Password" />
      </Form.Item>
      <Form.Item name="remember" valuePropName="checked" wrapperCol={{ offset: 6, span: 16 }}>
        <Checkbox>Remember me</Checkbox>
      </Form.Item>
      <Form.Item wrapperCol={{ offset: 6, span: 16 }}>
        <Button type="primary" htmlType="submit">
          Sign In
        </Button>
      </Form.Item>
      {result() && (
        <pre
          style={{
            padding: "12px",
            background: "var(--s-color-fill-alter)",
            "border-radius": "6px",
            "font-size": "12px",
          }}
        >
          {result()}
        </pre>
      )}
    </Form>
  );
}`,
      render: () => {
        const [result, setResult] = createSignal("");
        return (
          <Form<{ username: string; password: string; remember: boolean }>
            name="basic-login"
            labelCol={{ span: 6 }}
            wrapperCol={{ span: 16 }}
            initialValues={{ remember: true }}
            onFinish={(values) => {
              setResult(JSON.stringify(values, null, 2));
              message.success(t("登录表单提交成功", "Login submitted"));
            }}
            onFinishFailed={(errorInfo) => {
              message.error(
                t(
                  `有 ${errorInfo.errorFields.length} 个字段校验未通过`,
                  `${errorInfo.errorFields.length} field(s) need attention`
                )
              );
            }}
            style={{ "max-width": "480px" }}
          >
            <Form.Item
              label={t("用户名", "Username")}
              name="username"
              rules={[{ required: true, message: t("请输入用户名", "Please input your username") }]}
            >
              <Input prefix={<UserIcon size={14} />} placeholder={t("用户名", "Username")} />
            </Form.Item>
            <Form.Item
              label={t("密码", "Password")}
              name="password"
              rules={[
                { required: true, min: 6, message: t("密码至少 6 位", "Minimum 6 characters") },
              ]}
            >
              <Input.Password placeholder={t("密码", "Password")} />
            </Form.Item>
            <Form.Item name="remember" valuePropName="checked" wrapperCol={{ offset: 6, span: 16 }}>
              <Checkbox>{t("记住我", "Remember me")}</Checkbox>
            </Form.Item>
            <Form.Item wrapperCol={{ offset: 6, span: 16 }}>
              <Button type="primary" htmlType="submit">
                {t("登录", "Sign In")}
              </Button>
            </Form.Item>
            {result() && (
              <pre
                style={{
                  padding: "12px",
                  background: "var(--s-color-fill-alter)",
                  "border-radius": "6px",
                  "font-size": "12px",
                  margin: "0",
                }}
              >
                {result()}
              </pre>
            )}
          </Form>
        );
      },
    },
    {
      id: "layout",
      title: { zh: "三种表单布局", en: "Layouts (horizontal / vertical / inline)" },
      description: {
        zh: "支持 horizontal、vertical、inline 三种布局模式，horizontal 下可通过 labelCol 与 wrapperCol 控制栅格比例。",
        en: "Switch between horizontal, vertical, and inline layouts, with labelCol and wrapperCol grid proportions.",
      },
      code: `import { createSignal } from "solid-js";
import { Button, Flex, Form, Input, Segmented } from "@s-design/sui";

type LayoutMode = "horizontal" | "vertical" | "inline";

export function FormLayoutsDemo() {
  const [layout, setLayout] = createSignal<LayoutMode>("horizontal");

  return (
    <Flex vertical gap="large">
      <Segmented<LayoutMode>
        value={layout()}
        onChange={(val) => setLayout(val)}
        options={[
          { label: "Horizontal", value: "horizontal" },
          { label: "Vertical", value: "vertical" },
          { label: "Inline", value: "inline" },
        ]}
      />
      <Form
        layout={layout()}
        labelCol={layout() === "horizontal" ? { span: 5 } : undefined}
        wrapperCol={layout() === "horizontal" ? { span: 14 } : undefined}
      >
        <Form.Item label="Field A" name="fieldA">
          <Input placeholder="Enter value A" />
        </Form.Item>
        <Form.Item label="Field B" name="fieldB">
          <Input placeholder="Enter value B" />
        </Form.Item>
        <Form.Item wrapperCol={layout() === "horizontal" ? { offset: 5, span: 14 } : undefined}>
          <Button type="primary" htmlType="submit">
            Submit
          </Button>
        </Form.Item>
      </Form>
    </Flex>
  );
}`,
      render: () => {
        const [layout, setLayout] = createSignal<"horizontal" | "vertical" | "inline">(
          "horizontal"
        );

        return (
          <Flex vertical gap="large">
            <Segmented<"horizontal" | "vertical" | "inline">
              value={layout()}
              onChange={(val) => setLayout(val)}
              options={[
                { label: "Horizontal", value: "horizontal" },
                { label: "Vertical", value: "vertical" },
                { label: "Inline", value: "inline" },
              ]}
            />
            <Form
              layout={layout()}
              labelCol={layout() === "horizontal" ? { span: 5 } : undefined}
              wrapperCol={layout() === "horizontal" ? { span: 14 } : undefined}
            >
              <Form.Item label={t("字段 A", "Field A")} name="fieldA">
                <Input placeholder={t("输入内容 A", "Enter value A")} />
              </Form.Item>
              <Form.Item label={t("字段 B", "Field B")} name="fieldB">
                <Input placeholder={t("输入内容 B", "Enter value B")} />
              </Form.Item>
              <Form.Item
                wrapperCol={layout() === "horizontal" ? { offset: 5, span: 14 } : undefined}
              >
                <Button type="primary" htmlType="submit">
                  {t("提交", "Submit")}
                </Button>
              </Form.Item>
            </Form>
          </Flex>
        );
      },
    },
    {
      id: "control-hooks",
      title: { zh: "表单方法调用（useForm）", en: "useForm Methods" },
      description: {
        zh: "通过 form.setFieldsValue、form.resetFields、form.validateFields、form.getFieldsValue 以编程方式读写与校验表单。",
        en: "Programmatically populate, validate, read, and reset fields using useForm methods.",
      },
      code: `import { createSignal } from "solid-js";
import { Button, Flex, Form, Input, Select, Space, message, useForm } from "@s-design/sui";

interface ProfileValues {
  name: string;
  gender: string;
}

export function FormMethodsDemo() {
  const [form] = useForm<ProfileValues>();
  const [snapshot, setSnapshot] = createSignal("");

  const handleValidate = async () => {
    try {
      const vals = await form.validateFields();
      setSnapshot(JSON.stringify(vals, null, 2));
      message.success("Validation passed");
    } catch {
      message.error("Validation failed");
    }
  };

  return (
    <Flex vertical gap="middle" style={{ "max-width": "480px" }}>
      <Form<ProfileValues> form={form} labelCol={{ span: 6 }} wrapperCol={{ span: 18 }}>
        <Form.Item name="name" label="Name" rules={[{ required: true }]}>
          <Input placeholder="Enter name" />
        </Form.Item>
        <Form.Item name="gender" label="Gender" rules={[{ required: true }]}>
          <Select
            placeholder="Select gender"
            options={[
              { value: "male", label: "Male" },
              { value: "female", label: "Female" },
              { value: "other", label: "Other" },
            ]}
          />
        </Form.Item>
        <Form.Item wrapperCol={{ offset: 6, span: 18 }}>
          <Space wrap>
            <Button type="primary" onClick={handleValidate}>
              validateFields
            </Button>
            <Button
              onClick={() =>
                form.setFieldsValue({ name: "Alice Chen", gender: "female" })
              }
            >
              setFieldsValue
            </Button>
            <Button
              onClick={() => {
                form.resetFields();
                setSnapshot("");
              }}
            >
              resetFields
            </Button>
          </Space>
        </Form.Item>
      </Form>
      {snapshot() && (
        <pre
          style={{
            padding: "12px",
            background: "var(--s-color-fill-alter)",
            "border-radius": "6px",
            "font-size": "12px",
          }}
        >
          {snapshot()}
        </pre>
      )}
    </Flex>
  );
}`,
      render: () => {
        const [form] = useForm<{ name: string; gender: string }>();
        const [snapshot, setSnapshot] = createSignal("");

        const handleValidate = async () => {
          try {
            const vals = await form.validateFields();
            setSnapshot(JSON.stringify(vals, null, 2));
            message.success(t("校验通过", "Validation passed"));
          } catch {
            message.error(t("校验失败，请补全必填项", "Validation failed"));
          }
        };

        return (
          <Flex vertical gap="middle" style={{ "max-width": "480px" }}>
            <Form<{ name: string; gender: string }>
              form={form}
              labelCol={{ span: 6 }}
              wrapperCol={{ span: 18 }}
            >
              <Form.Item name="name" label={t("姓名", "Name")} rules={[{ required: true }]}>
                <Input placeholder={t("请输入姓名", "Enter name")} />
              </Form.Item>
              <Form.Item name="gender" label={t("性别", "Gender")} rules={[{ required: true }]}>
                <Select
                  placeholder={t("请选择性别", "Select gender")}
                  options={[
                    { value: "male", label: t("男", "Male") },
                    { value: "female", label: t("女", "Female") },
                    { value: "other", label: t("其他", "Other") },
                  ]}
                />
              </Form.Item>
              <Form.Item wrapperCol={{ offset: 6, span: 18 }}>
                <Space wrap>
                  <Button type="primary" onClick={handleValidate}>
                    validateFields
                  </Button>
                  <Button
                    onClick={() => form.setFieldsValue({ name: "Alice Chen", gender: "female" })}
                  >
                    setFieldsValue
                  </Button>
                  <Button
                    onClick={() => {
                      form.resetFields();
                      setSnapshot("");
                    }}
                  >
                    resetFields
                  </Button>
                </Space>
              </Form.Item>
            </Form>
            {snapshot() && (
              <pre
                style={{
                  padding: "12px",
                  background: "var(--s-color-fill-alter)",
                  "border-radius": "6px",
                  "font-size": "12px",
                  margin: "0",
                }}
              >
                {snapshot()}
              </pre>
            )}
          </Flex>
        );
      },
    },
    {
      id: "form-propagation",
      title: { zh: "全局禁用、尺寸与形态透传", en: "Disabled, Size & Variant Propagation" },
      description: {
        zh: "Form 的 disabled、size 和 variant 会自动下发给内部所有支持 FormContext 的录入组件。",
        en: "Form automatically propagates disabled, size, and variant down to every child data-entry control.",
      },
      code: `import { createSignal } from "solid-js";
import {
  DatePicker,
  Flex,
  Form,
  Input,
  InputNumber,
  Radio,
  Select,
  Space,
  Switch,
  Typography,
} from "@s-design/sui";

export function FormPropagationDemo() {
  const [disabled, setDisabled] = createSignal(false);
  const [size, setSize] = createSignal<"small" | "middle" | "large">("middle");
  const [variant, setVariant] = createSignal<"outlined" | "filled" | "borderless" | "underlined">("outlined");

  return (
    <Flex vertical gap="middle">
      <Space wrap align="center">
        <Switch checked={disabled()} onChange={setDisabled} />
        <Typography.Text>disabled</Typography.Text>
        <Radio.Group
          optionType="button"
          value={size()}
          onChange={(e) => setSize(e.target.value as "small" | "middle" | "large")}
          options={[
            { label: "Small", value: "small" },
            { label: "Middle", value: "middle" },
            { label: "Large", value: "large" },
          ]}
        />
        <Radio.Group
          optionType="button"
          value={variant()}
          onChange={(e) => setVariant(e.target.value as "outlined" | "filled" | "borderless" | "underlined")}
          options={[
            { label: "Outlined", value: "outlined" },
            { label: "Filled", value: "filled" },
            { label: "Borderless", value: "borderless" },
            { label: "Underlined", value: "underlined" },
          ]}
        />
      </Space>
      <Form
        disabled={disabled()}
        size={size()}
        variant={variant()}
        labelCol={{ span: 6 }}
        wrapperCol={{ span: 16 }}
        style={{ "max-width": "520px" }}
      >
        <Form.Item label="Input" name="text">
          <Input placeholder="Propagated input" />
        </Form.Item>
        <Form.Item label="Select" name="select">
          <Select
            placeholder="Select option"
            options={[
              { value: "alpha", label: "Alpha" },
              { value: "beta", label: "Beta" },
            ]}
          />
        </Form.Item>
        <Form.Item label="Number" name="num">
          <InputNumber style={{ width: "160px" }} defaultValue={10} />
        </Form.Item>
        <Form.Item label="Date" name="date">
          <DatePicker />
        </Form.Item>
        <Form.Item label="Active" name="active" valuePropName="checked">
          <Switch />
        </Form.Item>
      </Form>
    </Flex>
  );
}`,
      render: () => {
        const [disabled, setDisabled] = createSignal(false);
        const [size, setSize] = createSignal<"small" | "middle" | "large">("middle");
        const [variant, setVariant] = createSignal<
          "outlined" | "filled" | "borderless" | "underlined"
        >("outlined");

        return (
          <Flex vertical gap="middle">
            <Space wrap align="center">
              <Switch checked={disabled()} onChange={setDisabled} />
              <Typography.Text>{t("禁用表单", "disabled")}</Typography.Text>
              <Radio.Group
                optionType="button"
                value={size()}
                onChange={(e) => setSize(e.target.value as "small" | "middle" | "large")}
                options={[
                  { label: "Small", value: "small" },
                  { label: "Middle", value: "middle" },
                  { label: "Large", value: "large" },
                ]}
              />
              <Radio.Group
                optionType="button"
                value={variant()}
                onChange={(e) =>
                  setVariant(e.target.value as "outlined" | "filled" | "borderless" | "underlined")
                }
                options={[
                  { label: "Outlined", value: "outlined" },
                  { label: "Filled", value: "filled" },
                  { label: "Borderless", value: "borderless" },
                  { label: "Underlined", value: "underlined" },
                ]}
              />
            </Space>
            <Form
              disabled={disabled()}
              size={size()}
              variant={variant()}
              labelCol={{ span: 6 }}
              wrapperCol={{ span: 16 }}
              style={{ "max-width": "520px" }}
            >
              <Form.Item label={t("输入框", "Input")} name="text">
                <Input placeholder={t("跟随表单尺寸与变体", "Propagated input")} />
              </Form.Item>
              <Form.Item label={t("选择器", "Select")} name="select">
                <Select
                  placeholder={t("请选择", "Select option")}
                  options={[
                    { value: "alpha", label: "Alpha" },
                    { value: "beta", label: "Beta" },
                  ]}
                />
              </Form.Item>
              <Form.Item label={t("数字框", "Number")} name="num">
                <InputNumber style={{ width: "160px" }} defaultValue={10} />
              </Form.Item>
              <Form.Item label={t("日期", "Date")} name="date">
                <DatePicker />
              </Form.Item>
              <Form.Item label={t("开关", "Active")} name="active" valuePropName="checked">
                <Switch />
              </Form.Item>
            </Form>
          </Flex>
        );
      },
    },
    {
      id: "required-mark",
      title: { zh: "必选样式（requiredMark）", en: "Required Mark Modes" },
      description: {
        zh: '支持默认星号（true）、隐藏（false）、可选标注（"optional"）以及自定义渲染函数。',
        en: 'Toggle between default asterisk (true), hidden (false), optional text ("optional"), and a custom render function.',
      },
      code: `import { createSignal } from "solid-js";
import { Flex, Form, Input, Radio, Tag } from "@s-design/sui";

type MarkMode = "default" | "hidden" | "optional" | "custom";

export function RequiredMarkDemo() {
  const [mode, setMode] = createSignal<MarkMode>("optional");

  const resolvedMark = () => {
    if (mode() === "hidden") return false;
    if (mode() === "optional") return "optional" as const;
    if (mode() === "custom") {
      return (label: unknown, { required }: { required: boolean }) => (
        <span style={{ display: "inline-flex", "align-items": "center", gap: "6px" }}>
          <Tag color={required ? "error" : "warning"}>
            {required ? "Required" : "Optional"}
          </Tag>
          {label}
        </span>
      );
    }
    return true;
  };

  return (
    <Flex vertical gap="middle" style={{ "max-width": "480px" }}>
      <Radio.Group
        optionType="button"
        value={mode()}
        onChange={(e) => setMode(e.target.value as MarkMode)}
        options={[
          { label: "Default", value: "default" },
          { label: "Optional", value: "optional" },
          { label: "Hidden", value: "hidden" },
          { label: "Custom", value: "custom" },
        ]}
      />
      <Form layout="vertical" requiredMark={resolvedMark()}>
        <Form.Item label="Project Name" name="project" rules={[{ required: true }]}>
          <Input placeholder="Required field" />
        </Form.Item>
        <Form.Item
          label="Description"
          name="desc"
          tooltip="Shown on the workspace overview"
        >
          <Input placeholder="Optional field" />
        </Form.Item>
      </Form>
    </Flex>
  );
}`,
      render: () => {
        const [mode, setMode] = createSignal<"default" | "hidden" | "optional" | "custom">(
          "optional"
        );

        const resolvedMark = () => {
          if (mode() === "hidden") return false;
          if (mode() === "optional") return "optional" as const;
          if (mode() === "custom") {
            return (label: unknown, { required }: { required: boolean }) => (
              <span style={{ display: "inline-flex", "align-items": "center", gap: "6px" }}>
                <Tag color={required ? "error" : "warning"}>
                  {required ? t("必填", "Required") : t("选填", "Optional")}
                </Tag>
                {label as never}
              </span>
            );
          }
          return true;
        };

        return (
          <Flex vertical gap="middle" style={{ "max-width": "480px" }}>
            <Radio.Group
              optionType="button"
              value={mode()}
              onChange={(e) =>
                setMode(e.target.value as "default" | "hidden" | "optional" | "custom")
              }
              options={[
                { label: t("默认", "Default"), value: "default" },
                { label: t("可选标识", "Optional"), value: "optional" },
                { label: t("隐藏", "Hidden"), value: "hidden" },
                { label: t("自定义", "Custom"), value: "custom" },
              ]}
            />
            <Form layout="vertical" requiredMark={resolvedMark()}>
              <Form.Item
                label={t("项目名称", "Project Name")}
                name="project"
                rules={[{ required: true }]}
              >
                <Input placeholder={t("必填项", "Required field")} />
              </Form.Item>
              <Form.Item
                label={t("描述信息", "Description")}
                name="desc"
                tooltip={t("展示在项目概览页顶部", "Shown on the workspace overview")}
              >
                <Input placeholder={t("选填项", "Optional field")} />
              </Form.Item>
            </Form>
          </Flex>
        );
      },
    },
    {
      id: "useWatch",
      title: { zh: "字段联动监听（useWatch / useFormInstance）", en: "useWatch & useFormInstance" },
      description: {
        zh: "useWatch(namePath, form) 返回细粒度响应式 Accessor，无需手动维护额外 state 即可实时计算汇总；子组件可通过 useFormInstance 获取表单实例。",
        en: "useWatch(namePath, form) returns a fine-grained Accessor for live derived calculations, while child components access the form via useFormInstance.",
      },
      code: `import { Button, Flex, Form, Input, InputNumber, Select, Typography, useForm, useFormInstance, useWatch } from "@s-design/sui";

function PresetEnterpriseButton() {
  const form = useFormInstance();
  return (
    <Button
      size="small"
      onClick={() => form.setFieldsValue({ plan: "enterprise", seats: 25, coupon: "SAVE20" })}
    >
      Preset Enterprise
    </Button>
  );
}

export function UseWatchDemo() {
  const [form] = useForm();
  const plan = useWatch<string>("plan", form);
  const seats = useWatch<number>("seats", form);
  const coupon = useWatch<string>("coupon", form);

  const unitPrice = () => (plan() === "enterprise" ? 49 : plan() === "pro" ? 19 : 0);
  const total = () => {
    const raw = unitPrice() * (Number(seats()) || 0);
    return coupon() === "SAVE20" ? Math.round(raw * 0.8) : raw;
  };

  return (
    <Form
      form={form}
      layout="vertical"
      initialValues={{ plan: "pro", seats: 5, coupon: "" }}
      style={{ "max-width": "440px" }}
    >
      <Form.Item name="plan" label="Plan">
        <Select
          options={[
            { value: "free", label: "Free ($0/seat)" },
            { value: "pro", label: "Pro ($19/seat)" },
            { value: "enterprise", label: "Enterprise ($49/seat)" },
          ]}
        />
      </Form.Item>
      <Form.Item name="seats" label="Seats">
        <InputNumber min={1} max={500} style={{ width: "160px" }} />
      </Form.Item>
      <Form.Item name="coupon" label="Coupon (try SAVE20)">
        <Input placeholder="SAVE20" allowClear />
      </Form.Item>
      <Flex
        justify="space-between"
        align="center"
        wrap
        gap="small"
        style={{
          padding: "12px",
          background: "var(--s-color-fill-alter)",
          "border-radius": "6px",
        }}
      >
        <Typography.Text strong>
          Estimated monthly total: \${total()} ({plan() ?? "free"} x {seats() ?? 0})
        </Typography.Text>
        <PresetEnterpriseButton />
      </Flex>
    </Form>
  );
}`,
      render: () => {
        const [form] = useForm();
        const plan = useWatch<string>("plan", form);
        const seats = useWatch<number>("seats", form);
        const coupon = useWatch<string>("coupon", form);

        const unitPrice = () => (plan() === "enterprise" ? 49 : plan() === "pro" ? 19 : 0);
        const total = () => {
          const raw = unitPrice() * (Number(seats()) || 0);
          return coupon() === "SAVE20" ? Math.round(raw * 0.8) : raw;
        };

        return (
          <Form
            form={form}
            layout="vertical"
            initialValues={{ plan: "pro", seats: 5, coupon: "" }}
            style={{ "max-width": "440px" }}
          >
            <Form.Item name="plan" label={t("套餐版本", "Plan")}>
              <Select
                options={[
                  { value: "free", label: "Free ($0/seat)" },
                  { value: "pro", label: "Pro ($19/seat)" },
                  { value: "enterprise", label: "Enterprise ($49/seat)" },
                ]}
              />
            </Form.Item>
            <Form.Item name="seats" label={t("席位数量", "Seats")}>
              <InputNumber min={1} max={500} style={{ width: "160px" }} />
            </Form.Item>
            <Form.Item
              name="coupon"
              label={t("优惠码（输入 SAVE20 享 8 折）", "Coupon (try SAVE20)")}
            >
              <Input placeholder="SAVE20" allowClear />
            </Form.Item>
            <Flex
              justify="space-between"
              align="center"
              wrap
              gap="small"
              style={{
                padding: "12px",
                background: "var(--s-color-fill-alter)",
                "border-radius": "6px",
              }}
            >
              <Typography.Text strong>
                {t("预计月费", "Estimated monthly total")}: ${total()} ({plan() ?? "free"} x{" "}
                {seats() ?? 0})
              </Typography.Text>
              <FillEnterpriseButton />
            </Flex>
          </Form>
        );
      },
    },
    {
      id: "dynamic-form-item",
      title: { zh: "动态增减字段（Form.List）", en: "Dynamic Fields (Form.List)" },
      description: {
        zh: "通过 Form.List 的 add / remove / move 操作数组字段。注意 SolidJS 2.0 中回调参数 fields 是普通数组 FormListFieldData[]，应直接使用 fields.map((field, idx) => ...) 遍历。",
        en: "Manage repeatable rows with add, remove, and move. In SolidJS 2.0, fields is a plain FormListFieldData[] array (not a signal), so iterate with fields.map((field, idx) => ...).",
      },
      code: `import { createSignal } from "solid-js";
import { Button, Flex, Form, Input, Select, message } from "@s-design/sui";
import { ArrowUpIcon, ChevronDownIcon, PlusIcon } from "@icons";

function MinusCircleIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="1.8"
      stroke-linecap="round"
      stroke-linejoin="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="9" />
      <line x1="8" y1="12" x2="16" y2="12" />
    </svg>
  );
}

export function DynamicListFormDemo() {
  const [output, setOutput] = createSignal("");

  return (
    <Form
      name="team-members"
      initialValues={{
        members: [
          { name: "Alice Chen", role: "frontend" },
          { name: "Bob Wang", role: "backend" },
        ],
      }}
      onFinish={(values) => {
        setOutput(JSON.stringify(values, null, 2));
        message.success("Team saved");
      }}
      style={{ "max-width": "560px" }}
    >
      <Form.List name="members">
        {(fields, { add, remove, move }) => (
          <Flex vertical gap="small">
            {fields.map((field, idx) => (
              <Flex align="center" gap="small">
                <Form.Item
                  name={[field.name, "name"]}
                  rules={[{ required: true, message: "Name required" }]}
                  style={{ flex: "1", "margin-bottom": "0" }}
                >
                  <Input placeholder="Member name" />
                </Form.Item>
                <Form.Item
                  name={[field.name, "role"]}
                  rules={[{ required: true }]}
                  style={{ width: "140px", "margin-bottom": "0" }}
                >
                  <Select
                    options={[
                      { value: "frontend", label: "Frontend" },
                      { value: "backend", label: "Backend" },
                      { value: "design", label: "Design" },
                    ]}
                  />
                </Form.Item>
                <Button
                  size="small"
                  type="text"
                  disabled={idx === 0}
                  icon={<ArrowUpIcon size={14} />}
                  onClick={() => move(idx, idx - 1)}
                  aria-label="Move up"
                />
                <Button
                  size="small"
                  type="text"
                  disabled={idx === fields.length - 1}
                  icon={<ChevronDownIcon size={14} />}
                  onClick={() => move(idx, idx + 1)}
                  aria-label="Move down"
                />
                <button
                  type="button"
                  onClick={() => remove(field.name)}
                  aria-label="Remove row"
                  style={{
                    border: "none",
                    background: "transparent",
                    padding: "0",
                    cursor: "pointer",
                    color: "var(--s-color-text-tertiary)",
                    display: "inline-flex",
                    "align-items": "center",
                    "justify-content": "center",
                    "flex-shrink": "0",
                  }}
                >
                  <MinusCircleIcon />
                </button>
              </Flex>
            ))}
            <Button
              type="dashed"
              block
              icon={<PlusIcon size={14} />}
              onClick={() => add({ name: "", role: "frontend" })}
            >
              Add Member
            </Button>
            <div>
              <Button type="primary" htmlType="submit">
                Submit
              </Button>
            </div>
          </Flex>
        )}
      </Form.List>
      {output() && (
        <pre
          style={{
            "margin-top": "12px",
            padding: "12px",
            background: "var(--s-color-fill-alter)",
            "border-radius": "6px",
            "font-size": "12px",
          }}
        >
          {output()}
        </pre>
      )}
    </Form>
  );
}`,
      render: () => {
        const [output, setOutput] = createSignal("");

        return (
          <Form
            name="team-members"
            initialValues={{
              members: [
                { name: "Alice Chen", role: "frontend" },
                { name: "Bob Wang", role: "backend" },
              ],
            }}
            onFinish={(values) => {
              setOutput(JSON.stringify(values, null, 2));
              message.success(t("团队名单已保存", "Team saved"));
            }}
            style={{ "max-width": "560px" }}
          >
            <Form.List name="members">
              {(fields, { add, remove, move }) => (
                <Flex vertical gap="small">
                  {fields.map((field, idx) => (
                    <Flex align="center" gap="small">
                      <Form.Item
                        name={[field.name, "name"]}
                        rules={[{ required: true, message: t("请输入成员姓名", "Name required") }]}
                        style={{ flex: "1", "margin-bottom": "0" }}
                      >
                        <Input placeholder={t("成员姓名", "Member name")} />
                      </Form.Item>
                      <Form.Item
                        name={[field.name, "role"]}
                        rules={[{ required: true }]}
                        style={{ width: "140px", "margin-bottom": "0" }}
                      >
                        <Select
                          options={[
                            { value: "frontend", label: "Frontend" },
                            { value: "backend", label: "Backend" },
                            { value: "design", label: "Design" },
                          ]}
                        />
                      </Form.Item>
                      <Button
                        size="small"
                        type="text"
                        disabled={idx === 0}
                        icon={<ArrowUpIcon size={14} />}
                        onClick={() => move(idx, idx - 1)}
                        aria-label="Move up"
                      />
                      <Button
                        size="small"
                        type="text"
                        disabled={idx === fields.length - 1}
                        icon={<ChevronDownIcon size={14} />}
                        onClick={() => move(idx, idx + 1)}
                        aria-label="Move down"
                      />
                      <button
                        type="button"
                        onClick={() => remove(field.name)}
                        aria-label="Remove row"
                        style={{
                          border: "none",
                          background: "transparent",
                          padding: "0",
                          cursor: "pointer",
                          color: "var(--s-color-text-tertiary)",
                          display: "inline-flex",
                          "align-items": "center",
                          "justify-content": "center",
                          "flex-shrink": "0",
                        }}
                      >
                        <MinusCircleIcon />
                      </button>
                    </Flex>
                  ))}
                  <Button
                    type="dashed"
                    block
                    icon={<PlusIcon size={14} />}
                    onClick={() => add({ name: "", role: "frontend" })}
                  >
                    {t("添加成员", "Add Member")}
                  </Button>
                  <div>
                    <Button type="primary" htmlType="submit">
                      {t("提交", "Submit")}
                    </Button>
                  </div>
                </Flex>
              )}
            </Form.List>
            {output() && (
              <pre
                style={{
                  padding: "12px",
                  background: "var(--s-color-fill-alter)",
                  "border-radius": "6px",
                  "font-size": "12px",
                  margin: "12px 0 0",
                }}
              >
                {output()}
              </pre>
            )}
          </Form>
        );
      },
    },
    {
      id: "validation-rules",
      title: {
        zh: "校验规则（正则、异步与警告）",
        en: "Validation Rules (Sync, Pattern, Async & Warning)",
      },
      description: {
        zh: "展示必填、正则 pattern、异步 validator（检查保留用户名如 admin）以及 warningOnly 非阻塞提示规则。",
        en: "Combine required, pattern regex, async validator (rejecting reserved usernames like admin), and warningOnly non-blocking warnings.",
      },
      code: `import { Button, Form, Input, message } from "@s-design/sui";

const RESERVED = new Set(["admin", "root", "system"]);

export function ValidationRulesDemo() {
  return (
    <Form
      layout="vertical"
      onFinish={() => message.success("All blocking rules passed")}
      style={{ "max-width": "460px" }}
    >
      <Form.Item
        name="handle"
        label="Username (try admin to test async validator)"
        hasFeedback
        validateFirst
        rules={[
          { required: true, message: "Username is required" },
          {
            pattern: /^[a-z0-9_-]{3,16}$/,
            message: "Use 3-16 lowercase letters, digits, _ or -",
          },
          {
            validator: async (_rule, value) => {
              await new Promise((resolve) => window.setTimeout(resolve, 400));
              if (RESERVED.has(String(value ?? "").toLowerCase())) {
                throw new Error("This handle is reserved");
              }
            },
          },
        ]}
      >
        <Input placeholder="e.g. alice_dev" />
      </Form.Item>
      <Form.Item
        name="website"
        label="Website URL (warningOnly)"
        validateTrigger="onBlur"
        rules={[
          { type: "url", warningOnly: true, message: "Recommended to start with https://" },
        ]}
      >
        <Input placeholder="https://example.com" />
      </Form.Item>
      <Button type="primary" htmlType="submit">
        Verify & Submit
      </Button>
    </Form>
  );
}`,
      render: () => {
        const reserved = new Set(["admin", "root", "system"]);
        return (
          <Form
            layout="vertical"
            onFinish={() => message.success(t("所有阻断校验均已通过", "All blocking rules passed"))}
            style={{ "max-width": "460px" }}
          >
            <Form.Item
              name="handle"
              label={t("用户名（输入 admin 测试异步校验）", "Username (try admin for async check)")}
              hasFeedback
              validateFirst
              rules={[
                { required: true, message: t("请输入用户名", "Username is required") },
                {
                  pattern: /^[a-z0-9_-]{3,16}$/,
                  message: t(
                    "仅允许 3-16 位小写字母、数字、下划线或连字符",
                    "Use 3-16 lowercase letters, digits, _ or -"
                  ),
                },
                {
                  validator: async (_rule, value) => {
                    await new Promise((resolve) => window.setTimeout(resolve, 400));
                    if (reserved.has(String(value ?? "").toLowerCase())) {
                      throw new Error(t("该用户名已被保留", "This handle is reserved"));
                    }
                  },
                },
              ]}
            >
              <Input placeholder="alice_dev" />
            </Form.Item>
            <Form.Item
              name="website"
              label={t("个人主页（warningOnly，失焦校验）", "Website URL (warningOnly, onBlur)")}
              validateTrigger="onBlur"
              rules={[
                {
                  type: "url",
                  warningOnly: true,
                  message: t(
                    "建议填写以 https:// 开头的完整地址",
                    "Recommended to start with https://"
                  ),
                },
              ]}
            >
              <Input placeholder="https://example.com" />
            </Form.Item>
            <Button type="primary" htmlType="submit">
              {t("校验并提交", "Verify & Submit")}
            </Button>
          </Form>
        );
      },
    },
    {
      id: "form-dependencies",
      title: { zh: "字段依赖与嵌套 NamePath", en: "Dependencies & Nested NamePath" },
      description: {
        zh: '通过 dependencies 让确认密码随密码变化重新校验，同时支持数组形式的嵌套路径（如 ["profile", "firstName"]）。',
        en: "Re-validate confirm password via dependencies and collect structured objects using nested array NamePath values.",
      },
      code: `import { createSignal } from "solid-js";
import { Button, Form, Input, Space, message } from "@s-design/sui";

export function DependenciesNestedDemo() {
  const [payload, setPayload] = createSignal("");

  return (
    <Form
      layout="vertical"
      onFinish={(values) => {
        setPayload(JSON.stringify(values, null, 2));
        message.success("Account payload captured");
      }}
      style={{ "max-width": "480px" }}
    >
      <Space wrap align="start">
        <Form.Item
          name={["profile", "firstName"]}
          label="First Name"
          rules={[{ required: true }]}
        >
          <Input placeholder="Alice" style={{ width: "200px" }} />
        </Form.Item>
        <Form.Item
          name={["profile", "lastName"]}
          label="Last Name"
          rules={[{ required: true }]}
        >
          <Input placeholder="Chen" style={{ width: "200px" }} />
        </Form.Item>
      </Space>
      <Form.Item
        name="password"
        label="Password"
        rules={[{ required: true, min: 6 }]}
        hasFeedback
      >
        <Input.Password placeholder="At least 6 characters" />
      </Form.Item>
      <Form.Item
        name="confirm"
        label="Confirm Password"
        dependencies={["password"]}
        hasFeedback
        rules={[
          { required: true, message: "Please confirm your password" },
          (form) => ({
            validator: (_rule, value) => {
              if (!value || form.getFieldValue("password") === value) {
                return Promise.resolve();
              }
              return Promise.reject(new Error("Passwords do not match"));
            },
          }),
        ]}
      >
        <Input.Password placeholder="Repeat password" />
      </Form.Item>
      <Button type="primary" htmlType="submit">
        Create Account
      </Button>
      {payload() && (
        <pre
          style={{
            "margin-top": "12px",
            padding: "12px",
            background: "var(--s-color-fill-alter)",
            "border-radius": "6px",
            "font-size": "12px",
          }}
        >
          {payload()}
        </pre>
      )}
    </Form>
  );
}`,
      render: () => {
        const [payload, setPayload] = createSignal("");
        return (
          <Form
            layout="vertical"
            onFinish={(values) => {
              setPayload(JSON.stringify(values, null, 2));
              message.success(t("已生成嵌套表单数据", "Account payload captured"));
            }}
            style={{ "max-width": "480px" }}
          >
            <Space wrap align="start">
              <Form.Item
                name={["profile", "firstName"]}
                label={t("名", "First Name")}
                rules={[{ required: true }]}
              >
                <Input placeholder="Alice" style={{ width: "200px" }} />
              </Form.Item>
              <Form.Item
                name={["profile", "lastName"]}
                label={t("姓", "Last Name")}
                rules={[{ required: true }]}
              >
                <Input placeholder="Chen" style={{ width: "200px" }} />
              </Form.Item>
            </Space>
            <Form.Item
              name="password"
              label={t("密码", "Password")}
              rules={[{ required: true, min: 6 }]}
              hasFeedback
            >
              <Input.Password placeholder={t("至少 6 位", "At least 6 characters")} />
            </Form.Item>
            <Form.Item
              name="confirm"
              label={t("确认密码", "Confirm Password")}
              dependencies={["password"]}
              hasFeedback
              rules={[
                { required: true, message: t("请再次输入密码", "Please confirm your password") },
                (form) => ({
                  validator: (_rule, value) => {
                    if (!value || form.getFieldValue("password") === value) {
                      return Promise.resolve();
                    }
                    return Promise.reject(
                      new Error(t("两次输入的密码不一致", "Passwords do not match"))
                    );
                  },
                }),
              ]}
            >
              <Input.Password placeholder={t("重复输入密码", "Repeat password")} />
            </Form.Item>
            <Button type="primary" htmlType="submit">
              {t("创建账户", "Create Account")}
            </Button>
            {payload() && (
              <pre
                style={{
                  padding: "12px",
                  background: "var(--s-color-fill-alter)",
                  "border-radius": "6px",
                  "font-size": "12px",
                  margin: "12px 0 0",
                }}
              >
                {payload()}
              </pre>
            )}
          </Form>
        );
      },
    },
    {
      id: "form-context",
      title: { zh: "多表单联动（Form.Provider）", en: "Multi-Form Coordination (Form.Provider)" },
      description: {
        zh: "通过 Form.Provider 包裹多个命名表单，在 onFormFinish 或 onFormChange 中跨表单同步数据。",
        en: "Wrap named forms in Form.Provider to react to submissions and field changes across forms.",
      },
      code: `import { createSignal } from "solid-js";
import { Button, Flex, Form, Input, Typography, message } from "@s-design/sui";

export function FormProviderDemo() {
  const [log, setLog] = createSignal("Submit Form A to sync its value into Form B");

  return (
    <Form.Provider
      onFormFinish={(name, { values, forms }) => {
        if (name === "sourceForm" && forms.targetForm) {
          forms.targetForm.setFieldsValue({ owner: values.username });
          setLog(\`Synced owner="\${String(values.username)}" from sourceForm -> targetForm\`);
          message.success("Synced to Target Form");
        } else if (name === "targetForm") {
          setLog(\`targetForm submitted: \${JSON.stringify(values)}\`);
        }
      }}
    >
      <Flex wrap gap="large">
        <Form name="sourceForm" layout="vertical" style={{ width: "220px" }}>
          <Form.Item name="username" label="Form A: Username" rules={[{ required: true }]}>
            <Input placeholder="Enter username" />
          </Form.Item>
          <Button type="primary" htmlType="submit">
            Sync to Form B
          </Button>
        </Form>
        <Form name="targetForm" layout="vertical" style={{ width: "220px" }}>
          <Form.Item name="owner" label="Form B: Owner" rules={[{ required: true }]}>
            <Input placeholder="Auto-filled from A" />
          </Form.Item>
          <Button htmlType="submit">Submit Form B</Button>
        </Form>
      </Flex>
      <Typography.Text type="secondary" style={{ display: "block", "margin-top": "12px" }}>
        {log()}
      </Typography.Text>
    </Form.Provider>
  );
}`,
      render: () => {
        const [log, setLog] = createSignal(
          t("提交表单 A 后自动同步到表单 B", "Submit Form A to sync its value into Form B")
        );

        return (
          <Form.Provider
            onFormFinish={(name, { values, forms }) => {
              if (name === "sourceForm" && forms.targetForm) {
                forms.targetForm.setFieldsValue({ owner: values.username });
                setLog(
                  t(
                    `已从 sourceForm 同步 owner="${String(values.username)}" 至 targetForm`,
                    `Synced owner="${String(values.username)}" from sourceForm -> targetForm`
                  )
                );
                message.success(t("已同步至表单 B", "Synced to Target Form"));
              } else if (name === "targetForm") {
                setLog(`targetForm submitted: ${JSON.stringify(values)}`);
              }
            }}
          >
            <Flex wrap gap="large">
              <Form name="sourceForm" layout="vertical" style={{ width: "220px" }}>
                <Form.Item
                  name="username"
                  label={t("表单 A：用户名", "Form A: Username")}
                  rules={[{ required: true }]}
                >
                  <Input placeholder={t("输入用户名", "Enter username")} />
                </Form.Item>
                <Button type="primary" htmlType="submit">
                  {t("同步到表单 B", "Sync to Form B")}
                </Button>
              </Form>
              <Form name="targetForm" layout="vertical" style={{ width: "220px" }}>
                <Form.Item
                  name="owner"
                  label={t("表单 B：负责人", "Form B: Owner")}
                  rules={[{ required: true }]}
                >
                  <Input placeholder={t("等待表单 A 同步", "Auto-filled from A")} />
                </Form.Item>
                <Button htmlType="submit">{t("提交表单 B", "Submit Form B")}</Button>
              </Form>
            </Flex>
            <Typography.Text type="secondary" style={{ display: "block", "margin-top": "12px" }}>
              {log()}
            </Typography.Text>
          </Form.Provider>
        );
      },
    },
    {
      id: "validate-static",
      title: { zh: "自定义校验状态与 useStatus", en: "Custom Validation Status & hasFeedback" },
      description: {
        zh: "通过 validateStatus、hasFeedback、help 与 extra 手动接管校验反馈，子组件可通过 Form.Item.useStatus() 读取当前状态。",
        en: "Manually control validateStatus, hasFeedback, help, and extra, and inspect live field state with Form.Item.useStatus().",
      },
      code: `import { DatePicker, Form, Input, InputNumber, Select, Typography } from "@s-design/sui";

function StatusReadout() {
  const info = Form.Item.useStatus();
  return (
    <Typography.Text type="secondary" style={{ "font-size": "12px" }}>
      useStatus(): status="{info().status || "none"}"
    </Typography.Text>
  );
}

export function CustomValidateStatusDemo() {
  return (
    <Form labelCol={{ span: 6 }} wrapperCol={{ span: 16 }} style={{ "max-width": "500px" }}>
      <Form.Item
        label="Validating"
        validateStatus="validating"
        hasFeedback
        help="Checking availability on server"
      >
        <Input defaultValue="pending-slug" />
      </Form.Item>
      <Form.Item
        label="Success"
        validateStatus="success"
        hasFeedback
        extra={<StatusReadout />}
      >
        <Input defaultValue="available-slug" />
      </Form.Item>
      <Form.Item
        label="Warning"
        validateStatus="warning"
        hasFeedback
        help="Short slugs may conflict later"
      >
        <Input defaultValue="api" />
      </Form.Item>
      <Form.Item
        label="Error"
        validateStatus="error"
        hasFeedback
        help="Only alphanumeric characters and hyphens allowed"
      >
        <Input defaultValue="bad slug!" />
      </Form.Item>
      <Form.Item label="Select" validateStatus="success" hasFeedback>
        <Select
          defaultValue="ok"
          options={[
            { value: "ok", label: "Option 1" },
            { value: "other", label: "Option 2" },
          ]}
        />
      </Form.Item>
      <Form.Item label="Date" validateStatus="warning" hasFeedback>
        <DatePicker />
      </Form.Item>
      <Form.Item label="Number" validateStatus="error" hasFeedback>
        <InputNumber style={{ width: "100%" }} defaultValue={42} />
      </Form.Item>
    </Form>
  );
}`,
      render: () => (
        <Form labelCol={{ span: 6 }} wrapperCol={{ span: 16 }} style={{ "max-width": "500px" }}>
          <Form.Item
            label={t("校验中", "Validating")}
            validateStatus="validating"
            hasFeedback
            help={t("正在向服务端检查可用性", "Checking availability on server")}
          >
            <Input defaultValue="pending-slug" />
          </Form.Item>
          <Form.Item
            label={t("成功", "Success")}
            validateStatus="success"
            hasFeedback
            extra={<StatusReadout />}
          >
            <Input defaultValue="available-slug" />
          </Form.Item>
          <Form.Item
            label={t("警告", "Warning")}
            validateStatus="warning"
            hasFeedback
            help={t("过短的标识后续可能冲突", "Short slugs may conflict later")}
          >
            <Input defaultValue="api" />
          </Form.Item>
          <Form.Item
            label={t("错误", "Error")}
            validateStatus="error"
            hasFeedback
            help={t("仅支持字母、数字与连字符", "Only alphanumeric characters and hyphens allowed")}
          >
            <Input defaultValue="bad slug!" />
          </Form.Item>
          <Form.Item label={t("选择器", "Select")} validateStatus="success" hasFeedback>
            <Select
              defaultValue="ok"
              options={[
                { value: "ok", label: "Option 1" },
                { value: "other", label: "Option 2" },
              ]}
            />
          </Form.Item>
          <Form.Item label={t("日期", "Date")} validateStatus="warning" hasFeedback>
            <DatePicker />
          </Form.Item>
          <Form.Item label={t("数字框", "Number")} validateStatus="error" hasFeedback>
            <InputNumber style={{ width: "100%" }} defaultValue={42} />
          </Form.Item>
        </Form>
      ),
    },
    {
      id: "validate-other",
      title: { zh: "全录入控件综合表单", en: "Full Integrated All-Controls Showcase" },
      description: {
        zh: "完整展示 Form 与全部数据录入组件（Input、InputNumber、AutoComplete、Select、Cascader、TreeSelect、DatePicker、TimePicker、ColorPicker、Checkbox、Radio、Switch、Slider、Rate、Mentions、Upload）的自动绑定。",
        en: "End-to-end showcase integrating Form with Input, InputNumber, AutoComplete, Select, Cascader, TreeSelect, DatePicker, TimePicker, ColorPicker, Checkbox, Radio, Switch, Slider, Rate, Mentions, and Upload.",
      },
      code: `import { createSignal } from "solid-js";
import {
  AutoComplete,
  Button,
  Cascader,
  Checkbox,
  ColorPicker,
  DatePicker,
  Form,
  Input,
  InputNumber,
  Mentions,
  Modal,
  Radio,
  Rate,
  Select,
  Slider,
  Space,
  Switch,
  TimePicker,
  TreeSelect,
  Upload,
  message,
  useForm,
} from "@s-design/sui";
import { UploadIcon } from "@icons";

export function IntegratedFormDemo() {
  const [form] = useForm();
  const [submitted, setSubmitted] = createSignal("");

  return (
    <Form
      form={form}
      name="integrated-showcase"
      layout="vertical"
      initialValues={{
        username: "antdv-next",
        age: 26,
        role: "dev",
        skills: ["SolidJS", "TypeScript"],
        priority: "high",
        active: true,
        progress: 65,
        rating: 4.5,
        color: "#1677ff",
      }}
      onFinish={(values) => {
        setSubmitted(JSON.stringify(values, null, 2));
        message.success("Form validated and submitted");
      }}
      onFinishFailed={() => message.error("Please fix validation errors")}
      style={{ "max-width": "600px" }}
    >
      <Form.Item name="username" label="Username" rules={[{ required: true, min: 3 }]}>
        <Input allowClear placeholder="Enter username" />
      </Form.Item>
      <Form.Item name="emailHint" label="Email (AutoComplete)">
        <AutoComplete
          options={[
            { value: "alice@example.com" },
            { value: "bob@example.com" },
          ]}
          placeholder="Select or type email"
        />
      </Form.Item>
      <Space wrap align="start">
        <Form.Item name="age" label="Age" rules={[{ type: "number", min: 1, max: 120 }]}>
          <InputNumber style={{ width: "140px" }} />
        </Form.Item>
        <Form.Item name="role" label="Role" rules={[{ required: true }]}>
          <Select
            style={{ width: "180px" }}
            options={[
              { value: "dev", label: "Developer" },
              { value: "design", label: "Designer" },
              { value: "pm", label: "Product Manager" },
            ]}
          />
        </Form.Item>
      </Space>
      <Space wrap align="start">
        <Form.Item name="region" label="Region">
          <Cascader
            style={{ width: "220px" }}
            options={[
              {
                value: "zj",
                label: "Zhejiang",
                children: [
                  { value: "hz", label: "Hangzhou" },
                  { value: "nb", label: "Ningbo" },
                ],
              },
            ]}
          />
        </Form.Item>
        <Form.Item name="dept" label="Department">
          <TreeSelect
            style={{ width: "220px" }}
            treeDefaultExpandAll
            treeData={[
              {
                key: "eng",
                value: "eng",
                title: "Engineering",
                children: [
                  { key: "fe", value: "fe", title: "Frontend" },
                  { key: "be", value: "be", title: "Backend" },
                ],
              },
            ]}
          />
        </Form.Item>
      </Space>
      <Space wrap align="start">
        <Form.Item name="date" label="Date">
          <DatePicker />
        </Form.Item>
        <Form.Item name="time" label="Time">
          <TimePicker />
        </Form.Item>
        <Form.Item name="color" label="Accent Color">
          <ColorPicker showText />
        </Form.Item>
      </Space>
      <Form.Item name="skills" label="Skills">
        <Checkbox.Group options={["SolidJS", "TypeScript", "Less", "Vitest"]} />
      </Form.Item>
      <Form.Item name="priority" label="Priority">
        <Radio.Group
          optionType="button"
          buttonStyle="solid"
          options={[
            { label: "Low", value: "low" },
            { label: "High", value: "high" },
          ]}
        />
      </Form.Item>
      <Form.Item name="active" label="Enabled" valuePropName="checked">
        <Switch checkedChildren="ON" unCheckedChildren="OFF" />
      </Form.Item>
      <Form.Item name="progress" label="Progress">
        <Slider />
      </Form.Item>
      <Form.Item name="rating" label="Rating">
        <Rate allowHalf />
      </Form.Item>
      <Form.Item name="note" label="Mentions">
        <Mentions
          options={[
            { value: "alice", label: "Alice" },
            { value: "bob", label: "Bob" },
          ]}
          placeholder="Type @ to mention"
        />
      </Form.Item>
      <Form.Item name="attachments" label="Attachments" valuePropName="fileList">
        <Upload beforeUpload={() => false}>
          <Button icon={<UploadIcon size={14} />}>Select File</Button>
        </Upload>
      </Form.Item>
      <Space>
        <Button type="primary" htmlType="submit">
          Submit
        </Button>
        <Button
          onClick={() => {
            form.resetFields();
            setSubmitted("");
          }}
        >
          Reset
        </Button>
      </Space>
      {submitted() && (
        <pre
          style={{
            "margin-top": "12px",
            padding: "12px",
            background: "var(--s-color-fill-alter)",
            "border-radius": "6px",
            "font-size": "12px",
            overflow: "auto",
          }}
        >
          {submitted()}
        </pre>
      )}
    </Form>
  );
}`,
      render: () => {
        const [form] = useForm();
        const [submitted, setSubmitted] = createSignal("");

        return (
          <Form
            form={form}
            name="integrated-showcase"
            layout="vertical"
            initialValues={{
              username: "antdv-next",
              age: 26,
              role: "dev",
              skills: ["SolidJS", "TypeScript"],
              priority: "high",
              active: true,
              progress: 65,
              rating: 4.5,
              color: "#1677ff",
            }}
            onFinish={(values) => {
              setSubmitted(JSON.stringify(values, null, 2));
              message.success(t("表单校验通过并提交", "Form validated and submitted"));
            }}
            onFinishFailed={() =>
              message.error(t("请检查表单错误项", "Please fix validation errors"))
            }
            style={{ "max-width": "600px" }}
          >
            <Form.Item
              name="username"
              label={t("用户名", "Username")}
              rules={[{ required: true, min: 3 }]}
            >
              <Input allowClear placeholder={t("请输入用户名", "Enter username")} />
            </Form.Item>
            <Form.Item name="emailHint" label={t("邮箱（AutoComplete）", "Email (AutoComplete)")}>
              <AutoComplete
                options={[{ value: "alice@example.com" }, { value: "bob@example.com" }]}
                placeholder={t("选择或输入邮箱", "Select or type email")}
              />
            </Form.Item>
            <Space wrap align="start">
              <Form.Item
                name="age"
                label={t("年龄", "Age")}
                rules={[{ type: "number", min: 1, max: 120 }]}
              >
                <InputNumber style={{ width: "140px" }} />
              </Form.Item>
              <Form.Item name="role" label={t("角色", "Role")} rules={[{ required: true }]}>
                <Select
                  style={{ width: "180px" }}
                  options={[
                    { value: "dev", label: "Developer" },
                    { value: "design", label: "Designer" },
                    { value: "pm", label: "Product Manager" },
                  ]}
                />
              </Form.Item>
            </Space>
            <Space wrap align="start">
              <Form.Item name="region" label={t("地区", "Region")}>
                <Cascader
                  style={{ width: "220px" }}
                  options={[
                    {
                      value: "zj",
                      label: "Zhejiang",
                      children: [
                        { value: "hz", label: "Hangzhou" },
                        { value: "nb", label: "Ningbo" },
                      ],
                    },
                  ]}
                />
              </Form.Item>
              <Form.Item name="dept" label={t("部门", "Department")}>
                <TreeSelect
                  style={{ width: "220px" }}
                  treeDefaultExpandAll
                  treeData={[
                    {
                      key: "eng",
                      value: "eng",
                      title: "Engineering",
                      children: [
                        { key: "fe", value: "fe", title: "Frontend" },
                        { key: "be", value: "be", title: "Backend" },
                      ],
                    },
                  ]}
                />
              </Form.Item>
            </Space>
            <Space wrap align="start">
              <Form.Item name="date" label={t("日期", "Date")}>
                <DatePicker />
              </Form.Item>
              <Form.Item name="time" label={t("时间", "Time")}>
                <TimePicker />
              </Form.Item>
              <Form.Item name="color" label={t("主题色", "Accent Color")}>
                <ColorPicker showText />
              </Form.Item>
            </Space>
            <Form.Item name="skills" label={t("技能", "Skills")}>
              <Checkbox.Group options={["SolidJS", "TypeScript", "Less", "Vitest"]} />
            </Form.Item>
            <Form.Item name="priority" label={t("优先级", "Priority")}>
              <Radio.Group
                optionType="button"
                buttonStyle="solid"
                options={[
                  { label: "Low", value: "low" },
                  { label: "High", value: "high" },
                ]}
              />
            </Form.Item>
            <Form.Item name="active" label={t("启用", "Enabled")} valuePropName="checked">
              <Switch checkedChildren="ON" unCheckedChildren="OFF" />
            </Form.Item>
            <Form.Item name="progress" label={t("完成度", "Progress")}>
              <Slider />
            </Form.Item>
            <Form.Item name="rating" label={t("评分", "Rating")}>
              <Rate allowHalf />
            </Form.Item>
            <Form.Item name="note" label={t("提及与备注", "Mentions")}>
              <Mentions
                options={[
                  { value: "alice", label: "Alice" },
                  { value: "bob", label: "Bob" },
                ]}
                placeholder={t("输入 @ 提及成员", "Type @ to mention")}
              />
            </Form.Item>
            <Form.Item
              name="attachments"
              label={t("附件上传", "Attachments")}
              valuePropName="fileList"
            >
              <Upload beforeUpload={() => false}>
                <Button icon={<UploadIcon size={14} />}>{t("选择文件", "Select File")}</Button>
              </Upload>
            </Form.Item>
            <Space>
              <Button type="primary" htmlType="submit">
                {t("提交", "Submit")}
              </Button>
              <Button
                onClick={() => {
                  form.resetFields();
                  setSubmitted("");
                }}
              >
                {t("重置", "Reset")}
              </Button>
            </Space>
            {submitted() && (
              <pre
                style={{
                  padding: "12px",
                  background: "var(--s-color-fill-alter)",
                  "border-radius": "6px",
                  "font-size": "12px",
                  overflow: "auto",
                  margin: "12px 0 0",
                }}
              >
                {submitted()}
              </pre>
            )}
          </Form>
        );
      },
    },
    {
      id: "use-form",
      title: { zh: "useForm 实例创建", en: "useForm Instance" },
      description: {
        zh: "使用 useForm 创建并绑定表单实例。",
        en: "Create and bind a form instance with useForm.",
      },
      code: `import { Button, Form, Input, Space, useForm } from "@s-design/sui";
export default function App() {
  const [form] = useForm();
  return (
    <Form form={form} layout="inline">
      <Form.Item name="note" label="Note"><Input placeholder="Hello" /></Form.Item>
      <Space>
        <Button type="primary" onClick={() => form.setFieldValue("note", "Preset")}>Fill</Button>
        <Button onClick={() => form.resetFields()}>Reset</Button>
      </Space>
    </Form>
  );
}`,
      render: () => {
        const [form] = useForm();
        return (
          <Form form={form} layout="inline">
            <Form.Item name="note" label={t("备注", "Note")}>
              <Input placeholder="Hello" />
            </Form.Item>
            <Space>
              <Button type="primary" onClick={() => form.setFieldValue("note", "Preset")}>
                {t("填充", "Fill")}
              </Button>
              <Button onClick={() => form.resetFields()}>{t("重置", "Reset")}</Button>
            </Space>
          </Form>
        );
      },
    },
    {
      id: "use-form-name",
      title: { zh: "表单名称与字段 ID", en: "Form Name & Field ID" },
      description: {
        zh: "设置 name 后字段 id 自动以 name_ 为前缀。",
        en: "Field IDs are prefixed with form name_.",
      },
      code: `import { Form, Input } from "@s-design/sui";
export default function App() {
  return (
    <Form name="account">
      <Form.Item name="email" label="Email"><Input placeholder="name@example.com" /></Form.Item>
    </Form>
  );
}`,
      render: () => (
        <Form name="account">
          <Form.Item name="email" label={t("邮箱", "Email")}>
            <Input placeholder="name@example.com" />
          </Form.Item>
        </Form>
      ),
    },
    {
      id: "use-form-ref",
      title: { zh: "通过 ref 调用方法", en: "Form Ref Methods" },
      description: {
        zh: "通过 ref 调用 focusField、clearValidate 等表单方法。",
        en: "Invoke focusField and clearValidate via Form ref.",
      },
      code: `import { Button, Form, Input, Space, type FormRef } from "@s-design/sui";
export default function App() {
  let formRef: FormRef | undefined;
  return (
    <Form ref={(r) => (formRef = r)}>
      <Form.Item name="title" label="Title" rules={[{ required: true }]}><Input /></Form.Item>
      <Space>
        <Button onClick={() => formRef?.focusField("title")}>Focus</Button>
        <Button onClick={() => formRef?.clearValidate()}>Clear Validate</Button>
      </Space>
    </Form>
  );
}`,
      render: () => {
        let formRef: { focusField: (n: string) => void; clearValidate: () => void } | undefined;
        return (
          <Form ref={(r) => (formRef = r)}>
            <Form.Item name="title" label={t("标题", "Title")} rules={[{ required: true }]}>
              <Input />
            </Form.Item>
            <Space>
              <Button onClick={() => formRef?.focusField("title")}>{t("聚焦字段", "Focus")}</Button>
              <Button onClick={() => formRef?.clearValidate()}>
                {t("清除校验", "Clear Validate")}
              </Button>
            </Space>
          </Form>
        );
      },
    },
    {
      id: "layout-multiple",
      title: { zh: "混合布局", en: "Mix Layout" },
      description: {
        zh: "通过 Form.Item 的 layout 属性覆盖整体布局。",
        en: "Override Form layout per Form.Item.",
      },
      code: `import { Form, Input } from "@s-design/sui";
export default function App() {
  return (
    <Form layout="horizontal">
      <Form.Item label="Horizontal" name="h"><Input /></Form.Item>
      <Form.Item layout="vertical" label="Vertical Item" name="v"><Input /></Form.Item>
    </Form>
  );
}`,
      render: () => (
        <Form layout="horizontal">
          <Form.Item label={t("水平项", "Horizontal")} name="h">
            <Input />
          </Form.Item>
          <Form.Item layout="vertical" label={t("垂直项", "Vertical Item")} name="v">
            <Input />
          </Form.Item>
        </Form>
      ),
    },
    {
      id: "disabled",
      title: { zh: "表单禁用", en: "Form Disabled" },
      description: {
        zh: "设置 disabled 批量禁用表单内全部输入控件。",
        en: "Disable all nested controls at once.",
      },
      code: `import { createSignal } from "solid-js";
import { Checkbox, Form, Input, Switch } from "@s-design/sui";
export default function App() {
  const [disabled, setDisabled] = createSignal(true);
  return (
    <>
      <Checkbox checked={disabled()} onChange={(e) => setDisabled(e.target.checked)}>Disabled</Checkbox>
      <Form disabled={disabled()} layout="vertical">
        <Form.Item label="Input" name="i"><Input defaultValue="Read-only" /></Form.Item>
        <Form.Item label="Switch" name="s"><Switch defaultChecked /></Form.Item>
      </Form>
    </>
  );
}`,
      render: () => {
        const [disabled, setDisabled] = createSignal(true);
        return (
          <Flex vertical gap="small">
            <Checkbox checked={disabled()} onChange={(e) => setDisabled(e.target.checked)}>
              {t("禁用表单", "Disabled")}
            </Checkbox>
            <Form disabled={disabled()} layout="vertical">
              <Form.Item label={t("输入框", "Input")} name="i">
                <Input defaultValue="Read-only" />
              </Form.Item>
              <Form.Item label={t("开关", "Switch")} name="s">
                <Switch defaultChecked />
              </Form.Item>
            </Form>
          </Flex>
        );
      },
    },
    {
      id: "variant",
      title: { zh: "表单变体", en: "Form Variants" },
      description: {
        zh: "通过 variant 统一设置表单控件样式变体。",
        en: "Apply outlined, filled, borderless, or underlined globally.",
      },
      code: `import { createSignal } from "solid-js";
import { Form, Input, Segmented } from "@s-design/sui";
export default function App() {
  const [variant, setVariant] = createSignal<"outlined" | "filled" | "borderless" | "underlined">("filled");
  return (
    <Form variant={variant()} layout="vertical">
      <Segmented value={variant()} onChange={(v) => setVariant(v as never)} options={["outlined", "filled", "borderless", "underlined"]} />
      <Form.Item label="Name" name="name"><Input placeholder="Input" /></Form.Item>
    </Form>
  );
}`,
      render: () => {
        const [variant, setVariant] = createSignal<
          "outlined" | "filled" | "borderless" | "underlined"
        >("filled");
        return (
          <Flex vertical gap="small">
            <Segmented
              value={variant()}
              onChange={(v) => setVariant(v as never)}
              options={["outlined", "filled", "borderless", "underlined"]}
            />
            <Form variant={variant()} layout="vertical">
              <Form.Item label={t("名称", "Name")} name="name">
                <Input placeholder="Input" />
              </Form.Item>
            </Form>
          </Flex>
        );
      },
    },
    {
      id: "size",
      title: { zh: "表单尺寸", en: "Form Size" },
      description: {
        zh: "设置 size 统一控制表单内各控件尺寸。",
        en: "Control nested field sizes via Form size.",
      },
      code: `import { createSignal } from "solid-js";
import { Form, Input, Radio } from "@s-design/sui";
export default function App() {
  const [size, setSize] = createSignal<"small" | "middle" | "large">("middle");
  return (
    <Form size={size()} layout="vertical">
      <Radio.Group value={size()} onChange={(e) => setSize(e.target.value as never)} optionType="button" options={["small", "middle", "large"]} />
      <Form.Item label="Input" name="i"><Input placeholder="Sized input" /></Form.Item>
    </Form>
  );
}`,
      render: () => {
        const [size, setSize] = createSignal<"small" | "middle" | "large">("middle");
        return (
          <Flex vertical gap="small">
            <Radio.Group
              value={size()}
              onChange={(e) => setSize(e.target.value as never)}
              optionType="button"
              options={["small", "middle", "large"]}
            />
            <Form size={size()} layout="vertical">
              <Form.Item label={t("输入框", "Input")} name="i">
                <Input placeholder="Sized input" />
              </Form.Item>
            </Form>
          </Flex>
        );
      },
    },
    {
      id: "layout-can-wrap",
      title: { zh: "标签超长换行", en: "Label Wrap" },
      description: {
        zh: "启用 labelWrap 允许长标签自动换行。",
        en: "Allow long labels to wrap cleanly.",
      },
      code: `import { Form, Input } from "@s-design/sui";
export default function App() {
  return (
    <Form labelWrap labelCol={{ span: 6 }} wrapperCol={{ span: 18 }}>
      <Form.Item label="Very long label that wraps onto two lines" name="w"><Input /></Form.Item>
    </Form>
  );
}`,
      render: () => (
        <Form labelWrap labelCol={{ span: 6 }} wrapperCol={{ span: 18 }}>
          <Form.Item
            label={t(
              "非常长的需要自动换行显示的标签文案",
              "Very long label that wraps onto two lines"
            )}
            name="w"
          >
            <Input />
          </Form.Item>
        </Form>
      ),
    },
    {
      id: "warning-only",
      title: { zh: "非阻塞校验", en: "No Block Rule" },
      description: {
        zh: "规则配置 warningOnly 后仅警告不阻止提交。",
        en: "Use warningOnly rules for non-blocking warnings.",
      },
      code: `import { Button, Form, Input } from "@s-design/sui";
export default function App() {
  return (
    <Form layout="vertical">
      <Form.Item name="url" label="URL" rules={[{ type: "url", warningOnly: true, message: "Recommend valid URL" }]}>
        <Input placeholder="https://example.com" />
      </Form.Item>
      <Button type="primary" htmlType="submit">Submit</Button>
    </Form>
  );
}`,
      render: () => (
        <Form layout="vertical" onFinish={() => message.success("Submitted with warning allowed")}>
          <Form.Item
            name="url"
            label="URL"
            rules={[
              {
                type: "url",
                warningOnly: true,
                message: t("建议填写合法 URL", "Recommend valid URL"),
              },
            ]}
          >
            <Input placeholder="https://example.com" />
          </Form.Item>
          <Button type="primary" htmlType="submit">
            {t("提交", "Submit")}
          </Button>
        </Form>
      ),
    },
    {
      id: "validate-trigger",
      title: { zh: "校验时机", en: "Validate Trigger" },
      description: {
        zh: "通过 validateTrigger 控制在 onBlur 等时机触发校验。",
        en: "Trigger validation onBlur or custom events.",
      },
      code: `import { Form, Input } from "@s-design/sui";
export default function App() {
  return (
    <Form layout="vertical">
      <Form.Item name="field" label="Blur Trigger" validateTrigger="onBlur" rules={[{ min: 4 }]}>
        <Input placeholder="Min 4 chars (validate on blur)" />
      </Form.Item>
    </Form>
  );
}`,
      render: () => (
        <Form layout="vertical">
          <Form.Item
            name="field"
            label={t("失焦校验", "Blur Trigger")}
            validateTrigger="onBlur"
            rules={[{ min: 4 }]}
          >
            <Input placeholder={t("最少 4 个字符（失焦触发）", "Min 4 chars (validate on blur)")} />
          </Form.Item>
        </Form>
      ),
    },
    {
      id: "validate-only",
      title: { zh: "仅校验", en: "Validate Only" },
      description: {
        zh: "调用 validateFields(undefined, { validateOnly: true }) 不展示错误信息。",
        en: "Validate quietly without showing error UI.",
      },
      code: `import { createSignal } from "solid-js";
import { Button, Form, Input, useForm } from "@s-design/sui";
export default function App() {
  const [form] = useForm();
  const [ok, setOk] = createSignal(false);
  return (
    <Form form={form} onValuesChange={() => form.validateFields(undefined, { validateOnly: true }).then(() => setOk(true)).catch(() => setOk(false))}>
      <Form.Item name="name" label="Name" rules={[{ required: true }]}><Input /></Form.Item>
      <Button type="primary" disabled={!ok()}>Submit</Button>
    </Form>
  );
}`,
      render: () => {
        const [form] = useForm();
        const [ok, setOk] = createSignal(false);
        return (
          <Form
            form={form}
            layout="inline"
            onValuesChange={() =>
              form
                .validateFields(undefined, { validateOnly: true })
                .then(() => setOk(true))
                .catch(() => setOk(false))
            }
          >
            <Form.Item name="name" label={t("姓名", "Name")} rules={[{ required: true }]}>
              <Input />
            </Form.Item>
            <Button type="primary" disabled={!ok()}>
              {t("可提交", "Submit")}
            </Button>
          </Form>
        );
      },
    },
    {
      id: "message-render",
      title: { zh: "自定义错误消息模板", en: "Custom Message Variables" },
      description: {
        zh: "使用 messageVariables 注入自定义校验模板变量。",
        en: "Inject custom template variables via messageVariables.",
      },
      code: `import { Form, Input } from "@s-design/sui";
export default function App() {
  return (
    <Form layout="vertical">
      <Form.Item name="nick" label="Nick" messageVariables={{ label: "Nickname" }} rules={[{ required: true, message: "\${label} is required!" }]}>
        <Input />
      </Form.Item>
    </Form>
  );
}`,
      render: () => (
        <Form layout="vertical">
          <Form.Item
            name="nick"
            label={t("昵称", "Nick")}
            messageVariables={{ label: "Nickname" }}
            rules={[{ required: true, message: "${label} is required!" }]}
          >
            <Input placeholder={t("清空触发自定义模板", "Clear to test message")} />
          </Form.Item>
        </Form>
      ),
    },
    {
      id: "form-zod",
      title: { zh: "自定义校验器整合 Schema", en: "Schema Validator Integration" },
      description: {
        zh: "通过 validator 函数轻松对接 Zod 或自定义 Schema 校验。",
        en: "Integrate Zod or custom schema checks via async validator.",
      },
      code: `import { Form, Input } from "@s-design/sui";
export default function App() {
  return (
    <Form layout="vertical">
      <Form.Item name="code" label="Code" rules={[{ validator: (_r, v) => { if (!/^SUI-\\d+$/.test(String(v ?? ""))) throw new Error("Must match SUI-123"); } }]}>
        <Input placeholder="SUI-100" />
      </Form.Item>
    </Form>
  );
}`,
      render: () => (
        <Form layout="vertical">
          <Form.Item
            name="code"
            label={t("编码", "Code")}
            rules={[
              {
                validator: (_r, v) => {
                  if (!/^SUI-\d+$/.test(String(v ?? ""))) throw new Error("Must match SUI-123");
                },
              },
            ]}
          >
            <Input placeholder="SUI-100" />
          </Form.Item>
        </Form>
      ),
    },
    {
      id: "form-item-path",
      title: { zh: "路径嵌套字段", en: "Path Prefix / Nested Path" },
      description: {
        zh: "使用数组 NamePath 绑定嵌套对象属性。",
        en: "Bind nested object fields with array NamePath.",
      },
      code: `import { Form, Input } from "@s-design/sui";
export default function App() {
  return (
    <Form initialValues={{ user: { first: "Neo", last: "Anderson" } }} layout="inline">
      <Form.Item name={["user", "first"]} label="First"><Input /></Form.Item>
      <Form.Item name={["user", "last"]} label="Last"><Input /></Form.Item>
    </Form>
  );
}`,
      render: () => (
        <Form initialValues={{ user: { first: "Neo", last: "Anderson" } }} layout="inline">
          <Form.Item name={["user", "first"]} label={t("名", "First")}>
            <Input />
          </Form.Item>
          <Form.Item name={["user", "last"]} label={t("姓", "Last")}>
            <Input />
          </Form.Item>
        </Form>
      ),
    },
    {
      id: "dynamic-form-items",
      title: { zh: "动态增减嵌套字段", en: "Dynamic Form nest Items" },
      description: {
        zh: "使用 Form.List 管理对象数组字段。",
        en: "Manage arrays of nested objects with Form.List.",
      },
      code: `import { Button, Form, Input, Space } from "@s-design/sui";
export default function App() {
  return (
    <Form initialValues={{ users: [{ first: "Alice" }] }}>
      <Form.List name="users">
        {(fields, { add, remove }) => (
          <>
            {fields.map((f) => (
              <Space>
                <Form.Item name={[f.name, "first"]}><Input placeholder="First Name" /></Form.Item>
                <Button onClick={() => remove(f.name)}>Remove</Button>
              </Space>
            ))}
            <Button onClick={() => add({})}>Add User</Button>
          </>
        )}
      </Form.List>
    </Form>
  );
}`,
      render: () => (
        <Form initialValues={{ users: [{ first: "Alice" }] }}>
          <Form.List name="users">
            {(fields, { add, remove }) => (
              <Flex vertical gap="small">
                {fields.map((f) => (
                  <Space>
                    <Form.Item name={[f.name, "first"]}>
                      <Input placeholder="First Name" />
                    </Form.Item>
                    <Button onClick={() => remove(f.name)}>{t("删除", "Remove")}</Button>
                  </Space>
                ))}
                <div>
                  <Button onClick={() => add({})}>{t("新增用户", "Add User")}</Button>
                </div>
              </Flex>
            )}
          </Form.List>
        </Form>
      ),
    },
    {
      id: "dynamic-form-items-complex",
      title: { zh: "复杂动态表单", en: "Dynamic Form Complex" },
      description: {
        zh: "Form.List 配合多列字段与校验规则。",
        en: "Form.List with multi-field rows and validation.",
      },
      code: `import { Button, Form, Input, Space } from "@s-design/sui";
export default function App() {
  return (
    <Form initialValues={{ pairs: [{ key: "env", val: "prod" }] }}>
      <Form.List name="pairs">
        {(fields, { add, remove }) => (
          <>
            {fields.map((f) => (
              <Space>
                <Form.Item name={[f.name, "key"]} rules={[{ required: true }]}><Input placeholder="Key" /></Form.Item>
                <Form.Item name={[f.name, "val"]}><Input placeholder="Value" /></Form.Item>
                <Button onClick={() => remove(f.name)}>X</Button>
              </Space>
            ))}
            <Button onClick={() => add({})}>Add</Button>
          </>
        )}
      </Form.List>
    </Form>
  );
}`,
      render: () => (
        <Form initialValues={{ pairs: [{ key: "env", val: "prod" }] }}>
          <Form.List name="pairs">
            {(fields, { add, remove }) => (
              <Flex vertical gap="small">
                {fields.map((f) => (
                  <Space>
                    <Form.Item name={[f.name, "key"]} rules={[{ required: true }]}>
                      <Input placeholder="Key" />
                    </Form.Item>
                    <Form.Item name={[f.name, "val"]}>
                      <Input placeholder="Value" />
                    </Form.Item>
                    <Button onClick={() => remove(f.name)}>X</Button>
                  </Space>
                ))}
                <div>
                  <Button onClick={() => add({})}>{t("添加", "Add")}</Button>
                </div>
              </Flex>
            )}
          </Form.List>
        </Form>
      ),
    },
    {
      id: "nest-messages",
      title: { zh: "嵌套结构与校验信息", en: "Nest Messages" },
      description: {
        zh: "通过 validateMessages 自定义全局校验提示文案。",
        en: "Customize default validation messages via validateMessages.",
      },
      code: `import { Form, Input } from "@s-design/sui";
export default function App() {
  return (
    <Form validateMessages={{ required: "\${label} cannot be blank!" }} layout="vertical">
      <Form.Item name="title" label="Title" rules={[{ required: true }]}><Input /></Form.Item>
    </Form>
  );
}`,
      render: () => (
        <Form validateMessages={{ required: "${label} cannot be blank!" }} layout="vertical">
          <Form.Item name="title" label={t("标题", "Title")} rules={[{ required: true }]}>
            <Input />
          </Form.Item>
        </Form>
      ),
    },
    {
      id: "complex-form-control",
      title: { zh: "复杂一点的控件", en: "Complex Form Control" },
      description: {
        zh: "在 Form.Item 中组合多个紧凑表单项。",
        en: "Compose multiple inputs inside a single form row.",
      },
      code: `import { Form, Input, Select, Space } from "@s-design/sui";
export default function App() {
  return (
    <Form layout="inline">
      <Form.Item label="Address">
        <Space.Compact>
          <Form.Item name="city" noStyle><Select style={{ width: "120px" }} options={[{ value: "hz", label: "Hangzhou" }, { value: "bj", label: "Beijing" }]} /></Form.Item>
          <Form.Item name="street" noStyle><Input placeholder="Street" /></Form.Item>
        </Space.Compact>
      </Form.Item>
    </Form>
  );
}`,
      render: () => (
        <Form layout="inline">
          <Form.Item label={t("地址", "Address")}>
            <Space.Compact>
              <Form.Item name="city" noStyle>
                <Select
                  style={{ width: "120px" }}
                  options={[
                    { value: "hz", label: "Hangzhou" },
                    { value: "bj", label: "Beijing" },
                  ]}
                />
              </Form.Item>
              <Form.Item name="street" noStyle>
                <Input placeholder={t("街道", "Street")} />
              </Form.Item>
            </Space.Compact>
          </Form.Item>
        </Form>
      ),
    },
    {
      id: "customized-form-controls",
      title: { zh: "自定义表单控件", en: "Customized Form Controls" },
      description: {
        zh: "使用 render-prop 接入任意自定义控件。",
        en: "Connect custom controls via Form.Item render prop.",
      },
      code: `import { Form, Input } from "@s-design/sui";
export default function App() {
  return (
    <Form initialValues={{ tag: "custom" }} layout="vertical">
      <Form.Item name="tag" label="Custom">
        {(control) => (
          <Input id={control.id} value={String(control.value ?? "")} onInput={(e) => control.onChange(e.currentTarget.value)} />
        )}
      </Form.Item>
    </Form>
  );
}`,
      render: () => (
        <Form initialValues={{ tag: "custom" }} layout="vertical">
          <Form.Item name="tag" label={t("自定义控件", "Custom")}>
            {(control) => (
              <Input
                id={control.id}
                value={String(control.value ?? "")}
                onInput={(e) => control.onChange(e.currentTarget.value)}
              />
            )}
          </Form.Item>
        </Form>
      ),
    },
    {
      id: "global-state",
      title: { zh: "表单数据存储于上层组件", en: "Store Form Data into Upper Component" },
      description: {
        zh: "通过 onFieldsChange 与上层信号实时同步字段数据。",
        en: "Sync form field metadata with parent state via onFieldsChange.",
      },
      code: `import { createSignal } from "solid-js";
import { Form, Input, Typography } from "@s-design/sui";
export default function App() {
  const [text, setText] = createSignal("");
  return (
    <Form onValuesChange={(_c, all) => setText(JSON.stringify(all))}>
      <Form.Item name="user" label="User"><Input /></Form.Item>
      <Typography.Text type="secondary">{text()}</Typography.Text>
    </Form>
  );
}`,
      render: () => {
        const [text, setText] = createSignal("{}");
        return (
          <Form layout="vertical" onValuesChange={(_c, all) => setText(JSON.stringify(all))}>
            <Form.Item name="user" label={t("用户", "User")}>
              <Input />
            </Form.Item>
            <Typography.Text type="secondary">{text()}</Typography.Text>
          </Form>
        );
      },
    },
    {
      id: "inline-login",
      title: { zh: "内联登录栏", en: "Horizontal Login Form" },
      description: {
        zh: "适用于顶栏或紧凑区域的水平内联登录表单。",
        en: "Compact inline login bar.",
      },
      code: `import { Button, Form, Input } from "@s-design/sui";
export default function App() {
  return (
    <Form layout="inline">
      <Form.Item name="u"><Input placeholder="Username" /></Form.Item>
      <Form.Item name="p"><Input.Password placeholder="Password" /></Form.Item>
      <Button type="primary" htmlType="submit">Log in</Button>
    </Form>
  );
}`,
      render: () => (
        <Form layout="inline" onFinish={(v) => message.success(JSON.stringify(v))}>
          <Form.Item name="u">
            <Input placeholder="Username" />
          </Form.Item>
          <Form.Item name="p">
            <Input.Password placeholder="Password" />
          </Form.Item>
          <Button type="primary" htmlType="submit">
            {t("登录", "Log in")}
          </Button>
        </Form>
      ),
    },
    {
      id: "login",
      title: { zh: "登录框", en: "Login Form" },
      description: {
        zh: "带记住我选项的常规登录表单。",
        en: "Standard login form with remember me checkbox.",
      },
      code: `import { Button, Checkbox, Form, Input } from "@s-design/sui";
export default function App() {
  return (
    <Form layout="vertical" style={{ "max-width": "320px" }}>
      <Form.Item name="username" label="Username" rules={[{ required: true }]}><Input /></Form.Item>
      <Form.Item name="password" label="Password" rules={[{ required: true }]}><Input.Password /></Form.Item>
      <Form.Item name="remember" valuePropName="checked"><Checkbox>Remember me</Checkbox></Form.Item>
      <Button type="primary" htmlType="submit" block>Log in</Button>
    </Form>
  );
}`,
      render: () => (
        <Form layout="vertical" style={{ "max-width": "320px" }}>
          <Form.Item name="username" label={t("用户名", "Username")} rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="password" label={t("密码", "Password")} rules={[{ required: true }]}>
            <Input.Password />
          </Form.Item>
          <Form.Item name="remember" valuePropName="checked">
            <Checkbox>{t("记住我", "Remember me")}</Checkbox>
          </Form.Item>
          <Button type="primary" htmlType="submit" block>
            {t("登录", "Log in")}
          </Button>
        </Form>
      ),
    },
    {
      id: "register",
      title: { zh: "注册新用户", en: "Registration" },
      description: {
        zh: "包含邮箱、密码、确认密码依赖校验的注册表单。",
        en: "Registration form with email and confirm password validation.",
      },
      code: `import { Button, Form, Input } from "@s-design/sui";
export default function App() {
  return (
    <Form layout="vertical" style={{ "max-width": "360px" }}>
      <Form.Item name="email" label="E-mail" rules={[{ required: true, type: "email" }]}><Input /></Form.Item>
      <Form.Item name="password" label="Password" rules={[{ required: true }]}><Input.Password /></Form.Item>
      <Button type="primary" htmlType="submit">Register</Button>
    </Form>
  );
}`,
      render: () => (
        <Form layout="vertical" style={{ "max-width": "360px" }}>
          <Form.Item name="email" label="E-mail" rules={[{ required: true, type: "email" }]}>
            <Input />
          </Form.Item>
          <Form.Item name="password" label={t("密码", "Password")} rules={[{ required: true }]}>
            <Input.Password />
          </Form.Item>
          <Button type="primary" htmlType="submit">
            {t("注册", "Register")}
          </Button>
        </Form>
      ),
    },
    {
      id: "advanced-search",
      title: { zh: "高级搜索", en: "Advanced search" },
      description: {
        zh: "配合展开/收起按钮构建筛选搜索面板。",
        en: "Collapsible filter form panel.",
      },
      code: `import { Button, Form, Input, Space } from "@s-design/sui";
export default function App() {
  return (
    <Form layout="inline">
      <Form.Item name="kw" label="Keyword"><Input placeholder="Search..." /></Form.Item>
      <Space><Button type="primary" htmlType="submit">Search</Button></Space>
    </Form>
  );
}`,
      render: () => (
        <Form layout="inline">
          <Form.Item name="kw" label={t("关键词", "Keyword")}>
            <Input placeholder="Search..." />
          </Form.Item>
          <Space>
            <Button type="primary" htmlType="submit">
              {t("搜索", "Search")}
            </Button>
          </Space>
        </Form>
      ),
    },
    {
      id: "form-in-modal",
      title: { zh: "弹出层中的新建表单", en: "Form in Modal" },
      description: {
        zh: "在 Modal 弹窗中承载表单并在确认时校验提交。",
        en: "Embed a Form inside Modal and validate on confirm.",
      },
      code: `import { createSignal } from "solid-js";
import { Button, Form, Input, Modal, useForm } from "@s-design/sui";
export default function App() {
  const [open, setOpen] = createSignal(false);
  const [form] = useForm();
  return (
    <>
      <Button type="primary" onClick={() => setOpen(true)}>New Collection</Button>
      <Modal open={open()} title="Create" onCancel={() => setOpen(false)} onOk={() => form.validateFields().then(() => setOpen(false))}>
        <Form form={form} layout="vertical"><Form.Item name="title" label="Title" rules={[{ required: true }]}><Input /></Form.Item></Form>
      </Modal>
    </>
  );
}`,
      render: () => {
        const [open, setOpen] = createSignal(false);
        const [form] = useForm();
        return (
          <>
            <Button type="primary" onClick={() => setOpen(true)}>
              {t("新建集合", "New Collection")}
            </Button>
            <Modal
              open={open()}
              title={t("创建", "Create")}
              onCancel={() => setOpen(false)}
              onOk={() =>
                form
                  .validateFields()
                  .then(() => setOpen(false))
                  .catch(() => {})
              }
            >
              <Form form={form} layout="vertical">
                <Form.Item name="title" label={t("标题", "Title")} rules={[{ required: true }]}>
                  <Input />
                </Form.Item>
              </Form>
            </Modal>
          </>
        );
      },
    },
    {
      id: "time-related-controls",
      title: { zh: "时间类控件", en: "Time-related Controls" },
      description: {
        zh: "在 Form 中配合 DatePicker 与 TimePicker 使用。",
        en: "Bind DatePicker and TimePicker inside Form.",
      },
      code: `import { DatePicker, Form, TimePicker } from "@s-design/sui";
export default function App() {
  return (
    <Form layout="inline">
      <Form.Item name="date" label="Date"><DatePicker /></Form.Item>
      <Form.Item name="time" label="Time"><TimePicker /></Form.Item>
    </Form>
  );
}`,
      render: () => (
        <Form layout="inline">
          <Form.Item name="date" label={t("日期", "Date")}>
            <DatePicker />
          </Form.Item>
          <Form.Item name="time" label={t("时间", "Time")}>
            <TimePicker />
          </Form.Item>
        </Form>
      ),
    },
    {
      id: "without-form-create",
      title: { zh: "自行处理表单数据", en: "Handle Form Data Manually" },
      description: {
        zh: "通过 validateStatus 与 help 手动接管字段校验状态。",
        en: "Manage validateStatus and help manually.",
      },
      code: `import { createSignal } from "solid-js";
import { Form, InputNumber } from "@s-design/sui";
export default function App() {
  const [val, setVal] = createSignal(11);
  return (
    <Form layout="vertical">
      <Form.Item label="Prime Number" validateStatus={val() === 11 ? "success" : "error"} help={val() === 11 ? "Correct" : "Must be 11"}>
        <InputNumber value={val()} onChange={(v) => setVal(Number(v ?? 0))} />
      </Form.Item>
    </Form>
  );
}`,
      render: () => {
        const [val, setVal] = createSignal(11);
        return (
          <Form layout="vertical">
            <Form.Item
              label={t("质数", "Prime Number")}
              validateStatus={val() === 11 ? "success" : "error"}
              help={val() === 11 ? "Correct" : "Must be 11"}
            >
              <InputNumber value={val()} onChange={(v) => setVal(Number(v ?? 0))} />
            </Form.Item>
          </Form>
        );
      },
    },
    {
      id: "dynamic-rule",
      title: { zh: "动态校验规则", en: "Dynamic Rules" },
      description: { zh: "根据状态动态切换必填规则。", en: "Toggle validation rules dynamically." },
      code: `import { createSignal } from "solid-js";
import { Checkbox, Form, Input } from "@s-design/sui";
export default function App() {
  const [req, setReq] = createSignal(false);
  return (
    <Form layout="vertical">
      <Checkbox checked={req()} onChange={(e) => setReq(e.target.checked)}>Nickname is required</Checkbox>
      <Form.Item name="nick" label="Nickname" rules={[{ required: req() }]}><Input /></Form.Item>
    </Form>
  );
}`,
      render: () => {
        const [req, setReq] = createSignal(false);
        return (
          <Form layout="vertical">
            <Checkbox checked={req()} onChange={(e) => setReq(e.target.checked)}>
              {t("昵称必填", "Nickname is required")}
            </Checkbox>
            <Form.Item name="nick" label={t("昵称", "Nickname")} rules={[{ required: req() }]}>
              <Input />
            </Form.Item>
          </Form>
        );
      },
    },
    {
      id: "getValueProps-normalize",
      title: { zh: "getValueProps 与 normalize", en: "getValueProps & normalize" },
      description: {
        zh: "使用 normalize 对输入值进行归一化转换。",
        en: "Normalize incoming field values before storing.",
      },
      code: `import { Form, Input } from "@s-design/sui";
export default function App() {
  return (
    <Form layout="vertical">
      <Form.Item name="upper" label="Uppercase" normalize={(v) => String(v ?? "").toUpperCase()}>
        <Input placeholder="Auto uppercase" />
      </Form.Item>
    </Form>
  );
}`,
      render: () => (
        <Form layout="vertical">
          <Form.Item
            name="upper"
            label={t("自动大写", "Uppercase")}
            normalize={(v) => String(v ?? "").toUpperCase()}
          >
            <Input placeholder={t("输入自动转大写", "Auto uppercase")} />
          </Form.Item>
        </Form>
      ),
    },
    {
      id: "validate-scroll-to-field",
      title: { zh: "校验失败自动滚动到错误字段", en: "Scroll to First Error" },
      description: {
        zh: "启用 scrollToFirstError 在提交失败时自动滚动并聚焦首个错误项。",
        en: "Automatically scroll and focus the first invalid field.",
      },
      code: `import { Button, Form, Input } from "@s-design/sui";
export default function App() {
  return (
    <Form scrollToFirstError layout="vertical">
      <Form.Item name="name" label="Name" rules={[{ required: true }]}><Input /></Form.Item>
      <Button type="primary" htmlType="submit">Submit</Button>
    </Form>
  );
}`,
      render: () => (
        <Form scrollToFirstError layout="vertical">
          <Form.Item name="name" label={t("姓名", "Name")} rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Button type="primary" htmlType="submit">
            {t("提交", "Submit")}
          </Button>
        </Form>
      ),
    },
    {
      id: "style-class",
      title: { zh: "自定义语义化样式", en: "Custom Semantic DOM Styling" },
      description: {
        zh: "通过 classes / styles（对象或函数）定制 root、label、content、help、helpItem、extra 语义插槽。",
        en: "Customize root, label, content, help, helpItem, and extra slots via classes / styles.",
      },
      code: `import { Form, Input } from "@s-design/sui";
export default function App() {
  return (
    <Form
      layout="vertical"
      classes={{ root: "custom-form-root", label: "custom-form-label", extra: "custom-form-extra" }}
      styles={({ props }) => ({
        root: { padding: props.layout === "vertical" ? "12px" : "8px", border: "1px dashed #d9d9d9", "border-radius": "8px" },
      })}
    >
      <Form.Item name="title" label="Title" extra="Helper description"><Input /></Form.Item>
    </Form>
  );
}`,
      render: () => (
        <Form
          layout="vertical"
          classes={{
            root: "custom-form-root",
            label: "custom-form-label",
            extra: "custom-form-extra",
          }}
          styles={({ props }) => ({
            root: {
              padding: props.layout === "vertical" ? "12px" : "8px",
              border: "1px dashed #d9d9d9",
              "border-radius": "8px",
            },
          })}
        >
          <Form.Item
            name="title"
            label={t("标题", "Title")}
            extra={t("辅助说明文案", "Helper description")}
          >
            <Input />
          </Form.Item>
        </Form>
      ),
    },
    {
      id: "component-token",
      title: { zh: "组件 Token", en: "Component Token" },
      description: {
        zh: "通过 ConfigProvider 的主题变量覆盖 Form 的标签颜色与项间距。",
        en: "Customize Form label color and item spacing via ConfigProvider theme tokens.",
      },
      code: `import { Button, ConfigProvider, Form, Input } from "@s-design/sui";

export default function FormComponentTokenDemo() {
  return (
    <ConfigProvider
      theme={{
        token: {
          colorText: "#cf1322",
        },
      }}
    >
      <Form labelCol={{ span: 6 }} wrapperCol={{ span: 18 }} style={{ "max-width": "600px" }}>
        <Form.Item label="Username" name="username" rules={[{ required: true }]}>
          <Input />
        </Form.Item>
        <Form.Item label="Password" name="password" rules={[{ required: true }]}>
          <Input.Password />
        </Form.Item>
        <Form.Item wrapperCol={{ offset: 6, span: 18 }}>
          <Button type="primary" htmlType="submit">
            Submit
          </Button>
        </Form.Item>
      </Form>
    </ConfigProvider>
  );
}`,
      render: () => (
        <ConfigProvider theme={{ token: { colorText: "#cf1322" } }}>
          <Form labelCol={{ span: 6 }} wrapperCol={{ span: 18 }} style={{ "max-width": "600px" }}>
            <Form.Item label={t("用户名", "Username")} name="username" rules={[{ required: true }]}>
              <Input />
            </Form.Item>
            <Form.Item label={t("密码", "Password")} name="password" rules={[{ required: true }]}>
              <Input.Password />
            </Form.Item>
            <Form.Item wrapperCol={{ offset: 6, span: 18 }}>
              <Button type="primary" htmlType="submit">
                {t("提交", "Submit")}
              </Button>
            </Form.Item>
          </Form>
        </ConfigProvider>
      ),
    },
    {
      id: "custom-feedback-icons",
      title: { zh: "自定义反馈图标", en: "Custom Feedback Icons" },
      description: {
        zh: "通过 Form 的 feedbackIcons 或 Form.Item 的 hasFeedback={{ icons }} 自定义校验状态反馈图标，设为 false 可隐藏指定状态图标。",
        en: "Customize validation feedback icons via Form feedbackIcons or Form.Item hasFeedback={{ icons }}, or return false to hide a status icon.",
      },
      code: `import { Button, Form, Input, Mentions, Tooltip } from "@s-design/sui";
import { AlertTriangleIcon, CloseCircleFilled } from "@icons";

function renderErrorLines(errors?: unknown[]) {
  return (errors ?? []).map((err) => <div>{String(err)}</div>);
}

const feedbackIcons = ({ errors }: { errors?: unknown[] }) => ({
  error: (
    <Tooltip color="red" title={renderErrorLines(errors)}>
      <CloseCircleFilled size={14} style={{ color: "var(--s-error)" }} />
    </Tooltip>
  ),
});

const customItemIcons = ({ errors }: { errors?: unknown[] }) => ({
  error: (
    <Tooltip color="pink" title={renderErrorLines(errors)}>
      <AlertTriangleIcon size={14} style={{ color: "#eb2f96" }} />
    </Tooltip>
  ),
  success: false as const,
});

export default function FormCustomFeedbackIconsDemo() {
  return (
    <Form
      name="custom-feedback-icons"
      initialValues={{ test1: "", test2: "", test3: "@mention1" }}
      style={{ "max-width": "600px" }}
      feedbackIcons={feedbackIcons}
    >
      <Form.Item
        name="test1"
        label="Test 1"
        rules={[{ required: true, type: "email" }, { min: 10 }]}
        help=""
        hasFeedback
      >
        <Input />
      </Form.Item>
      <Form.Item
        name="test2"
        label="Test 2"
        rules={[{ required: true, type: "email" }, { min: 10 }]}
        help=""
        hasFeedback={{ icons: customItemIcons }}
      >
        <Input />
      </Form.Item>
      <Form.Item name="test3" label="Test 3" hasFeedback validateStatus="success">
        <Mentions
          allowClear
          options={[
            { value: "mention1", label: "mention1" },
            { value: "mention2", label: "mention2" },
          ]}
        />
      </Form.Item>
      <Form.Item>
        <Button htmlType="submit">Submit</Button>
      </Form.Item>
    </Form>
  );
}`,
      render: () => (
        <Form
          name="custom-feedback-icons"
          initialValues={{ test1: "", test2: "", test3: "@mention1" }}
          style={{ "max-width": "600px" }}
          feedbackIcons={formLevelFeedbackIcons}
        >
          <Form.Item
            name="test1"
            label="Test 1"
            rules={[{ required: true, type: "email" }, { min: 10 }]}
            help=""
            hasFeedback
          >
            <Input />
          </Form.Item>
          <Form.Item
            name="test2"
            label="Test 2"
            rules={[{ required: true, type: "email" }, { min: 10 }]}
            help=""
            hasFeedback={{ icons: itemLevelFeedbackIcons }}
          >
            <Input />
          </Form.Item>
          <Form.Item name="test3" label="Test 3" hasFeedback validateStatus="success">
            <Mentions
              allowClear
              options={[
                { value: "mention1", label: "mention1" },
                { value: "mention2", label: "mention2" },
              ]}
            />
          </Form.Item>
          <Form.Item>
            <Button htmlType="submit">{t("提交", "Submit")}</Button>
          </Form.Item>
        </Form>
      ),
    },
    {
      id: "dynamic-form-items-no-style",
      title: { zh: "noStyle 组合动态增减项", en: "Dynamic Items with noStyle" },
      description: {
        zh: "使用 Form.Item 的 noStyle 属性将多个动态字段紧凑组合在同一行内。",
        en: "Combine multiple dynamic fields inline using Form.Item with noStyle.",
      },
      code: `import { createSignal } from "solid-js";
import { Button, Form, Input, Space } from "@s-design/sui";
import { PlusIcon, TrashIcon } from "@icons";

export default function DynamicFormItemsNoStyleDemo() {
  const [items, setItems] = createSignal([0]);
  let nextId = 1;

  const addItem = () => {
    setItems((prev) => [...prev, nextId++]);
  };

  const removeItem = (id: number) => {
    setItems((prev) => prev.filter((item) => item !== id));
  };

  return (
    <Form name="dynamic_form_nest_item_no_style" style={{ "max-width": "600px" }}>
      <Form.Item label="Names">
        <Space vertical style={{ width: "100%" }}>
          {items().map((id, index) => (
            <Space align="baseline" style={{ display: "flex" }}>
              <Form.Item
                noStyle
                name={["items", index, "first"]}
                rules={[{ required: true, message: "Missing first name" }]}
              >
                <Input placeholder="First Name" />
              </Form.Item>
              <Form.Item
                noStyle
                name={["items", index, "last"]}
                rules={[{ required: true, message: "Missing last name" }]}
              >
                <Input placeholder="Last Name" />
              </Form.Item>
              <Button
                type="text"
                aria-label="Remove item"
                icon={<TrashIcon size={14} />}
                onClick={() => removeItem(id)}
              />
            </Space>
          ))}
        </Space>
      </Form.Item>
      <Form.Item>
        <Button type="dashed" block icon={<PlusIcon size={14} />} onClick={addItem}>
          Add field
        </Button>
      </Form.Item>
    </Form>
  );
}`,
      render: () => {
        const [items, setItems] = createSignal([0]);
        let nextId = 1;
        const addItem = () => setItems((prev) => [...prev, nextId++]);
        const removeItem = (id: number) => setItems((prev) => prev.filter((item) => item !== id));
        return (
          <Form name="dynamic_form_nest_item_no_style" style={{ "max-width": "600px" }}>
            <Form.Item label={t("姓名列表", "Names")}>
              <Space vertical style={{ width: "100%" }}>
                {items().map((id, index) => (
                  <Space align="baseline" style={{ display: "flex" }}>
                    <Form.Item
                      noStyle
                      name={["items", index, "first"]}
                      rules={[{ required: true, message: "Missing first name" }]}
                    >
                      <Input placeholder={t("名", "First Name")} />
                    </Form.Item>
                    <Form.Item
                      noStyle
                      name={["items", index, "last"]}
                      rules={[{ required: true, message: "Missing last name" }]}
                    >
                      <Input placeholder={t("姓", "Last Name")} />
                    </Form.Item>
                    <Button
                      type="text"
                      aria-label={t("删除项", "Remove item")}
                      icon={<TrashIcon size={14} />}
                      onClick={() => removeItem(id)}
                    />
                  </Space>
                ))}
              </Space>
            </Form.Item>
            <Form.Item>
              <Button type="dashed" block icon={<PlusIcon size={14} />} onClick={addItem}>
                {t("添加字段", "Add field")}
              </Button>
            </Form.Item>
          </Form>
        );
      },
    },
    {
      id: "ref-item",
      title: { zh: "Ref 控制表单项聚焦", en: "Focus Form.Item via Ref" },
      description: {
        zh: "通过 ref 获取 Form.Item 内输入框实例并在按钮点击时主动聚焦。",
        en: "Hold refs to inputs inside Form.Item and focus them imperatively.",
      },
      code: `import { Button, Form, Input, Space } from "@s-design/sui";

export default function FormRefItemDemo() {
  const list = ["light"];
  let inputRef: HTMLInputElement | undefined;
  const listRefs: Array<HTMLInputElement | undefined> = [];

  return (
    <Form style={{ "max-width": "600px" }}>
      <Form.Item name="test" label="test">
        <Input ref={(el) => (inputRef = el)} placeholder="Main input" />
      </Form.Item>
      {list.map((item, index) => (
        <Form.Item name={["list", index]} label={item}>
          <Input ref={(el) => (listRefs[index] = el)} placeholder="List input" />
        </Form.Item>
      ))}
      <Space>
        <Button htmlType="button" onClick={() => inputRef?.focus()}>
          Focus Form.Item
        </Button>
        <Button htmlType="button" onClick={() => listRefs[0]?.focus()}>
          Focus List Item
        </Button>
      </Space>
    </Form>
  );
}`,
      render: () => {
        const list = ["light"];
        let inputRef: HTMLInputElement | undefined;
        const listRefs: Array<HTMLInputElement | undefined> = [];
        return (
          <Form style={{ "max-width": "600px" }}>
            <Form.Item name="test" label="test">
              <Input
                ref={(el) => {
                  inputRef = el;
                }}
                placeholder={t("主输入框", "Main input")}
              />
            </Form.Item>
            {list.map((item, index) => (
              <Form.Item name={["list", index]} label={item}>
                <Input
                  ref={(el) => {
                    listRefs[index] = el;
                  }}
                  placeholder={t("列表输入框", "List input")}
                />
              </Form.Item>
            ))}
            <Space>
              <Button htmlType="button" onClick={() => inputRef?.focus()}>
                {t("聚焦主项", "Focus Form.Item")}
              </Button>
              <Button htmlType="button" onClick={() => listRefs[0]?.focus()}>
                {t("聚焦列表项", "Focus List Item")}
              </Button>
            </Space>
          </Form>
        );
      },
    },
  ],
  props: [
    {
      name: "form",
      type: "FormInstance<Values>",
      description: { zh: "由 useForm 创建的表单实例。", en: "Form instance created by useForm." },
    },
    {
      name: "name",
      type: "string",
      description: {
        zh: "表单名称，用于字段 id 前缀及 Form.Provider 标识。",
        en: "Form name used for field id prefixing and Form.Provider registration.",
      },
    },
    {
      name: "initialValues",
      type: "Partial<Values>",
      description: {
        zh: "表单初始值（挂载前同步写入 store）。",
        en: "Initial values seeded synchronously before child Form.Items mount.",
      },
    },
    {
      name: "layout",
      type: `"horizontal" | "vertical" | "inline"`,
      default: `"horizontal"`,
      description: { zh: "表单布局方式。", en: "Form layout mode." },
    },
    {
      name: "labelCol",
      type: "FormItemColProps",
      description: {
        zh: "标签布局配置（span / offset / flex）。",
        en: "Label layout configuration (span, offset, flex).",
      },
    },
    {
      name: "wrapperCol",
      type: "FormItemColProps",
      description: {
        zh: "控件列布局配置（span / offset / flex）。",
        en: "Control wrapper layout configuration (span, offset, flex).",
      },
    },
    {
      name: "labelAlign",
      type: `"left" | "right"`,
      default: `"right"`,
      description: { zh: "标签文本对齐方式。", en: "Text alignment of labels." },
    },
    {
      name: "labelWrap",
      type: "boolean",
      default: "false",
      description: { zh: "标签文本是否允许换行。", en: "Allow label text to wrap." },
    },
    {
      name: "colon",
      type: "boolean",
      default: "true (false when vertical)",
      description: { zh: "是否显示 label 后的冒号。", en: "Display colon after label text." },
    },
    {
      name: "requiredMark",
      type: `boolean | "optional" | ((label: JSX.Element, info: { required: boolean }) => JSX.Element)`,
      default: "true",
      description: {
        zh: "必选/可选标识展示模式或自定义渲染。",
        en: "Required/optional indicator style or custom renderer.",
      },
    },
    {
      name: "size",
      type: `"large" | "middle" | "small"`,
      description: {
        zh: "统一设置表单内组件尺寸。",
        en: "Propagated control size for child fields.",
      },
    },
    {
      name: "disabled",
      type: "boolean",
      description: { zh: "统一禁用表单内所有控件。", en: "Disable all child form controls." },
    },
    {
      name: "variant",
      type: `"outlined" | "filled" | "borderless" | "underlined"`,
      description: {
        zh: "统一设置表单内控件形态变体。",
        en: "Propagated visual variant for child fields.",
      },
    },
    {
      name: "validateTrigger",
      type: "string | string[] | false",
      default: `"onChange"`,
      description: { zh: "统一字段校验触发时机。", en: "Default validation trigger event(s)." },
    },
    {
      name: "validateMessages",
      type: "Record<string, string>",
      description: { zh: "自定义校验提示模板。", en: "Custom validation message templates." },
    },
    {
      name: "scrollToFirstError",
      type: "boolean | ScrollIntoViewOptions",
      default: "false",
      description: {
        zh: "提交校验失败时自动滚动并聚焦首个错误字段。",
        en: "Scroll to and focus the first invalid field on submit failure.",
      },
    },
    {
      name: "preserve",
      type: "boolean",
      default: "true",
      description: { zh: "字段卸载时是否保留其数据。", en: "Keep field values when unmounted." },
    },
    {
      name: "autoComplete",
      type: "string",
      description: {
        zh: "原生 form autocomplete 属性。",
        en: "Native form autocomplete attribute.",
      },
    },
    {
      name: "onFinish",
      type: "(values: Values) => void",
      description: {
        zh: "提交且所有阻断校验通过时回调。",
        en: "Called on submit when all blocking validations pass.",
      },
    },
    {
      name: "onFinishFailed",
      type: "(errorInfo: ValidateErrorEntity<Values>) => void",
      description: {
        zh: "提交且存在校验错误时回调。",
        en: "Called on submit when validation fails.",
      },
    },
    {
      name: "onValuesChange",
      type: "(changedValues: Record<string, unknown>, allValues: Values) => void",
      description: { zh: "任一字段值变化时回调。", en: "Called when any field value changes." },
    },
    {
      name: "onFieldsChange",
      type: "(changedFields: FieldData[], allFields: FieldData[]) => void",
      description: {
        zh: "字段元数据（值、错误、触摸状态等）变化时回调。",
        en: "Called when field value or metadata changes.",
      },
    },
    {
      name: "onSubmit",
      type: "(e: SubmitEvent) => void",
      description: {
        zh: "原生 submit 事件回调（内部已阻止默认跳转）。",
        en: "Native submit handler fired before formInstance.submit().",
      },
    },
    {
      name: "class",
      type: "string",
      description: { zh: "根表单类名。", en: "Custom form class name." },
    },
    {
      name: "style",
      type: "JSX.CSSProperties | string",
      description: { zh: "根表单内联样式。", en: "Custom form inline style." },
    },
    {
      name: "classes",
      type: "Partial<Record<FormSlots, string>>",
      description: { zh: "语义化插槽类名。", en: "Semantic slot class names." },
    },
    {
      name: "styles",
      type: "Partial<Record<FormSlots, JSX.CSSProperties>>",
      description: { zh: "语义化插槽样式。", en: "Semantic slot styles." },
    },
  ],
  extraTables: [
    {
      id: "form-item",
      title: { zh: "Form.Item", en: "Form.Item" },
      description: {
        zh: "表单字段容器，提供标签布局、校验规则与 FormItemInputContext 数据绑定。静态方法 Form.Item.useStatus() 可读取当前状态、errors 与 warnings。",
        en: "Field wrapper managing label layout, rules, and context binding. Also exposes static Form.Item.useStatus().",
      },
      props: [
        {
          name: "name",
          type: "NamePath",
          description: {
            zh: "字段路径，支持字符串、数字或嵌套数组。",
            en: "Field path (string, number, or nested array).",
          },
        },
        {
          name: "label",
          type: "JSX.Element",
          description: { zh: "字段标签。", en: "Field label content." },
        },
        {
          name: "labelCol",
          type: "FormItemColProps",
          description: {
            zh: "覆盖表单级 labelCol（{ span?, offset?, flex? }）。",
            en: "Override Form labelCol ({ span?, offset?, flex? }).",
          },
        },
        {
          name: "wrapperCol",
          type: "FormItemColProps",
          description: { zh: "覆盖表单级 wrapperCol。", en: "Override Form wrapperCol." },
        },
        {
          name: "labelAlign",
          type: `"left" | "right"`,
          description: { zh: "标签对齐方式。", en: "Override label alignment." },
        },
        {
          name: "colon",
          type: "boolean",
          description: { zh: "是否显示冒号。", en: "Override colon display." },
        },
        {
          name: "required",
          type: "boolean",
          description: {
            zh: "手动标记必填样式（未传时从 rules 推断）。",
            en: "Force required mark (inferred from rules when omitted).",
          },
        },
        {
          name: "tooltip",
          type: "JSX.Element",
          description: { zh: "标签旁的提示气泡内容。", en: "Tooltip displayed next to the label." },
        },
        {
          name: "extra",
          type: "JSX.Element",
          description: {
            zh: "控件下方的额外说明信息。",
            en: "Extra helper content rendered below errors.",
          },
        },
        {
          name: "help",
          type: "JSX.Element",
          description: {
            zh: "覆盖自动生成的错误/警告提示。",
            en: "Custom help text overriding rule messages.",
          },
        },
        {
          name: "rules",
          type: "Rule[]",
          description: { zh: "校验规则数组。", en: "Validation rules array." },
        },
        {
          name: "initialValue",
          type: "unknown",
          description: {
            zh: "字段级默认值（优先级低于已有 store 值，resetFields 时会恢复）。",
            en: "Field-level initial value applied on register and reset.",
          },
        },
        {
          name: "valuePropName",
          type: "string",
          default: `"value"`,
          description: {
            zh: '子节点值属性名（如 Switch/Checkbox 使用 "checked"，Upload 使用 "fileList"）。',
            en: 'Bound value prop name (e.g. "checked" or "fileList").',
          },
        },
        {
          name: "trigger",
          type: "string",
          description: {
            zh: "声明字段收集事件名（注：内置控件通过 FormItemInputContext.onFieldChange 自动上报）。",
            en: "Declared collection trigger (built-in controls emit via context).",
          },
        },
        {
          name: "validateTrigger",
          type: "string | string[] | false",
          description: {
            zh: "覆盖表单级校验触发时机。",
            en: "Override validation trigger event(s).",
          },
        },
        {
          name: "validateFirst",
          type: `boolean | "parallel"`,
          default: "false",
          description: {
            zh: '某规则失败后停止后续规则，"parallel" 为并行校验后取首个错误。',
            en: 'Stop on first rule error; "parallel" runs rules concurrently.',
          },
        },
        {
          name: "validateStatus",
          type: `"" | "success" | "warning" | "error" | "validating"`,
          description: { zh: "手动指定校验状态。", en: "Explicitly override validation status." },
        },
        {
          name: "hasFeedback",
          type: "boolean",
          default: "false",
          description: {
            zh: "是否显示校验状态图标（由 Input 等控件读取渲染）。",
            en: "Show status feedback icon in supporting controls.",
          },
        },
        {
          name: "normalize",
          type: "(value: unknown, prevValue: unknown) => unknown",
          description: {
            zh: "写入表单 store 前的值标准化函数。",
            en: "Transform value before committing to store.",
          },
        },
        {
          name: "dependencies",
          type: "NamePath[]",
          description: {
            zh: "依赖的其他字段路径；依赖变更时若本字段已 touched 会重新校验。",
            en: "Dependent field paths triggering re-validation when touched.",
          },
        },
        {
          name: "shouldUpdate",
          type: "boolean | ((prevValues, nextValues) => boolean)",
          description: { zh: "声明更新策略类型。", en: "Declared update predicate prop." },
        },
        {
          name: "noStyle",
          type: "boolean",
          default: "false",
          description: {
            zh: "不渲染外层布局与错误区域，仅绑定上下文。",
            en: "Render children directly without row/label layout.",
          },
        },
        {
          name: "hidden",
          type: "boolean",
          default: "false",
          description: {
            zh: "隐藏字段但仍保留数据与校验。",
            en: "Hide visually while keeping value and validation.",
          },
        },
        {
          name: "preserve",
          type: "boolean",
          description: { zh: "覆盖表单级 preserve 设置。", en: "Override Form preserve flag." },
        },
        {
          name: "htmlFor",
          type: "string",
          description: {
            zh: "自定义 label 的 for 属性。",
            en: "Custom htmlFor attribute on label.",
          },
        },
        {
          name: "children",
          type: "JSX.Element | ((control) => JSX.Element)",
          description: {
            zh: "表单控件节点或接收 { id, value, onChange, onBlur, status } 的渲染函数。",
            en: "Control element or render prop receiving { id, value, onChange, onBlur, status }.",
          },
        },
        {
          name: "classes",
          type: `Partial<Record<"root" | "label" | "content", string>>`,
          description: {
            zh: "语义化插槽类名（未继承 Form 级语义配置）。",
            en: "Semantic slot class name overrides for root, label, and content.",
          },
        },
        {
          name: "styles",
          type: `Partial<Record<"root" | "label" | "content", JSX.CSSProperties>>`,
          description: {
            zh: "语义化插槽样式（未继承 Form 级语义配置）。",
            en: "Semantic slot style overrides for root, label, and content.",
          },
        },
      ],
    },
    {
      id: "form-list",
      title: { zh: "Form.List", en: "Form.List" },
      description: {
        zh: "管理动态数组字段。children 参数为 (fields: FormListFieldData[], operation: FormListOperation, meta: { errors: string[]; warnings: string[] })。注意 fields 是普通数组，请使用 fields.map(...)。",
        en: "Dynamic array field helper. Passes plain array fields: FormListFieldData[] (not a signal) and operation: { add, remove, move }.",
      },
      props: [
        {
          name: "name",
          type: "NamePath",
          description: { zh: "数组字段路径。", en: "Array field NamePath." },
        },
        {
          name: "initialValue",
          type: "unknown[]",
          description: {
            zh: "数组初始项（在子项挂载前静默写入）。",
            en: "Initial array items seeded before mount.",
          },
        },
        {
          name: "rules",
          type: "Rule[]",
          description: {
            zh: "声明的列表级规则属性（注：当前实现中 meta.errors / meta.warnings 固定返回空数组）。",
            en: "Declared rules prop (note: current implementation passes empty meta arrays).",
          },
        },
        {
          name: "children",
          type: "(fields: FormListFieldData[], operation: FormListOperation, meta: { errors: string[]; warnings: string[] }) => JSX.Element",
          description: {
            zh: "渲染函数；operation 提供 add(defaultValue?, insertIndex?)、remove(index | index[])、move(from, to)。",
            en: "Render function receiving plain array fields, operation helpers, and meta.",
          },
        },
      ],
    },
    {
      id: "form-provider",
      title: { zh: "Form.Provider", en: "Form.Provider" },
      description: {
        zh: "提供跨命名表单的监听与协同能力，所有带 name 属性的子 Form 会自动注册到 forms 映射。",
        en: "Coordinates multiple named Forms, registering each into the forms dictionary.",
      },
      props: [
        {
          name: "validateMessages",
          type: "Record<string, string>",
          description: {
            zh: "声明的全局校验文案模板（注：当前实现暂未向子 Form 透传该属性，请在各 Form 上单独配置）。",
            en: "Declared message templates prop (not yet forwarded by provider context; pass on Form directly).",
          },
        },
        {
          name: "onFormChange",
          type: "(name: string, info: { changedFields: FieldData[]; forms: Record<string, FormInstance> }) => void",
          description: {
            zh: "任意子表单字段变更时触发。",
            en: "Fired when any registered child form field changes.",
          },
        },
        {
          name: "onFormFinish",
          type: "(name: string, info: { values: Record<string, unknown>; forms: Record<string, FormInstance> }) => void",
          description: {
            zh: "任意子表单提交成功时触发。",
            en: "Fired when any registered child form submits successfully.",
          },
        },
      ],
    },
    {
      id: "form-instance",
      title: { zh: "FormInstance", en: "FormInstance" },
      description: {
        zh: "useForm() 返回的表单实例方法列表。",
        en: "Methods available on the FormInstance returned by useForm().",
      },
      props: [
        {
          name: "getFieldValue",
          type: "(name: NamePath) => unknown",
          description: { zh: "获取指定字段值。", en: "Get a single field value." },
        },
        {
          name: "getFieldsValue",
          type: "(nameList?: NamePath[] | true) => Values",
          description: {
            zh: "获取全部或指定字段值；传 true 返回完整 store 克隆。",
            en: "Get selected or all field values; pass true for full store clone.",
          },
        },
        {
          name: "setFieldValue",
          type: "(name: NamePath, value: unknown) => void",
          description: { zh: "设置单个字段值。", en: "Set a single field value." },
        },
        {
          name: "setFieldsValue",
          type: "(values: Partial<Values>) => void",
          description: {
            zh: "深度合并更新多个字段值。",
            en: "Deep-merge partial values into the store.",
          },
        },
        {
          name: "setFields",
          type: "(fields: FieldData[]) => void",
          description: {
            zh: "批量设置字段值及 errors/warnings/touched 等元数据。",
            en: "Set values and metadata for multiple fields.",
          },
        },
        {
          name: "resetFields",
          type: "(fields?: NamePath[]) => void",
          description: {
            zh: "重置全部或指定字段至初始值并清空校验状态。",
            en: "Reset all or listed fields to initial values and clear meta.",
          },
        },
        {
          name: "validateFields",
          type: "(nameList?: NamePath[], options?: { validateOnly?: boolean; recursive?: boolean }) => Promise<Values>",
          description: {
            zh: "触发校验并返回 Promise；validateOnly=true 仅返回结果不更新 UI 状态。",
            en: "Validate fields asynchronously; validateOnly skips UI meta updates.",
          },
        },
        {
          name: "submit",
          type: "() => void",
          description: {
            zh: "触发校验并执行 onFinish / onFinishFailed。",
            en: "Run validation and trigger onFinish or onFinishFailed.",
          },
        },
        {
          name: "getFieldError",
          type: "(name: NamePath) => string[]",
          description: { zh: "获取字段错误列表。", en: "Get error messages for a field." },
        },
        {
          name: "getFieldWarning",
          type: "(name: NamePath) => string[]",
          description: { zh: "获取字段警告列表。", en: "Get warning messages for a field." },
        },
        {
          name: "getFieldsError",
          type: "(nameList?: NamePath[]) => FieldError[]",
          description: {
            zh: "获取多个字段错误/警告集合。",
            en: "Get errors and warnings for listed or all fields.",
          },
        },
        {
          name: "isFieldTouched",
          type: "(name: NamePath) => boolean",
          description: {
            zh: "判断字段是否已被用户修改。",
            en: "Check whether a field has been touched.",
          },
        },
        {
          name: "isFieldsTouched",
          type: "(nameList?: NamePath[] | boolean, allTouched?: boolean) => boolean",
          description: {
            zh: "判断部分或全部字段是否被修改。",
            en: "Check if some or all fields are touched.",
          },
        },
        {
          name: "isFieldValidating",
          type: "(name: NamePath) => boolean",
          description: {
            zh: "判断字段是否正在异步校验中。",
            en: "Check whether a field is currently validating.",
          },
        },
        {
          name: "scrollToField",
          type: "(name: NamePath, options?: ScrollIntoViewOptions) => void",
          description: {
            zh: "滚动至对应字段并尝试聚焦内部可输入元素。",
            en: "Scroll field into view and focus its first focusable control.",
          },
        },
      ],
    },
    {
      id: "form-rule",
      title: { zh: "Rule / RuleObject", en: "Rule / RuleObject" },
      description: {
        zh: "Form.Item 的 rules 元素支持 RuleObject 或 (form: FormInstance) => RuleObject 函数。",
        en: "Each rule may be a RuleObject or a factory (form: FormInstance) => RuleObject.",
      },
      props: [
        {
          name: "required",
          type: "boolean",
          description: {
            zh: '是否必填（type="boolean" 时要求值为 true）。',
            en: 'Required check (expects true when type is "boolean").',
          },
        },
        {
          name: "type",
          type: `"string" | "number" | "boolean" | "array" | "object" | "email" | "url" | "integer" | "float" | "date"`,
          description: { zh: "内置类型校验。", en: "Built-in value type check." },
        },
        {
          name: "min",
          type: "number",
          description: {
            zh: "字符串/数组最小长度或数值最小值。",
            en: "Min length for string/array or min numeric value.",
          },
        },
        {
          name: "max",
          type: "number",
          description: {
            zh: "字符串/数组最大长度或数值最大值。",
            en: "Max length for string/array or max numeric value.",
          },
        },
        {
          name: "len",
          type: "number",
          description: { zh: "精确长度或数值。", en: "Exact length or numeric value." },
        },
        {
          name: "pattern",
          type: "RegExp",
          description: {
            zh: "正则表达式匹配（校验前会重置 lastIndex）。",
            en: "Regular expression test (resets lastIndex safely).",
          },
        },
        {
          name: "enum",
          type: "unknown[]",
          description: {
            zh: "值必须包含在枚举数组中。",
            en: "Value must match one of the enumerated items.",
          },
        },
        {
          name: "whitespace",
          type: "boolean",
          description: { zh: "拒绝纯空白字符串。", en: "Reject whitespace-only strings." },
        },
        {
          name: "message",
          type: "string | JSX.Element",
          description: { zh: "失败提示文案。", en: "Custom failure message." },
        },
        {
          name: "warningOnly",
          type: "boolean",
          default: "false",
          description: {
            zh: "仅产生警告，不阻断提交。",
            en: "Emit warning without blocking form submission.",
          },
        },
        {
          name: "validateTrigger",
          type: "string | string[]",
          description: {
            zh: "单条规则的触发时机过滤。",
            en: "Filter triggers for this individual rule.",
          },
        },
        {
          name: "transform",
          type: "(value: unknown) => unknown",
          description: { zh: "校验前预处理值。", en: "Transform value before running rule check." },
        },
        {
          name: "validator",
          type: "(rule: RuleObject, value: unknown) => Promise<void> | void",
          description: {
            zh: "自定义同步或异步校验函数，抛错或 reject 即为失败。",
            en: "Custom sync/async validator; throw or reject to fail.",
          },
        },
      ],
    },
    {
      id: "form-hooks",
      title: {
        zh: "Hooks（useForm / useWatch / useFormInstance）",
        en: "Hooks (useForm / useWatch / useFormInstance)",
      },
      description: {
        zh: "从 sui 导出，也可通过 Form.useForm / Form.useWatch / Form.useFormInstance 访问。",
        en: "Exported top-level from sui and also attached on Form.",
      },
      props: [
        {
          name: "useForm<Values>(existing?)",
          type: "(existing?: FormInstance<Values>) => readonly [FormInstance<Values>]",
          description: {
            zh: "创建或复用表单实例元组 [form]。",
            en: "Create or reuse a [form] instance tuple.",
          },
        },
        {
          name: "useWatch<T>(namePath, formArg?)",
          type: "(namePath: NamePath | undefined, formArg?: FormInstance) => Accessor<T>",
          description: {
            zh: "订阅指定字段变化并返回响应式 Accessor<T>；可传外部 form 实例或在 Form 内部省略。",
            en: "Subscribe to a field path and return a reactive Accessor<T>.",
          },
        },
        {
          name: "useFormInstance<Values>()",
          type: "() => FormInstance<Values>",
          description: {
            zh: "在 Form 后代组件中获取当前 FormInstance（未在 Form 内调用会抛错）。",
            en: "Retrieve the enclosing FormInstance (throws outside Form).",
          },
        },
        {
          name: "Form.Item.useStatus()",
          type: "() => Accessor<{ status: ValidateStatus; errors: string[]; warnings: string[] }>",
          description: {
            zh: "在 Form.Item 内部读取当前校验状态与错误/警告列表。",
            en: "Read validation status, errors, and warnings inside a Form.Item.",
          },
        },
      ],
    },
  ],
  semanticSlots: [
    { slot: "root", description: { zh: "最外层 <form> 表单元素。", en: "Root <form> element." } },
    { slot: "label", description: { zh: "Form.Item 标签容器。", en: "Form.Item label wrapper." } },
    {
      slot: "content",
      description: {
        zh: "Form.Item 控件与错误提示容器。",
        en: "Form.Item control and explain wrapper.",
      },
    },
    {
      slot: "extra",
      description: {
        zh: "Form.Item 额外的提示信息区域。",
        en: "Extra prompt text container below the control.",
      },
    },
    {
      slot: "help",
      description: {
        zh: "Form.Item 校验错误或帮助信息外层容器。",
        en: "Validation message and help list container.",
      },
    },
    {
      slot: "helpItem",
      description: {
        zh: "Form.Item 单条校验错误或帮助信息项。",
        en: "Individual validation error or help message item.",
      },
    },
  ],
  designTokens: [
    {
      name: "--s-color-text",
      type: "color",
      default: "rgba(0, 0, 0, 0.88)",
      description: { zh: "表单标签与文本色。", en: "Form label and text color." },
    },
    {
      name: "--s-color-text-tertiary",
      type: "color",
      default: "rgba(0, 0, 0, 0.45)",
      description: {
        zh: "可选标记、tooltip 图标与 extra 文本色。",
        en: "Optional mark, tooltip icon, and extra text color.",
      },
    },
    {
      name: "--s-error",
      type: "color",
      default: "#ff4d4f",
      description: { zh: "必填星号色。", en: "Required asterisk color." },
    },
    {
      name: "--s-error-fg",
      type: "color",
      default: "#ff4d4f",
      description: { zh: "错误校验提示文本色。", en: "Error explain message color." },
    },
    {
      name: "--s-warning-fg",
      type: "color",
      default: "#faad14",
      description: { zh: "警告校验提示文本色。", en: "Warning explain message color." },
    },
    {
      name: "--s-success-fg",
      type: "color",
      default: "#52c41a",
      description: { zh: "成功校验提示文本色。", en: "Success explain message color." },
    },
    {
      name: "--s-primary",
      type: "color",
      default: "#1677ff",
      description: { zh: "validating 提示文本色。", en: "Validating explain message color." },
    },
    {
      name: "--s-control-height",
      type: "length",
      default: "32px",
      description: {
        zh: "默认标签与控件行最小高度。",
        en: "Default label and control row min-height.",
      },
    },
    {
      name: "--s-control-height-sm",
      type: "length",
      default: "24px",
      description: { zh: "small 表单最小高度。", en: "Small form min-height." },
    },
    {
      name: "--s-control-height-lg",
      type: "length",
      default: "40px",
      description: { zh: "large 表单最小高度。", en: "Large form min-height." },
    },
    {
      name: "--s-font-size",
      type: "length",
      default: "14px",
      description: { zh: "标签与提示字体大小。", en: "Label and explain font size." },
    },
    {
      name: "--s-line-height",
      type: "number",
      default: "1.5714285714",
      description: { zh: "行高比例。", en: "Line height ratio." },
    },
  ],
  faq: [
    {
      question: {
        zh: "Form.List 中 fields 是信号函数还是普通数组？",
        en: "Is Form.List's fields a signal or a plain array?",
      },
      answer: {
        zh: "在 SolidJS 2.0 实现中，Form.List 回调参数 fields 是普通数组 FormListFieldData[]，请直接使用 fields.map((field, idx) => ...) 渲染，切勿调用 fields()。",
        en: "fields is passed as a plain FormListFieldData[] array, not a signal accessor. Always iterate with fields.map((field, idx) => ...) instead of calling fields().",
      },
    },
    {
      question: {
        zh: "Switch / Checkbox / Upload 绑定 Form.Item 需要注意什么？",
        en: "What should I configure for Switch, Checkbox, and Upload inside Form.Item?",
      },
      answer: {
        zh: '为保持语义与 Ant Design 一致，Switch 与 Checkbox 推荐显式传入 valuePropName="checked"，Upload 推荐传入 valuePropName="fileList"。',
        en: 'Pass valuePropName="checked" for Switch/Checkbox and valuePropName="fileList" for Upload.',
      },
    },
    {
      question: {
        zh: "为什么 useWatch 返回的是函数而非直接值？",
        en: "Why does useWatch return an accessor function?",
      },
      answer: {
        zh: "SolidJS 2.0 采用细粒度响应式系统，useWatch 返回 Accessor<T>，在 JSX 或 createMemo 中调用如 plan() 才能在字段变化时局部更新。",
        en: "SolidJS 2.0 tracks reactivity through accessor calls. Read the returned value as plan() inside JSX or memos for fine-grained updates.",
      },
    },
    {
      question: {
        zh: "Form.List 支持列表级校验 rules 吗？",
        en: "Are Form.List rules currently validated?",
      },
      answer: {
        zh: "FormListProps 中虽声明了 rules 字段，但当前 FormList.tsx 暂未向表单注册列表级校验，传给 children 的 meta.errors 和 meta.warnings 为空数组。",
        en: "Although FormListProps declares rules?: Rule[], FormList.tsx does not currently register list-level validation and passes empty meta arrays.",
      },
    },
  ],
};
