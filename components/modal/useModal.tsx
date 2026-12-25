import { createSignal, For, onSettled } from "solid-js";
import type { JSX } from "@solidjs/web";
import {
  ConfirmDialog,
  withConfirm,
  withError,
  withInfo,
  withSuccess,
  withWarn,
  type ModalConfigUpdate,
  type ModalFuncProps,
  type ModalInstance,
  type ModalStaticFunctions,
} from "./confirm";

interface HookModalEntry {
  id: number;
  config: () => ModalFuncProps;
  open: () => boolean;
  setOpen: (v: boolean) => void;
}

let hookSeed = 0;

export function useModal(): [ModalStaticFunctions, () => JSX.Element] {
  const [entries, setEntries] = createSignal<HookModalEntry[]>([]);

  onSettled(() => () => {
    setEntries([]);
  });

  const removeEntry = (id: number) => {
    setEntries((prev) => prev.filter((item) => item.id !== id));
  };

  const openModal = (initial: ModalFuncProps): ModalInstance => {
    const id = ++hookSeed;
    const [config, setConfig] = createSignal<ModalFuncProps>({ ...initial });
    const [open, setOpen] = createSignal(true);

    const entry: HookModalEntry = {
      id,
      config,
      open,
      setOpen,
    };

    setEntries((prev) => [...prev, entry]);

    return {
      destroy: () => {
        setOpen(false);
        window.setTimeout(() => removeEntry(id), 300);
      },
      update: (configUpdate: ModalConfigUpdate) => {
        setConfig((prev) =>
          typeof configUpdate === "function" ? configUpdate(prev) : { ...prev, ...configUpdate }
        );
      },
    };
  };

  const api: ModalStaticFunctions = {
    info: (cfg) => openModal(withInfo(cfg)),
    success: (cfg) => openModal(withSuccess(cfg)),
    error: (cfg) => openModal(withError(cfg)),
    warning: (cfg) => openModal(withWarn(cfg)),
    warn: (cfg) => openModal(withWarn(cfg)),
    confirm: (cfg) => openModal(withConfirm(cfg)),
  };

  const ContextHolder = (): JSX.Element => (
    <For each={entries()}>
      {(entry) => (
        <ConfirmDialog
          config={entry.config}
          open={entry.open}
          onClose={() => entry.setOpen(false)}
          afterClose={() => removeEntry(entry.id)}
        />
      )}
    </For>
  );

  return [api, ContextHolder];
}
