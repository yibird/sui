import {
  createEffect,
  createSignal,
  For,
  onSettled,
  Show,
  untrack,
  type ParentProps,
} from "solid-js";
import {
  closeTopLayer,
  CloseIcon,
  DownloadIcon,
  EyeIcon,
  LoaderIcon,
  PaperclipIcon,
  prefersReducedMotion,
  resolveSemantic,
  TrashIcon,
  type SemanticProps,
} from "_utils/index";
import { useComponentConfig, useConfig } from "_hooks/useConfig";
import { useControlledState } from "_hooks/useControlledState";
import { useFormItemControl } from "../form/useFormItem";
import { useLocale } from "_hooks/useLocale";
import { Tooltip } from "../tooltip";
import "./style/index.less";

export type UploadSlots = "root" | "trigger" | "list" | "item";
export type UploadListType = "text" | "picture" | "picture-card" | "picture-circle";
export type UploadFileStatus = "error" | "done" | "uploading" | "removed";

export interface UploadFile {
  uid: string;
  name: string;
  size?: number;
  type?: string;
  status?: UploadFileStatus;
  percent?: number;
  url?: string;
  thumbUrl?: string;
  originFileObj?: File;
  response?: unknown;
  error?: unknown;
}

export interface UploadRequestOption {
  file: File;
  action?: string;
  method?: string;
  headers?: Record<string, string>;
  data?: Record<string, string>;
  name?: string;
  withCredentials?: boolean;
  onProgress: (event: { percent: number }) => void;
  onSuccess: (response: unknown) => void;
  onError: (err: unknown) => void;
}

export const LIST_IGNORE = "__SUI_UPLOAD_LIST_IGNORE__";

export interface UploadProps extends ParentProps, SemanticProps<UploadSlots> {
  id?: string;
  action?: string;
  method?: string;
  headers?: Record<string, string>;
  data?: Record<string, string>;
  name?: string;
  withCredentials?: boolean;
  accept?: string;
  multiple?: boolean;
  directory?: boolean;
  disabled?: boolean;
  maxCount?: number;
  listType?: UploadListType;
  fileList?: UploadFile[];
  defaultFileList?: UploadFile[];
  showUploadList?: boolean;
  beforeUpload?: (
    file: File,
    fileList: File[]
  ) => boolean | string | File | Blob | Promise<boolean | string | File | Blob | void>;
  customRequest?: (option: UploadRequestOption) => void;
  onChange?: (info: { file: UploadFile; fileList: UploadFile[] }) => void;
  onPreview?: (file: UploadFile) => void;
  onRemove?: (file: UploadFile) => boolean | void | Promise<boolean | void>;
  onDownload?: (file: UploadFile) => void;
  onDrop?: (e: DragEvent) => void;
}

let uidSeq = 0;

function defaultXhrRequest(opt: UploadRequestOption) {
  if (!opt.action) {
    opt.onProgress({ percent: 100 });
    opt.onSuccess({ ok: true });
    return;
  }
  const xhr = new XMLHttpRequest();
  xhr.open(opt.method ?? "POST", opt.action, true);
  xhr.withCredentials = Boolean(opt.withCredentials);
  if (opt.headers) {
    for (const [k, v] of Object.entries(opt.headers)) xhr.setRequestHeader(k, v);
  }
  xhr.upload.onprogress = (e) => {
    if (e.total > 0) opt.onProgress({ percent: Math.round((e.loaded / e.total) * 100) });
  };
  xhr.onload = () => {
    if (xhr.status >= 200 && xhr.status < 300) {
      opt.onSuccess(xhr.responseText);
    } else {
      opt.onError(new Error(`Upload failed (${xhr.status})`));
    }
  };
  xhr.onerror = () => opt.onError(new Error("Network error"));
  const formData = new FormData();
  if (opt.data) {
    for (const [k, v] of Object.entries(opt.data)) formData.append(k, v);
  }
  formData.append(opt.name ?? "file", opt.file);
  xhr.send(formData);
}

function UploadBase(props: UploadProps & { _dragger?: boolean }) {
  const config = useConfig();
  const cfgPart = useComponentConfig("upload");
  const locale = useLocale("Upload");
  const formItem = useFormItemControl({
    disabled: () => props.disabled,
    id: () => props.id,
    propName: "fileList",
  });
  const semantic = resolveSemantic(cfgPart, () => props);
  const prefix = () => config().getPrefixCls("upload");

  const [fileList, setFileList] = useControlledState<UploadFile[]>({
    value: () => formItem.getValue<UploadFile[]>(props.fileList),
    defaultValue: untrack(() => props.defaultFileList ?? []),
  });

  const [dragOver, setDragOver] = createSignal(false);
  const [previewSrc, setPreviewSrc] = createSignal<string | null>(null);
  const [mountedPreviewSrc, setMountedPreviewSrc] = createSignal<string | null>(null);
  const [previewEntering, setPreviewEntering] = createSignal(false);
  const [closingUids, setClosingUids] = createSignal<Set<string>>(new Set());
  let inputRef: HTMLInputElement | undefined;
  let previewDialogRef: HTMLDialogElement | undefined;
  let previewRaf1: number | undefined;
  let previewRaf2: number | undefined;
  let dragDepth = 0;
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
          dlg.removeAttribute("data-closing");
          if (!dlg.open) {
            if (typeof dlg.showModal === "function") dlg.showModal();
            else dlg.setAttribute("open", "");
          }
          previewRaf2 = window.requestAnimationFrame(() => {
            previewRaf2 = undefined;
            if (untrack(previewSrc)) setPreviewEntering(false);
          });
        };
        previewRaf1 = window.requestAnimationFrame(openDialog);
      } else {
        setPreviewEntering(false);
        const dlg = previewDialogRef;
        if (dlg && dlg.open) {
          if (typeof dlg.close === "function") {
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

  const listType = (): UploadListType => props.listType ?? "text";
  const isCard = () => listType() === "picture-card" || listType() === "picture-circle";

  const emitList = (file: UploadFile, nextList: UploadFile[]) => {
    setFileList(nextList);
    formItem.emitChange(nextList);
    props.onChange?.({ file, fileList: nextList });
  };

  const updateFile = (uid: string, patch: Partial<UploadFile>) => {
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

  const processFiles = async (rawFiles: File[]) => {
    if (formItem.disabled()) return;
    let toUpload = rawFiles;
    if (props.maxCount !== undefined) {
      if (props.maxCount === 1) {
        toUpload = rawFiles.slice(-1);
      } else {
        const room = Math.max(0, props.maxCount - (fileList()?.length ?? 0));
        toUpload = rawFiles.slice(0, room);
      }
    }

    for (const rawFile of toUpload) {
      let file: File = rawFile;
      if (props.beforeUpload) {
        try {
          const res = await props.beforeUpload(rawFile, toUpload);
          if (res === LIST_IGNORE) continue;
          if (res === false) {
            const thumb =
              typeof URL !== "undefined" &&
              typeof URL.createObjectURL === "function" &&
              rawFile.type.startsWith("image/")
                ? URL.createObjectURL(rawFile)
                : undefined;
            if (thumb) objectUrls.add(thumb);
            const manualFile: UploadFile = {
              uid: `s-upload-${++uidSeq}`,
              name: rawFile.name,
              size: rawFile.size,
              type: rawFile.type,
              status: "done",
              percent: 100,
              originFileObj: rawFile,
              thumbUrl: thumb,
            };
            const cur = fileList() ?? [];
            if (props.maxCount === 1) cur.forEach((f) => revokeUrl(f.thumbUrl));
            emitList(manualFile, props.maxCount === 1 ? [manualFile] : [...cur, manualFile]);
            continue;
          }
          if (res instanceof File || (typeof Blob !== "undefined" && res instanceof Blob)) {
            file = res instanceof File ? res : new File([res], rawFile.name, { type: res.type });
          }
        } catch {
          continue;
        }
      }
      const thumb =
        typeof URL !== "undefined" &&
        typeof URL.createObjectURL === "function" &&
        file.type.startsWith("image/")
          ? URL.createObjectURL(file)
          : undefined;
      if (thumb) objectUrls.add(thumb);
      const uploadFile: UploadFile = {
        uid: `s-upload-${++uidSeq}`,
        name: file.name,
        size: file.size,
        type: file.type,
        status: "uploading",
        percent: 0,
        originFileObj: file,
        thumbUrl: thumb,
      };
      const cur = fileList() ?? [];
      if (props.maxCount === 1) cur.forEach((f) => revokeUrl(f.thumbUrl));
      const next = props.maxCount === 1 ? [uploadFile] : [...cur, uploadFile];
      emitList(uploadFile, next);

      const req = props.customRequest ?? defaultXhrRequest;
      req({
        file,
        action: props.action,
        method: props.method,
        headers: props.headers,
        data: props.data,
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
      });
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
    activeXhrs.get(file.uid)?.abort();
    activeXhrs.delete(file.uid);
    revokeUrl(file.thumbUrl);
    const next = (fileList() ?? []).filter((f) => f.uid !== file.uid);
    emitList({ ...file, status: "removed" }, next);
  };

  const handleRemove = async (file: UploadFile) => {
    if (formItem.disabled() || exitTimers.has(file.uid)) return;
    if (props.onRemove) {
      const ok = await props.onRemove(file);
      if (ok === false) return;
    }
    if (prefersReducedMotion() || typeof window === "undefined") {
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
    if (src) setPreviewSrc(src);
  };

  const triggerOpen = () => {
    if (!formItem.disabled()) inputRef?.click();
  };

  const renderFileItem = (file: () => UploadFile) => (
    <Show
      when={!isCard()}
      fallback={
        <div
          data-closing={closingUids().has(file().uid) ? "" : undefined}
          class={semantic.cls(
            "item",
            `${prefix()}-card-item`,
            file().status === "uploading" && `${prefix()}-card-item-uploading`,
            file().status === "error" && `${prefix()}-card-item-error`,
            listType() === "picture-circle" && `${prefix()}-card-circle`
          )}
          style={semantic.sty("item")}
        >
          <Show
            when={file().status !== "uploading" || file().thumbUrl || file().url}
            fallback={<LoaderIcon size={20} class={`${prefix()}-loading-icon`} />}
          >
            <Show when={file().thumbUrl || file().url} fallback={<PaperclipIcon size={20} />}>
              <img
                src={file().url ?? file().thumbUrl}
                alt={file().name}
                onClick={() => handlePreview(file())}
              />
            </Show>
          </Show>
          <div class={`${prefix()}-card-actions`}>
            <Show when={file().url || file().thumbUrl}>
              <button
                type="button"
                class={`${prefix()}-action-btn`}
                aria-label={locale().previewFile}
                onClick={() => handlePreview(file())}
              >
                <EyeIcon size={14} />
              </button>
            </Show>
            <Show when={!formItem.disabled()}>
              <button
                type="button"
                class={`${prefix()}-action-btn`}
                aria-label={locale().removeFile}
                onClick={() => void handleRemove(file())}
              >
                <TrashIcon size={14} />
              </button>
            </Show>
          </div>
          <Show when={file().status === "uploading"}>
            <div class={`${prefix()}-progress`}>
              <div
                class={`${prefix()}-progress-bar`}
                style={{ width: `${file().percent ?? 0}%` }}
              />
            </div>
          </Show>
        </div>
      }
    >
      <Show
        when={listType() === "picture"}
        fallback={
          <div
            data-closing={closingUids().has(file().uid) ? "" : undefined}
            class={semantic.cls(
              "item",
              `${prefix()}-list-item`,
              `${prefix()}-text-item`,
              file().status === "uploading" && `${prefix()}-list-item-uploading`,
              file().status === "error" && `${prefix()}-list-item-error`
            )}
            style={semantic.sty("item")}
          >
            <span class={`${prefix()}-list-item-icon`}>
              <Show when={file().status === "uploading"} fallback={<PaperclipIcon size={13} />}>
                <LoaderIcon size={13} class={`${prefix()}-loading-icon`} />
              </Show>
            </span>
            <span class={`${prefix()}-list-item-name`} title={file().name}>
              {file().name}
            </span>
            <span class={`${prefix()}-list-item-actions`}>
              <Show when={file().url || file().thumbUrl}>
                <Tooltip title={locale().previewFile}>
                  <button
                    type="button"
                    class={`${prefix()}-action-btn`}
                    aria-label={locale().previewFile}
                    onClick={() => handlePreview(file())}
                  >
                    <EyeIcon size={13} />
                  </button>
                </Tooltip>
              </Show>
              <Show when={props.onDownload}>
                <Tooltip title={locale().downloadFile}>
                  <button
                    type="button"
                    class={`${prefix()}-action-btn`}
                    aria-label={locale().downloadFile}
                    onClick={() => props.onDownload?.(file())}
                  >
                    <DownloadIcon size={13} />
                  </button>
                </Tooltip>
              </Show>
              <Tooltip title={locale().removeFile}>
                <button
                  type="button"
                  class={`${prefix()}-action-btn`}
                  aria-label={locale().removeFile}
                  onClick={() => void handleRemove(file())}
                >
                  <TrashIcon size={13} />
                </button>
              </Tooltip>
            </span>
            <Show when={file().status === "uploading"}>
              <div class={`${prefix()}-progress`}>
                <div
                  class={`${prefix()}-progress-bar`}
                  style={{ width: `${file().percent ?? 0}%` }}
                />
              </div>
            </Show>
          </div>
        }
      >
        <div
          data-closing={closingUids().has(file().uid) ? "" : undefined}
          class={semantic.cls(
            "item",
            `${prefix()}-list-item`,
            `${prefix()}-picture-item`,
            file().status === "uploading" && `${prefix()}-list-item-uploading`,
            file().status === "error" && `${prefix()}-list-item-error`
          )}
          style={semantic.sty("item")}
        >
          <div class={`${prefix()}-picture-thumb`}>
            <Show
              when={file().status !== "uploading" || file().thumbUrl || file().url}
              fallback={<LoaderIcon size={18} class={`${prefix()}-loading-icon`} />}
            >
              <Show when={file().thumbUrl || file().url} fallback={<PaperclipIcon size={18} />}>
                <img src={file().url ?? file().thumbUrl} alt={file().name} />
              </Show>
            </Show>
          </div>
          <div class={`${prefix()}-picture-info`}>
            <span class={`${prefix()}-list-item-name`} title={file().name}>
              {file().name}
            </span>
            <Show when={file().status === "uploading"}>
              <div class={`${prefix()}-progress`}>
                <div
                  class={`${prefix()}-progress-bar`}
                  style={{ width: `${file().percent ?? 0}%` }}
                />
              </div>
            </Show>
          </div>
          <span class={`${prefix()}-list-item-actions`}>
            <Show when={file().url || file().thumbUrl}>
              <Tooltip title={locale().previewFile}>
                <button
                  type="button"
                  class={`${prefix()}-action-btn`}
                  aria-label={locale().previewFile}
                  onClick={() => handlePreview(file())}
                >
                  <EyeIcon size={14} />
                </button>
              </Tooltip>
            </Show>
            <Show when={props.onDownload}>
              <Tooltip title={locale().downloadFile}>
                <button
                  type="button"
                  class={`${prefix()}-action-btn`}
                  aria-label={locale().downloadFile}
                  onClick={() => props.onDownload?.(file())}
                >
                  <DownloadIcon size={14} />
                </button>
              </Tooltip>
            </Show>
            <Tooltip title={locale().removeFile}>
              <button
                type="button"
                class={`${prefix()}-action-btn`}
                aria-label={locale().removeFile}
                onClick={() => void handleRemove(file())}
              >
                <TrashIcon size={14} />
              </button>
            </Tooltip>
          </span>
        </div>
      </Show>
    </Show>
  );

  const hiddenInput = (
    <input
      ref={(el) => {
        inputRef = el;
      }}
      id={formItem.id()}
      type="file"
      accept={props.accept}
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

  return (
    <div
      class={semantic.cls("root", prefix(), isCard() && `${prefix()}-card-mode`)}
      style={semantic.sty("root")}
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
            <Show when={props.maxCount === undefined || (fileList()?.length ?? 0) < props.maxCount}>
              <button
                type="button"
                disabled={formItem.disabled()}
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
          role="button"
          tabindex={formItem.disabled() ? -1 : 0}
          aria-disabled={formItem.disabled() ? "true" : undefined}
          class={semantic.cls(
            "trigger",
            props._dragger ? `${prefix()}-drag` : `${prefix()}-select`,
            dragOver() && `${prefix()}-drag-hover`,
            formItem.disabled() && `${prefix()}-disabled`
          )}
          style={semantic.sty("trigger")}
          onClick={triggerOpen}
          onKeyDown={(e) => {
            if (!formItem.disabled() && (e.key === "Enter" || e.key === " ")) {
              e.preventDefault();
              triggerOpen();
            }
          }}
          onDragEnter={(e) => {
            if (!props._dragger || formItem.disabled()) return;
            e.preventDefault();
            dragDepth++;
            setDragOver(true);
          }}
          onDragOver={(e) => {
            if (!props._dragger || formItem.disabled()) return;
            e.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={() => {
            if (!props._dragger || formItem.disabled()) return;
            dragDepth = Math.max(0, dragDepth - 1);
            if (dragDepth === 0) setDragOver(false);
          }}
          onDrop={(e) => {
            if (!props._dragger || formItem.disabled()) return;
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
            <Show when={props._dragger}>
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
            role="dialog"
            aria-modal="true"
            aria-label={locale().previewFile}
            data-entering={previewEntering() ? "" : undefined}
            class={`${prefix()}-preview-modal`}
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
              aria-label="Close"
              onClick={() => setPreviewSrc(null)}
            >
              <CloseIcon size={18} />
            </button>
            <img src={src()} alt={locale().previewFile} class={`${prefix()}-preview-img`} />
          </dialog>
        )}
      </Show>
    </div>
  );
}

function Dragger(props: UploadProps) {
  return <UploadBase {...props} _dragger />;
}

export const Upload = Object.assign(UploadBase, { Dragger, LIST_IGNORE });
export { Dragger as UploadDragger };
export default Upload;
