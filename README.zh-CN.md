<p align="center">
  <a href="https://yibird.github.io/sui/" target="_blank" rel="noopener noreferrer">
    <img src="./site/public/logo.svg" alt="sui logo" width="84" height="84" />
  </a>
</p>

<h1 align="center">sui</h1>

<p align="center">
  基于 <strong>SolidJS 2.x</strong> + <strong>Less</strong> + <strong>CSS 变量</strong> 构建的组件库 —— 对齐 Ant Design / Antdv Next 的 API、交互与视觉规范，内置亮/暗/紧凑主题与语义化 <code>classes</code> / <code>styles</code>。
</p>

<p align="center">
  <a href="https://yibird.github.io/sui/"><strong>官方网站（GitHub Pages）</strong></a>
  ·
  <a href="https://yibird.github.io/sui/#/components/button">组件总览</a>
  ·
  <a href="https://yibird.github.io/sui/#/themes">主题定制器</a>
  ·
  <a href="https://github.com/yibird/sui/issues">问题反馈</a>
</p>

<p align="center">
  <img alt="Version" src="https://img.shields.io/badge/version-0.1.0-52c41a" />
  <img alt="SolidJS" src="https://img.shields.io/badge/SolidJS-2.x-2c4f7c" />
  <img alt="License" src="https://img.shields.io/badge/license-MIT-blue" />
</p>

<p align="center">
  <a href="./README.md">English</a> | 简体中文
</p>

---

## 官网与文档

- **官方文档（GitHub Pages）**：<https://yibird.github.io/sui/>
- **安装与按需加载**：<https://yibird.github.io/sui/#/docs/installation>
- **全局配置与主题**：<https://yibird.github.io/sui/#/docs/config-provider>
- **语义化 `classes` / `styles`**：<https://yibird.github.io/sui/#/docs/semantic>
- **国际化 (zh_CN / en_US)**：<https://yibird.github.io/sui/#/docs/i18n>

## 特性

- **原生 SolidJS 2.x**：细粒度响应式驱动，无 React/Vue 兼容层开销。
- **对齐 Antdv Next v1.8.7**：覆盖通用、布局、导航、数据录入、数据展示、反馈与其他共 71 个组件文档，API、行为逻辑、无障碍与动画全面对齐。
- **灵活的主题与 Token 体系**：内置 `default` / `dark` / `compact` 算法、`--s-*` CSS 变量与动态 `prefixCls`（默认 `s-`，运行时自动同步样式规则）。
- **语义化定制**：所有组件均支持对象或函数形式的 `classes` / `styles`，并与 `ConfigProvider` 全局配置无缝合并。
- **开箱即用按需加载**：每个组件入口自动引入拆分后的 CSS 文件，配合 ESM 导出获得良好的 Tree-Shaking。
- **内置国际化**：提供简体中文（`zh_CN`）与英文（`en_US`）语言包，涵盖内置文案与 ARIA 标签。

## 安装

```bash
pnpm add @s-design/sui solid-js @solidjs/web
```

> 对等依赖：`solid-js >= 2.0.0`、`@solidjs/web >= 2.0.0`。

## 快速上手

### 全量引入

```tsx
import { Button, Card, ConfigProvider, zhCN } from "@s-design/sui";
import "@s-design/sui/style.css";

export function App() {
  return (
    <ConfigProvider
      global
      locale={zhCN}
      theme={{
        algorithm: ["default"],
        token: {
          colorPrimary: "#1677ff",
          borderRadius: 6,
        },
      }}
    >
      <Card title="欢迎使用 sui">
        <Button type="primary">开始使用</Button>
      </Card>
    </ConfigProvider>
  );
}
```

### 按需加载

每个组件子路径都会自动引入对应的拆分样式：

```tsx
import Button from "@s-design/sui/button";
import Card from "@s-design/sui/card";
import zhCN from "@s-design/sui/locale/zh_CN";
```

### 语义化 `classes` / `styles`

```tsx
<Card
  title="Semantic Card"
  classes={{
    root: "my-card",
    header: "my-card-header",
    body: "my-card-body",
  }}
  styles={{
    root: { borderColor: "var(--s-primary)" },
  }}
>
  Content
</Card>
```

合并优先级：

```text
ConfigProvider class/style -> ConfigProvider classes/styles -> props.class/style -> props.classes/styles
```

## 组件总览

| 分类     | 数量 | 组件                                                                                                                                                                         |
| -------- | :--: | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 通用     |  4   | Button、FloatButton、Icon（文档）、Typography                                                                                                                                |
| 布局     |  7   | Divider、Flex、Grid、Layout、Space、Splitter、Masonry                                                                                                                        |
| 导航     |  7   | Anchor、Breadcrumb、Dropdown、Menu、Pagination、Steps、Tabs                                                                                                                  |
| 数据录入 |  18  | AutoComplete、Cascader、Checkbox、ColorPicker、DatePicker、Form、Input、InputNumber、Mentions、Radio、Rate、Select、Slider、Switch、TimePicker、Transfer、TreeSelect、Upload |
| 数据展示 |  20  | Avatar、Badge、Calendar、Card、Carousel、Collapse、Descriptions、Empty、Image、Listy、Popover、QRCode、Segmented、Statistic、Table、Tag、Timeline、Tooltip、Tour、Tree       |
| 反馈     |  11  | Alert、Drawer、Message、Modal、Notification、Popconfirm、Progress、Result、Skeleton、Spin、Watermark                                                                         |
| 其他     |  4   | Affix、App、BorderBeam、ConfigProvider                                                                                                                                       |

## 目录结构

```text
sui/
├── src/        # 组件库源码、Hooks、工具函数、内部图标、样式与语言包
├── tests/      # Vitest + happy-dom 单元测试、对齐测试与性能测试
├── scripts/    # 构建辅助脚本
└── site/       # 独立文档站点项目（拥有独立的 package.json）
```

## 本地开发

### 组件库（根目录）

```bash
pnpm install
pnpm build       # 构建 ESM 产物、拆分 CSS 与 .d.ts 类型声明
pnpm typecheck   # TypeScript 类型检查
pnpm lint        # Lint 检查
pnpm test        # 运行 Vitest 测试套件
pnpm check:pkg   # 使用 publint 校验包导出规范
```

### 文档站点（`site/`）

```bash
cd site
pnpm install
pnpm dev         # 启动本地文档预览（http://localhost:5179）
pnpm typecheck   # TypeScript 类型检查
pnpm lint        # Lint 检查
pnpm test        # 运行文档站测试
pnpm build       # 构建静态站点至 site/dist
```

## 开源协议

[MIT](./LICENSE) © 2026 zchengfeng
