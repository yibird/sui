import { createEffect, type Accessor } from "solid-js";
import { isBrowser } from "_utils/dom";

export type ResizeCallback = (entry: ResizeObserverEntry) => void;

// Shared singleton ref-counted ResizeObserver backed by WeakMap so unmounted nodes GC cleanly.
// Tracks the constructor identity so tests that stub/restore globalThis.ResizeObserver stay safe.
let sharedObserver: ResizeObserver | null = null;
let sharedObserverCtor: typeof ResizeObserver | null = null;
let observedCount = 0;
let listenersMap = new WeakMap<Element, Set<ResizeCallback>>();
const activeElements = new Set<Element>();

function teardownSharedObserver(): void {
  if (sharedObserver) {
    sharedObserver.disconnect();
    sharedObserver = null;
  }
  sharedObserverCtor = null;
  observedCount = 0;
  activeElements.clear();
  listenersMap = new WeakMap();
}

function getSharedObserver(): ResizeObserver | null {
  if (!isBrowser || typeof globalThis.ResizeObserver === "undefined") return null;
  const Ctor = globalThis.ResizeObserver;
  if (sharedObserver && sharedObserverCtor !== Ctor) {
    teardownSharedObserver();
  }
  if (!sharedObserver) {
    sharedObserverCtor = Ctor;
    sharedObserver = new Ctor((entries) => {
      for (const entry of entries) {
        const set = listenersMap.get(entry.target);
        if (!set || set.size === 0) continue;
        // Iterate snapshot so callbacks that unsubscribe synchronously are safe
        for (const cb of Array.from(set)) cb(entry);
      }
    });
  }
  return sharedObserver;
}

/**
 * Subscribe an element to the shared singleton ResizeObserver.
 * Returns an idempotent unsubscribe function that automatically unobserves and disconnects when idle.
 */
export function observeResize(el: Element, callback: ResizeCallback): () => void {
  const observer = getSharedObserver();
  if (!observer) return () => {};

  let set = listenersMap.get(el);
  const isNew = !set;
  if (!set) {
    set = new Set();
    listenersMap.set(el, set);
  }
  set.add(callback);
  if (isNew) {
    activeElements.add(el);
    observedCount += 1;
    observer.observe(el);
  }

  let disposed = false;
  return () => {
    if (disposed) return;
    disposed = true;
    const currentSet = listenersMap.get(el);
    if (!currentSet) return;
    currentSet.delete(callback);
    if (currentSet.size === 0) {
      listenersMap.delete(el);
      if (activeElements.delete(el)) {
        sharedObserver?.unobserve(el);
        observedCount = Math.max(0, observedCount - 1);
      }
      if (observedCount === 0) {
        teardownSharedObserver();
      }
    }
  };
}

export function useResizeObserver(
  target: Accessor<HTMLElement | null | undefined>,
  callback: ResizeCallback
): void {
  createEffect(
    () => target(),
    (el) => {
      if (!el) return;
      return observeResize(el, callback);
    }
  );
}
