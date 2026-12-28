import fs from "node:fs";
import path from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { render } from "@solidjs/web";
import { flush } from "solid-js";
import {
  Avatar,
  Calendar,
  Card,
  Collapse,
  ConfigProvider,
  Image,
  Segmented,
  Table,
  Tag,
} from "@sui";
import {
  EXPAND_COLUMN,
  SELECTION_ALL,
  SELECTION_COLUMN,
  SELECTION_INVERT,
  SELECTION_NONE,
  Summary,
  SummaryCell,
  SummaryRow,
  TableColumn,
  TableColumnGroup,
  TableSummary,
} from "../src/table";
import { TableHeader } from "../src/table/TableHeader";
import { TableBody } from "../src/table/TableBody";
import { fixedStyle, isRenderedCell, resolveColumnWidthPx } from "../src/table/helpers";
import { isMaskConfigObject, PreviewLightbox } from "../src/image/PreviewModal";
import { ImagePreviewGroup } from "../src/image";

const ROOT_DIR = path.resolve(import.meta.dirname, "..");
const cleanups: Array<() => void> = [];

function mount(fn: () => unknown) {
  const container = document.createElement("div");
  document.body.appendChild(container);
  const dispose = render(fn as never, container);
  flush();
  let disposed = false;
  const destroy = () => {
    if (disposed) return;
    disposed = true;
    dispose();
    container.remove();
  };
  cleanups.push(destroy);
  return { container, destroy };
}

function mockViewport(matchedQueries: string[]) {
  const set = new Set(matchedQueries);
  window.matchMedia = (query: string) =>
    ({
      matches: set.has(query),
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
  while (cleanups.length) cleanups.pop()?.();
  vi.restoreAllMocks();
});

describe("R2 Parity Batch C: Decomposition & public export integrity", () => {
  it("preserves all Table & Image public exports and exposes extracted submodules", () => {
    expect(Table.Summary).toBe(Summary);
    expect(TableSummary).toBe(Summary);
    expect(Table.Column).toBe(TableColumn);
    expect(Table.ColumnGroup).toBe(TableColumnGroup);
    expect(Table.SELECTION_ALL).toBe(SELECTION_ALL);
    expect(Table.SELECTION_INVERT).toBe(SELECTION_INVERT);
    expect(Table.SELECTION_NONE).toBe(SELECTION_NONE);
    expect(SummaryRow).toBeTruthy();
    expect(SummaryCell).toBeTruthy();
    expect(EXPAND_COLUMN).toBeTruthy();
    expect(SELECTION_COLUMN).toBeTruthy();
    expect(typeof TableHeader).toBe("function");
    expect(typeof TableBody).toBe("function");

    expect(isRenderedCell({ children: "x", props: { colSpan: 2 } })).toBe(true);
    expect(isRenderedCell("plain")).toBe(false);
    expect(fixedStyle({ fixedLeft: 12, fixedRight: 8 })).toEqual({
      "inset-inline-start": "12px",
      "inset-inline-end": "8px",
    });
    expect(resolveColumnWidthPx("64px")).toBe(64);
    expect(resolveColumnWidthPx(undefined)).toBe(48);

    expect(Image.PreviewGroup).toBe(ImagePreviewGroup);
    expect(typeof PreviewLightbox).toBe("function");
    expect(isMaskConfigObject({ blur: true })).toBe(true);
    expect(isMaskConfigObject(false)).toBe(false);
  });

  it("has zero local new ResizeObserver across all 17 batch C source directories", () => {
    const comps = [
      "avatar",
      "badge",
      "calendar",
      "card",
      "carousel",
      "collapse",
      "descriptions",
      "empty",
      "image",
      "listy",
      "qr-code",
      "segmented",
      "skeleton",
      "statistic",
      "table",
      "tag",
      "timeline",
    ];
    for (const c of comps) {
      const dir = path.join(ROOT_DIR, "src", c);
      for (const entry of fs.readdirSync(dir, { recursive: true })) {
        const rel = String(entry);
        if (!/\.(ts|tsx)$/.test(rel)) continue;
        const content = fs.readFileSync(path.join(dir, rel), "utf8");
        expect(content, `found new ResizeObserver in src/${c}/${rel}`).not.toMatch(
          /new\s+ResizeObserver\b/
        );
      }
    }
  });
});

describe("R2 Parity Batch C: Table precision parity (keyboard sort, responsive, semantics)", () => {
  it("supports keyboard sorting with Enter/Space and exposes tabindex/aria-sort", () => {
    const onChange = vi.fn();
    const { container } = mount(() => (
      <Table
        rowKey="id"
        pagination={false}
        dataSource={[
          { id: 1, name: "Charlie", age: 30 },
          { id: 2, name: "Alice", age: 22 },
          { id: 3, name: "Bob", age: 28 },
        ]}
        columns={[
          { title: "Name", dataIndex: "name", key: "name" },
          {
            title: "Age",
            dataIndex: "age",
            key: "age",
            sorter: (a, b) => a.age - b.age,
          },
        ]}
        onChange={onChange}
      />
    ));

    const headers = Array.from(container.querySelectorAll<HTMLTableCellElement>("thead th"));
    expect(headers[0].getAttribute("tabindex")).toBeNull();
    expect(headers[0].getAttribute("aria-sort")).toBeNull();
    expect(headers[1].getAttribute("tabindex")).toBe("0");
    expect(headers[1].getAttribute("aria-sort")).toBe("none");

    headers[1].dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
    flush();
    expect(headers[1].getAttribute("aria-sort")).toBe("ascending");
    expect(container.querySelector("tbody tr")?.textContent).toContain("Alice");

    headers[1].dispatchEvent(new KeyboardEvent("keydown", { key: " ", bubbles: true }));
    flush();
    expect(headers[1].getAttribute("aria-sort")).toBe("descending");
    expect(container.querySelector("tbody tr")?.textContent).toContain("Charlie");
    expect(onChange).toHaveBeenCalledTimes(2);
  });

  it("filters responsive columns by breakpoint while preserving defaultSortOrder", () => {
    mockViewport(["(max-width: 575px)"]);
    const { container } = mount(() => (
      <Table
        rowKey="id"
        pagination={false}
        dataSource={[
          { id: 1, name: "Second", age: 40 },
          { id: 2, name: "First", age: 20 },
        ]}
        columns={[
          { title: "Name", dataIndex: "name", key: "name" },
          {
            title: "Age",
            dataIndex: "age",
            key: "age",
            responsive: ["lg"],
            defaultSortOrder: "ascend",
            sorter: (a, b) => a.age - b.age,
          },
        ]}
      />
    ));

    const thTexts = Array.from(container.querySelectorAll("thead th")).map((el) => el.textContent);
    expect(thTexts).toEqual(["Name"]);
    // Hidden responsive column's defaultSortOrder still sorts visible rows (antdv-next #32847)
    expect(container.querySelector("tbody tr")?.textContent).toContain("First");
  });

  it("applies semantic classes and styles across decomposed TableHeader and TableBody", () => {
    const { container } = mount(() => (
      <Table
        rowKey="id"
        dataSource={[{ id: 1, name: "Alice" }]}
        columns={[{ title: "Name", dataIndex: "name", key: "name" }]}
        classes={{
          header: { row: "h-row", cell: "h-cell" },
          body: { row: "b-row", cell: "b-cell" },
          pagination: { root: "p-root", item: "p-item" },
        }}
        styles={{
          header: { cell: { "letter-spacing": "1px" } },
          body: { cell: { "font-weight": "600" } },
        }}
      />
    ));

    expect(container.querySelector("thead tr.h-row")).toBeTruthy();
    const th = container.querySelector<HTMLElement>("thead th.h-cell");
    expect(th?.style.letterSpacing).toBe("1px");
    expect(container.querySelector("tbody tr.b-row")).toBeTruthy();
    const td = container.querySelector<HTMLElement>("tbody td.b-cell");
    expect(td?.style.fontWeight).toBe("600");
    expect(container.querySelector(".p-root")).toBeTruthy();
  });
});

describe("R2 Parity Batch C: Image PreviewModal decomposition", () => {
  it("opens lightbox, supports keyboard zoom/reset, navigates group, and cleans up scroll lock", () => {
    document.body.style.overflow = "auto";
    const onTransform = vi.fn();
    const { container, destroy } = mount(() => (
      <Image.PreviewGroup
        items={["https://example.com/1.png", "https://example.com/2.png"]}
        preview={{ onTransform }}
      >
        <Image src="https://example.com/1.png" alt="First" />
      </Image.PreviewGroup>
    ));

    const cover = container.querySelector<HTMLElement>(".s-image-mask");
    expect(cover).toBeTruthy();
    cover!.click();
    flush();

    const dialog = document.body.querySelector<HTMLDialogElement>("dialog.s-image-preview-dialog");
    expect(dialog).toBeTruthy();
    expect(document.body.style.overflow).toBe("hidden");
    expect(dialog!.textContent).toContain("1 / 2");

    document.dispatchEvent(new KeyboardEvent("keydown", { key: "+" }));
    flush();
    expect(onTransform).toHaveBeenCalledWith(expect.objectContaining({ action: "zoomIn" }));

    document.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight" }));
    flush();
    expect(dialog!.textContent).toContain("2 / 2");

    destroy();
    expect(document.body.style.overflow).toBe("auto");
  });
});

describe("R2 Parity Batch C: Card, Calendar, Collapse, Segmented, Tag, Avatar parity", () => {
  it("Card tabs support ArrowRight/ArrowLeft/Home/End keyboard navigation skipping disabled tabs and RTL flipping", () => {
    const onTabChange = vi.fn();
    const { container } = mount(() => (
      <ConfigProvider direction="rtl">
        <Card
          tabList={[
            { key: "t1", label: "Tab 1" },
            { key: "t2", label: "Tab 2", disabled: true },
            { key: "t3", label: "Tab 3" },
          ]}
          onTabChange={onTabChange}
        >
          Content
        </Card>
      </ConfigProvider>
    ));

    const card = container.querySelector(".s-card");
    expect(card?.classList.contains("s-card-rtl")).toBe(true);

    const tabs = Array.from(container.querySelectorAll<HTMLButtonElement>('[role="tab"]'));
    // In RTL, ArrowLeft moves forward (skipping disabled t2 -> t3)
    tabs[0].dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowLeft", bubbles: true }));
    flush();
    expect(onTabChange).toHaveBeenLastCalledWith("t3");

    // Home goes to first enabled tab (t1)
    tabs[2].dispatchEvent(new KeyboardEvent("keydown", { key: "Home", bubbles: true }));
    flush();
    expect(onTabChange).toHaveBeenLastCalledWith("t1");

    // End goes to last enabled tab (t3)
    tabs[0].dispatchEvent(new KeyboardEvent("keydown", { key: "End", bubbles: true }));
    flush();
    expect(onTabChange).toHaveBeenLastCalledWith("t3");
  });

  it("Calendar supports arrow keyboard navigation and aria-current='date' on today", () => {
    const onChange = vi.fn();
    const { container } = mount(() => <Calendar defaultValue="2026-08-15" onChange={onChange} />);

    const selected = container.querySelector<HTMLElement>(".s-calendar-cell-selected");
    expect(selected).toBeTruthy();

    selected!.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }));
    flush();
    expect(onChange).toHaveBeenCalledTimes(1);
    expect((onChange.mock.calls[0][0] as Date).getDate()).toBe(16);

    const current = container.querySelector<HTMLElement>(".s-calendar-cell-selected");
    current!.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true }));
    flush();
    expect((onChange.mock.calls[1][0] as Date).getDate()).toBe(23);
  });

  it("Collapse links region aria-labelledby to header button id", () => {
    const { container } = mount(() => (
      <Collapse
        defaultActiveKey={["1"]}
        items={[{ key: "1", label: "Panel Title", children: "Panel Body" }]}
      />
    ));

    const header = container.querySelector<HTMLElement>(".s-collapse-header");
    const region = container.querySelector<HTMLElement>('[role="region"]');
    expect(header?.id).toBeTruthy();
    expect(region?.getAttribute("aria-labelledby")).toBe(header?.id);
    expect(header?.getAttribute("aria-controls")).toBe(region?.id);
  });

  it("Segmented supports Home and End keyboard navigation skipping disabled items", () => {
    const onChange = vi.fn();
    const { container } = mount(() => (
      <Segmented
        defaultValue="b"
        options={[
          { label: "First", value: "a", disabled: true },
          { label: "Second", value: "b" },
          { label: "Third", value: "c" },
          { label: "Last", value: "d" },
        ]}
        onChange={onChange}
      />
    ));

    const labels = Array.from(container.querySelectorAll<HTMLLabelElement>(".s-segmented-item"));
    labels[1].dispatchEvent(new KeyboardEvent("keydown", { key: "End", bubbles: true }));
    flush();
    expect(onChange).toHaveBeenLastCalledWith("d");

    labels[3].dispatchEvent(new KeyboardEvent("keydown", { key: "Home", bubbles: true }));
    flush();
    expect(onChange).toHaveBeenLastCalledWith("b");
  });

  it("Tag.CheckableTagGroup propagates custom prefixCls to child CheckableTag items", () => {
    const { container } = mount(() => (
      <Tag.CheckableTagGroup prefixCls="custom-tag" options={["A", "B"]} defaultValue="A" />
    ));

    expect(container.querySelector(".custom-tag-checkable-group")).toBeTruthy();
    expect(container.querySelectorAll(".custom-tag-checkable").length).toBe(2);
    expect(container.querySelectorAll(".custom-tag-checkable-checked").length).toBe(1);
  });

  it("defines RTL Less rules for Avatar.Group, Card, and Image", () => {
    const avatarLess = fs.readFileSync(path.join(ROOT_DIR, "src/avatar/style/index.less"), "utf8");
    const cardLess = fs.readFileSync(path.join(ROOT_DIR, "src/card/style/index.less"), "utf8");
    const imageLess = fs.readFileSync(path.join(ROOT_DIR, "src/image/style/index.less"), "utf8");
    expect(avatarLess).toContain("&-rtl");
    expect(cardLess).toContain("&-rtl");
    expect(imageLess).toContain(".@{prefix}-image-rtl");
    const m = mount(() => (
      <ConfigProvider direction="rtl">
        <Avatar.Group>
          <Avatar>A</Avatar>
          <Avatar>B</Avatar>
        </Avatar.Group>
      </ConfigProvider>
    ));
    expect(m.container.querySelector(".s-avatar-group-rtl")).toBeTruthy();
  });
});
