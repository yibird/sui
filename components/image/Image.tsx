import {
  createContext,
  createEffect,
  createMemo,
  createSignal,
  createUniqueId,
  onSettled,
  Show,
  untrack,
  useContext,
  type ParentProps,
} from "solid-js";
import type { JSX } from "@solidjs/web";
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  CloseIcon,
  closeTopLayer,
  EyeIcon,
  FlipHorizontalIcon,
  FlipVerticalIcon,
  isBrowser,
  resolveSemantic,
  RotateLeftIcon,
  RotateRightIcon,
  toPx,
  ZoomInIcon,
  ZoomOutIcon,
  type SemanticProps,
} from "_utils/index";
import { useComponentConfig, useConfig } from "_hooks/useConfig";
import { useControlledState } from "_hooks/useControlledState";
import { useLocale } from "_hooks/useLocale";
import "./style/index.less";

export type ImageSlots = "root" | "image" | "cover" | "popup" | "toolbar";

export interface ImagePreviewConfig {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  src?: string;
  mask?: JSX.Element;
  minScale?: number;
  maxScale?: number;
  scaleStep?: number;
  movable?: boolean;
  closeIcon?: JSX.Element;
  toolbarRender?: (
    originalNode: JSX.Element,
    info: {
      transform: { scale: number; rotate: number; flipX: boolean; flipY: boolean };
      actions: {
        onZoomIn: () => void;
        onZoomOut: () => void;
        onRotateLeft: () => void;
        onRotateRight: () => void;
        onFlipX: () => void;
        onFlipY: () => void;
        onReset: () => void;
      };
      current: number;
      total: number;
    }
  ) => JSX.Element;
}

export interface ImageProps extends SemanticProps<ImageSlots> {
  src?: string;
  alt?: string;
  width?: number | string;
  height?: number | string;
  fallback?: string;
  placeholder?: JSX.Element;
  preview?: boolean | ImagePreviewConfig;
  loading?: "eager" | "lazy";
  crossorigin?: "anonymous" | "use-credentials" | "";
  onError?: (e: Event) => void;
  onLoad?: (e: Event) => void;
  onClick?: (e: MouseEvent) => void;
}

export interface PreviewGroupItem {
  id?: string;
  src: string;
  alt?: string;
}

export interface ImagePreviewGroupProps extends ParentProps {
  items?: Array<string | PreviewGroupItem>;
  fallback?: string;
  preview?:
    | boolean
    | (ImagePreviewConfig & {
        current?: number;
        onChange?: (current: number, prev: number) => void;
      });
}

interface PreviewGroupContextValue {
  register: (id: string, src: string, alt?: string) => () => void;
  update: (id: string, src: string, alt?: string) => void;
  openAt: (id: string) => void;
  fallback?: string;
  previewEnabled: boolean;
}

const PreviewGroupContext = createContext<PreviewGroupContextValue | null>(null);
let imageScrollLocks = 0;
let prevImgOverflow = "";

interface LightboxProps {
  open: boolean;
  src: string;
  alt?: string;
  current: number;
  total: number;
  minScale: number;
  maxScale: number;
  scaleStep: number;
  movable: boolean;
  closeIcon?: JSX.Element;
  toolbarRender?: ImagePreviewConfig["toolbarRender"];
  onClose: () => void;
  onPrev?: () => void;
  onNext?: () => void;
  popupClass?: string;
  popupStyle?: JSX.CSSProperties;
  toolbarClass?: string;
  toolbarStyle?: JSX.CSSProperties;
}

function PreviewLightbox(props: LightboxProps) {
  const config = useConfig();
  const imgPrefix = () => config().getPrefixCls("image");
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

  const unlockScroll = () => {
    if (!lockedScroll || !isBrowser) return;
    lockedScroll = false;
    imageScrollLocks = Math.max(0, imageScrollLocks - 1);
    if (imageScrollLocks === 0) document.body.style.overflow = prevImgOverflow;
  };

  onSettled(() => () => unlockScroll());

  const resetTransform = () => {
    setScale(1);
    setRotate(0);
    setFlipX(false);
    setFlipY(false);
    setOffset({ x: 0, y: 0 });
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
        resetTransform();
        if (el) {
          el.removeAttribute("data-closing");
          el.setAttribute("data-entering", "");
          if (!el.open) {
            if (typeof el.showModal === "function") el.showModal();
            else el.setAttribute("open", "");
          }
          let raf2 = 0;
          const raf1 = requestAnimationFrame(() => {
            raf2 = requestAnimationFrame(() => {
              if (untrack(() => props.open) && el === untrack(dialogEl)) {
                el.removeAttribute("data-entering");
              }
            });
          });
          return () => {
            cancelAnimationFrame(raf1);
            cancelAnimationFrame(raf2);
          };
        }
      } else {
        unlockScroll();
        if (el && el.open) {
          el.removeAttribute("data-entering");
          if (typeof el.close === "function") {
            void closeTopLayer(el).then(() => {
              if (!untrack(() => props.open)) setMounted(false);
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

  createEffect(
    () => props.open,
    (open) => {
      if (!isBrowser || !open) return;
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
      document.addEventListener("keydown", onKey);
      window.addEventListener("blur", onWinBlur);
      return () => {
        document.removeEventListener("keydown", onKey);
        window.removeEventListener("blur", onWinBlur);
      };
    }
  );

  const onZoomIn = () =>
    setScale((s) => Math.min(props.maxScale, +(s + props.scaleStep).toFixed(2)));
  const onZoomOut = () =>
    setScale((s) => Math.max(props.minScale, +(s - props.scaleStep).toFixed(2)));
  const onRotateLeft = () => setRotate((r) => r - 90);
  const onRotateRight = () => setRotate((r) => r + 90);
  const onFlipX = () => setFlipX((v) => !v);
  const onFlipY = () => setFlipY((v) => !v);

  const transformCss = () => {
    const o = offset();
    const sx = flipX() ? -scale() : scale();
    const sy = flipY() ? -scale() : scale();
    return `translate3d(${o.x}px, ${o.y}px, 0) scale(${sx}, ${sy}) rotate(${rotate()}deg)`;
  };

  const defaultToolbar = () => (
    <div class={props.toolbarClass ?? `${imgPrefix()}-preview-toolbar`} style={props.toolbarStyle}>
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
        onClick={onZoomOut}
      >
        <ZoomOutIcon size={18} />
      </button>
      <button
        type="button"
        class={`${imgPrefix()}-preview-action ${imgPrefix()}-preview-action-scale`}
        title="Reset (0)"
        aria-label={`Reset zoom (${Math.round(scale() * 100)}%)`}
        onClick={resetTransform}
      >
        {Math.round(scale() * 100)}%
      </button>
      <button
        type="button"
        class={`${imgPrefix()}-preview-action`}
        title={locale().zoomIn}
        aria-label={locale().zoomIn}
        disabled={scale() >= props.maxScale}
        onClick={onZoomIn}
      >
        <ZoomInIcon size={18} />
      </button>
    </div>
  );

  return (
    <Show when={mounted() || props.open}>
      <dialog
        ref={setDialogEl}
        role="dialog"
        aria-modal="true"
        class={props.popupClass ?? `${imgPrefix()}-preview-dialog`}
        style={props.popupStyle}
        aria-label={locale().preview}
        onCancel={(e) => {
          e.preventDefault();
          e.stopPropagation();
          props.onClose();
        }}
        onClick={(e) => {
          if (
            e.target === dialogEl() ||
            (e.target as HTMLElement).classList.contains(`${imgPrefix()}-preview-stage`)
          ) {
            props.onClose();
          }
        }}
        onWheel={(e) => {
          e.preventDefault();
          if (e.deltaY < 0) onZoomIn();
          else onZoomOut();
        }}
      >
        <button
          type="button"
          class={`${imgPrefix()}-preview-close`}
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

        <div class={`${imgPrefix()}-preview-stage`}>
          <div class={`${imgPrefix()}-preview-zoom`}>
            <img
              src={props.src}
              alt={props.alt ?? ""}
              draggable={false}
              class={{ [`${imgPrefix()}-preview-img`]: true, dragging: dragging() }}
              style={{ transform: transformCss() }}
              onPointerDown={(e) => {
                if (!props.movable) return;
                e.stopPropagation();
                e.currentTarget.setPointerCapture?.(e.pointerId);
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
              onPointerUp={() => setDragging(false)}
              onPointerCancel={() => setDragging(false)}
            />
          </div>
        </div>

        <div class={`${imgPrefix()}-preview-footer`} onClick={(e) => e.stopPropagation()}>
          <Show when={props.total > 1}>
            <div class={`${imgPrefix()}-preview-count`}>
              {props.current + 1} / {props.total}
            </div>
          </Show>
          {props.toolbarRender
            ? props.toolbarRender(defaultToolbar(), {
                transform: { scale: scale(), rotate: rotate(), flipX: flipX(), flipY: flipY() },
                actions: {
                  onZoomIn,
                  onZoomOut,
                  onRotateLeft,
                  onRotateRight,
                  onFlipX,
                  onFlipY,
                  onReset: resetTransform,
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

function PreviewGroup(props: ImagePreviewGroupProps) {
  const [registered, setRegistered] = createSignal<PreviewGroupItem[]>([]);
  const previewCfg = createMemo(() => (typeof props.preview === "object" ? props.preview : {}));
  const previewEnabled = () => props.preview !== false;

  const [open, setOpen] = useControlledState<boolean>({
    value: () => previewCfg().open,
    defaultValue: false,
    onChange: (v) => previewCfg().onOpenChange?.(v),
  });

  const allItems = createMemo<PreviewGroupItem[]>(() => {
    if (props.items && props.items.length > 0) {
      return props.items.map((it) => (typeof it === "string" ? { src: it } : it));
    }
    return registered();
  });

  const [current, setCurrent] = useControlledState<number>({
    value: () => previewCfg().current,
    defaultValue: 0,
  });

  const changeCurrent = (next: number) => {
    const prev = current();
    setCurrent(next);
    previewCfg().onChange?.(next, prev);
  };

  const ctx: PreviewGroupContextValue = {
    register: (id, src, alt) => {
      const entry: PreviewGroupItem = { id, src, alt };
      setRegistered((prev) => [...prev, entry]);
      return () => {
        setRegistered((prev) => prev.filter((item) => item.id !== id));
      };
    },
    update: (id, src, alt) => {
      setRegistered((prev) => prev.map((item) => (item.id === id ? { ...item, src, alt } : item)));
    },
    openAt: (id) => {
      if (!previewEnabled()) return;
      const list = allItems();
      const idx = list.findIndex((it) => it.id === id || it.src === id);
      changeCurrent(idx >= 0 ? idx : 0);
      setOpen(true);
    },
    get fallback() {
      return props.fallback;
    },
    get previewEnabled() {
      return previewEnabled();
    },
  };

  const activeItem = () => allItems()[current()] ?? allItems()[0];

  return (
    <PreviewGroupContext value={ctx}>
      {props.children}
      <Show when={previewEnabled() && activeItem()}>
        {(item) => (
          <PreviewLightbox
            open={open()}
            src={item().src}
            alt={item().alt}
            current={current()}
            total={allItems().length}
            minScale={previewCfg().minScale ?? 1}
            maxScale={previewCfg().maxScale ?? 50}
            scaleStep={previewCfg().scaleStep ?? 0.5}
            movable={previewCfg().movable !== false}
            closeIcon={previewCfg().closeIcon}
            toolbarRender={previewCfg().toolbarRender}
            onClose={() => setOpen(false)}
            onPrev={() => changeCurrent(Math.max(0, current() - 1))}
            onNext={() => changeCurrent(Math.min(allItems().length - 1, current() + 1))}
          />
        )}
      </Show>
    </PreviewGroupContext>
  );
}

function ImageBase(props: ImageProps) {
  const config = useConfig();
  const cfgPart = useComponentConfig("image");
  const locale = useLocale("Image");
  const group = useContext(PreviewGroupContext);
  const semantic = resolveSemantic(cfgPart, () => props);
  const prefix = () => config().getPrefixCls("image");

  const [errored, setErrored] = createSignal(false);
  const [fallbackErrored, setFallbackErrored] = createSignal(false);
  const [loaded, setLoaded] = createSignal(false);
  const itemId = createUniqueId();

  const previewCfg = createMemo<ImagePreviewConfig>(() =>
    typeof props.preview === "object" ? props.preview : {}
  );
  const previewEnabled = () => props.preview !== false && (group ? group.previewEnabled : true);

  const [localOpen, setLocalOpen] = useControlledState<boolean>({
    value: () => previewCfg().open,
    defaultValue: false,
    onChange: (v) => previewCfg().onOpenChange?.(v),
  });

  const fallbackSrc = () => props.fallback ?? group?.fallback;
  const displaySrc = () => {
    if (errored() && fallbackSrc()) return fallbackSrc();
    return props.src;
  };
  const previewSrc = () => previewCfg().src ?? displaySrc() ?? "";
  const canPreview = () =>
    previewEnabled() &&
    Boolean(previewCfg().src ?? displaySrc()) &&
    !(errored() && !previewCfg().src && (!fallbackSrc() || fallbackErrored()));

  onSettled(() => {
    if (group) {
      return group.register(
        itemId,
        untrack(previewSrc),
        untrack(() => props.alt)
      );
    }
  });

  createEffect(
    () => ({ src: previewSrc(), alt: props.alt }),
    ({ src, alt }) => {
      if (group) group.update(itemId, src, alt);
    },
    { defer: true }
  );

  createEffect(
    () => props.src,
    () => {
      setErrored(false);
      setFallbackErrored(false);
      setLoaded(false);
    },
    { defer: true }
  );

  const handleOpen = (e: MouseEvent) => {
    props.onClick?.(e);
    if (!canPreview()) return;
    if (group) {
      group.openAt(itemId);
    } else {
      setLocalOpen(true);
    }
  };

  return (
    <>
      <div
        class={semantic.cls("root", prefix(), errored() && !fallbackSrc() && `${prefix()}-error`)}
        style={semantic.sty("root", {
          width: toPx(props.width),
          height: toPx(props.height),
        })}
      >
        <Show when={props.placeholder && !loaded() && !errored()}>
          <div class={`${prefix()}-placeholder`}>{props.placeholder}</div>
        </Show>
        <img
          src={displaySrc()}
          alt={props.alt ?? ""}
          loading={props.loading}
          crossorigin={props.crossorigin}
          class={semantic.cls("image", `${prefix()}-img`)}
          style={semantic.sty("image", {
            width: props.width !== undefined ? "100%" : undefined,
            height: props.height !== undefined ? "100%" : undefined,
          })}
          onLoad={(e) => {
            queueMicrotask(() => setLoaded(true));
            props.onLoad?.(e);
          }}
          onError={(e) => {
            if (!errored()) {
              setErrored(true);
            } else {
              setFallbackErrored(true);
            }
            props.onError?.(e);
          }}
          onClick={handleOpen}
        />
        <Show when={canPreview()}>
          <div
            role="button"
            tabindex={0}
            aria-label={locale().preview}
            class={semantic.cls("cover", `${prefix()}-mask`)}
            style={semantic.sty("cover")}
            onClick={handleOpen}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                handleOpen(e as unknown as MouseEvent);
              }
            }}
          >
            {previewCfg().mask ?? (
              <>
                <EyeIcon size={15} />
                <span>{locale().preview}</span>
              </>
            )}
          </div>
        </Show>
      </div>

      <Show when={!group && previewEnabled()}>
        <PreviewLightbox
          open={localOpen()}
          src={previewSrc()}
          alt={props.alt}
          current={0}
          total={1}
          minScale={previewCfg().minScale ?? 1}
          maxScale={previewCfg().maxScale ?? 50}
          scaleStep={previewCfg().scaleStep ?? 0.5}
          movable={previewCfg().movable !== false}
          closeIcon={previewCfg().closeIcon}
          toolbarRender={previewCfg().toolbarRender}
          onClose={() => setLocalOpen(false)}
          popupClass={semantic.cls("popup", `${prefix()}-preview-dialog`)}
          popupStyle={semantic.sty("popup")}
          toolbarClass={semantic.cls("toolbar", `${prefix()}-preview-toolbar`)}
          toolbarStyle={semantic.sty("toolbar")}
        />
      </Show>
    </>
  );
}

export const Image = Object.assign(ImageBase, { PreviewGroup });
export { PreviewGroup as ImagePreviewGroup };
export default Image;
