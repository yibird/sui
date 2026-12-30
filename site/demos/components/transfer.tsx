import { createSignal } from "solid-js";
import {
  Button,
  Checkbox,
  Flex,
  message,
  Switch,
  Table,
  Tag,
  Transfer,
  Tree,
  type TransferItem,
} from "@s-design/sui";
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
  importName: "Transfer",
  title: { zh: "穿梭框", en: "Transfer" },
  description: {
    zh: "双栏穿梭选择框，用于在两个集合之间高效移动与分配条目，支持全选/反选下拉、搜索、分页、单向模式、自定义操作按钮、自定义渲染列表（表格/树形穿梭框）和语义化样式。",
    en: "Dual-list transfer box for moving items between source and target sets, supporting select-all/invert menus, search, pagination, one-way mode, custom actions, custom list bodies (table/tree transfer), and semantic styling.",
  },
  whenToUse: {
    zh: [
      "需要在多个可选项中进行多选时。",
      "比起 Select 和 TreeSelect，穿梭框占据更大的空间，可以展示可选项的更多信息。",
      "支持通过 children 自定义渲染列表，实现表格穿梭框与树形穿梭框。",
    ],
    en: [
      "When assigning permissions, resources, export columns, or allowlists between two collections.",
      "When displaying richer item context than Select or TreeSelect.",
      "When composing table or tree transfers via children render props.",
    ],
  },
  howToUse: {
    description: {
      zh: "传入 dataSource、targetKeys 与 onChange 即可完成受控双栏穿梭。",
      en: "Pass dataSource, targetKeys, and onChange to control the dual-pane transfer.",
    },
    code: `import { createSignal } from "solid-js";
import { Transfer } from "@s-design/sui";

export default function App() {
  const [targetKeys, setTargetKeys] = createSignal<string[]>([]);
  return (
    <Transfer
      dataSource={[{ key: "1", title: "Item 1" }, { key: "2", title: "Item 2" }]}
      targetKeys={targetKeys()}
      onChange={(next) => setTargetKeys(next)}
    />
  );
}`,
  },
  demos: [
    {
      id: "basic",
      title: { zh: "基本用法", en: "Basic" },
      description: {
        zh: "最基本的用法，展示了 dataSource、targetKeys、每行的渲染函数 render 以及回调函数 onChange、onSelectChange、onScroll 的用法。",
        en: "Basic dual-pane transfer demonstrating dataSource, targetKeys, render, onChange, onSelectChange, and onScroll.",
      },
      code: `import { createSignal } from "solid-js";
import { message, Transfer, type TransferItem } from "@s-design/sui";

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
      id: "oneWay",
      title: { zh: "单向样式", en: "One Way" },
      description: {
        zh: "通过 oneWay 将 Transfer 转为单向样式，右侧列表通过移除按钮退回源列表。",
        en: "Use oneWay to render Transfer in one-way mode with per-item remove buttons in the target pane.",
      },
      code: `import { createSignal } from "solid-js";
import { Flex, Switch, Transfer } from "@s-design/sui";

export default function OneWayTransferDemo() {
  const [targetKeys, setTargetKeys] = createSignal<string[]>(["2", "5"]);
  const [disabled, setDisabled] = createSignal(false);

  return (
    <Flex vertical gap="small" align="start">
      <Transfer
        dataSource={basicData}
        titles={["Source", "Target"]}
        targetKeys={targetKeys()}
        disabled={disabled()}
        oneWay
        onChange={(next) => setTargetKeys(next)}
      />
      <Switch checked={disabled()} onChange={setDisabled} checkedChildren="disabled" unCheckedChildren="enabled" />
    </Flex>
  );
}`,
      render: () => {
        const [targetKeys, setTargetKeys] = createSignal<string[]>(["2", "5"]);
        const [disabled, setDisabled] = createSignal(false);
        return (
          <Flex vertical gap="small" align="start">
            <Transfer
              dataSource={basicData}
              titles={[t("源列表", "Source"), t("目标列表", "Target")]}
              targetKeys={targetKeys()}
              disabled={disabled()}
              oneWay
              onChange={(next) => setTargetKeys(next)}
            />
            <Switch
              size="small"
              checked={disabled()}
              onChange={setDisabled}
              checkedChildren={t("禁用", "disabled")}
              unCheckedChildren={t("启用", "enabled")}
            />
          </Flex>
        );
      },
    },
    {
      id: "search",
      title: { zh: "带搜索框", en: "Search" },
      description: {
        zh: "带搜索框的穿梭框，可以自定义搜索函数。",
        en: "Transfer with a search box and custom filterOption predicate.",
      },
      code: `import { createSignal } from "solid-js";
import { Transfer } from "@s-design/sui";

export default function SearchTransferDemo() {
  const [targetKeys, setTargetKeys] = createSignal<string[]>(["read"]);

  return (
    <Transfer
      dataSource={roleData}
      showSearch
      filterOption={(input, item) =>
        String(item.title ?? "").toLowerCase().includes(input.toLowerCase()) ||
        String(item.description ?? "").toLowerCase().includes(input.toLowerCase())
      }
      targetKeys={targetKeys()}
      onChange={(next) => setTargetKeys(next)}
      render={(item) => item.title}
    />
  );
}`,
      render: () => {
        const [targetKeys, setTargetKeys] = createSignal<string[]>(["read"]);
        return (
          <Transfer
            dataSource={roleData}
            showSearch
            filterOption={(input, item) =>
              String(item.title ?? "")
                .toLowerCase()
                .includes(input.toLowerCase()) ||
              String(item.description ?? "")
                .toLowerCase()
                .includes(input.toLowerCase())
            }
            targetKeys={targetKeys()}
            onChange={(next) => setTargetKeys(next)}
            render={(item) => item.title}
          />
        );
      },
    },
    {
      id: "advanced",
      title: { zh: "高级用法", en: "Advanced" },
      description: {
        zh: "穿梭框高级用法，可配置操作文案，可定制宽高，可对底部进行自定义。",
        en: "Customize operations text, pane dimensions via listStyle, and footer controls.",
      },
      code: `import { createSignal } from "solid-js";
import { Button, Transfer } from "@s-design/sui";

export default function AdvancedTransferDemo() {
  const [targetKeys, setTargetKeys] = createSignal<string[]>(["2"]);

  return (
    <Transfer
      dataSource={basicData}
      showSearch
      listStyle={{ width: "240px", height: "260px" }}
      operations={["to right", "to left"]}
      targetKeys={targetKeys()}
      onChange={(next) => setTargetKeys(next)}
      render={(item) => \`\${item.title} - \${item.description}\`}
      footer={() => (
        <Button size="small" onClick={() => setTargetKeys(["2"])}>
          Reset
        </Button>
      )}
    />
  );
}`,
      render: () => {
        const [targetKeys, setTargetKeys] = createSignal<string[]>(["2"]);
        return (
          <Transfer
            dataSource={basicData}
            showSearch
            listStyle={{ width: "240px", height: "260px" }}
            operations={[t("向右", "to right"), t("向左", "to left")]}
            targetKeys={targetKeys()}
            onChange={(next) => setTargetKeys(next)}
            render={(item) => `${item.title} - ${item.description}`}
            footer={() => (
              <Button size="small" onClick={() => setTargetKeys(["2"])}>
                {t("重置", "Reset")}
              </Button>
            )}
          />
        );
      },
    },
    {
      id: "custom-item",
      title: { zh: "自定义渲染", en: "Custom datasource" },
      description: {
        zh: "自定义的渲染每个 Transfer Item，可用于渲染复杂数据。",
        en: "Render rich item layouts with label/value objects or JSX elements.",
      },
      code: `import { createSignal } from "solid-js";
import { Flex, Tag, Transfer } from "@s-design/sui";

export default function CustomItemTransferDemo() {
  const [targetKeys, setTargetKeys] = createSignal<string[]>(["write"]);

  return (
    <Transfer
      dataSource={roleData}
      listStyle={{ width: "240px", height: "240px" }}
      targetKeys={targetKeys()}
      onChange={(next) => setTargetKeys(next)}
      render={(item) => ({
        label: (
          <Flex align="center" justify="space-between" gap="small">
            <span>{item.title}</span>
            <Tag color="blue">{item.key}</Tag>
          </Flex>
        ),
        value: \`\${item.title} - \${item.description}\`,
      })}
    />
  );
}`,
      render: () => {
        const [targetKeys, setTargetKeys] = createSignal<string[]>(["write"]);
        return (
          <Transfer
            dataSource={roleData}
            listStyle={{ width: "240px", height: "240px" }}
            targetKeys={targetKeys()}
            onChange={(next) => setTargetKeys(next)}
            render={(item) => ({
              label: (
                <Flex align="center" justify="space-between" gap="small">
                  <span>{item.title}</span>
                  <Tag color="blue">{item.key}</Tag>
                </Flex>
              ),
              value: `${item.title} - ${item.description}`,
            })}
          />
        );
      },
    },
    {
      id: "actions",
      title: { zh: "自定义操作", en: "Custom Actions" },
      description: {
        zh: "使用 actions 属性自定义操作按钮，支持字符串或自定义按钮元素。",
        en: "Customize transfer action buttons via the actions prop (strings or custom elements).",
      },
      code: `import { createSignal } from "solid-js";
import { Button, Transfer } from "@s-design/sui";

export default function CustomActionsTransferDemo() {
  const [targetKeys, setTargetKeys] = createSignal<string[]>(["2", "3"]);

  return (
    <Transfer
      dataSource={basicData}
      targetKeys={targetKeys()}
      onChange={(next) => setTargetKeys(next)}
      actions={[
        <Button type="primary" size="small">Move Right →</Button>,
        <Button size="small">← Move Left</Button>,
      ]}
    />
  );
}`,
      render: () => {
        const [targetKeys, setTargetKeys] = createSignal<string[]>(["2", "3"]);
        return (
          <Transfer
            dataSource={basicData}
            targetKeys={targetKeys()}
            onChange={(next) => setTargetKeys(next)}
            actions={[
              <Button type="primary" size="small">
                {t("移至右侧 →", "Move Right →")}
              </Button>,
              <Button size="small">{t("← 移至左侧", "← Move Left")}</Button>,
            ]}
          />
        );
      },
    },
    {
      id: "large-data",
      title: { zh: "分页", en: "Pagination" },
      description: {
        zh: "大数据下使用分页。",
        en: "Enable pagination for large datasets.",
      },
      code: `import { createSignal } from "solid-js";
import { Transfer } from "@s-design/sui";

export default function PaginationTransferDemo() {
  const [targetKeys, setTargetKeys] = createSignal<string[]>(["1", "2", "3"]);

  return (
    <Transfer
      dataSource={pagedData}
      targetKeys={targetKeys()}
      onChange={(next) => setTargetKeys(next)}
      pagination={{ pageSize: 6 }}
    />
  );
}`,
      render: () => {
        const [targetKeys, setTargetKeys] = createSignal<string[]>(["1", "2", "3"]);
        return (
          <Transfer
            dataSource={pagedData}
            targetKeys={targetKeys()}
            onChange={(next) => setTargetKeys(next)}
            pagination={{ pageSize: 6 }}
          />
        );
      },
    },
    {
      id: "table-transfer",
      title: { zh: "表格穿梭框", en: "Table Transfer" },
      description: {
        zh: "使用 children render-prop 将 Table 组件作为自定义渲染列表。",
        en: "Compose a Table inside each Transfer pane using the children render prop.",
      },
      code: `import { createSignal } from "solid-js";
import { Checkbox, Table, Tag, Transfer } from "@s-design/sui";

export default function TableTransferDemo() {
  const [targetKeys, setTargetKeys] = createSignal<string[]>(["write"]);

  return (
    <Transfer
      dataSource={roleData}
      targetKeys={targetKeys()}
      onChange={(next) => setTargetKeys(next)}
    >
      {({ filteredItems, selectedKeys, onItemSelect, disabled }) => (
        <Table
          size="small"
          pagination={false}
          dataSource={filteredItems}
          rowKey="key"
          columns={[
            {
              title: "",
              key: "check",
              width: 36,
              render: (_, row) => (
                <Checkbox
                  disabled={disabled || row.disabled}
                  checked={selectedKeys.includes(String(row.key))}
                  onChange={(e) => onItemSelect(String(row.key), e.target.checked)}
                />
              ),
            },
            { title: "Role", dataIndex: "title", key: "title" },
            {
              title: "Key",
              dataIndex: "key",
              key: "key",
              render: (v) => <Tag color="geekblue">{String(v)}</Tag>,
            },
          ]}
        />
      )}
    </Transfer>
  );
}`,
      render: () => {
        const [targetKeys, setTargetKeys] = createSignal<string[]>(["write"]);
        return (
          <Transfer
            dataSource={roleData}
            targetKeys={targetKeys()}
            onChange={(next) => setTargetKeys(next)}
          >
            {({ filteredItems, selectedKeys, onItemSelect, disabled }) => (
              <Table
                size="small"
                pagination={false}
                dataSource={filteredItems}
                rowKey="key"
                columns={[
                  {
                    title: "",
                    key: "check",
                    width: 36,
                    render: (_v, row) => (
                      <Checkbox
                        disabled={disabled || Boolean(row.disabled)}
                        checked={selectedKeys.includes(String(row.key))}
                        onChange={(e) => onItemSelect(String(row.key), e.target.checked)}
                      />
                    ),
                  },
                  { title: t("角色", "Role"), dataIndex: "title", key: "title" },
                  {
                    title: t("标识", "Key"),
                    dataIndex: "key",
                    key: "key",
                    render: (v) => <Tag color="blue">{String(v)}</Tag>,
                  },
                ]}
              />
            )}
          </Transfer>
        );
      },
    },
    {
      id: "tree-transfer",
      title: { zh: "树形穿梭框", en: "Tree Transfer" },
      description: {
        zh: "使用 Tree 组件作为自定义渲染列表，左侧展示树形结构，右侧展示选中项。",
        en: "Use Tree inside the source pane via the children render prop.",
      },
      code: `import { createSignal } from "solid-js";
import { Transfer, Tree } from "@s-design/sui";

const treeItems = [
  { key: "0-0", title: "0-0" },
  { key: "0-1-0", title: "0-1-0" },
  { key: "0-1-1", title: "0-1-1" },
];

export default function TreeTransferDemo() {
  const [targetKeys, setTargetKeys] = createSignal<string[]>([]);

  return (
    <Transfer
      dataSource={treeItems}
      targetKeys={targetKeys()}
      onChange={(next) => setTargetKeys(next)}
    >
      {({ direction, selectedKeys, onItemSelect }) =>
        direction === "left" ? (
          <Tree
            checkable
            defaultExpandAll
            checkedKeys={selectedKeys}
            treeData={[
              { key: "0-0", title: "0-0", disabled: targetKeys().includes("0-0") },
              {
                key: "0-1",
                title: "0-1",
                children: [
                  { key: "0-1-0", title: "0-1-0", disabled: targetKeys().includes("0-1-0") },
                  { key: "0-1-1", title: "0-1-1", disabled: targetKeys().includes("0-1-1") },
                ],
              },
            ]}
            onCheck={(keys) => {
              const arr = Array.isArray(keys) ? keys.map(String) : [];
              for (const it of treeItems) {
                if (!targetKeys().includes(it.key)) {
                  onItemSelect(it.key, arr.includes(it.key));
                }
              }
            }}
          />
        ) : undefined
      }
    </Transfer>
  );
}`,
      render: () => {
        const treeItems: TransferItem[] = [
          { key: "0-0", title: "0-0" },
          { key: "0-1-0", title: "0-1-0" },
          { key: "0-1-1", title: "0-1-1" },
        ];
        const [targetKeys, setTargetKeys] = createSignal<string[]>(["0-1-0"]);
        return (
          <Transfer
            dataSource={treeItems}
            targetKeys={targetKeys()}
            onChange={(next) => setTargetKeys(next)}
          >
            {({ direction, filteredItems, selectedKeys, onItemSelect }) =>
              direction === "left" ? (
                <div style={{ padding: "8px" }}>
                  <Tree
                    checkable
                    defaultExpandAll
                    checkedKeys={selectedKeys}
                    treeData={[
                      { key: "0-0", title: "0-0", disabled: targetKeys().includes("0-0") },
                      {
                        key: "0-1",
                        title: "0-1",
                        children: [
                          {
                            key: "0-1-0",
                            title: "0-1-0",
                            disabled: targetKeys().includes("0-1-0"),
                          },
                          {
                            key: "0-1-1",
                            title: "0-1-1",
                            disabled: targetKeys().includes("0-1-1"),
                          },
                        ],
                      },
                    ]}
                    onCheck={(keys) => {
                      const arr = Array.isArray(keys) ? keys.map(String) : [];
                      for (const it of treeItems) {
                        const k = String(it.key);
                        if (!targetKeys().includes(k)) {
                          onItemSelect(k, arr.includes(k));
                        }
                      }
                    }}
                  />
                </div>
              ) : (
                <ul style={{ margin: 0, padding: "4px 12px", "list-style": "none" }}>
                  {filteredItems.map((it) => (
                    <li style={{ padding: "4px 0" }}>
                      <Checkbox
                        checked={selectedKeys.includes(String(it.key))}
                        onChange={(e) => onItemSelect(String(it.key), e.target.checked)}
                      >
                        {it.title}
                      </Checkbox>
                    </li>
                  ))}
                </ul>
              )
            }
          </Transfer>
        );
      },
    },
    {
      id: "status",
      title: { zh: "状态", en: "Status" },
      description: {
        zh: "使用 status 为 Transfer 添加状态，可选 error 或者 warning。",
        en: "Add validation status to Transfer with error or warning.",
      },
      code: `import { Flex, Transfer } from "@s-design/sui";

export default function StatusTransferDemo() {
  return (
    <Flex vertical gap="middle">
      <Transfer dataSource={basicData} status="error" />
      <Transfer dataSource={basicData} status="warning" showSearch />
    </Flex>
  );
}`,
      render: () => (
        <Flex vertical gap="middle">
          <Transfer dataSource={basicData} status="error" />
          <Transfer dataSource={basicData} status="warning" showSearch />
        </Flex>
      ),
    },
    {
      id: "style-class",
      title: { zh: "语义化样式", en: "Custom semantic dom styling" },
      description: {
        zh: "通过 classes 和 styles 传入对象或函数，自定义 Transfers 的语义化结构样式。",
        en: "Customize semantic DOM structures of Transfer using objects or functions via classes and styles.",
      },
      code: `import { Flex, Transfer } from "@s-design/sui";

export default function StyleClassTransferDemo() {
  return (
    <Flex vertical gap="large">
      <Transfer
        dataSource={basicData}
        status="error"
        styles={{
          header: { "font-weight": "bold" },
          section: { "background-color": "rgba(250, 250, 250, 0.5)" },
        }}
      />
      <Transfer
        dataSource={basicData}
        status="warning"
        styles={({ props }) =>
          props.status === "warning"
            ? {
                section: { "border-color": "#b7eb8f" },
                header: { color: "#389e0d" },
              }
            : {}
        }
      />
    </Flex>
  );
}`,
      render: () => (
        <Flex vertical gap="large">
          <Transfer
            dataSource={basicData}
            status="error"
            styles={{
              header: { "font-weight": "bold" },
              section: { "background-color": "rgba(250, 250, 250, 0.5)" },
            }}
          />
          <Transfer
            dataSource={basicData}
            status="warning"
            styles={({ props }) =>
              props.status === "warning"
                ? {
                    section: { "border-color": "#b7eb8f" },
                    header: { color: "#389e0d" },
                  }
                : {}
            }
          />
        </Flex>
      ),
    },
    {
      id: "custom-select-all-labels",
      title: { zh: "自定义全选文案", en: "Custom Select All Labels" },
      description: {
        zh: "自定义穿梭框全选按钮的文字。",
        en: "Customize the header select-all labels for source and target panes.",
      },
      code: `import { createSignal } from "solid-js";
import { Transfer } from "@s-design/sui";

export default function CustomSelectAllLabelsDemo() {
  const [targetKeys, setTargetKeys] = createSignal<string[]>(["2", "5"]);

  return (
    <Transfer
      dataSource={basicData}
      targetKeys={targetKeys()}
      onChange={(next) => setTargetKeys(next)}
      selectAllLabels={[
        "Select All",
        ({ selectedCount, totalCount }) => \`\${selectedCount}/\${totalCount}\`,
      ]}
    />
  );
}`,
      render: () => {
        const [targetKeys, setTargetKeys] = createSignal<string[]>(["2", "5"]);
        return (
          <Transfer
            dataSource={basicData}
            targetKeys={targetKeys()}
            onChange={(next) => setTargetKeys(next)}
            selectAllLabels={[
              t("全选", "Select All"),
              ({ selectedCount, totalCount }) => `${selectedCount}/${totalCount}`,
            ]}
          />
        );
      },
    },
  ],
  props: [
    {
      name: "actions",
      description: {
        zh: "操作按钮集合（字符串或自定义节点）",
        en: "Custom action labels or button nodes",
      },
      type: "JSX.Element[]",
      default: "[>, <]",
    },
    {
      name: "classes",
      description: {
        zh: "语义化插槽类名映射（支持对象或函数）",
        en: "Semantic slot class names (object or function)",
      },
      type: "Record<TransferSlots, string> | ((info: { props: TransferProps }) => Record<TransferSlots, string>)",
      default: "-",
    },
    {
      name: "dataSource",
      description: { zh: "数据源", en: "Data source items" },
      type: "TransferItem[]",
      default: "[]",
    },
    {
      name: "disabled",
      description: { zh: "是否禁用", en: "Disable transfer" },
      type: "boolean",
      default: "false",
    },
    {
      name: "filterOption",
      description: { zh: "自定义搜索过滤函数", en: "Custom search filter predicate" },
      type: "(inputValue: string, item: T, direction: TransferDirection) => boolean",
      default: "-",
    },
    {
      name: "footer",
      description: { zh: "底部渲染函数", en: "Footer render function" },
      type: "(props: { direction: TransferDirection }) => JSX.Element",
      default: "-",
    },
    {
      name: "listStyle",
      description: {
        zh: "两个穿梭框的自定义样式（对象或函数）",
        en: "Inline style for each list pane",
      },
      type: "JSX.CSSProperties | ((info: { direction: TransferDirection }) => JSX.CSSProperties)",
      default: "-",
    },
    {
      name: "locale",
      description: { zh: "文案配置", en: "Locale text overrides" },
      type: "Partial<TransferLocale>",
      default: "-",
    },
    {
      name: "oneWay",
      description: { zh: "展示为单向样式", en: "Enable one-way mode" },
      type: "boolean",
      default: "false",
    },
    {
      name: "operations",
      description: { zh: "操作文案集合（兼容别名）", en: "Operation button labels" },
      type: "[string, string]",
      default: "-",
    },
    {
      name: "pagination",
      description: { zh: "分页配置", en: "Pagination settings" },
      type: "boolean | { pageSize?: number; simple?: boolean; showSizeChanger?: boolean; showLessItems?: boolean }",
      default: "false",
    },
    {
      name: "render",
      description: {
        zh: "每行数据渲染函数",
        en: "Item renderer returning JSX or { label, value }",
      },
      type: "(item: T) => JSX.Element | { label: JSX.Element; value: string }",
      default: "-",
    },
    {
      name: "rowKey",
      description: { zh: "数据项主键提取函数", en: "Extract unique key from item" },
      type: "(record: T) => string",
      default: "record => record.key",
    },
    {
      name: "selectAllLabels",
      description: { zh: "自定义顶部多选框标题集合", en: "Custom labels beside header checkboxes" },
      type: "Array<JSX.Element | ((info: { selectedCount: number; totalCount: number }) => JSX.Element)>",
      default: "-",
    },
    {
      name: "selectedKeys",
      description: { zh: "受控选中项 key 集合", en: "Controlled selected keys" },
      type: "string[]",
      default: "[]",
    },
    {
      name: "selectionsIcon",
      description: { zh: "自定义下拉菜单图标", en: "Custom dropdown arrow icon" },
      type: "JSX.Element",
      default: "-",
    },
    {
      name: "showSearch",
      description: {
        zh: "是否显示搜索框或搜索配置",
        en: "Show search input or configure placeholder/defaultValue",
      },
      type: "boolean | { placeholder?: string; defaultValue?: string }",
      default: "false",
    },
    {
      name: "showSelectAll",
      description: { zh: "是否展示全选勾选框", en: "Show select-all checkbox" },
      type: "boolean",
      default: "true",
    },
    {
      name: "status",
      description: { zh: "校验状态", en: "Validation status" },
      type: '"error" | "warning"',
      default: "-",
    },
    {
      name: "styles",
      description: {
        zh: "语义化插槽样式映射（支持对象或函数）",
        en: "Semantic slot styles (object or function)",
      },
      type: "Record<TransferSlots, JSX.CSSProperties> | ((info: { props: TransferProps }) => Record<TransferSlots, JSX.CSSProperties>)",
      default: "-",
    },
    {
      name: "targetKeys",
      description: { zh: "显示在右侧框数据的 key 集合", en: "Keys displayed in target pane" },
      type: "string[]",
      default: "[]",
    },
    {
      name: "titles",
      description: { zh: "标题集合，顺序从左至右", en: "Titles for source and target panes" },
      type: "[JSX.Element, JSX.Element]",
      default: "-",
    },
    {
      name: "onChange",
      description: { zh: "选项转移回调", en: "Called when items move between panes" },
      type: "(targetKeys: string[], direction: TransferDirection, moveKeys: string[]) => void",
      default: "-",
    },
    {
      name: "onScroll",
      description: { zh: "列表滚动回调", en: "Called when list scrolls" },
      type: "(direction: TransferDirection, e: UIEvent) => void",
      default: "-",
    },
    {
      name: "onSearch",
      description: { zh: "搜索内容变化回调", en: "Called when search input changes" },
      type: "(direction: TransferDirection, value: string) => void",
      default: "-",
    },
    {
      name: "onSelectChange",
      description: { zh: "选中项变化回调", en: "Called when selected keys change" },
      type: "(sourceSelectedKeys: string[], targetSelectedKeys: string[]) => void",
      default: "-",
    },
  ],
  semanticSlots: [
    { slot: "root", description: { zh: "根容器", en: "Root container" } },
    {
      slot: "section",
      description: { zh: "左右穿梭列表容器", en: "Left/right list section container" },
    },
    { slot: "source", description: { zh: "左侧源列表容器", en: "Source (left) list container" } },
    {
      slot: "target",
      description: { zh: "右侧目标列表容器", en: "Target (right) list container" },
    },
    { slot: "header", description: { zh: "列表头部", en: "List header" } },
    { slot: "title", description: { zh: "列表头部标题", en: "List header title" } },
    { slot: "body", description: { zh: "列表主体区域", en: "List body" } },
    { slot: "list", description: { zh: "列表内容 ul", en: "Scrollable list element" } },
    { slot: "item", description: { zh: "单个列表项", en: "Individual list row" } },
    { slot: "itemIcon", description: { zh: "列表项勾选框容器", en: "Row checkbox wrapper" } },
    {
      slot: "itemContent",
      description: { zh: "列表项内容文字容器", en: "Row content text wrapper" },
    },
    { slot: "footer", description: { zh: "列表底部", en: "List footer" } },
    {
      slot: "actions",
      description: { zh: "中间操作按钮容器", en: "Center operation buttons container" },
    },
  ],
  designTokens: [
    {
      name: "--s-color-border",
      description: { zh: "列表边框色", en: "List border color" },
      type: "color",
      default: "#d9d9d9",
    },
    {
      name: "--s-color-split",
      description: { zh: "头部/底部分割线色", en: "Header/footer divider color" },
      type: "color",
      default: "rgba(5,5,5,0.06)",
    },
    {
      name: "--s-primary-bg",
      description: { zh: "选中行背景色", en: "Selected row background" },
      type: "color",
      default: "#e6f4ff",
    },
    {
      name: "--s-error",
      description: { zh: "错误状态边框色", en: "Error status border color" },
      type: "color",
      default: "#ff4d4f",
    },
    {
      name: "--s-warning",
      description: { zh: "警告状态边框色", en: "Warning status border color" },
      type: "color",
      default: "#faad14",
    },
  ],
  faq: [
    {
      question: {
        zh: "如何自定义列表渲染为表格或树？",
        en: "How do I render a Table or Tree inside Transfer?",
      },
      answer: {
        zh: "通过 children render-prop 接收 filteredItems、selectedKeys、onItemSelect 等状态并渲染 Table 或 Tree 组件。",
        en: "Pass a function as children receiving filteredItems, selectedKeys, and onItemSelect to compose Table or Tree panes.",
      },
    },
    {
      question: {
        zh: "dataSource 没有 key 字段怎么办？",
        en: "What if dataSource items do not have a key field?",
      },
      answer: {
        zh: "传入 rowKey={(record) => record.id} 指定唯一键提取函数。",
        en: "Use rowKey={(record) => record.id} to specify the unique key accessor.",
      },
    },
  ],
};
