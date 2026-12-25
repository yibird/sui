import { createSignal } from "solid-js";
import { Flex, Pagination, Segmented, Space, Switch, Tag } from "@sui";
import { t } from "../../state";
import type { ComponentDoc } from "../types";

export const paginationDoc: ComponentDoc = {
  name: "Pagination",
  slug: "pagination",
  category: "navigation",
  importName: "Pagination",
  title: { zh: "分页", en: "Pagination" },
  description: {
    zh: "采用分页的形式分隔长列表，每次只加载一个页面，内置页码跳转、条数切换、简洁模式与自定义 itemRender。",
    en: "Splits long lists into pages with built-in quick jumper, page-size selector, simple mode, alignment, and custom itemRender.",
  },
  whenToUse: {
    zh: [
      "当加载/渲染所有数据开销较大时，将数据拆分为多个分页逐页展示。",
      "可浏览并切换至特定页码或调整每页显示条目数（如表格或列表底部）。",
      '在空间受限区域使用简洁模式（simple）或小尺寸（size="small"）。',
    ],
    en: [
      "When loading or rendering all records at once is too costly.",
      "When users need to jump directly to a page or adjust page size in tables and feeds.",
      "When compact areas call for simple mode or small sizing.",
    ],
  },
  howToUse: {
    description: {
      zh: "传入 total 指定数据总量；当 total > 50 且未显式设置 showSizeChanger 时，自动显示每页条数选择器。",
      en: "Provide total to paginate records; showSizeChanger turns on automatically when total > 50 unless explicitly set.",
    },
    code: `import { Pagination } from "sui";

export function App() {
  return <Pagination defaultCurrent={1} total={85} />;
}`,
  },
  demos: [
    {
      id: "basic",
      title: { zh: "基础用法", en: "Basic" },
      description: {
        zh: "最简洁的基础分页组件。",
        en: "Simple pagination bar for small datasets.",
      },
      code: `import { Pagination } from "sui";

export function BasicPaginationDemo() {
  return <Pagination defaultCurrent={1} total={50} />;
}`,
      render: () => <Pagination defaultCurrent={1} total={50} />,
    },
    {
      id: "more-quick-jumper",
      title: { zh: "更多页码与快速跳转", en: "More Pages & Quick Jumper" },
      description: {
        zh: "超过 7 页时自动折叠显示前后快进按钮（±5 页），开启 showQuickJumper 支持输入页码回车或失焦跳转。",
        en: "Shows ±5 jump buttons beyond 7 pages; enable showQuickJumper to jump by typing a page number.",
      },
      code: `import { Pagination } from "sui";

export function QuickJumperDemo() {
  return <Pagination defaultCurrent={6} total={500} showQuickJumper />;
}`,
      render: () => <Pagination defaultCurrent={6} total={500} showQuickJumper />,
    },
    {
      id: "size-changer",
      title: { zh: "改变每页显示条目数", en: "Page Size Changer" },
      description: {
        zh: "开启 showSizeChanger 并通过 pageSizeOptions 自定义可选条数；切换条数时自动将页码收敛到合法范围。",
        en: "Customize page size choices with showSizeChanger and pageSizeOptions; current clamps cleanly when shrinking.",
      },
      code: `import { createSignal } from "solid-js";
import { Flex, Pagination, Tag } from "sui";

export function SizeChangerDemo() {
  const [info, setInfo] = createSignal("page 1 · 20 / page");

  return (
    <Flex vertical gap="small">
      <Pagination
        showSizeChanger
        defaultCurrent={1}
        defaultPageSize={20}
        pageSizeOptions={[10, 20, 50, 100]}
        total={320}
        onShowSizeChange={(current, size) => setInfo("page " + current + " · " + size + " / page")}
        onChange={(page, pageSize) => setInfo("page " + page + " · " + pageSize + " / page")}
      />
      <div>
        <Tag color="blue">{info()}</Tag>
      </div>
    </Flex>
  );
}`,
      render: () => {
        const [info, setInfo] = createSignal(t("第 1 页 · 每页 20 条", "page 1 · 20 / page"));
        return (
          <Flex vertical gap="small">
            <Pagination
              showSizeChanger
              defaultCurrent={1}
              defaultPageSize={20}
              pageSizeOptions={[10, 20, 50, 100]}
              total={320}
              onShowSizeChange={(cur, sz) =>
                setInfo(t(`第 ${cur} 页 · 每页 ${sz} 条`, `page ${cur} · ${sz} / page`))
              }
              onChange={(page, sz) =>
                setInfo(t(`第 ${page} 页 · 每页 ${sz} 条`, `page ${page} · ${sz} / page`))
              }
            />
            <div>
              <Tag color="blue">{info()}</Tag>
            </div>
          </Flex>
        );
      },
    },
    {
      id: "small",
      title: { zh: "迷你尺寸", en: "Small Size" },
      description: {
        zh: '设置 size="small" 可用于卡片底部或紧凑工具栏中。',
        en: 'Use size="small" inside dense toolbars or card footers.',
      },
      code: `import { Flex, Pagination } from "sui";

export function SmallPaginationDemo() {
  return (
    <Flex vertical gap="small">
      <Pagination size="small" total={50} />
      <Pagination size="small" total={180} showSizeChanger showQuickJumper />
      <Pagination size="small" total={50} showTotal={(total) => "Total " + total + " items"} />
    </Flex>
  );
}`,
      render: () => (
        <Flex vertical gap="small">
          <Pagination size="small" total={50} />
          <Pagination size="small" total={180} showSizeChanger showQuickJumper />
          <Pagination
            size="small"
            total={50}
            showTotal={(total) => t(`共 ${total} 条`, `Total ${total} items`)}
          />
        </Flex>
      ),
    },
    {
      id: "simple",
      title: { zh: "简洁模式", en: "Simple Mode" },
      description: {
        zh: "设置 simple 切换为紧凑页码输入框，按 Enter 跳转；简洁模式下自动隐藏条数切换与快速跳转框。",
        en: "Compact input-based pager; press Enter to jump. Size changer and quick jumper are hidden in simple mode.",
      },
      code: `import { Flex, Pagination } from "sui";

export function SimplePaginationDemo() {
  return (
    <Flex vertical gap="small">
      <Pagination simple defaultCurrent={2} total={50} />
      <Pagination simple disabled defaultCurrent={2} total={50} />
    </Flex>
  );
}`,
      render: () => (
        <Flex vertical gap="small">
          <Pagination simple defaultCurrent={2} total={50} />
          <Pagination simple disabled defaultCurrent={2} total={50} />
        </Flex>
      ),
    },
    {
      id: "controlled-total",
      title: { zh: "受控页码与总数展示", en: "Controlled & showTotal" },
      description: {
        zh: "使用 current 与 onChange 受控管理页码，配合 showTotal 显示当前区间与总记录数。",
        en: "Control current page externally with onChange and show visible ranges via showTotal.",
      },
      code: `import { createSignal } from "solid-js";
import { Flex, Pagination, Tag } from "sui";

export function ControlledPaginationDemo() {
  const [page, setPage] = createSignal(3);

  return (
    <Flex vertical gap="small">
      <Tag color="green">Controlled page: {page()}</Tag>
      <Pagination
        current={page()}
        onChange={(nextPage) => setPage(nextPage)}
        total={95}
        showTotal={(total, range) => range[0] + "-" + range[1] + " of " + total + " items"}
      />
    </Flex>
  );
}`,
      render: () => {
        const [page, setPage] = createSignal(3);
        return (
          <Flex vertical gap="small">
            <div>
              <Tag color="green">{`${t("受控当前页：", "Controlled page: ")}${page()}`}</Tag>
            </div>
            <Pagination
              current={page()}
              onChange={(nextPage) => setPage(nextPage)}
              total={95}
              showTotal={(total, range) =>
                t(
                  `第 ${range[0]}-${range[1]} 条 / 共 ${total} 条`,
                  `${range[0]}-${range[1]} of ${total} items`
                )
              }
            />
          </Flex>
        );
      },
    },
    {
      id: "item-render",
      title: { zh: "自定义页码内容", en: "Custom itemRender" },
      description: {
        zh: "通过 itemRender 替换上一页/下一页文字按钮或自定义页码显示。",
        en: "Customize previous, next, jump, or page elements through itemRender.",
      },
      code: `import type { JSX } from "@solidjs/web";
import { Pagination } from "sui";

export function ItemRenderDemo() {
  const itemRender = (
    _page: number,
    type: "page" | "prev" | "next" | "jump-prev" | "jump-next",
    originalElement: JSX.Element
  ) => {
    if (type === "prev") return <span>Previous</span>;
    if (type === "next") return <span>Next</span>;
    return originalElement;
  };

  return <Pagination total={240} itemRender={itemRender} />;
}`,
      render: () => (
        <Pagination
          total={240}
          itemRender={(_page, type, originalElement) => {
            if (type === "prev") return <span>{t("上一页", "Previous")}</span>;
            if (type === "next") return <span>{t("下一页", "Next")}</span>;
            return originalElement;
          }}
        />
      ),
    },
    {
      id: "disabled-align",
      title: { zh: "禁用状态与对齐方式", en: "Disabled & Align" },
      description: {
        zh: "支持 start、center、end 三种对齐方式，以及全局 disabled 状态切换。",
        en: "Align the pagination bar to start, center, or end and toggle disabled state.",
      },
      code: `import { createSignal } from "solid-js";
import { Flex, Pagination, Segmented, Space, Switch } from "sui";

export function AlignPaginationDemo() {
  const [align, setAlign] = createSignal<"start" | "center" | "end">("center");
  const [disabled, setDisabled] = createSignal(false);

  return (
    <Flex vertical gap="middle">
      <Space wrap>
        <Segmented
          options={["start", "center", "end"]}
          value={align()}
          onChange={(v) => setAlign(v as "start" | "center" | "end")}
        />
        <Switch checked={disabled()} onChange={setDisabled} />
      </Space>
      <Pagination align={align()} disabled={disabled()} total={120} showQuickJumper />
    </Flex>
  );
}`,
      render: () => {
        const [align, setAlign] = createSignal<"start" | "center" | "end">("center");
        const [disabled, setDisabled] = createSignal(false);
        return (
          <Flex vertical gap="middle">
            <Space wrap>
              <Segmented
                options={["start", "center", "end"]}
                value={align()}
                onChange={(v) => setAlign(v as "start" | "center" | "end")}
              />
              <Space size="small">
                <span>{t("禁用：", "Disabled:")}</span>
                <Switch checked={disabled()} onChange={setDisabled} />
              </Space>
            </Space>
            <Pagination align={align()} disabled={disabled()} total={120} showQuickJumper />
          </Flex>
        );
      },
    },
  ],
  props: [
    {
      name: "current",
      description: { zh: "当前页数（受控）", en: "Current page number (controlled)" },
      type: "number",
    },
    {
      name: "defaultCurrent",
      description: { zh: "默认的当前页数", en: "Default initial page number" },
      type: "number",
      default: "1",
    },
    {
      name: "total",
      description: { zh: "数据总数", en: "Total number of data items" },
      type: "number",
      default: "0",
    },
    {
      name: "pageSize",
      description: { zh: "每页条数（受控）", en: "Number of data items per page (controlled)" },
      type: "number",
    },
    {
      name: "defaultPageSize",
      description: { zh: "默认的每页条数", en: "Default number of data items per page" },
      type: "number",
      default: "10",
    },
    {
      name: "pageSizeOptions",
      description: {
        zh: "指定每页可以显示多少条",
        en: "Specify selectable page size options",
      },
      type: "Array<string | number>",
      default: "[10, 20, 50, 100]",
    },
    {
      name: "showSizeChanger",
      description: {
        zh: "是否展示 pageSize 切换器（未指定且 total > 50 时自动为 true）",
        en: "Determine whether to show pageSize select (auto-true when total > 50)",
      },
      type: "boolean",
      default: "total > 50",
    },
    {
      name: "showQuickJumper",
      description: {
        zh: "是否可以快速跳转至某页",
        en: "Determine whether you can jump to pages directly",
      },
      type: "boolean",
      default: "false",
    },
    {
      name: "showTotal",
      description: {
        zh: "用于显示数据总量和当前数据顺序",
        en: "Display total count and current range",
      },
      type: "(total: number, range: [number, number]) => JSX.Element",
    },
    {
      name: "showLessItems",
      description: {
        zh: "是否显示较少页面内容（buffer 由 2 缩小为 1）",
        en: "Show fewer surrounding page buttons (buffer 1 instead of 2)",
      },
      type: "boolean",
      default: "false",
    },
    {
      name: "simple",
      description: {
        zh: "当添加该属性时，显示为简单分页",
        en: "Render as simple input-based pagination",
      },
      type: "boolean",
      default: "false",
    },
    {
      name: "size",
      description: { zh: "分页尺寸", en: "Size variant" },
      type: '"default" | "small"',
      default: '"default"',
    },
    {
      name: "align",
      description: { zh: "分页条水平对齐方式", en: "Horizontal alignment" },
      type: '"start" | "center" | "end"',
      default: '"start"',
    },
    {
      name: "disabled",
      description: { zh: "禁用分页", en: "Disable all pagination controls" },
      type: "boolean",
      default: "false",
    },
    {
      name: "hideOnSinglePage",
      description: {
        zh: "只有一页时是否隐藏分页器",
        en: "Hide pagination when there is only one page",
      },
      type: "boolean",
      default: "false",
    },
    {
      name: "showTitle",
      description: {
        zh: "是否显示上一页/下一页原生 title 提示",
        en: "Show native title tooltip on prev/next",
      },
      type: "boolean",
      default: "true",
    },
    {
      name: "itemRender",
      description: { zh: "用于自定义页码结构", en: "Customize pagination item elements" },
      type: '(page: number, type: "page" | "prev" | "next" | "jump-prev" | "jump-next", originalElement: JSX.Element) => JSX.Element',
    },
    {
      name: "onChange",
      description: {
        zh: "页码或 pageSize 改变的回调",
        en: "Called when page number or pageSize changes",
      },
      type: "(page: number, pageSize: number) => void",
    },
    {
      name: "onShowSizeChange",
      description: { zh: "pageSize 变化的回调", en: "Called when pageSize changes" },
      type: "(current: number, size: number) => void",
    },
    {
      name: "prefixCls",
      description: { zh: "自定义前缀类名", en: "Custom class prefix" },
      type: "string",
      default: '"s-pagination"',
    },
    {
      name: "classes / styles",
      description: { zh: "语义化插槽类名与样式映射", en: "Semantic slot class and style maps" },
      type: "SemanticClassNames<PaginationSlots> / SemanticStyles<PaginationSlots>",
    },
  ],
  semanticSlots: [
    {
      slot: "root",
      description: { zh: "分页列表 <ul> 根元素", en: "Pagination <ul> root element" },
    },
    {
      slot: "item",
      description: {
        zh: "页码、上下页与快进按钮元素",
        en: "Page, prev, next, and jump button elements",
      },
    },
  ],
  designTokens: [
    {
      name: "--s-control-height",
      description: { zh: "默认分页按钮高度与最小宽度", en: "Default button height and min-width" },
      type: "string",
      default: "32px",
    },
    {
      name: "--s-control-height-sm",
      description: {
        zh: "small 尺寸分页按钮高度与最小宽度",
        en: "Small size button height and min-width",
      },
      type: "string",
      default: "24px",
    },
    {
      name: "--s-primary",
      description: { zh: "激活页码边框与文字颜色", en: "Active page border and text color" },
      type: "color",
      default: "#1677ff",
    },
    {
      name: "--s-color-bg-container",
      description: { zh: "激活页码与输入框背景色", en: "Active item and input background" },
      type: "color",
      default: "#ffffff",
    },
    {
      name: "--s-color-bg-text-hover",
      description: { zh: "普通按钮悬停背景色", en: "Button hover background" },
      type: "color",
      default: "rgba(0, 0, 0, 0.06)",
    },
    {
      name: "--s-color-border",
      description: { zh: "跳转输入框边框色", en: "Jumper input border color" },
      type: "color",
      default: "#d9d9d9",
    },
    {
      name: "--s-radius",
      description: { zh: "默认按钮圆角", en: "Default button border radius" },
      type: "string",
      default: "6px",
    },
  ],
  faq: [
    {
      question: {
        zh: "为什么未传 showSizeChanger 时有时也会出现条数下拉框？",
        en: "Why does the page-size dropdown appear even without passing showSizeChanger?",
      },
      answer: {
        zh: "与 Ant Design 一致，当 showSizeChanger 为 undefined 且 total > 50 时默认开启；显式传入 showSizeChanger={false} 即可关闭。",
        en: "Following Ant Design, showSizeChanger defaults to true whenever total > 50. Pass showSizeChanger={false} to hide it explicitly.",
      },
    },
  ],
};
