import { afterEach, describe, expect, it, vi } from "vitest";
import { render } from "@solidjs/web";
import { createSignal, flush } from "solid-js";
import {
  Cascader,
  Checkbox,
  ConfigProvider,
  Drawer,
  notification,
  Select,
  Tree,
  TreeSelect,
} from "@sui";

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

function NotifHost() {
  const [api, Holder] = notification.useNotification({ top: "2rem", bottom: "1rem" });
  return (
    <>
      <button
        type="button"
        class="fire-notif"
        onClick={() => {
          api.info({ title: "R20 Notice", description: "Body" });
        }}
      >
        Fire
      </button>
      <Holder />
    </>
  );
}

afterEach(() => {
  while (cleanups.length > 0) {
    cleanups.pop()?.();
  }
  notification.destroy();
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe("r20 Antdv Next v1.8.7 behavioral, semantic & a11y parity", () => {
  it("Select wires aria-controls/aria-activedescendant and honors ConfigProvider popupMatchSelectWidth and icons", () => {
    const opts = Array.from({ length: 85 }, (_, i) => ({ value: `v${i}`, label: `Item ${i}` }));
    const { container } = mount(() => (
      <ConfigProvider
        popupMatchSelectWidth={false}
        select={{
          menuItemSelectedIcon: <span class="cfg-sel-icon">OK</span>,
          removeIcon: <span class="cfg-rm-icon">X</span>,
        }}
      >
        <Select mode="multiple" defaultOpen defaultValue={["v0"]} options={opts} />
      </ConfigProvider>
    ));

    const combobox = container.querySelector<HTMLElement>('[role="combobox"]')!;
    const listboxId = combobox.getAttribute("aria-controls")!;
    expect(listboxId).toBeTruthy();
    const listbox = document.body.querySelector<HTMLElement>(`#${CSS.escape(listboxId)}`)!;
    expect(listbox).toBeTruthy();
    expect(listbox.getAttribute("role")).toBe("listbox");

    const activeId0 = combobox.getAttribute("aria-activedescendant")!;
    expect(activeId0).toBe(`${listboxId}_0`);
    expect(listbox.querySelector(`#${CSS.escape(activeId0)}`)).toBeTruthy();

    combobox.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true }));
    flush();
    expect(combobox.getAttribute("aria-activedescendant")).toBe(`${listboxId}_1`);

    // Global popupMatchSelectWidth={false} disables virtual scroll -> all 85 options mounted
    expect(listbox.querySelectorAll('[role="option"]').length).toBe(85);
    expect(listbox.querySelector(".cfg-sel-icon")).toBeTruthy();
    expect(container.querySelector(".cfg-rm-icon")).toBeTruthy();
  });

  it("Cascader exposes aria-haspopup/aria-controls/aria-disabled and reads ConfigProvider icons", () => {
    const options = [
      {
        value: "zj",
        label: "Zhejiang",
        children: [{ value: "hz", label: "Hangzhou" }],
      },
    ];
    const { container } = mount(() => (
      <ConfigProvider
        cascader={{
          expandIcon: <span class="cfg-casc-expand">&gt;</span>,
          allowClear: { clearIcon: <span class="cfg-casc-clear">CLR</span> },
        }}
      >
        <div>
          <Cascader class="casc-active" defaultOpen defaultValue={["zj", "hz"]} options={options} />
          <Cascader class="casc-disabled" disabled options={options} />
        </div>
      </ConfigProvider>
    ));

    const activeBox = container.querySelector<HTMLElement>(".casc-active")!;
    expect(activeBox.getAttribute("aria-haspopup")).toBe("listbox");
    const popupId = activeBox.getAttribute("aria-controls")!;
    expect(popupId).toBeTruthy();
    expect(document.body.querySelector(`#${CSS.escape(popupId)}`)).toBeTruthy();
    expect(document.body.querySelector(".cfg-casc-expand")).toBeTruthy();
    expect(container.querySelector(".cfg-casc-clear")).toBeTruthy();

    const disabledBox = container.querySelector<HTMLElement>(".casc-disabled")!;
    expect(disabledBox.getAttribute("aria-disabled")).toBe("true");
  });

  it("Tree enables virtual scrolling by default when height is set and respects ConfigProvider virtual=false", () => {
    const many = Array.from({ length: 120 }, (_, i) => ({
      key: `k${i}`,
      title: `Node ${i}`,
    }));

    const { container } = mount(() => (
      <div>
        <div class="tree-default-virt">
          <Tree treeData={many} height={200} />
        </div>
        <ConfigProvider virtual={false}>
          <div class="tree-cfg-off">
            <Tree treeData={many} height={200} />
          </div>
        </ConfigProvider>
      </div>
    ));

    const virtCount = container.querySelectorAll(".tree-default-virt [role='treeitem']").length;
    const offCount = container.querySelectorAll(".tree-cfg-off [role='treeitem']").length;
    expect(virtCount).toBeLessThan(60);
    expect(offCount).toBe(120);
  });

  it("TreeSelect forwards treeLine object, switcherIcon from ConfigProvider, treeExpandAction, and aria-controls", () => {
    const treeData = [
      {
        value: "p1",
        title: "Parent 1",
        children: [{ value: "c1", title: "Child 1" }],
      },
    ];
    const { container } = mount(() => (
      <ConfigProvider
        treeSelect={{
          switcherIcon: <span class="cfg-ts-switch">S</span>,
        }}
      >
        <TreeSelect
          defaultOpen
          treeData={treeData}
          treeLine={{ showLeafIcon: false }}
          treeExpandAction="click"
        />
      </ConfigProvider>
    ));

    const box = container.querySelector<HTMLElement>('[role="combobox"]')!;
    expect(box.getAttribute("aria-haspopup")).toBe("listbox");
    const popupId = box.getAttribute("aria-controls")!;
    expect(popupId).toBeTruthy();
    const popup = document.body.querySelector<HTMLElement>(`#${CSS.escape(popupId)}`)!;
    expect(popup).toBeTruthy();
    expect(popup.querySelector(".s-tree-show-line")).toBeTruthy();
    expect(popup.querySelector(".s-tree-leaf-line-icon")).toBeNull();
    expect(popup.querySelector(".cfg-ts-switch")).toBeTruthy();

    // Clicking parent title expands because treeExpandAction="click"
    popup.querySelector<HTMLElement>(".s-tree-node-content-wrapper")!.click();
    flush();
    expect(popup.querySelectorAll('[role="treeitem"]').length).toBe(2);
  });

  it("Checkbox fires per-option onChange before Checkbox.Group onChange", () => {
    const order: string[] = [];
    const { container } = mount(() => (
      <Checkbox.Group
        options={[
          {
            label: "Alpha",
            value: "a",
            onChange: () => order.push("option"),
          },
        ]}
        onChange={() => order.push("group")}
      />
    ));

    const input = container.querySelector<HTMLInputElement>('input[type="checkbox"]')!;
    input.checked = true;
    input.dispatchEvent(new Event("change", { bubbles: true }));
    flush();
    expect(order).toEqual(["option", "group"]);
  });

  it("Drawer supports string push distance and focusTriggerAfterClose=false", () => {
    vi.useFakeTimers();
    const [open1, setOpen1] = createSignal(true);
    const [open2, setOpen2] = createSignal(true);
    const app = mount(() => (
      <div>
        <button type="button" class="drawer-trigger">
          Open
        </button>
        <Drawer
          open={open1()}
          placement="right"
          push={{ distance: "120px" }}
          focusTriggerAfterClose={false}
          title="Parent"
        >
          <Drawer open={open2()} placement="right" title="Child">
            Child
          </Drawer>
        </Drawer>
      </div>
    ));

    const wrappers = document.body.querySelectorAll<HTMLElement>(".s-drawer-content-wrapper");
    expect(wrappers[0].style.transform).toBe("translateX(-120px)");

    // Close parent with focusTriggerAfterClose={false}
    const trigger = app.container.querySelector<HTMLButtonElement>(".drawer-trigger")!;
    trigger.focus();
    setOpen2(false);
    setOpen1(false);
    flush();
    vi.advanceTimersByTime(350);
    flush();
    expect(document.activeElement).toBe(document.body);
  });

  it("Notification applies ConfigProvider class, style, closeIcon, and string top/bottom without double px", () => {
    const { container } = mount(() => (
      <ConfigProvider
        notification={{
          class: "cfg-notif-root",
          style: { "letter-spacing": "1px" },
          closeIcon: <span class="cfg-notif-close">X</span>,
        }}
      >
        <NotifHost />
      </ConfigProvider>
    ));

    container.querySelector<HTMLButtonElement>(".fire-notif")!.click();
    flush();

    const listEl = document.body.querySelector<HTMLElement>(".s-notification-list")!;
    expect(listEl.style.getPropertyValue("--s-notif-top")).toBe("2rem");
    expect(listEl.style.getPropertyValue("--s-notif-bottom")).toBe("1rem");

    const notice = document.body.querySelector<HTMLElement>(
      ".s-notification-notice.cfg-notif-root"
    )!;
    expect(notice).toBeTruthy();
    expect(notice.style.letterSpacing).toBe("1px");
    expect(notice.querySelector(".cfg-notif-close")).toBeTruthy();
  });
});
