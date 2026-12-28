import fs from "node:fs";
import path from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { render } from "@solidjs/web";
import { createSignal, flush } from "solid-js";
import { Checkbox, Popover, Table, Tooltip } from "@sui";

const ROOT_DIR = path.resolve(import.meta.dirname, "..");

function readLess(relPath: string): string {
  return fs.readFileSync(path.join(ROOT_DIR, relPath), "utf8").replace(/@\{prefix\}/g, "s");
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
  document.body
    .querySelectorAll(".s-popup, .s-tooltip, .s-popover, .s-dropdown, .s-wave")
    .forEach((el) => el.remove());
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe("r5 user reported UI & behavior bugs", () => {
  it("1. TimePicker keeps scrollbar hidden on hover so column content never shifts", () => {
    const less = readLess("src/time-picker/style/index.less");
    const colBlock = less.match(/\.s-picker-time-column\s*\{[\s\S]*?\n\}/)?.[0] ?? "";
    expect(colBlock).toContain("overflow-y: auto;");
    expect(colBlock).toContain("scrollbar-width: none;");
    expect(colBlock).toContain("&::-webkit-scrollbar");
    expect(colBlock).toContain("display: none;");
    expect(colBlock).not.toContain("scrollbar-width: thin");
    expect(colBlock).not.toContain("&:hover");
    expect(colBlock).not.toMatch(/width:\s*5px/);
  });

  it("2. Checkbox keeps icon and indeterminate mark out-of-flow with zero-bounce animations", () => {
    const less = readLess("src/checkbox/style/index.less");
    expect(less).toMatch(/&-inner\s*\{[^}]*display:\s*block;/s);
    expect(less).not.toMatch(/&-inner\s*\{[^}]*display:\s*inline-flex;/s);
    expect(less).not.toMatch(/transition:[^;]*transform[^;]*ease-out-back/s);

    expect(less).toMatch(
      /&-check-icon\s*\{[^}]*position:\s*absolute;[^}]*inset:\s*0;[^}]*margin:\s*auto;/s
    );
    expect(less).toContain("animation: s-checkbox-check 0.15s var(--s-motion-ease-out) both;");
    expect(less).not.toContain("1.46");
    expect(less).not.toContain("s-zoom-in");

    expect(less).toMatch(
      /&-indeterminate\s+&-inner\s*\{[\s\S]*?&::after\s*\{[^}]*position:\s*absolute;[^}]*top:\s*50%;[^}]*left:\s*50%;[^}]*transform:\s*translate\(-50%,\s*-50%\);/s
    );
    expect(less).toContain(
      "animation: s-checkbox-indeterminate 0.14s var(--s-motion-ease-out) both;"
    );

    const [checked, setChecked] = createSignal(false);
    const [indeterminate, setIndeterminate] = createSignal(false);
    const { container } = mount(() => (
      <Checkbox checked={checked()} indeterminate={indeterminate()}>
        Remember me
      </Checkbox>
    ));

    const inner = container.querySelector<HTMLElement>(".s-checkbox-inner")!;
    expect(inner.querySelector(".s-checkbox-check-icon")).toBeNull();

    setChecked(true);
    flush();
    expect(inner.querySelector(".s-checkbox-check-icon")).toBeTruthy();

    setIndeterminate(true);
    flush();
    expect(inner.querySelector(".s-checkbox-check-icon")).toBeNull();
    expect(container.querySelector(".s-checkbox-indeterminate")).toBeTruthy();

    setIndeterminate(false);
    setChecked(false);
    flush();
    expect(inner.querySelector(".s-checkbox-check-icon")).toBeNull();
    expect(container.querySelector(".s-checkbox-indeterminate")).toBeNull();
  });

  it("3a. Tooltip preserves content on 2nd hover when sharing a single DOM node across instances", () => {
    const sharedNode = document.createElement("span");
    sharedNode.textContent = "prompt text";

    const [openA, setOpenA] = createSignal(false);
    const [openB, setOpenB] = createSignal(false);

    mount(() => (
      <div>
        <Tooltip open={openA()} title={sharedNode} overlayClassName="tip-a">
          <button type="button">A</button>
        </Tooltip>
        <Tooltip open={openB()} title={sharedNode} overlayClassName="tip-b">
          <button type="button">B</button>
        </Tooltip>
      </div>
    ));

    // Open A (1st hover)
    setOpenA(true);
    flush();
    const innerA = document.body.querySelector<HTMLElement>(".tip-a .s-tooltip-inner")!;
    expect(innerA.textContent).toBe("prompt text");

    // Close A, open B (B steals sharedNode)
    setOpenA(false);
    setOpenB(true);
    flush();
    const innerB = document.body.querySelector<HTMLElement>(".tip-b .s-tooltip-inner")!;
    expect(innerB.textContent).toBe("prompt text");

    // Close B, open A again (2nd hover) -> A must still have content
    setOpenB(false);
    setOpenA(true);
    flush();
    expect(innerA.textContent).toBe("prompt text");
  });

  it("3b. Tooltip with destroyOnHidden re-renders function title freshly on 2nd open", async () => {
    const [open, setOpen] = createSignal(false);
    let calls = 0;

    mount(() => (
      <Tooltip
        open={open()}
        destroyOnHidden
        overlayClassName="tip-destroy"
        title={() => {
          calls += 1;
          const el = document.createElement("span");
          el.textContent = "Dynamic tip";
          return el;
        }}
      >
        <button type="button">Hover</button>
      </Tooltip>
    ));

    setOpen(true);
    flush();
    expect(document.body.querySelector(".tip-destroy .s-tooltip-inner")?.textContent).toBe(
      "Dynamic tip"
    );
    const callsAfterFirst = calls;

    setOpen(false);
    flush();
    await new Promise((r) => setTimeout(r, 260));
    flush();
    expect(document.body.querySelector(".tip-destroy")).toBeNull();

    setOpen(true);
    flush();
    expect(calls).toBeGreaterThan(callsAfterFirst);
    expect(document.body.querySelector(".tip-destroy .s-tooltip-inner")?.textContent).toBe(
      "Dynamic tip"
    );
  });

  it("3c. Tooltip with plain string title keeps content across open -> close -> open", () => {
    const [open, setOpen] = createSignal(false);
    mount(() => (
      <Tooltip open={open()} overlayClassName="tip-str" title="prompt text">
        <button type="button">Hover</button>
      </Tooltip>
    ));

    setOpen(true);
    flush();
    expect(document.body.querySelector(".tip-str .s-tooltip-inner")?.textContent).toBe(
      "prompt text"
    );

    setOpen(false);
    flush();

    setOpen(true);
    flush();
    expect(document.body.querySelector(".tip-str .s-tooltip-inner")?.textContent).toBe(
      "prompt text"
    );
  });

  it("3d. Popover preserves shared DOM node content when reopened on 2nd instance switch", () => {
    const sharedTitle = document.createElement("span");
    sharedTitle.textContent = "Shared Title";
    const sharedContent = document.createElement("div");
    sharedContent.textContent = "Shared Body";

    const [openA, setOpenA] = createSignal(false);
    const [openB, setOpenB] = createSignal(false);

    mount(() => (
      <div>
        <Popover
          open={openA()}
          title={sharedTitle}
          content={sharedContent}
          overlayClassName="pop-a"
        >
          <button type="button">A</button>
        </Popover>
        <Popover
          open={openB()}
          title={sharedTitle}
          content={sharedContent}
          overlayClassName="pop-b"
        >
          <button type="button">B</button>
        </Popover>
      </div>
    ));

    setOpenA(true);
    flush();
    expect(document.body.querySelector(".pop-a .s-popover-title")?.textContent).toBe(
      "Shared Title"
    );
    expect(document.body.querySelector(".pop-a .s-popover-inner-content")?.textContent).toBe(
      "Shared Body"
    );

    setOpenA(false);
    setOpenB(true);
    flush();
    expect(document.body.querySelector(".pop-b .s-popover-title")?.textContent).toBe(
      "Shared Title"
    );

    setOpenB(false);
    setOpenA(true);
    flush();
    expect(document.body.querySelector(".pop-a .s-popover-title")?.textContent).toBe(
      "Shared Title"
    );
    expect(document.body.querySelector(".pop-a .s-popover-inner-content")?.textContent).toBe(
      "Shared Body"
    );
  });

  it("4. Table keeps header checkbox centered while .s-table-selection-extra is absolutely positioned and clickable", () => {
    const { container } = mount(() => (
      <Table
        pagination={false}
        dataSource={[
          { key: "1", name: "Edward King 1" },
          { key: "2", name: "Edward King 2" },
        ]}
        columns={[{ title: "Name", dataIndex: "name" }]}
        rowSelection={{
          selections: [Table.SELECTION_ALL, Table.SELECTION_INVERT],
        }}
      />
    ));

    const selTh = container.querySelector<HTMLElement>("thead th.s-table-selection-column")!;
    expect(selTh.style.width).toBe("60px");

    const trigger = selTh.querySelector<HTMLButtonElement>(".s-table-selection-extra-trigger")!;
    expect(trigger).toBeTruthy();

    trigger.click();
    flush();
    const menu = document.body.querySelector(".s-dropdown-menu, [role='menu']");
    expect(menu).toBeTruthy();

    const less = readLess("src/table/style/index.less");
    expect(less).toMatch(/\.s-table-selection-column\s*\{[^}]*overflow:\s*visible;/s);
    expect(less).toMatch(
      /\.s-table-selection-extra\s*\{[^}]*position:\s*absolute;[^}]*top:\s*50%;[^}]*inset-inline-start:\s*calc\(100%\s*\+\s*2px\);[^}]*transform:\s*translateY\(-50%\);[^}]*z-index:\s*2;[^}]*pointer-events:\s*auto;/s
    );
  });
});
