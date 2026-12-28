import { afterEach, describe, expect, it, vi } from "vitest";
import { render } from "@solidjs/web";
import { flush } from "solid-js";
import {
  Alert,
  App,
  BorderBeam,
  Button,
  ConfigProvider,
  Drawer,
  enUS,
  message,
  Modal,
  notification,
  Popconfirm,
  Progress,
  Result,
  Spin,
  Watermark,
} from "@sui";
import type { AlertRef } from "../src/alert/types";
import type { AppRef } from "../src/app/types";
import type { ResultRef } from "../src/result/types";
import type { SpinRef } from "../src/spin/types";
import type { WatermarkRef } from "../src/watermark/types";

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

afterEach(async () => {
  while (cleanups.length) {
    cleanups.pop()?.();
  }
  Modal.destroyAll();
  notification.destroy();
  message.destroy();
  Spin.setDefaultIndicator(undefined);
  if (vi.isFakeTimers()) {
    vi.advanceTimersByTime(500);
    vi.useRealTimers();
  }
  await Promise.resolve();
  flush();
});

describe("Batch 7 (feedback-other) Parity", () => {
  describe("Alert", () => {
    it("supports id, ref, section/actions semantic slots (object & fn), and custom prefixCls", () => {
      let alertRef: AlertRef | undefined;
      const app = mount(() => (
        <Alert
          id="parity-alert"
          prefixCls="cu-alert"
          type="success"
          showIcon
          title="Parity Title"
          description={<pre>detail</pre>}
          action={<Button size="small">Undo</Button>}
          closable={{ "aria-label": "close-alert" }}
          closeIcon={true}
          classes={({ props }) => ({
            root: `r-${props.type}`,
            section: "sec-cls",
            actions: "act-cls",
          })}
          styles={{
            section: { "font-weight": 500 },
            actions: { "margin-inline-start": "12px" },
          }}
          ref={(api) => {
            alertRef = api;
          }}
        />
      ));

      const root = app.container.querySelector("#parity-alert") as HTMLElement;
      expect(root).not.toBeNull();
      expect(root.classList.contains("cu-alert")).toBe(true);
      expect(root.classList.contains("r-success")).toBe(true);
      expect(alertRef?.nativeElement).toBe(root);

      const section = root.querySelector(".cu-alert-section") as HTMLElement;
      expect(section.classList.contains("sec-cls")).toBe(true);
      expect(section.style.fontWeight).toBe("500");

      const actions = root.querySelector(".cu-alert-actions") as HTMLElement;
      expect(actions.classList.contains("act-cls")).toBe(true);
      expect(root.querySelector(".cu-alert-title")?.textContent).toBe("Parity Title");
      expect(root.querySelector(".cu-alert-close-icon svg")).not.toBeNull();
    });
  });

  describe("Result", () => {
    it("supports numeric status, PRESENTED_IMAGE_* statics, custom prefixCls, body class, and ref", () => {
      expect(Result.PRESENTED_IMAGE_403).toBeTypeOf("function");
      expect(Result.PRESENTED_IMAGE_404).toBeTypeOf("function");
      expect(Result.PRESENTED_IMAGE_500).toBeTypeOf("function");

      let resultRef: ResultRef | undefined;
      const app = mount(() => (
        <Result
          prefixCls="cu-result"
          status={404}
          title="Missing"
          subTitle="Page not found"
          classes={{ body: "r-body" }}
          ref={(api) => {
            resultRef = api;
          }}
        >
          <span>Extra body</span>
        </Result>
      ));

      const root = app.container.querySelector(".cu-result") as HTMLElement;
      expect(root).not.toBeNull();
      expect(root.classList.contains("cu-result-404")).toBe(true);
      expect(resultRef?.nativeElement).toBe(root);
      expect(root.querySelector(".cu-result-body.cu-result-content.r-body")).not.toBeNull();
      expect(root.querySelector(".cu-result-image svg")).not.toBeNull();
    });

    it("hides icon when icon={false}", () => {
      const app = mount(() => <Result status="info" title="No Icon" icon={false} />);
      expect(app.container.querySelector(".s-result-icon")).toBeNull();
    });
  });

  describe("BorderBeam", () => {
    it("supports wrapping children, string size, and custom prefixCls", () => {
      const app = mount(() => (
        <BorderBeam prefixCls="cu-beam" size="120px" duration={4} lineWidth={2}>
          <div class="inner-card">Card</div>
        </BorderBeam>
      ));

      const wrapper = app.container.querySelector(".cu-beam-wrapper");
      expect(wrapper).not.toBeNull();
      expect(wrapper?.querySelector(".inner-card")?.textContent).toBe("Card");
      const root = wrapper?.querySelector(".cu-beam") as HTMLElement;
      expect(root.style.getPropertyValue("--s-border-beam-size")).toBe("120px");
      expect(root.style.getPropertyValue("--s-border-beam-duration")).toBe("4s");
    });
  });

  describe("Watermark", () => {
    it("supports custom prefixCls, WatermarkText object array, and ref", () => {
      let wmRef: WatermarkRef | undefined;
      const app = mount(() => (
        <Watermark
          prefixCls="cu-wm"
          content={[{ text: "Line 1", font: { fontWeight: "bold", fontStyle: "none" } }, "Line 2"]}
          ref={(api) => {
            wmRef = api;
          }}
        >
          <div style={{ height: "120px" }}>Protected</div>
        </Watermark>
      ));

      const root = app.container.querySelector(".cu-wm") as HTMLElement;
      expect(root).not.toBeNull();
      expect(wmRef?.nativeElement).toBe(root);
      expect(root.querySelector(".cu-wm-layer")).not.toBeNull();
    });
  });

  describe("Spin", () => {
    it("supports setDefaultIndicator, description class, RTL, and ref", () => {
      Spin.setDefaultIndicator(<span class="global-spin-ind">...</span>);
      let spinRef: SpinRef | undefined;
      const app = mount(() => (
        <ConfigProvider direction="rtl">
          <Spin
            prefixCls="cu-spin"
            description="Loading..."
            ref={(api) => {
              spinRef = api;
            }}
          />
        </ConfigProvider>
      ));

      const root = app.container.querySelector(".cu-spin") as HTMLElement;
      expect(root).not.toBeNull();
      expect(root.classList.contains("cu-spin-rtl")).toBe(true);
      expect(spinRef?.nativeElement).toBe(root);
      expect(root.querySelector(".global-spin-ind")).not.toBeNull();
      expect(root.querySelector(".cu-spin-description.cu-spin-text")?.textContent).toBe(
        "Loading..."
      );
    });
  });

  describe("App & ConfigProvider", () => {
    it("supports App ref exposing message/modal/notification and nested AppConfigContext merging", () => {
      let appRef: AppRef | undefined;
      const app = mount(() => (
        <ConfigProvider
          prefixCls="cp"
          locale={enUS}
          app={{ class: "cfg-app", style: { padding: "4px" } }}
        >
          <App message={{ top: 20 }}>
            <App
              notification={{ placement: "bottomLeft" }}
              ref={(api) => {
                appRef = api;
              }}
            >
              <span>Inner</span>
            </App>
          </App>
        </ConfigProvider>
      ));

      const apps = app.container.querySelectorAll(".cp-app");
      expect(apps.length).toBe(2);
      expect(apps[0].classList.contains("cfg-app")).toBe(true);
      expect(appRef?.message).toBeDefined();
      expect(appRef?.modal).toBeDefined();
      expect(appRef?.notification).toBeDefined();
    });
  });

  describe("Drawer", () => {
    it("supports forceRender, section class, and custom prefixCls", () => {
      const app = mount(() => (
        <Drawer
          prefixCls="cu-drawer"
          open={false}
          forceRender
          getContainer={false}
          title="Forced Drawer"
        >
          <span class="forced-body">Hidden body</span>
        </Drawer>
      ));

      const root = app.container.querySelector(".cu-drawer");
      expect(root).not.toBeNull();
      expect(root?.querySelector(".cu-drawer-content.cu-drawer-section")).not.toBeNull();
      expect(root?.querySelector(".forced-body")?.textContent).toBe("Hidden body");
    });
  });

  describe("Progress", () => {
    it("supports custom prefixCls and RTL", () => {
      const app = mount(() => (
        <ConfigProvider direction="rtl">
          <Progress prefixCls="cu-progress" percent={42} status="active" />
        </ConfigProvider>
      ));

      const root = app.container.querySelector(".cu-progress");
      expect(root).not.toBeNull();
      expect(root?.classList.contains("cu-progress-rtl")).toBe(true);
      expect(root?.classList.contains("cu-progress-status-active")).toBe(true);
    });
  });

  describe("Popconfirm", () => {
    it("supports onPopupClick and RTL inner content", () => {
      const onPopupClick = vi.fn();
      const app = mount(() => (
        <ConfigProvider direction="rtl">
          <Popconfirm prefixCls="cu-pc" title="Confirm?" onPopupClick={onPopupClick}>
            <button type="button" class="pc-btn">
              Click
            </button>
          </Popconfirm>
        </ConfigProvider>
      ));

      (app.container.querySelector(".pc-btn") as HTMLButtonElement).click();
      flush();

      const inner = document.querySelector(".cu-pc-inner-content") as HTMLElement;
      expect(inner).not.toBeNull();
      expect(inner.classList.contains("cu-pc-rtl")).toBe(true);
      inner.click();
      expect(onPopupClick).toHaveBeenCalledTimes(1);
    });
  });

  describe("Modal", () => {
    it("supports wrapProps, onClose, and mousePosition without STRICT_READ_UNTRACKED", () => {
      const warnSpy = vi.spyOn(console, "error").mockImplementation(() => {});
      const onClose = vi.fn();
      const app = mount(() => (
        <Modal
          open
          getContainer={false}
          title="Parity Modal"
          mousePosition={{ x: 100, y: 120 }}
          wrapProps={{ "data-wrap-test": "yes", class: "extra-wrap" }}
          onClose={onClose}
        >
          Body
        </Modal>
      ));

      const wrap = app.container.querySelector("[data-wrap-test='yes']");
      expect(wrap).not.toBeNull();
      expect(wrap?.classList.contains("extra-wrap")).toBe(true);

      const strictWarnings = warnSpy.mock.calls.filter((c) =>
        String(c[0]).includes("STRICT_READ_UNTRACKED")
      );
      expect(strictWarnings.length).toBe(0);
      warnSpy.mockRestore();
    });
  });

  describe("Message & Notification", () => {
    it("supports message list/listContent/wrapper/title semantic slots and closeIcon", () => {
      vi.useFakeTimers();
      let api!: ReturnType<typeof message.useMessage>[0];
      function MessageConsumer() {
        const [mApi, holder] = message.useMessage({ rtl: true });
        api = mApi;
        return <>{holder}</>;
      }
      mount(() => (
        <ConfigProvider
          message={{
            classes: {
              list: "cfg-list",
              listContent: "cfg-list-content",
              wrapper: "cfg-wrap",
              title: "cfg-title",
            },
          }}
        >
          <MessageConsumer />
        </ConfigProvider>
      ));

      api.info({
        content: "Semantic message",
        closable: true,
        closeIcon: <span class="custom-msg-close">X</span>,
        duration: 0,
      });
      flush();

      expect(document.querySelector(".s-message-list.s-message-rtl.cfg-list")).not.toBeNull();
      expect(document.querySelector(".s-message-list-content.cfg-list-content")).not.toBeNull();
      expect(document.querySelector(".s-message-wrapper.cfg-wrap")).not.toBeNull();
      expect(document.querySelector(".s-message-title.cfg-title")?.textContent).toBe(
        "Semantic message"
      );
      expect(document.querySelector(".custom-msg-close")).not.toBeNull();
    });

    it("supports notification closable object with disabled and custom closeIcon", () => {
      vi.useFakeTimers();
      notification.info({
        key: "closable-obj",
        title: "Disabled Close",
        closable: { disabled: true, closeIcon: <span class="notif-ci">×</span> },
        duration: 0,
      });
      flush();

      const closeBtn = document.querySelector(".s-notification-close") as HTMLButtonElement;
      expect(closeBtn).not.toBeNull();
      expect(closeBtn.disabled).toBe(true);
      expect(closeBtn.classList.contains("s-notification-close-disabled")).toBe(true);
      expect(closeBtn.querySelector(".notif-ci")).not.toBeNull();
    });
  });
});
