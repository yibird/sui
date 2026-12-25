import { createSignal } from "solid-js";
import { Flex, message, Space, TreeSelect, Typography, type DataNode, type TreeKey } from "@sui";
import { t } from "../../state";
import type { ComponentDoc } from "../types";

const basicTreeData: DataNode[] = [
  {
    key: "parent-1",
    value: "parent-1",
    title: "Parent 1",
    children: [
      {
        key: "parent-1-0",
        value: "parent-1-0",
        title: "Parent 1-0",
        children: [
          { key: "leaf-1", value: "leaf-1", title: "Leaf 1" },
          { key: "leaf-2", value: "leaf-2", title: "Leaf 2" },
        ],
      },
      {
        key: "parent-1-1",
        value: "parent-1-1",
        title: "Parent 1-1",
        children: [{ key: "leaf-3", value: "leaf-3", title: "Leaf 3" }],
      },
    ],
  },
  {
    key: "parent-2",
    value: "parent-2",
    title: "Parent 2",
    children: [
      { key: "leaf-4", value: "leaf-4", title: "Leaf 4" },
      { key: "leaf-5", value: "leaf-5", title: "Leaf 5", disabled: true },
    ],
  },
];

const orgTreeData: DataNode[] = [
  {
    key: "eng",
    value: "eng",
    title: "Engineering",
    children: [
      { key: "fe", value: "fe", title: "Frontend Team" },
      { key: "be", value: "be", title: "Backend Team" },
      { key: "infra", value: "infra", title: "Infrastructure" },
    ],
  },
  {
    key: "design",
    value: "design",
    title: "Design",
    children: [
      { key: "ux", value: "ux", title: "UX Research" },
      { key: "ui", value: "ui", title: "UI Systems" },
    ],
  },
];

export const treeSelectDoc: ComponentDoc = {
  name: "TreeSelect",
  slug: "tree-select",
  category: "data-entry",
  title: { zh: "树选择", en: "TreeSelect" },
  description: {
    zh: "树型选择控件，将树形层级结构嵌入下拉选择器中，适合部门、目录或标签分类的单选与多选。",
    en: "Tree selection control combining a collapsible tree view inside a dropdown selector for single or multi-value hierarchical picking.",
  },
  whenToUse: {
    zh: [
      "数据结构具有明显树型关系（如组织架构、文件系统、权限树），且需要以表单选择器形式呈现时。",
      "可选项数量较多或层级较深，需要同时支持展开/收起、关键词搜索过滤与复选框勾选。",
    ],
    en: [
      "When data is naturally tree-structured (org charts, directories, permission trees) and must fit inside a compact form field.",
      "When options are deep or numerous and benefit from expandable branches, keyword search, and cascading checkboxes.",
    ],
  },
  demos: [
    {
      id: "basic",
      title: { zh: "基本用法", en: "Basic" },
      description: {
        zh: "最简单的单选树选择用法，支持 allowClear 清除选中值。",
        en: "Simple single-selection tree dropdown with allowClear enabled.",
      },
      code: `import { createSignal } from "solid-js";
import { message, TreeSelect, type DataNode, type TreeKey } from "sui";

const treeData: DataNode[] = [
  {
    key: "parent-1",
    value: "parent-1",
    title: "Parent 1",
    children: [
      {
        key: "parent-1-0",
        value: "parent-1-0",
        title: "Parent 1-0",
        children: [
          { key: "leaf-1", value: "leaf-1", title: "Leaf 1" },
          { key: "leaf-2", value: "leaf-2", title: "Leaf 2" },
        ],
      },
      {
        key: "parent-1-1",
        value: "parent-1-1",
        title: "Parent 1-1",
        children: [{ key: "leaf-3", value: "leaf-3", title: "Leaf 3" }],
      },
    ],
  },
  {
    key: "parent-2",
    value: "parent-2",
    title: "Parent 2",
    children: [
      { key: "leaf-4", value: "leaf-4", title: "Leaf 4" },
      { key: "leaf-5", value: "leaf-5", title: "Leaf 5", disabled: true },
    ],
  },
];

export default function App() {
  const [value, setValue] = createSignal<TreeKey | undefined>();
  return (
    <TreeSelect
      value={value()}
      treeData={treeData}
      allowClear
      placeholder="Please select"
      style={{ width: "300px" }}
      onChange={(next) => {
        const picked = Array.isArray(next) ? next[0] : next;
        setValue(picked);
        message.info(picked !== undefined ? \`Selected: \${String(picked)}\` : "Cleared");
      }}
    />
  );
}`,
      render: () => {
        const [value, setValue] = createSignal<TreeKey | undefined>();
        return (
          <TreeSelect
            value={value()}
            treeData={basicTreeData}
            allowClear
            placeholder={t("请选择节点", "Please select")}
            style={{ width: "300px" }}
            onChange={(next) => {
              const picked = Array.isArray(next) ? next[0] : next;
              setValue(picked);
              message.info(
                picked !== undefined
                  ? t(`已选择：${String(picked)}`, `Selected: ${String(picked)}`)
                  : t("已清空", "Cleared")
              );
            }}
          />
        );
      },
    },
    {
      id: "multiple",
      title: { zh: "多选", en: "Multiple Selection" },
      description: {
        zh: "通过 multiple 开启多选模式，可同时选择多个树节点并通过标签移除。",
        en: "Enable multiple to select several nodes simultaneously and remove them via tags.",
      },
      code: `import { createSignal } from "solid-js";
import { TreeSelect, type DataNode } from "sui";

const treeData: DataNode[] = [
  {
    key: "eng",
    value: "eng",
    title: "Engineering",
    children: [
      { key: "fe", value: "fe", title: "Frontend Team" },
      { key: "be", value: "be", title: "Backend Team" },
      { key: "infra", value: "infra", title: "Infrastructure" },
    ],
  },
  {
    key: "design",
    value: "design",
    title: "Design",
    children: [
      { key: "ux", value: "ux", title: "UX Research" },
      { key: "ui", value: "ui", title: "UI Systems" },
    ],
  },
];

export default function App() {
  const [values, setValues] = createSignal<TreeKey[]>(["fe", "ui"]);
  return (
    <TreeSelect
      multiple
      allowClear
      treeDefaultExpandAll
      value={values()}
      treeData={treeData}
      placeholder="Select teams"
      style={{ width: "360px" }}
      onChange={(next) => setValues(Array.isArray(next) ? next : next !== undefined ? [next] : [])}
    />
  );
}`,
      render: () => {
        const [values, setValues] = createSignal<TreeKey[]>(["fe", "ui"]);
        return (
          <TreeSelect
            multiple
            allowClear
            treeDefaultExpandAll
            value={values()}
            treeData={orgTreeData}
            placeholder={t("选择多个部门", "Select teams")}
            style={{ width: "360px" }}
            onChange={(next) =>
              setValues(Array.isArray(next) ? next : next !== undefined ? [next] : [])
            }
          />
        );
      },
    },
    {
      id: "checkable",
      title: { zh: "可勾选", en: "Checkable" },
      description: {
        zh: "使用 treeCheckable 展示复选框并自动进行父子级联勾选，配合 showCheckedStrategy 控制回填策略。",
        en: "Use treeCheckable to display checkboxes with cascading selection and control tag output via showCheckedStrategy.",
      },
      code: `import { createSignal } from "solid-js";
import { Space, TreeSelect, Typography, type DataNode } from "sui";

const treeData: DataNode[] = [
  {
    key: "eng",
    value: "eng",
    title: "Engineering",
    children: [
      { key: "fe", value: "fe", title: "Frontend Team" },
      { key: "be", value: "be", title: "Backend Team" },
      { key: "infra", value: "infra", title: "Infrastructure" },
    ],
  },
  {
    key: "design",
    value: "design",
    title: "Design",
    children: [
      { key: "ux", value: "ux", title: "UX Research" },
      { key: "ui", value: "ui", title: "UI Systems" },
    ],
  },
];

export default function App() {
  const [checked, setChecked] = createSignal<TreeKey[]>(["fe"]);
  return (
    <Space direction="vertical" size="small">
      <TreeSelect
        treeCheckable
        treeDefaultExpandAll
        allowClear
        showCheckedStrategy={TreeSelect.SHOW_PARENT}
        value={checked()}
        treeData={treeData}
        placeholder="Check teams"
        style={{ width: "380px" }}
        onChange={(next) => setChecked(Array.isArray(next) ? next : next !== undefined ? [next] : [])}
      />
      <Typography.Text type="secondary">
        Checked keys: {checked().join(", ") || "None"}
      </Typography.Text>
    </Space>
  );
}`,
      render: () => {
        const [checked, setChecked] = createSignal<TreeKey[]>(["fe"]);
        return (
          <Space direction="vertical" size="small">
            <TreeSelect
              treeCheckable
              treeDefaultExpandAll
              allowClear
              showCheckedStrategy={TreeSelect.SHOW_PARENT}
              value={checked()}
              treeData={orgTreeData}
              placeholder={t("勾选部门或子团队", "Check teams")}
              style={{ width: "380px" }}
              onChange={(next) =>
                setChecked(Array.isArray(next) ? next : next !== undefined ? [next] : [])
              }
            />
            <Typography.Text type="secondary">
              {t("已勾选：", "Checked keys: ")}
              {checked().join(", ") || t("无", "None")}
            </Typography.Text>
          </Space>
        );
      },
    },
    {
      id: "search",
      title: { zh: "可搜索", en: "Searchable" },
      description: {
        zh: "开启 showSearch 后，输入关键词会实时筛选树节点并自动展开匹配分支。",
        en: "Enable showSearch to filter matching nodes and auto-expand their ancestor branches.",
      },
      code: `import { TreeSelect, type DataNode } from "sui";

const treeData: DataNode[] = [
  {
    key: "parent-1",
    value: "parent-1",
    title: "Parent 1",
    children: [
      {
        key: "parent-1-0",
        value: "parent-1-0",
        title: "Parent 1-0",
        children: [
          { key: "leaf-1", value: "leaf-1", title: "Leaf 1" },
          { key: "leaf-2", value: "leaf-2", title: "Leaf 2" },
        ],
      },
    ],
  },
  {
    key: "parent-2",
    value: "parent-2",
    title: "Parent 2",
    children: [{ key: "leaf-4", value: "leaf-4", title: "Leaf 4" }],
  },
];

export default function App() {
  return (
    <TreeSelect
      showSearch
      allowClear
      treeData={treeData}
      placeholder="Search node title"
      style={{ width: "300px" }}
    />
  );
}`,
      render: () => (
        <TreeSelect
          showSearch
          allowClear
          treeData={basicTreeData}
          placeholder={t("输入节点名称搜索", "Search node title")}
          style={{ width: "300px" }}
        />
      ),
    },
    {
      id: "async-load",
      title: { zh: "异步加载", en: "Async Load Data" },
      description: {
        zh: "通过 loadData 属性在节点展开时异步获取子节点数据。",
        en: "Use loadData to asynchronously populate child nodes when expanding a branch.",
      },
      code: `import { createSignal } from "solid-js";
import { TreeSelect, type DataNode } from "sui";

export default function App() {
  const [treeData, setTreeData] = createSignal<DataNode[]>([
    { key: "root-a", value: "root-a", title: "Expand to load A", isLeaf: false },
    { key: "root-b", value: "root-b", title: "Expand to load B", isLeaf: false },
  ]);

  const loadData = async (node: DataNode) => {
    await new Promise((resolve) => setTimeout(resolve, 600));
    const parentKey =
      typeof node.value === "string" || typeof node.value === "number"
        ? String(node.value)
        : String(node.key);
    setTreeData((prev) =>
      prev.map((item) =>
        item.key === parentKey
          ? {
              ...item,
              children: [
                { key: \`\${parentKey}-1\`, value: \`\${parentKey}-1\`, title: "Loaded Child 1", isLeaf: true },
                { key: \`\${parentKey}-2\`, value: \`\${parentKey}-2\`, title: "Loaded Child 2", isLeaf: true },
              ],
            }
          : item
      )
    );
  };

  return (
    <TreeSelect
      treeData={treeData()}
      loadData={loadData}
      placeholder="Expand node to fetch children"
      style={{ width: "320px" }}
    />
  );
}`,
      render: () => {
        const [treeData, setTreeData] = createSignal<DataNode[]>([
          { key: "root-a", value: "root-a", title: "Expand to load A", isLeaf: false },
          { key: "root-b", value: "root-b", title: "Expand to load B", isLeaf: false },
        ]);
        const loadData = async (node: DataNode) => {
          await new Promise((resolve) => setTimeout(resolve, 600));
          const parentKey =
            typeof node.value === "string" || typeof node.value === "number"
              ? String(node.value)
              : String(node.key);
          setTreeData((prev) =>
            prev.map((item) =>
              item.key === parentKey
                ? {
                    ...item,
                    children: [
                      {
                        key: `${parentKey}-1`,
                        value: `${parentKey}-1`,
                        title: "Loaded Child 1",
                        isLeaf: true,
                      },
                      {
                        key: `${parentKey}-2`,
                        value: `${parentKey}-2`,
                        title: "Loaded Child 2",
                        isLeaf: true,
                      },
                    ],
                  }
                : item
            )
          );
        };
        return (
          <TreeSelect
            treeData={treeData()}
            loadData={loadData}
            placeholder={t("展开节点异步加载", "Expand node to fetch children")}
            style={{ width: "320px" }}
          />
        );
      },
    },
    {
      id: "tree-line-expand",
      title: { zh: "连接线与默认全展开", en: "treeLine & treeDefaultExpandAll" },
      description: {
        zh: "配置 treeLine 显示层级连接线，配置 treeDefaultExpandAll 展开全部节点，也可配合 treeIcon 展示节点图标。",
        en: "Show branch connecting lines with treeLine, expand all nodes initially with treeDefaultExpandAll, and toggle icons via treeIcon.",
      },
      code: `import { Space, TreeSelect, type DataNode } from "sui";

const treeData: DataNode[] = [
  {
    key: "eng",
    value: "eng",
    title: "Engineering",
    children: [
      { key: "fe", value: "fe", title: "Frontend Team" },
      { key: "be", value: "be", title: "Backend Team" },
    ],
  },
  {
    key: "design",
    value: "design",
    title: "Design",
    children: [{ key: "ui", value: "ui", title: "UI Systems" }],
  },
];

export default function App() {
  return (
    <Space direction="vertical" size="middle">
      <TreeSelect
        treeLine
        treeDefaultExpandAll
        treeData={treeData}
        placeholder="With connecting lines"
        style={{ width: "300px" }}
      />
      <TreeSelect
        treeIcon
        treeDefaultExpandAll
        treeData={treeData}
        placeholder="With node icons"
        style={{ width: "300px" }}
      />
    </Space>
  );
}`,
      render: () => (
        <Space direction="vertical" size="middle">
          <TreeSelect
            treeLine
            treeDefaultExpandAll
            treeData={orgTreeData}
            placeholder={t("显示层级连接线", "With connecting lines")}
            style={{ width: "300px" }}
          />
          <TreeSelect
            treeIcon
            treeDefaultExpandAll
            treeData={orgTreeData}
            placeholder={t("显示节点图标", "With node icons")}
            style={{ width: "300px" }}
          />
        </Space>
      ),
    },
    {
      id: "sizes-variants-status",
      title: { zh: "尺寸、变体与状态", en: "Sizes / Variants / Status" },
      description: {
        zh: "支持 small / middle / large 三种尺寸，outlined / filled / borderless / underlined 四种变体，以及 error / warning 校验状态和禁用态。",
        en: "Supports small, middle, and large sizes; outlined, filled, borderless, and underlined variants; error/warning statuses; and disabled state.",
      },
      code: `import { Flex, Space, TreeSelect, type DataNode } from "sui";

const treeData: DataNode[] = [
  {
    key: "eng",
    value: "eng",
    title: "Engineering",
    children: [{ key: "fe", value: "fe", title: "Frontend Team" }],
  },
];

export default function App() {
  return (
    <Space direction="vertical" size="middle">
      <Flex gap="small" wrap align="center">
        <TreeSelect size="small" treeData={treeData} placeholder="Small" style={{ width: "160px" }} />
        <TreeSelect size="middle" treeData={treeData} placeholder="Middle" style={{ width: "160px" }} />
        <TreeSelect size="large" treeData={treeData} placeholder="Large" style={{ width: "160px" }} />
      </Flex>
      <Flex gap="small" wrap>
        <TreeSelect variant="outlined" treeData={treeData} placeholder="Outlined" style={{ width: "160px" }} />
        <TreeSelect variant="filled" treeData={treeData} placeholder="Filled" style={{ width: "160px" }} />
        <TreeSelect variant="borderless" treeData={treeData} placeholder="Borderless" style={{ width: "160px" }} />
        <TreeSelect variant="underlined" treeData={treeData} placeholder="Underlined" style={{ width: "160px" }} />
      </Flex>
      <Flex gap="small" wrap>
        <TreeSelect status="error" treeData={treeData} placeholder="Error" style={{ width: "160px" }} />
        <TreeSelect status="warning" treeData={treeData} placeholder="Warning" style={{ width: "160px" }} />
        <TreeSelect disabled treeData={treeData} placeholder="Disabled" style={{ width: "160px" }} />
      </Flex>
    </Space>
  );
}`,
      render: () => (
        <Space direction="vertical" size="middle">
          <Flex gap="small" wrap align="center">
            <TreeSelect
              size="small"
              treeData={orgTreeData}
              placeholder="Small"
              style={{ width: "160px" }}
            />
            <TreeSelect
              size="middle"
              treeData={orgTreeData}
              placeholder="Middle"
              style={{ width: "160px" }}
            />
            <TreeSelect
              size="large"
              treeData={orgTreeData}
              placeholder="Large"
              style={{ width: "160px" }}
            />
          </Flex>
          <Flex gap="small" wrap>
            <TreeSelect
              variant="outlined"
              treeData={orgTreeData}
              placeholder="Outlined"
              style={{ width: "160px" }}
            />
            <TreeSelect
              variant="filled"
              treeData={orgTreeData}
              placeholder="Filled"
              style={{ width: "160px" }}
            />
            <TreeSelect
              variant="borderless"
              treeData={orgTreeData}
              placeholder="Borderless"
              style={{ width: "160px" }}
            />
            <TreeSelect
              variant="underlined"
              treeData={orgTreeData}
              placeholder="Underlined"
              style={{ width: "160px" }}
            />
          </Flex>
          <Flex gap="small" wrap>
            <TreeSelect
              status="error"
              treeData={orgTreeData}
              placeholder="Error"
              style={{ width: "160px" }}
            />
            <TreeSelect
              status="warning"
              treeData={orgTreeData}
              placeholder="Warning"
              style={{ width: "160px" }}
            />
            <TreeSelect
              disabled
              treeData={orgTreeData}
              placeholder="Disabled"
              style={{ width: "160px" }}
            />
          </Flex>
        </Space>
      ),
    },
  ],
  props: [
    {
      name: "treeData",
      description: { zh: "树节点数据源", en: "Tree node data array" },
      type: "DataNode[]",
    },
    {
      name: "treeDataSimpleMode",
      description: {
        zh: "使用简单格式的扁平数据自动构建树结构",
        en: "Convert flat id/pId array data into a nested tree automatically",
      },
      type: "boolean | { id?: string; pId?: string; rootPId?: TreeKey | null }",
      default: "false",
    },
    {
      name: "fieldNames",
      description: {
        zh: "自定义节点 label/title、value/key、children 字段名",
        en: "Custom field mappings for value/key, label/title, and children",
      },
      type: "TreeFieldNames & { value?: string; label?: string }",
      default: '{ key: "value", title: "title", children: "children" }',
    },
    {
      name: "value",
      description: { zh: "指定当前选中的条目（受控）", en: "Controlled selected key(s)" },
      type: "TreeKey | TreeKey[]",
    },
    {
      name: "defaultValue",
      description: { zh: "默认选中的条目", en: "Initial selected key(s)" },
      type: "TreeKey | TreeKey[]",
    },
    {
      name: "multiple",
      description: { zh: "支持多选", en: "Allow selecting multiple nodes" },
      type: "boolean",
      default: "false",
    },
    {
      name: "treeCheckable",
      description: { zh: "显示复选框（自动开启多选）", en: "Show checkboxes next to tree nodes" },
      type: "boolean",
      default: "false",
    },
    {
      name: "treeCheckStrictly",
      description: {
        zh: "父子节点选中状态不再关联",
        en: "Disable cascading check between parent and child nodes",
      },
      type: "boolean",
      default: "false",
    },
    {
      name: "showCheckedStrategy",
      description: {
        zh: "定义勾选后回填到输入框的节点策略",
        en: "Strategy controlling which checked keys appear in value/tags",
      },
      type: '"SHOW_ALL" | "SHOW_PARENT" | "SHOW_CHILD"',
      default: '"SHOW_CHILD"',
    },
    {
      name: "treeDefaultExpandAll",
      description: { zh: "默认展开所有树节点", en: "Expand all tree nodes by default" },
      type: "boolean",
      default: "false",
    },
    {
      name: "treeDefaultExpandedKeys",
      description: { zh: "默认展开的树节点 key 列表", en: "Initially expanded node keys" },
      type: "TreeKey[]",
    },
    {
      name: "treeExpandedKeys",
      description: { zh: "受控展开的树节点 key 列表", en: "Controlled expanded node keys" },
      type: "TreeKey[]",
    },
    {
      name: "treeLine",
      description: { zh: "是否展示连接线", en: "Show connecting lines between nodes" },
      type: "boolean",
      default: "false",
    },
    {
      name: "treeIcon",
      description: {
        zh: "是否展示节点前的默认图标",
        en: "Show folder/file icons before node titles",
      },
      type: "boolean",
      default: "false",
    },
    {
      name: "showSearch",
      description: { zh: "是否支持搜索过滤节点", en: "Enable keyword filtering of tree nodes" },
      type: "boolean",
      default: "false",
    },
    {
      name: "placeholder",
      description: { zh: "选择框默认占位内容", en: "Placeholder text" },
      type: "JSX.Element",
    },
    {
      name: "allowClear",
      description: { zh: "显示清除按钮", en: "Show clear button" },
      type: "boolean",
      default: "false",
    },
    {
      name: "size",
      description: { zh: "选择框大小", en: "Control size" },
      type: '"small" | "middle" | "large"',
      default: '"middle"',
    },
    {
      name: "variant",
      description: { zh: "形态变体", en: "Visual variant" },
      type: '"outlined" | "borderless" | "filled" | "underlined"',
      default: '"outlined"',
    },
    {
      name: "status",
      description: { zh: "校验状态", en: "Validation status" },
      type: '"error" | "warning"',
    },
    {
      name: "disabled",
      description: { zh: "是否禁用", en: "Disable the control" },
      type: "boolean",
      default: "false",
    },
    {
      name: "maxTagCount",
      description: { zh: "最多显示的 tag 数量", en: "Maximum number of visible tags" },
      type: "number",
    },
    {
      name: "popupMatchSelectWidth",
      description: {
        zh: "下拉菜单和选择器同宽；传入数字可指定固定像素宽度",
        en: "Match dropdown width to trigger or set a fixed pixel width",
      },
      type: "boolean | number",
      default: "true",
    },
    {
      name: "placement",
      description: { zh: "浮层预设位置", en: "Dropdown placement" },
      type: "PopupPlacement",
      default: '"bottomLeft"',
    },
    {
      name: "open",
      description: { zh: "控制下拉浮层显隐", en: "Controlled dropdown open state" },
      type: "boolean",
    },
    {
      name: "defaultOpen",
      description: { zh: "默认是否展开浮层", en: "Initial dropdown open state" },
      type: "boolean",
      default: "false",
    },
    {
      name: "loadData",
      description: { zh: "异步加载子节点数据", en: "Async callback to load child nodes" },
      type: "(node: DataNode) => Promise<void>",
    },
    {
      name: "onChange",
      description: { zh: "选中值变化时的回调", en: "Callback when selected value changes" },
      type: "(value: TreeKey | TreeKey[] | undefined) => void",
    },
    {
      name: "onSelect",
      description: { zh: "点击树节点时的回调", en: "Callback when a node is selected" },
      type: "(value: TreeKey, node: DataNode) => void",
    },
    {
      name: "onSearch",
      description: { zh: "文本框值变化时的回调", en: "Callback when search text changes" },
      type: "(value: string) => void",
    },
    {
      name: "onTreeExpand",
      description: { zh: "展开/收起节点时的回调", en: "Callback when expanded keys change" },
      type: "(expandedKeys: TreeKey[]) => void",
    },
    {
      name: "onOpenChange",
      description: { zh: "浮层显隐变化时的回调", en: "Callback when dropdown opens or closes" },
      type: "(open: boolean) => void",
    },
    {
      name: "prefixCls",
      description: { zh: "自定义类名前缀", en: "Custom class name prefix" },
      type: "string",
    },
    {
      name: "id",
      description: { zh: "输入框 id 属性", en: "HTML id passed to the search input" },
      type: "string",
    },
    {
      name: "classes",
      description: { zh: "语义化插槽类名映射", en: "Semantic slot class name overrides" },
      type: "Partial<Record<TreeSelectSlots, string>>",
    },
    {
      name: "styles",
      description: { zh: "语义化插槽样式映射", en: "Semantic slot inline style overrides" },
      type: "Partial<Record<TreeSelectSlots, JSX.CSSProperties>>",
    },
  ],
  extraTables: [
    {
      id: "tree-select-data-node",
      title: { zh: "DataNode", en: "DataNode" },
      description: {
        zh: "treeData 中单个节点的对象结构。",
        en: "Node object structure inside treeData.",
      },
      props: [
        {
          name: "key",
          description: {
            zh: "节点唯一 key（TypeScript 必填）",
            en: "Unique node key (required in TypeScript)",
          },
          type: "string | number",
        },
        {
          name: "value",
          description: {
            zh: "作为默认 fieldNames 下的选择值键名使用",
            en: "Value identifier read by default fieldNames",
          },
          type: "string | number",
        },
        {
          name: "title",
          description: { zh: "节点显示标题", en: "Node display title" },
          type: "JSX.Element",
        },
        {
          name: "icon",
          description: {
            zh: "自定义节点图标，支持渲染函数",
            en: "Custom node icon or render function",
          },
          type: "JSX.Element | ((props: { expanded: boolean; selected: boolean; isLeaf: boolean }) => JSX.Element)",
        },
        {
          name: "disabled",
          description: { zh: "禁响应节点选择与勾选", en: "Disable node interaction" },
          type: "boolean",
          default: "false",
        },
        {
          name: "disableCheckbox",
          description: { zh: "仅禁用复选框", en: "Disable only the checkbox" },
          type: "boolean",
          default: "false",
        },
        {
          name: "isLeaf",
          description: {
            zh: "是否为叶子节点（loadData 模式下设为 false 以触发加载）",
            en: "Mark as leaf or non-leaf for lazy loading via loadData",
          },
          type: "boolean",
        },
        {
          name: "children",
          description: { zh: "子节点数组", en: "Nested child nodes" },
          type: "DataNode[]",
        },
      ],
    },
  ],
  semanticSlots: [
    {
      slot: "root",
      description: { zh: "选择器根元素容器", en: "Root selector wrapper element" },
    },
    {
      slot: "popup",
      description: { zh: "下拉树浮层容器", en: "Dropdown tree overlay container" },
    },
    {
      slot: "item",
      description: {
        zh: "预留语义化选项插槽",
        en: "Reserved semantic item slot on TreeSelectSlots",
      },
    },
  ],
  designTokens: [
    {
      name: "--s-color-bg-elevated",
      description: { zh: "下拉树浮层背景色", en: "Dropdown tree overlay background" },
      type: "color",
      default: "#ffffff / #1f1f1f",
    },
    {
      name: "--s-color-bg-elevated-border",
      description: { zh: "下拉树浮层边框色", en: "Dropdown overlay border color" },
      type: "color",
      default: "transparent / rgba(255,255,255,0.08)",
    },
    {
      name: "--s-radius-lg",
      description: { zh: "浮层圆角大小", en: "Dropdown border radius" },
      type: "size",
      default: "8px",
    },
    {
      name: "--s-shadow-secondary",
      description: { zh: "浮层阴影", en: "Dropdown shadow" },
      type: "shadow",
      default: "0 6px 16px rgba(0,0,0,0.08)...",
    },
    {
      name: "--s-control-height",
      description: { zh: "默认尺寸控件高度", en: "Default control height" },
      type: "size",
      default: "32px",
    },
    {
      name: "--s-primary",
      description: { zh: "聚焦态主色边框", en: "Primary focus border color" },
      type: "color",
      default: "#1677ff / #1668dc",
    },
  ],
  faq: [
    {
      question: {
        zh: "为什么 treeData 中同时写了 key 和 value？",
        en: "Why do treeData examples include both key and value?",
      },
      answer: {
        zh: 'TreeSelect 底层复用 Tree 的 DataNode 类型（key 为必填字段），同时默认 fieldNames 将取值字段映射为 "value"。同时提供两者，或通过 fieldNames={{ value: "key" }} 显式映射即可。',
        en: 'TreeSelect reuses Tree\'s DataNode type where key is required, while default fieldNames maps the selection key to "value". Provide both or set fieldNames={{ value: "key" }}.',
      },
    },
    {
      question: {
        zh: "搜索时勾选子节点会不会丢失隐藏的已勾选项？",
        en: "Does checking nodes while searching clear hidden checked items?",
      },
      answer: {
        zh: "不会。TreeSelect 内部始终基于完整树映射执行 conductCheck 级联计算，因此过滤状态下的勾选变更会正确保留未展示节点的选中状态。",
        en: "No. TreeSelect runs conductCheck against the full tree key map internally, preserving checked states for nodes hidden by the search filter.",
      },
    },
  ],
};
