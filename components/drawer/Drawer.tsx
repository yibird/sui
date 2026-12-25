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
import { Portal, type JSX } from "@solidjs/web";
import {
  CloseIcon,
  closeTopLayer,
  cx,
  isBrowser,
  prefersReducedMotion,
  resolveSemantic,
  toPx,
  type SemanticProps,
} from "_utils/index";
import { useComponentConfig, useConfig } from "_hooks/useConfig";
import { useLocale } from "_hooks/useLocale";
import { NoFormStyle } from "../form/context";
import { Skeleton } from "../skeleton";
import "./style/index.less";

export type DrawerSlots =
  | "root"
  | "mask"
  | "wrapper"
  | "content"
  | "header"
  | "title"
  | "extra"
  | "body"
  | "footer"
  | "close";

export type DrawerPlacement = "top" | "right" | "bottom" | "left";

export type DrawerClosableConfig =
  | boolean
  | {
      placement?: "start" | "end";
      closeIcon?: JSX.Element;
      disabled?: boolean;
    };

export type DrawerMaskConfig =
  | boolean
  | {
      enabled?: boolean;
      blur?: boolean;
      closable?: boolean;
    };

export interface DrawerProps extends ParentProps, SemanticProps<DrawerSlots> {
  open?: boolean;
  title?: JSX.Element;
  extra?: JSX.Element;
  footer?: JSX.Element;
  placement?: DrawerPlacement;
  size?: "default" | "large" | number | string;
  defaultSize?: number | string;
  width?: number | string;
  height?: number | string;
  resizable?: boolean;
  closable?: DrawerClosableConfig;
  closeIcon?: JSX.Element;
  mask?: DrawerMaskConfig;
  maskClosable?: boolean;
  keyboard?: boolean;
  push?: boolean | { distance?: number };
  zIndex?: number;
  destroyOnHidden?: boolean;
  destroyOnClose?: boolean;
  loading?: boolean;
  rootClass?: string;
  rootStyle?: JSX.CSSProperties | string;
  getContainer?: HTMLElement | (() => HTMLElement) | false;
  onClose?: (e: MouseEvent | KeyboardEvent | Event) => void;
  afterOpenChange?: (open: boolean) => void;
}

interface DrawerContextValue {
  push: () => void;
  pull: () => void;
}

const DrawerContext = createContext<DrawerContextValue | null>(null);
const openDrawerStack: string[] = [];

export function Drawer(props: DrawerProps) {
  const config = useConfig();
  const cfgPart = useComponentConfig("drawer");
  const locale = useLocale("Drawer");
  const parentDrawer = useContext(DrawerContext);
  const semantic = resolveSemantic(cfgPart, () => props);
  const prefix = () => config().getPrefixCls("drawer");
  const drawerId = createUniqueId();
  const titleId = `${drawerId}-title`;

  const placement = (): DrawerPlacement => props.placement ?? "right";
  const isHorizontal = () => placement() === "left" || placement() === "right";
  const maskEnabled = () => {
    if (props.mask === false) return false;
    if (typeof props.mask === "object" && props.mask.enabled === false) return false;
    return true;
  };
  // Align with Antdv Next: backdrop blur is opt-in via mask={{ blur: true }} to keep default open animation silky 60fps
  const maskBlur = () => typeof props.mask === "object" && props.mask.blur === true;
  const maskClosable = () => {
    if (typeof props.mask === "object" && props.mask.closable !== undefined) {
      return props.mask.closable;
    }
    return props.maskClosable !== false;
  };
  const keyboard = () => props.keyboard !== false;
  const closable = () => props.closable !== false && props.closeIcon !== null;
  const closeDisabled = () =>
    typeof props.closable === "object" && Boolean(props.closable.disabled);
  // Authentic Ant Design 6 default: close × button placed at START before title!
  const closePlacement = () =>
    typeof props.closable === "object" && props.closable.placement
      ? props.closable.placement
      : "start";
  const closeIconNode = () => {
    if (props.closeIcon !== undefined) return props.closeIcon;
    if (typeof props.closable === "object" && props.closable.closeIcon !== undefined) {
      return props.closable.closeIcon;
    }
    return <CloseIcon size={16} />;
  };
  const shouldDestroy = () => Boolean(props.destroyOnHidden ?? props.destroyOnClose);
  const pushDistance = () => {
    if (props.push === false) return 0;
    if (typeof props.push === "object" && props.push.distance !== undefined) {
      return props.push.distance;
    }
    return 180;
  };

  const isInlineContainer = () => props.getContainer === false;
  const isCustomContainer = () => Boolean(props.getContainer);
  // Both top-level and nested modal drawers use native <dialog> so nested drawers layer natively above parent in Top Layer
  const useNativeDialog = () => maskEnabled() && !isInlineContainer() && !isCustomContainer();

  const [rendered, setRendered] = createSignal(untrack(() => Boolean(props.open)));
  const [entering, setEntering] = createSignal(false);
  const [closing, setClosing] = createSignal(false);
  const [pushedCount, setPushedCount] = createSignal(0);
  const [draggedSize, setDraggedSize] = createSignal<number | undefined>(undefined);
  const [dragging, setDragging] = createSignal(false);
  let dialogRef: HTMLDialogElement | undefined;
  let contentRef: HTMLDivElement | undefined;
  let lastFocused: HTMLElement | null = null;
  let mouseDownInsidePanel = false;
  let cleanupDrag: (() => void) | null = null;
  let enterRaf1: number | undefined;
  let enterRaf2: number | undefined;
  let afterOpenTimer: number | undefined;

  const cancelEnterRafs = () => {
    if (enterRaf1 !== undefined) {
      window.cancelAnimationFrame(enterRaf1);
      enterRaf1 = undefined;
    }
    if (enterRaf2 !== undefined) {
      window.cancelAnimationFrame(enterRaf2);
      enterRaf2 = undefined;
    }
    if (afterOpenTimer !== undefined) {
      window.clearTimeout(afterOpenTimer);
      afterOpenTimer = undefined;
    }
  };

  let sizeDepsInitialized = false;
  createEffect(
    () => ({ size: props.size, width: props.width, height: props.height }),
    () => {
      if (!sizeDepsInitialized) {
        sizeDepsInitialized = true;
        return;
      }
      setDraggedSize(undefined);
    }
  );

  const drawerCtx: DrawerContextValue = {
    push: () => {
      setPushedCount((c) => c + 1);
      parentDrawer?.push();
    },
    pull: () => {
      setPushedCount((c) => Math.max(0, c - 1));
      parentDrawer?.pull();
    },
  };

  onSettled(() => () => {
    cancelEnterRafs();
    cleanupDrag?.();
    const idx = openDrawerStack.indexOf(drawerId);
    if (idx >= 0) openDrawerStack.splice(idx, 1);
  });

  const startResize = (e: PointerEvent) => {
    if (!isBrowser || !props.resizable || !contentRef) return;
    e.preventDefault();
    cleanupDrag?.();
    const p = placement();
    const rect = contentRef.getBoundingClientRect();
    const startX = e.clientX;
    const startY = e.clientY;
    const startDim = isHorizontal() ? rect.width : rect.height;
    const maxDim = isHorizontal() ? window.innerWidth : window.innerHeight;
    const minDim = Math.min(180, maxDim);
    setDragging(true);

    const onMove = (ev: PointerEvent) => {
      let next = startDim;
      if (p === "right") next = startDim + (startX - ev.clientX);
      else if (p === "left") next = startDim + (ev.clientX - startX);
      else if (p === "bottom") next = startDim + (startY - ev.clientY);
      else next = startDim + (ev.clientY - startY);
      setDraggedSize(Math.min(maxDim, Math.max(minDim, Math.round(next))));
    };

    const onEnd = () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onEnd);
      window.removeEventListener("pointercancel", onEnd);
      setDragging(false);
      cleanupDrag = null;
    };

    cleanupDrag = onEnd;
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onEnd);
    window.addEventListener("pointercancel", onEnd);
  };

  // Authentic Ant Design 6 widths: 378px default, 736px large, or custom size/defaultSize
  const panelSizeStyle = createMemo<JSX.CSSProperties>(() => {
    const rawSize = props.size;
    const dimProp = isHorizontal() ? props.width : props.height;
    const resolvedDim =
      draggedSize() ??
      (rawSize === undefined
        ? (dimProp ?? props.defaultSize ?? 378)
        : rawSize === "large"
          ? (dimProp ?? 736)
          : rawSize === "default"
            ? (dimProp ?? 378)
            : (dimProp ?? rawSize));
    const pushed = closing() ? 0 : pushedCount() * pushDistance();
    let pushTransform: string | undefined;
    if (pushed > 0) {
      if (placement() === "right") pushTransform = `translate3d(-${pushed}px, 0, 0)`;
      else if (placement() === "left") pushTransform = `translate3d(${pushed}px, 0, 0)`;
      else if (placement() === "bottom") pushTransform = `translate3d(0, -${pushed}px, 0)`;
      else pushTransform = `translate3d(0, ${pushed}px, 0)`;
    }
    if (isHorizontal()) {
      return {
        width: toPx(resolvedDim),
        "max-width": "min(100vw, 100%)",
        ...(pushTransform ? { transform: pushTransform } : {}),
      };
    }
    return {
      height: toPx(resolvedDim),
      "max-height": "min(100vh, 100%)",
      ...(pushTransform ? { transform: pushTransform } : {}),
    };
  });

  createEffect(
    () => ({ open: Boolean(props.open), native: useNativeDialog() }),
    ({ open, native }) => {
      if (!isBrowser) return;
      if (open) {
        cancelEnterRafs();
        if (!openDrawerStack.includes(drawerId)) openDrawerStack.push(drawerId);
        if (parentDrawer && pushDistance() > 0) parentDrawer.push();
        lastFocused = document.activeElement instanceof HTMLElement ? document.activeElement : null;
        setClosing(false);
        setEntering(true);
        setRendered(true);
        if (native && dialogRef) {
          dialogRef.removeAttribute("data-closing");
          if (!dialogRef.open && typeof dialogRef.showModal === "function") {
            dialogRef.showModal();
          } else if (!dialogRef.open) {
            dialogRef.setAttribute("open", "");
          }
        }
        // Double rAF guarantees frame 0 paints at off-screen enter-start state before transitioning in
        enterRaf1 = window.requestAnimationFrame(() => {
          enterRaf1 = undefined;
          enterRaf2 = window.requestAnimationFrame(() => {
            enterRaf2 = undefined;
            if (untrack(() => Boolean(props.open))) {
              setEntering(false);
              const motionOff =
                prefersReducedMotion() ||
                Boolean((dialogRef ?? contentRef)?.closest('[data-motion="off"]'));
              if (motionOff) {
                props.afterOpenChange?.(true);
              } else {
                afterOpenTimer = window.setTimeout(() => {
                  afterOpenTimer = undefined;
                  if (untrack(() => Boolean(props.open))) {
                    props.afterOpenChange?.(true);
                  }
                }, 300);
              }
            }
          });
        });
        return () => {
          cancelEnterRafs();
          if (parentDrawer && pushDistance() > 0) parentDrawer.pull();
        };
      } else {
        cancelEnterRafs();
        setEntering(false);
        const idx = openDrawerStack.indexOf(drawerId);
        if (idx >= 0) openDrawerStack.splice(idx, 1);
        if (native && dialogRef && dialogRef.open) {
          setClosing(true);
          if (typeof dialogRef.close === "function") {
            closeTopLayer(dialogRef).then(() => {
              if (!props.open) {
                setClosing(false);
                props.afterOpenChange?.(false);
                if (shouldDestroy()) setRendered(false);
                lastFocused?.focus?.();
              }
            });
          } else {
            dialogRef.removeAttribute("open");
            setClosing(false);
            props.afterOpenChange?.(false);
            if (shouldDestroy()) setRendered(false);
            lastFocused?.focus?.();
          }
        } else if (untrack(() => rendered())) {
          setClosing(true);
          const timer = window.setTimeout(() => {
            if (!props.open) {
              setClosing(false);
              props.afterOpenChange?.(false);
              if (shouldDestroy()) setRendered(false);
              lastFocused?.focus?.();
            }
          }, 300);
          return () => window.clearTimeout(timer);
        } else {
          setClosing(false);
        }
      }
    }
  );

  createEffect(
    () => ({ open: Boolean(props.open), native: useNativeDialog(), kb: keyboard() }),
    ({ open, native, kb }) => {
      if (!isBrowser || !open || native || !kb) return;
      const onKey = (e: KeyboardEvent) => {
        if (e.key === "Escape" && openDrawerStack[openDrawerStack.length - 1] === drawerId) {
          e.preventDefault();
          e.stopPropagation();
          props.onClose?.(e);
        }
      };
      document.addEventListener("keydown", onKey, true);
      return () => document.removeEventListener("keydown", onKey, true);
    }
  );

  const renderCloseBtn = () => (
    <Show when={closable()}>
      <button
        type="button"
        disabled={closeDisabled()}
        class={semantic.cls(
          "close",
          `${prefix()}-close`,
          closePlacement() === "end" && `${prefix()}-close-end`,
          closeDisabled() && `${prefix()}-close-disabled`
        )}
        style={semantic.sty("close")}
        aria-label={locale().close}
        onClick={(e) => {
          if (!closeDisabled()) props.onClose?.(e);
        }}
      >
        {closeIconNode()}
      </button>
    </Show>
  );

  const renderPanelContent = () => (
    <NoFormStyle override status>
      <div
        ref={(el) => {
          contentRef = el;
        }}
        class={semantic.cls(
          "content",
          `${prefix()}-content`,
          `${prefix()}-content-${placement()}`,
          dragging() && `${prefix()}-content-dragging`
        )}
        style={semantic.sty("content", panelSizeStyle())}
      >
        <Show when={props.resizable}>
          <div
            role="separator"
            aria-orientation={isHorizontal() ? "vertical" : "horizontal"}
            aria-label="Resize drawer"
            class={cx(
              `${prefix()}-dragger`,
              `${prefix()}-dragger-${placement()}`,
              dragging() && `${prefix()}-dragger-dragging`
            )}
            onPointerDown={startResize}
          />
        </Show>
        <Show when={props.title !== undefined || props.extra !== undefined || closable()}>
          <div class={semantic.cls("header", `${prefix()}-header`)} style={semantic.sty("header")}>
            <div class={`${prefix()}-header-title`}>
              <Show when={closePlacement() === "start"}>{renderCloseBtn()}</Show>
              <Show when={props.title !== undefined}>
                <h2
                  id={titleId}
                  class={semantic.cls("title", `${prefix()}-title`)}
                  style={semantic.sty("title")}
                >
                  {props.title}
                </h2>
              </Show>
            </div>
            <div class={`${prefix()}-header-actions`}>
              <Show when={props.extra !== undefined}>
                <div
                  class={semantic.cls("extra", `${prefix()}-extra`)}
                  style={semantic.sty("extra")}
                >
                  {props.extra}
                </div>
              </Show>
              <Show when={closePlacement() === "end"}>{renderCloseBtn()}</Show>
            </div>
          </div>
        </Show>

        <div class={semantic.cls("body", `${prefix()}-body`)} style={semantic.sty("body")}>
          <Show when={!props.loading} fallback={<Skeleton active />}>
            {!shouldDestroy() || rendered() ? props.children : null}
          </Show>
        </div>

        <Show when={props.footer !== undefined}>
          <div class={semantic.cls("footer", `${prefix()}-footer`)} style={semantic.sty("footer")}>
            {props.footer}
          </div>
        </Show>
      </div>
    </NoFormStyle>
  );

  const zStyle = (): JSX.CSSProperties | undefined =>
    props.zIndex !== undefined ? { "z-index": props.zIndex } : undefined;

  const portalMount = () => {
    if (typeof props.getContainer === "function") return props.getContainer();
    if (props.getContainer) return props.getContainer;
    return config().getPopupContainer?.();
  };

  const handleDialogCancel = (e: Event) => {
    e.preventDefault();
    if (!keyboard()) return;
    if (openDrawerStack[openDrawerStack.length - 1] !== drawerId) return;
    props.onClose?.(e);
  };

  const handleDialogMouseDown = (e: MouseEvent) => {
    mouseDownInsidePanel = Boolean(dialogRef && e.target !== dialogRef);
  };

  const handleDialogClick = (e: MouseEvent) => {
    const clickedBackdrop = Boolean(dialogRef && e.target === dialogRef);
    const blocked = mouseDownInsidePanel;
    mouseDownInsidePanel = false;
    if (!clickedBackdrop || blocked || !maskClosable()) return;
    props.onClose?.(e);
  };

  const isRtl = () => config().direction === "rtl";

  return (
    <DrawerContext value={drawerCtx}>
      <Show when={rendered() || props.open}>
        <Show
          when={useNativeDialog()}
          fallback={
            <Show
              when={!isInlineContainer()}
              fallback={
                <div
                  data-entering={entering() ? "" : undefined}
                  class={semantic.cls(
                    "root",
                    prefix(),
                    `${prefix()}-inline`,
                    `${prefix()}-${placement()}`,
                    props.open && `${prefix()}-open`,
                    maskBlur() && `${prefix()}-mask-blur`,
                    isRtl() && `${prefix()}-rtl`,
                    props.rootClass
                  )}
                  style={semantic.sty("root", zStyle(), props.rootStyle)}
                  role="dialog"
                  aria-modal={maskEnabled() ? "true" : undefined}
                  aria-labelledby={props.title !== undefined ? titleId : undefined}
                  aria-label={props.title === undefined ? locale().ariaLabel : undefined}
                  inert={!props.open ? true : undefined}
                >
                  <Show when={maskEnabled()}>
                    <div
                      class={semantic.cls("mask", `${prefix()}-mask`)}
                      style={semantic.sty("mask")}
                      onClick={(e) => {
                        if (maskClosable()) props.onClose?.(e);
                      }}
                    />
                  </Show>
                  <div
                    class={semantic.cls("wrapper", `${prefix()}-wrapper`)}
                    style={semantic.sty("wrapper")}
                  >
                    {renderPanelContent()}
                  </div>
                </div>
              }
            >
              <Portal mount={portalMount()}>
                <div
                  data-entering={entering() ? "" : undefined}
                  class={semantic.cls(
                    "root",
                    prefix(),
                    `${prefix()}-portal`,
                    isCustomContainer() && `${prefix()}-inline`,
                    `${prefix()}-${placement()}`,
                    props.open && `${prefix()}-open`,
                    maskBlur() && !parentDrawer && `${prefix()}-mask-blur`,
                    isRtl() && `${prefix()}-rtl`,
                    props.rootClass
                  )}
                  style={semantic.sty("root", zStyle(), props.rootStyle)}
                  role="dialog"
                  aria-modal={maskEnabled() ? "true" : undefined}
                  aria-labelledby={props.title !== undefined ? titleId : undefined}
                  aria-label={props.title === undefined ? locale().ariaLabel : undefined}
                  inert={!props.open ? true : undefined}
                >
                  <Show when={maskEnabled()}>
                    <div
                      class={cx(
                        semantic.cls("mask", `${prefix()}-mask`),
                        parentDrawer && `${prefix()}-mask-nested`
                      )}
                      style={semantic.sty("mask")}
                      onClick={(e) => {
                        if (maskClosable()) props.onClose?.(e);
                      }}
                    />
                  </Show>
                  <div
                    class={semantic.cls("wrapper", `${prefix()}-wrapper`)}
                    style={semantic.sty("wrapper")}
                  >
                    {renderPanelContent()}
                  </div>
                </div>
              </Portal>
            </Show>
          }
        >
          <dialog
            ref={dialogRef}
            data-entering={entering() ? "" : undefined}
            class={semantic.cls(
              "root",
              prefix(),
              `${prefix()}-dialog`,
              `${prefix()}-${placement()}`,
              props.open && `${prefix()}-open`,
              parentDrawer && `${prefix()}-nested`,
              maskBlur() && !parentDrawer && `${prefix()}-mask-blur`,
              isRtl() && `${prefix()}-rtl`,
              props.rootClass
            )}
            style={semantic.sty("root", zStyle(), props.rootStyle)}
            aria-labelledby={props.title !== undefined ? titleId : undefined}
            aria-label={props.title === undefined ? locale().ariaLabel : undefined}
            onCancel={handleDialogCancel}
            onMouseDown={handleDialogMouseDown}
            onClick={handleDialogClick}
          >
            {renderPanelContent()}
          </dialog>
        </Show>
      </Show>
    </DrawerContext>
  );
}

export default Drawer;
