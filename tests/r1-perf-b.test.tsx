import { afterEach, describe, expect, it, vi } from "vitest";
import { render } from "@solidjs/web";
import { createSignal, flush } from "solid-js";
import {
  Cascader,
  Checkbox,
  ColorPicker,
  DatePicker,
  Form,
  Input,
  Mentions,
  Select,
  Slider,
  TimePicker,
  Transfer,
  Upload,
} from "@sui";

function mount(fn: () => unknown) {
  const container = document.createElement("div");
  document.body.appendChild(container);
  const dispose = render(fn as never, container);
  flush();
  return {
    container,
    dispose: () => {
      dispose();
      container.remove();
    },
  };
}

function flushMicrotasks() {
  return new Promise<void>((resolve) => setTimeout(resolve, 0));
}

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe("Round 1 Batch B — Shared ResizeObserver & Leak/Perf Hardening", () => {
  it("shares a single ResizeObserver across DatePicker.RangePicker, TimePicker.RangePicker, and Mentions and disconnects on unmount", () => {
    const OrigRO = globalThis.ResizeObserver;
    let created = 0;
    let observed = 0;
    let unobserved = 0;
    let disconnected = 0;
    const targets = new Set<Element>();

    class TrackingRO {
      constructor(public cb: ResizeObserverCallback) {
        created += 1;
      }
      observe(el: Element) {
        observed += 1;
        targets.add(el);
      }
      unobserve(el: Element) {
        unobserved += 1;
        targets.delete(el);
      }
      disconnect() {
        disconnected += 1;
        targets.clear();
      }
    }

    globalThis.ResizeObserver = TrackingRO as unknown as typeof ResizeObserver;
    try {
      const m = mount(() => (
        <div>
          <DatePicker.RangePicker />
          <TimePicker.RangePicker />
          <Mentions options={[{ value: "alice", label: "Alice" }]} onResize={() => {}} />
        </div>
      ));

      expect(created).toBe(1);
      expect(observed).toBe(3);
      expect(targets.size).toBe(3);

      m.dispose();
      flush();

      expect(unobserved).toBe(3);
      expect(disconnected).toBe(1);
      expect(targets.size).toBe(0);
    } finally {
      globalThis.ResizeObserver = OrigRO;
    }
  });

  it("Slider cleans up passive pointermove/pointerup/pointercancel listeners when unmounted mid-drag", () => {
    const addSpy = vi.spyOn(window, "addEventListener");
    const removeSpy = vi.spyOn(window, "removeEventListener");
    const onChange = vi.fn();

    const m = mount(() => <Slider defaultValue={20} onChange={onChange} />);
    const root = m.container.querySelector(".s-slider") as HTMLElement;
    expect(root).toBeTruthy();
    vi.spyOn(root, "getBoundingClientRect").mockReturnValue({
      left: 0,
      right: 100,
      top: 0,
      bottom: 20,
      width: 100,
      height: 20,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    });

    root.dispatchEvent(
      new PointerEvent("pointerdown", { clientX: 50, clientY: 10, bubbles: true })
    );
    flush();

    const moveAdd = addSpy.mock.calls.find(([type]) => type === "pointermove");
    expect(moveAdd).toBeTruthy();
    expect((moveAdd?.[2] as AddEventListenerOptions | undefined)?.passive).toBe(true);

    const callsBeforeUnmount = onChange.mock.calls.length;
    m.dispose();
    flush();

    expect(removeSpy.mock.calls.some(([type]) => type === "pointermove")).toBe(true);
    expect(removeSpy.mock.calls.some(([type]) => type === "pointerup")).toBe(true);
    expect(removeSpy.mock.calls.some(([type]) => type === "pointercancel")).toBe(true);

    window.dispatchEvent(new PointerEvent("pointermove", { clientX: 90, clientY: 10 }));
    expect(onChange.mock.calls.length).toBe(callsBeforeUnmount);
  });

  it("Slider range draggableTrack cleans up passive pointermove listener when unmounted mid-drag", () => {
    const addSpy = vi.spyOn(window, "addEventListener");
    const removeSpy = vi.spyOn(window, "removeEventListener");

    const m = mount(() => <Slider range={{ draggableTrack: true }} defaultValue={[20, 60]} />);
    const track = m.container.querySelector(".s-slider-track-draggable") as HTMLElement;
    expect(track).toBeTruthy();

    track.dispatchEvent(
      new PointerEvent("pointerdown", { clientX: 40, clientY: 10, bubbles: true })
    );
    flush();

    const moveAdd = addSpy.mock.calls.find(([type]) => type === "pointermove");
    expect(moveAdd).toBeTruthy();
    expect((moveAdd?.[2] as AddEventListenerOptions | undefined)?.passive).toBe(true);

    m.dispose();
    flush();

    expect(removeSpy.mock.calls.some(([type]) => type === "pointermove")).toBe(true);
    expect(removeSpy.mock.calls.some(([type]) => type === "pointerup")).toBe(true);
  });

  it("ColorPicker cleans up passive drag listeners when unmounted mid-drag and on destroyOnHidden", async () => {
    vi.useFakeTimers();
    const addSpy = vi.spyOn(window, "addEventListener");
    const removeSpy = vi.spyOn(window, "removeEventListener");
    const [open, setOpen] = createSignal(true);

    const m = mount(() => <ColorPicker defaultValue="#1677ff" open={open()} destroyOnHidden />);
    flush();

    const satArea = document.querySelector(".s-color-picker-sat-area") as HTMLElement;
    expect(satArea).toBeTruthy();
    vi.spyOn(satArea, "getBoundingClientRect").mockReturnValue({
      left: 0,
      right: 200,
      top: 0,
      bottom: 160,
      width: 200,
      height: 160,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    });

    satArea.dispatchEvent(
      new PointerEvent("pointerdown", { clientX: 100, clientY: 80, bubbles: true })
    );
    flush();

    const moveAdd = addSpy.mock.calls.find(([type]) => type === "pointermove");
    expect(moveAdd).toBeTruthy();
    expect((moveAdd?.[2] as AddEventListenerOptions | undefined)?.passive).toBe(true);

    setOpen(false);
    flush();
    await vi.advanceTimersByTimeAsync(400);
    flush();

    expect(removeSpy.mock.calls.some(([type]) => type === "pointermove")).toBe(true);
    expect(removeSpy.mock.calls.some(([type]) => type === "pointerup")).toBe(true);
    expect(removeSpy.mock.calls.some(([type]) => type === "pointercancel")).toBe(true);
    expect(removeSpy.mock.calls.some(([type]) => type === "blur")).toBe(true);

    m.dispose();
  });

  it("Mentions clears pending blur timer on unmount and cancels stale blur timer on rapid refocus", () => {
    vi.useFakeTimers();
    const m = mount(() => (
      <Mentions
        options={[
          { value: "alice", label: "Alice" },
          { value: "bob", label: "Bob" },
        ]}
      />
    ));

    const ta = m.container.querySelector("textarea") as HTMLTextAreaElement;
    ta.value = "@";
    ta.selectionStart = 1;
    ta.dispatchEvent(new Event("input", { bubbles: true }));
    flush();
    expect(document.querySelector(".s-mentions-dropdown")).toBeTruthy();

    // Blur schedules 120ms close timer, refocus cancels it
    ta.dispatchEvent(new FocusEvent("blur"));
    vi.advanceTimersByTime(60);
    ta.dispatchEvent(new FocusEvent("focus"));
    vi.advanceTimersByTime(100);
    flush();
    expect(document.querySelector(".s-mentions-dropdown")).toBeTruthy();

    // Blur again then unmount immediately — no error after timer would have fired
    ta.dispatchEvent(new FocusEvent("blur"));
    m.dispose();
    vi.advanceTimersByTime(200);
  });

  it("Select handles 500 options with 100 selected via O(1) Set lookup and cancels pending rAF on unmount", () => {
    const cancelSpy = vi.spyOn(window, "cancelAnimationFrame");
    const options = Array.from({ length: 500 }, (_, i) => ({
      value: `opt-${i}`,
      label: `Option ${i}`,
    }));
    const selected = Array.from({ length: 100 }, (_, i) => `opt-${i * 5}`);
    const onChange = vi.fn();

    const m = mount(() => (
      <Select
        mode="multiple"
        virtual={false}
        defaultOpen
        options={options}
        defaultValue={selected}
        onChange={onChange}
      />
    ));
    flush();

    const items = document.querySelectorAll(".s-select-item");
    expect(items.length).toBe(500);
    const selectedItems = document.querySelectorAll(".s-select-item-option-selected");
    expect(selectedItems.length).toBe(100);

    // Toggle off opt-0
    items[0].dispatchEvent(new MouseEvent("mousedown", { bubbles: true }));
    flush();
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(document.querySelectorAll(".s-select-item-option-selected").length).toBe(99);

    m.dispose();
    expect(cancelSpy).toHaveBeenCalled();
  });

  it("Transfer moves items accurately across 200 items using O(1) Map/Set lookups", () => {
    const data = Array.from({ length: 200 }, (_, i) => ({
      key: `k-${i}`,
      title: `Item ${i}`,
      disabled: i % 25 === 0,
    }));
    const onChange = vi.fn();

    const m = mount(() => (
      <Transfer dataSource={data} selectedKeys={["k-0", "k-1", "k-2", "k-3"]} onChange={onChange} />
    ));
    flush();

    // k-0 is disabled so only k-1, k-2, k-3 should move
    const moveRightBtn = m.container.querySelector(
      ".s-transfer-operation button"
    ) as HTMLButtonElement;
    expect(moveRightBtn).toBeTruthy();
    moveRightBtn.click();
    flush();

    expect(onChange).toHaveBeenCalledTimes(1);
    const [nextTargets, dir, movedKeys] = onChange.mock.calls[0];
    expect(dir).toBe("right");
    expect(movedKeys).toEqual(["k-1", "k-2", "k-3"]);
    expect(nextTargets).toEqual(["k-1", "k-2", "k-3"]);

    m.dispose();
  });

  it("Checkbox.Group checks membership in O(1) across 100 items", () => {
    const opts = Array.from({ length: 100 }, (_, i) => ({
      label: `C${i}`,
      value: `v-${i}`,
    }));
    const defaults = Array.from({ length: 50 }, (_, i) => `v-${i * 2}`);
    const onChange = vi.fn();

    const m = mount(() => (
      <Checkbox.Group options={opts} defaultValue={defaults} onChange={onChange} />
    ));

    const checked = m.container.querySelectorAll(".s-checkbox-checked");
    expect(checked.length).toBe(50);

    const firstInput = m.container.querySelector("input[type='checkbox']") as HTMLInputElement;
    firstInput.checked = false;
    firstInput.dispatchEvent(new Event("change", { bubbles: true }));
    flush();
    expect(onChange).toHaveBeenCalledTimes(1);
    expect((onChange.mock.calls[0][0] as string[]).length).toBe(49);

    m.dispose();
  });

  it("Upload aborts active XHR on unmount and on maxCount=1 replacement, and guards async beforeUpload after unmount", async () => {
    const abortCalls: string[] = [];
    const revokedUrls: string[] = [];
    let urlSeq = 0;

    const origCreateObjectURL = URL.createObjectURL;
    const origRevokeObjectURL = URL.revokeObjectURL;
    URL.createObjectURL = vi.fn(() => `blob:test-${++urlSeq}`);
    URL.revokeObjectURL = vi.fn((u: string) => {
      revokedUrls.push(u);
    });

    const OrigXHR = globalThis.XMLHttpRequest;
    let xhrId = 0;
    class MockXHR {
      id = `xhr-${++xhrId}`;
      status = 200;
      responseText = "ok";
      withCredentials = false;
      upload = { addEventListener: vi.fn() };
      addEventListener = vi.fn();
      open = vi.fn();
      setRequestHeader = vi.fn();
      send = vi.fn();
      abort = vi.fn(() => {
        abortCalls.push(this.id);
      });
    }
    globalThis.XMLHttpRequest = MockXHR as unknown as typeof XMLHttpRequest;

    try {
      // 1) Unmount mid-upload aborts XHR and revokes object URL
      const m1 = mount(() => <Upload action="/upload" maxCount={1} />);
      const input1 = m1.container.querySelector("input[type='file']") as HTMLInputElement;
      const file1 = new File(["a"], "a.png", { type: "image/png" });
      Object.defineProperty(input1, "files", { value: [file1], configurable: true });
      input1.dispatchEvent(new Event("change", { bubbles: true }));
      await flushMicrotasks();

      // Replace with file2 while file1 is still uploading
      const file2 = new File(["b"], "b.png", { type: "image/png" });
      Object.defineProperty(input1, "files", { value: [file2], configurable: true });
      input1.dispatchEvent(new Event("change", { bubbles: true }));
      await flushMicrotasks();

      expect(abortCalls).toContain("xhr-1");
      expect(revokedUrls).toContain("blob:test-1");

      // Unmount while file2 is still uploading
      m1.dispose();
      expect(abortCalls).toContain("xhr-2");
      expect(revokedUrls).toContain("blob:test-2");

      // 2) Async beforeUpload resolving after unmount creates no URL and starts no XHR
      let resolveBefore!: (v: boolean) => void;
      const countBefore = urlSeq;
      const xhrBefore = xhrId;
      const m2 = mount(() => (
        <Upload
          action="/upload"
          beforeUpload={() =>
            new Promise<boolean>((resolve) => {
              resolveBefore = resolve;
            })
          }
        />
      ));
      const input2 = m2.container.querySelector("input[type='file']") as HTMLInputElement;
      const file3 = new File(["c"], "c.png", { type: "image/png" });
      Object.defineProperty(input2, "files", { value: [file3], configurable: true });
      input2.dispatchEvent(new Event("change", { bubbles: true }));

      m2.dispose();
      resolveBefore(true);
      await flushMicrotasks();

      expect(urlSeq).toBe(countBefore);
      expect(xhrId).toBe(xhrBefore);
    } finally {
      globalThis.XMLHttpRequest = OrigXHR;
      URL.createObjectURL = origCreateObjectURL;
      URL.revokeObjectURL = origRevokeObjectURL;
    }
  });

  it("Form clears pending validateDebounce timers when a Form.Item unmounts", async () => {
    vi.useFakeTimers();
    const validator = vi.fn().mockResolvedValue(undefined);
    const [showField, setShowField] = createSignal(true);

    const m = mount(() => (
      <Form>
        {showField() ? (
          <Form.Item name="email" validateDebounce={200} rules={[{ validator }]}>
            <Input />
          </Form.Item>
        ) : null}
      </Form>
    ));

    const input = m.container.querySelector("input") as HTMLInputElement;
    input.value = "a@b.com";
    input.dispatchEvent(new Event("input", { bubbles: true }));
    flush();

    expect(validator).not.toHaveBeenCalled();

    // Unmount field before 200ms debounce expires
    setShowField(false);
    flush();

    await vi.advanceTimersByTimeAsync(300);
    expect(validator).not.toHaveBeenCalled();

    m.dispose();
  });

  it("DatePicker multiple selection uses O(1) day-key set and highlights selected cells accurately", () => {
    const m = mount(() => (
      <DatePicker
        multiple
        defaultOpen
        defaultPickerValue={new Date(2026, 4, 1)}
        defaultValue={[new Date(2026, 4, 5), new Date(2026, 4, 12), new Date(2026, 4, 20)]}
      />
    ));
    flush();

    const selectedCells = document.querySelectorAll(".s-picker-cell-selected");
    expect(selectedCells.length).toBe(3);
    m.dispose();
  });

  it("Cascader.Panel multiple mode memoizes checkState accurately for checked and indeterminate states", () => {
    const options = [
      {
        value: "z",
        label: "Zhejiang",
        children: [
          { value: "hz", label: "Hangzhou" },
          { value: "nb", label: "Ningbo" },
        ],
      },
    ];
    const m = mount(() => <Cascader.Panel options={options} multiple value={[["z", "hz"]]} />);
    flush();

    const checkboxInput = m.container.querySelector("input[type='checkbox']") as HTMLInputElement;
    expect(checkboxInput.indeterminate).toBe(true);
    expect(checkboxInput.checked).toBe(false);
    m.dispose();
  });
});
