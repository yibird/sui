import { createSignal } from "solid-js";
import {
  Alert,
  Avatar,
  Badge,
  Button,
  Card,
  Collapse,
  Descriptions,
  Divider,
  Drawer,
  Empty,
  Flex,
  message,
  Segmented,
  Space,
  Spin,
  Steps,
  Tag,
  Watermark,
} from "@s-design/sui";
import { BellIcon, CheckIcon, CopyIcon, SparklesIcon } from "@icons";
import { copyToClipboard } from "../utils";
import { navigate, t } from "../state";

export function HomePage() {
  const [drawerOpen, setDrawerOpen] = createSignal(false);
  const [range, setRange] = createSignal("7d");
  const [step, setStep] = createSignal(1);
  const [spinDemo, setSpinDemo] = createSignal(false);
  const [copiedInstall, setCopiedInstall] = createSignal(false);

  const handleCopyInstall = async () => {
    const ok = await copyToClipboard("pnpm add @s-design/sui solid-js @solidjs/web");
    if (ok) {
      setCopiedInstall(true);
      message.success(t("安装命令已复制", "Install command copied"));
      setTimeout(() => setCopiedInstall(false), 1800);
    }
  };

  return (
    <div class="site-home">
      <section class="site-hero">
        <Tag color="primary" bordered={false}>
          SolidJS 2.0 + Ant Design 5.x Style
        </Tag>
        <h1 class="site-hero-title">
          {t(
            "为 SolidJS 2.0 打造的 Ant Design 风格组件库",
            "Ant Design 5 aesthetics for SolidJS 2.0."
          )}
        </h1>
        <p class="site-hero-desc">
          {t(
            "严格对齐 Ant Design 5.x 的视觉规范、色彩算法、交互动效与组件行为，内置语义化 classes / styles、ConfigProvider 全局主题与中英国际化。",
            "Built to match Ant Design 5.x design tokens, HSV palette generation, click waves, and component behaviors — powered by SolidJS 2.0 with semantic slots and zh/en i18n."
          )}
        </p>

        <Space size="middle" wrap>
          <Button
            type="primary"
            size="large"
            onClick={() => navigate({ kind: "docs", section: "installation" })}
          >
            {t("开始使用", "Get Started")}
          </Button>
          <Button size="large" onClick={() => navigate({ kind: "component", name: "button" })}>
            {t("浏览组件", "Browse Components")}
          </Button>
        </Space>

        <div>
          <button type="button" class="site-install-pill" onClick={handleCopyInstall}>
            <span>$ pnpm add @s-design/sui solid-js @solidjs/web</span>
            {copiedInstall() ? <CheckIcon size={13} /> : <CopyIcon size={13} />}
          </button>
        </div>
      </section>

      {/* Live interactive Bento Showcase using real Antd-styled sui components */}
      <div class="site-bento-grid">
        <div class="site-bento-span-4">
          <Card
            title={t("发布流程", "Release Pipeline")}
            extra={<Badge status="processing" text={t("进行中", "Active")} />}
            styles={{ root: { height: "100%" } }}
          >
            <Steps
              direction="vertical"
              size="small"
              current={step()}
              onChange={setStep}
              items={[
                {
                  title: t("令牌校准", "Design Tokens"),
                  description: t("Antd 5 HSV 色板与算法", "Antd 5 HSV palette & algorithms"),
                },
                {
                  title: t("组件构建", "Component Build"),
                  description: t("55 个按需加载入口", "55 tree-shakeable entries"),
                },
                {
                  title: t("线上发布", "Production Ship"),
                  description: t("自动化测试验证", "Verified with Vitest"),
                },
              ]}
            />
          </Card>
        </div>

        <div class="site-bento-span-8">
          <Badge.Ribbon text={t("Antd 5 风格", "Antd 5")}>
            <Card
              title={t("工作区概览", "Workspace Snapshot")}
              styles={{ root: { height: "100%" } }}
            >
              <Flex vertical gap="middle">
                <Flex justify="space-between" align="center" wrap gap="middle">
                  <Avatar.Group max={{ count: 4 }}>
                    <Avatar styles={{ root: { background: "#1677ff" } }}>LN</Avatar>
                    <Avatar styles={{ root: { background: "#722ed1" } }}>WZ</Avatar>
                    <Avatar styles={{ root: { background: "#13c2c2" } }}>KC</Avatar>
                    <Avatar styles={{ root: { background: "#52c41a" } }}>SY</Avatar>
                    <Avatar styles={{ root: { background: "#fa8c16" } }}>JM</Avatar>
                    <Avatar styles={{ root: { background: "#eb2f96" } }}>RX</Avatar>
                  </Avatar.Group>
                  <Segmented
                    size="small"
                    value={range()}
                    onChange={(v) => setRange(String(v))}
                    options={[
                      { label: "7D", value: "7d" },
                      { label: "30D", value: "30d" },
                      { label: "1Y", value: "1y" },
                    ]}
                  />
                </Flex>
                <Space wrap size="small">
                  <Tag color="green">{t("按需加载", "On-Demand")}</Tag>
                  <Tag color="geekblue">{t("语义插槽", "Semantic Slots")}</Tag>
                  <Tag color="purple">
                    {range() === "7d" ? "98.4%" : range() === "30d" ? "99.1%" : "99.6%"}
                  </Tag>
                  <Tag color="#f50">#f50</Tag>
                </Space>

                <Divider size="small" />

                <Descriptions
                  column={3}
                  size="small"
                  items={[
                    { key: "fw", label: t("核心", "Core"), children: "SolidJS 2.0.6" },
                    { key: "style", label: t("规范", "System"), children: "Ant Design 5.x" },
                    { key: "i18n", label: t("语言", "Locale"), children: "zh_CN / en_US" },
                  ]}
                />

                <Alert
                  type="info"
                  showIcon
                  title={t(
                    "点击按钮感受 Antd 水波纹，点击右上角切换拂晓蓝、极光绿、紧凑/深色模式。",
                    "Click buttons for the Antd wave effect, or switch theme colors & modes from the header."
                  )}
                />
              </Flex>
            </Card>
          </Badge.Ribbon>
        </div>

        <div class="site-bento-span-6">
          <Card
            title={t("快速交互面板", "Interactive Controls")}
            styles={{ root: { height: "100%" } }}
          >
            <Flex vertical gap="middle">
              <Space wrap size="small">
                <Button
                  type="primary"
                  icon={<SparklesIcon size={14} />}
                  onClick={() => message.success(t("操作已完成", "Action succeeded"))}
                >
                  {t("确定", "Confirm")}
                </Button>
                <Button onClick={() => setDrawerOpen(true)}>{t("抽屉", "Open Drawer")}</Button>
                <Badge count={5}>
                  <Button icon={<BellIcon size={14} />}>{t("通知", "Alerts")}</Button>
                </Badge>
                <Button
                  type="dashed"
                  onClick={() => {
                    setSpinDemo(true);
                    setTimeout(() => setSpinDemo(false), 1400);
                  }}
                >
                  {t("加载", "Spin Demo")}
                </Button>
              </Space>

              <Spin spinning={spinDemo()} tip={t("正在刷新视图...", "Refreshing...")}>
                <Collapse
                  accordion
                  defaultActiveKey="a"
                  items={[
                    {
                      key: "a",
                      label: t("Ant Design 5.x 一致性", "Ant Design 5.x Fidelity"),
                      children: t(
                        "涵盖拂晓蓝主色、13 套预设色板、HSV 衍生算法、四点旋转 Spin、折叠角标 Ribbon、实心状态图标、双汉字自动空格及点击波纹。",
                        "Daybreak Blue, 13 preset palettes, HSV color derivation, 4-dot Spin, folded 3D Ribbon, filled icons, autoInsertSpace, and wave ripples."
                      ),
                    },
                    {
                      key: "b",
                      label: t("全局语义化定制", "Global Semantic Overrides"),
                      children: t(
                        "每个组件均支持 class / style / classes / styles，也可通过 ConfigProvider 批量下发默认插槽样式。",
                        "Apply classes and styles per instance or globally through ConfigProvider."
                      ),
                    },
                  ]}
                />
              </Spin>
            </Flex>
          </Card>
        </div>

        <div class="site-bento-span-6">
          <Watermark content={["sui Design", "Antd 5 Style"]}>
            <Card
              title={t("水印与空状态", "Watermark & Empty")}
              styles={{ root: { height: "100%" } }}
            >
              <Empty image={Empty.PRESENTED_IMAGE_SIMPLE}>
                <Button type="primary" size="small" onClick={() => navigate({ kind: "themes" })}>
                  {t("前往主题定制器", "Open Theme Customizer")}
                </Button>
              </Empty>
            </Card>
          </Watermark>
        </div>
      </div>

      <Drawer
        open={drawerOpen()}
        title={t("快速抽屉预览", "Basic Drawer")}
        onClose={() => setDrawerOpen(false)}
        footer={
          <>
            <Button onClick={() => setDrawerOpen(false)}>{t("取消", "Cancel")}</Button>
            <Button
              type="primary"
              onClick={() => {
                setDrawerOpen(false);
                navigate({ kind: "component", name: "drawer" });
              }}
            >
              {t("查看 Drawer 文档", "View Drawer Docs")}
            </Button>
          </>
        }
      >
        <p style={{ margin: "0 0 12px" }}>
          {t(
            "采用 Antd 5 默认 378px 宽度与标题前置 × 关闭按钮，底层基于浏览器原生 <dialog> Top Layer 实现。",
            "Matches Antd 5 default 378px width and start-aligned × close button, backed by native top-layer <dialog>."
          )}
        </p>
      </Drawer>
    </div>
  );
}
