import { For } from "solid-js";
import {
  Alert,
  Avatar,
  Badge,
  Button,
  Card,
  Divider,
  Flex,
  message,
  Segmented,
  Space,
  Steps,
  Tag,
} from "@sui";
import { copyToClipboard, CopyIcon, THEME_PRESETS } from "_utils/index";
import {
  activePrimaryColor,
  borderRadius,
  compactMode,
  componentSize,
  customPrimary,
  lang,
  setBorderRadius,
  setCompactMode,
  setComponentSize,
  setCustomPrimary,
  setLang,
  setThemeMode,
  setThemePreset,
  t,
  themeMode,
  themePreset,
} from "../state";

export function ThemesPage() {
  const generatedCode = () => {
    const color = activePrimaryColor();
    const algos = [
      themeMode() === "dark" ? "'dark'" : "'default'",
      ...(compactMode() ? ["'compact'"] : []),
    ];
    return `<ConfigProvider
  global
  locale={${lang() === "zh" ? "zhCN" : "enUS"}}
  componentSize="${componentSize()}"
  theme={{
    algorithm: [${algos.join(", ")}],
    token: {${color ? `\n      colorPrimary: "${color}",` : ""}
      borderRadius: ${borderRadius()},
    },
  }}
>
  <App />
</ConfigProvider>`;
  };

  return (
    <div>
      <div class="site-page-header">
        <Tag color="blue" bordered={false}>{t("主题", "Themes")}</Tag>
        <h1 class="site-page-title">{t("Antd 5 主题定制器", "Antd 5 Theme Customizer")}</h1>
        <p class="site-page-desc">
          {t(
            "实时调整主色（自动生成 HSV 10 阶色板）、明暗/紧凑算法、圆角与组件尺寸，并复制 ConfigProvider 配置代码。",
            "Tune primary color (auto-generating the Antd 5 HSV 10-step palette), dark/compact algorithms, border radius, and size live."
          )}
        </p>
      </div>

      <div class="site-bento-grid">
        <div class="site-bento-span-6">
          <Card title={t("主题参数", "Controls")}>
            <Flex vertical gap="large">
              <div>
                <div style={{ "font-weight": 500, "margin-bottom": "8px", "font-size": "13px" }}>
                  {t("Antd 预设品牌色", "Brand Presets")}
                </div>
                <div class="site-theme-grid">
                  <For each={THEME_PRESETS}>
                    {(p) => (
                      <button
                        type="button"
                        class={`site-swatch-btn ${!customPrimary() && themePreset() === p.name ? "active" : ""}`}
                        onClick={() => setThemePreset(p.name)}
                      >
                        <span class="site-swatch-circle" style={{ background: p.color }} />
                        <span>{t(p.label.zh, p.label.en)}</span>
                      </button>
                    )}
                  </For>
                </div>
                <Flex align="center" gap="small" styles={{ root: { "margin-top": "10px" } }}>
                  <span style={{ "font-size": "12.5px", color: "var(--sui-color-text-tertiary)" }}>
                    {t("自定义 Hex:", "Custom hex:")}
                  </span>
                  <input
                    type="color"
                    value={activePrimaryColor() ?? "#1677ff"}
                    onInput={(e) => setCustomPrimary(e.currentTarget.value)}
                    style={{ border: "1px solid var(--sui-color-border)", background: "transparent", width: "36px", height: "28px", "border-radius": "6px", cursor: "pointer" }}
                  />
                </Flex>
              </div>

              <div>
                <div style={{ "font-weight": 500, "margin-bottom": "8px", "font-size": "13px" }}>
                  {t("明暗与紧凑算法", "Algorithms")}
                </div>
                <Flex vertical gap="small">
                  <Segmented
                    block
                    value={themeMode()}
                    onChange={(v) => setThemeMode(v as "light" | "dark" | "system")}
                    options={[
                      { label: t("默认亮色", "Default"), value: "light" },
                      { label: t("暗色算法", "Dark"), value: "dark" },
                      { label: t("跟随系统", "System"), value: "system" },
                    ]}
                  />
                  <Segmented
                    block
                    value={compactMode() ? "compact" : "normal"}
                    onChange={(v) => setCompactMode(v === "compact")}
                    options={[
                      { label: t("常规间距", "Default Density"), value: "normal" },
                      { label: t("紧凑算法 (Compact)", "Compact Algorithm"), value: "compact" },
                    ]}
                  />
                </Flex>
              </div>

              <div>
                <div style={{ "font-weight": 500, "margin-bottom": "8px", "font-size": "13px" }}>
                  {t("圆角半径", "Border Radius")}
                </div>
                <Segmented
                  block
                  value={borderRadius()}
                  onChange={(v) => setBorderRadius(Number(v))}
                  options={[
                    { label: "0px", value: 0 },
                    { label: "4px", value: 4 },
                    { label: "6px", value: 6 },
                    { label: "8px", value: 8 },
                    { label: "12px", value: 12 },
                  ]}
                />
              </div>

              <div>
                <div style={{ "font-weight": 500, "margin-bottom": "8px", "font-size": "13px" }}>
                  {t("全局尺寸与语言", "Size & Locale")}
                </div>
                <Flex gap="small" wrap>
                  <Segmented
                    value={componentSize()}
                    onChange={(v) => setComponentSize(v as "small" | "middle" | "large")}
                    options={["small", "middle", "large"]}
                  />
                  <Segmented
                    value={lang()}
                    onChange={(v) => setLang(v as "zh" | "en")}
                    options={[
                      { label: "中文简体", value: "zh" },
                      { label: "English", value: "en" },
                    ]}
                  />
                </Flex>
              </div>
            </Flex>
          </Card>
        </div>

        <div class="site-bento-span-6">
          <Flex vertical gap="middle">
            <Card title={t("实时预览", "Live Preview")}>
              <Flex vertical gap="middle">
                <Space wrap size="small">
                  <Button type="primary">{t("确定", "Primary")}</Button>
                  <Button>{t("取消", "Default")}</Button>
                  <Button type="dashed">{t("虚线", "Dashed")}</Button>
                  <Tag color="primary">{t("主色标签", "Primary Tag")}</Tag>
                </Space>
                <Steps
                  size="small"
                  current={1}
                  items={[
                    { title: t("令牌", "Tokens") },
                    { title: t("预览", "Preview") },
                    { title: t("导出", "Export") },
                  ]}
                />
                <Alert
                  type="success"
                  showIcon
                  title={t("已通过 HSV 算法自动推导 hover / active / bg / border 衍生色", "Derived hover / active / bg / border via Antd HSV algorithm")}
                />
                <Flex align="center" gap="middle">
                  <Avatar.Group max={{ count: 3 }}>
                    <Avatar styles={{ root: { background: "#1677ff" } }}>A</Avatar>
                    <Avatar styles={{ root: { background: "#722ed1" } }}>B</Avatar>
                    <Avatar styles={{ root: { background: "#13c2c2" } }}>C</Avatar>
                    <Avatar styles={{ root: { background: "#fa8c16" } }}>D</Avatar>
                  </Avatar.Group>
                  <Badge status="processing" text={t("CSS 变量已生效", "CSS variables active")} />
                </Flex>
              </Flex>
            </Card>

            <Card
              title={t("配置代码", "Generated Config")}
              extra={
                <Button
                  size="small"
                  icon={<CopyIcon size={13} />}
                  onClick={async () => {
                    const ok = await copyToClipboard(generatedCode());
                    if (ok) message.success(t("配置已复制", "Config copied"));
                  }}
                >
                  {t("复制", "Copy")}
                </Button>
              }
            >
              <pre class="site-code-block" style={{ margin: 0 }}>
                <code>{generatedCode()}</code>
              </pre>
            </Card>
          </Flex>
        </div>
      </div>

      <Divider />
    </div>
  );
}
