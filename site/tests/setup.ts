// Browser API shims for happy-dom environment
if (typeof window !== "undefined") {
  if (!window.matchMedia) {
    window.matchMedia = (query: string) =>
      ({
        matches: false,
        media: query,
        onchange: null,
        addListener: () => {},
        removeListener: () => {},
        addEventListener: () => {},
        removeEventListener: () => {},
        dispatchEvent: () => false,
      }) as MediaQueryList;
  }

  if (typeof window.ResizeObserver === "undefined") {
    class MockResizeObserver {
      observe() {}
      unobserve() {}
      disconnect() {}
    }
    (window as unknown as { ResizeObserver: typeof MockResizeObserver }).ResizeObserver =
      MockResizeObserver;
  }

  if (typeof HTMLElement !== "undefined") {
    if (!("showModal" in HTMLDialogElement.prototype)) {
      Object.defineProperty(HTMLDialogElement.prototype, "showModal", {
        value(this: HTMLDialogElement) {
          this.setAttribute("open", "");
        },
      });
    }
    if (!("close" in HTMLDialogElement.prototype)) {
      Object.defineProperty(HTMLDialogElement.prototype, "close", {
        value(this: HTMLDialogElement) {
          this.removeAttribute("open");
        },
      });
    }
  }
}
