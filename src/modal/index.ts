import { ModalBase } from "./Modal";
import {
  confirm,
  destroyAll,
  withConfirm,
  withError,
  withInfo,
  withSuccess,
  withWarn,
} from "./confirm";
import { useModal } from "./useModal";
import type {
  ModalBreakpoint,
  ModalClosableConfig,
  ModalConfigUpdate,
  ModalConfirmType,
  ModalFooterExtra,
  ModalFuncProps,
  ModalGlobalConfig,
  ModalInstance,
  ModalMaskConfig,
  ModalProps,
  ModalSlots,
  ModalStaticFunc,
  ModalStaticFunctions,
  ModalWidth,
} from "./types";

const modalGlobalConfig: ModalGlobalConfig = {};

export const Modal = Object.assign(ModalBase, {
  info: (props: ModalFuncProps) => confirm(withInfo(props)),
  success: (props: ModalFuncProps) => confirm(withSuccess(props)),
  error: (props: ModalFuncProps) => confirm(withError(props)),
  warning: (props: ModalFuncProps) => confirm(withWarn(props)),
  warn: (props: ModalFuncProps) => confirm(withWarn(props)),
  confirm: (props: ModalFuncProps) => confirm(withConfirm(props)),
  destroyAll,
  useModal,
  config(opts: ModalGlobalConfig) {
    Object.assign(modalGlobalConfig, opts);
  },
});

export { useModal };
export type {
  ModalProps,
  ModalSlots,
  ModalWidth,
  ModalBreakpoint,
  ModalClosableConfig,
  ModalMaskConfig,
  ModalFooterExtra,
  ModalFuncProps,
  ModalInstance,
  ModalStaticFunctions,
  ModalStaticFunc,
  ModalConfigUpdate,
  ModalConfirmType,
  ModalGlobalConfig,
};
export default Modal;
