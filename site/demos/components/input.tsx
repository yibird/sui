import { createSignal } from "solid-js";
import { Button, Flex, Input, Select, Space, Tooltip, Typography, message } from "@s-design/sui";
import {
  EyeIcon,
  EyeOffIcon,
  GlobeIcon,
  InfoCircleIcon,
  LinkIcon,
  SearchIcon,
  TrashIcon,
  UserIcon,
} from "@icons";
import { t } from "../../state";
import type { ComponentDoc } from "../types";

export const inputDoc: ComponentDoc = {
  name: "Input",
  slug: "input",
  category: "data-entry",
  importName: "Input",
  subComponents: ["Input.TextArea", "Input.Password", "Input.Search", "Input.OTP", "Input.Group"],
  title: { zh: "输入框", en: "Input" },
  description: {
    zh: "通过鼠标或键盘输入文本内容，提供最基础的表单录入能力，并附带 TextArea、Password、Search、OTP 等常用复合变体。",
    en: "A basic widget for getting user text input, complete with TextArea, Password, Search, and OTP variants.",
  },
  whenToUse: {
    zh: [
      "需要用户输入单行或多行文本、密码、搜索关键词或一次性验证码时。",
      "需要在输入框前后嵌入图标、提示、单位、协议前缀或组合按钮时。",
      "需要字数统计、最大长度限制、一键清空以及表单校验状态反馈时。",
    ],
    en: [
      "When collecting single-line text, multiline text, passwords, search terms, or one-time passcodes.",
      "When embedding prefix/suffix icons, tooltips, units, or external compact addons around an input.",
      "When enforcing maxLength/showCount, clear buttons, and Form.Item validation feedback.",
    ],
  },
  demos: [
    {
      id: "basic",
      title: { zh: "基本使用", en: "Basic Usage" },
      description: {
        zh: "最基础的单行文本框，支持受控与非受控模式。",
        en: "Simple single-line text input supporting both controlled and uncontrolled usage.",
      },
      code: `import { createSignal } from "solid-js";
import { Flex, Input, Typography } from "@s-design/sui";

export function BasicInputDemo() {
  const [value, setValue] = createSignal("");

  return (
    <Flex vertical gap="small" style={{ "max-width": "320px" }}>
      <Input
        value={value()}
        placeholder="Enter your username"
        onInput={(e) => setValue(e.currentTarget.value)}
      />
      <Typography.Text type="secondary">
        Current value: {value() || "(empty)"}
      </Typography.Text>
    </Flex>
  );
}`,
      render: () => {
        const [value, setValue] = createSignal("");
        return (
          <Flex vertical gap="small" style={{ "max-width": "320px" }}>
            <Input
              value={value()}
              placeholder={t("请输入用户名", "Enter your username")}
              onInput={(e) => setValue(e.currentTarget.value)}
            />
            <Typography.Text type="secondary">
              {t("当前值", "Current value")}: {value() || t("(空)", "(empty)")}
            </Typography.Text>
          </Flex>
        );
      },
    },
    {
      id: "size",
      title: { zh: "三种尺寸", en: "Three Sizes" },
      description: {
        zh: "提供 large（40px）、middle（32px，默认）、small（24px）三种高度规格。",
        en: "Available in large (40px), middle (32px default), and small (24px).",
      },
      code: `import { Flex, Input } from "@s-design/sui";
import { UserIcon } from "@icons";

export function InputSizesDemo() {
  return (
    <Flex vertical gap="middle" style={{ "max-width": "340px" }}>
      <Input size="large" placeholder="Large size (40px)" prefix={<UserIcon size={15} />} />
      <Input size="middle" placeholder="Middle size (32px)" prefix={<UserIcon size={14} />} />
      <Input size="small" placeholder="Small size (24px)" prefix={<UserIcon size={13} />} />
    </Flex>
  );
}`,
      render: () => (
        <Flex vertical gap="middle" style={{ "max-width": "340px" }}>
          <Input
            size="large"
            placeholder={t("大尺寸（40px）", "Large size (40px)")}
            prefix={<UserIcon size={15} />}
          />
          <Input
            size="middle"
            placeholder={t("中尺寸（32px，默认）", "Middle size (32px)")}
            prefix={<UserIcon size={14} />}
          />
          <Input
            size="small"
            placeholder={t("小尺寸（24px）", "Small size (24px)")}
            prefix={<UserIcon size={13} />}
          />
        </Flex>
      ),
    },
    {
      id: "variant",
      title: { zh: "四种形态变体", en: "Four Variants" },
      description: {
        zh: "通过 variant 属性切换 outlined、filled、borderless、underlined 四种外观。",
        en: "Switch between outlined, filled, borderless, and underlined input styles.",
      },
      code: `import { Flex, Input } from "@s-design/sui";

export function InputVariantsDemo() {
  return (
    <Flex vertical gap="middle" style={{ "max-width": "340px" }}>
      <Input variant="outlined" placeholder="Outlined" />
      <Input variant="filled" placeholder="Filled" />
      <Input variant="borderless" placeholder="Borderless" />
      <Input variant="underlined" placeholder="Underlined" />
    </Flex>
  );
}`,
      render: () => (
        <Flex vertical gap="middle" style={{ "max-width": "340px" }}>
          <Input variant="outlined" placeholder="Outlined" />
          <Input variant="filled" placeholder="Filled" />
          <Input variant="borderless" placeholder="Borderless" />
          <Input variant="underlined" placeholder="Underlined" />
        </Flex>
      ),
    },
    {
      id: "presuffix",
      title: { zh: "前缀/后缀与前置/后置标签", en: "Prefix/Suffix & AddonBefore/AddonAfter" },
      description: {
        zh: "prefix / suffix 位于输入框内部（常放图标或提示），addonBefore / addonAfter 位于边框外部（常放协议、域名或下拉选择）。",
        en: "Place icons or hints inside the border with prefix/suffix, and protocols, domains, or controls outside with addonBefore/addonAfter.",
      },
      code: `import { Flex, Input, Select, Tooltip } from "@s-design/sui";
import { GlobeIcon, InfoCircleIcon, UserIcon } from "@icons";

export function InputAffixAddonDemo() {
  return (
    <Flex vertical gap="middle" style={{ "max-width": "420px" }}>
      <Input
        placeholder="Enter your username"
        prefix={<UserIcon size={14} />}
        suffix={
          <Tooltip title="Public display handle">
            <InfoCircleIcon size={14} />
          </Tooltip>
        }
      />
      <Input prefix="¥" suffix="RMB" placeholder="Enter amount" />
      <Input addonBefore="https://" addonAfter=".com" defaultValue="antdv-next" />
      <Input
        addonBefore={
          <Select
            defaultValue="https://"
            variant="borderless"
            style={{ width: "92px" }}
            options={[
              { value: "https://", label: "https://" },
              { value: "http://", label: "http://" },
            ]}
          />
        }
        addonAfter={<GlobeIcon size={14} />}
        defaultValue="example.org"
      />
    </Flex>
  );
}`,
      render: () => (
        <Flex vertical gap="middle" style={{ "max-width": "420px" }}>
          <Input
            placeholder={t("请输入用户名", "Enter your username")}
            prefix={<UserIcon size={14} />}
            suffix={
              <Tooltip title={t("对外展示的用户名", "Public display handle")}>
                <InfoCircleIcon size={14} />
              </Tooltip>
            }
          />
          <Input prefix="¥" suffix="RMB" placeholder={t("请输入金额", "Enter amount")} />
          <Input addonBefore="https://" addonAfter=".com" defaultValue="antdv-next" />
          <Input
            addonBefore={
              <Select
                defaultValue="https://"
                variant="borderless"
                style={{ width: "92px" }}
                options={[
                  { value: "https://", label: "https://" },
                  { value: "http://", label: "http://" },
                ]}
              />
            }
            addonAfter={<GlobeIcon size={14} />}
            defaultValue="example.org"
          />
        </Flex>
      ),
    },
    {
      id: "compact-style",
      title: { zh: "Space.Compact 紧凑组合", en: "Space.Compact Combo" },
      description: {
        zh: "推荐使用 Space.Compact 替代 Input.Group，灵活组合输入框、选择器与操作按钮。",
        en: "Use Space.Compact instead of Input.Group to seamlessly combine inputs, selects, and buttons.",
      },
      code: `import { createSignal } from "solid-js";
import { Button, Flex, Input, Select, Space, message } from "@s-design/sui";
import { LinkIcon } from "@icons";

export function InputCompactDemo() {
  const [region, setRegion] = createSignal("+86");
  const [phone, setPhone] = createSignal("13800138000");

  return (
    <Flex vertical gap="middle" style={{ "max-width": "440px" }}>
      <Space.Compact block>
        <Select
          value={region()}
          onChange={(val) => setRegion(String(val))}
          style={{ width: "92px" }}
          options={[
            { value: "+86", label: "+86" },
            { value: "+1", label: "+1" },
            { value: "+81", label: "+81" },
          ]}
        />
        <Input
          value={phone()}
          placeholder="Phone number"
          onInput={(e) => setPhone(e.currentTarget.value)}
        />
        <Button
          type="primary"
          onClick={() => message.info(\`Dialing \${region()} \${phone()}\`)}
        >
          Call
        </Button>
      </Space.Compact>
      <Space.Compact block>
        <Input prefix={<LinkIcon size={14} />} defaultValue="https://sui.dev/docs" />
        <Button onClick={() => message.success("Link copied")}>Copy</Button>
      </Space.Compact>
    </Flex>
  );
}`,
      render: () => {
        const [region, setRegion] = createSignal("+86");
        const [phone, setPhone] = createSignal("13800138000");

        return (
          <Flex vertical gap="middle" style={{ "max-width": "440px" }}>
            <Space.Compact block>
              <Select
                value={region()}
                onChange={(val) => setRegion(String(val))}
                style={{ width: "92px" }}
                options={[
                  { value: "+86", label: "+86" },
                  { value: "+1", label: "+1" },
                  { value: "+81", label: "+81" },
                ]}
              />
              <Input
                value={phone()}
                placeholder={t("请输入手机号", "Phone number")}
                onInput={(e) => setPhone(e.currentTarget.value)}
              />
              <Button
                type="primary"
                onClick={() => message.info(`${t("拨打", "Dialing")} ${region()} ${phone()}`)}
              >
                {t("拨打", "Call")}
              </Button>
            </Space.Compact>
            <Space.Compact block>
              <Input prefix={<LinkIcon size={14} />} defaultValue="https://sui.dev/docs" />
              <Button onClick={() => message.success(t("链接已复制", "Link copied"))}>
                {t("复制", "Copy")}
              </Button>
            </Space.Compact>
          </Flex>
        );
      },
    },
    {
      id: "search-input",
      title: { zh: "搜索框与自定义按钮", en: "Input.Search & Custom enterButton" },
      description: {
        zh: "Input.Search 支持默认图标按钮、enterButton={true} 实心主色图标按钮，或传入任意文本/节点作为按钮内容。",
        en: "Input.Search supports default icon button, primary enterButton, or custom text and JSX elements.",
      },
      code: `import { createSignal } from "solid-js";
import { Flex, Input, Typography } from "@s-design/sui";
import { SearchIcon } from "@icons";

export function InputSearchDemo() {
  const [lastQuery, setLastQuery] = createSignal("None");

  return (
    <Flex vertical gap="middle" style={{ "max-width": "400px" }}>
      <Input.Search
        placeholder="Default search icon"
        allowClear
        onSearch={(val) => setLastQuery(val || "(empty)")}
      />
      <Input.Search
        placeholder="Primary icon button"
        enterButton
        onSearch={(val) => setLastQuery(val || "(empty)")}
      />
      <Input.Search
        placeholder="Custom text button"
        enterButton="Search"
        size="large"
        onSearch={(val) => setLastQuery(val || "(empty)")}
      />
      <Input.Search
        placeholder="Custom JSX button"
        enterButton={
          <span style={{ display: "inline-flex", "align-items": "center", gap: "4px" }}>
            <SearchIcon size={14} />
            Go
          </span>
        }
        onSearch={(val) => setLastQuery(val || "(empty)")}
      />
      <Typography.Text type="secondary">Last search: {lastQuery()}</Typography.Text>
    </Flex>
  );
}`,
      render: () => {
        const [lastQuery, setLastQuery] = createSignal(t("暂无", "None"));

        return (
          <Flex vertical gap="middle" style={{ "max-width": "400px" }}>
            <Input.Search
              placeholder={t("默认图标搜索框", "Default search icon")}
              allowClear
              onSearch={(val) => setLastQuery(val || t("(空)", "(empty)"))}
            />
            <Input.Search
              placeholder={t("主色图标按钮", "Primary icon button")}
              enterButton
              onSearch={(val) => setLastQuery(val || t("(空)", "(empty)"))}
            />
            <Input.Search
              placeholder={t("自定义文案按钮", "Custom text button")}
              enterButton={t("搜索", "Search")}
              size="large"
              onSearch={(val) => setLastQuery(val || t("(空)", "(empty)"))}
            />
            <Input.Search
              placeholder={t("自定义节点按钮", "Custom JSX button")}
              enterButton={
                <span style={{ display: "inline-flex", "align-items": "center", gap: "4px" }}>
                  <SearchIcon size={14} />
                  Go
                </span>
              }
              onSearch={(val) => setLastQuery(val || t("(空)", "(empty)"))}
            />
            <Typography.Text type="secondary">
              {t("最近搜索", "Last search")}: {lastQuery()}
            </Typography.Text>
          </Flex>
        );
      },
    },
    {
      id: "search-input-loading",
      title: { zh: "搜索框加载状态", en: "Input.Search Loading" },
      description: {
        zh: "配置 loading 展示搜索中状态，也可以结合 onSearch 实现异步请求期间的加载反馈。",
        en: "Show a loading spinner inside the search button statically or while an async search runs.",
      },
      code: `import { createSignal } from "solid-js";
import { Flex, Input, Typography } from "@s-design/sui";

export function InputSearchLoadingDemo() {
  const [loading, setLoading] = createSignal(false);
  const [result, setResult] = createSignal("Submit a query to simulate async search");

  const handleSearch = (query: string) => {
    setLoading(true);
    window.setTimeout(() => {
      setResult(query ? \`Found 14 results for "\${query}"\` : "Showing all items");
      setLoading(false);
    }, 800);
  };

  return (
    <Flex vertical gap="middle" style={{ "max-width": "400px" }}>
      <Input.Search placeholder="Static loading" loading enterButton />
      <Input.Search
        placeholder="Click Search for async simulation"
        enterButton="Search"
        loading={loading()}
        onSearch={handleSearch}
      />
      <Typography.Text type="secondary">{result()}</Typography.Text>
    </Flex>
  );
}`,
      render: () => {
        const [loading, setLoading] = createSignal(false);
        const [result, setResult] = createSignal(
          t("输入关键词并点击搜索模拟异步查询", "Submit a query to simulate async search")
        );

        const handleSearch = (query: string) => {
          setLoading(true);
          window.setTimeout(() => {
            setResult(
              query
                ? t(`找到 14 条与“${query}”匹配的结果`, `Found 14 results for "${query}"`)
                : t("显示全部记录", "Showing all items")
            );
            setLoading(false);
          }, 800);
        };

        return (
          <Flex vertical gap="middle" style={{ "max-width": "400px" }}>
            <Input.Search placeholder={t("常驻加载状态", "Static loading")} loading enterButton />
            <Input.Search
              placeholder={t("点击搜索触发异步加载", "Click Search for async simulation")}
              enterButton={t("搜索", "Search")}
              loading={loading()}
              onSearch={handleSearch}
            />
            <Typography.Text type="secondary">{result()}</Typography.Text>
          </Flex>
        );
      },
    },
    {
      id: "show-count",
      title: { zh: "文本域与字数统计", en: "Input.TextArea with showCount & maxLength" },
      description: {
        zh: "通过 showCount 与 maxLength 展示当前字符数及上限，同时支持 allowClear 一键清空。",
        en: "Display live character counts and limits with showCount and maxLength, plus allowClear.",
      },
      code: `import { Flex, Input } from "@s-design/sui";

export function TextAreaCountDemo() {
  return (
    <Flex vertical gap="middle" style={{ "max-width": "440px" }}>
      <Input.TextArea
        rows={3}
        maxLength={100}
        showCount
        allowClear
        placeholder="Write a brief summary (max 100 chars)"
      />
      <Input.TextArea
        rows={4}
        showCount
        defaultValue="SolidJS 2.0 delivers fine-grained reactivity without virtual DOM overhead."
      />
    </Flex>
  );
}`,
      render: () => (
        <Flex vertical gap="middle" style={{ "max-width": "440px" }}>
          <Input.TextArea
            rows={3}
            maxLength={100}
            showCount
            allowClear
            placeholder={t("请输入简介（最多 100 字）", "Write a brief summary (max 100 chars)")}
          />
          <Input.TextArea
            rows={4}
            showCount
            defaultValue="SolidJS 2.0 delivers fine-grained reactivity without virtual DOM overhead."
          />
        </Flex>
      ),
    },
    {
      id: "autosize-textarea",
      title: { zh: "文本域自适应高度", en: "Input.TextArea autoSize" },
      description: {
        zh: "设置 autoSize={true} 或 { minRows, maxRows } 让文本域随内容行数自动伸缩。",
        en: "Automatically grow and shrink textarea height with autoSize or { minRows, maxRows }.",
      },
      code: `import { Flex, Input } from "@s-design/sui";

export function TextAreaAutoSizeDemo() {
  return (
    <Flex vertical gap="middle" style={{ "max-width": "440px" }}>
      <Input.TextArea
        autoSize
        placeholder="Autosize height based on content lines"
      />
      <Input.TextArea
        autoSize={{ minRows: 2, maxRows: 5 }}
        placeholder="Autosize with minRows: 2 and maxRows: 5"
      />
    </Flex>
  );
}`,
      render: () => (
        <Flex vertical gap="middle" style={{ "max-width": "440px" }}>
          <Input.TextArea
            autoSize
            placeholder={t("随输入内容自动撑开高度", "Autosize height based on content lines")}
          />
          <Input.TextArea
            autoSize={{ minRows: 2, maxRows: 5 }}
            placeholder={t(
              "最小 2 行、最大 5 行自动高度",
              "Autosize with minRows: 2 and maxRows: 5"
            )}
          />
        </Flex>
      ),
    },
    {
      id: "password-input",
      title: { zh: "密码框与显隐切换", en: "Input.Password Visibility Toggle" },
      description: {
        zh: "内置明文/密文切换按钮，支持通过 iconRender 自定义图标或通过 visibilityToggle={false} 关闭切换。",
        en: "Built-in visibility toggle with customizable iconRender or disabled via visibilityToggle={false}.",
      },
      code: `import { Flex, Input } from "@s-design/sui";
import { EyeIcon, EyeOffIcon } from "@icons";

export function PasswordDemo() {
  return (
    <Flex vertical gap="middle" style={{ "max-width": "340px" }}>
      <Input.Password placeholder="Enter password" />
      <Input.Password
        placeholder="Custom toggle icon"
        iconRender={(visible) =>
          visible ? (
            <span style={{ display: "inline-flex", color: "var(--s-primary)" }}>
              <EyeIcon size={15} />
            </span>
          ) : (
            <EyeOffIcon size={15} />
          )
        }
      />
      <Input.Password
        placeholder="Visibility toggle disabled"
        visibilityToggle={false}
        defaultValue="secret-token"
      />
    </Flex>
  );
}`,
      render: () => (
        <Flex vertical gap="middle" style={{ "max-width": "340px" }}>
          <Input.Password placeholder={t("请输入密码", "Enter password")} />
          <Input.Password
            placeholder={t("自定义显隐切换图标", "Custom toggle icon")}
            iconRender={(visible) =>
              visible ? (
                <span style={{ display: "inline-flex", color: "var(--s-primary)" }}>
                  <EyeIcon size={15} />
                </span>
              ) : (
                <EyeOffIcon size={15} />
              )
            }
          />
          <Input.Password
            placeholder={t("禁用显隐切换", "Visibility toggle disabled")}
            visibilityToggle={false}
            defaultValue="secret-token"
          />
        </Flex>
      ),
    },
    {
      id: "otp",
      title: { zh: "一次性验证码 Input.OTP", en: "Input.OTP Basic, Mask & Formatter" },
      description: {
        zh: "支持自动跳转焦点、粘贴分发、退格回退、自定义长度 length、遮罩 mask、格式化 formatter 与分隔符 separator。",
        en: "Supports auto-advance focus, paste distribution, backspace navigation, custom length, masking, formatter, and separator.",
      },
      code: `import { createSignal } from "solid-js";
import { Flex, Input, Typography } from "@s-design/sui";

export function OtpDemo() {
  const [code, setCode] = createSignal("");

  return (
    <Flex vertical gap="middle">
      <Flex vertical gap="small">
        <Typography.Text strong>Standard 6-digit</Typography.Text>
        <Input.OTP value={code()} onChange={setCode} />
        <Typography.Text type="secondary">Entered: {code() || "(empty)"}</Typography.Text>
      </Flex>
      <Flex vertical gap="small">
        <Typography.Text strong>Uppercase formatter & separator</Typography.Text>
        <Input.OTP
          length={4}
          formatter={(val) => val.toUpperCase()}
          separator="-"
          defaultValue="A1B2"
        />
      </Flex>
      <Flex vertical gap="small">
        <Typography.Text strong>Custom mask character</Typography.Text>
        <Input.OTP length={6} mask="•" defaultValue="123456" />
      </Flex>
    </Flex>
  );
}`,
      render: () => {
        const [code, setCode] = createSignal("");

        return (
          <Flex vertical gap="middle">
            <Flex vertical gap="small">
              <Typography.Text strong>{t("默认 6 位验证码", "Standard 6-digit")}</Typography.Text>
              <Input.OTP value={code()} onChange={setCode} />
              <Typography.Text type="secondary">
                {t("已输入", "Entered")}: {code() || t("(空)", "(empty)")}
              </Typography.Text>
            </Flex>
            <Flex vertical gap="small">
              <Typography.Text strong>
                {t("大写格式化与分隔符", "Uppercase formatter & separator")}
              </Typography.Text>
              <Input.OTP
                length={4}
                formatter={(val) => val.toUpperCase()}
                separator="-"
                defaultValue="A1B2"
              />
            </Flex>
            <Flex vertical gap="small">
              <Typography.Text strong>
                {t("自定义掩码字符", "Custom mask character")}
              </Typography.Text>
              <Input.OTP length={6} mask="•" defaultValue="123456" />
            </Flex>
          </Flex>
        );
      },
    },
    {
      id: "allowClear",
      title: { zh: "一键清空与自定义字数格式", en: "allowClear & showCount Formatter" },
      description: {
        zh: "allowClear 支持布尔值或 { clearIcon } 对象自定义图标；单行 Input 的 showCount 还支持 formatter 函数。",
        en: "Use allowClear as a boolean or { clearIcon } object; Input also supports custom showCount.formatter.",
      },
      code: `import { createSignal } from "solid-js";
import { Flex, Input, Typography } from "@s-design/sui";
import { TrashIcon } from "@icons";

export function AllowClearDemo() {
  const [cleared, setCleared] = createSignal(0);

  return (
    <Flex vertical gap="middle" style={{ "max-width": "380px" }}>
      <Input
        allowClear
        defaultValue="Click icon to clear"
        placeholder="Input with clear icon"
        onClear={() => setCleared((c) => c + 1)}
      />
      <Input
        allowClear={{ clearIcon: <TrashIcon size={13} /> }}
        defaultValue="Custom clear icon"
        onClear={() => setCleared((c) => c + 1)}
      />
      <Input
        maxLength={20}
        defaultValue="SolidJS"
        showCount={{
          formatter: ({ count, maxLength }) => \`\${count}/\${maxLength} chars\`,
        }}
      />
      <Typography.Text type="secondary">Clear clicks: {cleared()}</Typography.Text>
    </Flex>
  );
}`,
      render: () => {
        const [cleared, setCleared] = createSignal(0);

        return (
          <Flex vertical gap="middle" style={{ "max-width": "380px" }}>
            <Input
              allowClear
              defaultValue={t("点击右侧按钮清空", "Click icon to clear")}
              placeholder={t("带清除按钮的输入框", "Input with clear icon")}
              onClear={() => setCleared((c) => c + 1)}
            />
            <Input
              allowClear={{ clearIcon: <TrashIcon size={13} /> }}
              defaultValue={t("自定义清除图标", "Custom clear icon")}
              onClear={() => setCleared((c) => c + 1)}
            />
            <Input
              maxLength={20}
              defaultValue="SolidJS"
              showCount={{
                formatter: ({ count, maxLength }) => `${count}/${maxLength} chars`,
              }}
            />
            <Typography.Text type="secondary">
              {t("清空次数", "Clear clicks")}: {cleared()}
            </Typography.Text>
          </Flex>
        );
      },
    },
    {
      id: "status",
      title: { zh: "校验状态、禁用与只读", en: "Validation Status, Disabled & ReadOnly" },
      description: {
        zh: "通过 status 设置 error 或 warning 状态；通过 disabled 或 readOnly 控制不可编辑态。",
        en: "Apply error or warning states with status, and lock editing with disabled or readOnly.",
      },
      code: `import { Flex, Input } from "@s-design/sui";
import { InfoCircleIcon } from "@icons";

export function StatusDisabledDemo() {
  return (
    <Flex vertical gap="middle" style={{ "max-width": "360px" }}>
      <Input status="error" placeholder="Error status" />
      <Input status="warning" placeholder="Warning status" />
      <Input status="error" prefix={<InfoCircleIcon size={14} />} defaultValue="Invalid email" />
      <Input status="warning" variant="filled" defaultValue="Weak password" />
      <Input disabled defaultValue="Disabled input" />
      <Input readOnly defaultValue="Read-only input value" />
    </Flex>
  );
}`,
      render: () => (
        <Flex vertical gap="middle" style={{ "max-width": "360px" }}>
          <Input status="error" placeholder={t("错误状态", "Error status")} />
          <Input status="warning" placeholder={t("警告状态", "Warning status")} />
          <Input
            status="error"
            prefix={<InfoCircleIcon size={14} />}
            defaultValue="invalid-email"
          />
          <Input
            status="warning"
            variant="filled"
            defaultValue={t("弱密码提示", "Weak password")}
          />
          <Input disabled defaultValue={t("禁用状态", "Disabled input")} />
          <Input readOnly defaultValue={t("只读文本内容", "Read-only input value")} />
        </Flex>
      ),
    },
    {
      id: "value-modifiers",
      title: { zh: "输入值修饰与受控", en: "Value Modifiers" },
      description: {
        zh: "演示在 onInput / onChange 中对输入值进行 trim 等格式化处理。",
        en: "Format or trim input values inside onInput / onChange handlers.",
      },
      code: `import { createSignal } from "solid-js";
import { Flex, Input, Typography } from "@s-design/sui";

export default function ValueModifiersDemo() {
  const [val, setVal] = createSignal("");
  return (
    <Flex vertical gap="small">
      <Input value={val()} onInput={(e) => setVal(e.currentTarget.value.trim())} placeholder="Auto trim" />
      <Typography.Text type="secondary">Value: "{val()}"</Typography.Text>
    </Flex>
  );
}`,
      render: () => {
        const [val, setVal] = createSignal("");
        return (
          <Flex vertical gap="small">
            <Input
              value={val()}
              onInput={(e) => setVal(e.currentTarget.value.trim())}
              placeholder={t("自动去除首尾空格", "Auto trim")}
            />
            <Typography.Text type="secondary">
              {t("当前值", "Value")}: "{val()}"
            </Typography.Text>
          </Flex>
        );
      },
    },
    {
      id: "subcomponent-variant",
      title: { zh: "子组件变体", en: "Subcomponent Variant" },
      description: {
        zh: "TextArea、Password、Search、OTP 均支持 outlined / filled / borderless / underlined 变体。",
        en: "TextArea, Password, Search, and OTP all support outlined, filled, borderless, and underlined variants.",
      },
      code: `import { Flex, Input } from "@s-design/sui";

export default function SubcomponentVariantDemo() {
  return (
    <Flex vertical gap="small">
      <Input.Password variant="filled" placeholder="Filled Password" />
      <Input.TextArea variant="underlined" placeholder="Underlined TextArea" rows={2} />
      <Input.Search variant="filled" placeholder="Filled Search" />
    </Flex>
  );
}`,
      render: () => (
        <Flex vertical gap="small">
          <Input.Password variant="filled" placeholder={t("填充样式密码框", "Filled Password")} />
          <Input.TextArea
            variant="underlined"
            placeholder={t("下划线样式文本域", "Underlined TextArea")}
            rows={2}
          />
          <Input.Search variant="filled" placeholder={t("填充样式搜索框", "Filled Search")} />
        </Flex>
      ),
    },
    {
      id: "textarea",
      title: { zh: "文本域", en: "TextArea" },
      description: { zh: "用于多行输入的基本文本域。", en: "Basic multi-line text input." },
      code: `import { Flex, Input } from "@s-design/sui";

export default function TextAreaBasicDemo() {
  return (
    <Flex vertical gap="small">
      <Input.TextArea rows={4} placeholder="Basic usage" />
      <Input.TextArea rows={4} maxLength={6} placeholder="maxLength is 6" />
    </Flex>
  );
}`,
      render: () => (
        <Flex vertical gap="small">
          <Input.TextArea rows={3} placeholder={t("基础文本域", "Basic usage")} />
          <Input.TextArea rows={3} maxLength={6} placeholder="maxLength is 6" />
        </Flex>
      ),
    },
    {
      id: "tooltip",
      title: { zh: "输入时格式化展示", en: "Format Tooltip Input" },
      description: {
        zh: "结合 Tooltip 在输入数字时实时格式化提示。",
        en: "Combine with Tooltip to display formatted numeric input live.",
      },
      code: `import { createSignal } from "solid-js";
import { Input, Tooltip } from "@s-design/sui";

export default function TooltipInputDemo() {
  const [val, setVal] = createSignal("123456");
  return (
    <Tooltip trigger="focus" title={val() || "Input a number"}>
      <Input value={val()} onInput={(e) => setVal(e.currentTarget.value)} placeholder="Input a number" />
    </Tooltip>
  );
}`,
      render: () => {
        const [val, setVal] = createSignal("123456");
        return (
          <Tooltip trigger="focus" title={val() || t("请输入数字", "Input a number")}>
            <Input
              value={val()}
              onInput={(e) => setVal(e.currentTarget.value)}
              placeholder={t("输入数字查看提示", "Input a number")}
            />
          </Tooltip>
        );
      },
    },
    {
      id: "advance-count",
      title: { zh: "自定义字符计数", en: "Custom Character Count" },
      description: {
        zh: "使用 count.max、count.show 与 count.exceedFormatter 自定义计数和超长截断策略。",
        en: "Use count.max, count.show, and count.exceedFormatter for custom character counting.",
      },
      code: `import { Input } from "@s-design/sui";

export default function AdvanceCountDemo() {
  return (
    <Input
      defaultValue="Hello World"
      count={{
        show: true,
        max: 10,
        exceedFormatter: (val, { max }) => val.slice(0, max),
      }}
    />
  );
}`,
      render: () => (
        <Input
          defaultValue="Hello World"
          count={{
            show: true,
            max: 10,
            exceedFormatter: (val, { max }) => val.slice(0, max),
          }}
        />
      ),
    },
    {
      id: "focus",
      title: { zh: "聚焦", en: "Focus" },
      description: {
        zh: "通过 ref 获取原生 input 元素并调用 focus 方法。",
        en: "Programmatically focus the input via ref.",
      },
      code: `import { Button, Flex, Input } from "@s-design/sui";

export default function FocusInputDemo() {
  let inputRef: HTMLInputElement | undefined;
  return (
    <Flex gap="small">
      <Input ref={(el) => (inputRef = el)} placeholder="Click button to focus" />
      <Button onClick={() => inputRef?.focus()}>Focus</Button>
    </Flex>
  );
}`,
      render: () => {
        let inputRef: HTMLInputElement | undefined;
        return (
          <Flex gap="small">
            <Input
              ref={(el) => (inputRef = el)}
              placeholder={t("点击右侧按钮聚焦", "Click button to focus")}
            />
            <Button onClick={() => inputRef?.focus()}>{t("聚焦", "Focus")}</Button>
          </Flex>
        );
      },
    },
    {
      id: "style-class",
      title: { zh: "自定义语义化样式", en: "Custom Semantic DOM Styling" },
      description: {
        zh: "通过 classes / styles（对象或函数）定制 Input、TextArea、Search、OTP 语义插槽。",
        en: "Customize Input, TextArea, Search, and OTP semantic slots via classes / styles.",
      },
      code: `import { Flex, Input } from "@s-design/sui";

export default function InputStyleClassDemo() {
  return (
    <Flex vertical gap="small">
      <Input
        defaultValue="Semantic Input"
        allowClear
        classes={{ root: "custom-input-root", input: "custom-input-el", clear: "custom-input-clear" }}
        styles={({ props }) => ({
          input: { "font-weight": props.disabled ? "400" : "600" },
        })}
      />
      <Input.Search
        placeholder="Semantic Search"
        classes={{ button: { root: "custom-search-btn" } }}
      />
    </Flex>
  );
}`,
      render: () => (
        <Flex vertical gap="small">
          <Input
            defaultValue="Semantic Input"
            allowClear
            classes={{
              root: "custom-input-root",
              input: "custom-input-el",
              clear: "custom-input-clear",
            }}
            styles={({ props }) => ({
              input: { "font-weight": props.disabled ? "400" : "600" },
            })}
          />
          <Input.Search
            placeholder={t("语义化搜索框", "Semantic Search")}
            classes={{ button: { root: "custom-search-btn" } }}
          />
        </Flex>
      ),
    },
  ],
  props: [
    {
      name: "id",
      type: "string",
      description: {
        zh: "输入框 id，在 Form.Item 中自动注入。",
        en: "Input id, auto-bound inside Form.Item.",
      },
    },
    {
      name: "name",
      type: "string",
      description: { zh: "原生 name 属性。", en: "Native input name attribute." },
    },
    {
      name: "type",
      type: "string",
      default: `"text"`,
      description: { zh: "原生 input type。", en: "Native HTML input type." },
    },
    {
      name: "value",
      type: "string",
      description: { zh: "受控输入值。", en: "Controlled input value." },
    },
    {
      name: "defaultValue",
      type: "string",
      default: `""`,
      description: { zh: "非受控初始值。", en: "Initial uncontrolled value." },
    },
    {
      name: "placeholder",
      type: "string",
      description: { zh: "占位提示文本。", en: "Placeholder text." },
    },
    {
      name: "size",
      type: `"large" | "middle" | "small"`,
      default: `"middle"`,
      description: { zh: "输入框高度尺寸。", en: "Control height size." },
    },
    {
      name: "variant",
      type: `"outlined" | "filled" | "borderless" | "underlined"`,
      default: `"outlined"`,
      description: { zh: "形态变体。", en: "Visual style variant." },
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
      name: "maxLength",
      type: "number",
      description: { zh: "最大字符长度。", en: "Maximum input length." },
    },
    {
      name: "allowClear",
      type: "boolean | { clearIcon?: JSX.Element }",
      default: "false",
      description: {
        zh: "是否显示清除图标，可自定义 clearIcon。",
        en: "Show clear icon when non-empty; supports custom clearIcon.",
      },
    },
    {
      name: "showCount",
      type: "boolean | { formatter?: (info: { value: string; count: number; maxLength?: number }) => JSX.Element }",
      default: "false",
      description: {
        zh: "是否展示字符计数及自定义格式化器。",
        en: "Display character count or custom formatter node.",
      },
    },
    {
      name: "prefix",
      type: "JSX.Element",
      description: { zh: "输入框内部前置内容。", en: "Prefix content inside the input border." },
    },
    {
      name: "suffix",
      type: "JSX.Element",
      description: { zh: "输入框内部后置内容。", en: "Suffix content inside the input border." },
    },
    {
      name: "addonBefore",
      type: "JSX.Element",
      description: { zh: "输入框外部前置标签。", en: "Addon rendered before the input." },
    },
    {
      name: "addonAfter",
      type: "JSX.Element",
      description: { zh: "输入框外部后置标签。", en: "Addon rendered after the input." },
    },
    {
      name: "autoComplete",
      type: "string",
      description: { zh: "原生 autocomplete 属性。", en: "Native autocomplete attribute." },
    },
    {
      name: "inputMode",
      type: `JSX.HTMLAttributes<HTMLInputElement>["inputmode"]`,
      description: { zh: "原生 inputmode 属性。", en: "Native inputmode attribute." },
    },
    {
      name: "autoFocus",
      type: "boolean",
      default: "false",
      description: { zh: "挂载时是否自动聚焦。", en: "Auto-focus on mount." },
    },
    {
      name: "tabindex",
      type: "number",
      description: { zh: "原生 tabindex。", en: "Native tabindex attribute." },
    },
    {
      name: "aria-label",
      type: "string",
      description: { zh: "无障碍标签。", en: "Accessible label string." },
    },
    {
      name: "onChange",
      type: "(e: Event & { currentTarget: HTMLInputElement }) => void",
      description: {
        zh: "输入或清空时触发（与 onInput 同步派发）。",
        en: "Called on input change or clear.",
      },
    },
    {
      name: "onInput",
      type: "(e: InputEvent & { currentTarget: HTMLInputElement }) => void",
      description: { zh: "原生 input 事件回调。", en: "Native input event handler." },
    },
    {
      name: "onPressEnter",
      type: "(e: KeyboardEvent & { currentTarget: HTMLInputElement }) => void",
      description: {
        zh: "非输入法组合态下按下 Enter 键触发。",
        en: "Called when Enter is pressed outside IME composition.",
      },
    },
    {
      name: "onClear",
      type: "() => void",
      description: { zh: "点击清除按钮时触发。", en: "Called when clear button is clicked." },
    },
    {
      name: "onFocus",
      type: "(e: FocusEvent & { currentTarget: HTMLInputElement }) => void",
      description: { zh: "聚焦回调。", en: "Focus event handler." },
    },
    {
      name: "onBlur",
      type: "(e: FocusEvent & { currentTarget: HTMLInputElement }) => void",
      description: { zh: "失焦回调。", en: "Blur event handler." },
    },
    {
      name: "onKeyDown",
      type: "(e: KeyboardEvent & { currentTarget: HTMLInputElement }) => void",
      description: { zh: "键盘按下回调。", en: "KeyDown event handler." },
    },
    {
      name: "ref",
      type: "(el: HTMLInputElement) => void",
      description: {
        zh: "获取底层 <input> DOM 元素。",
        en: "Callback ref for the native <input> element.",
      },
    },
    {
      name: "class",
      type: "string",
      description: { zh: "根元素附加类名。", en: "Custom root class name." },
    },
    {
      name: "style",
      type: "JSX.CSSProperties | string",
      description: { zh: "根元素内联样式。", en: "Custom root inline style." },
    },
    {
      name: "classes",
      type: "Partial<Record<InputSlots, string>>",
      description: { zh: "语义化插槽类名。", en: "Semantic slot class names." },
    },
    {
      name: "styles",
      type: "Partial<Record<InputSlots, JSX.CSSProperties>>",
      description: { zh: "语义化插槽样式。", en: "Semantic slot styles." },
    },
  ],
  extraTables: [
    {
      id: "input-textarea",
      title: { zh: "Input.TextArea", en: "Input.TextArea" },
      description: {
        zh: "多行文本域。语义化插槽为 root 与 count。",
        en: "Multiline textarea component with semantic slots root and count.",
      },
      props: [
        { name: "id", type: "string", description: { zh: "元素 id。", en: "Textarea id." } },
        {
          name: "name",
          type: "string",
          description: { zh: "原生 name。", en: "Native name attribute." },
        },
        { name: "value", type: "string", description: { zh: "受控值。", en: "Controlled value." } },
        {
          name: "defaultValue",
          type: "string",
          default: `""`,
          description: { zh: "初始值。", en: "Default value." },
        },
        {
          name: "placeholder",
          type: "string",
          description: { zh: "占位文本。", en: "Placeholder text." },
        },
        {
          name: "rows",
          type: "number",
          default: "3",
          description: { zh: "默认可见行数。", en: "Initial visible rows." },
        },
        {
          name: "autoSize",
          type: "boolean | { minRows?: number; maxRows?: number }",
          default: "false",
          description: {
            zh: "自适应内容高度配置。",
            en: "Auto-adjust height based on content lines.",
          },
        },
        {
          name: "maxLength",
          type: "number",
          description: { zh: "最大字符数。", en: "Maximum character length." },
        },
        {
          name: "showCount",
          type: "boolean",
          default: "false",
          description: {
            zh: "是否显示字符统计（仅布尔值）。",
            en: "Show character count (boolean only).",
          },
        },
        {
          name: "allowClear",
          type: "boolean",
          default: "false",
          description: { zh: "是否显示清除按钮。", en: "Show clear button when non-empty." },
        },
        {
          name: "size",
          type: `"large" | "middle" | "small"`,
          default: `"middle"`,
          description: { zh: "尺寸。", en: "Control size." },
        },
        {
          name: "variant",
          type: `"outlined" | "filled" | "borderless" | "underlined"`,
          default: `"outlined"`,
          description: { zh: "形态变体。", en: "Visual variant." },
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
          description: { zh: "禁用状态。", en: "Whether disabled." },
        },
        {
          name: "readOnly",
          type: "boolean",
          default: "false",
          description: { zh: "只读状态。", en: "Whether read-only." },
        },
        {
          name: "onChange",
          type: "(e: Event & { currentTarget: HTMLTextAreaElement }) => void",
          description: { zh: "变化回调。", en: "Change event handler." },
        },
        {
          name: "onInput",
          type: "(e: InputEvent & { currentTarget: HTMLTextAreaElement }) => void",
          description: { zh: "输入回调。", en: "Input event handler." },
        },
        {
          name: "onPressEnter",
          type: "(e: KeyboardEvent & { currentTarget: HTMLTextAreaElement }) => void",
          description: { zh: "未按 Shift 时回车触发。", en: "Called on Enter without Shift." },
        },
        {
          name: "onBlur",
          type: "(e: FocusEvent & { currentTarget: HTMLTextAreaElement }) => void",
          description: { zh: "失焦回调。", en: "Blur event handler." },
        },
        {
          name: "onFocus",
          type: "(e: FocusEvent & { currentTarget: HTMLTextAreaElement }) => void",
          description: { zh: "聚焦回调。", en: "Focus event handler." },
        },
        {
          name: "classes",
          type: `Partial<Record<"root" | "count", string>>`,
          description: { zh: "语义化插槽类名。", en: "Semantic slot class names." },
        },
        {
          name: "styles",
          type: `Partial<Record<"root" | "count", JSX.CSSProperties>>`,
          description: { zh: "语义化插槽样式。", en: "Semantic slot styles." },
        },
      ],
    },
    {
      id: "input-password",
      title: { zh: "Input.Password", en: "Input.Password" },
      description: {
        zh: "继承全部 InputProps（排除 type 与 suffix 覆盖冲突，suffix 会保留在显隐图标前）。",
        en: "Extends all InputProps with built-in password visibility toggling.",
      },
      props: [
        {
          name: "visibilityToggle",
          type: "boolean",
          default: "true",
          description: {
            zh: "是否显示密码显隐切换按钮。",
            en: "Whether to show the password visibility toggle button.",
          },
        },
        {
          name: "iconRender",
          type: "(visible: boolean) => JSX.Element",
          description: { zh: "自定义切换按钮图标。", en: "Custom renderer for the toggle icon." },
        },
      ],
    },
    {
      id: "input-search",
      title: { zh: "Input.Search", en: "Input.Search" },
      description: {
        zh: "继承全部 InputProps，内部使用 Space.Compact 拼接搜索按钮。",
        en: "Extends all InputProps and pairs an input with a compact search button.",
      },
      props: [
        {
          name: "enterButton",
          type: "boolean | JSX.Element",
          default: "false",
          description: {
            zh: "设为 true 渲染主色图标按钮，或传入文案/JSX 自定义按钮内容。",
            en: "Render a primary icon button when true, or custom button content when JSX.",
          },
        },
        {
          name: "loading",
          type: "boolean",
          default: "false",
          description: {
            zh: "搜索按钮是否展示加载态。",
            en: "Show loading state on the search button.",
          },
        },
        {
          name: "onSearch",
          type: "(value: string, e?: MouseEvent | KeyboardEvent) => void",
          description: {
            zh: "点击按钮、回车或清空时回调。",
            en: "Callback on button click, Enter key, or clear.",
          },
        },
      ],
    },
    {
      id: "input-otp",
      title: { zh: "Input.OTP", en: "Input.OTP" },
      description: {
        zh: "一次性验证码输入组。语义化插槽为 root 与 input。",
        en: "One-time passcode input group with semantic slots root and input.",
      },
      props: [
        {
          name: "length",
          type: "number",
          default: "6",
          description: { zh: "验证码格数。", en: "Number of character cells." },
        },
        {
          name: "value",
          type: "string",
          description: { zh: "受控值。", en: "Controlled OTP string." },
        },
        {
          name: "defaultValue",
          type: "string",
          default: `""`,
          description: { zh: "默认初始值。", en: "Default OTP string." },
        },
        {
          name: "mask",
          type: "boolean | string",
          default: "false",
          description: {
            zh: "设为 true 使用 password 掩码，或传入自定义替换字符。",
            en: "Mask input via password type when true, or replace display char with a string.",
          },
        },
        {
          name: "formatter",
          type: "(val: string) => string",
          description: {
            zh: "对输入或粘贴的字符做格式化处理。",
            en: "Transform typed or pasted characters.",
          },
        },
        {
          name: "separator",
          type: "JSX.Element | ((index: number) => JSX.Element)",
          description: {
            zh: "格子之间的分隔元素或渲染函数。",
            en: "Separator node or renderer inserted between cells.",
          },
        },
        {
          name: "size",
          type: `"large" | "middle" | "small"`,
          default: `"middle"`,
          description: { zh: "尺寸。", en: "Cell size." },
        },
        {
          name: "variant",
          type: `"outlined" | "filled" | "borderless" | "underlined"`,
          default: `"outlined"`,
          description: { zh: "变体。", en: "Visual variant." },
        },
        {
          name: "status",
          type: `"" | "error" | "warning"`,
          default: `""`,
          description: { zh: "状态。", en: "Validation status." },
        },
        {
          name: "disabled",
          type: "boolean",
          default: "false",
          description: { zh: "是否禁用。", en: "Whether disabled." },
        },
        {
          name: "onChange",
          type: "(val: string) => void",
          description: { zh: "值变更回调。", en: "Called when OTP string changes." },
        },
        {
          name: "classes",
          type: `Partial<Record<"root" | "input", string>>`,
          description: { zh: "语义化插槽类名。", en: "Semantic slot class names." },
        },
        {
          name: "styles",
          type: `Partial<Record<"root" | "input", JSX.CSSProperties>>`,
          description: { zh: "语义化插槽样式。", en: "Semantic slot styles." },
        },
      ],
    },
  ],
  semanticSlots: [
    {
      slot: "root",
      description: {
        zh: "根元素（无前后缀时为 <input>，有时为 affix wrapper）。",
        en: "Root element (<input> directly or affix wrapper when affixes are present).",
      },
    },
    {
      slot: "input",
      description: {
        zh: "使用 affix wrapper 时的内部 <input> 元素。",
        en: "Inner <input> element when rendered inside an affix wrapper.",
      },
    },
    { slot: "prefix", description: { zh: "内部前置内容容器。", en: "Prefix wrapper element." } },
    {
      slot: "suffix",
      description: {
        zh: "内部后置内容容器（含清空、计数与反馈图标）。",
        en: "Suffix wrapper containing clear, count, and feedback icons.",
      },
    },
    {
      slot: "count",
      description: { zh: "字数统计文本元素。", en: "Character count indicator element." },
    },
    {
      slot: "clear",
      description: { zh: "清空按钮元素。", en: "Clear button element." },
    },
    {
      slot: "textarea",
      description: {
        zh: "Input.TextArea 内部原生 <textarea> 元素。",
        en: "Inner native <textarea> element of Input.TextArea.",
      },
    },
    {
      slot: "separator",
      description: {
        zh: "Input.OTP 字符输入框之间的分隔符元素。",
        en: "Separator element between character boxes in Input.OTP.",
      },
    },
    {
      slot: "button.root",
      description: {
        zh: "Input.Search 右侧搜索按钮根元素。",
        en: "Root element of the search button in Input.Search.",
      },
    },
    {
      slot: "button.icon",
      description: {
        zh: "Input.Search 搜索按钮内的图标容器。",
        en: "Icon container inside the search button in Input.Search.",
      },
    },
    {
      slot: "button.content",
      description: {
        zh: "Input.Search 搜索按钮内的文本内容容器。",
        en: "Content container inside the search button in Input.Search.",
      },
    },
  ],
  designTokens: [
    {
      name: "--s-control-height",
      type: "length",
      default: "32px",
      description: { zh: "默认高度。", en: "Middle height." },
    },
    {
      name: "--s-control-height-sm",
      type: "length",
      default: "24px",
      description: { zh: "小号高度。", en: "Small height." },
    },
    {
      name: "--s-control-height-lg",
      type: "length",
      default: "40px",
      description: { zh: "大号高度。", en: "Large height." },
    },
    {
      name: "--s-color-bg-container",
      type: "color",
      default: "#ffffff",
      description: { zh: "容器背景色。", en: "Container background." },
    },
    {
      name: "--s-color-fill-tertiary",
      type: "color",
      default: "rgba(0, 0, 0, 0.04)",
      description: { zh: "filled 变体默认背景。", en: "Filled variant default background." },
    },
    {
      name: "--s-color-fill-alter",
      type: "color",
      default: "rgba(0, 0, 0, 0.02)",
      description: { zh: "addon 前后标签背景。", en: "Addon background color." },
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
      description: { zh: "聚焦主色。", en: "Focus border primary color." },
    },
    {
      name: "--s-control-outline",
      type: "color",
      default: "rgba(5, 145, 255, 0.1)",
      description: { zh: "聚焦光环色。", en: "Focus outline shadow." },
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
      question: {
        zh: "Space.Compact 和 addonBefore / addonAfter 有什么区别？",
        en: "When should I use Space.Compact vs addonBefore/addonAfter?",
      },
      answer: {
        zh: "简单的文本/图标前后缀可使用 addonBefore/addonAfter；若需要与 Button、Select、InputNumber 等组件无缝拼接成一行并统一高度与圆角，建议使用 Space.Compact。",
        en: "Use addonBefore/addonAfter for lightweight text/icon labels. Prefer Space.Compact when joining Input with Button, Select, or other form controls.",
      },
    },
    {
      question: {
        zh: "Input.TextArea 的 showCount 支持 formatter 对象吗？",
        en: "Does Input.TextArea showCount accept a formatter object?",
      },
      answer: {
        zh: "目前单行 Input 的 showCount 支持 boolean 或 { formatter } 对象，而 Input.TextArea 的 showCount 仅支持 boolean 类型。",
        en: "Single-line Input supports showCount as boolean or { formatter }, while Input.TextArea currently accepts boolean only.",
      },
    },
    {
      question: {
        zh: "Input.OTP 支持直接粘贴完整验证码吗？",
        en: "Can users paste a full code into Input.OTP?",
      },
      answer: {
        zh: "可以。内置 onPaste 会对粘贴文本执行 formatter（如有）、按 length 截断并自动填入对应格子且聚焦至末尾。",
        en: "Yes. Built-in paste handling runs formatter (if provided), truncates to length, fills all cells, and focuses the last filled cell.",
      },
    },
  ],
};
