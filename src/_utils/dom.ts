import { isFunc } from "./is";

export const isBrowser = typeof window !== "undefined" && typeof document !== "undefined";

let cachedDisplayTransitionSupport: boolean | undefined;

/**
 * Probes actual discrete `display` transition support (handles Firefox 129+ bug
 * where CSS.supports returns true without actually transitioning display).
 */
export function canTransitionDisplay(): boolean {
  if (!isBrowser) return false;
  if (cachedDisplayTransitionSupport !== undefined) return cachedDisplayTransitionSupport;
  if (!window.CSS?.supports?.("transition-behavior", "allow-discrete") || !document.body) {
    return false;
  }
  const probe = document.createElement("div");
  probe.style.cssText = "transition: display 1s allow-discrete !important; display: block;";
  document.body.appendChild(probe);
  void getComputedStyle(probe).display;
  probe.style.display = "none";
  cachedDisplayTransitionSupport = getComputedStyle(probe).display === "block";
  probe.remove();
  return cachedDisplayTransitionSupport;
}

export function supportsTopLayerExit(): boolean {
  if (!isBrowser) return false;
  return Boolean(window.CSS?.supports?.("overlay", "auto")) && canTransitionDisplay();
}

export function supportsPopover(): boolean {
  if (!isBrowser || typeof HTMLElement === "undefined") return false;
  return Object.hasOwn(HTMLElement.prototype, "popover");
}

let reducedMotionMql: MediaQueryList | null = null;
let cachedMatchMediaFn: typeof window.matchMedia | null = null;
let cachedReducedMotion = false;

function onReducedMotionChange(e: MediaQueryListEvent): void {
  cachedReducedMotion = e.matches;
}

export function prefersReducedMotion(): boolean {
  if (!isBrowser || !window.matchMedia) {
    if (reducedMotionMql) {
      reducedMotionMql.removeEventListener?.("change", onReducedMotionChange);
      reducedMotionMql = null;
      cachedMatchMediaFn = null;
      cachedReducedMotion = false;
    }
    return false;
  }
  if (cachedMatchMediaFn !== window.matchMedia || !reducedMotionMql) {
    if (reducedMotionMql) {
      reducedMotionMql.removeEventListener?.("change", onReducedMotionChange);
    }
    cachedMatchMediaFn = window.matchMedia;
    reducedMotionMql = window.matchMedia("(prefers-reduced-motion: reduce)");
    cachedReducedMotion = Boolean(reducedMotionMql?.matches);
    reducedMotionMql?.addEventListener?.("change", onReducedMotionChange);
  }
  return cachedReducedMotion;
}

interface CloseState {
  token: number;
  cancel: () => void;
}

const closeStateMap = new WeakMap<HTMLElement, CloseState>();
let closeTokenSeq = 0;

function parseCssDurationListToMs(value: string | undefined | null): number {
  if (!value) return 0;
  let maxMs = 0;
  for (const part of value.split(",")) {
    const trimmed = part.trim();
    if (!trimmed) continue;
    const num = Number.parseFloat(trimmed);
    if (!Number.isFinite(num) || num <= 0) continue;
    const ms = trimmed.endsWith("ms") ? num : num * 1000;
    if (ms > maxMs) maxMs = ms;
  }
  return maxMs;
}

function getMaxElementDurationMs(element: HTMLElement): number {
  if (!isFunc(getComputedStyle)) return 0;
  const style = getComputedStyle(element);
  const td = parseCssDurationListToMs(style.transitionDuration);
  const ad = parseCssDurationListToMs(style.animationDuration);
  const maxDur = Math.max(td, ad);
  if (maxDur <= 0) return 0;
  const delay = Math.max(
    parseCssDurationListToMs(style.transitionDelay),
    parseCssDurationListToMs(style.animationDelay)
  );
  return maxDur + delay;
}

export function cancelTopLayerClose(element: HTMLElement): void {
  const prev = closeStateMap.get(element);
  if (prev) {
    prev.cancel();
    closeStateMap.delete(element);
  }
}

async function waitForTopLayerExit(
  element: HTMLElement,
  token: number,
  capMs: number
): Promise<void> {
  const isCurrent = () =>
    closeStateMap.get(element)?.token === token && element.hasAttribute("data-closing");

  if (prefersReducedMotion() || Boolean(element.closest('[data-motion="off"]'))) {
    return;
  }

  // Force style recalc so newly applied [data-closing] transitions instantiate immediately
  void element.offsetHeight;

  let animations =
    typeof element.getAnimations === "function"
      ? element.getAnimations({ subtree: true }).filter((a) => {
          const eff = a.effect as KeyframeEffect | null | undefined;
          const target = eff?.target;
          if (!target) return true;
          if (target === element) return true;
          if (target === element.firstElementChild) return true;
          if (target instanceof Element) {
            return target.matches(
              ".s-drawer-content, .s-drawer-mask, .s-modal-container, .s-modal-mask, .s-image-preview-zoom, .s-upload-preview-body"
            );
          }
          return true;
        })
      : [];

  if (animations.length === 0) {
    const cssMs = getMaxElementDurationMs(element);
    if (cssMs <= 0) return;

    // Wait 1 rAF (with bounded fallback timer) so Chromium registers newly started transitions
    await new Promise<void>((resolve) => {
      let settled = false;
      let raf = 0;
      const timer = window.setTimeout(finish, 32);
      function finish() {
        if (settled) return;
        settled = true;
        window.cancelAnimationFrame(raf);
        window.clearTimeout(timer);
        resolve();
      }
      raf = window.requestAnimationFrame(finish);
      const state = closeStateMap.get(element);
      if (state && state.token === token) {
        const prevCancel = state.cancel;
        state.cancel = () => {
          prevCancel();
          finish();
        };
      }
    });

    if (!isCurrent()) return;
    animations =
      typeof element.getAnimations === "function"
        ? element.getAnimations({ subtree: true }).filter((a) => {
            const eff = a.effect as KeyframeEffect | null | undefined;
            const target = eff?.target;
            if (!target) return true;
            if (target === element) return true;
            if (target === element.firstElementChild) return true;
            if (target instanceof Element) {
              return target.matches(
                ".s-drawer-content, .s-drawer-mask, .s-modal-container, .s-modal-mask, .s-image-preview-zoom, .s-upload-preview-body"
              );
            }
            return true;
          })
        : [];

    if (animations.length === 0) {
      const waitMs = Math.min(capMs, Math.ceil(cssMs + 30));
      await new Promise<void>((resolve) => {
        let settled = false;
        const finish = () => {
          if (settled) return;
          settled = true;
          window.clearTimeout(timer);
          resolve();
        };
        const timer = window.setTimeout(finish, waitMs);
        const state = closeStateMap.get(element);
        if (state && state.token === token) {
          const prevCancel = state.cancel;
          state.cancel = () => {
            prevCancel();
            finish();
          };
        }
      });
      return;
    }
  }

  const finite = animations.filter((a) => {
    const timing = a.effect?.getComputedTiming?.();
    return timing ? Number.isFinite(timing.endTime ?? 0) : true;
  });
  if (finite.length === 0) return;

  await new Promise<void>((resolve) => {
    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      resolve();
    };
    const timer = window.setTimeout(finish, capMs);
    const state = closeStateMap.get(element);
    if (state && state.token === token) {
      const prevCancel = state.cancel;
      state.cancel = () => {
        prevCancel();
        finish();
      };
    }
    void Promise.allSettled(finite.map((a) => a.finished)).then(finish);
  });
}

export async function closeTopLayer(element: HTMLDialogElement): Promise<void> {
  if (!element.open) return;
  cancelTopLayerClose(element);
  const token = ++closeTokenSeq;
  closeStateMap.set(element, { token, cancel: () => {} });
  element.setAttribute("data-closing", "");
  try {
    await waitForTopLayerExit(element, token, 420);
    if (closeStateMap.get(element)?.token !== token || !element.hasAttribute("data-closing")) {
      return;
    }
    element.removeAttribute("data-closing");
    if (element.open) {
      element.close();
    }
  } finally {
    if (closeStateMap.get(element)?.token === token) {
      closeStateMap.delete(element);
    }
  }
}

export async function closeTopLayerPopover(element: HTMLElement): Promise<void> {
  const isPopoverOpen = (() => {
    try {
      return typeof element.matches === "function" && element.matches(":popover-open");
    } catch {
      return false;
    }
  })();
  if (!isPopoverOpen) return;
  cancelTopLayerClose(element);
  const token = ++closeTokenSeq;
  closeStateMap.set(element, { token, cancel: () => {} });
  element.setAttribute("data-closing", "");
  try {
    await waitForTopLayerExit(element, token, 280);
    if (closeStateMap.get(element)?.token !== token || !element.hasAttribute("data-closing")) {
      return;
    }
    element.removeAttribute("data-closing");
    try {
      if (typeof element.hidePopover === "function" && element.matches(":popover-open")) {
        element.hidePopover();
      }
    } catch {
      // ignore
    }
  } finally {
    if (closeStateMap.get(element)?.token === token) {
      closeStateMap.delete(element);
    }
  }
}

export function getScrollTop(target: HTMLElement | Window | Document): number {
  if (!isBrowser) return 0;
  if (target === window) {
    return window.scrollY || document.documentElement.scrollTop || 0;
  }
  if (target === document) {
    return document.documentElement.scrollTop || 0;
  }
  return (target as HTMLElement).scrollTop || 0;
}

export function scrollToTarget(
  target: HTMLElement | Window | Document,
  to = 0,
  duration = 450
): void {
  if (!isBrowser) return;
  const behavior: ScrollBehavior = prefersReducedMotion() || duration <= 0 ? "auto" : "smooth";
  if (target === window || target === document) {
    window.scrollTo({ top: to, behavior });
  } else {
    (target as HTMLElement).scrollTo({ top: to, behavior });
  }
}

export async function copyToClipboard(text: string): Promise<boolean> {
  if (!isBrowser) return false;
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fallback below
  }
  try {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";
    document.body.appendChild(textarea);
    textarea.select();
    textarea.focus();
    const ok = document.execCommand("copy");
    textarea.remove();
    return ok;
  } catch {
    return false;
  }
}

export function announceToScreenReader(
  message: string,
  priority: "normal" | "high" = "normal",
  fallbackEl?: HTMLElement | null
): void {
  if (!isBrowser) return;
  const doc = document as Document & {
    ariaNotify?: (text: string, opts?: { priority?: "normal" | "high" }) => void;
  };
  if (typeof doc.ariaNotify === "function") {
    doc.ariaNotify(message, { priority });
    return;
  }
  if (fallbackEl) {
    fallbackEl.textContent = "";
    requestAnimationFrame(() => {
      fallbackEl.textContent = message;
    });
  }
}
