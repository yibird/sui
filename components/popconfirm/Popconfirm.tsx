import { createMemo, createSignal, onSettled, Show, untrack, type ParentProps } from "solid-js";
import type { JSX } from "@solidjs/web";
import {
  ExclamationCircleFilled,
  resolveSemantic,
  type ComponentStyleConfig,
  type SemanticProps,
} from "_utils/index";
import { useConfig } from "_hooks/useConfig";
import { useControlledState } from "_hooks/useControlledState";
import { useLocale } from "_hooks/useLocale";
import type { PopupPlacement, PopupTrigger } from "../_internal/Popup";
import { Button, type ButtonProps, type ButtonType } from "../button";
import { Popover } from "../popover";
import "./style/index.less";

export type PopconfirmSlots = "root" | "container" | "title" | "content" | "icon" | "arrow";

export interface PopconfirmProps extends ParentProps, SemanticProps<PopconfirmSlots> {
  prefixCls?: string;
  title?: JSX.Element | (() => JSX.Element);
  description?: JSX.Element | (() => JSX.Element);
  icon?: JSX.Element | null;
  okText?: JSX.Element;
  okType?: ButtonType;
  okButtonProps?: ButtonProps;
  cancelText?: JSX.Element;
  cancelButtonProps?: ButtonProps;
  showCancel?: boolean;
  disabled?: boolean;
  onConfirm?: (e?: MouseEvent) => void | Promise<unknown>;
  onCancel?: (e?: MouseEvent) => void;
  onOpenChange?: (open: boolean) => void;
  open?: boolean;
  defaultOpen?: boolean;
  placement?: PopupPlacement;
  trigger?: PopupTrigger | PopupTrigger[];
  arrow?: boolean | { pointAtCenter?: boolean };
  zIndex?: number;
  getPopupContainer?: (el: HTMLElement) => HTMLElement;
  destroyOnHidden?: boolean;
}

function isThenable(value: unknown): value is PromiseLike<unknown> {
  return (
    value !== null &&
    (typeof value === "object" || typeof value === "function") &&
    typeof (value as PromiseLike<unknown>).then === "function"
  );
}

function callButtonOnClick(handler: ButtonProps["onClick"] | undefined, e: MouseEvent) {
  if (typeof handler === "function") {
    (handler as (ev: MouseEvent) => void)(e);
  }
}

export function Popconfirm(props: PopconfirmProps) {
  const config = useConfig();
  const cfgPart = () =>
    (config().components as Partial<Record<string, ComponentStyleConfig<PopconfirmSlots>>>)
      .popconfirm;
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

  const resolvedTitle = createMemo(() => {
    const t = props.title;
    return typeof t === "function" ? (t as () => JSX.Element)() : t;
  });
  const resolvedDescription = createMemo(() => {
    const d = props.description;
    return typeof d === "function" ? (d as () => JSX.Element)() : d;
  });

  const hasTitle = () => resolvedTitle() !== undefined && resolvedTitle() !== null;
  const hasDescription = () =>
    resolvedDescription() !== undefined && resolvedDescription() !== null;

  const resolvedOpen = () => (props.disabled ? false : open());

  const handleOpenChange = (next: boolean) => {
    if (props.disabled && next) return;
    if (!next && confirmLoading()) return;
    setOpen(next);
  };

  const handleConfirm = (e: MouseEvent) => {
    if (confirmLoading()) return;
    const ret = props.onConfirm?.(e);
    if (isThenable(ret)) {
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

  const renderContent = () => (
    <div
      class={semantic.cls("content", `${prefix()}-inner-content`)}
      style={semantic.sty("content")}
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
          <Show when={hasTitle()}>
            <div class={semantic.cls("title", `${prefix()}-title`)} style={semantic.sty("title")}>
              {resolvedTitle()}
            </div>
          </Show>
          <Show when={hasDescription()}>
            <div class={`${prefix()}-description`}>{resolvedDescription()}</div>
          </Show>
        </div>
      </div>

      <div class={`${prefix()}-buttons`}>
        <Show when={props.showCancel !== false}>
          <Button
            size="small"
            {...props.cancelButtonProps}
            onClick={(e) => {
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

  return (
    <Popover
      open={resolvedOpen()}
      onOpenChange={handleOpenChange}
      placement={props.placement ?? "top"}
      trigger={props.trigger ?? "click"}
      arrow={props.arrow !== false ? (typeof props.arrow === "object" ? props.arrow : true) : false}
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
