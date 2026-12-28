import { afterEach, describe, expect, it, vi } from "vitest";
import { render } from "@solidjs/web";
import { flush } from "solid-js";
import {
  Cascader,
  ColorPicker,
  DatePicker,
  Drawer,
  Dropdown,
  Form,
  Image,
  Listy,
  Masonry,
  Menu,
  Modal,
  Popconfirm,
  Popover,
  RangePicker,
  Select,
  Slider,
  Spin,
  Splitter,
  Statistic,
  Table,
  Tabs,
  TimePicker,
  Tooltip,
  Tour,
  Transfer,
  Tree,
  Upload,
  Watermark,
} from "@sui";

function mountOnce(factory: () => unknown) {
  const container = document.createElement("div");
  document.body.appendChild(container);
  const dispose = render(factory as never, container);
  flush();
  return () => {
    dispose();
    container.remove();
    flush();
  };
}

afterEach(() => {
  vi.useRealTimers();
  document
    .querySelectorAll(
      "[data-s-message-root],[data-s-notification-root],.s-popup,.s-wave,.s-modal-root,.s-drawer"
    )
    .forEach((el) => el.remove());
});

describe("Round 3 Memory & Performance Stress Suite", () => {
  it("20x mount/unmount stress loop across 28 heavy components leaves zero leaked portals/overlays/waves", () => {
    const initialBodyChildren = document.body.children.length;

    const factories: Array<() => unknown> = [
      () => (
        <Table
          dataSource={[{ key: "1", name: "Alice", age: 30 }]}
          columns={[{ title: "Name", dataIndex: "name", key: "name" }]}
          pagination={false}
        />
      ),
      () => (
        <Tree
          defaultExpandedKeys={["p"]}
          treeData={[{ key: "p", title: "Parent", children: [{ key: "c", title: "Child" }] }]}
        />
      ),
      () => <Select options={[{ value: "a", label: "Alpha" }]} />,
      () => <DatePicker />,
      () => <RangePicker />,
      () => <TimePicker />,
      () => (
        <Cascader options={[{ value: "a", label: "A", children: [{ value: "b", label: "B" }] }]} />
      ),
      () => <ColorPicker defaultValue="#1677ff" />,
      () => (
        <Modal open title="M" destroyOnHidden>
          Body
        </Modal>
      ),
      () => (
        <Drawer open title="D" destroyOnHidden>
          Body
        </Drawer>
      ),
      () => (
        <Tooltip title="Tip" open>
          <button type="button">Hover</button>
        </Tooltip>
      ),
      () => (
        <Popover content="Pop" open>
          <button type="button">Open</button>
        </Popover>
      ),
      () => (
        <Popconfirm title="Confirm?" open>
          <button type="button">Del</button>
        </Popconfirm>
      ),
      () => (
        <Dropdown menu={{ items: [{ key: "1", label: "One" }] }} open>
          <button type="button">Menu</button>
        </Dropdown>
      ),
      () => <Tabs items={[{ key: "1", label: "Tab 1", children: "Panel 1" }]} />,
      () => <Menu items={[{ key: "1", label: "Item 1" }]} />,
      () => <Upload />,
      () => (
        <Form initialValues={{ name: "sui" }}>
          <Form.Item name="name" label="Name">
            <input type="text" />
          </Form.Item>
        </Form>
      ),
      () => (
        <Watermark content="SUI">
          <div>Content</div>
        </Watermark>
      ),
      () => <Spin spinning percent={40} />,
      () => <Statistic.Timer type="countdown" value={Date.now() + 60_000} />,
      () => <Slider range defaultValue={[20, 60]} />,
      () => (
        <Transfer
          dataSource={[{ key: "1", title: "Item 1" }]}
          targetKeys={[]}
          render={(item) => item.title ?? item.key}
        />
      ),
      () => <Tour open={false} steps={[{ title: "Step 1", description: "Desc" }]} />,
      () => <Image src="data:image/gif;base64,R0lGODlhAQABAAAAACw=" alt="x" />,
      () => <Listy items={["A", "B", "C"]} itemRender={(item) => <div>{item}</div>} />,
      () => (
        <Masonry
          columns={2}
          items={[
            { key: "1", data: "One" },
            { key: "2", data: "Two" },
          ]}
          itemRender={(info) => <div>{info.data}</div>}
        />
      ),
      () => (
        <Splitter>
          <Splitter.Panel>Left</Splitter.Panel>
          <Splitter.Panel>Right</Splitter.Panel>
        </Splitter>
      ),
    ];

    for (let round = 0; round < 20; round++) {
      for (const factory of factories) {
        const unmount = mountOnce(factory);
        unmount();
      }
    }

    expect(document.body.querySelectorAll(".s-wave").length).toBe(0);
    expect(document.body.querySelectorAll(".s-modal-root").length).toBe(0);
    expect(document.body.querySelectorAll(".s-drawer").length).toBe(0);
    expect(document.body.querySelectorAll(".s-popup").length).toBe(0);
    expect(document.body.children.length).toBe(initialBodyChildren);
  });

  it("clears all pending timers/intervals cleanly on unmount", () => {
    vi.useFakeTimers();
    const disposeSpin = mountOnce(() => <Spin spinning percent="auto" />);
    const disposeTimer = mountOnce(() => (
      <Statistic.Timer type="countdown" value={Date.now() + 10_000} />
    ));
    disposeSpin();
    disposeTimer();
    expect(() => {
      vi.advanceTimersByTime(60_000);
      flush();
    }).not.toThrow();
  });

  it("handles large datasets cleanly without O(N²) stalls", () => {
    const t0 = performance.now();

    // Table 200 rows
    const tableData = Array.from({ length: 200 }, (_, i) => ({
      key: String(i),
      name: `User ${200 - i}`,
      age: 18 + (i % 40),
    }));
    const unmountTable = mountOnce(() => (
      <Table
        dataSource={tableData}
        columns={[
          {
            title: "Name",
            dataIndex: "name",
            key: "name",
            sorter: (a, b) => a.name.localeCompare(b.name),
          },
          { title: "Age", dataIndex: "age", key: "age" },
        ]}
        rowSelection={{ type: "checkbox" }}
        pagination={{ pageSize: 20 }}
      />
    ));
    unmountTable();

    // Select 500 options
    const selectOpts = Array.from({ length: 500 }, (_, i) => ({
      value: `opt-${i}`,
      label: `Option ${i}`,
    }));
    const unmountSelect = mountOnce(() => (
      <Select
        mode="multiple"
        options={selectOpts}
        defaultValue={selectOpts.slice(0, 50).map((o) => o.value)}
      />
    ));
    unmountSelect();

    // Tree 200 nodes
    const treeData = Array.from({ length: 20 }, (_, p) => ({
      key: `p-${p}`,
      title: `Parent ${p}`,
      children: Array.from({ length: 9 }, (_child, c) => ({
        key: `p-${p}-c-${c}`,
        title: `Child ${p}-${c}`,
      })),
    }));
    const unmountTree = mountOnce(() => <Tree checkable defaultExpandAll treeData={treeData} />);
    unmountTree();

    // Transfer 200 items
    const transferData = Array.from({ length: 200 }, (_, i) => ({
      key: String(i),
      title: `Item ${i}`,
    }));
    const unmountTransfer = mountOnce(() => (
      <Transfer
        dataSource={transferData}
        targetKeys={transferData.slice(0, 50).map((d) => d.key)}
        showSearch
        render={(item) => item.title ?? item.key}
      />
    ));
    unmountTransfer();

    const elapsed = performance.now() - t0;
    expect(elapsed).toBeLessThan(10_000);
  });
});
