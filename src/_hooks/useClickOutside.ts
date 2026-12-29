import { createEffect, type Accessor } from "solid-js";
import { isBrowser } from "_utils/dom";
import { observeDocumentEvent } from "_utils/eventHub";

export function useClickOutside(
  active: Accessor<boolean>,
  getElements: () => Array<HTMLElement | null | undefined>,
  onOutside: (event: MouseEvent | PointerEvent) => void
): void {
  const handler = (e: MouseEvent | PointerEvent) => {
    const target = e.target as Node | null;
    if (!target) return;
    const els = getElements();
    for (const el of els) {
      if (el && (el === target || el.contains(target))) return;
    }
    onOutside(e);
  };

  createEffect(active, (isOpen) => {
    if (!isBrowser || !isOpen) return;
    return observeDocumentEvent("pointerdown", handler, { capture: true });
  });
}
