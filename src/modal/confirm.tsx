import {
  createEffect,
  createMemo,
  createSignal,
  createUniqueId,
  onSettled,
  Show,
  untrack,
} from "solid-js";
import { render, type JSX } from "@solidjs/web";
import { cx, isBrowser, isFunc, isPromiseLike } from "_utils/index";
import {
  CheckCircleFilled,
  CloseCircleFilled,
  ExclamationCircleFilled,
  InfoCircleFilled,
} from "_icon";
import { useComponentConfig, useConfig } from "_hooks/useConfig";
import { useLocale } from "_hooks/useLocale";
import { ConfigProvider, getReactiveGlobalConfig } from "../config-provider/ConfigProvider";
import { Button } from "../button";
import type { ButtonProps } from "../button/types";
import { getModalMousePosition, ModalBase } from "./Modal";
import type {
  ModalConfigUpdate,
  ModalConfirmType,
  ModalFuncProps,
  ModalInstance,
  ModalStaticFunc,
  ModalStaticFunctions,
} from "./types";

export type {
  ModalConfigUpdate,
  ModalConfirmType,
  ModalFuncProps,
  ModalInstance,
  ModalStaticFunc,
  ModalStaticFunctions,
};

export const destroyFns: Array<() => void> = [];

export { isPromiseLike as isThenable };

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
  if (isFunc(fn)) {
    (fn as (ev: MouseEvent) => void)(e);
  }
}

export function ConfirmDialog(props: {
  config: () => ModalFuncProps;
  open: () => boolean;
  onClose: (confirmed?: boolean) => void;
  afterClose: () => void;
}) {
  const globalConfig = useConfig();
  const modalCfg = useComponentConfig("modal");
  const locale = useLocale("Modal");
  const confirmTitleId = `${createUniqueId()}-confirm-title`;
  const [confirmLoading, setConfirmLoading] = createSignal(false);
  const [cancelLoading, setCancelLoading] = createSignal(false);
  let disposed = false;
  let focusRaf: number | undefined;
  let okBtnEl: HTMLButtonElement | HTMLAnchorElement | undefined;
  let cancelBtnEl: HTMLButtonElement | HTMLAnchorElement | undefined;

  onSettled(() => () => {
    disposed = true;
    if (focusRaf !== undefined) {
      window.cancelAnimationFrame(focusRaf);
      focusRaf = undefined;
    }
    okBtnEl = undefined;
    cancelBtnEl = undefined;
  });

  const cfg = () => props.config();
  const confirmType = (): ModalConfirmType => cfg().type ?? "confirm";
  const prefix = () => globalConfig().getPrefixCls("modal", cfg().prefixCls);
  const showCancel = () => cfg().okCancel ?? confirmType() === "confirm";
  const defaultOkText = () => (showCancel() ? locale().okText : locale().justOkText);

  createEffect(
    () => ({
      open: props.open(),
      target: cfg().autoFocusButton === undefined ? "ok" : cfg().autoFocusButton,
    }),
    ({ open, target }) => {
      if (focusRaf !== undefined) {
        window.cancelAnimationFrame(focusRaf);
        focusRaf = undefined;
      }
      if (!isBrowser || !open || target === null) return;
      const focusTarget = () => {
        if (disposed || !props.open()) return;
        const el = target === "cancel" ? cancelBtnEl : okBtnEl;
        if (el && document.activeElement !== el) {
          el.focus?.();
        }
      };
      queueMicrotask(focusTarget);
      // Re-apply after native dialog showModal() on the next frame
      focusRaf = window.requestAnimationFrame(() => {
        focusRaf = undefined;
        focusTarget();
      });
    }
  );

  const handleOk = (e: MouseEvent) => {
    if (confirmLoading() || cancelLoading()) return;
    const onOk = cfg().onOk;
    if (!onOk) {
      props.onClose(true);
      return;
    }
    const ret = onOk(e);
    if (isPromiseLike(ret)) {
      setConfirmLoading(true);
      ret.then(
        () => {
          if (disposed) return;
          setConfirmLoading(false);
          props.onClose(true);
        },
        () => {
          if (disposed) return;
          setConfirmLoading(false);
        }
      );
      return;
    }
    props.onClose(true);
  };

  const handleCancel = (e: MouseEvent | KeyboardEvent) => {
    if (confirmLoading() || cancelLoading()) return;
    const onCancel = cfg().onCancel;
    if (!onCancel) {
      props.onClose(false);
      return;
    }
    const ret: unknown = onCancel(e);
    if (isPromiseLike(ret)) {
      setCancelLoading(true);
      ret.then(
        () => {
          if (disposed) return;
          setCancelLoading(false);
          props.onClose(false);
        },
        () => {
          if (disposed) return;
          setCancelLoading(false);
        }
      );
      return;
    }
    props.onClose(false);
  };

  const resolvedIcon = createMemo(() => {
    const ic = cfg().icon;
    if (ic === null || ic === false) return null;
    if (ic !== undefined) return ic;
    const mc = modalCfg();
    const type = confirmType();
    let cfgIcon: JSX.Element | undefined;
    if (type === "info" && mc?.infoIcon !== undefined) cfgIcon = mc.infoIcon;
    else if (type === "success" && mc?.successIcon !== undefined) cfgIcon = mc.successIcon;
    else if (type === "error" && mc?.errorIcon !== undefined) cfgIcon = mc.errorIcon;
    else if (
      (type === "warning" || type === "warn" || type === "confirm") &&
      mc?.warningIcon !== undefined
    ) {
      cfgIcon = mc.warningIcon;
    }
    if (cfgIcon !== undefined) {
      return cfgIcon === null || cfgIcon === false ? null : cfgIcon;
    }
    return <ConfirmStatusIcon type={type} />;
  });

  const mergedCancelProps = (): ButtonProps => ({
    ...(modalCfg()?.cancelButtonProps as ButtonProps | undefined),
    ...cfg().cancelButtonProps,
  });

  const mergedOkProps = (): ButtonProps => ({
    ...(modalCfg()?.okButtonProps as ButtonProps | undefined),
    ...cfg().okButtonProps,
  });

  const CancelBtn = () => (
    <Show when={showCancel()}>
      <Button
        {...mergedCancelProps()}
        ref={(el) => {
          cancelBtnEl = el;
          mergedCancelProps().ref?.(el);
        }}
        disabled={confirmLoading() || Boolean(mergedCancelProps().disabled)}
        loading={cancelLoading() || Boolean(mergedCancelProps().loading)}
        onClick={(e) => {
          if (confirmLoading() || cancelLoading()) return;
          callHandler(mergedCancelProps().onClick, e);
          handleCancel(e);
        }}
      >
        {cfg().cancelText ?? locale().cancelText}
      </Button>
    </Show>
  );

  const OkBtn = () => (
    <Button
      {...mergedOkProps()}
      ref={(el) => {
        okBtnEl = el;
        mergedOkProps().ref?.(el);
      }}
      type={mergedOkProps().type ?? cfg().okType ?? "primary"}
      disabled={cancelLoading() || Boolean(mergedOkProps().disabled)}
      loading={confirmLoading() || Boolean(cfg().confirmLoading || mergedOkProps().loading)}
      onClick={(e) => {
        if (confirmLoading() || cancelLoading()) return;
        callHandler(mergedOkProps().onClick, e);
        handleOk(e);
      }}
    >
      {cfg().okText ?? defaultOkText()}
    </Button>
  );

  const resolvedFooter = createMemo(() => {
    const f = cfg().footer;
    if (f === null || f === false) return null;
    const defaultBtns = (
      <>
        <CancelBtn />
        <OkBtn />
      </>
    );
    if (f === undefined) return defaultBtns;
    if (typeof f === "function") {
      const out = f(defaultBtns, { OkBtn, CancelBtn });
      return out === null || out === undefined || out === false ? null : out;
    }
    return f;
  });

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
      mousePosition: c.mousePosition,
      class: c.class,
      style: c.style,
      classes: c.classes,
      styles: c.styles,
      destroyOnHidden: c.destroyOnHidden ?? true,
      "aria-labelledby": c.title !== undefined ? confirmTitleId : c["aria-labelledby"],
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
          <Show when={resolvedIcon() !== null}>
            <span class={`${prefix()}-confirm-icon`}>{resolvedIcon()}</span>
          </Show>
          <div class={`${prefix()}-confirm-paragraph`}>
            <Show when={cfg().title !== undefined}>
              <span id={confirmTitleId} class={`${prefix()}-confirm-title`}>
                {cfg().title}
              </span>
            </Show>
            <Show when={cfg().content !== undefined}>
              <div class={`${prefix()}-confirm-content`}>{cfg().content}</div>
            </Show>
          </div>
        </div>
        <Show when={resolvedFooter() !== null}>
          <div class={`${prefix()}-confirm-btns`}>{resolvedFooter()}</div>
        </Show>
      </div>
    </ModalBase>
  );
}

export function confirm(config: ModalFuncProps): ModalInstance {
  if (!isBrowser) {
    const resolved = Promise.resolve(false);
    return {
      destroy: () => {},
      update: () => {},
      then: resolved.then.bind(resolved),
    };
  }

  const initialMousePosition =
    config.mousePosition !== undefined ? config.mousePosition : getModalMousePosition();
  const container = document.createElement("div");
  container.setAttribute("data-s-modal-root", "");
  document.body.appendChild(container);
  const [cfg, setCfg] = createSignal<ModalFuncProps>({
    ...config,
    mousePosition: initialMousePosition,
  });
  const [open, setOpen] = createSignal(true);
  let disposed = false;
  let settled = false;
  let resolveResult!: (confirmed: boolean) => void;
  const promise = new Promise<boolean>((resolve) => {
    resolveResult = resolve;
  });
  const settleResult = (confirmed: boolean) => {
    if (settled) return;
    settled = true;
    resolveResult(confirmed);
  };
  let destroyTimer: number | undefined;

  let disposeRender: (() => void) | undefined;

  const cleanup = () => {
    if (disposed) return;
    disposed = true;
    settleResult(false);
    if (destroyTimer !== undefined) {
      window.clearTimeout(destroyTimer);
      destroyTimer = undefined;
    }
    const idx = destroyFns.indexOf(destroy);
    if (idx >= 0) destroyFns.splice(idx, 1);
    disposeRender?.();
    container.remove();
  };

  const close = (confirmed = false) => {
    settleResult(confirmed);
    setOpen(false);
  };

  const destroy = () => {
    if (disposed) return;
    settleResult(false);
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

  disposeRender = render(() => {
    const holderRender = untrack(() => getReactiveGlobalConfig().holderRender);
    const content = (
      <ConfigProvider
        prefixCls={getReactiveGlobalConfig().prefixCls}
        iconPrefixCls={getReactiveGlobalConfig().iconPrefixCls}
        theme={getReactiveGlobalConfig().theme}
        locale={getReactiveGlobalConfig().locale}
        direction={getReactiveGlobalConfig().direction}
      >
        <ConfirmDialog config={cfg} open={open} onClose={close} afterClose={cleanup} />
      </ConfigProvider>
    );
    return holderRender ? holderRender(content) : content;
  }, container);

  return { destroy, update, then: promise.then.bind(promise) };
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
