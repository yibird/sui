import { afterEach, describe, expect, it, vi } from "vitest";
import { render } from "@solidjs/web";
import { createSignal, flush } from "solid-js";
import {
  Affix,
  type AffixRef,
  App,
  Button,
  ConfigProvider,
  enUS,
  message,
  Modal,
  notification,
  Popconfirm,
  Progress,
  Result,
} from "@sui";

const cleanups: Array<() => void> = [];

function mount(fn: () => unknown) {
  const container = document.createElement("div");
  document.body.appendChild(container);
  const dispose = render(fn as never, container);
  flush();
  const destroy = () => {
    dispose();
    container.remove();
  };
  cleanups.push(destroy);
  return {
    container,
    dispose: () => {
      const idx = cleanups.indexOf(destroy);
      if (idx >= 0) cleanups.splice(idx, 1);
      destroy();
    },
  };
}

function makeRect(top: number, height = 40, left = 10, width = 100): DOMRect {
  return {
    x: left,
    y: top,
    top,
    left,
    width,
    height,
    right: left + width,
    bottom: top + height,
    toJSON: () => ({}),
  } as DOMRect;
}

function clickBackdrop(el: Element) {
  el.dispatchEvent(new MouseEvent("mousedown", { bubbles: true, cancelable: true }));
  el.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true }));
}

function resetNotificationConfig() {
  notification.config({
    placement: "topRight",
    top: 24,
    bottom: 24,
    duration: 4.5,
    maxCount: undefined,
    stack: { threshold: 3 },
    pauseOnHover: true,
    rtl: false,
    prefixCls: undefined,
  });
}

afterEach(async () => {
  while (cleanups.length) {
    cleanups.pop()?.();
  }
  Modal.destroyAll();
  notification.destroy();
  message.destroy();
  resetNotificationConfig();
  if (vi.isFakeTimers()) {
    vi.advanceTimersByTime(500);
    vi.useRealTimers();
  }
  await Promise.resolve();
  flush();
});

describe("Modal", () => {
  it("renders native <dialog role='dialog' aria-modal='true'> when open and hides when closed", () => {
    const [open, setOpen] = createSignal(false);
    mount(() => (
      <Modal open={open()} title="Dialog Title">
        <p>Dialog body</p>
      </Modal>
    ));

    expect(document.querySelector("dialog.s-modal")).toBeNull();

    setOpen(true);
    flush();

    const dialog = document.querySelector("dialog.s-modal") as HTMLDialogElement | null;
    expect(dialog).not.toBeNull();
    expect(dialog?.getAttribute("role")).toBe("dialog");
    expect(dialog?.getAttribute("aria-modal")).toBe("true");
    expect(dialog?.hasAttribute("open")).toBe(true);
    expect(dialog?.querySelector(".s-modal-title")?.textContent).toBe("Dialog Title");
    expect(dialog?.querySelector(".s-modal-body")?.textContent).toContain("Dialog body");
  });

  it("supports inline mode via getContainer={false}", () => {
    const app = mount(() => (
      <Modal open getContainer={false} title="Inline Modal">
        <span>Inline content</span>
      </Modal>
    ));

    expect(app.container.querySelector("dialog")).toBeNull();
    const inlineRoot = app.container.querySelector(".s-modal.s-modal-inline");
    expect(inlineRoot).not.toBeNull();
    expect(inlineRoot?.getAttribute("role")).toBe("dialog");
    expect(inlineRoot?.getAttribute("aria-modal")).toBe("true");
    expect(inlineRoot?.textContent).toContain("Inline content");
  });

  it("supports title, footer={null}, and footer render function with { OkBtn, CancelBtn }", () => {
    const noFooter = mount(() => (
      <Modal open getContainer={false} title="No Footer" footer={null}>
        Content
      </Modal>
    ));
    expect(noFooter.container.querySelector(".s-modal-footer")).toBeNull();

    const onOk = vi.fn();
    const onCancel = vi.fn();
    const customFooter = mount(() => (
      <Modal
        open
        getContainer={false}
        title="Custom Footer"
        okText="Save"
        cancelText="Back"
        onOk={onOk}
        onCancel={onCancel}
        footer={(originNode, { OkBtn, CancelBtn }) => (
          <div class="custom-footer">
            <span class="origin-present">{originNode ? "yes" : "no"}</span>
            <CancelBtn />
            <OkBtn />
          </div>
        )}
      >
        Body
      </Modal>
    ));

    const footer = customFooter.container.querySelector(".s-modal-footer .custom-footer");
    expect(footer).not.toBeNull();
    expect(footer?.querySelector(".origin-present")?.textContent).toBe("yes");
    const buttons = footer!.querySelectorAll("button");
    expect(buttons.length).toBe(2);
    expect(buttons[0].textContent).toContain("Back");
    expect(buttons[1].textContent).toContain("Save");
    buttons[0].click();
    buttons[1].click();
    expect(onCancel).toHaveBeenCalledTimes(1);
    expect(onOk).toHaveBeenCalledTimes(1);
  });

  it("supports numeric and responsive breakpoint object width", () => {
    const origWidth = window.innerWidth;
    try {
      const numeric = mount(() => (
        <Modal open getContainer={false} width={640}>
          Numeric width
        </Modal>
      ));
      const numericBox = numeric.container.querySelector(".s-modal-container") as HTMLElement;
      expect(numericBox.style.width).toBe("640px");

      Object.defineProperty(window, "innerWidth", { configurable: true, value: 1280 });
      const responsive = mount(() => (
        <Modal open getContainer={false} width={{ xs: 300, md: 600, lg: 800, xl: 1000 }}>
          Responsive width
        </Modal>
      ));
      const respBox = responsive.container.querySelector(".s-modal-container") as HTMLElement;
      expect(respBox.style.width).toBe("1000px");

      Object.defineProperty(window, "innerWidth", { configurable: true, value: 800 });
      window.dispatchEvent(new Event("resize"));
      flush();
      expect(respBox.style.width).toBe("600px");
    } finally {
      Object.defineProperty(window, "innerWidth", { configurable: true, value: origWidth });
    }
  });

  it("supports centered, closable={{ disabled: true }}, loading Skeleton, and confirmLoading", () => {
    const onCancel = vi.fn();
    const app = mount(() => (
      <Modal
        open
        getContainer={false}
        centered
        closable={{ disabled: true }}
        loading
        confirmLoading
        onCancel={onCancel}
      >
        Hidden while loading
      </Modal>
    ));

    expect(app.container.querySelector(".s-modal-wrapper-centered")).not.toBeNull();

    const closeBtn = app.container.querySelector(".s-modal-close") as HTMLButtonElement;
    expect(closeBtn.disabled).toBe(true);
    expect(closeBtn.classList.contains("s-modal-close-disabled")).toBe(true);
    closeBtn.click();
    expect(onCancel).not.toHaveBeenCalled();

    expect(app.container.querySelector(".s-modal-body .s-skeleton")).not.toBeNull();
    expect(app.container.querySelector(".s-modal-body")?.textContent).not.toContain(
      "Hidden while loading"
    );

    const footerButtons = app.container.querySelectorAll(".s-modal-footer button");
    expect(footerButtons[1].classList.contains("s-btn-loading")).toBe(true);
  });

  it("triggers onCancel on Escape / cancel event only when keyboard={true}", () => {
    const onNativeCancel = vi.fn();
    const [kbNative, setKbNative] = createSignal(true);
    mount(() => (
      <Modal open keyboard={kbNative()} onCancel={onNativeCancel}>
        Native escape
      </Modal>
    ));

    const dialog = document.querySelector("dialog.s-modal")!;
    dialog.dispatchEvent(new Event("cancel", { cancelable: true }));
    expect(onNativeCancel).toHaveBeenCalledTimes(1);

    setKbNative(false);
    flush();
    dialog.dispatchEvent(new Event("cancel", { cancelable: true }));
    expect(onNativeCancel).toHaveBeenCalledTimes(1);

    const onInlineCancel = vi.fn();
    const [kbInline, setKbInline] = createSignal(true);
    mount(() => (
      <Modal open getContainer={false} keyboard={kbInline()} onCancel={onInlineCancel}>
        Inline escape
      </Modal>
    ));

    document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    expect(onInlineCancel).toHaveBeenCalledTimes(1);

    setKbInline(false);
    flush();
    document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    expect(onInlineCancel).toHaveBeenCalledTimes(1);
  });

  it("respects maskClosable on backdrop click", () => {
    const onCancel = vi.fn();
    const [maskClosable, setMaskClosable] = createSignal(true);
    const app = mount(() => (
      <Modal open getContainer={false} maskClosable={maskClosable()} onCancel={onCancel}>
        Backdrop test
      </Modal>
    ));

    const mask = app.container.querySelector(".s-modal-mask")!;
    clickBackdrop(mask);
    expect(onCancel).toHaveBeenCalledTimes(1);

    setMaskClosable(false);
    flush();
    clickBackdrop(mask);
    expect(onCancel).toHaveBeenCalledTimes(1);
  });

  it("supports static info/success/error/warning/confirm returning { update, destroy }", () => {
    vi.useFakeTimers();
    const types = ["info", "success", "error", "warning", "confirm"] as const;

    for (const type of types) {
      const instance = Modal[type]({
        title: `Title ${type}`,
        content: `Body ${type}`,
      });
      flush();

      const modalEl = document.querySelector(`.s-modal-confirm-${type}`);
      expect(modalEl).not.toBeNull();
      expect(modalEl?.querySelector(".s-modal-confirm-title")?.textContent).toBe(`Title ${type}`);
      expect(modalEl?.querySelector(".s-modal-confirm-content")?.textContent).toBe(`Body ${type}`);

      instance.update({ title: `Updated ${type}` });
      flush();
      expect(modalEl?.querySelector(".s-modal-confirm-title")?.textContent).toBe(`Updated ${type}`);

      instance.destroy();
      vi.advanceTimersByTime(350);
      flush();
      expect(document.querySelector(`.s-modal-confirm-${type}`)).toBeNull();
    }
  });

  it("handles Promise-aware onOk showing loading and auto-closing on resolve", async () => {
    let resolveOk!: () => void;
    const okPromise = new Promise<void>((resolve) => {
      resolveOk = resolve;
    });

    Modal.confirm({
      title: "Async confirm",
      content: "Proceed?",
      onOk: () => okPromise,
    });
    flush();

    const dialog = document.querySelector("dialog.s-modal-confirm") as HTMLDialogElement;
    expect(dialog.hasAttribute("open")).toBe(true);
    const buttons = dialog.querySelectorAll(".s-modal-confirm-btns button");
    expect(buttons.length).toBe(2);

    const okBtn = buttons[1] as HTMLButtonElement;
    okBtn.click();
    flush();

    expect(okBtn.classList.contains("s-btn-loading")).toBe(true);
    expect(dialog.hasAttribute("open")).toBe(true);

    resolveOk();
    await okPromise;
    await Promise.resolve();
    await Promise.resolve();
    flush();

    expect(dialog.hasAttribute("open")).toBe(false);
  });

  it("Modal.useModal() inherits ConfigProvider prefixCls and locale", () => {
    let api!: ReturnType<typeof Modal.useModal>[0];
    mount(() => {
      const [modalApi, ContextHolder] = Modal.useModal();
      api = modalApi;
      return (
        <ConfigProvider prefixCls="my" locale={enUS}>
          <ContextHolder />
        </ConfigProvider>
      );
    });

    api.confirm({ title: "Localized Confirm", content: "Are you sure?" });
    flush();

    const dialog = document.querySelector(".my-modal-confirm");
    expect(dialog).not.toBeNull();
    const btns = dialog!.querySelectorAll(".my-modal-confirm-btns button");
    expect(btns[0].textContent).toContain("Cancel");
    expect(btns[1].textContent).toContain("OK");
  });
});

describe("Notification", () => {
  it("supports static open/info/success/warning/error methods", () => {
    vi.useFakeTimers();
    notification.open({ title: "Open Notice" });
    notification.info({ title: "Info Notice" });
    notification.success({ title: "Success Notice" });
    notification.warning({ title: "Warning Notice" });
    notification.error({ title: "Error Notice" });
    flush();

    const notices = document.querySelectorAll(".s-notification-notice");
    expect(notices.length).toBe(5);
    expect(document.querySelector(".s-notification-notice-info")).not.toBeNull();
    expect(document.querySelector(".s-notification-notice-success")).not.toBeNull();
    expect(document.querySelector(".s-notification-notice-warning")).not.toBeNull();
    expect(document.querySelector(".s-notification-notice-error")).not.toBeNull();
  });

  it("supports all 6 placements", () => {
    vi.useFakeTimers();
    const placements = [
      "top",
      "topLeft",
      "topRight",
      "bottom",
      "bottomLeft",
      "bottomRight",
    ] as const;

    for (const placement of placements) {
      notification.open({ title: placement, placement });
    }
    flush();

    for (const placement of placements) {
      const list = document.querySelector(`.s-notification-list-${placement}`);
      expect(list).not.toBeNull();
      expect(list?.textContent).toContain(placement);
    }
  });

  it("renders title/message, description, and actions/btn aliases", () => {
    vi.useFakeTimers();
    notification.open({
      title: "Primary Title",
      description: "Primary Desc",
      actions: <button type="button">Primary Action</button>,
    });
    notification.open({
      message: "Alias Message",
      description: "Alias Desc",
      btn: <button type="button">Alias Btn</button>,
    });
    flush();

    const titles = Array.from(document.querySelectorAll(".s-notification-title")).map(
      (el) => el.textContent
    );
    const descs = Array.from(document.querySelectorAll(".s-notification-description")).map(
      (el) => el.textContent
    );
    const actions = Array.from(document.querySelectorAll(".s-notification-actions")).map(
      (el) => el.textContent
    );

    expect(titles).toEqual(["Primary Title", "Alias Message"]);
    expect(descs).toEqual(["Primary Desc", "Alias Desc"]);
    expect(actions).toEqual(["Primary Action", "Alias Btn"]);
  });

  it("enforces maxCount", () => {
    vi.useFakeTimers();
    notification.config({ maxCount: 2 });
    notification.info({ title: "First" });
    notification.info({ title: "Second" });
    notification.info({ title: "Third" });
    flush();

    const titles = Array.from(document.querySelectorAll(".s-notification-title")).map(
      (el) => el.textContent
    );
    expect(titles).toEqual(["Second", "Third"]);
  });

  it("renders progress bar when showProgress is true and keeps duration={0} open", () => {
    vi.useFakeTimers();
    notification.info({ title: "With Progress", showProgress: true, duration: 5 });
    notification.info({ title: "Persistent", duration: 0 });
    flush();

    expect(document.querySelector(".s-notification-progress")).not.toBeNull();

    vi.advanceTimersByTime(60_000);
    flush();

    const titles = Array.from(document.querySelectorAll(".s-notification-title")).map(
      (el) => el.textContent
    );
    expect(titles).toEqual(["Persistent"]);
  });

  it("supports destroy(key) and destroy()", () => {
    vi.useFakeTimers();
    notification.info({ key: "k1", title: "One", duration: 0 });
    notification.info({ key: "k2", title: "Two", duration: 0 });
    notification.info({ key: "k3", title: "Three", duration: 0 });
    flush();

    notification.destroy("k2");
    vi.advanceTimersByTime(250);
    flush();

    let titles = Array.from(document.querySelectorAll(".s-notification-title")).map(
      (el) => el.textContent
    );
    expect(titles).toEqual(["One", "Three"]);

    notification.destroy();
    vi.advanceTimersByTime(250);
    flush();

    titles = Array.from(document.querySelectorAll(".s-notification-title")).map(
      (el) => el.textContent
    );
    expect(titles).toEqual([]);
  });

  it("useNotification() inherits ConfigProvider prefixCls and locale", () => {
    vi.useFakeTimers();
    let api!: ReturnType<typeof notification.useNotification>[0];
    mount(() => {
      const [notifApi, Holder] = notification.useNotification();
      api = notifApi;
      return (
        <ConfigProvider prefixCls="my" locale={enUS}>
          <Holder />
        </ConfigProvider>
      );
    });

    api.success({ title: "Scoped", description: "Hello", duration: 0 });
    flush();

    const list = document.querySelector(".my-notification-list");
    expect(list).not.toBeNull();
    expect(list?.getAttribute("aria-label")).toBe("Notifications");
    const closeBtn = list?.querySelector(".my-notification-close");
    expect(closeBtn?.getAttribute("aria-label")).toBe("Dismiss notification");
    expect(list?.querySelector(".my-notification-notice-success")).not.toBeNull();
  });
});

describe("Popconfirm", () => {
  it("opens on click showing title, description, and icon", () => {
    vi.useFakeTimers();
    const app = mount(() => (
      <Popconfirm
        title="Delete task"
        description="This action cannot be undone."
        icon={<span class="custom-icon">!</span>}
      >
        <button type="button" class="trigger">
          Delete
        </button>
      </Popconfirm>
    ));

    expect(document.querySelector(".s-popconfirm")).toBeNull();

    (app.container.querySelector(".trigger") as HTMLButtonElement).click();
    flush();

    const popup = document.querySelector(".s-popconfirm") as HTMLElement | null;
    expect(popup).not.toBeNull();
    expect(popup?.hidden).toBe(false);
    expect(popup?.querySelector(".s-popconfirm-title")?.textContent).toBe("Delete task");
    expect(popup?.querySelector(".s-popconfirm-description")?.textContent).toBe(
      "This action cannot be undone."
    );
    expect(popup?.querySelector(".s-popconfirm-message-icon .custom-icon")).not.toBeNull();
  });

  it("calls onCancel and closes when Cancel is clicked", async () => {
    vi.useFakeTimers();
    const onCancel = vi.fn();
    const onOpenChange = vi.fn();
    const app = mount(() => (
      <Popconfirm title="Confirm?" onCancel={onCancel} onOpenChange={onOpenChange}>
        <button type="button" class="trigger">
          Open
        </button>
      </Popconfirm>
    ));

    (app.container.querySelector(".trigger") as HTMLButtonElement).click();
    flush();

    const btns = document.querySelectorAll(".s-popconfirm-buttons button");
    expect(btns.length).toBe(2);
    (btns[0] as HTMLButtonElement).click();
    flush();
    await vi.advanceTimersByTimeAsync(200);
    flush();

    expect(onCancel).toHaveBeenCalledTimes(1);
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
    expect((document.querySelector(".s-popconfirm") as HTMLElement).hidden).toBe(true);
  });

  it("calls onConfirm and closes when Confirm is clicked", async () => {
    vi.useFakeTimers();
    const onConfirm = vi.fn();
    const app = mount(() => (
      <Popconfirm title="Confirm?" onConfirm={onConfirm}>
        <button type="button" class="trigger">
          Open
        </button>
      </Popconfirm>
    ));

    (app.container.querySelector(".trigger") as HTMLButtonElement).click();
    flush();

    const btns = document.querySelectorAll(".s-popconfirm-buttons button");
    (btns[1] as HTMLButtonElement).click();
    flush();
    await vi.advanceTimersByTimeAsync(200);
    flush();

    expect(onConfirm).toHaveBeenCalledTimes(1);
    expect((document.querySelector(".s-popconfirm") as HTMLElement).hidden).toBe(true);
  });

  it("shows loading on OK button and keeps popup open until async Promise onConfirm resolves", async () => {
    let resolveConfirm!: () => void;
    const confirmPromise = new Promise<void>((resolve) => {
      resolveConfirm = resolve;
    });

    const onOpenChange = vi.fn();
    const app = mount(() => (
      <Popconfirm title="Async?" onConfirm={() => confirmPromise} onOpenChange={onOpenChange}>
        <button type="button" class="trigger">
          Run
        </button>
      </Popconfirm>
    ));

    (app.container.querySelector(".trigger") as HTMLButtonElement).click();
    flush();

    const popup = document.querySelector(".s-popconfirm") as HTMLElement;
    const okBtn = popup.querySelectorAll(".s-popconfirm-buttons button")[1] as HTMLButtonElement;
    okBtn.click();
    flush();

    expect(okBtn.classList.contains("s-btn-loading")).toBe(true);
    expect(popup.hidden).toBe(false);
    expect(onOpenChange).toHaveBeenLastCalledWith(true);

    resolveConfirm();
    await confirmPromise;
    await Promise.resolve();
    flush();

    expect(okBtn.classList.contains("s-btn-loading")).toBe(false);
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
  });

  it("supports showCancel={false}, disabled={true}, icon={null}, and controlled open", async () => {
    vi.useFakeTimers();
    const disabledApp = mount(() => (
      <Popconfirm title="Blocked" disabled>
        <button type="button" class="trigger-disabled">
          Disabled
        </button>
      </Popconfirm>
    ));
    (disabledApp.container.querySelector(".trigger-disabled") as HTMLButtonElement).click();
    flush();
    expect(document.querySelector(".s-popconfirm")).toBeNull();

    const [open, setOpen] = createSignal(true);
    mount(() => (
      <Popconfirm open={open()} title="Controlled" showCancel={false} icon={null}>
        <button type="button">Anchor</button>
      </Popconfirm>
    ));

    const popup = document.querySelector(".s-popconfirm") as HTMLElement;
    expect(popup.hidden).toBe(false);
    expect(popup.querySelector(".s-popconfirm-message-icon")).toBeNull();
    expect(popup.querySelectorAll(".s-popconfirm-buttons button").length).toBe(1);

    setOpen(false);
    flush();
    await vi.advanceTimersByTimeAsync(200);
    flush();
    expect(popup.hidden).toBe(true);
  });
});

describe("Progress", () => {
  it("renders line progress variants: default, inner/outer percentPosition, active, steps, success, gradient", () => {
    const app = mount(() => (
      <div>
        <Progress percent={45} status="active" />
        <Progress percent={50} percentPosition={{ type: "inner", align: "center" }} />
        <Progress percent={8} percentPosition={{ type: "inner", align: "start" }} />
        <Progress percent={35} percentPosition={{ type: "outer", align: "start" }} />
        <Progress percent={40} steps={5} />
        <Progress percent={75} steps={{ count: 4, gap: 6 }} />
        <Progress percent={60} success={{ percent: 30, strokeColor: "#52c41a" }} />
        <Progress percent={80} strokeColor={{ from: "#108ee9", to: "#87d068" }} />
      </div>
    ));

    const items = app.container.querySelectorAll(".s-progress");
    // default active line
    expect(items[0].classList.contains("s-progress-line")).toBe(true);
    expect(items[0].classList.contains("s-progress-status-active")).toBe(true);
    expect(items[0].getAttribute("role")).toBe("progressbar");
    expect(items[0].getAttribute("aria-valuenow")).toBe("45");
    expect((items[0].querySelector(".s-progress-bg") as HTMLElement).style.width).toBe("45%");

    // inner percent >= 12
    expect(items[1].querySelector(".s-progress-inner-percent")).not.toBeNull();
    expect(items[1].querySelector(".s-progress-bg-align-center")).not.toBeNull();
    expect(items[1].querySelector(".s-progress-bg .s-progress-text-inner")?.textContent).toBe(
      "50%"
    );

    // inner percent < 12 renders indicator outside track
    expect(items[2].querySelector(".s-progress-text-inner-outer")?.textContent).toBe("8%");

    // outer align start
    expect(items[3].querySelector(".s-progress-align-start")).not.toBeNull();

    // numeric steps
    expect(items[4].classList.contains("s-progress-steps")).toBe(true);
    expect(items[4].querySelectorAll(".s-progress-steps-item").length).toBe(5);
    expect(items[4].querySelectorAll(".s-progress-steps-item-active").length).toBe(2);

    // object steps
    expect((items[5].querySelector(".s-progress-steps-outer") as HTMLElement).style.gap).toBe(
      "6px"
    );
    expect(items[5].querySelectorAll(".s-progress-steps-item").length).toBe(4);
    expect(items[5].querySelectorAll(".s-progress-steps-item-active").length).toBe(3);

    // success segment
    const successBar = items[6].querySelector(".s-progress-success-bg") as HTMLElement;
    expect(successBar.style.width).toBe("30%");
    expect(successBar.style.backgroundColor).toMatch(/#52c41a|rgb\(82,\s*196,\s*26\)/i);

    // gradient
    const gradBar = items[7].querySelector(".s-progress-bg") as HTMLElement;
    expect(gradBar.style.background).toContain("linear-gradient(");
  });

  it("renders circle and dashboard progress with SVG viewBox, gapDegree, gapPlacement, and steps", () => {
    const app = mount(() => (
      <div>
        <Progress type="circle" percent={75} strokeColor={{ "0%": "#108ee9", "100%": "#87d068" }} />
        <Progress type="dashboard" percent={60} gapDegree={100} gapPlacement="top" />
        <Progress type="circle" percent={50} steps={{ count: 6, gap: 4 }} />
      </div>
    ));

    const items = app.container.querySelectorAll(".s-progress");

    const circleSvg = items[0].querySelector("svg.s-progress-circle");
    expect(items[0].classList.contains("s-progress-circle")).toBe(true);
    expect(circleSvg?.getAttribute("viewBox")).toBe("0 0 100 100");
    expect(circleSvg?.querySelectorAll("linearGradient stop").length).toBe(2);

    const dashSvg = items[1].querySelector("svg.s-progress-circle");
    expect(items[1].classList.contains("s-progress-dashboard")).toBe(true);
    expect(dashSvg?.getAttribute("viewBox")).toBe("0 0 100 100");
    const dashTrack = items[1].querySelector(".s-progress-circle-track");
    expect(dashTrack?.getAttribute("transform")).toBe("rotate(-40 50 50)");

    expect(items[2].querySelectorAll(".s-progress-circle-step").length).toBe(6);
  });

  it("renders status icons, hides info when showInfo={false}, and supports custom format", () => {
    const app = mount(() => (
      <div>
        <Progress percent={50} status="exception" />
        <Progress percent={100} status="success" />
        <Progress type="circle" percent={50} status="exception" />
        <Progress type="circle" percent={100} status="success" />
        <Progress percent={40} showInfo={false} />
        <Progress percent={60} success={{ percent: 20 }} format={(p, sp) => `${p}/${sp ?? 0}`} />
      </div>
    ));

    const items = app.container.querySelectorAll(".s-progress");
    expect(items[0].querySelector(".s-progress-text svg")).not.toBeNull();
    expect(items[1].querySelector(".s-progress-text svg")).not.toBeNull();
    expect(items[2].querySelector(".s-progress-text svg")).not.toBeNull();
    expect(items[3].querySelector(".s-progress-text svg")).not.toBeNull();
    expect(items[4].querySelector(".s-progress-text")).toBeNull();
    expect(items[4].classList.contains("s-progress-show-info")).toBe(false);
    expect(items[5].querySelector(".s-progress-text")?.textContent).toBe("60/20");
  });

  it("supports size medium/small/numeric and railColor/trailColor aliases", () => {
    const app = mount(() => (
      <div>
        <Progress percent={50} size="medium" railColor="#eeeeee" />
        <Progress percent={50} size="small" trailColor="#dddddd" />
        <Progress percent={50} size={16} />
        <Progress type="circle" percent={50} size="medium" railColor="#cccccc" />
        <Progress type="circle" percent={50} size="small" trailColor="#bbbbbb" />
        <Progress type="circle" percent={50} size={100} />
      </div>
    ));

    const items = app.container.querySelectorAll(".s-progress");
    expect((items[0].querySelector(".s-progress-bg") as HTMLElement).style.height).toBe("8px");
    expect(
      (items[0].querySelector(".s-progress-inner") as HTMLElement).style.backgroundColor
    ).toMatch(/#eeeeee|rgb\(238,\s*238,\s*238\)/i);

    expect(items[1].classList.contains("s-progress-small")).toBe(true);
    expect((items[1].querySelector(".s-progress-bg") as HTMLElement).style.height).toBe("6px");
    expect(
      (items[1].querySelector(".s-progress-inner") as HTMLElement).style.backgroundColor
    ).toMatch(/#dddddd|rgb\(221,\s*221,\s*221\)/i);

    expect((items[2].querySelector(".s-progress-bg") as HTMLElement).style.height).toBe("16px");

    const circleMed = items[3].querySelector(".s-progress-body") as HTMLElement;
    expect(circleMed.style.width).toBe("120px");
    expect((items[3].querySelector(".s-progress-circle-rail") as SVGElement).style.stroke).toMatch(
      /#cccccc|rgb\(204,\s*204,\s*204\)/i
    );

    const circleSmall = items[4].querySelector(".s-progress-body") as HTMLElement;
    expect(circleSmall.style.width).toBe("80px");
    expect((items[4].querySelector(".s-progress-circle-rail") as SVGElement).style.stroke).toMatch(
      /#bbbbbb|rgb\(187,\s*187,\s*187\)/i
    );

    const circleNum = items[5].querySelector(".s-progress-body") as HTMLElement;
    expect(circleNum.style.width).toBe("100px");
  });
});

describe("Result", () => {
  it("renders all 7 statuses including SVG illustrations for 403/404/500", () => {
    const statuses = ["success", "info", "warning", "error", "403", "404", "500"] as const;
    const app = mount(() => (
      <div>
        {statuses.map((status) => (
          <Result status={status} title={`Title ${status}`} />
        ))}
      </div>
    ));

    for (const status of statuses) {
      const el = app.container.querySelector(`.s-result-${status}`);
      expect(el).not.toBeNull();
      expect(el?.querySelector(".s-result-title")?.textContent).toBe(`Title ${status}`);
      expect(el?.querySelector(".s-result-icon svg")).not.toBeNull();
    }

    for (const code of ["403", "404", "500"] as const) {
      const iconWrap = app.container.querySelector(`.s-result-${code} .s-result-icon`);
      expect(iconWrap?.classList.contains("s-result-image")).toBe(true);
      const svg = iconWrap?.querySelector("svg");
      expect(svg?.getAttribute("viewBox")).toBe("0 0 250 220");
    }
  });

  it("renders title, subTitle, custom icon, extra, children content box, and semantic slots", () => {
    const app = mount(() => (
      <Result
        status="success"
        title="Order Placed"
        subTitle="Order #12345"
        icon={<span class="my-icon">OK</span>}
        extra={<Button>Back</Button>}
        classes={{
          root: "slot-root",
          icon: "slot-icon",
          title: "slot-title",
          subTitle: "slot-subtitle",
          extra: "slot-extra",
          body: "slot-body",
        }}
        styles={{
          root: { padding: "12px" },
          body: { margin: "8px" },
        }}
      >
        <p>Summary details</p>
      </Result>
    ));

    const root = app.container.querySelector(".s-result") as HTMLElement;
    expect(root.classList.contains("slot-root")).toBe(true);
    expect(root.style.padding).toBe("12px");

    const icon = root.querySelector(".s-result-icon")!;
    expect(icon.classList.contains("slot-icon")).toBe(true);
    expect(icon.querySelector(".my-icon")?.textContent).toBe("OK");

    const title = root.querySelector(".s-result-title")!;
    expect(title.classList.contains("slot-title")).toBe(true);
    expect(title.textContent).toBe("Order Placed");

    const subTitle = root.querySelector(".s-result-subtitle")!;
    expect(subTitle.classList.contains("slot-subtitle")).toBe(true);
    expect(subTitle.textContent).toBe("Order #12345");

    const extra = root.querySelector(".s-result-extra")!;
    expect(extra.classList.contains("slot-extra")).toBe(true);
    expect(extra.textContent).toContain("Back");

    const body = root.querySelector(".s-result-content") as HTMLElement;
    expect(body.classList.contains("slot-body")).toBe(true);
    expect(body.style.margin).toBe("8px");
    expect(body.textContent).toContain("Summary details");
  });
});

describe("Affix", () => {
  it("renders placeholder and content, defaults offsetTop=0, toggles fixed on scroll, and calls onChange", () => {
    vi.useFakeTimers();
    const onChange = vi.fn();
    const app = mount(() => (
      <Affix onChange={onChange}>
        <button type="button" class="affix-btn">
          Sticky
        </button>
      </Affix>
    ));

    const placeholder = app.container.firstElementChild as HTMLDivElement;
    const inner = placeholder.firstElementChild as HTMLDivElement;
    expect(inner.querySelector(".affix-btn")?.textContent).toBe("Sticky");

    let currentTop = 100;
    vi.spyOn(placeholder, "getBoundingClientRect").mockImplementation(() =>
      makeRect(currentTop, 40, 20, 120)
    );

    vi.advanceTimersByTime(32);
    flush();
    expect(inner.classList.contains("s-affix")).toBe(false);
    expect(onChange).not.toHaveBeenCalled();

    currentTop = -10;
    window.dispatchEvent(new Event("scroll"));
    vi.advanceTimersByTime(32);
    flush();
    expect(inner.classList.contains("s-affix")).toBe(true);
    expect(inner.style.position).toBe("fixed");
    expect(inner.style.top).toBe("0px");
    expect(placeholder.style.height).toBe("40px");
    expect(onChange).toHaveBeenLastCalledWith(true);

    currentTop = 50;
    window.dispatchEvent(new Event("scroll"));
    vi.advanceTimersByTime(32);
    flush();
    expect(inner.classList.contains("s-affix")).toBe(false);
    expect(inner.style.position).toBe("");
    expect(onChange).toHaveBeenLastCalledWith(false);
  });

  it("supports offsetBottom with custom target and ref.updatePosition()", () => {
    vi.useFakeTimers();
    const targetEl = document.createElement("div");
    document.body.appendChild(targetEl);
    cleanups.push(() => targetEl.remove());

    vi.spyOn(targetEl, "getBoundingClientRect").mockImplementation(() =>
      makeRect(100, 400, 0, 500)
    );

    let affixRef: AffixRef | undefined;
    const onChange = vi.fn();
    const app = mount(() => (
      <Affix
        offsetBottom={20}
        target={() => targetEl}
        onChange={onChange}
        ref={(api) => {
          affixRef = api;
        }}
      >
        <span>Bottom Sticky</span>
      </Affix>
    ));

    const placeholder = app.container.firstElementChild as HTMLDivElement;
    const inner = placeholder.firstElementChild as HTMLDivElement;

    let currentTop = 300;
    vi.spyOn(placeholder, "getBoundingClientRect").mockImplementation(() =>
      makeRect(currentTop, 40, 10, 100)
    );

    affixRef?.updatePosition();
    flush();
    expect(inner.classList.contains("s-affix")).toBe(false);

    // target bottom = 500, offsetBottom = 20 -> threshold 480; placeholder bottom = 490 >= 480
    currentTop = 450;
    affixRef?.updatePosition();
    flush();
    expect(inner.classList.contains("s-affix")).toBe(true);
    expect(inner.style.position).toBe("fixed");
    expect(inner.style.bottom).toBe(`${window.innerHeight - 500 + 20}px`);
    expect(onChange).toHaveBeenLastCalledWith(true);
  });
});

describe("App", () => {
  it("provides message, modal, and notification via App.useApp() inheriting ConfigProvider", () => {
    vi.useFakeTimers();
    let ctx!: ReturnType<typeof App.useApp>;

    function Child() {
      ctx = App.useApp();
      return <span class="child">inside</span>;
    }

    const app = mount(() => (
      <ConfigProvider prefixCls="my" locale={enUS}>
        <App>
          <Child />
        </App>
      </ConfigProvider>
    ));

    expect(app.container.querySelector(".my-app")).not.toBeNull();
    expect(ctx.message).toBeDefined();
    expect(ctx.modal).toBeDefined();
    expect(ctx.notification).toBeDefined();

    ctx.message.info("App toast");
    ctx.notification.success({ title: "App notice", duration: 0 });
    ctx.modal.confirm({ title: "App modal" });
    flush();

    expect(document.querySelector(".my-message")?.textContent).toContain("App toast");
    expect(document.querySelector(".my-notification-notice-success")?.textContent).toContain(
      "App notice"
    );
    const modalBtns = document.querySelectorAll(".my-modal-confirm-btns button");
    expect(modalBtns[0].textContent).toContain("Cancel");
    expect(modalBtns[1].textContent).toContain("OK");

    ctx.message.destroy();
    ctx.notification.destroy();
    vi.advanceTimersByTime(500);
    flush();
  });

  it("supports component={false} and custom component='section'", () => {
    const plain = mount(() => (
      <App component={false}>
        <span class="no-wrap">No wrapper</span>
      </App>
    ));
    expect(plain.container.querySelector(".s-app")).toBeNull();
    expect(plain.container.querySelector(".no-wrap")?.textContent).toBe("No wrapper");

    const sectionApp = mount(() => (
      <App component="section">
        <span>Section child</span>
      </App>
    ));
    const section = sectionApp.container.querySelector("section.s-app");
    expect(section).not.toBeNull();
    expect(section?.textContent).toContain("Section child");
  });

  it("falls back to static APIs when useApp() is called outside <App>", () => {
    let ctx!: ReturnType<typeof App.useApp>;
    mount(() => {
      ctx = App.useApp();
      return null;
    });

    expect(ctx.message).toBe(message);
    expect(ctx.notification).toBe(notification);

    const inst = ctx.modal.info({ title: "Static Fallback" });
    flush();
    expect(document.querySelector(".s-modal-confirm-info")?.textContent).toContain(
      "Static Fallback"
    );
    inst.destroy();
  });
});
