import fs from "node:fs";
import path from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { render } from "@solidjs/web";
import { createSignal, flush } from "solid-js";
import { Drawer, Image, Modal, Tour } from "@sui";

const cleanups: Array<() => void> = [];

function mount(fn: () => unknown) {
  const container = document.createElement("div");
  document.body.appendChild(container);
  const dispose = render(fn as never, container);
  flush();
  const cleanup = () => {
    dispose();
    container.remove();
  };
  cleanups.push(cleanup);
  return { container, dispose: cleanup };
}

function readLess(relPath: string): string {
  return fs.readFileSync(path.resolve(process.cwd(), "src", relPath), "utf8");
}

function advanceFrames(count = 4, stepMs = 16) {
  let now = performance.now();
  const callbacks: FrameRequestCallback[] = [];
  const rafSpy = vi.spyOn(window, "requestAnimationFrame").mockImplementation((cb) => {
    callbacks.push(cb);
    return callbacks.length;
  });
  const cafSpy = vi.spyOn(window, "cancelAnimationFrame").mockImplementation(() => {});
  try {
    for (let i = 0; i < count; i++) {
      now += stepMs;
      const batch = callbacks.splice(0, callbacks.length);
      for (const cb of batch) cb(now);
      flush();
    }
  } finally {
    rafSpy.mockRestore();
    cafSpy.mockRestore();
  }
}

afterEach(() => {
  while (cleanups.length > 0) {
    cleanups.pop()?.();
  }
  Modal.destroyAll();
  vi.restoreAllMocks();
});

describe("Wave 1-3 Overlay Parity (Drawer, Modal, Tour, Image)", () => {
  describe("Drawer", () => {
    it("uses Portal div architecture with full viewport inset: 0 and inline override", () => {
      const less = readLess("drawer/style/index.less");
      expect(less).toMatch(/\.@\{prefix\}-drawer\s*\{[^}]*position:\s*fixed;[^}]*inset:\s*0;/s);
      expect(less).toMatch(/&-inline\s*\{[^}]*position:\s*absolute;[^}]*overflow:\s*hidden;/s);
      expect(less).not.toContain("-dialog");
    });

    it("uses smooth 0.3s ease slide + opacity transitions matching Antdv Next with no overshoot", () => {
      const less = readLess("drawer/style/index.less");
      expect(less).toContain("var(--s-motion-duration-slow, 0.3s) ease");
      expect(less).toContain("opacity: 0.7;");
      expect(less).toContain("translateX(100%)");
      expect(less).toContain("translateY(100%)");
      expect(less).not.toContain("cubic-bezier(0.12, 0.4, 0.29, 1.46)");
      expect(less).not.toContain("ease-out-back");
    });

    it("defaults mask blur off and enables it only with mask={{ blur: true }}", () => {
      const appDefault = mount(() => (
        <Drawer open title="Default Drawer">
          Body
        </Drawer>
      ));
      const defaultDrawers = document.body.querySelectorAll<HTMLElement>(".s-drawer");
      const defaultEl = defaultDrawers[defaultDrawers.length - 1];
      expect(defaultEl.classList.contains("s-drawer-mask-blur")).toBe(false);
      expect(defaultEl.querySelector(".s-drawer-mask-blur")).toBeNull();
      appDefault.dispose();

      const appBlur = mount(() => (
        <Drawer open title="Blur Drawer" mask={{ blur: true }}>
          Body
        </Drawer>
      ));
      const blurEl = document.body.querySelector<HTMLElement>(".s-drawer")!;
      expect(blurEl.classList.contains("s-drawer-mask-blur")).toBe(true);
      expect(blurEl.querySelector(".s-drawer-mask.s-drawer-mask-blur")).not.toBeNull();
      appBlur.dispose();

      const appOff = mount(() => (
        <Drawer open title="No Blur Drawer" mask={{ blur: false }}>
          Body
        </Drawer>
      ));
      const offEl = document.body.querySelector<HTMLElement>(".s-drawer")!;
      expect(offEl.classList.contains("s-drawer-mask-blur")).toBe(false);
      expect(offEl.querySelector(".s-drawer-mask-blur")).toBeNull();
      appOff.dispose();
    });

    it("renders loading skeleton with 5 paragraph lines and no title bar", () => {
      mount(() => (
        <Drawer open loading title="Loading Drawer">
          Hidden content
        </Drawer>
      ));
      const body = document.body.querySelector(".s-drawer-body")!;
      expect(body.querySelector(".s-skeleton")).not.toBeNull();
      expect(body.querySelector(".s-skeleton-title")).toBeNull();
      expect(body.querySelectorAll(".s-skeleton-paragraph li").length).toBe(5);
      expect(body.textContent).not.toContain("Hidden content");
    });

    it("supports repeated open/close transitions, nested push transforms, and ref-counted scroll lock", () => {
      const [open1, setOpen1] = createSignal(false);
      const [open2, setOpen2] = createSignal(false);
      mount(() => (
        <Drawer open={open1()} placement="right" title="Parent" onClose={() => setOpen1(false)}>
          Parent body
          <Drawer open={open2()} placement="right" title="Child" onClose={() => setOpen2(false)}>
            Child body
          </Drawer>
        </Drawer>
      ));

      for (let i = 0; i < 3; i++) {
        setOpen1(true);
        flush();
        const root = document.body.querySelector<HTMLElement>(".s-drawer")!;
        expect(root.hasAttribute("data-entering")).toBe(true);
        expect(
          document.head.querySelector('style[data-s-drawer-scroll-lock="true"]')
        ).not.toBeNull();
        expect(document.body.style.overflow).toBe("");
        setOpen2(true);
        flush();
        const wrapper = root.querySelector<HTMLElement>(".s-drawer-content-wrapper")!;
        expect(wrapper.style.transform).toBe("translateX(-180px)");
        setOpen2(false);
        flush();
        expect(wrapper.style.transform).toBe("");
        setOpen1(false);
        flush();
      }
    });
  });

  describe("Modal", () => {
    it("defaults mask blur off and enables it only with mask={{ blur: true }}", () => {
      const appDefault = mount(() => (
        <Modal open getContainer={false} title="Default Modal">
          Body
        </Modal>
      ));
      const defaultMask = appDefault.container.querySelector(".s-modal-mask")!;
      expect(defaultMask.classList.contains("s-modal-mask-blur")).toBe(false);

      const appBlur = mount(() => (
        <Modal open getContainer={false} title="Blurred Modal" mask={{ blur: true }}>
          Body
        </Modal>
      ));
      const blurMask = appBlur.container.querySelector(".s-modal-mask")!;
      expect(blurMask.classList.contains("s-modal-mask-blur")).toBe(true);

      const appFalse = mount(() => (
        <Modal open getContainer={false} title="Plain Modal" mask={{ blur: false }}>
          Body
        </Modal>
      ));
      const falseMask = appFalse.container.querySelector(".s-modal-mask")!;
      expect(falseMask.classList.contains("s-modal-mask-blur")).toBe(false);
    });

    it("renders loading skeleton with 4 paragraph lines and no title bar", () => {
      const app = mount(() => (
        <Modal open getContainer={false} loading title="Loading Modal">
          Hidden content
        </Modal>
      ));
      const body = app.container.querySelector(".s-modal-body")!;
      expect(body.querySelector(".s-skeleton")).not.toBeNull();
      expect(body.querySelector(".s-skeleton-title")).toBeNull();
      expect(body.querySelectorAll(".s-skeleton-paragraph li").length).toBe(4);
      expect(body.textContent).not.toContain("Hidden content");
    });

    it("uses full viewport sizing on modal dialog and portal wrapper", () => {
      const less = readLess("modal/style/index.less");
      expect(less).toMatch(
        /\.@\{prefix\}-modal-dialog\s*\{[^}]*width:\s*100vw;[^}]*height:\s*100vh;[^}]*height:\s*100dvh;[^}]*max-width:\s*100vw;[^}]*max-height:\s*100dvh;/s
      );
      expect(less).toMatch(
        /\.@\{prefix\}-modal-portal,\s*\.@\{prefix\}-modal-inline\s*\{[^}]*width:\s*100vw;[^}]*height:\s*100vh;[^}]*height:\s*100dvh;/s
      );
    });
  });

  describe("Tour", () => {
    it("spans full viewport width (100vw) on wrapper and SVG mask, adapts panel width, and uses 16x16 arrow", () => {
      const less = readLess("tour/style/index.less");
      expect(less).toMatch(
        /\.@\{prefix\}-tour\s*\{[^}]*width:\s*100vw;[^}]*height:\s*100vh;[^}]*height:\s*100dvh;[^}]*max-width:\s*100vw;[^}]*max-height:\s*100dvh;/s
      );
      expect(less).toMatch(
        /\.@\{prefix\}-tour-mask\s*\{[^}]*width:\s*100vw;[^}]*height:\s*100vh;[^}]*height:\s*100dvh;[^}]*display:\s*block;/s
      );
      expect(less).toMatch(
        /\.@\{prefix\}-tour-panel\s*\{[^}]*width:\s*fit-content;[^}]*min-width:\s*240px;[^}]*max-width:\s*min\(520px,\s*calc\(100vw - 24px\)\);/s
      );
      expect(less).toMatch(/\.@\{prefix\}-tour-arrow\s*\{[^}]*width:\s*16px;[^}]*height:\s*16px;/s);
      expect(less).toMatch(
        /\.@\{prefix\}-tour-arrow\s*\{[\s\S]*box-shadow:\s*-2px -2px 5px rgba\(0, 0, 0, 0\.06\);/
      );
      expect(less).toMatch(
        /\.@\{prefix\}-tour-panel-primary\s+\.@\{prefix\}-tour-arrow::before\s*\{[^}]*background:\s*var\(--s-primary\);/s
      );
    });

    it("uses rx=2 / ry=2 default cutout corner radius", () => {
      const target = document.createElement("button");
      target.className = "tour-cutout-target";
      document.body.appendChild(target);
      vi.spyOn(target, "getBoundingClientRect").mockReturnValue(new DOMRect(100, 100, 120, 40));

      const app = mount(() => (
        <Tour open steps={[{ title: "Step", description: "Short tip", target: () => target }]} />
      ));
      advanceFrames(4);

      const cutout = document.body.querySelector<SVGRectElement>(".s-tour-mask-cutout")!;
      expect(cutout.getAttribute("rx")).toBe("2");
      expect(cutout.getAttribute("ry")).toBe("2");

      app.dispose();
      target.remove();
    });
  });

  describe("Image Preview", () => {
    it("uses full viewport sizing with smooth monotonic zoom easing and opt-in mask blur", () => {
      const less = readLess("image/style/index.less");
      expect(less).toMatch(
        /\.@\{prefix\}-image-preview-dialog\s*\{[^}]*width:\s*100vw;[^}]*height:\s*100vh;[^}]*height:\s*100dvh;[^}]*max-width:\s*100vw;[^}]*max-height:\s*100dvh;/s
      );
      expect(less).toContain("cubic-bezier(0.23, 1, 0.32, 1)");

      const onOpenChange = vi.fn();
      const app = mount(() => (
        <Image
          src="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg'/>"
          preview={{ open: true, onOpenChange }}
        />
      ));
      const dialog = app.container.querySelector<HTMLDialogElement>(
        "dialog.s-image-preview-dialog"
      )!;
      expect(dialog.classList.contains("s-image-preview-mask-blur")).toBe(false);

      const closeBtn = dialog.querySelector<HTMLButtonElement>(".s-image-preview-close")!;
      closeBtn.click();
      flush();
      expect(onOpenChange).toHaveBeenCalledWith(false);
    });
  });
});
