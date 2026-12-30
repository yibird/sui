import { createSignal } from "solid-js";
import { Flex, Radio, Space, TreeSelect, type DataNode } from "@s-design/sui";
import { t } from "../../state";
import type { ComponentDoc } from "../types";

const baseTreeData: DataNode[] = [
  {
    key: "parent 1",
    value: "parent 1",
    title: "parent 1",
    children: [
      {
        key: "parent 1-0",
        value: "parent 1-0",
        title: "parent 1-0",
        children: [
          { key: "leaf1", value: "leaf1", title: "leaf1" },
          { key: "leaf2", value: "leaf2", title: "leaf2" },
          { key: "leaf3", value: "leaf3", title: "leaf3" },
        ],
      },
      {
        key: "parent 1-1",
        value: "parent 1-1",
        title: "parent 1-1",
        children: [{ key: "leaf11", value: "leaf11", title: "leaf11" }],
      },
    ],
  },
];

export const treeSelectDoc: ComponentDoc = {
  name: "TreeSelect",
  slug: "tree-select",
  category: "data-entry",
  importName: "TreeSelect",
  subComponents: ["TreeSelect.TreeNode"],
  title: { zh: "树选择", en: "TreeSelect" },
  description: {
    zh: "树型选择控件，支持单选、多选、可勾选（含策略）、简单模式、异步加载、连接线、最大选中数量、前后缀与语义化样式。",
    en: "A tree-based selector supporting single, multiple, checkable modes (with strategies), simple flat mode, async loading, tree lines, maxCount, prefix/suffix, and semantic styling.",
  },
  whenToUse: {
    zh: [
      "类似 Select 的选择控件，可选择的数据结构是一个树形结构时使用。",
      "例如公司层级、学科系统、分类目录等。",
    ],
    en: [
      "When selectable options form a hierarchy such as org charts, taxonomies, or folder trees.",
    ],
  },
  howToUse: {
    description: {
      zh: "通过 treeData 传入树形节点数据，配合 value / onChange 控制选中项。",
      en: "Pass treeData nodes and control selection with value / onChange.",
    },
    code: `import { TreeSelect } from "@s-design/sui";

export default function App() {
  return <TreeSelect treeData={treeData} placeholder="Please select" style={{ width: "260px" }} />;
}`,
  },
  demos: [
    {
      id: "basic",
      title: { zh: "基本", en: "Basic" },
      description: { zh: "最简单的用法。", en: "The most basic usage." },
      code: `import { TreeSelect } from "@s-design/sui";

export default function App() {
  return (
    <TreeSelect
      showSearch
      style={{ width: "100%" }}
      placeholder="Please select"
      allowClear
      treeDefaultExpandAll
      treeData={treeData}
    />
  );
}`,
      render: () => (
        <TreeSelect
          showSearch
          style={{ width: "100%" }}
          placeholder={t("请选择", "Please select")}
          allowClear
          treeDefaultExpandAll
          treeData={baseTreeData}
        />
      ),
    },
    {
      id: "multiple",
      title: { zh: "多选", en: "Multiple Selection" },
      description: { zh: "多选的树选择。", en: "Multiple selection usage." },
      code: `import { TreeSelect } from "@s-design/sui";

export default function App() {
  return (
    <TreeSelect
      multiple
      allowClear
      treeDefaultExpandAll
      style={{ width: "100%" }}
      placeholder="Please select"
      defaultValue={["leaf1", "leaf2"]}
      treeData={treeData}
    />
  );
}`,
      render: () => (
        <TreeSelect
          multiple
          allowClear
          treeDefaultExpandAll
          style={{ width: "100%" }}
          placeholder={t("请选择", "Please select")}
          defaultValue={["leaf1", "leaf2"]}
          treeData={baseTreeData}
        />
      ),
    },
    {
      id: "treeData",
      title: { zh: "从数据直接生成", en: "Generate from tree data" },
      description: {
        zh: "使用 treeDataSimpleMode 从扁平数组直接生成树。",
        en: "Build a tree from flat records using treeDataSimpleMode.",
      },
      code: `import { TreeSelect } from "@s-design/sui";

const simpleData = [
  { id: 1, pId: 0, value: "1", title: "Expand to load" },
  { id: 2, pId: 1, value: "2", title: "Child A" },
  { id: 3, pId: 1, value: "3", title: "Child B" },
];

export default function App() {
  return (
    <TreeSelect
      treeDataSimpleMode={{ id: "id", pId: "pId", rootPId: 0 }}
      treeDefaultExpandAll
      style={{ width: "100%" }}
      placeholder="Please select"
      treeData={simpleData as any}
    />
  );
}`,
      render: () => (
        <TreeSelect
          treeDataSimpleMode={{ id: "id", pId: "pId", rootPId: 0 }}
          treeDefaultExpandAll
          style={{ width: "100%" }}
          placeholder={t("请选择", "Please select")}
          treeData={
            [
              { id: 1, pId: 0, value: "1", title: "Parent" },
              { id: 2, pId: 1, value: "2", title: "Child A" },
              { id: 3, pId: 1, value: "3", title: "Child B" },
            ] as unknown as DataNode[]
          }
        />
      ),
    },
    {
      id: "checkable",
      title: { zh: "可勾选", en: "Checkable" },
      description: {
        zh: "使用勾选框实现多选功能，并可配置回填策略。",
        en: "Multiple selection with checkboxes and checked strategy.",
      },
      code: `import { TreeSelect } from "@s-design/sui";

export default function App() {
  return (
    <TreeSelect
      treeCheckable
      showCheckedStrategy={TreeSelect.SHOW_PARENT}
      treeDefaultExpandAll
      defaultValue={["parent 1-1"]}
      placeholder="Please select"
      style={{ width: "100%" }}
      treeData={treeData}
    />
  );
}`,
      render: () => (
        <TreeSelect
          treeCheckable
          showCheckedStrategy={TreeSelect.SHOW_PARENT}
          treeDefaultExpandAll
          defaultValue={["parent 1-1"]}
          placeholder={t("请选择", "Please select")}
          style={{ width: "100%" }}
          treeData={baseTreeData}
        />
      ),
    },
    {
      id: "async",
      title: { zh: "异步加载", en: "Asynchronous loading" },
      description: { zh: "异步加载树节点。", en: "Load tree nodes asynchronously via loadData." },
      code: `import { createSignal } from "solid-js";
import { TreeSelect, type DataNode } from "@s-design/sui";

export default function App() {
  const [data, setData] = createSignal<DataNode[]>([
    { key: "1", value: "1", title: "Expand to load" },
    { key: "2", value: "2", title: "Leaf Node", isLeaf: true },
  ]);
  const onLoadData = (node: DataNode) =>
    new Promise<void>((resolve) => {
      setTimeout(() => {
        setData((prev) =>
          prev.map((n) =>
            n.key === node.key
              ? { ...n, children: [{ key: \`\${n.key}-1\`, value: \`\${n.key}-1\`, title: "Loaded Child", isLeaf: true }] }
              : n
          )
        );
        resolve();
      }, 400);
    });
  return <TreeSelect style={{ width: "100%" }} placeholder="Please select" treeData={data()} loadData={onLoadData} />;
}`,
      render: () => {
        const [data, setData] = createSignal<DataNode[]>([
          { key: "1", value: "1", title: "Expand to load" },
          { key: "2", value: "2", title: "Leaf Node", isLeaf: true },
        ]);
        const onLoadData = (node: DataNode) =>
          new Promise<void>((resolve) => {
            window.setTimeout(() => {
              setData((prev) =>
                prev.map((n) =>
                  n.key === node.key
                    ? {
                        ...n,
                        children: [
                          {
                            key: `${n.key}-1`,
                            value: `${n.key}-1`,
                            title: `Loaded Child (${n.key}-1)`,
                            isLeaf: true,
                          },
                        ],
                      }
                    : n
                )
              );
              resolve();
            }, 400);
          });
        return (
          <TreeSelect
            style={{ width: "100%" }}
            placeholder={t("展开节点异步加载", "Expand to load asynchronously")}
            treeData={data()}
            loadData={onLoadData}
          />
        );
      },
    },
    {
      id: "treeLine",
      title: { zh: "线性样式", en: "Show Tree Line" },
      description: {
        zh: "通过 treeLine 配置连接线样式。",
        en: "Show connecting lines between tree nodes.",
      },
      code: `import { TreeSelect } from "@s-design/sui";

export default function App() {
  return <TreeSelect treeLine treeDefaultExpandAll style={{ width: "100%" }} treeData={treeData} />;
}`,
      render: () => (
        <TreeSelect
          treeLine
          treeDefaultExpandAll
          style={{ width: "100%" }}
          placeholder={t("线性样式", "Tree line")}
          treeData={baseTreeData}
        />
      ),
    },
    {
      id: "placement",
      title: { zh: "弹出位置", en: "Placement" },
      description: {
        zh: "通过 placement 手动指定弹出位置。",
        en: "Manually specify popup placement.",
      },
      code: `import { createSignal } from "solid-js";
import { Flex, Radio, TreeSelect } from "@s-design/sui";

export default function App() {
  const [placement, setPlacement] = createSignal<"topLeft" | "topRight" | "bottomLeft" | "bottomRight">("topLeft");
  return (
    <Flex vertical gap="small">
      <Radio.Group value={placement()} onChange={(e) => setPlacement(e.target.value as any)}>
        <Radio.Button value="topLeft">topLeft</Radio.Button>
        <Radio.Button value="topRight">topRight</Radio.Button>
        <Radio.Button value="bottomLeft">bottomLeft</Radio.Button>
        <Radio.Button value="bottomRight">bottomRight</Radio.Button>
      </Radio.Group>
      <TreeSelect placement={placement()} treeData={treeData} style={{ width: "220px" }} />
    </Flex>
  );
}`,
      render: () => {
        const [placement, setPlacement] = createSignal<
          "topLeft" | "topRight" | "bottomLeft" | "bottomRight"
        >("topLeft");
        return (
          <Flex vertical gap="small">
            <Radio.Group
              value={placement()}
              onChange={(e) =>
                setPlacement(
                  e.target.value as "topLeft" | "topRight" | "bottomLeft" | "bottomRight"
                )
              }
            >
              <Radio.Button value="topLeft">topLeft</Radio.Button>
              <Radio.Button value="topRight">topRight</Radio.Button>
              <Radio.Button value="bottomLeft">bottomLeft</Radio.Button>
              <Radio.Button value="bottomRight">bottomRight</Radio.Button>
            </Radio.Group>
            <TreeSelect
              placement={placement()}
              treeData={baseTreeData}
              treeDefaultExpandAll
              style={{ width: "220px" }}
            />
          </Flex>
        );
      },
    },
    {
      id: "variant",
      title: { zh: "形态变体", en: "Variants" },
      description: {
        zh: "四种形态变体：outlined、filled、borderless、underlined。",
        en: "Outlined, filled, borderless, and underlined variants.",
      },
      code: `import { Space, TreeSelect } from "@s-design/sui";

export default function App() {
  return (
    <Space wrap>
      <TreeSelect variant="outlined" placeholder="Outlined" treeData={treeData} style={{ width: "160px" }} />
      <TreeSelect variant="filled" placeholder="Filled" treeData={treeData} style={{ width: "160px" }} />
      <TreeSelect variant="borderless" placeholder="Borderless" treeData={treeData} style={{ width: "160px" }} />
      <TreeSelect variant="underlined" placeholder="Underlined" treeData={treeData} style={{ width: "160px" }} />
    </Space>
  );
}`,
      render: () => (
        <Space wrap>
          <TreeSelect
            variant="outlined"
            placeholder="Outlined"
            treeData={baseTreeData}
            style={{ width: "160px" }}
          />
          <TreeSelect
            variant="filled"
            placeholder="Filled"
            treeData={baseTreeData}
            style={{ width: "160px" }}
          />
          <TreeSelect
            variant="borderless"
            placeholder="Borderless"
            treeData={baseTreeData}
            style={{ width: "160px" }}
          />
          <TreeSelect
            variant="underlined"
            placeholder="Underlined"
            treeData={baseTreeData}
            style={{ width: "160px" }}
          />
        </Space>
      ),
    },
    {
      id: "status",
      title: { zh: "状态", en: "Status" },
      description: { zh: "校验状态：error / warning。", en: "Validation status: error / warning." },
      code: `import { Flex, TreeSelect } from "@s-design/sui";

export default function App() {
  return (
    <Flex vertical gap="small">
      <TreeSelect status="error" placeholder="Error" treeData={treeData} />
      <TreeSelect status="warning" multiple placeholder="Warning multiple" treeData={treeData} />
    </Flex>
  );
}`,
      render: () => (
        <Flex vertical gap="small">
          <TreeSelect status="error" placeholder="Error" treeData={baseTreeData} />
          <TreeSelect
            status="warning"
            multiple
            placeholder="Warning multiple"
            treeData={baseTreeData}
          />
        </Flex>
      ),
    },
    {
      id: "maxCount",
      title: { zh: "最大选中数量", en: "Max Count" },
      description: {
        zh: "通过 maxCount 限制最多可选节点数。",
        en: "Limit selectable items using maxCount.",
      },
      code: `import { TreeSelect } from "@s-design/sui";

export default function App() {
  return (
    <TreeSelect
      treeCheckable
      maxCount={2}
      treeDefaultExpandAll
      defaultValue={["leaf1"]}
      placeholder="Max 2 items"
      style={{ width: "100%" }}
      treeData={treeData}
    />
  );
}`,
      render: () => (
        <TreeSelect
          treeCheckable
          maxCount={2}
          treeDefaultExpandAll
          defaultValue={["leaf1"]}
          placeholder={t("最多选择 2 项", "Max 2 items")}
          style={{ width: "100%" }}
          treeData={baseTreeData}
        />
      ),
    },
    {
      id: "maxCountNoEffect",
      title: { zh: "最大选中数量不生效", en: "Max Count (No Effect)" },
      description: {
        zh: "当 showCheckedStrategy 为 SHOW_PARENT 或 SHOW_ALL（非 treeCheckStrictly）时 maxCount 不生效。",
        en: "maxCount has no effect when showCheckedStrategy is SHOW_PARENT or SHOW_ALL without treeCheckStrictly.",
      },
      code: `import { TreeSelect } from "@s-design/sui";

export default function App() {
  return (
    <TreeSelect
      treeCheckable
      showCheckedStrategy={TreeSelect.SHOW_PARENT}
      maxCount={2}
      treeDefaultExpandAll
      placeholder="maxCount ignored with SHOW_PARENT"
      style={{ width: "100%" }}
      treeData={treeData}
    />
  );
}`,
      render: () => (
        <TreeSelect
          treeCheckable
          showCheckedStrategy={TreeSelect.SHOW_PARENT}
          maxCount={2}
          treeDefaultExpandAll
          placeholder={t("SHOW_PARENT 下 maxCount 不生效", "maxCount ignored with SHOW_PARENT")}
          style={{ width: "100%" }}
          treeData={baseTreeData}
        />
      ),
    },
    {
      id: "suffix",
      title: { zh: "前后缀", en: "Prefix and Suffix" },
      description: { zh: "自定义 prefix 与 suffix。", en: "Customize prefix and suffix." },
      code: `import { Space, TreeSelect } from "@s-design/sui";

export default function App() {
  return (
    <Space wrap>
      <TreeSelect prefix="Node" treeData={treeData} placeholder="Prefix" style={{ width: "200px" }} />
      <TreeSelect suffix="▾" treeData={treeData} placeholder="Suffix" style={{ width: "200px" }} />
    </Space>
  );
}`,
      render: () => (
        <Space wrap>
          <TreeSelect
            prefix="Node"
            treeData={baseTreeData}
            placeholder="Prefix"
            style={{ width: "200px" }}
          />
          <TreeSelect
            suffix="▾"
            treeData={baseTreeData}
            placeholder="Suffix"
            style={{ width: "200px" }}
          />
        </Space>
      ),
    },
    {
      id: "style-class",
      title: { zh: "自定义语义结构的样式和类", en: "Custom semantic dom styling" },
      description: {
        zh: "通过 classes 和 styles 自定义语义化结构。",
        en: "Customize semantic DOM slots using objects or functions.",
      },
      code: `import { Flex, TreeSelect } from "@s-design/sui";

export default function App() {
  return (
    <Flex vertical gap="small">
      <TreeSelect
        treeData={treeData}
        treeDefaultExpandAll
        styles={{
          root: { "border-color": "#1677ff" },
          popup: { root: { border: "1px solid #91caff" } },
        }}
      />
      <TreeSelect
        multiple
        treeData={treeData}
        treeDefaultExpandAll
        styles={({ props }) =>
          props.multiple ? { root: { "border-style": "dashed" } } : {}
        }
      />
    </Flex>
  );
}`,
      render: () => (
        <Flex vertical gap="small">
          <TreeSelect
            treeData={baseTreeData}
            treeDefaultExpandAll
            styles={{
              root: { "border-color": "#1677ff" },
              popup: { root: { border: "1px solid #91caff" } },
            }}
          />
          <TreeSelect
            multiple
            treeData={baseTreeData}
            treeDefaultExpandAll
            styles={({ props }) => (props.multiple ? { root: { "border-style": "dashed" } } : {})}
          />
        </Flex>
      ),
    },
  ],
  props: [
    {
      name: "allowClear",
      description: { zh: "是否显示清除按钮或配置", en: "Show clear button or config" },
      type: "boolean | TreeSelectAllowClearConfig",
      default: "false",
    },
    {
      name: "autoClearSearchValue",
      description: { zh: "多选选中后清空搜索框", en: "Clear search on select" },
      type: "boolean",
      default: "true",
    },
    {
      name: "classes",
      description: { zh: "语义化类名（支持对象/函数）", en: "Semantic class names" },
      type: "Resolvable<TreeSelectSemanticClasses>",
      default: "-",
    },
    {
      name: "disabled",
      description: { zh: "是否禁用", en: "Disabled" },
      type: "boolean",
      default: "false",
    },
    {
      name: "fieldNames",
      description: { zh: "自定义字段名", en: "Custom field mappings" },
      type: "TreeFieldNames",
      default: "-",
    },
    {
      name: "filterTreeNode",
      description: { zh: "自定义节点过滤", en: "Custom node filter" },
      type: "boolean | ((input, node) => boolean)",
      default: "-",
    },
    {
      name: "listHeight",
      description: { zh: "弹窗滚动高度", en: "Popup max height" },
      type: "number",
      default: "256",
    },
    {
      name: "loadData",
      description: { zh: "异步加载节点数据", en: "Async node loader" },
      type: "(node) => Promise<void>",
      default: "-",
    },
    {
      name: "maxCount",
      description: { zh: "最多可选数量", en: "Max selectable items" },
      type: "number",
      default: "-",
    },
    {
      name: "maxTagCount",
      description: { zh: "最多显示 tag 数", en: "Max visible tags" },
      type: 'number | "responsive"',
      default: "-",
    },
    {
      name: "multiple",
      description: { zh: "多选", en: "Multiple selection" },
      type: "boolean",
      default: "false",
    },
    {
      name: "placement",
      description: { zh: "弹出位置", en: "Popup placement" },
      type: "PopupPlacement",
      default: '"bottomLeft"',
    },
    {
      name: "popupRender",
      description: { zh: "自定义弹出内容", en: "Custom popup wrapper" },
      type: "(menu) => JSX.Element",
      default: "-",
    },
    {
      name: "prefix",
      description: { zh: "前缀", en: "Prefix slot" },
      type: "JSX.Element",
      default: "-",
    },
    {
      name: "showCheckedStrategy",
      description: { zh: "回填策略", en: "Checked strategy" },
      type: '"SHOW_ALL" | "SHOW_PARENT" | "SHOW_CHILD"',
      default: '"SHOW_CHILD"',
    },
    {
      name: "showSearch",
      description: { zh: "是否可搜索或配置", en: "Enable search or configure" },
      type: "boolean | TreeSelectSearchConfig",
      default: "false",
    },
    {
      name: "size",
      description: { zh: "尺寸", en: "Size" },
      type: '"small" | "medium" | "large"',
      default: '"medium"',
    },
    {
      name: "status",
      description: { zh: "校验状态", en: "Validation status" },
      type: '"error" | "warning"',
      default: "-",
    },
    {
      name: "styles",
      description: { zh: "语义化样式（支持对象/函数）", en: "Semantic styles" },
      type: "Resolvable<TreeSelectSemanticStyles>",
      default: "-",
    },
    {
      name: "suffix",
      description: { zh: "后缀", en: "Suffix slot or function" },
      type: "JSX.Element | ((info) => JSX.Element)",
      default: "-",
    },
    {
      name: "treeCheckable",
      description: { zh: "显示复选框", en: "Show checkboxes" },
      type: "boolean",
      default: "false",
    },
    {
      name: "treeCheckStrictly",
      description: { zh: "父子不关联勾选", en: "Strict checkable mode" },
      type: "boolean",
      default: "false",
    },
    {
      name: "treeData",
      description: { zh: "树节点数据", en: "Tree data nodes" },
      type: "TreeSelectNode[]",
      default: "[]",
    },
    {
      name: "treeDataSimpleMode",
      description: { zh: "扁平简单模式", en: "Simple flat data mode" },
      type: "boolean | { id?, pId?, rootPId? }",
      default: "false",
    },
    {
      name: "treeLine",
      description: { zh: "显示连接线", en: "Show connecting lines" },
      type: "boolean | { showLeafIcon?: boolean }",
      default: "false",
    },
    {
      name: "variant",
      description: { zh: "形态变体", en: "Variant" },
      type: '"outlined" | "filled" | "borderless" | "underlined"',
      default: '"outlined"',
    },
  ],
  extraTables: [
    {
      title: { zh: "TreeSelectNode 节点属性", en: "TreeSelectNode" },
      props: [
        {
          name: "checkable",
          description: {
            zh: "当树为 checkable 时设置独立节点是否展示 Checkbox",
            en: "Show Checkbox when TreeSelect is checkable",
          },
          type: "boolean",
          default: "-",
        },
        {
          name: "disableCheckbox",
          description: { zh: "禁掉 checkbox", en: "Disable checkbox for this node" },
          type: "boolean",
          default: "false",
        },
        {
          name: "disabled",
          description: { zh: "是否禁用", en: "Disable node" },
          type: "boolean",
          default: "false",
        },
        {
          name: "isLeaf",
          description: { zh: "是否是叶子节点", en: "Whether node is a leaf node" },
          type: "boolean",
          default: "-",
        },
        {
          name: "key",
          description: {
            zh: "节点唯一标识（可省略，默认取 value）",
            en: "Unique key (optional, falls back to value)",
          },
          type: "string | number",
          default: "-",
        },
        {
          name: "selectable",
          description: { zh: "是否可选", en: "Whether node can be selected" },
          type: "boolean",
          default: "true",
        },
        {
          name: "title",
          description: { zh: "树节点显示内容", en: "Displayed node title" },
          type: "JSX.Element",
          default: "-",
        },
        {
          name: "value",
          description: {
            zh: "节点值（默认根据此属性进行筛选）",
            en: "Node value used for filtering and selection",
          },
          type: "string | number",
          default: "-",
        },
      ],
    },
  ],
  semanticSlots: [
    { slot: "root", description: { zh: "根容器", en: "Root container" } },
    { slot: "prefix", description: { zh: "前缀", en: "Prefix" } },
    { slot: "suffix", description: { zh: "后缀", en: "Suffix" } },
    { slot: "content", description: { zh: "选择器内容区", en: "Selector content" } },
    { slot: "input", description: { zh: "搜索框", en: "Search input" } },
    { slot: "placeholder", description: { zh: "占位符", en: "Placeholder" } },
    { slot: "item", description: { zh: "树节点项", en: "Tree node item" } },
    { slot: "itemContent", description: { zh: "多选标签内容", en: "Selected tag content" } },
    {
      slot: "itemRemove",
      description: { zh: "多选标签删除按钮", en: "Selected tag remove button" },
    },
    { slot: "popup.root", description: { zh: "弹窗根容器", en: "Popup root" } },
    { slot: "popup.item", description: { zh: "弹窗树节点", en: "Popup tree node" } },
    {
      slot: "popup.itemSwitcher",
      description: { zh: "弹窗树节点展开图标", en: "Popup tree node switcher" },
    },
    { slot: "popup.itemTitle", description: { zh: "弹窗树节点标题", en: "Popup tree node title" } },
  ],
  designTokens: [
    {
      name: "--s-color-bg-elevated",
      description: { zh: "弹窗背景色", en: "Popup background" },
      type: "color",
      default: "#ffffff",
    },
    {
      name: "--s-primary",
      description: { zh: "聚焦边框色", en: "Focus border color" },
      type: "color",
      default: "#1677ff",
    },
  ],
  faq: [
    {
      question: { zh: "为什么 maxCount 有时不生效？", en: "Why is maxCount sometimes ignored?" },
      answer: {
        zh: "在开启 treeCheckable 且未启用 treeCheckStrictly 时，若 showCheckedStrategy 为 SHOW_PARENT 或 SHOW_ALL，与 Ant Design 保持一致 maxCount 不生效。",
        en: "Matching Ant Design, maxCount is ignored when treeCheckable is true (without treeCheckStrictly) and showCheckedStrategy is SHOW_PARENT or SHOW_ALL.",
      },
    },
  ],
};
