import { createSignal } from "solid-js";
import {
  Avatar,
  Button,
  Flex,
  InputNumber,
  Listy,
  message,
  Segmented,
  Select,
  Space,
  Switch,
  Tag,
  Typography,
  type ListyRef,
  type ListyScrollAlign,
} from "@s-design/sui";
import { t } from "../../state";
import type { ComponentDoc } from "../types";

interface MemberItem {
  id: string;
  name: string;
  role: string;
  team: string;
  email: string;
  color: string;
}

interface LogRow {
  id: string;
  seq: number;
  service: string;
  group: string;
  level: "INFO" | "WARN" | "ERROR";
  latencyMs: number;
  message: string;
}

const BASIC_MEMBERS: MemberItem[] = [
  {
    id: "u-1",
    name: "Lin Wei",
    role: "Design Lead",
    team: "Core UI",
    email: "lin.wei@example.com",
    color: "#1677ff",
  },
  {
    id: "u-2",
    name: "Sarah Chen",
    role: "Staff Engineer",
    team: "Runtime",
    email: "sarah.chen@example.com",
    color: "#52c41a",
  },
  {
    id: "u-3",
    name: "Marcus Patel",
    role: "Accessibility",
    team: "Core UI",
    email: "marcus.patel@example.com",
    color: "#722ed1",
  },
  {
    id: "u-4",
    name: "Hana Sato",
    role: "Product Manager",
    team: "Docs",
    email: "hana.sato@example.com",
    color: "#fa8c16",
  },
  {
    id: "u-5",
    name: "David Kim",
    role: "QA Architect",
    team: "Platform",
    email: "david.kim@example.com",
    color: "#13c2c2",
  },
];

const SERVICES = ["api-gateway", "auth-service", "billing-worker", "search-index"];
const GROUPS = ["Cluster A", "Cluster B", "Cluster C", "Cluster D", "Cluster E"];

const VIRTUAL_LOGS: LogRow[] = Array.from({ length: 500 }, (_, idx) => {
  const level: LogRow["level"] = idx % 17 === 0 ? "ERROR" : idx % 7 === 0 ? "WARN" : "INFO";
  return {
    id: `log-${idx + 1}`,
    seq: idx + 1,
    service: SERVICES[idx % SERVICES.length],
    group: GROUPS[Math.floor(idx / 100)],
    level,
    latencyMs: 12 + ((idx * 37) % 180),
    message:
      level === "ERROR"
        ? "Upstream timeout while flushing batch"
        : level === "WARN"
          ? "Retry scheduled after backoff threshold"
          : "Request processed cleanly",
  };
});

const GROUPED_CONTACTS: MemberItem[] = [
  {
    id: "c-1",
    name: "Alice Morgan",
    role: "Frontend",
    team: "Engineering",
    email: "alice@example.com",
    color: "#1677ff",
  },
  {
    id: "c-2",
    name: "Ben Carter",
    role: "Systems",
    team: "Engineering",
    email: "ben@example.com",
    color: "#2f54eb",
  },
  {
    id: "c-3",
    name: "Chloe Wu",
    role: "Compiler",
    team: "Engineering",
    email: "chloe@example.com",
    color: "#13c2c2",
  },
  {
    id: "c-4",
    name: "Diego Ruiz",
    role: "Brand",
    team: "Design",
    email: "diego@example.com",
    color: "#eb2f96",
  },
  {
    id: "c-5",
    name: "Elena Novak",
    role: "Interaction",
    team: "Design",
    email: "elena@example.com",
    color: "#722ed1",
  },
  {
    id: "c-6",
    name: "Farah Ali",
    role: "Motion",
    team: "Design",
    email: "farah@example.com",
    color: "#fa541c",
  },
  {
    id: "c-7",
    name: "Gavin Brooks",
    role: "Growth",
    team: "Product",
    email: "gavin@example.com",
    color: "#52c41a",
  },
  {
    id: "c-8",
    name: "Ivy Zhang",
    role: "Platform",
    team: "Product",
    email: "ivy@example.com",
    color: "#faad14",
  },
  {
    id: "c-9",
    name: "Jonah Lee",
    role: "Docs",
    team: "Product",
    email: "jonah@example.com",
    color: "#1677ff",
  },
];

const LEVEL_COLORS: Record<LogRow["level"], string> = {
  INFO: "blue",
  WARN: "orange",
  ERROR: "red",
};

export const listyDoc: ComponentDoc = {
  name: "Listy",
  slug: "listy",
  category: "display",
  importName: "Listy",
  title: { zh: "虚拟列表", en: "Listy" },
  description: {
    zh: "支持定高虚拟滚动、分组吸顶标题与编程式 scrollTo 定位的轻量高性能列表组件。",
    en: "Lightweight high-performance list with fixed-height virtual scrolling, sticky group headers, and imperative scrollTo navigation.",
  },
  whenToUse: {
    zh: [
      "需要展示数百至数千条结构化条目并保持滚动流畅时。",
      "需要按类别分组渲染列表并在滚动过程中保持分组标题吸顶时。",
      "需要通过代码精准滚动到某一行 key 或某个分组 groupKey 时。",
    ],
    en: [
      "When rendering hundreds or thousands of structured rows without DOM bloat.",
      "When organizing items into sections with sticky group headers during scroll.",
      "When jumping programmatically to an item key, group key, or pixel offset.",
    ],
  },
  howToUse: {
    description: {
      zh: "传入 items 与 itemRender 即可渲染基础列表；同时设置 virtual 与数值型 height 即可开启虚拟滚动。",
      en: "Provide items and itemRender for a standard list; combine virtual with a numeric height to activate virtualization.",
    },
    code: `import { Listy } from "@s-design/sui";

interface Task {
  id: string;
  title: string;
}

const tasks: Task[] = [
  { id: "t-1", title: "Audit keyboard focus rings" },
  { id: "t-2", title: "Benchmark virtual scroll frame times" },
  { id: "t-3", title: "Publish v2 migration guide" },
];

export function App() {
  return (
    <Listy
      items={tasks}
      rowKey="id"
      height={240}
      itemHeight={48}
      virtual
      itemRender={(item) => <div>{item.title}</div>}
    />
  );
}`,
  },
  demos: [
    {
      id: "basic",
      title: { zh: "基础列表", en: "Basic List" },
      description: {
        zh: "通过 items、rowKey 与 itemRender 自定义每行内容，默认开启悬停高亮。",
        en: "Render custom row content via items, rowKey, and itemRender with row hover highlights enabled by default.",
      },
      code: `import { Avatar, Flex, Listy, Tag, Typography } from "@s-design/sui";

interface MemberItem {
  id: string;
  name: string;
  role: string;
  team: string;
  email: string;
  color: string;
}

const MEMBERS: MemberItem[] = [
  { id: "u-1", name: "Lin Wei", role: "Design Lead", team: "Core UI", email: "lin.wei@example.com", color: "#1677ff" },
  { id: "u-2", name: "Sarah Chen", role: "Staff Engineer", team: "Runtime", email: "sarah.chen@example.com", color: "#52c41a" },
  { id: "u-3", name: "Marcus Patel", role: "Accessibility", team: "Core UI", email: "marcus.patel@example.com", color: "#722ed1" },
  { id: "u-4", name: "Hana Sato", role: "Product Manager", team: "Docs", email: "hana.sato@example.com", color: "#fa8c16" },
];

export function BasicListyDemo() {
  return (
    <div style={{ border: "1px solid var(--s-color-border-secondary)", "border-radius": "8px", overflow: "hidden" }}>
      <Listy
        items={MEMBERS}
        rowKey="id"
        itemRender={(item) => (
          <Flex align="center" justify="space-between" gap="middle">
            <Flex align="center" gap="small">
              <Avatar style={{ "background-color": item.color }}>{item.name[0]}</Avatar>
              <div>
                <Typography.Text strong>{item.name}</Typography.Text>
                <div style={{ "font-size": "12px", color: "var(--s-color-text-secondary)" }}>
                  {item.email}
                </div>
              </div>
            </Flex>
            <Flex align="center" gap="small">
              <Tag>{item.team}</Tag>
              <Typography.Text type="secondary">{item.role}</Typography.Text>
            </Flex>
          </Flex>
        )}
      />
    </div>
  );
}`,
      render: () => (
        <div
          style={{
            border: "1px solid var(--s-color-border-secondary)",
            "border-radius": "8px",
            overflow: "hidden",
          }}
        >
          <Listy
            items={BASIC_MEMBERS}
            rowKey="id"
            itemRender={(item) => (
              <Flex align="center" justify="space-between" gap="middle">
                <Flex align="center" gap="small">
                  <Avatar style={{ "background-color": item.color }}>{item.name[0]}</Avatar>
                  <div>
                    <Typography.Text strong>{item.name}</Typography.Text>
                    <div style={{ "font-size": "12px", color: "var(--s-color-text-secondary)" }}>
                      {item.email}
                    </div>
                  </div>
                </Flex>
                <Flex align="center" gap="small">
                  <Tag>{item.team}</Tag>
                  <Typography.Text type="secondary">{item.role}</Typography.Text>
                </Flex>
              </Flex>
            )}
          />
        </div>
      ),
    },
    {
      id: "virtual",
      title: { zh: "虚拟滚动（500 条数据）", en: "Virtual Scrolling (500 Items)" },
      description: {
        zh: "同时设置 virtual 与数值型 height={320} 并指定 itemHeight，仅渲染可视区与前后 6 行缓冲区。",
        en: "Set virtual alongside numeric height={320} and itemHeight to render only visible rows plus a 6-row overscan buffer.",
      },
      code: `import { createSignal } from "solid-js";
import { Flex, Listy, Tag, Typography } from "@s-design/sui";

interface LogRow {
  id: string;
  seq: number;
  service: string;
  level: "INFO" | "WARN" | "ERROR";
  latencyMs: number;
  message: string;
}

const SERVICES = ["api-gateway", "auth-service", "billing-worker", "search-index"];

const LOGS: LogRow[] = Array.from({ length: 500 }, (_, idx) => {
  const level: LogRow["level"] = idx % 17 === 0 ? "ERROR" : idx % 7 === 0 ? "WARN" : "INFO";
  return {
    id: \`log-\${idx + 1}\`,
    seq: idx + 1,
    service: SERVICES[idx % SERVICES.length],
    level,
    latencyMs: 12 + ((idx * 37) % 180),
    message: level === "ERROR" ? "Upstream timeout while flushing batch" : "Request processed cleanly",
  };
});

export function VirtualListyDemo() {
  const [scrollTop, setScrollTop] = createSignal(0);

  return (
    <Flex vertical gap="small">
      <Flex justify="space-between" align="center">
        <Typography.Text type="secondary">500 virtualized rows (itemHeight: 52px)</Typography.Text>
        <Tag color="blue">scrollTop: {Math.round(scrollTop())}px</Tag>
      </Flex>
      <div style={{ border: "1px solid var(--s-color-border-secondary)", "border-radius": "8px", overflow: "hidden" }}>
        <Listy
          items={LOGS}
          rowKey="id"
          height={320}
          itemHeight={52}
          virtual
          onScroll={(e) => {
            const el = e.currentTarget as HTMLDivElement;
            setScrollTop(el.scrollTop);
          }}
          itemRender={(row) => (
            <Flex align="center" justify="space-between" gap="small">
              <Flex align="center" gap="small">
                <Tag color={row.level === "ERROR" ? "red" : row.level === "WARN" ? "orange" : "blue"}>
                  {row.level}
                </Tag>
                <Typography.Text strong>#{row.seq}</Typography.Text>
                <Typography.Text type="secondary">{row.service}</Typography.Text>
                <span>{row.message}</span>
              </Flex>
              <Typography.Text code>{row.latencyMs}ms</Typography.Text>
            </Flex>
          )}
        />
      </div>
    </Flex>
  );
}`,
      render: () => {
        const [scrollTop, setScrollTop] = createSignal(0);
        return (
          <Flex vertical gap="small">
            <Flex justify="space-between" align="center" wrap>
              <Typography.Text type="secondary">
                {t(
                  "500 条日志虚拟滚动（itemHeight: 52px）",
                  "500 virtualized log rows (itemHeight: 52px)"
                )}
              </Typography.Text>
              <Tag color="blue">scrollTop: {Math.round(scrollTop())}px</Tag>
            </Flex>
            <div
              style={{
                border: "1px solid var(--s-color-border-secondary)",
                "border-radius": "8px",
                overflow: "hidden",
              }}
            >
              <Listy
                items={VIRTUAL_LOGS}
                rowKey="id"
                height={320}
                itemHeight={52}
                virtual
                onScroll={(e) => {
                  const el = e.currentTarget as HTMLDivElement | null;
                  if (el) setScrollTop(el.scrollTop);
                }}
                itemRender={(row) => (
                  <Flex align="center" justify="space-between" gap="small">
                    <Flex align="center" gap="small" style={{ "min-width": 0 }}>
                      <Tag color={LEVEL_COLORS[row.level]}>{row.level}</Tag>
                      <Typography.Text strong>#{row.seq}</Typography.Text>
                      <Typography.Text type="secondary">{row.service}</Typography.Text>
                      <span
                        style={{
                          overflow: "hidden",
                          "text-overflow": "ellipsis",
                          "white-space": "nowrap",
                        }}
                      >
                        {row.message}
                      </span>
                    </Flex>
                    <Typography.Text code>{row.latencyMs}ms</Typography.Text>
                  </Flex>
                )}
              />
            </div>
          </Flex>
        );
      },
    },
    {
      id: "group",
      title: { zh: "分组与吸顶标题", en: "Grouped Sticky Headers" },
      description: {
        zh: "通过 group.key 与 group.title 按分组归类渲染，搭配 sticky 让当前分组标题在滚动时始终固定在容器顶部。可切换普通或虚拟模式体验。",
        en: "Group items via group.key and group.title, and enable sticky to keep the active group header pinned while scrolling in either standard or virtual mode.",
      },
      code: `import { createSignal } from "solid-js";
import { Avatar, Flex, Listy, Switch, Tag, Typography } from "@s-design/sui";

interface Contact {
  id: string;
  name: string;
  role: string;
  team: string;
  color: string;
}

const CONTACTS: Contact[] = [
  { id: "c-1", name: "Alice Morgan", role: "Frontend", team: "Engineering", color: "#1677ff" },
  { id: "c-2", name: "Ben Carter", role: "Systems", team: "Engineering", color: "#2f54eb" },
  { id: "c-3", name: "Chloe Wu", role: "Compiler", team: "Engineering", color: "#13c2c2" },
  { id: "c-4", name: "Diego Ruiz", role: "Brand", team: "Design", color: "#eb2f96" },
  { id: "c-5", name: "Elena Novak", role: "Interaction", team: "Design", color: "#722ed1" },
  { id: "c-6", name: "Gavin Brooks", role: "Growth", team: "Product", color: "#52c41a" },
];

export function GroupedListyDemo() {
  const [virtualMode, setVirtualMode] = createSignal(true);

  return (
    <Flex vertical gap="small">
      <Flex align="center" gap="small">
        <Switch checked={virtualMode()} onChange={setVirtualMode} />
        <Typography.Text>Virtual mode with sticky overlay header</Typography.Text>
      </Flex>
      <div style={{ border: "1px solid var(--s-color-border-secondary)", "border-radius": "8px", overflow: "hidden" }}>
        <Listy
          items={CONTACTS}
          rowKey="id"
          height={240}
          itemHeight={54}
          virtual={virtualMode()}
          sticky
          group={{
            key: (item) => item.team,
            title: (groupKey, items) => (
              <Flex align="center" justify="space-between">
                <span>{String(groupKey)}</span>
                <Tag>{items.length}</Tag>
              </Flex>
            ),
          }}
          itemRender={(item) => (
            <Flex align="center" justify="space-between">
              <Flex align="center" gap="small">
                <Avatar size="small" style={{ "background-color": item.color }}>{item.name[0]}</Avatar>
                <span>{item.name}</span>
              </Flex>
              <Typography.Text type="secondary">{item.role}</Typography.Text>
            </Flex>
          )}
        />
      </div>
    </Flex>
  );
}`,
      render: () => {
        const [virtualMode, setVirtualMode] = createSignal(true);
        return (
          <Flex vertical gap="small">
            <Flex align="center" gap="small">
              <Switch checked={virtualMode()} onChange={setVirtualMode} />
              <Typography.Text>
                {t("启用虚拟模式（顶部 overlay 吸顶）", "Virtual mode (overlay sticky header)")}
              </Typography.Text>
            </Flex>
            <div
              style={{
                border: "1px solid var(--s-color-border-secondary)",
                "border-radius": "8px",
                overflow: "hidden",
              }}
            >
              <Listy
                items={GROUPED_CONTACTS}
                rowKey="id"
                height={240}
                itemHeight={54}
                virtual={virtualMode()}
                sticky
                group={{
                  key: (item) => item.team,
                  title: (groupKey, items) => (
                    <Flex align="center" justify="space-between">
                      <span>{String(groupKey)}</span>
                      <Tag>{items.length}</Tag>
                    </Flex>
                  ),
                }}
                itemRender={(item) => (
                  <Flex align="center" justify="space-between">
                    <Flex align="center" gap="small">
                      <Avatar size="small" style={{ "background-color": item.color }}>
                        {item.name[0]}
                      </Avatar>
                      <span>{item.name}</span>
                    </Flex>
                    <Typography.Text type="secondary">{item.role}</Typography.Text>
                  </Flex>
                )}
              />
            </div>
          </Flex>
        );
      },
    },
    {
      id: "scroll-to-ref",
      title: { zh: "scrollTo 编程式定位", en: "Imperative scrollTo Controls" },
      description: {
        zh: "通过 ref 获取 ListyRef，调用 scrollTo 支持像素值、{ top, left }、{ key, align, offset } 与 { groupKey, align, offset } 四种定位模式。",
        en: "Acquire a ListyRef via ref and call scrollTo with a pixel offset, { top, left }, { key, align, offset }, or { groupKey, align, offset }.",
      },
      code: `import { createSignal } from "solid-js";
import { Button, Flex, Listy, message, Segmented, Space, Tag, type ListyRef, type ListyScrollAlign } from "@s-design/sui";

interface LogRow {
  id: string;
  seq: number;
  group: string;
  service: string;
}

const GROUPS = ["Cluster A", "Cluster B", "Cluster C", "Cluster D", "Cluster E"];
const SERVICES = ["api-gateway", "auth-service", "billing-worker", "search-index"];

const ROWS: LogRow[] = Array.from({ length: 500 }, (_, idx) => ({
  id: \`log-\${idx + 1}\`,
  seq: idx + 1,
  group: GROUPS[Math.floor(idx / 100)],
  service: SERVICES[idx % SERVICES.length],
}));

export function ScrollToListyDemo() {
  let listRef: ListyRef | undefined;
  const [align, setAlign] = createSignal<ListyScrollAlign>("top");

  return (
    <Flex vertical gap="small">
      <Space wrap>
        <Segmented
          value={align()}
          onChange={(v) => setAlign(v as ListyScrollAlign)}
          options={[
            { label: "top", value: "top" },
            { label: "auto", value: "auto" },
            { label: "bottom", value: "bottom" },
          ]}
        />
        <Button onClick={() => listRef?.scrollTo(0)}>Top (0px)</Button>
        <Button
          type="primary"
          onClick={() => {
            listRef?.scrollTo({ key: "log-250", align: align() });
            message.info("Scrolled to key log-250");
          }}
        >
          Jump to #250
        </Button>
        <Button
          onClick={() => {
            listRef?.scrollTo({ groupKey: "Cluster D", align: "top" });
            message.info("Scrolled to Cluster D");
          }}
        >
          Group: Cluster D
        </Button>
        <Button onClick={() => listRef?.scrollTo({ top: 1200 })}>top: 1200px</Button>
      </Space>
      <div style={{ border: "1px solid var(--s-color-border-secondary)", "border-radius": "8px", overflow: "hidden" }}>
        <Listy
          ref={(api) => {
            listRef = api;
          }}
          items={ROWS}
          rowKey="id"
          height={260}
          itemHeight={44}
          virtual
          sticky
          group={{ key: (row) => row.group }}
          itemRender={(row) => (
            <Flex align="center" justify="space-between">
              <span>#{row.seq} — {row.service}</span>
              <Tag color={row.id === "log-250" ? "processing" : "default"}>{row.group}</Tag>
            </Flex>
          )}
        />
      </div>
    </Flex>
  );
}`,
      render: () => {
        let listRef: ListyRef | undefined;
        const [align, setAlign] = createSignal<"top" | "auto" | "bottom">("top");
        return (
          <Flex vertical gap="small">
            <Space wrap>
              <Segmented
                value={align()}
                onChange={(v) => setAlign(v as "top" | "auto" | "bottom")}
                options={[
                  { label: 'align: "top"', value: "top" },
                  { label: 'align: "auto"', value: "auto" },
                  { label: 'align: "bottom"', value: "bottom" },
                ]}
              />
              <Button onClick={() => listRef?.scrollTo(0)}>{t("回到顶部 (0)", "Top (0px)")}</Button>
              <Button
                type="primary"
                onClick={() => {
                  listRef?.scrollTo({ key: "log-250", align: align() });
                  message.info(t("已定位到 log-250", "Scrolled to key log-250"));
                }}
              >
                {t("定位到 #250", "Jump to #250")}
              </Button>
              <Button
                onClick={() => {
                  listRef?.scrollTo({ groupKey: "Cluster D", align: "top" });
                  message.info(t("已定位到分组 Cluster D", "Scrolled to group Cluster D"));
                }}
              >
                {t("分组 Cluster D", "Group: Cluster D")}
              </Button>
              <Button onClick={() => listRef?.scrollTo({ top: 1200 })}>top: 1200px</Button>
            </Space>
            <div
              style={{
                border: "1px solid var(--s-color-border-secondary)",
                "border-radius": "8px",
                overflow: "hidden",
              }}
            >
              <Listy
                ref={(api) => {
                  listRef = api;
                }}
                items={VIRTUAL_LOGS}
                rowKey="id"
                height={260}
                itemHeight={44}
                virtual
                sticky
                group={{ key: (row) => row.group }}
                itemRender={(row) => (
                  <Flex align="center" justify="space-between">
                    <span>
                      #{row.seq} — {row.service}
                    </span>
                    <Tag color={row.id === "log-250" ? "processing" : "default"}>{row.group}</Tag>
                  </Flex>
                )}
              />
            </div>
          </Flex>
        );
      },
    },
    {
      id: "horizontal",
      title: { zh: "横向滚动与悬停开关", en: "Horizontal Scroll & rowHoverable" },
      description: {
        zh: "通过 scrollWidth 为宽行内容开启横向滚动条，使用 rowHoverable 控制悬停背景反馈。",
        en: "Enable horizontal scrolling for wide rows via scrollWidth and toggle row hover highlights with rowHoverable.",
      },
      code: `import { createSignal } from "solid-js";
import { Flex, Listy, Switch, Tag, Typography } from "@s-design/sui";

interface EndpointRow {
  id: string;
  method: string;
  path: string;
  region: string;
  p99: string;
  owner: string;
}

const ENDPOINTS: EndpointRow[] = [
  { id: "e-1", method: "GET", path: "/api/v2/workspaces/{workspaceId}/deployments/recent", region: "us-east-1", p99: "48ms", owner: "runtime-core" },
  { id: "e-2", method: "POST", path: "/api/v2/workspaces/{workspaceId}/artifacts/publish", region: "eu-central-1", p99: "182ms", owner: "release-eng" },
  { id: "e-3", method: "DELETE", path: "/api/v2/workspaces/{workspaceId}/tokens/{tokenId}", region: "ap-northeast-1", p99: "61ms", owner: "identity-sec" },
];

export function WideListyDemo() {
  const [hoverable, setHoverable] = createSignal(true);

  return (
    <Flex vertical gap="small">
      <Flex align="center" gap="small">
        <Switch checked={hoverable()} onChange={setHoverable} />
        <Typography.Text>rowHoverable</Typography.Text>
      </Flex>
      <div style={{ border: "1px solid var(--s-color-border-secondary)", "border-radius": "8px", overflow: "hidden" }}>
        <Listy
          items={ENDPOINTS}
          rowKey="id"
          scrollWidth={780}
          rowHoverable={hoverable()}
          itemRender={(row) => (
            <div style={{ display: "grid", "grid-template-columns": "80px 360px 120px 80px 110px", "align-items": "center", gap: "8px" }}>
              <Tag color={row.method === "DELETE" ? "red" : row.method === "POST" ? "green" : "blue"}>{row.method}</Tag>
              <Typography.Text code>{row.path}</Typography.Text>
              <span>{row.region}</span>
              <span>{row.p99}</span>
              <Typography.Text type="secondary">{row.owner}</Typography.Text>
            </div>
          )}
        />
      </div>
    </Flex>
  );
}`,
      render: () => {
        const [hoverable, setHoverable] = createSignal(true);
        const endpoints = [
          {
            id: "e-1",
            method: "GET",
            path: "/api/v2/workspaces/{workspaceId}/deployments/recent",
            region: "us-east-1",
            p99: "48ms",
            owner: "runtime-core",
          },
          {
            id: "e-2",
            method: "POST",
            path: "/api/v2/workspaces/{workspaceId}/artifacts/publish",
            region: "eu-central-1",
            p99: "182ms",
            owner: "release-eng",
          },
          {
            id: "e-3",
            method: "DELETE",
            path: "/api/v2/workspaces/{workspaceId}/tokens/{tokenId}",
            region: "ap-northeast-1",
            p99: "61ms",
            owner: "identity-sec",
          },
        ];
        return (
          <Flex vertical gap="small">
            <Flex align="center" gap="small">
              <Switch checked={hoverable()} onChange={setHoverable} />
              <Typography.Text>rowHoverable</Typography.Text>
            </Flex>
            <div
              style={{
                border: "1px solid var(--s-color-border-secondary)",
                "border-radius": "8px",
                overflow: "hidden",
              }}
            >
              <Listy
                items={endpoints}
                rowKey="id"
                scrollWidth={780}
                rowHoverable={hoverable()}
                itemRender={(row) => (
                  <div
                    style={{
                      display: "grid",
                      "grid-template-columns": "80px 360px 120px 80px 110px",
                      "align-items": "center",
                      gap: "8px",
                    }}
                  >
                    <Tag
                      color={
                        row.method === "DELETE" ? "red" : row.method === "POST" ? "green" : "blue"
                      }
                    >
                      {row.method}
                    </Tag>
                    <Typography.Text code>{row.path}</Typography.Text>
                    <span>{row.region}</span>
                    <span>{row.p99}</span>
                    <Typography.Text type="secondary">{row.owner}</Typography.Text>
                  </div>
                )}
              />
            </div>
          </Flex>
        );
      },
    },
    {
      id: "style-class",
      title: { zh: "语义化插槽样式", en: "Semantic Slot Styling" },
      description: {
        zh: "通过 styles 或 classes 精确覆盖 root、groupHeader 与 item 三个语义化插槽。",
        en: "Target the root, groupHeader, and item slots cleanly using styles or classes.",
      },
      code: `import { Flex, Listy, Typography } from "@s-design/sui";

const ITEMS = [
  { id: "s-1", team: "Core", name: "Button", status: "Stable" },
  { id: "s-2", team: "Core", name: "Typography", status: "Stable" },
  { id: "s-3", team: "Data", name: "Listy", status: "New" },
  { id: "s-4", team: "Data", name: "QRCode", status: "New" },
];

export function SemanticListyDemo() {
  return (
    <Listy
      items={ITEMS}
      rowKey="id"
      group={{ key: (item) => item.team }}
      styles={{
        root: {
          border: "1px dashed var(--s-primary-border)",
          "border-radius": "10px",
          overflow: "hidden",
        },
        groupHeader: {
          background: "var(--s-primary-bg)",
          color: "var(--s-primary-text)",
          "letter-spacing": "0.04em",
        },
        item: {
          padding: "10px 16px",
        },
      }}
      itemRender={(item) => (
        <Flex justify="space-between" align="center">
          <Typography.Text strong>{item.name}</Typography.Text>
          <Typography.Text type="secondary">{item.status}</Typography.Text>
        </Flex>
      )}
    />
  );
}`,
      render: () => {
        const items = [
          { id: "s-1", team: "Core", name: "Button", status: "Stable" },
          { id: "s-2", team: "Core", name: "Typography", status: "Stable" },
          { id: "s-3", team: "Data", name: "Listy", status: "New" },
          { id: "s-4", team: "Data", name: "QRCode", status: "New" },
        ];
        return (
          <Listy
            items={items}
            rowKey="id"
            group={{ key: (item) => item.team }}
            styles={{
              root: {
                border: "1px dashed var(--s-primary-border)",
                "border-radius": "10px",
                overflow: "hidden",
              },
              groupHeader: {
                background: "var(--s-primary-bg)",
                color: "var(--s-primary-text)",
                "letter-spacing": "0.04em",
              },
              item: {
                padding: "10px 16px",
              },
            }}
            itemRender={(item) => (
              <Flex justify="space-between" align="center">
                <Typography.Text strong>{item.name}</Typography.Text>
                <Typography.Text type="secondary">{item.status}</Typography.Text>
              </Flex>
            )}
          />
        );
      },
    },
    {
      id: "rich",
      title: { zh: "复杂内容", en: "Rich Content" },
      description: {
        zh: "结合头像、标签、描述与操作按钮渲染富内容列表项。",
        en: "Compose avatars, tags, descriptions, and actions inside list items.",
      },
      code: `import { Avatar, Button, Flex, Listy, Tag, Typography } from "@s-design/sui";

const members = [
  { id: "1", name: "Alice", role: "Frontend", tag: "Lead", color: "#1677ff" },
  { id: "2", name: "Bob", role: "Design", tag: "Core", color: "#722ed1" },
];

export function ListyRichDemo() {
  return (
    <Listy
      items={members}
      rowKey="id"
      itemRender={(item) => (
        <Flex justify="space-between" align="center" gap="middle">
          <Flex align="center" gap="small">
            <Avatar styles={{ root: { background: item.color } }}>{item.name[0]}</Avatar>
            <div>
              <Typography.Text strong>{item.name}</Typography.Text>
              <div><Typography.Text type="secondary">{item.role}</Typography.Text></div>
            </div>
          </Flex>
          <Flex align="center" gap="small">
            <Tag color="blue">{item.tag}</Tag>
            <Button size="small" type="link">View</Button>
          </Flex>
        </Flex>
      )}
    />
  );
}`,
      render: () => {
        const members = [
          { id: "1", name: "Alice", role: "Frontend Engineer", tag: "Lead", color: "#1677ff" },
          { id: "2", name: "Bob", role: "Product Designer", tag: "Core", color: "#722ed1" },
          { id: "3", name: "Carol", role: "Backend Engineer", tag: "API", color: "#13c2c2" },
        ];
        return (
          <Listy
            items={members}
            rowKey="id"
            itemRender={(item) => (
              <Flex justify="space-between" align="center" gap="middle">
                <Flex align="center" gap="small">
                  <Avatar styles={{ root: { background: item.color } }}>{item.name[0]}</Avatar>
                  <div>
                    <Typography.Text strong>{item.name}</Typography.Text>
                    <div>
                      <Typography.Text type="secondary">{item.role}</Typography.Text>
                    </div>
                  </div>
                </Flex>
                <Flex align="center" gap="small">
                  <Tag color="blue">{item.tag}</Tag>
                  <Button
                    size="small"
                    type="link"
                    onClick={() => message.info(`${item.name} - ${item.role}`)}
                  >
                    {t("查看", "View")}
                  </Button>
                </Flex>
              </Flex>
            )}
          />
        );
      },
    },
    {
      id: "drag-sorting",
      title: { zh: "拖拽排序", en: "Drag Sorting" },
      description: {
        zh: "通过原生 HTML5 拖拽事件结合 Listy 列表实现重排。",
        en: "Reorder Listy rows interactively using HTML5 drag-and-drop.",
      },
      code: `import { createSignal } from "solid-js";
import { Flex, Listy, Typography } from "@s-design/sui";

export function ListyDragSortingDemo() {
  const [rows, setRows] = createSignal(["Design Spec", "Component API", "Unit Tests", "Release"]);
  const [dragIdx, setDragIdx] = createSignal<number | null>(null);

  return (
    <Listy
      items={rows()}
      rowKey={(item) => item}
      itemRender={(item, idx) => (
        <div
          draggable="true"
          onDragStart={() => setDragIdx(idx)}
          onDragOver={(e) => e.preventDefault()}
          onDrop={() => {
            const from = dragIdx();
            if (from === null || from === idx) return;
            setRows((prev) => {
              const next = [...prev];
              const [moved] = next.splice(from, 1);
              next.splice(idx, 0, moved);
              return next;
            });
            setDragIdx(null);
          }}
        >
          <Flex justify="space-between">
            <Typography.Text>{item}</Typography.Text>
            <Typography.Text type="secondary">Drag</Typography.Text>
          </Flex>
        </div>
      )}
    />
  );
}`,
      render: () => {
        const [rows, setRows] = createSignal([
          "Design Spec",
          "Component API",
          "Unit Tests",
          "Release",
        ]);
        const [dragIdx, setDragIdx] = createSignal<number | null>(null);
        return (
          <Listy
            items={rows()}
            rowKey={(item) => item}
            itemRender={(item, idx) => (
              <div
                draggable="true"
                style={{ cursor: "grab" }}
                onDragStart={() => setDragIdx(idx)}
                onDragOver={(e) => e.preventDefault()}
                onDrop={() => {
                  const from = dragIdx();
                  if (from === null || from === idx) return;
                  setRows((prev) => {
                    const next = [...prev];
                    const [moved] = next.splice(from, 1);
                    next.splice(idx, 0, moved);
                    return next;
                  });
                  setDragIdx(null);
                }}
              >
                <Flex justify="space-between">
                  <Typography.Text>{item}</Typography.Text>
                  <Typography.Text type="secondary">{t("拖拽排序", "Drag")}</Typography.Text>
                </Flex>
              </div>
            )}
          />
        );
      },
    },
    {
      id: "infinite",
      title: { zh: "无限加载", en: "Infinite Load" },
      description: {
        zh: "监听 onScroll 在接近底部时自动追加更多数据。",
        en: "Listen to onScroll and append additional rows when nearing the bottom.",
      },
      code: `import { createSignal } from "solid-js";
import { Button, Flex, Listy } from "@s-design/sui";

export function ListyInfiniteDemo() {
  const [items, setItems] = createSignal(Array.from({ length: 12 }, (_, i) => "Item #" + (i + 1)));
  const loadMore = () => {
    setItems((prev) => [...prev, ...Array.from({ length: 8 }, (_, i) => "Item #" + (prev.length + i + 1))]);
  };
  return (
    <Flex vertical gap="small">
      <Listy
        items={items()}
        height={220}
        virtual
        itemHeight={44}
        itemRender={(item) => <span>{item}</span>}
        onScroll={(e) => {
          const el = e.currentTarget as HTMLDivElement;
          if (el.scrollHeight - el.scrollTop - el.clientHeight < 40) loadMore();
        }}
      />
      <Button size="small" onClick={loadMore}>Load More</Button>
    </Flex>
  );
}`,
      render: () => {
        const [items, setItems] = createSignal(
          Array.from({ length: 12 }, (_, i) => `Item #${i + 1}`)
        );
        const loadMore = () => {
          setItems((prev) => [
            ...prev,
            ...Array.from({ length: 8 }, (_, i) => `Item #${prev.length + i + 1}`),
          ]);
        };
        return (
          <Flex vertical gap="small">
            <Listy
              items={items()}
              height={220}
              virtual
              itemHeight={44}
              itemRender={(item) => <span>{item}</span>}
              onScroll={(e) => {
                const el = e.currentTarget as HTMLDivElement;
                if (el.scrollHeight - el.scrollTop - el.clientHeight < 40) loadMore();
              }}
            />
            <div>
              <Button size="small" onClick={loadMore}>
                {t("加载更多", "Load More")} ({items().length})
              </Button>
            </div>
          </Flex>
        );
      },
    },
    {
      id: "scroll-to",
      title: { zh: "滚动定位", en: "Scroll to" },
      description: {
        zh: "通过 ref 的 scrollTo 滚动到指定像素位置、数据项或分组，align 控制对齐方式。onScroll 可以监听原生滚动事件。",
        en: "Use scrollTo on the ref to jump to a pixel position, an item, or a group, with align controlling alignment. onScroll listens to native scroll events.",
      },
      code: `import { createSignal } from "solid-js";
import {
  Button,
  Flex,
  InputNumber,
  Listy,
  Segmented,
  Select,
  Space,
  Typography,
  type ListyRef,
  type ListyScrollAlign,
} from "@s-design/sui";

interface ScrollItem {
  id: number;
  group: string;
}

const scrollItems: ScrollItem[] = Array.from({ length: 60 }, (_, index) => ({
  id: index,
  group: \`Group \${Math.floor(index / 10)}\`,
}));
const groups = Array.from({ length: 6 }, (_, index) => \`Group \${index}\`);

export function ListyScrollToDemo() {
  let listRef: ListyRef | undefined;
  const [align, setAlign] = createSignal<ListyScrollAlign>("top");
  const [key, setKey] = createSignal<number | null>(40);
  const [groupKey, setGroupKey] = createSignal("Group 3");
  const [scrollTop, setScrollTop] = createSignal(0);

  return (
    <Flex vertical gap="middle">
      <Flex gap="small" wrap align="center">
        <Segmented
          value={align()}
          onChange={(v) => setAlign(v as ListyScrollAlign)}
          options={["top", "bottom", "auto"]}
        />
        <Space.Compact>
          <InputNumber value={key()} onChange={setKey} min={0} max={59} style={{ width: "70px" }} />
          <Button onClick={() => listRef?.scrollTo({ key: key() ?? 0, align: align() })}>
            Scroll to item
          </Button>
        </Space.Compact>
        <Space.Compact>
          <Select
            value={groupKey()}
            onChange={(v) => setGroupKey(String(v))}
            options={groups.map((g) => ({ value: g, label: g }))}
            style={{ width: "110px" }}
          />
          <Button onClick={() => listRef?.scrollTo({ groupKey: groupKey(), align: align() })}>
            Scroll to group
          </Button>
        </Space.Compact>
        <Button onClick={() => listRef?.scrollTo(0)}>Back to top</Button>
      </Flex>
      <Listy
        ref={(api) => {
          listRef = api;
        }}
        items={scrollItems}
        rowKey={(item) => item.id}
        height={360}
        sticky
        group={{
          key: (item) => item.group,
          title: (group) => group,
        }}
        itemRender={(item) => \`Item \${item.id}\`}
        onScroll={(event) => {
          setScrollTop(Math.round((event.currentTarget as HTMLDivElement).scrollTop));
        }}
      />
      <Typography.Text type="secondary">scrollTop: {scrollTop()}px</Typography.Text>
    </Flex>
  );
}`,
      render: () => {
        interface ScrollItem {
          id: number;
          group: string;
        }
        const scrollItems: ScrollItem[] = Array.from({ length: 60 }, (_, index) => ({
          id: index,
          group: `Group ${Math.floor(index / 10)}`,
        }));
        const groups = Array.from({ length: 6 }, (_, index) => `Group ${index}`);
        let listRef: ListyRef | undefined;
        const [align, setAlign] = createSignal<ListyScrollAlign>("top");
        const [key, setKey] = createSignal<number | null>(40);
        const [groupKey, setGroupKey] = createSignal("Group 3");
        const [scrollTop, setScrollTop] = createSignal(0);

        return (
          <Flex vertical gap="middle">
            <Flex gap="small" wrap align="center">
              <Segmented
                value={align()}
                onChange={(v) => setAlign(v as ListyScrollAlign)}
                options={["top", "bottom", "auto"]}
              />
              <Space.Compact>
                <InputNumber
                  value={key()}
                  onChange={setKey}
                  min={0}
                  max={59}
                  style={{ width: "70px" }}
                />
                <Button onClick={() => listRef?.scrollTo({ key: key() ?? 0, align: align() })}>
                  {t("滚动到项", "Scroll to item")}
                </Button>
              </Space.Compact>
              <Space.Compact>
                <Select
                  value={groupKey()}
                  onChange={(v) => setGroupKey(String(v))}
                  options={groups.map((g) => ({ value: g, label: g }))}
                  styles={{ root: { width: "110px" } }}
                />
                <Button onClick={() => listRef?.scrollTo({ groupKey: groupKey(), align: align() })}>
                  {t("滚动到分组", "Scroll to group")}
                </Button>
              </Space.Compact>
              <Button onClick={() => listRef?.scrollTo(0)}>{t("回到顶部", "Back to top")}</Button>
            </Flex>
            <Listy
              ref={(api) => {
                listRef = api;
              }}
              items={scrollItems}
              rowKey={(item) => item.id}
              height={360}
              sticky
              group={{
                key: (item) => item.group,
                title: (group) => group,
              }}
              itemRender={(item) => `Item ${item.id}`}
              onScroll={(event) => {
                setScrollTop(Math.round((event.currentTarget as HTMLDivElement).scrollTop));
              }}
            />
            <Typography.Text type="secondary">scrollTop: {scrollTop()}px</Typography.Text>
          </Flex>
        );
      },
    },
  ],
  props: [
    {
      name: "items",
      description: { zh: "待渲染的数据数组", en: "Array of records to render" },
      type: "T[]",
    },
    {
      name: "itemRender",
      description: {
        zh: "单行渲染函数（必填）",
        en: "Row renderer function (required)",
      },
      type: "(item: T, index: number) => JSX.Element",
    },
    {
      name: "rowKey",
      description: {
        zh: "行唯一标识字段名或取值函数，省略时回退为索引",
        en: "Unique key field name or getter; falls back to item index",
      },
      type: "keyof T | ((item: T, index: number) => string | number)",
    },
    {
      name: "height",
      description: {
        zh: "滚动容器高度；虚拟滚动仅在传入 number 类型像素值时生效",
        en: "Scroll container height; virtualization requires a numeric pixel height",
      },
      type: "number | string",
    },
    {
      name: "itemHeight",
      description: {
        zh: "虚拟滚动模式下的固定单行高度（px）",
        en: "Fixed row height in pixels for virtual scrolling",
      },
      type: "number",
      default: "48",
    },
    {
      name: "virtual",
      description: {
        zh: "是否开启虚拟滚动（需配合数值型 height）",
        en: "Enable virtual scrolling (requires numeric height)",
      },
      type: "boolean",
      default: "false",
    },
    {
      name: "scrollWidth",
      description: {
        zh: "最小内容宽度，超出容器时触发横向滚动",
        en: "Minimum inner width to enable horizontal scrolling",
      },
      type: "number | string",
    },
    {
      name: "group",
      description: {
        zh: "分组配置（提取 groupKey 与自定义分组标题渲染）",
        en: "Grouping configuration defining key extraction and header rendering",
      },
      type: "ListyGroupConfig<T>",
    },
    {
      name: "sticky",
      description: {
        zh: "是否将当前分组标题吸顶显示",
        en: "Pin active group headers to the top while scrolling",
      },
      type: "boolean",
      default: "false",
    },
    {
      name: "rowHoverable",
      description: {
        zh: "是否启用行悬停高亮背景",
        en: "Whether rows highlight on pointer hover",
      },
      type: "boolean",
      default: "true",
    },
    {
      name: "onScroll",
      description: {
        zh: "滚动容器触发 scroll 事件时的回调",
        en: "Callback invoked when the scroll holder scrolls",
      },
      type: "(e: Event) => void",
    },
    {
      name: "ref",
      description: {
        zh: "接收 ListyRef 实例（提供 scrollTo 方法）",
        en: "Callback ref receiving the ListyRef imperative API",
      },
      type: "(api: ListyRef) => void",
    },
    {
      name: "class",
      description: { zh: "根节点类名", en: "Root element class name" },
      type: "string",
    },
    {
      name: "style",
      description: { zh: "根节点行内样式", en: "Root element inline style" },
      type: "JSX.CSSProperties | string",
    },
    {
      name: "classes",
      description: { zh: "语义化插槽类名映射", en: "Semantic slot class name map" },
      type: "SemanticClassNames<ListySlots>",
    },
    {
      name: "styles",
      description: { zh: "语义化插槽样式映射", en: "Semantic slot inline style map" },
      type: "SemanticStyles<ListySlots>",
    },
  ],
  extraTables: [
    {
      id: "listy-group-config",
      title: { zh: "ListyGroupConfig<T>", en: "ListyGroupConfig<T>" },
      description: {
        zh: "group 属性对象，按 key 聚合条目并可选渲染自定义标题。",
        en: "Configuration object for group, clustering items by key with an optional custom header renderer.",
      },
      props: [
        {
          name: "key",
          description: {
            zh: "返回条目所属分组的唯一键",
            en: "Returns the group key for an item",
          },
          type: "(item: T, index: number) => string | number",
        },
        {
          name: "title",
          description: {
            zh: "自定义分组标题内容，省略时显示 String(groupKey)",
            en: "Custom group header renderer; defaults to String(groupKey)",
          },
          type: "(groupKey: string | number, items: T[]) => JSX.Element",
        },
      ],
    },
    {
      id: "listy-ref",
      title: { zh: "ListyRef", en: "ListyRef" },
      description: {
        zh: "通过 ref 回调暴露的命令式滚动接口。",
        en: "Imperative scroll handle passed to the ref callback.",
      },
      props: [
        {
          name: "scrollTo",
          description: {
            zh: "滚动到像素位置、指定行 key 或指定分组 groupKey",
            en: "Scroll to a pixel offset, item key, or group key",
          },
          type: "(arg: ListyScrollConfig) => void",
        },
      ],
    },
    {
      id: "listy-scroll-config",
      title: { zh: "ListyScrollConfig", en: "ListyScrollConfig" },
      description: {
        zh: 'scrollTo 支持四种参数形式（其中 ListyScrollAlign 为 "top" | "bottom" | "auto"）。',
        en: 'scrollTo accepts four argument shapes (ListyScrollAlign is "top" | "bottom" | "auto").',
      },
      props: [
        {
          name: "number",
          description: {
            zh: "直接设置纵向 scrollTop（px）",
            en: "Set vertical scrollTop directly (px)",
          },
          type: "number",
        },
        {
          name: "{ top?, left? }",
          description: {
            zh: "分别设置纵向与横向滚动偏移量",
            en: "Set vertical and/or horizontal scroll offsets",
          },
          type: "{ top?: number; left?: number }",
        },
        {
          name: "{ key, align?, offset? }",
          description: {
            zh: '滚动到匹配 rowKey 的行，默认 align 为 "auto"',
            en: 'Scroll to the row matching rowKey (default align: "auto")',
          },
          type: "{ key: string | number; align?: ListyScrollAlign; offset?: number }",
        },
        {
          name: "{ groupKey, align?, offset? }",
          description: {
            zh: "滚动到匹配 group.key 的分组标题",
            en: "Scroll to the header matching group.key",
          },
          type: "{ groupKey: string | number; align?: ListyScrollAlign; offset?: number }",
        },
      ],
    },
  ],
  semanticSlots: [
    {
      slot: "root",
      description: { zh: "最外层列表容器元素（.s-listy）", en: "Outer list container (.s-listy)" },
    },
    {
      slot: "item",
      description: {
        zh: "每个数据行容器元素（.s-listy-item）",
        en: "Each data row element (.s-listy-item)",
      },
    },
    {
      slot: "groupHeader",
      description: {
        zh: "分组标题栏（含吸顶 overlay 副本，.s-listy-group-header）",
        en: "Group header bar, including sticky overlay instance (.s-listy-group-header)",
      },
    },
  ],
  designTokens: [
    {
      name: "--s-color-bg-container",
      description: { zh: "列表背景色", en: "List container background color" },
      type: "color",
      default: "#ffffff",
    },
    {
      name: "--s-color-split",
      description: {
        zh: "列表项与分组标题底部分割线颜色",
        en: "Bottom divider color for items and group headers",
      },
      type: "color",
      default: "rgba(5, 5, 5, 0.06)",
    },
    {
      name: "--s-color-text",
      description: { zh: "列表项及分组标题文字颜色", en: "Text color for items and group headers" },
      type: "color",
      default: "rgba(0, 0, 0, 0.88)",
    },
    {
      name: "--s-color-fill-tertiary",
      description: {
        zh: "开启 rowHoverable 时行悬停背景色",
        en: "Row hover background color when rowHoverable is enabled",
      },
      type: "color",
      default: "rgba(0, 0, 0, 0.04)",
    },
    {
      name: "--s-color-fill-alter",
      description: { zh: "分组标题栏背景色", en: "Group header background color" },
      type: "color",
      default: "rgba(0, 0, 0, 0.02)",
    },
    {
      name: "--s-font-size",
      description: { zh: "分组标题字号", en: "Group header font size" },
      type: "size",
      default: "14px",
    },
    {
      name: "--s-line-height",
      description: { zh: "分组标题行高", en: "Group header line height" },
      type: "number",
      default: "1.5714285714",
    },
    {
      name: "--s-motion-duration-fast",
      description: { zh: "行悬停背景过渡时长", en: "Row hover background transition duration" },
      type: "time",
      default: "0.1s",
    },
  ],
  faq: [
    {
      question: {
        zh: "为什么设置了 virtual 但滚动条没有按预期虚拟化？",
        en: "Why doesn't virtualization activate when I pass virtual?",
      },
      answer: {
        zh: '虚拟计算依赖已知像素视口高度，仅在 virtual={true} 且 height 为 number（例如 height={320}）时生效；若传入 "320px" 等字符串会退回普通渲染。',
        en: 'Virtual windowing requires a known numeric viewport height (e.g. height={320}). String heights such as "320px" fall back to non-virtual rendering.',
      },
    },
    {
      question: {
        zh: "虚拟模式下分组标题高度如何计算？",
        en: "How is the group header height calculated in virtual mode?",
      },
      answer: {
        zh: "源码中默认将每行数据高度取自 itemHeight（默认 48px），分组标题固定按 38px 估算偏移；自定义 groupHeader 样式时建议保持接近 38px 以避免位置偏移。",
        en: "Virtual layout uses itemHeight (default 48px) for rows and a fixed 38px height estimate for group headers. Keep custom groupHeader styling close to 38px tall for accurate scrollTo alignment.",
      },
    },
    {
      question: {
        zh: "scrollTo({ key }) 与 scrollTo({ groupKey }) 如何匹配目标？",
        en: "How do scrollTo({ key }) and scrollTo({ groupKey }) match targets?",
      },
      answer: {
        zh: "key 会与 rowKey 计算得到的行键严格相等匹配（===），groupKey 则与 group.key() 返回值严格匹配。请确保传入 rowKey，否则键将回退为行索引。",
        en: "key strictly matches (===) the resolved rowKey value, while groupKey matches group.key(). Always set rowKey when jumping by item ID.",
      },
    },
  ],
};
