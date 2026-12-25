import { createSignal, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import {
  CheckCircleFilled,
  CloseCircleFilled,
  CloseIcon,
  ExclamationCircleFilled,
  InfoCircleFilled,
  prefersReducedMotion,
  resolveSemantic,
  type SemanticProps,
} from "_utils/index";
import { useComponentConfig, useConfig } from "_hooks/useConfig";
import { useLocale } from "_hooks/useLocale";
import "./style/index.less";

export type AlertSlots = "root" | "icon" | "content" | "title" | "description" | "action" | "close";

export type AlertType = "success" | "info" | "warning" | "error";
export type AlertVariant = "outlined" | "filled" | "borderless";

export interface AlertClosableConfig {
  closeIcon?: JSX.Element;
  disabled?: boolean;
  afterClose?: () => void;
  onClose?: (e: MouseEvent) => void;
  "aria-label"?: string;
}

export interface AlertProps extends SemanticProps<AlertSlots> {
  type?: AlertType;
  variant?: AlertVariant;
  role?: JSX.HTMLAttributes<HTMLDivElement>["role"];
  message?: JSX.Element;
  title?: JSX.Element;
  description?: JSX.Element;
  showIcon?: boolean;
  icon?: JSX.Element;
  closable?: boolean | AlertClosableConfig;
  closeIcon?: JSX.Element;
  closeText?: JSX.Element;
  banner?: boolean;
  action?: JSX.Element;
  onClose?: (e: MouseEvent) => void;
  afterClose?: () => void;
}

const DEFAULT_ICONS: Record<AlertType, () => JSX.Element> = {
  info: () => <InfoCircleFilled size="1em" />,
  success: () => <CheckCircleFilled size="1em" />,
  warning: () => <ExclamationCircleFilled size="1em" />,
  error: () => <CloseCircleFilled size="1em" />,
};

export function Alert(props: AlertProps) {
  const config = useConfig();
  const cfgPart = useComponentConfig("alert");
  const locale = useLocale("Alert");
  const semantic = resolveSemantic(cfgPart, () => props);
  const prefix = () => config().getPrefixCls("alert");

  const [closed, setClosed] = createSignal(false);
  const [closing, setClosing] = createSignal(false);
  let alertRef: HTMLDivElement | undefined;

  const type = (): AlertType => props.type ?? (props.banner ? "warning" : "info");
  const variant = (): AlertVariant => props.variant ?? "outlined";
  const showIcon = () => props.showIcon ?? Boolean(props.banner);
  const heading = () => props.title ?? props.message;
  const closableCfg = () => (typeof props.closable === "object" ? props.closable : undefined);
  const isClosable = () =>
    props.closable !== false && Boolean(props.closable || props.closeIcon || props.closeText);
  const isCloseDisabled = () => Boolean(closableCfg()?.disabled);

  const handleClose = (e: MouseEvent) => {
    if (isCloseDisabled()) return;
    props.onClose?.(e);
    closableCfg()?.onClose?.(e);
    if (e.defaultPrevented || closing()) return;
    setClosing(true);

    const finalize = () => {
      setClosed(true);
      props.afterClose?.();
      closableCfg()?.afterClose?.();
    };

    if (
      !alertRef ||
      prefersReducedMotion() ||
      alertRef.closest('[data-motion="off"]') ||
      typeof alertRef.getAnimations !== "function"
    ) {
      finalize();
      return;
    }

    requestAnimationFrame(() => {
      if (!alertRef) {
        finalize();
        return;
      }
      const anims = alertRef.getAnimations().filter((a) => a instanceof CSSTransition);
      if (anims.length === 0) {
        finalize();
        return;
      }
      Promise.race([
        Promise.allSettled(anims.map((a) => a.finished)),
        new Promise((r) => setTimeout(r, 300)),
      ]).then(finalize);
    });
  };

  const closeAriaLabel = () => {
    if (closableCfg()?.["aria-label"]) {
      return closableCfg()!["aria-label"];
    }
    return locale().close;
  };

  const closeIconNode = () => {
    if (props.closeText !== undefined) return props.closeText;
    if (props.closeIcon !== undefined) return props.closeIcon;
    if (closableCfg()?.closeIcon !== undefined) {
      return closableCfg()!.closeIcon;
    }
    return <CloseIcon size={12} />;
  };

  return (
    <Show when={!closed()}>
      <div
        ref={alertRef}
        role={props.role ?? "alert"}
        class={semantic.cls(
          "root",
          prefix(),
          `${prefix()}-${type()}`,
          `${prefix()}-${variant()}`,
          props.banner && `${prefix()}-banner`,
          props.description !== undefined && `${prefix()}-with-description`,
          closing() && `${prefix()}-closing`,
          config().direction === "rtl" && `${prefix()}-rtl`
        )}
        style={semantic.sty("root")}
      >
        <div class={`${prefix()}-inner`}>
          <div class={`${prefix()}-body`}>
            <Show when={showIcon()}>
              <span class={semantic.cls("icon", `${prefix()}-icon`)} style={semantic.sty("icon")}>
                {props.icon ?? DEFAULT_ICONS[type()]()}
              </span>
            </Show>
            <div
              class={semantic.cls("content", `${prefix()}-content`)}
              style={semantic.sty("content")}
            >
              <Show when={heading() !== undefined}>
                <div
                  class={semantic.cls("title", `${prefix()}-message`)}
                  style={semantic.sty("title")}
                >
                  {heading()}
                </div>
              </Show>
              <Show when={props.description !== undefined}>
                <div
                  class={semantic.cls("description", `${prefix()}-description`)}
                  style={semantic.sty("description")}
                >
                  {props.description}
                </div>
              </Show>
            </div>
            <Show when={props.action !== undefined}>
              <div
                class={semantic.cls("action", `${prefix()}-action`)}
                style={semantic.sty("action")}
              >
                {props.action}
              </div>
            </Show>
            <Show when={isClosable()}>
              <button
                type="button"
                disabled={isCloseDisabled()}
                class={semantic.cls(
                  "close",
                  `${prefix()}-close-icon`,
                  props.closeText !== undefined && `${prefix()}-close-text`,
                  isCloseDisabled() && `${prefix()}-close-icon-disabled`
                )}
                style={semantic.sty("close")}
                aria-label={closeAriaLabel()}
                onClick={handleClose}
              >
                {closeIconNode()}
              </button>
            </Show>
          </div>
        </div>
      </div>
    </Show>
  );
}

export default Alert;
