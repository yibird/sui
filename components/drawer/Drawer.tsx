import { createEffect, createMemo, createSignal, Show, untrack, type ParentProps } from "solid-js";
import { Portal, type JSX } from "@solidjs/web";
import {
  CloseIcon,
  closeTopLayer,
  isBrowser,
  resolveSemantic,
  toPx,
  type SemanticProps,
} from "_utils/index";
import { useComponentConfig, useConfig } from "_hooks/useConfig";
import { useLocale } from "_hooks/useLocale";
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
    };

export interface DrawerProps extends ParentProps, SemanticProps<DrawerSlots> {
  prefixCls?: string;
  open?: boolean;
  title?: JSX.Element;
  extra?: JSX.Element;
  footer?: JSX.Element;
  placement?: DrawerPlacement;
  size?: "default" | "large";
  width?: number | string;
  height?: number | string;
  closable?: DrawerClosableConfig;
  closeIcon?: JSX.Element;
  mask?: boolean;
  maskClosable?: boolean;
  keyboard?: boolean;
  zIndex?: number;
  destroyOnHidden?: boolean;
  destroyOnClose?: boolean;
  loading?: boolean;
  getContainer?: HTMLElement | (() => HTMLElement) | false;
  onClose?: (e: MouseEvent | KeyboardEvent | Event) => void;
  afterOpenChange?: (open: boolean) => void;
}

export function Drawer(props: DrawerProps) {
  const config = useConfig();
  const cfgPart = useComponentConfig("drawer");
  const locale = useLocale("Drawer");
  const semantic = resolveSemantic(cfgPart, () => props);
  const prefix = () => config().getPrefixCls("drawer", props.prefixCls);

  const placement = (): DrawerPlacement => props.placement ?? "right";
  const isHorizontal = () => placement() === "left" || placement() === "right";
  const maskEnabled = () => props.mask !== false;
  const maskClosable = () => props.maskClosable !== false;
  const keyboard = () => props.keyboard !== false;
  const closable = () => props.closable !== false && props.closeIcon !== null;
  // Authentic Ant Design 5 default: close × button placed at START before title!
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

  const isInlineContainer = () => props.getContainer === false;
  const isCustomContainer = () => Boolean(props.getContainer);
  const useNativeDialog = () => maskEnabled() && !isInlineContainer() && !isCustomContainer();

  const [rendered, setRendered] = createSignal(untrack(() => Boolean(props.open)));
  let dialogRef: HTMLDialogElement | undefined;

  // Authentic Ant Design 5 widths: 378px default, 736px large
  const panelSizeStyle = createMemo<JSX.CSSProperties>(() => {
    const defaultDim = props.size === "large" ? 736 : 378;
    if (isHorizontal()) {
      const w = toPx(props.width ?? defaultDim);
      return { width: w, "max-width": "min(100vw, 100%)" };
    }
    const h = toPx(props.height ?? defaultDim);
    return { height: h, "max-height": "min(100vh, 100%)" };
  });

  createEffect(
    () => ({ open: Boolean(props.open), native: useNativeDialog() }),
    ({ open, native }) => {
      if (!isBrowser) return;
      if (open) {
        setRendered(true);
        if (native && dialogRef) {
          dialogRef.removeAttribute("data-closing");
          if (!dialogRef.open && typeof dialogRef.showModal === "function") {
            dialogRef.showModal();
          } else if (!dialogRef.open) {
            dialogRef.setAttribute("open", "");
          }
          props.afterOpenChange?.(true);
        } else {
          props.afterOpenChange?.(true);
        }
      } else {
        if (native && dialogRef && dialogRef.open) {
          if (typeof dialogRef.close === "function") {
            closeTopLayer(dialogRef).then(() => {
              if (!props.open) {
                props.afterOpenChange?.(false);
                if (shouldDestroy()) setRendered(false);
              }
            });
          } else {
            dialogRef.removeAttribute("open");
            props.afterOpenChange?.(false);
            if (shouldDestroy()) setRendered(false);
          }
        } else if (untrack(() => rendered())) {
          props.afterOpenChange?.(false);
          if (shouldDestroy()) {
            const timer = window.setTimeout(() => {
              if (!props.open) setRendered(false);
            }, 260);
            return () => window.clearTimeout(timer);
          }
        }
      }
    }
  );

  createEffect(
    () => ({ open: Boolean(props.open), native: useNativeDialog(), kb: keyboard() }),
    ({ open, native, kb }) => {
      if (!isBrowser || !open || native || !kb) return;
      const onKey = (e: KeyboardEvent) => {
        if (e.key === "Escape") {
          props.onClose?.(e);
        }
      };
      document.addEventListener("keydown", onKey);
      return () => document.removeEventListener("keydown", onKey);
    }
  );

  const renderCloseBtn = () => (
    <Show when={closable()}>
      <button
        type="button"
        class={semantic.cls(
          "close",
          `${prefix()}-close`,
          closePlacement() === "end" && `${prefix()}-close-end`
        )}
        style={semantic.sty("close")}
        aria-label={locale().close}
        onClick={(e) => props.onClose?.(e)}
      >
        {closeIconNode()}
      </button>
    </Show>
  );

  const renderPanelContent = () => (
    <div
      class={semantic.cls(
        "content",
        `${prefix()}-content`,
        `${prefix()}-content-${placement()}`
      )}
      style={semantic.sty("content", panelSizeStyle())}
    >
      <Show when={props.title !== undefined || props.extra !== undefined || closable()}>
        <div
          class={semantic.cls("header", `${prefix()}-header`)}
          style={semantic.sty("header")}
        >
          <div class={`${prefix()}-header-title`}>
            <Show when={closePlacement() === "start"}>{renderCloseBtn()}</Show>
            <Show when={props.title !== undefined}>
              <h2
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
        <Show
          when={!props.loading}
          fallback={
            <div class={`${prefix()}-skeleton`} aria-busy="true">
              <div class={`${prefix()}-skeleton-line`} style={{ width: "45%" }} />
              <div class={`${prefix()}-skeleton-line`} style={{ width: "90%" }} />
              <div class={`${prefix()}-skeleton-line`} style={{ width: "78%" }} />
            </div>
          }
        >
          {!shouldDestroy() || rendered() ? props.children : null}
        </Show>
      </div>

      <Show when={props.footer !== undefined}>
        <div
          class={semantic.cls("footer", `${prefix()}-footer`)}
          style={semantic.sty("footer")}
        >
          {props.footer}
        </div>
      </Show>
    </div>
  );

  const zStyle = (): JSX.CSSProperties | undefined =>
    props.zIndex !== undefined ? { "z-index": props.zIndex } : undefined;

  const portalMount = () => {
    if (typeof props.getContainer === "function") return props.getContainer();
    if (props.getContainer) return props.getContainer;
    return config().getPopupContainer?.();
  };

  const handleDialogCancel = (e: Event) => {
    if (!keyboard()) {
      e.preventDefault();
      return;
    }
    e.preventDefault();
    props.onClose?.(e);
  };

  const handleDialogClick = (e: MouseEvent) => {
    if (!maskClosable() || !dialogRef) return;
    if (e.target === dialogRef) {
      props.onClose?.(e);
    }
  };

  return (
    <Show when={rendered() || props.open}>
      <Show
        when={useNativeDialog()}
        fallback={
          <Show
            when={!isInlineContainer()}
            fallback={
              <div
                class={semantic.cls(
                  "root",
                  prefix(),
                  `${prefix()}-inline`,
                  `${prefix()}-${placement()}`,
                  props.open && `${prefix()}-open`
                )}
                style={semantic.sty("root", zStyle())}
                role="dialog"
                aria-modal={maskEnabled() ? "true" : undefined}
                aria-label={typeof props.title === "string" ? props.title : locale().ariaLabel}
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
                class={semantic.cls(
                  "root",
                  prefix(),
                  `${prefix()}-portal`,
                  isCustomContainer() && `${prefix()}-inline`,
                  `${prefix()}-${placement()}`,
                  props.open && `${prefix()}-open`
                )}
                style={semantic.sty("root", zStyle())}
                role="dialog"
                aria-modal={maskEnabled() ? "true" : undefined}
                aria-label={typeof props.title === "string" ? props.title : locale().ariaLabel}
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
            </Portal>
          </Show>
        }
      >
        <dialog
          ref={dialogRef}
          class={semantic.cls(
            "root",
            prefix(),
            `${prefix()}-dialog`,
            `${prefix()}-${placement()}`,
            props.open && `${prefix()}-open`
          )}
          style={semantic.sty("root", zStyle())}
          aria-label={typeof props.title === "string" ? props.title : locale().ariaLabel}
          onCancel={handleDialogCancel}
          onClick={handleDialogClick}
        >
          {renderPanelContent()}
        </dialog>
      </Show>
    </Show>
  );
}

export default Drawer;
