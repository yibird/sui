<p align="center">
  <a href="https://yibird.github.io/sui/" target="_blank" rel="noopener noreferrer">
    <img src="./site/public/logo.svg" alt="sui logo" width="84" height="84" />
  </a>
</p>

<h1 align="center">sui</h1>

<p align="center">
  A component library built with <strong>SolidJS 2.x</strong>, <strong>Less</strong>, and <strong>CSS custom properties</strong> — featuring Ant Design / Antdv Next APIs, light/dark/compact themes, and semantic <code>classes</code> / <code>styles</code>.
</p>

<p align="center">
  <a href="https://yibird.github.io/sui/"><strong>Documentation (GitHub Pages)</strong></a>
  ·
  <a href="https://yibird.github.io/sui/#/components/button">Components</a>
  ·
  <a href="https://yibird.github.io/sui/#/themes">Theme Customizer</a>
  ·
  <a href="https://github.com/yibird/sui/issues">Issues</a>
</p>

<p align="center">
  <img alt="Version" src="https://img.shields.io/badge/version-0.1.0-52c41a" />
  <img alt="SolidJS" src="https://img.shields.io/badge/SolidJS-2.x-2c4f7c" />
  <img alt="License" src="https://img.shields.io/badge/license-MIT-blue" />
</p>

<p align="center">
  English | <a href="./README.zh-CN.md">简体中文</a>
</p>

---

## Documentation

- **Website (GitHub Pages)**: <https://yibird.github.io/sui/>
- **Installation & Tree-Shaking**: <https://yibird.github.io/sui/#/docs/installation>
- **ConfigProvider & Theming**: <https://yibird.github.io/sui/#/docs/config-provider>
- **Semantic `classes` / `styles`**: <https://yibird.github.io/sui/#/docs/semantic>
- **Internationalization**: <https://yibird.github.io/sui/#/docs/i18n>

## Features

- **SolidJS 2.x Native**: Fine-grained reactivity with zero React/Vue compatibility layer overhead.
- **Antdv Next v1.8.7 Parity**: Covers 71 documented components across General, Layout, Navigation, Data Entry, Data Display, Feedback, and Other categories with aligned APIs, behavior, ARIA accessibility, and animations.
- **Theming & Design Tokens**: Built-in `default`, `dark`, and `compact` algorithms powered by `--s-*` CSS variables and dynamic `prefixCls` (defaults to `s-`, synced at runtime).
- **Semantic Customization**: Every component supports `classes` and `styles` (object or callback) merged seamlessly with global `ConfigProvider` defaults.
- **Tree-Shakable ESM & Split CSS**: Each component entry ships its own stylesheet for on-demand loading.
- **Built-in i18n**: Ships `zh_CN` and `en_US` locale packs covering built-in copy and accessibility labels.

## Installation

```bash
pnpm add @s-design/sui solid-js @solidjs/web
```

> Peer dependencies: `solid-js >= 2.0.0` and `@solidjs/web >= 2.0.0`.

## Usage

### Standard Import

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
      <Card title="Welcome to sui">
        <Button type="primary">Get Started</Button>
      </Card>
    </ConfigProvider>
  );
}
```

### On-Demand Import

Each component subpath automatically imports its corresponding split CSS bundle:

```tsx
import Button from "@s-design/sui/button";
import Card from "@s-design/sui/card";
import enUS from "@s-design/sui/locale/en_US";
```

### Semantic `classes` / `styles`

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

Merge precedence:

```text
ConfigProvider class/style -> ConfigProvider classes/styles -> props.class/style -> props.classes/styles
```

## Components Overview

| Category     | Count | Components                                                                                                                                                                   |
| ------------ | :---: | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| General      |   4   | Button, FloatButton, Icon (docs), Typography                                                                                                                                 |
| Layout       |   7   | Divider, Flex, Grid, Layout, Space, Splitter, Masonry                                                                                                                        |
| Navigation   |   7   | Anchor, Breadcrumb, Dropdown, Menu, Pagination, Steps, Tabs                                                                                                                  |
| Data Entry   |  18   | AutoComplete, Cascader, Checkbox, ColorPicker, DatePicker, Form, Input, InputNumber, Mentions, Radio, Rate, Select, Slider, Switch, TimePicker, Transfer, TreeSelect, Upload |
| Data Display |  20   | Avatar, Badge, Calendar, Card, Carousel, Collapse, Descriptions, Empty, Image, Listy, Popover, QRCode, Segmented, Statistic, Table, Tag, Timeline, Tooltip, Tour, Tree       |
| Feedback     |  11   | Alert, Drawer, Message, Modal, Notification, Popconfirm, Progress, Result, Skeleton, Spin, Watermark                                                                         |
| Other        |   4   | Affix, App, BorderBeam, ConfigProvider                                                                                                                                       |

## Project Structure

```text
sui/
├── src/        # Component library source code, hooks, utils, icons, styles, and locales
├── tests/      # Vitest + happy-dom unit, parity, and performance test suite
├── scripts/    # Build helper scripts
└── site/       # Standalone documentation site (independent package.json)
```

## Development

### Component Library (root)

```bash
pnpm install
pnpm build       # Build ESM library, split CSS, and .d.ts bundles
pnpm typecheck   # TypeScript type checking
pnpm lint        # Lint source and test files
pnpm test        # Run Vitest suite
pnpm check:pkg   # Validate published package exports with publint
```

### Documentation Site (`site/`)

```bash
cd site
pnpm install
pnpm dev         # Start local dev server (http://localhost:5179)
pnpm typecheck   # TypeScript type checking
pnpm lint        # Lint docs site files
pnpm test        # Run docs site tests
pnpm build       # Build static site to site/dist
```

## License

[MIT](./LICENSE) © 2026 zchengfeng
