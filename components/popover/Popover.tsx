import { createEffect, createMemo, createSignal, Show, untrack, type ParentProps } from "solid-js";
import type { JSX } from "@solidjs/web";
import { isBrowser, resolveSemantic, type SemanticProps } from "_utils/index";
import { useComponentConfig, useConfig } from "_hooks/useConfig";
import { Popup, type PopupPlacement, type PopupTrigger } from "../_internal/Popup";
import "./style/index.less";

export type PopoverSlots = "root" | "container" | "title" | "content" | "arrow";

export interface PopoverProps extends ParentProps, SemanticProps<PopoverSlots> {
  title?: JSX.Element | (() => JSX.Element);
  content?: JSX.Element | (() => JSX.Element);
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  placement?: PopupPlacement;
  motion?: "zoom" | "slide";
  trigger?: PopupTrigger | PopupTrigger[];
  arrow?: boolean | { pointAtCenter?: boolean };
  mouseEnterDelay?: number;
  mouseLeaveDelay?: number;
  destroyOnHidden?: boolean;
  zIndex?: number;
  getPopupContainer?: (triggerNode?: HTMLElement) => HTMLElement;
  overlayClassName?: string;
  overlayStyle?: JSX.CSSProperties;
}

const isValidContent = (v: unknown) => v !== undefined && v !== null && v !== "" && v !== false;

export function Popover(props: PopoverProps) {
  const config = useConfig();
  const cfgPart = useComponentConfig("popover");
  const semantic = resolveSemantic(cfgPart, () => props);
  const prefix = () => config().getPrefixCls("popover");

  let triggerRef: HTMLSpanElement | undefined;
  let innerRef: HTMLDivElement | undefined;

  const resolvedTitle = createMemo(() => {
    const t = props.title;
    return typeof t === "function" ? (t as () => JSX.Element)() : t;
  });
  const resolvedContent = createMemo(() => {
    const c = props.content;
    return typeof c === "function" ? (c as () => JSX.Element)() : c;
  });

  const hasContent = createMemo(() => {
    const t = resolvedTitle();
    const c = resolvedContent();
    return isValidContent(t) || isValidContent(c);
  });

  const triggerList = createMemo<PopupTrigger[]>(() => {
    const t = props.trigger ?? "hover";
    return Array.isArray(t) ? t : [t];
  });
  const hasHover = createMemo(() => triggerList().includes("hover"));
  const hasClick = createMemo(() => triggerList().includes("click"));
  const hasFocus = createMemo(() => triggerList().includes("focus"));
  const isMultiTrigger = createMemo(
    () => triggerList().length > 1 && !triggerList().includes("contextMenu")
  );

  // Separate sources so combined triggers like ["hover", "click"] let click pin open without closing on hover-leave
  const [clickOpen, setClickOpen] = createSignal(untrack(() => Boolean(props.defaultOpen)));
  const [hoverOpen, setHoverOpen] = createSignal(false);
  const [focusOpen, setFocusOpen] = createSignal(false);

  const combinedOpen = createMemo(
    () => hasContent() && (clickOpen() || hoverOpen() || focusOpen())
  );

  const popupOpen = () => {
    if (!hasContent()) return false;
    if (props.open !== undefined) return props.open;
    if (isMultiTrigger()) return combinedOpen();
    return undefined;
  };

  const closeAllSources = () => {
    setClickOpen(false);
    setHoverOpen(false);
    setFocusOpen(false);
  };

  createEffect(
    () => ({ next: combinedOpen(), multi: isMultiTrigger(), controlled: props.open !== undefined }),
    ({ next, multi, controlled }) => {
      if (multi && !controlled) {
        props.onOpenChange?.(next);
      }
    },
    { defer: true }
  );

  const handleOutsidePointerDown = (e: Event) => {
    const target = e.target as Node | null;
    if (!target) return;
    const popupCls = config().getPrefixCls("popup");
    const trigContainer = triggerRef?.closest(`.${popupCls}-trigger-wrap`) ?? triggerRef;
    const overlayContainer = innerRef?.closest(`.${popupCls}`) ?? innerRef;
    if (trigContainer?.contains(target) || overlayContainer?.contains(target)) return;
    closeAllSources();
  };

  const handleMultiEscape = (e: KeyboardEvent) => {
    if (e.key === "Escape") closeAllSources();
  };

  createEffect(
    () => isMultiTrigger() && props.open === undefined && combinedOpen(),
    (active) => {
      if (!isBrowser || !active) return;
      document.addEventListener("pointerdown", handleOutsidePointerDown, true);
      document.addEventListener("mousedown", handleOutsidePointerDown, true);
      document.addEventListener("keydown", handleMultiEscape);
      return () => {
        document.removeEventListener("pointerdown", handleOutsidePointerDown, true);
        document.removeEventListener("mousedown", handleOutsidePointerDown, true);
        document.removeEventListener("keydown", handleMultiEscape);
      };
    }
  );

  const handlePopupOpenChange = (next: boolean) => {
    if (!isMultiTrigger() || props.open !== undefined) {
      props.onOpenChange?.(next);
      return;
    }
    if (hasHover()) {
      setHoverOpen(next);
    }
  };

  const triggerNode = () => (
    <Show when={isMultiTrigger()} fallback={props.children}>
      <span
        ref={(el) => {
          triggerRef = el;
        }}
        style={{
          display: "inline-flex",
          "align-items": "center",
          "max-width": "100%",
          "min-width": 0,
        }}
        onClick={() => {
          if (!hasContent() || !hasClick()) return;
          if (props.open !== undefined) {
            props.onOpenChange?.(!props.open);
            return;
          }
          if (clickOpen()) {
            setClickOpen(false);
            setHoverOpen(false);
            setFocusOpen(false);
          } else {
            setClickOpen(true);
          }
        }}
        onFocusIn={() => {
          if (!hasContent() || !hasFocus()) return;
          if (props.open !== undefined) {
            props.onOpenChange?.(true);
            return;
          }
          setFocusOpen(true);
        }}
        onFocusOut={(e) => {
          if (!hasFocus()) return;
          const rel = e.relatedTarget as Node | null;
          const popupCls = config().getPrefixCls("popup");
          const trigContainer = triggerRef?.closest(`.${popupCls}-trigger-wrap`) ?? triggerRef;
          const overlayContainer = innerRef?.closest(`.${popupCls}`) ?? innerRef;
          if (rel && (trigContainer?.contains(rel) || overlayContainer?.contains(rel))) return;
          window.setTimeout(() => {
            const active = document.activeElement;
            if (active && (trigContainer?.contains(active) || overlayContainer?.contains(active))) {
              return;
            }
            if (props.open !== undefined) {
              props.onOpenChange?.(false);
            } else {
              setFocusOpen(false);
            }
          }, 0);
        }}
      >
        {props.children}
      </span>
    </Show>
  );

  return (
    <Popup
      open={popupOpen()}
      defaultOpen={isMultiTrigger() ? undefined : props.defaultOpen}
      onOpenChange={handlePopupOpenChange}
      placement={props.placement ?? "top"}
      motion={props.motion ?? "zoom"}
      trigger={isMultiTrigger() ? (hasHover() ? "hover" : "focus") : (props.trigger ?? "hover")}
      arrow={props.arrow !== false ? (typeof props.arrow === "object" ? props.arrow : true) : false}
      arrowClass={semantic.cls("arrow", `${prefix()}-arrow`)}
      arrowStyle={semantic.sty("arrow")}
      arrowBg="var(--s-color-bg-elevated)"
      mouseEnterDelay={props.mouseEnterDelay ?? 0.1}
      mouseLeaveDelay={props.mouseLeaveDelay ?? 0.1}
      destroyOnHidden={props.destroyOnHidden}
      zIndex={props.zIndex}
      getPopupContainer={props.getPopupContainer}
      disabled={!hasContent()}
      role="dialog"
      overlayClass={semantic.cls("root", prefix(), props.overlayClassName)}
      overlayStyle={semantic.sty("root", props.overlayStyle)}
      overlay={() => (
        <div
          ref={(el) => {
            innerRef = el;
          }}
          class={semantic.cls("container", `${prefix()}-inner`)}
          style={semantic.sty("container")}
        >
          <Show when={resolvedTitle() !== undefined && resolvedTitle() !== null}>
            <div class={semantic.cls("title", `${prefix()}-title`)} style={semantic.sty("title")}>
              {resolvedTitle()}
            </div>
          </Show>
          <Show when={resolvedContent() !== undefined && resolvedContent() !== null}>
            <div
              class={semantic.cls("content", `${prefix()}-inner-content`)}
              style={semantic.sty("content")}
            >
              {resolvedContent()}
            </div>
          </Show>
        </div>
      )}
    >
      {triggerNode()}
    </Popup>
  );
}

export default Popover;
