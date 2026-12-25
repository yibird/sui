import { createSignal } from "solid-js";
import {
  Button,
  Flex,
  message,
  Segmented,
  Space,
  Switch,
  Tabs,
  Tag,
  Typography,
  type TabItemType,
} from "@sui";
import { BellIcon, FileTextIcon, PlusIcon, SparklesIcon, TrashIcon, UserIcon } from "_utils/icons";
import { t } from "../../state";
import type { ComponentDoc } from "../types";

function LifecycleCounter(props: { label: string }) {
  const [count, setCount] = createSignal(0);
  const [alive] = createSignal(new Date().toLocaleTimeString());
  return (
    <Flex vertical gap="small">
      <Space wrap align="center">
        <Tag color="blue">{props.label}</Tag>
        <Typography.Text type="secondary" style={{ "font-size": "12px" }}>
          {t("挂载时间：", "Mounted at: ")}
          {alive()}
        </Typography.Text>
      </Space>
      <Space align="center">
        <Button size="small" onClick={() => setCount((c) => c + 1)}>
          {t("局部计数 +1", "Increment")}
        </Button>
        <Tag>{`${t("当前值：", "Count: ")}${count()}`}</Tag>
      </Space>
    </Flex>
  );
}

export const tabsDoc: ComponentDoc = {
  name: "Tabs",
  slug: "tabs",
  category: "navigation",
  importName: "Tabs",
  subComponents: ["Tabs.TabPane"],
  title: { zh: "标签页", en: "Tabs" },
  description: {
    zh: "选项卡切换组件，提供线形、卡片与可编辑卡片三种形态，支持四向定位、溢出滚动下拉菜单、自定义指示条及完整键盘导航。",
    en: "Tabbed navigation supporting line, card, and editable-card styles, four placements, overflow scroll/menu handling, custom ink indicators, and keyboard navigation.",
  },
  whenToUse: {
    zh: [
      "需要将大量同级内容分组收纳，让用户在同一视图区域内按需切换浏览时。",
      '需要提供可动态新增与关闭的多文档工作区（type="editable-card"）时。',
      "需要在顶栏或侧栏展示横向/纵向切换导航，并处理窄容器溢出与自定义扩展操作区时。",
    ],
    en: [
      "When grouping peer-level views into switchable panels inside the same container.",
      'When building multi-document workspaces with add/remove tabs via type="editable-card".',
      "When horizontal or vertical navigation bars need overflow handling, extra actions, or custom ink bars.",
    ],
  },
  howToUse: {
    description: {
      zh: "推荐通过 items 数组配置标签项；如需声明式组合，也可使用 Tabs.TabPane 作为子元素。",
      en: "Pass tab definitions via the items prop (recommended), or compose declaratively with Tabs.TabPane children.",
    },
    code: `import { Tabs } from "sui";

export function App() {
  return (
    <Tabs
      defaultActiveKey="overview"
      items={[
        { key: "overview", label: "Overview", children: "Overview panel content." },
        { key: "metrics", label: "Metrics", children: "Metrics panel content." },
        { key: "logs", label: "Logs", children: "Logs panel content." },
      ]}
    />
  );
}`,
  },
  demos: [
    {
      id: "basic",
      title: { zh: "基础用法与禁用项", en: "Basic & Disabled Tab" },
      description: {
        zh: "通过 items 配置标签列表，设置 disabled: true 可禁用对应标签页并跳过键盘方向键焦点。",
        en: "Configure tabs via items; set disabled: true to prevent interaction and skip focus during arrow-key navigation.",
      },
      code: `import { message, Tabs } from "sui";

export function BasicTabsDemo() {
  return (
    <Tabs
      defaultActiveKey="overview"
      onChange={(key) => message.info("Switched to " + key)}
      items={[
        {
          key: "overview",
          label: "Overview",
          children: "Project summary, active milestones, and recent updates.",
        },
        {
          key: "members",
          label: "Members",
          disabled: true,
          children: "Disabled panel content.",
        },
        {
          key: "settings",
          label: "Settings",
          children: "Environment variables, notifications, and access rules.",
        },
      ]}
    />
  );
}`,
      render: () => (
        <Tabs
          defaultActiveKey="overview"
          onChange={(key) => message.info(`${t("切换到标签：", "Switched to: ")}${key}`)}
          items={[
            {
              key: "overview",
              label: t("概览", "Overview"),
              children: t(
                "展示项目摘要、关键里程碑与近期变更动态。",
                "Project summary, active milestones, and recent updates."
              ),
            },
            {
              key: "members",
              label: t("成员（禁用）", "Members"),
              disabled: true,
              children: t("禁用标签页内容。", "Disabled panel content."),
            },
            {
              key: "settings",
              label: t("设置", "Settings"),
              children: t(
                "配置环境变量、通知规则与访问权限。",
                "Environment variables, notifications, and access rules."
              ),
            },
          ]}
        />
      ),
    },
    {
      id: "icons-and-centered",
      title: { zh: "图标、居中与间距", en: "Icons, Centered & Gutter" },
      description: {
        zh: "通过 item.icon 添加前置图标，centered 控制导航居中对齐，tabBarGutter 自定义标签间距（px）。",
        en: "Add leading icons via item.icon, center the tab list with centered, and customize spacing in px with tabBarGutter.",
      },
      code: `import { createSignal } from "solid-js";
import { Flex, Segmented, Space, Switch, Tabs } from "sui";

export function IconsCenteredTabsDemo() {
  const [centered, setCentered] = createSignal(true);
  const [gutter, setGutter] = createSignal(32);

  return (
    <Flex vertical gap="middle">
      <Space wrap align="center">
        <span>centered:</span>
        <Switch checked={centered()} onChange={(v) => setCentered(v)} />
        <span>tabBarGutter:</span>
        <Segmented
          options={[
            { label: "16px", value: 16 },
            { label: "32px", value: 32 },
            { label: "56px", value: 56 },
          ]}
          value={gutter()}
          onChange={(v) => setGutter(Number(v))}
        />
      </Space>
      <Tabs
        centered={centered()}
        tabBarGutter={gutter()}
        items={[
          { key: "home", label: "Highlights", children: "Curated release notes and feature picks." },
          { key: "docs", label: "Documents", children: "Guides, architecture specs, and changelogs." },
          { key: "alerts", label: "Alerts", children: "Unread notifications and mentions." },
        ]}
      />
    </Flex>
  );
}`,
      render: () => {
        const [centered, setCentered] = createSignal(true);
        const [gutter, setGutter] = createSignal(32);
        return (
          <Flex vertical gap="middle">
            <Space wrap align="center">
              <span>{t("居中对齐：", "centered:")}</span>
              <Switch checked={centered()} onChange={(v) => setCentered(v)} />
              <span>{t("标签间距：", "tabBarGutter:")}</span>
              <Segmented
                options={[
                  { label: "16px", value: 16 },
                  { label: "32px", value: 32 },
                  { label: "56px", value: 56 },
                ]}
                value={gutter()}
                onChange={(v) => setGutter(Number(v))}
              />
            </Space>
            <Tabs
              centered={centered()}
              tabBarGutter={gutter()}
              items={[
                {
                  key: "home",
                  label: t("精选", "Highlights"),
                  icon: <SparklesIcon size={14} />,
                  children: t(
                    "查看最新发布亮点与推荐实践。",
                    "Curated release notes and feature picks."
                  ),
                },
                {
                  key: "docs",
                  label: t("文档", "Documents"),
                  icon: <FileTextIcon size={14} />,
                  children: t(
                    "阅读开发指南、架构规范与更新日志。",
                    "Guides, architecture specs, and changelogs."
                  ),
                },
                {
                  key: "alerts",
                  label: t("通知", "Alerts"),
                  icon: <BellIcon size={14} />,
                  children: t("查看未读系统通知与任务提醒。", "Unread notifications and mentions."),
                },
                {
                  key: "profile",
                  label: t("个人", "Profile"),
                  icon: <UserIcon size={14} />,
                  children: t(
                    "管理个人资料与账号安全偏好。",
                    "Manage profile info and account preferences."
                  ),
                },
              ]}
            />
          </Flex>
        );
      },
    },
    {
      id: "placement-and-size",
      title: { zh: "四向位置与尺寸", en: "Placement & Size" },
      description: {
        zh: "支持 tabPlacement（top / bottom / start / end，优先于别名 tabPosition）及 small / middle / large 三种尺寸。",
        en: "Switch tabPlacement across top, bottom, start, and end (overrides tabPosition alias) and toggle small, middle, or large sizing.",
      },
      code: `import { createSignal } from "solid-js";
import { Flex, Segmented, Space, Tabs, type TabPlacement } from "sui";

export function PlacementSizeTabsDemo() {
  const [placement, setPlacement] = createSignal<TabPlacement>("top");
  const [size, setSize] = createSignal<"small" | "middle" | "large">("middle");

  return (
    <Flex vertical gap="middle">
      <Space wrap align="center">
        <Segmented
          options={[
            { label: "top", value: "top" },
            { label: "bottom", value: "bottom" },
            { label: "start", value: "start" },
            { label: "end", value: "end" },
          ]}
          value={placement()}
          onChange={(v) => setPlacement(v as TabPlacement)}
        />
        <Segmented
          options={[
            { label: "small", value: "small" },
            { label: "middle", value: "middle" },
            { label: "large", value: "large" },
          ]}
          value={size()}
          onChange={(v) => setSize(v as "small" | "middle" | "large")}
        />
      </Space>
      <Tabs
        tabPlacement={placement()}
        size={size()}
        items={[
          { key: "1", label: "General", children: "General configuration panel." },
          { key: "2", label: "Network", children: "Proxy, TLS, and rate limit settings." },
          { key: "3", label: "Storage", children: "Buckets, lifecycle rules, and backups." },
        ]}
      />
    </Flex>
  );
}`,
      render: () => {
        const [placement, setPlacement] = createSignal<"top" | "bottom" | "start" | "end">("top");
        const [size, setSize] = createSignal<"small" | "middle" | "large">("middle");
        return (
          <Flex vertical gap="middle">
            <Space wrap align="center">
              <Segmented
                options={[
                  { label: "top", value: "top" },
                  { label: "bottom", value: "bottom" },
                  { label: "start", value: "start" },
                  { label: "end", value: "end" },
                ]}
                value={placement()}
                onChange={(v) => setPlacement(v as "top" | "bottom" | "start" | "end")}
              />
              <Segmented
                options={[
                  { label: "small", value: "small" },
                  { label: "middle", value: "middle" },
                  { label: "large", value: "large" },
                ]}
                value={size()}
                onChange={(v) => setSize(v as "small" | "middle" | "large")}
              />
            </Space>
            <div style={{ "min-height": "140px" }}>
              <Tabs
                tabPlacement={placement()}
                size={size()}
                items={[
                  {
                    key: "1",
                    label: t("常规", "General"),
                    children: t("常规应用参数与界面主题配置。", "General configuration panel."),
                  },
                  {
                    key: "2",
                    label: t("网络", "Network"),
                    children: t(
                      "代理、TLS 证书与限流规则。",
                      "Proxy, TLS, and rate limit settings."
                    ),
                  },
                  {
                    key: "3",
                    label: t("存储", "Storage"),
                    children: t(
                      "对象存储桶、生命周期与备份策略。",
                      "Buckets, lifecycle rules, and backups."
                    ),
                  },
                ]}
              />
            </div>
          </Flex>
        );
      },
    },
    {
      id: "editable-card",
      title: { zh: "可编辑卡片标签页", en: "Editable Card Tabs" },
      description: {
        zh: '切换 type="card" 或 "editable-card"，通过 onEdit 响应新增与删除；单项 closable: false 可固定不可关闭，支持自定义 addIcon / removeIcon 与 hideAdd。',
        en: 'Use type="card" or "editable-card" with onEdit to add and remove tabs. Set closable: false to pin tabs, toggle hideAdd, or supply addIcon / removeIcon.',
      },
      code: `import { createSignal } from "solid-js";
import { Flex, Space, Switch, Tabs, type TabItemType } from "sui";

export function EditableCardTabsDemo() {
  let seq = 3;
  const [items, setItems] = createSignal<TabItemType[]>([
    { key: "tab-1", label: "Pinned Tab", closable: false, children: "This tab cannot be closed." },
    { key: "tab-2", label: "Draft 2", children: "Editable document content 2." },
  ]);
  const [activeKey, setActiveKey] = createSignal("tab-1");
  const [hideAdd, setHideAdd] = createSignal(false);

  const handleEdit = (targetKey: string | MouseEvent | KeyboardEvent, action: "add" | "remove") => {
    if (action === "add") {
      const nextKey = "tab-" + seq++;
      setItems((prev) => [
        ...prev,
        { key: nextKey, label: "Draft " + (seq - 1), children: "Content of " + nextKey },
      ]);
      setActiveKey(nextKey);
      return;
    }
    const key = String(targetKey);
    const list = items();
    const idx = list.findIndex((item) => item.key === key);
    const next = list.filter((item) => item.key !== key);
    setItems(next);
    if (activeKey() === key && next.length > 0) {
      setActiveKey(next[Math.max(0, idx - 1)].key);
    }
  };

  return (
    <Flex vertical gap="small">
      <Space align="center">
        <span>hideAdd:</span>
        <Switch checked={hideAdd()} onChange={(v) => setHideAdd(v)} />
      </Space>
      <Tabs
        type="editable-card"
        hideAdd={hideAdd()}
        activeKey={activeKey()}
        onChange={setActiveKey}
        onEdit={handleEdit}
        items={items()}
      />
    </Flex>
  );
}`,
      render: () => {
        let seq = 3;
        const [items, setItems] = createSignal<TabItemType[]>([
          {
            key: "tab-1",
            label: t("固定页", "Pinned Tab"),
            closable: false,
            children: t("此标签设置了 closable: false，无法关闭。", "This tab cannot be closed."),
          },
          {
            key: "tab-2",
            label: t("草稿 2", "Draft 2"),
            children: t("正在编辑草稿 2 的内容。", "Editable document content 2."),
          },
        ]);
        const [activeKey, setActiveKey] = createSignal("tab-1");
        const [hideAdd, setHideAdd] = createSignal(false);
        const [customIcons, setCustomIcons] = createSignal(false);

        const handleEdit = (
          targetKey: string | MouseEvent | KeyboardEvent,
          action: "add" | "remove"
        ) => {
          if (action === "add") {
            const num = seq++;
            const nextKey = `tab-${num}`;
            setItems((prev) => [
              ...prev,
              {
                key: nextKey,
                label: `${t("草稿 ", "Draft ")}${num}`,
                children: `${t("新建标签内容：", "Content of ")}${nextKey}`,
              },
            ]);
            setActiveKey(nextKey);
            return;
          }
          const key = String(targetKey);
          const list = items();
          const idx = list.findIndex((item) => item.key === key);
          const next = list.filter((item) => item.key !== key);
          setItems(next);
          if (activeKey() === key && next.length > 0) {
            setActiveKey(next[Math.max(0, idx - 1)]!.key);
          }
        };

        return (
          <Flex vertical gap="small">
            <Space wrap align="center">
              <span>hideAdd:</span>
              <Switch checked={hideAdd()} onChange={(v) => setHideAdd(v)} />
              <span>{t("自定义增删图标：", "Custom add/remove icons:")}</span>
              <Switch checked={customIcons()} onChange={(v) => setCustomIcons(v)} />
            </Space>
            <Tabs
              type="editable-card"
              hideAdd={hideAdd()}
              addIcon={customIcons() ? <PlusIcon size={14} strokeWidth={2.5} /> : undefined}
              removeIcon={customIcons() ? <TrashIcon size={12} /> : undefined}
              activeKey={activeKey()}
              onChange={setActiveKey}
              onEdit={handleEdit}
              items={items()}
            />
          </Flex>
        );
      },
    },
    {
      id: "extra-and-overflow",
      title: { zh: "附加内容与溢出滚动菜单", en: "Extra Content & Overflow Menu" },
      description: {
        zh: "tabBarExtraContent 支持单节点或 { left, right } 两侧插槽；当标签宽度超出容器时自动显示左右滚动按钮、滚轮横滚与更多下拉菜单。",
        en: "Place actions on either side via tabBarExtraContent ({ left, right }). Overflowing tabs automatically reveal scroll arrows, wheel scrolling, and a More popover menu.",
      },
      code: `import { createSignal } from "solid-js";
import { Button, Flex, message, Tabs, Tag } from "sui";

export function OverflowTabsDemo() {
  const [lastDir, setLastDir] = createSignal("none");
  const items = Array.from({ length: 14 }, (_, i) => ({
    key: "panel-" + (i + 1),
    label: "Tab " + (i + 1),
    children: "Detailed view for tab " + (i + 1),
  }));

  return (
    <Flex vertical gap="small">
      <div>
        Last scroll direction: <Tag>{lastDir()}</Tag>
      </div>
      <div style={{ "max-width": "520px" }}>
        <Tabs
          items={items}
          onTabScroll={({ direction }) => setLastDir(direction)}
          tabBarExtraContent={{
            left: <Tag color="blue">Workspace</Tag>,
            right: (
              <Button size="small" onClick={() => message.info("Action clicked")}>
                Action
              </Button>
            ),
          }}
        />
      </div>
    </Flex>
  );
}`,
      render: () => {
        const [lastDir, setLastDir] = createSignal("none");
        const items: TabItemType[] = Array.from({ length: 14 }, (_, i) => ({
          key: `panel-${i + 1}`,
          label: `${t("标签 ", "Tab ")}${i + 1}`,
          children: `${t("第 ", "Detailed view for tab ")}${i + 1}${t(" 个面板内容。", "")}`,
        }));
        return (
          <Flex vertical gap="small">
            <Space align="center">
              <span>{t("最近滚动方向 (onTabScroll)：", "Last scroll direction:")}</span>
              <Tag color="blue">{lastDir()}</Tag>
            </Space>
            <div style={{ "max-width": "560px", width: "100%" }}>
              <Tabs
                items={items}
                onTabScroll={({ direction }) => setLastDir(direction)}
                tabBarExtraContent={{
                  left: <Tag color="blue">{t("工作区", "Workspace")}</Tag>,
                  right: (
                    <Button
                      size="small"
                      onClick={() => message.info(t("点击了右侧扩展按钮", "Extra action clicked"))}
                    >
                      {t("操作", "Action")}
                    </Button>
                  ),
                }}
              />
            </div>
          </Flex>
        );
      },
    },
    {
      id: "indicator-and-animation",
      title: { zh: "自定义指示条与切换动画", en: "Custom Indicator & Animation" },
      description: {
        zh: "indicator 支持固定宽度或 (origin) => number 函数及 align 对齐方式；animated 控制指示条滑移与面板淡入（默认 inkBar: true, tabPane: false）。",
        en: "Customize the ink bar with indicator ({ size, align }) and control ink-bar slide or panel fade via animated (defaults to inkBar: true, tabPane: false).",
      },
      code: `import { createSignal } from "solid-js";
import { Flex, Segmented, Space, Switch, Tabs } from "sui";

export function IndicatorTabsDemo() {
  const [align, setAlign] = createSignal<"start" | "center" | "end">("center");
  const [paneAnim, setPaneAnim] = createSignal(true);

  return (
    <Flex vertical gap="middle">
      <Space wrap align="center">
        <span>align:</span>
        <Segmented
          options={[
            { label: "start", value: "start" },
            { label: "center", value: "center" },
            { label: "end", value: "end" },
          ]}
          value={align()}
          onChange={(v) => setAlign(v as "start" | "center" | "end")}
        />
        <span>animated.tabPane:</span>
        <Switch checked={paneAnim()} onChange={(v) => setPaneAnim(v)} />
      </Space>
      <Tabs
        indicator={{ size: (origin) => Math.max(12, origin - 20), align: align() }}
        animated={{ inkBar: true, tabPane: paneAnim() }}
        items={[
          { key: "short", label: "Hi", children: "Short label with shortened indicator bar." },
          { key: "medium", label: "Analytics Overview", children: "Medium width indicator test." },
          { key: "long", label: "Performance Benchmarks", children: "Wide label panel." },
        ]}
      />
    </Flex>
  );
}`,
      render: () => {
        const [align, setAlign] = createSignal<"start" | "center" | "end">("center");
        const [paneAnim, setPaneAnim] = createSignal(true);
        return (
          <Flex vertical gap="middle">
            <Space wrap align="center">
              <span>align:</span>
              <Segmented
                options={[
                  { label: "start", value: "start" },
                  { label: "center", value: "center" },
                  { label: "end", value: "end" },
                ]}
                value={align()}
                onChange={(v) => setAlign(v as "start" | "center" | "end")}
              />
              <span>animated.tabPane:</span>
              <Switch checked={paneAnim()} onChange={(v) => setPaneAnim(v)} />
            </Space>
            <Tabs
              indicator={{ size: (origin) => Math.max(12, origin - 20), align: align() }}
              animated={{ inkBar: true, tabPane: paneAnim() }}
              items={[
                {
                  key: "short",
                  label: t("简短", "Hi"),
                  children: t(
                    "短标题下指示条仍保持最小 12px 宽度。",
                    "Short label with shortened indicator bar."
                  ),
                },
                {
                  key: "medium",
                  label: t("分析总览", "Analytics Overview"),
                  children: t(
                    "切换 align 可观察指示条相对标签文本对齐。",
                    "Switch align to reposition the ink bar beneath the label."
                  ),
                },
                {
                  key: "long",
                  label: t("性能基准测试报告", "Performance Benchmarks"),
                  children: t(
                    "开启 animated.tabPane 后切换面板呈现淡入动效。",
                    "Enable animated.tabPane for fade-in panel transitions."
                  ),
                },
              ]}
            />
          </Flex>
        );
      },
    },
    {
      id: "lifecycle-destroy",
      title: {
        zh: "缓存与隐藏销毁（destroyOnHidden / forceRender）",
        en: "Lifecycle: destroyOnHidden & forceRender",
      },
      description: {
        zh: "默认首次访问后保持挂载以保留内部状态；开启 destroyOnHidden 后切换隐藏即卸载重置，也可为单个标签指定 forceRender 预挂载。",
        en: "Visited panels stay mounted by default to preserve state. Enable destroyOnHidden to unmount hidden panels, or set forceRender per item to pre-mount.",
      },
      code: `import { createSignal } from "solid-js";
import { Button, Flex, Space, Switch, Tabs, Tag } from "sui";

function PanelCounter(props: { name: string }) {
  const [n, setN] = createSignal(0);
  return (
    <Space align="center">
      <Tag color="blue">{props.name}</Tag>
      <Button size="small" onClick={() => setN((v) => v + 1)}>Count +1</Button>
      <Tag>{n()}</Tag>
    </Space>
  );
}

export function LifecycleTabsDemo() {
  const [destroy, setDestroy] = createSignal(false);

  return (
    <Flex vertical gap="small">
      <Space align="center">
        <span>destroyOnHidden:</span>
        <Switch checked={destroy()} onChange={(v) => setDestroy(v)} />
      </Space>
      <Tabs
        destroyOnHidden={destroy()}
        items={[
          { key: "a", label: "Panel A", children: <PanelCounter name="Panel A" /> },
          { key: "b", label: "Panel B (forceRender)", forceRender: true, children: <PanelCounter name="Panel B" /> },
          { key: "c", label: "Panel C (always destroy)", destroyOnHidden: true, children: <PanelCounter name="Panel C" /> },
        ]}
      />
    </Flex>
  );
}`,
      render: () => {
        const [destroy, setDestroy] = createSignal(false);
        return (
          <Flex vertical gap="small">
            <Space align="center">
              <span>{t("全局 destroyOnHidden：", "Global destroyOnHidden:")}</span>
              <Switch checked={destroy()} onChange={(v) => setDestroy(v)} />
            </Space>
            <Tabs
              destroyOnHidden={destroy()}
              items={[
                {
                  key: "a",
                  label: t("面板 A（默认）", "Panel A"),
                  children: <LifecycleCounter label="Panel A" />,
                },
                {
                  key: "b",
                  label: t("面板 B（forceRender）", "Panel B (forceRender)"),
                  forceRender: true,
                  children: <LifecycleCounter label="Panel B" />,
                },
                {
                  key: "c",
                  label: t("面板 C（始终销毁）", "Panel C (destroyOnHidden)"),
                  destroyOnHidden: true,
                  children: <LifecycleCounter label="Panel C" />,
                },
              ]}
            />
          </Flex>
        );
      },
    },
    {
      id: "custom-tab-bar",
      title: { zh: "自定义标签栏与声明式 TabPane", en: "Custom renderTabBar & TabPane" },
      description: {
        zh: "通过 renderTabBar 包装 DefaultTabBar 注入上下文信息或快捷跳转；下方同时演示声明式 Tabs.TabPane 写法。",
        en: "Wrap DefaultTabBar using renderTabBar to decorate the header or trigger navigation via onTabClick. Also demonstrates declarative Tabs.TabPane.",
      },
      code: `import { Button, Flex, Space, Tabs, Tag } from "sui";

export function CustomTabBarDemo() {
  return (
    <Tabs
      defaultActiveKey="step-1"
      renderTabBar={(barProps, DefaultTabBar) => (
        <Flex vertical gap="small">
          <Space
            wrap
            align="center"
            style={{
              padding: "8px 12px",
              background: "var(--s-color-fill-quaternary)",
              "border-radius": "6px",
            }}
          >
            <Tag color="blue">active: {barProps.activeKey}</Tag>
            <Tag>{barProps.placement}</Tag>
            <Button size="small" onClick={(e) => barProps.onTabClick("step-3", e)}>
              Jump to Final
            </Button>
          </Space>
          <DefaultTabBar />
        </Flex>
      )}
    >
      <Tabs.TabPane key="step-1" tab="1. Schema">
        Define fields and validation rules.
      </Tabs.TabPane>
      <Tabs.TabPane key="step-2" tab="2. Preview">
        Inspect responsive layout and tokens.
      </Tabs.TabPane>
      <Tabs.TabPane key="step-3" tab="3. Publish">
        Review diff and publish changes.
      </Tabs.TabPane>
    </Tabs>
  );
}`,
      render: () => (
        <Tabs
          defaultActiveKey="step-1"
          renderTabBar={(barProps, DefaultTabBar) => (
            <Flex vertical gap="small">
              <Space
                wrap
                align="center"
                style={{
                  padding: "8px 12px",
                  background: "var(--s-color-fill-quaternary)",
                  "border-radius": "6px",
                }}
              >
                <Tag color="blue">{`activeKey: ${barProps.activeKey}`}</Tag>
                <Tag>{`${barProps.type} / ${barProps.size}`}</Tag>
                <Button size="small" onClick={(e) => barProps.onTabClick("step-3", e)}>
                  {t("直达最后一步", "Jump to Final")}
                </Button>
              </Space>
              <DefaultTabBar />
            </Flex>
          )}
        >
          <Tabs.TabPane key="step-1" tab={t("1. 定义结构", "1. Schema")}>
            {t("配置字段类型、默认值与校验规则。", "Define fields and validation rules.")}
          </Tabs.TabPane>
          <Tabs.TabPane key="step-2" tab={t("2. 实时预览", "2. Preview")}>
            {t("检查不同尺寸与主题下的布局效果。", "Inspect responsive layout and tokens.")}
          </Tabs.TabPane>
          <Tabs.TabPane key="step-3" tab={t("3. 审核发布", "3. Publish")}>
            {t("确认变更差异并发布上线。", "Review diff and publish changes.")}
          </Tabs.TabPane>
        </Tabs>
      ),
    },
  ],
  props: [
    {
      name: "items",
      description: {
        zh: "配置选项卡内容数据（优先于 children）",
        en: "Tab items array (overrides children)",
      },
      type: "TabItemType[]",
    },
    {
      name: "activeKey",
      description: {
        zh: "当前激活 tab 面板的 key（受控）",
        en: "Current active tab key (controlled)",
      },
      type: "string",
    },
    {
      name: "defaultActiveKey",
      description: {
        zh: "初始化选中面板的 key（未传时默认为 items 首项 key）",
        en: "Initial active tab key (defaults to first item's key)",
      },
      type: "string",
    },
    {
      name: "type",
      description: { zh: "页签基本样式", en: "Visual style of tabs" },
      type: '"line" | "card" | "editable-card"',
      default: '"line"',
    },
    {
      name: "size",
      description: {
        zh: "预设尺寸，缺省继承 ConfigProvider",
        en: "Preset size (falls back to ConfigProvider)",
      },
      type: '"small" | "middle" | "large"',
      default: '"middle"',
    },
    {
      name: "tabPlacement",
      description: {
        zh: "页签位置（优先于 tabPosition）",
        en: "Tab bar placement (takes precedence over tabPosition)",
      },
      type: '"top" | "end" | "bottom" | "start"',
      default: '"top"',
    },
    {
      name: "tabPosition",
      description: {
        zh: "兼容位置别名（left→start，right→end）",
        en: "Position alias (left maps to start, right to end)",
      },
      type: '"top" | "right" | "bottom" | "left"',
    },
    {
      name: "centered",
      description: { zh: "标签是否居中展示", en: "Whether to center the tab list" },
      type: "boolean",
      default: "false",
    },
    {
      name: "animated",
      description: {
        zh: "是否启用动画；默认指示条开启滑移、面板关闭淡入",
        en: "Animation toggles; defaults to sliding ink bar and no panel fade",
      },
      type: "boolean | { inkBar?: boolean; tabPane?: boolean }",
      default: "{ inkBar: true, tabPane: false }",
    },
    {
      name: "destroyOnHidden",
      description: { zh: "隐藏时是否销毁面板 DOM", en: "Unmount inactive tab panels when hidden" },
      type: "boolean",
      default: "false",
    },
    {
      name: "hideAdd",
      description: {
        zh: "editable-card 模式下是否隐藏加号按钮",
        en: "Hide the add button when type is editable-card",
      },
      type: "boolean",
      default: "false",
    },
    {
      name: "addIcon",
      description: { zh: "自定义添加按钮图标", en: "Custom icon for the add button" },
      type: "JSX.Element",
      default: "<PlusIcon size={14} />",
    },
    {
      name: "removeIcon",
      description: { zh: "自定义关闭按钮图标", en: "Custom icon for tab remove buttons" },
      type: "JSX.Element",
      default: "<CloseIcon size={12} />",
    },
    {
      name: "moreIcon",
      description: { zh: "溢出下拉菜单触发图标", en: "Custom icon for overflow More button" },
      type: "JSX.Element",
      default: "<EllipsisIcon size={16} />",
    },
    {
      name: "indicator",
      description: {
        zh: "自定义线形指示条长度与对齐方式",
        en: "Customize ink bar size and alignment in line mode",
      },
      type: '{ size?: number | ((origin: number) => number); align?: "start" | "center" | "end" }',
      default: '{ align: "center" }',
    },
    {
      name: "tabBarExtraContent",
      description: {
        zh: "标签栏附加元素，单节点默认置于右侧",
        en: "Extra content on the tab bar; single node renders on the right",
      },
      type: "JSX.Element | { left?: JSX.Element; right?: JSX.Element }",
    },
    {
      name: "tabBarGutter",
      description: { zh: "tabs 之间的间隙（px，映射为 gap）", en: "Gap between tabs in px" },
      type: "number",
    },
    {
      name: "tabBarStyle",
      description: { zh: "标签栏容器样式", en: "Inline style for the tab nav bar" },
      type: "JSX.CSSProperties",
    },
    {
      name: "renderTabBar",
      description: {
        zh: "替换或包装默认标签栏",
        en: "Replace or wrap the default tab bar",
      },
      type: "(props: TabBarRenderProps, DefaultTabBar: () => JSX.Element) => JSX.Element",
    },
    {
      name: "onChange",
      description: { zh: "切换面板时的回调", en: "Called when the active tab changes" },
      type: "(activeKey: string) => void",
    },
    {
      name: "onEdit",
      description: {
        zh: "editable-card 新增或删除页签时触发",
        en: "Called when adding or removing tabs in editable-card mode",
      },
      type: '(targetKey: string | MouseEvent | KeyboardEvent, action: "add" | "remove") => void',
    },
    {
      name: "onTabClick",
      description: {
        zh: "点击或键盘切换 tab 时触发",
        en: "Called when a tab is clicked or navigated via keyboard",
      },
      type: "(key: string, e: MouseEvent | KeyboardEvent) => void",
    },
    {
      name: "onTabScroll",
      description: {
        zh: "溢出按钮或滚轮滚动标签栏时触发",
        en: "Called when scrolling overflowing tabs via button or wheel",
      },
      type: '(info: { direction: "left" | "right" | "top" | "bottom" }) => void',
    },
    {
      name: "class",
      description: { zh: "根节点类名", en: "Root wrapper class name" },
      type: "string",
    },
    {
      name: "style",
      description: { zh: "根节点行内样式", en: "Root wrapper inline style" },
      type: "JSX.CSSProperties | string",
    },
    {
      name: "classes",
      description: { zh: "语义化插槽类名映射", en: "Semantic slot class name map" },
      type: "SemanticClassNames<TabsSlots>",
    },
    {
      name: "styles",
      description: { zh: "语义化插槽样式映射", en: "Semantic slot inline style map" },
      type: "SemanticStyles<TabsSlots>",
    },
  ],
  extraTables: [
    {
      id: "tab-item-type",
      title: { zh: "TabItemType", en: "TabItemType" },
      description: {
        zh: "items 数组中每个标签项的配置结构。",
        en: "Configuration object schema for each entry in items.",
      },
      props: [
        {
          name: "key",
          description: { zh: "唯一标识键", en: "Unique tab key" },
          type: "string",
        },
        {
          name: "label",
          description: { zh: "选项卡头显示文字", en: "Tab header label" },
          type: "JSX.Element",
        },
        {
          name: "icon",
          description: { zh: "选项卡头前置图标", en: "Leading icon in tab header" },
          type: "JSX.Element",
        },
        {
          name: "content",
          description: {
            zh: "面板内容（优先于 children 渲染）",
            en: "Panel content (takes precedence over children)",
          },
          type: "JSX.Element",
        },
        {
          name: "children",
          description: {
            zh: "面板内容（未设置 content 时使用）",
            en: "Panel content (used when content is omitted)",
          },
          type: "JSX.Element",
        },
        {
          name: "disabled",
          description: { zh: "是否禁用该页签", en: "Whether this tab is disabled" },
          type: "boolean",
          default: "false",
        },
        {
          name: "closable",
          description: {
            zh: "editable-card 模式下是否显示关闭按钮",
            en: "Whether removable in editable-card mode",
          },
          type: "boolean",
          default: "true",
        },
        {
          name: "closeIcon",
          description: {
            zh: "单项自定义关闭图标（优先于 Tabs.removeIcon）",
            en: "Per-item close icon (overrides Tabs.removeIcon)",
          },
          type: "JSX.Element",
        },
        {
          name: "destroyOnHidden",
          description: {
            zh: "覆盖全局 destroyOnHidden",
            en: "Overrides global destroyOnHidden for this panel",
          },
          type: "boolean",
        },
        {
          name: "forceRender",
          description: {
            zh: "未访问且未销毁时是否预先挂载面板",
            en: "Pre-mount panel before first activation when not destroyed",
          },
          type: "boolean",
          default: "false",
        },
        {
          name: "class",
          description: {
            zh: "应用于对应标签头项的类名",
            en: "Class name applied to the tab header item",
          },
          type: "string",
        },
        {
          name: "style",
          description: {
            zh: "应用于对应标签头项的行内样式",
            en: "Inline style applied to the tab header item",
          },
          type: "JSX.CSSProperties",
        },
      ],
    },
    {
      id: "tab-pane-props",
      title: { zh: "Tabs.TabPane", en: "Tabs.TabPane" },
      description: {
        zh: "声明式子组件；注意仅 class / style（对象形式）会透传至标签头项，classes / styles 暂未接线。",
        en: "Declarative child panel; only class and object style forward to the header item (classes/styles are not wired).",
      },
      props: [
        {
          name: "key",
          description: { zh: "唯一标识键", en: "Unique pane key" },
          type: "string",
        },
        {
          name: "tab",
          description: {
            zh: "选项卡头显示文字（对应 TabItemType.label）",
            en: "Tab label (maps to TabItemType.label)",
          },
          type: "JSX.Element",
        },
        {
          name: "icon",
          description: { zh: "选项卡头前置图标", en: "Leading icon in tab header" },
          type: "JSX.Element",
        },
        {
          name: "disabled",
          description: { zh: "是否禁用该页签", en: "Whether this tab is disabled" },
          type: "boolean",
          default: "false",
        },
        {
          name: "closable",
          description: {
            zh: "editable-card 模式下是否显示关闭按钮",
            en: "Whether removable in editable-card mode",
          },
          type: "boolean",
          default: "true",
        },
        {
          name: "closeIcon",
          description: {
            zh: "单项自定义关闭图标（优先于 Tabs.removeIcon）",
            en: "Per-item close icon (overrides Tabs.removeIcon)",
          },
          type: "JSX.Element",
        },
        {
          name: "forceRender",
          description: {
            zh: "未访问且未销毁时是否预先挂载面板",
            en: "Pre-mount panel before first activation when not destroyed",
          },
          type: "boolean",
          default: "false",
        },
        {
          name: "destroyOnHidden",
          description: {
            zh: "覆盖全局 destroyOnHidden",
            en: "Overrides global destroyOnHidden for this panel",
          },
          type: "boolean",
        },
        {
          name: "children",
          description: { zh: "面板内容", en: "Panel body content" },
          type: "JSX.Element",
        },
      ],
    },
    {
      id: "tab-bar-render-props",
      title: { zh: "TabBarRenderProps", en: "TabBarRenderProps" },
      description: {
        zh: "renderTabBar 第一个参数对象。",
        en: "First argument passed to renderTabBar.",
      },
      props: [
        {
          name: "activeKey",
          description: { zh: "当前激活标签 key", en: "Currently active tab key" },
          type: "string",
        },
        {
          name: "placement",
          description: { zh: "归一化后的位置", en: "Normalized tab placement" },
          type: '"top" | "end" | "bottom" | "start"',
        },
        {
          name: "type",
          description: { zh: "当前页签类型", en: "Current tab type" },
          type: '"line" | "card" | "editable-card"',
        },
        {
          name: "size",
          description: { zh: "归一化后的尺寸", en: "Normalized size token" },
          type: '"small" | "middle" | "large"',
        },
        {
          name: "onTabClick",
          description: {
            zh: "触发标签点击与切换的方法",
            en: "Handler to activate a tab programmatically",
          },
          type: "(key: string, e: MouseEvent | KeyboardEvent) => void",
        },
      ],
    },
  ],
  semanticSlots: [
    { slot: "root", description: { zh: "最外层标签页容器", en: "Outer tabs container element" } },
    {
      slot: "header",
      description: {
        zh: "标签导航栏容器（s-tabs-nav）",
        en: "Tab navigation header bar (s-tabs-nav)",
      },
    },
    {
      slot: "item",
      description: {
        zh: "单个标签项包装节点（s-tabs-tab）",
        en: "Individual tab item wrapper (s-tabs-tab)",
      },
    },
    {
      slot: "remove",
      description: {
        zh: "editable-card 关闭按钮（s-tabs-tab-remove）",
        en: "Remove button in editable-card mode (s-tabs-tab-remove)",
      },
    },
    {
      slot: "indicator",
      description: {
        zh: "线形模式滑块指示条（s-tabs-ink-bar）",
        en: "Line-mode ink bar indicator (s-tabs-ink-bar)",
      },
    },
    {
      slot: "body",
      description: {
        zh: "面板内容持有容器（s-tabs-content-holder）",
        en: "Panel content holder container (s-tabs-content-holder)",
      },
    },
    {
      slot: "content",
      description: {
        zh: "单个标签面板容器（s-tabs-tabpane）",
        en: "Individual tab panel element (s-tabs-tabpane)",
      },
    },
    {
      slot: "popup",
      description: {
        zh: "溢出“更多”下拉浮层（s-tabs-dropdown）",
        en: "Overflow More popover overlay (s-tabs-dropdown)",
      },
    },
  ],
  designTokens: [
    {
      name: "--s-primary",
      description: { zh: "激活态标签文字与指示条颜色", en: "Active tab text and ink bar color" },
      type: "color",
      default: "#1677ff",
    },
    {
      name: "--s-primary-hover",
      description: { zh: "标签及新增按钮悬停色", en: "Tab and add-button hover color" },
      type: "color",
      default: "#4096ff",
    },
    {
      name: "--s-primary-bg",
      description: { zh: "溢出菜单激活项背景色", en: "Active overflow menu item background" },
      type: "color",
      default: "#e6f4ff",
    },
    {
      name: "--s-color-split",
      description: { zh: "导航栏底部分割线或侧边线颜色", en: "Header rule/divider line color" },
      type: "color",
      default: "rgba(5, 5, 5, 0.06)",
    },
    {
      name: "--s-color-fill-alter",
      description: {
        zh: "卡片模式未选中页签与新增按钮背景",
        en: "Inactive card tab and add button fill",
      },
      type: "color",
      default: "rgba(0, 0, 0, 0.02)",
    },
    {
      name: "--s-color-bg-container",
      description: { zh: "卡片模式激活页签背景色", en: "Active card tab background color" },
      type: "color",
      default: "#ffffff",
    },
    {
      name: "--s-z-dropdown",
      description: { zh: "溢出下拉浮层层级", en: "Overflow dropdown popup z-index" },
      type: "number",
      default: "1050",
    },
  ],
  faq: [
    {
      question: {
        zh: "同时传入 items 和 Tabs.TabPane 时会渲染哪一个？",
        en: "Which source wins if both items and Tabs.TabPane are provided?",
      },
      answer: {
        zh: "items 优先级更高：只要 items !== undefined，组件就会直接渲染 items，并且不会挂载子级 TabPane。",
        en: "items always takes precedence: whenever items !== undefined, Tabs renders items and does not mount child TabPane nodes.",
      },
    },
    {
      question: {
        zh: "为什么切换面板时默认没有淡入动画？",
        en: "Why is there no panel fade-in animation by default?",
      },
      answer: {
        zh: "默认仅开启指示条滑移（inkBarAnimated = true），面板淡入需显式传入 animated={true} 或 animated={{ tabPane: true }}。",
        en: "Only the ink bar slide is enabled by default. Pass animated={true} or animated={{ tabPane: true }} to enable panel fade-in.",
      },
    },
    {
      question: {
        zh: "在可滚动标签栏里使用鼠标滚轮可以直接横滚吗？",
        en: "Does vertical mouse-wheel scrolling scroll overflowing horizontal tabs?",
      },
      answer: {
        zh: "可以。在横向溢出状态下，组件会监听滚轮的 deltaY 并转换为 scrollLeft 移动，同时触发 onTabScroll 回调。",
        en: "Yes. When horizontal tabs overflow, vertical wheel deltaY is mapped to scrollLeft and triggers onTabScroll.",
      },
    },
  ],
};
