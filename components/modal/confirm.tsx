import { createSignal, Show } from "solid-js";
import { render, type JSX } from "@solidjs/web";
import {
  CheckCircleFilled,
  CloseCircleFilled,
  cx,
  ExclamationCircleFilled,
  InfoCircleFilled,
  isBrowser,
} from "_utils/index";
import { useConfig } from "_hooks/useConfig";
import { useLocale } from "_hooks/useLocale";
import { Button } from "../button";
import { ModalBase, type ModalProps } from "./Modal";

export type ModalConfirmType = "info" | "success" | "error" | "warning" | "warn" | "confirm";

export interface ModalFuncProps extends Omit<ModalProps, "open" | "children" | "footer"> {
  type?: ModalConfirmType;
  content?: JSX.Element;
  icon?: JSX.Element | null;
  okCancel?: boolean;
  autoFocusButton?: null | "ok" | "cancel";
}

export type ModalConfigUpdate = ModalFuncProps | ((prevConfig: ModalFuncProps) => ModalFuncProps);

export interface ModalInstance {
  destroy: () => void;
  update: (configUpdate: ModalConfigUpdate) => void;
}

export type ModalStaticFunc = (props: ModalFuncProps) => ModalInstance;

export interface ModalStaticFunctions {
  info: ModalStaticFunc;
  success: ModalStaticFunc;
  error: ModalStaticFunc;
  warning: ModalStaticFunc;
  warn: ModalStaticFunc;
  confirm: ModalStaticFunc;
}

export const destroyFns: Array<() => void> = [];

export function isThenable(value: unknown): value is PromiseLike<unknown> {
  return (
    value !== null &&
    (typeof value === "object" || typeof value === "function") &&
    typeof (value as PromiseLike<unknown>).then === "function"
  );
}

export function ConfirmStatusIcon(props: { type: ModalConfirmType }) {
  return (
    <>
      {props.type === "info" && <InfoCircleFilled size={22} />}
      {props.type === "success" && <CheckCircleFilled size={22} />}
      {props.type === "error" && <CloseCircleFilled size={22} />}
      {(props.type === "warning" || props.type === "warn" || props.type === "confirm") && (
        <ExclamationCircleFilled size={22} />
      )}
    </>
  );
}

function callHandler(fn: unknown, e: MouseEvent) {
  if (typeof fn === "function") {
    (fn as (ev: MouseEvent) => void)(e);
  }
}

export function ConfirmDialog(props: {
  config: () => ModalFuncProps;
  open: () => boolean;
  onClose: () => void;
  afterClose: () => void;
}) {
  const globalConfig = useConfig();
  const locale = useLocale("Modal");
  const [confirmLoading, setConfirmLoading] = createSignal(false);

  const cfg = () => props.config();
  const confirmType = (): ModalConfirmType => cfg().type ?? "confirm";
  const prefix = () => globalConfig().getPrefixCls("modal", cfg().prefixCls);
  const showCancel = () => cfg().okCancel ?? confirmType() === "confirm";
  const defaultOkText = () => (showCancel() ? locale().okText : locale().justOkText);

  const handleOk = (e: MouseEvent) => {
    if (confirmLoading()) return;
    const onOk = cfg().onOk;
    if (!onOk) {
      props.onClose();
      return;
    }
    const ret = onOk(e);
    if (isThenable(ret)) {
      setConfirmLoading(true);
      ret.then(
        () => {
          setConfirmLoading(false);
          props.onClose();
        },
        () => {
          setConfirmLoading(false);
        }
      );
      return;
    }
    props.onClose();
  };

  const handleCancel = (e: MouseEvent | KeyboardEvent) => {
    if (confirmLoading()) return;
    cfg().onCancel?.(e);
    props.onClose();
  };

  const renderIcon = () => {
    const ic = cfg().icon;
    if (ic === null) return null;
    if (ic !== undefined) return ic;
    return <ConfirmStatusIcon type={confirmType()} />;
  };

  const modalProps = () => {
    const c = cfg();
    return {
      prefixCls: c.prefixCls,
      open: props.open(),
      width: c.width ?? 416,
      centered: c.centered,
      closable: c.closable ?? false,
      closeIcon: c.closeIcon,
      mask: c.mask,
      maskClosable: c.maskClosable ?? false,
      keyboard: c.keyboard,
      zIndex: c.zIndex,
      getContainer: c.getContainer,
      scrollLock: c.scrollLock,
      modalRender: c.modalRender,
      wrapClassName: c.wrapClassName,
      rootClass: cx(`${prefix()}-confirm`, `${prefix()}-confirm-${confirmType()}`, c.rootClass),
      rootStyle: c.rootStyle,
      class: c.class,
      style: c.style,
      classes: c.classes,
      styles: c.styles,
      destroyOnHidden: c.destroyOnHidden ?? true,
      afterOpenChange: c.afterOpenChange,
      afterClose: () => {
        c.afterClose?.();
        props.afterClose();
      },
      onCancel: handleCancel,
      footer: null,
    };
  };

  return (
    <ModalBase {...modalProps()}>
      <div class={`${prefix()}-confirm-body-wrapper`}>
        <div class={`${prefix()}-confirm-body`}>
          <Show when={cfg().icon !== null}>
            <span class={`${prefix()}-confirm-icon`}>{renderIcon()}</span>
          </Show>
          <div class={`${prefix()}-confirm-paragraph`}>
            <Show when={cfg().title !== undefined}>
              <span class={`${prefix()}-confirm-title`}>{cfg().title}</span>
            </Show>
            <Show when={cfg().content !== undefined}>
              <div class={`${prefix()}-confirm-content`}>{cfg().content}</div>
            </Show>
          </div>
        </div>
        <div class={`${prefix()}-confirm-btns`}>
          <Show when={showCancel()}>
            <Button
              {...cfg().cancelButtonProps}
              onClick={(e) => {
                callHandler(cfg().cancelButtonProps?.onClick, e);
                handleCancel(e);
              }}
            >
              {cfg().cancelText ?? locale().cancelText}
            </Button>
          </Show>
          <Button
            {...cfg().okButtonProps}
            type={cfg().okButtonProps?.type ?? cfg().okType ?? "primary"}
            loading={
              confirmLoading() || Boolean(cfg().confirmLoading || cfg().okButtonProps?.loading)
            }
            onClick={(e) => {
              callHandler(cfg().okButtonProps?.onClick, e);
              handleOk(e);
            }}
          >
            {cfg().okText ?? defaultOkText()}
          </Button>
        </div>
      </div>
    </ModalBase>
  );
}

export function confirm(config: ModalFuncProps): ModalInstance {
  if (!isBrowser) {
    return {
      destroy: () => {},
      update: () => {},
    };
  }

  const container = document.createElement("div");
  container.setAttribute("data-s-modal-root", "");
  document.body.appendChild(container);
  const [cfg, setCfg] = createSignal<ModalFuncProps>({ ...config });
  const [open, setOpen] = createSignal(true);
  let disposed = false;
  let destroyTimer: number | undefined;

  let disposeRender: (() => void) | undefined;

  const cleanup = () => {
    if (disposed) return;
    disposed = true;
    if (destroyTimer !== undefined) {
      window.clearTimeout(destroyTimer);
      destroyTimer = undefined;
    }
    const idx = destroyFns.indexOf(destroy);
    if (idx >= 0) destroyFns.splice(idx, 1);
    disposeRender?.();
    container.remove();
  };

  const close = () => {
    setOpen(false);
  };

  const destroy = () => {
    if (disposed) return;
    setOpen(false);
    destroyTimer = window.setTimeout(cleanup, 300);
  };

  const update = (configUpdate: ModalConfigUpdate) => {
    if (disposed) return;
    setCfg((prev) =>
      typeof configUpdate === "function" ? configUpdate(prev) : { ...prev, ...configUpdate }
    );
  };

  destroyFns.push(destroy);

  disposeRender = render(
    () => <ConfirmDialog config={cfg} open={open} onClose={close} afterClose={cleanup} />,
    container
  );

  return { destroy, update };
}

export function withWarn(props: ModalFuncProps): ModalFuncProps {
  return { ...props, type: "warning" };
}

export function withInfo(props: ModalFuncProps): ModalFuncProps {
  return { ...props, type: "info" };
}

export function withSuccess(props: ModalFuncProps): ModalFuncProps {
  return { ...props, type: "success" };
}

export function withError(props: ModalFuncProps): ModalFuncProps {
  return { ...props, type: "error" };
}

export function withConfirm(props: ModalFuncProps): ModalFuncProps {
  return { ...props, type: "confirm" };
}

export function destroyAll() {
  while (destroyFns.length) {
    const fn = destroyFns.pop();
    fn?.();
  }
}
