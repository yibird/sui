import { Alert, Card, Divider, Tag } from "@sui";
import { t } from "../state";

export function DocsIntroPage(props: { section: string }) {
  return (
    <article class="site-prose">
      <div class="site-page-header">
        <Tag color="blue" bordered={false}>{t("文档", "Documentation")}</Tag>
        <h1 class="site-page-title">
          {props.section === "installation" && t("安装与按需加载", "Installation & Tree-Shaking")}
          {props.section === "config-provider" && t("ConfigProvider 全局配置与主题", "ConfigProvider & Theming")}
          {props.section === "semantic" && t("语义化 classes / styles", "Semantic Classes & Styles")}
          {props.section === "i18n" && t("国际化 (zh_CN / en_US)", "Internationalization")}
          {props.section === "introduction" && t("介绍", "Introduction")}
        </h1>
        <p class="site-page-desc">
          {t(
            "sui 是一个基于 SolidJS 2.x + Less + CSS 变量 的 Ant Design 5 风格组件库：视觉规范、交互动效与行为逻辑全面对齐 Antd 5。",
            "sui is a SolidJS 2.x component library styled and engineered after Ant Design 5.x with Less stylesheets and CSS custom properties."
          )}
        </p>
      </div>

      {props.section === "introduction" && (
        <>
          <p>
            {t(
              "采用单仓库结构（components/ 下包含所有组件，_utils/ 与 _hooks/ 存放共享工具与响应式 Hooks），同时支持按需加载与全局语义化覆盖。",
              "Structured as a single-repository library with components/, _utils/, and _hooks/, supporting automatic on-demand CSS imports and semantic slot customization."
            )}
          </p>
          <h2>{t("核心特性", "Key Features")}</h2>
          <ul>
            <li>{t("Ant Design 5.x 视觉与交互：拂晓蓝主色、13 套预设色板、HSV 10 阶色板算法、点击波纹、双汉字自动空格、4 点旋转 Spin、3D 折角 Ribbon、实心状态图标。", "Antd 5.x fidelity: Daybreak Blue, 13 preset palettes, HSV 10-step palette derivation, click waves, two-Chinese-char auto spacing, 4-dot Spin, folded Ribbon, filled icons.")}</li>
            <li>{t("SolidJS 2.0 细粒度响应式：使用新版 createEffect(compute, apply)、onSettled、merge、omit 与 @solidjs/web。", "SolidJS 2.0 native: split createEffect, onSettled, merge/omit, and @solidjs/web.")}</li>
            <li>{t("全组件语义化插槽：每个组件均支持 class、style、classes、styles，支持局部与全局覆盖。", "Semantic slots everywhere: every component exposes class, style, classes, and styles.")}</li>
            <li>{t("现代化 Web 标准：原生 <dialog> Top Layer 抽屉、popover='manual' 全局消息、CSS Grid 固有高度动画。", "Modern web standards: native <dialog> drawers, popover='manual' messages, intrinsic CSS grid transitions.")}</li>
          </ul>
          <Divider />
          <Alert
            type="info"
            showIcon
            title={t("当前为第一轮实现，包含 23 个核心组件", "First release includes 23 core components")}
            description="Avatar, Button, Card, Empty, Divider, FloatButton, Flex, Grid, Layout, Space, Splitter, Breadcrumb, Steps, Badge, Collapse, Descriptions, Segmented, Tag, Alert, Drawer, Message, Spin, Watermark."
          />
        </>
      )}

      {props.section === "installation" && (
        <>
          <h2>{t("安装依赖", "Install")}</h2>
          <pre class="site-code-block">
            <code>pnpm add sui solid-js @solidjs/web</code>
          </pre>
          <h2>{t("全量引入", "Standard Import")}</h2>
          <pre class="site-code-block">
            <code>{`import { Button, Card, ConfigProvider, zhCN } from "sui";
import "sui/style.css";`}</code>
          </pre>
          <h2>{t("按需加载", "On-Demand Import")}</h2>
          <p>{t("每个组件入口会自动引入对应拆分后的 CSS 文件，实现开箱即用按需加载。", "Every component entry auto-imports its own split stylesheet for zero-config tree-shaking.")}</p>
          <pre class="site-code-block">
            <code>{`import Button from "sui/button";
import Card from "sui/card";
import zhCN from "sui/locale/zh_CN";`}</code>
          </pre>
        </>
      )}

      {props.section === "config-provider" && (
        <>
          <p>{t("支持 Antd 5 同款 algorithm（default / dark / compact）、HSV token、wave 开关及组件级 autoInsertSpace / classes / styles。", "Supports Antd 5 algorithms (default / dark / compact), HSV tokens, wave config, and per-component semantic defaults.")}</p>
          <pre class="site-code-block">
            <code>{`import { ConfigProvider, zhCN } from "sui";

<ConfigProvider
  global
  locale={zhCN}
  wave={{ disabled: false }}
  theme={{
    algorithm: ["default", "compact"], // or "dark"
    token: {
      colorPrimary: "#1677ff",
      borderRadius: 6,
    },
  }}
  button={{
    autoInsertSpace: true,
    styles: { content: { fontWeight: 500 } },
  }}
>
  <App />
</ConfigProvider>`}</code>
          </pre>
        </>
      )}

      {props.section === "semantic" && (
        <>
          <p>{t("每个组件均通过 resolveSemantic() 合并 ConfigProvider 全局默认样式与组件局部 class / style / classes / styles。", "Every component merges global ConfigProvider defaults with local class, style, classes, and styles via resolveSemantic().")}</p>
          <pre class="site-code-block">
            <code>{`<Card
  title="Semantic Card"
  classes={{ root: "my-card", header: "my-card-header", body: "my-card-body" }}
  styles={{ root: { borderColor: "var(--sui-primary)" } }}
>
  Content
</Card>`}</code>
          </pre>
          <Card size="small" title={t("合并优先级", "Merge Precedence")}>
            <code>ConfigProvider class/style → ConfigProvider classes/styles → props.class/style → props.classes/styles</code>
          </Card>
        </>
      )}

      {props.section === "i18n" && (
        <>
          <p>{t("内置简体中文（zhCN）与英文（enUS）语言包，实时切换所有内置文案与无障碍标签。", "Built-in Simplified Chinese (zhCN) and English (enUS) locale packs covering visible text and ARIA labels.")}</p>
          <pre class="site-code-block">
            <code>{`import { ConfigProvider, zhCN, enUS } from "sui";

<ConfigProvider locale={lang() === "zh" ? zhCN : enUS}>
  <App />
</ConfigProvider>`}</code>
          </pre>
        </>
      )}
    </article>
  );
}
