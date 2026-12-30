import { createSignal } from "solid-js";
import { Button, ConfigProvider, Flex, message, Pagination, Select, Space, Tag } from "@s-design/sui";
import { t } from "../../state";
import type { ComponentDoc } from "../types";

export const paginationDoc: ComponentDoc = {
  name: "Pagination",
  slug: "pagination",
  category: "navigation",
  importName: "Pagination",
  title: { zh: "分页", en: "Pagination" },
  description: {
    zh: "采用分页的形式分隔长列表，每次只加载一个页面。",
    en: "A long list can be divided into several pages using Pagination, and only one page will be loaded at a time.",
  },
  whenToUse: {
    zh: ["当加载/渲染所有数据将花费很多时间时；", "可切换页码浏览数据。"],
    en: [
      "When it will take a long time to load/render all items.",
      "If you want to browse the data by navigating through pages.",
    ],
  },
  howToUse: {
    description: {
      zh: "传入 total 与默认/受控 current、pageSize，并监听 onChange(page, pageSize, info)。",
      en: "Pass total with controlled or uncontrolled current/pageSize and handle onChange.",
    },
    code: `import { Pagination } from "@s-design/sui";

export function App() {
  return <Pagination defaultCurrent={1} total={50} />;
}`,
  },
  demos: [
    {
      id: "basic",
      title: { zh: "基本", en: "Basic" },
      description: { zh: "基础分页。", en: "Basic pagination." },
      code: `import { Pagination } from "@s-design/sui";

export function Demo() {
  return <Pagination defaultCurrent={1} total={50} />;
}`,
      render: () => <Pagination defaultCurrent={1} total={50} />,
    },
    {
      id: "align",
      title: { zh: "对齐", en: "Align" },
      description: {
        zh: "通过 align 设置 start / center / end 对齐方式。",
        en: "Change alignment with align prop.",
      },
      code: `import { Flex, Pagination } from "@s-design/sui";

export function Demo() {
  return (
    <Flex vertical gap="middle">
      <Pagination align="start" defaultCurrent={1} total={50} />
      <Pagination align="center" defaultCurrent={1} total={50} />
      <Pagination align="end" defaultCurrent={1} total={50} />
    </Flex>
  );
}`,
      render: () => (
        <Flex vertical gap="middle">
          <Pagination align="start" defaultCurrent={1} total={50} />
          <Pagination align="center" defaultCurrent={1} total={50} />
          <Pagination align="end" defaultCurrent={1} total={50} />
        </Flex>
      ),
    },
    {
      id: "more",
      title: { zh: "更多", en: "More" },
      description: {
        zh: "更多分页，悬停省略号可向前/向后跳转 5 页。",
        en: "More pages with jump-prev / jump-next.",
      },
      code: `import { Pagination } from "@s-design/sui";

export function Demo() {
  return <Pagination defaultCurrent={6} total={500} />;
}`,
      render: () => <Pagination defaultCurrent={6} total={500} />,
    },
    {
      id: "changer",
      title: { zh: "改变", en: "Changer" },
      description: {
        zh: "改变每页显示条目数，并在 onChange 第三参数接收 info.recommendPage。",
        en: "Change pageSize with info.recommendPage callback.",
      },
      code: `import { Pagination, message } from "@s-design/sui";

export function Demo() {
  return (
    <Pagination
      showSizeChanger
      defaultCurrent={3}
      total={500}
      onShowSizeChange={(cur, size) => message.info(\`Page \${cur}, size \${size}\`)}
      onChange={(page, pageSize, info) => {
        if (info?.recommendPage) message.success(\`recommendPage: \${info.recommendPage}\`);
      }}
    />
  );
}`,
      render: () => (
        <Flex vertical gap="middle">
          <Pagination
            showSizeChanger
            defaultCurrent={3}
            total={500}
            onShowSizeChange={(cur, size) => message.info(`onShowSizeChange: ${cur}, ${size}`)}
            onChange={(_p, _s, info) => {
              if (info?.recommendPage) {
                message.success(`recommendPage: ${info.recommendPage}`);
              }
            }}
          />
          <Pagination showSizeChanger defaultCurrent={3} total={500} disabled />
        </Flex>
      ),
    },
    {
      id: "jump",
      title: { zh: "跳转", en: "Jumper" },
      description: { zh: "快速跳转到某一页。", en: "Jump to a page directly." },
      code: `import { Pagination } from "@s-design/sui";

export function Demo() {
  return <Pagination showQuickJumper defaultCurrent={2} total={500} />;
}`,
      render: () => (
        <Flex vertical gap="middle">
          <Pagination showQuickJumper defaultCurrent={2} total={500} />
          <Pagination showQuickJumper defaultCurrent={2} total={500} disabled />
        </Flex>
      ),
    },
    {
      id: "mini",
      title: { zh: "迷你", en: "Mini size" },
      description: { zh: "迷你版本。", en: "Mini size pagination." },
      code: `import { Flex, Pagination } from "@s-design/sui";

export function Demo() {
  return (
    <Flex vertical gap="middle">
      <Pagination size="small" total={50} />
      <Pagination size="small" total={50} showSizeChanger showQuickJumper />
      <Pagination size="small" total={50} showTotal={(total) => \`Total \${total} items\`} />
    </Flex>
  );
}`,
      render: () => (
        <Flex vertical gap="middle">
          <Pagination size="small" total={50} />
          <Pagination size="small" total={50} showSizeChanger showQuickJumper />
          <Pagination size="small" total={50} showTotal={(total) => `Total ${total} items`} />
          <Pagination
            size="small"
            total={50}
            disabled
            showTotal={(total) => `Total ${total} items`}
            showSizeChanger
            showQuickJumper
          />
        </Flex>
      ),
    },
    {
      id: "simple",
      title: { zh: "简洁", en: "Simple mode" },
      description: {
        zh: "简单的翻页，支持 readOnly 配置。",
        en: "Simple mode with optional readOnly input.",
      },
      code: `import { Flex, Pagination } from "@s-design/sui";

export function Demo() {
  return (
    <Flex vertical gap="middle">
      <Pagination simple defaultCurrent={2} total={50} />
      <Pagination simple={{ readOnly: true }} defaultCurrent={2} total={50} />
    </Flex>
  );
}`,
      render: () => (
        <Flex vertical gap="middle">
          <Pagination simple defaultCurrent={2} total={50} />
          <Pagination simple={{ readOnly: true }} defaultCurrent={2} total={50} />
          <Pagination simple defaultCurrent={2} total={50} disabled />
        </Flex>
      ),
    },
    {
      id: "controlled",
      title: { zh: "受控", en: "Controlled" },
      description: { zh: "受控制的页码。", en: "Controlled page number." },
      code: `import { createSignal } from "solid-js";
import { Pagination } from "@s-design/sui";

export function Demo() {
  const [current, setCurrent] = createSignal(3);
  return <Pagination current={current()} onChange={(page) => setCurrent(page)} total={50} />;
}`,
      render: () => {
        const [current, setCurrent] = createSignal(3);
        return (
          <Space align="center" wrap>
            <Pagination current={current()} onChange={(page) => setCurrent(page)} total={50} />
            <Tag color="blue">{t(`当前第 ${current()} 页`, `Current: ${current()}`)}</Tag>
          </Space>
        );
      },
    },
    {
      id: "total",
      title: { zh: "总数", en: "Total number" },
      description: {
        zh: "通过设置 showTotal 展示总共有多少数据。",
        en: "Show total items and current range via showTotal.",
      },
      code: `import { Flex, Pagination } from "@s-design/sui";

export function Demo() {
  return (
    <Flex vertical gap="middle">
      <Pagination total={85} showTotal={(total) => \`Total \${total} items\`} defaultPageSize={20} defaultCurrent={1} />
      <Pagination total={85} showTotal={(total, range) => \`\${range[0]}-\${range[1]} of \${total} items\`} defaultPageSize={20} defaultCurrent={1} />
    </Flex>
  );
}`,
      render: () => (
        <Flex vertical gap="middle">
          <Pagination
            total={85}
            showTotal={(total) => `Total ${total} items`}
            defaultPageSize={20}
            defaultCurrent={1}
          />
          <Pagination
            total={85}
            showTotal={(total, range) => `${range[0]}-${range[1]} of ${total} items`}
            defaultPageSize={20}
            defaultCurrent={1}
          />
        </Flex>
      ),
    },
    {
      id: "all",
      title: { zh: "全部展示", en: "Show All" },
      description: { zh: "展示所有配置项。", en: "Show all configured options." },
      code: `import { Pagination } from "@s-design/sui";

export function Demo() {
  return (
    <Pagination
      total={85}
      showSizeChanger
      showQuickJumper
      showTotal={(total) => \`Total \${total} items\`}
    />
  );
}`,
      render: () => (
        <Pagination
          total={85}
          showSizeChanger
          showQuickJumper
          showTotal={(total) => `Total ${total} items`}
        />
      ),
    },
    {
      id: "itemRender",
      title: { zh: "上一步和下一步", en: "Prev and next" },
      description: {
        zh: "修改上一步和下一步为文字链接。",
        en: "Use text link for prev and next buttons.",
      },
      code: `import { Pagination } from "@s-design/sui";

export function Demo() {
  return (
    <Pagination
      total={500}
      itemRender={(_, type, original) => {
        if (type === "prev") return <span>Previous</span>;
        if (type === "next") return <span>Next</span>;
        return original;
      }}
    />
  );
}`,
      render: () => (
        <Pagination
          total={500}
          itemRender={(_, type, original) => {
            if (type === "prev") return <span>Previous</span>;
            if (type === "next") return <span>Next</span>;
            return original;
          }}
        />
      ),
    },
    {
      id: "components",
      title: { zh: "定制组件", en: "Custom components" },
      description: {
        zh: "通过 components.sizeChanger 替换分页条数选择器。",
        en: "Replace the page size selector via components.sizeChanger.",
      },
      code: `import { Pagination, Select } from "@s-design/sui";

export function Demo() {
  return (
    <Pagination
      total={120}
      showSizeChanger
      components={{
        sizeChanger: (p) => (
          <Select
            size="small"
            value={p.value}
            options={p.options}
            disabled={p.disabled}
            onChange={(v) => p.onChange(Number(v))}
          />
        ),
      }}
    />
  );
}`,
      render: () => (
        <Pagination
          total={120}
          showSizeChanger
          components={{
            sizeChanger: (p) => (
              <Select
                size="small"
                style={{ "min-width": "104px" }}
                value={p.value}
                options={p.options}
                disabled={p.disabled}
                onChange={(v) => p.onChange(Number(v))}
              />
            ),
          }}
        />
      ),
    },
    {
      id: "style-class",
      title: { zh: "语义化样式", en: "Custom semantic dom styling" },
      description: {
        zh: "通过 classes / styles（对象或函数）定制 root 和 item 节点。",
        en: "Customize root and item slots with classes/styles.",
      },
      code: `import { Pagination } from "@s-design/sui";

export function Demo() {
  return (
    <Pagination
      total={100}
      styles={{
        root: { padding: "8px 12px", background: "var(--s-color-fill-quaternary)", "border-radius": "10px" },
        item: { "border-radius": "999px" },
      }}
    />
  );
}`,
      render: () => (
        <Flex vertical gap="small">
          <Pagination
            total={100}
            styles={({ props }) => ({
              root: {
                padding: "8px 12px",
                background: props.disabled ? "transparent" : "var(--s-color-fill-quaternary)",
                "border-radius": "10px",
              },
              item: { "border-radius": "999px" },
            })}
          />
          <Button size="small" style={{ display: "none" }}>
            noop
          </Button>
        </Flex>
      ),
    },
    {
      id: "wireframe",
      title: { zh: "线框化", en: "Wireframe" },
      description: {
        zh: "线框化样式展示，可通过 ConfigProvider 配合边框化的项样式实现经典线框分页效果。",
        en: "Wireframe style pagination with bordered page items.",
      },
      code: `import { ConfigProvider, Pagination, Space } from "@s-design/sui";

export function PaginationWireframeDemo() {
  const wireframeStyles = {
    item: { border: "1px solid var(--s-color-border)", background: "var(--s-color-bg-container)" },
  };
  return (
    <ConfigProvider>
      <Space direction="vertical" size="middle" style={{ width: "100%" }}>
        <Pagination showSizeChanger defaultCurrent={3} total={500} styles={wireframeStyles} />
        <Pagination showSizeChanger defaultCurrent={3} total={500} disabled styles={wireframeStyles} />
        <Pagination size="small" defaultCurrent={50} total={500} styles={wireframeStyles} />
        <Pagination size="small" defaultCurrent={50} total={500} disabled styles={wireframeStyles} />
      </Space>
    </ConfigProvider>
  );
}`,
      render: () => {
        const wireframeStyles = {
          item: {
            border: "1px solid var(--s-color-border)",
            background: "var(--s-color-bg-container)",
          },
        };
        return (
          <ConfigProvider>
            <Space direction="vertical" size="middle" style={{ width: "100%" }}>
              <Pagination showSizeChanger defaultCurrent={3} total={500} styles={wireframeStyles} />
              <Pagination
                showSizeChanger
                defaultCurrent={3}
                total={500}
                disabled
                styles={wireframeStyles}
              />
              <Pagination size="small" defaultCurrent={50} total={500} styles={wireframeStyles} />
              <Pagination
                size="small"
                defaultCurrent={50}
                total={500}
                disabled
                styles={wireframeStyles}
              />
            </Space>
          </ConfigProvider>
        );
      },
    },
  ],
  props: [
    {
      name: "align",
      description: { zh: "对齐方式", en: "Alignment of pagination" },
      type: '"start" | "center" | "end"',
      default: '"start"',
    },
    { name: "current", description: { zh: "当前页数", en: "Current page number" }, type: "number" },
    {
      name: "defaultCurrent",
      description: { zh: "默认当前页数", en: "Default initial page number" },
      type: "number",
      default: "1",
    },
    {
      name: "defaultPageSize",
      description: { zh: "默认每页条数", en: "Default number of items per page" },
      type: "number",
      default: "10",
    },
    {
      name: "disabled",
      description: { zh: "禁用分页", en: "Disable pagination" },
      type: "boolean",
      default: "false",
    },
    {
      name: "hideOnSinglePage",
      description: { zh: "只有一页时隐藏分页器", en: "Hide on single page" },
      type: "boolean",
      default: "false",
    },
    { name: "pageSize", description: { zh: "每页条数", en: "Items per page" }, type: "number" },
    {
      name: "pageSizeOptions",
      description: { zh: "每页可选条数", en: "Size changer options" },
      type: "(string | number)[]",
      default: "[10, 20, 50, 100]",
    },
    {
      name: "responsive",
      description: { zh: "小屏自动切换为 small 尺寸", en: "Auto switch to small on xs viewport" },
      type: "boolean",
      default: "false",
    },
    {
      name: "showLessItems",
      description: { zh: "显示较少页码", en: "Show fewer page buttons" },
      type: "boolean",
      default: "false",
    },
    {
      name: "showQuickJumper",
      description: { zh: "快速跳转至某页", en: "Show quick jumper" },
      type: "boolean | { goButton?: JSX.Element }",
      default: "false",
    },
    {
      name: "showSizeChanger",
      description: { zh: "显示 pageSize 切换器", en: "Show pageSize changer" },
      type: "boolean | SelectProps",
    },
    {
      name: "totalBoundaryShowSizeChanger",
      description: {
        zh: "total 大于该值时默认显示切换器",
        en: "Threshold to auto-show size changer",
      },
      type: "number",
      default: "50",
    },
    {
      name: "showTitle",
      description: { zh: "显示原生 title 提示", en: "Show native title tooltip" },
      type: "boolean",
      default: "true",
    },
    {
      name: "showTotal",
      description: { zh: "展示总量与范围", en: "Display total and range" },
      type: "(total: number, range: [number, number]) => JSX.Element",
    },
    {
      name: "simple",
      description: { zh: "简洁分页模式", en: "Simple mode" },
      type: "boolean | { readOnly?: boolean }",
    },
    {
      name: "size",
      description: { zh: "组件大小", en: "Size of pagination" },
      type: '"small" | "default" | "medium" | "large"',
      default: '"default"',
    },
    {
      name: "total",
      description: { zh: "数据总数", en: "Total number of data items" },
      type: "number",
      default: "0",
    },
    {
      name: "locale",
      description: { zh: "分页文案覆盖", en: "Override locale text" },
      type: "PaginationLocale",
    },
    {
      name: "components",
      description: { zh: "自定义内部组件", en: "Custom internal components" },
      type: "{ sizeChanger?: Component<PaginationSizeChangerProps> }",
    },
    {
      name: "itemRender",
      description: { zh: "自定义页码内容", en: "Customize item render" },
      type: "(page, type, element) => JSX.Element",
    },
    {
      name: "classes",
      description: { zh: "语义化类名（对象或函数）", en: "Semantic class names" },
      type: "Resolvable<Record<PaginationSlots, string>>",
    },
    {
      name: "styles",
      description: { zh: "语义化样式（对象或函数）", en: "Semantic inline styles" },
      type: "Resolvable<Record<PaginationSlots, JSX.CSSProperties>>",
    },
    {
      name: "onChange",
      description: { zh: "页码或 pageSize 改变回调", en: "Callback on page or size change" },
      type: "(page: number, pageSize: number, info?: { recommendPage?: number }) => void",
    },
    {
      name: "onShowSizeChange",
      description: { zh: "pageSize 改变回调", en: "Callback on pageSize change" },
      type: "(current: number, size: number) => void",
    },
  ],
  semanticSlots: [
    { slot: "root", description: { zh: "外层 ul 列表容器", en: "Outer ul wrapper" } },
    { slot: "item", description: { zh: "页码及前后翻页按钮", en: "Page item and arrow buttons" } },
  ],
  designTokens: [
    {
      name: "--s-primary",
      description: { zh: "激活页码边框与文字颜色", en: "Active item border and text color" },
      type: "color",
      default: "#1677ff",
    },
    {
      name: "--s-control-height",
      description: { zh: "标准页码高度与最小宽度", en: "Default item size" },
      type: "size",
      default: "32px",
    },
  ],
  faq: [
    {
      question: {
        zh: "为什么 total={50} 时默认不显示 pageSize 切换器？",
        en: "Why is size changer hidden when total is 50?",
      },
      answer: {
        zh: "totalBoundaryShowSizeChanger 默认为 50，仅在 total > 50 时自动显示切换器，也可显式传入 showSizeChanger。",
        en: "totalBoundaryShowSizeChanger defaults to 50, so it auto-shows when total > 50.",
      },
    },
  ],
};
