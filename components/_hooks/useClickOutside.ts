import { createEffect, type Accessor } from "solid-js";
import { isBrowser } from "_utils/dom";

export function useClickOutside(
  active: Accessor<boolean>,
  getElements: () => Array<HTMLElement | null | undefined>,
  onOutside: (event: MouseEvent | PointerEvent) => void
): void {
  createEffect(active, (isOpen) => {
    if (!isBrowser || !isOpen) return;
    const handler = (e: MouseEvent | PointerEvent) => {
      const target = e.target as Node | null;
      if (!target) return;
      const els = getElements();
      for (const el of els) {
        if (el && (el === target || el.contains(target))) return;
      }
      onOutside(e);
    };
    document.addEventListener("pointerdown", handler, true);
    return () => {
      document.removeEventListener("pointerdown", handler, true);
    };
  });
}
