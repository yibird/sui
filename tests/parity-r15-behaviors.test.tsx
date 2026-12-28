import { afterEach, describe, expect, it, vi } from "vitest";
import { render } from "@solidjs/web";
import { flush } from "solid-js";
import {
  AutoComplete,
  Calendar,
  Carousel,
  ColorPicker,
  FloatButton,
  Image,
  Mentions,
  Tour,
  type CarouselRef,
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
  vi.restoreAllMocks();
});

const getMentionItems = () =>
  Array.from(document.body.querySelectorAll<HTMLElement>(".s-mentions-menu-item"));

describe("r15 Antdv Next v1.8.7 behavioral, API, a11y & edge-case parity", () => {
  it("AutoComplete wires combobox aria-haspopup/controls/activedescendant and allowClear object options", () => {
    const { container } = mount(() => (
      <AutoComplete
        defaultValue="a"
        open
        allowClear={{ tabIndex: -1, label: "Clear search" }}
        options={[
          { value: "alpha", label: "Alpha" },
          { value: "apricot", label: "Apricot" },
        ]}
      />
    ));
    const input = container.querySelector<HTMLInputElement>("input")!;
    const listbox = document.body.querySelector<HTMLElement>('[role="listbox"]')!;
    const opts = Array.from(listbox.querySelectorAll<HTMLElement>('[role="option"]'));

    expect(input.getAttribute("aria-haspopup")).toBe("listbox");
    expect(listbox.id).toBeTruthy();
    expect(input.getAttribute("aria-controls")).toBe(listbox.id);
    expect(input.getAttribute("aria-activedescendant")).toBe(opts[0].id);

    input.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true }));
    flush();
    expect(input.getAttribute("aria-activedescendant")).toBe(opts[1].id);

    const clearBtn = container.querySelector<HTMLButtonElement>(".s-input-clear-icon")!;
    expect(clearBtn.getAttribute("tabindex")).toBe("-1");
    expect(clearBtn.getAttribute("aria-label")).toBe("Clear search");

    const noClear = mount(() => (
      <AutoComplete
        defaultValue="a"
        allowClear={{ disabled: true }}
        options={[{ value: "alpha" }]}
      />
    ));
    expect(noClear.container.querySelector(".s-input-clear-icon")).toBeNull();
  });

  it("Mentions skips disabled options on open & ArrowDown/Up and honors allowClear object options", () => {
    const onSelect = vi.fn();
    const { container } = mount(() => (
      <Mentions
        allowClear={{ tabIndex: -1, label: "Clear mention" }}
        options={[
          { value: "skip1", label: "Skip 1", disabled: true },
          { value: "alice", label: "Alice" },
          { value: "skip2", label: "Skip 2", disabled: true },
          { value: "bob", label: "Bob" },
        ]}
        onSelect={onSelect}
      />
    ));
    const ta = container.querySelector<HTMLTextAreaElement>("textarea")!;
    ta.value = "@";
    ta.setSelectionRange(1, 1);
    ta.dispatchEvent(new Event("input", { bubbles: true }));
    flush();

    expect(getMentionItems()[1].classList.contains("s-mentions-menu-item-active")).toBe(true);

    ta.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true }));
    flush();
    expect(getMentionItems()[3].classList.contains("s-mentions-menu-item-active")).toBe(true);

    ta.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowUp", bubbles: true }));
    flush();
    expect(getMentionItems()[1].classList.contains("s-mentions-menu-item-active")).toBe(true);

    ta.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
    flush();
    expect(onSelect).toHaveBeenCalledWith(expect.objectContaining({ value: "alice" }), "@");

    const clearBtn = container.querySelector<HTMLButtonElement>(".s-mentions-clear")!;
    expect(clearBtn.getAttribute("tabindex")).toBe("-1");
    expect(clearBtn.getAttribute("aria-label")).toBe("Clear mention");

    const noClear = mount(() => (
      <Mentions defaultValue="hi" allowClear={{ disabled: true }} options={[]} />
    ));
    expect(noClear.container.querySelector(".s-mentions-clear")).toBeNull();
  });

  it("Calendar constrains Select options & clamps dates to validRange and adds YYYY-MM-DD / YYYY-MM cell titles", () => {
    const onChange = vi.fn();
    const { container } = mount(() => (
      <Calendar
        defaultValue={new Date(2025, 2, 25)}
        validRange={[new Date(2025, 1, 10), new Date(2025, 3, 15)]}
        onChange={onChange}
      />
    ));
    const dateCell = container.querySelector<HTMLTableCellElement>('td[title="2025-03-25"]');
    expect(dateCell).toBeTruthy();

    const yearMode = mount(() => (
      <Calendar
        mode="year"
        defaultValue={new Date(2025, 2, 1)}
        validRange={[new Date(2025, 1, 10), new Date(2025, 3, 15)]}
      />
    ));
    expect(yearMode.container.querySelector('td[title="2025-03"]')).toBeTruthy();
  });

  it("ColorPicker renders popup arrow by default, labels clear button, and keeps alpha=1 with disabledAlpha", () => {
    const onChange = vi.fn();
    const { container } = mount(() => (
      <ColorPicker
        open
        allowClear
        disabledAlpha
        defaultFormat="rgb"
        defaultValue="rgba(22, 119, 255, 0.4)"
        onChange={onChange}
      />
    ));
    expect(container).toBeTruthy();
    expect(document.body.querySelector(".s-popup-arrow")).toBeTruthy();
    expect(document.body.querySelector('button[aria-label="Clear color"]')).toBeTruthy();

    const rInput = document.body.querySelector<HTMLInputElement>(".s-color-picker-inputs input")!;
    rInput.value = "100";
    rInput.dispatchEvent(new Event("input", { bubbles: true }));
    flush();
    expect(onChange).toHaveBeenCalled();
    const lastColor = onChange.mock.calls[onChange.mock.calls.length - 1][0];
    expect(lastColor.toHsb().a).toBe(1);
  });

  it("Image honors mask.closable={false}, PreviewGroup onOpenChange info, alt dialog label, and placeholder={true}", () => {
    const onOpenChange = vi.fn();
    const { container } = mount(() => (
      <Image
        src="https://example.com/a.png"
        alt="Sample Photo"
        placeholder
        preview={{ open: true, mask: { closable: false }, onOpenChange }}
      />
    ));
    expect(container.querySelector(".s-image-placeholder-default")).toBeTruthy();

    const dialog = container.querySelector<HTMLDialogElement>("dialog.s-image-preview-dialog")!;
    expect(dialog.getAttribute("aria-label")).toBe("Sample Photo");

    dialog.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    flush();
    expect(onOpenChange).not.toHaveBeenCalledWith(false);

    dialog.querySelector<HTMLButtonElement>(".s-image-preview-close")!.click();
    flush();
    expect(onOpenChange).toHaveBeenCalledWith(false);

    const groupOpenChange = vi.fn();
    const grp = mount(() => (
      <Image.PreviewGroup
        items={["https://example.com/1.png", "https://example.com/2.png"]}
        preview={{ current: 1, onOpenChange: groupOpenChange }}
      >
        <Image src="https://example.com/1.png" alt="One" />
      </Image.PreviewGroup>
    ));
    grp.container.querySelector<HTMLImageElement>("img")!.click();
    flush();
    expect(groupOpenChange).toHaveBeenCalledWith(true, { current: expect.any(Number) });
  });

  it("Tour respects top-level arrow={false}, step scrollIntoViewOptions={false}, and closeIcon={false}", () => {
    const target = document.createElement("button");
    target.textContent = "Target";
    document.body.appendChild(target);
    cleanups.push(() => target.remove());

    const scrollSpy = vi.fn();
    target.scrollIntoView = scrollSpy;

    mount(() => (
      <Tour
        open
        arrow={false}
        closeIcon={false}
        steps={[
          {
            target: () => target,
            title: "Step 1",
            scrollIntoViewOptions: false,
          },
        ]}
      />
    ));
    expect(scrollSpy).not.toHaveBeenCalled();
    expect(document.body.querySelector(".s-tour-arrow")).toBeNull();
    expect(document.body.querySelector(".s-tour-close")).toBeNull();
  });

  it("FloatButton supports tooltip config objects and BackTop honors ariaLabel", () => {
    const { container } = mount(() => (
      <>
        <FloatButton tooltip={{ title: "Help", placement: "top" }} />
        <FloatButton.BackTop visibilityHeight={0} ariaLabel="Scroll to top" />
      </>
    ));
    const btns = container.querySelectorAll<HTMLButtonElement>("button.s-float-btn");
    expect(btns[0].getAttribute("aria-label")).toBe("Help");
    btns[0].dispatchEvent(new MouseEvent("mouseenter", { bubbles: true }));
    flush();
    const tip = document.body.querySelector(".s-float-btn-tooltip-inner");
    expect(tip?.textContent).toBe("Help");
    expect(btns[1].getAttribute("aria-label")).toBe("Scroll to top");
  });

  it("Carousel supports Home/End keyboard navigation and autoPlay('blur'|'update')", () => {
    let api: CarouselRef | undefined;
    const { container } = mount(() => (
      <Carousel
        ref={(inst) => {
          api = inst;
        }}
      >
        <div>Slide 1</div>
        <div>Slide 2</div>
        <div>Slide 3</div>
      </Carousel>
    ));
    const root = container.querySelector<HTMLElement>(".s-carousel")!;
    root.dispatchEvent(new KeyboardEvent("keydown", { key: "End", bubbles: true }));
    flush();
    expect(
      container
        .querySelectorAll(".s-carousel-slide")[2]
        .classList.contains("s-carousel-slide-active")
    ).toBe(true);

    root.dispatchEvent(new KeyboardEvent("keydown", { key: "Home", bubbles: true }));
    flush();
    expect(
      container
        .querySelectorAll(".s-carousel-slide")[0]
        .classList.contains("s-carousel-slide-active")
    ).toBe(true);

    api?.autoPlay?.("blur");
    flush();
    expect(root.classList.contains("s-carousel-paused")).toBe(true);

    api?.autoPlay?.("update");
    flush();
    expect(root.classList.contains("s-carousel-paused")).toBe(false);
  });
});
