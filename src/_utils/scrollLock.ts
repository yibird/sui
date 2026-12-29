import { isBrowser } from "./dom";

let bodyOverflowLockCount = 0;
let prevBodyOverflow = "";

/**
 * Ref-counted lock that sets `document.body.style.overflow = "hidden"` and restores
 * the previous inline value only when the last holder releases.
 * Shared across Modal and Image preview so overlapping overlays never unlock early.
 */
export function acquireBodyOverflowLock(): () => void {
  if (!isBrowser) return () => {};
  if (bodyOverflowLockCount === 0) {
    prevBodyOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
  }
  bodyOverflowLockCount += 1;

  let released = false;
  return () => {
    if (released) return;
    released = true;
    if (bodyOverflowLockCount <= 0) {
      bodyOverflowLockCount = 0;
      return;
    }
    bodyOverflowLockCount -= 1;
    if (bodyOverflowLockCount === 0) {
      document.body.style.overflow = prevBodyOverflow;
    }
  };
}

interface StyleLockEntry {
  count: number;
  styleEl: HTMLStyleElement | null;
}

const styleLockBuckets = new Map<string, StyleLockEntry>();

/**
 * Ref-counted `<style>` body scroll lock with scrollbar-width compensation.
 * Never mutates `document.body.style.overflow` (used by Drawer to match Antdv Next).
 */
export function acquireBodyStyleScrollLock(attr = "data-s-drawer-scroll-lock"): () => void {
  if (!isBrowser) return () => {};
  let entry = styleLockBuckets.get(attr);
  if (!entry) {
    entry = { count: 0, styleEl: null };
    styleLockBuckets.set(attr, entry);
  }
  entry.count += 1;
  if (entry.count === 1) {
    const sbw = Math.max(0, window.innerWidth - document.documentElement.clientWidth);
    const style = document.createElement("style");
    style.setAttribute(attr, "true");
    style.textContent =
      sbw > 0
        ? `html body { overflow-y: hidden; width: calc(100% - ${sbw}px); }`
        : `html body { overflow-y: hidden; }`;
    document.head.appendChild(style);
    entry.styleEl = style;
  }

  let released = false;
  return () => {
    if (released) return;
    released = true;
    const current = styleLockBuckets.get(attr);
    if (!current) return;
    if (current.count <= 0) {
      current.count = 0;
      return;
    }
    current.count -= 1;
    if (current.count === 0) {
      current.styleEl?.remove();
      current.styleEl = null;
      styleLockBuckets.delete(attr);
    }
  };
}
