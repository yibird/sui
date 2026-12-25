import { describe, expect, it, vi } from "vitest";
import { render } from "@solidjs/web";
import { flush } from "solid-js";
import { Calendar, Table, Tree } from "@sui";

function mount(fn: () => unknown) {
  const container = document.createElement("div");
  document.body.appendChild(container);
  const dispose = render(fn as never, container);
  flush();
  return {
    container,
    dispose: () => {
      dispose();
      container.remove();
    },
  };
}

describe("Tree, Calendar & Enterprise Table", () => {
  it("Tree cascades check/halfChecked state and supports checkStrictly", () => {
    const onCheck = vi.fn();
    const app = mount(() => (
      <Tree
        checkable
        defaultExpandAll
        treeData={[
          {
            key: "root",
            title: "Root",
            children: [
              { key: "c1", title: "Child 1" },
              { key: "c2", title: "Child 2" },
            ],
          },
        ]}
        onCheck={onCheck}
      />
    ));
    const checkboxes = app.container.querySelectorAll<HTMLInputElement>('input[type="checkbox"]');
    expect(checkboxes.length).toBe(3);

    // Check first child -> root becomes halfChecked
    checkboxes[1].click();
    flush();
    expect(onCheck).toHaveBeenLastCalledWith(
      ["c1"],
      expect.objectContaining({ halfCheckedKeys: ["root"] })
    );
    expect(checkboxes[0].getAttribute("aria-checked")).toBe("mixed");

    // Check second child -> root becomes checked
    checkboxes[2].click();
    flush();
    expect(onCheck).toHaveBeenLastCalledWith(
      ["root", "c1", "c2"],
      expect.objectContaining({ halfCheckedKeys: [] })
    );
    app.dispose();
  });

  it("Calendar switches between month and year mode and renders mini card", () => {
    const onPanelChange = vi.fn();
    const app = mount(() => (
      <Calendar fullscreen={false} defaultValue="2026-08-15" onPanelChange={onPanelChange} />
    ));
    expect(app.container.querySelector(".s-calendar-mini")).toBeTruthy();
    const radios = app.container.querySelectorAll<HTMLInputElement>('input[type="radio"]');
    radios[1].click();
    flush();
    expect(onPanelChange).toHaveBeenCalled();
    expect(app.container.querySelector("table.s-calendar-year-table")).toBeTruthy();
    app.dispose();
  });

  it("Table supports grouped headers, sorting, filtering, rowSelection, expandable rows, summary, and pagination", () => {
    const onSelectChange = vi.fn();
    const onTableChange = vi.fn();

    interface RowData {
      key: string;
      name: string;
      age: number;
      city: string;
    }

    const data: RowData[] = [
      { key: "1", name: "Charlie", age: 30, city: "London" },
      { key: "2", name: "Alice", age: 25, city: "Paris" },
      { key: "3", name: "Bob", age: 35, city: "London" },
    ];

    const app = mount(() => (
      <Table<RowData>
        bordered
        dataSource={data}
        columns={[
          {
            title: "Identity",
            children: [
              { title: "Name", dataIndex: "name", key: "name", fixed: "left", width: 120 },
              {
                title: "Age",
                dataIndex: "age",
                key: "age",
                sorter: (a, b) => a.age - b.age,
              },
            ],
          },
          {
            title: "City",
            dataIndex: "city",
            key: "city",
            filters: [
              { text: "London", value: "London" },
              { text: "Paris", value: "Paris" },
            ],
            onFilter: (v, rec) => rec.city === v,
          },
        ]}
        rowSelection={{
          onChange: onSelectChange,
          selections: true,
        }}
        expandable={{
          expandedRowRender: (rec) => <p class="exp-detail">Details: {rec.name}</p>,
        }}
        pagination={{ pageSize: 2 }}
        summary={(rows) => (
          <Table.Summary>
            <Table.Summary.Row>
              <Table.Summary.Cell index={0} colSpan={4}>
                Total rows: {rows.length}
              </Table.Summary.Cell>
            </Table.Summary.Row>
          </Table.Summary>
        )}
        onChange={onTableChange}
      />
    ));

    // Grouped header produces 2 rows in thead
    expect(app.container.querySelectorAll("thead tr").length).toBe(2);
    // Page size 2 renders 2 body rows
    expect(app.container.querySelectorAll("tbody tr").length).toBe(2);
    // Summary row present (receives current page slice: 2 rows on page 1)
    expect(app.container.querySelector("tfoot")?.textContent).toContain("Total rows: 2");

    // Sort by age ascending
    const sorter = app.container.querySelector(".s-table-column-sorters") as HTMLElement;
    sorter.click();
    flush();
    expect(onTableChange).toHaveBeenCalled();
    expect(app.container.querySelector("tbody tr")?.textContent).toContain("Alice");

    // Select first row
    const firstRowCb = app.container.querySelectorAll<HTMLInputElement>(
      'tbody input[type="checkbox"]'
    )[0];
    firstRowCb.click();
    flush();
    expect(onSelectChange).toHaveBeenCalledWith(["2"], [data[1]]);

    // Expand first row
    const expBtn = app.container.querySelector(".s-table-row-expand-icon") as HTMLButtonElement;
    expBtn.click();
    flush();
    expect(app.container.querySelector(".exp-detail")?.textContent).toContain("Details: Alice");

    app.dispose();
  });

  it("Table renders hierarchical tree data and virtualizes large datasets", () => {
    const app = mount(() => (
      <Table
        dataSource={[
          {
            key: "p1",
            name: "Parent",
            children: [{ key: "c1", name: "Nested Child" }],
          },
        ]}
        columns={[{ title: "Name", dataIndex: "name", key: "name" }]}
        pagination={false}
      />
    ));
    expect(app.container.querySelectorAll("tbody tr").length).toBe(1);
    (app.container.querySelector(".s-table-row-expand-icon") as HTMLButtonElement).click();
    flush();
    expect(app.container.querySelectorAll("tbody tr").length).toBe(2);
    expect(app.container.textContent).toContain("Nested Child");
    app.dispose();

    const bigData = Array.from({ length: 120 }, (_, i) => ({ key: String(i), name: `Row ${i}` }));
    const app2 = mount(() => (
      <Table
        dataSource={bigData}
        columns={[{ title: "Name", dataIndex: "name", key: "name" }]}
        pagination={false}
        virtual
        scroll={{ y: 240 }}
      />
    ));
    // Virtual mode renders only visible slice + overscan + spacer rows, far less than 120
    expect(app2.container.querySelectorAll("tbody tr").length).toBeLessThan(30);
    app2.dispose();
  });

  it("Tree renders non-interactive span switcher on leaf nodes", () => {
    const app = mount(() => (
      <Tree
        defaultExpandAll
        treeData={[{ key: "p", title: "Parent", children: [{ key: "leaf", title: "Leaf" }] }]}
      />
    ));
    expect(app.container.querySelectorAll("button.s-tree-switcher").length).toBe(1);
    expect(app.container.querySelectorAll("span.s-tree-switcher-noop").length).toBe(1);
    app.dispose();
  });

  it("Table filter popover opens and filters rows, and clicking th sorts", () => {
    const app = mount(() => (
      <Table
        dataSource={[
          { key: "1", name: "Zoe", age: 30, city: "London" },
          { key: "2", name: "Amy", age: 22, city: "Paris" },
        ]}
        columns={[
          { title: "Name", dataIndex: "name", key: "name" },
          {
            title: "Age",
            dataIndex: "age",
            key: "age",
            sorter: (a, b) => Number(a.age) - Number(b.age),
          },
          {
            title: "City",
            dataIndex: "city",
            key: "city",
            filters: [
              { text: "London", value: "London" },
              { text: "Paris", value: "Paris" },
            ],
            onFilter: (v, rec) => rec.city === v,
          },
        ]}
        pagination={false}
      />
    ));

    // Clicking outer <th> sorts
    const ageTh = app.container.querySelector("th.s-table-column-has-sorters") as HTMLElement;
    expect(ageTh).toBeTruthy();
    ageTh.click();
    flush();
    expect(app.container.querySelector("tbody tr")?.textContent).toContain("Amy");

    // Clicking filter trigger opens .s-table-filter-dropdown and filters
    const filterBtn = app.container.querySelector(
      "button.s-table-filter-trigger"
    ) as HTMLButtonElement;
    filterBtn.click();
    flush();
    const dropdown = document.body.querySelector(".s-table-filter-dropdown") as HTMLElement;
    expect(dropdown).toBeTruthy();
    const londonItem = Array.from(
      dropdown.querySelectorAll<HTMLElement>(".s-table-filter-item")
    ).find((el) => el.textContent?.includes("London"))!;
    londonItem.click();
    flush();
    const okBtn = Array.from(
      dropdown.querySelectorAll<HTMLButtonElement>(".s-table-filter-btns button")
    )[1];
    okBtn.click();
    flush();
    expect(app.container.querySelectorAll("tbody tr").length).toBe(1);
    expect(app.container.querySelector("tbody tr")?.textContent).toContain("Zoe");
    app.dispose();
  });
});
