import { isString } from "_utils/index";
import type { UploadFile, UploadProgressProps, UploadRequestOption } from "./types";

export const LIST_IGNORE = "__SUI_UPLOAD_LIST_IGNORE__";

let uidSeq = 0;

export function nextUploadUid(): string {
  return `s-upload-${++uidSeq}`;
}

export function defaultIsImageUrl(file: UploadFile): boolean {
  if (file.type?.startsWith("image/")) return true;
  const target = file.url ?? file.thumbUrl ?? file.name ?? "";
  if (target.startsWith("data:image/") || target.startsWith("blob:")) return true;
  return /\.(png|jpe?g|gif|webp|svg|bmp|ico|avif)(\?.*)?$/i.test(target);
}

export function defaultXhrRequest(opt: UploadRequestOption): XMLHttpRequest | undefined {
  if (!opt.action) {
    opt.onProgress({ percent: 100 });
    opt.onSuccess({ ok: true });
    return undefined;
  }
  const xhr = new XMLHttpRequest();
  xhr.open(opt.method ?? "POST", opt.action, true);
  xhr.withCredentials = Boolean(opt.withCredentials);
  if (opt.headers) {
    for (const [k, v] of Object.entries(opt.headers)) xhr.setRequestHeader(k, v);
  }
  xhr.upload.addEventListener("progress", (e) => {
    if (e.total > 0) opt.onProgress({ percent: Math.round((e.loaded / e.total) * 100) });
  });
  xhr.addEventListener("load", () => {
    if (xhr.status >= 200 && xhr.status < 300) {
      opt.onSuccess(xhr.responseText);
    } else {
      opt.onError(new Error(`Upload failed (${xhr.status})`));
    }
  });
  xhr.addEventListener("error", () => opt.onError(new Error("Network error")));
  const formData = new FormData();
  if (opt.data) {
    for (const [k, v] of Object.entries(opt.data)) formData.append(k, v);
  }
  formData.append(opt.name ?? "file", opt.file);
  xhr.send(formData);
  return xhr;
}

export function resolveUploadListBool(
  opt: boolean | ((f: UploadFile) => boolean) | undefined,
  file: UploadFile,
  fallback: boolean
): boolean {
  return typeof opt === "function" ? opt(file) : (opt ?? fallback);
}

export function getUploadProgressBarStyle(
  percent: number | undefined,
  progress?: UploadProgressProps
) {
  const strokeColor = progress?.strokeColor;
  const bg = isString(strokeColor)
    ? strokeColor
    : strokeColor
      ? `linear-gradient(to right, ${strokeColor["0%"] ?? "#108ee9"}, ${strokeColor["100%"] ?? "#87d068"})`
      : undefined;
  return {
    width: `${percent ?? 0}%`,
    ...(bg ? { background: bg } : {}),
  };
}
