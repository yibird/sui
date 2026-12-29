import { isBrowser, prefersReducedMotion } from "./dom";
import { DEFAULT_PREFIX } from "./prefixStyle";

export interface WaveOptions {
  quick?: boolean;
}

/**
 * Triggers the Ant Design 6 / Antdv Next click wave halo around an interactive element.
 * Expands via `box-shadow: 0 -> 6px` over 0.4s ease-out-circ while opacity fades 0.2 -> 0 over 2s
 * (or 0.3s ease-in-out when `options.quick` is true).
 */
export function triggerWave(
  element: HTMLElement | null | undefined,
  color?: string,
  prefixCls?: string,
  options?: WaveOptions
): void {
  if (!isBrowser || !element || prefersReducedMotion()) return;
  if (element.closest('[data-motion="off"]')) return;

  const rect = element.getBoundingClientRect();
  if (rect.width === 0 || rect.height === 0) return;

  const computed = window.getComputedStyle(element);
  const rawColor = color || computed.borderTopColor || computed.backgroundColor || "";
  if (
    !rawColor ||
    rawColor === "rgba(0, 0, 0, 0)" ||
    rawColor === "transparent" ||
    rawColor === "rgb(255, 255, 255)"
  ) {
    return;
  }

  const p = prefixCls || DEFAULT_PREFIX;
  const quick = Boolean(options?.quick);
  const node = document.createElement("div");
  node.className = quick
    ? `${p}-wave ${p}-wave-motion-appear ${p}-wave-quick`
    : `${p}-wave ${p}-wave-motion-appear`;
  node.style.borderRadius = computed.borderRadius;
  node.style.setProperty("--s-wave-color", rawColor);
  node.setAttribute("aria-hidden", "true");

  // Prefer attaching inside positioned non-replaced element so scroll keeps wave anchored
  const tag = element.tagName.toLowerCase();
  const canAttachInside =
    tag !== "input" &&
    tag !== "img" &&
    tag !== "textarea" &&
    computed.overflow !== "hidden" &&
    computed.overflowX !== "hidden" &&
    computed.overflowY !== "hidden" &&
    computed.position !== "static";

  if (canAttachInside) {
    const borderLeft = Number.parseFloat(computed.borderLeftWidth) || 0;
    const borderTop = Number.parseFloat(computed.borderTopWidth) || 0;
    node.style.left = `${-borderLeft}px`;
    node.style.top = `${-borderTop}px`;
    node.style.width = `${rect.width}px`;
    node.style.height = `${rect.height}px`;
    element.appendChild(node);
  } else {
    node.classList.add(`${p}-wave-fixed`);
    node.style.left = `${rect.left}px`;
    node.style.top = `${rect.top}px`;
    node.style.width = `${rect.width}px`;
    node.style.height = `${rect.height}px`;
    document.body.appendChild(node);
  }

  let removed = false;
  let rafId: number | undefined;
  let fallbackTimer: number | undefined;
  const cleanup = () => {
    if (removed) return;
    removed = true;
    if (rafId !== undefined) {
      window.cancelAnimationFrame(rafId);
      rafId = undefined;
    }
    if (fallbackTimer !== undefined) {
      window.clearTimeout(fallbackTimer);
      fallbackTimer = undefined;
    }
    node.remove();
  };

  node.addEventListener("transitionend", (e) => {
    if (e.propertyName === "opacity") cleanup();
  });

  // Trigger transition from initial opacity: 0.2 / box-shadow: 0 -> opacity: 0 / box-shadow: 6px
  void node.offsetWidth;
  rafId = window.requestAnimationFrame(() => {
    rafId = undefined;
    if (!removed) {
      node.classList.add(`${p}-wave-motion-appear-active`);
    }
  });
  fallbackTimer = window.setTimeout(cleanup, quick ? 380 : 2100);
}
