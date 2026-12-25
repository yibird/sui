import { ModalBase } from "./Modal";
import {
  confirm,
  destroyAll,
  withConfirm,
  withError,
  withInfo,
  withSuccess,
  withWarn,
  type ModalConfigUpdate,
  type ModalConfirmType,
  type ModalFuncProps,
  type ModalInstance,
  type ModalStaticFunc,
  type ModalStaticFunctions,
} from "./confirm";
import { useModal } from "./useModal";

export const Modal = Object.assign(ModalBase, {
  info: (props: ModalFuncProps) => confirm(withInfo(props)),
  success: (props: ModalFuncProps) => confirm(withSuccess(props)),
  error: (props: ModalFuncProps) => confirm(withError(props)),
  warning: (props: ModalFuncProps) => confirm(withWarn(props)),
  warn: (props: ModalFuncProps) => confirm(withWarn(props)),
  confirm: (props: ModalFuncProps) => confirm(withConfirm(props)),
  destroyAll,
  useModal,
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
} from "./Modal";
export type {
  ModalFuncProps,
  ModalInstance,
  ModalStaticFunctions,
  ModalStaticFunc,
  ModalConfigUpdate,
  ModalConfirmType,
};
export default Modal;
