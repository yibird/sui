import { createEffect, type Accessor } from "solid-js";
import { isBrowser } from "_utils/dom";

export function useResizeObserver(
  target: Accessor<HTMLElement | null | undefined>,
  callback: (entry: ResizeObserverEntry) => void
): void {
  createEffect(
    () => target(),
    (el) => {
      if (!isBrowser || !el || typeof ResizeObserver === "undefined") return;
      const observer = new ResizeObserver((entries) => {
        const entry = entries[0];
        if (entry) callback(entry);
      });
      observer.observe(el);
      return () => observer.disconnect();
    }
  );
}
