import { createSignal } from "solid-js";
import {
  Button,
  Divider,
  Flex,
  Input,
  Radio,
  Select,
  Space,
  Tag,
  Typography,
  type LabeledValue,
  type SelectOptionType,
} from "@sui";
import { GlobeIcon, PaletteIcon, PlusIcon, SearchIcon, UserIcon } from "_utils/icons";
import { t } from "../../state";
import type { ComponentDoc } from "../types";

const filterByLabelOrCode = (input: string, option: SelectOptionType) => {
  const q = input.toLowerCase();
  return (
    String(option.label ?? "")
      .toLowerCase()
      .includes(q) ||
    String(option.code ?? "")
      .toLowerCase()
      .includes(q)
  );
};

const renderOptionIcon = (kind: unknown) => {
  if (kind === "globe") return <GlobeIcon size={14} />;
  if (kind === "palette") return <PaletteIcon size={14} />;
  return <UserIcon size={14} />;
};

export const selectDoc: ComponentDoc = {
  name: "Select",
  slug: "select",
  category: "data-entry",
  importName: "Select",
  subComponents: ["Select.Option", "Select.OptGroup"],
  title: { zh: "选择器", en: "Select" },
  description: {
    zh: "下拉选择器，支持单选、多选、标签输入、搜索过滤、分组选项、自定义渲染与大数据量虚拟滚动。请优先通过 options 数组驱动渲染。",
    en: "A dropdown selector supporting single, multiple, and tags modes, search filtering, grouped options, custom renderers, and virtual scrolling via the options prop.",
  },
  whenToUse: {
    zh: [
      "弹出下拉菜单给用户选择操作或选项，用于替代原生的 select 元素。",
      "选项较多（超过 5 项）时优先使用 Select；选项极少时可改用 Radio。",
      "超过 80 条选项时自动启用虚拟滚动，轻松承载千级乃至万级列表。",
    ],
    en: [
      "Use as a rich replacement for the native select element when choosing from a dropdown menu.",
      "Prefer Select when there are more than 5 options; use Radio when all options can remain visible.",
      "Virtual scrolling engages automatically above 80 items to keep 1,000+ option lists responsive.",
    ],
  },
  howToUse: {
    description: {
      zh: "通过 options 数组传入选项数据。注意：Select.Option 与 Select.OptGroup 目前仅为占位组件，实际渲染只读取 options。",
      en: "Pass option items via the options prop. Note: Select.Option and Select.OptGroup are currently no-op stubs; only options is rendered.",
    },
    code: `import { Select } from "sui";

export default function App() {
  return (
    <Select
      defaultValue="hangzhou"
      style={{ width: "200px" }}
      options={[
        { value: "hangzhou", label: "Hangzhou" },
        { value: "shanghai", label: "Shanghai" },
        { value: "beijing", label: "Beijing", disabled: true },
      ]}
    />
  );
}`,
  },
  demos: [
    {
      id: "basic",
      title: { zh: "基本用法", en: "Basic" },
      description: {
        zh: "展示基础选择器、带禁用选项、整体禁用、加载中与可清除等常用状态。",
        en: "Standard Select with disabled option, disabled control, loading state, and allowClear.",
      },
      code: `import { createSignal } from "solid-js";
import { Select, Space } from "sui";

export default function BasicSelectDemo() {
  const [city, setCity] = createSignal<string | undefined>("jack");

  return (
    <Space wrap size="small">
      <Select
        value={city()}
        onChange={(v) => setCity(v as string | undefined)}
        allowClear
        style={{ width: "160px" }}
        options={[
          { value: "jack", label: "Jack" },
          { value: "lucy", label: "Lucy" },
          { value: "yiminghe", label: "Yiminghe" },
          { value: "disabled", label: "Disabled", disabled: true },
        ]}
      />
      <Select
        defaultValue="lucy"
        disabled
        style={{ width: "160px" }}
        options={[{ value: "lucy", label: "Lucy" }]}
      />
      <Select
        defaultValue="lucy"
        loading
        style={{ width: "160px" }}
        options={[{ value: "lucy", label: "Lucy" }]}
      />
    </Space>
  );
}`,
      render: () => {
        const [city, setCity] = createSignal<string | undefined>("jack");
        return (
          <Space wrap size="small">
            <Select
              value={city()}
              onChange={(v) => setCity(v as string | undefined)}
              allowClear
              placeholder={t("请选择成员", "Select a person")}
              style={{ width: "160px" }}
              options={[
                { value: "jack", label: "Jack" },
                { value: "lucy", label: "Lucy" },
                { value: "yiminghe", label: "Yiminghe" },
                { value: "disabled", label: t("已禁用项", "Disabled"), disabled: true },
              ]}
            />
            <Select
              defaultValue="lucy"
              disabled
              style={{ width: "160px" }}
              options={[{ value: "lucy", label: "Lucy" }]}
            />
            <Select
              defaultValue="lucy"
              loading
              style={{ width: "160px" }}
              options={[{ value: "lucy", label: "Lucy" }]}
            />
          </Space>
        );
      },
    },
    {
      id: "search",
      title: { zh: "带搜索框", en: "Searchable" },
      description: {
        zh: "开启 showSearch 可展开时输入过滤；传入自定义 filterOption 支持按自定义字段匹配，并通过 onSearch 监听关键字。",
        en: "Enable showSearch for type-to-filter support, customize matching with filterOption, and observe queries via onSearch.",
      },
      code: `import { createSignal } from "solid-js";
import { Flex, Select, Typography, type SelectOptionType } from "sui";

const options: SelectOptionType[] = [
  { value: "hz", label: "Hangzhou", code: "HGH" },
  { value: "sh", label: "Shanghai", code: "SHA" },
  { value: "bj", label: "Beijing", code: "PEK" },
  { value: "sz", label: "Shenzhen", code: "SZX" },
  { value: "cd", label: "Chengdu", code: "CTU" },
];

export default function SearchableSelectDemo() {
  const [query, setQuery] = createSignal("");
  const [selected, setSelected] = createSignal<string | undefined>("hz");

  const filterByLabelOrCode = (input: string, option: SelectOptionType) => {
    const q = input.toLowerCase();
    return (
      String(option.label ?? "").toLowerCase().includes(q) ||
      String(option.code ?? "").toLowerCase().includes(q)
    );
  };

  return (
    <Flex vertical gap="small">
      <Select
        showSearch
        allowClear
        value={selected()}
        placeholder="Search city or IATA code (e.g. SZX)"
        options={options}
        filterOption={filterByLabelOrCode}
        onSearch={setQuery}
        onChange={(v) => setSelected(v as string | undefined)}
        style={{ width: "300px" }}
      />
      <Typography.Text type="secondary">
        Search query: {query() || "(empty)"} | Value: {selected() ?? "none"}
      </Typography.Text>
    </Flex>
  );
}`,
      render: () => {
        const options: SelectOptionType[] = [
          { value: "hz", label: t("杭州 (HGH)", "Hangzhou (HGH)"), code: "HGH" },
          { value: "sh", label: t("上海 (SHA)", "Shanghai (SHA)"), code: "SHA" },
          { value: "bj", label: t("北京 (PEK)", "Beijing (PEK)"), code: "PEK" },
          { value: "sz", label: t("深圳 (SZX)", "Shenzhen (SZX)"), code: "SZX" },
          { value: "cd", label: t("成都 (CTU)", "Chengdu (CTU)"), code: "CTU" },
        ];
        const [query, setQuery] = createSignal("");
        const [selected, setSelected] = createSignal<string | undefined>("hz");
        return (
          <Flex vertical gap="small">
            <Select
              showSearch
              allowClear
              value={selected()}
              placeholder={t("搜索城市或机场代码（如 SZX）", "Search city or IATA code (e.g. SZX)")}
              options={options}
              filterOption={filterByLabelOrCode}
              onSearch={setQuery}
              onChange={(v) => setSelected(v as string | undefined)}
              style={{ width: "300px" }}
            />
            <Typography.Text type="secondary">
              {t("搜索词：", "Search query: ")}
              {query() || t("（空）", "(empty)")} | {t("当前值：", "Value: ")}
              {selected() ?? t("无", "none")}
            </Typography.Text>
          </Flex>
        );
      },
    },
    {
      id: "multiple",
      title: { zh: "多选与标签数量折叠", en: "Multiple & maxTagCount" },
      description: {
        zh: 'mode="multiple" 支持多选，可配合 maxTagCount 与 maxTagPlaceholder 折叠溢出标签，并用 maxCount 限制最大选择数。',
        en: 'Use mode="multiple" with maxTagCount, maxTagPlaceholder, and maxCount to bound and collapse selected tags.',
      },
      code: `import { createSignal } from "solid-js";
import { Flex, Select, Typography, type SelectOptionType } from "sui";

const skillOptions: SelectOptionType[] = [
  { value: "solid", label: "SolidJS" },
  { value: "ts", label: "TypeScript" },
  { value: "vite", label: "Vite" },
  { value: "less", label: "Less" },
  { value: "vitest", label: "Vitest" },
  { value: "a11y", label: "Accessibility" },
];

export default function MultipleSelectDemo() {
  const [skills, setSkills] = createSignal<string[]>(["solid", "ts", "vite"]);

  return (
    <Flex vertical gap="middle">
      <Select
        mode="multiple"
        allowClear
        value={skills()}
        onChange={(v) => setSkills((v as string[]) ?? [])}
        maxTagCount={2}
        maxTagPlaceholder={(omitted) => \`+\${omitted.length} more\`}
        maxCount={4}
        placeholder="Select up to 4 skills"
        options={skillOptions}
        style={{ width: "340px" }}
      />
      <Typography.Text type="secondary">
        Selected ({skills().length}/4): {skills().join(", ") || "none"}
      </Typography.Text>
    </Flex>
  );
}`,
      render: () => {
        const skillOptions: SelectOptionType[] = [
          { value: "solid", label: "SolidJS" },
          { value: "ts", label: "TypeScript" },
          { value: "vite", label: "Vite" },
          { value: "less", label: "Less" },
          { value: "vitest", label: "Vitest" },
          { value: "a11y", label: "Accessibility" },
        ];
        const [skills, setSkills] = createSignal<string[]>(["solid", "ts", "vite"]);
        return (
          <Flex vertical gap="middle">
            <Select
              mode="multiple"
              allowClear
              value={skills()}
              onChange={(v) => setSkills((v as string[]) ?? [])}
              maxTagCount={2}
              maxTagPlaceholder={(omitted) => `+${omitted.length} ${t("项", "more")}`}
              maxCount={4}
              placeholder={t("最多选择 4 项技能", "Select up to 4 skills")}
              options={skillOptions}
              style={{ width: "340px" }}
            />
            <Typography.Text type="secondary">
              {t("已选", "Selected")} ({skills().length}/4):{" "}
              {skills().join(", ") || t("无", "none")}
            </Typography.Text>
          </Flex>
        );
      },
    },
    {
      id: "tags",
      title: { zh: "标签模式", en: "Tags Mode" },
      description: {
        zh: 'mode="tags" 允许用户输入预设选项之外的新标签并按回车创建，配合 tagRender 自定义标签外观。',
        en: 'mode="tags" lets users create custom entries not present in options, styled here with tagRender.',
      },
      code: `import { createSignal } from "solid-js";
import { Flex, Select, Tag, Typography, type SelectOptionType } from "sui";

const presetTags: SelectOptionType[] = [
  { value: "frontend", label: "frontend" },
  { value: "design-system", label: "design-system" },
  { value: "solidjs", label: "solidjs" },
  { value: "performance", label: "performance" },
];

export default function TagsSelectDemo() {
  const [tags, setTags] = createSignal<string[]>(["solidjs", "design-system"]);

  return (
    <Flex vertical gap="small">
      <Select
        mode="tags"
        allowClear
        value={tags()}
        onChange={(v) => setTags((v as string[]) ?? [])}
        placeholder="Type to add custom tags"
        options={presetTags}
        tagRender={({ label, closable, onClose }) => (
          <Tag
            color="blue"
            closable={closable}
            onClose={(e) => {
              e.preventDefault();
              onClose();
            }}
          >
            {label}
          </Tag>
        )}
        style={{ width: "360px" }}
      />
      <Typography.Text type="secondary">Tags: {tags().join(", ") || "none"}</Typography.Text>
    </Flex>
  );
}`,
      render: () => {
        const presetTags: SelectOptionType[] = [
          { value: "frontend", label: "frontend" },
          { value: "design-system", label: "design-system" },
          { value: "solidjs", label: "solidjs" },
          { value: "performance", label: "performance" },
        ];
        const [tags, setTags] = createSignal<string[]>(["solidjs", "design-system"]);
        return (
          <Flex vertical gap="small">
            <Select
              mode="tags"
              allowClear
              value={tags()}
              onChange={(v) => setTags((v as string[]) ?? [])}
              placeholder={t("输入并回车创建新标签", "Type to add custom tags")}
              options={presetTags}
              tagRender={({ label, closable, onClose }) => (
                <Tag
                  color="blue"
                  closable={closable}
                  onClose={(e) => {
                    e.preventDefault();
                    onClose();
                  }}
                >
                  {label}
                </Tag>
              )}
              style={{ width: "360px" }}
            />
            <Typography.Text type="secondary">
              {t("当前标签：", "Tags: ")}
              {tags().join(", ") || t("无", "none")}
            </Typography.Text>
          </Flex>
        );
      },
    },
    {
      id: "sizes-variants",
      title: { zh: "三种尺寸与四种变体", en: "Sizes & Variants" },
      description: {
        zh: "支持 small、middle、large 三种尺寸，以及 outlined、filled、borderless、underlined 四种视觉变体。",
        en: "Switch between small, middle, and large sizes and outlined, filled, borderless, and underlined variants.",
      },
      code: `import { createSignal } from "solid-js";
import { Flex, Radio, Select, Space } from "sui";

const options = [
  { value: "react", label: "React" },
  { value: "vue", label: "Vue" },
  { value: "solid", label: "SolidJS" },
];

export default function SelectSizesVariantsDemo() {
  const [size, setSize] = createSignal<"small" | "middle" | "large">("middle");

  return (
    <Flex vertical gap="middle">
      <Radio.Group
        value={size()}
        onChange={(e) => setSize(e.target.value as "small" | "middle" | "large")}
        optionType="button"
        options={[
          { label: "Large", value: "large" },
          { label: "Middle", value: "middle" },
          { label: "Small", value: "small" },
        ]}
      />
      <Space wrap size="small">
        <Select size={size()} variant="outlined" defaultValue="solid" options={options} style={{ width: "160px" }} />
        <Select size={size()} variant="filled" defaultValue="solid" options={options} style={{ width: "160px" }} />
        <Select size={size()} variant="borderless" defaultValue="solid" options={options} style={{ width: "160px" }} />
        <Select size={size()} variant="underlined" defaultValue="solid" options={options} style={{ width: "160px" }} />
      </Space>
    </Flex>
  );
}`,
      render: () => {
        const [size, setSize] = createSignal<"small" | "middle" | "large">("middle");
        const options = [
          { value: "react", label: "React" },
          { value: "vue", label: "Vue" },
          { value: "solid", label: "SolidJS" },
        ];
        return (
          <Flex vertical gap="middle">
            <Radio.Group
              value={size()}
              onChange={(e) => setSize(e.target.value as "small" | "middle" | "large")}
              optionType="button"
              options={[
                { label: "Large", value: "large" },
                { label: "Middle", value: "middle" },
                { label: "Small", value: "small" },
              ]}
            />
            <Space wrap size="small">
              <Select
                size={size()}
                variant="outlined"
                defaultValue="solid"
                options={options}
                style={{ width: "150px" }}
              />
              <Select
                size={size()}
                variant="filled"
                defaultValue="solid"
                options={options}
                style={{ width: "150px" }}
              />
              <Select
                size={size()}
                variant="borderless"
                defaultValue="solid"
                options={options}
                style={{ width: "150px" }}
              />
              <Select
                size={size()}
                variant="underlined"
                defaultValue="solid"
                options={options}
                style={{ width: "150px" }}
              />
            </Space>
          </Flex>
        );
      },
    },
    {
      id: "groups",
      title: { zh: "选项分组", en: "Option Groups" },
      description: {
        zh: "在 options 元素中嵌套 options 数组即可创建分组标题，搜索时自动保留命中的分组。",
        en: "Nest an options array inside any parent entry to group choices; search keeps matching group headers.",
      },
      code: `import { Select, type SelectOptionType } from "sui";

const groupedOptions: SelectOptionType[] = [
  {
    label: "Engineering",
    options: [
      { value: "linus", label: "Linus" },
      { value: "ryan", label: "Ryan" },
    ],
  },
  {
    label: "Design",
    options: [
      { value: "maya", label: "Maya" },
      { value: "claire", label: "Claire", disabled: true },
    ],
  },
];

export default function GroupedSelectDemo() {
  return (
    <Select
      showSearch
      defaultValue="ryan"
      options={groupedOptions}
      style={{ width: "240px" }}
    />
  );
}`,
      render: () => {
        const groupedOptions: SelectOptionType[] = [
          {
            label: t("研发团队", "Engineering"),
            options: [
              { value: "linus", label: "Linus" },
              { value: "ryan", label: "Ryan" },
            ],
          },
          {
            label: t("设计团队", "Design"),
            options: [
              { value: "maya", label: "Maya" },
              { value: "claire", label: t("Claire（请假）", "Claire (away)"), disabled: true },
            ],
          },
        ];
        return (
          <Select
            showSearch
            defaultValue="ryan"
            options={groupedOptions}
            style={{ width: "240px" }}
          />
        );
      },
    },
    {
      id: "option-render",
      title: { zh: "自定义选项与 labelInValue", en: "optionRender & labelInValue" },
      description: {
        zh: "使用 optionRender 渲染带图标与描述的富内容菜单，并通过 labelInValue 让受控值与 onChange 返回 { value, label } 对象。",
        en: "Customize dropdown rows with optionRender and receive { value, label } objects using labelInValue.",
      },
      code: `import { createSignal } from "solid-js";
import { Flex, Select, Typography, type LabeledValue, type SelectOptionType } from "sui";
import { GlobeIcon, PaletteIcon, UserIcon } from "_utils/icons";

const themeOptions: SelectOptionType[] = [
  { value: "system", label: "System", desc: "Follow OS preference", icon: "globe" },
  { value: "brand", label: "Daybreak Blue", desc: "#1677ff Ant primary", icon: "palette" },
  { value: "personal", label: "Personal", desc: "Workspace profile preset", icon: "user" },
];

export default function CustomOptionSelectDemo() {
  const [val, setVal] = createSignal<LabeledValue>({ value: "brand", label: "Daybreak Blue" });

  const renderIcon = (kind: unknown) => {
    if (kind === "globe") return <GlobeIcon size={14} />;
    if (kind === "palette") return <PaletteIcon size={14} />;
    return <UserIcon size={14} />;
  };

  return (
    <Flex vertical gap="small">
      <Select
        labelInValue
        value={val()}
        onChange={(v) => {
          if (v && typeof v === "object" && "value" in v) {
            setVal(v as LabeledValue);
          }
        }}
        options={themeOptions}
        optionRender={(option) => (
          <Flex align="center" gap="small">
            {renderIcon(option.icon)}
            <span>{option.label}</span>
            <Typography.Text type="secondary" style={{ "font-size": "12px" }}>
              {String(option.desc ?? "")}
            </Typography.Text>
          </Flex>
        )}
        labelRender={({ label, value }) => (
          <span>
            {label} ({String(value)})
          </span>
        )}
        style={{ width: "320px" }}
      />
      <Typography.Text type="secondary">
        labelInValue output: {JSON.stringify({ value: val().value, label: val().label })}
      </Typography.Text>
    </Flex>
  );
}`,
      render: () => {
        const themeOptions: SelectOptionType[] = [
          {
            value: "system",
            label: t("跟随系统", "System"),
            desc: t("自动匹配浅色/深色", "Follow OS preference"),
            icon: "globe",
          },
          {
            value: "brand",
            label: t("拂晓蓝", "Daybreak Blue"),
            desc: "#1677ff Ant primary",
            icon: "palette",
          },
          {
            value: "personal",
            label: t("个人配置", "Personal"),
            desc: t("工作区默认主题", "Workspace profile preset"),
            icon: "user",
          },
        ];
        const [val, setVal] = createSignal<LabeledValue>({
          value: "brand",
          label: t("拂晓蓝", "Daybreak Blue"),
        });
        return (
          <Flex vertical gap="small">
            <Select
              labelInValue
              value={val()}
              onChange={(v) => {
                if (v && typeof v === "object" && "value" in v) {
                  setVal(v as LabeledValue);
                }
              }}
              options={themeOptions}
              optionRender={(option) => (
                <Flex align="center" gap="small">
                  {renderOptionIcon(option.icon)}
                  <span>{option.label}</span>
                  <Typography.Text type="secondary" style={{ "font-size": "12px" }}>
                    {String(option.desc ?? "")}
                  </Typography.Text>
                </Flex>
              )}
              labelRender={({ label, value }) => (
                <span>
                  {label} ({String(value)})
                </span>
              )}
              style={{ width: "320px" }}
            />
            <Typography.Text type="secondary">
              {t("labelInValue 返回值：", "labelInValue output: ")}
              {JSON.stringify({ value: val().value, label: val().label })}
            </Typography.Text>
          </Flex>
        );
      },
    },
    {
      id: "status-states",
      title: { zh: "状态、前缀与清除", en: "Status / Disabled / Loading / Clear" },
      description: {
        zh: "通过 status 设置 error / warning 校验状态，并配合 prefix、loading、disabled 和 allowClear 表达完整表单态。",
        en: "Combine status (error/warning), prefix icons, loading, disabled, and allowClear for complete form states.",
      },
      code: `import { Flex, Select } from "sui";
import { SearchIcon } from "_utils/icons";

const options = [
  { value: "prod", label: "Production" },
  { value: "staging", label: "Staging" },
  { value: "dev", label: "Development" },
];

export default function SelectStatusDemo() {
  return (
    <Flex vertical gap="small" style={{ "max-width": "280px" }}>
      <Select status="error" placeholder="Error status" options={options} allowClear />
      <Select status="warning" defaultValue="staging" options={options} allowClear />
      <Select prefix={<SearchIcon size={14} />} defaultValue="prod" options={options} allowClear />
      <Select loading placeholder="Loading environments..." options={options} />
      <Select disabled defaultValue="dev" options={options} />
    </Flex>
  );
}`,
      render: () => {
        const options = [
          { value: "prod", label: t("生产环境", "Production") },
          { value: "staging", label: t("预发环境", "Staging") },
          { value: "dev", label: t("开发环境", "Development") },
        ];
        return (
          <Flex vertical gap="small" style={{ "max-width": "280px" }}>
            <Select
              status="error"
              placeholder={t("错误状态", "Error status")}
              options={options}
              allowClear
            />
            <Select status="warning" defaultValue="staging" options={options} allowClear />
            <Select
              prefix={<SearchIcon size={14} />}
              defaultValue="prod"
              options={options}
              allowClear
            />
            <Select
              loading
              placeholder={t("加载中...", "Loading environments...")}
              options={options}
            />
            <Select disabled defaultValue="dev" options={options} />
          </Flex>
        );
      },
    },
    {
      id: "popup-placement",
      title: { zh: "扩展菜单与弹出位置", en: "popupRender & Placement" },
      description: {
        zh: "使用 popupRender 在下拉菜单底部附加自定义新增操作，并可通过 placement 动态指定弹出方向。",
        en: "Extend the dropdown menu with popupRender to add items inline, and choose popup placement dynamically.",
      },
      code: `import { createSignal } from "solid-js";
import { Button, Divider, Flex, Input, Radio, Select, type SelectOptionType } from "sui";
import { PlusIcon } from "_utils/icons";

export default function SelectPopupPlacementDemo() {
  const [items, setItems] = createSignal<SelectOptionType[]>([
    { value: "jack", label: "Jack" },
    { value: "lucy", label: "Lucy" },
  ]);
  const [draft, setDraft] = createSignal("");
  const [placement, setPlacement] = createSignal<"topLeft" | "topRight" | "bottomLeft" | "bottomRight">("bottomLeft");

  const addItem = () => {
    const trimmed = draft().trim();
    if (!trimmed) return;
    setItems((prev) => [...prev, { value: trimmed.toLowerCase(), label: trimmed }]);
    setDraft("");
  };

  return (
    <Flex vertical gap="middle">
      <Radio.Group
        optionType="button"
        size="small"
        value={placement()}
        onChange={(e) => setPlacement(e.target.value as "topLeft" | "topRight" | "bottomLeft" | "bottomRight")}
        options={[
          { label: "topLeft", value: "topLeft" },
          { label: "topRight", value: "topRight" },
          { label: "bottomLeft", value: "bottomLeft" },
          { label: "bottomRight", value: "bottomRight" },
        ]}
      />
      <Select
        placement={placement()}
        placeholder="Custom dropdown menu"
        options={items()}
        style={{ width: "260px" }}
        popupRender={(menu) => (
          <>
            {menu}
            <Divider style={{ margin: "6px 0" }} />
            <Flex gap="small" style={{ padding: "0 4px 4px" }}>
              <Input
                size="small"
                placeholder="New item"
                value={draft()}
                onInput={(e) => setDraft(e.currentTarget.value)}
                onKeyDown={(e) => {
                  e.stopPropagation();
                  if (e.key === "Enter") addItem();
                }}
              />
              <Button type="text" size="small" icon={<PlusIcon size={13} />} onClick={addItem}>
                Add
              </Button>
            </Flex>
          </>
        )}
      />
    </Flex>
  );
}`,
      render: () => {
        const [items, setItems] = createSignal<SelectOptionType[]>([
          { value: "jack", label: "Jack" },
          { value: "lucy", label: "Lucy" },
        ]);
        const [draft, setDraft] = createSignal("");
        const [placement, setPlacement] = createSignal<
          "topLeft" | "topRight" | "bottomLeft" | "bottomRight"
        >("bottomLeft");
        const addItem = () => {
          const trimmed = draft().trim();
          if (!trimmed) return;
          setItems((prev) => [...prev, { value: trimmed.toLowerCase(), label: trimmed }]);
          setDraft("");
        };
        return (
          <Flex vertical gap="middle">
            <Radio.Group
              optionType="button"
              size="small"
              value={placement()}
              onChange={(e) =>
                setPlacement(
                  e.target.value as "topLeft" | "topRight" | "bottomLeft" | "bottomRight"
                )
              }
              options={[
                { label: "topLeft", value: "topLeft" },
                { label: "topRight", value: "topRight" },
                { label: "bottomLeft", value: "bottomLeft" },
                { label: "bottomRight", value: "bottomRight" },
              ]}
            />
            <Select
              placement={placement()}
              placeholder={t("打开菜单新增选项", "Custom dropdown menu")}
              options={items()}
              style={{ width: "260px" }}
              popupRender={(menu) => (
                <>
                  {menu}
                  <Divider style={{ margin: "6px 0" }} />
                  <Flex gap="small" style={{ padding: "0 4px 4px" }}>
                    <Input
                      size="small"
                      placeholder={t("输入新选项", "New item")}
                      value={draft()}
                      onInput={(e) => setDraft(e.currentTarget.value)}
                      onKeyDown={(e) => {
                        e.stopPropagation();
                        if (e.key === "Enter") addItem();
                      }}
                    />
                    <Button
                      type="text"
                      size="small"
                      icon={<PlusIcon size={13} />}
                      onClick={addItem}
                    >
                      {t("添加", "Add")}
                    </Button>
                  </Flex>
                </>
              )}
            />
          </Flex>
        );
      },
    },
    {
      id: "virtual",
      title: { zh: "大数据量虚拟滚动", en: "Virtual Scroll (1,500 items)" },
      description: {
        zh: "当过滤后的选项数超过 80 条且未关闭 virtual 时，Select 会自动开启固定 32px 行高的虚拟列表滚动，支持千级选项秒开与搜索。",
        en: "When more than 80 items are rendered and virtual is not false, Select automatically virtualizes the 32px-row list.",
      },
      code: `import { createSignal } from "solid-js";
import { Flex, Select, Typography, type SelectOptionType } from "sui";

const thousandOptions: SelectOptionType[] = Array.from({ length: 1500 }, (_, i) => ({
  value: \`item-\${i + 1}\`,
  label: \`Option #\${i + 1}\`,
}));

export default function VirtualSelectDemo() {
  const [selected, setSelected] = createSignal<string | undefined>("item-42");

  return (
    <Flex vertical gap="small">
      <Select
        showSearch
        allowClear
        listHeight={256}
        value={selected()}
        onChange={(v) => setSelected(v as string | undefined)}
        options={thousandOptions}
        placeholder="Search across 1,500 options"
        style={{ width: "280px" }}
      />
      <Typography.Text type="secondary">
        Total: {thousandOptions.length} options | Selected: {selected() ?? "none"}
      </Typography.Text>
    </Flex>
  );
}`,
      render: () => {
        const thousandOptions: SelectOptionType[] = Array.from({ length: 1500 }, (_, i) => ({
          value: `item-${i + 1}`,
          label: `${t("选项", "Option")} #${i + 1}`,
        }));
        const [selected, setSelected] = createSignal<string | undefined>("item-42");
        return (
          <Flex vertical gap="small">
            <Select
              showSearch
              allowClear
              listHeight={256}
              value={selected()}
              onChange={(v) => setSelected(v as string | undefined)}
              options={thousandOptions}
              placeholder={t("在 1,500 条选项中搜索", "Search across 1,500 options")}
              style={{ width: "280px" }}
            />
            <Typography.Text type="secondary">
              {t("总数：", "Total: ")}
              {thousandOptions.length} | {t("当前值：", "Selected: ")}
              {selected() ?? t("无", "none")}
            </Typography.Text>
          </Flex>
        );
      },
    },
  ],
  props: [
    {
      name: "allowClear",
      description: { zh: "显示清除按钮", en: "Show clear button when a value is selected" },
      type: "boolean",
      default: "false",
    },
    {
      name: "defaultOpen",
      description: { zh: "初始下拉菜单展开状态", en: "Initial open state of dropdown" },
      type: "boolean",
      default: "false",
    },
    {
      name: "defaultValue",
      description: { zh: "默认选中项", en: "Initial selected value" },
      type: "SelectValueRaw | SelectValueRaw[] | LabeledValue | LabeledValue[] | null",
      default: "-",
    },
    {
      name: "disabled",
      description: { zh: "禁用选择器", en: "Disable interaction" },
      type: "boolean",
      default: "false",
    },
    {
      name: "fieldNames",
      description: {
        zh: "自定义 options 中的 label、value、options 字段名",
        en: "Customize field keys for label, value, and nested options",
      },
      type: "SelectFieldNames",
      default: '{ label: "label", value: "value", options: "options" }',
    },
    {
      name: "filterOption",
      description: {
        zh: "是否按输入过滤选项；传 false 禁用内置过滤（适用于服务端搜索）",
        en: "Filter predicate or false to disable client filtering",
      },
      type: "boolean | ((input: string, option: SelectOptionType) => boolean)",
      default: "true",
    },
    {
      name: "getPopupContainer",
      description: { zh: "下拉菜单挂载节点", en: "Container node for the popup portal" },
      type: "(triggerNode?: HTMLElement) => HTMLElement",
      default: "document.body",
    },
    {
      name: "id",
      description: { zh: "搜索输入框元素 id", en: "Search input id attribute" },
      type: "string",
      default: "-",
    },
    {
      name: "labelInValue",
      description: {
        zh: "将选中值包装为 { value, label } 对象",
        en: "Wrap selected value(s) as { value, label } objects",
      },
      type: "boolean",
      default: "false",
    },
    {
      name: "labelRender",
      description: {
        zh: "单选模式下自定义已选中文本的渲染",
        en: "Customize selected value label in single mode",
      },
      type: "(props: { label: JSX.Element; value: SelectValueRaw }) => JSX.Element",
      default: "-",
    },
    {
      name: "listHeight",
      description: { zh: "下拉列表最大高度（px）", en: "Maximum height of option list in pixels" },
      type: "number",
      default: "256",
    },
    {
      name: "loading",
      description: { zh: "加载中状态（下拉内展示 Spin）", en: "Show loading spinner in dropdown" },
      type: "boolean",
      default: "false",
    },
    {
      name: "maxCount",
      description: {
        zh: "多选模式下允许选中的最大数量",
        en: "Maximum selectable items in multiple/tags mode",
      },
      type: "number",
      default: "-",
    },
    {
      name: "maxTagCount",
      description: {
        zh: "多选模式下最多展示的标签数",
        en: "Maximum visible tags before collapsing",
      },
      type: "number",
      default: "-",
    },
    {
      name: "maxTagPlaceholder",
      description: {
        zh: "隐藏标签时展示的占位渲染函数",
        en: "Custom renderer for omitted tag summary",
      },
      type: "(omitted: SelectOptionType[]) => JSX.Element",
      default: "(omitted) => `+ ${omitted.length} ...`",
    },
    {
      name: "mode",
      description: { zh: "选择模式", en: "Selection mode" },
      type: '"multiple" | "tags"',
      default: "-",
    },
    {
      name: "notFoundContent",
      description: { zh: "列表为空时显示的内容", en: "Content displayed when no options match" },
      type: "JSX.Element",
      default: "<Empty />",
    },
    {
      name: "open",
      description: { zh: "控制下拉菜单展开状态（受控）", en: "Controlled dropdown open state" },
      type: "boolean",
      default: "-",
    },
    {
      name: "optionRender",
      description: { zh: "自定义下拉菜单选项内容渲染", en: "Custom renderer for each option row" },
      type: "(option: SelectOptionType) => JSX.Element",
      default: "-",
    },
    {
      name: "options",
      description: {
        zh: "数据化配置选项内容；支持嵌套 options 分组",
        en: "Option array; supports nested options for grouping",
      },
      type: "SelectOptionType[]",
      default: "[]",
    },
    {
      name: "placeholder",
      description: { zh: "选择框占位内容", en: "Placeholder text or node" },
      type: "JSX.Element",
      default: "locale.placeholder",
    },
    {
      name: "placement",
      description: { zh: "下拉菜单弹出位置", en: "Popup placement relative to trigger" },
      type: "PopupPlacement",
      default: '"bottomLeft"',
    },
    {
      name: "popupMatchSelectWidth",
      description: {
        zh: "下拉菜单是否与选择框同宽；传数字可固定宽度",
        en: "Match trigger width, false for auto, or numeric pixel width",
      },
      type: "boolean | number",
      default: "true",
    },
    {
      name: "popupRender",
      description: { zh: "自定义下拉菜单容器渲染", en: "Wrap or extend dropdown menu JSX" },
      type: "(menu: JSX.Element) => JSX.Element",
      default: "-",
    },
    {
      name: "prefix",
      description: { zh: "选择框前缀节点", en: "Prefix content inside selector" },
      type: "JSX.Element",
      default: "-",
    },
    {
      name: "prefixCls",
      description: { zh: "自定义样式类前缀", en: "Custom CSS class prefix" },
      type: "string",
      default: '"s-select"',
    },
    {
      name: "searchValue",
      description: { zh: "受控搜索关键字", en: "Controlled search input string" },
      type: "string",
      default: "-",
    },
    {
      name: "showSearch",
      description: {
        zh: "单选时开启搜索（multiple / tags 默认开启，可设 false 关闭）",
        en: "Enable search input (auto-on in multiple/tags unless false)",
      },
      type: "boolean",
      default: "false",
    },
    {
      name: "size",
      description: { zh: "选择框尺寸", en: "Control size" },
      type: '"small" | "middle" | "large"',
      default: '"middle"',
    },
    {
      name: "status",
      description: { zh: "校验状态", en: "Validation status" },
      type: '"error" | "warning"',
      default: "-",
    },
    {
      name: "suffixIcon",
      description: { zh: "自定义右侧后缀图标", en: "Custom suffix icon" },
      type: "JSX.Element",
      default: "<ChevronDownIcon /> / <SearchIcon />",
    },
    {
      name: "tagRender",
      description: {
        zh: "自定义多选/标签模式下的 Tag 渲染",
        en: "Custom renderer for selected tags",
      },
      type: "(props: { label: JSX.Element; value: SelectValueRaw; closable: boolean; onClose: () => void }) => JSX.Element",
      default: "-",
    },
    {
      name: "tokenSeparators",
      description: {
        zh: "已声明于 SelectProps 类型，但当前源码尚未实现分隔符自动拆分",
        en: "Declared in SelectProps type; automatic delimiter splitting is not currently implemented",
      },
      type: "string[]",
      default: "-",
    },
    {
      name: "value",
      description: { zh: "当前选中条目（受控）", en: "Controlled selected value" },
      type: "SelectValueRaw | SelectValueRaw[] | LabeledValue | LabeledValue[] | null",
      default: "-",
    },
    {
      name: "variant",
      description: { zh: "形态变体", en: "Visual variant" },
      type: '"outlined" | "filled" | "borderless" | "underlined"',
      default: '"outlined"',
    },
    {
      name: "virtual",
      description: {
        zh: "是否启用虚拟滚动（设为 false 关闭；默认在选项数 > 80 时自动开启）",
        en: "Enable virtual scrolling (auto-enabled when filtered length > 80 unless false)",
      },
      type: "boolean",
      default: "true",
    },
    {
      name: "onBlur",
      description: { zh: "失焦回调", en: "Callback invoked on blur" },
      type: "(e: FocusEvent) => void",
      default: "-",
    },
    {
      name: "onChange",
      description: { zh: "选中值变化时触发", en: "Callback invoked when selection changes" },
      type: "(value: unknown, option?: SelectOptionType | SelectOptionType[]) => void",
      default: "-",
    },
    {
      name: "onClear",
      description: { zh: "点击清除按钮时触发", en: "Callback invoked when cleared" },
      type: "() => void",
      default: "-",
    },
    {
      name: "onDeselect",
      description: {
        zh: "多选模式下取消选中某项时触发",
        en: "Callback invoked when deselecting in multiple mode",
      },
      type: "(value: SelectValueRaw, option: SelectOptionType) => void",
      default: "-",
    },
    {
      name: "onOpenChange",
      description: {
        zh: "下拉菜单展开/收起时触发",
        en: "Callback invoked when dropdown visibility changes",
      },
      type: "(open: boolean) => void",
      default: "-",
    },
    {
      name: "onSearch",
      description: {
        zh: "搜索文本框输入变化时触发",
        en: "Callback invoked when search input changes",
      },
      type: "(value: string) => void",
      default: "-",
    },
    {
      name: "onSelect",
      description: { zh: "选中某一项时触发", en: "Callback invoked when an option is selected" },
      type: "(value: SelectValueRaw, option: SelectOptionType) => void",
      default: "-",
    },
    {
      name: "classes",
      description: { zh: "语义化插槽类名映射", en: "Semantic slot class names" },
      type: 'Partial<Record<"root" | "prefix" | "suffix" | "popup" | "item", string>>',
      default: "-",
    },
    {
      name: "styles",
      description: { zh: "语义化插槽内联样式映射", en: "Semantic slot inline styles" },
      type: 'Partial<Record<"root" | "prefix" | "suffix" | "popup" | "item", JSX.CSSProperties>>',
      default: "-",
    },
    {
      name: "class",
      description: { zh: "根元素自定义类名", en: "Additional class name on root element" },
      type: "string",
      default: "-",
    },
    {
      name: "style",
      description: { zh: "根元素自定义样式", en: "Additional inline style on root element" },
      type: "JSX.CSSProperties",
      default: "-",
    },
  ],
  extraTables: [
    {
      id: "select-option-type",
      title: { zh: "SelectOptionType", en: "SelectOptionType" },
      description: {
        zh: "options 数组中每个选项或分组的数据结构，允许挂载任意业务扩展字段供 optionRender / filterOption 使用。",
        en: "Shape of each option or group entry in options. Arbitrary extra fields are preserved for optionRender and filterOption.",
      },
      props: [
        {
          name: "disabled",
          description: { zh: "是否禁用该选项", en: "Disable this option" },
          type: "boolean",
          default: "false",
        },
        {
          name: "label",
          description: {
            zh: "选项显示内容或分组标题",
            en: "Displayed option label or group heading",
          },
          type: "JSX.Element",
          default: "-",
        },
        {
          name: "options",
          description: {
            zh: "子选项列表（存在时作为分组渲染）",
            en: "Child options; renders item as a group when provided",
          },
          type: "SelectOptionType[]",
          default: "-",
        },
        {
          name: "title",
          description: { zh: "原生 title 悬浮提示", en: "Native title attribute on option row" },
          type: "string",
          default: "-",
        },
        {
          name: "value",
          description: {
            zh: "选项唯一值（string | number）",
            en: "Option value (string | number)",
          },
          type: "SelectValueRaw",
          default: "-",
        },
        {
          name: "[key: string]",
          description: { zh: "自定义扩展字段", en: "Additional custom metadata fields" },
          type: "unknown",
          default: "-",
        },
      ],
    },
    {
      id: "select-field-names",
      title: { zh: "SelectFieldNames", en: "SelectFieldNames" },
      description: {
        zh: "自定义 options 数组中的键名映射。",
        en: "Override property names read from options objects.",
      },
      props: [
        {
          name: "label",
          description: { zh: "标签字段名", en: "Key used for displayed label" },
          type: "string",
          default: '"label"',
        },
        {
          name: "options",
          description: { zh: "分组子列表字段名", en: "Key used for nested group options" },
          type: "string",
          default: '"options"',
        },
        {
          name: "value",
          description: { zh: "选项值字段名", en: "Key used for option value" },
          type: "string",
          default: '"value"',
        },
      ],
    },
    {
      id: "select-labeled-value",
      title: { zh: "LabeledValue", en: "LabeledValue" },
      description: {
        zh: "开启 labelInValue 时受控值与 onChange 输出的对象格式。",
        en: "Object format returned and accepted when labelInValue is enabled.",
      },
      props: [
        {
          name: "value",
          description: { zh: "选项值", en: "Option raw value" },
          type: "SelectValueRaw",
          default: "-",
        },
        {
          name: "label",
          description: { zh: "显示标签", en: "Displayed label node" },
          type: "JSX.Element",
          default: "-",
        },
        {
          name: "disabled",
          description: { zh: "是否禁用", en: "Whether disabled" },
          type: "boolean",
          default: "-",
        },
      ],
    },
  ],
  semanticSlots: [
    {
      slot: "root",
      description: {
        zh: "选择框外层 combobox 容器（.s-select）",
        en: "Outer combobox container (.s-select)",
      },
    },
    {
      slot: "prefix",
      description: {
        zh: "左侧前缀容器（.s-select-prefix）",
        en: "Prefix slot wrapper (.s-select-prefix)",
      },
    },
    {
      slot: "suffix",
      description: {
        zh: "右侧后缀/箭头/清除按钮容器（.s-select-suffix）",
        en: "Suffix, arrow, and clear button wrapper (.s-select-suffix)",
      },
    },
    {
      slot: "popup",
      description: {
        zh: "弹出下拉菜单容器（.s-select-dropdown）",
        en: "Dropdown overlay container (.s-select-dropdown)",
      },
    },
    {
      slot: "item",
      description: {
        zh: "下拉列表中单个选项行（.s-select-item）",
        en: "Individual option row (.s-select-item)",
      },
    },
  ],
  designTokens: [
    {
      name: "--s-primary",
      description: {
        zh: "聚焦边框色与多选勾选图标色",
        en: "Focused border and multiple check icon color",
      },
      type: "color",
      default: "#1677ff / #1668dc",
    },
    {
      name: "--s-primary-hover",
      description: { zh: "悬浮边框色", en: "Hovered border color" },
      type: "color",
      default: "#4096ff / #3c89e8",
    },
    {
      name: "--s-primary-bg",
      description: { zh: "已选中选项行背景色", en: "Selected option row background" },
      type: "color",
      default: "#e6f4ff / #111a2c",
    },
    {
      name: "--s-control-outline",
      description: { zh: "聚焦光晕阴影色", en: "Focus halo ring color" },
      type: "color",
      default: "rgba(5,145,255,0.1) / rgba(5,145,255,0.18)",
    },
    {
      name: "--s-color-bg-container",
      description: { zh: "选择框默认背景色", en: "Default selector background" },
      type: "color",
      default: "#ffffff / #141414",
    },
    {
      name: "--s-color-bg-elevated",
      description: { zh: "下拉面板背景色", en: "Dropdown popup surface background" },
      type: "color",
      default: "#ffffff / #1f1f1f",
    },
    {
      name: "--s-color-bg-text-hover",
      description: {
        zh: "选项行悬浮与键盘高亮背景色",
        en: "Hovered and keyboard-active option row background",
      },
      type: "color",
      default: "rgba(0,0,0,0.06) / rgba(255,255,255,0.12)",
    },
    {
      name: "--s-color-border",
      description: { zh: "选择框边框色", en: "Default selector border color" },
      type: "color",
      default: "#d9d9d9 / #424242",
    },
    {
      name: "--s-control-height",
      description: { zh: "默认尺寸最小高度", en: "Default selector min-height" },
      type: "length",
      default: "32px",
    },
    {
      name: "--s-control-height-sm",
      description: { zh: "小尺寸最小高度", en: "Small selector min-height" },
      type: "length",
      default: "24px",
    },
    {
      name: "--s-control-height-lg",
      description: { zh: "大尺寸最小高度", en: "Large selector min-height" },
      type: "length",
      default: "40px",
    },
    {
      name: "--s-shadow-secondary",
      description: { zh: "下拉面板投影", en: "Dropdown popup shadow" },
      type: "shadow",
      default:
        "0 6px 16px 0 rgba(0, 0, 0, 0.08), 0 3px 6px -4px rgba(0, 0, 0, 0.12), 0 9px 28px 8px rgba(0, 0, 0, 0.05)",
    },
  ],
  faq: [
    {
      question: {
        zh: "为什么传入 <Select.Option> 子元素没有渲染选项？",
        en: "Why don't <Select.Option> JSX children appear in the dropdown?",
      },
      answer: {
        zh: "当前 Select 实现仅读取 options 属性。Select.Option 和 Select.OptGroup 作为空实现（return null）导出，请改用 options 数组（以及嵌套 options 实现分组）。",
        en: "The current Select implementation only reads props.options. Select.Option and Select.OptGroup are no-op stubs (return null); use the options array (and nested options for groups) instead.",
      },
    },
    {
      question: {
        zh: "虚拟滚动何时自动开启？",
        en: "When does virtual scrolling activate?",
      },
      answer: {
        zh: "只要过滤后的选项总数大于 80 条且未传入 virtual={false}，列表会自动切换到固定 32px 行高的虚拟渲染模式。",
        en: "Virtual rendering activates automatically whenever the filtered item count exceeds 80 and virtual is not explicitly set to false, assuming a fixed 32px row height.",
      },
    },
    {
      question: {
        zh: "tokenSeparators 生效吗？",
        en: "Does tokenSeparators split pasted text in tags mode?",
      },
      answer: {
        zh: "tokenSeparators 目前仅存在于 SelectProps 类型定义中，组件内部尚未实现自动拆分逻辑。如需多值粘贴拆分，请在 onSearch 中自行处理并更新受控 value。",
        en: "tokenSeparators is currently declared in SelectProps only and is not wired into input parsing. Handle delimiter splitting in onSearch and update controlled value if needed.",
      },
    },
  ],
};
