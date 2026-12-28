import { afterEach, describe, expect, it, vi } from "vitest";
import { createSignal, flush } from "solid-js";
import { render } from "@solidjs/web";
import {
  Alert,
  Calendar,
  ConfigProvider,
  Drawer,
  Image,
  message,
  Segmented,
  Skeleton,
  Spin,
  Table,
  Tooltip,
  Tour,
  Tree,
  type DataNode,
} from "../src";
import type { TooltipRef } from "../src/tooltip";

const cleanups: Array<() => void> = [];

function mount(fn: () => any) {
  const container = document.createElement("div");
  document.body.appendChild(container);
  const dispose = render(fn, container);
  flush();
  const cleanup = () => {
    dispose();
    container.remove();
  };
  cleanups.push(cleanup);
  return { container, cleanup };
}

afterEach(() => {
  while (cleanups.length > 0) {
    cleanups.pop()?.();
  }
  document.body.querySelectorAll("[data-s-message-root]").forEach((el) => el.remove());
  document.body.querySelectorAll(".s-popup, .s-tooltip, dialog").forEach((el) => el.remove());
  vi.restoreAllMocks();
});

describe("Batch R2-D — API Parity", () => {
  it("Tooltip exposes ref { forceAlign, forcePopupAlign, nativeElement, popupElement } and emits no STRICT_READ_UNTRACKED inside Segmented", () => {
    const warnSpy = vi.spyOn(console, "warn").mockImplementation(() => {});
    const errSpy = vi.spyOn(console, "error").mockImplementation(() => {});

    let handle: TooltipRef | undefined;
    mount(() => (
      <Tooltip
        open
        title="Hello"
        ref={(api) => {
          handle = api;
        }}
      >
        <button type="button">Trigger</button>
      </Tooltip>
    ));

    expect(handle).toBeDefined();
    expect(typeof handle!.forceAlign).toBe("function");
    expect(typeof handle!.forcePopupAlign).toBe("function");
    expect(handle!.nativeElement).toBeInstanceOf(HTMLElement);
    expect(handle!.popupElement).toBeInstanceOf(HTMLElement);
    expect(() => handle!.forceAlign()).not.toThrow();
    expect(() => handle!.forcePopupAlign()).not.toThrow();

    const seg = mount(() => (
      <Segmented
        options={[
          { label: "List", value: "list", tooltip: "List view" },
          { label: "Grid", value: "grid", tooltip: { title: "Grid view" } },
        ]}
      />
    ));
    const trigger = seg.container.querySelector<HTMLElement>(".s-popup-trigger-wrap")!;
    trigger.dispatchEvent(new FocusEvent("focusin", { bubbles: true }));
    flush();

    const allLogs = [...warnSpy.mock.calls, ...errSpy.mock.calls]
      .flat()
      .map((x) => String(x))
      .join("\n");
    expect(allLogs).not.toContain("STRICT_READ_UNTRACKED");
  });

  it("Table supports onExpandAll/showExpandAll, components, getPopupContainer, rowSelection.renderCell, and header.table slot", () => {
    const onExpandAll = vi.fn();
    const popupHost = document.createElement("div");
    popupHost.className = "custom-popup-host";
    document.body.appendChild(popupHost);
    cleanups.push(() => popupHost.remove());

    const { container } = mount(() => (
      <Table
        dataSource={[
          { key: "1", name: "Alice", desc: "Details A" },
          { key: "2", name: "Bob", desc: "Details B" },
        ]}
        columns={[
          {
            title: "Name",
            dataIndex: "name",
            filters: [{ text: "Alice", value: "Alice" }],
            onFilter: (val, rec) => rec.name === val,
          },
        ]}
        getPopupContainer={() => popupHost}
        classes={{
          header: { table: "tbl-hdr-table" },
        }}
        components={{
          header: {
            cell: (p: any) => <th {...p} data-custom-th="1" />,
          },
          body: {
            cell: (p: any) => <td {...p} data-custom-td="1" />,
          },
        }}
        rowSelection={{
          renderCell: (_checked, rec, _idx, origin) => (
            <span data-sel-wrap={rec.key}>{origin}</span>
          ),
        }}
        expandable={{
          showExpandAll: true,
          onExpandAll,
          expandedRowRender: (rec) => <p class="exp-desc">{rec.desc}</p>,
        }}
      />
    ));

    expect(container.querySelector("table.tbl-hdr-table")).not.toBeNull();
    expect(container.querySelector("th[data-custom-th='1']")).not.toBeNull();
    expect(container.querySelector("td[data-custom-td='1']")).not.toBeNull();
    expect(container.querySelector("[data-sel-wrap='1']")).not.toBeNull();

    const expandAllBtn = container.querySelector<HTMLButtonElement>(
      ".s-table-row-expand-all-icon"
    )!;
    expect(expandAllBtn).not.toBeNull();
    expandAllBtn.click();
    flush();
    expect(onExpandAll).toHaveBeenCalledWith(true);
    expect(container.querySelectorAll(".exp-desc").length).toBe(2);

    const filterBtn = container.querySelector<HTMLButtonElement>(".s-table-filter-trigger")!;
    filterBtn.click();
    flush();
    expect(popupHost.querySelector(".s-table-filter-dropdown")).not.toBeNull();
  });

  it("Alert supports successIcon, infoIcon, warningIcon, errorIcon directly and via ConfigProvider", () => {
    const { container } = mount(() => (
      <ConfigProvider
        alert={{
          infoIcon: <span data-ico="cfg-info">I</span>,
          errorIcon: <span data-ico="cfg-error">E</span>,
        }}
      >
        <Alert type="info" showIcon title="Info" />
        <Alert type="error" showIcon title="Error" />
        <Alert
          type="success"
          showIcon
          title="Success"
          successIcon={<span data-ico="prop-success">S</span>}
        />
        <Alert
          type="warning"
          showIcon
          title="Warning"
          warningIcon={<span data-ico="prop-warning">W</span>}
        />
      </ConfigProvider>
    ));

    expect(container.querySelector("[data-ico='cfg-info']")).not.toBeNull();
    expect(container.querySelector("[data-ico='cfg-error']")).not.toBeNull();
    expect(container.querySelector("[data-ico='prop-success']")).not.toBeNull();
    expect(container.querySelector("[data-ico='prop-warning']")).not.toBeNull();
  });

  it("Tree DataNode supports disableCheckbox and isLeaf", () => {
    const data: DataNode[] = [
      { key: "1", title: "Leaf Node", isLeaf: true, disableCheckbox: true },
    ];
    const { container } = mount(() => <Tree checkable treeData={data} />);
    const checkbox = container.querySelector<HTMLInputElement>("input[type='checkbox']");
    expect(checkbox?.disabled).toBe(true);
  });
});

describe("Batch R2-D — Semantic Slots Rendered on DOM", () => {
  it("renders alert, calendar, drawer, image, message, skeleton, spin, table, tooltip, tour, and tree semantic slots", () => {
    // alert: section, actions
    const a = mount(() => (
      <Alert
        title="Hi"
        action={<button type="button">Act</button>}
        classes={{ section: "al-sec", actions: "al-act" }}
      />
    ));
    expect(a.container.querySelector(".al-sec")).not.toBeNull();
    expect(a.container.querySelector(".al-act")).not.toBeNull();

    // calendar: content, item, itemContent
    const cal = mount(() => (
      <Calendar
        fullscreen={false}
        classes={{ content: "cal-cnt", item: "cal-itm", itemContent: "cal-icnt" }}
      />
    ));
    expect(cal.container.querySelector(".cal-cnt")).not.toBeNull();
    expect(cal.container.querySelector(".cal-itm")).not.toBeNull();
    expect(cal.container.querySelector(".cal-icnt")).not.toBeNull();

    // drawer: section, dragger
    const dr = mount(() => (
      <Drawer
        open
        getContainer={false}
        resizable
        classes={{ section: "dr-sec", dragger: "dr-drag" }}
      >
        Body
      </Drawer>
    ));
    expect(dr.container.querySelector(".dr-sec")).not.toBeNull();
    expect(dr.container.querySelector(".dr-drag")).not.toBeNull();

    // image: popup.root, popup.mask, popup.body, popup.footer, popup.actions, popup.close
    const img = mount(() => (
      <Image
        src="https://example.com/a.png"
        preview={{ open: true }}
        classes={{
          popup: {
            root: "im-pr",
            mask: "im-pm",
            body: "im-pb",
            footer: "im-pf",
            actions: "im-pa",
            close: "im-pc",
          },
        }}
      />
    ));
    expect(img.container.querySelector(".im-pr.im-pm")).not.toBeNull();
    expect(img.container.querySelector(".im-pb")).not.toBeNull();
    expect(img.container.querySelector(".im-pf")).not.toBeNull();
    expect(img.container.querySelector(".im-pa")).not.toBeNull();
    expect(img.container.querySelector(".im-pc")).not.toBeNull();

    // message: list, listContent, wrapper, title
    const [msgApi, msgHolder] = (() => {
      let pair!: ReturnType<typeof message.useMessage>;
      mount(() => (
        <ConfigProvider
          message={{
            classes: {
              list: "mg-list",
              listContent: "mg-lcnt",
            },
          }}
        >
          {(() => {
            pair = message.useMessage();
            return pair[1];
          })()}
        </ConfigProvider>
      ));
      return pair;
    })();
    msgApi.open({
      content: "Toast",
      classes: {
        wrapper: "mg-wrap",
        title: "mg-title",
      },
    });
    flush();
    expect(document.body.querySelector(".mg-list")).not.toBeNull();
    expect(document.body.querySelector(".mg-lcnt")).not.toBeNull();
    expect(document.body.querySelector(".mg-wrap")).not.toBeNull();
    expect(document.body.querySelector(".mg-title")).not.toBeNull();

    // skeleton: content
    const sk = mount(() => <Skeleton classes={{ content: "sk-cnt" }} />);
    expect(sk.container.querySelector(".sk-cnt")).not.toBeNull();

    // spin: section, description
    const sp = mount(() => (
      <Spin tip="Loading..." classes={{ section: "sp-sec", description: "sp-desc" }} />
    ));
    expect(sp.container.querySelector(".sp-sec")).not.toBeNull();
    expect(sp.container.querySelector(".sp-desc")).not.toBeNull();

    // table: section, content, header.table, header.wrapper, header.row, header.cell, body.wrapper, body.row, body.cell, pagination.root, pagination.item
    const tb = mount(() => (
      <Table
        dataSource={[{ key: "1", name: "Alice" }]}
        columns={[{ title: "Name", dataIndex: "name" }]}
        pagination={{ pageSize: 1, total: 2 }}
        classes={{
          section: "tb-sec",
          content: "tb-cnt",
          header: { table: "tb-htbl", wrapper: "tb-hw", row: "tb-hr", cell: "tb-hc" },
          body: { wrapper: "tb-bw", row: "tb-br", cell: "tb-bc" },
          pagination: { root: "tb-pr", item: "tb-pi" },
        }}
      />
    ));
    for (const cls of [
      "tb-sec",
      "tb-cnt",
      "tb-htbl",
      "tb-hw",
      "tb-hr",
      "tb-hc",
      "tb-bw",
      "tb-br",
      "tb-bc",
      "tb-pr",
      "tb-pi",
    ]) {
      expect(tb.container.querySelector(`.${cls}`), `missing .${cls}`).not.toBeNull();
    }

    // tooltip: container
    mount(() => (
      <Tooltip open title="Tip" classes={{ container: "tt-cnt" }}>
        <span>T</span>
      </Tooltip>
    ));
    expect(document.body.querySelector(".tt-cnt")).not.toBeNull();

    // tour: close, indicator
    const [openTour] = createSignal(true);
    mount(() => (
      <Tour
        open={openTour()}
        steps={[{ title: "Step 1", description: "Desc 1" }]}
        classes={{ close: "tr-close", indicator: "tr-ind" }}
      />
    ));
    expect(document.body.querySelector(".tr-close")).not.toBeNull();
    expect(document.body.querySelector(".tr-ind")).not.toBeNull();

    // tree: itemSwitcher
    const tr = mount(() => (
      <Tree
        treeData={[{ key: "p", title: "Parent", children: [{ key: "c", title: "Child" }] }]}
        classes={{ itemSwitcher: "tr-sw" }}
      />
    ));
    expect(tr.container.querySelector(".tr-sw")).not.toBeNull();
    expect(msgHolder).toBeDefined();
  });
});
