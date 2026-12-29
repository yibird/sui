import { createEffect, type Accessor } from "solid-js";
import { isBrowser } from "_utils/dom";
import { observeDocumentEvent, observeWindowEvent, type GlobalEventOptions } from "_utils/eventHub";

/**
 * Subscribes to a shared ref-counted `window` event listener while `active` is truthy
 * (always active when `active` is omitted) and cleans up automatically on disposal.
 */
export function useWindowEvent<K extends keyof WindowEventMap>(
  type: K,
  listener: (ev: WindowEventMap[K]) => void,
  options?: GlobalEventOptions,
  active?: Accessor<boolean>
): void {
  createEffect(
    () => (active ? active() : true),
    (enabled) => {
      if (!isBrowser || !enabled) return;
      return observeWindowEvent(type, listener, options);
    }
  );
}

/**
 * Subscribes to a shared ref-counted `document` event listener while `active` is truthy
 * (always active when `active` is omitted) and cleans up automatically on disposal.
 */
export function useDocumentEvent<K extends keyof DocumentEventMap>(
  type: K,
  listener: (ev: DocumentEventMap[K]) => void,
  options?: GlobalEventOptions,
  active?: Accessor<boolean>
): void {
  createEffect(
    () => (active ? active() : true),
    (enabled) => {
      if (!isBrowser || !enabled) return;
      return observeDocumentEvent(type, listener, options);
    }
  );
}
