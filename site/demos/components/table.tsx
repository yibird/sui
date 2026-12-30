import { createMemo, createSignal, Show } from "solid-js";
import {
  Alert,
  Button,
  Checkbox,
  Empty,
  Flex,
  Input,
  message,
  Radio,
  Segmented,
  Space,
  Switch,
  Table,
  Tag,
  Tooltip,
  type ColumnsType,
  type FilterValue,
  type SorterResult,
  type TableKey,
  type TablePaginationConfig,
} from "@s-design/sui";
import { SearchIcon } from "@icons";
import { t } from "../../state";
import type { ComponentDoc } from "../types";

const hideOnLastRow = (value: unknown, index: number) => ({
  children: String(value),
  props: { colSpan: index === 4 ? 0 : 1 },
});

interface BasicUser {
  key: string;
  name: string;
  age: number;
  address: string;
  tags: string[];
}

interface SelectionUser {
  key: string;
  name: string;
  age: number;
  address: string;
}

interface ScoreRecord {
  key: string;
  name: string;
  chinese: number;
  math: number;
  english: number;
}

interface FilterRecord {
  key: string;
  name: string;
  age: number;
  address: string;
}

interface RichFilterRecord {
  key: string;
  name: string;
  department: string;
  city: string;
  role: string;
}

interface ExpandRecord {
  key: string;
  name: string;
  age: number;
  address: string;
  email: string;
  role: string;
  description: string;
}

interface TreeNodeRecord {
  key: string;
  name: string;
  age: number;
  address: string;
  children?: TreeNodeRecord[];
}

interface FixedRecord {
  key: string;
  name: string;
  age: number;
  col1: string;
  col2: string;
  col3: string;
  col4: string;
  col5: string;
  col6: string;
}

interface GroupRecord {
  key: string;
  name: string;
  age: number;
  street: string;
  building: string;
  number: number;
  companyAddress: string;
  companyName: string;
  gender: string;
}

interface SpanRecord {
  key: string;
  name: string;
  age: number;
  tel: string;
  phone: number;
  address: string;
}

interface SummaryRecord {
  key: string;
  name: string;
  borrow: number;
  repayment: number;
}

interface DynamicRecord {
  key: string;
  name: string;
  age: number;
  address: string;
  description: string;
}

interface VirtualRecord {
  key: string;
  name: string;
  status: "Active" | "Delayed";
  department: string;
  city: string;
  latency: number;
  owner: string;
}

export const tableDoc: ComponentDoc = {
  name: "Table",
  slug: "table",
  category: "display",
  importName: "Table",
  subComponents: [
    "Table.Summary",
    "Table.Summary.Row",
    "Table.Summary.Cell",
    "Table.Column",
    "Table.ColumnGroup",
    "Table.SELECTION_ALL",
    "Table.SELECTION_INVERT",
    "Table.SELECTION_NONE",
  ],
  title: { zh: "表格", en: "Table" },
  description: {
    zh: "展示行列数据，支持排序、筛选、行选择、展开行、树形数据、固定表头与固定列、多级表头、单元格合并、汇总栏、分页与虚拟滚动。",
    en: "Displays rows and columns of structured data with sorting, filtering, selection, expandable rows, tree data, sticky fixed headers/columns, grouped headers, cell merging, summary rows, pagination, and virtual scrolling.",
  },
  whenToUse: {
    zh: [
      "当有大量结构化的数据需要展现时。",
      "当需要对数据进行排序、搜索、筛选、分页和自定义操作等复杂行为时。",
      "当需要展示层次化树形记录、展开详情面板或固定汇总行时。",
      "数据量超过数百行且滚动区域固定时，可开启 virtual 虚拟滚动降低 DOM 开销。",
    ],
    en: [
      "When presenting large sets of structured records in rows and columns.",
      "When users need sorting, searching, filtering, pagination, or row-level actions.",
      "When displaying hierarchical tree records, expandable detail panels, or pinned summary rows.",
      "When rendering hundreds of rows inside a fixed-height viewport where virtual scrolling reduces DOM overhead.",
    ],
  },
  howToUse: {
    description: {
      zh: "通过 dataSource 指定数据源，columns 定义列配置（或搭配 Table.Summary 渲染汇总行）。默认以 record.key 作为行唯一标识，也可通过 rowKey 自定义。",
      en: "Pass records to dataSource and column definitions to columns (optionally pairing Table.Summary for totals). Each row defaults to record.key, or configure rowKey for a custom unique field.",
    },
    code: `import { Table, type ColumnsType } from "@s-design/sui";

interface User {
  key: string;
  name: string;
  age: number;
  address: string;
}

const columns: ColumnsType<User> = [
  { title: "Name", dataIndex: "name", key: "name" },
  { title: "Age", dataIndex: "age", key: "age" },
  { title: "Address", dataIndex: "address", key: "address" },
];

const dataSource: User[] = [
  { key: "1", name: "John Brown", age: 32, address: "New York No. 1 Lake Park" },
  { key: "2", name: "Jim Green", age: 42, address: "London No. 1 Lake Park" },
];

export default function App() {
  return <Table dataSource={dataSource} columns={columns} />;
}`,
  },
  demos: [
    {
      id: "basic",
      title: { zh: "基本用法", en: "Basic Usage" },
      description: {
        zh: "简单的表格，最后一列是各种操作。",
        en: "Simple table with status tags and row-level actions in the last column.",
      },
      code: `import { Button, message, Space, Table, Tag, type ColumnsType } from "@s-design/sui";

interface User {
  key: string;
  name: string;
  age: number;
  address: string;
  tags: string[];
}

const dataSource: User[] = [
  {
    key: "1",
    name: "John Brown",
    age: 32,
    address: "New York No. 1 Lake Park",
    tags: ["nice", "developer"],
  },
  {
    key: "2",
    name: "Jim Green",
    age: 42,
    address: "London No. 1 Lake Park",
    tags: ["loser"],
  },
  {
    key: "3",
    name: "Joe Black",
    age: 32,
    address: "Sydney No. 1 Lake Park",
    tags: ["cool", "teacher"],
  },
];

const columns: ColumnsType<User> = [
  {
    title: "Name",
    dataIndex: "name",
    key: "name",
    render: (value) => (
      <Button
        type="link"
        size="small"
        style={{ padding: "0" }}
        onClick={() => message.info(\`Clicked \${String(value)}\`)}
      >
        {String(value)}
      </Button>
    ),
  },
  { title: "Age", dataIndex: "age", key: "age" },
  { title: "Address", dataIndex: "address", key: "address" },
  {
    title: "Tags",
    dataIndex: "tags",
    key: "tags",
    render: (_, record) => (
      <Space size="small" wrap>
        {record.tags.map((tag) => {
          const color = tag === "loser" ? "volcano" : tag.length > 5 ? "geekblue" : "green";
          return <Tag color={color}>{tag.toUpperCase()}</Tag>;
        })}
      </Space>
    ),
  },
  {
    title: "Action",
    key: "action",
    render: (_, record) => (
      <Space size="small">
        <Button
          type="link"
          size="small"
          onClick={() => message.info(\`Invited \${record.name}\`)}
        >
          Invite
        </Button>
        <Button
          type="link"
          size="small"
          danger
          onClick={() => message.success(\`Removed \${record.name}\`)}
        >
          Delete
        </Button>
      </Space>
    ),
  },
];

export default function App() {
  return <Table dataSource={dataSource} columns={columns} />;
}`,
      render: () => {
        const dataSource: BasicUser[] = [
          {
            key: "1",
            name: "John Brown",
            age: 32,
            address: "New York No. 1 Lake Park",
            tags: ["nice", "developer"],
          },
          {
            key: "2",
            name: "Jim Green",
            age: 42,
            address: "London No. 1 Lake Park",
            tags: ["loser"],
          },
          {
            key: "3",
            name: "Joe Black",
            age: 32,
            address: "Sydney No. 1 Lake Park",
            tags: ["cool", "teacher"],
          },
        ];

        const columns: ColumnsType<BasicUser> = [
          {
            title: t("姓名", "Name"),
            dataIndex: "name",
            key: "name",
            render: (value) => (
              <Button
                type="link"
                size="small"
                style={{ padding: "0" }}
                onClick={() => message.info(t(`查看 ${String(value)}`, `Clicked ${String(value)}`))}
              >
                {String(value)}
              </Button>
            ),
          },
          { title: t("年龄", "Age"), dataIndex: "age", key: "age" },
          { title: t("住址", "Address"), dataIndex: "address", key: "address" },
          {
            title: t("标签", "Tags"),
            dataIndex: "tags",
            key: "tags",
            render: (_, record) => (
              <Space size="small" wrap>
                {record.tags.map((tag) => {
                  const color = tag === "loser" ? "volcano" : tag.length > 5 ? "geekblue" : "green";
                  return <Tag color={color}>{tag.toUpperCase()}</Tag>;
                })}
              </Space>
            ),
          },
          {
            title: t("操作", "Action"),
            key: "action",
            render: (_, record) => (
              <Space size="small">
                <Button
                  type="link"
                  size="small"
                  onClick={() => message.info(t(`已邀请 ${record.name}`, `Invited ${record.name}`))}
                >
                  {t("邀请", "Invite")}
                </Button>
                <Button
                  type="link"
                  size="small"
                  danger
                  onClick={() =>
                    message.success(t(`已删除 ${record.name}`, `Removed ${record.name}`))
                  }
                >
                  {t("删除", "Delete")}
                </Button>
              </Space>
            ),
          },
        ];

        return <Table<BasicUser> dataSource={dataSource} columns={columns} pagination={false} />;
      },
    },
    {
      id: "row-selection",
      title: { zh: "可选择", en: "Row Selection" },
      description: {
        zh: "第一列为联动的选择框，可在多选（checkbox）和单选（radio）之间切换，并通过 getCheckboxProps 禁用指定行。",
        en: "Switch between checkbox and radio selection modes, with disabled rows configured through getCheckboxProps.",
      },
      code: `import { createSignal } from "solid-js";
import { Flex, Radio, Table, type ColumnsType, type TableKey } from "@s-design/sui";

interface User {
  key: string;
  name: string;
  age: number;
  address: string;
}

const dataSource: User[] = [
  { key: "1", name: "John Brown", age: 32, address: "New York No. 1 Lake Park" },
  { key: "2", name: "Jim Green", age: 42, address: "London No. 1 Lake Park" },
  { key: "3", name: "Joe Black", age: 32, address: "Sydney No. 1 Lake Park" },
  { key: "4", name: "Disabled User", age: 99, address: "Sydney No. 1 Lake Park" },
];

const columns: ColumnsType<User> = [
  { title: "Name", dataIndex: "name", key: "name" },
  { title: "Age", dataIndex: "age", key: "age" },
  { title: "Address", dataIndex: "address", key: "address" },
];

export default function App() {
  const [selectionType, setSelectionType] = createSignal<"checkbox" | "radio">("checkbox");
  const [selectedKeys, setSelectedKeys] = createSignal<TableKey[]>([]);

  return (
    <Flex vertical gap="middle">
      <Radio.Group
        optionType="button"
        value={selectionType()}
        options={[
          { label: "Checkbox", value: "checkbox" },
          { label: "Radio", value: "radio" },
        ]}
        onChange={(e) => {
          setSelectionType(e.target.value as "checkbox" | "radio");
          setSelectedKeys([]);
        }}
      />
      <Table
        pagination={false}
        dataSource={dataSource}
        columns={columns}
        rowSelection={{
          type: selectionType(),
          selectedRowKeys: selectedKeys(),
          onChange: (keys) => setSelectedKeys(keys),
          getCheckboxProps: (record) => ({
            disabled: record.name === "Disabled User",
            name: record.name,
          }),
        }}
      />
      <span>Selected keys: {selectedKeys().join(", ") || "None"}</span>
    </Flex>
  );
}`,
      render: () => {
        const [selectionType, setSelectionType] = createSignal<"checkbox" | "radio">("checkbox");
        const [selectedKeys, setSelectedKeys] = createSignal<TableKey[]>([]);

        const dataSource: SelectionUser[] = [
          { key: "1", name: "John Brown", age: 32, address: "New York No. 1 Lake Park" },
          { key: "2", name: "Jim Green", age: 42, address: "London No. 1 Lake Park" },
          { key: "3", name: "Joe Black", age: 32, address: "Sydney No. 1 Lake Park" },
          { key: "4", name: "Disabled User", age: 99, address: "Sydney No. 1 Lake Park" },
        ];

        const columns: ColumnsType<SelectionUser> = [
          { title: t("姓名", "Name"), dataIndex: "name", key: "name" },
          { title: t("年龄", "Age"), dataIndex: "age", key: "age" },
          { title: t("住址", "Address"), dataIndex: "address", key: "address" },
        ];

        return (
          <Flex vertical gap="middle">
            <Flex align="center" justify="space-between" wrap gap="small">
              <Radio.Group
                optionType="button"
                value={selectionType()}
                options={[
                  { label: "Checkbox", value: "checkbox" },
                  { label: "Radio", value: "radio" },
                ]}
                onChange={(e) => {
                  setSelectionType(e.target.value as "checkbox" | "radio");
                  setSelectedKeys([]);
                }}
              />
              <span style={{ color: "var(--s-color-text-secondary)", "font-size": "13px" }}>
                {t("已选主键：", "Selected keys: ")}
                {selectedKeys().join(", ") || t("无", "None")}
              </span>
            </Flex>
            <Table<SelectionUser>
              pagination={false}
              dataSource={dataSource}
              columns={columns}
              rowSelection={{
                type: selectionType(),
                selectedRowKeys: selectedKeys(),
                onChange: (keys) => setSelectedKeys(keys),
                getCheckboxProps: (record) => ({
                  disabled: record.name === "Disabled User",
                  name: record.name,
                }),
              }}
            />
          </Flex>
        );
      },
    },
    {
      id: "custom-selection",
      title: { zh: "自定义选择项", en: "Custom Selection" },
      description: {
        zh: "通过 rowSelection.selections 使用内置常量 SELECTION_ALL、SELECTION_INVERT、SELECTION_NONE，并可扩展自定义快捷选择菜单。",
        en: "Configure built-in Table.SELECTION_ALL, Table.SELECTION_INVERT, and Table.SELECTION_NONE alongside custom dropdown selection items.",
      },
      code: `import { createSignal } from "solid-js";
import { Flex, Table, type ColumnsType, type TableKey } from "@s-design/sui";

interface User {
  key: string;
  name: string;
  age: number;
  address: string;
}

const dataSource: User[] = Array.from({ length: 12 }, (_, idx) => ({
  key: String(idx + 1),
  name: \`Edward King \${idx + 1}\`,
  age: 26 + (idx % 12),
  address: \`London, Park Lane no. \${idx + 1}\`,
}));

const columns: ColumnsType<User> = [
  { title: "Name", dataIndex: "name", key: "name" },
  { title: "Age", dataIndex: "age", key: "age" },
  { title: "Address", dataIndex: "address", key: "address" },
];

export default function App() {
  const [selectedRowKeys, setSelectedRowKeys] = createSignal<TableKey[]>([]);

  return (
    <Flex vertical gap="small">
      <span>Selected count: {selectedRowKeys().length}</span>
      <Table
        dataSource={dataSource}
        columns={columns}
        pagination={{ pageSize: 6 }}
        rowSelection={{
          selectedRowKeys: selectedRowKeys(),
          onChange: (keys) => setSelectedRowKeys(keys),
          selections: [
            Table.SELECTION_ALL,
            Table.SELECTION_INVERT,
            Table.SELECTION_NONE,
            {
              key: "odd",
              text: "Select Odd Row",
              onSelect: (changeableRowKeys) => {
                setSelectedRowKeys(changeableRowKeys.filter((_, index) => index % 2 === 0));
              },
            },
            {
              key: "even",
              text: "Select Even Row",
              onSelect: (changeableRowKeys) => {
                setSelectedRowKeys(changeableRowKeys.filter((_, index) => index % 2 !== 0));
              },
            },
          ],
        }}
      />
    </Flex>
  );
}`,
      render: () => {
        const [selectedRowKeys, setSelectedRowKeys] = createSignal<TableKey[]>([]);
        const dataSource: SelectionUser[] = Array.from({ length: 12 }, (_, idx) => ({
          key: String(idx + 1),
          name: `Edward King ${idx + 1}`,
          age: 26 + (idx % 12),
          address: `London, Park Lane no. ${idx + 1}`,
        }));

        const columns: ColumnsType<SelectionUser> = [
          { title: t("姓名", "Name"), dataIndex: "name", key: "name" },
          { title: t("年龄", "Age"), dataIndex: "age", key: "age" },
          { title: t("住址", "Address"), dataIndex: "address", key: "address" },
        ];

        return (
          <Flex vertical gap="small">
            <span style={{ color: "var(--s-color-text-secondary)", "font-size": "13px" }}>
              {t(
                `已选 ${selectedRowKeys().length} 项（点击表头复选框旁下拉箭头体验）`,
                `Selected ${selectedRowKeys().length} items (open the dropdown next to the header checkbox)`
              )}
            </span>
            <Table<SelectionUser>
              dataSource={dataSource}
              columns={columns}
              pagination={{ pageSize: 6 }}
              rowSelection={{
                selectedRowKeys: selectedRowKeys(),
                onChange: (keys) => setSelectedRowKeys(keys),
                selections: [
                  Table.SELECTION_ALL,
                  Table.SELECTION_INVERT,
                  Table.SELECTION_NONE,
                  {
                    key: "odd",
                    text: t("选择奇数行", "Select Odd Row"),
                    onSelect: (changeableRowKeys) => {
                      setSelectedRowKeys(changeableRowKeys.filter((_, index) => index % 2 === 0));
                    },
                  },
                  {
                    key: "even",
                    text: t("选择偶数行", "Select Even Row"),
                    onSelect: (changeableRowKeys) => {
                      setSelectedRowKeys(changeableRowKeys.filter((_, index) => index % 2 !== 0));
                    },
                  },
                ],
              }}
            />
          </Flex>
        );
      },
    },
    {
      id: "filter-sorter",
      title: { zh: "筛选和排序", en: "Filter and Sorter" },
      description: {
        zh: "对某一列数据进行筛选与排序，支持默认筛选值、默认排序方向以及单选筛选（filterMultiple: false）。",
        en: "Filter and sort columns with defaultFilteredValue, defaultSortOrder, sortDirections, and single-choice filters via filterMultiple: false.",
      },
      code: `import { createSignal } from "solid-js";
import { Alert, Flex, Table, type ColumnsType } from "@s-design/sui";

interface Person {
  key: string;
  name: string;
  age: number;
  address: string;
}

const dataSource: Person[] = [
  { key: "1", name: "John Brown", age: 32, address: "New York No. 1 Lake Park" },
  { key: "2", name: "Jim Green", age: 42, address: "London No. 1 Lake Park" },
  { key: "3", name: "Joe Black", age: 32, address: "Sydney No. 1 Lake Park" },
  { key: "4", name: "Jim Red", age: 32, address: "London No. 2 Lake Park" },
];

const columns: ColumnsType<Person> = [
  {
    title: "Name",
    dataIndex: "name",
    key: "name",
    filters: [
      { text: "Joe", value: "Joe" },
      { text: "Jim", value: "Jim" },
    ],
    onFilter: (value, record) => record.name.indexOf(String(value)) === 0,
    sorter: (a, b) => a.name.length - b.name.length,
    sortDirections: ["descend", "ascend"],
  },
  {
    title: "Age",
    dataIndex: "age",
    key: "age",
    defaultSortOrder: "descend",
    sorter: (a, b) => a.age - b.age,
  },
  {
    title: "Address",
    dataIndex: "address",
    key: "address",
    filterMultiple: false,
    filters: [
      { text: "London", value: "London" },
      { text: "New York", value: "New York" },
      { text: "Sydney", value: "Sydney" },
    ],
    onFilter: (value, record) => record.address.indexOf(String(value)) === 0,
  },
];

export default function App() {
  const [summary, setSummary] = createSignal("Waiting for sort or filter changes");

  return (
    <Flex vertical gap="small">
      <Alert type="info" message={summary()} />
      <Table
        pagination={false}
        dataSource={dataSource}
        columns={columns}
        onChange={(_, filters, sorter, extra) => {
          const single = Array.isArray(sorter) ? sorter[0] : sorter;
          const sortText = single?.order
            ? \`\${String(single.columnKey)} (\${single.order})\`
            : "none";
          setSummary(
            \`Action: \${extra.action} | Rows: \${extra.currentDataSource.length} | Sort: \${sortText} | Filters: \${JSON.stringify(filters)}\`
          );
        }}
      />
    </Flex>
  );
}`,
      render: () => {
        const [summary, setSummary] = createSignal(
          t("等待排序或筛选操作…", "Waiting for sort or filter changes")
        );

        const dataSource: FilterRecord[] = [
          { key: "1", name: "John Brown", age: 32, address: "New York No. 1 Lake Park" },
          { key: "2", name: "Jim Green", age: 42, address: "London No. 1 Lake Park" },
          { key: "3", name: "Joe Black", age: 32, address: "Sydney No. 1 Lake Park" },
          { key: "4", name: "Jim Red", age: 32, address: "London No. 2 Lake Park" },
        ];

        const columns: ColumnsType<FilterRecord> = [
          {
            title: t("姓名", "Name"),
            dataIndex: "name",
            key: "name",
            filters: [
              { text: "Joe", value: "Joe" },
              { text: "Jim", value: "Jim" },
            ],
            onFilter: (value, record) => record.name.indexOf(String(value)) === 0,
            sorter: (a, b) => a.name.length - b.name.length,
            sortDirections: ["descend", "ascend"],
          },
          {
            title: t("年龄", "Age"),
            dataIndex: "age",
            key: "age",
            defaultSortOrder: "descend",
            sorter: (a, b) => a.age - b.age,
          },
          {
            title: t("住址", "Address"),
            dataIndex: "address",
            key: "address",
            filterMultiple: false,
            filters: [
              { text: "London", value: "London" },
              { text: "New York", value: "New York" },
              { text: "Sydney", value: "Sydney" },
            ],
            onFilter: (value, record) => record.address.indexOf(String(value)) === 0,
          },
        ];

        return (
          <Flex vertical gap="small">
            <Alert type="info" message={summary()} />
            <Table<FilterRecord>
              pagination={false}
              dataSource={dataSource}
              columns={columns}
              onChange={(_, filters, sorter, extra) => {
                const single = Array.isArray(sorter) ? sorter[0] : sorter;
                const sortText = single?.order
                  ? `${String(single.columnKey)} (${single.order})`
                  : "none";
                setSummary(
                  `Action: ${extra.action} | Rows: ${extra.currentDataSource.length} | Sort: ${sortText} | Filters: ${JSON.stringify(filters)}`
                );
              }}
            />
          </Flex>
        );
      },
    },
    {
      id: "multiple-sorter",
      title: { zh: "多列排序", en: "Multiple Sorter" },
      description: {
        zh: "column.sorter 支持对象形式并设置 multiple 优先级数值（数值越大优先级越高）。",
        en: "Use sorter: { compare, multiple } to enable multi-column sorting where larger multiple numbers take higher priority.",
      },
      code: `import { createSignal } from "solid-js";
import { Flex, Table, type ColumnsType } from "@s-design/sui";

interface ScoreRecord {
  key: string;
  name: string;
  chinese: number;
  math: number;
  english: number;
}

const dataSource: ScoreRecord[] = [
  { key: "1", name: "John Brown", chinese: 98, math: 60, english: 70 },
  { key: "2", name: "Jim Green", chinese: 98, math: 66, english: 89 },
  { key: "3", name: "Joe Black", chinese: 98, math: 90, english: 70 },
  { key: "4", name: "Jim Red", chinese: 88, math: 99, english: 89 },
];

const columns: ColumnsType<ScoreRecord> = [
  { title: "Name", dataIndex: "name", key: "name" },
  {
    title: "Chinese Score (P3)",
    dataIndex: "chinese",
    key: "chinese",
    sorter: { compare: (a, b) => a.chinese - b.chinese, multiple: 3 },
  },
  {
    title: "Math Score (P2)",
    dataIndex: "math",
    key: "math",
    sorter: { compare: (a, b) => a.math - b.math, multiple: 2 },
  },
  {
    title: "English Score (P1)",
    dataIndex: "english",
    key: "english",
    sorter: { compare: (a, b) => a.english - b.english, multiple: 1 },
  },
];

export default function App() {
  const [sortState, setSortState] = createSignal("Click column headers to combine sorters");

  return (
    <Flex vertical gap="small">
      <span>Active sorters: {sortState()}</span>
      <Table
        pagination={false}
        dataSource={dataSource}
        columns={columns}
        onChange={(_, _filters, sorter) => {
          const list = Array.isArray(sorter) ? sorter : sorter.order ? [sorter] : [];
          setSortState(
            list.length > 0
              ? list.map((s) => \`\${String(s.columnKey)}: \${String(s.order)}\`).join(" -> ")
              : "None"
          );
        }}
      />
    </Flex>
  );
}`,
      render: () => {
        const [sortState, setSortState] = createSignal(
          t("点击列头可组合多列排序", "Click column headers to combine sorters")
        );

        const dataSource: ScoreRecord[] = [
          { key: "1", name: "John Brown", chinese: 98, math: 60, english: 70 },
          { key: "2", name: "Jim Green", chinese: 98, math: 66, english: 89 },
          { key: "3", name: "Joe Black", chinese: 98, math: 90, english: 70 },
          { key: "4", name: "Jim Red", chinese: 88, math: 99, english: 89 },
        ];

        const columns: ColumnsType<ScoreRecord> = [
          { title: t("姓名", "Name"), dataIndex: "name", key: "name" },
          {
            title: t("语文（优先级 3）", "Chinese Score (P3)"),
            dataIndex: "chinese",
            key: "chinese",
            sorter: { compare: (a, b) => a.chinese - b.chinese, multiple: 3 },
          },
          {
            title: t("数学（优先级 2）", "Math Score (P2)"),
            dataIndex: "math",
            key: "math",
            sorter: { compare: (a, b) => a.math - b.math, multiple: 2 },
          },
          {
            title: t("英语（优先级 1）", "English Score (P1)"),
            dataIndex: "english",
            key: "english",
            sorter: { compare: (a, b) => a.english - b.english, multiple: 1 },
          },
        ];

        return (
          <Flex vertical gap="small">
            <span style={{ color: "var(--s-color-text-secondary)", "font-size": "13px" }}>
              {t("当前排序优先级：", "Active sorters: ")}
              {sortState()}
            </span>
            <Table<ScoreRecord>
              pagination={false}
              dataSource={dataSource}
              columns={columns}
              onChange={(_, _filters, sorter) => {
                const list = Array.isArray(sorter) ? sorter : sorter.order ? [sorter] : [];
                setSortState(
                  list.length > 0
                    ? list.map((s) => `${String(s.columnKey)}: ${String(s.order)}`).join(" -> ")
                    : t("无", "None")
                );
              }}
            />
          </Flex>
        );
      },
    },
    {
      id: "reset-filters",
      title: { zh: "可控的筛选和排序", en: "Reset Filters and Sorters" },
      description: {
        zh: "受控使用 filteredValue 与 sortOrder，通过外部按钮一键切换排序或清空筛选条件。",
        en: "Drive filters and sorters externally with controlled filteredValue and sortOrder props to support one-click reset actions.",
      },
      code: `import { createMemo, createSignal } from "solid-js";
import {
  Button,
  Flex,
  Space,
  Table,
  type ColumnsType,
  type FilterValue,
  type SorterResult,
} from "@s-design/sui";

interface Person {
  key: string;
  name: string;
  age: number;
  address: string;
}

const dataSource: Person[] = [
  { key: "1", name: "John Brown", age: 32, address: "New York No. 1 Lake Park" },
  { key: "2", name: "Jim Green", age: 42, address: "London No. 1 Lake Park" },
  { key: "3", name: "Joe Black", age: 32, address: "Sydney No. 1 Lake Park" },
  { key: "4", name: "Jim Red", age: 32, address: "London No. 2 Lake Park" },
];

export default function App() {
  const [filteredInfo, setFilteredInfo] = createSignal<Record<string, FilterValue>>({});
  const [sortedInfo, setSortedInfo] = createSignal<SorterResult<Person>>({});

  const columns = createMemo<ColumnsType<Person>>(() => [
    {
      title: "Name",
      dataIndex: "name",
      key: "name",
      filters: [
        { text: "Joe", value: "Joe" },
        { text: "Jim", value: "Jim" },
      ],
      filteredValue: filteredInfo().name ?? null,
      onFilter: (value, record) => record.name.includes(String(value)),
      sorter: (a, b) => a.name.length - b.name.length,
      sortOrder: sortedInfo().columnKey === "name" ? (sortedInfo().order ?? null) : null,
    },
    {
      title: "Age",
      dataIndex: "age",
      key: "age",
      sorter: (a, b) => a.age - b.age,
      sortOrder: sortedInfo().columnKey === "age" ? (sortedInfo().order ?? null) : null,
    },
    {
      title: "Address",
      dataIndex: "address",
      key: "address",
      filters: [
        { text: "London", value: "London" },
        { text: "New York", value: "New York" },
      ],
      filteredValue: filteredInfo().address ?? null,
      onFilter: (value, record) => record.address.includes(String(value)),
      sorter: (a, b) => a.address.length - b.address.length,
      sortOrder: sortedInfo().columnKey === "address" ? (sortedInfo().order ?? null) : null,
    },
  ]);

  return (
    <Flex vertical gap="middle">
      <Space wrap>
        <Button
          onClick={() => setSortedInfo({ order: "descend", columnKey: "age" })}
        >
          Sort age
        </Button>
        <Button onClick={() => setFilteredInfo({})}>Clear filters</Button>
        <Button
          onClick={() => {
            setFilteredInfo({});
            setSortedInfo({});
          }}
        >
          Clear filters and sorters
        </Button>
      </Space>
      <Table
        pagination={false}
        dataSource={dataSource}
        columns={columns()}
        onChange={(_, filters, sorter) => {
          setFilteredInfo(filters);
          setSortedInfo(Array.isArray(sorter) ? (sorter[0] ?? {}) : sorter);
        }}
      />
    </Flex>
  );
}`,
      render: () => {
        const [filteredInfo, setFilteredInfo] = createSignal<Record<string, FilterValue>>({});
        const [sortedInfo, setSortedInfo] = createSignal<SorterResult<FilterRecord>>({});

        const dataSource: FilterRecord[] = [
          { key: "1", name: "John Brown", age: 32, address: "New York No. 1 Lake Park" },
          { key: "2", name: "Jim Green", age: 42, address: "London No. 1 Lake Park" },
          { key: "3", name: "Joe Black", age: 32, address: "Sydney No. 1 Lake Park" },
          { key: "4", name: "Jim Red", age: 32, address: "London No. 2 Lake Park" },
        ];

        const columns = createMemo<ColumnsType<FilterRecord>>(() => [
          {
            title: t("姓名", "Name"),
            dataIndex: "name",
            key: "name",
            filters: [
              { text: "Joe", value: "Joe" },
              { text: "Jim", value: "Jim" },
            ],
            filteredValue: filteredInfo().name ?? null,
            onFilter: (value, record) => record.name.includes(String(value)),
            sorter: (a, b) => a.name.length - b.name.length,
            sortOrder: sortedInfo().columnKey === "name" ? (sortedInfo().order ?? null) : null,
          },
          {
            title: t("年龄", "Age"),
            dataIndex: "age",
            key: "age",
            sorter: (a, b) => a.age - b.age,
            sortOrder: sortedInfo().columnKey === "age" ? (sortedInfo().order ?? null) : null,
          },
          {
            title: t("住址", "Address"),
            dataIndex: "address",
            key: "address",
            filters: [
              { text: "London", value: "London" },
              { text: "New York", value: "New York" },
            ],
            filteredValue: filteredInfo().address ?? null,
            onFilter: (value, record) => record.address.includes(String(value)),
            sorter: (a, b) => a.address.length - b.address.length,
            sortOrder: sortedInfo().columnKey === "address" ? (sortedInfo().order ?? null) : null,
          },
        ]);

        return (
          <Flex vertical gap="middle">
            <Space wrap>
              <Button onClick={() => setSortedInfo({ order: "descend", columnKey: "age" })}>
                {t("按年龄降序", "Sort age")}
              </Button>
              <Button onClick={() => setFilteredInfo({})}>{t("清除筛选", "Clear filters")}</Button>
              <Button
                onClick={() => {
                  setFilteredInfo({});
                  setSortedInfo({});
                }}
              >
                {t("清除筛选和排序", "Clear filters and sorters")}
              </Button>
            </Space>
            <Table<FilterRecord>
              pagination={false}
              dataSource={dataSource}
              columns={columns()}
              onChange={(_, filters, sorter) => {
                setFilteredInfo(filters);
                setSortedInfo(Array.isArray(sorter) ? (sorter[0] ?? {}) : sorter);
              }}
            />
          </Flex>
        );
      },
    },
    {
      id: "filter-search-tree-custom",
      title: {
        zh: "筛选搜索、树形筛选与自定义面板",
        en: "Filter Search, Tree Filter & Custom Dropdown",
      },
      description: {
        zh: '同时演示自定义 filterDropdown 搜索面板、filterMode: "tree" 树形筛选菜单以及 filterSearch: true 可搜索列表。',
        en: 'Combines a custom filterDropdown search input, hierarchical tree filter (filterMode: "tree"), and searchable filterSearch menu.',
      },
      code: `import { Button, Flex, Input, Space, Table, type ColumnsType } from "@s-design/sui";
import { SearchIcon } from "@icons";

interface Staff {
  key: string;
  name: string;
  department: string;
  city: string;
  role: string;
}

const dataSource: Staff[] = [
  { key: "1", name: "Alice Chen", department: "Frontend", city: "Hangzhou", role: "Tech Lead" },
  { key: "2", name: "Bob Wang", department: "Backend", city: "Shanghai", role: "Engineer" },
  { key: "3", name: "Carol Li", department: "Design", city: "Hangzhou", role: "Designer" },
  { key: "4", name: "David Zhang", department: "Frontend", city: "Beijing", role: "Engineer" },
  { key: "5", name: "Eve Liu", department: "Product", city: "Shenzhen", role: "PM" },
];

const columns: ColumnsType<Staff> = [
  {
    title: "Name",
    dataIndex: "name",
    key: "name",
    filterDropdown: ({ selectedKeys, setSelectedKeys, confirm, clearFilters, close }) => (
      <div style={{ padding: "8px", width: "210px" }}>
        <Flex vertical gap="small">
          <Input
            size="small"
            placeholder="Search name"
            prefix={<SearchIcon size={12} />}
            value={String(selectedKeys[0] ?? "")}
            onInput={(e) => setSelectedKeys(e.currentTarget.value ? [e.currentTarget.value] : [])}
            onKeyDown={(e) => {
              if (e.key === "Enter") confirm();
            }}
          />
          <Space size="small">
            <Button type="primary" size="small" onClick={() => confirm()}>
              Search
            </Button>
            <Button size="small" onClick={() => clearFilters()}>
              Reset
            </Button>
            <Button type="link" size="small" onClick={() => close()}>
              Close
            </Button>
          </Space>
        </Flex>
      </div>
    ),
    onFilter: (value, record) => record.name.toLowerCase().includes(String(value).toLowerCase()),
  },
  {
    title: "Department",
    dataIndex: "department",
    key: "department",
    filterMode: "tree",
    filterSearch: true,
    filters: [
      {
        text: "Engineering",
        value: "Engineering",
        children: [
          { text: "Frontend", value: "Frontend" },
          { text: "Backend", value: "Backend" },
        ],
      },
      { text: "Design", value: "Design" },
      { text: "Product", value: "Product" },
    ],
    onFilter: (value, record) => {
      if (value === "Engineering") {
        return record.department === "Frontend" || record.department === "Backend";
      }
      return record.department === String(value);
    },
  },
  {
    title: "City",
    dataIndex: "city",
    key: "city",
    filterSearch: true,
    filters: [
      { text: "Hangzhou", value: "Hangzhou" },
      { text: "Shanghai", value: "Shanghai" },
      { text: "Beijing", value: "Beijing" },
      { text: "Shenzhen", value: "Shenzhen" },
    ],
    onFilter: (value, record) => record.city === String(value),
  },
  { title: "Role", dataIndex: "role", key: "role" },
];

export default function App() {
  return <Table pagination={false} dataSource={dataSource} columns={columns} />;
}`,
      render: () => {
        const dataSource: RichFilterRecord[] = [
          {
            key: "1",
            name: "Alice Chen",
            department: "Frontend",
            city: "Hangzhou",
            role: "Tech Lead",
          },
          {
            key: "2",
            name: "Bob Wang",
            department: "Backend",
            city: "Shanghai",
            role: "Engineer",
          },
          {
            key: "3",
            name: "Carol Li",
            department: "Design",
            city: "Hangzhou",
            role: "Designer",
          },
          {
            key: "4",
            name: "David Zhang",
            department: "Frontend",
            city: "Beijing",
            role: "Engineer",
          },
          { key: "5", name: "Eve Liu", department: "Product", city: "Shenzhen", role: "PM" },
        ];

        const columns: ColumnsType<RichFilterRecord> = [
          {
            title: t("姓名（自定义筛选）", "Name (Custom Dropdown)"),
            dataIndex: "name",
            key: "name",
            filterDropdown: ({ selectedKeys, setSelectedKeys, confirm, clearFilters, close }) => (
              <div style={{ padding: "8px", width: "216px" }}>
                <Flex vertical gap="small">
                  <Input
                    size="small"
                    placeholder={t("输入姓名关键字", "Search name")}
                    prefix={<SearchIcon size={12} />}
                    value={String(selectedKeys[0] ?? "")}
                    onInput={(e) =>
                      setSelectedKeys(e.currentTarget.value ? [e.currentTarget.value] : [])
                    }
                    onKeyDown={(e) => {
                      if (e.key === "Enter") confirm();
                    }}
                  />
                  <Space size="small">
                    <Button type="primary" size="small" onClick={() => confirm()}>
                      {t("搜索", "Search")}
                    </Button>
                    <Button size="small" onClick={() => clearFilters()}>
                      {t("重置", "Reset")}
                    </Button>
                    <Button type="link" size="small" onClick={() => close()}>
                      {t("关闭", "Close")}
                    </Button>
                  </Space>
                </Flex>
              </div>
            ),
            onFilter: (value, record) =>
              record.name.toLowerCase().includes(String(value).toLowerCase()),
          },
          {
            title: t("部门（树形筛选）", "Department (Tree Mode)"),
            dataIndex: "department",
            key: "department",
            filterMode: "tree",
            filterSearch: true,
            filters: [
              {
                text: "Engineering",
                value: "Engineering",
                children: [
                  { text: "Frontend", value: "Frontend" },
                  { text: "Backend", value: "Backend" },
                ],
              },
              { text: "Design", value: "Design" },
              { text: "Product", value: "Product" },
            ],
            onFilter: (value, record) => {
              if (value === "Engineering") {
                return record.department === "Frontend" || record.department === "Backend";
              }
              return record.department === String(value);
            },
          },
          {
            title: t("城市（可搜索）", "City (Searchable)"),
            dataIndex: "city",
            key: "city",
            filterSearch: true,
            filters: [
              { text: "Hangzhou", value: "Hangzhou" },
              { text: "Shanghai", value: "Shanghai" },
              { text: "Beijing", value: "Beijing" },
              { text: "Shenzhen", value: "Shenzhen" },
            ],
            onFilter: (value, record) => record.city === String(value),
          },
          { title: t("职位", "Role"), dataIndex: "role", key: "role" },
        ];

        return (
          <Table<RichFilterRecord> pagination={false} dataSource={dataSource} columns={columns} />
        );
      },
    },
    {
      id: "expandable-rows",
      title: { zh: "可展开", en: "Expandable Rows" },
      description: {
        zh: "通过 expandable.expandedRowRender 渲染扩展详情，rowExpandable 控制某行是否可展开，expandRowByClick 支持点击整行展开。",
        en: "Render detail panels via expandable.expandedRowRender, guard rows with rowExpandable, and toggle expandRowByClick.",
      },
      code: `import { createSignal } from "solid-js";
import { Flex, Space, Switch, Table, Tag, type ColumnsType } from "@s-design/sui";

interface Member {
  key: string;
  name: string;
  age: number;
  address: string;
  email: string;
  role: string;
  description: string;
}

const dataSource: Member[] = [
  {
    key: "1",
    name: "John Brown",
    age: 32,
    address: "New York No. 1 Lake Park",
    email: "john.brown@example.com",
    role: "Maintainer",
    description: "Leads platform architecture and release governance across web apps.",
  },
  {
    key: "2",
    name: "Not Expandable",
    age: 29,
    address: "Jiangsu No. 1 Lake Park",
    email: "readonly@example.com",
    role: "Guest",
    description: "This row is intentionally locked by rowExpandable.",
  },
  {
    key: "3",
    name: "Joe Black",
    age: 36,
    address: "Sydney No. 1 Lake Park",
    email: "joe.black@example.com",
    role: "Reviewer",
    description: "Oversees accessibility audits, keyboard focus traps, and visual QA.",
  },
];

const columns: ColumnsType<Member> = [
  { title: "Name", dataIndex: "name", key: "name" },
  { title: "Age", dataIndex: "age", key: "age" },
  { title: "Address", dataIndex: "address", key: "address" },
];

export default function App() {
  const [clickRow, setClickRow] = createSignal(false);

  return (
    <Flex vertical gap="middle">
      <Space size="small">
        <Switch checked={clickRow()} onChange={(checked) => setClickRow(checked)} />
        <span>Expand row by clicking anywhere on the row</span>
      </Space>
      <Table
        pagination={false}
        dataSource={dataSource}
        columns={columns}
        expandable={{
          expandRowByClick: clickRow(),
          rowExpandable: (record) => record.name !== "Not Expandable",
          expandedRowRender: (record) => (
            <Flex vertical gap="small">
              <Space size="small">
                <Tag color="blue">{record.role}</Tag>
                <span>{record.email}</span>
              </Space>
              <span>{record.description}</span>
            </Flex>
          ),
        }}
      />
    </Flex>
  );
}`,
      render: () => {
        const [clickRow, setClickRow] = createSignal(false);

        const dataSource: ExpandRecord[] = [
          {
            key: "1",
            name: "John Brown",
            age: 32,
            address: "New York No. 1 Lake Park",
            email: "john.brown@example.com",
            role: "Maintainer",
            description: "Leads platform architecture and release governance across web apps.",
          },
          {
            key: "2",
            name: "Not Expandable",
            age: 29,
            address: "Jiangsu No. 1 Lake Park",
            email: "readonly@example.com",
            role: "Guest",
            description: "This row is intentionally locked by rowExpandable.",
          },
          {
            key: "3",
            name: "Joe Black",
            age: 36,
            address: "Sydney No. 1 Lake Park",
            email: "joe.black@example.com",
            role: "Reviewer",
            description: "Oversees accessibility audits, keyboard focus traps, and visual QA.",
          },
        ];

        const columns: ColumnsType<ExpandRecord> = [
          { title: t("姓名", "Name"), dataIndex: "name", key: "name" },
          { title: t("年龄", "Age"), dataIndex: "age", key: "age" },
          { title: t("住址", "Address"), dataIndex: "address", key: "address" },
        ];

        return (
          <Flex vertical gap="middle">
            <Space size="small">
              <Switch checked={clickRow()} onChange={(checked) => setClickRow(checked)} />
              <span style={{ "font-size": "13px" }}>
                {t("点击整行触发展开", "Expand row by click")}
              </span>
            </Space>
            <Table<ExpandRecord>
              pagination={false}
              dataSource={dataSource}
              columns={columns}
              expandable={{
                expandRowByClick: clickRow(),
                rowExpandable: (record) => record.name !== "Not Expandable",
                expandedRowRender: (record) => (
                  <Flex vertical gap="small">
                    <Space size="small">
                      <Tag color="blue">{record.role}</Tag>
                      <span style={{ color: "var(--s-color-text-secondary)" }}>{record.email}</span>
                    </Space>
                    <span>{record.description}</span>
                  </Flex>
                ),
              }}
            />
          </Flex>
        );
      },
    },
    {
      id: "tree-data",
      title: { zh: "树形数据展示", en: "Tree Data" },
      description: {
        zh: "数据中包含 children 字段时自动展示为树形表格，可通过 expandable.indentSize 调整每层缩进宽度。",
        en: "Records containing a children array render hierarchically automatically, with configurable indentation via expandable.indentSize.",
      },
      code: `import { createSignal } from "solid-js";
import { Flex, Segmented, Space, Table, type ColumnsType, type TableKey } from "@s-design/sui";

interface TreeNode {
  key: string;
  name: string;
  age: number;
  address: string;
  children?: TreeNode[];
}

const dataSource: TreeNode[] = [
  {
    key: "1",
    name: "John Brown sr.",
    age: 60,
    address: "New York No. 1 Lake Park",
    children: [
      { key: "11", name: "John Brown", age: 42, address: "New York No. 2 Lake Park" },
      {
        key: "12",
        name: "John Brown jr.",
        age: 30,
        address: "New York No. 3 Lake Park",
        children: [
          { key: "121", name: "Jimmy Brown", age: 16, address: "New York No. 3 Lake Park" },
        ],
      },
    ],
  },
  { key: "2", name: "Joe Black", age: 32, address: "Sydney No. 1 Lake Park" },
];

const columns: ColumnsType<TreeNode> = [
  { title: "Name", dataIndex: "name", key: "name" },
  { title: "Age", dataIndex: "age", key: "age", width: 100 },
  { title: "Address", dataIndex: "address", key: "address" },
];

export default function App() {
  const [indentSize, setIndentSize] = createSignal(15);
  const [selectedKeys, setSelectedKeys] = createSignal<TableKey[]>([]);

  return (
    <Flex vertical gap="middle">
      <Space wrap>
        <span>Indent size:</span>
        <Segmented
          options={[15, 24, 32]}
          value={indentSize()}
          onChange={(v) => setIndentSize(Number(v))}
        />
        <span>Selected keys: {selectedKeys().join(", ") || "None"}</span>
      </Space>
      <Table
        pagination={false}
        dataSource={dataSource}
        columns={columns}
        rowSelection={{
          selectedRowKeys: selectedKeys(),
          onChange: (keys) => setSelectedKeys(keys),
        }}
        expandable={{
          defaultExpandedRowKeys: ["1"],
          indentSize: indentSize(),
        }}
      />
    </Flex>
  );
}`,
      render: () => {
        const [indentSize, setIndentSize] = createSignal(15);
        const [selectedKeys, setSelectedKeys] = createSignal<TableKey[]>([]);

        const dataSource: TreeNodeRecord[] = [
          {
            key: "1",
            name: "John Brown sr.",
            age: 60,
            address: "New York No. 1 Lake Park",
            children: [
              { key: "11", name: "John Brown", age: 42, address: "New York No. 2 Lake Park" },
              {
                key: "12",
                name: "John Brown jr.",
                age: 30,
                address: "New York No. 3 Lake Park",
                children: [
                  {
                    key: "121",
                    name: "Jimmy Brown",
                    age: 16,
                    address: "New York No. 3 Lake Park",
                  },
                ],
              },
            ],
          },
          { key: "2", name: "Joe Black", age: 32, address: "Sydney No. 1 Lake Park" },
        ];

        const columns: ColumnsType<TreeNodeRecord> = [
          { title: t("姓名", "Name"), dataIndex: "name", key: "name" },
          { title: t("年龄", "Age"), dataIndex: "age", key: "age", width: 100 },
          { title: t("住址", "Address"), dataIndex: "address", key: "address" },
        ];

        return (
          <Flex vertical gap="middle">
            <Flex align="center" justify="space-between" wrap gap="small">
              <Space size="small">
                <span style={{ "font-size": "13px" }}>{t("缩进大小：", "Indent size:")}</span>
                <Segmented
                  options={[15, 24, 32]}
                  value={indentSize()}
                  onChange={(v) => setIndentSize(Number(v))}
                />
              </Space>
              <span style={{ color: "var(--s-color-text-secondary)", "font-size": "13px" }}>
                {t("已选：", "Selected keys: ")}
                {selectedKeys().join(", ") || t("无", "None")}
              </span>
            </Flex>
            <Table<TreeNodeRecord>
              pagination={false}
              dataSource={dataSource}
              columns={columns}
              rowSelection={{
                selectedRowKeys: selectedKeys(),
                onChange: (keys) => setSelectedKeys(keys),
              }}
              expandable={{
                defaultExpandedRowKeys: ["1"],
                indentSize: indentSize(),
              }}
            />
          </Flex>
        );
      },
    },
    {
      id: "fixed-header-columns",
      title: { zh: "固定表头和列", en: "Fixed Header and Columns" },
      description: {
        zh: "配置 scroll={{ x, y }} 启用横向与纵向滚动区域，结合列的 fixed 属性实现左右列与表头同时固定，并在滚动时呈现阴影提示。",
        en: 'Combine scroll={{ x, y }} with column fixed: "left" / "right" to pin headers and outer columns with edge ping shadows.',
      },
      code: `import { Button, message, Table, type ColumnsType } from "@s-design/sui";

interface FixedRow {
  key: string;
  name: string;
  age: number;
  col1: string;
  col2: string;
  col3: string;
  col4: string;
  col5: string;
  col6: string;
}

const dataSource: FixedRow[] = Array.from({ length: 20 }, (_, i) => ({
  key: String(i + 1),
  name: \`Edward \${i + 1}\`,
  age: 24 + (i % 15),
  col1: \`London Park no. \${i + 1}\`,
  col2: \`Building \${(i % 6) + 1}\`,
  col3: \`Floor \${(i % 12) + 1}\`,
  col4: \`Zone \${String.fromCharCode(65 + (i % 4))}\`,
  col5: \`Team \${(i % 5) + 1}\`,
  col6: \`Ext. \${3100 + i}\`,
}));

const columns: ColumnsType<FixedRow> = [
  { title: "Full Name", dataIndex: "name", key: "name", width: 140, fixed: "left" },
  { title: "Age", dataIndex: "age", key: "age", width: 80, fixed: "left" },
  { title: "Column 1", dataIndex: "col1", key: "col1", width: 180 },
  { title: "Column 2", dataIndex: "col2", key: "col2", width: 160 },
  { title: "Column 3", dataIndex: "col3", key: "col3", width: 160 },
  { title: "Column 4", dataIndex: "col4", key: "col4", width: 160 },
  { title: "Column 5", dataIndex: "col5", key: "col5", width: 160 },
  { title: "Column 6", dataIndex: "col6", key: "col6", width: 160 },
  {
    title: "Action",
    key: "action",
    fixed: "right",
    width: 100,
    render: (_, record) => (
      <Button
        type="link"
        size="small"
        style={{ padding: "0" }}
        onClick={() => message.info(\`Inspect \${record.name}\`)}
      >
        Action
      </Button>
    ),
  },
];

export default function App() {
  return (
    <Table
      dataSource={dataSource}
      columns={columns}
      pagination={false}
      scroll={{ x: 1300, y: 300 }}
    />
  );
}`,
      render: () => {
        const dataSource: FixedRecord[] = Array.from({ length: 20 }, (_, i) => ({
          key: String(i + 1),
          name: `Edward ${i + 1}`,
          age: 24 + (i % 15),
          col1: `London Park no. ${i + 1}`,
          col2: `Building ${(i % 6) + 1}`,
          col3: `Floor ${(i % 12) + 1}`,
          col4: `Zone ${String.fromCharCode(65 + (i % 4))}`,
          col5: `Team ${(i % 5) + 1}`,
          col6: `Ext. ${3100 + i}`,
        }));

        const columns: ColumnsType<FixedRecord> = [
          {
            title: t("姓名", "Full Name"),
            dataIndex: "name",
            key: "name",
            width: 140,
            fixed: "left",
          },
          { title: t("年龄", "Age"), dataIndex: "age", key: "age", width: 80, fixed: "left" },
          { title: "Column 1", dataIndex: "col1", key: "col1", width: 180 },
          { title: "Column 2", dataIndex: "col2", key: "col2", width: 160 },
          { title: "Column 3", dataIndex: "col3", key: "col3", width: 160 },
          { title: "Column 4", dataIndex: "col4", key: "col4", width: 160 },
          { title: "Column 5", dataIndex: "col5", key: "col5", width: 160 },
          { title: "Column 6", dataIndex: "col6", key: "col6", width: 160 },
          {
            title: t("操作", "Action"),
            key: "action",
            fixed: "right",
            width: 100,
            render: (_, record) => (
              <Button
                type="link"
                size="small"
                style={{ padding: "0" }}
                onClick={() => message.info(t(`查看 ${record.name}`, `Inspect ${record.name}`))}
              >
                {t("操作", "Action")}
              </Button>
            ),
          },
        ];

        return (
          <Table<FixedRecord>
            dataSource={dataSource}
            columns={columns}
            pagination={false}
            scroll={{ x: 1300, y: 300 }}
          />
        );
      },
    },
    {
      id: "grouping-columns",
      title: { zh: "表头分组", en: "Grouping Table Head" },
      description: {
        zh: "在 columns 中嵌套 children 字段实现多级合并表头，并支持与 bordered 及固定列同时使用。",
        en: "Nest children inside column definitions to build multi-level grouped headers alongside borders and fixed outer columns.",
      },
      code: `import { Table, type ColumnsType } from "@s-design/sui";

interface GroupRow {
  key: string;
  name: string;
  age: number;
  street: string;
  building: string;
  number: number;
  companyAddress: string;
  companyName: string;
  gender: string;
}

const dataSource: GroupRow[] = Array.from({ length: 10 }, (_, i) => ({
  key: String(i + 1),
  name: "John Brown",
  age: 20 + i,
  street: "Lake Park",
  building: "C",
  number: 2035 + i,
  companyAddress: "Lake Street 42",
  companyName: "SoftLake Co",
  gender: i % 2 === 0 ? "M" : "F",
}));

const columns: ColumnsType<GroupRow> = [
  { title: "Name", dataIndex: "name", key: "name", width: 120, fixed: "left" },
  {
    title: "Other",
    key: "other",
    children: [
      { title: "Age", dataIndex: "age", key: "age", width: 90, sorter: (a, b) => a.age - b.age },
      {
        title: "Address",
        key: "address-group",
        children: [
          { title: "Street", dataIndex: "street", key: "street", width: 150 },
          {
            title: "Block",
            key: "block-group",
            children: [
              { title: "Building", dataIndex: "building", key: "building", width: 100 },
              { title: "Door No.", dataIndex: "number", key: "number", width: 100 },
            ],
          },
        ],
      },
    ],
  },
  {
    title: "Company",
    key: "company",
    children: [
      { title: "Company Address", dataIndex: "companyAddress", key: "companyAddress", width: 190 },
      { title: "Company Name", dataIndex: "companyName", key: "companyName", width: 160 },
    ],
  },
  { title: "Gender", dataIndex: "gender", key: "gender", width: 90, fixed: "right" },
];

export default function App() {
  return (
    <Table
      bordered
      size="middle"
      dataSource={dataSource}
      columns={columns}
      pagination={false}
      scroll={{ x: 1000, y: 260 }}
    />
  );
}`,
      render: () => {
        const dataSource: GroupRecord[] = Array.from({ length: 10 }, (_, i) => ({
          key: String(i + 1),
          name: "John Brown",
          age: 20 + i,
          street: "Lake Park",
          building: "C",
          number: 2035 + i,
          companyAddress: "Lake Street 42",
          companyName: "SoftLake Co",
          gender: i % 2 === 0 ? "M" : "F",
        }));

        const columns: ColumnsType<GroupRecord> = [
          {
            title: t("姓名", "Name"),
            dataIndex: "name",
            key: "name",
            width: 120,
            fixed: "left",
          },
          {
            title: t("其他信息", "Other"),
            key: "other",
            children: [
              {
                title: t("年龄", "Age"),
                dataIndex: "age",
                key: "age",
                width: 90,
                sorter: (a, b) => a.age - b.age,
              },
              {
                title: t("地址", "Address"),
                key: "address-group",
                children: [
                  { title: t("街道", "Street"), dataIndex: "street", key: "street", width: 150 },
                  {
                    title: t("街区", "Block"),
                    key: "block-group",
                    children: [
                      {
                        title: t("楼栋", "Building"),
                        dataIndex: "building",
                        key: "building",
                        width: 100,
                      },
                      {
                        title: t("门牌", "Door No."),
                        dataIndex: "number",
                        key: "number",
                        width: 100,
                      },
                    ],
                  },
                ],
              },
            ],
          },
          {
            title: t("公司", "Company"),
            key: "company",
            children: [
              {
                title: t("公司地址", "Company Address"),
                dataIndex: "companyAddress",
                key: "companyAddress",
                width: 190,
              },
              {
                title: t("公司名称", "Company Name"),
                dataIndex: "companyName",
                key: "companyName",
                width: 160,
              },
            ],
          },
          {
            title: t("性别", "Gender"),
            dataIndex: "gender",
            key: "gender",
            width: 90,
            fixed: "right",
          },
        ];

        return (
          <Table<GroupRecord>
            bordered
            size="middle"
            dataSource={dataSource}
            columns={columns}
            pagination={false}
            scroll={{ x: 1000, y: 260 }}
          />
        );
      },
    },
    {
      id: "colspan-rowspan",
      title: { zh: "表格行/列合并", en: "ColSpan and RowSpan" },
      description: {
        zh: "表头合并可通过列的 colSpan 设置；单元格行列合并在 sui Table 中建议通过 render 返回 { children, props: { colSpan, rowSpan } }（值为 0 时自动省略对应 td），onCell 用于绑定单元格属性与事件。",
        en: "Header merging uses column.colSpan. For body cell merging in sui Table, return { children, props: { colSpan, rowSpan } } from render (0 automatically omits the cell), while onCell attaches DOM attributes and click handlers.",
      },
      code: `import { message, Table, type ColumnsType } from "@s-design/sui";

interface SpanRow {
  key: string;
  name: string;
  age: number;
  tel: string;
  phone: number;
  address: string;
}

const dataSource: SpanRow[] = [
  { key: "1", name: "John Brown", age: 32, tel: "0571-22098909", phone: 18889898989, address: "New York No. 1 Lake Park" },
  { key: "2", name: "Jim Green", age: 42, tel: "0571-22098333", phone: 18889898888, address: "London No. 1 Lake Park" },
  { key: "3", name: "Joe Black", age: 32, tel: "0575-22098909", phone: 18900010002, address: "Sydney No. 1 Lake Park" },
  { key: "4", name: "Jim Red", age: 18, tel: "0575-22098909", phone: 18900010002, address: "London No. 2 Lake Park" },
  { key: "5", name: "Jake White", age: 18, tel: "0575-22098909", phone: 18900010002, address: "Dublin No. 2 Lake Park" },
];

const hideOnLastRow = (value: unknown, index: number) => ({
  children: String(value),
  props: { colSpan: index === 4 ? 0 : 1 },
});

const columns: ColumnsType<SpanRow> = [
  {
    title: "Name",
    dataIndex: "name",
    key: "name",
    onCell: (record) => ({
      style: { cursor: "pointer", "font-weight": "500" },
      onClick: () => message.info(\`Selected \${record.name}\`),
    }),
    render: (text, _record, index) => ({
      children: String(text),
      props: { colSpan: index === 4 ? 5 : 1 },
    }),
  },
  {
    title: "Age",
    dataIndex: "age",
    key: "age",
    render: (val, _record, index) => hideOnLastRow(val, index),
  },
  {
    title: "Home phone",
    dataIndex: "tel",
    key: "tel",
    colSpan: 2,
    render: (val, _record, index) => {
      if (index === 2) return { children: String(val), props: { rowSpan: 2 } };
      if (index === 3) return { children: String(val), props: { rowSpan: 0 } };
      if (index === 4) return { children: String(val), props: { colSpan: 0 } };
      return String(val);
    },
  },
  {
    title: "Phone",
    dataIndex: "phone",
    key: "phone",
    colSpan: 0,
    render: (val, _record, index) => hideOnLastRow(val, index),
  },
  {
    title: "Address",
    dataIndex: "address",
    key: "address",
    render: (val, _record, index) => hideOnLastRow(val, index),
  },
];

export default function App() {
  return <Table bordered pagination={false} dataSource={dataSource} columns={columns} />;
}`,
      render: () => {
        const dataSource: SpanRecord[] = [
          {
            key: "1",
            name: "John Brown",
            age: 32,
            tel: "0571-22098909",
            phone: 18889898989,
            address: "New York No. 1 Lake Park",
          },
          {
            key: "2",
            name: "Jim Green",
            age: 42,
            tel: "0571-22098333",
            phone: 18889898888,
            address: "London No. 1 Lake Park",
          },
          {
            key: "3",
            name: "Joe Black",
            age: 32,
            tel: "0575-22098909",
            phone: 18900010002,
            address: "Sydney No. 1 Lake Park",
          },
          {
            key: "4",
            name: "Jim Red",
            age: 18,
            tel: "0575-22098909",
            phone: 18900010002,
            address: "London No. 2 Lake Park",
          },
          {
            key: "5",
            name: "Jake White",
            age: 18,
            tel: "0575-22098909",
            phone: 18900010002,
            address: "Dublin No. 2 Lake Park",
          },
        ];

        const columns: ColumnsType<SpanRecord> = [
          {
            title: t("姓名", "Name"),
            dataIndex: "name",
            key: "name",
            onCell: (record) => ({
              style: { cursor: "pointer", "font-weight": "500" },
              onClick: () => message.info(t(`点击了 ${record.name}`, `Selected ${record.name}`)),
            }),
            render: (text, _record, index) => ({
              children: String(text),
              props: { colSpan: index === 4 ? 5 : 1 },
            }),
          },
          {
            title: t("年龄", "Age"),
            dataIndex: "age",
            key: "age",
            render: (val, _record, index) => hideOnLastRow(val, index),
          },
          {
            title: t("联系电话", "Home phone"),
            dataIndex: "tel",
            key: "tel",
            colSpan: 2,
            render: (val, _record, index) => {
              if (index === 2) return { children: String(val), props: { rowSpan: 2 } };
              if (index === 3) return { children: String(val), props: { rowSpan: 0 } };
              if (index === 4) return { children: String(val), props: { colSpan: 0 } };
              return String(val);
            },
          },
          {
            title: t("手机号", "Phone"),
            dataIndex: "phone",
            key: "phone",
            colSpan: 0,
            render: (val, _record, index) => hideOnLastRow(val, index),
          },
          {
            title: t("住址", "Address"),
            dataIndex: "address",
            key: "address",
            render: (val, _record, index) => hideOnLastRow(val, index),
          },
        ];

        return (
          <Table<SpanRecord>
            bordered
            pagination={false}
            dataSource={dataSource}
            columns={columns}
          />
        );
      },
    },
    {
      id: "summary-row",
      title: { zh: "总结栏", en: "Summary Row" },
      description: {
        zh: "通过 summary 属性配合 Table.Summary、Table.Summary.Row 与 Table.Summary.Cell 展示统计结果，并支持 fixed 吸底固定。",
        en: "Use summary with Table.Summary, Table.Summary.Row, and Table.Summary.Cell to display aggregate totals, optionally pinned with fixed.",
      },
      code: `import { createSignal } from "solid-js";
import { Flex, Space, Switch, Table, Tag, type ColumnsType } from "@s-design/sui";

interface LoanRow {
  key: string;
  name: string;
  borrow: number;
  repayment: number;
}

const dataSource: LoanRow[] = [
  { key: "1", name: "John Brown", borrow: 10, repayment: 33 },
  { key: "2", name: "Jim Green", borrow: 100, repayment: 0 },
  { key: "3", name: "Joe Black", borrow: 10, repayment: 10 },
  { key: "4", name: "Jim Red", borrow: 75, repayment: 45 },
  { key: "5", name: "Alice Chen", borrow: 120, repayment: 80 },
  { key: "6", name: "Bob Wang", borrow: 60, repayment: 60 },
];

const columns: ColumnsType<LoanRow> = [
  { title: "Name", dataIndex: "name", key: "name" },
  { title: "Borrow", dataIndex: "borrow", key: "borrow", align: "right" },
  { title: "Repayment", dataIndex: "repayment", key: "repayment", align: "right" },
];

export default function App() {
  const [fixed, setFixed] = createSignal(true);

  return (
    <Flex vertical gap="middle">
      <Space size="small">
        <Switch checked={fixed()} onChange={(checked) => setFixed(checked)} />
        <span>Fixed summary row</span>
      </Space>
      <Table
        bordered
        pagination={false}
        scroll={{ y: 220 }}
        dataSource={dataSource}
        columns={columns}
        summary={(pageData) => {
          const totalBorrow = pageData.reduce((sum, row) => sum + row.borrow, 0);
          const totalRepayment = pageData.reduce((sum, row) => sum + row.repayment, 0);
          const balance = totalBorrow - totalRepayment;
          return (
            <Table.Summary fixed={fixed() ? "bottom" : false}>
              <Table.Summary.Row>
                <Table.Summary.Cell index={0}>Total</Table.Summary.Cell>
                <Table.Summary.Cell index={1} align="right">
                  <Tag color="red">{totalBorrow}</Tag>
                </Table.Summary.Cell>
                <Table.Summary.Cell index={2} align="right">
                  <Tag color="green">{totalRepayment}</Tag>
                </Table.Summary.Cell>
              </Table.Summary.Row>
              <Table.Summary.Row>
                <Table.Summary.Cell index={0}>Balance</Table.Summary.Cell>
                <Table.Summary.Cell index={1} colSpan={2} align="right">
                  <Tag color="blue">{balance}</Tag>
                </Table.Summary.Cell>
              </Table.Summary.Row>
            </Table.Summary>
          );
        }}
      />
    </Flex>
  );
}`,
      render: () => {
        const [fixed, setFixed] = createSignal(true);

        const dataSource: SummaryRecord[] = [
          { key: "1", name: "John Brown", borrow: 10, repayment: 33 },
          { key: "2", name: "Jim Green", borrow: 100, repayment: 0 },
          { key: "3", name: "Joe Black", borrow: 10, repayment: 10 },
          { key: "4", name: "Jim Red", borrow: 75, repayment: 45 },
          { key: "5", name: "Alice Chen", borrow: 120, repayment: 80 },
          { key: "6", name: "Bob Wang", borrow: 60, repayment: 60 },
        ];

        const columns: ColumnsType<SummaryRecord> = [
          { title: t("姓名", "Name"), dataIndex: "name", key: "name" },
          { title: t("借款", "Borrow"), dataIndex: "borrow", key: "borrow", align: "right" },
          {
            title: t("还款", "Repayment"),
            dataIndex: "repayment",
            key: "repayment",
            align: "right",
          },
        ];

        return (
          <Flex vertical gap="middle">
            <Space size="small">
              <Switch checked={fixed()} onChange={(checked) => setFixed(checked)} />
              <span style={{ "font-size": "13px" }}>
                {t("固定总结栏在底部", "Fixed summary row")}
              </span>
            </Space>
            <Table<SummaryRecord>
              bordered
              pagination={false}
              scroll={{ y: 220 }}
              dataSource={dataSource}
              columns={columns}
              summary={(rows) => {
                const totalBorrow = rows.reduce((sum, row) => sum + row.borrow, 0);
                const totalRepayment = rows.reduce((sum, row) => sum + row.repayment, 0);
                const balance = totalBorrow - totalRepayment;
                return (
                  <Table.Summary fixed={fixed() ? "bottom" : false}>
                    <Table.Summary.Row>
                      <Table.Summary.Cell index={0}>{t("合计", "Total")}</Table.Summary.Cell>
                      <Table.Summary.Cell index={1} align="right">
                        <Tag color="red">{totalBorrow}</Tag>
                      </Table.Summary.Cell>
                      <Table.Summary.Cell index={2} align="right">
                        <Tag color="green">{totalRepayment}</Tag>
                      </Table.Summary.Cell>
                    </Table.Summary.Row>
                    <Table.Summary.Row>
                      <Table.Summary.Cell index={0}>{t("净额", "Balance")}</Table.Summary.Cell>
                      <Table.Summary.Cell index={1} colSpan={2} align="right">
                        <Tag color="blue">{balance}</Tag>
                      </Table.Summary.Cell>
                    </Table.Summary.Row>
                  </Table.Summary>
                );
              }}
            />
          </Flex>
        );
      },
    },
    {
      id: "dynamic-settings",
      title: { zh: "动态控制表格属性", en: "Dynamic Settings" },
      description: {
        zh: "实时切换 size、bordered、loading、showHeader、title、footer 以及分页位置与开关。",
        en: "Interactively toggle size, bordered, loading, showHeader, title, footer, and pagination placement.",
      },
      code: `import { createMemo, createSignal } from "solid-js";
import {
  Flex,
  Radio,
  Space,
  Switch,
  Table,
  type ColumnsType,
  type TablePaginationConfig,
} from "@s-design/sui";

interface RowItem {
  key: string;
  name: string;
  age: number;
  address: string;
}

const dataSource: RowItem[] = Array.from({ length: 12 }, (_, i) => ({
  key: String(i + 1),
  name: \`John Brown \${i + 1}\`,
  age: 26 + i,
  address: \`New York No. \${i + 1} Lake Park\`,
}));

const columns: ColumnsType<RowItem> = [
  { title: "Name", dataIndex: "name", key: "name" },
  { title: "Age", dataIndex: "age", key: "age", sorter: (a, b) => a.age - b.age },
  { title: "Address", dataIndex: "address", key: "address" },
];

export default function App() {
  const [bordered, setBordered] = createSignal(false);
  const [loading, setLoading] = createSignal(false);
  const [showTitle, setShowTitle] = createSignal(false);
  const [showFooter, setShowFooter] = createSignal(true);
  const [showHeader, setShowHeader] = createSignal(true);
  const [size, setSize] = createSignal<"large" | "middle" | "small">("middle");
  const [pagPos, setPagPos] = createSignal<"bottomRight" | "topCenter" | "none">("bottomRight");

  const pagination = createMemo<false | TablePaginationConfig>(() =>
    pagPos() === "none" ? false : { pageSize: 4, position: [pagPos() as "bottomRight" | "topCenter"] }
  );

  return (
    <Flex vertical gap="middle">
      <Space size="middle" wrap>
        <Space size="small">
          <span>Bordered</span>
          <Switch checked={bordered()} onChange={setBordered} />
        </Space>
        <Space size="small">
          <span>Loading</span>
          <Switch checked={loading()} onChange={setLoading} />
        </Space>
        <Space size="small">
          <span>Header</span>
          <Switch checked={showHeader()} onChange={setShowHeader} />
        </Space>
        <Space size="small">
          <span>Title</span>
          <Switch checked={showTitle()} onChange={setShowTitle} />
        </Space>
        <Space size="small">
          <span>Footer</span>
          <Switch checked={showFooter()} onChange={setShowFooter} />
        </Space>
        <Radio.Group
          optionType="button"
          size="small"
          value={size()}
          options={["large", "middle", "small"]}
          onChange={(e) => setSize(e.target.value as "large" | "middle" | "small")}
        />
        <Radio.Group
          optionType="button"
          size="small"
          value={pagPos()}
          options={[
            { label: "Bottom Right", value: "bottomRight" },
            { label: "Top Center", value: "topCenter" },
            { label: "Off", value: "none" },
          ]}
          onChange={(e) => setPagPos(e.target.value as "bottomRight" | "topCenter" | "none")}
        />
      </Space>
      <Table
        bordered={bordered()}
        loading={loading()}
        showHeader={showHeader()}
        size={size()}
        title={showTitle() ? () => <strong>Table Header Title</strong> : undefined}
        footer={showFooter() ? (data) => <span>Total rows: {data.length}</span> : undefined}
        pagination={pagination()}
        dataSource={dataSource}
        columns={columns}
      />
    </Flex>
  );
}`,
      render: () => {
        const [bordered, setBordered] = createSignal(false);
        const [loading, setLoading] = createSignal(false);
        const [showTitle, setShowTitle] = createSignal(false);
        const [showFooter, setShowFooter] = createSignal(true);
        const [showHeader, setShowHeader] = createSignal(true);
        const [size, setSize] = createSignal<"large" | "middle" | "small">("middle");
        const [pagPos, setPagPos] = createSignal<"bottomRight" | "topCenter" | "none">(
          "bottomRight"
        );

        const dataSource: DynamicRecord[] = Array.from({ length: 12 }, (_, i) => ({
          key: String(i + 1),
          name: `John Brown ${i + 1}`,
          age: 26 + i,
          address: `New York No. ${i + 1} Lake Park`,
          description: `My name is John Brown ${i + 1}.`,
        }));

        const columns: ColumnsType<DynamicRecord> = [
          { title: t("姓名", "Name"), dataIndex: "name", key: "name" },
          {
            title: t("年龄", "Age"),
            dataIndex: "age",
            key: "age",
            sorter: (a, b) => a.age - b.age,
          },
          { title: t("住址", "Address"), dataIndex: "address", key: "address" },
        ];

        const pagination = createMemo<false | TablePaginationConfig>(() =>
          pagPos() === "none"
            ? false
            : { pageSize: 4, position: [pagPos() as "bottomRight" | "topCenter"] }
        );

        return (
          <Flex vertical gap="middle">
            <Space size="middle" wrap>
              <Space size="small">
                <span style={{ "font-size": "13px" }}>{t("边框", "Bordered")}</span>
                <Switch size="small" checked={bordered()} onChange={setBordered} />
              </Space>
              <Space size="small">
                <span style={{ "font-size": "13px" }}>{t("加载中", "Loading")}</span>
                <Switch size="small" checked={loading()} onChange={setLoading} />
              </Space>
              <Space size="small">
                <span style={{ "font-size": "13px" }}>{t("表头", "Header")}</span>
                <Switch size="small" checked={showHeader()} onChange={setShowHeader} />
              </Space>
              <Space size="small">
                <span style={{ "font-size": "13px" }}>{t("标题", "Title")}</span>
                <Switch size="small" checked={showTitle()} onChange={setShowTitle} />
              </Space>
              <Space size="small">
                <span style={{ "font-size": "13px" }}>{t("页脚", "Footer")}</span>
                <Switch size="small" checked={showFooter()} onChange={setShowFooter} />
              </Space>
              <Radio.Group
                optionType="button"
                size="small"
                value={size()}
                options={["large", "middle", "small"]}
                onChange={(e) => setSize(e.target.value as "large" | "middle" | "small")}
              />
              <Radio.Group
                optionType="button"
                size="small"
                value={pagPos()}
                options={[
                  { label: t("右下分页", "Bottom Right"), value: "bottomRight" },
                  { label: t("顶部居中", "Top Center"), value: "topCenter" },
                  { label: t("关闭分页", "Off"), value: "none" },
                ]}
                onChange={(e) => setPagPos(e.target.value as "bottomRight" | "topCenter" | "none")}
              />
            </Space>
            <Table<DynamicRecord>
              bordered={bordered()}
              loading={loading()}
              showHeader={showHeader()}
              size={size()}
              title={
                showTitle()
                  ? () => <strong>{t("表格标题栏", "Table Header Title")}</strong>
                  : undefined
              }
              footer={
                showFooter()
                  ? (data) => (
                      <span>{t(`当前共 ${data.length} 条记录`, `Total rows: ${data.length}`)}</span>
                    )
                  : undefined
              }
              pagination={pagination()}
              dataSource={dataSource}
              columns={columns}
            />
          </Flex>
        );
      },
    },
    {
      id: "ellipsis-sticky-empty",
      title: {
        zh: "省略、粘性表头与自定义空状态",
        en: "Ellipsis, Sticky Header & Custom Empty State",
      },
      description: {
        zh: "启用 column.ellipsis 自动截断长文本（可关闭默认原生 title 提示），搭配 sticky 表头与 locale.emptyText 自定义空态视图。",
        en: "Truncate long text with column.ellipsis (with showTitle control), enable sticky header positioning, and override locale.emptyText.",
      },
      code: `import { createSignal } from "solid-js";
import { Button, Empty, Flex, Space, Switch, Table, type ColumnsType } from "@s-design/sui";

interface DocRow {
  key: string;
  name: string;
  age: number;
  address: string;
  description: string;
}

const fullData: DocRow[] = Array.from({ length: 12 }, (_, i) => ({
  key: String(i + 1),
  name: \`John Brown \${i + 1}\`,
  age: 28 + i,
  address: \`New York No. \${i + 1} Lake Park, Long Island District, Building C, Suite 1204\`,
  description: \`Extended summary notes for record \${i + 1} demonstrating single-line ellipsis truncation without breaking fixed table layout.\`,
}));

const columns: ColumnsType<DocRow> = [
  { title: "Name", dataIndex: "name", key: "name", width: 130 },
  { title: "Age", dataIndex: "age", key: "age", width: 70 },
  { title: "Address (title on hover)", dataIndex: "address", key: "address", ellipsis: true },
  {
    title: "Notes (showTitle: false)",
    dataIndex: "description",
    key: "description",
    ellipsis: { showTitle: false },
  },
];

export default function App() {
  const [emptyMode, setEmptyMode] = createSignal(false);

  return (
    <Flex vertical gap="middle">
      <Space size="small">
        <Switch checked={emptyMode()} onChange={setEmptyMode} />
        <span>Show custom empty state</span>
      </Space>
      <Table
        sticky
        tableLayout="fixed"
        pagination={false}
        scroll={{ y: 240 }}
        dataSource={emptyMode() ? [] : fullData}
        columns={columns}
        locale={{
          emptyText: (
            <Empty
              image={Empty.PRESENTED_IMAGE_SIMPLE}
              description="No matching records"
            >
              <Button type="primary" size="small" onClick={() => setEmptyMode(false)}>
                Restore Data
              </Button>
            </Empty>
          ),
        }}
      />
    </Flex>
  );
}`,
      render: () => {
        const [emptyMode, setEmptyMode] = createSignal(false);

        const fullData: DynamicRecord[] = Array.from({ length: 12 }, (_, i) => ({
          key: String(i + 1),
          name: `John Brown ${i + 1}`,
          age: 28 + i,
          address: `New York No. ${i + 1} Lake Park, Long Island District, Building C, Suite 1204`,
          description: `Extended summary notes for record ${i + 1} demonstrating single-line ellipsis truncation without breaking fixed table layout.`,
        }));

        const columns: ColumnsType<DynamicRecord> = [
          { title: t("姓名", "Name"), dataIndex: "name", key: "name", width: 130 },
          { title: t("年龄", "Age"), dataIndex: "age", key: "age", width: 70 },
          {
            title: t("住址（悬停提示）", "Address (title on hover)"),
            dataIndex: "address",
            key: "address",
            ellipsis: true,
          },
          {
            title: t("备注（关闭原生 title）", "Notes (showTitle: false)"),
            dataIndex: "description",
            key: "description",
            ellipsis: { showTitle: false },
          },
        ];

        return (
          <Flex vertical gap="middle">
            <Space size="small">
              <Switch checked={emptyMode()} onChange={setEmptyMode} />
              <span style={{ "font-size": "13px" }}>
                {t("切换为自定义空状态", "Show custom empty state")}
              </span>
            </Space>
            <Table<DynamicRecord>
              sticky
              tableLayout="fixed"
              pagination={false}
              scroll={{ y: 240 }}
              dataSource={emptyMode() ? [] : fullData}
              columns={columns}
              locale={{
                emptyText: (
                  <Empty
                    image={Empty.PRESENTED_IMAGE_SIMPLE}
                    description={t("暂无匹配记录", "No matching records")}
                  >
                    <Button type="primary" size="small" onClick={() => setEmptyMode(false)}>
                      {t("恢复数据", "Restore Data")}
                    </Button>
                  </Empty>
                ),
              }}
            />
          </Flex>
        );
      },
    },
    {
      id: "virtual-scroll",
      title: { zh: "虚拟滚动", en: "Virtual Scroll" },
      description: {
        zh: "通过 virtual 配合 scroll={{ y }} 与 rowHeight 按需渲染可视区域行。当行数超过 40 且未开启 expandable.expandedRowRender 时自动启用窗口切片渲染（本例共 1,000 行）。",
        en: "Enable virtual scrolling with scroll={{ y }} and rowHeight to slice visible rows. Activates automatically when pagination is off, row count exceeds 40, and expandable.expandedRowRender is not set (1,000 rows shown).",
      },
      code: `import { createMemo, createSignal } from "solid-js";
import { Flex, Segmented, Space, Switch, Table, Tag, type ColumnsType } from "@s-design/sui";

interface MetricRow {
  key: string;
  name: string;
  status: "Active" | "Delayed";
  department: string;
  city: string;
  latency: number;
  owner: string;
}

const departments = ["Platform", "Payments", "Search", "Analytics", "Storage"];
const cities = ["Hangzhou", "Shanghai", "Beijing", "Shenzhen"];

const allRows: MetricRow[] = Array.from({ length: 1000 }, (_, i) => ({
  key: String(i + 1),
  name: \`Service Node #\${i + 1}\`,
  status: i % 5 === 0 ? "Delayed" : "Active",
  department: departments[i % departments.length],
  city: cities[i % cities.length],
  latency: 12 + ((i * 7) % 180),
  owner: \`Engineer \${(i % 24) + 1}\`,
}));

const columns: ColumnsType<MetricRow> = [
  { title: "Node", dataIndex: "name", key: "name", width: 170, fixed: "left" },
  {
    title: "Status",
    dataIndex: "status",
    key: "status",
    width: 110,
    render: (val) => (
      <Tag color={val === "Active" ? "green" : "orange"}>{String(val)}</Tag>
    ),
  },
  { title: "Department", dataIndex: "department", key: "department", width: 140 },
  { title: "City", dataIndex: "city", key: "city", width: 120 },
  {
    title: "Latency (ms)",
    dataIndex: "latency",
    key: "latency",
    width: 130,
    align: "right",
    sorter: (a, b) => a.latency - b.latency,
  },
  { title: "Owner", dataIndex: "owner", key: "owner", width: 140 },
];

export default function App() {
  const [statusFilter, setStatusFilter] = createSignal<"All" | "Active" | "Delayed">("All");
  const [virtualEnabled, setVirtualEnabled] = createSignal(true);

  const filtered = createMemo(() =>
    statusFilter() === "All"
      ? allRows
      : allRows.filter((row) => row.status === statusFilter())
  );

  return (
    <Flex vertical gap="middle">
      <Flex align="center" justify="space-between" wrap gap="small">
        <Space size="middle" wrap>
          <Segmented
            options={["All", "Active", "Delayed"]}
            value={statusFilter()}
            onChange={(v) => setStatusFilter(v as "All" | "Active" | "Delayed")}
          />
          <Space size="small">
            <span>Virtual</span>
            <Switch checked={virtualEnabled()} onChange={setVirtualEnabled} />
          </Space>
        </Space>
        <span>{filtered().length} rows</span>
      </Flex>
      <Table
        virtual={virtualEnabled()}
        rowHeight={48}
        pagination={false}
        scroll={{ x: 860, y: 380 }}
        dataSource={filtered()}
        columns={columns}
      />
    </Flex>
  );
}`,
      render: () => {
        const [statusFilter, setStatusFilter] = createSignal<"All" | "Active" | "Delayed">("All");
        const [virtualEnabled, setVirtualEnabled] = createSignal(true);

        const departments = ["Platform", "Payments", "Search", "Analytics", "Storage"];
        const cities = ["Hangzhou", "Shanghai", "Beijing", "Shenzhen"];
        const allRows: VirtualRecord[] = Array.from({ length: 1000 }, (_, i) => ({
          key: String(i + 1),
          name: `Service Node #${i + 1}`,
          status: i % 5 === 0 ? "Delayed" : "Active",
          department: departments[i % departments.length],
          city: cities[i % cities.length],
          latency: 12 + ((i * 7) % 180),
          owner: `Engineer ${(i % 24) + 1}`,
        }));

        const filtered = createMemo(() =>
          statusFilter() === "All"
            ? allRows
            : allRows.filter((row) => row.status === statusFilter())
        );

        const columns: ColumnsType<VirtualRecord> = [
          {
            title: t("节点", "Node"),
            dataIndex: "name",
            key: "name",
            width: 170,
            fixed: "left",
          },
          {
            title: t("状态", "Status"),
            dataIndex: "status",
            key: "status",
            width: 110,
            render: (val) => <Tag color={val === "Active" ? "green" : "orange"}>{String(val)}</Tag>,
          },
          {
            title: t("部门", "Department"),
            dataIndex: "department",
            key: "department",
            width: 140,
          },
          { title: t("城市", "City"), dataIndex: "city", key: "city", width: 120 },
          {
            title: t("延迟 (ms)", "Latency (ms)"),
            dataIndex: "latency",
            key: "latency",
            width: 130,
            align: "right",
            sorter: (a, b) => a.latency - b.latency,
          },
          { title: t("负责人", "Owner"), dataIndex: "owner", key: "owner", width: 140 },
        ];

        return (
          <Flex vertical gap="middle">
            <Flex align="center" justify="space-between" wrap gap="small">
              <Space size="middle" wrap>
                <Segmented
                  options={["All", "Active", "Delayed"]}
                  value={statusFilter()}
                  onChange={(v) => setStatusFilter(v as "All" | "Active" | "Delayed")}
                />
                <Space size="small">
                  <span style={{ "font-size": "13px" }}>{t("虚拟滚动", "Virtual")}</span>
                  <Switch size="small" checked={virtualEnabled()} onChange={setVirtualEnabled} />
                </Space>
              </Space>
              <Show when={true}>
                <span style={{ color: "var(--s-color-text-secondary)", "font-size": "13px" }}>
                  {t(`共 ${filtered().length} 行`, `${filtered().length} rows`)}
                </span>
              </Show>
            </Flex>
            <Table<VirtualRecord>
              virtual={virtualEnabled()}
              rowHeight={48}
              pagination={false}
              scroll={{ x: 860, y: 380 }}
              dataSource={filtered()}
              columns={columns}
            />
          </Flex>
        );
      },
    },
    {
      id: "bordered",
      title: { zh: "带边框", en: "Bordered" },
      description: {
        zh: "添加表格边框线、页头和页脚。",
        en: "Add border, title, and footer to the table.",
      },
      code: `import { Table } from "@s-design/sui";

export function TableBorderedDemo() {
  return (
    <Table
      bordered
      pagination={false}
      title={() => "Header"}
      footer={() => "Footer"}
      columns={[{ title: "Name", dataIndex: "name" }, { title: "Age", dataIndex: "age" }]}
      dataSource={[{ key: "1", name: "John Brown", age: 32 }, { key: "2", name: "Jim Green", age: 42 }]}
    />
  );
}`,
      render: () => (
        <Table
          bordered
          pagination={false}
          title={() => "Header"}
          footer={() => "Footer"}
          columns={[
            { title: "Name", dataIndex: "name" },
            { title: "Age", dataIndex: "age" },
          ]}
          dataSource={[
            { key: "1", name: "John Brown", age: 32 },
            { key: "2", name: "Jim Green", age: 42 },
          ]}
        />
      ),
    },
    {
      id: "ajax",
      title: { zh: "远程加载数据", en: "Ajax" },
      description: {
        zh: "模拟分页请求远端数据并展示 loading 状态。",
        en: "Simulate server-side pagination with loading feedback.",
      },
      code: `import { createSignal } from "solid-js";
import { Table } from "@s-design/sui";

export function TableAjaxDemo() {
  const [loading, setLoading] = createSignal(false);
  const [page, setPage] = createSignal(1);
  const rows = () => Array.from({ length: 5 }, (_, i) => ({ key: \`\${page()}-\${i}\`, name: \`User \${(page() - 1) * 5 + i + 1}\` }));
  return (
    <Table
      loading={loading()}
      dataSource={rows()}
      columns={[{ title: "Name", dataIndex: "name" }]}
      pagination={{ current: page(), pageSize: 5, total: 25 }}
      onChange={(p) => {
        setLoading(true);
        setTimeout(() => { setPage(p.current ?? 1); setLoading(false); }, 250);
      }}
    />
  );
}`,
      render: () => {
        const [loading, setLoading] = createSignal(false);
        const [page, setPage] = createSignal(1);
        const rows = createMemo(() =>
          Array.from({ length: 5 }, (_, i) => ({
            key: `${page()}-${i}`,
            name: `User ${(page() - 1) * 5 + i + 1}`,
          }))
        );
        return (
          <Table
            loading={loading()}
            dataSource={rows()}
            columns={[{ title: "Name", dataIndex: "name" }]}
            pagination={{ current: page(), pageSize: 5, total: 25 }}
            onChange={(p) => {
              setLoading(true);
              setTimeout(() => {
                setPage(p.current ?? 1);
                setLoading(false);
              }, 250);
            }}
          />
        );
      },
    },
    {
      id: "pagination",
      title: { zh: "分页位置设置", en: "Pagination Settings" },
      description: {
        zh: "通过 pagination.position 控制分页器在表格上方或下方显示。",
        en: "Configure top/bottom pagination placement.",
      },
      code: `import { Table } from "@s-design/sui";

export function TablePaginationDemo() {
  const data = Array.from({ length: 12 }, (_, i) => ({ key: String(i), name: \`Item \${i + 1}\` }));
  return (
    <Table
      dataSource={data}
      columns={[{ title: "Name", dataIndex: "name" }]}
      pagination={{ position: ["topRight", "bottomCenter"], pageSize: 4 }}
    />
  );
}`,
      render: () => (
        <Table
          dataSource={Array.from({ length: 12 }, (_, i) => ({
            key: String(i),
            name: `Item ${i + 1}`,
          }))}
          columns={[{ title: "Name", dataIndex: "name" }]}
          pagination={{ position: ["topRight", "bottomCenter"], pageSize: 4 }}
        />
      ),
    },
    {
      id: "size",
      title: { zh: "紧凑型", en: "Size" },
      description: {
        zh: "支持 large、middle（medium）与 small 三种密度。",
        en: "Three table density presets: large, middle (medium), and small.",
      },
      code: `import { createSignal } from "solid-js";
import { Flex, Segmented, Table } from "@s-design/sui";

export function TableSizeDemo() {
  const [size, setSize] = createSignal<"large" | "middle" | "small">("small");
  return (
    <Flex vertical gap="small">
      <Segmented value={size()} options={["large", "middle", "small"]} onChange={(v) => setSize(v as "large" | "middle" | "small")} />
      <Table size={size()} pagination={false} columns={[{ title: "Name", dataIndex: "name" }, { title: "Age", dataIndex: "age" }]} dataSource={[{ key: "1", name: "Alice", age: 28 }]} />
    </Flex>
  );
}`,
      render: () => {
        const [size, setSize] = createSignal<"large" | "middle" | "small">("small");
        return (
          <Flex vertical gap="small" align="start">
            <Segmented
              value={size()}
              options={["large", "middle", "small"]}
              onChange={(v) => setSize(v as "large" | "middle" | "small")}
            />
            <Table
              size={size()}
              pagination={false}
              columns={[
                { title: "Name", dataIndex: "name" },
                { title: "Age", dataIndex: "age" },
              ]}
              dataSource={[{ key: "1", name: "Alice", age: 28 }]}
            />
          </Flex>
        );
      },
    },
    {
      id: "sticky",
      title: { zh: "随页面滚动固定表头", en: "Sticky Header" },
      description: {
        zh: "设置 sticky={{ offsetHeader }} 固定表头并支持自定义偏移。",
        en: "Keep table header sticky with customizable offsetHeader.",
      },
      code: `import { Table } from "@s-design/sui";

export function TableStickyDemo() {
  const data = Array.from({ length: 10 }, (_, i) => ({ key: String(i), name: \`Row \${i}\` }));
  return <Table sticky={{ offsetHeader: 64 }} pagination={false} dataSource={data} columns={[{ title: "Name", dataIndex: "name" }]} />;
}`,
      render: () => (
        <Table
          sticky={{ offsetHeader: 64 }}
          pagination={false}
          dataSource={Array.from({ length: 10 }, (_, i) => ({ key: String(i), name: `Row ${i}` }))}
          columns={[{ title: "Name", dataIndex: "name" }]}
        />
      ),
    },
    {
      id: "fixed-header",
      title: { zh: "固定表头", en: "Fixed Header" },
      description: {
        zh: "设置 scroll={{ y }} 固定表头并启用纵向滚动。",
        en: "Set scroll={{ y }} for a fixed header with scrollable body.",
      },
      code: `import { Table } from "@s-design/sui";

export function TableFixedHeaderDemo() {
  const data = Array.from({ length: 12 }, (_, i) => ({ key: String(i), name: \`Record \${i}\`, age: 20 + i }));
  return <Table scroll={{ y: 180 }} pagination={false} dataSource={data} columns={[{ title: "Name", dataIndex: "name" }, { title: "Age", dataIndex: "age" }]} />;
}`,
      render: () => (
        <Table
          scroll={{ y: 180 }}
          pagination={false}
          dataSource={Array.from({ length: 12 }, (_, i) => ({
            key: String(i),
            name: `Record ${i}`,
            age: 20 + i,
          }))}
          columns={[
            { title: "Name", dataIndex: "name" },
            { title: "Age", dataIndex: "age" },
          ]}
        />
      ),
    },
    {
      id: "auto-height",
      title: { zh: "自适应高度", en: "Auto Height" },
      description: {
        zh: "通过容器 max-height 与 scroll={{ y }} 配合实现自适应表格高度。",
        en: "Combine scroll={{ y }} with flexible container sizing.",
      },
      code: `import { Table } from "@s-design/sui";

export function TableAutoHeightDemo() {
  const data = Array.from({ length: 8 }, (_, i) => ({ key: String(i), name: \`Item \${i}\` }));
  return <Table scroll={{ y: "200px" }} pagination={false} dataSource={data} columns={[{ title: "Name", dataIndex: "name" }]} />;
}`,
      render: () => (
        <Table
          scroll={{ y: "200px" }}
          pagination={false}
          dataSource={Array.from({ length: 8 }, (_, i) => ({
            key: String(i),
            name: `Item ${i}`,
          }))}
          columns={[{ title: "Name", dataIndex: "name" }]}
        />
      ),
    },
    {
      id: "fixed-columns",
      title: { zh: "固定列", en: "Fixed Columns" },
      description: {
        zh: "设置 column.fixed 将列固定在左侧或右侧。",
        en: "Pin columns to the left or right edge during horizontal scrolling.",
      },
      code: `import { Table } from "@s-design/sui";

export function TableFixedColumnsDemo() {
  return (
    <Table
      scroll={{ x: 640 }}
      pagination={false}
      columns={[
        { title: "Name", dataIndex: "name", width: 120, fixed: "left" },
        { title: "Col 1", dataIndex: "c1", width: 200 },
        { title: "Col 2", dataIndex: "c2", width: 200 },
        { title: "Action", dataIndex: "act", width: 120, fixed: "right" },
      ]}
      dataSource={[{ key: "1", name: "Alice", c1: "Value 1", c2: "Value 2", act: "Edit" }]}
    />
  );
}`,
      render: () => (
        <Table
          scroll={{ x: 640 }}
          pagination={false}
          columns={[
            { title: "Name", dataIndex: "name", width: 120, fixed: "left" },
            { title: "Col 1", dataIndex: "c1", width: 200 },
            { title: "Col 2", dataIndex: "c2", width: 200 },
            { title: "Action", dataIndex: "act", width: 120, fixed: "right" },
          ]}
          dataSource={[{ key: "1", name: "Alice", c1: "Value 1", c2: "Value 2", act: "Edit" }]}
        />
      ),
    },
    {
      id: "fixed-columns-header",
      title: { zh: "固定头和列", en: "Fixed Columns and Header" },
      description: {
        zh: "同时固定表头和左右列，适合二维大数据浏览。",
        en: "Pin header and edge columns simultaneously.",
      },
      code: `import { Table } from "@s-design/sui";

export function TableFixedColumnsHeaderDemo() {
  const data = Array.from({ length: 8 }, (_, i) => ({ key: String(i), name: \`Row \${i}\`, c1: "Data A", c2: "Data B", act: "View" }));
  return (
    <Table
      scroll={{ x: 600, y: 180 }}
      pagination={false}
      columns={[
        { title: "Name", dataIndex: "name", width: 110, fixed: "left" },
        { title: "Col 1", dataIndex: "c1", width: 200 },
        { title: "Col 2", dataIndex: "c2", width: 200 },
        { title: "Action", dataIndex: "act", width: 90, fixed: "right" },
      ]}
      dataSource={data}
    />
  );
}`,
      render: () => (
        <Table
          scroll={{ x: 600, y: 180 }}
          pagination={false}
          columns={[
            { title: "Name", dataIndex: "name", width: 110, fixed: "left" },
            { title: "Col 1", dataIndex: "c1", width: 200 },
            { title: "Col 2", dataIndex: "c2", width: 200 },
            { title: "Action", dataIndex: "act", width: 90, fixed: "right" },
          ]}
          dataSource={Array.from({ length: 8 }, (_, i) => ({
            key: String(i),
            name: `Row ${i}`,
            c1: "Data A",
            c2: "Data B",
            act: "View",
          }))}
        />
      ),
    },
    {
      id: "fixed-gapped-columns",
      title: { zh: "固定间隔列", en: "Fixed Gapped Columns" },
      description: {
        zh: "展示多个固定列与横向滚动列混排。",
        en: "Multiple fixed columns alongside horizontally scrollable columns.",
      },
      code: `import { Table } from "@s-design/sui";

export function TableFixedGappedColumnsDemo() {
  return (
    <Table
      scroll={{ x: 700 }}
      pagination={false}
      columns={[
        { title: "ID", dataIndex: "id", width: 80, fixed: "left" },
        { title: "Name", dataIndex: "name", width: 120, fixed: "left" },
        { title: "Middle", dataIndex: "mid", width: 380 },
        { title: "End", dataIndex: "end", width: 120, fixed: "right" },
      ]}
      dataSource={[{ key: "1", id: "01", name: "Alice", mid: "Wide middle column", end: "Done" }]}
    />
  );
}`,
      render: () => (
        <Table
          scroll={{ x: 700 }}
          pagination={false}
          columns={[
            { title: "ID", dataIndex: "id", width: 80, fixed: "left" },
            { title: "Name", dataIndex: "name", width: 120, fixed: "left" },
            { title: "Middle", dataIndex: "mid", width: 380 },
            { title: "End", dataIndex: "end", width: 120, fixed: "right" },
          ]}
          dataSource={[
            { key: "1", id: "01", name: "Alice", mid: "Wide middle column", end: "Done" },
          ]}
        />
      ),
    },
    {
      id: "narrow",
      title: { zh: "窄表格展示", en: "Narrow Container" },
      description: {
        zh: "在较窄容器中通过 scroll={{ x }} 自动启用横向滚动。",
        en: "Graceful horizontal scrolling inside a narrow container.",
      },
      code: `import { Table } from "@s-design/sui";

export function TableNarrowDemo() {
  return (
    <div style={{ width: "320px" }}>
      <Table
        size="small"
        scroll={{ x: 520 }}
        pagination={false}
        columns={[{ title: "Name", dataIndex: "name" }, { title: "Role", dataIndex: "role" }, { title: "City", dataIndex: "city" }]}
        dataSource={[{ key: "1", name: "Alice", role: "Engineer", city: "Tokyo" }]}
      />
    </div>
  );
}`,
      render: () => (
        <div style={{ width: "320px" }}>
          <Table
            size="small"
            scroll={{ x: 520 }}
            pagination={false}
            columns={[
              { title: "Name", dataIndex: "name" },
              { title: "Role", dataIndex: "role" },
              { title: "City", dataIndex: "city" },
            ]}
            dataSource={[{ key: "1", name: "Alice", role: "Engineer", city: "Tokyo" }]}
          />
        </div>
      ),
    },
    {
      id: "responsive",
      title: { zh: "响应式", en: "Responsive" },
      description: {
        zh: "结合隐藏列开关与横向滚动适配不同屏幕宽度。",
        en: "Adapt columns across screen sizes with horizontal scroll and toggles.",
      },
      code: `import { Table } from "@s-design/sui";

export function TableResponsiveDemo() {
  return (
    <Table
      scroll={{ x: "max-content" }}
      pagination={false}
      columns={[{ title: "Name", dataIndex: "name" }, { title: "Age", dataIndex: "age" }, { title: "Address", dataIndex: "address" }]}
      dataSource={[{ key: "1", name: "John", age: 32, address: "New York No. 1 Lake Park" }]}
    />
  );
}`,
      render: () => (
        <Table
          scroll={{ x: true }}
          pagination={false}
          columns={[
            { title: "Name", dataIndex: "name" },
            { title: "Age", dataIndex: "age" },
            { title: "Address", dataIndex: "address" },
          ]}
          dataSource={[{ key: "1", name: "John", age: 32, address: "New York No. 1 Lake Park" }]}
        />
      ),
    },
    {
      id: "summary",
      title: { zh: "总结栏", en: "Summary" },
      description: {
        zh: "通过 summary 属性配合 Table.Summary 添加汇总行。",
        en: "Render footer summary rows using summary and Table.Summary.",
      },
      code: `import { Table } from "@s-design/sui";

export function TableSummaryDemo() {
  const data = [{ key: "1", name: "A", amount: 100 }, { key: "2", name: "B", amount: 250 }];
  return (
    <Table
      bordered
      pagination={false}
      dataSource={data}
      columns={[{ title: "Name", dataIndex: "name" }, { title: "Amount", dataIndex: "amount" }]}
      summary={(rows) => (
        <Table.Summary>
          <Table.Summary.Row>
            <Table.Summary.Cell index={0}>Total</Table.Summary.Cell>
            <Table.Summary.Cell index={1}>{rows.reduce((s, r) => s + r.amount, 0)}</Table.Summary.Cell>
          </Table.Summary.Row>
        </Table.Summary>
      )}
    />
  );
}`,
      render: () => (
        <Table
          bordered
          pagination={false}
          dataSource={[
            { key: "1", name: "A", amount: 100 },
            { key: "2", name: "B", amount: 250 },
          ]}
          columns={[
            { title: "Name", dataIndex: "name" },
            { title: "Amount", dataIndex: "amount" },
          ]}
          summary={(rows) => (
            <Table.Summary>
              <Table.Summary.Row>
                <Table.Summary.Cell index={0}>Total</Table.Summary.Cell>
                <Table.Summary.Cell index={1}>
                  {rows.reduce((s, r) => s + r.amount, 0)}
                </Table.Summary.Cell>
              </Table.Summary.Row>
            </Table.Summary>
          )}
        />
      ),
    },
    {
      id: "custom-empty",
      title: { zh: "自定义空状态", en: "Custom Empty State" },
      description: {
        zh: "通过 locale.emptyText 自定义无数据占位内容。",
        en: "Customize the empty state placeholder with locale.emptyText.",
      },
      code: `import { Table } from "@s-design/sui";

export function TableCustomEmptyDemo() {
  return (
    <Table
      dataSource={[]}
      columns={[{ title: "Name", dataIndex: "name" }]}
      locale={{ emptyText: "No matching records" }}
    />
  );
}`,
      render: () => (
        <Table
          dataSource={[]}
          columns={[{ title: "Name", dataIndex: "name" }]}
          locale={{ emptyText: t("暂无匹配记录", "No matching records") }}
        />
      ),
    },
    {
      id: "custom-filter-panel",
      title: { zh: "自定义筛选菜单", en: "Customized Filter Panel" },
      description: {
        zh: "通过 filterDropdown 与 filterIcon 实现自定义搜索筛选面板。",
        en: "Build custom search filter panels via filterDropdown and filterIcon.",
      },
      code: `import { Button, Flex, Input, Table } from "@s-design/sui";
import { SearchIcon } from "@icons";

export function TableCustomFilterPanelDemo() {
  return (
    <Table
      pagination={false}
      dataSource={[{ key: "1", name: "Alice" }, { key: "2", name: "Bob" }]}
      columns={[
        {
          title: "Name",
          dataIndex: "name",
          filterIcon: (filtered) => <SearchIcon size={12} style={{ color: filtered ? "#1677ff" : undefined }} />,
          onFilter: (v, r) => r.name.toLowerCase().includes(String(v).toLowerCase()),
          filterDropdown: ({ selectedKeys, setSelectedKeys, confirm, clearFilters }) => (
            <Flex vertical gap="small" style={{ width: "180px", padding: "8px" }}>
              <Input size="small" value={String(selectedKeys[0] ?? "")} onInput={(e) => setSelectedKeys(e.currentTarget.value ? [e.currentTarget.value] : [])} />
              <Flex gap="small">
                <Button size="small" type="primary" onClick={() => confirm()}>OK</Button>
                <Button size="small" onClick={() => clearFilters()}>Reset</Button>
              </Flex>
            </Flex>
          ),
        },
      ]}
    />
  );
}`,
      render: () => (
        <Table
          pagination={false}
          dataSource={[
            { key: "1", name: "Alice" },
            { key: "2", name: "Bob" },
          ]}
          columns={[
            {
              title: "Name",
              dataIndex: "name",
              filterIcon: (filtered) => (
                <SearchIcon size={12} style={{ color: filtered ? "#1677ff" : undefined }} />
              ),
              onFilter: (v, r) => r.name.toLowerCase().includes(String(v).toLowerCase()),
              filterDropdown: ({ selectedKeys, setSelectedKeys, confirm, clearFilters }) => (
                <Flex vertical gap="small" style={{ width: "180px", padding: "8px" }}>
                  <Input
                    size="small"
                    value={String(selectedKeys[0] ?? "")}
                    onInput={(e) =>
                      setSelectedKeys(e.currentTarget.value ? [e.currentTarget.value] : [])
                    }
                  />
                  <Flex gap="small">
                    <Button size="small" type="primary" onClick={() => confirm()}>
                      OK
                    </Button>
                    <Button size="small" onClick={() => clearFilters()}>
                      Reset
                    </Button>
                  </Flex>
                </Flex>
              ),
            },
          ]}
        />
      ),
    },
    {
      id: "custom-filter-close",
      title: { zh: "关闭时触发筛选", en: "Filter on Close" },
      description: {
        zh: "设置 filterOnClose 在筛选浮层关闭时自动应用当前草稿。",
        en: "Enable filterOnClose to apply selections when closing the dropdown.",
      },
      code: `import { Table } from "@s-design/sui";

export function TableFilterOnCloseDemo() {
  return (
    <Table
      pagination={false}
      dataSource={[{ key: "1", city: "London" }, { key: "2", city: "Paris" }]}
      columns={[
        {
          title: "City",
          dataIndex: "city",
          filterOnClose: true,
          filters: [{ text: "London", value: "London" }, { text: "Paris", value: "Paris" }],
          onFilter: (v, r) => r.city === v,
        },
      ]}
    />
  );
}`,
      render: () => (
        <Table
          pagination={false}
          dataSource={[
            { key: "1", city: "London" },
            { key: "2", city: "Paris" },
          ]}
          columns={[
            {
              title: "City",
              dataIndex: "city",
              filterOnClose: true,
              filters: [
                { text: "London", value: "London" },
                { text: "Paris", value: "Paris" },
              ],
              onFilter: (v, r) => r.city === v,
            },
          ]}
        />
      ),
    },
    {
      id: "filter-search",
      title: { zh: "筛选搜索", en: "Filter Search" },
      description: {
        zh: "设置 filterSearch 允许在筛选菜单内搜索筛选项。",
        en: "Enable filterSearch to search inside column filter menus.",
      },
      code: `import { Table } from "@s-design/sui";

export function TableFilterSearchDemo() {
  return (
    <Table
      pagination={false}
      dataSource={[{ key: "1", city: "London" }, { key: "2", city: "Tokyo" }]}
      columns={[
        {
          title: "City",
          dataIndex: "city",
          filterSearch: true,
          filters: [{ text: "London", value: "London" }, { text: "Tokyo", value: "Tokyo" }],
          onFilter: (v, r) => r.city === v,
        },
      ]}
    />
  );
}`,
      render: () => (
        <Table
          pagination={false}
          dataSource={[
            { key: "1", city: "London" },
            { key: "2", city: "Tokyo" },
          ]}
          columns={[
            {
              title: "City",
              dataIndex: "city",
              filterSearch: true,
              filters: [
                { text: "London", value: "London" },
                { text: "Tokyo", value: "Tokyo" },
              ],
              onFilter: (v, r) => r.city === v,
            },
          ]}
        />
      ),
    },
    {
      id: "filter-in-tree",
      title: { zh: "树形筛选菜单", en: "Filter in Tree" },
      description: {
        zh: "设置 filterMode='tree' 使用树形结构筛选。",
        en: "Use filterMode='tree' to display hierarchical filter choices.",
      },
      code: `import { Table } from "@s-design/sui";

export function TableFilterInTreeDemo() {
  return (
    <Table
      pagination={false}
      dataSource={[{ key: "1", city: "London" }, { key: "2", city: "Paris" }]}
      columns={[
        {
          title: "City",
          dataIndex: "city",
          filterMode: "tree",
          filterSearch: true,
          filters: [{ text: "Europe", value: "Europe", children: [{ text: "London", value: "London" }, { text: "Paris", value: "Paris" }] }],
          onFilter: (v, r) => r.city === v,
        },
      ]}
    />
  );
}`,
      render: () => (
        <Table
          pagination={false}
          dataSource={[
            { key: "1", city: "London" },
            { key: "2", city: "Paris" },
          ]}
          columns={[
            {
              title: "City",
              dataIndex: "city",
              filterMode: "tree",
              filterSearch: true,
              filters: [
                {
                  text: "Europe",
                  value: "Europe",
                  children: [
                    { text: "London", value: "London" },
                    { text: "Paris", value: "Paris" },
                  ],
                },
              ],
              onFilter: (v, r) => r.city === v,
            },
          ]}
        />
      ),
    },
    {
      id: "head",
      title: { zh: "筛选和排序", en: "Filter and Sorter" },
      description: {
        zh: "对某一列同时启用排序与筛选。",
        en: "Combine column sorting and filtering on a single table.",
      },
      code: `import { Table } from "@s-design/sui";

export function TableHeadDemo() {
  return (
    <Table
      pagination={false}
      dataSource={[{ key: "1", name: "Alice", age: 30 }, { key: "2", name: "Bob", age: 24 }]}
      columns={[
        { title: "Name", dataIndex: "name", sorter: (a, b) => a.name.localeCompare(b.name) },
        { title: "Age", dataIndex: "age", sorter: (a, b) => a.age - b.age },
      ]}
    />
  );
}`,
      render: () => (
        <Table
          pagination={false}
          dataSource={[
            { key: "1", name: "Alice", age: 30 },
            { key: "2", name: "Bob", age: 24 },
          ]}
          columns={[
            { title: "Name", dataIndex: "name", sorter: (a, b) => a.name.localeCompare(b.name) },
            { title: "Age", dataIndex: "age", sorter: (a, b) => a.age - b.age },
          ]}
        />
      ),
    },
    {
      id: "order-column",
      title: { zh: "默认排序方向", en: "Order Column" },
      description: {
        zh: "通过 sortDirections 与 defaultSortOrder 控制默认排序行为。",
        en: "Configure sortDirections and defaultSortOrder per column.",
      },
      code: `import { Table } from "@s-design/sui";

export function TableOrderColumnDemo() {
  return (
    <Table
      pagination={false}
      dataSource={[{ key: "1", score: 88 }, { key: "2", score: 95 }, { key: "3", score: 72 }]}
      columns={[
        { title: "Score", dataIndex: "score", defaultSortOrder: "descend", sorter: (a, b) => a.score - b.score },
      ]}
    />
  );
}`,
      render: () => (
        <Table
          pagination={false}
          dataSource={[
            { key: "1", score: 88 },
            { key: "2", score: 95 },
            { key: "3", score: 72 },
          ]}
          columns={[
            {
              title: "Score",
              dataIndex: "score",
              defaultSortOrder: "descend",
              sorter: (a, b) => a.score - b.score,
            },
          ]}
        />
      ),
    },
    {
      id: "hidden-columns",
      title: { zh: "隐藏列", en: "Hidden Columns" },
      description: {
        zh: "通过 column.hidden 动态切换列显示状态。",
        en: "Dynamically toggle column visibility with column.hidden.",
      },
      code: `import { createSignal } from "solid-js";
import { Checkbox, Flex, Table } from "@s-design/sui";

export function TableHiddenColumnsDemo() {
  const [hideAge, setHideAge] = createSignal(true);
  return (
    <Flex vertical gap="small">
      <Checkbox checked={hideAge()} onChange={(e) => setHideAge(e.target.checked)}>Hide Age</Checkbox>
      <Table
        pagination={false}
        columns={[{ title: "Name", dataIndex: "name" }, { title: "Age", dataIndex: "age", hidden: hideAge() }]}
        dataSource={[{ key: "1", name: "Alice", age: 29 }]}
      />
    </Flex>
  );
}`,
      render: () => {
        const [hideAge, setHideAge] = createSignal(true);
        return (
          <Flex vertical gap="small" align="start">
            <Checkbox checked={hideAge()} onChange={(e) => setHideAge(e.target.checked)}>
              {t("隐藏年龄列", "Hide Age")}
            </Checkbox>
            <Table
              pagination={false}
              columns={[
                { title: "Name", dataIndex: "name" },
                { title: "Age", dataIndex: "age", hidden: hideAge() },
              ]}
              dataSource={[{ key: "1", name: "Alice", age: 29 }]}
            />
          </Flex>
        );
      },
    },
    {
      id: "drag-sorting",
      title: { zh: "拖拽排序", en: "Drag Sorting" },
      description: {
        zh: "使用 onRow 与原生拖拽事件实现行顺序重排。",
        en: "Reorder table rows via onRow and native drag interactions.",
      },
      code: `import { createSignal } from "solid-js";
import { Table } from "@s-design/sui";

export function TableDragSortingDemo() {
  const [rows, setRows] = createSignal([{ key: "1", name: "Row A" }, { key: "2", name: "Row B" }]);
  return (
    <Table
      pagination={false}
      dataSource={rows()}
      columns={[{ title: "Name", dataIndex: "name" }]}
    />
  );
}`,
      render: () => {
        const [rows, setRows] = createSignal([
          { key: "1", name: "Row A" },
          { key: "2", name: "Row B" },
          { key: "3", name: "Row C" },
        ]);
        const moveUp = (idx: number) => {
          if (idx === 0) return;
          setRows((prev) => {
            const copy = [...prev];
            [copy[idx - 1], copy[idx]] = [copy[idx], copy[idx - 1]];
            return copy;
          });
        };
        return (
          <Table
            pagination={false}
            dataSource={rows()}
            columns={[
              { title: "Name", dataIndex: "name" },
              {
                title: "Order",
                render: (_v, _r, idx) => (
                  <Button size="small" disabled={idx === 0} onClick={() => moveUp(idx)}>
                    Up
                  </Button>
                ),
              },
            ]}
          />
        );
      },
    },
    {
      id: "drag-sorting-handler",
      title: { zh: "拖拽手柄", en: "Drag Sorting with Handle" },
      description: {
        zh: "为每一行渲染独立的排序操作手柄列。",
        en: "Provide a dedicated handle column for row reordering.",
      },
      code: `import { Table } from "@s-design/sui";

export function TableDragSortingHandlerDemo() {
  return (
    <Table
      pagination={false}
      dataSource={[{ key: "1", name: "Task 1" }, { key: "2", name: "Task 2" }]}
      columns={[{ title: "Handle", width: 64, render: () => "⋮⋮" }, { title: "Name", dataIndex: "name" }]}
    />
  );
}`,
      render: () => (
        <Table
          pagination={false}
          dataSource={[
            { key: "1", name: "Task 1" },
            { key: "2", name: "Task 2" },
          ]}
          columns={[
            {
              title: "Handle",
              width: 64,
              render: () => <span style={{ cursor: "grab" }}>⋮⋮</span>,
            },
            { title: "Name", dataIndex: "name" },
          ]}
        />
      ),
    },
    {
      id: "resizable-column",
      title: { zh: "可伸缩列", en: "Resizable Column" },
      description: {
        zh: "通过状态动态调整列宽并同步到表格布局。",
        en: "Adjust column widths reactively.",
      },
      code: `import { createSignal } from "solid-js";
import { Button, Flex, Table } from "@s-design/sui";

export function TableResizableColumnDemo() {
  const [w, setW] = createSignal(160);
  return (
    <Flex vertical gap="small">
      <Button size="small" onClick={() => setW((prev) => (prev === 160 ? 280 : 160))}>Toggle Width</Button>
      <Table bordered pagination={false} columns={[{ title: "Name", dataIndex: "name", width: w() }, { title: "Role", dataIndex: "role" }]} dataSource={[{ key: "1", name: "Alice", role: "Engineer" }]} />
    </Flex>
  );
}`,
      render: () => {
        const [w, setW] = createSignal(160);
        return (
          <Flex vertical gap="small" align="start">
            <Button size="small" onClick={() => setW((prev) => (prev === 160 ? 280 : 160))}>
              {t("切换列宽", "Toggle Width")}
            </Button>
            <Table
              bordered
              pagination={false}
              columns={[
                { title: "Name", dataIndex: "name", width: w() },
                { title: "Role", dataIndex: "role" },
              ]}
              dataSource={[{ key: "1", name: "Alice", role: "Engineer" }]}
            />
          </Flex>
        );
      },
    },
    {
      id: "edit-row",
      title: { zh: "可编辑行", en: "Editable Rows" },
      description: {
        zh: "点击编辑按钮在当前行切换为输入框编辑模式。",
        en: "Toggle inline editing mode per table row.",
      },
      code: `import { createSignal, Show } from "solid-js";
import { Button, Input, Table } from "@s-design/sui";

export function TableEditRowDemo() {
  const [editingKey, setEditingKey] = createSignal<string | null>(null);
  const [name, setName] = createSignal("Alice");
  return (
    <Table
      pagination={false}
      dataSource={[{ key: "1", name: name() }]}
      columns={[
        {
          title: "Name",
          dataIndex: "name",
          render: (val, rec) => (
            <Show when={editingKey() === rec.key} fallback={String(val)}>
              <Input size="small" value={name()} onInput={(e) => setName(e.currentTarget.value)} />
            </Show>
          ),
        },
        {
          title: "Action",
          render: (_v, rec) => (
            <Button size="small" type="link" onClick={() => setEditingKey(editingKey() === rec.key ? null : rec.key)}>
              {editingKey() === rec.key ? "Save" : "Edit"}
            </Button>
          ),
        },
      ]}
    />
  );
}`,
      render: () => {
        const [editingKey, setEditingKey] = createSignal<string | null>(null);
        const [name, setName] = createSignal("Alice");
        return (
          <Table
            pagination={false}
            dataSource={[{ key: "1", name: name() }]}
            columns={[
              {
                title: "Name",
                dataIndex: "name",
                render: (val, rec) => (
                  <Show when={editingKey() === rec.key} fallback={String(val)}>
                    <Input
                      size="small"
                      value={name()}
                      onInput={(e) => setName(e.currentTarget.value)}
                    />
                  </Show>
                ),
              },
              {
                title: "Action",
                render: (_v, rec) => (
                  <Button
                    size="small"
                    type="link"
                    onClick={() => setEditingKey(editingKey() === rec.key ? null : rec.key)}
                  >
                    {editingKey() === rec.key ? "Save" : "Edit"}
                  </Button>
                ),
              },
            ]}
          />
        );
      },
    },
    {
      id: "edit-cell",
      title: { zh: "可编辑单元格", en: "Editable Cells" },
      description: {
        zh: "在单元格渲染 Input 实现即时修改。",
        en: "Edit cell values directly inline.",
      },
      code: `import { createSignal } from "solid-js";
import { Input, Table } from "@s-design/sui";

export function TableEditCellDemo() {
  const [val, setVal] = createSignal("Editable text");
  return (
    <Table
      pagination={false}
      dataSource={[{ key: "1", note: val() }]}
      columns={[
        { title: "Note", dataIndex: "note", render: () => <Input size="small" value={val()} onInput={(e) => setVal(e.currentTarget.value)} /> },
      ]}
    />
  );
}`,
      render: () => {
        const [val, setVal] = createSignal("Editable text");
        return (
          <Table
            pagination={false}
            dataSource={[{ key: "1", note: val() }]}
            columns={[
              {
                title: "Note",
                dataIndex: "note",
                render: () => (
                  <Input
                    size="small"
                    value={val()}
                    onInput={(e) => setVal(e.currentTarget.value)}
                  />
                ),
              },
            ]}
          />
        );
      },
    },
    {
      id: "ellipsis",
      title: { zh: "单元格自动省略", en: "Ellipsis Column" },
      description: {
        zh: "设置 column.ellipsis 自动省略超长文本并显示原生 title。",
        en: "Truncate overflowing cell text with ellipsis and native title tooltip.",
      },
      code: `import { Table } from "@s-design/sui";

export function TableEllipsisDemo() {
  return (
    <Table
      tableLayout="fixed"
      pagination={false}
      columns={[{ title: "Name", dataIndex: "name", width: 120 }, { title: "Address", dataIndex: "addr", ellipsis: true }]}
      dataSource={[{ key: "1", name: "Alice", addr: "New York No. 1 Lake Park, Long Description That Truncates Smoothly" }]}
    />
  );
}`,
      render: () => (
        <Table
          tableLayout="fixed"
          pagination={false}
          columns={[
            { title: "Name", dataIndex: "name", width: 120 },
            { title: "Address", dataIndex: "addr", ellipsis: true },
          ]}
          dataSource={[
            {
              key: "1",
              name: "Alice",
              addr: "New York No. 1 Lake Park, Long Description That Truncates Smoothly",
            },
          ]}
        />
      ),
    },
    {
      id: "ellipsis-custom-tooltip",
      title: { zh: "自定义单元格省略提示", en: "Ellipsis Custom Tooltip" },
      description: {
        zh: "结合 ellipsis={{ showTitle: false }} 与 Tooltip 定制悬停提示。",
        en: "Combine ellipsis={{ showTitle: false }} with Tooltip for rich overflow hints.",
      },
      code: `import { Table, Tooltip } from "@s-design/sui";

export function TableEllipsisTooltipDemo() {
  return (
    <Table
      tableLayout="fixed"
      pagination={false}
      columns={[
        {
          title: "Address",
          dataIndex: "addr",
          ellipsis: { showTitle: false },
          render: (val) => <Tooltip title={String(val)}><span>{String(val)}</span></Tooltip>,
        },
      ]}
      dataSource={[{ key: "1", addr: "Very long address value rendered with a custom tooltip overlay." }]}
    />
  );
}`,
      render: () => (
        <Table
          tableLayout="fixed"
          pagination={false}
          columns={[
            {
              title: "Address",
              dataIndex: "addr",
              ellipsis: { showTitle: false },
              render: (val) => (
                <Tooltip title={String(val)}>
                  <span>{String(val)}</span>
                </Tooltip>
              ),
            },
          ]}
          dataSource={[
            {
              key: "1",
              addr: "Very long address value rendered with a custom tooltip overlay.",
            },
          ]}
        />
      ),
    },
    {
      id: "expand",
      title: { zh: "可展开", en: "Expandable Row" },
      description: {
        zh: "通过 expandable.expandedRowRender 展示额外详情。",
        en: "Reveal extra row details with expandable.expandedRowRender.",
      },
      code: `import { Table } from "@s-design/sui";

export function TableExpandDemo() {
  return (
    <Table
      pagination={false}
      dataSource={[{ key: "1", name: "Alice", desc: "Lead frontend engineer" }]}
      columns={[{ title: "Name", dataIndex: "name" }]}
      expandable={{ expandedRowRender: (r) => <p style={{ margin: 0 }}>{r.desc}</p> }}
    />
  );
}`,
      render: () => (
        <Table
          pagination={false}
          dataSource={[{ key: "1", name: "Alice", desc: "Lead frontend engineer" }]}
          columns={[{ title: "Name", dataIndex: "name" }]}
          expandable={{ expandedRowRender: (r) => <p style={{ margin: 0 }}>{r.desc}</p> }}
        />
      ),
    },
    {
      id: "expand-all",
      title: { zh: "默认展开全部行", en: "Expand All Rows" },
      description: {
        zh: "使用 defaultExpandAllRows 默认展开所有行。",
        en: "Expand all rows on initial mount with defaultExpandAllRows.",
      },
      code: `import { Table } from "@s-design/sui";

export function TableExpandAllDemo() {
  return (
    <Table
      pagination={false}
      dataSource={[{ key: "1", name: "A", detail: "Detail A" }, { key: "2", name: "B", detail: "Detail B" }]}
      columns={[{ title: "Name", dataIndex: "name" }]}
      expandable={{ defaultExpandAllRows: true, expandedRowRender: (r) => <span>{r.detail}</span> }}
    />
  );
}`,
      render: () => (
        <Table
          pagination={false}
          dataSource={[
            { key: "1", name: "A", detail: "Detail A" },
            { key: "2", name: "B", detail: "Detail B" },
          ]}
          columns={[{ title: "Name", dataIndex: "name" }]}
          expandable={{
            defaultExpandAllRows: true,
            expandedRowRender: (r) => <span>{r.detail}</span>,
          }}
        />
      ),
    },
    {
      id: "expand-sticky",
      title: { zh: "可展开与固定表头", en: "Expand with Sticky Header" },
      description: {
        zh: "结合 expandable 与 scroll={{ y }} 在滚动时保留固定表头。",
        en: "Combine expandable rows with a fixed sticky header.",
      },
      code: `import { Table } from "@s-design/sui";

export function TableExpandStickyDemo() {
  return (
    <Table
      scroll={{ y: 180 }}
      pagination={false}
      dataSource={[{ key: "1", name: "Alice", detail: "Details..." }, { key: "2", name: "Bob", detail: "More..." }]}
      columns={[{ title: "Name", dataIndex: "name" }]}
      expandable={{ expandedRowRender: (r) => <span>{r.detail}</span> }}
    />
  );
}`,
      render: () => (
        <Table
          scroll={{ y: 180 }}
          pagination={false}
          dataSource={[
            { key: "1", name: "Alice", detail: "Details..." },
            { key: "2", name: "Bob", detail: "More..." },
          ]}
          columns={[{ title: "Name", dataIndex: "name" }]}
          expandable={{ expandedRowRender: (r) => <span>{r.detail}</span> }}
        />
      ),
    },
    {
      id: "nested-table",
      title: { zh: "嵌套子表格", en: "Nested Table" },
      description: {
        zh: "在 expandedRowRender 内嵌套子级 Table。",
        en: "Render nested child tables inside expanded rows.",
      },
      code: `import { Table } from "@s-design/sui";

export function TableNestedDemo() {
  return (
    <Table
      pagination={false}
      dataSource={[{ key: "1", group: "Platform" }]}
      columns={[{ title: "Group", dataIndex: "group" }]}
      expandable={{
        expandedRowRender: () => (
          <Table size="small" pagination={false} columns={[{ title: "Service", dataIndex: "name" }]} dataSource={[{ key: "s1", name: "Auth API" }]} />
        ),
      }}
    />
  );
}`,
      render: () => (
        <Table
          pagination={false}
          dataSource={[{ key: "1", group: "Platform" }]}
          columns={[{ title: "Group", dataIndex: "group" }]}
          expandable={{
            expandedRowRender: () => (
              <Table
                size="small"
                pagination={false}
                columns={[{ title: "Service", dataIndex: "name" }]}
                dataSource={[{ key: "s1", name: "Auth API" }]}
              />
            ),
          }}
        />
      ),
    },
    {
      id: "row-selection-row-click",
      title: { zh: "点击行选择", en: "Select Row on Click" },
      description: {
        zh: "配合 onRow.onClick 实现点击整行选中或取消选中。",
        en: "Toggle row selection when clicking anywhere on a row.",
      },
      code: `import { createSignal } from "solid-js";
import { Table, type TableKey } from "@s-design/sui";

export function TableRowSelectionClickDemo() {
  const [keys, setKeys] = createSignal<TableKey[]>([]);
  return (
    <Table
      pagination={false}
      rowSelection={{ selectedRowKeys: keys(), onChange: (k) => setKeys(k) }}
      dataSource={[{ key: "1", name: "Alice" }, { key: "2", name: "Bob" }]}
      columns={[{ title: "Name", dataIndex: "name" }]}
      onRow={(rec) => ({
        onClick: () => setKeys((prev) => (prev.includes(rec.key) ? prev.filter((k) => k !== rec.key) : [...prev, rec.key])),
      })}
    />
  );
}`,
      render: () => {
        const [keys, setKeys] = createSignal<TableKey[]>([]);
        return (
          <Table
            pagination={false}
            rowSelection={{ selectedRowKeys: keys(), onChange: (k) => setKeys(k) }}
            dataSource={[
              { key: "1", name: "Alice" },
              { key: "2", name: "Bob" },
            ]}
            columns={[{ title: "Name", dataIndex: "name" }]}
            onRow={(rec) => ({
              onClick: () =>
                setKeys((prev) =>
                  prev.includes(rec.key) ? prev.filter((k) => k !== rec.key) : [...prev, rec.key]
                ),
            })}
          />
        );
      },
    },
    {
      id: "row-selection-custom",
      title: { zh: "自定义选择项", en: "Custom Selection" },
      description: {
        zh: "通过 rowSelection.selections 添加全选、反选与自定义选项。",
        en: "Customize the header selection dropdown menu.",
      },
      code: `import { Table } from "@s-design/sui";

export function TableRowSelectionCustomDemo() {
  return (
    <Table
      pagination={false}
      rowSelection={{ selections: [Table.SELECTION_ALL, Table.SELECTION_INVERT, Table.SELECTION_NONE] }}
      dataSource={[{ key: "1", name: "Alice" }, { key: "2", name: "Bob" }]}
      columns={[{ title: "Name", dataIndex: "name" }]}
    />
  );
}`,
      render: () => (
        <Table
          pagination={false}
          rowSelection={{
            selections: [Table.SELECTION_ALL, Table.SELECTION_INVERT, Table.SELECTION_NONE],
          }}
          dataSource={[
            { key: "1", name: "Alice" },
            { key: "2", name: "Bob" },
          ]}
          columns={[{ title: "Name", dataIndex: "name" }]}
        />
      ),
    },
    {
      id: "row-selection-and-operation",
      title: { zh: "选择和操作", en: "Selection and Operation" },
      description: {
        zh: "勾选行后在表格上方展示批量操作栏。",
        en: "Show bulk actions above the table when rows are selected.",
      },
      code: `import { createSignal } from "solid-js";
import { Button, Space, Table, type TableKey } from "@s-design/sui";

export function TableRowSelectionOpDemo() {
  const [keys, setKeys] = createSignal<TableKey[]>([]);
  return (
    <Space direction="vertical" style={{ width: "100%" }}>
      <Button size="small" type="primary" disabled={keys().length === 0} onClick={() => setKeys([])}>
        Clear ({keys().length})
      </Button>
      <Table
        pagination={false}
        rowSelection={{ selectedRowKeys: keys(), onChange: setKeys }}
        dataSource={[{ key: "1", name: "Alice" }, { key: "2", name: "Bob" }]}
        columns={[{ title: "Name", dataIndex: "name" }]}
      />
    </Space>
  );
}`,
      render: () => {
        const [keys, setKeys] = createSignal<TableKey[]>([]);
        return (
          <Flex vertical gap="small" align="start">
            <Button
              size="small"
              type="primary"
              disabled={keys().length === 0}
              onClick={() => setKeys([])}
            >
              {t(`清除选中 (${keys().length})`, `Clear (${keys().length})`)}
            </Button>
            <Table
              pagination={false}
              rowSelection={{ selectedRowKeys: keys(), onChange: setKeys }}
              dataSource={[
                { key: "1", name: "Alice" },
                { key: "2", name: "Bob" },
              ]}
              columns={[{ title: "Name", dataIndex: "name" }]}
            />
          </Flex>
        );
      },
    },
    {
      id: "reset-filter",
      title: { zh: "可控的筛选和排序", en: "Reset Filters and Sorters" },
      description: {
        zh: "受控管理 filteredValue 与 sortOrder，一键重置。",
        en: "Control filteredValue and sortOrder externally with reset buttons.",
      },
      code: `import { createSignal } from "solid-js";
import { Button, Flex, Table } from "@s-design/sui";

export function TableResetFilterDemo() {
  const [sort, setSort] = createSignal<"ascend" | "descend" | null>(null);
  return (
    <Flex vertical gap="small">
      <Button size="small" onClick={() => setSort(null)}>Clear Sort</Button>
      <Table
        pagination={false}
        dataSource={[{ key: "1", age: 32 }, { key: "2", age: 24 }]}
        columns={[{ title: "Age", dataIndex: "age", sortOrder: sort(), sorter: (a, b) => a.age - b.age }]}
        onChange={(_p, _f, s) => setSort(!Array.isArray(s) ? (s.order ?? null) : null)}
      />
    </Flex>
  );
}`,
      render: () => {
        const [sort, setSort] = createSignal<"ascend" | "descend" | null>(null);
        return (
          <Flex vertical gap="small" align="start">
            <Button size="small" onClick={() => setSort(null)}>
              {t("清除排序", "Clear Sort")}
            </Button>
            <Table
              pagination={false}
              dataSource={[
                { key: "1", age: 32 },
                { key: "2", age: 24 },
              ]}
              columns={[
                {
                  title: "Age",
                  dataIndex: "age",
                  sortOrder: sort(),
                  sorter: (a, b) => a.age - b.age,
                },
              ]}
              onChange={(_p, _f, s) => setSort(!Array.isArray(s) ? (s.order ?? null) : null)}
            />
          </Flex>
        );
      },
    },
    {
      id: "virtual-list",
      title: { zh: "虚拟列表", en: "Virtual List" },
      description: {
        zh: "开启 virtual 并设置 scroll={{ y }} 高性能渲染海量行。",
        en: "Render large datasets smoothly with virtual scrolling.",
      },
      code: `import { Table } from "@s-design/sui";

export function TableVirtualListDemo() {
  const data = Array.from({ length: 200 }, (_, i) => ({ key: String(i), name: \`Row \${i}\` }));
  return <Table virtual rowHeight={44} scroll={{ y: 220 }} pagination={false} dataSource={data} columns={[{ title: "Name", dataIndex: "name" }]} />;
}`,
      render: () => (
        <Table
          virtual
          rowHeight={44}
          scroll={{ y: 220 }}
          pagination={false}
          dataSource={Array.from({ length: 200 }, (_, i) => ({
            key: String(i),
            name: `Row ${i}`,
          }))}
          columns={[{ title: "Name", dataIndex: "name" }]}
        />
      ),
    },
    {
      id: "style-class",
      title: { zh: "自定义语义化样式", en: "Custom Semantic Styling" },
      description: {
        zh: "通过 classes 与 styles（含嵌套 header / body / pagination 对象与函数形式）定制 Table 各语义插槽。",
        en: "Customize Table semantic slots including nested header, body, and pagination objects or functions.",
      },
      code: `import { Table } from "@s-design/sui";

export function TableStyleClassDemo() {
  return (
    <Table
      bordered
      pagination={false}
      dataSource={[{ key: "1", name: "Alice", age: 30 }]}
      columns={[{ title: "Name", dataIndex: "name" }, { title: "Age", dataIndex: "age" }]}
      styles={{
        header: { cell: { color: "#1677ff" } },
        body: { row: { "font-weight": "500" } },
      }}
    />
  );
}`,
      render: () => (
        <Table
          bordered
          pagination={false}
          dataSource={[{ key: "1", name: "Alice", age: 30 }]}
          columns={[
            { title: "Name", dataIndex: "name" },
            { title: "Age", dataIndex: "age" },
          ]}
          styles={{
            header: { cell: { color: "#1677ff" } },
            body: { row: { "font-weight": "500" } },
          }}
        />
      ),
    },
    {
      id: "cell-slot",
      title: { zh: "自定义单元格渲染", en: "Custom Cell Render" },
      description: {
        zh: "通过 columns.render 与 Tag 等组件自定义单元格展示。",
        en: "Customize cell content cleanly using column render functions.",
      },
      code: `import { Table, Tag } from "@s-design/sui";

export function TableCellSlotDemo() {
  return (
    <Table
      pagination={false}
      dataSource={[{ key: "1", name: "Alice", status: "Active" }]}
      columns={[
        { title: "Name", dataIndex: "name" },
        { title: "Status", dataIndex: "status", render: (v) => <Tag color="success">{String(v)}</Tag> },
      ]}
    />
  );
}`,
      render: () => (
        <Table
          pagination={false}
          dataSource={[{ key: "1", name: "Alice", status: "Active" }]}
          columns={[
            { title: "Name", dataIndex: "name" },
            {
              title: "Status",
              dataIndex: "status",
              render: (v) => <Tag color="success">{String(v)}</Tag>,
            },
          ]}
        />
      ),
    },
    {
      id: "tree-table-ellipsis",
      title: { zh: "树形数据省略号与固定列", en: "Tree Table Ellipsis & Fixed Column" },
      description: {
        zh: "展示树形表格开启 ellipsis 与固定首列时的对齐与省略效果。",
        en: "Demonstrates ellipsis truncation and fixed start column alignment in tree-structured table data.",
      },
      code: `import { createMemo, createSignal } from "solid-js";
import { Space, Switch, Table } from "@s-design/sui";
import type { ColumnsType } from "@s-design/sui";

interface DataType {
  key: number;
  name: string;
  age: number;
  address: string;
  children?: DataType[];
}

const dataSource: DataType[] = [
  {
    key: 1,
    name: "John Brown sr. John Brown sr. John Brown sr. John Brown sr.",
    age: 60,
    address: "New York No. 1 Lake Park",
    children: [
      {
        key: 11,
        name: "John Brown jr. John Brown jr. John Brown jr. John Brown jr.",
        age: 42,
        address: "New York No. 2 Lake Park",
      },
      {
        key: 12,
        name: "Jim Green sr. Jim Green sr. Jim Green sr.",
        age: 30,
        address: "New York No. 3 Lake Park",
      },
    ],
  },
  {
    key: 2,
    name: "Joe Black",
    age: 32,
    address: "Sydney No. 1 Lake Park",
  },
];

export function TreeTableEllipsisDemo() {
  const [fixed, setFixed] = createSignal(true);
  const columns = createMemo<ColumnsType<DataType>>(() => [
    {
      title: "Name",
      dataIndex: "name",
      key: "name",
      width: "35%",
      ellipsis: true,
      fixed: fixed() ? "start" : undefined,
    },
    { title: "Age", dataIndex: "age", key: "age", width: "15%" },
    { title: "Address", dataIndex: "address", key: "address" },
  ]);

  return (
    <>
      <Space align="center" style={{ "margin-bottom": "16px" }}>
        <span>Fixed first column:</span>
        <Switch checked={fixed()} onChange={setFixed} />
      </Space>
      <Table
        columns={columns()}
        dataSource={dataSource}
        rowSelection={{ columnWidth: 100 }}
        expandable={{ defaultExpandAllRows: true }}
      />
    </>
  );
}`,
      render: () => {
        const [fixed, setFixed] = createSignal(true);
        const dataSource = [
          {
            key: 1,
            name: "John Brown sr. John Brown sr. John Brown sr. John Brown sr.",
            age: 60,
            address: "New York No. 1 Lake Park",
            children: [
              {
                key: 11,
                name: "John Brown jr. John Brown jr. John Brown jr. John Brown jr.",
                age: 42,
                address: "New York No. 2 Lake Park",
              },
              {
                key: 12,
                name: "Jim Green sr. Jim Green sr. Jim Green sr.",
                age: 30,
                address: "New York No. 3 Lake Park",
              },
            ],
          },
          {
            key: 2,
            name: "Joe Black",
            age: 32,
            address: "Sydney No. 1 Lake Park",
          },
        ];
        const columns = createMemo<ColumnsType<any>>(() => [
          {
            title: "Name",
            dataIndex: "name",
            key: "name",
            width: "35%",
            ellipsis: true,
            fixed: fixed() ? "start" : undefined,
          },
          { title: "Age", dataIndex: "age", key: "age", width: "15%" },
          { title: "Address", dataIndex: "address", key: "address" },
        ]);
        return (
          <>
            <Space align="center" style={{ "margin-bottom": "16px" }}>
              <span>{t("固定首列：", "Fixed first column:")}</span>
              <Switch checked={fixed()} onChange={setFixed} />
            </Space>
            <Table
              columns={columns()}
              dataSource={dataSource}
              rowSelection={{ columnWidth: 100 }}
              expandable={{ defaultExpandAllRows: true }}
            />
          </>
        );
      },
    },
    {
      id: "tree-table-preserveSelectedRowKeys",
      title: {
        zh: "树形数据保留选中键",
        en: "Tree Table preserveSelectedRowKeys",
      },
      description: {
        zh: "演示树形表格在 checkStrictly 与 preserveSelectedRowKeys 组合下的跨页选中行为。",
        en: "Demonstrates cross-page selection preservation in treeData tables with checkStrictly and preserveSelectedRowKeys.",
      },
      code: `import { createMemo, createSignal } from "solid-js";
import { Space, Switch, Table } from "@s-design/sui";
import type { ColumnsType } from "@s-design/sui";

interface DataType {
  key: string;
  name: string;
  age: number;
  address: string;
  children?: DataType[];
}

const columns: ColumnsType<DataType> = [
  { title: "Name", dataIndex: "name", key: "name" },
  { title: "Age", dataIndex: "age", key: "age", width: "12%" },
  { title: "Address", dataIndex: "address", key: "address", width: "30%" },
];

const dataSource: DataType[] = Array.from({ length: 12 }).map((_, i) => ({
  key: "key" + i,
  name: "Edward " + i,
  age: 32,
  address: "London Park no. " + i,
  children: [
    { key: "subKey" + i + "1", name: "Brown", age: 16, address: "New York No. 3 Lake Park" },
    { key: "subKey" + i + "2", name: "Jimmy", age: 16, address: "New York No. 3 Lake Park" },
  ],
}));

export function TreeTablePreserveSelectedDemo() {
  const [checkStrictly, setCheckStrictly] = createSignal(false);
  const [preserveSelectedRowKeys, setPreserveSelectedRowKeys] = createSignal(true);
  const [selectedKeys, setSelectedKeys] = createSignal<Array<string | number>>([]);

  const rowSelection = createMemo(() => ({
    selectedRowKeys: selectedKeys(),
    checkStrictly: checkStrictly(),
    preserveSelectedRowKeys: preserveSelectedRowKeys(),
    onChange: (keys: Array<string | number>) => setSelectedKeys(keys),
  }));

  return (
    <>
      <Space align="center" style={{ "margin-bottom": "16px" }}>
        <span>checkStrictly:</span>
        <Switch checked={checkStrictly()} onChange={setCheckStrictly} />
        <span>preserveSelectedRowKeys:</span>
        <Switch checked={preserveSelectedRowKeys()} onChange={setPreserveSelectedRowKeys} />
      </Space>
      <Table
        columns={columns}
        dataSource={dataSource}
        rowSelection={rowSelection()}
        pagination={{ defaultPageSize: 5 }}
      />
    </>
  );
}`,
      render: () => {
        const [checkStrictly, setCheckStrictly] = createSignal(false);
        const [preserveSelectedRowKeys, setPreserveSelectedRowKeys] = createSignal(true);
        const [selectedKeys, setSelectedKeys] = createSignal<TableKey[]>([]);
        const columns: ColumnsType<any> = [
          { title: "Name", dataIndex: "name", key: "name" },
          { title: "Age", dataIndex: "age", key: "age", width: "12%" },
          { title: "Address", dataIndex: "address", key: "address", width: "30%" },
        ];
        const dataSource = Array.from({ length: 12 }).map((_, i) => ({
          key: `key${i}`,
          name: `Edward ${i}`,
          age: 32,
          address: `London Park no. ${i}`,
          children: [
            {
              key: `subKey${i}1`,
              name: "Brown",
              age: 16,
              address: "New York No. 3 Lake Park",
            },
            {
              key: `subKey${i}2`,
              name: "Jimmy",
              age: 16,
              address: "New York No. 3 Lake Park",
            },
          ],
        }));
        const rowSelection = createMemo(() => ({
          selectedRowKeys: selectedKeys(),
          checkStrictly: checkStrictly(),
          preserveSelectedRowKeys: preserveSelectedRowKeys(),
          onChange: (keys: TableKey[]) => setSelectedKeys(keys),
        }));
        return (
          <>
            <Space align="center" style={{ "margin-bottom": "16px" }}>
              <span>checkStrictly:</span>
              <Switch checked={checkStrictly()} onChange={setCheckStrictly} />
              <span>preserveSelectedRowKeys:</span>
              <Switch checked={preserveSelectedRowKeys()} onChange={setPreserveSelectedRowKeys} />
            </Space>
            <Table
              columns={columns}
              dataSource={dataSource}
              rowSelection={rowSelection()}
              pagination={{ defaultPageSize: 5 }}
            />
          </>
        );
      },
    },
  ],
  props: [
    {
      name: "dataSource",
      description: { zh: "数据数组", en: "Data record array to be displayed" },
      type: "T[]",
      default: "[]",
    },
    {
      name: "columns",
      description: { zh: "表格列的配置描述", en: "Columns of table" },
      type: "ColumnsType<T>",
      default: "[]",
    },
    {
      name: "rowKey",
      description: {
        zh: "表格行 key 的取值字段名或函数",
        en: "Row's unique key, either a property name or a function",
      },
      type: "string | ((record: T, index?: number) => TableKey)",
      default: '"key"',
    },
    {
      name: "bordered",
      description: {
        zh: "是否展示外边框和列边框",
        en: "Whether to show all table borders",
      },
      type: "boolean",
      default: "false",
    },
    {
      name: "loading",
      description: { zh: "页面是否加载中", en: "Loading status of table" },
      type: "boolean",
      default: "false",
    },
    {
      name: "size",
      description: { zh: "表格尺寸密度", en: "Size of table" },
      type: '"large" | "middle" | "small"',
      default: '"large"',
    },
    {
      name: "tableLayout",
      description: {
        zh: "表格元素的 table-layout 属性；设置了 scroll.x 时默认 fixed",
        en: "The table-layout attribute of table element; defaults to fixed when scroll.x is set",
      },
      type: '"auto" | "fixed"',
    },
    {
      name: "showHeader",
      description: { zh: "是否显示表头", en: "Whether to show table header" },
      type: "boolean",
      default: "true",
    },
    {
      name: "pagination",
      description: {
        zh: "分页器配置，设为 false 时不展示和进行分页",
        en: "Pagination config; set false to disable pagination",
      },
      type: "false | TablePaginationConfig",
      default: "{ current: 1, pageSize: 10, position: ['bottomRight'] }",
    },
    {
      name: "rowSelection",
      description: { zh: "表格行是否可选择配置", en: "Row selection config" },
      type: "TableRowSelection<T>",
    },
    {
      name: "expandable",
      description: {
        zh: "配置展开行与树形数据属性",
        en: "Config expandable content and tree rows",
      },
      type: "ExpandableConfig<T>",
    },
    {
      name: "scroll",
      description: {
        zh: "表格是否可滚动及滚动区域的宽和高",
        en: "Whether the table can be scrollable and dimensions of the scroll area",
      },
      type: "{ x?: number | string | true; y?: number | string; scrollToFirstRowOnChange?: boolean }",
    },
    {
      name: "sticky",
      description: {
        zh: "设置粘性表头（offsetHeader 类型已声明，当前版本默认固定在顶部 0px）",
        en: "Set sticky header (offsetHeader is typed; current runtime pins thead at top: 0)",
      },
      type: "boolean | { offsetHeader?: number }",
      default: "false",
    },
    {
      name: "virtual",
      description: {
        zh: "开启虚拟滚动（需同时提供 scroll.y、无 expandable.expandedRowRender 且当前可见行数 > 40）",
        en: "Enable virtual scrolling (active when scroll.y is set, no expandedRowRender, and visible rows > 40)",
      },
      type: "boolean",
      default: "false",
    },
    {
      name: "rowHeight",
      description: {
        zh: "虚拟滚动时使用的固定行高估算值（px）",
        en: "Row height (px) used for virtual scroll slice calculation",
      },
      type: "number",
      default: "48",
    },
    {
      name: "sortDirections",
      description: {
        zh: "支持的排序方式全局默认值",
        en: "Global default supported sort directions",
      },
      type: 'Array<"ascend" | "descend" | null>',
      default: '["ascend", "descend"]',
    },
    {
      name: "showSorterTooltip",
      description: {
        zh: "表头是否显示下一次排序的 tooltip 提示",
        en: "Whether to show tooltip prompt for the next sort action",
      },
      type: "boolean",
      default: "true",
    },
    {
      name: "components",
      description: {
        zh: "覆盖默认的 table 元素（table、header.table/wrapper/row/cell、body.wrapper/row/cell、ExpandIcon）",
        en: "Override default table elements (table, header.table/wrapper/row/cell, body.wrapper/row/cell, ExpandIcon)",
      },
      type: "TableComponents<T>",
    },
    {
      name: "getPopupContainer",
      description: {
        zh: "设置表格内筛选菜单、选择下拉等浮层的挂载节点",
        en: "Set the container element for popups inside the table (filters, selection menu)",
      },
      type: "(triggerNode?: HTMLElement) => HTMLElement",
    },
    {
      name: "title",
      description: { zh: "表格标题渲染函数", en: "Table title renderer" },
      type: "(data: T[]) => JSX.Element",
    },
    {
      name: "footer",
      description: { zh: "表格尾部渲染函数", en: "Table footer renderer" },
      type: "(data: T[]) => JSX.Element",
    },
    {
      name: "summary",
      description: {
        zh: "总结栏渲染函数，接收当前筛选排序后的 data",
        en: "Summary renderer receiving current filtered and sorted rows",
      },
      type: "(data: T[]) => JSX.Element",
    },
    {
      name: "locale",
      description: {
        zh: "默认文案覆盖，当前支持 emptyText",
        en: "Locale override; supports emptyText",
      },
      type: "{ emptyText?: JSX.Element }",
    },
    {
      name: "rowClassName",
      description: { zh: "表格行的类名", en: "Row's class name" },
      type: "string | ((record: T, index: number) => string)",
    },
    {
      name: "onRow",
      description: {
        zh: "设置行事件（onClick / onDoubleClick / onContextMenu / onMouseEnter / onMouseLeave）",
        en: "Set props/events on each body row",
      },
      type: "(record: T, index: number) => { onClick?; onDoubleClick?; onContextMenu?; onMouseEnter?; onMouseLeave? }",
    },
    {
      name: "onHeaderRow",
      description: { zh: "设置头部行属性", en: "Set props on each header row" },
      type: "(columns: ColumnType<T>[], index: number) => Record<string, unknown>",
    },
    {
      name: "onChange",
      description: {
        zh: "分页、排序、筛选变化时触发",
        en: "Callback executed when pagination, filters, or sorter is changed",
      },
      type: "(pagination: TablePaginationConfig, filters: Record<string, FilterValue>, sorter: SorterResult<T> | SorterResult<T>[], extra: TableCurrentDataSource<T>) => void",
    },
    {
      name: "class",
      description: { zh: "根容器类名", en: "Custom class on root wrapper" },
      type: "string",
    },
    {
      name: "style",
      description: { zh: "根容器内联样式", en: "Inline style on root wrapper" },
      type: "JSX.CSSProperties | string",
    },
    {
      name: "classes",
      description: { zh: "语义化插槽类名映射", en: "Semantic slot class map" },
      type: "SemanticClassNames<TableSlots>",
    },
    {
      name: "styles",
      description: { zh: "语义化插槽内联样式映射", en: "Semantic slot style map" },
      type: "SemanticStyles<TableSlots>",
    },
  ],
  extraTables: [
    {
      id: "column-type",
      title: { zh: "ColumnType", en: "ColumnType" },
      description: {
        zh: "列描述数据对象，是 columns 数组的元素类型。",
        en: "Column descriptor object used as entries in columns.",
      },
      props: [
        {
          name: "key",
          description: {
            zh: "列唯一 key（未指定时回退为 dataIndex 或索引）",
            en: "Unique key of column (falls back to dataIndex or index)",
          },
          type: "TableKey",
        },
        {
          name: "title",
          description: {
            zh: "列头显示文字或渲染函数",
            en: "Column header title or render function",
          },
          type: "JSX.Element | ((props: { sortOrder?: SortOrder }) => JSX.Element)",
        },
        {
          name: "dataIndex",
          description: {
            zh: "列数据在数据项中对应的路径，支持字符串数组嵌套路径",
            en: "Path to display field in data record; supports nested arrays",
          },
          type: "string | string[]",
        },
        {
          name: "width",
          description: { zh: "列宽度", en: "Width of this column" },
          type: "number | string",
        },
        {
          name: "minWidth",
          description: { zh: "列最小宽度（px）", en: "Minimum width of this column (px)" },
          type: "number",
        },
        {
          name: "align",
          description: { zh: "设置列的对齐方式", en: "Alignment of this column" },
          type: '"left" | "center" | "right" | "start" | "end"',
        },
        {
          name: "fixed",
          description: { zh: "固定列到左侧或右侧", en: "Pin column to start/left or end/right" },
          type: '"left" | "right" | "start" | "end" | boolean',
        },
        {
          name: "ellipsis",
          description: {
            zh: "超出宽度自动省略，默认开启原生 title 提示",
            en: "Ellipsis overflow; shows native title by default",
          },
          type: "boolean | { showTitle?: boolean }",
          default: "false",
        },
        {
          name: "hidden",
          description: { zh: "是否隐藏该列", en: "Whether to hide this column" },
          type: "boolean",
          default: "false",
        },
        {
          name: "colSpan",
          description: { zh: "表头列合并数", en: "Header cell colSpan" },
          type: "number",
        },
        {
          name: "class",
          description: { zh: "列单元格自定义类名", en: "Custom class on header and body cells" },
          type: "string",
        },
        {
          name: "render",
          description: {
            zh: "自定义单元格渲染；返回 { children, props: { colSpan, rowSpan, class, style } } 可合并行列",
            en: "Cell renderer; return { children, props: { colSpan, rowSpan, class, style } } for cell merging",
          },
          type: "(value: unknown, record: T, index: number) => JSX.Element | RenderedCell",
        },
        {
          name: "sorter",
          description: {
            zh: "排序函数、true 默认比较，或带 multiple 优先级的配置对象",
            en: "Comparator function, true for default sort, or object with multiple priority",
          },
          type: "boolean | CompareFn<T> | { compare?: CompareFn<T>; multiple?: number }",
        },
        {
          name: "sortOrder",
          description: { zh: "受控排序状态", en: "Controlled sort order" },
          type: '"ascend" | "descend" | null',
        },
        {
          name: "defaultSortOrder",
          description: { zh: "默认排序状态", en: "Default sort order" },
          type: '"ascend" | "descend" | null',
        },
        {
          name: "sortDirections",
          description: {
            zh: "支持的排序方式，覆盖 Table.sortDirections",
            en: "Supported sort directions overriding Table.sortDirections",
          },
          type: 'Array<"ascend" | "descend" | null>',
        },
        {
          name: "showSorterTooltip",
          description: {
            zh: "是否显示排序 tooltip（设为 false 关闭）",
            en: "Show sorter tooltip (false disables it)",
          },
          type: "boolean | { title?: JSX.Element }",
          default: "true",
        },
        {
          name: "filters",
          description: { zh: "表头的筛选菜单项", en: "Filter menu config" },
          type: "ColumnFilterItem[]",
        },
        {
          name: "filteredValue",
          description: { zh: "受控筛选值", en: "Controlled filtered values" },
          type: "Array<TableKey | boolean> | null",
        },
        {
          name: "defaultFilteredValue",
          description: { zh: "默认筛选值", en: "Default filtered values" },
          type: "Array<TableKey | boolean> | null",
        },
        {
          name: "filterMultiple",
          description: { zh: "是否多选筛选", en: "Whether multiple filters can be selected" },
          type: "boolean",
          default: "true",
        },
        {
          name: "filterMode",
          description: { zh: "筛选菜单模式", en: "Filter menu mode" },
          type: '"menu" | "tree"',
          default: '"menu"',
        },
        {
          name: "filterSearch",
          description: { zh: "筛选菜单是否可搜索", en: "Whether filter menu is searchable" },
          type: "boolean",
          default: "false",
        },
        {
          name: "filterDropdown",
          description: { zh: "自定义筛选菜单渲染函数", en: "Custom filter dropdown renderer" },
          type: "(props: { selectedKeys; setSelectedKeys; confirm; clearFilters; close }) => JSX.Element",
        },
        {
          name: "onFilter",
          description: {
            zh: "本地模式下确定筛选的运行函数",
            en: "Predicate used for local filtering",
          },
          type: "(value: TableKey | boolean, record: T) => boolean",
        },
        {
          name: "onCell",
          description: {
            zh: "设置单元格 DOM 属性与事件",
            en: "Set attributes and event handlers on body cell",
          },
          type: "(record: T, index: number) => Record<string, unknown>",
        },
        {
          name: "onHeaderCell",
          description: {
            zh: "设置头部单元格属性与事件",
            en: "Set attributes and event handlers on header cell",
          },
          type: "(column: ColumnType<T>) => Record<string, unknown>",
        },
      ],
    },
    {
      id: "column-group-type",
      title: { zh: "ColumnGroupType", en: "ColumnGroupType" },
      description: {
        zh: '继承自 Omit<ColumnType<T>, "dataIndex">，用于配置多级分组表头。',
        en: 'Extends Omit<ColumnType<T>, "dataIndex"> to define grouped multi-level column headers.',
      },
      props: [
        {
          name: "children",
          description: {
            zh: "子列配置数组，支持继续嵌套 ColumnGroupType",
            en: "Nested child columns or column groups",
          },
          type: "ColumnsType<T>",
        },
      ],
    },
    {
      id: "table-row-selection",
      title: { zh: "TableRowSelection", en: "TableRowSelection" },
      description: {
        zh: "选择功能的配置项，传入 Table.rowSelection。",
        en: "Configuration object for Table.rowSelection.",
      },
      props: [
        {
          name: "type",
          description: { zh: "多选或单选", en: "Checkbox or radio selection" },
          type: '"checkbox" | "radio"',
          default: '"checkbox"',
        },
        {
          name: "selectedRowKeys",
          description: { zh: "指定选中项的 key 数组（受控）", en: "Controlled selected row keys" },
          type: "TableKey[]",
        },
        {
          name: "defaultSelectedRowKeys",
          description: { zh: "默认选中项的 key 数组", en: "Default selected row keys" },
          type: "TableKey[]",
          default: "[]",
        },
        {
          name: "preserveSelectedRowKeys",
          description: {
            zh: "类型已声明：保留已选 key",
            en: "Typed option for preserving selected row keys",
          },
          type: "boolean",
        },
        {
          name: "fixed",
          description: {
            zh: "类型已声明：当表存在左侧固定列时选择列会自动固定在左侧",
            en: "Typed option; selection column automatically pins left whenever left-fixed columns exist",
          },
          type: "FixedType",
        },
        {
          name: "columnWidth",
          description: { zh: "自定义列表选择框宽度", en: "Width of selection column" },
          type: "number | string",
          default: "48",
        },
        {
          name: "columnTitle",
          description: { zh: "自定义列表选择框标题", en: "Custom title for selection column" },
          type: "JSX.Element",
        },
        {
          name: "hideSelectAll",
          description: { zh: "隐藏全选勾选框", en: "Hide the select-all checkbox" },
          type: "boolean",
          default: "false",
        },
        {
          name: "checkStrictly",
          description: {
            zh: "类型已声明：树形选择严格模式",
            en: "Typed option for independent parent/child tree selection",
          },
          type: "boolean",
        },
        {
          name: "selections",
          description: {
            zh: "自定义下拉选择项；为 true 时包含全部内置项",
            en: "Custom selection menu items; true includes all built-in shortcuts",
          },
          type: "boolean | Array<SELECTION_ALL | SELECTION_INVERT | SELECTION_NONE | SelectionItem>",
        },
        {
          name: "getCheckboxProps",
          description: {
            zh: "选择框的默认属性配置（disabled / name）",
            en: "Default props (disabled / name) per row checkbox or radio",
          },
          type: "(record: T) => { disabled?: boolean; name?: string }",
        },
        {
          name: "renderCell",
          description: {
            zh: "自定义渲染选择列的勾选框单元格",
            en: "Customize rendering of the selection cell checkbox or radio",
          },
          type: "(checked: boolean, record: T, index: number, originNode: JSX.Element) => JSX.Element | RenderedCell",
        },
        {
          name: "onChange",
          description: {
            zh: "选中项发生变化时的回调",
            en: "Callback executed when selected rows change",
          },
          type: "(selectedRowKeys: TableKey[], selectedRows: T[]) => void",
        },
        {
          name: "onSelect",
          description: {
            zh: "用户手动选择/取消选择某行的回调",
            en: "Callback executed when a single row is toggled",
          },
          type: "(record: T, selected: boolean, selectedRows: T[], nativeEvent: Event) => void",
        },
        {
          name: "onSelectAll",
          description: {
            zh: "用户手动全选/取消全选当页的回调",
            en: "Callback executed when select-all is toggled",
          },
          type: "(selected: boolean, selectedRows: T[], changeRows: T[]) => void",
        },
      ],
    },
    {
      id: "expandable-config",
      title: { zh: "ExpandableConfig", en: "ExpandableConfig" },
      description: {
        zh: "展开行及树形数据配置项，传入 Table.expandable。",
        en: "Configuration object for Table.expandable.",
      },
      props: [
        {
          name: "expandedRowKeys",
          description: { zh: "展开的行 key 数组（受控）", en: "Controlled expanded row keys" },
          type: "TableKey[]",
        },
        {
          name: "defaultExpandedRowKeys",
          description: { zh: "初始展开的行 key 数组", en: "Initial expanded row keys" },
          type: "TableKey[]",
        },
        {
          name: "defaultExpandAllRows",
          description: {
            zh: "初始时是否展开所有行（包含树形子节点）",
            en: "Expand all rows initially (including nested tree nodes)",
          },
          type: "boolean",
          default: "false",
        },
        {
          name: "expandRowByClick",
          description: {
            zh: "点击整行时是否展开",
            en: "Expand row by clicking anywhere on the row",
          },
          type: "boolean",
          default: "false",
        },
        {
          name: "childrenColumnName",
          description: { zh: "指定树形结构子节点属性名", en: "Field name for tree data children" },
          type: "string",
          default: '"children"',
        },
        {
          name: "indentSize",
          description: {
            zh: "树形数据每层缩进宽度（px）",
            en: "Indent size in pixels for each tree level",
          },
          type: "number",
          default: "15",
        },
        {
          name: "columnWidth",
          description: { zh: "展开图标列的宽度", en: "Width of expand icon column" },
          type: "number | string",
          default: "48",
        },
        {
          name: "fixed",
          description: {
            zh: "类型已声明：当表存在左侧固定列时展开列自动固定在左侧",
            en: "Typed option; expand column automatically pins left whenever left-fixed columns exist",
          },
          type: "FixedType",
        },
        {
          name: "rowExpandable",
          description: { zh: "设置是否允许行展开", en: "Determine whether a row can be expanded" },
          type: "(record: T) => boolean",
        },
        {
          name: "expandedRowRender",
          description: { zh: "额外的展开行渲染函数", en: "Extra expandable row renderer" },
          type: "(record: T, index: number, indent: number, expanded: boolean) => JSX.Element",
        },
        {
          name: "expandIcon",
          description: { zh: "自定义展开图标渲染函数", en: "Customize expand icon" },
          type: "(props: { expanded: boolean; onExpand: (record: T, e: MouseEvent) => void; record: T; expandable: boolean }) => JSX.Element",
        },
        {
          name: "showExpandAll",
          description: {
            zh: "使用 expandedRowRender 时在展开列表头显示全部展开按钮",
            en: "Show expand-all toggle button in the expand column header when using expandedRowRender",
          },
          type: "boolean",
          default: "false",
        },
        {
          name: "onExpand",
          description: {
            zh: "点击展开图标时触发",
            en: "Callback executed when expand icon is clicked",
          },
          type: "(expanded: boolean, record: T) => void",
        },
        {
          name: "onExpandAll",
          description: {
            zh: "点击表头全部展开图标时触发",
            en: "Callback executed when the header expand-all toggle is clicked",
          },
          type: "(expanded: boolean) => void",
        },
        {
          name: "onExpandedRowsChange",
          description: {
            zh: "展开的行变化时触发",
            en: "Callback executed when expanded row keys change",
          },
          type: "(expandedKeys: TableKey[]) => void",
        },
      ],
    },
    {
      id: "table-pagination-config",
      title: { zh: "TablePaginationConfig", en: "TablePaginationConfig" },
      description: {
        zh: "继承自 PaginationProps，并额外支持 position 控制分页器位置。当 total 已显式设置且 dataSource.length <= pageSize 时视为服务端分页，不再对 dataSource 本地切片。",
        en: "Extends PaginationProps with position. When total is explicitly provided and dataSource.length <= pageSize, Table treats data as server-paginated and skips client-side slicing.",
      },
      props: [
        {
          name: "position",
          description: {
            zh: "指定分页显示位置，最多上下各一个",
            en: "Placement of pagination bar (top/bottom)",
          },
          type: 'Array<"topLeft" | "topCenter" | "topRight" | "bottomLeft" | "bottomCenter" | "bottomRight">',
          default: '["bottomRight"]',
        },
        {
          name: "current",
          description: {
            zh: "当前页码（受控）",
            en: "Current page number (controlled)",
          },
          type: "number",
        },
        {
          name: "defaultCurrent",
          description: {
            zh: "默认初始页码（非受控）",
            en: "Default initial page number (uncontrolled)",
          },
          type: "number",
          default: "1",
        },
        {
          name: "pageSize",
          description: {
            zh: "每页条数（受控）",
            en: "Items per page (controlled)",
          },
          type: "number",
        },
        {
          name: "defaultPageSize",
          description: {
            zh: "默认每页条数（非受控）",
            en: "Default items per page (uncontrolled)",
          },
          type: "number",
          default: "10",
        },
        {
          name: "total",
          description: {
            zh: "数据总数，默认取筛选排序后的 dataSource 长度",
            en: "Total record count; defaults to filtered/sorted dataSource length",
          },
          type: "number",
        },
        {
          name: "pageSizeOptions",
          description: { zh: "指定每页可以显示多少条", en: "Selectable page sizes" },
          type: "Array<string | number>",
        },
        {
          name: "showSizeChanger",
          description: { zh: "是否展示 pageSize 切换器", en: "Show pageSize selector" },
          type: "boolean",
        },
        {
          name: "showQuickJumper",
          description: { zh: "是否可以快速跳转至某页", en: "Show quick page jumper" },
          type: "boolean",
        },
        {
          name: "showTotal",
          description: { zh: "用于显示数据总量和当前数据顺序", en: "Render total items summary" },
          type: "(total: number, range: [number, number]) => JSX.Element",
        },
        {
          name: "size",
          description: { zh: "分页尺寸", en: "Size of pagination" },
          type: '"default" | "small"',
        },
        {
          name: "simple",
          description: { zh: "简洁模式", en: "Simple mode" },
          type: "boolean",
        },
        {
          name: "hideOnSinglePage",
          description: { zh: "只有一页时是否隐藏分页器", en: "Hide pagination when only one page" },
          type: "boolean",
        },
        {
          name: "onChange",
          description: { zh: "页码或每页条数变化回调", en: "Callback on page or pageSize change" },
          type: "(page: number, pageSize: number) => void",
        },
      ],
    },
    {
      id: "table-summary",
      title: { zh: "Table.Summary / Row / Cell", en: "Table.Summary / Row / Cell" },
      description: {
        zh: "在 Table.summary 渲染函数中组合使用 Summary（渲染 tfoot）、Summary.Row（tr）与 Summary.Cell（td）。",
        en: "Compose Summary (tfoot), Summary.Row (tr), and Summary.Cell (td) inside Table.summary.",
      },
      props: [
        {
          name: "Summary.fixed",
          description: {
            zh: "是否吸底固定总结栏（应用 sticky bottom: 0）",
            en: "Pin summary footer to bottom (sticky bottom: 0)",
          },
          type: 'boolean | "top" | "bottom"',
          default: "false",
        },
        {
          name: "Summary.Row.class",
          description: {
            zh: "总结行的自定义类名",
            en: "Custom class name on summary tr",
          },
          type: "string",
        },
        {
          name: "Summary.Row.style",
          description: {
            zh: "总结行的自定义行内样式",
            en: "Custom inline style on summary tr",
          },
          type: "JSX.CSSProperties | string",
        },
        {
          name: "Summary.Cell.index",
          description: { zh: "单元格列索引", en: "Column index of summary cell" },
          type: "number",
        },
        {
          name: "Summary.Cell.colSpan",
          description: {
            zh: "总结单元格合并列数",
            en: "colSpan of summary cell",
          },
          type: "number",
        },
        {
          name: "Summary.Cell.rowSpan",
          description: {
            zh: "总结单元格合并行数",
            en: "rowSpan of summary cell",
          },
          type: "number",
        },
        {
          name: "Summary.Cell.align",
          description: { zh: "文字对齐方式", en: "Text alignment" },
          type: '"left" | "center" | "right" | "start" | "end"',
        },
        {
          name: "Summary.Cell.class",
          description: {
            zh: "总结单元格的自定义类名",
            en: "Custom class name on summary td",
          },
          type: "string",
        },
        {
          name: "Summary.Cell.style",
          description: {
            zh: "总结单元格的自定义行内样式",
            en: "Custom inline style on summary td",
          },
          type: "JSX.CSSProperties | string",
        },
      ],
    },
    {
      id: "scroll",
      title: { zh: "Scroll", en: "Scroll" },
      description: {
        zh: "Table.scroll 配置对象。",
        en: "Configuration object for Table.scroll.",
      },
      props: [
        {
          name: "x",
          description: {
            zh: "设置横向滚动最小宽度；传入 true 时设置 table width: max-content",
            en: "Minimum horizontal scroll width; true applies width: max-content",
          },
          type: "number | string | true",
        },
        {
          name: "y",
          description: {
            zh: "设置纵向滚动区域 max-height，同时自动开启表头吸顶",
            en: "Maximum vertical scroll container height; also enables sticky table header",
          },
          type: "number | string",
        },
        {
          name: "scrollToFirstRowOnChange",
          description: {
            zh: "类型已声明：分页、排序、筛选变化后是否滚动到顶部（当前版本未绑定自动滚动）",
            en: "Typed option for scrolling back to top on change (not yet wired in current runtime)",
          },
          type: "boolean",
        },
      ],
    },
  ],
  semanticSlots: [
    { slot: "root", description: { zh: "表格外层包裹容器", en: "Outer table wrapper element" } },
    { slot: "title", description: { zh: "表格标题区域", en: "Table title container" } },
    {
      slot: "section",
      description: {
        zh: "表格滚动容器 (.s-table-container)",
        en: "Scrollable table container (.s-table-container)",
      },
    },
    {
      slot: "content",
      description: { zh: "原生 table 元素 (.s-table)", en: "Native table element (.s-table)" },
    },
    { slot: "header.table", description: { zh: "表头 table 元素", en: "Header table element" } },
    {
      slot: "header.wrapper",
      description: { zh: "表头 thead 元素", en: "Table thead wrapper element" },
    },
    {
      slot: "header.row",
      description: { zh: "表头 tr 行元素", en: "Table header row tr element" },
    },
    {
      slot: "header.cell",
      description: { zh: "表头 th 单元格元素", en: "Table header cell th element" },
    },
    {
      slot: "body.wrapper",
      description: { zh: "表体 tbody 元素", en: "Table tbody wrapper element" },
    },
    { slot: "body.row", description: { zh: "表体 tr 行元素", en: "Table body row tr element" } },
    {
      slot: "body.cell",
      description: { zh: "表体 td 单元格元素", en: "Table body cell td element" },
    },
    { slot: "footer", description: { zh: "表格尾部区域", en: "Table footer container" } },
    {
      slot: "pagination.root",
      description: { zh: "分页器包裹容器", en: "Pagination wrapper container" },
    },
    {
      slot: "pagination.item",
      description: { zh: "分页器单个页码项", en: "Individual pagination item" },
    },
  ],
  designTokens: [
    {
      name: "--s-table-header-bg",
      description: {
        zh: "表头与页脚/总结栏背景色",
        en: "Background color of header, footer, and summary rows",
      },
      type: "color",
      default: "#fafafa (dark: #1d1d1d)",
    },
    {
      name: "--s-table-row-hover-bg",
      description: { zh: "表格行悬停背景色", en: "Background color of hovered body row" },
      type: "color",
      default: "#fafafa (dark: #262626)",
    },
    {
      name: "--s-table-selected-row-bg",
      description: { zh: "表格行选中背景色", en: "Background color of selected body row" },
      type: "color",
      default: "#e6f4ff (dark: #111a2c)",
    },
    {
      name: "--s-table-selected-row-hover-bg",
      description: { zh: "选中行悬停背景色", en: "Background color of hovered selected row" },
      type: "color",
      default: "#bae0ff (dark: #112545)",
    },
    {
      name: "--s-table-border-color",
      description: { zh: "表格边框与分割线颜色", en: "Border and divider color for table cells" },
      type: "color",
      default: "#f0f0f0 (dark: #303030)",
    },
  ],
  faq: [
    {
      question: {
        zh: "虚拟滚动（virtual）未生效常见原因有哪些？",
        en: "Why is virtual scrolling not activating?",
      },
      answer: {
        zh: "Table 仅在同时满足以下条件时启用窗口切片虚拟滚动：(1) 传入 virtual={true}；(2) 指定 scroll={{ y }}；(3) 未设置 expandable.expandedRowRender；(4) 当前分页切片后的行数大于 40（建议大数据场景设置 pagination={false}）。同时请提供准确的 rowHeight 保证滚动条高度稳定。",
        en: "Window-sliced virtual scrolling activates only when all four conditions hold: (1) virtual is true, (2) scroll.y is provided, (3) expandable.expandedRowRender is not set, and (4) the current page has more than 40 flattened rows (typically with pagination={false}). Set an accurate rowHeight for stable scroll geometry.",
      },
    },
    {
      question: {
        zh: "为什么要为每行指定稳定的 rowKey？",
        en: "Why should every record provide a stable rowKey?",
      },
      answer: {
        zh: "Table 使用 rowKey 缓存行对象引用（rowObjectCache）并维护选中、展开与树形节点状态。若未提供唯一 key 字段，将回退使用数组下标，在排序、筛选或分页后会导致选中与展开状态错位。",
        en: "Table indexes its rowObjectCache, selection set, and expansion set by rowKey. Falling back to array index causes selection and expanded states to shift after sorting, filtering, or pagination.",
      },
    },
    {
      question: {
        zh: "单元格行列合并为什么优先使用 render 返回 RenderedCell？",
        en: "Why should colSpan/rowSpan merging return a RenderedCell from render?",
      },
      answer: {
        zh: "当前版本在 render 返回 { children, props: { colSpan, rowSpan } } 时，会自动将 colSpan/rowSpan 映射到 td 属性并在任一值为 0 时省略渲染对应单元格；而 onCell 返回值仅透传到 DOM td 上，不会跳过被合并的单元格。",
        en: "When render returns { children, props: { colSpan, rowSpan } }, Table maps colSpan/rowSpan to td attributes and omits the DOM cell whenever either value is 0. Values returned by onCell are spread onto the td element directly without skipping merged cells.",
      },
    },
    {
      question: {
        zh: "受控清空排序时为什么应传 null 而不是 undefined？",
        en: "Why pass null instead of undefined when clearing controlled sorting?",
      },
      answer: {
        zh: "useTableSorter 仅在列配置中检测到 sortOrder !== undefined 时进入受控模式。清空排序时传 null 可确保表格退出旧的内部排序状态。",
        en: "useTableSorter enters controlled mode only for columns where sortOrder !== undefined. Passing null clears the active sort cleanly instead of reverting to internal uncontrolled state.",
      },
    },
  ],
};

export default tableDoc;
