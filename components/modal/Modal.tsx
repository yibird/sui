import {
  createEffect,
  createMemo,
  createSignal,
  createUniqueId,
  onSettled,
  Show,
  untrack,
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
  type ComponentStyleConfig,
  type SemanticProps,
} from "_utils/index";
import { useConfig } from "_hooks/useConfig";
import { useLocale } from "_hooks/useLocale";
import { Button, type ButtonProps, type ButtonType } from "../button";
import { NoFormStyle } from "../form/context";
import { Skeleton } from "../skeleton";
import "./style/index.less";

export type ModalSlots =
  | "root"
  | "mask"
  | "container"
  | "wrapper"
  | "header"
  | "title"
  | "body"
  | "footer"
  | "close";

export type ModalBreakpoint = "xs" | "sm" | "md" | "lg" | "xl" | "xxl";

export type ModalWidth = number | string | Partial<Record<ModalBreakpoint, number | string>>;

export type ModalClosableConfig =
  | boolean
  | {
      closeIcon?: JSX.Element;
      disabled?: boolean;
      "aria-label"?: string;
    };

export type ModalMaskConfig =
  | boolean
  | {
      enabled?: boolean;
      blur?: boolean;
      closable?: boolean;
    };

export type ModalFooterExtra = {
  OkBtn: () => JSX.Element;
  CancelBtn: () => JSX.Element;
};

export interface ModalProps extends ParentProps, SemanticProps<ModalSlots> {
  open?: boolean;
  title?: JSX.Element;
  footer?: JSX.Element | null | ((originNode: JSX.Element, extra: ModalFooterExtra) => JSX.Element);
  width?: ModalWidth;
  centered?: boolean;
  closable?: ModalClosableConfig;
  closeIcon?: JSX.Element;
  okText?: JSX.Element;
  okType?: ButtonType;
  okButtonProps?: ButtonProps;
  confirmLoading?: boolean;
  cancelText?: JSX.Element;
  cancelButtonProps?: ButtonProps;
  mask?: ModalMaskConfig;
  maskClosable?: boolean;
  keyboard?: boolean;
  loading?: boolean;
  destroyOnHidden?: boolean;
  forceRender?: boolean;
  scrollLock?: boolean;
  modalRender?: (node: JSX.Element) => JSX.Element;
  afterClose?: () => void;
  afterOpenChange?: (open: boolean) => void;
  zIndex?: number;
  getContainer?: false | HTMLElement | (() => HTMLElement);
  wrapClassName?: string;
  rootClass?: string;
  rootStyle?: JSX.CSSProperties;
  "aria-label"?: string;
  onOk?: (e: MouseEvent) => void | Promise<unknown>;
  onCancel?: (e: MouseEvent | KeyboardEvent) => void;
}

const BREAKPOINT_MIN_WIDTHS: Array<[ModalBreakpoint, number]> = [
  ["xxl", 1600],
  ["xl", 1200],
  ["lg", 992],
  ["md", 768],
  ["sm", 576],
  ["xs", 0],
];

interface MousePosition {
  x: number;
  y: number;
}

const openModalStack: string[] = [];
let bodyLockCount = 0;
let prevBodyOverflow = "";
let mousePosition: MousePosition | null = null;
let mousePosTimer: number | undefined;

if (isBrowser) {
  document.addEventListener(
    "click",
    (e: MouseEvent) => {
      if (e.detail === 0 && e.clientX === 0 && e.clientY === 0) return;
      mousePosition = { x: e.pageX, y: e.pageY };
      if (mousePosTimer !== undefined) window.clearTimeout(mousePosTimer);
      mousePosTimer = window.setTimeout(() => {
        mousePosition = null;
        mousePosTimer = undefined;
      }, 100);
    },
    true
  );
}

function resolveResponsiveWidth(width: ModalWidth | undefined, vw: number): string {
  if (width === undefined) return "520px";
  if (typeof width === "number" || typeof width === "string") {
    return toPx(width) ?? "520px";
  }
  for (const [bp, minW] of BREAKPOINT_MIN_WIDTHS) {
    if (vw >= minW && width[bp] !== undefined) {
      return toPx(width[bp]) ?? "520px";
    }
  }
  for (let i = BREAKPOINT_MIN_WIDTHS.length - 1; i >= 0; i--) {
    const bp = BREAKPOINT_MIN_WIDTHS[i][0];
    if (width[bp] !== undefined) {
      return toPx(width[bp]) ?? "520px";
    }
  }
  return "520px";
}

function callButtonOnClick(handler: ButtonProps["onClick"] | undefined, e: MouseEvent) {
  if (typeof handler === "function") {
    (handler as (ev: MouseEvent) => void)(e);
  }
}

function openNativeDialog(el: HTMLDialogElement) {
  el.removeAttribute("data-closing");
  if (!el.open && typeof el.showModal === "function") {
    el.showModal();
  } else if (!el.open) {
    el.setAttribute("open", "");
  }
}

export function ModalBase(props: ModalProps) {
  const config = useConfig();
  const cfgPart = () =>
    (config().components as Partial<Record<string, ComponentStyleConfig<ModalSlots>>>).modal;
  const locale = useLocale("Modal");
  const semantic = resolveSemantic(cfgPart, () => props);
  const prefix = () => config().getPrefixCls("modal");
  const modalId = createUniqueId();
  const titleId = `${modalId}-title`;

  const maskEnabled = () => {
    if (props.mask === false) return false;
    if (typeof props.mask === "object" && props.mask.enabled === false) return false;
    return true;
  };
  const maskBlur = () => (typeof props.mask === "object" ? props.mask.blur !== false : true);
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
  const closeAriaLabel = () => {
    if (typeof props.closable === "object" && props.closable["aria-label"]) {
      return props.closable["aria-label"];
    }
    return locale().close;
  };
  const closeIconNode = () => {
    if (props.closeIcon !== undefined) return props.closeIcon;
    if (typeof props.closable === "object" && props.closable.closeIcon !== undefined) {
      return props.closable.closeIcon;
    }
    return <CloseIcon size={16} />;
  };

  const isInlineContainer = () => props.getContainer === false;
  const isCustomContainer = () => Boolean(props.getContainer);
  const useNativeDialog = () => maskEnabled() && !isInlineContainer() && !isCustomContainer();
  const shouldScrollLock = () =>
    props.scrollLock !== false && maskEnabled() && !isInlineContainer() && !isCustomContainer();

  const [rendered, setRendered] = createSignal(
    untrack(() => Boolean(props.open || props.forceRender))
  );
  const [entering, setEntering] = createSignal(false);
  const [transformOrigin, setTransformOrigin] = createSignal<string | undefined>(undefined);
  const [viewportWidth, setViewportWidth] = createSignal(isBrowser ? window.innerWidth : 1024);

  let dialogRef: HTMLDialogElement | undefined;
  let wrapperRef: HTMLDivElement | undefined;
  let containerRef: HTMLDivElement | undefined;
  let lastFocused: HTMLElement | null = null;
  let lockedScroll = false;
  let mouseDownOnBackdrop = false;
  let enterRaf1: number | undefined;
  let enterRaf2: number | undefined;
  let afterOpenTimer: number | undefined;

  const cancelEnterTimers = () => {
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

  const isResponsiveWidth = createMemo(
    () => typeof props.width === "object" && props.width !== null
  );

  createEffect(
    () => isResponsiveWidth(),
    (responsive) => {
      if (!isBrowser || !responsive) return;
      const onResize = () => setViewportWidth(window.innerWidth);
      setViewportWidth(window.innerWidth);
      window.addEventListener("resize", onResize);
      return () => window.removeEventListener("resize", onResize);
    }
  );

  const resolvedWidth = createMemo(() => resolveResponsiveWidth(props.width, viewportWidth()));

  const unlockScroll = () => {
    if (!lockedScroll || !isBrowser) return;
    lockedScroll = false;
    bodyLockCount = Math.max(0, bodyLockCount - 1);
    if (bodyLockCount === 0) {
      document.body.style.overflow = prevBodyOverflow;
    }
  };

  onSettled(() => () => {
    cancelEnterTimers();
    unlockScroll();
    const idx = openModalStack.indexOf(modalId);
    if (idx >= 0) openModalStack.splice(idx, 1);
  });

  const finishClose = () => {
    if (props.open) return;
    props.afterOpenChange?.(false);
    props.afterClose?.();
    if (props.destroyOnHidden && !props.forceRender) {
      setRendered(false);
    }
    setTransformOrigin(undefined);
    const prev = lastFocused;
    lastFocused = null;
    prev?.focus?.();
  };

  createEffect(
    () => ({ open: Boolean(props.open), native: useNativeDialog(), lock: shouldScrollLock() }),
    ({ open, native, lock }) => {
      if (!isBrowser) return;
      if (open) {
        cancelEnterTimers();
        const clickPos = mousePosition;
        if (!openModalStack.includes(modalId)) openModalStack.push(modalId);
        if (lock && !lockedScroll) {
          if (bodyLockCount === 0) prevBodyOverflow = document.body.style.overflow;
          bodyLockCount++;
          document.body.style.overflow = "hidden";
          lockedScroll = true;
        }
        if (!lastFocused) {
          lastFocused =
            document.activeElement instanceof HTMLElement ? document.activeElement : null;
        }
        setTransformOrigin(undefined);
        setEntering(true);
        setRendered(true);
        if (native) {
          if (dialogRef) {
            openNativeDialog(dialogRef);
          } else {
            queueMicrotask(() => {
              if (props.open && dialogRef) {
                openNativeDialog(dialogRef);
              }
            });
          }
        }
        enterRaf1 = window.requestAnimationFrame(() => {
          enterRaf1 = undefined;
          if (!untrack(() => Boolean(props.open))) return;
          if (native && dialogRef && !dialogRef.open) {
            openNativeDialog(dialogRef);
          }
          if (clickPos && containerRef && containerRef.offsetWidth > 0) {
            const rect = containerRef.getBoundingClientRect();
            const unscaledLeft =
              rect.left + rect.width / 2 - containerRef.offsetWidth / 2 + window.scrollX;
            const unscaledTop =
              rect.top + rect.height / 2 - containerRef.offsetHeight / 2 + window.scrollY;
            const originX = Math.round(clickPos.x - unscaledLeft);
            const originY = Math.round(clickPos.y - unscaledTop);
            setTransformOrigin(`${originX}px ${originY}px`);
          } else {
            setTransformOrigin(undefined);
          }
          enterRaf2 = window.requestAnimationFrame(() => {
            enterRaf2 = undefined;
            if (!untrack(() => Boolean(props.open))) return;
            setEntering(false);
            const motionOff =
              prefersReducedMotion() ||
              Boolean((dialogRef ?? containerRef)?.closest('[data-motion="off"]'));
            if (motionOff) {
              props.afterOpenChange?.(true);
            } else {
              afterOpenTimer = window.setTimeout(() => {
                afterOpenTimer = undefined;
                if (untrack(() => Boolean(props.open))) {
                  props.afterOpenChange?.(true);
                }
              }, 200);
            }
          });
        });
        return () => {
          cancelEnterTimers();
        };
      }

      cancelEnterTimers();
      setEntering(false);
      const idx = openModalStack.indexOf(modalId);
      if (idx >= 0) openModalStack.splice(idx, 1);
      unlockScroll();

      if (native && dialogRef && dialogRef.open) {
        if (typeof dialogRef.close === "function") {
          void closeTopLayer(dialogRef).then(finishClose);
        } else {
          dialogRef.removeAttribute("open");
          finishClose();
        }
      } else if (untrack(() => rendered())) {
        const timer = window.setTimeout(finishClose, 200);
        return () => window.clearTimeout(timer);
      }
    }
  );

  // Escape handler for non-native (inline / custom container / maskless) modals
  createEffect(
    () => ({ open: Boolean(props.open), native: useNativeDialog(), kb: keyboard() }),
    ({ open, native, kb }) => {
      if (!isBrowser || !open || native || !kb) return;
      const onKey = (e: KeyboardEvent) => {
        if (e.key === "Escape" && openModalStack[openModalStack.length - 1] === modalId) {
          e.preventDefault();
          e.stopPropagation();
          props.onCancel?.(e);
        }
      };
      document.addEventListener("keydown", onKey, true);
      return () => document.removeEventListener("keydown", onKey, true);
    }
  );

  const handleDialogCancel = (e: Event) => {
    e.preventDefault();
    if (!keyboard()) return;
    if (openModalStack[openModalStack.length - 1] !== modalId) return;
    props.onCancel?.(e as KeyboardEvent);
  };

  const handleBackdropMouseDown = (e: MouseEvent) => {
    mouseDownOnBackdrop = e.target === e.currentTarget || e.target === wrapperRef;
  };

  const handleBackdropClick = (e: MouseEvent) => {
    const clickedBackdrop = e.target === e.currentTarget || e.target === wrapperRef;
    const valid = clickedBackdrop && mouseDownOnBackdrop;
    mouseDownOnBackdrop = false;
    if (!valid || !maskClosable()) return;
    props.onCancel?.(e);
  };

  const CancelBtn = () => (
    <Button
      {...props.cancelButtonProps}
      onClick={(e) => {
        callButtonOnClick(props.cancelButtonProps?.onClick, e);
        props.onCancel?.(e);
      }}
    >
      {props.cancelText ?? locale().cancelText}
    </Button>
  );

  const OkBtn = () => (
    <Button
      {...props.okButtonProps}
      type={props.okButtonProps?.type ?? props.okType ?? "primary"}
      loading={Boolean(props.confirmLoading || props.okButtonProps?.loading)}
      onClick={(e) => {
        callButtonOnClick(props.okButtonProps?.onClick, e);
        props.onOk?.(e);
      }}
    >
      {props.okText ?? locale().okText}
    </Button>
  );

  const defaultFooter = () => (
    <>
      <CancelBtn />
      <OkBtn />
    </>
  );

  const renderedFooter = () => {
    const f = props.footer;
    if (f === null) return null;
    if (f === undefined) return defaultFooter();
    if (typeof f === "function") return f(defaultFooter(), { OkBtn, CancelBtn });
    return f;
  };

  const renderContainer = () => {
    const node = (
      <div
        ref={(el) => {
          containerRef = el;
        }}
        class={semantic.cls("container", `${prefix()}-container`)}
        style={semantic.sty("container", {
          width: resolvedWidth(),
          ...(transformOrigin() ? { "transform-origin": transformOrigin() } : {}),
        })}
      >
        <Show when={closable()}>
          <button
            type="button"
            disabled={closeDisabled()}
            class={semantic.cls(
              "close",
              `${prefix()}-close`,
              closeDisabled() && `${prefix()}-close-disabled`
            )}
            style={semantic.sty("close")}
            aria-label={closeAriaLabel()}
            onClick={(e) => {
              if (!closeDisabled()) props.onCancel?.(e);
            }}
          >
            {closeIconNode()}
          </button>
        </Show>

        <Show when={props.title !== undefined}>
          <div class={semantic.cls("header", `${prefix()}-header`)} style={semantic.sty("header")}>
            <h2
              id={titleId}
              class={semantic.cls("title", `${prefix()}-title`)}
              style={semantic.sty("title")}
            >
              {props.title}
            </h2>
          </div>
        </Show>

        <div class={semantic.cls("body", `${prefix()}-body`)} style={semantic.sty("body")}>
          <Show when={!props.loading} fallback={<Skeleton active />}>
            {!props.destroyOnHidden || rendered() ? props.children : null}
          </Show>
        </div>

        <Show when={props.footer !== null}>
          <div class={semantic.cls("footer", `${prefix()}-footer`)} style={semantic.sty("footer")}>
            {renderedFooter()}
          </div>
        </Show>
      </div>
    );
    return (
      <NoFormStyle override status>
        {props.modalRender ? props.modalRender(node) : node}
      </NoFormStyle>
    );
  };

  const renderMaskAndWrapper = () => (
    <>
      <Show when={maskEnabled()}>
        <div
          class={semantic.cls("mask", `${prefix()}-mask`, maskBlur() && `${prefix()}-mask-blur`)}
          style={semantic.sty("mask")}
          onMouseDown={handleBackdropMouseDown}
          onClick={handleBackdropClick}
        />
      </Show>
      <div
        ref={(el) => {
          wrapperRef = el;
        }}
        class={cx(
          semantic.cls(
            "wrapper",
            `${prefix()}-wrapper`,
            props.centered && `${prefix()}-wrapper-centered`
          ),
          props.wrapClassName
        )}
        style={semantic.sty("wrapper")}
        onMouseDown={handleBackdropMouseDown}
        onClick={handleBackdropClick}
      >
        {renderContainer()}
      </div>
    </>
  );

  const zStyle = (): JSX.CSSProperties => ({
    "z-index": props.zIndex ?? 1000,
  });

  const isRtl = () => config().direction === "rtl";

  const portalMount = () => {
    if (typeof props.getContainer === "function") return props.getContainer();
    if (props.getContainer) return props.getContainer;
    return config().getPopupContainer?.();
  };

  return (
    <Show when={rendered() || props.open || props.forceRender}>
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
                  props.open && `${prefix()}-open`,
                  !maskEnabled() && `${prefix()}-no-mask`,
                  isRtl() && `${prefix()}-rtl`,
                  props.rootClass
                )}
                style={semantic.sty("root", zStyle(), props.rootStyle)}
                role="dialog"
                aria-modal={maskEnabled() ? "true" : undefined}
                aria-label={props["aria-label"]}
                aria-labelledby={props.title !== undefined ? titleId : undefined}
                inert={!props.open ? true : undefined}
              >
                {renderMaskAndWrapper()}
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
                  props.open && `${prefix()}-open`,
                  !maskEnabled() && `${prefix()}-no-mask`,
                  isRtl() && `${prefix()}-rtl`,
                  props.rootClass
                )}
                style={semantic.sty("root", zStyle(), props.rootStyle)}
                role="dialog"
                aria-modal={maskEnabled() ? "true" : undefined}
                aria-label={props["aria-label"]}
                aria-labelledby={props.title !== undefined ? titleId : undefined}
                inert={!props.open ? true : undefined}
              >
                {renderMaskAndWrapper()}
              </div>
            </Portal>
          </Show>
        }
      >
        <dialog
          ref={(el) => {
            dialogRef = el;
          }}
          data-entering={entering() ? "" : undefined}
          role="dialog"
          aria-modal="true"
          class={semantic.cls(
            "root",
            prefix(),
            `${prefix()}-dialog`,
            props.open && `${prefix()}-open`,
            isRtl() && `${prefix()}-rtl`,
            props.rootClass
          )}
          style={semantic.sty("root", zStyle(), props.rootStyle)}
          aria-label={props["aria-label"]}
          aria-labelledby={props.title !== undefined ? titleId : undefined}
          onCancel={handleDialogCancel}
        >
          {renderMaskAndWrapper()}
        </dialog>
      </Show>
    </Show>
  );
}
