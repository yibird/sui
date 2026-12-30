import { createSignal } from "solid-js";
import { Button, Card, Flex, Masonry, Segmented, Space, Tag, Typography } from "@s-design/sui";
import { PlusIcon, TrashIcon } from "@icons";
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
      body: "Dropdowns, popovers, and tooltips render into the top layer so overflow containers never clip overlays.",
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
      body: "Override root and item styles directly using classes and styles maps.",
      tag: "API",
      accent: "#eb2f96",
      height: 138,
    },
  },
];

const GRADIENT_CARDS = [
  { key: "g1", h: 160, title: "Alpine Lake", grad: "linear-gradient(135deg, #1677ff, #69c0ff)" },
  { key: "g2", h: 210, title: "Sunset Canyon", grad: "linear-gradient(135deg, #fa541c, #ffc069)" },
  { key: "g3", h: 140, title: "Emerald Forest", grad: "linear-gradient(135deg, #389e0d, #95de64)" },
  { key: "g4", h: 190, title: "Twilight Peak", grad: "linear-gradient(135deg, #531dab, #b37feb)" },
  { key: "g5", h: 170, title: "Coral Reef", grad: "linear-gradient(135deg, #c41d7f, #ff85c0)" },
  { key: "g6", h: 150, title: "Lagoon Breeze", grad: "linear-gradient(135deg, #08979c, #5cdbd3)" },
];

export const masonryDoc: ComponentDoc = {
  name: "Masonry",
  slug: "masonry",
  category: "layout",
  importName: "Masonry",
  title: { zh: "瀑布流", en: "Masonry" },
  description: {
    zh: "自动将不同高度的卡片按最短列排布的响应式瀑布流布局组件，内置 ResizeObserver 动态重排、fresh 模式与 RTL 支持。",
    en: "Responsive masonry grid that packs variable-height items into balanced columns using ResizeObserver, fresh recomputation, and RTL support.",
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
    code: `import { Card, Masonry } from "@s-design/sui";

export function App() {
  return (
    <Masonry
      columns={3}
      gutter={16}
      items={[
        { key: "1", data: { title: "Alpha", h: 90 } },
        { key: "2", data: { title: "Beta", h: 140 } },
      ]}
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
      title: { zh: "基础用法", en: "Basic" },
      description: {
        zh: "默认按最短列算法填充卡片，可使用 sequential 切换为顺序轮询排布。",
        en: "Packs cards into the shortest column by default, or round-robin order with sequential.",
      },
      code: `import { createSignal } from "solid-js";
import { Card, Flex, Masonry, Segmented } from "@s-design/sui";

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
        items={items}
        itemRender={(item) => (
          <Card size="small" style={{ height: item.data.height + "px" }}>
            {item.data.title}
          </Card>
        )}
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
      title: { zh: "响应式", en: "Responsive" },
      description: {
        zh: "向 columns 与 gutter 传入断点对象，自动适配不同视口宽度。",
        en: "Pass responsive breakpoint maps to columns and gutter.",
      },
      code: `import { Card, Masonry } from "@s-design/sui";

export function ResponsiveMasonryDemo() {
  return (
    <Masonry
      columns={{ xs: 1, sm: 2, md: 3, lg: 4 }}
      gutter={{ xs: 8, md: 16 }}
      items={[
        { key: "r1", data: { title: "1", h: 90 } },
        { key: "r2", data: { title: "2", h: 130 } },
        { key: "r3", data: { title: "3", h: 110 } },
        { key: "r4", data: { title: "4", h: 150 } },
      ]}
      itemRender={(it) => (
        <Card size="small" style={{ height: it.data.h + "px" }}>{it.data.title}</Card>
      )}
    />
  );
}`,
      render: () => (
        <Masonry
          columns={{ xs: 1, sm: 2, md: 3, lg: 4 }}
          gutter={{ xs: 8, md: 16 }}
          items={INITIAL_NOTES.map((it) => ({
            key: `resp-${it.key}`,
            data: it.data,
            height: it.data.height,
            children: (
              <Card size="small" style={{ height: `${it.data.height}px` }}>
                <Tag color={it.data.accent}>{it.data.tag}</Tag>
                <div style={{ "margin-top": "8px", "font-weight": 500 }}>{it.data.title}</div>
              </Card>
            ),
          }))}
        />
      ),
    },
    {
      id: "image",
      title: { zh: "图片", en: "Image" },
      description: {
        zh: "展示不等高视觉媒体卡片画廊（离线使用渐变海报卡片替代外链图片）。",
        en: "Variable-height visual media gallery.",
      },
      code: `import { Masonry } from "@s-design/sui";

export function ImageMasonryDemo() {
  return (
    <Masonry
      columns={{ xs: 2, md: 3 }}
      gutter={12}
      items={posters}
      itemRender={(item) => (
        <div
          style={{
            height: item.data.h + "px",
            background: item.data.grad,
            "border-radius": "8px",
            display: "flex",
            "align-items": "flex-end",
            padding: "12px",
            color: "#fff",
            "font-weight": 600,
          }}
        >
          {item.data.title}
        </div>
      )}
    />
  );
}`,
      render: () => (
        <Masonry
          columns={{ xs: 2, md: 3 }}
          gutter={12}
          items={GRADIENT_CARDS.map((c) => ({ key: c.key, data: c, height: c.h }))}
          itemRender={(item) => (
            <div
              style={{
                height: `${item.data.h}px`,
                background: item.data.grad,
                "border-radius": "8px",
                display: "flex",
                "align-items": "flex-end",
                padding: "12px",
                color: "#fff",
                "font-weight": 600,
              }}
            >
              {item.data.title}
            </div>
          )}
        />
      ),
    },
    {
      id: "dynamic",
      title: { zh: "动态更新", en: "Dynamic" },
      description: {
        zh: "动态新增与删除瀑布流卡片，组件平滑重排并淡出移除项。",
        en: "Dynamically append and remove masonry items with smooth fade transitions.",
      },
      code: `import { createSignal } from "solid-js";
import { Button, Card, Flex, Masonry } from "@s-design/sui";

export function DynamicMasonryDemo() {
  const [items, setItems] = createSignal(initial);
  const addItem = () =>
    setItems((prev) => [...prev, { key: Date.now(), data: { title: "New", h: 110 } }]);
  return (
    <Flex vertical gap="middle">
      <Button type="primary" onClick={addItem}>Add Card</Button>
      <Masonry columns={3} gutter={12} items={items()} itemRender={(it) => <Card size="small" style={{ height: it.data.h + "px" }}>{it.data.title}</Card>} />
    </Flex>
  );
}`,
      render: () => {
        let nextId = 100;
        const [items, setItems] = createSignal(INITIAL_NOTES.slice(0, 4));
        return (
          <Flex vertical gap="middle">
            <Space>
              <Button
                type="primary"
                size="small"
                icon={<PlusIcon size={14} />}
                onClick={() => {
                  const id = ++nextId;
                  const h = 90 + (id % 4) * 24;
                  setItems((prev) => [
                    ...prev,
                    {
                      key: id,
                      data: {
                        title: `Note #${id}`,
                        body: "Dynamically appended masonry card.",
                        tag: "New",
                        accent: "#1677ff",
                        height: h,
                      },
                    },
                  ]);
                }}
              >
                {t("新增卡片", "Add Card")}
              </Button>
              <Button
                size="small"
                icon={<TrashIcon size={14} />}
                disabled={items().length === 0}
                onClick={() => setItems((prev) => prev.slice(0, -1))}
              >
                {t("移除末项", "Remove Last")}
              </Button>
            </Space>
            <Masonry
              columns={3}
              gutter={12}
              items={items().map((it) => ({ key: it.key, data: it.data, height: it.data.height }))}
              itemRender={(item) => (
                <Card size="small" style={{ height: `${item.data.height}px` }}>
                  <Typography.Text strong>{item.data.title}</Typography.Text>
                  <div style={{ "font-size": "12px", color: "var(--s-color-text-secondary)" }}>
                    {item.data.body}
                  </div>
                </Card>
              )}
            />
          </Flex>
        );
      },
    },
    {
      id: "style-class",
      title: { zh: "自定义语义结构的样式和类", en: "Custom semantic dom styling" },
      description: {
        zh: "通过 classes 与 styles（对象或函数）定制 root 与 item 插槽。",
        en: "Customize root and item semantic slots via object or function classes and styles.",
      },
      code: `import { Masonry, Typography } from "@s-design/sui";

export function StyleClassMasonryDemo() {
  return (
    <Masonry
      columns={3}
      gutter={12}
      items={[
        { key: "s1", data: { text: "Token A", h: 72 } },
        { key: "s2", data: { text: "Token B", h: 108 } },
        { key: "s3", data: { text: "Token C", h: 86 } },
      ]}
      classes={{ root: "demo-masonry-root", item: "demo-masonry-item" }}
      styles={({ props }) => ({
        root: {
          padding: props.columns === 3 ? "12px" : "8px",
          border: "1px dashed var(--s-primary-border)",
          "border-radius": "8px",
        },
        item: {
          padding: "12px",
          background: "var(--s-primary-bg)",
          border: "1px solid var(--s-primary-border)",
          "border-radius": "8px",
        },
      })}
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
            { key: "s1", data: { text: "Token A", h: 72 }, height: 72 },
            { key: "s2", data: { text: "Token B", h: 108 }, height: 108 },
            { key: "s3", data: { text: "Token C", h: 86 }, height: 86 },
          ]}
          classes={{ root: "demo-masonry-root", item: "demo-masonry-item" }}
          styles={({ props }) => ({
            root: {
              padding: props.columns === 3 ? "12px" : "8px",
              border: "1px dashed var(--s-primary-border)",
              "border-radius": "8px",
            },
            item: {
              padding: "12px",
              background: "var(--s-primary-bg)",
              border: "1px solid var(--s-primary-border)",
              "border-radius": "8px",
            },
          })}
          itemRender={(item) => (
            <div style={{ height: `${item.data.h}px` }}>
              <Typography.Text strong>{item.data.text}</Typography.Text>
            </div>
          )}
        />
      ),
    },
    {
      id: "fresh",
      title: { zh: "持续监听尺寸变化", en: "Fresh Re-layout" },
      description: {
        zh: "开启 fresh 后每次数据更新都会跳过列缓存并重新计算最短列分布。",
        en: "With fresh enabled, every update bypasses the column cache and re-packs shortest columns.",
      },
      code: `import { createSignal } from "solid-js";
import { Button, Card, Flex, Masonry } from "@s-design/sui";

export function FreshMasonryDemo() {
  const [flip, setFlip] = createSignal(false);
  return (
    <Flex vertical gap="middle">
      <Button size="small" onClick={() => setFlip((v) => !v)}>Swap Heights</Button>
      <Masonry
        columns={2}
        gutter={12}
        fresh
        items={[
          { key: "a", data: "A", height: flip() ? 140 : 80 },
          { key: "b", data: "B", height: flip() ? 80 : 140 },
          { key: "c", data: "C", height: 70 },
        ]}
        itemRender={(item) => <Card size="small" style={{ height: item.height + "px" }}>Item {item.data}</Card>}
      />
    </Flex>
  );
}`,
      render: () => {
        const [flip, setFlip] = createSignal(false);
        return (
          <Flex vertical gap="middle">
            <div>
              <Button size="small" onClick={() => setFlip((v) => !v)}>
                {t("交换卡片高度 (fresh 重排)", "Swap Heights (fresh)")}
              </Button>
            </div>
            <Masonry
              columns={2}
              gutter={12}
              fresh
              items={[
                { key: "a", data: "A", height: flip() ? 140 : 80 },
                { key: "b", data: "B", height: flip() ? 80 : 140 },
                { key: "c", data: "C", height: 70 },
              ]}
              itemRender={(item) => (
                <Card size="small" style={{ height: `${item.height}px` }}>
                  <Typography.Text strong>Item {item.data}</Typography.Text>
                  <div style={{ "font-size": "12px", color: "var(--s-color-text-secondary)" }}>
                    height: {item.height}px
                  </div>
                </Card>
              )}
            />
          </Flex>
        );
      },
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
        zh: "卡片间距，可传单值、断点对象或 [水平, 垂直] 元组",
        en: "Gap between items",
      },
      type: "MasonryGutter | [MasonryGutter, MasonryGutter]",
      default: "16",
    },
    {
      name: "sequential",
      description: {
        zh: "是否按顺序轮询分配列",
        en: "Assign columns sequentially instead of shortest-column packing",
      },
      type: "boolean",
      default: "false",
    },
    {
      name: "fresh",
      description: {
        zh: "是否在数据更新时跳过列缓存重新计算排布",
        en: "Bypass column cache on updates",
      },
      type: "boolean",
      default: "false",
    },
    {
      name: "itemRender",
      description: { zh: "自定义卡片渲染函数", en: "Custom item renderer" },
      type: "(item: MasonryItemType<T> & { index: number }) => JSX.Element",
    },
    {
      name: "onLayoutChange",
      description: { zh: "布局计算完成后返回列分布信息", en: "Layout change callback" },
      type: "(sortInfo: Array<{ key: string | number; column: number }>) => void",
    },
    {
      name: "classes",
      description: {
        zh: "语义化插槽类名映射（支持对象或函数）",
        en: "Semantic slot class name map (object or function)",
      },
      type: "Resolvable<SemanticClassNames<'root' | 'item'>, MasonryProps<T>>",
    },
    {
      name: "styles",
      description: {
        zh: "语义化插槽行内样式映射（支持对象或函数）",
        en: "Semantic slot inline style map (object or function)",
      },
      type: "Resolvable<SemanticStyles<'root' | 'item'>, MasonryProps<T>>",
    },
  ],
  semanticSlots: [
    { slot: "root", description: { zh: "瀑布流根容器", en: "Root masonry container" } },
    {
      slot: "item",
      description: { zh: "瀑布流单个项包裹节点", en: "Individual masonry item wrapper" },
    },
  ],
  faq: [
    {
      question: { zh: "fresh 与默认模式有何区别？", en: "What does fresh do?" },
      answer: {
        zh: "默认模式会缓存每个 key 所在列以防止卡片剧烈跳动；开启 fresh 后每次更新都会根据当前高度重新计算最短列。",
        en: "By default Masonry caches column assignments per key to prevent jarring jumps. Enabling fresh recomputes optimal columns on every update.",
      },
    },
  ],
};
