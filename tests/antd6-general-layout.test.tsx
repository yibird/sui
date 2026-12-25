import { afterEach, describe, expect, it, vi } from "vitest";
import { render } from "@solidjs/web";
import { createSignal, flush, For } from "solid-js";
import {
  Anchor,
  Breadcrumb,
  Button,
  ConfigProvider,
  Divider,
  enUS,
  FloatButton,
  Masonry,
  Space,
  Splitter,
  Steps,
  Typography,
  type ButtonColor,
  type ButtonVariant,
  type MasonryItemType,
} from "@sui";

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
  return { container, dispose: destroy };
}

afterEach(() => {
  while (cleanups.length > 0) {
    cleanups.pop()?.();
  }
  vi.useRealTimers();
  vi.restoreAllMocks();
});

function createControlledResizeObserver() {
  const entries = new Set<{
    cb: ResizeObserverCallback;
    targets: Set<Element>;
  }>();

  class MockResizeObserver implements ResizeObserver {
    private record: { cb: ResizeObserverCallback; targets: Set<Element> };
    constructor(cb: ResizeObserverCallback) {
      this.record = { cb, targets: new Set() };
      entries.add(this.record);
    }
    observe(target: Element) {
      this.record.targets.add(target);
    }
    unobserve(target: Element) {
      this.record.targets.delete(target);
    }
    disconnect() {
      this.record.targets.clear();
      entries.delete(this.record);
    }
  }

  const trigger = (target: Element, width = 0, height = 0) => {
    for (const entry of entries) {
      if (entry.targets.has(target)) {
        entry.cb(
          [
            {
              target,
              contentRect: {
                x: 0,
                y: 0,
                width,
                height,
                top: 0,
                left: 0,
                right: width,
                bottom: height,
                toJSON: () => ({}),
              },
              borderBoxSize: [],
              contentBoxSize: [],
              devicePixelContentBoxSize: [],
            },
          ],
          {} as ResizeObserver
        );
      }
    }
  };

  return { MockResizeObserver, trigger };
}

function createControlledMatchMedia(initialMatches: Record<string, boolean>) {
  const state = { ...initialMatches };
  const listeners = new Map<string, Set<(e: MediaQueryListEvent) => void>>();

  const matchMedia = (query: string): MediaQueryList => {
    const queryListeners = listeners.get(query) ?? new Set<(e: MediaQueryListEvent) => void>();
    listeners.set(query, queryListeners);
    return {
      get matches() {
        return Boolean(state[query]);
      },
      media: query,
      onchange: null,
      addListener: () => {},
      removeListener: () => {},
      addEventListener: (type: string, cb: EventListenerOrEventListenerObject | null) => {
        if (type === "change" && typeof cb === "function") {
          queryListeners.add(cb as (e: MediaQueryListEvent) => void);
        }
      },
      removeEventListener: (type: string, cb: EventListenerOrEventListenerObject | null) => {
        if (type === "change" && typeof cb === "function") {
          queryListeners.delete(cb as (e: MediaQueryListEvent) => void);
        }
      },
      dispatchEvent: () => false,
    } as MediaQueryList;
  };

  const setMatch = (query: string, matches: boolean) => {
    state[query] = matches;
    const event = { matches, media: query } as MediaQueryListEvent;
    for (const cb of listeners.get(query) ?? []) {
      cb(event);
    }
  };

  return { matchMedia, setMatch };
}

function createManualRaf() {
  let seq = 0;
  const queue = new Map<number, FrameRequestCallback>();

  const requestSpy = vi
    .spyOn(window, "requestAnimationFrame")
    .mockImplementation((cb: FrameRequestCallback) => {
      const id = ++seq;
      queue.set(id, cb);
      return id;
    });
  const cancelSpy = vi.spyOn(window, "cancelAnimationFrame").mockImplementation((id: number) => {
    queue.delete(id);
  });

  const flushRaf = (rounds = 3) => {
    for (let i = 0; i < rounds && queue.size > 0; i++) {
      const batch = Array.from(queue.entries());
      queue.clear();
      for (const [, cb] of batch) {
        cb(performance.now());
      }
      flush();
    }
  };

  return { flushRaf, requestSpy, cancelSpy };
}

function setWrapperHeights(root: HTMLElement, h: Record<string, number>) {
  const wrappers = root.querySelectorAll<HTMLElement>(".s-masonry-item");
  wrappers.forEach((w) => {
    const key = w.textContent?.trim();
    if (key && key in h) {
      Object.defineProperty(w, "offsetHeight", { value: h[key], configurable: true });
    }
  });
}

function colOf(fn: ReturnType<typeof vi.fn>, key: string) {
  const last = fn.mock.calls[fn.mock.calls.length - 1][0] as Array<{
    key: string | number;
    column: number;
  }>;
  return last.find((e) => e.key === key)?.column;
}

describe("Ant Design 6 General & Layout Parity", () => {
  describe("Button", () => {
    it("supports shape='square' and omits shape class for 'default'", () => {
      const app = mount(() => (
        <div>
          <Button shape="square" icon={<span>+</span>} />
          <Button shape="circle" icon={<span>o</span>} />
          <Button shape="round">Round</Button>
          <Button shape="default">Default</Button>
        </div>
      ));
      const buttons = app.container.querySelectorAll("button");
      expect(buttons[0].classList.contains("s-btn-square")).toBe(true);
      expect(buttons[0].classList.contains("s-btn-icon-only")).toBe(true);
      expect(buttons[1].classList.contains("s-btn-circle")).toBe(true);
      expect(buttons[2].classList.contains("s-btn-round")).toBe(true);
      expect(buttons[3].classList.contains("s-btn-default")).toBe(false);
    });

    it("normalizes size='medium' to s-btn-middle", () => {
      const app = mount(() => <Button size="medium">Medium</Button>);
      const btn = app.container.querySelector("button")!;
      expect(btn.classList.contains("s-btn-middle")).toBe(true);
      expect(btn.classList.contains("s-btn-medium")).toBe(false);
    });

    it("applies disabled and ghost classes on button and href anchor", () => {
      const onClick = vi.fn();
      const app = mount(() => (
        <div>
          <Button disabled ghost onClick={onClick}>
            Ghost Disabled
          </Button>
          <Button type="ghost">Legacy Ghost</Button>
          <Button href="/docs" disabled ghost onClick={onClick}>
            Link Disabled
          </Button>
        </div>
      ));
      const [ghostBtn, legacyGhost] = app.container.querySelectorAll("button");
      expect(ghostBtn.classList.contains("s-btn-disabled")).toBe(true);
      expect(ghostBtn.classList.contains("s-btn-background-ghost")).toBe(true);
      expect(ghostBtn.disabled).toBe(true);
      ghostBtn.click();
      expect(onClick).not.toHaveBeenCalled();

      expect(legacyGhost.classList.contains("s-btn-background-ghost")).toBe(true);
      expect(legacyGhost.classList.contains("s-btn-variant-text")).toBe(true);

      const anchor = app.container.querySelector("a")!;
      expect(anchor.classList.contains("s-btn-disabled")).toBe(true);
      expect(anchor.classList.contains("s-btn-background-ghost")).toBe(true);
      expect(anchor.getAttribute("aria-disabled")).toBe("true");
      expect(anchor.getAttribute("href")).toBeNull();
      expect(anchor.getAttribute("tabindex")).toBe("-1");
      anchor.click();
      expect(onClick).not.toHaveBeenCalled();
    });

    it("updates synchronous loading immediately when delay <= 0", () => {
      const onClick = vi.fn();
      const [loading, setLoading] = createSignal<boolean | { delay?: number }>(false);
      const app = mount(() => (
        <Button loading={loading()} onClick={onClick}>
          Save
        </Button>
      ));
      const btn = app.container.querySelector("button")!;
      expect(btn.classList.contains("s-btn-loading")).toBe(false);

      setLoading(true);
      flush();
      expect(btn.classList.contains("s-btn-loading")).toBe(true);
      expect(btn.getAttribute("aria-busy")).toBe("true");
      expect(btn.querySelector(".s-btn-loading-icon")).not.toBeNull();
      btn.click();
      expect(onClick).not.toHaveBeenCalled();

      setLoading(false);
      flush();
      expect(btn.classList.contains("s-btn-loading")).toBe(false);
      expect(btn.getAttribute("aria-busy")).toBeNull();

      setLoading({ delay: 0 });
      flush();
      expect(btn.classList.contains("s-btn-loading")).toBe(true);

      setLoading(false);
      flush();
      setLoading({ delay: -20 });
      flush();
      expect(btn.classList.contains("s-btn-loading")).toBe(true);
    });

    it("delays loading state for loading={{ delay: 100 }} and cancels if cleared early", () => {
      vi.useFakeTimers();
      const onClick = vi.fn();
      const [loading, setLoading] = createSignal<boolean | { delay?: number }>(false);
      const app = mount(() => (
        <Button loading={loading()} onClick={onClick}>
          Submit
        </Button>
      ));
      const btn = app.container.querySelector("button")!;

      setLoading({ delay: 100 });
      flush();
      expect(btn.classList.contains("s-btn-loading")).toBe(false);
      btn.click();
      expect(onClick).toHaveBeenCalledTimes(1);

      vi.advanceTimersByTime(99);
      flush();
      expect(btn.classList.contains("s-btn-loading")).toBe(false);

      vi.advanceTimersByTime(1);
      flush();
      expect(btn.classList.contains("s-btn-loading")).toBe(true);
      expect(btn.getAttribute("aria-busy")).toBe("true");
      btn.click();
      expect(onClick).toHaveBeenCalledTimes(1);

      // Cancel before timer completes
      setLoading(false);
      flush();
      expect(btn.classList.contains("s-btn-loading")).toBe(false);
      setLoading({ delay: 100 });
      flush();
      vi.advanceTimersByTime(50);
      setLoading(false);
      flush();
      vi.advanceTimersByTime(200);
      flush();
      expect(btn.classList.contains("s-btn-loading")).toBe(false);
    });

    it("applies autoInsertSpace for two Chinese characters and respects ConfigProvider", () => {
      const app = mount(() => (
        <div>
          <Button>确定</Button>
          <Button autoInsertSpace={false}>确定</Button>
          <Button>确定吗</Button>
          <Button icon={<span>*</span>}>确定</Button>
          <ConfigProvider button={{ autoInsertSpace: false }}>
            <Button>取消</Button>
            <Button autoInsertSpace>取消</Button>
          </ConfigProvider>
        </div>
      ));
      const contents = Array.from(app.container.querySelectorAll(".s-btn-content")).map(
        (el) => el.textContent
      );
      expect(contents).toEqual(["确 定", "确定", "确定吗", "确定", "取消", "取 消"]);
    });

    it("renders full variant x color matrix plus preset color and danger override", () => {
      const variants: ButtonVariant[] = ["solid", "outlined", "dashed", "filled", "text", "link"];
      const colors: ButtonColor[] = ["default", "primary", "danger", "success", "warning"];
      const app = mount(() => (
        <div>
          <For each={variants}>
            {(variant) => (
              <For each={colors}>
                {(color) => (
                  <Button variant={variant} color={color} data-variant={variant} data-color={color}>
                    {variant}-{color}
                  </Button>
                )}
              </For>
            )}
          </For>
          <Button variant="solid" color="purple" data-preset="purple">
            Purple
          </Button>
          <Button type="primary" color="success" danger data-danger="true">
            Danger Override
          </Button>
        </div>
      ));

      for (const variant of variants) {
        for (const color of colors) {
          const btn = app.container.querySelector(
            `button[data-variant="${variant}"][data-color="${color}"]`
          )!;
          expect(btn).not.toBeNull();
          expect(btn.classList.contains(`s-btn-variant-${variant}`)).toBe(true);
          expect(btn.classList.contains(`s-btn-color-${color}`)).toBe(true);
        }
      }

      const presetBtn = app.container.querySelector<HTMLButtonElement>(
        'button[data-preset="purple"]'
      )!;
      expect(presetBtn.classList.contains("s-btn-color-preset")).toBe(true);
      expect(presetBtn.style.getPropertyValue("--btn-color")).toBeTruthy();

      const dangerBtn = app.container.querySelector<HTMLButtonElement>(
        'button[data-danger="true"]'
      )!;
      expect(dangerBtn.classList.contains("s-btn-color-danger")).toBe(true);
      expect(dangerBtn.classList.contains("s-btn-variant-solid")).toBe(true);
    });
  });

  describe("Typography", () => {
    it("sets aria-disabled and s-typography-disabled on disabled Link and blocks click", () => {
      const onClick = vi.fn();
      const app = mount(() => (
        <Typography.Link href="https://example.com" disabled onClick={onClick}>
          Disabled Link
        </Typography.Link>
      ));
      const link = app.container.querySelector("a")!;
      expect(link.getAttribute("aria-disabled")).toBe("true");
      expect(link.classList.contains("s-typography-disabled")).toBe(true);
      expect(link.getAttribute("href")).toBeNull();
      expect(link.getAttribute("tabindex")).toBe("-1");
      link.click();
      expect(onClick).not.toHaveBeenCalled();
    });

    it("applies s-typography-shimmer class when shimmer is true", () => {
      const app = mount(() => (
        <div>
          <Typography.Text shimmer>Loading text</Typography.Text>
          <Typography.Title level={3} shimmer>
            Loading title
          </Typography.Title>
        </div>
      ));
      const nodes = app.container.querySelectorAll(".s-typography-shimmer");
      expect(nodes.length).toBe(2);
    });

    it("supports EditConfig.autoSize sizing, clamping, false reset, Enter commit, and Escape cancel", () => {
      const onChange = vi.fn();
      const onEnd = vi.fn();
      const onCancel = vi.fn();

      const origGetComputedStyle = window.getComputedStyle.bind(window);
      vi.spyOn(window, "getComputedStyle").mockImplementation((el: Element) => {
        if (el.classList.contains("s-typography-edit-textarea")) {
          return {
            lineHeight: "20px",
            fontSize: "14px",
            paddingTop: "4px",
            paddingBottom: "4px",
            borderTopWidth: "1px",
            borderBottomWidth: "1px",
            boxSizing: "border-box",
          } as CSSStyleDeclaration;
        }
        return origGetComputedStyle(el);
      });

      const app = mount(() => (
        <ConfigProvider locale={enUS}>
          <Typography.Text
            editable={{
              autoSize: { minRows: 2, maxRows: 4 },
              onChange,
              onEnd,
              onCancel,
            }}
          >
            Hello
          </Typography.Text>
          <Typography.Text editable={{ autoSize: false }}>Fixed</Typography.Text>
        </ConfigProvider>
      ));

      const editBtns = app.container.querySelectorAll<HTMLButtonElement>(".s-typography-edit");
      editBtns[0].click();
      flush();

      const textarea = app.container.querySelector<HTMLTextAreaElement>(
        ".s-typography-edit-textarea"
      )!;
      expect(textarea.getAttribute("rows")).toBe("2");
      // minRows=2 => 2*20 + (4+4+1+1) = 50px; maxRows=4 => 4*20 + 10 = 90px
      expect(textarea.style.minHeight).toBe("50px");
      expect(textarea.style.maxHeight).toBe("90px");
      expect(textarea.style.height).toBe("50px");
      expect(textarea.style.overflowY).toBe("hidden");

      // Exceed maxRows to verify clamping and scroll overflow
      Object.defineProperty(textarea, "scrollHeight", { value: 140, configurable: true });
      textarea.value = "line1\nline2\nline3\nline4\nline5\nline6";
      textarea.dispatchEvent(new Event("input", { bubbles: true }));
      flush();
      expect(textarea.style.height).toBe("90px");
      expect(textarea.style.overflowY).toBe("auto");

      // Escape cancels without committing
      textarea.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
      flush();
      expect(onCancel).toHaveBeenCalledTimes(1);
      expect(onChange).not.toHaveBeenCalled();

      // Re-open and commit with Enter
      app.container.querySelector<HTMLButtonElement>(".s-typography-edit")!.click();
      flush();
      const textareaCommit = app.container.querySelector<HTMLTextAreaElement>(
        ".s-typography-edit-textarea"
      )!;
      textareaCommit.value = "Updated";
      textareaCommit.dispatchEvent(new Event("input", { bubbles: true }));
      textareaCommit.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
      flush();
      expect(onChange).toHaveBeenCalledWith("Updated");
      expect(onEnd).toHaveBeenCalledTimes(1);

      // autoSize={false} clears inline height constraints
      const secondEdit = app.container.querySelectorAll<HTMLButtonElement>(".s-typography-edit")[1];
      secondEdit.click();
      flush();
      const fixedTextarea = app.container.querySelector<HTMLTextAreaElement>(
        ".s-typography-edit-textarea"
      )!;
      expect(fixedTextarea.style.height).toBe("");
      expect(fixedTextarea.style.minHeight).toBe("");
      expect(fixedTextarea.style.maxHeight).toBe("");
      expect(fixedTextarea.style.overflowY).toBe("auto");
    });

    it("handles copyable clipboard write, copied state, and reset timer", async () => {
      vi.useFakeTimers();
      const writeText = vi.fn().mockResolvedValue(undefined);
      const origClipboard = navigator.clipboard;
      Object.defineProperty(navigator, "clipboard", {
        value: { writeText },
        configurable: true,
      });
      cleanups.push(() => {
        Object.defineProperty(navigator, "clipboard", {
          value: origClipboard,
          configurable: true,
        });
      });

      const onCopy = vi.fn();
      const app = mount(() => (
        <ConfigProvider locale={enUS}>
          <Typography.Text copyable={{ text: "custom payload", onCopy }}>Copy me</Typography.Text>
        </ConfigProvider>
      ));

      const copyBtn = app.container.querySelector<HTMLButtonElement>(".s-typography-copy")!;
      expect(copyBtn.getAttribute("aria-label")).toBe("Copy");
      copyBtn.click();
      await Promise.resolve();
      await Promise.resolve();
      flush();

      expect(writeText).toHaveBeenCalledWith("custom payload");
      expect(onCopy).toHaveBeenCalledTimes(1);
      expect(copyBtn.classList.contains("s-typography-copy-success")).toBe(true);
      expect(copyBtn.getAttribute("aria-label")).toBe("Copied");

      vi.advanceTimersByTime(3000);
      flush();
      expect(copyBtn.classList.contains("s-typography-copy-success")).toBe(false);
      expect(copyBtn.getAttribute("aria-label")).toBe("Copy");
    });

    it("expands and collapses overflowing ellipsis text", () => {
      const { flushRaf } = createManualRaf();
      const onExpand = vi.fn();

      const app = mount(() => (
        <ConfigProvider locale={enUS}>
          <Typography.Paragraph
            ellipsis={{
              rows: 2,
              expandable: "collapsible",
              suffix: " --src",
              symbol: (expanded) => (expanded ? "Less" : "More"),
              onExpand,
            }}
          >
            Very long paragraph content that overflows two lines in layout.
          </Typography.Paragraph>
        </ConfigProvider>
      ));

      const root = app.container.querySelector<HTMLElement>(".s-typography")!;
      const textEl = app.container.querySelector<HTMLElement>(".s-typography-ellipsis-text-multi")!;
      expect(root.classList.contains("s-typography-ellipsis-multi")).toBe(true);
      expect(textEl.classList.contains("s-typography-ellipsis-text-multi")).toBe(true);
      expect(textEl.textContent).toContain("--src");

      Object.defineProperty(textEl, "scrollHeight", { value: 120, configurable: true });
      Object.defineProperty(textEl, "clientHeight", { value: 40, configurable: true });
      flushRaf();

      const expandBtn = app.container.querySelector<HTMLButtonElement>(".s-typography-expand")!;
      expect(expandBtn).not.toBeNull();
      expect(expandBtn.textContent).toBe("More");

      expandBtn.click();
      flush();
      expect(onExpand).toHaveBeenCalledWith(expect.any(MouseEvent), { expanded: true });
      expect(root.classList.contains("s-typography-ellipsis-multi")).toBe(false);
      expect(expandBtn.textContent).toBe("Less");

      expandBtn.click();
      flush();
      expect(onExpand).toHaveBeenCalledWith(expect.any(MouseEvent), { expanded: false });
      expect(root.classList.contains("s-typography-ellipsis-multi")).toBe(true);
      expect(expandBtn.textContent).toBe("More");
    });
  });

  describe("FloatButton", () => {
    it("adds s-float-btn-with-description on square FloatButton with description", () => {
      const app = mount(() => <FloatButton shape="square" description="HELP" />);
      const btn = app.container.querySelector<HTMLButtonElement>(".s-float-btn")!;
      expect(btn.classList.contains("s-float-btn-square")).toBe(true);
      expect(btn.classList.contains("s-float-btn-with-description")).toBe(true);
      expect(btn.querySelector(".s-float-btn-description")?.textContent).toBe("HELP");
      expect(btn.querySelector(".s-float-btn-icon")).toBeNull();
    });

    it("applies placement classes on FloatButton.Group", () => {
      const placements = ["top", "bottom", "left", "right"] as const;
      const app = mount(() => (
        <div>
          <For each={placements}>
            {(placement) => (
              <FloatButton.Group placement={placement} shape="square">
                <FloatButton description={placement} />
              </FloatButton.Group>
            )}
          </For>
        </div>
      ));
      const groups = app.container.querySelectorAll(".s-float-btn-group");
      placements.forEach((placement, idx) => {
        expect(groups[idx].classList.contains(`s-float-btn-group-placement-${placement}`)).toBe(
          true
        );
        const child = groups[idx].querySelector(".s-float-btn")!;
        expect(child.classList.contains("s-float-btn-square")).toBe(true);
        expect(child.classList.contains("s-float-btn-in-group")).toBe(true);
      });
    });

    it("toggles click-triggered Group open and dismisses with Escape or outside click", () => {
      const onOpenChange = vi.fn();
      const app = mount(() => (
        <FloatButton.Group trigger="click" onOpenChange={onOpenChange}>
          <FloatButton description="Item" />
        </FloatButton.Group>
      ));
      const group = app.container.querySelector(".s-float-btn-group")!;
      const trigger = app.container.querySelector<HTMLButtonElement>(".s-float-btn-group-trigger")!;
      expect(trigger.getAttribute("aria-expanded")).toBe("false");
      expect(group.querySelector(".s-float-btn-group-list")).toBeNull();

      trigger.click();
      flush();
      expect(group.classList.contains("s-float-btn-group-open")).toBe(true);
      expect(trigger.getAttribute("aria-expanded")).toBe("true");
      expect(group.querySelector(".s-float-btn-group-list")).not.toBeNull();
      expect(onOpenChange).toHaveBeenLastCalledWith(true);

      document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
      flush();
      expect(group.classList.contains("s-float-btn-group-open")).toBe(false);
      expect(trigger.getAttribute("aria-expanded")).toBe("false");
      expect(onOpenChange).toHaveBeenLastCalledWith(false);

      // Re-open and dismiss with outside mousedown
      trigger.click();
      flush();
      document.body.dispatchEvent(new MouseEvent("mousedown", { bubbles: true }));
      flush();
      expect(group.classList.contains("s-float-btn-group-open")).toBe(false);
    });

    it("renders badge dot and positive count while hiding zero count", () => {
      const app = mount(() => (
        <div>
          <FloatButton badge={{ dot: true, color: "rgb(255, 0, 0)" }} />
          <FloatButton badge={{ count: 5 }} />
          <FloatButton badge={{ count: 0 }} />
        </div>
      ));
      const buttons = app.container.querySelectorAll(".s-float-btn");
      const dot = buttons[0].querySelector<HTMLElement>(".s-float-btn-badge")!;
      expect(dot.classList.contains("s-float-btn-badge-dot")).toBe(true);
      expect(dot.style.background).toBe("rgb(255, 0, 0)");
      expect(dot.textContent).toBe("");

      const count = buttons[1].querySelector<HTMLElement>(".s-float-btn-badge")!;
      expect(count.classList.contains("s-float-btn-badge-dot")).toBe(false);
      expect(count.textContent).toBe("5");

      expect(buttons[2].querySelector(".s-float-btn-badge")).toBeNull();
    });
  });

  describe("Divider", () => {
    it("supports orientation='vertical', vertical shorthand, and backward-compatible type='vertical'", () => {
      const app = mount(() => (
        <div>
          <Divider orientation="vertical">Ignored</Divider>
          <Divider vertical />
          <Divider type="vertical" />
        </div>
      ));
      const dividers = app.container.querySelectorAll('[role="separator"]');
      expect(dividers.length).toBe(3);
      for (const el of dividers) {
        expect(el.classList.contains("s-divider-vertical")).toBe(true);
        expect(el.getAttribute("aria-orientation")).toBe("vertical");
        expect(el.querySelector(".s-divider-inner-text")).toBeNull();
      }
    });

    it("maps titlePlacement='start' | 'center' | 'end' to alignment classes with rails", () => {
      const app = mount(() => (
        <div>
          <Divider titlePlacement="start">Start</Divider>
          <Divider titlePlacement="center">Center</Divider>
          <Divider titlePlacement="end">End</Divider>
        </div>
      ));
      const dividers = app.container.querySelectorAll(".s-divider");
      expect(dividers[0].classList.contains("s-divider-with-text-left")).toBe(true);
      expect(dividers[1].classList.contains("s-divider-with-text-center")).toBe(true);
      expect(dividers[2].classList.contains("s-divider-with-text-right")).toBe(true);
      for (const el of dividers) {
        expect(el.classList.contains("s-divider-with-text")).toBe(true);
        expect(el.querySelectorAll(".s-divider-rail").length).toBe(2);
      }
    });

    it("supports size='small' | 'middle' | 'medium' | 'large' normalizing medium to middle", () => {
      const app = mount(() => (
        <div>
          <Divider size="small" />
          <Divider size="middle" />
          <Divider size="medium" />
          <Divider size="large" />
        </div>
      ));
      const dividers = app.container.querySelectorAll(".s-divider");
      expect(dividers[0].classList.contains("s-divider-size-small")).toBe(true);
      expect(dividers[1].classList.contains("s-divider-size-middle")).toBe(true);
      expect(dividers[2].classList.contains("s-divider-size-middle")).toBe(true);
      expect(dividers[2].classList.contains("s-divider-size-medium")).toBe(false);
      expect(dividers[3].classList.contains("s-divider-size-large")).toBe(true);
    });
  });

  describe("Space", () => {
    it("supports align='stretch', orientation='vertical', vertical shorthand, and size='medium'", () => {
      const app = mount(() => (
        <div>
          <Space align="stretch" size="medium">
            <span>A</span>
            <span>B</span>
          </Space>
          <Space orientation="vertical">
            <span>1</span>
            <span>2</span>
          </Space>
          <Space vertical>
            <span>X</span>
            <span>Y</span>
          </Space>
        </div>
      ));
      const spaces = app.container.querySelectorAll<HTMLElement>(".s-space");
      expect(spaces[0].classList.contains("s-space-align-stretch")).toBe(true);
      expect(spaces[0].style.gap).toBe("16px");
      expect(spaces[1].classList.contains("s-space-vertical")).toBe(true);
      expect(spaces[2].classList.contains("s-space-vertical")).toBe(true);
    });

    it("supports Space.Compact horizontal and vertical classes and propagates size='medium'", () => {
      const app = mount(() => (
        <div>
          <Space.Compact size="medium">
            <Button>One</Button>
            <Button>Two</Button>
          </Space.Compact>
          <Space.Compact orientation="vertical">
            <Button>Top</Button>
          </Space.Compact>
          <Space.Compact vertical block>
            <Button>Stack</Button>
          </Space.Compact>
        </div>
      ));
      const compacts = app.container.querySelectorAll(".s-space-compact");
      expect(compacts[0].classList.contains("s-space-compact-vertical")).toBe(false);
      expect(compacts[0].getAttribute("role")).toBe("group");
      const firstBtn = compacts[0].querySelector("button")!;
      expect(firstBtn.classList.contains("s-btn-compact-item")).toBe(true);
      expect(firstBtn.classList.contains("s-btn-middle")).toBe(true);

      expect(compacts[1].classList.contains("s-space-compact-vertical")).toBe(true);
      expect(compacts[2].classList.contains("s-space-compact-vertical")).toBe(true);
      expect(compacts[2].classList.contains("s-space-compact-block")).toBe(true);
    });
  });

  describe("Splitter", () => {
    it("renders separator ARIA attributes and supports orientation/vertical aliases", () => {
      const app = mount(() => (
        <div>
          <Splitter>
            <Splitter.Panel defaultSize={200}>Left</Splitter.Panel>
            <Splitter.Panel>Right</Splitter.Panel>
          </Splitter>
          <Splitter orientation="vertical">
            <Splitter.Panel defaultSize={150}>Top</Splitter.Panel>
            <Splitter.Panel>Bottom</Splitter.Panel>
          </Splitter>
          <Splitter vertical>
            <Splitter.Panel resizable={false}>Fixed</Splitter.Panel>
            <Splitter.Panel>Flex</Splitter.Panel>
          </Splitter>
        </div>
      ));
      const splitters = app.container.querySelectorAll(".s-splitter");
      const bars = app.container.querySelectorAll('[role="separator"]');
      expect(splitters[0].classList.contains("s-splitter-horizontal")).toBe(true);
      expect(bars[0].getAttribute("aria-orientation")).toBe("vertical");
      expect(bars[0].getAttribute("tabindex")).toBe("0");

      expect(splitters[1].classList.contains("s-splitter-vertical")).toBe(true);
      expect(bars[1].getAttribute("aria-orientation")).toBe("horizontal");
      expect(bars[1].getAttribute("tabindex")).toBe("0");

      expect(splitters[2].classList.contains("s-splitter-vertical")).toBe(true);
      expect(bars[2].getAttribute("tabindex")).toBe("-1");
      expect(bars[2].classList.contains("s-splitter-bar-disabled")).toBe(true);
    });

    it("resizes panels with ArrowRight and ArrowLeft keyboard events", () => {
      const onResize = vi.fn();
      const onResizeEnd = vi.fn();
      const app = mount(() => (
        <Splitter onResize={onResize} onResizeEnd={onResizeEnd}>
          <Splitter.Panel defaultSize={300}>A</Splitter.Panel>
          <Splitter.Panel>B</Splitter.Panel>
        </Splitter>
      ));
      const bar = app.container.querySelector<HTMLElement>('[role="separator"]')!;
      bar.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }));
      flush();
      expect(onResize).toHaveBeenLastCalledWith([312, 288]);
      expect(onResizeEnd).toHaveBeenLastCalledWith([312, 288]);

      bar.dispatchEvent(
        new KeyboardEvent("keydown", { key: "ArrowRight", shiftKey: true, bubbles: true })
      );
      flush();
      expect(onResize).toHaveBeenLastCalledWith([352, 248]);

      bar.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowLeft", bubbles: true }));
      flush();
      expect(onResize).toHaveBeenLastCalledWith([340, 260]);
    });

    it("respects showCollapsibleIcon='auto' | true | false", () => {
      const app = mount(() => (
        <div>
          <Splitter showCollapsibleIcon="auto">
            <Splitter.Panel collapsible>A</Splitter.Panel>
            <Splitter.Panel collapsible>B</Splitter.Panel>
          </Splitter>
          <Splitter showCollapsibleIcon={true}>
            <Splitter.Panel collapsible>A</Splitter.Panel>
            <Splitter.Panel collapsible>B</Splitter.Panel>
          </Splitter>
          <Splitter showCollapsibleIcon={false}>
            <Splitter.Panel collapsible>A</Splitter.Panel>
            <Splitter.Panel collapsible>B</Splitter.Panel>
          </Splitter>
        </div>
      ));
      const splitters = app.container.querySelectorAll(".s-splitter");
      const autoBtns = splitters[0].querySelectorAll(".s-splitter-bar-collapse");
      expect(autoBtns.length).toBe(2);
      expect(autoBtns[0].classList.contains("s-splitter-bar-collapse-visible")).toBe(false);

      const trueBtns = splitters[1].querySelectorAll(".s-splitter-bar-collapse");
      expect(trueBtns.length).toBe(2);
      expect(trueBtns[0].classList.contains("s-splitter-bar-collapse-visible")).toBe(true);

      const falseBtns = splitters[2].querySelectorAll(".s-splitter-bar-collapse");
      expect(falseBtns.length).toBe(0);
    });

    it("fires onCollapse when collapsing and restoring, and resets on dragger double-click", () => {
      const onCollapse = vi.fn();
      const onDraggerDoubleClick = vi.fn();
      const onResize = vi.fn();
      const app = mount(() => (
        <Splitter
          showCollapsibleIcon={true}
          onCollapse={onCollapse}
          onDraggerDoubleClick={onDraggerDoubleClick}
          onResize={onResize}
        >
          <Splitter.Panel defaultSize={300} collapsible>
            A
          </Splitter.Panel>
          <Splitter.Panel collapsible>B</Splitter.Panel>
        </Splitter>
      ));
      const bar = app.container.querySelector<HTMLElement>('[role="separator"]')!;
      const startCollapseBtn = app.container.querySelector<HTMLButtonElement>(
        ".s-splitter-bar-collapse-start"
      )!;

      // Double-click on collapse button should not trigger dragger reset
      startCollapseBtn.dispatchEvent(new MouseEvent("dblclick", { bubbles: true }));
      flush();
      expect(onDraggerDoubleClick).not.toHaveBeenCalled();

      // Collapse then restore
      startCollapseBtn.click();
      flush();
      expect(onCollapse).toHaveBeenLastCalledWith([true, false], [0, 600]);
      startCollapseBtn.click();
      flush();
      expect(onCollapse).toHaveBeenLastCalledWith([false, false], [300, 300]);

      // Resize then double-click dragger to reset
      bar.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }));
      flush();
      expect(onResize).toHaveBeenLastCalledWith([312, 288]);

      const dragger = app.container.querySelector<HTMLElement>(".s-splitter-bar-dragger")!;
      dragger.dispatchEvent(new MouseEvent("dblclick", { bubbles: true }));
      flush();
      expect(onDraggerDoubleClick).toHaveBeenCalledWith(0);
      expect(onResize).toHaveBeenLastCalledWith([300, 300]);
    });
  });

  describe("Masonry", () => {
    it("fires onLayoutChange with layout entries and prefers item.children over itemRender", () => {
      const { flushRaf } = createManualRaf();
      const onLayoutChange = vi.fn();
      const itemRender = vi.fn((item: MasonryItemType<string> & { index: number }) => (
        <span class="rendered">{`${item.data}-${item.index}`}</span>
      ));

      const app = mount(() => (
        <Masonry
          columns={2}
          items={[
            { key: "a", data: "Alpha", children: <span class="override">Custom A</span> },
            { key: "b", data: "Beta" },
          ]}
          itemRender={itemRender}
          onLayoutChange={onLayoutChange}
        />
      ));
      flushRaf();

      expect(onLayoutChange).toHaveBeenCalled();
      const entries = onLayoutChange.mock.calls[onLayoutChange.mock.calls.length - 1][0];
      expect(entries).toEqual([
        { key: "a", column: 0 },
        { key: "b", column: 1 },
      ]);
      expect(app.container.querySelector(".override")?.textContent).toBe("Custom A");
      expect(app.container.querySelector(".rendered")?.textContent).toBe("Beta-1");
      expect(itemRender).toHaveBeenCalledTimes(1);
    });

    it("resolves responsive gutter object when breakpoints change", () => {
      const { flushRaf } = createManualRaf();
      const { MockResizeObserver, trigger } = createControlledResizeObserver();
      const origRO = window.ResizeObserver;
      window.ResizeObserver = MockResizeObserver;
      cleanups.push(() => {
        window.ResizeObserver = origRO;
      });

      const origMM = window.matchMedia;
      const mm = createControlledMatchMedia({
        "(min-width: 992px)": true,
        "(min-width: 768px)": true,
        "(min-width: 576px)": true,
        "(max-width: 575px)": false,
      });
      window.matchMedia = mm.matchMedia;
      cleanups.push(() => {
        window.matchMedia = origMM;
      });

      const app = mount(() => (
        <Masonry
          columns={3}
          gutter={{ xs: 8, md: 16, lg: 32 }}
          items={[
            { key: "1", data: "1" },
            { key: "2", data: "2" },
            { key: "3", data: "3" },
          ]}
          itemRender={(entry) => <div>{entry.data}</div>}
        />
      ));
      const root = app.container.querySelector<HTMLElement>(".s-masonry")!;
      trigger(root, 1000, 500);
      flushRaf();

      // lg => gx=32: (1000 - 32*2) / 3 = 312px
      const firstItem = app.container.querySelector<HTMLElement>(".s-masonry-item")!;
      expect(firstItem.style.width).toBe("312px");

      // Drop below lg to md => gx=16: (1000 - 16*2) / 3 = 322.666...px
      mm.setMatch("(min-width: 992px)", false);
      flush();
      flushRaf();
      expect(parseFloat(firstItem.style.width)).toBeCloseTo((1000 - 32) / 3, 2);
    });

    it("recomputes cached columns when fresh is true", () => {
      const { flushRaf } = createManualRaf();

      const onCachedChange = vi.fn();
      const onFreshChange = vi.fn();
      const [items, setItems] = createSignal([
        { key: "a", data: "a", height: 100, children: <div>a</div> },
        { key: "b", data: "b", height: 200, children: <div>b</div> },
        { key: "c", data: "c", height: 50, children: <div>c</div> },
      ]);

      const app = mount(() => (
        <div>
          <Masonry columns={2} items={items()} onLayoutChange={onCachedChange} />
          <Masonry columns={2} fresh items={items()} onLayoutChange={onFreshChange} />
        </div>
      ));
      const [cachedRoot, freshRoot] = app.container.querySelectorAll<HTMLElement>(".s-masonry");
      setWrapperHeights(cachedRoot, { a: 100, b: 200, c: 50 });
      setWrapperHeights(freshRoot, { a: 100, b: 200, c: 50 });
      flushRaf();

      expect(colOf(onCachedChange, "c")).toBe(0);
      expect(colOf(onFreshChange, "c")).toBe(0);

      // Flip heights so col 1 is now shorter (100 < 300)
      setWrapperHeights(cachedRoot, { a: 300, b: 100, c: 50 });
      setWrapperHeights(freshRoot, { a: 300, b: 100, c: 50 });
      setItems([
        { key: "a", data: "a", height: 300, children: <div>a</div> },
        { key: "b", data: "b", height: 100, children: <div>b</div> },
        { key: "c", data: "c", height: 50, children: <div>c</div> },
      ]);
      flush();
      flushRaf();

      expect(colOf(onCachedChange, "c")).toBe(0);
      expect(colOf(onFreshChange, "c")).toBe(1);
    });
  });

  describe("Anchor", () => {
    it("renders ink when affix={false} only if showInkInFixed is true", () => {
      const app = mount(() => (
        <div>
          <Anchor affix={false} items={[{ key: "1", href: "#s1", title: "S1" }]} />
          <Anchor affix={false} showInkInFixed items={[{ key: "1", href: "#s1", title: "S1" }]} />
        </div>
      ));
      const wrappers = app.container.querySelectorAll(".s-anchor-wrapper");
      expect(wrappers[0].classList.contains("s-anchor-affix")).toBe(false);
      expect(wrappers[0].querySelector(".s-anchor-ink")).toBeNull();
      expect(wrappers[1].classList.contains("s-anchor-affix")).toBe(false);
      expect(wrappers[1].querySelector(".s-anchor-ink")).not.toBeNull();
    });

    it("honors getCurrentAnchor override and replace history state", () => {
      const replaceSpy = vi.spyOn(window.history, "replaceState").mockImplementation(() => {});
      const onChange = vi.fn();
      const getCurrentAnchor = vi.fn((active: string) =>
        active === "#s1" ? "#s2" : active || "#s2"
      );

      const app = mount(() => (
        <Anchor
          replace
          getCurrentAnchor={getCurrentAnchor}
          onChange={onChange}
          items={[
            { key: "1", href: "#s1", title: "One" },
            { key: "2", href: "#s2", title: "Two" },
          ]}
        />
      ));
      const links = app.container.querySelectorAll(".s-anchor-link");
      expect(links[1].classList.contains("s-anchor-link-active")).toBe(true);
      expect(links[1].querySelector("a")?.getAttribute("aria-current")).toBe("location");

      links[0].querySelector("a")!.click();
      flush();
      expect(getCurrentAnchor).toHaveBeenCalledWith("#s1");
      expect(replaceSpy).toHaveBeenCalledWith(null, "", "#s1");
      expect(links[1].classList.contains("s-anchor-link-active")).toBe(true);
    });

    it("propagates semantic link and title slots to declarative Anchor.Link", () => {
      const app = mount(() => (
        <Anchor
          classes={{ root: "anc-root", link: "anc-link", title: "anc-title", indicator: "anc-ind" }}
          styles={{
            link: { "margin-left": "4px" },
            title: { color: "rgb(10, 20, 30)" },
          }}
        >
          <Anchor.Link href="#part-1" title="Part 1">
            <Anchor.Link href="#part-1-1" title="Part 1.1" />
          </Anchor.Link>
        </Anchor>
      ));
      expect(app.container.querySelector(".anc-root")).not.toBeNull();
      expect(app.container.querySelector(".anc-ind")).not.toBeNull();
      const links = app.container.querySelectorAll<HTMLElement>(".anc-link");
      const titles = app.container.querySelectorAll<HTMLElement>(".anc-title");
      expect(links.length).toBe(2);
      expect(titles.length).toBe(2);
      expect(links[0].style.marginLeft).toBe("4px");
      expect(titles[1].style.color).toBe("rgb(10, 20, 30)");
    });
  });

  describe("Breadcrumb", () => {
    it("interpolates :param in title, href, and itemRender paths", () => {
      const recordedPaths: string[][] = [];
      const app = mount(() => (
        <Breadcrumb
          params={{ id: 42, slug: "solid" }}
          items={[
            { title: "Users", href: "/users" },
            { title: "User :id", href: "/users/:id", path: "users/:id" },
            { title: "Post :slug :missing", path: ":slug" },
          ]}
          itemRender={(route, _params, _routes, paths) => {
            recordedPaths.push(paths);
            return <span class="bc-custom">{String(route.title)}</span>;
          }}
        />
      ));
      expect(recordedPaths).toEqual([
        ["/users"],
        ["/users", "users/42"],
        ["/users", "users/42", "solid"],
      ]);
      app.dispose();

      const appDefault = mount(() => (
        <Breadcrumb
          params={{ id: 42, slug: "solid" }}
          items={[
            { title: "Users", href: "/users" },
            { title: "User :id", href: "/users/:id", path: "users/:id" },
            { title: "Post :slug :missing", path: ":slug" },
          ]}
        />
      ));
      const links = appDefault.container.querySelectorAll(".s-breadcrumb-link");
      expect(links[1].textContent).toBe("User 42");
      expect(links[1].getAttribute("href")).toBe("/users/42");
      expect(links[2].textContent).toBe("Post solid :missing");
    });

    it("handles { type: 'separator', separator } without doubling separators", () => {
      const app = mount(() => (
        <Breadcrumb
          separator="/"
          items={[
            { title: "Home" },
            { type: "separator", separator: ">" },
            { title: "Docs" },
            { title: "API" },
          ]}
        />
      ));
      const seps = Array.from(app.container.querySelectorAll(".s-breadcrumb-separator")).map(
        (el) => el.textContent
      );
      expect(seps).toEqual([">", "/"]);
    });

    it("renders custom dropdownIcon for menu items", async () => {
      vi.useFakeTimers();
      try {
        const app = mount(() => (
          <Breadcrumb
            dropdownIcon={<span class="custom-caret">v</span>}
            items={[
              {
                title: "Section",
                menu: { items: [{ key: "a", label: "Alpha" }] },
              },
              { title: "Page" },
            ]}
          />
        ));
        const caret = app.container.querySelector(".s-breadcrumb-overlay-caret .custom-caret");
        expect(caret?.textContent).toBe("v");

        const trigger = app.container.querySelector<HTMLElement>(".s-breadcrumb-overlay-trigger")!;
        trigger.click();
        flush();
        expect(document.body.querySelector('[role="menuitem"]')?.textContent).toBe("Alpha");
        document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
        flush();
        await vi.advanceTimersByTimeAsync(260);
        flush();
        expect(document.body.querySelector('[role="menuitem"]')).toBeNull();
      } finally {
        vi.useRealTimers();
      }
    });

    it("auto-inserts separators and propagates semantic slots for declarative Breadcrumb.Item", () => {
      const app = mount(() => (
        <Breadcrumb
          separator=">"
          classes={{
            root: "bc-root",
            list: "bc-list",
            item: "bc-item",
            link: "bc-link",
            separator: "bc-sep",
          }}
          styles={{
            item: { "padding-left": "2px" },
            link: { color: "rgb(5, 6, 7)" },
            separator: { color: "rgb(8, 9, 10)" },
          }}
        >
          <Breadcrumb.Item href="/">Home</Breadcrumb.Item>
          <Breadcrumb.Item>Docs</Breadcrumb.Item>
          <Breadcrumb.Separator>-</Breadcrumb.Separator>
          <Breadcrumb.Item>API</Breadcrumb.Item>
        </Breadcrumb>
      ));
      expect(app.container.querySelector(".bc-root")).not.toBeNull();
      expect(app.container.querySelector(".bc-list")).not.toBeNull();
      const items = app.container.querySelectorAll<HTMLElement>(".bc-item");
      const links = app.container.querySelectorAll<HTMLElement>(".bc-link");
      const seps = app.container.querySelectorAll<HTMLElement>(".bc-sep");
      expect(items.length).toBe(3);
      expect(links.length).toBe(3);
      expect(Array.from(seps).map((s) => s.textContent)).toEqual([">", "-"]);
      expect(items[0].style.paddingLeft).toBe("2px");
      expect(links[1].style.color).toBe("rgb(5, 6, 7)");
      expect(seps[0].style.color).toBe("rgb(8, 9, 10)");
    });
  });

  describe("Steps", () => {
    it("sets aria-current='step' on active step even with status='error' and marks s-steps-item-next-error", () => {
      const app = mount(() => (
        <Steps
          current={1}
          status="error"
          items={[{ title: "Step 1" }, { title: "Step 2" }, { title: "Step 3" }]}
        />
      ));
      const items = app.container.querySelectorAll(".s-steps-item");
      expect(items[0].classList.contains("s-steps-item-finish")).toBe(true);
      expect(items[0].classList.contains("s-steps-item-next-error")).toBe(true);
      expect(items[0].getAttribute("aria-current")).toBeNull();

      expect(items[1].classList.contains("s-steps-item-error")).toBe(true);
      expect(items[1].getAttribute("aria-current")).toBe("step");

      expect(items[2].classList.contains("s-steps-item-wait")).toBe(true);
      expect(items[2].classList.contains("s-steps-item-next-error")).toBe(false);
    });

    it("supports variant='outlined' | 'filled', type='panel', type='inline', and orientation/titlePlacement aliases", () => {
      const app = mount(() => (
        <div>
          <Steps
            variant="outlined"
            type="panel"
            orientation="horizontal"
            titlePlacement="vertical"
            items={[{ title: "A" }, { title: "B" }]}
          />
          <Steps
            variant="filled"
            type="inline"
            percent={50}
            orientation="vertical"
            items={[{ title: "A" }, { title: "B" }]}
          />
        </div>
      ));
      const [panelSteps, inlineSteps] = app.container.querySelectorAll(".s-steps");
      expect(panelSteps.classList.contains("s-steps-variant-outlined")).toBe(true);
      expect(panelSteps.classList.contains("s-steps-type-panel")).toBe(true);
      expect(panelSteps.classList.contains("s-steps-horizontal")).toBe(true);
      expect(panelSteps.classList.contains("s-steps-label-vertical")).toBe(true);
      expect(panelSteps.querySelector(".s-steps-item-rail")).toBeNull();

      expect(inlineSteps.classList.contains("s-steps-variant-filled")).toBe(true);
      expect(inlineSteps.classList.contains("s-steps-type-inline")).toBe(true);
      expect(inlineSteps.classList.contains("s-steps-vertical")).toBe(true);
      expect(inlineSteps.querySelectorAll(".s-steps-dot").length).toBe(2);
      expect(inlineSteps.querySelector(".s-steps-item-rail")).toBeNull();
      expect(inlineSteps.querySelector(".s-steps-progress-ring")).toBeNull();
    });

    it("supports keyboard navigation and activation while skipping disabled items", () => {
      const onChange = vi.fn();
      const app = mount(() => (
        <Steps
          initial={1}
          current={1}
          onChange={onChange}
          items={[{ title: "One" }, { title: "Two" }, { title: "Three", disabled: true }]}
        />
      ));
      const items = app.container.querySelectorAll<HTMLElement>(".s-steps-item");
      expect(items[0].getAttribute("tabindex")).toBe("0");
      expect(items[2].getAttribute("aria-disabled")).toBe("true");
      expect(items[2].getAttribute("tabindex")).toBeNull();

      items[0].focus();
      items[0].dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }));
      expect(document.activeElement).toBe(items[1]);

      items[1].dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
      expect(onChange).toHaveBeenLastCalledWith(2);

      items[1].dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowLeft", bubbles: true }));
      expect(document.activeElement).toBe(items[0]);

      items[0].dispatchEvent(new KeyboardEvent("keydown", { key: " ", bubbles: true }));
      expect(onChange).toHaveBeenLastCalledWith(1);

      items[2].dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
      expect(onChange).toHaveBeenCalledTimes(2);
    });
  });
});
