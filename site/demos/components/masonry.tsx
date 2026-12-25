import { createSignal } from "solid-js";
import { Button, Card, Flex, Masonry, Segmented, Space, Tag, Typography } from "@sui";
import { PlusIcon, TrashIcon } from "_utils/icons";
import { t } from "../../state";
import type { ComponentDoc } from "../types";

interface NoteData {
  title: string;
  body: string;
  tag: string;
  accent: string;
  height: number;
}

const INITIAL_NOTES: Array<{ key: number; data: NoteData }> = [
  {
    key: 1,
    data: {
      title: "Design Tokens",
      body: "Unified light, dark, and compact variables driven by CSS custom properties.",
      tag: "System",
      accent: "#1677ff",
      height: 112,
    },
  },
  {
    key: 2,
    data: {
      title: "Grid & Flex",
      body: "Combine 24-column responsive rows with flexible alignment utilities for dashboards and workspace shells.",
      tag: "Layout",
      accent: "#52c41a",
      height: 152,
    },
  },
  {
    key: 3,
    data: {
      title: "Focus Ring",
      body: "Consistent keyboard navigation outlines.",
      tag: "A11y",
      accent: "#722ed1",
      height: 92,
    },
  },
  {
    key: 4,
    data: {
      title: "Portal Popups",
      body: "Dropdowns, popovers, and tooltips render into the top layer so overflow: hidden containers never clip floating overlays.",
      tag: "Overlay",
      accent: "#fa8c16",
      height: 168,
    },
  },
  {
    key: 5,
    data: {
      title: "SolidJS 2.0 Signals",
      body: "Fine-grained reactivity without virtual DOM diffing overhead.",
      tag: "Core",
      accent: "#13c2c2",
      height: 120,
    },
  },
  {
    key: 6,
    data: {
      title: "Semantic Slots",
      body: "Override root and item styles directly using classes and styles maps without fighting selector specificity.",
      tag: "API",
      accent: "#eb2f96",
      height: 138,
    },
  },
];

export const masonryDoc: ComponentDoc = {
  name: "Masonry",
  slug: "masonry",
  category: "layout",
  importName: "Masonry",
  title: { zh: "瀑布流", en: "Masonry" },
  description: {
    zh: "自动将不同高度的卡片按最短列排布的响应式瀑布流布局组件，内置 ResizeObserver 动态重排与 RTL 支持。",
    en: "Responsive masonry grid that packs variable-height items into balanced columns using ResizeObserver and RTL support.",
  },
  whenToUse: {
    zh: [
      "展示高度参差不齐的图片画廊、灵感笔记或卡片流内容时。",
      "希望随容器宽度变化自动切换列数并避免垂直留白浪费时。",
      "需要通过 itemRender 自定义内容渲染或监听列分布结果时。",
    ],
    en: [
      "When presenting variable-height media cards, notes, or inspiration feeds.",
      "When columns should adapt across breakpoints without uneven vertical gaps.",
      "When custom item rendering or column placement feedback is required.",
    ],
  },
  howToUse: {
    description: {
      zh: "向 items 传入带唯一 key 与 data 的数组，并指定 columns 与 gutter。",
      en: "Pass an array of keyed items with data, plus columns and gutter values.",
    },
    code: `import { Card, Masonry } from "sui";

const items = [
  { key: "1", data: { title: "Alpha", h: 90 } },
  { key: "2", data: { title: "Beta", h: 140 } },
  { key: "3", data: { title: "Gamma", h: 110 } },
];

export function App() {
  return (
    <Masonry
      columns={3}
      gutter={16}
      items={items}
      itemRender={(item) => (
        <Card size="small" style={{ height: item.data.h + "px" }}>
          {item.data.title}
        </Card>
      )}
    />
  );
}`,
  },
  demos: [
    {
      id: "basic",
      title: { zh: "基础瀑布流", en: "Basic" },
      description: {
        zh: "默认按最短列算法填充卡片，可使用 sequential 切换为顺序轮询排布。",
        en: "Packs cards into the shortest column by default, or round-robin order with sequential.",
      },
      code: `import { createSignal } from "solid-js";
import { Card, Flex, Masonry, Segmented } from "sui";

const blocks = [
  { key: 1, data: { title: "Card 1", height: 100 } },
  { key: 2, data: { title: "Card 2", height: 150 } },
  { key: 3, data: { title: "Card 3", height: 85 } },
  { key: 4, data: { title: "Card 4", height: 130 } },
  { key: 5, data: { title: "Card 5", height: 110 } },
  { key: 6, data: { title: "Card 6", height: 95 } },
];

export function BasicMasonryDemo() {
  const [sequential, setSequential] = createSignal(false);

  return (
    <Flex vertical gap="middle">
      <Segmented
        options={[
          { label: "Shortest column", value: "shortest" },
          { label: "Sequential", value: "sequential" },
        ]}
        value={sequential() ? "sequential" : "shortest"}
        onChange={(v) => setSequential(v === "sequential")}
      />
      <Masonry
        columns={3}
        gutter={16}
        sequential={sequential()}
        items={blocks.map((item) => ({
          ...item,
          children: (
            <Card size="small" style={{ height: item.data.height + "px" }}>
              {item.data.title}
            </Card>
          ),
        }))}
      />
    </Flex>
  );
}`,
      render: () => {
        const [sequential, setSequential] = createSignal(false);
        return (
          <Flex vertical gap="middle">
            <Segmented
              options={[
                { label: t("最短列优先", "Shortest column"), value: "shortest" },
                { label: t("顺序轮询", "Sequential"), value: "sequential" },
              ]}
              value={sequential() ? "sequential" : "shortest"}
              onChange={(v) => setSequential(v === "sequential")}
            />
            <Masonry
              columns={3}
              gutter={16}
              sequential={sequential()}
              items={INITIAL_NOTES.map((item) => ({
                ...item,
                height: item.data.height,
                children: (
                  <Card
                    size="small"
                    styles={{
                      root: {
                        "border-top": `3px solid ${item.data.accent}`,
                        height: `${item.data.height}px`,
                      },
                    }}
                  >
                    <Typography.Text strong>{item.data.title}</Typography.Text>
                    <div
                      style={{
                        "margin-top": "6px",
                        "font-size": "12px",
                        color: "var(--s-color-text-secondary)",
                      }}
                    >
                      {item.data.body}
                    </div>
                  </Card>
                ),
              }))}
            />
          </Flex>
        );
      },
    },
    {
      id: "responsive",
      title: { zh: "响应式列数", en: "Responsive Columns" },
      description: {
        zh: "向 columns 传入断点对象 { xs, sm, md, lg, xl }，自动匹配当前视口宽度。",
        en: "Pass a breakpoint object to columns to adapt column counts across viewport sizes.",
      },
      code: `import { Card, Masonry } from "sui";

const items = [
  { key: "r1", data: { title: "1", h: 90 } },
  { key: "r2", data: { title: "2", h: 130 } },
  { key: "r3", data: { title: "3", h: 110 } },
  { key: "r4", data: { title: "4", h: 150 } },
  { key: "r5", data: { title: "5", h: 100 } },
  { key: "r6", data: { title: "6", h: 120 } },
];

export function ResponsiveMasonryDemo() {
  return (
    <Masonry
      columns={{ xs: 1, sm: 2, md: 3, lg: 4 }}
      gutter={12}
      items={items.map((it) => ({
        ...it,
        children: (
          <Card size="small" style={{ height: it.data.h + "px" }}>
            Item {it.data.title}
          </Card>
        ),
      }))}
    />
  );
}`,
      render: () => (
        <Masonry
          columns={{ xs: 1, sm: 2, md: 3, lg: 4 }}
          gutter={12}
          items={INITIAL_NOTES.map((it, idx) => ({
            key: `resp-${it.key}`,
            data: it.data,
            height: 84 + (idx % 3) * 32,
            children: (
              <Card
                size="small"
                styles={{
                  root: {
                    height: `${84 + (idx % 3) * 32}px`,
                    background: "var(--s-color-fill-quaternary)",
                  },
                }}
              >
                <Typography.Text strong>{`${t("卡片", "Item")} #${idx + 1}`}</Typography.Text>
                <div
                  style={{
                    "margin-top": "4px",
                    "font-size": "12px",
                    color: "var(--s-color-text-tertiary)",
                  }}
                >
                  {it.data.tag}
                </div>
              </Card>
            ),
          }))}
        />
      ),
    },
    {
      id: "dynamic",
      title: { zh: "动态增删元素", en: "Dynamic Add & Remove" },
      description: {
        zh: "新增或移除卡片后，Masonry 会通过 ResizeObserver 与响应式依赖平滑重算坐标。",
        en: "Adding or removing items triggers smooth coordinate recalculation via ResizeObserver.",
      },
      code: `import { createSignal } from "solid-js";
import { Button, Card, Flex, Masonry, Space } from "sui";
import { PlusIcon, TrashIcon } from "_utils/icons";

export function DynamicMasonryDemo() {
  let seq = 4;
  const heights = [84, 118, 146, 98];
  const [items, setItems] = createSignal([
    { key: 1, data: { label: "Note 1", h: 92 } },
    { key: 2, data: { label: "Note 2", h: 132 } },
    { key: 3, data: { label: "Note 3", h: 108 } },
  ]);

  const addItem = () => {
    const id = seq++;
    setItems((prev) => [...prev, { key: id, data: { label: "Note " + id, h: heights[id % 4] } }]);
  };

  const removeLast = () => {
    setItems((prev) => (prev.length > 1 ? prev.slice(0, -1) : prev));
  };

  return (
    <Flex vertical gap="middle">
      <Space>
        <Button type="primary" icon={<PlusIcon size={14} />} onClick={addItem}>
          Add item
        </Button>
        <Button icon={<TrashIcon size={14} />} onClick={removeLast}>
          Remove last
        </Button>
      </Space>
      <Masonry
        columns={3}
        gutter={12}
        items={items()}
        itemRender={(item) => (
          <Card size="small" style={{ height: item.data.h + "px" }}>
            {item.data.label}
          </Card>
        )}
      />
    </Flex>
  );
}`,
      render: () => {
        let nextId = 5;
        const heightPool = [84, 118, 146, 98, 128];
        const [items, setItems] = createSignal(
          INITIAL_NOTES.slice(0, 4).map((n) => ({
            key: n.key,
            data: n.data,
          }))
        );
        const [layoutSummary, setLayoutSummary] = createSignal("");

        const addItem = () => {
          const id = nextId++;
          const h = heightPool[id % heightPool.length];
          setItems((prev) => [
            ...prev,
            {
              key: id,
              data: {
                title: `${t("动态卡片", "Note")} #${id}`,
                body: t("新增后自动填入当前最短列。", "Automatically placed into shortest column."),
                tag: "Live",
                accent: "#1677ff",
                height: h,
              },
            },
          ]);
        };

        const removeItem = (key: number) => {
          setItems((prev) => prev.filter((it) => it.key !== key));
        };

        return (
          <Flex vertical gap="middle">
            <Space wrap>
              <Button type="primary" icon={<PlusIcon size={14} />} onClick={addItem}>
                {t("添加卡片", "Add item")}
              </Button>
              <Button
                icon={<TrashIcon size={14} />}
                disabled={items().length === 0}
                onClick={() => setItems((prev) => prev.slice(0, -1))}
              >
                {t("移除末项", "Remove last")}
              </Button>
              {layoutSummary() && (
                <Typography.Text type="secondary" style={{ "font-size": "12px" }}>
                  {layoutSummary()}
                </Typography.Text>
              )}
            </Space>
            <Masonry
              columns={3}
              gutter={12}
              items={items()}
              onLayoutChange={(info) =>
                setLayoutSummary(
                  `${t("共", "Items:")} ${info.length} · ${t("列分布", "Cols")}: ${info
                    .map((x) => `c${x.column}`)
                    .join(", ")}`
                )
              }
              itemRender={(item) => (
                <Card
                  size="small"
                  styles={{ root: { height: `${item.data.height}px` } }}
                  extra={
                    <Button
                      type="text"
                      size="small"
                      aria-label={t("删除卡片", "Remove item")}
                      icon={<TrashIcon size={12} />}
                      onClick={() => removeItem(Number(item.key))}
                    />
                  }
                  title={item.data.title}
                >
                  <span style={{ "font-size": "12px", color: "var(--s-color-text-secondary)" }}>
                    {item.data.body}
                  </span>
                </Card>
              )}
            />
          </Flex>
        );
      },
    },
    {
      id: "variable-gutter",
      title: { zh: "动态间距", en: "Variable Gutters" },
      description: {
        zh: "gutter 支持传入单个数字或 [水平间距, 垂直间距] 元组。",
        en: "Pass either a single number or a [horizontal, vertical] tuple to gutter.",
      },
      code: `import { createSignal } from "solid-js";
import { Card, Flex, Masonry, Segmented } from "sui";

const items = [
  { key: "g1", data: { title: "Block A", h: 72 } },
  { key: "g2", data: { title: "Block B", h: 108 } },
  { key: "g3", data: { title: "Block C", h: 86 } },
  { key: "g4", data: { title: "Block D", h: 96 } },
];

export function GutterMasonryDemo() {
  const [preset, setPreset] = createSignal<"compact" | "normal" | "split">("normal");
  const gutter = () => {
    if (preset() === "compact") return 8;
    if (preset() === "split") return [28, 8] as [number, number];
    return 16;
  };

  return (
    <Flex vertical gap="middle">
      <Segmented
        options={[
          { label: "8px", value: "compact" },
          { label: "16px", value: "normal" },
          { label: "[28, 8]", value: "split" },
        ]}
        value={preset()}
        onChange={(v) => setPreset(v as "compact" | "normal" | "split")}
      />
      <Masonry
        columns={2}
        gutter={gutter()}
        items={items}
        itemRender={(item) => (
          <Card size="small" style={{ height: item.data.h + "px" }}>
            {item.data.title}
          </Card>
        )}
      />
    </Flex>
  );
}`,
      render: () => {
        const [preset, setPreset] = createSignal<"compact" | "normal" | "split">("normal");
        const gutter = (): number | [number, number] => {
          if (preset() === "compact") return 8;
          if (preset() === "split") return [28, 8];
          return 16;
        };
        return (
          <Flex vertical gap="middle">
            <Segmented
              options={[
                { label: t("紧凑 8px", "8px"), value: "compact" },
                { label: t("默认 16px", "16px"), value: "normal" },
                { label: t("横向大间距 [28, 8]", "[28, 8]"), value: "split" },
              ]}
              value={preset()}
              onChange={(v) => setPreset(v as "compact" | "normal" | "split")}
            />
            <Masonry
              columns={2}
              gutter={gutter()}
              items={INITIAL_NOTES.slice(0, 4)}
              itemRender={(item) => (
                <Card
                  size="small"
                  styles={{
                    root: {
                      height: `${Math.min(item.data.height, 128)}px`,
                      background: "var(--s-color-fill-tertiary)",
                    },
                  }}
                >
                  <Typography.Text strong>{item.data.title}</Typography.Text>
                  <div
                    style={{
                      "margin-top": "4px",
                      "font-size": "12px",
                      color: "var(--s-color-text-secondary)",
                    }}
                  >
                    {item.data.tag}
                  </div>
                </Card>
              )}
            />
          </Flex>
        );
      },
    },
    {
      id: "custom-item-render",
      title: { zh: "自定义 itemRender", en: "Custom itemRender" },
      description: {
        zh: "通过 itemRender(item) 拿到 data 与当前索引 index，构建结构化卡片内容，也可通过 column 固定所在列。",
        en: "Use itemRender(item) to access data and index when rendering rich cards, or pin items via column.",
      },
      code: `import { Flex, Masonry, Tag, Typography } from "sui";

const cards = [
  { key: "c1", column: 0, data: { title: "Pinned Col 0", tag: "Pinned", color: "blue", h: 100 } },
  { key: "c2", data: { title: "Auto Slot", tag: "Feed", color: "green", h: 132 } },
  { key: "c3", data: { title: "Metric Digest", tag: "Stats", color: "purple", h: 96 } },
  { key: "c4", data: { title: "Release Notes", tag: "Docs", color: "orange", h: 118 } },
];

export function ItemRenderDemo() {
  return (
    <Masonry
      columns={3}
      gutter={16}
      items={cards}
      itemRender={(item) => (
        <Flex
          vertical
          gap={6}
          style={{
            padding: "12px 14px",
            height: item.data.h + "px",
            background: "var(--s-color-bg-container)",
            border: "1px solid var(--s-color-border-secondary)",
            "border-radius": "8px",
          }}
        >
          <Flex justify="space-between" align="center">
            <Typography.Text strong>{item.data.title}</Typography.Text>
            <Tag color={item.data.color}>{item.data.tag}</Tag>
          </Flex>
          <Typography.Text type="secondary" style={{ "font-size": "12px" }}>
            Index #{item.index}
          </Typography.Text>
        </Flex>
      )}
    />
  );
}`,
      render: () => {
        const tagColors = ["blue", "green", "purple", "orange", "cyan", "magenta"];
        return (
          <Masonry
            columns={3}
            gutter={16}
            items={INITIAL_NOTES.map((n, i) => ({
              ...n,
              column: i === 0 ? 0 : undefined,
            }))}
            itemRender={(item) => (
              <Flex
                vertical
                gap={6}
                style={{
                  padding: "12px 14px",
                  height: `${item.data.height}px`,
                  background: "var(--s-color-bg-container)",
                  border: "1px solid var(--s-color-border-secondary)",
                  "border-radius": "8px",
                  "box-sizing": "border-box",
                }}
              >
                <Flex justify="space-between" align="center">
                  <Typography.Text strong>{item.data.title}</Typography.Text>
                  <Tag color={tagColors[item.index % tagColors.length]}>{item.data.tag}</Tag>
                </Flex>
                <Typography.Text type="secondary" style={{ "font-size": "12px" }}>
                  {item.data.body}
                </Typography.Text>
                <Typography.Text
                  type="secondary"
                  style={{ "font-size": "11px", "margin-top": "auto" }}
                >
                  {`${t("索引", "Index")} #${item.index}${item.column !== undefined ? ` · ${t("固定第 0 列", "Pinned col 0")}` : ""}`}
                </Typography.Text>
              </Flex>
            )}
          />
        );
      },
    },
    {
      id: "semantic-slots",
      title: { zh: "语义化插槽", en: "Semantic Slots" },
      description: {
        zh: "通过 classes 与 styles 分别控制 root 容器和每个 item 元素的外观。",
        en: "Target the root container and individual item elements through classes and styles.",
      },
      code: `import { Masonry, Typography } from "sui";

const items = [
  { key: "s1", data: { text: "Semantic Root + Item", h: 72 } },
  { key: "s2", data: { text: "Consistent radius & border", h: 104 } },
  { key: "s3", data: { text: "No global CSS leakage", h: 88 } },
];

export function SemanticMasonryDemo() {
  return (
    <Masonry
      columns={3}
      gutter={12}
      items={items}
      styles={{
        root: {
          padding: "12px",
          background: "var(--s-color-fill-quaternary)",
          border: "1px dashed var(--s-color-border)",
          "border-radius": "10px",
        },
        item: {
          padding: "12px",
          background: "var(--s-primary-bg)",
          border: "1px solid var(--s-primary-border)",
          "border-radius": "8px",
        },
      }}
      itemRender={(item) => (
        <div style={{ height: item.data.h + "px" }}>
          <Typography.Text strong>{item.data.text}</Typography.Text>
        </div>
      )}
    />
  );
}`,
      render: () => (
        <Masonry
          columns={3}
          gutter={12}
          items={[
            { key: "s1", data: { text: t("语义化容器与单项", "Semantic Root + Item"), h: 72 } },
            {
              key: "s2",
              data: { text: t("统一圆角与边框", "Consistent radius & border"), h: 104 },
            },
            { key: "s3", data: { text: t("无全局样式污染", "No global CSS leakage"), h: 88 } },
          ]}
          styles={{
            root: {
              padding: "12px",
              background: "var(--s-color-fill-quaternary)",
              border: "1px dashed var(--s-color-border)",
              "border-radius": "10px",
            },
            item: {
              padding: "12px",
              background: "var(--s-primary-bg)",
              border: "1px solid var(--s-primary-border)",
              "border-radius": "8px",
            },
          }}
          itemRender={(item) => (
            <div style={{ height: `${item.data.h}px` }}>
              <Typography.Text strong>{item.data.text}</Typography.Text>
            </div>
          )}
        />
      ),
    },
  ],
  props: [
    {
      name: "items",
      description: { zh: "瀑布流数据项数组", en: "Array of masonry item definitions" },
      type: "MasonryItemType<T>[]",
    },
    {
      name: "columns",
      description: {
        zh: "列数，支持数字或响应式断点对象",
        en: "Number of columns or responsive breakpoint map",
      },
      type: "number | Partial<Record<Breakpoint, number>>",
      default: "3",
    },
    {
      name: "gutter",
      description: {
        zh: "卡片间距，可传单值或 [水平, 垂直] 元组",
        en: "Gap between items as a number or [horizontal, vertical] tuple",
      },
      type: "number | [number, number]",
      default: "16",
    },
    {
      name: "sequential",
      description: {
        zh: "是否按顺序轮询分配列（默认优先放入最短列）",
        en: "Assign columns sequentially instead of shortest-column packing",
      },
      type: "boolean",
      default: "false",
    },
    {
      name: "fresh",
      description: {
        zh: "是否在数据更新时跳过列位置与内容缓存，强制重新计算列排布并刷新项内容（默认关闭以保持已有卡片稳定无闪烁）",
        en: "Bypass column and item content caching so updates re-pack columns and re-render items freshly (defaults to false for flicker-free stability)",
      },
      type: "boolean",
      default: "false",
    },
    {
      name: "itemRender",
      description: {
        zh: "自定义卡片渲染函数（优先级高于 item.children）",
        en: "Custom item renderer (takes precedence over item.children)",
      },
      type: "(item: MasonryItemType<T> & { index: number }) => JSX.Element",
    },
    {
      name: "onLayoutChange",
      description: {
        zh: "布局计算完成后返回每个元素的列分布信息",
        en: "Callback invoked after layout with each item's assigned column",
      },
      type: "(sortInfo: Array<{ key: string | number; column: number }>) => void",
    },
    {
      name: "class",
      description: { zh: "根节点类名", en: "Root element class name" },
      type: "string",
    },
    {
      name: "style",
      description: { zh: "根节点内联样式", en: "Root element inline style" },
      type: "JSX.CSSProperties | string",
    },
    {
      name: "classes",
      description: { zh: "语义化插槽类名映射", en: "Semantic slot class name map" },
      type: "SemanticClassNames<MasonrySlots>",
    },
    {
      name: "styles",
      description: { zh: "语义化插槽样式映射", en: "Semantic slot inline style map" },
      type: "SemanticStyles<MasonrySlots>",
    },
  ],
  extraTables: [
    {
      id: "masonry-item-type",
      title: { zh: "MasonryItemType<T>", en: "MasonryItemType<T>" },
      description: {
        zh: "items 数组中每个元素的数据结构。",
        en: "Structure of each entry in the items array.",
      },
      props: [
        {
          name: "key",
          description: { zh: "唯一标识键", en: "Unique key for the item" },
          type: "string | number",
        },
        {
          name: "data",
          description: { zh: "透传给 itemRender 的业务数据", en: "Payload passed to itemRender" },
          type: "T",
        },
        {
          name: "column",
          description: {
            zh: "指定固定列索引（从 0 开始，超出范围时回退自动分配）",
            en: "Optional 0-based column index to pin the item",
          },
          type: "number",
        },
        {
          name: "height",
          description: {
            zh: "元素挂载前用于估算布局的回退高度（px）",
            en: "Fallback height (px) before DOM measurement completes",
          },
          type: "number",
          default: "100",
        },
        {
          name: "children",
          description: {
            zh: "未提供 itemRender 时直接渲染的内容节点",
            en: "Content rendered when itemRender is not supplied",
          },
          type: "JSX.Element",
        },
      ],
    },
  ],
  semanticSlots: [
    {
      slot: "root",
      description: { zh: "瀑布流容器根元素", en: "Masonry container element" },
    },
    {
      slot: "item",
      description: { zh: "单个定位卡片容器", en: "Individual positioned item wrapper" },
    },
  ],
  faq: [
    {
      question: {
        zh: "Masonry 是否使用专门的组件级 CSS Token？",
        en: "Does Masonry expose component-level CSS variables?",
      },
      answer: {
        zh: "Masonry 的样式文件仅负责绝对定位、GPU translate3d 过渡与 contain: layout style 优化，没有额外的 --s-* Token；间距与列数直接通过 gutter 与 columns 控制。",
        en: "Masonry's stylesheet handles absolute positioning, translate3d transitions, and layout containment with no extra --s-* tokens. Control spacing and columns via gutter and columns.",
      },
    },
    {
      question: {
        zh: "图片或内容异步撑高后会不会重叠？",
        en: "Will items overlap if their content grows asynchronously?",
      },
      answer: {
        zh: "不会。组件内部对每个 item 节点挂载了 ResizeObserver，尺寸变化后会自动通过 requestAnimationFrame 节流重算所有列高度。",
        en: "No. Masonry attaches a ResizeObserver to every item element and schedules a requestAnimationFrame layout pass whenever an item's height changes.",
      },
    },
  ],
};
