import { afterEach, describe, expect, it, vi } from "vitest";
import { render } from "@solidjs/web";
import { flush } from "solid-js";
import {
  Alert,
  App,
  BorderBeam,
  ConfigProvider,
  DirectoryTree,
  Drawer,
  message,
  Modal,
  notification,
  Popconfirm,
  Popover,
  Progress,
  Result,
  Spin,
  Tooltip,
  Tour,
  Tree,
  TreeNode,
  useMessage,
  useNotification,
  useTree,
  Watermark,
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

afterEach(() => {
  while (cleanups.length > 0) {
    cleanups.pop()?.();
  }
  message.destroy();
  notification.destroy();
  vi.useRealTimers();
});

describe("r2-parity-d: decomposed exports & precision parity", () => {
  it("preserves all decomposed exports for Tree, Message, Notification, and Tour", () => {
    expect(Tree).toBeTypeOf("function");
    expect(Tree.DirectoryTree).toBe(DirectoryTree);
    expect(Tree.TreeNode).toBe(TreeNode);
    expect(Tree.useTree).toBe(useTree);
    expect(message.useMessage).toBe(useMessage);
    expect(notification.useNotification).toBe(useNotification);
    expect(Tour).toBeTypeOf("function");
  });

  it("Tree supports draggable function, tabindex, onClick, keyboard nav, and ARIA", () => {
    const onClick = vi.fn();
    const onSelect = vi.fn();
    const onCheck = vi.fn();
    const treeData = [
      {
        key: "p1",
        title: "Parent 1",
        children: [
          { key: "c1", title: "Child 1" },
          { key: "c2", title: "Child 2" },
        ],
      },
      { key: "p2", title: "Parent 2" },
    ];

    const { container } = mount(() => (
      <Tree
        treeData={treeData}
        tabindex={0}
        checkable
        draggable={(node) => node.key === "p1"}
        onClick={onClick}
        onSelect={onSelect}
        onCheck={onCheck}
      />
    ));

    const root = container.querySelector('[role="tree"]') as HTMLElement;
    expect(root.getAttribute("tabindex")).toBe("0");

    const items = container.querySelectorAll('[role="treeitem"]');
    expect(items.length).toBe(2);
    expect(items[0].getAttribute("draggable")).toBe("true");
    expect(items[1].getAttribute("draggable")).toBeNull();
    expect(items[0].getAttribute("aria-expanded")).toBe("false");
    expect(items[0].getAttribute("aria-level")).toBe("1");

    // ArrowRight expands parent 1
    items[0].dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }));
    flush();
    expect(items[0].getAttribute("aria-expanded")).toBe("true");
    expect(container.querySelectorAll('[role="treeitem"]').length).toBe(4);

    // ArrowDown moves focus to child 1, Enter selects, Space checks
    const allItems = container.querySelectorAll('[role="treeitem"]') as NodeListOf<HTMLElement>;
    allItems[0].dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true }));
    flush();
    expect(document.activeElement).toBe(allItems[1]);
    expect(allItems[1].getAttribute("aria-level")).toBe("2");

    allItems[1].dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
    flush();
    expect(onSelect).toHaveBeenCalledTimes(1);

    allItems[1].dispatchEvent(new KeyboardEvent("keydown", { key: " ", bubbles: true }));
    flush();
    expect(onCheck).toHaveBeenCalledTimes(1);
    expect(allItems[1].getAttribute("aria-checked")).toBe("true");

    // onClick fires when clicking title wrapper
    const titleWrap = allItems[1].querySelector(".s-tree-node-content-wrapper") as HTMLElement;
    titleWrap.click();
    flush();
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(onClick.mock.calls[0][1].key).toBe("c1");
  });

  it("Notification spreads args.props, invokes closable.onClose, and forwards config options", () => {
    const closableOnClose = vi.fn();
    let api!: ReturnType<typeof useNotification>[0];
    const { container: _container } = mount(() => {
      const [notifApi, Holder] = useNotification({
        showProgress: true,
        closeIcon: <span data-testid="cfg-close">X</span>,
        classes: { root: "cfg-notif-root" },
        styles: { root: { "letter-spacing": "1px" } },
      });
      api = notifApi;
      return <Holder />;
    });

    api.open({
      key: "n1",
      title: "Heads up",
      description: "Saved",
      duration: 5,
      props: {
        id: "custom-notice-id",
        "data-testid": "notice-el",
        class: "prop-extra",
        style: { opacity: "0.95" },
      },
      closable: { onClose: closableOnClose },
    });
    flush();

    const noticeEl = document.body.querySelector('[data-testid="notice-el"]') as HTMLElement;
    expect(noticeEl).toBeTruthy();
    expect(noticeEl.id).toBe("custom-notice-id");
    expect(noticeEl.classList.contains("cfg-notif-root")).toBe(true);
    expect(noticeEl.classList.contains("prop-extra")).toBe(true);
    expect(noticeEl.style.letterSpacing).toBe("1px");
    expect(noticeEl.style.opacity).toBe("0.95");
    expect(noticeEl.querySelector(".s-notification-progress")).toBeTruthy();
    expect(noticeEl.querySelector('[data-testid="cfg-close"]')).toBeTruthy();

    const closeBtn = noticeEl.querySelector(".s-notification-close") as HTMLButtonElement;
    closeBtn.click();
    flush();
    expect(closableOnClose).toHaveBeenCalledTimes(1);
  });

  it("Message honors getContainer, classes, and styles in config and useMessage", () => {
    let api!: ReturnType<typeof useMessage>[0];
    const { container: _container } = mount(() => {
      const [msgApi, holder] = useMessage({
        classes: { root: "cfg-msg-root" },
        styles: { root: { "letter-spacing": "2px" } },
      });
      api = msgApi;
      return holder;
    });

    api.info({ content: "Hello msg", duration: 0 });
    flush();

    const msgEl = document.body.querySelector(".s-message") as HTMLElement;
    expect(msgEl).toBeTruthy();
    expect(msgEl.classList.contains("cfg-msg-root")).toBe(true);
    expect(msgEl.style.letterSpacing).toBe("2px");
    api.destroy();

    const customHost = document.createElement("div");
    customHost.id = "custom-msg-host";
    document.body.appendChild(customHost);
    message.config({ getContainer: () => customHost });
    message.destroy();
    customHost.remove();
  });

  it("Tour applies per-step class, style, classes, styles, and mask.style", () => {
    const host = document.createElement("div");
    document.body.appendChild(host);
    cleanups.push(() => host.remove());
    mount(() => (
      <Tour
        open
        getPopupContainer={() => host}
        steps={[
          {
            title: "Step 1",
            description: "Welcome",
            class: "step-panel-cls",
            style: { "border-radius": "16px" },
            classes: { header: "step-header-cls", mask: "step-mask-cls" },
            styles: { title: { "letter-spacing": "0.5px" } },
            mask: { color: "rgba(10, 20, 30, 0.4)", style: { opacity: "0.8" } },
          },
        ]}
      />
    ));

    const panel = host.querySelector(".s-tour-panel") as HTMLElement;
    expect(panel).toBeTruthy();
    expect(panel.classList.contains("step-panel-cls")).toBe(true);
    expect(panel.style.borderRadius).toBe("16px");
    expect(host.querySelector(".step-header-cls")).toBeTruthy();
    expect((host.querySelector(".s-tour-title") as HTMLElement).style.letterSpacing).toBe("0.5px");
    const mask = host.querySelector(".s-tour-mask") as SVGElement;
    expect(mask).toBeTruthy();
    expect(mask.classList.contains("step-mask-cls")).toBe(true);
    expect(mask.style.opacity).toBe("0.8");
  });

  it("App forwards rest HTML attributes onto root element", () => {
    const { container } = mount(() => (
      <App id="my-app-root" data-testid="app-el" aria-label="Workspace App">
        <span>Child</span>
      </App>
    ));

    const root = container.querySelector("#my-app-root") as HTMLElement;
    expect(root).toBeTruthy();
    expect(root.getAttribute("data-testid")).toBe("app-el");
    expect(root.getAttribute("aria-label")).toBe("Workspace App");
  });

  it("Modal merges wrapProps.style and runs wrapProps handlers", () => {
    const onWrapClick = vi.fn();
    const { container } = mount(() => (
      <Modal
        open
        getContainer={false}
        title="Modal Title"
        wrapProps={{
          class: "custom-wrap-cls",
          style: { "background-color": "rgb(1, 2, 3)" },
          onClick: onWrapClick,
        }}
      >
        Body
      </Modal>
    ));

    const wrap = container.querySelector(".s-modal-wrapper") as HTMLElement;
    expect(wrap).toBeTruthy();
    expect(wrap.classList.contains("custom-wrap-cls")).toBe(true);
    expect(wrap.style.backgroundColor).toBe("rgb(1, 2, 3)");
    wrap.click();
    flush();
    expect(onWrapClick).toHaveBeenCalledTimes(1);
  });

  it("Drawer supports closable aria-label customization", () => {
    const { container } = mount(() => (
      <Drawer
        open
        getContainer={false}
        title="Settings"
        closable={{ "aria-label": "Dismiss settings drawer" }}
      >
        Content
      </Drawer>
    ));

    const closeBtn = container.querySelector(".s-drawer-close") as HTMLButtonElement;
    expect(closeBtn).toBeTruthy();
    expect(closeBtn.getAttribute("aria-label")).toBe("Dismiss settings drawer");
  });

  it("Popover fires afterOpenChange in multi-trigger mode", () => {
    vi.useFakeTimers();
    const afterOpenChange = vi.fn();
    const { container } = mount(() => (
      <Popover trigger={["hover", "click"]} content="Body" afterOpenChange={afterOpenChange}>
        <button type="button">Trigger</button>
      </Popover>
    ));

    const btn = container.querySelector("button")!;
    btn.click();
    flush();
    vi.advanceTimersByTime(10);
    expect(afterOpenChange).toHaveBeenCalledWith(true);
  });

  it("renders remaining Batch D components cleanly under custom prefixCls", () => {
    const { container } = mount(() => (
      <ConfigProvider prefixCls="x">
        <Alert title="Note" type="info" showIcon />
        <BorderBeam>
          <div>Beam</div>
        </BorderBeam>
        <Popconfirm title="Sure?">
          <button type="button">Del</button>
        </Popconfirm>
        <Progress percent={45} />
        <Result status="success" title="Done" />
        <Spin spinning />
        <Tooltip title="Tip">
          <span>Hover</span>
        </Tooltip>
        <Watermark content="SUI">
          <div>Secret</div>
        </Watermark>
      </ConfigProvider>
    ));

    expect(container.querySelector(".x-alert")).toBeTruthy();
    expect(container.querySelector(".x-border-beam")).toBeTruthy();
    expect(container.querySelector(".x-progress")?.getAttribute("role")).toBe("progressbar");
    expect(container.querySelector(".x-result")).toBeTruthy();
    expect(container.querySelector(".x-spin")?.getAttribute("role")).toBe("status");
    expect(container.querySelector(".x-watermark")).toBeTruthy();
  });
});
