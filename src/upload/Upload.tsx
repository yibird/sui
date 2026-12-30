import { createEffect, createSignal, For, onSettled, Show, untrack } from "solid-js";
import {
  cancelTopLayerClose,
  closeTopLayer,
  cx,
  isBlob,
  isFile,
  isFunc,
  isObject,
  prefersReducedMotion,
  resolveSemantic,
} from "_utils/index";
import { Close as CloseIcon } from "_icon";
import { useComponentConfig, useConfig } from "_hooks/useConfig";
import { useControlledState } from "_hooks/useControlledState";
import { useFormItemControl } from "../form/useFormItem";
import { useLocale } from "_hooks/useLocale";
import { getPortalScopeAttrs, mergePortalScopeStyle } from "../config-provider/context";
import { defaultXhrRequest, LIST_IGNORE, nextUploadUid } from "./helpers";
import { UploadListItem } from "./UploadList";
import type {
  ShowUploadListInterface,
  UploadFile,
  UploadListType,
  UploadProps,
  UploadRequestOption,
} from "./types";
import "./style/index.less";

function UploadBase(props: UploadProps & { isDragger?: boolean }) {
  const config = useConfig();
  const cfgPart = useComponentConfig("upload");
  const locale = useLocale("Upload");
  const formItem = useFormItemControl({
    disabled: () => props.disabled,
    id: () => props.id,
    propName: "fileList",
  });
  const semantic = resolveSemantic(cfgPart, () => props);
  const prefix = () => config().getPrefixCls("upload", props.prefixCls);

  const [fileList, setFileList] = useControlledState<UploadFile[]>({
    value: () => formItem.getValue<UploadFile[]>(props.fileList),
    isControlled: () => formItem.isControlled(props.fileList),
    defaultValue: untrack(() => props.defaultFileList ?? []),
  });

  const [dragOver, setDragOver] = createSignal(false);
  const [previewSrc, setPreviewSrc] = createSignal<string | null>(null);
  const [mountedPreviewSrc, setMountedPreviewSrc] = createSignal<string | null>(null);
  const [previewEntering, setPreviewEntering] = createSignal(false);
  const [closingUids, setClosingUids] = createSignal<Set<string>>(new Set());
  let rootRef: HTMLDivElement | undefined;
  let inputRef: HTMLInputElement | undefined;
  let previewDialogRef: HTMLDialogElement | undefined;
  let previewRaf1: number | undefined;
  let previewRaf2: number | undefined;
  let dragDepth = 0;
  let unmounted = false;
  const objectUrls = new Set<string>();
  const activeXhrs = new Map<string, XMLHttpRequest>();
  const exitTimers = new Map<string, number>();

  const cancelPreviewRafs = () => {
    if (previewRaf1 !== undefined) {
      window.cancelAnimationFrame(previewRaf1);
      previewRaf1 = undefined;
    }
    if (previewRaf2 !== undefined) {
      window.cancelAnimationFrame(previewRaf2);
      previewRaf2 = undefined;
    }
  };

  createEffect(
    () => Boolean(props.directory),
    (dir) => {
      if (!inputRef) return;
      if (dir) {
        inputRef.setAttribute("webkitdirectory", "");
        inputRef.setAttribute("directory", "");
      } else {
        inputRef.removeAttribute("webkitdirectory");
        inputRef.removeAttribute("directory");
      }
    }
  );

  createEffect(
    () => previewSrc(),
    (src) => {
      cancelPreviewRafs();
      if (src) {
        setMountedPreviewSrc(src);
        setPreviewEntering(true);
        const openDialog = () => {
          const dlg = previewDialogRef;
          if (!dlg || !untrack(previewSrc)) return;
          cancelTopLayerClose(dlg);
          dlg.setAttribute("data-entering", "");
          dlg.removeAttribute("data-closing");
          if (!dlg.open) {
            if (isFunc(dlg.showModal)) dlg.showModal();
            else dlg.setAttribute("open", "");
          }
          void dlg.offsetWidth;
          previewRaf2 = window.requestAnimationFrame(() => {
            previewRaf2 = undefined;
            if (untrack(previewSrc)) {
              dlg.removeAttribute("data-entering");
              setPreviewEntering(false);
            }
          });
        };
        previewRaf1 = window.requestAnimationFrame(openDialog);
      } else {
        setPreviewEntering(false);
        const dlg = previewDialogRef;
        if (dlg && dlg.open) {
          if (isFunc(dlg.close)) {
            void closeTopLayer(dlg).then(() => {
              if (!untrack(previewSrc)) setMountedPreviewSrc(null);
            });
          } else {
            dlg.removeAttribute("open");
            setMountedPreviewSrc(null);
          }
        } else {
          setMountedPreviewSrc(null);
        }
      }
    }
  );

  onSettled(() => () => {
    unmounted = true;
    rootRef = undefined;
    cancelPreviewRafs();
    for (const timer of exitTimers.values()) window.clearTimeout(timer);
    exitTimers.clear();
    for (const url of objectUrls) {
      URL.revokeObjectURL?.(url);
    }
    objectUrls.clear();
    for (const xhr of activeXhrs.values()) xhr.abort();
    activeXhrs.clear();
  });

  const revokeUrl = (url?: string) => {
    if (url && objectUrls.has(url)) {
      URL.revokeObjectURL?.(url);
      objectUrls.delete(url);
    }
  };

  const abortFileXhr = (uid: string) => {
    const xhr = activeXhrs.get(uid);
    if (xhr) {
      activeXhrs.delete(uid);
      xhr.abort();
    }
  };

  const listType = (): UploadListType => props.listType ?? "text";
  const isCard = () => listType() === "picture-card" || listType() === "picture-circle";

  const emitList = (file: UploadFile, nextList: UploadFile[]) => {
    setFileList(nextList);
    formItem.emitChange(nextList);
    props.onChange?.({ file, fileList: nextList });
  };

  const updateFile = (uid: string, patch: Partial<UploadFile>) => {
    if (unmounted) return;
    const cur = fileList() ?? [];
    let updated: UploadFile | undefined;
    const next = cur.map((f) => {
      if (f.uid === uid) {
        updated = { ...f, ...patch };
        return updated;
      }
      return f;
    });
    if (updated) emitList(updated, next);
  };

  const createThumbUrl = (file: File) => {
    if (
      typeof URL !== "undefined" &&
      typeof URL.createObjectURL === "function" &&
      file.type.startsWith("image/")
    ) {
      const url = URL.createObjectURL(file);
      objectUrls.add(url);
      return url;
    }
    return undefined;
  };

  const effectiveAccept = () => props.accept ?? cfgPart()?.accept;
  const effectiveCustomRequest = () => props.customRequest ?? cfgPart()?.customRequest;
  const effectiveProgress = () => props.progress ?? cfgPart()?.progress;

  const processFiles = async (rawFiles: File[]) => {
    if (formItem.disabled()) return;
    if (props.maxCount !== undefined && props.maxCount <= 0) return;

    const acceptVal = effectiveAccept();
    const candidates = rawFiles.filter(
      (rawFile) =>
        !(
          isObject(acceptVal) &&
          typeof acceptVal.filter === "function" &&
          !acceptVal.filter(rawFile)
        )
    );
    if (candidates.length === 0) return;

    const approved: Array<{ file: File; manual: boolean }> = [];
    for (const rawFile of candidates) {
      let file: File = rawFile;
      let manual = false;
      if (props.beforeUpload) {
        try {
          const res = await props.beforeUpload(rawFile, candidates);
          if (unmounted) return;
          if (res === LIST_IGNORE) continue;
          if (res === false) {
            manual = true;
          } else if (isFile(res) || isBlob(res)) {
            file = isFile(res) ? res : new File([res], rawFile.name, { type: res.type });
          }
        } catch {
          continue;
        }
      }
      if (unmounted) return;
      approved.push({ file, manual });
    }

    if (unmounted || approved.length === 0) return;

    let toCommit = approved;
    if (props.maxCount !== undefined) {
      if (props.maxCount === 1) {
        toCommit = approved.slice(-1);
      } else {
        const room = Math.max(0, props.maxCount - (fileList()?.length ?? 0));
        toCommit = approved.slice(0, room);
      }
    }

    for (const entry of toCommit) {
      if (unmounted) return;
      const cur = fileList() ?? [];
      if (props.maxCount !== undefined && props.maxCount !== 1 && cur.length >= props.maxCount) {
        break;
      }

      if (entry.manual) {
        const manualFile: UploadFile = {
          uid: nextUploadUid(),
          name: entry.file.name,
          size: entry.file.size,
          type: entry.file.type,
          status: undefined,
          originFileObj: entry.file,
          thumbUrl: createThumbUrl(entry.file),
        };
        if (props.maxCount === 1) {
          cur.forEach((f) => {
            abortFileXhr(f.uid);
            revokeUrl(f.thumbUrl);
          });
        }
        emitList(manualFile, props.maxCount === 1 ? [manualFile] : [...cur, manualFile]);
        continue;
      }

      const file = entry.file;
      const uploadFile: UploadFile = {
        uid: nextUploadUid(),
        name: file.name,
        size: file.size,
        type: file.type,
        status: "uploading",
        percent: 0,
        originFileObj: file,
        thumbUrl: createThumbUrl(file),
      };
      if (props.maxCount === 1) {
        cur.forEach((f) => {
          abortFileXhr(f.uid);
          revokeUrl(f.thumbUrl);
        });
      }
      emitList(uploadFile, props.maxCount === 1 ? [uploadFile] : [...cur, uploadFile]);

      const resolvedAction =
        typeof props.action === "function" ? await props.action(file) : props.action;
      if (unmounted) return;
      const resolvedData = typeof props.data === "function" ? await props.data(file) : props.data;
      if (unmounted) return;
      const reqOpt: UploadRequestOption = {
        file,
        filename: file.name,
        action: resolvedAction,
        method: props.method,
        headers: props.headers,
        data: resolvedData,
        name: props.name,
        withCredentials: props.withCredentials,
        onProgress: ({ percent }) => updateFile(uploadFile.uid, { percent }),
        onSuccess: (response) => {
          activeXhrs.delete(uploadFile.uid);
          updateFile(uploadFile.uid, { status: "done", percent: 100, response });
        },
        onError: (error) => {
          activeXhrs.delete(uploadFile.uid);
          updateFile(uploadFile.uid, { status: "error", error });
        },
      };
      const reqFn = effectiveCustomRequest();
      if (reqFn) {
        reqFn(reqOpt);
      } else {
        const xhr = defaultXhrRequest(reqOpt);
        if (xhr) {
          if (unmounted) xhr.abort();
          else activeXhrs.set(uploadFile.uid, xhr);
        }
      }
    }
  };

  const finalizeRemove = (file: UploadFile) => {
    exitTimers.delete(file.uid);
    setClosingUids((prev) => {
      if (!prev.has(file.uid)) return prev;
      const next = new Set(prev);
      next.delete(file.uid);
      return next;
    });
    abortFileXhr(file.uid);
    revokeUrl(file.thumbUrl);
    if (unmounted) return;
    const next = (fileList() ?? []).filter((f) => f.uid !== file.uid);
    emitList({ ...file, status: "removed" }, next);
  };

  const handleRemove = async (file: UploadFile) => {
    if (formItem.disabled() || exitTimers.has(file.uid)) return;
    if (props.onRemove) {
      const ok = await props.onRemove(file);
      if (unmounted || ok === false) return;
    }
    if (
      prefersReducedMotion() ||
      Boolean(rootRef?.closest('[data-motion="off"]')) ||
      typeof window === "undefined"
    ) {
      finalizeRemove(file);
      return;
    }
    setClosingUids((prev) => {
      const next = new Set(prev);
      next.add(file.uid);
      return next;
    });
    const timer = window.setTimeout(() => finalizeRemove(file), isCard() ? 300 : 200);
    exitTimers.set(file.uid, timer);
  };

  const handlePreview = (file: UploadFile) => {
    if (props.onPreview) {
      props.onPreview(file);
      return;
    }
    const src = file.url ?? file.thumbUrl;
    if (src) {
      setPreviewSrc(src);
      return;
    }
    if (props.previewFile && file.originFileObj) {
      void props.previewFile(file.originFileObj).then((dataUrl) => {
        if (!unmounted && dataUrl) setPreviewSrc(dataUrl);
      });
    }
  };

  const triggerOpen = () => {
    if (props.openFileDialogOnClick === false) return;
    if (!formItem.disabled()) inputRef?.click();
  };

  const listCfg = (): ShowUploadListInterface =>
    isObject(props.showUploadList) ? props.showUploadList : {};

  const renderFileItem = (file: () => UploadFile) => (
    <UploadListItem
      prefix={prefix()}
      file={file}
      fileList={() => fileList() ?? []}
      listType={listType()}
      isCard={isCard()}
      disabled={Boolean(formItem.disabled())}
      closing={closingUids().has(file().uid)}
      itemCls={semantic.cls("item")}
      itemSty={semantic.sty("item")}
      listCfg={listCfg()}
      progress={effectiveProgress()}
      hasOnDownload={Boolean(props.onDownload)}
      previewLabel={locale().previewFile}
      downloadLabel={locale().downloadFile}
      removeLabel={locale().removeFile}
      uploadingLabel={locale().uploading}
      uploadErrorLabel={locale().uploadError}
      iconRender={props.iconRender}
      isImageUrl={props.isImageUrl}
      itemRender={props.itemRender}
      onPreview={handlePreview}
      onDownload={(f) => props.onDownload?.(f)}
      onRemove={(f) => void handleRemove(f)}
    />
  );

  const acceptFormat = () => {
    const a = effectiveAccept();
    return isObject(a) ? a.format : a;
  };

  const hiddenInput = (
    <input
      ref={(el) => {
        inputRef = el;
      }}
      id={formItem.id()}
      type="file"
      accept={acceptFormat()}
      multiple={props.multiple}
      disabled={formItem.disabled()}
      style={{ display: "none" }}
      onClick={(e) => e.stopPropagation()}
      onChange={(e) => {
        const files = e.currentTarget.files ? Array.from(e.currentTarget.files) : [];
        if (files.length > 0) void processFiles(files);
        e.currentTarget.value = "";
      }}
    />
  );

  const handlePaste = (e: ClipboardEvent) => {
    if (!props.pastable || formItem.disabled()) return;
    const files = e.clipboardData?.files ? Array.from(e.clipboardData.files) : [];
    if (files.length > 0) {
      e.preventDefault();
      void processFiles(props.multiple === false ? files.slice(0, 1) : files);
    }
  };

  return (
    <div
      ref={(el) => {
        rootRef = el;
      }}
      class={semantic.cls(
        "root",
        prefix(),
        isCard() && `${prefix()}-card-mode`,
        config().direction === "rtl" && `${prefix()}-rtl`
      )}
      style={semantic.sty("root")}
      onPaste={handlePaste}
      onFocusIn={(e) => props.onFocus?.(e)}
    >
      {hiddenInput}
      <Show
        when={!isCard()}
        fallback={
          <div
            class={semantic.cls("list", `${prefix()}-picture-card-wrap`)}
            style={semantic.sty("list")}
          >
            <Show when={props.showUploadList !== false}>
              <For each={fileList() ?? []} keyed={(f) => f.uid}>
                {(file) => renderFileItem(file)}
              </For>
            </Show>
            <Show
              when={
                props.children !== undefined &&
                props.children !== null &&
                props.children !== false &&
                (props.maxCount === undefined ||
                  props.maxCount === 1 ||
                  (fileList()?.length ?? 0) < props.maxCount)
              }
            >
              <button
                type="button"
                disabled={formItem.disabled()}
                aria-invalid={formItem.ariaInvalid()}
                aria-describedby={formItem.ariaDescribedBy()}
                class={semantic.cls(
                  "trigger",
                  `${prefix()}-card-trigger`,
                  listType() === "picture-circle" && `${prefix()}-card-circle-trigger`
                )}
                style={semantic.sty("trigger")}
                onClick={triggerOpen}
              >
                {props.children}
              </button>
            </Show>
          </div>
        }
      >
        <div
          role={props.isDragger || !props.children ? "button" : undefined}
          tabindex={props.isDragger || !props.children ? (formItem.disabled() ? -1 : 0) : undefined}
          aria-disabled={
            (props.isDragger || !props.children) && formItem.disabled() ? "true" : undefined
          }
          aria-invalid={formItem.ariaInvalid()}
          aria-describedby={formItem.ariaDescribedBy()}
          class={semantic.cls(
            "trigger",
            props.isDragger ? `${prefix()}-drag` : `${prefix()}-select`,
            dragOver() && `${prefix()}-drag-hover`,
            formItem.disabled() && `${prefix()}-disabled`
          )}
          style={semantic.sty("trigger")}
          onClick={triggerOpen}
          onKeyDown={(e) => {
            if (
              (props.isDragger || !props.children) &&
              !formItem.disabled() &&
              (e.key === "Enter" || e.key === " ")
            ) {
              e.preventDefault();
              triggerOpen();
            }
          }}
          onDragEnter={(e) => {
            if (!props.isDragger || formItem.disabled()) return;
            e.preventDefault();
            dragDepth++;
            setDragOver(true);
          }}
          onDragOver={(e) => {
            if (!props.isDragger || formItem.disabled()) return;
            e.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={() => {
            if (!props.isDragger || formItem.disabled()) return;
            dragDepth = Math.max(0, dragDepth - 1);
            if (dragDepth === 0) setDragOver(false);
          }}
          onDrop={(e) => {
            if (!props.isDragger || formItem.disabled()) return;
            e.preventDefault();
            dragDepth = 0;
            setDragOver(false);
            props.onDrop?.(e);
            const raw = e.dataTransfer?.files ? Array.from(e.dataTransfer.files) : [];
            const files = props.multiple === false ? raw.slice(0, 1) : raw;
            if (files.length > 0) void processFiles(files);
          }}
        >
          {props.children ?? (
            <Show when={props.isDragger}>
              <div class={`${prefix()}-drag-icon`} aria-hidden="true">
                <svg
                  viewBox="0 0 24 24"
                  width="44"
                  height="44"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="1.6"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                >
                  <polyline points="22 12 16 12 14 15 10 15 8 12 2 12" />
                  <path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z" />
                </svg>
              </div>
            </Show>
          )}
        </div>

        <Show when={props.showUploadList !== false && (fileList()?.length ?? 0) > 0}>
          <div
            class={semantic.cls("list", `${prefix()}-list`, `${prefix()}-list-${listType()}`)}
            style={semantic.sty("list")}
          >
            <For each={fileList() ?? []} keyed={(f) => f.uid}>
              {(file) => renderFileItem(file)}
            </For>
          </div>
        </Show>
      </Show>

      <Show when={mountedPreviewSrc()}>
        {(src) => (
          <dialog
            ref={(el) => {
              previewDialogRef = el;
            }}
            {...getPortalScopeAttrs(config())}
            role="dialog"
            aria-modal="true"
            aria-label={locale().previewFile}
            data-entering={previewEntering() ? "" : undefined}
            data-top-layer-anim=""
            class={cx(
              `${prefix()}-preview-modal`,
              config().direction === "rtl" && `${prefix()}-rtl`
            )}
            style={mergePortalScopeStyle(config())}
            onCancel={(e) => {
              e.preventDefault();
              setPreviewSrc(null);
            }}
            onClick={(e) => {
              if (e.target === previewDialogRef) setPreviewSrc(null);
            }}
          >
            <button
              type="button"
              class={`${prefix()}-preview-close`}
              aria-label={config().locale.Common.close}
              onClick={() => setPreviewSrc(null)}
            >
              <CloseIcon size={18} />
            </button>
            <img
              src={src()}
              alt={locale().previewFile}
              data-top-layer-anim=""
              class={`${prefix()}-preview-img`}
            />
          </dialog>
        )}
      </Show>
    </div>
  );
}

function Dragger(props: UploadProps) {
  return <UploadBase {...props} isDragger />;
}

export const Upload = Object.assign(UploadBase, { Dragger, LIST_IGNORE });
export { Dragger as UploadDragger, LIST_IGNORE };
export default Upload;
