import { createSignal, For, onSettled, untrack } from "solid-js";
import type { JSX } from "@solidjs/web";
import { getModalMousePosition } from "./Modal";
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
  settle: (confirmed: boolean) => void;
}

let hookSeed = 0;

export function useModal(): [ModalStaticFunctions, () => JSX.Element] {
  const [entries, setEntries] = createSignal<HookModalEntry[]>([]);
  const destroyTimers = new Map<number, number>();

  const clearDestroyTimer = (id: number) => {
    const t = destroyTimers.get(id);
    if (t !== undefined) {
      window.clearTimeout(t);
      destroyTimers.delete(id);
    }
  };

  onSettled(() => () => {
    for (const t of destroyTimers.values()) window.clearTimeout(t);
    destroyTimers.clear();
    setEntries([]);
  });

  const removeEntry = (id: number) => {
    clearDestroyTimer(id);
    setEntries((prev) => prev.filter((item) => item.id !== id));
  };

  const openModal = (initial: ModalFuncProps): ModalInstance => {
    const id = ++hookSeed;
    const initialMousePosition =
      initial.mousePosition !== undefined ? initial.mousePosition : getModalMousePosition();
    const [config, setConfig] = createSignal<ModalFuncProps>({
      ...initial,
      mousePosition: initialMousePosition,
    });
    const [open, setOpen] = createSignal(true);
    let settled = false;
    let resolveResult!: (confirmed: boolean) => void;
    const promise = new Promise<boolean>((resolve) => {
      resolveResult = resolve;
    });
    const settle = (confirmed: boolean) => {
      if (settled) return;
      settled = true;
      resolveResult(confirmed);
    };

    const entry: HookModalEntry = {
      id,
      config,
      open,
      setOpen,
      settle,
    };

    setEntries((prev) => [...prev, entry]);

    return {
      destroy: () => {
        settle(false);
        setOpen(false);
        clearDestroyTimer(id);
        destroyTimers.set(
          id,
          window.setTimeout(() => removeEntry(id), 300)
        );
      },
      update: (configUpdate: ModalConfigUpdate) => {
        setConfig((prev) =>
          typeof configUpdate === "function" ? configUpdate(prev) : { ...prev, ...configUpdate }
        );
      },
      then: promise.then.bind(promise),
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
    <For each={entries()} keyed={(entry) => entry.id}>
      {(entryAccessor) => {
        const entry = untrack(entryAccessor);
        return (
          <ConfirmDialog
            config={entry.config}
            open={entry.open}
            onClose={(confirmed = false) => {
              entry.settle(confirmed);
              entry.setOpen(false);
            }}
            afterClose={() => {
              entry.settle(false);
              removeEntry(entry.id);
            }}
          />
        );
      }}
    </For>
  );

  return [api, ContextHolder];
}
