import { createSignal, onSettled, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import {
  isBool,
  isFunc,
  isNullish,
  isObject,
  mergeStyle,
  prefersReducedMotion,
  resolveSemantic,
} from "_utils/index";
import {
  CheckCircleFilled,
  CloseCircleFilled,
  Close,
  ExclamationCircleFilled,
  InfoCircleFilled,
} from "_icon";
import { useComponentConfig, useConfig } from "_hooks/useConfig";
import { useLocale } from "_hooks/useLocale";
import type { AlertProps, AlertType, AlertVariant } from "./types";
import "./style/index.less";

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
  let closeRaf: number | undefined;
  let closeTimer: number | undefined;
  let disposed = false;

  onSettled(() => () => {
    disposed = true;
    if (closeRaf !== undefined) {
      cancelAnimationFrame(closeRaf);
      closeRaf = undefined;
    }
    if (closeTimer !== undefined) {
      window.clearTimeout(closeTimer);
      closeTimer = undefined;
    }
  });

  const setAlertRef = (el: HTMLDivElement | undefined) => {
    alertRef = el;
    props.ref?.({ nativeElement: el });
  };

  const type = (): AlertType => props.type ?? (props.banner ? "warning" : "info");
  const variant = (): AlertVariant => props.variant ?? cfgPart()?.variant ?? "outlined";
  const showIcon = () => props.showIcon ?? Boolean(props.banner);
  const heading = () => props.title ?? props.message;
  const effectiveClosable = () =>
    props.closable !== undefined ? props.closable : cfgPart()?.closable;
  const effectiveCloseIcon = () =>
    props.closeIcon !== undefined ? props.closeIcon : cfgPart()?.closeIcon;
  const closableCfg = () => {
    const c = effectiveClosable();
    return isObject(c) ? (c as Exclude<AlertProps["closable"], boolean | undefined>) : undefined;
  };
  const isClosable = () => {
    const c = effectiveClosable();
    if (isObject(c)) return c.closeIcon !== false;
    if (isBool(c)) {
      return c || Boolean(props.closeText);
    }
    const ci = effectiveCloseIcon();
    if (ci !== false && !isNullish(ci)) return true;
    return Boolean(props.closeText);
  };
  const isCloseDisabled = () => Boolean(closableCfg()?.disabled);

  const handleClose = (e: MouseEvent) => {
    if (isCloseDisabled()) return;
    props.onClose?.(e);
    closableCfg()?.onClose?.(e);
    if (e.defaultPrevented || closing()) return;
    setClosing(true);

    const finalize = () => {
      if (disposed) return;
      if (closeTimer !== undefined) {
        window.clearTimeout(closeTimer);
        closeTimer = undefined;
      }
      setClosed(true);
      props.afterClose?.();
      closableCfg()?.afterClose?.();
    };

    if (
      !alertRef ||
      prefersReducedMotion() ||
      alertRef.closest('[data-motion="off"]') ||
      !isFunc(alertRef.getAnimations)
    ) {
      finalize();
      return;
    }

    closeRaf = requestAnimationFrame(() => {
      closeRaf = undefined;
      if (disposed || !alertRef) {
        finalize();
        return;
      }
      const anims = alertRef.getAnimations().filter((a) => a instanceof CSSTransition);
      if (anims.length === 0) {
        finalize();
        return;
      }
      void Promise.race([
        Promise.allSettled(anims.map((a) => a.finished)),
        new Promise<void>((r) => {
          closeTimer = window.setTimeout(() => {
            closeTimer = undefined;
            r();
          }, 360);
        }),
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
    const ci = effectiveCloseIcon();
    if (!isNullish(ci) && !isBool(ci)) return ci;
    const cfgCi = closableCfg()?.closeIcon;
    if (!isNullish(cfgCi) && !isBool(cfgCi)) return cfgCi;
    return <Close size={12} />;
  };

  const renderTypeIcon = () => {
    if (props.icon !== undefined) return props.icon;
    const t = type();
    const selfIcon =
      t === "success"
        ? props.successIcon
        : t === "info"
          ? props.infoIcon
          : t === "warning"
            ? props.warningIcon
            : props.errorIcon;
    if (selfIcon !== undefined) return selfIcon;
    const cfgIcon =
      t === "success"
        ? cfgPart()?.successIcon
        : t === "info"
          ? cfgPart()?.infoIcon
          : t === "warning"
            ? cfgPart()?.warningIcon
            : cfgPart()?.errorIcon;
    return cfgIcon !== undefined ? cfgIcon : DEFAULT_ICONS[t]();
  };

  return (
    <Show when={!closed()}>
      <div
        ref={setAlertRef}
        id={props.id}
        role={props.role ?? "alert"}
        data-show={!closing() ? "true" : "false"}
        class={semantic.cls(
          "root",
          prefix(),
          `${prefix()}-${type()}`,
          `${prefix()}-${variant()}`,
          props.banner && `${prefix()}-banner`,
          !showIcon() && `${prefix()}-no-icon`,
          props.description !== undefined && `${prefix()}-with-description`,
          closing() && `${prefix()}-closing`,
          config().direction === "rtl" && `${prefix()}-rtl`
        )}
        style={semantic.sty("root")}
        onClick={(e) => props.onClick?.(e)}
        onMouseEnter={(e) => props.onMouseEnter?.(e)}
        onMouseLeave={(e) => props.onMouseLeave?.(e)}
      >
        <div class={`${prefix()}-inner`}>
          <div class={`${prefix()}-body`}>
            <Show when={showIcon()}>
              <span class={semantic.cls("icon", `${prefix()}-icon`)} style={semantic.sty("icon")}>
                {renderTypeIcon()}
              </span>
            </Show>
            <div
              class={semantic.cls(
                "section",
                `${prefix()}-section`,
                `${prefix()}-content`,
                semantic.cls("content")
              )}
              style={mergeStyle(semantic.sty("content"), semantic.sty("section"))}
            >
              <Show when={heading() !== undefined}>
                <div
                  class={semantic.cls("title", `${prefix()}-title`, `${prefix()}-message`)}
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
                class={semantic.cls(
                  "actions",
                  `${prefix()}-actions`,
                  `${prefix()}-action`,
                  semantic.cls("action")
                )}
                style={mergeStyle(semantic.sty("action"), semantic.sty("actions"))}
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
