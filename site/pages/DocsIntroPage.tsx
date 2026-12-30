import { Card, Tag } from "@s-design/sui";
import { CodeBlock } from "../components/CodeBlock";
import { t } from "../state";

export function DocsIntroPage(props: { section: string }) {
  return (
    <article class="site-prose">
      <div class="site-page-header">
        <Tag color="primary" bordered={false}>
          {t("文档", "Documentation")}
        </Tag>
        <h1 class="site-page-title">
          {props.section === "installation" && t("安装与按需加载", "Installation & Tree-Shaking")}
          {props.section === "config-provider" &&
            t("ConfigProvider 全局配置与主题", "ConfigProvider & Theming")}
          {props.section === "semantic" &&
            t("语义化 classes / styles", "Semantic Classes & Styles")}
          {props.section === "i18n" && t("国际化 (zh_CN / en_US)", "Internationalization")}
        </h1>
        <p class="site-page-desc">
          {t(
            "sui 是一个基于 SolidJS 2.x + Less + CSS 变量 的 Ant Design 5 风格组件库：视觉规范、交互动效与行为逻辑全面对齐 Antd 5。",
            "sui is a SolidJS 2.x component library styled and engineered after Ant Design 5.x with Less stylesheets and CSS custom properties."
          )}
        </p>
      </div>

      {props.section === "installation" && (
        <>
          <h2 id="install-deps">{t("安装依赖", "Install")}</h2>
          <CodeBlock lang="bash" code="pnpm add @s-design/sui solid-js @solidjs/web" />
          <h2 id="standard-import">{t("全量引入", "Standard Import")}</h2>
          <CodeBlock
            code={`import { Button, Card, ConfigProvider, zhCN } from "@s-design/sui";
import "@s-design/sui/style.css";`}
          />
          <h2 id="on-demand">{t("按需加载", "On-Demand Import")}</h2>
          <p>
            {t(
              "每个组件入口会自动引入对应拆分后的 CSS 文件，实现开箱即用按需加载。",
              "Every component entry auto-imports its own split stylesheet for zero-config tree-shaking."
            )}
          </p>
          <CodeBlock
            code={`import Button from "@s-design/sui/button";
import Card from "@s-design/sui/card";
import zhCN from "@s-design/sui/locale/zh_CN";`}
          />
        </>
      )}

      {props.section === "config-provider" && (
        <>
          <p>
            {t(
              "支持 Antd 6 同款 algorithm（default / dark / compact）、HSV token、--s-* CSS 变量、动态 prefixCls（默认 s-，运行时自动同步样式规则）、wave 开关及组件级 autoInsertSpace / classes / styles。",
              "Supports Antd 6 algorithms (default / dark / compact), HSV tokens, --s-* CSS variables, dynamic prefixCls (default s-, auto-rewriting stylesheet rules at runtime), wave config, and per-component semantic defaults."
            )}
          </p>
          <CodeBlock
            code={`import { ConfigProvider, zhCN } from "@s-design/sui";

<ConfigProvider
  global
  prefixCls="s"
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
</ConfigProvider>`}
          />
        </>
      )}

      {props.section === "semantic" && (
        <>
          <p>
            {t(
              "每个组件均通过 resolveSemantic() 合并 ConfigProvider 全局默认样式与组件局部 class / style / classes / styles。",
              "Every component merges global ConfigProvider defaults with local class, style, classes, and styles via resolveSemantic()."
            )}
          </p>
          <CodeBlock
            code={`<Card
  title="Semantic Card"
  classes={{ root: "my-card", header: "my-card-header", body: "my-card-body" }}
  styles={{ root: { borderColor: "var(--s-primary)" } }}
>
  Content
</Card>`}
          />
          <Card size="small" title={t("合并优先级", "Merge Precedence")}>
            <code>
              ConfigProvider class/style → ConfigProvider classes/styles → props.class/style →
              props.classes/styles
            </code>
          </Card>
        </>
      )}

      {props.section === "i18n" && (
        <>
          <p>
            {t(
              "内置简体中文（zhCN）与英文（enUS）语言包，实时切换所有内置文案与无障碍标签。",
              "Built-in Simplified Chinese (zhCN) and English (enUS) locale packs covering visible text and ARIA labels."
            )}
          </p>
          <CodeBlock
            code={`import { ConfigProvider, zhCN, enUS } from "@s-design/sui";

<ConfigProvider locale={lang() === "zh" ? zhCN : enUS}>
  <App />
</ConfigProvider>`}
          />
        </>
      )}
    </article>
  );
}
