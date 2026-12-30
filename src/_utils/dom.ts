import { isFunc } from "./is";

export interface TextareaMetrics {
  lineHeight: number;
  padY: number;
  borderY: number;
  boxExtra: number;
  isBorderBox: boolean;
  hasComputedStyle: boolean;
}

const textareaMetricsCache = new WeakMap<
  HTMLTextAreaElement,
  TextareaMetrics & { cacheKey?: string; fontSizeFallback: boolean }
>();

/**
 * Caches computed vertical metrics for an auto-sizing textarea per element (and
 * optional size cacheKey / fallback mode) to avoid calling `getComputedStyle` on every keystroke.
 */
export function getTextareaMetrics(
  el: HTMLTextAreaElement,
  cacheKey?: string,
  useFontSizeFallback = false
): TextareaMetrics {
  const cached = textareaMetricsCache.get(el);
  if (cached && cached.cacheKey === cacheKey && cached.fontSizeFallback === useFontSizeFallback) {
    return cached;
  }
  const cs = typeof getComputedStyle === "function" ? getComputedStyle(el) : null;
  const rawLh = cs ? parseFloat(cs.lineHeight) : Number.NaN;
  const fontSize = cs ? parseFloat(cs.fontSize) : Number.NaN;
  const lineHeight =
    Number.isFinite(rawLh) && rawLh > 0
      ? rawLh
      : useFontSizeFallback
        ? (Number.isFinite(fontSize) && fontSize > 0 ? fontSize : 14) * 1.5714
        : 22;
  const padY = cs ? (parseFloat(cs.paddingTop) || 0) + (parseFloat(cs.paddingBottom) || 0) : 0;
  const borderY = cs
    ? (parseFloat(cs.borderTopWidth) || 0) + (parseFloat(cs.borderBottomWidth) || 0)
    : 0;
  const isBorderBox = cs ? cs.boxSizing === "border-box" : false;
  const boxExtra = isBorderBox ? padY + borderY : 0;
  const entry: TextareaMetrics & { cacheKey?: string; fontSizeFallback: boolean } = {
    lineHeight,
    padY,
    borderY,
    boxExtra,
    isBorderBox,
    hasComputedStyle: Boolean(cs),
    cacheKey,
    fontSizeFallback: useFontSizeFallback,
  };
  textareaMetricsCache.set(el, entry);
  return entry;
}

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

const TOP_LAYER_ANIM_SUFFIXES = [
  "-drawer-content",
  "-drawer-mask",
  "-modal-container",
  "-modal-mask",
  "-image-preview-zoom",
  "-upload-preview-img",
  "-upload-preview-body",
] as const;

export function isTopLayerAnimTarget(target: Element): boolean {
  if (target.hasAttribute("data-top-layer-anim")) return true;
  const classList = target.classList;
  for (let i = 0; i < classList.length; i++) {
    const cls = classList[i];
    for (let j = 0; j < TOP_LAYER_ANIM_SUFFIXES.length; j++) {
      if (cls.endsWith(TOP_LAYER_ANIM_SUFFIXES[j])) return true;
    }
  }
  return false;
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

  const isRelevantAnimation = (a: Animation): boolean => {
    const eff = a.effect as KeyframeEffect | null | undefined;
    const target = eff?.target;
    if (!target) return true;
    if (target === element) return true;
    if (target === element.firstElementChild) return true;
    if (target instanceof Element) {
      return isTopLayerAnimTarget(target);
    }
    return true;
  };

  // Force style recalc so newly applied [data-closing] transitions instantiate immediately
  void element.offsetHeight;

  let animations =
    typeof element.getAnimations === "function"
      ? element.getAnimations({ subtree: true }).filter(isRelevantAnimation)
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
        ? element.getAnimations({ subtree: true }).filter(isRelevantAnimation)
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

export type OverlayLayerKind = "popup" | "modal" | "drawer" | "tour";

interface OverlayLayerEntry {
  id: string;
  kind: OverlayLayerKind;
}

const overlayStack: OverlayLayerEntry[] = [];

/**
 * Registers an active overlay layer on the shared stack so Escape only closes the topmost overlay.
 */
export function registerOverlayLayer(id: string, kind: OverlayLayerKind): () => void {
  const existingIdx = overlayStack.findIndex((entry) => entry.id === id);
  if (existingIdx !== -1) {
    overlayStack.splice(existingIdx, 1);
  }
  overlayStack.push({ id, kind });

  let active = true;
  return () => {
    if (!active) return;
    active = false;
    const idx = overlayStack.findIndex((entry) => entry.id === id);
    if (idx !== -1) {
      overlayStack.splice(idx, 1);
    }
  };
}

export function isTopOverlayLayer(id: string): boolean {
  if (overlayStack.length === 0) return false;
  return overlayStack[overlayStack.length - 1].id === id;
}

export function hasActivePopupOverlay(): boolean {
  return overlayStack.some((entry) => entry.kind === "popup");
}

let lastOverlayEscapeTime = -Infinity;

export function markOverlayEscapeHandled(): void {
  lastOverlayEscapeTime = typeof performance !== "undefined" ? performance.now() : Date.now();
}

export function wasOverlayEscapeRecentlyHandled(windowMs = 60): boolean {
  const now = typeof performance !== "undefined" ? performance.now() : Date.now();
  return now - lastOverlayEscapeTime <= windowMs;
}

const cspNonceStack: string[] = [];

export function getRuntimeCspNonce(): string | undefined {
  return cspNonceStack.length > 0 ? cspNonceStack[cspNonceStack.length - 1] : undefined;
}

export function registerRuntimeCspNonce(nonce: string): () => void {
  cspNonceStack.push(nonce);
  let active = true;
  return () => {
    if (!active) return;
    active = false;
    const idx = cspNonceStack.lastIndexOf(nonce);
    if (idx !== -1) cspNonceStack.splice(idx, 1);
  };
}

export function applyStyleNonce(styleEl: HTMLStyleElement, nonce?: string): void {
  const resolved = nonce || getRuntimeCspNonce();
  if (!resolved) return;
  styleEl.nonce = resolved;
  styleEl.setAttribute("nonce", resolved);
}

let unifiedScrollLockCount = 0;
let unifiedInlineOverflowCount = 0;
let unifiedScrollLockStyleEl: HTMLStyleElement | null = null;
let unifiedPrevBodyOverflow = "";
const unifiedScrollLockAttrs = new Map<string, number>();

export interface UnifiedScrollLockOptions {
  inlineOverflow?: boolean;
  nonce?: string;
}

/**
 * Shared ref-counted body scroll lock with scrollbar-width `padding-inline-end` compensation.
 * Inline `document.body.style.overflow` is mutated only when `inlineOverflow: true` is passed
 * so style-tag-only callers (such as Drawer) never clobber inline body styles.
 */
export function acquireUnifiedScrollLock(
  attr = "data-s-scroll-lock",
  options?: UnifiedScrollLockOptions
): () => void {
  if (!isBrowser) return () => {};
  const lockAttr = attr || "data-s-scroll-lock";
  const useInlineOverflow = Boolean(options?.inlineOverflow);
  unifiedScrollLockCount += 1;
  unifiedScrollLockAttrs.set(lockAttr, (unifiedScrollLockAttrs.get(lockAttr) ?? 0) + 1);

  if (unifiedScrollLockCount === 1) {
    const sbw = Math.max(0, window.innerWidth - document.documentElement.clientWidth);
    const style = document.createElement("style");
    style.setAttribute(lockAttr, "true");
    applyStyleNonce(style, options?.nonce);
    style.textContent =
      sbw > 0
        ? `html body { overflow: hidden; padding-inline-end: ${sbw}px; }`
        : `html body { overflow: hidden; }`;
    document.head.appendChild(style);
    unifiedScrollLockStyleEl = style;
  } else if (unifiedScrollLockStyleEl) {
    unifiedScrollLockStyleEl.setAttribute(lockAttr, "true");
    if (options?.nonce) {
      applyStyleNonce(unifiedScrollLockStyleEl, options.nonce);
    }
  }

  if (useInlineOverflow) {
    if (unifiedInlineOverflowCount === 0) {
      unifiedPrevBodyOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";
    }
    unifiedInlineOverflowCount += 1;
  }

  let released = false;
  return () => {
    if (released) return;
    released = true;

    const attrCount = (unifiedScrollLockAttrs.get(lockAttr) ?? 1) - 1;
    if (attrCount <= 0) {
      unifiedScrollLockAttrs.delete(lockAttr);
      unifiedScrollLockStyleEl?.removeAttribute(lockAttr);
    } else {
      unifiedScrollLockAttrs.set(lockAttr, attrCount);
    }

    if (useInlineOverflow) {
      if (unifiedInlineOverflowCount <= 1) {
        unifiedInlineOverflowCount = 0;
        document.body.style.overflow = unifiedPrevBodyOverflow;
      } else {
        unifiedInlineOverflowCount -= 1;
      }
    }

    if (unifiedScrollLockCount <= 0) {
      unifiedScrollLockCount = 0;
      return;
    }
    unifiedScrollLockCount -= 1;
    if (unifiedScrollLockCount === 0) {
      unifiedScrollLockStyleEl?.remove();
      unifiedScrollLockStyleEl = null;
    }
  };
}

/**
 * Backward-compatible alias delegating to the shared unified scroll lock.
 */
export function acquireBodyStyleScrollLock(
  attr = "data-s-drawer-scroll-lock",
  options?: UnifiedScrollLockOptions
): () => void {
  return acquireUnifiedScrollLock(attr, options);
}
