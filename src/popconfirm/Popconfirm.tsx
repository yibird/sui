import { createMemo, createSignal, onSettled, Show, untrack } from "solid-js";
import type { JSX } from "@solidjs/web";
import { cx, isFunc, isNullish, isObject, isPromiseLike, resolveSemantic } from "_utils/index";
import { ExclamationCircleFilled } from "_icon";
import { useComponentConfig, useConfig } from "_hooks/useConfig";
import { useControlledState } from "_hooks/useControlledState";
import { useLocale } from "_hooks/useLocale";
import { Button, type ButtonProps } from "../button";
import { Popover } from "../popover";
import type { PopconfirmProps } from "./types";
import "./style/index.less";

function callButtonOnClick(handler: ButtonProps["onClick"] | undefined, e: MouseEvent) {
  if (isFunc(handler)) {
    (handler as (ev: MouseEvent) => void)(e);
  }
}

export function Popconfirm(props: PopconfirmProps) {
  const config = useConfig();
  const cfgPart = useComponentConfig("popconfirm");
  const locale = useLocale("Popconfirm");
  const semantic = resolveSemantic(cfgPart, () => props);
  const prefix = () => config().getPrefixCls("popconfirm", props.prefixCls);

  const [confirmLoading, setConfirmLoading] = createSignal(false);
  let disposed = false;

  onSettled(() => () => {
    disposed = true;
  });

  const [open, setOpen] = useControlledState<boolean>({
    value: () => props.open,
    defaultValue: untrack(() => Boolean(props.defaultOpen)),
    onChange: (next) => props.onOpenChange?.(next),
  });

  const resolvedOpen = () => (props.disabled ? false : open());

  const handleOpenChange = (next: boolean) => {
    if (props.disabled && next) return;
    if (!next && confirmLoading()) return;
    setOpen(next);
  };

  const handleConfirm = (e: MouseEvent) => {
    if (confirmLoading()) return;
    const ret = props.onConfirm?.(e);
    if (isPromiseLike(ret)) {
      setConfirmLoading(true);
      ret.then(
        () => {
          if (disposed) return;
          setConfirmLoading(false);
          setOpen(false);
        },
        () => {
          if (disposed) return;
          setConfirmLoading(false);
        }
      );
      return;
    }
    setOpen(false);
  };

  const handleCancel = (e: MouseEvent) => {
    if (confirmLoading()) return;
    props.onCancel?.(e);
    setOpen(false);
  };

  const renderContent = () => {
    const resolvedTitle = createMemo(() => {
      const t = props.title;
      return isFunc(t) ? (t as () => JSX.Element)() : t;
    });
    const resolvedDescription = createMemo(() => {
      const d = props.description;
      return isFunc(d) ? (d as () => JSX.Element)() : d;
    });

    return (
      <div
        class={cx(`${prefix()}-inner-content`, config().direction === "rtl" && `${prefix()}-rtl`)}
        onClick={(e) => props.onPopupClick?.(e)}
      >
        <div class={`${prefix()}-message`}>
          <Show when={props.icon !== null}>
            <span
              class={semantic.cls("icon", `${prefix()}-message-icon`)}
              style={semantic.sty("icon")}
            >
              {props.icon !== undefined ? props.icon : <ExclamationCircleFilled size={14} />}
            </span>
          </Show>
          <div class={`${prefix()}-message-text`}>
            <Show when={!isNullish(resolvedTitle())}>
              <div class={semantic.cls("title", `${prefix()}-title`)} style={semantic.sty("title")}>
                {resolvedTitle()}
              </div>
            </Show>
            <Show when={!isNullish(resolvedDescription())}>
              <div
                class={semantic.cls("content", `${prefix()}-description`)}
                style={semantic.sty("content")}
              >
                {resolvedDescription()}
              </div>
            </Show>
          </div>
        </div>

        <div class={`${prefix()}-buttons`}>
          <Show when={props.showCancel !== false}>
            <Button
              size="small"
              {...props.cancelButtonProps}
              disabled={confirmLoading() || Boolean(props.cancelButtonProps?.disabled)}
              onClick={(e) => {
                if (confirmLoading()) return;
                callButtonOnClick(props.cancelButtonProps?.onClick, e);
                handleCancel(e);
              }}
            >
              {props.cancelText ?? locale().cancelText}
            </Button>
          </Show>
          <Button
            size="small"
            {...props.okButtonProps}
            type={props.okButtonProps?.type ?? props.okType ?? "primary"}
            loading={confirmLoading() || Boolean(props.okButtonProps?.loading)}
            onClick={(e) => {
              callButtonOnClick(props.okButtonProps?.onClick, e);
              handleConfirm(e);
            }}
          >
            {props.okText ?? locale().okText}
          </Button>
        </div>
      </div>
    );
  };

  const effectiveArrow = () => {
    const a = props.arrow !== undefined ? props.arrow : cfgPart()?.arrow;
    if (a === false) return false;
    return isObject(a) ? a : true;
  };
  const effectiveTrigger = () =>
    (props.trigger ?? cfgPart()?.trigger ?? "click") as PopconfirmProps["trigger"];
  const effectiveMouseEnterDelay = () => props.mouseEnterDelay ?? cfgPart()?.mouseEnterDelay;
  const effectiveMouseLeaveDelay = () => props.mouseLeaveDelay ?? cfgPart()?.mouseLeaveDelay;

  return (
    <Popover
      open={resolvedOpen()}
      onOpenChange={handleOpenChange}
      afterOpenChange={props.afterOpenChange}
      placement={props.placement ?? "top"}
      motion="zoom"
      trigger={effectiveTrigger()}
      arrow={effectiveArrow()}
      autoAdjustOverflow={props.autoAdjustOverflow}
      color={props.color}
      mouseEnterDelay={effectiveMouseEnterDelay()}
      mouseLeaveDelay={effectiveMouseLeaveDelay()}
      zIndex={props.zIndex ?? 1060}
      getPopupContainer={
        props.getPopupContainer
          ? (el) => {
              if (!el) return document.body;
              return props.getPopupContainer!(el);
            }
          : undefined
      }
      destroyOnHidden={props.destroyOnHidden}
      overlayClassName={props.overlayClassName}
      overlayStyle={props.overlayStyle}
      classes={{
        root: semantic.cls("root", prefix()),
        container: semantic.cls("container"),
        arrow: semantic.cls("arrow"),
      }}
      styles={{
        root: semantic.sty("root"),
        container: semantic.sty("container"),
        arrow: semantic.sty("arrow"),
      }}
      content={renderContent}
    >
      {props.children}
    </Popover>
  );
}

export default Popconfirm;
