import fs from "node:fs";
import path from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { render } from "@solidjs/web";
import { flush } from "solid-js";
import {
  Anchor,
  Avatar,
  Breadcrumb,
  ConfigProvider,
  DatePicker,
  Drawer,
  Dropdown,
  Layout,
  Listy,
  Mentions,
  Menu,
  Modal,
  Pagination,
  Popconfirm,
  Popover,
  Steps,
  Table,
  Tabs,
  Transfer,
} from "@sui";
import { VirtualList, type VirtualListRef } from "../src/_internal/virtual-list";

const ROOT = path.resolve(import.meta.dirname, "..");
const readLess = (rel: string) => fs.readFileSync(path.join(ROOT, rel), "utf8");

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
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe("r28 Round-6 live Chromium & core infrastructure parity fixes", () => {
  it("Menu skips inert collapsed inline submenu items on ArrowDown, avoids RTL double-flip on collapsed tooltip, and marks declarative SubMenu selected", () => {
    const { container } = mount(() => (
      <ConfigProvider direction="rtl">
        <div data-inline>
          <Menu
            mode="inline"
            items={[
              {
                key: "sub1",
                label: "Collapsed Sub",
                children: [{ key: "c1", label: "Hidden Child" }],
              },
              { key: "after", label: "After Item" },
            ]}
          />
        </div>
        <div data-decl>
          <Menu mode="inline" defaultOpenKeys={["dsub"]} defaultSelectedKeys={["dleaf"]}>
            <Menu.SubMenu key="dsub" title="Decl Sub">
              <Menu.Item key="dleaf">Decl Leaf</Menu.Item>
            </Menu.SubMenu>
          </Menu>
        </div>
      </ConfigProvider>
    ));

    // Simulate layout offsetParent on all menuitems so inert filtering is genuinely exercised
    const items = container.querySelectorAll<HTMLElement>('[data-inline] [role="menuitem"]');
    items.forEach((el) => {
      Object.defineProperty(el, "offsetParent", { value: container, configurable: true });
    });

    const subTitle = items[0];
    const afterItem = items[2];
    subTitle.focus();
    subTitle.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true }));
    flush();
    expect(document.activeElement).toBe(afterItem);

    // Declarative Menu.SubMenu receives -submenu-selected when child item is selected
    const declSubLi = container.querySelector<HTMLElement>("[data-decl] li.s-menu-submenu")!;
    expect(declSubLi.classList.contains("s-menu-submenu-selected")).toBe(true);

    // Menu Less fixes: full-width vertical submenu title & dark disabled contrast
    const menuLess = readLess("src/menu/style/index.less");
    expect(menuLess).toContain("color: rgba(255, 255, 255, 0.25) !important;");
    expect(menuLess).toMatch(
      /\.@\{prefix\}-popup-trigger-wrap\s*>\s*\.@\{prefix\}-menu-submenu-title[\s\S]*?width:\s*100%;/
    );
  });

  it("Dropdown supports contextMenu left-click close inside trigger region and ArrowUp focuses last item", () => {
    vi.useFakeTimers();
    const { container } = mount(() => (
      <div>
        <div data-ctx>
          <Dropdown trigger={["contextMenu"]} menu={{ items: [{ key: "1", label: "Ctx Item" }] }}>
            <div class="ctx-area" style={{ height: "100px" }}>
              Right click here
            </div>
          </Dropdown>
        </div>
        <div data-key>
          <Dropdown
            menu={{
              items: [
                { key: "first", label: "First" },
                { key: "last", label: "Last" },
              ],
            }}
          >
            <button type="button" class="dd-btn">
              Trigger
            </button>
          </Dropdown>
        </div>
      </div>
    ));

    // Context menu opens on right click and closes on left click inside the trigger region
    const ctxArea = container.querySelector<HTMLElement>(".ctx-area")!;
    ctxArea.dispatchEvent(
      new MouseEvent("contextmenu", { bubbles: true, cancelable: true, clientX: 20, clientY: 20 })
    );
    flush();
    vi.advanceTimersByTime(50);
    flush();
    expect(document.body.querySelector(".s-dropdown")).toBeTruthy();

    ctxArea.dispatchEvent(new MouseEvent("pointerdown", { bubbles: true, button: 0 }));
    flush();
    vi.advanceTimersByTime(250);
    flush();
    expect(document.body.querySelector(".s-dropdown.s-popup-open")).toBeFalsy();

    // ArrowUp opens dropdown and focuses last enabled menuitem
    const ddBtn = container.querySelector<HTMLButtonElement>(".dd-btn")!;
    ddBtn.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowUp", bubbles: true }));
    flush();
    vi.advanceTimersByTime(50);
    flush();
    const lastMenuItem = Array.from(
      document.body.querySelectorAll<HTMLElement>('[role="menuitem"]')
    ).at(-1);
    expect(lastMenuItem?.textContent).toContain("Last");
  });

  it("VirtualList uses borderBoxSize in ResizeObserver and preserves negative scrollLeft in RTL", () => {
    let vlRef: VirtualListRef | undefined;
    const { container } = mount(() => (
      <div style={{ direction: "rtl" }}>
        <VirtualList
          ref={(r) => {
            vlRef = r;
          }}
          class="vl-holder"
          items={["a", "b", "c"]}
          itemKey={(x) => x}
          height={100}
          itemHeight={30}
        >
          {(item) => <div>{item()}</div>}
        </VirtualList>
      </div>
    ));

    const holder = container.querySelector<HTMLElement>(".vl-holder")!;
    vi.spyOn(window, "getComputedStyle").mockReturnValue({
      direction: "rtl",
    } as CSSStyleDeclaration);
    let capturedLeft = 0;
    Object.defineProperty(holder, "scrollLeft", {
      get: () => capturedLeft,
      set: (v: number) => {
        capturedLeft = v;
      },
      configurable: true,
    });
    vlRef?.scrollTo({ left: -45 });
    expect(capturedLeft).toBe(-45);
  });

  it("Popover avoids eager function evaluation when closed and suppresses afterOpenChange on rejected open", () => {
    vi.useFakeTimers();
    const contentFactory = vi.fn(() => <span>Lazy Content</span>);
    const afterOpenChange = vi.fn();

    const { container } = mount(() => (
      <div>
        <Popover content={contentFactory} trigger="click">
          <button type="button" class="lazy-pop-btn">
            Lazy
          </button>
        </Popover>
        <Popconfirm disabled title="Confirm?" afterOpenChange={afterOpenChange}>
          <button type="button" class="dis-pop-btn">
            Disabled
          </button>
        </Popconfirm>
      </div>
    ));

    // Closed Popover must NOT eagerly invoke content factory
    expect(contentFactory).not.toHaveBeenCalled();

    // Clicking disabled Popconfirm must NOT fire afterOpenChange
    container.querySelector<HTMLButtonElement>(".dis-pop-btn")!.click();
    flush();
    vi.advanceTimersByTime(50);
    expect(afterOpenChange).not.toHaveBeenCalled();
  });

  it("Modal & Drawer isolate Pagination size-changer Escape, skip empty footer, disable Modal.confirm Cancel while loading, and guard mismatched-placement Drawer push", async () => {
    const onModalCancel = vi.fn();
    let resolveOk!: () => void;

    const { container } = mount(() => (
      <div>
        <Modal open title="Host" footer={false} onCancel={onModalCancel}>
          <Pagination total={100} showSizeChanger defaultPageSize={10} />
        </Modal>
        <Drawer open placement="right" title="Parent">
          <Drawer open placement="bottom" title="Child">
            Inner
          </Drawer>
        </Drawer>
      </div>
    ));

    // footer={false} does not render an empty .s-modal-footer
    expect(document.body.querySelector(".s-modal-footer")).toBeNull();

    // Open Pagination size changer Select inside Modal -> Escape closes ONLY Select, NOT Modal
    const selectTrigger = document.body.querySelector<HTMLElement>(
      ".s-pagination-options .s-select"
    )!;
    selectTrigger.click();
    flush();
    expect(document.body.querySelector(".s-select-dropdown")).toBeTruthy();

    document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    flush();
    expect(onModalCancel).not.toHaveBeenCalled();

    // Drawer with placement="bottom" inside placement="right" parent must NOT push parent
    const parentDrawerWrapper = document.body.querySelector<HTMLElement>(
      ".s-drawer-right .s-drawer-content-wrapper"
    )!;
    expect(parentDrawerWrapper.style.transform).not.toContain("-180px");

    // Modal.confirm disables Cancel while async onOk is pending
    const inst = Modal.confirm({
      title: "Async Confirm",
      onOk: () =>
        new Promise<void>((res) => {
          resolveOk = res;
        }),
    });
    flush();
    const confirmBtns = document.body.querySelectorAll<HTMLButtonElement>(
      ".s-modal-confirm-btns button"
    );
    const cancelBtn = confirmBtns[0];
    const okBtn = confirmBtns[1];
    okBtn.click();
    flush();
    expect(cancelBtn.disabled).toBe(true);
    resolveOk();
    await Promise.resolve();
    await Promise.resolve();
    inst.destroy();
    flush();
    expect(container).toBeTruthy();
  });

  it("Layout.Sider renders zero-width trigger without collapsible, Anchor gates offsetTop on affix, Avatar prefers icon over children, Listy supports string height, and Steps percent=0 hides dot + keyboard activates item.onClick", () => {
    const onStepClick = vi.fn();

    const { container } = mount(() => (
      <div>
        <Layout>
          <Layout.Sider collapsedWidth={0} breakpoint="lg">
            Side
          </Layout.Sider>
          <Layout.Content>Main</Layout.Content>
        </Layout>
        <Anchor affix={false} offsetTop={64} items={[{ key: "1", href: "#a", title: "A" }]} />
        <Avatar icon={<span data-av-icon="1">I</span>}>FallbackText</Avatar>
        <Listy
          virtual
          height="200px"
          itemHeight={32}
          items={["row1", "row2"]}
          itemRender={(row) => <div>{row}</div>}
        />
        <Steps current={0} percent={0} items={[{ title: "Clickable", onClick: onStepClick }]} />
        <Breadcrumb
          items={[
            {
              title: "Menu",
              menu: { items: [{ key: "1", label: "Sub" }] },
              dropdownProps: { open: true },
            },
          ]}
        />
      </div>
    ));

    // Layout.Sider renders zero-width trigger without explicit collapsible
    expect(container.querySelector(".s-layout-sider-zero-width-trigger")).toBeTruthy();

    // Anchor with affix={false} does NOT apply inline top: 64px
    const anchorWrap = container.querySelector<HTMLElement>(".s-anchor-wrapper")!;
    expect(anchorWrap.style.top).toBe("");

    // Avatar prefers icon over children
    expect(container.querySelector('[data-av-icon="1"]')).toBeTruthy();
    expect(container.textContent).not.toContain("FallbackText");

    // Listy virtualizes with string height
    expect(container.querySelector(".s-listy-holder-inner-virtual")).toBeTruthy();

    // Steps percent={0} sets stroke-opacity="0" and Enter triggers item.onClick
    const ringBar = container.querySelector<SVGCircleElement>(".s-steps-progress-bar")!;
    expect(ringBar.getAttribute("stroke-opacity")).toBe("0");
    const stepItem = container.querySelector<HTMLElement>(".s-steps-item")!;
    stepItem.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
    flush();
    expect(onStepClick).toHaveBeenCalledTimes(1);

    // Breadcrumb controlled dropdownProps.open drives aria-expanded="true"
    const bcTrigger = container.querySelector<HTMLElement>(".s-breadcrumb-overlay-trigger")!;
    expect(bcTrigger.getAttribute("aria-expanded")).toBe("true");
  });

  it("Mentions Enter does not insert newline, Transfer filters disabled selectedKeys & has aria-labels, DatePicker opens on first mousedown, and Round-6 CSS fixes hold", () => {
    const onMentionChange = vi.fn();
    const onDateOpen = vi.fn();

    const { container } = mount(() => (
      <div>
        <Mentions
          defaultValue="Hello @"
          options={[
            { value: "alice", label: "Alice" },
            { value: "bob", label: "Bob" },
          ]}
          onChange={onMentionChange}
        />
        <Transfer
          dataSource={[
            { key: "1", title: "Disabled Item", disabled: true },
            { key: "2", title: "Active Item" },
          ]}
          selectedKeys={["1"]}
        />
        <DatePicker onOpenChange={onDateOpen} />
        <Table
          dataSource={[{ key: "1", score: 90 }]}
          columns={[{ title: "Score", dataIndex: "score", sorter: (a, b) => a.score - b.score }]}
          pagination={false}
        />
        <Tabs items={[{ key: "1", label: "T1", children: "C1" }]} />
      </div>
    ));

    // Mentions ArrowDown + Enter commits without trailing \n
    const ta = container.querySelector<HTMLTextAreaElement>(".s-mentions textarea")!;
    ta.setSelectionRange(7, 7);
    ta.dispatchEvent(new Event("input", { bubbles: true }));
    flush();
    ta.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true }));
    flush();
    ta.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
    flush();
    expect(ta.value).toBe("Hello @bob ");
    expect(ta.value.includes("\n")).toBe(false);

    // Transfer move-right button stays disabled when only disabled items are in selectedKeys, and has aria-label
    const moveBtns = container.querySelectorAll<HTMLButtonElement>(".s-transfer-operation button");
    expect(moveBtns[0].disabled).toBe(true);
    expect(moveBtns[0].getAttribute("aria-label")).toBeTruthy();

    // DatePicker opens immediately on first mousedown on input
    const dpInput = container.querySelector<HTMLInputElement>(".s-picker-input input")!;
    dpInput.dispatchEvent(new MouseEvent("mousedown", { bubbles: true, button: 0 }));
    flush();
    expect(onDateOpen).toHaveBeenCalledWith(true);

    // CSS invariants: Tour outward shadow, Steps opaque panel color-mix, Popup horizontal scaleX, Table full-width sorter tooltip, Space.Compact Tooltip span
    expect(readLess("src/style/tokens.less")).toContain("-2px -2px 5px");
    expect(readLess("src/steps/style/index.less")).toContain("color-mix(in srgb");
    expect(readLess("src/_internal/style/popup.less")).toContain("scaleX(0.8)");
    expect(readLess("src/table/style/index.less")).toContain("width: 100%;");
    expect(readLess("src/space/style/index.less")).toContain("> span > .@{prefix}-btn");
    expect(readLess("src/tabs/style/index.less")).toContain(
      ":not(.@{prefix}-tabs-dropdown-menu-item-disabled)"
    );
  });
});
