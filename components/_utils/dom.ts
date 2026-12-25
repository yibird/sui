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

export function prefersReducedMotion(): boolean {
  if (!isBrowser || !window.matchMedia) return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export async function closeTopLayer(element: HTMLDialogElement): Promise<void> {
  if (!element.open) return;
  element.setAttribute("data-closing", "");
  const animations =
    typeof element.getAnimations === "function" ? element.getAnimations({ subtree: true }) : [];
  if (animations.length > 0 && !prefersReducedMotion() && !element.closest('[data-motion="off"]')) {
    await Promise.race([
      Promise.allSettled(animations.map((a) => a.finished)),
      new Promise((r) => setTimeout(r, 360)),
    ]);
  }
  if (!element.hasAttribute("data-closing")) return;
  element.removeAttribute("data-closing");
  if (element.open) {
    element.close();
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
  element.setAttribute("data-closing", "");
  const animations =
    typeof element.getAnimations === "function" ? element.getAnimations({ subtree: true }) : [];
  if (animations.length > 0 && !prefersReducedMotion() && !element.closest('[data-motion="off"]')) {
    await Promise.race([
      Promise.allSettled(animations.map((a) => a.finished)),
      new Promise((r) => setTimeout(r, 240)),
    ]);
  }
  if (!element.hasAttribute("data-closing")) return;
  element.removeAttribute("data-closing");
  try {
    if (typeof element.hidePopover === "function" && element.matches(":popover-open")) {
      element.hidePopover();
    }
  } catch {
    // ignore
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
