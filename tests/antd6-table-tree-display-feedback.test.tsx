import fs from "node:fs";
import path from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { render } from "@solidjs/web";
import { createSignal, flush } from "solid-js";
import {
  Alert,
  Avatar,
  Badge,
  Calendar,
  Card,
  Collapse,
  ConfigProvider,
  Descriptions,
  Drawer,
  Empty,
  Image,
  message,
  Segmented,
  Skeleton,
  Spin,
  Table,
  Tag,
  Tree,
  Watermark,
  zhCN,
  type DataNode,
} from "@sui";

const ROOT_DIR = path.resolve(import.meta.dirname, "..");
const COMPONENTS_DIR = path.join(ROOT_DIR, "components");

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

function readLess(relPath: string): string {
  return fs.readFileSync(path.join(COMPONENTS_DIR, relPath), "utf8").replace(/@\{prefix\}/g, "s");
}

function collectLessFiles(dir: string): string[] {
  const out: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...collectLessFiles(full));
    else if (entry.name.endsWith(".less")) out.push(full);
  }
  return out;
}

function mockViewport(matchedQuery: string) {
  window.matchMedia = (query: string) =>
    ({
      matches: query === matchedQuery,
      media: query,
      onchange: null,
      addListener: () => {},
      removeListener: () => {},
      addEventListener: () => {},
      removeEventListener: () => {},
      dispatchEvent: () => false,
    }) as MediaQueryList;
}

afterEach(() => {
  while (disposers.length > 0) {
    disposers.pop()?.();
  }
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe("Ant Design 6 — Table", () => {
  interface TreeRow {
    key: string;
    name: string;
    children?: TreeRow[];
  }

  const treeRows: TreeRow[] = [
    {
      key: "p1",
      name: "Parent 1",
      children: [
        { key: "c1", name: "Child 1" },
        { key: "c2", name: "Child 2" },
      ],
    },
  ];

  it("cascades tree rowSelection when checkStrictly={false}", () => {
    const onChange = vi.fn();
    const app = mount(() => (
      <Table<TreeRow>
        rowKey="key"
        pagination={false}
        dataSource={treeRows}
        columns={[{ title: "Name", dataIndex: "name", key: "name" }]}
        expandable={{ defaultExpandAllRows: true }}
        rowSelection={{ checkStrictly: false, onChange }}
      />
    ));

    const getRowCheckboxes = () =>
      Array.from(app.container.querySelectorAll<HTMLInputElement>("tbody input[type='checkbox']"));

    expect(getRowCheckboxes().length).toBe(3);

    // Check parent -> cascades down to both children
    getRowCheckboxes()[0].click();
    flush();
    expect(getRowCheckboxes()[0].checked).toBe(true);
    expect(getRowCheckboxes()[1].checked).toBe(true);
    expect(getRowCheckboxes()[2].checked).toBe(true);
    expect(onChange).toHaveBeenLastCalledWith(
      ["p1", "c1", "c2"],
      expect.arrayContaining([
        expect.objectContaining({ key: "p1" }),
        expect.objectContaining({ key: "c1" }),
        expect.objectContaining({ key: "c2" }),
      ])
    );

    // Uncheck one child -> parent becomes indeterminate
    getRowCheckboxes()[1].click();
    flush();
    expect(getRowCheckboxes()[0].checked).toBe(false);
    expect(getRowCheckboxes()[0].indeterminate).toBe(true);
    expect(getRowCheckboxes()[1].checked).toBe(false);
    expect(getRowCheckboxes()[2].checked).toBe(true);

    // Uncheck last child -> parent clears completely
    getRowCheckboxes()[2].click();
    flush();
    expect(getRowCheckboxes()[0].checked).toBe(false);
    expect(getRowCheckboxes()[0].indeterminate).toBe(false);
  });

  it("keeps tree rowSelection independent when checkStrictly={true}", () => {
    const onChange = vi.fn();
    const app = mount(() => (
      <Table<TreeRow>
        rowKey="key"
        pagination={false}
        dataSource={treeRows}
        columns={[{ title: "Name", dataIndex: "name", key: "name" }]}
        expandable={{ defaultExpandAllRows: true }}
        rowSelection={{ checkStrictly: true, onChange }}
      />
    ));

    const getRowCheckboxes = () =>
      Array.from(app.container.querySelectorAll<HTMLInputElement>("tbody input[type='checkbox']"));

    // Check parent -> children stay unchecked
    getRowCheckboxes()[0].click();
    flush();
    expect(getRowCheckboxes()[0].checked).toBe(true);
    expect(getRowCheckboxes()[1].checked).toBe(false);
    expect(getRowCheckboxes()[2].checked).toBe(false);
    expect(onChange).toHaveBeenLastCalledWith(["p1"], [expect.objectContaining({ key: "p1" })]);

    // Uncheck parent, check single child -> parent stays unchecked and not indeterminate
    getRowCheckboxes()[0].click();
    flush();
    getRowCheckboxes()[1].click();
    flush();
    expect(getRowCheckboxes()[0].checked).toBe(false);
    expect(getRowCheckboxes()[0].indeterminate).toBe(false);
    expect(getRowCheckboxes()[1].checked).toBe(true);
    expect(onChange).toHaveBeenLastCalledWith(["c1"], [expect.objectContaining({ key: "c1" })]);
  });

  it("renders custom showSorterTooltip={{ title }} and suppresses tooltip when false", () => {
    const app = mount(() => (
      <Table
        pagination={false}
        showSorterTooltip={{ title: "Custom sort hint" }}
        dataSource={[{ key: "1", score: 10 }]}
        columns={[
          {
            title: "Score",
            dataIndex: "score",
            key: "score",
            sorter: (a, b) => Number(a.score) - Number(b.score),
          },
        ]}
      />
    ));

    const triggerWrap = app.container.querySelector<HTMLElement>(
      ".s-table-column-has-sorters .s-popup-trigger-wrap"
    );
    expect(triggerWrap).not.toBeNull();
    triggerWrap!.dispatchEvent(new FocusEvent("focusin", { bubbles: true }));
    flush();

    const tip = document.body.querySelector("[role='tooltip']");
    expect(tip).not.toBeNull();
    expect(tip?.textContent).toContain("Custom sort hint");
    app.dispose();

    const appNoTip = mount(() => (
      <Table
        pagination={false}
        showSorterTooltip={false}
        dataSource={[{ key: "1", score: 10 }]}
        columns={[
          {
            title: "Score",
            dataIndex: "score",
            key: "score",
            sorter: true,
          },
        ]}
      />
    ));
    expect(
      appNoTip.container.querySelector(".s-table-column-has-sorters .s-popup-trigger-wrap")
    ).toBeNull();
  });

  it("sets --s-table-sticky-offset when sticky={{ offsetHeader: 64 }}", () => {
    const app = mount(() => (
      <Table
        pagination={false}
        sticky={{ offsetHeader: 64 }}
        dataSource={[{ key: "1", name: "Alice" }]}
        columns={[{ title: "Name", dataIndex: "name", key: "name" }]}
      />
    ));

    const wrapper = app.container.querySelector<HTMLElement>(".s-table-wrapper");
    expect(wrapper?.classList.contains("s-table-sticky-header")).toBe(true);
    expect(wrapper?.style.getPropertyValue("--s-table-sticky-offset")).toBe("64px");
  });

  it("passes only current pagedData() to summary", () => {
    const summarySpy = vi.fn((rows: Array<{ key: string; amount: number }>) => (
      <Table.Summary>
        <Table.Summary.Row>
          <Table.Summary.Cell index={0}>
            {rows.reduce((sum, r) => sum + r.amount, 0)}
          </Table.Summary.Cell>
        </Table.Summary.Row>
      </Table.Summary>
    ));

    const app = mount(() => (
      <Table<{ key: string; amount: number }>
        rowKey="key"
        dataSource={[
          { key: "1", amount: 10 },
          { key: "2", amount: 20 },
          { key: "3", amount: 30 },
          { key: "4", amount: 40 },
          { key: "5", amount: 50 },
        ]}
        columns={[{ title: "Amount", dataIndex: "amount", key: "amount" }]}
        pagination={{ current: 2, pageSize: 2 }}
        summary={summarySpy}
      />
    ));

    expect(summarySpy).toHaveBeenCalled();
    const received = summarySpy.mock.calls[summarySpy.mock.calls.length - 1][0];
    expect(received.map((r) => r.key)).toEqual(["3", "4"]);
    expect(app.container.querySelector("tfoot .s-table-summary-row")?.textContent).toBe("70");
  });

  it("renders virtual scroll rows with .s-table-row-virtual and top/bottom spacer rows", () => {
    const data = Array.from({ length: 80 }, (_, i) => ({
      key: String(i),
      name: `Row ${i}`,
    }));

    const app = mount(() => (
      <Table
        rowKey="key"
        virtual
        rowHeight={40}
        scroll={{ y: 200 }}
        pagination={false}
        dataSource={data}
        columns={[{ title: "Name", dataIndex: "name", key: "name" }]}
      />
    ));

    const virtualRows = app.container.querySelectorAll("tbody tr.s-table-row-virtual");
    expect(virtualRows.length).toBeGreaterThan(0);
    expect(virtualRows.length).toBeLessThan(80);
    expect(app.container.querySelectorAll("tbody tr.s-table-virtual-spacer").length).toBe(1);

    const scroller = app.container.querySelector<HTMLDivElement>(".s-table-container")!;
    scroller.scrollTop = 1000;
    scroller.dispatchEvent(new Event("scroll"));
    flush();

    expect(app.container.querySelectorAll("tbody tr.s-table-virtual-spacer").length).toBe(2);
  });
});

describe("Ant Design 6 — Tree", () => {
  it("renders active button.s-tree-switcher for childless async loadData nodes and calls loadData on click", async () => {
    const loadData = vi.fn(async (_node: DataNode) => {});
    const onExpand = vi.fn();
    const treeData: DataNode[] = [
      { key: "async-node", title: "Lazy Root" },
      { key: "explicit-leaf", title: "Static Leaf", isLeaf: true },
    ];

    const app = mount(() => <Tree treeData={treeData} loadData={loadData} onExpand={onExpand} />);

    const rows = app.container.querySelectorAll<HTMLElement>(".s-tree-treenode");
    const lazyBtn = rows[0].querySelector<HTMLButtonElement>("button.s-tree-switcher");
    expect(lazyBtn).not.toBeNull();
    expect(lazyBtn?.classList.contains("s-tree-switcher-noop")).toBe(false);

    const leafNoop = rows[1].querySelector<HTMLElement>("span.s-tree-switcher-noop");
    expect(leafNoop).not.toBeNull();
    expect(rows[1].querySelector("button.s-tree-switcher")).toBeNull();

    lazyBtn!.click();
    await Promise.resolve();
    await Promise.resolve();
    flush();

    expect(loadData).toHaveBeenCalledTimes(1);
    expect(loadData).toHaveBeenCalledWith(expect.objectContaining({ key: "async-node" }));
    expect(onExpand).toHaveBeenCalledWith(
      ["async-node"],
      expect.objectContaining({ expanded: true })
    );
  });

  it("renders square line icons and leaf FileIcon with showLine, hiding leaf icon when showLeafIcon: false", () => {
    const treeData: DataNode[] = [
      {
        key: "p",
        title: "Parent",
        children: [{ key: "leaf", title: "Leaf" }],
      },
    ];

    const app = mount(() => <Tree treeData={treeData} showLine defaultExpandedKeys={["p"]} />);
    expect(app.container.querySelector(".s-tree")?.classList.contains("s-tree-show-line")).toBe(
      true
    );
    expect(app.container.querySelector(".s-tree-switcher-line-icon")).not.toBeNull();
    expect(app.container.querySelector(".s-tree-switcher-leaf-icon")).not.toBeNull();
    app.dispose();

    const appCollapsed = mount(() => <Tree treeData={treeData} showLine />);
    const collapsedLine = appCollapsed.container.querySelector(".s-tree-switcher-line-icon");
    expect(collapsedLine?.querySelector("svg")).not.toBeNull();
    appCollapsed.dispose();

    const appNoLeaf = mount(() => (
      <Tree treeData={treeData} showLine={{ showLeafIcon: false }} defaultExpandedKeys={["p"]} />
    ));
    expect(appNoLeaf.container.querySelector(".s-tree-switcher-line-icon")).not.toBeNull();
    expect(appNoLeaf.container.querySelector(".s-tree-switcher-leaf-icon")).toBeNull();
  });

  it("renders 0-arg switcherIcon function cleanly", () => {
    const treeData: DataNode[] = [
      { key: "p", title: "Parent", children: [{ key: "c", title: "Child" }] },
    ];
    const app = mount(() => (
      <Tree treeData={treeData} switcherIcon={() => <span class="custom-sw" />} />
    ));
    expect(app.container.querySelector(".s-tree-switcher-icon .custom-sw")).not.toBeNull();
  });

  it("applies .s-tree-treenode-filter when filterTreeNode matches", () => {
    const treeData: DataNode[] = [
      { key: "1", title: "Alpha" },
      { key: "2", title: "Beta" },
    ];
    const app = mount(() => (
      <Tree treeData={treeData} filterTreeNode={(node) => node.title === "Beta"} />
    ));
    const nodes = app.container.querySelectorAll(".s-tree-treenode");
    expect(nodes[0].classList.contains("s-tree-treenode-filter")).toBe(false);
    expect(nodes[1].classList.contains("s-tree-treenode-filter")).toBe(true);
  });
});

describe("Ant Design 6 — Calendar", () => {
  it("renders zero-padded day numbers (01-09) in card mode (fullscreen={false})", () => {
    const app = mount(() => <Calendar fullscreen={false} defaultValue={new Date(2026, 4, 5)} />);
    expect(app.container.querySelector(".s-calendar")?.classList.contains("s-calendar-mini")).toBe(
      true
    );
    const values = Array.from(
      app.container.querySelectorAll(".s-calendar-cell-in-view .s-calendar-date-value")
    ).map((el) => el.textContent?.trim());
    for (const day of ["01", "02", "03", "04", "05", "06", "07", "08", "09"]) {
      expect(values).toContain(day);
    }
  });

  it("includes 年 in Chinese locale year select options", () => {
    const app = mount(() => (
      <ConfigProvider locale={zhCN}>
        <Calendar fullscreen={false} defaultValue={new Date(2026, 0, 15)} />
      </ConfigProvider>
    ));

    const yearSelect = app.container.querySelector<HTMLElement>(".s-select")!;
    expect(yearSelect.textContent).toContain("2026年");

    yearSelect.click();
    flush();
    const optionTexts = Array.from(document.body.querySelectorAll("[role='option']")).map((el) =>
      el.textContent?.trim()
    );
    expect(optionTexts).toContain("2026年");
  });

  it("renders semantic <table><tbody><tr><td role='gridcell'> in year mode", () => {
    const app = mount(() => <Calendar mode="year" defaultValue={new Date(2026, 3, 1)} />);
    const table = app.container.querySelector("table.s-calendar-year-table");
    expect(table).not.toBeNull();
    expect(table?.getAttribute("role")).toBe("grid");
    const rows = table!.querySelectorAll("tbody > tr");
    expect(rows.length).toBe(4);
    const cells = table!.querySelectorAll("tbody > tr > td[role='gridcell']");
    expect(cells.length).toBe(12);
  });
});

describe("Ant Design 6 — Image", () => {
  it("renders <dialog role='dialog' aria-modal='true'>, unified pill toolbar with zoom reset button, and preview={{ src }} override", () => {
    const app = mount(() => (
      <Image
        src="https://example.com/thumb.png"
        alt="Sample"
        preview={{ src: "https://example.com/full.png" }}
      />
    ));

    const thumb = app.container.querySelector<HTMLImageElement>("img.s-image-img")!;
    expect(thumb.getAttribute("src")).toBe("https://example.com/thumb.png");

    app.container.querySelector<HTMLElement>(".s-image-mask")!.click();
    flush();

    const dialog = app.container.querySelector<HTMLDialogElement>("dialog.s-image-preview-dialog");
    expect(dialog).not.toBeNull();
    expect(dialog?.getAttribute("role")).toBe("dialog");
    expect(dialog?.getAttribute("aria-modal")).toBe("true");

    const previewImg = dialog!.querySelector<HTMLImageElement>("img.s-image-preview-img")!;
    expect(previewImg.getAttribute("src")).toBe("https://example.com/full.png");

    const toolbar = dialog!.querySelector(".s-image-preview-toolbar");
    expect(toolbar).not.toBeNull();

    const scaleBtn = toolbar!.querySelector<HTMLButtonElement>(".s-image-preview-action-scale")!;
    expect(scaleBtn.textContent?.trim()).toBe("100%");

    const zoomInBtn = toolbar!.querySelector<HTMLButtonElement>(
      "button.s-image-preview-action:last-child"
    )!;
    zoomInBtn.click();
    flush();
    expect(scaleBtn.textContent?.trim()).toBe("150%");

    scaleBtn.click();
    flush();
    expect(scaleBtn.textContent?.trim()).toBe("100%");
  });
});

describe("Ant Design 6 — Skeleton", () => {
  it("defines default 40x40 Avatar and 160x96 Node dimensions and preserves circle width when block is set", () => {
    const skeletonLess = readLess("skeleton/style/index.less");
    expect(skeletonLess).toMatch(
      /\.s-skeleton-avatar\s*\{[^}]*width:\s*40px;[^}]*height:\s*40px;/s
    );
    expect(skeletonLess).toMatch(/\.s-skeleton-node\s*\{[^}]*width:\s*160px;[^}]*height:\s*96px;/s);
    expect(skeletonLess).toContain("&-block:not(.s-skeleton-button-circle)");

    const app = mount(() => (
      <div>
        <Skeleton.Avatar />
        <Skeleton.Node>Icon</Skeleton.Node>
        <Skeleton.Button block shape="circle" />
      </div>
    ));

    const avatarEl = app.container.querySelector<HTMLElement>(".s-skeleton-avatar")!;
    expect(avatarEl.classList.contains("s-skeleton-avatar-circle")).toBe(true);
    expect(avatarEl.style.width).toBe("");

    const nodeEl = app.container.querySelector<HTMLElement>(".s-skeleton-node")!;
    expect(nodeEl.classList.contains("s-skeleton-image")).toBe(true);

    const btnRoot = app.container.querySelectorAll<HTMLElement>(".s-skeleton-element")[2];
    expect(btnRoot.classList.contains("s-skeleton-block")).toBe(true);
    const btnInner = btnRoot.querySelector<HTMLElement>(".s-skeleton-button")!;
    expect(btnInner.classList.contains("s-skeleton-button-circle")).toBe(true);
    expect(btnInner.classList.contains("s-skeleton-button-block")).toBe(true);
  });

  it("supports style, classes, and styles on Skeleton.Avatar and Skeleton.Image", () => {
    const app = mount(() => (
      <div>
        <Skeleton.Avatar
          class="av-cls"
          style={{ "margin-top": "4px" }}
          classes={{ root: "av-root" }}
          styles={{ root: { opacity: "0.7" } }}
        />
        <Skeleton.Image
          class="img-cls"
          style={{ "margin-left": "6px" }}
          classes={{ root: "img-root" }}
          styles={{ root: { "border-radius": "8px" } }}
        />
      </div>
    ));

    const elements = app.container.querySelectorAll<HTMLElement>(".s-skeleton-element");
    expect(elements[0].classList.contains("av-cls")).toBe(true);
    expect(elements[0].classList.contains("av-root")).toBe(true);
    expect(elements[0].style.marginTop).toBe("4px");
    expect(elements[0].style.opacity).toBe("0.7");

    expect(elements[1].classList.contains("img-cls")).toBe(true);
    expect(elements[1].classList.contains("img-root")).toBe(true);
    expect(elements[1].style.marginLeft).toBe("6px");
    expect(elements[1].style.borderRadius).toBe("8px");
  });
});

describe("Ant Design 6 — Tag", () => {
  it("defaults to filled variant and supports outlined/bordered={true}", () => {
    const app = mount(() => (
      <div>
        <Tag>Default</Tag>
        <Tag variant="outlined">Outlined</Tag>
        <Tag bordered={true}>Bordered</Tag>
      </div>
    ));
    const tags = app.container.querySelectorAll<HTMLElement>(".s-tag");
    expect(tags[0].classList.contains("s-tag-variant-filled")).toBe(true);
    expect(tags[1].classList.contains("s-tag-variant-outlined")).toBe(true);
    expect(tags[2].classList.contains("s-tag-variant-outlined")).toBe(true);
  });

  it("renders <a> with rel='noopener noreferrer' for href + target='_blank' and blocks click when disabled", () => {
    const onClick = vi.fn();
    const onDisabledClick = vi.fn();
    const app = mount(() => (
      <div>
        <Tag href="https://example.com" target="_blank" onClick={onClick}>
          External
        </Tag>
        <Tag href="https://example.com" target="_blank" disabled onClick={onDisabledClick}>
          Disabled
        </Tag>
      </div>
    ));

    const links = app.container.querySelectorAll<HTMLAnchorElement>("a.s-tag");
    expect(links.length).toBe(2);
    expect(links[0].getAttribute("href")).toBe("https://example.com");
    expect(links[0].getAttribute("target")).toBe("_blank");
    expect(links[0].getAttribute("rel")).toBe("noopener noreferrer");

    links[0].dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true }));
    expect(onClick).toHaveBeenCalledTimes(1);

    expect(links[1].getAttribute("href")).toBeNull();
    expect(links[1].getAttribute("aria-disabled")).toBe("true");
    expect(links[1].getAttribute("tabindex")).toBe("-1");
    expect(links[1].classList.contains("s-tag-disabled")).toBe(true);
    links[1].dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true }));
    expect(onDisabledClick).not.toHaveBeenCalled();
  });

  it("renders CheckableTag icon and supports CheckableTagGroup single and multiple modes", () => {
    const onSingleChange = vi.fn();
    const onMultiChange = vi.fn();
    const app = mount(() => (
      <div>
        <Tag.CheckableTag checked={false} icon={<span class="ct-icon">*</span>}>
          Star
        </Tag.CheckableTag>
        <Tag.CheckableTagGroup
          options={[
            { label: "One", value: "1" },
            { label: "Two", value: "2" },
          ]}
          defaultValue="1"
          onChange={onSingleChange}
        />
        <Tag.CheckableTagGroup
          multiple
          options={["A", "B", "C"]}
          defaultValue={["A"]}
          onChange={onMultiChange}
        />
      </div>
    ));

    expect(app.container.querySelector(".s-tag-checkable-icon .ct-icon")).not.toBeNull();

    const groups = app.container.querySelectorAll<HTMLElement>("[role='group']");
    const singleBtns = groups[0].querySelectorAll<HTMLButtonElement>("button.s-tag-checkable");
    expect(singleBtns[0].getAttribute("aria-checked")).toBe("true");
    singleBtns[1].click();
    flush();
    expect(onSingleChange).toHaveBeenLastCalledWith("2");
    expect(singleBtns[0].getAttribute("aria-checked")).toBe("false");
    expect(singleBtns[1].getAttribute("aria-checked")).toBe("true");
    singleBtns[1].click();
    flush();
    expect(onSingleChange).toHaveBeenLastCalledWith(null);

    const multiBtns = groups[1].querySelectorAll<HTMLButtonElement>("button.s-tag-checkable");
    expect(multiBtns[0].getAttribute("aria-checked")).toBe("true");
    multiBtns[2].click();
    flush();
    expect(onMultiChange).toHaveBeenLastCalledWith(["A", "C"]);
    multiBtns[0].click();
    flush();
    expect(onMultiChange).toHaveBeenLastCalledWith(["C"]);
  });
});

describe("Ant Design 6 — Alert", () => {
  it("applies borderless filled class, supports custom role, and handles closable config objects", async () => {
    const alertLess = readLess("alert/style/index.less");
    expect(alertLess).toMatch(/&-filled,\s*&-borderless\s*\{[^}]*border-color:\s*transparent;/s);

    const blockedClose = vi.fn();
    const onClose = vi.fn();
    const afterClose = vi.fn();
    const app = mount(() => (
      <div>
        <Alert
          type="success"
          variant="filled"
          role="status"
          title="Saved"
          closable={{ disabled: true, onClose: blockedClose }}
        />
        <Alert type="info" title="Dismissible" closable={{ onClose, afterClose }} />
      </div>
    ));

    const alerts = app.container.querySelectorAll<HTMLElement>(".s-alert");
    expect(alerts[0].classList.contains("s-alert-filled")).toBe(true);
    expect(alerts[0].getAttribute("role")).toBe("status");

    const disabledBtn = alerts[0].querySelector<HTMLButtonElement>(".s-alert-close-icon")!;
    expect(disabledBtn.disabled).toBe(true);
    expect(disabledBtn.classList.contains("s-alert-close-icon-disabled")).toBe(true);
    disabledBtn.click();
    flush();
    expect(blockedClose).not.toHaveBeenCalled();

    const activeBtn = alerts[1].querySelector<HTMLButtonElement>(".s-alert-close-icon")!;
    activeBtn.click();
    await new Promise<void>((r) => requestAnimationFrame(() => r()));
    flush();
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(afterClose).toHaveBeenCalledTimes(1);
    expect(app.container.querySelectorAll(".s-alert").length).toBe(1);
  });
});

describe("Ant Design 6 — Spin", () => {
  it("renders percent donut SVG at exact 14/20/32 sizes with viewBox='0 0 100 100', r='40', stroke-width='20'", () => {
    const app = mount(() => (
      <div>
        <Spin percent={45} size="small" />
        <Spin percent={45} size="medium" />
        <Spin percent={45} size="large" />
      </div>
    ));

    const svgs = app.container.querySelectorAll<SVGSVGElement>("svg.s-spin-percent-svg");
    expect(svgs.length).toBe(3);
    const expectedSizes = ["14", "20", "32"];
    svgs.forEach((svg, idx) => {
      expect(svg.getAttribute("viewBox")).toBe("0 0 100 100");
      expect(svg.getAttribute("width")).toBe(expectedSizes[idx]);
      expect(svg.getAttribute("height")).toBe(expectedSizes[idx]);
      const circles = svg.querySelectorAll("circle");
      expect(circles.length).toBe(2);
      circles.forEach((c) => {
        expect(c.getAttribute("r")).toBe("40");
        expect(c.getAttribute("stroke-width")).toBe("20");
      });
    });

    const mediumSpin = app.container.querySelectorAll(".s-spin")[1];
    expect(mediumSpin.classList.contains("s-spin-default")).toBe(true);
  });

  it("supports description alias, wrapperClassName, and rootClass", () => {
    const app = mount(() => (
      <Spin
        description="Loading items"
        size="medium"
        wrapperClassName="custom-wrap"
        rootClass="custom-spin-root"
      >
        <div>Body</div>
      </Spin>
    ));

    expect(app.container.querySelector(".s-spin-nested-loading.custom-wrap")).not.toBeNull();
    const spin = app.container.querySelector(".s-spin.custom-spin-root")!;
    expect(spin.getAttribute("aria-label")).toBe("Loading items");
    expect(spin.querySelector(".s-spin-text")?.textContent).toBe("Loading items");
  });
});

describe("Ant Design 6 — Collapse", () => {
  it("scopes borderless overrides with direct-child selectors so nested bordered Collapse stays intact", () => {
    const collapseLess = readLess("collapse/style/index.less").replace(/\s+/g, " ");
    expect(collapseLess).toContain(
      "> .s-collapse-content-wrapper > .s-collapse-content-inner > .s-collapse-content-box"
    );

    const app = mount(() => (
      <Collapse
        bordered={false}
        size="medium"
        defaultActiveKey={["outer"]}
        items={[
          {
            key: "outer",
            label: "Outer",
            children: (
              <Collapse
                bordered
                defaultActiveKey={["inner"]}
                items={[{ key: "inner", label: "Inner", children: "Nested content" }]}
              />
            ),
          },
        ]}
      />
    ));

    const collapses = app.container.querySelectorAll<HTMLElement>(".s-collapse");
    expect(collapses.length).toBe(2);
    expect(collapses[0].classList.contains("s-collapse-borderless")).toBe(true);
    expect(collapses[0].classList.contains("s-collapse-middle")).toBe(true);
    expect(collapses[1].classList.contains("s-collapse-borderless")).toBe(false);
    expect(collapses[1].querySelector(".s-collapse-content-box")?.textContent).toBe(
      "Nested content"
    );
  });
});

describe("Ant Design 6 — Card", () => {
  it("supports size='medium' and { left, right } tabBarExtraContent", () => {
    const app = mount(() => (
      <Card
        size="medium"
        tabList={[{ key: "a", label: "Tab A" }]}
        tabBarExtraContent={{
          left: <span class="tab-left">L</span>,
          right: <span class="tab-right">R</span>,
        }}
      >
        Body
      </Card>
    ));

    const card = app.container.querySelector(".s-card")!;
    expect(card.classList.contains("s-card-small")).toBe(false);
    expect(card.querySelector(".s-card-tabs-extra-left .tab-left")?.textContent).toBe("L");
    expect(card.querySelector(".s-card-tabs-extra-right .tab-right")?.textContent).toBe("R");
  });
});

describe("Ant Design 6 — Badge", () => {
  it("applies multiple-words class for counts >= 10 and forwards rootClass", () => {
    const app = mount(() => (
      <div>
        <Badge count={9} rootClass="badge-single">
          <span>A</span>
        </Badge>
        <Badge count={10} rootClass="badge-multi">
          <span>B</span>
        </Badge>
        <Badge count={120} overflowCount={99} rootClass="badge-overflow">
          <span>C</span>
        </Badge>
      </div>
    ));

    const single = app.container.querySelector(".s-badge.badge-single .s-badge-count")!;
    expect(single.classList.contains("s-badge-multiple-words")).toBe(false);

    const multi = app.container.querySelector(".s-badge.badge-multi .s-badge-count")!;
    expect(multi.classList.contains("s-badge-multiple-words")).toBe(true);

    const overflow = app.container.querySelector(".s-badge.badge-overflow .s-badge-count")!;
    expect(overflow.textContent).toBe("99+");
    expect(overflow.classList.contains("s-badge-multiple-words")).toBe(true);
  });
});

describe("Ant Design 6 — Avatar", () => {
  it("supports size='medium', numeric size={52} with 26px font-size, and Group overflow popover arrow", () => {
    const app = mount(() => (
      <div>
        <Avatar size="medium">M</Avatar>
        <Avatar size={52}>N</Avatar>
        <Avatar.Group max={{ count: 1, popover: { trigger: "click" } }}>
          <Avatar>A</Avatar>
          <Avatar>B</Avatar>
          <Avatar>C</Avatar>
        </Avatar.Group>
      </div>
    ));

    const avatars = app.container.querySelectorAll<HTMLElement>(".s-avatar");
    expect(avatars[0].style.width).toBe("32px");
    expect(avatars[0].style.height).toBe("32px");
    expect(avatars[0].style.fontSize).toBe("18px");

    expect(avatars[1].style.width).toBe("52px");
    expect(avatars[1].style.height).toBe("52px");
    expect(avatars[1].style.fontSize).toBe("26px");

    const excessWrap = app.container.querySelector<HTMLElement>(".s-avatar-group-excess-wrap")!;
    excessWrap.click();
    flush();

    expect(document.body.querySelector(".s-avatar-group-popover-arrow")).not.toBeNull();
  });
});

describe("Ant Design 6 — Descriptions", () => {
  it("uses responsive default column map and supports medium/large/small sizes", () => {
    const items = [
      { key: "1", label: "One", children: "1" },
      { key: "2", label: "Two", children: "2" },
      { key: "3", label: "Three", children: "3" },
    ];

    const app = mount(() => (
      <div>
        <Descriptions size="medium" items={items} />
        <Descriptions size="large" items={items} />
        <Descriptions size="small" items={items} />
      </div>
    ));

    const descs = app.container.querySelectorAll<HTMLElement>(".s-descriptions");
    expect(descs[0].classList.contains("s-descriptions-middle")).toBe(true);
    expect(descs[1].classList.contains("s-descriptions-default")).toBe(true);
    expect(descs[2].classList.contains("s-descriptions-small")).toBe(true);

    // Default happy-dom viewport matches lg (>= 992px), so default responsive column resolves to 3 -> 1 row
    expect(descs[0].querySelectorAll("tbody > tr").length).toBe(1);

    // Explicit matchMedia mocks verify sm (2 cols -> 2 rows) and xs (1 col -> 3 rows)
    const origMatchMedia = window.matchMedia;
    try {
      app.dispose();
      mockViewport("(min-width: 576px)");
      const smApp = mount(() => <Descriptions items={items} />);
      expect(smApp.container.querySelectorAll("tbody > tr").length).toBe(2);
      smApp.dispose();

      mockViewport("(max-width: 575px)");
      const xsApp = mount(() => <Descriptions items={items} />);
      expect(xsApp.container.querySelectorAll("tbody > tr").length).toBe(3);
      xsApp.dispose();
    } finally {
      window.matchMedia = origMatchMedia;
    }
  });
});

describe("Ant Design 6 — Empty", () => {
  it("applies .s-empty-image-only only when description={false} and no children, and supports rootClass", () => {
    const app = mount(() => (
      <div>
        <Empty description={false} rootClass="empty-only" />
        <Empty description={false} rootClass="empty-with-footer">
          <button type="button">Action</button>
        </Empty>
        <Empty description="No records" rootClass="empty-with-desc" />
      </div>
    ));

    expect(
      app.container.querySelector(".s-empty.empty-only")?.classList.contains("s-empty-image-only")
    ).toBe(true);
    expect(
      app.container
        .querySelector(".s-empty.empty-with-footer")
        ?.classList.contains("s-empty-image-only")
    ).toBe(false);
    expect(
      app.container
        .querySelector(".s-empty.empty-with-desc")
        ?.classList.contains("s-empty-image-only")
    ).toBe(false);
  });
});

describe("Ant Design 6 — Segmented", () => {
  it("renders native <label> + <input type='radio' name='grp'>, vertical orientation, medium size, and option tooltip", () => {
    const app = mount(() => (
      <Segmented
        name="grp"
        size="medium"
        orientation="vertical"
        options={[
          { label: "List", value: "list", tooltip: "List view" },
          { label: "Grid", value: "grid", tooltip: { title: "Grid view" } },
        ]}
      />
    ));

    const root = app.container.querySelector(".s-segmented")!;
    expect(root.classList.contains("s-segmented-middle")).toBe(true);
    expect(root.classList.contains("s-segmented-vertical")).toBe(true);

    const group = root.querySelector("[role='radiogroup']")!;
    expect(group.getAttribute("aria-orientation")).toBe("vertical");

    const labels = root.querySelectorAll("label.s-segmented-item");
    expect(labels.length).toBe(2);
    const radios = root.querySelectorAll<HTMLInputElement>("label > input[type='radio']");
    expect(radios.length).toBe(2);
    expect(radios[0].getAttribute("name")).toBe("grp");
    expect(radios[1].getAttribute("name")).toBe("grp");

    const firstTrigger = root.querySelector<HTMLElement>(".s-popup-trigger-wrap")!;
    firstTrigger.dispatchEvent(new FocusEvent("focusin", { bubbles: true }));
    flush();
    expect(document.body.querySelector("[role='tooltip']")?.textContent).toContain("List view");
  });
});

describe("Ant Design 6 — Drawer", () => {
  it("supports numeric size={420}, defaultSize, resizable handle, closable={{ disabled: true }}, rootClass, and rootStyle", () => {
    const onClose = vi.fn();
    const app = mount(() => (
      <div>
        <Drawer
          open
          size={420}
          defaultSize={520}
          resizable
          closable={{ disabled: true }}
          rootClass="drawer-custom"
          rootStyle={{ "z-index": 2000 }}
          onClose={onClose}
          title="Panel"
        >
          Body
        </Drawer>
        <Drawer open defaultSize={500} title="Default Sized">
          Content
        </Drawer>
      </div>
    ));

    const drawers = app.container.querySelectorAll<HTMLElement>(".s-drawer");
    expect(drawers[0].classList.contains("drawer-custom")).toBe(true);
    expect(drawers[0].style.zIndex).toBe("2000");

    const content0 = drawers[0].querySelector<HTMLElement>(".s-drawer-content")!;
    expect(content0.style.width).toBe("420px");

    const dragger = drawers[0].querySelector<HTMLElement>(".s-drawer-dragger");
    expect(dragger).not.toBeNull();
    expect(dragger?.getAttribute("role")).toBe("separator");
    expect(dragger?.getAttribute("aria-orientation")).toBe("vertical");

    const closeBtn = drawers[0].querySelector<HTMLButtonElement>(".s-drawer-close")!;
    expect(closeBtn.disabled).toBe(true);
    expect(closeBtn.classList.contains("s-drawer-close-disabled")).toBe(true);
    closeBtn.click();
    flush();
    expect(onClose).not.toHaveBeenCalled();

    const content1 = drawers[1].querySelector<HTMLElement>(".s-drawer-content")!;
    expect(content1.style.width).toBe("500px");
  });
});

describe("Ant Design 6 — Message", () => {
  it("accepts pauseOnHover on config options and args and controls hover timer pausing", () => {
    vi.useFakeTimers();
    try {
      message.config({ pauseOnHover: false });
      message.info({ key: "no-pause", content: "No Pause", duration: 1 });
      flush();

      const noPauseNode = document.body.querySelector<HTMLElement>(".s-message")!;
      expect(noPauseNode.textContent).toContain("No Pause");
      noPauseNode.dispatchEvent(new MouseEvent("mouseenter", { bubbles: true }));
      vi.advanceTimersByTime(1050);
      flush();
      expect(noPauseNode.classList.contains("s-message-closing")).toBe(true);
      vi.advanceTimersByTime(250);
      flush();

      message.info({
        key: "with-pause",
        content: "With Pause",
        duration: 1,
        pauseOnHover: true,
      });
      flush();

      const pauseNode = document.body.querySelector<HTMLElement>(".s-message")!;
      expect(pauseNode.textContent).toContain("With Pause");
      pauseNode.dispatchEvent(new MouseEvent("mouseenter", { bubbles: true }));
      vi.advanceTimersByTime(1500);
      flush();
      expect(pauseNode.classList.contains("s-message-closing")).toBe(false);

      pauseNode.dispatchEvent(new MouseEvent("mouseleave", { bubbles: true }));
      vi.advanceTimersByTime(1050);
      flush();
      expect(pauseNode.classList.contains("s-message-closing")).toBe(true);
      vi.advanceTimersByTime(250);
      flush();
      expect(document.body.querySelector(".s-message")).toBeNull();
    } finally {
      message.destroy();
      vi.advanceTimersByTime(250);
      message.config({ pauseOnHover: true });
    }
  });
});

describe("Ant Design 6 — Watermark", () => {
  it("defaults offset to [gap[0]/2, gap[1]/2], applies font options, and fires onRemove on layer removal", async () => {
    const fonts: string[] = [];
    const aligns: string[] = [];
    const fillText = vi.fn();

    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockImplementation(() => {
      const ctx = {
        font: "",
        fillStyle: "",
        textAlign: "start",
        textBaseline: "alphabetic",
        measureText: (txt: string) => ({ width: txt.length * 10 }),
        setTransform: () => {},
        translate: () => {},
        rotate: () => {},
        fillText: (...args: unknown[]) => {
          fonts.push(ctx.font);
          aligns.push(ctx.textAlign);
          fillText(...args);
        },
        drawImage: () => {},
      };
      return ctx as unknown as CanvasRenderingContext2D;
    });
    vi.spyOn(HTMLCanvasElement.prototype, "toDataURL").mockReturnValue(
      "data:image/png;base64,stub"
    );

    const onRemove = vi.fn();
    const [showText, setShowText] = createSignal("Secret");
    const app = mount(() => (
      <Watermark
        content={showText()}
        gap={[80, 40]}
        font={{ fontSize: "18px", textAlign: "left" }}
        onRemove={onRemove}
      >
        <div>Protected</div>
      </Watermark>
    ));

    const layer = app.container.querySelector<HTMLElement>(".s-watermark-layer")!;
    expect(layer.style.backgroundPosition).toBe("40px 20px");
    expect(fillText).toHaveBeenCalled();
    expect(fonts.some((f) => f.includes("18px"))).toBe(true);
    expect(aligns.includes("left")).toBe(true);

    // Ensure MutationObserver fires onRemove and remounts layer
    layer.remove();
    await Promise.resolve();
    await Promise.resolve();
    flush();

    expect(onRemove).toHaveBeenCalledTimes(1);
    expect(app.container.querySelector(".s-watermark-layer")).not.toBeNull();
    setShowText("Updated");
    flush();
  });
});

describe("Static CSS variable integrity", () => {
  it("has zero undefined var(--s-*) references without fallback across components/**/*.less", () => {
    const lessFiles = collectLessFiles(COMPONENTS_DIR);
    expect(lessFiles.length).toBeGreaterThan(0);

    const defined = new Set<string>();
    const missing: Array<{ file: string; variable: string }> = [];

    const strippedContents = lessFiles.map((file) => {
      const raw = fs.readFileSync(file, "utf8");
      const stripped = raw.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|\s)\/\/.*$/gm, "$1");
      for (const m of stripped.matchAll(/(--s-[a-zA-Z0-9-]+)\s*:/g)) {
        defined.add(m[1]);
      }
      return { file, stripped };
    });

    expect(defined.size).toBeGreaterThan(0);

    for (const { file, stripped } of strippedContents) {
      for (const m of stripped.matchAll(/var\(\s*(--s-[a-zA-Z0-9-]+)\s*([,)])/g)) {
        if (m[2] === ")" && !defined.has(m[1])) {
          missing.push({
            file: path.relative(ROOT_DIR, file),
            variable: m[1],
          });
        }
      }
    }

    expect(missing).toEqual([]);
  });
});
