import { createMemo, createSignal } from "solid-js";
import {
  Button,
  Flex,
  Input,
  Space,
  Switch,
  Tag,
  Tree,
  message,
  type DataNode,
  type TreeKey,
} from "@sui";
import {
  ChevronDownIcon,
  ChevronRightIcon,
  FileIcon,
  FileTextIcon,
  FolderIcon,
  FolderOpenIcon,
  GlobeIcon,
  SearchIcon,
  SparklesIcon,
} from "_utils/icons";
import { t } from "../../state";
import type { ComponentDoc } from "../types";

const BASIC_TREE_DATA: DataNode[] = [
  {
    title: "parent 1",
    key: "0-0",
    children: [
      {
        title: "parent 1-0",
        key: "0-0-0",
        disabled: true,
        children: [
          { title: "leaf 1-0-0", key: "0-0-0-0", disableCheckbox: true },
          { title: "leaf 1-0-1", key: "0-0-0-1" },
        ],
      },
      {
        title: "parent 1-1",
        key: "0-0-1",
        children: [
          { title: "leaf 1-1-0", key: "0-0-1-0" },
          { title: "leaf 1-1-1", key: "0-0-1-1" },
        ],
      },
    ],
  },
];

const CONTROLLED_TREE_DATA: DataNode[] = [
  {
    title: "Engineering",
    key: "eng",
    children: [
      {
        title: "Frontend",
        key: "fe",
        children: [
          { title: "Core Components", key: "fe-core" },
          { title: "Design Tokens", key: "fe-tokens" },
        ],
      },
      {
        title: "Platform",
        key: "plat",
        children: [
          { title: "Build Pipeline", key: "plat-build" },
          { title: "Release Bot", key: "plat-release" },
        ],
      },
    ],
  },
  {
    title: "Design",
    key: "design",
    children: [
      { title: "Iconography", key: "design-icons" },
      { title: "Typography", key: "design-type" },
    ],
  },
];

const DRAG_INITIAL_DATA: DataNode[] = [
  {
    title: "Roadmap",
    key: "roadmap",
    children: [
      { title: "Q1 Foundations", key: "q1" },
      { title: "Q2 Accessibility", key: "q2" },
    ],
  },
  {
    title: "Backlog",
    key: "backlog",
    children: [
      { title: "Theme Studio", key: "theme-studio" },
      { title: "Virtual Table", key: "virtual-table" },
    ],
  },
  {
    title: "Archive",
    key: "archive",
    children: [{ title: "Legacy Specs", key: "legacy" }],
  },
];

function reparentTreeNode(nodes: DataNode[], dragKey: TreeKey, dropKey: TreeKey): DataNode[] {
  let dragged: DataNode | null = null;
  const removeNode = (list: DataNode[]): DataNode[] =>
    list.reduce<DataNode[]>((acc, item) => {
      if (item.key === dragKey) {
        dragged = item;
        return acc;
      }
      if (item.children) {
        acc.push({ ...item, children: removeNode(item.children) });
      } else {
        acc.push(item);
      }
      return acc;
    }, []);

  const stripped = removeNode(nodes);
  if (!dragged) return nodes;

  const insertNode = (list: DataNode[]): DataNode[] =>
    list.map((item) => {
      if (item.key === dropKey) {
        return {
          ...item,
          children: [...(item.children ?? []), dragged!],
        };
      }
      if (item.children) {
        return { ...item, children: insertNode(item.children) };
      }
      return item;
    });

  return insertNode(stripped);
}

function updateTreeChildren(nodes: DataNode[], key: TreeKey, children: DataNode[]): DataNode[] {
  return nodes.map((node) => {
    if (node.key === key) {
      return { ...node, children };
    }
    if (node.children) {
      return { ...node, children: updateTreeChildren(node.children, key, children) };
    }
    return node;
  });
}

function collectParentKeys(nodes: DataNode[]): TreeKey[] {
  const keys: TreeKey[] = [];
  const walk = (list: DataNode[]) => {
    for (const item of list) {
      if (item.children && item.children.length > 0) {
        keys.push(item.key);
        walk(item.children);
      }
    }
  };
  walk(nodes);
  return keys;
}

const SEARCH_TREE_DATA: DataNode[] = [
  {
    title: "components",
    key: "components",
    children: [
      {
        title: "display",
        key: "display",
        children: [
          { title: "Calendar", key: "calendar" },
          { title: "Image", key: "image" },
          { title: "Popover", key: "popover" },
          { title: "Skeleton", key: "skeleton" },
          { title: "Tooltip", key: "tooltip" },
          { title: "Tour", key: "tour" },
          { title: "Tree", key: "tree" },
        ],
      },
      {
        title: "feedback",
        key: "feedback",
        children: [
          { title: "Alert", key: "alert" },
          { title: "Drawer", key: "drawer" },
          { title: "Spin", key: "spin" },
        ],
      },
    ],
  },
];

const DIRECTORY_TREE_DATA: DataNode[] = [
  {
    title: "src",
    key: "src",
    children: [
      { title: "App.tsx", key: "app", isLeaf: true },
      { title: "main.tsx", key: "main", isLeaf: true },
      {
        title: "components",
        key: "dir-components",
        children: [
          { title: "Header.tsx", key: "header", isLeaf: true },
          { title: "Sidebar.tsx", key: "sidebar", isLeaf: true },
        ],
      },
    ],
  },
  {
    title: "docs",
    key: "docs",
    children: [
      { title: "guide.md", key: "guide", isLeaf: true },
      { title: "changelog.md", key: "changelog", isLeaf: true },
    ],
  },
];

const VIRTUAL_TREE_DATA: DataNode[] = Array.from({ length: 20 }, (_, i) => ({
  title: `Department ${i + 1}`,
  key: `dept-${i}`,
  children: Array.from({ length: 30 }, (_, j) => ({
    title: `Member ${i + 1}-${j + 1}`,
    key: `dept-${i}-member-${j}`,
    isLeaf: true,
  })),
}));

const renderHighlightedTitle = (rawTitle: string, query: string) => {
  const q = query.trim();
  if (!q) return rawTitle;
  const idx = rawTitle.toLowerCase().indexOf(q.toLowerCase());
  if (idx === -1) return rawTitle;
  const before = rawTitle.slice(0, idx);
  const match = rawTitle.slice(idx, idx + q.length);
  const after = rawTitle.slice(idx + q.length);
  return (
    <span>
      {before}
      <span
        style={{
          color: "var(--s-error)",
          background: "var(--s-error-bg)",
          "border-radius": "2px",
          padding: "0 2px",
        }}
      >
        {match}
      </span>
      {after}
    </span>
  );
};

export const treeDoc: ComponentDoc = {
  name: "Tree",
  slug: "tree",
  category: "display",
  subComponents: ["Tree.DirectoryTree"],
  title: { zh: "树形控件", en: "Tree" },
  description: {
    zh: "多层次的结构列表组件，支持级联勾选、受控状态、拖拽重排、异步加载、搜索高亮、连接线、自定义图标、目录树与虚拟滚动。",
    en: "A hierarchical list component supporting cascading checks, controlled state, drag-and-drop, async loadData, search highlighting, connecting lines, custom icons, DirectoryTree, and virtual scrolling.",
  },
  whenToUse: {
    zh: [
      "文件夹、组织架构、生物分类、国家地区等具有明确层级结构的数据。",
      "需要勾选节点（含半选态）、展开/收起子树或异步按需加载子节点时。",
      "节点总数超过百级时，开启 height 与 virtual 属性获得流畅虚拟滚动性能。",
    ],
    en: [
      "Presenting nested hierarchies such as file explorers, org charts, or taxonomy trees.",
      "Supporting cascading/strict selection, expand/collapse states, or lazy async child loading.",
      "Enabling virtual scrolling via height and virtual when displaying hundreds or thousands of nodes.",
    ],
  },
  howToUse: {
    description: {
      zh: "通过 treeData 传入结构化节点数组，按需开启 checkable、draggable、showLine、showIcon 或使用 Tree.DirectoryTree。",
      en: "Pass hierarchical nodes via treeData and enable checkable, draggable, showLine, showIcon, or use Tree.DirectoryTree.",
    },
    code: `import { Tree, type DataNode } from "sui";

const treeData: DataNode[] = [
  {
    title: "Parent",
    key: "0-0",
    children: [
      { title: "Child 1", key: "0-0-0" },
      { title: "Child 2", key: "0-0-1" },
    ],
  },
];

export function App() {
  return <Tree checkable defaultExpandAll treeData={treeData} />;
}`,
  },
  demos: [
    {
      id: "basic",
      title: { zh: "基本用法", en: "Basic" },
      description: {
        zh: "最简单的用法，展示可勾选、可选中、可展开、禁用节点及禁用复选框节点。",
        en: "Shows checkable, selectable, expandable, disabled, and disableCheckbox nodes.",
      },
      code: `import { Tree, message, type DataNode } from "sui";

const TREE_DATA: DataNode[] = [
  {
    title: "parent 1",
    key: "0-0",
    children: [
      {
        title: "parent 1-0",
        key: "0-0-0",
        disabled: true,
        children: [
          { title: "leaf 1-0-0", key: "0-0-0-0", disableCheckbox: true },
          { title: "leaf 1-0-1", key: "0-0-0-1" },
        ],
      },
      {
        title: "parent 1-1",
        key: "0-0-1",
        children: [
          { title: "leaf 1-1-0", key: "0-0-1-0" },
          { title: "leaf 1-1-1", key: "0-0-1-1" },
        ],
      },
    ],
  },
];

export function BasicTreeDemo() {
  return (
    <Tree
      checkable
      defaultExpandedKeys={["0-0", "0-0-0", "0-0-1"]}
      defaultSelectedKeys={["0-0-1-0"]}
      defaultCheckedKeys={["0-0-1-0"]}
      treeData={TREE_DATA}
      onSelect={(keys, info) => {
        message.info(\`Selected: \${String(info.node.title)} (total: \${keys.length})\`);
      }}
      onCheck={(checked) => {
        const list = Array.isArray(checked) ? checked : checked.checked;
        message.success(\`Checked keys: \${list.join(", ") || "none"}\`);
      }}
    />
  );
}`,
      render: () => (
        <Tree
          checkable
          defaultExpandedKeys={["0-0", "0-0-0", "0-0-1"]}
          defaultSelectedKeys={["0-0-1-0"]}
          defaultCheckedKeys={["0-0-1-0"]}
          treeData={BASIC_TREE_DATA}
          onSelect={(keys, info) =>
            message.info(
              t(
                `选中：${String(info.node.title)}（共 ${keys.length} 项）`,
                `Selected: ${String(info.node.title)} (total: ${keys.length})`
              )
            )
          }
          onCheck={(checked) => {
            const list = Array.isArray(checked) ? checked : checked.checked;
            message.success(
              `${t("已勾选：", "Checked: ")}${list.length > 0 ? list.join(", ") : t("无", "none")}`
            );
          }}
        />
      ),
    },
    {
      id: "controlled",
      title: { zh: "受控操作示例", en: "Controlled Tree" },
      description: {
        zh: "通过 expandedKeys、checkedKeys、selectedKeys 完全受控，支持切换 checkStrictly 解除父子联动。",
        en: "Manage expandedKeys, checkedKeys, and selectedKeys externally, with a toggle for checkStrictly mode.",
      },
      code: `import { createSignal } from "solid-js";
import { Button, Flex, Space, Switch, Tag, Tree, type DataNode, type TreeKey } from "sui";

const TREE_DATA: DataNode[] = [
  {
    title: "Engineering",
    key: "eng",
    children: [
      {
        title: "Frontend",
        key: "fe",
        children: [
          { title: "Core Components", key: "fe-core" },
          { title: "Design Tokens", key: "fe-tokens" },
        ],
      },
      {
        title: "Platform",
        key: "plat",
        children: [
          { title: "Build Pipeline", key: "plat-build" },
          { title: "Release Bot", key: "plat-release" },
        ],
      },
    ],
  },
  {
    title: "Design",
    key: "design",
    children: [
      { title: "Iconography", key: "design-icons" },
      { title: "Typography", key: "design-type" },
    ],
  },
];

export function ControlledTreeDemo() {
  const [expandedKeys, setExpandedKeys] = createSignal<TreeKey[]>(["eng", "fe"]);
  const [checkedKeys, setCheckedKeys] = createSignal<TreeKey[]>(["fe-core"]);
  const [selectedKeys, setSelectedKeys] = createSignal<TreeKey[]>(["fe"]);
  const [strict, setStrict] = createSignal(false);

  return (
    <Flex vertical gap="middle">
      <Flex gap="small" wrap align="center">
        <Button size="small" onClick={() => setExpandedKeys(["eng", "fe", "plat", "design"])}>
          Expand All
        </Button>
        <Button size="small" onClick={() => setExpandedKeys([])}>
          Collapse All
        </Button>
        <Space size="small" align="center">
          <Switch checked={strict()} onChange={setStrict} />
          <span>checkStrictly</span>
        </Space>
        <Tag color="blue">Checked: {checkedKeys().length}</Tag>
        <Tag color="cyan">Selected: {selectedKeys().join(", ") || "none"}</Tag>
      </Flex>
      <Tree
        checkable
        checkStrictly={strict()}
        expandedKeys={expandedKeys()}
        checkedKeys={checkedKeys()}
        selectedKeys={selectedKeys()}
        treeData={TREE_DATA}
        onExpand={(keys) => setExpandedKeys(keys)}
        onCheck={(keys) => setCheckedKeys(Array.isArray(keys) ? keys : keys.checked)}
        onSelect={(keys) => setSelectedKeys(keys)}
      />
    </Flex>
  );
}`,
      render: () => {
        const [expandedKeys, setExpandedKeys] = createSignal<TreeKey[]>(["eng", "fe"]);
        const [checkedKeys, setCheckedKeys] = createSignal<TreeKey[]>(["fe-core"]);
        const [selectedKeys, setSelectedKeys] = createSignal<TreeKey[]>(["fe"]);
        const [strict, setStrict] = createSignal(false);
        return (
          <Flex vertical gap="middle">
            <Flex gap="small" wrap align="center">
              <Button size="small" onClick={() => setExpandedKeys(["eng", "fe", "plat", "design"])}>
                {t("展开全部", "Expand All")}
              </Button>
              <Button size="small" onClick={() => setExpandedKeys([])}>
                {t("收起全部", "Collapse All")}
              </Button>
              <Space size="small" align="center">
                <Switch checked={strict()} onChange={setStrict} />
                <span>checkStrictly</span>
              </Space>
              <Tag color="blue">
                {t("已勾选", "Checked")}: {checkedKeys().length}
              </Tag>
              <Tag color="cyan">
                {t("已选中", "Selected")}: {selectedKeys().join(", ") || t("无", "none")}
              </Tag>
            </Flex>
            <Tree
              checkable
              checkStrictly={strict()}
              expandedKeys={expandedKeys()}
              checkedKeys={checkedKeys()}
              selectedKeys={selectedKeys()}
              treeData={CONTROLLED_TREE_DATA}
              onExpand={(keys) => setExpandedKeys(keys)}
              onCheck={(keys) => setCheckedKeys(Array.isArray(keys) ? keys : keys.checked)}
              onSelect={(keys) => setSelectedKeys(keys)}
            />
          </Flex>
        );
      },
    },
    {
      id: "draggable",
      title: { zh: "拖动示例", en: "Draggable" },
      description: {
        zh: "开启 draggable 并监听 onDrop，可将任意节点拖放到目标节点下作为其子节点（自动防止环路拖入）。",
        en: "Enable draggable and handle onDrop to reparent nodes safely (descendant drop cycles are automatically blocked).",
      },
      code: `import { createSignal } from "solid-js";
import { Button, Flex, Tree, message, type DataNode, type TreeKey } from "sui";

const INITIAL_DATA: DataNode[] = [
  {
    title: "Roadmap",
    key: "roadmap",
    children: [
      { title: "Q1 Foundations", key: "q1" },
      { title: "Q2 Accessibility", key: "q2" },
    ],
  },
  {
    title: "Backlog",
    key: "backlog",
    children: [
      { title: "Theme Studio", key: "theme-studio" },
      { title: "Virtual Table", key: "virtual-table" },
    ],
  },
  {
    title: "Archive",
    key: "archive",
    children: [{ title: "Legacy Specs", key: "legacy" }],
  },
];

function reparent(nodes: DataNode[], dragKey: TreeKey, dropKey: TreeKey): DataNode[] {
  let dragged: DataNode | null = null;
  const remove = (list: DataNode[]): DataNode[] =>
    list.reduce<DataNode[]>((acc, item) => {
      if (item.key === dragKey) {
        dragged = item;
        return acc;
      }
      acc.push(item.children ? { ...item, children: remove(item.children) } : item);
      return acc;
    }, []);
  const stripped = remove(nodes);
  if (!dragged) return nodes;
  const insert = (list: DataNode[]): DataNode[] =>
    list.map((item) => {
      if (item.key === dropKey) {
        return { ...item, children: [...(item.children ?? []), dragged!] };
      }
      return item.children ? { ...item, children: insert(item.children) } : item;
    });
  return insert(stripped);
}

export function DraggableTreeDemo() {
  const [data, setData] = createSignal<DataNode[]>(INITIAL_DATA);
  const [expanded, setExpanded] = createSignal<TreeKey[]>(["roadmap", "backlog", "archive"]);

  return (
    <Flex vertical gap="small" align="start">
      <Button size="small" onClick={() => setData(INITIAL_DATA)}>
        Reset Order
      </Button>
      <Tree
        draggable
        blockNode
        expandedKeys={expanded()}
        onExpand={setExpanded}
        treeData={data()}
        onDrop={({ dragNode, node }) => {
          setData((prev) => reparent(prev, dragNode.key, node.key));
          setExpanded((prev) => (prev.includes(node.key) ? prev : [...prev, node.key]));
          message.success(\`Moved "\${String(dragNode.title)}" into "\${String(node.title)}"\`);
        }}
      />
    </Flex>
  );
}`,
      render: () => {
        const [data, setData] = createSignal<DataNode[]>(DRAG_INITIAL_DATA);
        const [expanded, setExpanded] = createSignal<TreeKey[]>(["roadmap", "backlog", "archive"]);
        return (
          <Flex vertical gap="small" align="start">
            <Button size="small" onClick={() => setData(DRAG_INITIAL_DATA)}>
              {t("重置顺序", "Reset Order")}
            </Button>
            <Tree
              draggable
              blockNode
              expandedKeys={expanded()}
              onExpand={setExpanded}
              treeData={data()}
              onDrop={({ dragNode, node }) => {
                setData((prev) => reparentTreeNode(prev, dragNode.key, node.key));
                setExpanded((prev) => (prev.includes(node.key) ? prev : [...prev, node.key]));
                message.success(
                  t(
                    `已将「${String(dragNode.title)}」移动到「${String(node.title)}」下`,
                    `Moved "${String(dragNode.title)}" into "${String(node.title)}"`
                  )
                );
              }}
            />
          </Flex>
        );
      },
    },
    {
      id: "load-data",
      title: { zh: "异步数据加载", en: "Load Data Asynchronously" },
      description: {
        zh: "点击展开未加载子节点时调用 loadData，自动显示加载图标并在 Promise 完成后展开节点。",
        en: "Provide loadData to fetch children lazily with a built-in spinner before expanding the node.",
      },
      code: `import { createSignal } from "solid-js";
import { Tree, type DataNode, type TreeKey } from "sui";

const INITIAL_NODES: DataNode[] = [
  { title: "Expand to load (Region A)", key: "region-a" },
  { title: "Expand to load (Region B)", key: "region-b" },
  { title: "Leaf Node", key: "leaf-node", isLeaf: true },
];

function appendChildren(nodes: DataNode[], key: TreeKey, children: DataNode[]): DataNode[] {
  return nodes.map((node) => {
    if (node.key === key) return { ...node, children };
    if (node.children) return { ...node, children: appendChildren(node.children, key, children) };
    return node;
  });
}

export function AsyncTreeDemo() {
  const [treeData, setTreeData] = createSignal<DataNode[]>(INITIAL_NODES);

  const loadData = (node: DataNode) =>
    new Promise<void>((resolve) => {
      if (node.children && node.children.length > 0) {
        resolve();
        return;
      }
      setTimeout(() => {
        setTreeData((prev) =>
          appendChildren(prev, node.key, [
            { title: \`\${String(node.title)} — Child 1\`, key: \`\${node.key}-0\`, isLeaf: true },
            { title: \`\${String(node.title)} — Child 2\`, key: \`\${node.key}-1\`, isLeaf: true },
          ])
        );
        resolve();
      }, 900);
    });

  return <Tree loadData={loadData} treeData={treeData()} />;
}`,
      render: () => {
        const [treeData, setTreeData] = createSignal<DataNode[]>([
          { title: t("展开加载（华东区）", "Expand to load (Region A)"), key: "region-a" },
          { title: t("展开加载（华北区）", "Expand to load (Region B)"), key: "region-b" },
          { title: t("叶子节点", "Leaf Node"), key: "leaf-node", isLeaf: true },
        ]);
        const loadData = (node: DataNode) =>
          new Promise<void>((resolve) => {
            if (node.children && node.children.length > 0) {
              resolve();
              return;
            }
            window.setTimeout(() => {
              setTreeData((prev) =>
                updateTreeChildren(prev, node.key, [
                  { title: `${String(node.title)} — #1`, key: `${node.key}-0`, isLeaf: true },
                  { title: `${String(node.title)} — #2`, key: `${node.key}-1`, isLeaf: true },
                ])
              );
              resolve();
            }, 900);
          });
        return <Tree loadData={loadData} treeData={treeData()} />;
      },
    },
    {
      id: "searchable",
      title: { zh: "可搜索与高亮", en: "Searchable & Highlighted" },
      description: {
        zh: "配合 Input、filterTreeNode 与 titleRender 高亮匹配关键字，并在输入时自动展开父级节点。",
        en: "Combine Input, filterTreeNode, and titleRender to highlight matching substrings and auto-expand parent branches.",
      },
      code: `import { createSignal } from "solid-js";
import { Flex, Input, Tree, type DataNode, type TreeKey } from "sui";
import { SearchIcon } from "_utils/icons";

const SEARCH_DATA: DataNode[] = [
  {
    title: "components",
    key: "components",
    children: [
      {
        title: "display",
        key: "display",
        children: [
          { title: "Calendar", key: "calendar" },
          { title: "Image", key: "image" },
          { title: "Popover", key: "popover" },
          { title: "Skeleton", key: "skeleton" },
          { title: "Tooltip", key: "tooltip" },
          { title: "Tour", key: "tour" },
          { title: "Tree", key: "tree" },
        ],
      },
      {
        title: "feedback",
        key: "feedback",
        children: [
          { title: "Alert", key: "alert" },
          { title: "Drawer", key: "drawer" },
          { title: "Spin", key: "spin" },
        ],
      },
    ],
  },
];

export function SearchableTreeDemo() {
  const [keyword, setKeyword] = createSignal("");
  const [expandedKeys, setExpandedKeys] = createSignal<TreeKey[]>(["components", "display"]);

  const handleSearch = (value: string) => {
    setKeyword(value);
    if (value.trim()) {
      setExpandedKeys(["components", "display", "feedback"]);
    }
  };

  return (
    <Flex vertical gap="small">
      <Input
        allowClear
        prefix={<SearchIcon size={14} />}
        placeholder="Search component..."
        value={keyword()}
        onInput={(e) => handleSearch(e.currentTarget.value)}
        onChange={(e) => handleSearch(e.currentTarget.value)}
      />
      <Tree
        expandedKeys={expandedKeys()}
        onExpand={setExpandedKeys}
        treeData={SEARCH_DATA}
        filterTreeNode={(node) => {
          const q = keyword().trim().toLowerCase();
          return Boolean(q) && String(node.title).toLowerCase().includes(q);
        }}
        titleRender={(node) => {
          const raw = String(node.title ?? "");
          const q = keyword().trim();
          if (!q) return raw;
          const idx = raw.toLowerCase().indexOf(q.toLowerCase());
          if (idx === -1) return raw;
          return (
            <span>
              {raw.slice(0, idx)}
              <span style={{ color: "var(--s-error)", background: "var(--s-error-bg)" }}>
                {raw.slice(idx, idx + q.length)}
              </span>
              {raw.slice(idx + q.length)}
            </span>
          );
        }}
      />
    </Flex>
  );
}`,
      render: () => {
        const [keyword, setKeyword] = createSignal("");
        const [expandedKeys, setExpandedKeys] = createSignal<TreeKey[]>(["components", "display"]);
        const allParents = createMemo(() => collectParentKeys(SEARCH_TREE_DATA));
        const handleSearch = (value: string) => {
          setKeyword(value);
          if (value.trim()) setExpandedKeys(allParents());
        };
        return (
          <Flex vertical gap="small">
            <Input
              allowClear
              prefix={<SearchIcon size={14} />}
              placeholder={t(
                "输入关键字搜索节点（如 Tool、Alert）",
                "Search component (e.g. Tool, Alert)"
              )}
              value={keyword()}
              onInput={(e) => handleSearch(e.currentTarget.value)}
              onChange={(e) => handleSearch(e.currentTarget.value)}
            />
            <Tree
              expandedKeys={expandedKeys()}
              onExpand={setExpandedKeys}
              treeData={SEARCH_TREE_DATA}
              filterTreeNode={(node) => {
                const q = keyword().trim().toLowerCase();
                return Boolean(q) && String(node.title).toLowerCase().includes(q);
              }}
              titleRender={(node) => renderHighlightedTitle(String(node.title ?? ""), keyword())}
            />
          </Flex>
        );
      },
    },
    {
      id: "show-line",
      title: { zh: "连接线", en: "Tree with Line" },
      description: {
        zh: "通过 showLine 显示节点间层级连接线，并可配合 switcherIcon 自定义展开折叠图标。",
        en: "Enable showLine to display hierarchy connectors and customize the expand/collapse glyph via switcherIcon.",
      },
      code: `import { createSignal } from "solid-js";
import { Flex, Space, Switch, Tree, type DataNode } from "sui";
import { ChevronDownIcon, ChevronRightIcon } from "_utils/icons";

const LINE_DATA: DataNode[] = [
  {
    title: "parent 1",
    key: "0-0",
    children: [
      {
        title: "parent 1-0",
        key: "0-0-0",
        children: [
          { title: "leaf 0", key: "0-0-0-0" },
          { title: "leaf 1", key: "0-0-0-1" },
        ],
      },
      { title: "parent 1-1", key: "0-0-1", children: [{ title: "leaf 2", key: "0-0-1-0" }] },
    ],
  },
];

export function ShowLineTreeDemo() {
  const [showLine, setShowLine] = createSignal(true);
  const [customSwitcher, setCustomSwitcher] = createSignal(false);

  return (
    <Flex vertical gap="small">
      <Space size="middle" wrap>
        <Space size="small" align="center">
          <Switch checked={showLine()} onChange={setShowLine} />
          <span>showLine</span>
        </Space>
        <Space size="small" align="center">
          <Switch checked={customSwitcher()} onChange={setCustomSwitcher} />
          <span>Custom switcherIcon</span>
        </Space>
      </Space>
      <Tree
        showLine={showLine()}
        defaultExpandAll
        treeData={LINE_DATA}
        switcherIcon={
          customSwitcher()
            ? (info) => (info.expanded ? <ChevronDownIcon size={12} /> : <ChevronRightIcon size={12} />)
            : undefined
        }
      />
    </Flex>
  );
}`,
      render: () => {
        const [showLine, setShowLine] = createSignal(true);
        const [customSwitcher, setCustomSwitcher] = createSignal(false);
        return (
          <Flex vertical gap="small">
            <Space size="middle" wrap>
              <Space size="small" align="center">
                <Switch checked={showLine()} onChange={setShowLine} />
                <span>showLine</span>
              </Space>
              <Space size="small" align="center">
                <Switch checked={customSwitcher()} onChange={setCustomSwitcher} />
                <span>{t("自定义折叠图标", "Custom switcherIcon")}</span>
              </Space>
            </Space>
            <Tree
              showLine={showLine()}
              defaultExpandAll
              treeData={BASIC_TREE_DATA}
              switcherIcon={
                customSwitcher()
                  ? (info) =>
                      info.expanded ? <ChevronDownIcon size={12} /> : <ChevronRightIcon size={12} />
                  : undefined
              }
            />
          </Flex>
        );
      },
    },
    {
      id: "custom-icon",
      title: { zh: "自定义图标", en: "Customize Icon" },
      description: {
        zh: "开启 showIcon 后，可在节点对象或全局 icon 属性中传入静态图标或状态感知渲染函数。",
        en: "When showIcon is enabled, supply static icons or state-aware render functions per node or globally.",
      },
      code: `import { Tree, type DataNode } from "sui";
import { FileTextIcon, FolderIcon, FolderOpenIcon, GlobeIcon, SparklesIcon } from "_utils/icons";

const ICON_DATA: DataNode[] = [
  {
    title: "Workspace",
    key: "ws",
    icon: ({ expanded }) => (expanded ? <FolderOpenIcon size={14} /> : <FolderIcon size={14} />),
    children: [
      { title: "Website", key: "web", icon: <GlobeIcon size={14} /> },
      { title: "README.md", key: "readme", icon: <FileTextIcon size={14} /> },
      { title: "AI Assistant", key: "ai", icon: <SparklesIcon size={14} /> },
    ],
  },
];

export function CustomIconTreeDemo() {
  return <Tree showIcon defaultExpandAll treeData={ICON_DATA} />;
}`,
      render: () => {
        const iconData: DataNode[] = [
          {
            title: "Workspace",
            key: "ws",
            icon: ({ expanded }) =>
              expanded ? <FolderOpenIcon size={14} /> : <FolderIcon size={14} />,
            children: [
              { title: "Website", key: "web", icon: <GlobeIcon size={14} /> },
              { title: "README.md", key: "readme", icon: <FileTextIcon size={14} /> },
              { title: "AI Assistant", key: "ai", icon: <SparklesIcon size={14} /> },
            ],
          },
        ];
        return <Tree showIcon defaultExpandAll treeData={iconData} />;
      },
    },
    {
      id: "directory",
      title: { zh: "目录树与 blockNode", en: "Directory Tree & blockNode" },
      description: {
        zh: "Tree.DirectoryTree 内置 blockNode 与文件夹/文件图标；普通 Tree 也可通过 blockNode 让节点占据整行。",
        en: "Tree.DirectoryTree enables blockNode and folder/file icons by default. Regular Tree also accepts blockNode.",
      },
      code: `import { Flex, Tree, message, type DataNode } from "sui";
import { FileIcon } from "_utils/icons";

const FILES: DataNode[] = [
  {
    title: "src",
    key: "src",
    children: [
      { title: "App.tsx", key: "app", isLeaf: true },
      { title: "main.tsx", key: "main", isLeaf: true },
      {
        title: "components",
        key: "dir-components",
        children: [
          { title: "Header.tsx", key: "header", isLeaf: true },
          { title: "Sidebar.tsx", key: "sidebar", isLeaf: true },
        ],
      },
    ],
  },
  {
    title: "docs",
    key: "docs",
    children: [
      { title: "guide.md", key: "guide", isLeaf: true },
      { title: "changelog.md", key: "changelog", isLeaf: true },
    ],
  },
];

export function DirectoryTreeDemo() {
  return (
    <Flex vertical gap="large">
      <Tree.DirectoryTree
        multiple
        defaultExpandAll
        treeData={FILES}
        onSelect={(keys) => message.info(\`Selected: \${keys.join(", ") || "none"}\`)}
      />
      <Tree
        blockNode
        showIcon
        defaultExpandAll
        icon={<FileIcon size={14} />}
        treeData={FILES}
      />
    </Flex>
  );
}`,
      render: () => (
        <Flex vertical gap="large">
          <div>
            <div style={{ "margin-bottom": "8px", "font-weight": 500 }}>Tree.DirectoryTree</div>
            <Tree.DirectoryTree
              multiple
              defaultExpandAll
              treeData={DIRECTORY_TREE_DATA}
              onSelect={(keys) =>
                message.info(
                  `${t("选中文件：", "Selected: ")}${keys.join(", ") || t("无", "none")}`
                )
              }
            />
          </div>
          <div>
            <div style={{ "margin-bottom": "8px", "font-weight": 500 }}>Tree (blockNode)</div>
            <Tree
              blockNode
              showIcon
              defaultExpandAll
              icon={<FileIcon size={14} />}
              treeData={DIRECTORY_TREE_DATA}
            />
          </div>
        </Flex>
      ),
    },
    {
      id: "virtual",
      title: { zh: "虚拟滚动（600+ 节点）", en: "Virtual Scroll (600+ Nodes)" },
      description: {
        zh: "同时设置 height 与 virtual 且展开可见节点超过 60 条时，自动启用窗口化虚拟滚动（行高 28px）。",
        en: "When height and virtual are set and visible nodes exceed 60, Tree automatically enables windowed scrolling (28px row height).",
      },
      code: `import { Flex, Tag, Tree, type DataNode } from "sui";

const LARGE_TREE: DataNode[] = Array.from({ length: 20 }, (_, i) => ({
  title: \`Department \${i + 1}\`,
  key: \`dept-\${i}\`,
  children: Array.from({ length: 30 }, (_, j) => ({
    title: \`Member \${i + 1}-\${j + 1}\`,
    key: \`dept-\${i}-member-\${j}\`,
    isLeaf: true,
  })),
}));

export function VirtualTreeDemo() {
  return (
    <Flex vertical gap="small" align="start">
      <Tag color="green">620 total nodes (20 departments × 30 members)</Tag>
      <Tree
        checkable
        virtual
        height={240}
        defaultExpandAll
        treeData={LARGE_TREE}
      />
    </Flex>
  );
}`,
      render: () => (
        <Flex vertical gap="small" align="start">
          <Tag color="green">
            {t(
              "共 620 个节点（20 个部门 × 30 名成员）",
              "620 total nodes (20 departments × 30 members)"
            )}
          </Tag>
          <Tree checkable virtual height={240} defaultExpandAll treeData={VIRTUAL_TREE_DATA} />
        </Flex>
      ),
    },
  ],
  props: [
    {
      name: "treeData",
      description: { zh: "树形结构数据数组", en: "Array of tree node objects" },
      type: "T[] (DataNode[])",
    },
    {
      name: "fieldNames",
      description: {
        zh: "自定义节点 title / key / children 字段名映射",
        en: "Custom field mapping for title, key, and children",
      },
      type: "TreeFieldNames",
      default: '{ title: "title", key: "key", children: "children" }',
    },
    {
      name: "checkable",
      description: { zh: "节点前添加复选框", en: "Add a Checkbox before tree nodes" },
      type: "boolean",
      default: "false",
    },
    {
      name: "checkStrictly",
      description: { zh: "取消父子节点选中状态关联", en: "Decouple parent and child check states" },
      type: "boolean",
      default: "false",
    },
    {
      name: "checkedKeys",
      description: { zh: "选中复选框的树节点（受控）", en: "Controlled checked node keys" },
      type: "TreeKey[] | { checked: TreeKey[]; halfChecked: TreeKey[] }",
    },
    {
      name: "defaultCheckedKeys",
      description: { zh: "默认选中复选框的树节点", en: "Initially checked node keys" },
      type: "TreeKey[]",
      default: "[]",
    },
    {
      name: "expandedKeys",
      description: { zh: "展开指定的树节点（受控）", en: "Controlled expanded node keys" },
      type: "TreeKey[]",
    },
    {
      name: "defaultExpandedKeys",
      description: { zh: "默认展开指定的树节点", en: "Initially expanded node keys" },
      type: "TreeKey[]",
      default: "[]",
    },
    {
      name: "defaultExpandAll",
      description: { zh: "默认展开所有树节点", en: "Expand all nodes initially" },
      type: "boolean",
      default: "false",
    },
    {
      name: "selectedKeys",
      description: { zh: "设置选中的树节点（受控）", en: "Controlled selected node keys" },
      type: "TreeKey[]",
    },
    {
      name: "defaultSelectedKeys",
      description: { zh: "默认选中的树节点", en: "Initially selected node keys" },
      type: "TreeKey[]",
      default: "[]",
    },
    {
      name: "multiple",
      description: { zh: "支持点选多个节点", en: "Allow selecting multiple nodes" },
      type: "boolean",
      default: "false",
    },
    {
      name: "selectable",
      description: { zh: "是否可选中节点", en: "Whether nodes can be selected" },
      type: "boolean",
      default: "true",
    },
    {
      name: "blockNode",
      description: {
        zh: "是否节点占据一行",
        en: "Stretch node content wrapper across full row width",
      },
      type: "boolean",
      default: "false",
    },
    {
      name: "showLine",
      description: { zh: "是否展示节点连接线", en: "Show connecting guide lines" },
      type: "boolean",
      default: "false",
    },
    {
      name: "showIcon",
      description: { zh: "是否展示节点标题前图标", en: "Show icon before node title" },
      type: "boolean",
      default: "false",
    },
    {
      name: "icon",
      description: {
        zh: "全局自定义树节点图标（需配合 showIcon）",
        en: "Global custom node icon (requires showIcon)",
      },
      type: "JSX.Element | ((props: { expanded: boolean; selected: boolean; isLeaf: boolean }) => JSX.Element)",
    },
    {
      name: "switcherIcon",
      description: {
        zh: "自定义展开/折叠图标（若传函数请声明参数以接收 { expanded }）",
        en: "Custom expand/collapse icon (declare a param if passing a function)",
      },
      type: "JSX.Element | ((props: { expanded: boolean }) => JSX.Element)",
    },
    {
      name: "disabled",
      description: { zh: "将整棵树设为禁用", en: "Disable the entire tree" },
      type: "boolean",
      default: "false",
    },
    {
      name: "draggable",
      description: { zh: "设置节点可拖拽", en: "Allow dragging tree nodes" },
      type: "boolean",
      default: "false",
    },
    {
      name: "height",
      description: {
        zh: "设置列表容器最大高度（配合 virtual 开启虚拟滚动）",
        en: "Max container height in px (enables virtual scroll with virtual)",
      },
      type: "number",
    },
    {
      name: "virtual",
      description: {
        zh: "是否开启虚拟滚动（可见节点数 > 60 且设置 height 时激活）",
        en: "Enable virtual scrolling when height is set and visible nodes > 60",
      },
      type: "boolean",
      default: "false",
    },
    {
      name: "titleRender",
      description: { zh: "自定义节点标题渲染函数", en: "Custom node title renderer" },
      type: "(nodeData: T) => JSX.Element",
    },
    {
      name: "filterTreeNode",
      description: {
        zh: "按需标记筛选匹配节点（添加 .s-tree-treenode-filter 类名）",
        en: "Predicate adding .s-tree-treenode-filter to matched nodes",
      },
      type: "(node: T) => boolean",
    },
    {
      name: "loadData",
      description: {
        zh: "异步加载子节点数据回调",
        en: "Async callback for lazy-loading child nodes",
      },
      type: "(node: T) => Promise<void>",
    },
    {
      name: "onExpand",
      description: {
        zh: "展开/收起节点时触发",
        en: "Callback fired when a node expands or collapses",
      },
      type: "(expandedKeys: TreeKey[], info: { node: T; expanded: boolean }) => void",
    },
    {
      name: "onSelect",
      description: { zh: "点击树节点选中时触发", en: "Callback fired when a node is selected" },
      type: "(selectedKeys: TreeKey[], info: { node: T; selected: boolean }) => void",
    },
    {
      name: "onCheck",
      description: { zh: "点击复选框触发", en: "Callback fired when a checkbox state changes" },
      type: "(checked: TreeKey[] | { checked: TreeKey[]; halfChecked: TreeKey[] }, info: { node: T; checked: boolean; halfCheckedKeys: TreeKey[] }) => void",
    },
    {
      name: "onDrop",
      description: {
        zh: "拖拽节点释放到目标节点上触发",
        en: "Callback fired when a dragged node is dropped onto a target",
      },
      type: "(info: { node: T; dragNode: T; dropPosition: number }) => void",
    },
    {
      name: "prefixCls",
      description: { zh: "自定义类名前缀", en: "Custom class prefix" },
      type: "string",
      default: '"s-tree"',
    },
    {
      name: "classes",
      description: { zh: "语义化插槽类名映射", en: "Semantic class name map for slots" },
      type: "SemanticClassNames<TreeSlots>",
    },
    {
      name: "styles",
      description: { zh: "语义化插槽内联样式映射", en: "Semantic style map for slots" },
      type: "SemanticStyles<TreeSlots>",
    },
  ],
  extraTables: [
    {
      id: "tree-directory",
      title: { zh: "Tree.DirectoryTree", en: "Tree.DirectoryTree" },
      description: {
        zh: "继承全部 TreeProps，仅在默认值与根目录样式上有预设增强。",
        en: "Inherits all TreeProps with enhanced defaults and directory styling.",
      },
      props: [
        {
          name: "blockNode",
          description: {
            zh: "强制启用整行高亮选择（固定为 true）",
            en: "Always enabled (fixed to true)",
          },
          type: "boolean",
          default: "true",
        },
        {
          name: "showIcon",
          description: {
            zh: "默认显示文件夹/文件图标（显式传 false 可关闭）",
            en: "Defaults to true unless explicitly set to false",
          },
          type: "boolean",
          default: "true",
        },
        {
          name: "icon",
          description: {
            zh: "默认根据 isLeaf 与 expanded 切换 FileIcon / FolderOpenIcon / FolderIcon",
            en: "Defaults to FileIcon / FolderOpenIcon / FolderIcon",
          },
          type: "JSX.Element | ((props: { expanded: boolean; selected: boolean; isLeaf: boolean }) => JSX.Element)",
        },
        {
          name: "classes.root",
          description: {
            zh: "自动追加 .s-tree-directory 类名",
            en: "Automatically merges .s-tree-directory",
          },
          type: "string",
          default: '"s-tree-directory"',
        },
      ],
    },
    {
      id: "tree-data-node",
      title: { zh: "DataNode", en: "DataNode" },
      description: {
        zh: "treeData 中单个节点的数据结构（扩展自 TreeNodeBase）。",
        en: "Shape of each node item in treeData (extends TreeNodeBase).",
      },
      props: [
        {
          name: "key",
          description: { zh: "节点唯一标识", en: "Unique node identifier" },
          type: "TreeKey (string | number)",
        },
        {
          name: "title",
          description: { zh: "节点显示标题", en: "Node label content" },
          type: "JSX.Element",
        },
        {
          name: "icon",
          description: {
            zh: "自定义节点图标（showIcon 为 true 时渲染）",
            en: "Custom node icon (rendered when showIcon is true)",
          },
          type: "JSX.Element | ((props: { expanded: boolean; selected: boolean; isLeaf: boolean }) => JSX.Element)",
        },
        {
          name: "children",
          description: { zh: "子节点数组", en: "Child nodes array" },
          type: "DataNode[]",
        },
        {
          name: "isLeaf",
          description: {
            zh: "是否为叶子节点（异步加载时用于区分可展开节点）",
            en: "Marks a node as leaf (useful with async loadData)",
          },
          type: "boolean",
        },
        {
          name: "disabled",
          description: { zh: "禁用整行交互与复选框", en: "Disable node interaction and checkbox" },
          type: "boolean",
          default: "false",
        },
        {
          name: "disableCheckbox",
          description: { zh: "仅禁用复选框", en: "Disable checkbox only" },
          type: "boolean",
          default: "false",
        },
        {
          name: "checkable",
          description: {
            zh: "覆盖树级 checkable 控制单个节点是否显示复选框",
            en: "Override tree checkable for this node",
          },
          type: "boolean",
        },
        {
          name: "selectable",
          description: { zh: "控制节点是否可选中", en: "Whether this node can be selected" },
          type: "boolean",
          default: "true",
        },
      ],
    },
  ],
  semanticSlots: [
    {
      slot: "root",
      description: { zh: "树根容器 (.s-tree)", en: "Tree root container (.s-tree)" },
    },
    {
      slot: "item",
      description: {
        zh: "单个树节点行 (.s-tree-treenode)",
        en: "Tree node row (.s-tree-treenode)",
      },
    },
    {
      slot: "itemIcon",
      description: {
        zh: "节点自定义图标容器 (.s-tree-iconEle)",
        en: "Node icon wrapper (.s-tree-iconEle)",
      },
    },
    {
      slot: "itemTitle",
      description: {
        zh: "节点标题文本容器 (.s-tree-title)",
        en: "Node title wrapper (.s-tree-title)",
      },
    },
  ],
  designTokens: [
    {
      name: "--s-color-bg-container",
      description: { zh: "树组件背景色", en: "Tree container background" },
      type: "color",
      default: "#ffffff / #141414 (dark)",
    },
    {
      name: "--s-primary",
      description: {
        zh: "DirectoryTree 选中行、拖拽高亮框及加载图标色",
        en: "DirectoryTree active row, drop outline, and spinner color",
      },
      type: "color",
      default: "#1677ff / #1668dc (dark)",
    },
    {
      name: "--s-primary-bg",
      description: {
        zh: "普通树节点选中背景与拖拽悬停底色",
        en: "Selected node and drag-over background",
      },
      type: "color",
      default: "#e6f4ff / #111a2c (dark)",
    },
    {
      name: "--s-color-border",
      description: { zh: "showLine 连接线颜色", en: "Connecting line stroke color" },
      type: "color",
      default: "#d9d9d9 / #424242 (dark)",
    },
    {
      name: "--s-color-bg-text-hover",
      description: { zh: "节点与展开箭头悬停底色", en: "Hover background for nodes and switcher" },
      type: "color",
      default: "rgba(0, 0, 0, 0.06) / rgba(255, 255, 255, 0.12) (dark)",
    },
    {
      name: "--s-radius-sm",
      description: { zh: "节点行与内容区域圆角", en: "Node row and content wrapper border radius" },
      type: "px",
      default: "4px",
    },
  ],
  faq: [
    {
      question: {
        zh: "为何传入 filterTreeNode 后默认没有高亮文本样式？",
        en: "Why does filterTreeNode not highlight matched text automatically?",
      },
      answer: {
        zh: "当前版本 filterTreeNode 会在匹配节点上添加 .s-tree-treenode-filter 类名，但内置样式未预设高亮配色；建议结合 titleRender 高亮关键字，或自行定义 .s-tree-treenode-filter 样式。",
        en: "Currently filterTreeNode adds the .s-tree-treenode-filter class without built-in highlight CSS. Pair it with titleRender (or custom CSS targeting .s-tree-treenode-filter) for visible highlights.",
      },
    },
    {
      question: {
        zh: "为何虚拟滚动开启后没有生效？",
        en: "Why is virtual scrolling inactive even when virtual={true}?",
      },
      answer: {
        zh: "虚拟窗口化仅在同时传入 height、virtual 为 true 且当前展开的可见节点总数大于 60 时激活（每行固定 28px 高）。",
        en: "Virtual windowing activates only when height is set, virtual is true, and the number of currently visible flattened nodes exceeds 60 (fixed 28px row height).",
      },
    },
    {
      question: {
        zh: "自定义 switcherIcon 函数没有被调用怎么办？",
        en: "Why isn't my switcherIcon callback receiving { expanded }?",
      },
      answer: {
        zh: "源码内部通过 icon.length > 0 判断是否按渲染函数调用。请确保箭头函数声明了参数，例如 (info) => (info.expanded ? <ChevronDownIcon /> : <ChevronRightIcon />)。",
        en: "Tree checks icon.length > 0 before invoking switcherIcon as a function. Always declare the parameter, e.g. (info) => (info.expanded ? <ChevronDownIcon /> : <ChevronRightIcon />).",
      },
    },
  ],
};
