import { createSignal } from "solid-js";
import {
  Button,
  Divider,
  Flex,
  Input,
  Radio,
  Select,
  Space,
  Spin,
  Tag,
  Typography,
  type LabeledValue,
  type SelectOptionType,
} from "@s-design/sui";
import { PlusIcon, SearchIcon } from "@icons";
import { t } from "../../state";
import type { ComponentDoc } from "../types";

const centerLabelOptions: SelectOptionType[] = [
  { value: "long", label: "long, long, long piece of text" },
  { value: "short", label: "short" },
  { value: "normal", label: "normal" },
];

const baseOptions: SelectOptionType[] = [
  { value: "jack", label: "Jack" },
  { value: "lucy", label: "Lucy" },
  { value: "yiminghe", label: "Yiminghe" },
  { value: "disabled", label: "Disabled", disabled: true },
];

const alphabetOptions: SelectOptionType[] = Array.from({ length: 20 }, (_, i) => {
  const code = (i + 10).toString(36) + i;
  return { label: code, value: code };
});

const cityData: Record<string, string[]> = {
  Zhejiang: ["Hangzhou", "Ningbo", "Wenzhou"],
  Jiangsu: ["Nanjing", "Suzhou", "Zhenjiang"],
};

const bigDataOptions: SelectOptionType[] = Array.from({ length: 1000 }, (_, i) => ({
  label: `Option ${i + 1}`,
  value: `opt-${i + 1}`,
}));

export const selectDoc: ComponentDoc = {
  name: "Select",
  slug: "select",
  category: "data-entry",
  importName: "Select",
  subComponents: ["Select.Option", "Select.OptGroup"],
  title: { zh: "选择器", en: "Select" },
  description: {
    zh: "下拉选择器，支持单选、多选、标签输入、多字段搜索、排序、分组、自动分词、前后缀、自定义弹出菜单、语义化样式与大数据虚拟滚动。",
    en: "A dropdown selector supporting single, multiple, and tags modes, multi-field search, sorting, groups, tokenization, prefix/suffix, custom popups, semantic styling, and virtual scrolling.",
  },
  whenToUse: {
    zh: [
      "弹出一个下拉菜单给用户选择操作，用于代替原生的选择器。",
      "当选项少时（少于 5 项），建议使用 Radio。",
      "需要同时输入与选择时，请使用 AutoComplete。",
    ],
    en: [
      "Use as a rich replacement for the native select element when choosing from a dropdown menu.",
      "Prefer Radio when there are fewer than 5 options.",
      "Use AutoComplete when users need freeform input with suggestions.",
    ],
  },
  howToUse: {
    description: {
      zh: "通过 options 数组配置选项，配合 value / onChange 控制选中值。",
      en: "Pass options as an array and control the selected value with value / onChange.",
    },
    code: `import { Select } from "@s-design/sui";

export default function App() {
  return (
    <Select
      defaultValue="lucy"
      style={{ width: "160px" }}
      options={[
        { value: "jack", label: "Jack" },
        { value: "lucy", label: "Lucy" },
      ]}
    />
  );
}`,
  },
  demos: [
    {
      id: "basic",
      title: { zh: "基本使用", en: "Basic usage" },
      description: {
        zh: "基本使用，包含禁用、加载与清除状态。",
        en: "Basic usage with disabled, loading, and allowClear.",
      },
      code: `import { Select, Space } from "@s-design/sui";

export default function App() {
  return (
    <Space wrap>
      <Select defaultValue="lucy" style={{ width: "120px" }} options={options} />
      <Select defaultValue="lucy" style={{ width: "120px" }} disabled options={options} />
      <Select defaultValue="lucy" style={{ width: "120px" }} loading options={options} />
      <Select defaultValue="lucy" style={{ width: "120px" }} allowClear options={options} />
    </Space>
  );
}`,
      render: () => (
        <Space wrap>
          <Select defaultValue="lucy" style={{ width: "120px" }} options={baseOptions} />
          <Select defaultValue="lucy" style={{ width: "120px" }} disabled options={baseOptions} />
          <Select defaultValue="lucy" style={{ width: "120px" }} loading options={baseOptions} />
          <Select defaultValue="lucy" style={{ width: "120px" }} allowClear options={baseOptions} />
        </Space>
      ),
    },
    {
      id: "search",
      title: { zh: "带搜索框", en: "Select with search field" },
      description: { zh: "展开后可对选项进行搜索。", en: "Search the options while expanded." },
      code: `import { Select } from "@s-design/sui";

export default function App() {
  return (
    <Select
      showSearch
      placeholder="Select a person"
      optionFilterProp="label"
      style={{ width: "200px" }}
      options={options}
    />
  );
}`,
      render: () => (
        <Select
          showSearch
          placeholder={t("选择人员", "Select a person")}
          optionFilterProp="label"
          style={{ width: "200px" }}
          options={baseOptions.filter((o) => !o.disabled)}
        />
      ),
    },
    {
      id: "multiple-fields-search",
      title: { zh: "多字段搜索", en: "Multiple fields search" },
      description: {
        zh: "optionFilterProp 支持数组，按 OR 逻辑匹配多个字段。",
        en: "Pass an array to optionFilterProp to match multiple fields using OR logic.",
      },
      code: `import { Select } from "@s-design/sui";

const opts = [
  { value: "alice", label: "Alice", code: "ENG-01" },
  { value: "bob", label: "Bob", code: "DES-02" },
];

export default function App() {
  return (
    <Select
      showSearch
      optionFilterProp={["label", "code"]}
      placeholder="Search by name or code"
      style={{ width: "240px" }}
      options={opts}
    />
  );
}`,
      render: () => (
        <Select
          showSearch
          optionFilterProp={["label", "code"]}
          placeholder={t("按姓名或编号搜索（如 ENG）", "Search by name or code (e.g. ENG)")}
          style={{ width: "240px" }}
          options={[
            { value: "alice", label: "Alice", code: "ENG-01" },
            { value: "bob", label: "Bob", code: "DES-02" },
            { value: "carol", label: "Carol", code: "PM-03" },
          ]}
        />
      ),
    },
    {
      id: "search-filter-option",
      title: { zh: "自定义搜索", en: "Custom search" },
      description: {
        zh: "使用 filterOption 自定义筛选逻辑。",
        en: "Customize search filtering via filterOption.",
      },
      code: `import { Select } from "@s-design/sui";

export default function App() {
  return (
    <Select
      showSearch
      placeholder="Filter option"
      style={{ width: "240px" }}
      filterOption={(input, option) =>
        String(option.label ?? "").toLowerCase().includes(input.toLowerCase()) ||
        String(option.desc ?? "").toLowerCase().includes(input.toLowerCase())
      }
      options={[
        { value: "cn", label: "China", desc: "Asia" },
        { value: "fr", label: "France", desc: "Europe" },
      ]}
    />
  );
}`,
      render: () => (
        <Select
          showSearch
          placeholder={t("输入国家或大洲", "Type country or region")}
          style={{ width: "240px" }}
          filterOption={(input, option) =>
            String(option.label ?? "")
              .toLowerCase()
              .includes(input.toLowerCase()) ||
            String(option.desc ?? "")
              .toLowerCase()
              .includes(input.toLowerCase())
          }
          options={[
            { value: "cn", label: "China", desc: "Asia" },
            { value: "jp", label: "Japan", desc: "Asia" },
            { value: "fr", label: "France", desc: "Europe" },
          ]}
        />
      ),
    },
    {
      id: "multiple",
      title: { zh: "多选", en: "Multiple selection" },
      description: {
        zh: "多选模式，从已有条目中选择。",
        en: "Multiple selection from existing items.",
      },
      code: `import { Select } from "@s-design/sui";

export default function App() {
  return (
    <Select
      mode="multiple"
      allowClear
      style={{ width: "100%" }}
      placeholder="Please select"
      defaultValue={["a10", "c12"]}
      options={alphabetOptions}
    />
  );
}`,
      render: () => (
        <Select
          mode="multiple"
          allowClear
          style={{ width: "100%" }}
          placeholder={t("请选择", "Please select")}
          defaultValue={[alphabetOptions[0].value!, alphabetOptions[2].value!]}
          options={alphabetOptions}
        />
      ),
    },
    {
      id: "size",
      title: { zh: "三种大小", en: "Sizes" },
      description: {
        zh: "三种尺寸：large、medium、small。",
        en: "Large, medium, and small sizes.",
      },
      code: `import { createSignal } from "solid-js";
import { Flex, Radio, Select } from "@s-design/sui";

export default function App() {
  const [size, setSize] = createSignal<"small" | "medium" | "large">("medium");
  return (
    <Flex vertical gap="small">
      <Radio.Group value={size()} onChange={(e) => setSize(e.target.value as any)}>
        <Radio.Button value="large">large</Radio.Button>
        <Radio.Button value="medium">medium</Radio.Button>
        <Radio.Button value="small">small</Radio.Button>
      </Radio.Group>
      <Select size={size()} defaultValue="jack" style={{ width: "200px" }} options={options} />
      <Select mode="multiple" size={size()} defaultValue={["jack", "lucy"]} style={{ width: "100%" }} options={options} />
    </Flex>
  );
}`,
      render: () => {
        const [size, setSize] = createSignal<"small" | "medium" | "large">("medium");
        return (
          <Flex vertical gap="small">
            <Radio.Group
              value={size()}
              onChange={(e) => setSize(e.target.value as "small" | "medium" | "large")}
            >
              <Radio.Button value="large">large</Radio.Button>
              <Radio.Button value="medium">medium</Radio.Button>
              <Radio.Button value="small">small</Radio.Button>
            </Radio.Group>
            <Select
              size={size()}
              defaultValue="jack"
              style={{ width: "200px" }}
              options={baseOptions}
            />
            <Select
              mode="multiple"
              size={size()}
              defaultValue={["jack", "lucy"]}
              style={{ width: "100%" }}
              options={baseOptions}
            />
          </Flex>
        );
      },
    },
    {
      id: "option-render",
      title: { zh: "自定义下拉选项", en: "Custom dropdown options" },
      description: {
        zh: "使用 optionRender 自定义下拉选项内容。",
        en: "Customize option content via optionRender.",
      },
      code: `import { Select, Space } from "@s-design/sui";

export default function App() {
  return (
    <Select
      mode="multiple"
      style={{ width: "100%" }}
      defaultValue={["cn"]}
      options={[
        { value: "cn", label: "China", emoji: "🇨🇳", desc: "China (中国)" },
        { value: "us", label: "USA", emoji: "🇺🇸", desc: "United States" },
      ]}
      optionRender={(opt) => (
        <Space>
          <span>{String(opt.emoji)}</span>
          <span>{String(opt.desc)}</span>
        </Space>
      )}
    />
  );
}`,
      render: () => (
        <Select
          mode="multiple"
          style={{ width: "100%" }}
          defaultValue={["cn"]}
          options={[
            { value: "cn", label: "China", emoji: "🇨🇳", desc: "China (中国)" },
            { value: "us", label: "USA", emoji: "🇺🇸", desc: "United States" },
            { value: "jp", label: "Japan", emoji: "🇯🇵", desc: "Japan (日本)" },
          ]}
          optionRender={(opt) => (
            <Space>
              <span>{String(opt.emoji)}</span>
              <span>{String(opt.desc)}</span>
            </Space>
          )}
        />
      ),
    },
    {
      id: "search-sorts",
      title: { zh: "带排序的搜索", en: "Search with sort" },
      description: {
        zh: "使用 filterSort 对搜索结果进行排序。",
        en: "Sort filtered results via filterSort.",
      },
      code: `import { Select } from "@s-design/sui";

export default function App() {
  return (
    <Select
      showSearch
      style={{ width: "200px" }}
      placeholder="Search to Select"
      optionFilterProp="label"
      filterSort={(a, b) =>
        String(a.label ?? "").toLowerCase().localeCompare(String(b.label ?? "").toLowerCase())
      }
      options={options}
    />
  );
}`,
      render: () => (
        <Select
          showSearch
          style={{ width: "200px" }}
          placeholder={t("搜索并排序", "Search to Select")}
          optionFilterProp="label"
          filterSort={(a, b) =>
            String(a.label ?? "")
              .toLowerCase()
              .localeCompare(String(b.label ?? "").toLowerCase())
          }
          options={[
            { value: "3", label: "Communicated" },
            { value: "1", label: "Not Identified" },
            { value: "2", label: "Closed" },
            { value: "4", label: "Identified" },
          ]}
        />
      ),
    },
    {
      id: "tags",
      title: { zh: "标签", en: "Tags" },
      description: {
        zh: "tags 模式允许用户自由创建新标签。",
        en: "Tags mode lets users create custom entries.",
      },
      code: `import { Select } from "@s-design/sui";

export default function App() {
  return (
    <Select
      mode="tags"
      style={{ width: "100%" }}
      placeholder="Tags Mode"
      options={alphabetOptions}
    />
  );
}`,
      render: () => (
        <Select
          mode="tags"
          style={{ width: "100%" }}
          placeholder={t("输入并回车创建标签", "Tags Mode")}
          options={alphabetOptions}
        />
      ),
    },
    {
      id: "optgroup",
      title: { zh: "分组", en: "Option Group" },
      description: {
        zh: "使用 options 嵌套结构进行选项分组。",
        en: "Group options using nested options arrays.",
      },
      code: `import { Select } from "@s-design/sui";

export default function App() {
  return (
    <Select
      defaultValue="lucy"
      style={{ width: "200px" }}
      options={[
        { label: "Manager", options: [{ value: "jack", label: "Jack" }, { value: "lucy", label: "Lucy" }] },
        { label: "Engineer", options: [{ value: "yiminghe", label: "Yiminghe" }] },
      ]}
    />
  );
}`,
      render: () => (
        <Select
          defaultValue="lucy"
          style={{ width: "200px" }}
          options={[
            {
              label: "Manager",
              options: [
                { value: "jack", label: "Jack" },
                { value: "lucy", label: "Lucy" },
              ],
            },
            {
              label: "Engineer",
              options: [{ value: "yiminghe", label: "Yiminghe" }],
            },
          ]}
        />
      ),
    },
    {
      id: "coordinate",
      title: { zh: "联动", en: "Coordinate" },
      description: {
        zh: "省市联动是典型的例子。",
        en: "Coordinating province and city selectors.",
      },
      code: `import { createSignal } from "solid-js";
import { Select, Space } from "@s-design/sui";

export default function App() {
  const [province, setProvince] = createSignal("Zhejiang");
  const [city, setCity] = createSignal(cityData.Zhejiang[0]);

  return (
    <Space wrap>
      <Select
        value={province()}
        style={{ width: "120px" }}
        options={Object.keys(cityData).map((p) => ({ label: p, value: p }))}
        onChange={(v) => {
          const p = String(v);
          setProvince(p);
          setCity(cityData[p][0]);
        }}
      />
      <Select
        value={city()}
        style={{ width: "120px" }}
        options={cityData[province()].map((c) => ({ label: c, value: c }))}
        onChange={(v) => setCity(String(v))}
      />
    </Space>
  );
}`,
      render: () => {
        const [province, setProvince] = createSignal("Zhejiang");
        const [city, setCity] = createSignal(cityData.Zhejiang[0]);
        return (
          <Space wrap>
            <Select
              value={province()}
              style={{ width: "120px" }}
              options={Object.keys(cityData).map((p) => ({ label: p, value: p }))}
              onChange={(v) => {
                const p = String(v);
                setProvince(p);
                setCity(cityData[p][0]);
              }}
            />
            <Select
              value={city()}
              style={{ width: "120px" }}
              options={cityData[province()].map((c) => ({ label: c, value: c }))}
              onChange={(v) => setCity(String(v))}
            />
          </Space>
        );
      },
    },
    {
      id: "search-box",
      title: { zh: "搜索框", en: "Search Box" },
      description: { zh: "搜索和远程数据结合。", en: "Search combined with dynamic filtering." },
      code: `import { createSignal } from "solid-js";
import { Select } from "@s-design/sui";

export default function App() {
  const [opts, setOpts] = createSignal(baseOptions);
  return (
    <Select
      showSearch
      suffixIcon={<SearchIcon size={12} />}
      placeholder="input search text"
      style={{ width: "220px" }}
      filterOption={false}
      onSearch={(q) => {
        setOpts(q ? [{ value: q, label: \`\${q}.com\` }, { value: q + "-2", label: \`\${q}.org\` }] : baseOptions);
      }}
      options={opts()}
    />
  );
}`,
      render: () => {
        const [opts, setOpts] = createSignal<SelectOptionType[]>(baseOptions);
        return (
          <Select
            showSearch
            suffixIcon={<SearchIcon size={12} />}
            placeholder={t("输入关键词搜索", "input search text")}
            style={{ width: "220px" }}
            filterOption={false}
            onSearch={(q) => {
              setOpts(
                q
                  ? [
                      { value: `${q}.com`, label: `${q}.com` },
                      { value: `${q}.org`, label: `${q}.org` },
                    ]
                  : baseOptions
              );
            }}
            options={opts()}
          />
        );
      },
    },
    {
      id: "label-in-value",
      title: { zh: "获得选项的文本", en: "Get value of selected item" },
      description: {
        zh: "通过 labelInValue 获取 { value, label } 对象。",
        en: "Set labelInValue to receive { value, label } objects.",
      },
      code: `import { createSignal } from "solid-js";
import { Flex, Select, Typography, type LabeledValue } from "@s-design/sui";

export default function App() {
  const [val, setVal] = createSignal<LabeledValue>({ value: "lucy", label: "Lucy" });
  return (
    <Flex vertical gap="small">
      <Select
        labelInValue
        value={val()}
        style={{ width: "160px" }}
        options={options}
        onChange={(v) => setVal(v as LabeledValue)}
      />
      <Typography.Text type="secondary">Value: {JSON.stringify(val())}</Typography.Text>
    </Flex>
  );
}`,
      render: () => {
        const [val, setVal] = createSignal<LabeledValue>({ value: "lucy", label: "Lucy" });
        return (
          <Flex vertical gap="small">
            <Select
              labelInValue
              value={val()}
              style={{ width: "160px" }}
              options={baseOptions}
              onChange={(v) => setVal(v as LabeledValue)}
            />
            <Typography.Text type="secondary">{JSON.stringify(val())}</Typography.Text>
          </Flex>
        );
      },
    },
    {
      id: "automatic-tokenization",
      title: { zh: "自动分词", en: "Automatic tokenization" },
      description: {
        zh: "尝试复制 `a,b,c` 并粘贴到输入框中。",
        en: "Try pasting `a,b,c` into the tags input.",
      },
      code: `import { Select } from "@s-design/sui";

export default function App() {
  return (
    <Select
      mode="tags"
      style={{ width: "100%" }}
      tokenSeparators={[","]}
      placeholder="Enter or paste comma-separated tags"
      options={alphabetOptions}
    />
  );
}`,
      render: () => (
        <Select
          mode="tags"
          style={{ width: "100%" }}
          tokenSeparators={[","]}
          placeholder={t("输入逗号自动分词", "Enter or paste comma-separated tags")}
          options={alphabetOptions}
        />
      ),
    },
    {
      id: "search-users",
      title: { zh: "搜索用户", en: "Search and Select Users" },
      description: { zh: "模拟异步远程搜索用户场景。", en: "Simulated async remote user search." },
      code: `import { createSignal } from "solid-js";
import { Select, Spin } from "@s-design/sui";

export default function App() {
  const [fetching, setFetching] = createSignal(false);
  const [users, setUsers] = createSignal<SelectOptionType[]>([]);
  // ...fetch on search
  return (
    <Select
      mode="multiple"
      labelInValue
      filterOption={false}
      placeholder="Search users"
      notFoundContent={fetching() ? <Spin size="small" /> : null}
      options={users()}
      style={{ width: "100%" }}
    />
  );
}`,
      render: () => {
        const [fetching, setFetching] = createSignal(false);
        const [users, setUsers] = createSignal<SelectOptionType[]>([
          { value: "alice", label: "Alice Wang" },
          { value: "bob", label: "Bob Chen" },
        ]);
        let timer: number | undefined;
        return (
          <Select
            mode="multiple"
            labelInValue
            filterOption={false}
            placeholder={t("搜索用户", "Search users")}
            notFoundContent={fetching() ? <Spin size="small" /> : undefined}
            options={users()}
            style={{ width: "100%" }}
            onSearch={(q) => {
              window.clearTimeout(timer);
              setFetching(true);
              timer = window.setTimeout(() => {
                setUsers(
                  q
                    ? [
                        { value: `${q}-1`, label: `${q} (Admin)` },
                        { value: `${q}-2`, label: `${q} (Member)` },
                      ]
                    : [
                        { value: "alice", label: "Alice Wang" },
                        { value: "bob", label: "Bob Chen" },
                      ]
                );
                setFetching(false);
              }, 200);
            }}
          />
        );
      },
    },
    {
      id: "suffix",
      title: { zh: "前后缀", en: "Prefix and Suffix" },
      description: {
        zh: "通过 prefix 和 suffix（支持函数）自定义前后缀。",
        en: "Customize prefix and suffix (including render function).",
      },
      code: `import { Select, Space } from "@s-design/sui";

export default function App() {
  return (
    <Space wrap>
      <Select prefix="User" defaultValue="lucy" style={{ width: "160px" }} options={options} />
      <Select suffix={({ open }) => (open ? "▲" : "▼")} defaultValue="jack" style={{ width: "140px" }} options={options} />
    </Space>
  );
}`,
      render: () => (
        <Space wrap>
          <Select
            prefix="User"
            defaultValue="lucy"
            style={{ width: "160px" }}
            options={baseOptions}
          />
          <Select
            suffix={({ open }) => <span style={{ "font-size": "10px" }}>{open ? "▲" : "▼"}</span>}
            defaultValue="jack"
            style={{ width: "140px" }}
            options={baseOptions}
          />
        </Space>
      ),
    },
    {
      id: "custom-dropdown-menu",
      title: { zh: "扩展菜单", en: "Custom dropdown" },
      description: {
        zh: "使用 popupRender 对下拉菜单进行自由扩展。",
        en: "Extend the popup menu with popupRender.",
      },
      code: `import { createSignal } from "solid-js";
import { Button, Divider, Input, Select, Space } from "@s-design/sui";

export default function App() {
  const [items, setItems] = createSignal(["jack", "lucy"]);
  const [name, setName] = createSignal("");
  return (
    <Select
      style={{ width: "260px" }}
      placeholder="custom dropdown render"
      options={items().map((i) => ({ label: i, value: i }))}
      popupRender={(menu) => (
        <>
          {menu}
          <Divider style={{ margin: "8px 0" }} />
          <Space style={{ padding: "0 8px 4px" }}>
            <Input value={name()} onInput={(e) => setName(e.currentTarget.value)} placeholder="Add item" />
            <Button type="text" onClick={() => { if (name()) { setItems([...items(), name()]); setName(""); } }}>
              Add
            </Button>
          </Space>
        </>
      )}
    />
  );
}`,
      render: () => {
        const [items, setItems] = createSignal(["jack", "lucy"]);
        const [name, setName] = createSignal("");
        return (
          <Select
            style={{ width: "260px" }}
            placeholder={t("扩展菜单示例", "custom dropdown render")}
            options={items().map((i) => ({ label: i, value: i }))}
            popupRender={(menu) => (
              <>
                {menu}
                <Divider style={{ margin: "8px 0" }} />
                <Space style={{ padding: "0 8px 4px" }}>
                  <span onMouseDown={(e) => e.stopPropagation()}>
                    <Input
                      size="small"
                      value={name()}
                      placeholder={t("新选项", "Please enter item")}
                      onInput={(e) => setName(e.currentTarget.value)}
                    />
                  </span>
                  <Button
                    type="text"
                    size="small"
                    icon={<PlusIcon size={12} />}
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => {
                      const v = name().trim();
                      if (v && !items().includes(v)) {
                        setItems([...items(), v]);
                        setName("");
                      }
                    }}
                  >
                    {t("添加", "Add item")}
                  </Button>
                </Space>
              </>
            )}
          />
        );
      },
    },
    {
      id: "hide-selected",
      title: { zh: "隐藏已选择选项", en: "Hide Already Selected" },
      description: {
        zh: "隐藏下拉列表中已选择的选项。",
        en: "Filter out already selected options from the dropdown list.",
      },
      code: `import { createSignal } from "solid-js";
import { Select } from "@s-design/sui";

const OPTIONS = ["Apples", "Nails", "Bananas", "Helicopters"];

export default function App() {
  const [selected, setSelected] = createSignal<string[]>([]);
  return (
    <Select
      mode="multiple"
      placeholder="Inserted are removed"
      value={selected()}
      onChange={(v) => setSelected(v as string[])}
      style={{ width: "100%" }}
      options={OPTIONS.filter((o) => !selected().includes(o)).map((i) => ({ value: i, label: i }))}
    />
  );
}`,
      render: () => {
        const OPTIONS = ["Apples", "Nails", "Bananas", "Helicopters"];
        const [selected, setSelected] = createSignal<string[]>(["Apples"]);
        return (
          <Select
            mode="multiple"
            placeholder={t("选中的选项将隐藏", "Inserted are removed")}
            value={selected()}
            onChange={(v) => setSelected(v as string[])}
            style={{ width: "100%" }}
            options={OPTIONS.filter((o) => !selected().includes(o)).map((i) => ({
              value: i,
              label: i,
            }))}
          />
        );
      },
    },
    {
      id: "variant",
      title: { zh: "形态变体", en: "Variants" },
      description: {
        zh: "支持 outlined、filled、borderless、underlined 四种变体。",
        en: "Supports outlined, filled, borderless, and underlined variants.",
      },
      code: `import { Select, Space } from "@s-design/sui";

export default function App() {
  return (
    <Space wrap>
      <Select variant="outlined" placeholder="Outlined" style={{ width: "140px" }} options={options} />
      <Select variant="filled" placeholder="Filled" style={{ width: "140px" }} options={options} />
      <Select variant="borderless" placeholder="Borderless" style={{ width: "140px" }} options={options} />
      <Select variant="underlined" placeholder="Underlined" style={{ width: "140px" }} options={options} />
    </Space>
  );
}`,
      render: () => (
        <Space wrap>
          <Select
            variant="outlined"
            placeholder="Outlined"
            style={{ width: "140px" }}
            options={baseOptions}
          />
          <Select
            variant="filled"
            placeholder="Filled"
            style={{ width: "140px" }}
            options={baseOptions}
          />
          <Select
            variant="borderless"
            placeholder="Borderless"
            style={{ width: "140px" }}
            options={baseOptions}
          />
          <Select
            variant="underlined"
            placeholder="Underlined"
            style={{ width: "140px" }}
            options={baseOptions}
          />
        </Space>
      ),
    },
    {
      id: "custom-tag-render",
      title: { zh: "自定义选择标签", en: "Custom Tag Render" },
      description: {
        zh: "使用 tagRender 自定义多选标签渲染。",
        en: "Customize tag rendering in multiple mode with tagRender.",
      },
      code: `import { Select, Tag } from "@s-design/sui";

export default function App() {
  return (
    <Select
      mode="multiple"
      defaultValue={["gold", "cyan"]}
      style={{ width: "100%" }}
      options={[
        { value: "gold", label: "Gold" },
        { value: "lime", label: "Lime" },
        { value: "cyan", label: "Cyan" },
      ]}
      tagRender={({ label, value, closable, onClose }) => (
        <Tag color={String(value)} closable={closable} onClose={(e) => { e.preventDefault(); onClose(); }}>
          {label}
        </Tag>
      )}
    />
  );
}`,
      render: () => (
        <Select
          mode="multiple"
          defaultValue={["gold", "cyan"]}
          style={{ width: "100%" }}
          options={[
            { value: "gold", label: "Gold" },
            { value: "lime", label: "Lime" },
            { value: "cyan", label: "Cyan" },
          ]}
          tagRender={({ label, value, closable, onClose }) => (
            <Tag
              color={String(value)}
              closable={closable}
              onClose={(e) => {
                e.preventDefault();
                e.stopPropagation();
                onClose();
              }}
            >
              {label}
            </Tag>
          )}
        />
      ),
    },
    {
      id: "custom-label-render",
      title: { zh: "自定义选中 label", en: "Custom label render" },
      description: {
        zh: "使用 labelRender 自定义当前选中项的展示内容。",
        en: "Customize the displayed selected label via labelRender.",
      },
      code: `import { Select } from "@s-design/sui";

export default function App() {
  return (
    <Select
      defaultValue="lucy"
      style={{ width: "200px" }}
      labelRender={({ label, value }) => (
        <span>{label} ({value})</span>
      )}
      options={options}
    />
  );
}`,
      render: () => (
        <Select
          defaultValue="lucy"
          style={{ width: "200px" }}
          labelRender={({ label, value }) => (
            <span>
              <strong>{label}</strong> ({value})
            </span>
          )}
          options={baseOptions}
        />
      ),
    },
    {
      id: "responsive",
      title: { zh: "响应式 maxTagCount", en: "Responsive maxTagCount" },
      description: {
        zh: "通过 maxTagCount 与 maxTagPlaceholder 控制标签折叠展示。",
        en: "Collapse overflow tags with maxTagCount and maxTagPlaceholder.",
      },
      code: `import { Select } from "@s-design/sui";

export default function App() {
  return (
    <Select
      mode="multiple"
      maxTagCount={2}
      maxTagPlaceholder={(omitted) => \`+\${omitted.length} more\`}
      defaultValue={["a10", "b11", "c12", "d13"]}
      style={{ width: "100%" }}
      options={alphabetOptions}
    />
  );
}`,
      render: () => (
        <Select
          mode="multiple"
          maxTagCount={2}
          maxTagPlaceholder={(omitted) => `+${omitted.length} more`}
          defaultValue={alphabetOptions.slice(0, 4).map((o) => o.value!)}
          style={{ width: "100%" }}
          options={alphabetOptions}
        />
      ),
    },
    {
      id: "big-data",
      title: { zh: "大数据", en: "Big Data" },
      description: {
        zh: "内置虚拟滚动，轻松渲染 1000+ 选项。",
        en: "Built-in virtual scrolling handles 1,000+ options smoothly.",
      },
      code: `import { Select } from "@s-design/sui";

export default function App() {
  return (
    <Select
      mode="multiple"
      style={{ width: "100%" }}
      placeholder="Please select from 1000 items"
      options={bigDataOptions}
    />
  );
}`,
      render: () => (
        <Select
          mode="multiple"
          style={{ width: "100%" }}
          placeholder={t("从 1000 条选项中选择", "Please select from 1000 items")}
          options={bigDataOptions}
        />
      ),
    },
    {
      id: "status",
      title: { zh: "自定义状态", en: "Status" },
      description: {
        zh: "使用 status 为 Select 添加状态，可选 error 或者 warning。",
        en: "Add validation status using error or warning.",
      },
      code: `import { Flex, Select } from "@s-design/sui";

export default function App() {
  return (
    <Flex vertical gap="small">
      <Select status="error" style={{ width: "200px" }} placeholder="Error" options={options} />
      <Select status="warning" style={{ width: "200px" }} placeholder="Warning" options={options} />
    </Flex>
  );
}`,
      render: () => (
        <Flex vertical gap="small">
          <Select
            status="error"
            style={{ width: "200px" }}
            placeholder="Error"
            options={baseOptions}
          />
          <Select
            status="warning"
            style={{ width: "200px" }}
            placeholder="Warning"
            options={baseOptions}
          />
        </Flex>
      ),
    },
    {
      id: "placement",
      title: { zh: "弹出位置", en: "Placement" },
      description: {
        zh: "通过 placement 手动指定弹出的位置。",
        en: "Manually specify popup placement.",
      },
      code: `import { createSignal } from "solid-js";
import { Flex, Radio, Select } from "@s-design/sui";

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
      <Select placement={placement()} defaultValue="lucy" style={{ width: "160px" }} options={options} />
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
            <Select
              placement={placement()}
              defaultValue="lucy"
              style={{ width: "160px" }}
              options={baseOptions}
            />
          </Flex>
        );
      },
    },
    {
      id: "maxCount",
      title: { zh: "最大选中数量", en: "Max Count" },
      description: {
        zh: "通过 maxCount 限制最多可选择的项目数。",
        en: "Limit the maximum selectable items with maxCount.",
      },
      code: `import { Select } from "@s-design/sui";

export default function App() {
  return (
    <Select
      mode="multiple"
      maxCount={3}
      defaultValue={["jack", "lucy"]}
      style={{ width: "100%" }}
      placeholder="Max 3 items"
      options={options}
    />
  );
}`,
      render: () => (
        <Select
          mode="multiple"
          maxCount={3}
          defaultValue={["jack", "lucy"]}
          style={{ width: "100%" }}
          placeholder={t("最多选择 3 项", "Max 3 items")}
          options={baseOptions}
        />
      ),
    },
    {
      id: "style-class",
      title: { zh: "自定义语义结构的样式和类", en: "Custom semantic dom styling" },
      description: {
        zh: "通过 classes 和 styles 自定义包括 popup.root / popup.list / popup.listItem 在内的语义化结构。",
        en: "Customize semantic DOM structures including nested popup.root / popup.list / popup.listItem slots.",
      },
      code: `import { Flex, Select } from "@s-design/sui";

export default function App() {
  return (
    <Flex vertical gap="small">
      <Select
        defaultValue="jack"
        style={{ width: "220px" }}
        options={options}
        styles={{
          root: { "border-color": "#1677ff" },
          popup: {
            root: { border: "1px solid #91caff" },
            listItem: { "font-weight": "500" },
          },
        }}
      />
      <Select
        mode="multiple"
        defaultValue={["jack", "lucy"]}
        style={{ width: "260px" }}
        options={options}
        styles={({ props }) =>
          props.mode === "multiple"
            ? { item: { background: "#e6f4ff", color: "#0958d9" } }
            : {}
        }
      />
    </Flex>
  );
}`,
      render: () => (
        <Flex vertical gap="small">
          <Select
            defaultValue="jack"
            style={{ width: "220px" }}
            options={baseOptions}
            styles={{
              root: { "border-color": "#1677ff" },
              popup: {
                root: { border: "1px solid #91caff" },
                listItem: { "font-weight": "500" },
              },
            }}
          />
          <Select
            mode="multiple"
            defaultValue={["jack", "lucy"]}
            style={{ width: "260px" }}
            options={baseOptions}
            styles={({ props }) =>
              props.mode === "multiple" ? { item: { background: "#e6f4ff", color: "#0958d9" } } : {}
            }
          />
        </Flex>
      ),
    },
    {
      id: "option-label-center",
      title: { zh: "选项标签居中", en: "Option Label Center" },
      description: {
        zh: "将选项标签与输入内容在不同高度、前缀和状态下垂直居中对齐。",
        en: "Vertically center-align option labels and prefixes across heights, modes, and statuses.",
      },
      code: `import { Flex, Input, Select, Space } from "@s-design/sui";

const options = [
  { value: "long", label: "long, long, long piece of text" },
  { value: "short", label: "short" },
  { value: "normal", label: "normal" },
];

export default function App() {
  return (
    <Flex vertical gap="middle">
      <Space wrap>
        <Select defaultValue="long" style={{ width: "120px" }} allowClear options={options} />
        <Select placeholder="Select an option" style={{ width: "120px", height: "60px" }} allowClear options={options} />
        <Select defaultValue={["normal"]} mode="multiple" style={{ width: "120px" }} allowClear options={options} />
        <Select defaultValue={["long"]} prefix="Hello World" mode="multiple" allowClear style={{ "min-width": "200px", height: "80px" }} options={options} />
        <Select placeholder="请选择" prefix="城市" showSearch allowClear status="error" style={{ width: "200px" }} options={options} />
        <Select defaultValue="short" prefix="Hi" showSearch allowClear status="warning" variant="filled" style={{ width: "120px" }} options={options} />
        <Select defaultValue="normal" prefix="Hi" showSearch allowClear status="error" variant="borderless" style={{ width: "120px" }} options={options} />
      </Space>
      <Flex vertical gap="small" style={{ width: "220px" }}>
        <Input prefix="Hi" placeholder="Input" allowClear />
        <Select prefix="Hi" placeholder="Single" options={options} allowClear showSearch />
        <Select prefix="Hi" placeholder="Multiple" options={options} allowClear mode="multiple" />
      </Flex>
    </Flex>
  );
}`,
      render: () => (
        <Flex vertical gap="middle">
          <Space wrap>
            <Select
              defaultValue="long"
              style={{ width: "120px" }}
              allowClear
              options={centerLabelOptions}
            />
            <Select
              placeholder={t("请选择", "Select an option")}
              style={{ width: "120px", height: "60px" }}
              allowClear
              options={centerLabelOptions}
            />
            <Select
              defaultValue={["normal"]}
              mode="multiple"
              style={{ width: "120px" }}
              allowClear
              options={centerLabelOptions}
            />
            <Select
              defaultValue={["long"]}
              prefix="Hello World"
              mode="multiple"
              allowClear
              style={{ "min-width": "200px", height: "80px" }}
              options={centerLabelOptions}
            />
            <Select
              placeholder={t("请选择", "Please select")}
              prefix={t("城市", "City")}
              showSearch
              allowClear
              status="error"
              style={{ width: "200px" }}
              options={centerLabelOptions}
            />
            <Select
              defaultValue="short"
              prefix="Hi"
              showSearch
              allowClear
              status="warning"
              variant="filled"
              style={{ width: "120px" }}
              options={centerLabelOptions}
            />
            <Select
              defaultValue="normal"
              prefix="Hi"
              showSearch
              allowClear
              status="error"
              variant="borderless"
              style={{ width: "120px" }}
              options={centerLabelOptions}
            />
          </Space>
          <Flex vertical gap="small" style={{ width: "220px" }}>
            <Input prefix="Hi" placeholder="Input" allowClear />
            <Select
              prefix="Hi"
              placeholder="Single"
              options={centerLabelOptions}
              allowClear
              showSearch
            />
            <Select
              prefix="Hi"
              placeholder="Multiple"
              options={centerLabelOptions}
              allowClear
              mode="multiple"
            />
          </Flex>
        </Flex>
      ),
    },
  ],
  props: [
    {
      name: "allowClear",
      description: {
        zh: "是否显示清除按钮或配置对象",
        en: "Show clear button or configure AllowClearConfig",
      },
      type: "boolean | SelectAllowClearConfig",
      default: "false",
    },
    {
      name: "autoClearSearchValue",
      description: {
        zh: "选中项后是否清空搜索框",
        en: "Clear search after selecting in multiple/tags mode",
      },
      type: "boolean",
      default: "true",
    },
    {
      name: "autoComplete",
      description: { zh: "HTML autocomplete 属性", en: "HTML autocomplete attribute" },
      type: "string",
      default: '"new-password"',
    },
    {
      name: "classes",
      description: {
        zh: "语义化类名（支持对象/函数及 nested popup）",
        en: "Semantic class names including nested popup slots",
      },
      type: "Resolvable<SelectSemanticClasses>",
      default: "-",
    },
    {
      name: "defaultActiveFirstOption",
      description: { zh: "默认高亮第一项", en: "Highlight first option by default" },
      type: "boolean",
      default: "true",
    },
    {
      name: "disabled",
      description: { zh: "是否禁用", en: "Disable select" },
      type: "boolean",
      default: "false",
    },
    {
      name: "fieldNames",
      description: {
        zh: "自定义 label/value/options/groupLabel 字段",
        en: "Customize field mappings",
      },
      type: "SelectFieldNames",
      default: "-",
    },
    {
      name: "filterOption",
      description: { zh: "自定义过滤函数", en: "Custom search filter" },
      type: "boolean | ((input, option) => boolean)",
      default: "true",
    },
    {
      name: "filterSort",
      description: { zh: "搜索结果排序函数", en: "Sort filtered options" },
      type: "(a, b, info) => number",
      default: "-",
    },
    {
      name: "labelInValue",
      description: { zh: "值包装为 { value, label }", en: "Wrap value with label" },
      type: "boolean",
      default: "false",
    },
    {
      name: "listHeight",
      description: { zh: "下拉列表最大高度", en: "Max height of dropdown list" },
      type: "number",
      default: "256",
    },
    {
      name: "loading",
      description: { zh: "加载中状态", en: "Loading state" },
      type: "boolean",
      default: "false",
    },
    {
      name: "maxCount",
      description: { zh: "多选最大数量", en: "Max selectable items" },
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
      name: "maxTagTextLength",
      description: { zh: "tag 文本最大长度", en: "Max tag text length" },
      type: "number",
      default: "-",
    },
    {
      name: "menuItemSelectedIcon",
      description: { zh: "多选选中图标", en: "Selected icon for multiple mode" },
      type: "JSX.Element",
      default: "-",
    },
    {
      name: "mode",
      description: { zh: "模式", en: "Select mode" },
      type: '"multiple" | "tags"',
      default: "-",
    },
    {
      name: "optionFilterProp",
      description: { zh: "过滤字段名或数组", en: "Option prop(s) used for filtering" },
      type: "string | string[]",
      default: "-",
    },
    {
      name: "optionRender",
      description: { zh: "自定义下拉选项渲染", en: "Custom option renderer" },
      type: "(opt, info) => JSX.Element",
      default: "-",
    },
    {
      name: "options",
      description: { zh: "选项数据", en: "Options array" },
      type: "SelectOptionType[]",
      default: "[]",
    },
    {
      name: "placement",
      description: { zh: "弹出位置", en: "Popup placement" },
      type: "PopupPlacement",
      default: '"bottomLeft"',
    },
    {
      name: "popupMatchSelectWidth",
      description: { zh: "下拉宽度匹配选择框", en: "Match popup width to trigger" },
      type: "boolean | number",
      default: "true",
    },
    {
      name: "popupRender",
      description: { zh: "自定义下拉框内容", en: "Custom popup content wrapper" },
      type: "(menu) => JSX.Element",
      default: "-",
    },
    {
      name: "prefix",
      description: { zh: "前缀", en: "Prefix content" },
      type: "JSX.Element",
      default: "-",
    },
    {
      name: "showSearch",
      description: { zh: "是否可搜索或配置对象", en: "Enable search or configure search behavior" },
      type: "boolean | SelectSearchConfig",
      default: "-",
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
      description: {
        zh: "语义化样式（支持对象/函数及 nested popup）",
        en: "Semantic styles including nested popup slots",
      },
      type: "Resolvable<SelectSemanticStyles>",
      default: "-",
    },
    {
      name: "suffix",
      description: { zh: "后缀（支持节点或函数）", en: "Suffix element or render function" },
      type: "JSX.Element | ((info) => JSX.Element)",
      default: "-",
    },
    {
      name: "tokenSeparators",
      description: { zh: "自动分词分隔符", en: "Separators for automatic tokenization" },
      type: "string[]",
      default: "-",
    },
    {
      name: "variant",
      description: { zh: "形态变体", en: "Variant style" },
      type: '"outlined" | "filled" | "borderless" | "underlined"',
      default: '"outlined"',
    },
    {
      name: "virtual",
      description: { zh: "是否启用虚拟滚动", en: "Enable virtual scrolling" },
      type: "boolean",
      default: "true",
    },
  ],
  semanticSlots: [
    { slot: "root", description: { zh: "根容器", en: "Root container" } },
    { slot: "prefix", description: { zh: "前缀区域", en: "Prefix slot" } },
    { slot: "suffix", description: { zh: "后缀区域", en: "Suffix slot" } },
    { slot: "content", description: { zh: "选择器内容区", en: "Selector content area" } },
    { slot: "input", description: { zh: "搜索输入框", en: "Search input element" } },
    { slot: "placeholder", description: { zh: "占位文本", en: "Placeholder element" } },
    { slot: "item", description: { zh: "多选标签容器", en: "Selected tag item" } },
    { slot: "itemContent", description: { zh: "多选标签内容", en: "Selected tag content" } },
    {
      slot: "itemRemove",
      description: { zh: "多选标签删除按钮", en: "Selected tag remove button" },
    },
    { slot: "clear", description: { zh: "清除按钮", en: "Clear button" } },
    { slot: "popup.root", description: { zh: "下拉弹窗根容器", en: "Popup root container" } },
    { slot: "popup.list", description: { zh: "下拉列表容器", en: "Popup list container" } },
    { slot: "popup.listItem", description: { zh: "下拉列表项", en: "Popup option item" } },
  ],
  designTokens: [
    {
      name: "--s-primary",
      description: { zh: "聚焦边框与选中态颜色", en: "Focus border and active color" },
      type: "color",
      default: "#1677ff",
    },
    {
      name: "--s-primary-bg",
      description: { zh: "选中项背景色", en: "Selected option background" },
      type: "color",
      default: "#e6f4ff",
    },
    {
      name: "--s-color-bg-elevated",
      description: { zh: "下拉面板背景色", en: "Dropdown background" },
      type: "color",
      default: "#ffffff",
    },
    {
      name: "--s-shadow-secondary",
      description: { zh: "下拉面板阴影", en: "Dropdown shadow" },
      type: "shadow",
      default: "token",
    },
  ],
  faq: [
    {
      question: { zh: "如何自定义 popup 内的下拉项样式？", en: "How to style dropdown options?" },
      answer: {
        zh: "使用 classes={{ popup: { listItem: '...' } }} 或 styles={{ popup: { listItem: { ... } } }}。",
        en: "Use nested semantic slots classes={{ popup: { listItem } }} or styles={{ popup: { listItem } }}.",
      },
    },
  ],
};
