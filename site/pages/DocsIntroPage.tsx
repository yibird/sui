import { Alert, Card, Divider, Tag } from "@sui";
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
              "采用单仓库结构（components/ 下包含所有组件，components/_utils/ 与 components/_hooks/ 存放共享工具与通用响应式 Hooks，表单绑定 Hook 位于 components/form/useFormItem.ts），同时支持按需加载与全局语义化覆盖。",
              "Structured as a single-repository library with components/, components/_utils/, and components/_hooks/ for shared utilities and generic hooks (with form binding isolated in components/form/useFormItem.ts), supporting automatic on-demand CSS imports and semantic slot customization."
            )}
          </p>
          <h2>{t("核心特性", "Key Features")}</h2>
          <ul>
            <li>
              {t(
                "Ant Design 5.x 视觉与交互：拂晓蓝主色、13 套预设色板、HSV 10 阶色板算法、点击波纹、双汉字自动空格、4 点旋转 Spin、3D 折角 Ribbon、实心状态图标。",
                "Antd 5.x fidelity: Daybreak Blue, 13 preset palettes, HSV 10-step palette derivation, click waves, two-Chinese-char auto spacing, 4-dot Spin, folded Ribbon, filled icons."
              )}
            </li>
            <li>
              {t(
                "SolidJS 2.0 细粒度响应式：使用新版 createEffect(compute, apply)、onSettled、merge、omit 与 @solidjs/web。",
                "SolidJS 2.0 native: split createEffect, onSettled, merge/omit, and @solidjs/web."
              )}
            </li>
            <li>
              {t(
                "全组件语义化插槽：每个组件均支持 class、style、classes、styles，支持局部与全局覆盖。",
                "Semantic slots everywhere: every component exposes class, style, classes, and styles."
              )}
            </li>
            <li>
              {t(
                "现代化 Web 标准：原生 <dialog> Top Layer 抽屉、popover='manual' 全局消息、CSS Grid 固有高度动画。",
                "Modern web standards: native <dialog> drawers, popover='manual' messages, intrinsic CSS grid transitions."
              )}
            </li>
          </ul>
          <Divider />
          <Alert
            type="info"
            showIcon
            title={t(
              "内置 70 个组件（对齐 Antdv-Next v1.8.7，Icon 作为独立图标包拆分）",
              "Includes 70 built-in components (aligned with Antdv-Next v1.8.7; Icon lives in a separate package)"
            )}
            description="General (3): Button, FloatButton, Typography · Layout (7): Divider, Flex, Grid, Layout, Masonry, Space, Splitter · Navigation (7): Anchor, Breadcrumb, Dropdown, Menu, Pagination, Steps, Tabs · Data Entry (18): AutoComplete, Cascader, Checkbox, ColorPicker, DatePicker, Form, Input, InputNumber, Mentions, Radio, Rate, Select, Slider, Switch, TimePicker, Transfer, TreeSelect, Upload · Data Display (20): Avatar, Badge, Calendar, Card, Carousel, Collapse, Descriptions, Empty, Image, Listy, Popover, QRCode, Segmented, Statistic, Table, Tag, Timeline, Tooltip, Tour, Tree · Feedback (11): Alert, Drawer, Message, Modal, Notification, Popconfirm, Progress, Result, Skeleton, Spin, Watermark · Other (4): Affix, App, BorderBeam, ConfigProvider."
          />
        </>
      )}

      {props.section === "installation" && (
        <>
          <h2>{t("安装依赖", "Install")}</h2>
          <CodeBlock lang="bash" code="pnpm add sui solid-js @solidjs/web" />
          <h2>{t("全量引入", "Standard Import")}</h2>
          <CodeBlock
            code={`import { Button, Card, ConfigProvider, zhCN } from "sui";
import "sui/style.css";`}
          />
          <h2>{t("按需加载", "On-Demand Import")}</h2>
          <p>
            {t(
              "每个组件入口会自动引入对应拆分后的 CSS 文件，实现开箱即用按需加载。",
              "Every component entry auto-imports its own split stylesheet for zero-config tree-shaking."
            )}
          </p>
          <CodeBlock
            code={`import Button from "sui/button";
import Card from "sui/card";
import zhCN from "sui/locale/zh_CN";`}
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
            code={`import { ConfigProvider, zhCN } from "sui";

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
            code={`import { ConfigProvider, zhCN, enUS } from "sui";

<ConfigProvider locale={lang() === "zh" ? zhCN : enUS}>
  <App />
</ConfigProvider>`}
          />
        </>
      )}
    </article>
  );
}
