import { afterEach, describe, expect, it, vi } from "vitest";
import { render } from "@solidjs/web";
import { createSignal, flush } from "solid-js";
import {
  Button,
  ConfigProvider,
  Dropdown,
  Menu,
  message,
  Modal,
  Popconfirm,
  Popover,
  Tabs,
  Tooltip,
} from "@sui";
import type { MenuRef } from "../src/menu/types";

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

async function flushMicrotasks() {
  await Promise.resolve();
  await Promise.resolve();
  flush();
}

function MsgHost() {
  const [api, holder] = message.useMessage({ top: "2rem" });
  return (
    <>
      <button
        type="button"
        class="fire-msg"
        onClick={() => {
          api.info("Hello R19");
        }}
      >
        Fire
      </button>
      {holder}
    </>
  );
}

afterEach(() => {
  while (cleanups.length > 0) {
    cleanups.pop()?.();
  }
  Modal.destroyAll();
  message.destroy();
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe("r19 Antdv Next v1.8.7 behavioral, semantic & a11y parity", () => {
  it("Modal supports xxxl width, closable callbacks, confirm footer, autoFocusButton, global icons, and confirm aria-labelledby", async () => {
    const origWidth = window.innerWidth;
    Object.defineProperty(window, "innerWidth", { value: 1920, configurable: true });
    try {
      const onClose = vi.fn();
      const afterClose = vi.fn();
      const [open, setOpen] = createSignal(true);

      const app = mount(() => (
        <Modal
          open={open()}
          getContainer={false}
          title="XXXL Modal"
          width={{ xl: 600, xxxl: 900 }}
          closable={{ onClose, afterClose }}
          onCancel={() => setOpen(false)}
        >
          Content
        </Modal>
      ));

      const containerEl = app.container.querySelector<HTMLElement>(".s-modal-container")!;
      expect(containerEl.style.width).toBe("900px");

      vi.useFakeTimers();
      app.container.querySelector<HTMLButtonElement>(".s-modal-close")!.click();
      flush();
      expect(onClose).toHaveBeenCalledTimes(1);
      vi.advanceTimersByTime(250);
      flush();
      expect(afterClose).toHaveBeenCalledTimes(1);
      vi.useRealTimers();
    } finally {
      Object.defineProperty(window, "innerWidth", { value: origWidth, configurable: true });
    }

    // Confirm with footer=null
    const noFooter = Modal.confirm({
      title: "No Footer",
      content: "Body",
      footer: null,
      getContainer: () => document.body,
    });
    flush();
    const dialogs = document.body.querySelectorAll(".s-modal-confirm");
    const lastDialog = dialogs[dialogs.length - 1] as HTMLElement;
    const titleEl = lastDialog.querySelector<HTMLElement>(".s-modal-confirm-title")!;
    expect(titleEl.id).toBeTruthy();
    expect(lastDialog.getAttribute("aria-labelledby")).toBe(titleEl.id);
    expect(lastDialog.querySelector(".s-modal-confirm-btns")).toBeNull();
    noFooter.destroy();
    flush();

    // Confirm with custom footer function + autoFocusButton="cancel" + ConfigProvider warningIcon
    let receivedOk = false;
    let receivedCancel = false;
    const host = document.createElement("div");
    document.body.appendChild(host);
    cleanups.push(() => host.remove());

    const HookHost = () => {
      const [modalApi, ModalHolder] = Modal.useModal();
      return (
        <ConfigProvider modal={{ warningIcon: <span class="cfg-warn-icon">!</span> }}>
          <button
            type="button"
            class="open-confirm"
            onClick={() => {
              modalApi.confirm({
                title: "Custom Footer",
                autoFocusButton: "cancel",
                getContainer: false,
                footer: (_origin, { OkBtn, CancelBtn }) => {
                  receivedOk = typeof OkBtn === "function";
                  receivedCancel = typeof CancelBtn === "function";
                  return (
                    <div class="custom-confirm-footer">
                      <CancelBtn />
                      <OkBtn />
                    </div>
                  );
                },
              });
            }}
          >
            Open
          </button>
          <ModalHolder />
        </ConfigProvider>
      );
    };

    const hookApp = mount(() => <HookHost />);
    hookApp.container.querySelector<HTMLButtonElement>(".open-confirm")!.click();
    flush();
    await flushMicrotasks();

    expect(receivedOk).toBe(true);
    expect(receivedCancel).toBe(true);
    expect(hookApp.container.querySelector(".cfg-warn-icon")).toBeTruthy();
    const btns = hookApp.container.querySelectorAll<HTMLButtonElement>(
      ".custom-confirm-footer button"
    );
    expect(btns.length).toBe(2);
    expect(document.activeElement).toBe(btns[0]);
  });

  it("Message applies ConfigProvider.message class/style via useMessage and formats string top without double px", () => {
    const { container } = mount(() => (
      <ConfigProvider
        message={{
          class: "cfg-msg-root",
          style: { "letter-spacing": "2px" },
        }}
      >
        <MsgHost />
      </ConfigProvider>
    ));
    container.querySelector<HTMLButtonElement>(".fire-msg")!.click();
    flush();

    const listEl = document.body.querySelector<HTMLElement>(".s-message-list")!;
    expect(listEl.style.getPropertyValue("--s-message-top")).toBe("2rem");

    const noticeRoot = document.body.querySelector<HTMLElement>(".s-message.cfg-msg-root")!;
    expect(noticeRoot).toBeTruthy();
    expect(noticeRoot.style.letterSpacing).toBe("2px");
  });

  it("Tooltip adds default s-tooltip-open on trigger wrapper alongside custom openClass", () => {
    const { container } = mount(() => (
      <Tooltip title="Tip" open openClass="custom-open">
        <Button>Target</Button>
      </Tooltip>
    ));
    const wrap = container.querySelector<HTMLElement>(".s-popup-trigger-wrap")!;
    expect(wrap.classList.contains("s-tooltip-open")).toBe(true);
    expect(wrap.classList.contains("custom-open")).toBe(true);
  });

  it("Popover adds s-popover-open when open and applies preset color to container and arrow", () => {
    const { container } = mount(() => (
      <Popover title="Colored" content="Body" open color="purple">
        <Button>Trigger</Button>
      </Popover>
    ));
    const wrap = container.querySelector<HTMLElement>(".s-popup-trigger-wrap")!;
    expect(wrap.classList.contains("s-popover-open")).toBe(true);

    const inner = document.body.querySelector<HTMLElement>(".s-popover-inner")!;
    expect(inner.style.background).toBeTruthy();
    expect(inner.style.color).toBe("#ffffff");

    const popup = document.body.querySelector<HTMLElement>(".s-popover.s-popup")!;
    expect(popup.style.getPropertyValue("--s-popup-arrow-bg")).toBe("#722ed1");
  });

  it("Popconfirm applies classes.content and styles.content to .s-popconfirm-description", () => {
    mount(() => (
      <Popconfirm
        open
        title="Delete?"
        description="Cannot undo"
        classes={{ content: "pc-desc-cls" }}
        styles={{ content: { color: "rgb(200, 10, 10)" } }}
      >
        <Button>Delete</Button>
      </Popconfirm>
    ));

    const innerContent = document.body.querySelector<HTMLElement>(".s-popconfirm-inner-content")!;
    expect(innerContent.classList.contains("pc-desc-cls")).toBe(false);

    const desc = document.body.querySelector<HTMLElement>(".s-popconfirm-description")!;
    expect(desc.classList.contains("pc-desc-cls")).toBe(true);
    expect(desc.style.color).toBe("rgb(200, 10, 10)");
  });

  it("Dropdown adds s-dropdown-trigger, s-dropdown-open, and defaults zIndex to 1050", () => {
    const { container } = mount(() => (
      <div>
        <Dropdown
          open
          menu={{ items: [{ key: "a", label: "Item A" }] }}
          overlayClassName="dd-default-z"
        >
          <Button>Default Z</Button>
        </Dropdown>
        <Dropdown
          open
          zIndex={1234}
          menu={{ items: [{ key: "b", label: "Item B" }] }}
          overlayClassName="dd-custom-z"
        >
          <Button>Custom Z</Button>
        </Dropdown>
      </div>
    ));

    const wraps = container.querySelectorAll<HTMLElement>(".s-popup-trigger-wrap");
    expect(wraps[0].classList.contains("s-dropdown-trigger")).toBe(true);
    expect(wraps[0].classList.contains("s-dropdown-open")).toBe(true);

    const defaultOverlay = document.body.querySelector<HTMLElement>(".dd-default-z")!;
    expect(defaultOverlay.style.zIndex).toBe("1050");

    const customOverlay = document.body.querySelector<HTMLElement>(".dd-custom-z")!;
    expect(customOverlay.style.zIndex).toBe("1234");
  });

  it("Tabs sets aria-hidden on tabpanels and merges ConfigProvider.tabs.more", () => {
    vi.spyOn(HTMLElement.prototype, "scrollWidth", "get").mockReturnValue(800);
    vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockReturnValue(120);

    const { container } = mount(() => (
      <ConfigProvider
        tabs={{
          more: {
            icon: <span class="cfg-more-icon">...</span>,
            overlayClassName: "cfg-more-popup",
          },
        }}
      >
        <Tabs
          defaultActiveKey="1"
          items={[
            { key: "1", label: "Tab 1", children: "One" },
            { key: "2", label: "Tab 2", children: "Two" },
          ]}
        />
      </ConfigProvider>
    ));

    const panels = container.querySelectorAll<HTMLElement>('[role="tabpanel"]');
    expect(panels[0].getAttribute("aria-hidden")).toBe("false");
    expect(panels[1].getAttribute("aria-hidden")).toBe("true");

    const moreBtn = container.querySelector<HTMLButtonElement>(".s-tabs-nav-more")!;
    expect(moreBtn).toBeTruthy();
    expect(moreBtn.querySelector(".cfg-more-icon")).toBeTruthy();
    moreBtn.click();
    flush();
    expect(document.body.querySelector(".cfg-more-popup")).toBeTruthy();
  });

  it("Menu exposes tabindex=0, data-menu-list, expandIcon isSubMenu flag, and submenu aria-controls", () => {
    let api: MenuRef | undefined;
    const expandCalls: Array<{ isOpen: boolean; isSubMenu?: boolean }> = [];

    const { container } = mount(() => (
      <Menu
        ref={(r) => {
          api = r;
        }}
        mode="inline"
        defaultOpenKeys={["sub1"]}
        expandIcon={(info) => {
          expandCalls.push(info);
          return <span>{info.isOpen ? "-" : "+"}</span>;
        }}
        items={[
          {
            key: "sub1",
            label: "Group 1",
            children: [{ key: "c1", label: "Child 1" }],
          },
        ]}
      />
    ));

    const root = container.querySelector<HTMLUListElement>("ul.s-menu")!;
    expect(root.getAttribute("tabindex")).toBe("0");
    expect(root.getAttribute("data-menu-list")).toBe("true");
    api?.focus();
    expect(document.activeElement).toBe(root);

    expect(expandCalls.some((c) => c.isSubMenu === true && c.isOpen === true)).toBe(true);

    const subTitle = container.querySelector<HTMLElement>(".s-menu-submenu-title")!;
    const controlsId = subTitle.getAttribute("aria-controls");
    expect(controlsId).toBeTruthy();
    const subList = container.querySelector<HTMLElement>(`#${CSS.escape(controlsId!)}`);
    expect(subList).toBeTruthy();
    expect(subList?.getAttribute("role")).toBe("menu");
  });
});
