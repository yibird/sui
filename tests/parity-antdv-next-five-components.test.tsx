import { afterEach, describe, expect, it, vi } from "vitest";
import { render } from "@solidjs/web";
import { createSignal, flush } from "solid-js";
import { ConfigProvider } from "../src/config-provider";
import { Menu } from "../src/menu";
import { Select } from "../src/select";
import { Cascader, type CascaderOption } from "../src/cascader";
import { Dropdown } from "../src/dropdown";
import { Table } from "../src/table";

const cleanups: Array<() => void> = [];

function mount(fn: () => unknown) {
  const container = document.createElement("div");
  document.body.appendChild(container);
  const dispose = render(fn as never, container);
  flush();
  const cleanup = () => {
    dispose();
    container.remove();
  };
  cleanups.push(cleanup);
  return { container, cleanup };
}

afterEach(() => {
  while (cleanups.length > 0) cleanups.pop()?.();
  document.body.innerHTML = "";
});

const sortByLabelDesc = (a: { label?: unknown }, b: { label?: unknown }) =>
  String(b.label ?? "").localeCompare(String(a.label ?? ""));

function makeCascaderTree(withJsx = false): CascaderOption[] {
  return [
    {
      value: "z",
      label: withJsx ? <strong data-jsx-lbl="1">Zhejiang</strong> : "Zhejiang",
      children: [
        { value: "hz", label: "Hangzhou" },
        { value: "nb", label: "Ningbo", disabled: true },
        { value: "wz", label: "Wenzhou" },
        { value: "jx", label: "Jiaxing" },
      ],
    },
  ];
}

function fireKey(target: EventTarget, key: string) {
  target.dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true }));
  flush();
}

function fireInput(el: HTMLInputElement, value: string) {
  el.value = value;
  el.dispatchEvent(new Event("input", { bubbles: true }));
  flush();
}

function fireMouseDown(target: EventTarget) {
  target.dispatchEvent(new MouseEvent("mousedown", { bubbles: true, cancelable: true }));
  flush();
}

describe("Antdv Next parity — Menu", () => {
  it("supports forceSubMenuRender, popup.root semantic slot, and suppresses stale controlled openKeys on inlineCollapsed", () => {
    const [collapsed, setCollapsed] = createSignal(false);
    const { container } = mount(() => (
      <Menu
        mode="inline"
        inlineCollapsed={collapsed()}
        openKeys={["sub1"]}
        forceSubMenuRender
        classes={{ popup: { root: "custom-popup-root" } }}
        styles={{ popup: { root: { "min-width": "220px" } } }}
        items={[
          { key: "home", label: "Home", title: "Home Title" },
          {
            key: "sub1",
            label: "Sub 1",
            children: [{ key: "child1", label: "Child 1" }],
          },
        ]}
      />
    ));

    // Collapse with controlled openKeys=["sub1"] — stale inline openKey must not pop out immediately
    setCollapsed(true);
    flush();

    const leaf = container.querySelector<HTMLElement>('[data-menu-key="home"]');
    expect(leaf?.getAttribute("title")).toBeNull();

    // forceSubMenuRender pre-renders popup content into document.body (hidden while closed)
    const popupUl = document.body.querySelector<HTMLElement>("ul.s-menu-popup.custom-popup-root");
    expect(popupUl).not.toBeNull();
    expect(popupUl?.style.minWidth).toBe("220px");
    expect(popupUl?.closest("[hidden]")).not.toBeNull();
  });

  it("wires declarative Menu.SubMenu + Menu.Item keyPath, extra, labelRender, and data-menu-key", () => {
    const onClick = vi.fn();
    const { container } = mount(() => (
      <Menu
        mode="inline"
        defaultOpenKeys={["s1"]}
        labelRender={(item) => (
          <span data-rendered="yes">{"label" in item ? item.label : null}</span>
        )}
        onClick={onClick}
      >
        <Menu.SubMenu key="s1" title="Section 1" rootClass="sub-root-cls">
          <Menu.Item key="leaf1" extra="⌘K">
            Leaf 1
          </Menu.Item>
        </Menu.SubMenu>
      </Menu>
    ));

    expect(container.querySelector("li.sub-root-cls")).not.toBeNull();
    const leaf = container.querySelector<HTMLElement>('[data-menu-key="leaf1"]');
    expect(leaf).not.toBeNull();
    expect(leaf?.querySelector('[data-rendered="yes"]')?.textContent).toBe("Leaf 1");
    expect(leaf?.querySelector(".s-menu-item-extra")?.textContent).toBe("⌘K");

    leaf!.click();
    flush();
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(onClick.mock.calls[0][0].keyPath).toEqual(["leaf1", "s1"]);
  });
});

describe("Antdv Next parity — Select", () => {
  it("notifies onSearch('') on select/Escape/clear, sorts within groups, and renders JSX placeholder + optionLabelProp + custom single selected icon", () => {
    const onSearch = vi.fn();
    const [searchVal, setSearchVal] = createSignal("a");
    const { container } = mount(() => (
      <ConfigProvider
        direction="rtl"
        select={{ autoComplete: "off", loadingIcon: <span data-cfg-spin="1">L</span> }}
      >
        <Select
          showSearch
          allowClear
          defaultOpen
          searchValue={searchVal()}
          onSearch={(v) => {
            onSearch(v);
            setSearchVal(v);
          }}
          placeholder={<span data-jsx-ph="1">Custom PH</span>}
          optionLabelProp="short"
          menuItemSelectedIcon={<span data-custom-check="1">✓</span>}
          filterSort={sortByLabelDesc}
          options={[
            {
              label: "Group 1",
              options: [
                { value: "a1", label: "Alpha", short: "ALP", title: "Alpha Title" },
                { value: "a2", label: "Amber", short: "AMB" },
              ],
            },
          ]}
        />
      </ConfigProvider>
    ));

    const input = container.querySelector<HTMLInputElement>("input.s-select-search-input")!;
    expect(input.getAttribute("autocomplete")).toBe("off");

    const dropdown = document.body.querySelector<HTMLElement>(".s-select-dropdown");
    expect(dropdown?.classList.contains("s-select-dropdown-rtl")).toBe(true);

    // filterSort sorts options inside the group descending: Amber before Alpha
    const optTexts = Array.from(dropdown!.querySelectorAll('[role="option"]')).map((n) =>
      n.textContent?.trim()
    );
    expect(optTexts).toEqual(["Amber", "Alpha"]);

    // Clicking Alpha selects it, uses optionLabelProp="short", sets title, and notifies onSearch("")
    fireMouseDown(dropdown!.querySelectorAll('[role="option"]')[1]);
    expect(onSearch).toHaveBeenCalledWith("");
    expect(searchVal()).toBe("");

    const selectedSpan = container.querySelector<HTMLElement>(".s-select-selection-item");
    expect(selectedSpan?.textContent).toBe("ALP");
    expect(selectedSpan?.getAttribute("title")).toBe("Alpha Title");

    // Reopen and verify custom menuItemSelectedIcon renders in single mode
    container.querySelector<HTMLElement>(".s-select")!.click();
    flush();
    expect(document.body.querySelector('[data-custom-check="1"]')).not.toBeNull();

    // Press Escape to close and clear search
    setSearchVal("am");
    flush();
    fireKey(container.querySelector<HTMLElement>(".s-select")!, "Escape");
    expect(searchVal()).toBe("");

    // Clear button clears value and reveals JSX placeholder overlay
    container.querySelector<HTMLElement>(".s-select-clear")!.click();
    flush();
    expect(container.querySelector('[data-jsx-ph="1"]')?.textContent).toBe("Custom PH");
  });
});

describe("Antdv Next parity — Cascader", () => {
  it("triggers loadData instead of selecting unloaded lazy parent checkbox", () => {
    const loadData = vi.fn();
    const onChange = vi.fn();
    const lazyOptions: CascaderOption[] = [
      { value: "lazy", label: "Lazy Node", isLeaf: false },
      { value: "leaf", label: "Leaf Node" },
    ];

    mount(() => (
      <Cascader
        multiple
        defaultOpen
        options={lazyOptions}
        loadData={loadData}
        onChange={onChange}
      />
    ));

    const lazyCheckbox = document.body.querySelector<HTMLInputElement>(
      '.s-cascader-menu-item input[type="checkbox"]'
    )!;
    lazyCheckbox.click();
    flush();
    expect(loadData).toHaveBeenCalledTimes(1);
    expect(onChange).not.toHaveBeenCalled();
  });

  it("shows disabled search entries, multiple search checkboxes, single dimmed label while open, maxCount, and JSX displayRender", () => {
    const onSearch = vi.fn();
    const onMultiChange = vi.fn();

    const { container } = mount(() => (
      <div>
        <div data-single>
          <Cascader
            showSearch
            defaultOpen
            defaultValue={["z", "hz"]}
            options={makeCascaderTree(true)}
            onSearch={onSearch}
          />
        </div>
        <div data-multi>
          <Cascader
            multiple
            showSearch
            maxCount={1}
            defaultOpen
            options={makeCascaderTree()}
            onChange={onMultiChange}
          />
        </div>
        <Cascader.Panel
          prefixCls="custom-casc"
          class="panel-extra"
          defaultValue={["z", "hz"]}
          options={makeCascaderTree()}
        />
      </div>
    ));

    // Single mode keeps dimmed selection-item while open & search is empty, with real JSX label
    const singleItem = container.querySelector("[data-single] .s-select-selection-item");
    expect(singleItem?.classList.contains("s-select-selection-item-open")).toBe(true);
    expect(singleItem?.querySelector('[data-jsx-lbl="1"]')?.textContent).toBe("Zhejiang");
    expect(singleItem?.textContent).not.toContain("[object Object]");

    // Type search in multi cascader -> disabled entry shown with disabled class, checkbox rendered
    const multiInput = container.querySelector<HTMLInputElement>(
      "[data-multi] input.s-select-search-input"
    )!;
    fireInput(multiInput, "o");

    const searchItems = Array.from(
      document.body.querySelectorAll<HTMLElement>(".s-cascader-search-list .s-cascader-menu-item")
    );
    const disabledItem = searchItems.find((el) =>
      el.classList.contains("s-cascader-menu-item-disabled")
    );
    expect(disabledItem).toBeDefined();
    expect(searchItems[0]?.querySelector('input[type="checkbox"]')).not.toBeNull();

    // Clicking disabled search item does nothing
    disabledItem!.click();
    flush();
    expect(onMultiChange).not.toHaveBeenCalled();

    // Clicking Hangzhou selects it; second item blocked by maxCount=1
    const hzItem = searchItems.find((el) => el.textContent?.includes("Hangzhou"));
    hzItem!.click();
    flush();
    expect(onMultiChange).toHaveBeenCalledTimes(1);

    fireInput(multiInput, "Wenzhou");
    const wzItem = document.body.querySelector<HTMLElement>(
      ".s-cascader-search-list .s-cascader-menu-item"
    );
    wzItem!.click();
    flush();
    expect(onMultiChange).toHaveBeenCalledTimes(1);

    // Cascader.Panel honors prefixCls, class, and defaultValue
    const panel = container.querySelector(".custom-casc-menus.panel-extra");
    expect(panel).not.toBeNull();
    expect(panel?.querySelector(".custom-casc-menu-item-selected")).not.toBeNull();
  });
});

describe("Antdv Next parity — Dropdown", () => {
  it("keeps multi-select menu open on click, supports forceRender, ArrowDown open, Escape focus return, and Dropdown.Button href/aria/no-duplicate-root", () => {
    const onOpenChange = vi.fn();
    const { container } = mount(() => (
      <ConfigProvider dropdown={{ classes: { root: "cfg-dd-root" } }}>
        <div>
          <Dropdown
            forceRender
            trigger="click"
            onOpenChange={onOpenChange}
            menu={{
              theme: "dark",
              selectable: true,
              multiple: true,
              items: [
                { key: "1", label: "Opt 1" },
                { key: "2", label: "Opt 2" },
              ],
            }}
          >
            <button type="button" data-dd-trigger>
              Actions
            </button>
          </Dropdown>

          <Dropdown.Button
            href="https://example.com"
            target="_blank"
            menu={{ items: [{ key: "a", label: "A" }] }}
          >
            Link Action
          </Dropdown.Button>
        </div>
      </ConfigProvider>
    ));

    // forceRender mounts closed dropdown menu in DOM
    const darkMenu = document.body.querySelector<HTMLElement>(".s-dropdown-menu-dark");
    expect(darkMenu).not.toBeNull();
    expect(darkMenu?.closest("[hidden]")).not.toBeNull();

    // ArrowDown opens dropdown
    const triggerBtn = container.querySelector<HTMLButtonElement>("[data-dd-trigger]")!;
    triggerBtn.focus();
    fireKey(triggerBtn, "ArrowDown");
    expect(onOpenChange).toHaveBeenLastCalledWith(true, { source: "trigger" });

    // Clicking an item in selectable+multiple menu keeps it open
    const firstItem = darkMenu!.querySelector<HTMLElement>('[data-menu-key="1"]')!;
    firstItem.focus();
    firstItem.click();
    flush();
    expect(darkMenu?.closest("[hidden]")).toBeNull();

    // Escape closes and restores focus to trigger button
    fireKey(document, "Escape");
    expect(onOpenChange).toHaveBeenLastCalledWith(false, { source: "trigger" });
    expect(document.activeElement).toBe(triggerBtn);

    // Dropdown.Button href/target, aria attributes, and no duplicate cfg-dd-root on popup
    const linkBtn = container.querySelector<HTMLAnchorElement>('a[href="https://example.com"]');
    expect(linkBtn?.getAttribute("target")).toBe("_blank");
    const menuToggle = container.querySelector<HTMLButtonElement>(
      '.s-dropdown-button button[aria-haspopup="menu"]'
    )!;
    expect(menuToggle.getAttribute("aria-expanded")).toBe("false");
    menuToggle.click();
    flush();
    expect(menuToggle.getAttribute("aria-expanded")).toBe("true");
    // Only SpaceCompact (and the first Dropdown's popup) has cfg-dd-root — Dropdown.Button's popup does not
    const buttonPopups = Array.from(document.body.querySelectorAll(".s-dropdown")).filter(
      (el) => !el.querySelector(".s-dropdown-menu-dark")
    );
    expect(buttonPopups[0]?.classList.contains("cfg-dd-root")).toBe(false);
  });
});

describe("Antdv Next parity — Table", () => {
  it("keeps page 2 selection keys consistent when rowKey is omitted, supports fixed selection/expand, columnTitle render fn, onRow attrs, ellipsis th, static columns, filter reset, and async defaultExpandAllRows", () => {
    const onRowClick = vi.fn();
    const [rows, setRows] = createSignal<Array<{ name: string; detail: string }>>([]);
    const pageData = Array.from({ length: 12 }, (_, idx) => ({
      name: `User ${idx + 1}`,
      detail: `Detail ${idx + 1}`,
    }));

    expect(Table.EXPAND_COLUMN).toBeDefined();
    expect(Table.SELECTION_COLUMN).toBeDefined();

    const { container } = mount(() => (
      <Table
        dataSource={rows()}
        pagination={{ pageSize: 5 }}
        rowSelection={{
          fixed: true,
          columnTitle: (node) => <span data-sel-title="1">{node}</span>,
        }}
        expandable={{
          fixed: true,
          defaultExpandAllRows: true,
          expandedRowRender: (r) => <div data-exp-row>{r.detail}</div>,
        }}
        onRow={(r) => ({
          class: "custom-row-cls",
          style: { "font-weight": "500" },
          "data-user": r.name,
          onClick: onRowClick,
        })}
        columns={[
          {
            title: "Name",
            dataIndex: "name",
            ellipsis: true,
            filters: [
              { text: "User 1", value: "User 1" },
              { text: "User 2", value: "User 2" },
            ],
            defaultFilteredValue: ["User 1"],
            filterResetToDefaultFilteredValue: true,
            onFilter: (v, r) => r.name === v,
          },
        ]}
      />
    ));

    // Async data arrives -> defaultExpandAllRows expands rows once
    setRows(pageData);
    flush();
    expect(container.querySelector("[data-exp-row]")?.textContent).toBe("Detail 1");

    // Header ellipsis, columnTitle render function, fixed selection & expand columns
    expect(container.querySelector("th.s-table-cell-ellipsis")).not.toBeNull();
    expect(container.querySelector('[data-sel-title="1"]')).not.toBeNull();
    expect(
      container.querySelector("th.s-table-selection-column.s-table-cell-fix-left")
    ).not.toBeNull();
    expect(
      container.querySelector("th.s-table-row-expand-icon-cell.s-table-cell-fix-left-last")
    ).not.toBeNull();

    // onRow merges class, style, data-* attributes and chains click
    const firstRow = container.querySelector<HTMLTableRowElement>("tbody tr.custom-row-cls")!;
    expect(firstRow.getAttribute("data-user")).toBe("User 1");
    expect(firstRow.style.fontWeight).toBe("500");
    firstRow.click();
    flush();
    expect(onRowClick).toHaveBeenCalledTimes(1);

    // FilterDropdown Reset stays enabled when filterResetToDefaultFilteredValue is set and draft is emptied
    container.querySelector<HTMLButtonElement>(".s-table-filter-trigger")!.click();
    flush();
    const filterCb = document.body.querySelector<HTMLInputElement>(
      '.s-table-filter-item input[type="checkbox"]'
    )!;
    filterCb.click();
    flush();
    const filterBtns = document.body.querySelectorAll<HTMLButtonElement>(
      ".s-table-filter-btns button"
    );
    const resetBtn = filterBtns[0]!;
    const confirmBtn = filterBtns[1]!;
    expect(resetBtn.disabled).toBe(false);

    // Confirm empty filter so all 12 rows are visible, then navigate to page 2 and select row 0 without rowKey
    confirmBtn.click();
    flush();

    const page2Btn =
      container.querySelector<HTMLElement>('.s-pagination-item[title="2"]') ??
      Array.from(container.querySelectorAll<HTMLElement>(".s-pagination-item")).find(
        (el) => el.textContent?.trim() === "2"
      );
    expect(page2Btn).toBeDefined();
    page2Btn!.click();
    flush();

    const page2FirstCheckbox = container.querySelector<HTMLInputElement>(
      'tbody tr td.s-table-selection-column input[type="checkbox"]'
    )!;
    page2FirstCheckbox.click();
    flush();
    expect(page2FirstCheckbox.checked).toBe(true);
    expect(
      container.querySelector("tbody tr.s-table-row-selected")?.getAttribute("data-user")
    ).toBe("User 6");
  });
});
