import { afterEach, describe, expect, it, vi } from "vitest";
import { render } from "@solidjs/web";
import { flush } from "solid-js";
import { BorderBeam, ConfigProvider, Image, Listy, useNotification, type ListyRef } from "@sui";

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
  await Promise.resolve();
  flush();
}

function NotifHost(props: { onReady: (open: () => void) => void }) {
  const [api, Holder] = useNotification();
  props.onReady(() =>
    api.info({
      title: "R22 Top Layer",
      description: "Notification should promote to popover manual top layer.",
      duration: false,
    })
  );
  return <Holder />;
}

afterEach(() => {
  while (cleanups.length > 0) {
    cleanups.pop()?.();
  }
  vi.restoreAllMocks();
});

describe("r22 Antdv Next v1.8.7 parity fixes", () => {
  it("Listy emits data-key attributes, ignores undefined scrollTo, and uses DOM offsetTop/offsetHeight when non-virtual", () => {
    let refApi: ListyRef | undefined;
    const { container } = mount(() => (
      <Listy
        height={120}
        rowKey="id"
        group={{
          key: (item) => item.group,
          title: (gk) => <span>{`Group ${gk}`}</span>,
        }}
        items={[
          { id: "a", group: "G1", label: "Alpha" },
          { id: "b", group: "G1", label: "Beta" },
          { id: "c", group: "G2", label: "Gamma" },
        ]}
        itemRender={(item) => <span>{item.label}</span>}
        ref={(api) => {
          refApi = api;
        }}
      />
    ));

    const itemA = container.querySelector<HTMLDivElement>('.s-listy-item[data-key="item:a"]');
    const itemC = container.querySelector<HTMLDivElement>('.s-listy-item[data-key="item:c"]');
    const group1 = container.querySelector<HTMLDivElement>(
      '.s-listy-group-header[data-key="group:G1"]'
    );
    const group2 = container.querySelector<HTMLDivElement>(
      '.s-listy-group-header[data-key="group:G2"]'
    );
    const holder = container.querySelector<HTMLDivElement>(".s-listy-holder")!;

    expect(itemA).not.toBeNull();
    expect(itemC).not.toBeNull();
    expect(group1).not.toBeNull();
    expect(group2).not.toBeNull();

    // Undefined scrollTo is a safe no-op
    expect(() => refApi?.scrollTo()).not.toThrow();

    // Non-virtual scrollTo reads measured offsetTop / offsetHeight when available
    Object.defineProperty(itemC!, "offsetTop", { value: 245, configurable: true });
    Object.defineProperty(itemC!, "offsetHeight", { value: 64, configurable: true });

    refApi?.scrollTo({ key: "c", align: "top" });
    expect(holder.scrollTop).toBe(245);

    refApi?.scrollTo({ key: "c", align: "bottom" });
    expect(holder.scrollTop).toBe(245 + 64 - 120);
  });

  it("BorderBeam lets items take precedence over top-level count and staggers animation-delay evenly", () => {
    const { container } = mount(() => (
      <BorderBeam
        count={5}
        duration={6}
        items={[
          { color: "#1677ff", size: 48 },
          { color: "#52c41a", size: 72 },
        ]}
      />
    ));

    const tracks = Array.from(container.querySelectorAll<HTMLElement>(".s-border-beam-track"));
    expect(tracks.length).toBe(2);
    expect(tracks[0].style.getPropertyValue("animation-delay")).toBe("-0s");
    expect(tracks[1].style.getPropertyValue("animation-delay")).toBe("-3s");
  });

  it("Image clears placeholder for already-cached complete images without waiting for onLoad", async () => {
    const origComplete = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype, "complete");
    const origNaturalWidth = Object.getOwnPropertyDescriptor(
      HTMLImageElement.prototype,
      "naturalWidth"
    );

    Object.defineProperty(HTMLImageElement.prototype, "complete", {
      get: () => true,
      configurable: true,
    });
    Object.defineProperty(HTMLImageElement.prototype, "naturalWidth", {
      get: () => 120,
      configurable: true,
    });

    try {
      const { container } = mount(() => (
        <Image
          src="https://example.test/cached.png"
          alt="cached"
          placeholder={<span class="r22-ph">Loading...</span>}
        />
      ));

      await flushMicrotasks();

      const img = container.querySelector<HTMLImageElement>("img.s-image-img")!;
      expect(container.querySelector(".r22-ph")).toBeNull();
      expect(img.style.visibility).toBe("");
    } finally {
      if (origComplete) {
        Object.defineProperty(HTMLImageElement.prototype, "complete", origComplete);
      } else {
        delete (HTMLImageElement.prototype as { complete?: boolean }).complete;
      }
      if (origNaturalWidth) {
        Object.defineProperty(HTMLImageElement.prototype, "naturalWidth", origNaturalWidth);
      } else {
        delete (HTMLImageElement.prototype as { naturalWidth?: number }).naturalWidth;
      }
    }
  });

  it("Image.PreviewGroup inherits ConfigProvider.image.preview options", () => {
    const { container } = mount(() => (
      <ConfigProvider
        image={{
          preview: {
            rootClass: "cfg-preview-root",
            closeIcon: <span class="cfg-close-icon">X</span>,
          },
        }}
      >
        <Image.PreviewGroup>
          <Image src="https://example.test/one.png" alt="one" />
        </Image.PreviewGroup>
      </ConfigProvider>
    ));

    container.querySelector<HTMLImageElement>("img.s-image-img")!.click();
    flush();

    expect(document.body.querySelector(".cfg-preview-root")).not.toBeNull();
    expect(document.body.querySelector(".cfg-close-icon")?.textContent).toBe("X");
  });

  it("Notification sets popover='manual' and promotes connected host into top layer", async () => {
    const origShow = Object.getOwnPropertyDescriptor(HTMLElement.prototype, "showPopover");
    const origHide = Object.getOwnPropertyDescriptor(HTMLElement.prototype, "hidePopover");
    const origMatches = HTMLElement.prototype.matches;
    const showPopoverMock = vi.fn();
    const hidePopoverMock = vi.fn();

    Object.defineProperty(HTMLElement.prototype, "showPopover", {
      value: showPopoverMock,
      configurable: true,
      writable: true,
    });
    Object.defineProperty(HTMLElement.prototype, "hidePopover", {
      value: hidePopoverMock,
      configurable: true,
      writable: true,
    });
    HTMLElement.prototype.matches = function (this: HTMLElement, selector: string) {
      if (selector === ":popover-open") return false;
      return origMatches.call(this, selector);
    } as typeof HTMLElement.prototype.matches;

    try {
      let openNotif: (() => void) | undefined;
      mount(() => (
        <NotifHost
          onReady={(fn) => {
            openNotif = fn;
          }}
        />
      ));

      openNotif?.();
      await flushMicrotasks();

      const list = document.body.querySelector<HTMLDivElement>(".s-notification-list");
      expect(list).not.toBeNull();
      expect(list?.getAttribute("popover")).toBe("manual");
      expect(showPopoverMock).toHaveBeenCalled();
    } finally {
      HTMLElement.prototype.matches = origMatches;
      if (origShow) {
        Object.defineProperty(HTMLElement.prototype, "showPopover", origShow);
      } else {
        delete (HTMLElement.prototype as { showPopover?: () => void }).showPopover;
      }
      if (origHide) {
        Object.defineProperty(HTMLElement.prototype, "hidePopover", origHide);
      } else {
        delete (HTMLElement.prototype as { hidePopover?: () => void }).hidePopover;
      }
    }
  });
});
