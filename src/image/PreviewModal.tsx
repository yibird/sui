import { createEffect, createSignal, onSettled, Show, untrack } from "solid-js";
import type { JSX } from "@solidjs/web";
import {
  cancelTopLayerClose,
  closeTopLayer,
  cx,
  isArray,
  isBrowser,
  isNode,
  isObject,
  mergeStyle,
} from "_utils/index";
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  CloseIcon,
  FlipHorizontalIcon,
  FlipVerticalIcon,
  RotateLeftIcon,
  RotateRightIcon,
  ZoomInIcon,
  ZoomOutIcon,
} from "_icon";
import { useConfig } from "_hooks/useConfig";
import { useLocale } from "_hooks/useLocale";
import type { ImagePreviewConfig, ImageTransformAction } from "./types";

let imageScrollLocks = 0;
let prevImgOverflow = "";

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
  wheel?: ImagePreviewConfig["wheel"];
  mask?: ImagePreviewConfig["mask"];
  closeIcon?: JSX.Element;
  actionsRender?: ImagePreviewConfig["actionsRender"];
  toolbarRender?: ImagePreviewConfig["toolbarRender"];
  imageRender?: ImagePreviewConfig["imageRender"];
  countRender?: ImagePreviewConfig["countRender"];
  onTransform?: ImagePreviewConfig["onTransform"];
  onClose: () => void;
  onPrev?: () => void;
  onNext?: () => void;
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
  const locale = useLocale("Image");
  const [mounted, setMounted] = createSignal(untrack(() => Boolean(props.open)));
  const [scale, setScale] = createSignal(1);
  const [rotate, setRotate] = createSignal(0);
  const [flipX, setFlipX] = createSignal(false);
  const [flipY, setFlipY] = createSignal(false);
  const [offset, setOffset] = createSignal({ x: 0, y: 0 });
  const [dragging, setDragging] = createSignal(false);
  const [dialogEl, setDialogEl] = createSignal<HTMLDialogElement | undefined>();

  let dragStart = { x: 0, y: 0, ox: 0, oy: 0 };
  let lockedScroll = false;
  let disposed = false;

  const unlockScroll = () => {
    if (!lockedScroll || !isBrowser) return;
    lockedScroll = false;
    imageScrollLocks = Math.max(0, imageScrollLocks - 1);
    if (imageScrollLocks === 0) document.body.style.overflow = prevImgOverflow;
  };

  onSettled(() => () => {
    disposed = true;
    unlockScroll();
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

  const currentTransform = () => ({
    x: offset().x,
    y: offset().y,
    scale: scale(),
    rotate: rotate(),
    flipX: flipX(),
    flipY: flipY(),
  });

  const emitTransform = (action: ImageTransformAction) => {
    props.onTransform?.({ transform: currentTransform(), action });
  };

  const resetTransform = (silent = false) => {
    setScale(1);
    setRotate(0);
    setFlipX(false);
    setFlipY(false);
    setOffset({ x: 0, y: 0 });
    if (!silent) emitTransform("reset");
  };

  createEffect(
    () => ({ open: props.open, src: props.src, el: dialogEl() }),
    ({ open, el }) => {
      if (!isBrowser) return;
      if (open) {
        if (!lockedScroll) {
          if (imageScrollLocks === 0) prevImgOverflow = document.body.style.overflow;
          imageScrollLocks++;
          document.body.style.overflow = "hidden";
          lockedScroll = true;
        }
        setMounted(true);
        resetTransform(true);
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
          }
        }
      } else {
        unlockScroll();
        if (el && el.open) {
          el.removeAttribute("data-entering");
          if (typeof el.close === "function") {
            void closeTopLayer(el).then(() => {
              if (!disposed && !untrack(() => props.open)) setMounted(false);
            });
          } else {
            el.removeAttribute("open");
            setMounted(false);
          }
        } else {
          setMounted(false);
        }
      }
    }
  );

  const onZoomIn = (action: ImageTransformAction = "zoomIn") => {
    setScale((s) => Math.min(props.maxScale, +(s + props.scaleStep).toFixed(2)));
    emitTransform(action);
  };
  const onZoomOut = (action: ImageTransformAction = "zoomOut") => {
    setScale((s) => Math.max(props.minScale, +(s - props.scaleStep).toFixed(2)));
    emitTransform(action);
  };
  const onRotateLeft = () => {
    setRotate((r) => r - 90);
    emitTransform("rotateLeft");
  };
  const onRotateRight = () => {
    setRotate((r) => r + 90);
    emitTransform("rotateRight");
  };
  const onFlipX = () => {
    setFlipX((v) => !v);
    emitTransform("flipX");
  };
  const onFlipY = () => {
    setFlipY((v) => !v);
    emitTransform("flipY");
  };

  const onKey = (e: KeyboardEvent) => {
    if (e.key === "Escape") {
      e.preventDefault();
      e.stopPropagation();
      props.onClose();
    } else if (e.key === "ArrowLeft" && props.total > 1) {
      props.onPrev?.();
    } else if (e.key === "ArrowRight" && props.total > 1) {
      props.onNext?.();
    } else if (e.key === "+" || e.key === "=") {
      onZoomIn();
    } else if (e.key === "-") {
      onZoomOut();
    } else if (e.key === "0") {
      resetTransform();
    }
  };
  const onWinBlur = () => setDragging(false);

  createEffect(
    () => props.open,
    (open) => {
      if (!isBrowser || !open) return;
      document.addEventListener("keydown", onKey);
      window.addEventListener("blur", onWinBlur);
      return () => {
        document.removeEventListener("keydown", onKey);
        window.removeEventListener("blur", onWinBlur);
      };
    }
  );

  const transformCss = () => {
    const o = offset();
    const sx = flipX() ? -scale() : scale();
    const sy = flipY() ? -scale() : scale();
    return `translate3d(${o.x}px, ${o.y}px, 0) scale(${sx}, ${sy}) rotate(${rotate()}deg)`;
  };

  const maskHidden = () =>
    props.mask === false || (isMaskConfigObject(props.mask) && props.mask.enabled === false);
  const maskBlur = () => isMaskConfigObject(props.mask) && Boolean(props.mask.blur);
  const maskClosable = () => !(isMaskConfigObject(props.mask) && props.mask.closable === false);
  const wheelDisabled = () =>
    props.wheel === false ||
    (typeof props.wheel === "object" && Boolean(props.wheel.wheelDisabled));

  const renderActions = () => props.actionsRender ?? props.toolbarRender;

  const defaultToolbar = () => (
    <div
      class={props.popupActionsClass || `${imgPrefix()}-preview-toolbar`}
      style={props.popupActionsStyle}
    >
      <button
        type="button"
        class={`${imgPrefix()}-preview-action`}
        title={locale().flipY}
        aria-label={locale().flipY}
        onClick={onFlipY}
      >
        <FlipVerticalIcon size={18} />
      </button>
      <button
        type="button"
        class={`${imgPrefix()}-preview-action`}
        title={locale().flipX}
        aria-label={locale().flipX}
        onClick={onFlipX}
      >
        <FlipHorizontalIcon size={18} />
      </button>
      <button
        type="button"
        class={`${imgPrefix()}-preview-action`}
        title={locale().rotateLeft}
        aria-label={locale().rotateLeft}
        onClick={onRotateLeft}
      >
        <RotateLeftIcon size={18} />
      </button>
      <button
        type="button"
        class={`${imgPrefix()}-preview-action`}
        title={locale().rotateRight}
        aria-label={locale().rotateRight}
        onClick={onRotateRight}
      >
        <RotateRightIcon size={18} />
      </button>
      <button
        type="button"
        class={`${imgPrefix()}-preview-action`}
        title={locale().zoomOut}
        aria-label={locale().zoomOut}
        disabled={scale() <= props.minScale}
        onClick={() => onZoomOut()}
      >
        <ZoomOutIcon size={18} />
      </button>
      <button
        type="button"
        class={`${imgPrefix()}-preview-action ${imgPrefix()}-preview-action-scale`}
        title="Reset (0)"
        aria-label={`Reset zoom (${Math.round(scale() * 100)}%)`}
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
        <ZoomInIcon size={18} />
      </button>
    </div>
  );

  const previewImgNode = () => (
    <img
      src={props.src}
      alt={props.alt ?? ""}
      draggable={false}
      class={{ [`${imgPrefix()}-preview-img`]: true, dragging: dragging() }}
      style={{ transform: transformCss() }}
      onPointerDown={(e) => {
        if (!props.movable) return;
        e.stopPropagation();
        try {
          e.currentTarget.setPointerCapture?.(e.pointerId);
        } catch {
          // Ignore if pointer cannot be captured
        }
        setDragging(true);
        dragStart = { x: e.clientX, y: e.clientY, ox: offset().x, oy: offset().y };
      }}
      onPointerMove={(e) => {
        if (!dragging()) return;
        const maxPan = Math.max(240, window.innerWidth * scale() * 0.5);
        setOffset({
          x: Math.max(-maxPan, Math.min(maxPan, dragStart.ox + (e.clientX - dragStart.x))),
          y: Math.max(-maxPan, Math.min(maxPan, dragStart.oy + (e.clientY - dragStart.y))),
        });
      }}
      onPointerUp={() => {
        if (dragging()) {
          setDragging(false);
          emitTransform("move");
        }
      }}
      onPointerCancel={() => setDragging(false)}
    />
  );

  return (
    <Show when={mounted() || props.open}>
      <dialog
        ref={setDialogEl}
        role="dialog"
        aria-modal="true"
        class={cx(
          `${imgPrefix()}-preview-dialog`,
          maskHidden() && `${imgPrefix()}-preview-mask-hidden`,
          maskBlur() && `${imgPrefix()}-preview-mask-blur`,
          props.popupRootClass,
          props.popupMaskClass
        )}
        style={mergeStyle(props.popupRootStyle, props.popupMaskStyle)}
        aria-label={props.alt || locale().preview}
        onCancel={(e) => {
          e.preventDefault();
          e.stopPropagation();
          props.onClose();
        }}
        onClick={(e) => {
          if (!maskClosable()) return;
          if (
            e.target === dialogEl() ||
            (e.target as HTMLElement).classList.contains(`${imgPrefix()}-preview-stage`)
          ) {
            props.onClose();
          }
        }}
        onWheel={(e) => {
          if (wheelDisabled()) return;
          e.preventDefault();
          if (e.deltaY < 0) onZoomIn("wheel");
          else onZoomOut("wheel");
        }}
      >
        <button
          type="button"
          class={cx(`${imgPrefix()}-preview-close`, props.popupCloseClass)}
          style={props.popupCloseStyle}
          aria-label="Close"
          onClick={() => props.onClose()}
        >
          {props.closeIcon ?? <CloseIcon size={18} />}
        </button>

        <Show when={props.total > 1}>
          <button
            type="button"
            class={`${imgPrefix()}-preview-nav ${imgPrefix()}-preview-nav-prev`}
            aria-label="Previous"
            disabled={props.current <= 0}
            onClick={(e) => {
              e.stopPropagation();
              props.onPrev?.();
            }}
          >
            <ChevronLeftIcon size={22} />
          </button>
          <button
            type="button"
            class={`${imgPrefix()}-preview-nav ${imgPrefix()}-preview-nav-next`}
            aria-label="Next"
            disabled={props.current >= props.total - 1}
            onClick={(e) => {
              e.stopPropagation();
              props.onNext?.();
            }}
          >
            <ChevronRightIcon size={22} />
          </button>
        </Show>

        <div
          class={cx(`${imgPrefix()}-preview-stage`, props.popupBodyClass)}
          style={props.popupBodyStyle}
        >
          <div class={`${imgPrefix()}-preview-zoom`}>
            {props.imageRender
              ? props.imageRender(previewImgNode(), {
                  transform: currentTransform(),
                  image: {
                    url: props.src,
                    alt: props.alt,
                    width: props.width,
                    height: props.height,
                  },
                  current: props.current,
                })
              : previewImgNode()}
          </div>
        </div>

        <div
          class={cx(`${imgPrefix()}-preview-footer`, props.popupFooterClass)}
          style={props.popupFooterStyle}
          onClick={(e) => e.stopPropagation()}
        >
          <Show when={props.total > 1}>
            <div class={`${imgPrefix()}-preview-count`}>
              {props.countRender
                ? props.countRender(props.current + 1, props.total)
                : `${props.current + 1} / ${props.total}`}
            </div>
          </Show>
          {renderActions()
            ? renderActions()!(defaultToolbar(), {
                transform: currentTransform(),
                actions: {
                  onZoomIn: () => onZoomIn(),
                  onZoomOut: () => onZoomOut(),
                  onRotateLeft,
                  onRotateRight,
                  onFlipX,
                  onFlipY,
                  onReset: () => resetTransform(),
                },
                current: props.current,
                total: props.total,
              })
            : defaultToolbar()}
        </div>
      </dialog>
    </Show>
  );
}
