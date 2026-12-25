import { createSignal } from "solid-js";
import { Button, message, Space, Tag, Transfer, Typography, type TransferItem } from "@sui";
import { t } from "../../state";
import type { ComponentDoc } from "../types";

const makeItems = (count: number): TransferItem[] =>
  Array.from({ length: count }, (_, i) => ({
    key: String(i + 1),
    title: `Content ${i + 1}`,
    description: `Description of item ${i + 1}`,
    disabled: i % 5 === 3,
  }));

const basicData = makeItems(10);
const pagedData = makeItems(24);
const roleData: TransferItem[] = [
  { key: "read", title: "Read", description: "View records and reports" },
  { key: "write", title: "Write", description: "Create and edit entries" },
  { key: "review", title: "Review", description: "Approve pending requests" },
  { key: "deploy", title: "Deploy", description: "Release builds to production", disabled: true },
  { key: "billing", title: "Billing", description: "Manage invoices and plans" },
  { key: "audit", title: "Audit", description: "Export security audit logs" },
];

export const transferDoc: ComponentDoc = {
  name: "Transfer",
  slug: "transfer",
  category: "data-entry",
  title: { zh: "穿梭框", en: "Transfer" },
  description: {
    zh: "双栏穿梭选择框，用于在两个集合之间高效移动与分配条目，内置全选/反选下拉菜单、搜索过滤、分页和自定义底部插槽。",
    en: "Dual-list transfer box for moving items between source and target sets, with select-all/invert menus, search filtering, pagination, and custom footers.",
  },
  whenToUse: {
    zh: [
      "需要在左右两个列表间分配用户权限、关联资源、导出字段或白名单条目时。",
      "条目数量较多且需要配合关键词搜索或分页浏览时。",
      "仅需单向将备选项加入目标栏并保留精简操作按钮（oneWay）时。",
    ],
    en: [
      "When assigning permissions, resources, export columns, or allowlists between two collections.",
      "When dealing with larger datasets that benefit from per-pane search inputs or pagination.",
      "When a streamlined one-way movement flow (oneWay) is preferred.",
    ],
  },
  demos: [
    {
      id: "basic",
      title: { zh: "基本用法", en: "Basic" },
      description: {
        zh: "最基本的用法，展示左右双栏勾选、顶部全选/反选下拉菜单及穿梭操作。",
        en: "Basic dual-pane transfer with checkboxes, header select-all/invert dropdown, and move buttons.",
      },
      code: `import { createSignal } from "solid-js";
import { message, Transfer, type TransferItem } from "sui";

const dataSource: TransferItem[] = Array.from({ length: 10 }, (_, i) => ({
  key: String(i + 1),
  title: \`Content \${i + 1}\`,
  description: \`Description of item \${i + 1}\`,
  disabled: i % 5 === 3,
}));

export default function App() {
  const [targetKeys, setTargetKeys] = createSignal<string[]>(["2", "3"]);

  return (
    <Transfer
      dataSource={dataSource}
      titles={["Source", "Target"]}
      targetKeys={targetKeys()}
      onChange={(nextKeys, direction, moveKeys) => {
        setTargetKeys(nextKeys);
        message.info(\`Moved \${moveKeys.length} item(s) \${direction}\`);
      }}
    />
  );
}`,
      render: () => {
        const [targetKeys, setTargetKeys] = createSignal<string[]>(["2", "3"]);
        return (
          <Transfer
            dataSource={basicData}
            titles={[t("源列表", "Source"), t("目标列表", "Target")]}
            targetKeys={targetKeys()}
            onChange={(nextKeys, direction, moveKeys) => {
              setTargetKeys(nextKeys);
              message.info(
                t(
                  `已向${direction === "right" ? "右" : "左"}移动 ${moveKeys.length} 项`,
                  `Moved ${moveKeys.length} item(s) ${direction}`
                )
              );
            }}
          />
        );
      },
    },
    {
      id: "one-way",
      title: { zh: "单向样式", en: "One Way" },
      description: {
        zh: "通过 oneWay 属性隐藏向左撤回按钮，仅展示向右穿梭操作。",
        en: "Set oneWay to hide the move-left button for a single-direction transfer workflow.",
      },
      code: `import { createSignal } from "solid-js";
import { Transfer, type TransferItem } from "sui";

const dataSource: TransferItem[] = Array.from({ length: 8 }, (_, i) => ({
  key: String(i + 1),
  title: \`Task \${i + 1}\`,
}));

export default function App() {
  const [targetKeys, setTargetKeys] = createSignal<string[]>(["1"]);

  return (
    <Transfer
      oneWay
      dataSource={dataSource}
      titles={["Backlog", "Assigned"]}
      targetKeys={targetKeys()}
      onChange={(nextKeys) => setTargetKeys(nextKeys)}
    />
  );
}`,
      render: () => {
        const [targetKeys, setTargetKeys] = createSignal<string[]>(["1"]);
        return (
          <Transfer
            oneWay
            dataSource={basicData.slice(0, 8)}
            titles={[t("待分配", "Backlog"), t("已分配", "Assigned")]}
            targetKeys={targetKeys()}
            onChange={(nextKeys) => setTargetKeys(nextKeys)}
          />
        );
      },
    },
    {
      id: "search",
      title: { zh: "带搜索框", en: "Searchable" },
      description: {
        zh: "设置 showSearch 在两侧列表顶部启用实时关键词过滤输入框。",
        en: "Enable showSearch to filter source and target lists independently by title or description.",
      },
      code: `import { createSignal } from "solid-js";
import { Transfer, type TransferItem } from "sui";

const roles: TransferItem[] = [
  { key: "read", title: "Read", description: "View records and reports" },
  { key: "write", title: "Write", description: "Create and edit entries" },
  { key: "review", title: "Review", description: "Approve pending requests" },
  { key: "deploy", title: "Deploy", description: "Release builds to production", disabled: true },
  { key: "billing", title: "Billing", description: "Manage invoices and plans" },
  { key: "audit", title: "Audit", description: "Export security audit logs" },
];

export default function App() {
  const [targetKeys, setTargetKeys] = createSignal<string[]>(["read"]);

  return (
    <Transfer
      showSearch
      dataSource={roles}
      titles={["Available", "Granted"]}
      targetKeys={targetKeys()}
      filterOption={(query, item) =>
        (item.title ?? "").toLowerCase().includes(query.toLowerCase()) ||
        (item.description ?? "").toLowerCase().includes(query.toLowerCase())
      }
      onChange={(nextKeys) => setTargetKeys(nextKeys)}
    />
  );
}`,
      render: () => {
        const [targetKeys, setTargetKeys] = createSignal<string[]>(["read"]);
        return (
          <Transfer
            showSearch
            dataSource={roleData}
            titles={[t("可用权限", "Available"), t("已授权限", "Granted")]}
            targetKeys={targetKeys()}
            filterOption={(query, item) =>
              (item.title ?? "").toLowerCase().includes(query.toLowerCase()) ||
              (item.description ?? "").toLowerCase().includes(query.toLowerCase())
            }
            onChange={(nextKeys) => setTargetKeys(nextKeys)}
          />
        );
      },
    },
    {
      id: "render-footer",
      title: { zh: "自定义渲染与底部", en: "Custom render & footer" },
      description: {
        zh: "通过 render 自定义每行显示内容，通过 footer 在每栏底部追加快捷操作按钮。",
        en: "Customize item labels with render and append action bars inside each pane using footer.",
      },
      code: `import { createSignal } from "solid-js";
import { Button, message, Space, Tag, Transfer, type TransferItem } from "sui";

const roles: TransferItem[] = [
  { key: "read", title: "Read", description: "View records and reports" },
  { key: "write", title: "Write", description: "Create and edit entries" },
  { key: "review", title: "Review", description: "Approve pending requests" },
  { key: "billing", title: "Billing", description: "Manage invoices and plans" },
  { key: "audit", title: "Audit", description: "Export security audit logs" },
];

export default function App() {
  const [targetKeys, setTargetKeys] = createSignal<string[]>(["read"]);

  return (
    <Transfer
      dataSource={roles}
      targetKeys={targetKeys()}
      onChange={(nextKeys) => setTargetKeys(nextKeys)}
      render={(item) => (
        <Space size="small">
          <span>{item.title}</span>
          <Tag bordered={false}>{item.key}</Tag>
        </Space>
      )}
      footer={({ direction }) => (
        <Button
          size="small"
          onClick={() => {
            if (direction === "right") {
              setTargetKeys([]);
              message.info("Cleared target list");
            } else {
              setTargetKeys(["read"]);
              message.info("Reset to default");
            }
          }}
        >
          {direction === "right" ? "Clear" : "Reset"}
        </Button>
      )}
    />
  );
}`,
      render: () => {
        const [targetKeys, setTargetKeys] = createSignal<string[]>(["read"]);
        return (
          <Transfer
            dataSource={roleData}
            targetKeys={targetKeys()}
            onChange={(nextKeys) => setTargetKeys(nextKeys)}
            render={(item) => (
              <Space size="small">
                <span>{item.title}</span>
                <Tag bordered={false}>{item.key}</Tag>
              </Space>
            )}
            footer={({ direction }) => (
              <Button
                size="small"
                onClick={() => {
                  if (direction === "right") {
                    setTargetKeys([]);
                    message.info(t("已清空目标栏", "Cleared target list"));
                  } else {
                    setTargetKeys(["read"]);
                    message.info(t("已重置为默认权限", "Reset to default"));
                  }
                }}
              >
                {direction === "right" ? t("清空", "Clear") : t("重置", "Reset")}
              </Button>
            )}
          />
        );
      },
    },
    {
      id: "disabled-titles-operations",
      title: {
        zh: "禁用态与自定义标题/操作文案",
        en: "Disabled & Custom titles / operations",
      },
      description: {
        zh: "通过 titles 和 operations 自定义列标题及按钮文字，通过 disabled 禁用整个穿梭框。",
        en: "Customize pane headings via titles, button labels via operations, and disable interactions with disabled.",
      },
      code: `import { createSignal } from "solid-js";
import { Space, Transfer, type TransferItem } from "sui";

const items: TransferItem[] = [
  { key: "read", title: "Read" },
  { key: "write", title: "Write" },
  { key: "review", title: "Review" },
  { key: "audit", title: "Audit" },
];

export default function App() {
  const [targetKeys, setTargetKeys] = createSignal<string[]>(["write"]);

  return (
    <Space direction="vertical" size="large">
      <Transfer
        dataSource={items}
        titles={["Pool", "Active"]}
        operations={["Add", "Remove"]}
        targetKeys={targetKeys()}
        onChange={(nextKeys) => setTargetKeys(nextKeys)}
      />
      <Transfer
        disabled
        dataSource={items}
        titles={["Locked Source", "Locked Target"]}
        targetKeys={["read"]}
      />
    </Space>
  );
}`,
      render: () => {
        const [targetKeys, setTargetKeys] = createSignal<string[]>(["write"]);
        return (
          <Space direction="vertical" size="large">
            <Transfer
              dataSource={roleData.slice(0, 4)}
              titles={[t("候选项", "Pool"), t("已启用", "Active")]}
              operations={[t("添加", "Add"), t("移除", "Remove")]}
              targetKeys={targetKeys()}
              onChange={(nextKeys) => setTargetKeys(nextKeys)}
            />
            <Transfer
              disabled
              dataSource={roleData.slice(0, 4)}
              titles={[t("锁定源", "Locked Source"), t("锁定目标", "Locked Target")]}
              targetKeys={["read"]}
            />
          </Space>
        );
      },
    },
    {
      id: "pagination",
      title: { zh: "分页", en: "Pagination" },
      description: {
        zh: "数据量较大时，设置 pagination 为 true（默认每页 10 条）或传入 { pageSize } 对象启用简洁分页。",
        en: "Pass pagination as true (10 items/page) or { pageSize } to paginate large panes automatically.",
      },
      code: `import { createSignal } from "solid-js";
import { Transfer, type TransferItem } from "sui";

const bigData: TransferItem[] = Array.from({ length: 24 }, (_, i) => ({
  key: String(i + 1),
  title: \`Content \${i + 1}\`,
}));

export default function App() {
  const [targetKeys, setTargetKeys] = createSignal<string[]>(["1", "2", "3"]);

  return (
    <Transfer
      dataSource={bigData}
      showSearch
      pagination={{ pageSize: 6 }}
      targetKeys={targetKeys()}
      onChange={(nextKeys) => setTargetKeys(nextKeys)}
    />
  );
}`,
      render: () => {
        const [targetKeys, setTargetKeys] = createSignal<string[]>(["1", "2", "3"]);
        return (
          <Transfer
            dataSource={pagedData}
            showSearch
            pagination={{ pageSize: 6 }}
            targetKeys={targetKeys()}
            onChange={(nextKeys) => setTargetKeys(nextKeys)}
          />
        );
      },
    },
    {
      id: "semantic-styles",
      title: { zh: "语义化样式定制（替代 listStyle）", en: "Custom Pane Sizing via styles" },
      description: {
        zh: "当前版本未单独提供 showSelectAll 或 listStyle 属性；可通过 styles.section 等语义化插槽自由定制左右栏宽高与间距，并结合 onSelectChange 监听选中项。",
        en: "showSelectAll and listStyle are not exposed as separate props; use semantic styles.section to resize panes and onSelectChange to track selections.",
      },
      code: `import { createSignal } from "solid-js";
import { Space, Transfer, Typography, type TransferItem } from "sui";

const roles: TransferItem[] = [
  { key: "read", title: "Read", description: "View records and reports" },
  { key: "write", title: "Write", description: "Create and edit entries" },
  { key: "review", title: "Review", description: "Approve pending requests" },
  { key: "billing", title: "Billing", description: "Manage invoices and plans" },
];

export default function App() {
  const [targetKeys, setTargetKeys] = createSignal<string[]>(["read"]);
  const [selectedInfo, setSelectedInfo] = createSignal("Source: 0, Target: 0");

  return (
    <Space direction="vertical" size="small">
      <Transfer
        dataSource={roles}
        titles={["Available", "Assigned"]}
        targetKeys={targetKeys()}
        styles={{
          section: { width: "260px", height: "280px" },
        }}
        render={(item) => \`\${item.title} — \${item.description}\`}
        onChange={(nextKeys) => setTargetKeys(nextKeys)}
        onSelectChange={(src, tgt) =>
          setSelectedInfo(\`Source: \${src.length}, Target: \${tgt.length}\`)
        }
      />
      <Typography.Text type="secondary">Selected: {selectedInfo()}</Typography.Text>
    </Space>
  );
}`,
      render: () => {
        const [targetKeys, setTargetKeys] = createSignal<string[]>(["read"]);
        const [selectedInfo, setSelectedInfo] = createSignal("0 / 0");
        return (
          <Space direction="vertical" size="small">
            <Transfer
              dataSource={roleData.slice(0, 4)}
              titles={[t("可选角色", "Available"), t("已分配", "Assigned")]}
              targetKeys={targetKeys()}
              styles={{
                section: { width: "260px", height: "280px" },
              }}
              render={(item) => `${item.title} — ${item.description}`}
              onChange={(nextKeys) => setTargetKeys(nextKeys)}
              onSelectChange={(src, tgt) => setSelectedInfo(`${src.length} / ${tgt.length}`)}
            />
            <Typography.Text type="secondary">
              {t("当前勾选（源 / 目标）：", "Selected (source / target): ")}
              {selectedInfo()}
            </Typography.Text>
          </Space>
        );
      },
    },
  ],
  props: [
    {
      name: "dataSource",
      description: {
        zh: "数据源，其中的数据将会被渲染到左边一栏中",
        en: "Items rendered across source and target panes",
      },
      type: "T[]",
    },
    {
      name: "targetKeys",
      description: {
        zh: "显示在右侧框数据的 key 集合",
        en: "Keys displayed in the right target pane",
      },
      type: "string[]",
      default: "[]",
    },
    {
      name: "selectedKeys",
      description: {
        zh: "设置哪些项应该被选中（受控）",
        en: "Controlled checked item keys across both panes",
      },
      type: "string[]",
      default: "[]",
    },
    {
      name: "titles",
      description: { zh: "标题集合，顺序从左至右", en: "Header titles for [left, right] panes" },
      type: "[JSX.Element, JSX.Element]",
    },
    {
      name: "operations",
      description: {
        zh: "操作按钮文案集合，顺序从上至下",
        en: "Operation button labels [toRight, toLeft]",
      },
      type: "[string, string]",
    },
    {
      name: "showSearch",
      description: { zh: "是否显示搜索框", en: "Display search inputs in both panes" },
      type: "boolean",
      default: "false",
    },
    {
      name: "oneWay",
      description: {
        zh: "展示为单向样式（隐藏左移按钮）",
        en: "Hide the move-left button for one-way transfer",
      },
      type: "boolean",
      default: "false",
    },
    {
      name: "disabled",
      description: { zh: "是否禁用穿梭框", en: "Disable the entire transfer control" },
      type: "boolean",
      default: "false",
    },
    {
      name: "pagination",
      description: {
        zh: "使用分页样式；传入对象可设置 pageSize",
        en: "Enable simple pagination per pane",
      },
      type: "boolean | { pageSize?: number }",
      default: "false",
    },
    {
      name: "render",
      description: { zh: "每行数据渲染函数", en: "Custom row label renderer" },
      type: "(item: T) => JSX.Element",
    },
    {
      name: "filterOption",
      description: { zh: "接收搜索关键字与数据项，返回是否匹配", en: "Custom search predicate" },
      type: "(inputValue: string, item: T) => boolean",
    },
    {
      name: "footer",
      description: { zh: "自定义列表底部渲染函数", en: "Custom footer renderer per pane" },
      type: "(props: { direction: TransferDirection }) => JSX.Element",
    },
    {
      name: "onChange",
      description: {
        zh: "选项在两栏之间转移时的回调",
        en: "Callback invoked when items move between panes",
      },
      type: '(targetKeys: string[], direction: "left" | "right", moveKeys: string[]) => void',
    },
    {
      name: "onSelectChange",
      description: {
        zh: "选中项发生改变时的回调",
        en: "Callback invoked when checked selections change",
      },
      type: "(sourceSelectedKeys: string[], targetSelectedKeys: string[]) => void",
    },
    {
      name: "onSearch",
      description: {
        zh: "搜索框内容变化时的回调",
        en: "Callback invoked when either search input changes",
      },
      type: '(direction: "left" | "right", value: string) => void',
    },
    {
      name: "prefixCls",
      description: { zh: "自定义类名前缀", en: "Custom class name prefix" },
      type: "string",
    },
    {
      name: "classes",
      description: { zh: "语义化插槽类名映射", en: "Semantic slot class name overrides" },
      type: "Partial<Record<TransferSlots, string>>",
    },
    {
      name: "styles",
      description: {
        zh: "语义化插槽样式映射（可通过 styles.section 调整宽高）",
        en: "Semantic slot style overrides (use styles.section to resize panes)",
      },
      type: "Partial<Record<TransferSlots, JSX.CSSProperties>>",
    },
  ],
  extraTables: [
    {
      id: "transfer-item",
      title: { zh: "TransferItem", en: "TransferItem" },
      description: {
        zh: "dataSource 中单个条目的数据结构。",
        en: "Item record structure in dataSource.",
      },
      props: [
        {
          name: "key",
          description: { zh: "条目唯一标识", en: "Unique item identifier" },
          type: "string",
        },
        {
          name: "title",
          description: { zh: "条目主标题", en: "Primary display title" },
          type: "string",
        },
        {
          name: "description",
          description: {
            zh: "辅助描述，默认搜索时也会参与匹配",
            en: "Optional description matched by default search",
          },
          type: "string",
        },
        {
          name: "disabled",
          description: {
            zh: "是否禁用该条目的勾选与穿梭",
            en: "Prevent selecting or moving this item",
          },
          type: "boolean",
          default: "false",
        },
      ],
    },
  ],
  semanticSlots: [
    {
      slot: "root",
      description: { zh: "穿梭框根容器", en: "Root transfer wrapper" },
    },
    {
      slot: "section",
      description: { zh: "左右两侧列表卡片容器", en: "Left/right list pane container" },
    },
    {
      slot: "header",
      description: { zh: "列表头部栏（全选、下拉、计数与标题）", en: "Pane header bar" },
    },
    {
      slot: "body",
      description: {
        zh: "预留语义化主体插槽（TransferSlots）",
        en: "Reserved body slot defined on TransferSlots",
      },
    },
    {
      slot: "list",
      description: { zh: "条目列表容器（ul 元素）", en: "Scrollable item list (ul)" },
    },
    {
      slot: "item",
      description: { zh: "单个列表条目（li 元素）", en: "Individual list row (li)" },
    },
    {
      slot: "footer",
      description: { zh: "底部自定义渲染容器", en: "Pane footer container" },
    },
    {
      slot: "actions",
      description: { zh: "中间穿梭按钮列容器", en: "Center action buttons column" },
    },
  ],
  designTokens: [
    {
      name: "--s-color-bg-container",
      description: { zh: "列表卡片背景色", en: "Pane background color" },
      type: "color",
      default: "#ffffff / #141414",
    },
    {
      name: "--s-color-border",
      description: { zh: "列表卡片边框色", en: "Pane border color" },
      type: "color",
      default: "#d9d9d9 / #424242",
    },
    {
      name: "--s-radius-lg",
      description: { zh: "列表卡片圆角", en: "Pane border radius" },
      type: "size",
      default: "8px",
    },
    {
      name: "--s-color-split",
      description: { zh: "头部和底部分隔线颜色", en: "Header and footer divider color" },
      type: "color",
      default: "rgba(5,5,5,0.06)",
    },
    {
      name: "--s-color-bg-text-hover",
      description: { zh: "列表项悬停背景色", en: "Hovered item background color" },
      type: "color",
      default: "rgba(0,0,0,0.06)",
    },
    {
      name: "--s-color-bg-disabled",
      description: { zh: "禁用态面板背景色", en: "Disabled pane background" },
      type: "color",
      default: "rgba(0,0,0,0.04)",
    },
  ],
  faq: [
    {
      question: {
        zh: "如何修改穿梭框左右列表的宽度与高度？",
        en: "How do I customize the width and height of Transfer panes?",
      },
      answer: {
        zh: "当前 Transfer 未提供 listStyle 属性，推荐通过 semantic 插槽 styles={{ section: { width: '260px', height: '320px' } }} 进行精准控制。",
        en: "Transfer does not expose listStyle directly. Use semantic styles={{ section: { width: '260px', height: '320px' } }} instead.",
      },
    },
  ],
};
