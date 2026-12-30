import fs from "node:fs";
import path from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { render } from "@solidjs/web";
import { flush } from "solid-js";
import { ConfigProvider, Form, Input, notification, TimePicker, Upload, zhCN } from "@sui";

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

afterEach(async () => {
  while (cleanups.length > 0) {
    cleanups.pop()?.();
  }
  notification.destroy();
  if (vi.isFakeTimers()) {
    vi.advanceTimersByTime(500);
    vi.useRealTimers();
  }
  document.body
    .querySelectorAll(".s-popup, .s-tooltip, [data-s-notification-root]")
    .forEach((el) => el.remove());
  vi.restoreAllMocks();
  await Promise.resolve();
  flush();
});

describe("r6 Antdv Next parity: Notification, Table, TimePicker, Form, Upload", () => {
  describe("Notification", () => {
    it("mounts useNotification via Portal outside ancestor stacking context and inherits ConfigProvider", () => {
      vi.useFakeTimers();
      let api!: ReturnType<typeof notification.useNotification>[0];

      function Demo() {
        const [nApi, Holder] = notification.useNotification({ placement: "topRight" });
        api = nApi;
        return (
          <div class="trapped" style={{ position: "relative", "z-index": 1 }}>
            <Holder />
          </div>
        );
      }

      const app = mount(() => (
        <ConfigProvider prefixCls="cp" locale={zhCN}>
          <Demo />
        </ConfigProvider>
      ));

      api.info({ title: "Portal Notice", description: "Hello", duration: 0 });
      flush();

      expect(app.container.querySelector(".cp-notification-list")).toBeNull();
      const list = document.body.querySelector<HTMLElement>(".cp-notification-list-topRight");
      expect(list).toBeTruthy();
      expect(list?.parentElement).toBe(document.body);
      expect(list?.textContent).toContain("Portal Notice");
    });

    it("stacks with absolute positioning, exact scales (1, 0.94, 0.88), and expands on hover", () => {
      vi.useFakeTimers();
      let api!: ReturnType<typeof notification.useNotification>[0];

      mount(() => {
        const [nApi, Holder] = notification.useNotification({
          placement: "topRight",
          stack: { threshold: 3 },
        });
        api = nApi;
        return <Holder />;
      });

      for (let i = 1; i <= 4; i++) {
        api.open({ key: `n${i}`, title: `Notice ${i}`, duration: 0 });
      }
      flush();

      const list = document.body.querySelector<HTMLElement>(".s-notification-list-topRight")!;
      const content = list.querySelector<HTMLElement>(".s-notification-list-content")!;
      expect(content.getAttribute("data-stacked")).toBe("true");
      expect(content.style.height).toBe(`${94 + 2 * 8}px`);

      const wrappers = Array.from(
        content.querySelectorAll<HTMLElement>(".s-notification-notice-wrapper")
      );
      expect(wrappers.length).toBe(4);
      // Oldest (index 0) is depth 3 (hidden), newest (index 3) is depth 0
      expect(wrappers[3].getAttribute("data-depth")).toBe("0");
      expect(wrappers[3].style.getPropertyValue("--s-notif-scale")).toBe("1");
      expect(wrappers[2].getAttribute("data-depth")).toBe("1");
      expect(wrappers[2].style.getPropertyValue("--s-notif-scale")).toBe("0.94");
      expect(wrappers[1].getAttribute("data-depth")).toBe("2");
      expect(wrappers[1].style.getPropertyValue("--s-notif-scale")).toBe("0.88");
      expect(wrappers[0].getAttribute("data-depth-hidden")).toBe("true");

      // Hover expands smoothly with all scales = 1
      list.dispatchEvent(new MouseEvent("mouseenter", { bubbles: true }));
      flush();
      expect(content.getAttribute("data-stacked")).toBeNull();
      expect(content.getAttribute("data-expanded")).toBe("true");
      expect(content.style.height).toBe(`${4 * 94 + 3 * 16}px`);
      for (const w of wrappers) {
        expect(w.style.getPropertyValue("--s-notif-scale")).toBe("1");
      }

      // Leave collapses back
      list.dispatchEvent(new MouseEvent("mouseleave", { bubbles: true }));
      flush();
      expect(content.getAttribute("data-stacked")).toBe("true");
    });

    it("does not pause on hover or focus when pauseOnHover is false", () => {
      vi.useFakeTimers();
      notification.info({
        key: "no-pause",
        title: "No Pause",
        duration: 2,
        showProgress: true,
        pauseOnHover: false,
      });
      flush();

      const notice = document.body.querySelector<HTMLElement>(".s-notification-notice")!;
      notice.dispatchEvent(new MouseEvent("mouseenter", { bubbles: true }));
      notice.dispatchEvent(new FocusEvent("focusin", { bubbles: true }));
      flush();

      const progress = notice.querySelector<HTMLElement>(".s-notification-progress")!;
      expect(progress.style.animationPlayState).toBe("running");

      vi.advanceTimersByTime(2250);
      flush();
      expect(document.body.querySelector(".s-notification-notice")).toBeNull();
    });

    it("updates existing notice in place by key and supports 6 placements CSS vars", () => {
      vi.useFakeTimers();
      notification.open({ key: "u1", title: "Loading", description: "Wait..." });
      flush();
      expect(document.body.querySelectorAll(".s-notification-notice").length).toBe(1);

      notification.success({ key: "u1", title: "Done", description: "Saved!" });
      flush();
      const notices = document.body.querySelectorAll(".s-notification-notice");
      expect(notices.length).toBe(1);
      expect(notices[0].querySelector(".s-notification-title")?.textContent).toBe("Done");
      expect(notices[0].classList.contains("s-notification-notice-success")).toBe(true);

      const less = readLess("src/notification/style/index.less");
      expect(less).toContain("position: absolute;");
      expect(less).toContain("transform-origin: bottom center;");
      expect(less).toContain("transform-origin: top center;");
      expect(less).not.toContain("display: grid;");
    });
  });

  describe("Table", () => {
    it("excludes expand-icon-cell and colspan from header dividers, hides on sort hover, and uses 264px filter list", () => {
      const less = readLess("src/table/style/index.less");
      const normalized = less.replace(/\s+/g, " ").replace(/\(\s+/g, "(").replace(/\s+\)/g, ")");
      expect(normalized).toContain(
        "&:not(:last-child):not(.s-table-selection-column):not(.s-table-row-expand-icon-cell):not([colspan])::before"
      );
      expect(less).toContain("background-color: transparent !important;");
      expect(less).toMatch(/\.s-table-filter-dropdown\s*\{[^}]*min-width:\s*120px;/s);
      expect(less).toMatch(/\.s-table-filter-list\s*\{[^}]*max-height:\s*264px;/s);
      expect(less).toMatch(/\.s-table-row-expand-icon\s*\{[^}]*border-radius:\s*6px;/s);
    });
  });

  describe("TimePicker", () => {
    it("matches Antdv Next variants, selected cell weight, footer height, and SVG range separator", () => {
      const less = readLess("src/time-picker/style/index.less");
      expect(less).toMatch(/&-variant-filled\s*\{[\s\S]*?box-shadow:\s*none;/);
      expect(less).toMatch(/&-variant-borderless\s*\{[\s\S]*?&:focus-visible/);
      expect(less).toMatch(
        /&-variant-underlined\s*\{[^}]*background:\s*var\(--s-color-bg-container\);/s
      );
      expect(less).toMatch(/&-selected\s*\{[^}]*font-weight:\s*600;/s);
      expect(less).toMatch(/\.s-picker-footer\s*\{[^}]*min-height:\s*42px;/s);

      const { container } = mount(() => <TimePicker.RangePicker />);
      const sep = container.querySelector(".s-picker-range-separator")!;
      expect(sep.querySelector("svg")).toBeTruthy();
      expect(sep.textContent?.trim()).toBe("");
    });

    it("supports changeOnScroll debounced selection", () => {
      vi.useFakeTimers();
      const onChange = vi.fn();
      const { container } = mount(() => (
        <TimePicker
          defaultOpen
          defaultValue="00:00:00"
          changeOnScroll
          needConfirm={false}
          onChange={onChange}
        />
      ));

      const hourCol = document.body.querySelector<HTMLUListElement>(
        '.s-picker-time-column[aria-label="时"]'
      )!;
      expect(hourCol).toBeTruthy();
      expect(container.querySelector(".s-picker")).toBeTruthy();

      vi.advanceTimersByTime(100);
      Object.defineProperty(hourCol, "scrollTop", { value: 28 * 3, configurable: true });
      hourCol.dispatchEvent(new Event("scroll"));
      vi.advanceTimersByTime(120);
      flush();

      expect(onChange).toHaveBeenCalled();
      const lastCall = onChange.mock.calls[onChange.mock.calls.length - 1];
      expect(String(lastCall[1]).startsWith("03:")).toBe(true);
    });
  });

  describe("Form", () => {
    it("sets 24px/40px label heights for small/large forms, hides vertical colon, and reserves zero-jump 24px error explain", () => {
      const less = readLess("src/form/style/index.less");
      expect(less).toMatch(
        /\.s-form-small:not\(\.s-form-vertical\)\s+\.s-form-item-label:not\(\.s-form-item-label-wrap\)\s*>\s*label\s*\{\s*height:\s*var\(--s-control-height-sm\);/
      );
      expect(less).toMatch(
        /\.s-form-large:not\(\.s-form-vertical\)\s+\.s-form-item-label:not\(\.s-form-item-label-wrap\)\s*>\s*label\s*\{\s*height:\s*var\(--s-control-height-lg\);/
      );
      expect(less).toMatch(
        /&-with-help:not\(\.s-form-item-has-extra\)\s*\{\s*margin-bottom:\s*2px;/
      );
      expect(less).toMatch(/\.s-form-item-explain-validating\s*\{[^}]*min-height:\s*22px;/s);
      expect(less).toMatch(/\.s-form-item-vertical[\s\S]*?visibility:\s*hidden;/);

      const { container } = mount(() => (
        <Form>
          <Form.Item label="With Extra" extra="Helper" help="Error">
            <Input />
          </Form.Item>
          <Form.Item label="No Extra" help="Error">
            <Input />
          </Form.Item>
        </Form>
      ));

      const items = container.querySelectorAll(".s-form-item");
      expect(items[0].classList.contains("s-form-item-has-extra")).toBe(true);
      expect(items[1].classList.contains("s-form-item-has-extra")).toBe(false);
    });
  });

  describe("Upload", () => {
    it("matches Dragger 38px 16px padding, error item visible remove & tooltip, and picture-card uploading text", () => {
      const less = readLess("src/upload/style/index.less");
      expect(less).toMatch(/\.s-upload-drag\s*\{[^}]*padding:\s*38px 16px;/s);
      expect(less).toContain(".s-upload-text");
      expect(less).toContain(".s-upload-hint");
      expect(less).toMatch(
        /&\.s-upload-list-item-error\s+\.s-upload-list-item-actions\s*\{[^}]*opacity:\s*1;/s
      );

      const app = mount(() => (
        <ConfigProvider locale={zhCN}>
          <div>
            <Upload
              listType="text"
              defaultFileList={[
                { uid: "e1", name: "fail.png", status: "error", response: "Server Error 500" },
              ]}
            >
              <button type="button">Upload</button>
            </Upload>
            <Upload
              listType="picture-card"
              defaultFileList={[{ uid: "u1", name: "pic.png", status: "uploading", percent: 40 }]}
            >
              <span>+</span>
            </Upload>
          </div>
        </ConfigProvider>
      ));

      expect(
        app.container.querySelector(".s-upload-text-item.s-upload-list-item-error")
      ).toBeTruthy();
      const cardUploading = app.container.querySelector(".s-upload-card-item-uploading")!;
      expect(cardUploading.querySelector(".s-upload-card-uploading-text")?.textContent).toBe(
        "文件上传中"
      );
      expect(cardUploading.querySelector(".s-upload-card-actions")).toBeNull();
    });
  });
});
