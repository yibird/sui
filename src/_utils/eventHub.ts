import { isBrowser } from "./dom";

export interface GlobalEventOptions {
  capture?: boolean;
  passive?: boolean;
}

type AnyListener = (ev: Event) => void;

interface EventBucket {
  listeners: Set<AnyListener>;
  dispatcher: AnyListener;
  capture: boolean;
}

const DEFAULT_PASSIVE_EVENTS = new Set([
  "scroll",
  "resize",
  "wheel",
  "touchstart",
  "touchmove",
  "pointermove",
]);

const windowBuckets = new Map<string, EventBucket>();
const documentBuckets = new Map<string, EventBucket>();

function resolvePassive(type: string, passive: boolean | undefined): boolean | undefined {
  if (passive !== undefined) return passive;
  return DEFAULT_PASSIVE_EVENTS.has(type) ? true : undefined;
}

function observeTargetEvent(
  target: Window | Document,
  buckets: Map<string, EventBucket>,
  type: string,
  listener: AnyListener,
  options?: GlobalEventOptions
): () => void {
  if (!isBrowser) return () => {};

  const capture = Boolean(options?.capture);
  const passive = resolvePassive(type, options?.passive);
  const key = `${type}|${capture ? 1 : 0}|${passive === undefined ? "" : passive ? 1 : 0}`;

  let bucket = buckets.get(key);
  if (!bucket) {
    const listeners = new Set<AnyListener>();
    const dispatcher: AnyListener = (ev) => {
      if (listeners.size === 0) return;
      if (listeners.size === 1) {
        const only = listeners.values().next().value;
        only?.(ev);
        return;
      }
      // Snapshot so synchronous unsubscribes inside callbacks are safe
      for (const fn of Array.from(listeners)) {
        fn(ev);
      }
    };
    bucket = { listeners, dispatcher, capture };
    buckets.set(key, bucket);
    const listenerOpts: AddEventListenerOptions =
      passive !== undefined ? { capture, passive } : { capture };
    target.addEventListener(type, dispatcher, listenerOpts);
  }

  bucket.listeners.add(listener);

  let disposed = false;
  return () => {
    if (disposed) return;
    disposed = true;
    const current = buckets.get(key);
    if (!current) return;
    current.listeners.delete(listener);
    if (current.listeners.size === 0) {
      target.removeEventListener(type, current.dispatcher, current.capture);
      buckets.delete(key);
    }
  };
}

/**
 * Subscribe to a shared ref-counted listener on `window`.
 * Attaches a single native listener per `(type, capture, passive)` bucket and removes it when idle.
 */
export function observeWindowEvent<K extends keyof WindowEventMap>(
  type: K,
  listener: (ev: WindowEventMap[K]) => void,
  options?: GlobalEventOptions
): () => void {
  return observeTargetEvent(window, windowBuckets, type, listener as AnyListener, options);
}

/**
 * Subscribe to a shared ref-counted listener on `document`.
 * Attaches a single native listener per `(type, capture, passive)` bucket and removes it when idle.
 */
export function observeDocumentEvent<K extends keyof DocumentEventMap>(
  type: K,
  listener: (ev: DocumentEventMap[K]) => void,
  options?: GlobalEventOptions
): () => void {
  return observeTargetEvent(document, documentBuckets, type, listener as AnyListener, options);
}
