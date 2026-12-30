import {
  createEffect,
  createMemo,
  createSignal,
  createUniqueId,
  onSettled,
  Show,
  untrack,
} from "solid-js";
import { Portal, type JSX } from "@solidjs/web";
import {
  acquireUnifiedScrollLock,
  cancelTopLayerClose,
  clamp,
  closeTopLayer,
  cx,
  hasActivePopupOverlay,
  isArray,
  isBrowser,
  isHTMLElement,
  isNode,
  isObject,
  isTopOverlayLayer,
  mergeStyle,
  observeDocumentEvent,
  observeWindowEvent,
  registerOverlayLayer,
  wasOverlayEscapeRecentlyHandled,
} from "_utils/index";
import {
  ChevronLeft,
  ChevronRight,
  Close as CloseIcon,
  FlipHorizontal,
  FlipVertical,
  RotateLeft,
  RotateRight,
  ZoomIn,
  ZoomOut,
} from "_icon";
import { useConfig } from "_hooks/useConfig";
import { useLocale } from "_hooks/useLocale";
import { useRafFn } from "_hooks/useRafFn";
import { getPortalScopeAttrs, mergePortalScopeStyle } from "../config-provider/context";
import type {
  ImagePreviewActionsInfo,
  ImagePreviewConfig,
  ImageTransformAction,
  ImageTransformType,
} from "./types";

const FOCUSABLE_SELECTOR = [
  'a[href]:not([tabindex="-1"])',
  'button:not([disabled]):not([tabindex="-1"])',
  'input:not([disabled]):not([type="hidden"]):not([tabindex="-1"])',
  'select:not([disabled]):not([tabindex="-1"])',
  'textarea:not([disabled]):not([tabindex="-1"])',
  '[tabindex]:not([tabindex="-1"])',
].join(",");

function isElementVisible(el: HTMLElement, boundary: HTMLElement): boolean {
  if (el.closest("[inert], [hidden], [aria-hidden='true']")) return false;
  if (typeof getComputedStyle === "function") {
    const style = getComputedStyle(el);
    if (style.display === "none" || style.visibility === "hidden") return false;
    let cur: HTMLElement | null = el.parentElement;
    while (cur && cur !== boundary) {
      if (getComputedStyle(cur).display === "none") return false;
      cur = cur.parentElement;
    }
  } else if (el.style.display === "none" || el.style.visibility === "hidden") {
    return false;
  }
  return true;
}

function getFocusableElements(container: HTMLElement): HTMLElement[] {
  return Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter((el) =>
    isElementVisible(el, container)
  );
}

function isEditableTarget(target: EventTarget | null): boolean {
  if (!isHTMLElement(target)) return false;
  const tag = target.tagName;
  return (
    tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || Boolean(target.isContentEditable)
  );
}

function formatOriginAxis(delta: number): string {
  if (delta === 0) return "50%";
  return delta > 0 ? `calc(50% + ${delta}px)` : `calc(50% - ${Math.abs(delta)}px)`;
}

export interface LightboxProps {
  open: boolean;
  src: string;
  alt?: string;
  width?: number | string;
  height?: number | string;
  current: number;
  total: number;
  minScale: number;
  maxScale: number;
  scaleStep: number;
  movable: boolean;
  origin?: { x: number; y: number } | null;
  wheel?: ImagePreviewConfig["wheel"];
  mask?: ImagePreviewConfig["mask"];
  zIndex?: number;
  destroyOnHidden?: boolean;
  focusTrap?: boolean;
  getContainer?: ImagePreviewConfig["getContainer"];
  modalRender?: ImagePreviewConfig["modalRender"];
  closeIcon?: JSX.Element;
  actionsRender?: ImagePreviewConfig["actionsRender"];
  toolbarRender?: ImagePreviewConfig["toolbarRender"];
  imageRender?: ImagePreviewConfig["imageRender"];
  countRender?: ImagePreviewConfig["countRender"];
  onTransform?: ImagePreviewConfig["onTransform"];
  onClose: () => void;
  onPrev?: () => void;
  onNext?: () => void;
  onActive?: (offset: number) => void;
  popupRootClass?: string;
  popupRootStyle?: JSX.CSSProperties;
  popupMaskClass?: string;
  popupMaskStyle?: JSX.CSSProperties;
  popupBodyClass?: string;
  popupBodyStyle?: JSX.CSSProperties;
  popupFooterClass?: string;
  popupFooterStyle?: JSX.CSSProperties;
  popupActionsClass?: string;
  popupActionsStyle?: JSX.CSSProperties;
  popupCloseClass?: string;
  popupCloseStyle?: JSX.CSSProperties;
  prefixCls?: string;
}

export function isMaskConfigObject(
  val: unknown
): val is { enabled?: boolean; blur?: boolean; closable?: boolean } {
  return (
    isObject(val) &&
    !isArray(val) &&
    !isNode(val) &&
    ("enabled" in val || "blur" in val || "closable" in val)
  );
}

export function PreviewLightbox(props: LightboxProps) {
  const config = useConfig();
  const imgPrefix = () => config().getPrefixCls("image", props.prefixCls);
  const isRtl = () => config().direction === "rtl";
  const locale = useLocale("Image");
  const commonLocale = useLocale("Common");
  const overlayId = createUniqueId();

  const [mounted, setMounted] = createSignal(untrack(() => Boolean(props.open)));
  const [scale, setScale] = createSignal(1);
  const [rotate, setRotate] = createSignal(0);
  const [flipX, setFlipX] = createSignal(false);
  const [flipY, setFlipY] = createSignal(false);
  const [offset, setOffset] = createSignal({ x: 0, y: 0 });
  const scheduleOffset = useRafFn(setOffset, { leading: true });
  const [dragging, setDragging] = createSignal(false);
  const [dialogEl, setDialogEl] = createSignal<HTMLDialogElement | undefined>();

  let imgRef: HTMLImageElement | undefined;
  let dragStart = { x: 0, y: 0, ox: 0, oy: 0 };
  let isDragging = false;
  let lastOffset = { x: 0, y: 0 };
  let pointerDownOnBackdrop = false;
  let hasPointerDown = false;
  let releaseScrollLock: (() => void) | null = null;
  let lastFocused: HTMLElement | null = null;
  let wasOpen = false;
  let closeGen = 0;
  let disposed = false;

  const unlockScroll = () => {
    if (!releaseScrollLock) return;
    const release = releaseScrollLock;
    releaseScrollLock = null;
    release();
  };

  const restoreFocus = () => {
    const prev = lastFocused;
    lastFocused = null;
    if (prev && prev.isConnected) {
      try {
        prev.focus({ preventScroll: true });
      } catch {
        // Ignore if element cannot be focused
      }
    }
  };

  const finishClose = () => {
    unlockScroll();
    restoreFocus();
    if (untrack(() => props.destroyOnHidden !== false)) {
      setMounted(false);
    }
  };

  onSettled(() => () => {
    disposed = true;
    closeGen++;
    scheduleOffset.cancel();
    unlockScroll();
    lastFocused = null;
    imgRef = undefined;
    const el = untrack(dialogEl);
    if (el && el.open) {
      try {
        if (typeof el.close === "function") el.close();
        else el.removeAttribute("open");
      } catch {
        // Ignore if dialog is already detached
      }
    }
  });

  const getImageBaseSize = () => {
    const el = imgRef;
    if (!el) return { width: 0, height: 0 };
    return {
      width: el.offsetWidth || el.naturalWidth || 0,
      height: el.offsetHeight || el.naturalHeight || 0,
    };
  };

  const clampOffsetToBounds = (x: number, y: number, s: number, rot: number) => {
    if (!isBrowser) return { x: 0, y: 0 };
    const { width: baseW, height: baseH } = getImageBaseSize();
    const isRotated90 = Math.abs(rot) % 180 === 90;
    const scaledW = (isRotated90 ? baseH : baseW) * s;
    const scaledH = (isRotated90 ? baseW : baseH) * s;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const maxX = scaledW > vw ? (scaledW - vw) / 2 : 0;
    const maxY = scaledH > vh ? (scaledH - vh) / 2 : 0;
    return {
      x: scaledW <= vw ? 0 : clamp(x, -maxX, maxX),
      y: scaledH <= vh ? 0 : clamp(y, -maxY, maxY),
    };
  };

  const currentTransform = (): ImageTransformType => ({
    x: offset().x,
    y: offset().y,
    scale: scale(),
    rotate: rotate(),
    flipX: flipX(),
    flipY: flipY(),
  });

  const reactiveTransform: ImageTransformType = {
    get x() {
      return offset().x;
    },
    get y() {
      return offset().y;
    },
    get scale() {
      return scale();
    },
    get rotate() {
      return rotate();
    },
    get flipX() {
      return flipX();
    },
    get flipY() {
      return flipY();
    },
  };

  const reactiveImage = {
    get url() {
      return props.src;
    },
    get alt() {
      return props.alt;
    },
    get width() {
      return props.width;
    },
    get height() {
      return props.height;
    },
  };

  const emitTransform = (action: ImageTransformAction, next?: Partial<ImageTransformType>) => {
    props.onTransform?.({
      transform: { ...untrack(currentTransform), ...next },
      action,
    });
  };

  const resetTransform = (silent = false) => {
    scheduleOffset.cancel();
    lastOffset = { x: 0, y: 0 };
    setScale(1);
    setRotate(0);
    setFlipX(false);
    setFlipY(false);
    setOffset(lastOffset);
    if (!silent) {
      emitTransform("reset", { x: 0, y: 0, scale: 1, rotate: 0, flipX: false, flipY: false });
    }
  };

  const zoomAt = (
    nextScale: number,
    clientX: number,
    clientY: number,
    action: ImageTransformAction
  ) => {
    const prevScale = untrack(scale);
    if (nextScale === prevScale) return;
    const prevOffset = untrack(offset);
    const vw = isBrowser ? window.innerWidth : 1024;
    const vh = isBrowser ? window.innerHeight : 768;
    const dx = clientX - vw / 2;
    const dy = clientY - vh / 2;
    const ratio = nextScale / prevScale;
    const nextX = dx - (dx - prevOffset.x) * ratio;
    const nextY = dy - (dy - prevOffset.y) * ratio;
    const clamped = clampOffsetToBounds(nextX, nextY, nextScale, untrack(rotate));
    lastOffset = clamped;
    setScale(nextScale);
    setOffset(clamped);
    emitTransform(action, { scale: nextScale, x: clamped.x, y: clamped.y });
  };

  const abortDrag = () => {
    if (!isDragging && !untrack(dragging)) return;
    isDragging = false;
    scheduleOffset.cancel();
    setDragging(false);
    const cur = lastOffset;
    const snapped = clampOffsetToBounds(cur.x, cur.y, untrack(scale), untrack(rotate));
    lastOffset = snapped;
    setOffset(snapped);
  };

  createEffect(
    () => ({ open: props.open, el: dialogEl() }),
    ({ open, el }) => {
      if (!isBrowser) return;
      if (open) {
        closeGen++;
        if (!releaseScrollLock) {
          releaseScrollLock = acquireUnifiedScrollLock("data-s-image-preview-scroll-lock", {
            inlineOverflow: true,
          });
        }
        if (
          !lastFocused &&
          isHTMLElement(document.activeElement) &&
          document.activeElement !== document.body &&
          (!el || !el.contains(document.activeElement))
        ) {
          lastFocused = document.activeElement;
        }
        setMounted(true);
        if (!wasOpen) {
          wasOpen = true;
          resetTransform(true);
        }
        if (el) {
          cancelTopLayerClose(el);
          el.removeAttribute("data-closing");
          if (!el.open) {
            el.setAttribute("data-entering", "");
            if (typeof el.showModal === "function") el.showModal();
            else el.setAttribute("open", "");
            void el.offsetWidth;
            let raf2 = 0;
            const raf1 = requestAnimationFrame(() => {
              raf2 = requestAnimationFrame(() => {
                if (!disposed && untrack(() => props.open) && el === untrack(dialogEl)) {
                  el.removeAttribute("data-entering");
                }
              });
            });
            return () => {
              cancelAnimationFrame(raf1);
              cancelAnimationFrame(raf2);
            };
          } else {
            el.removeAttribute("data-entering");
          }
        }
      } else {
        wasOpen = false;
        if (el && el.open) {
          el.removeAttribute("data-entering");
          if (typeof el.close === "function") {
            const gen = ++closeGen;
            void closeTopLayer(el).then(() => {
              if (disposed || gen !== closeGen || untrack(() => props.open)) return;
              finishClose();
            });
          } else {
            el.removeAttribute("open");
            finishClose();
          }
        } else {
          finishClose();
        }
      }
    }
  );

  createEffect(
    () => props.destroyOnHidden !== false,
    (destroy) => {
      if (destroy && !untrack(() => props.open)) {
        const el = untrack(dialogEl);
        if (!el || !el.open) {
          setMounted(false);
        }
      }
    },
    { defer: true }
  );

  createEffect(
    () => props.open,
    (open) => {
      if (!isBrowser || !open) return;
      return registerOverlayLayer(overlayId, "modal");
    }
  );

  createEffect(
    () => ({ src: props.src, current: props.current }),
    (cur, prev) => {
      if (
        prev !== undefined &&
        (cur.src !== prev.src || cur.current !== prev.current) &&
        untrack(() => props.open)
      ) {
        resetTransform(true);
      }
    }
  );

  const onZoomIn = (action: ImageTransformAction = "zoomIn") => {
    const prevScale = untrack(scale);
    const nextScale = Math.min(props.maxScale, +(prevScale * (1 + props.scaleStep)).toFixed(2));
    if (nextScale === prevScale) return;
    const cur = untrack(offset);
    const nextOffset = clampOffsetToBounds(cur.x, cur.y, nextScale, untrack(rotate));
    lastOffset = nextOffset;
    setScale(nextScale);
    setOffset(nextOffset);
    emitTransform(action, { scale: nextScale, x: nextOffset.x, y: nextOffset.y });
  };

  const onZoomOut = (action: ImageTransformAction = "zoomOut") => {
    const prevScale = untrack(scale);
    const nextScale = Math.max(props.minScale, +(prevScale / (1 + props.scaleStep)).toFixed(2));
    if (nextScale === prevScale) return;
    const cur = untrack(offset);
    const nextOffset = clampOffsetToBounds(cur.x, cur.y, nextScale, untrack(rotate));
    lastOffset = nextOffset;
    setScale(nextScale);
    setOffset(nextOffset);
    emitTransform(action, { scale: nextScale, x: nextOffset.x, y: nextOffset.y });
  };

  const onRotateLeft = () => {
    const nextRotate = untrack(rotate) - 90;
    const cur = untrack(offset);
    const nextOffset = clampOffsetToBounds(cur.x, cur.y, untrack(scale), nextRotate);
    lastOffset = nextOffset;
    setRotate(nextRotate);
    setOffset(nextOffset);
    emitTransform("rotateLeft", { rotate: nextRotate, x: nextOffset.x, y: nextOffset.y });
  };

  const onRotateRight = () => {
    const nextRotate = untrack(rotate) + 90;
    const cur = untrack(offset);
    const nextOffset = clampOffsetToBounds(cur.x, cur.y, untrack(scale), nextRotate);
    lastOffset = nextOffset;
    setRotate(nextRotate);
    setOffset(nextOffset);
    emitTransform("rotateRight", { rotate: nextRotate, x: nextOffset.x, y: nextOffset.y });
  };

  const onFlipX = () => {
    const nextFlipX = !untrack(flipX);
    setFlipX(nextFlipX);
    emitTransform("flipX", { flipX: nextFlipX });
  };

  const onFlipY = () => {
    const nextFlipY = !untrack(flipY);
    setFlipY(nextFlipY);
    emitTransform("flipY", { flipY: nextFlipY });
  };

  const isEffectiveRtl = () => {
    if (isRtl()) return true;
    const dlg = untrack(dialogEl);
    if (!dlg) return false;
    if (dlg.closest('[dir="rtl"]')) return true;
    return typeof getComputedStyle === "function" && getComputedStyle(dlg).direction === "rtl";
  };

  const onKey = (e: KeyboardEvent) => {
    if (!isTopOverlayLayer(overlayId)) return;

    if (e.key === "Tab" && props.focusTrap !== false) {
      const dlg = untrack(dialogEl);
      if (dlg) {
        const focusables = getFocusableElements(dlg);
        if (focusables.length === 0) {
          e.preventDefault();
          dlg.focus({ preventScroll: true });
          return;
        }
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        const active = document.activeElement as HTMLElement | null;
        if (e.shiftKey) {
          if (!active || active === dlg || active === first || !dlg.contains(active)) {
            e.preventDefault();
            last.focus();
          }
        } else if (!active || active === last || !dlg.contains(active)) {
          e.preventDefault();
          first.focus();
        }
      }
      return;
    }

    if (e.key === "Escape") {
      if (e.defaultPrevented || hasActivePopupOverlay() || wasOverlayEscapeRecentlyHandled()) {
        return;
      }
      e.preventDefault();
      e.stopPropagation();
      props.onClose();
      return;
    }

    if (isEditableTarget(e.target)) return;

    if (e.key === "ArrowLeft" && props.total > 1) {
      e.preventDefault();
      if (isEffectiveRtl()) props.onNext?.();
      else props.onPrev?.();
    } else if (e.key === "ArrowRight" && props.total > 1) {
      e.preventDefault();
      if (isEffectiveRtl()) props.onPrev?.();
      else props.onNext?.();
    } else if (e.key === "+" || e.key === "=") {
      e.preventDefault();
      onZoomIn();
    } else if (e.key === "-") {
      e.preventDefault();
      onZoomOut();
    } else if (e.key === "0") {
      e.preventDefault();
      resetTransform();
    }
  };

  const onWinBlur = () => {
    hasPointerDown = false;
    pointerDownOnBackdrop = false;
    abortDrag();
  };

  createEffect(
    () => props.open,
    (open) => {
      if (!isBrowser || !open) return;
      const unsubKey = observeDocumentEvent("keydown", onKey);
      const unsubBlur = observeWindowEvent("blur", onWinBlur);
      return () => {
        unsubKey();
        unsubBlur();
      };
    }
  );

  const transformCss = () => {
    const o = offset();
    const sx = flipX() ? -scale() : scale();
    const sy = flipY() ? -scale() : scale();
    return `translate3d(${o.x}px, ${o.y}px, 0) scale(${sx}, ${sy}) rotate(${rotate()}deg)`;
  };

  const zoomOriginStyle = (): JSX.CSSProperties | undefined => {
    const o = props.origin;
    if (!o || !isBrowser) return undefined;
    const dx = Math.round(o.x - window.innerWidth / 2);
    const dy = Math.round(o.y - window.innerHeight / 2);
    return {
      "transform-origin": `${formatOriginAxis(dx)} ${formatOriginAxis(dy)}`,
    };
  };

  const maskHidden = () =>
    props.mask === false || (isMaskConfigObject(props.mask) && props.mask.enabled === false);
  const maskBlur = () => isMaskConfigObject(props.mask) && Boolean(props.mask.blur);
  const maskClosable = () => !(isMaskConfigObject(props.mask) && props.mask.closable === false);
  const wheelDisabled = () =>
    props.wheel === false ||
    (typeof props.wheel === "object" && Boolean(props.wheel.wheelDisabled));

  const renderActions = () => props.actionsRender ?? props.toolbarRender;
  const resetLabel = () => locale().reset ?? "Reset";
  const prevLabel = () => locale().prev ?? "Previous";
  const nextLabel = () => locale().next ?? "Next";

  const isBackdropTarget = (target: EventTarget | null) => {
    if (!target) return false;
    if (target === untrack(dialogEl)) return true;
    if (isHTMLElement(target)) {
      const p = imgPrefix();
      return (
        target.classList.contains(`${p}-preview-stage`) ||
        target.classList.contains(`${p}-preview-mask`)
      );
    }
    return false;
  };

  const actionsIcons: NonNullable<ImagePreviewActionsInfo["icons"]> = {
    get flipYIcon() {
      return <FlipVertical size={18} />;
    },
    get flipXIcon() {
      return <FlipHorizontal size={18} />;
    },
    get rotateLeftIcon() {
      return <RotateLeft size={18} />;
    },
    get rotateRightIcon() {
      return <RotateRight size={18} />;
    },
    get zoomOutIcon() {
      return <ZoomOut size={18} />;
    },
    get zoomInIcon() {
      return <ZoomIn size={18} />;
    },
    get prevIcon() {
      return isRtl() ? <ChevronRight size={22} /> : <ChevronLeft size={22} />;
    },
    get nextIcon() {
      return isRtl() ? <ChevronLeft size={22} /> : <ChevronRight size={22} />;
    },
  };

  const imageRenderInfo = {
    get transform() {
      return reactiveTransform;
    },
    get image() {
      return reactiveImage;
    },
    get current() {
      return props.current;
    },
  };

  const actionsRenderInfo: ImagePreviewActionsInfo = {
    get transform() {
      return reactiveTransform;
    },
    get image() {
      return reactiveImage;
    },
    icons: actionsIcons,
    actions: {
      onZoomIn: () => onZoomIn(),
      onZoomOut: () => onZoomOut(),
      onRotateLeft,
      onRotateRight,
      onFlipX,
      onFlipY,
      onReset: () => resetTransform(),
      onClose: () => props.onClose(),
      onActive: (delta: number) => {
        if (props.onActive) {
          props.onActive(delta);
        } else if (delta < 0) {
          props.onPrev?.();
        } else if (delta > 0) {
          props.onNext?.();
        }
      },
    },
    get current() {
      return props.current;
    },
    get total() {
      return props.total;
    },
  };

  const buildDefaultToolbar = () => (
    <div
      class={props.popupActionsClass || `${imgPrefix()}-preview-toolbar`}
      style={props.popupActionsStyle}
    >
      <button
        type="button"
        class={`${imgPrefix()}-preview-action`}
        title={locale().flipY}
        aria-label={locale().flipY}
        onClick={() => onFlipY()}
      >
        <FlipVertical size={18} />
      </button>
      <button
        type="button"
        class={`${imgPrefix()}-preview-action`}
        title={locale().flipX}
        aria-label={locale().flipX}
        onClick={() => onFlipX()}
      >
        <FlipHorizontal size={18} />
      </button>
      <button
        type="button"
        class={`${imgPrefix()}-preview-action`}
        title={locale().rotateLeft}
        aria-label={locale().rotateLeft}
        onClick={() => onRotateLeft()}
      >
        <RotateLeft size={18} />
      </button>
      <button
        type="button"
        class={`${imgPrefix()}-preview-action`}
        title={locale().rotateRight}
        aria-label={locale().rotateRight}
        onClick={() => onRotateRight()}
      >
        <RotateRight size={18} />
      </button>
      <button
        type="button"
        class={`${imgPrefix()}-preview-action`}
        title={locale().zoomOut}
        aria-label={locale().zoomOut}
        disabled={scale() <= props.minScale}
        onClick={() => onZoomOut()}
      >
        <ZoomOut size={18} />
      </button>
      <button
        type="button"
        class={`${imgPrefix()}-preview-action ${imgPrefix()}-preview-action-scale`}
        title={`${resetLabel()} (0)`}
        aria-label={`${resetLabel()} (${Math.round(scale() * 100)}%)`}
        onClick={() => resetTransform()}
      >
        {Math.round(scale() * 100)}%
      </button>
      <button
        type="button"
        class={`${imgPrefix()}-preview-action`}
        title={locale().zoomIn}
        aria-label={locale().zoomIn}
        disabled={scale() >= props.maxScale}
        onClick={() => onZoomIn()}
      >
        <ZoomIn size={18} />
      </button>
    </div>
  );

  const buildPreviewImg = () => (
    <img
      ref={(el) => {
        imgRef = el;
      }}
      src={props.src}
      alt={props.alt ?? ""}
      draggable={false}
      class={{
        [`${imgPrefix()}-preview-img`]: true,
        [`${imgPrefix()}-preview-img-movable`]: props.movable,
        dragging: dragging(),
      }}
      style={{ transform: transformCss() }}
      onDblClick={(e) => {
        e.stopPropagation();
        const curScale = untrack(scale);
        if (curScale !== 1) {
          lastOffset = { x: 0, y: 0 };
          setScale(1);
          setOffset(lastOffset);
          emitTransform("doubleClick", { scale: 1, x: 0, y: 0 });
        } else {
          const targetScale = Math.min(props.maxScale, +(1 + props.scaleStep).toFixed(2));
          zoomAt(targetScale, e.clientX, e.clientY, "doubleClick");
        }
      }}
      onPointerDown={(e) => {
        hasPointerDown = true;
        pointerDownOnBackdrop = false;
        if (!props.movable || e.button !== 0) return;
        e.stopPropagation();
        try {
          e.currentTarget.setPointerCapture?.(e.pointerId);
        } catch {
          // Ignore if pointer cannot be captured
        }
        isDragging = true;
        setDragging(true);
        const curOffset = untrack(offset);
        lastOffset = curOffset;
        dragStart = { x: e.clientX, y: e.clientY, ox: curOffset.x, oy: curOffset.y };
      }}
      onPointerMove={(e) => {
        if (!isDragging) return;
        const s = untrack(scale);
        const rot = untrack(rotate);
        const { width: baseW, height: baseH } = getImageBaseSize();
        const isRotated90 = Math.abs(rot) % 180 === 90;
        const scaledW = (isRotated90 ? baseH : baseW) * s;
        const scaledH = (isRotated90 ? baseW : baseH) * s;
        const vw = isBrowser ? window.innerWidth : 1024;
        const vh = isBrowser ? window.innerHeight : 768;
        const looseMaxX = Math.max(vw, scaledW);
        const looseMaxY = Math.max(vh, scaledH);
        const nextOffset = {
          x: clamp(dragStart.ox + (e.clientX - dragStart.x), -looseMaxX, looseMaxX),
          y: clamp(dragStart.oy + (e.clientY - dragStart.y), -looseMaxY, looseMaxY),
        };
        lastOffset = nextOffset;
        scheduleOffset(nextOffset);
      }}
      onPointerUp={() => {
        if (!isDragging) return;
        isDragging = false;
        scheduleOffset.flush();
        setDragging(false);
        const cur = lastOffset;
        const snapped = clampOffsetToBounds(cur.x, cur.y, untrack(scale), untrack(rotate));
        lastOffset = snapped;
        setOffset(snapped);
        emitTransform("move", { x: snapped.x, y: snapped.y });
      }}
      onPointerCancel={() => {
        hasPointerDown = false;
        pointerDownOnBackdrop = false;
        abortDrag();
      }}
    />
  );

  const shouldRender = () => mounted() || props.open;

  const LightboxMount = () => {
    onSettled(() => () => {
      setDialogEl(undefined);
      imgRef = undefined;
    });

    const renderedImage = createMemo(() => {
      const fn = props.imageRender;
      return untrack(() => {
        const orig = buildPreviewImg();
        return fn ? fn(orig, imageRenderInfo) : orig;
      });
    });

    const renderedActions = createMemo(() => {
      const fn = renderActions();
      return untrack(() => {
        const orig = buildDefaultToolbar();
        return fn ? fn(orig, actionsRenderInfo) : orig;
      });
    });

    const buildDialogInner = () => (
      <>
        <button
          type="button"
          class={cx(`${imgPrefix()}-preview-close`, props.popupCloseClass)}
          style={props.popupCloseStyle}
          aria-label={commonLocale().close}
          onClick={() => {
            hasPointerDown = false;
            pointerDownOnBackdrop = false;
            props.onClose();
          }}
        >
          {props.closeIcon ?? <CloseIcon size={18} />}
        </button>

        <Show when={props.total > 1}>
          <button
            type="button"
            class={`${imgPrefix()}-preview-nav ${imgPrefix()}-preview-nav-prev`}
            aria-label={prevLabel()}
            disabled={props.current <= 0}
            onClick={(e) => {
              e.stopPropagation();
              hasPointerDown = false;
              pointerDownOnBackdrop = false;
              props.onPrev?.();
            }}
          >
            {isRtl() ? <ChevronRight size={22} /> : <ChevronLeft size={22} />}
          </button>
          <button
            type="button"
            class={`${imgPrefix()}-preview-nav ${imgPrefix()}-preview-nav-next`}
            aria-label={nextLabel()}
            disabled={props.current >= props.total - 1}
            onClick={(e) => {
              e.stopPropagation();
              hasPointerDown = false;
              pointerDownOnBackdrop = false;
              props.onNext?.();
            }}
          >
            {isRtl() ? <ChevronLeft size={22} /> : <ChevronRight size={22} />}
          </button>
        </Show>

        <div
          class={cx(`${imgPrefix()}-preview-stage`, props.popupBodyClass)}
          style={props.popupBodyStyle}
        >
          <div
            data-top-layer-anim=""
            class={`${imgPrefix()}-preview-zoom`}
            style={zoomOriginStyle()}
          >
            {renderedImage()}
          </div>
        </div>

        <div
          class={cx(`${imgPrefix()}-preview-footer`, props.popupFooterClass)}
          style={props.popupFooterStyle}
          onClick={(e) => {
            e.stopPropagation();
            hasPointerDown = false;
            pointerDownOnBackdrop = false;
          }}
        >
          <Show when={props.total > 1}>
            <div class={`${imgPrefix()}-preview-count`}>
              {props.countRender
                ? props.countRender(props.current + 1, props.total)
                : `${props.current + 1} / ${props.total}`}
            </div>
          </Show>
          {renderedActions()}
        </div>
      </>
    );

    const renderedInner = createMemo(() => {
      const fn = props.modalRender;
      return untrack(() => {
        const orig = buildDialogInner();
        return fn ? fn(orig) : orig;
      });
    });

    const portalContainer = createMemo<HTMLElement | undefined>(() => {
      const gc = props.getContainer;
      if (!gc) return undefined;
      const resolved = typeof gc === "function" ? gc() : gc;
      return isHTMLElement(resolved) ? resolved : undefined;
    });

    const buildDialog = () => (
      <dialog
        {...getPortalScopeAttrs(config())}
        ref={setDialogEl}
        role="dialog"
        aria-modal="true"
        class={cx(
          `${imgPrefix()}-preview-dialog`,
          isRtl() && `${imgPrefix()}-rtl`,
          maskHidden() && `${imgPrefix()}-preview-mask-hidden`,
          maskBlur() && `${imgPrefix()}-preview-mask-blur`,
          props.popupRootClass,
          props.popupMaskClass
        )}
        style={mergePortalScopeStyle(
          config(),
          mergeStyle(
            props.zIndex !== undefined ? { "z-index": props.zIndex } : undefined,
            props.popupRootStyle
          )
        )}
        aria-label={props.alt || locale().preview}
        onCancel={(e) => {
          e.preventDefault();
          e.stopPropagation();
          if (
            hasActivePopupOverlay() ||
            wasOverlayEscapeRecentlyHandled() ||
            !isTopOverlayLayer(overlayId)
          ) {
            return;
          }
          props.onClose();
        }}
        onPointerDown={(e) => {
          hasPointerDown = true;
          pointerDownOnBackdrop = isBackdropTarget(e.target);
        }}
        onClick={(e) => {
          const validClick = hasPointerDown ? pointerDownOnBackdrop : true;
          hasPointerDown = false;
          pointerDownOnBackdrop = false;
          if (!maskClosable() || !validClick) return;
          if (isBackdropTarget(e.target)) {
            props.onClose();
          }
        }}
        onWheel={(e) => {
          if (wheelDisabled() || e.deltaY === 0) return;
          e.preventDefault();
          const prevScale = untrack(scale);
          const nextScale =
            e.deltaY < 0
              ? Math.min(props.maxScale, +(prevScale * (1 + props.scaleStep)).toFixed(2))
              : Math.max(props.minScale, +(prevScale / (1 + props.scaleStep)).toFixed(2));
          zoomAt(nextScale, e.clientX, e.clientY, "wheel");
        }}
      >
        <div
          class={cx(`${imgPrefix()}-preview-mask`, props.popupMaskClass)}
          style={props.popupMaskStyle}
        />
        {renderedInner()}
      </dialog>
    );

    return (
      <Show when={portalContainer()} fallback={buildDialog()}>
        {(mountEl) => <Portal mount={mountEl()}>{buildDialog()}</Portal>}
      </Show>
    );
  };

  return (
    <Show when={shouldRender()}>
      <LightboxMount />
    </Show>
  );
}
