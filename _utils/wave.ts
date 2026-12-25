import { isBrowser, prefersReducedMotion } from "./dom";

/**
 * Triggers the signature Ant Design 5 click wave ripple around an interactive element.
 * Uses a transient fixed overlay so it never distorts element overflow or layout.
 */
export function triggerWave(element: HTMLElement | null | undefined, color?: string): void {
  if (!isBrowser || !element || prefersReducedMotion()) return;
  const rect = element.getBoundingClientRect();
  if (rect.width === 0 || rect.height === 0) return;

  const computed = window.getComputedStyle(element);
  const waveColor = color || computed.borderTopColor || computed.backgroundColor || "var(--sui-primary)";
  if (waveColor === "rgba(0, 0, 0, 0)" || waveColor === "transparent") return;

  const node = document.createElement("div");
  node.className = "sui-wave-node";
  node.style.top = `${rect.top}px`;
  node.style.left = `${rect.left}px`;
  node.style.width = `${rect.width}px`;
  node.style.height = `${rect.height}px`;
  node.style.borderRadius = computed.borderRadius;
  node.style.setProperty("--sui-wave-color", waveColor);
  node.setAttribute("aria-hidden", "true");

  document.body.appendChild(node);

  const cleanup = () => {
    node.remove();
  };
  node.addEventListener("animationend", cleanup, { once: true });
  window.setTimeout(cleanup, 480);
}
