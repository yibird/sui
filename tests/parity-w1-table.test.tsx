import fs from "node:fs";
import path from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { render } from "@solidjs/web";
import { flush } from "solid-js";
import { ConfigProvider, Table, zhCN } from "@sui";

const ROOT_DIR = path.resolve(import.meta.dirname, "..");
const TABLE_LESS_PATH = path.join(ROOT_DIR, "src", "table", "style", "index.less");
const TABLE_DEMO_PATH = path.join(ROOT_DIR, "site", "demos", "components", "table.tsx");

function readTableLess(): string {
  return fs.readFileSync(TABLE_LESS_PATH, "utf8").replace(/@\{prefix\}/g, "s");
}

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
  return { container, dispose: cleanup };
}

afterEach(() => {
  while (cleanups.length > 0) {
    cleanups.pop()?.();
  }
  document.body.querySelectorAll(".s-popup, .s-popover").forEach((el) => el.remove());
  vi.restoreAllMocks();
});

describe("W1-1 Table Parity vs antdv-next.com", () => {
  it("1. applies .s-table-cell to every th/td and .s-table-column-sort to both th and td of active sorted column", () => {
    const { container } = mount(() => (
      <Table
        pagination={false}
        dataSource={[
          { key: "1", name: "Alice", age: 30, address: "NYC" },
          { key: "2", name: "Bob", age: 25, address: "LA" },
        ]}
        columns={[
          { title: "Name", dataIndex: "name", key: "name" },
          {
            title: "Age",
            dataIndex: "age",
            key: "age",
            defaultSortOrder: "descend",
            sorter: (a, b) => a.age - b.age,
          },
          { title: "Address", dataIndex: "address", key: "address" },
        ]}
      />
    ));

    const allThs = Array.from(container.querySelectorAll<HTMLElement>("thead th"));
    const allTds = Array.from(container.querySelectorAll<HTMLElement>("tbody td"));
    expect(allThs.length).toBe(3);
    expect(allTds.length).toBe(6);
    for (const th of allThs) {
      expect(th.classList.contains("s-table-cell")).toBe(true);
    }
    for (const td of allTds) {
      expect(td.classList.contains("s-table-cell")).toBe(true);
    }

    // Initially Age (index 1) is sorted descending
    expect(allThs[0].classList.contains("s-table-column-sort")).toBe(false);
    expect(allThs[1].classList.contains("s-table-column-sort")).toBe(true);
    expect(allThs[2].classList.contains("s-table-column-sort")).toBe(false);

    const rows = Array.from(container.querySelectorAll("tbody tr"));
    expect(rows.length).toBe(2);
    for (const tr of rows) {
      const cells = Array.from(tr.querySelectorAll("td"));
      expect(cells[0].classList.contains("s-table-column-sort")).toBe(false);
      expect(cells[1].classList.contains("s-table-column-sort")).toBe(true);
      expect(cells[2].classList.contains("s-table-column-sort")).toBe(false);
    }

    // Click Age header: default cycle ["ascend", "descend", null] -> clears sort on click 1, ascend on click 2
    allThs[1].click();
    flush();
    expect(allThs[1].classList.contains("s-table-column-sort")).toBe(false);
    expect(container.querySelectorAll("tbody tr td.s-table-column-sort").length).toBe(0);

    allThs[1].click();
    flush();
    expect(allThs[1].classList.contains("s-table-column-sort")).toBe(true);
    expect(container.querySelectorAll("tbody tr td.s-table-column-sort").length).toBe(2);

    // Verify LESS references semantic tokens backed by light/dark definitions in tokens.less
    const less = readTableLess();
    const tokens = fs.readFileSync(path.join(ROOT_DIR, "src", "style", "tokens.less"), "utf8");
    expect(less).toContain("--s-table-header-sort-active-bg: var(--s-table-border-color);");
    expect(less).toContain("--s-table-body-sort-bg: var(--s-table-header-bg);");
    expect(tokens).toContain("#f0f0f0");
    expect(tokens).toContain("#303030");
    expect(tokens).toContain("#fafafa");
    expect(tokens).toContain("#1d1d1d");
    expect(less).toContain(".s-table-tbody > tr > td.s-table-column-sort");
    expect(less).toContain("background: var(--s-table-body-sort-bg);");
    expect(less).toContain("background: var(--s-table-header-sort-active-bg);");
    expect(less).not.toContain("background: var(--s-color-fill-quaternary);");
  });

  it("2. uses 32px default checkbox-only selection column, 60px with selections dropdown, and inline hit-friendly trigger", () => {
    const simpleApp = mount(() => (
      <Table
        pagination={false}
        dataSource={[{ key: "1", name: "Alice" }]}
        columns={[{ title: "Name", dataIndex: "name" }]}
        rowSelection={{}}
      />
    ));
    const simpleSelTh = simpleApp.container.querySelector<HTMLElement>(
      "thead th.s-table-selection-column"
    )!;
    const simpleSelTd = simpleApp.container.querySelector<HTMLElement>(
      "tbody td.s-table-selection-column"
    )!;
    expect(simpleSelTh.classList.contains("s-table-cell")).toBe(true);
    expect(simpleSelTd.classList.contains("s-table-cell")).toBe(true);
    expect(simpleSelTh.style.width).toBe("32px");
    simpleApp.dispose();

    const dropdownApp = mount(() => (
      <Table
        pagination={false}
        dataSource={[{ key: "1", name: "Alice" }]}
        columns={[{ title: "Name", dataIndex: "name" }]}
        rowSelection={{
          selections: [Table.SELECTION_ALL, Table.SELECTION_INVERT],
        }}
      />
    ));
    const ddSelTh = dropdownApp.container.querySelector<HTMLElement>(
      "thead th.s-table-selection-column"
    )!;
    expect(ddSelTh.style.width).toBe("60px");
    expect(
      ddSelTh.querySelector(
        ".s-table-selection .s-table-selection-extra .s-table-selection-extra-trigger"
      )
    ).toBeTruthy();

    const less = readTableLess();
    expect(less).toMatch(/\.s-table-selection-column\s*\{[^}]*width:\s*32px;/s);
    expect(less).toMatch(
      /\.s-table-selection-extra\s*\{[^}]*position:\s*absolute;[^}]*inset-inline-start:\s*calc\(100%\s*\+\s*2px\);[^}]*z-index:\s*2;[^}]*pointer-events:\s*auto;/s
    );
    expect(less).toMatch(
      /\.s-table-selection-extra-trigger\s*\{[^}]*min-width:\s*16px;[^}]*height:\s*22px;[^}]*pointer-events:\s*auto;/s
    );
  });

  it("3. removes popover padding on filter dropdown, adds Select All header in filterMode='tree', and sizes Reset button cleanly", () => {
    const warnSpy = vi.spyOn(console, "warn").mockImplementation(() => {});
    const { container } = mount(() => (
      <ConfigProvider locale={zhCN}>
        <Table
          pagination={false}
          dataSource={[
            { key: "1", name: "Alice", dept: "Frontend" },
            { key: "2", name: "Bob", dept: "Backend" },
            { key: "3", name: "Carol", dept: "Design" },
          ]}
          columns={[
            { title: "Name", dataIndex: "name" },
            {
              title: "Dept",
              dataIndex: "dept",
              filterMode: "tree",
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
              ],
              onFilter: (v, r) => r.dept === v,
            },
          ]}
        />
      </ConfigProvider>
    ));

    const filterBtn = container.querySelector<HTMLButtonElement>("button.s-table-filter-trigger")!;
    filterBtn.click();
    flush();

    const popover = document.body.querySelector<HTMLElement>(".s-table-filter-popover");
    expect(popover).toBeTruthy();
    const inner = popover!.querySelector<HTMLElement>(".s-popover-inner")!;
    expect(inner.style.padding).toBe("0px");

    const checkAllRow = popover!.querySelector<HTMLElement>(".s-table-filter-dropdown-checkall");
    expect(checkAllRow).toBeTruthy();
    expect(checkAllRow!.textContent).toContain("全选");
    const checkAllInput = checkAllRow!.querySelector<HTMLInputElement>("input[type='checkbox']")!;
    expect(checkAllInput.checked).toBe(false);
    expect(checkAllInput.indeterminate).toBe(false);

    // Click Select All -> checks all nodes and OK filters cleanly
    checkAllInput.click();
    flush();
    expect(checkAllInput.checked).toBe(true);

    // Uncheck Select All -> clears all
    checkAllInput.click();
    flush();
    expect(checkAllInput.checked).toBe(false);

    // Check Design only -> Select All becomes indeterminate
    const treeCheckboxes = Array.from(
      popover!.querySelectorAll<HTMLInputElement>(".s-tree input[type='checkbox']")
    );
    treeCheckboxes[treeCheckboxes.length - 1].click();
    flush();
    expect(checkAllInput.checked).toBe(false);
    expect(checkAllInput.indeterminate).toBe(true);

    const less = readTableLess();
    expect(less).toContain(".s-table-filter-popover .s-popover-inner");
    expect(less).toMatch(/\.s-table-filter-btns\s*\{[^}]*\.s-btn-link\s*\{[^}]*height:\s*24px;/s);

    const warns = warnSpy.mock.calls.flat().map(String).join("\n");
    expect(warns).not.toContain("STRICT_READ_UNTRACKED");
  });

  it("4. renders 16x16 expand icons with collapsed/expanded classes and tree table indent-level-N spans", () => {
    const expApp = mount(() => (
      <Table
        pagination={false}
        dataSource={[
          { key: "1", name: "Alice", detail: "Info A" },
          { key: "2", name: "Bob", detail: "Info B" },
        ]}
        columns={[{ title: "Name", dataIndex: "name" }]}
        expandable={{
          expandedRowRender: (r) => <p>{r.detail}</p>,
        }}
      />
    ));

    const expCellTh = expApp.container.querySelector<HTMLElement>(
      "thead th.s-table-row-expand-icon-cell"
    )!;
    const expCellTd = expApp.container.querySelector<HTMLElement>(
      "tbody td.s-table-row-expand-icon-cell"
    )!;
    expect(expCellTh.classList.contains("s-table-cell")).toBe(true);
    expect(expCellTd.classList.contains("s-table-cell")).toBe(true);

    const btn = expApp.container.querySelector<HTMLButtonElement>(
      "button.s-table-row-expand-icon"
    )!;
    expect(btn.classList.contains("s-table-row-expand-icon-collapsed")).toBe(true);
    expect(btn.classList.contains("s-table-row-expand-icon-expanded")).toBe(false);
    expect(btn.getAttribute("aria-expanded")).toBe("false");

    btn.click();
    flush();
    expect(btn.classList.contains("s-table-row-expand-icon-expanded")).toBe(true);
    expect(btn.classList.contains("s-table-row-expand-icon-collapsed")).toBe(false);
    expect(btn.getAttribute("aria-expanded")).toBe("true");
    const expandedTd = expApp.container.querySelector<HTMLElement>("tr.s-table-expanded-row > td")!;
    expect(expandedTd.classList.contains("s-table-cell")).toBe(true);
    expApp.dispose();

    const treeApp = mount(() => (
      <Table
        pagination={false}
        dataSource={[
          {
            key: "p1",
            name: "Parent",
            children: [
              {
                key: "c1",
                name: "Child Leaf",
              },
            ],
          },
          { key: "l2", name: "Root Leaf" },
        ]}
        columns={[{ title: "Name", dataIndex: "name" }]}
        expandable={{ defaultExpandAllRows: true, indentSize: 20 }}
      />
    ));

    const indents = Array.from(
      treeApp.container.querySelectorAll<HTMLElement>(".s-table-row-indent")
    );
    expect(indents.length).toBe(3);
    expect(indents[0].classList.contains("indent-level-0")).toBe(true);
    expect(indents[1].classList.contains("indent-level-1")).toBe(true);
    expect(indents[1].style.getPropertyValue("padding-inline-start")).toBe("20px");
    expect(indents[2].classList.contains("indent-level-0")).toBe(true);

    const rows = Array.from(treeApp.container.querySelectorAll("tbody tr"));
    expect(rows[0].querySelector(".s-table-row-expand-icon-expanded")).toBeTruthy();
    expect(rows[1].querySelector(".s-table-row-expand-icon-spaced")).toBeTruthy();
    expect(rows[2].querySelector(".s-table-row-expand-icon-spaced")).toBeTruthy();

    const less = readTableLess();
    expect(less).toMatch(/\.s-table-row-expand-icon\s*\{[^}]*width:\s*16px;[^}]*height:\s*16px;/s);
    expect(less).toMatch(
      /&:focus:not\(:focus-visible\)\s*\{[^}]*border-color:\s*var\(--s-color-border\);/s
    );
  });

  it("5. keeps header background on fixed header cells instead of container white", () => {
    const less = readTableLess();
    expect(less).toMatch(
      /\.s-table-thead > tr > th\.s-table-cell-fix-left,\s*\.s-table-thead > tr > th\.s-table-cell-fix-right\s*\{[^}]*background:\s*var\(--s-table-header-bg\);/s
    );
  });

  it("6. supports page-level sticky header pinning with offsetHeader and updates #sticky demo", () => {
    const pageSticky = mount(() => (
      <Table
        sticky={{ offsetHeader: 64 }}
        pagination={false}
        dataSource={[{ key: "1", name: "Row 1" }]}
        columns={[{ title: "Name", dataIndex: "name" }]}
      />
    ));
    const wrapper = pageSticky.container.querySelector<HTMLElement>(".s-table-wrapper")!;
    expect(wrapper.classList.contains("s-table-sticky-header")).toBe(true);
    expect(wrapper.classList.contains("s-table-sticky-page")).toBe(true);
    expect(wrapper.style.getPropertyValue("--s-table-sticky-offset")).toBe("64px");
    pageSticky.dispose();

    const scrollSticky = mount(() => (
      <Table
        sticky={{ offsetHeader: 0 }}
        scroll={{ y: 180 }}
        pagination={false}
        dataSource={[{ key: "1", name: "Row 1" }]}
        columns={[{ title: "Name", dataIndex: "name" }]}
      />
    ));
    const scrollWrapper = scrollSticky.container.querySelector<HTMLElement>(".s-table-wrapper")!;
    expect(scrollWrapper.classList.contains("s-table-sticky-header")).toBe(true);
    expect(scrollWrapper.classList.contains("s-table-sticky-page")).toBe(false);

    const less = readTableLess();
    expect(less).toMatch(
      /\.s-table-sticky-page\s*\{\s*\.s-table-container\s*\{\s*overflow:\s*visible;/s
    );

    const demoSrc = fs.readFileSync(TABLE_DEMO_PATH, "utf8");
    const stickyIdx = demoSrc.indexOf('id: "sticky"');
    const stickySlice = demoSrc.slice(stickyIdx, stickyIdx + 800);
    expect(stickySlice).toContain("sticky={{ offsetHeader: 64 }}");
    expect(stickySlice).not.toContain("scroll={{ y: 180 }}");
  });

  it("7. keeps valid :has/:not CSS selector syntax and sets summary cell font-weight to 400", () => {
    const less = readTableLess();
    const hasLine = less.match(/\.s-table:has\([^\r\n]+/)?.[0] ?? "";
    expect(hasLine).toBe(".s-table:has(> .s-table-summary:not(.s-table-summary-fixed))");
    const opens = (hasLine.match(/\(/g) ?? []).length;
    const closes = (hasLine.match(/\)/g) ?? []).length;
    expect(opens).toBe(closes);
    expect(opens).toBe(2);

    expect(less).toMatch(/\.s-table-summary > tr > td\s*\{[^}]*font-weight:\s*400;/s);
    expect(less).not.toMatch(/\.s-table-summary > tr > td\s*\{[^}]*font-weight:\s*500;/s);
  });

  it("8. renders compact .s-table-placeholder/.s-table-cell empty row for simple custom emptyText and updates #custom-empty demo", () => {
    const { container } = mount(() => (
      <Table
        pagination={false}
        dataSource={[]}
        columns={[{ title: "Name", dataIndex: "name" }]}
        locale={{ emptyText: "No matching records" }}
      />
    ));

    const tr = container.querySelector("tbody tr.s-table-placeholder");
    expect(tr).toBeTruthy();
    const td = tr!.querySelector("td.s-table-cell");
    expect(td).toBeTruthy();
    expect(td!.textContent).toBe("No matching records");
    expect(td!.querySelector(".s-empty")).toBeNull();

    const demoSrc = fs.readFileSync(TABLE_DEMO_PATH, "utf8");
    const emptyIdx = demoSrc.indexOf('id: "custom-empty"');
    const emptySlice = demoSrc.slice(emptyIdx, emptyIdx + 700);
    expect(emptySlice).toContain('emptyText: t("暂无匹配记录", "No matching records")');
    expect(emptySlice).not.toContain("<Empty");
  });
});
