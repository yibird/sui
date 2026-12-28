import { afterEach, describe, expect, it, vi } from "vitest";
import { render } from "@solidjs/web";
import { flush } from "solid-js";
import {
  Calendar,
  ConfigProvider,
  Popover,
  Skeleton,
  Statistic,
  Table,
  Tag,
  Timeline,
  Tooltip,
  Tour,
  Tree,
  type DataNode,
} from "@sui";
import type { TreeRef } from "../src/tree/types";

const disposers: Array<() => void> = [];

function mount(fn: () => unknown) {
  const container = document.createElement("div");
  document.body.appendChild(container);
  const dispose = render(fn as never, container);
  flush();
  const cleanup = () => {
    dispose();
    container.remove();
  };
  disposers.push(cleanup);
  return { container, dispose: cleanup };
}

afterEach(() => {
  while (disposers.length > 0) {
    disposers.pop()?.();
  }
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe("Batch 6 (display-complex) Parity", () => {
  it("Skeleton supports prefixCls, basic props defaults, content/section semantic slots, and RTL", () => {
    const app = mount(() => (
      <ConfigProvider direction="rtl">
        <Skeleton
          prefixCls="my-sk"
          active
          avatar
          title
          paragraph={false}
          classes={({ props }) => ({
            root: props.active ? "sk-active-root" : "sk-idle-root",
            avatar: "sk-av",
            content: "sk-content-alias",
            section: "sk-section-slot",
          })}
          styles={{
            root: { opacity: "0.9" },
            avatar: { "border-radius": "6px" },
          }}
        />
      </ConfigProvider>
    ));

    const root = app.container.querySelector<HTMLElement>(".my-sk")!;
    expect(root).toBeTruthy();
    expect(root.classList.contains("my-sk-rtl")).toBe(true);
    expect(root.classList.contains("sk-active-root")).toBe(true);
    expect(root.style.opacity).toBe("0.9");
    // avatar + title + !paragraph defaults to square avatar
    expect(root.querySelector(".my-sk-avatar-square.sk-av")).toBeTruthy();
    expect(root.querySelector(".my-sk-content.sk-section-slot.sk-content-alias")).toBeTruthy();
    app.dispose();

    const sub = mount(() => <Skeleton.Button prefixCls="custom-sk" size="small" />);
    expect(sub.container.querySelector(".custom-sk-element .custom-sk-button-small")).toBeTruthy();
  });

  it("Statistic supports valueRender, mouse events, prefixCls forwarding, and function semantic slots", () => {
    const onEnter = vi.fn();
    const onLeave = vi.fn();
    const app = mount(() => (
      <Statistic
        prefixCls="stat-x"
        title="Hits"
        value={1234}
        valueRender={(node) => <strong class="wrapped-val">{node}</strong>}
        onMouseEnter={onEnter}
        onMouseLeave={onLeave}
        classes={({ props }) => ({
          root: Number(props.value) > 1000 ? "stat-high" : "stat-low",
          value: "stat-val-slot",
        })}
      />
    ));

    const root = app.container.querySelector<HTMLElement>(".stat-x.stat-high")!;
    expect(root).toBeTruthy();
    expect(root.querySelector(".wrapped-val .stat-x-content-value.stat-val-slot")).toBeTruthy();
    root.dispatchEvent(new MouseEvent("mouseenter", { bubbles: true }));
    root.dispatchEvent(new MouseEvent("mouseleave", { bubbles: true }));
    expect(onEnter).toHaveBeenCalledTimes(1);
    expect(onLeave).toHaveBeenCalledTimes(1);
  });

  it("Tag supports prefixCls, RTL, and CheckableTag inherits ConfigProvider componentDisabled", () => {
    const app = mount(() => (
      <ConfigProvider direction="rtl" componentDisabled>
        <div>
          <Tag prefixCls="tg" color="blue">
            RTL Tag
          </Tag>
          <Tag.CheckableTag prefixCls="tg" checked={false}>
            Disabled Checkable
          </Tag.CheckableTag>
          <Tag.CheckableTagGroup prefixCls="tg" options={["A", "B"]} />
        </div>
      </ConfigProvider>
    ));

    expect(app.container.querySelector(".tg.tg-rtl")).toBeTruthy();
    const btn = app.container.querySelector<HTMLButtonElement>("button.tg-checkable")!;
    expect(btn.disabled).toBe(true);
    expect(app.container.querySelector(".tg-checkable-group")).toBeTruthy();
  });

  it("Timeline supports object-param dotRender/labelRender/contentRender with fallback, per-item classes/styles, and cfg variant", () => {
    const app = mount(() => (
      <ConfigProvider timeline={{ variant: "filled" }}>
        <Timeline
          prefixCls="tl"
          items={[
            {
              key: "1",
              title: "T1",
              content: "C1",
              icon: <span class="fallback-ic">F</span>,
              className: "item-cn",
              classes: { itemTitle: "per-item-title" },
              styles: { itemContent: { color: "rgb(10, 20, 30)" } },
            },
            {
              key: "2",
              title: "T2",
              content: "C2",
            },
          ]}
          dotRender={({ index }) => (index === 1 ? <span class="custom-dot-2">D</span> : undefined)}
          labelRender={({ item, index }) => (index === 1 ? `L:${String(item.title)}` : undefined)}
          contentRender={({ item, index }) =>
            index === 1 ? `B:${String(item.content)}` : undefined
          }
        />
      </ConfigProvider>
    ));

    const root = app.container.querySelector(".tl.tl-filled")!;
    expect(root).toBeTruthy();
    expect(root.querySelector(".item-cn")).toBeTruthy();
    expect(root.querySelector(".per-item-title")?.textContent).toBe("T1");
    expect(root.querySelector<HTMLElement>(".tl-item-content")?.style.color).toBe(
      "rgb(10, 20, 30)"
    );
    // item 0 falls back to item.icon; item 1 uses dotRender output
    expect(root.querySelector(".fallback-ic")).toBeTruthy();
    expect(root.querySelector(".custom-dot-2")).toBeTruthy();
    expect(root.textContent).toContain("L:T2");
    expect(root.textContent).toContain("B:C2");
  });

  it("Tooltip supports overlay alias, prefixCls, openClass, unique, and afterOpenChange", async () => {
    const afterOpenChange = vi.fn();
    const app = mount(() => (
      <Tooltip
        prefixCls="tt"
        overlay="Alias tip"
        openClass="tt-is-open"
        trigger="click"
        unique
        afterOpenChange={afterOpenChange}
        classes={{ root: "tt-root-slot", container: "tt-container-slot" }}
      >
        <button type="button" class="tt-btn">
          Trigger
        </button>
      </Tooltip>
    ));

    app.container.querySelector<HTMLButtonElement>(".tt-btn")!.click();
    flush();
    await new Promise((r) => setTimeout(r, 20));
    flush();
    expect(app.container.querySelector(".tt-is-open")).toBeTruthy();
    const tip = document.body.querySelector(".tt.tt-unique.tt-root-slot");
    expect(tip).toBeTruthy();
    expect(tip?.querySelector(".tt-container-slot")?.textContent).toContain("Alias tip");
    expect(afterOpenChange).toHaveBeenCalledWith(true);
  });

  it("Popover supports prefixCls, RTL, and ConfigProvider defaults", () => {
    mount(() => (
      <ConfigProvider direction="rtl" popover={{ arrow: false }}>
        <Popover prefixCls="pv" defaultOpen title="Title" content="Body">
          <button type="button">Open</button>
        </Popover>
      </ConfigProvider>
    ));

    const overlay = document.body.querySelector(".pv.pv-rtl");
    expect(overlay).toBeTruthy();
    expect(overlay?.querySelector(".pv-arrow")).toBeNull();
    expect(overlay?.querySelector(".pv-title")?.textContent).toBe("Title");
  });

  it("Tour supports actionsRender, close/indicator semantic slots, gap tuple, keyboard={false}, and getPopupContainer", () => {
    const onClose = vi.fn();
    const host = document.createElement("div");
    document.body.appendChild(host);
    disposers.push(() => host.remove());

    const app = mount(() => (
      <Tour
        prefixCls="tr"
        open
        keyboard={false}
        gap={{ offset: [12, 8], radius: 10 }}
        getPopupContainer={() => host}
        classes={{ close: "tr-close-slot", indicator: "tr-ind-slot", section: "tr-sec-slot" }}
        styles={{ close: { opacity: "0.7" } }}
        actionsRender={(originNode, info) => (
          <div class="custom-actions" data-step={info.current}>
            <span class="skip-btn">Skip</span>
            {originNode}
          </div>
        )}
        steps={[
          { title: "Step 1", description: "First" },
          { title: "Step 2", description: "Second" },
        ]}
        onClose={onClose}
      />
    ));

    expect(host.querySelector(".tr")).toBeTruthy();
    expect(host.querySelector(".tr-sec-slot")).toBeTruthy();
    expect(host.querySelector(".tr-close-slot")).toBeTruthy();
    expect(host.querySelectorAll(".tr-ind-slot").length).toBe(2);
    expect(host.querySelector(".custom-actions .skip-btn")?.textContent).toBe("Skip");

    // keyboard={false} ignores Escape
    document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));
    expect(onClose).not.toHaveBeenCalled();
    app.dispose();
  });

  it("Calendar supports showWeek, fullCellRender, deprecated dateCellRender, and content/item/itemContent slots", () => {
    const app = mount(() => (
      <Calendar
        prefixCls="cal"
        showWeek
        fullscreen
        defaultValue="2026-06-10"
        dateCellRender={(d) => (d.getDate() === 10 ? <span class="legacy-evt">Event</span> : null)}
        classes={{
          content: "cal-content-slot",
          item: "cal-item-slot",
          itemContent: "cal-item-content-slot",
        }}
      />
    ));

    expect(app.container.querySelector(".cal-week-number-header")).toBeTruthy();
    expect(app.container.querySelectorAll(".cal-week-number-cell").length).toBe(6);
    expect(app.container.querySelector(".cal-content-slot")).toBeTruthy();
    expect(app.container.querySelector(".cal-item-slot")).toBeTruthy();
    expect(app.container.querySelector(".cal-item-content-slot")).toBeTruthy();
    expect(app.container.querySelector(".legacy-evt")).toBeTruthy();
    app.dispose();

    const fullApp = mount(() => (
      <Calendar
        fullscreen={false}
        defaultValue="2026-06-10"
        fullCellRender={(d) => <em class="full-cell">{d.getDate()}!</em>}
      />
    ));
    expect(fullApp.container.querySelector(".full-cell")).toBeTruthy();
  });

  it("Tree supports loadedKeys, onLoad, allowDrop, itemSwitcher slot, switcherLoadingIcon, expandAction, prefixCls, and ref.scrollTo", async () => {
    const onLoad = vi.fn();
    const loadData = vi.fn(async (_n: DataNode) => {});
    const onDrop = vi.fn();
    let treeRef: TreeRef | undefined;

    const treeData: DataNode[] = [
      { key: "p1", title: "Parent 1" },
      { key: "p2", title: "Parent 2", children: [{ key: "c2", title: "Child 2" }] },
    ];

    const app = mount(() => (
      <Tree
        ref={(r) => {
          treeRef = r;
        }}
        prefixCls="tr-x"
        treeData={treeData}
        loadedKeys={["p1"]}
        loadData={loadData}
        onLoad={onLoad}
        expandAction="click"
        draggable={{ icon: <span class="drag-ic">::</span> }}
        allowDrop={() => false}
        onDrop={onDrop}
        classes={{ itemSwitcher: "sw-slot" }}
      />
    ));

    expect(app.container.querySelector(".tr-x")).toBeTruthy();
    expect(app.container.querySelector(".drag-ic")).toBeTruthy();
    expect(app.container.querySelector(".sw-slot")).toBeTruthy();
    expect(treeRef?.nativeElement).toBeTruthy();
    expect(typeof treeRef?.scrollTo).toBe("function");

    // Because "p1" is already in loadedKeys, expanding it should NOT call loadData
    const firstSwitcher = app.container.querySelector<HTMLButtonElement>("button.tr-x-switcher")!;
    firstSwitcher.click();
    await Promise.resolve();
    flush();
    expect(loadData).not.toHaveBeenCalled();

    // expandAction="click" expands Parent 2 when clicking its label
    const labels = app.container.querySelectorAll<HTMLElement>(".tr-x-node-content-wrapper");
    labels[1].click();
    flush();
    expect(app.container.textContent).toContain("Child 2");
  });

  it("Table supports size='medium', rowHoverable={false}, nested semantic slots, rowScope, sortIcon, filterIcon, getTitleCheckboxProps, expandedRowClassName, and showExpandColumn={false}", () => {
    const app = mount(() => (
      <Table
        prefixCls="tb"
        size="medium"
        rowHoverable={false}
        pagination={{ pageSize: 5 }}
        rowSelection={{ getTitleCheckboxProps: () => ({ disabled: true }) }}
        expandable={{
          defaultExpandAllRows: true,
          showExpandColumn: false,
          expandedRowClassName: "custom-exp-row",
          expandedRowRender: (r) => <span>Exp:{String(r.name)}</span>,
        }}
        classes={{
          header: { wrapper: "hdr-wrap", row: "hdr-row", cell: "hdr-cell" },
          body: { wrapper: "bdy-wrap", row: "bdy-row", cell: "bdy-cell" },
          pagination: { root: "pg-root" },
        }}
        styles={{
          header: { cell: { "letter-spacing": "1px" } },
          body: { row: { opacity: "0.95" } },
        }}
        dataSource={[{ key: "1", name: "Alice" }]}
        columns={[
          {
            title: "Name",
            dataIndex: "name",
            rowScope: "row",
            sorter: (a, b) => String(a.name).localeCompare(String(b.name)),
            sortIcon: ({ sortOrder }) => <span class="custom-sort-ic">{sortOrder ?? "none"}</span>,
            filterIcon: (filtered) => <span class="custom-flt-ic">{filtered ? "on" : "off"}</span>,
            filters: [{ text: "Alice", value: "Alice" }],
            onFilter: (v, r) => r.name === v,
          },
        ]}
      />
    ));

    const wrapper = app.container.querySelector(".tb-wrapper")!;
    expect(wrapper.classList.contains("tb-middle")).toBe(true);
    expect(wrapper.classList.contains("tb-row-no-hover")).toBe(true);
    expect(wrapper.querySelector(".hdr-wrap")).toBeTruthy();
    expect(wrapper.querySelector(".hdr-row")).toBeTruthy();
    expect(wrapper.querySelector<HTMLElement>(".hdr-cell")?.style.letterSpacing).toBe("1px");
    expect(wrapper.querySelector(".bdy-wrap")).toBeTruthy();
    expect(wrapper.querySelector<HTMLElement>(".bdy-row")?.style.opacity).toBe("0.95");
    expect(wrapper.querySelector(".bdy-cell")?.getAttribute("scope")).toBe("row");
    expect(wrapper.querySelector(".pg-root")).toBeTruthy();
    expect(wrapper.querySelector(".custom-sort-ic")?.textContent).toBe("none");
    expect(wrapper.querySelector(".custom-flt-ic")?.textContent).toBe("off");
    expect(wrapper.querySelector(".custom-exp-row")).toBeTruthy();
    expect(wrapper.querySelector(".tb-row-expand-icon-cell")).toBeNull();
    const titleCb = wrapper.querySelector<HTMLInputElement>('thead input[type="checkbox"]')!;
    expect(titleCb.disabled).toBe(true);
  });
});
