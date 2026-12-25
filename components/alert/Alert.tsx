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

export type AlertSlots =
  | "root"
  | "icon"
  | "content"
  | "title"
  | "description"
  | "action"
  | "close";

export type AlertType = "success" | "info" | "warning" | "error";

export interface AlertProps extends SemanticProps<AlertSlots> {
  prefixCls?: string;
  type?: AlertType;
  message?: JSX.Element;
  title?: JSX.Element;
  description?: JSX.Element;
  showIcon?: boolean;
  icon?: JSX.Element;
  closable?: boolean | { closeIcon?: JSX.Element; "aria-label"?: string };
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
  const prefix = () => config().getPrefixCls("alert", props.prefixCls);

  const [closed, setClosed] = createSignal(false);
  const [closing, setClosing] = createSignal(false);
  let alertRef: HTMLDivElement | undefined;

  const type = (): AlertType => props.type ?? (props.banner ? "warning" : "info");
  const showIcon = () => props.showIcon ?? Boolean(props.banner);
  const heading = () => props.title ?? props.message;
  const isClosable = () => Boolean(props.closable || props.closeIcon || props.closeText);

  const handleClose = (e: MouseEvent) => {
    props.onClose?.(e);
    if (e.defaultPrevented || closing()) return;
    setClosing(true);

    const finalize = () => {
      setClosed(true);
      props.afterClose?.();
    };

    if (!alertRef || prefersReducedMotion() || typeof alertRef.getAnimations !== "function") {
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
    if (typeof props.closable === "object" && props.closable?.["aria-label"]) {
      return props.closable["aria-label"];
    }
    return locale().close;
  };

  const closeIconNode = () => {
    if (props.closeText !== undefined) return props.closeText;
    if (props.closeIcon !== undefined) return props.closeIcon;
    if (typeof props.closable === "object" && props.closable?.closeIcon !== undefined) {
      return props.closable.closeIcon;
    }
    return <CloseIcon size={12} />;
  };

  return (
    <Show when={!closed()}>
      <div
        ref={alertRef}
        role="alert"
        class={semantic.cls(
          "root",
          prefix(),
          `${prefix()}-${type()}`,
          props.banner && `${prefix()}-banner`,
          props.description !== undefined && `${prefix()}-with-description`,
          closing() && `${prefix()}-closing`,
          config().direction === "rtl" && `${prefix()}-rtl`
        )}
        style={semantic.sty("root")}
      >
        <div class={`${prefix()}-inner`}>
          <Show when={showIcon()}>
            <span class={semantic.cls("icon", `${prefix()}-icon`)} style={semantic.sty("icon")}>
              {props.icon ?? DEFAULT_ICONS[type()]()}
            </span>
          </Show>
          <div class={semantic.cls("content", `${prefix()}-content`)} style={semantic.sty("content")}>
            <Show when={heading() !== undefined}>
              <div class={semantic.cls("title", `${prefix()}-message`)} style={semantic.sty("title")}>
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
            <div class={semantic.cls("action", `${prefix()}-action`)} style={semantic.sty("action")}>
              {props.action}
            </div>
          </Show>
          <Show when={isClosable()}>
            <button
              type="button"
              class={semantic.cls(
                "close",
                `${prefix()}-close-icon`,
                props.closeText !== undefined && `${prefix()}-close-text`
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
    </Show>
  );
}

export default Alert;
