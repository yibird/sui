import type { ParentProps } from "solid-js";
import type { JSX } from "@solidjs/web";
import type { SemanticProps } from "_utils/index";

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
  crossOrigin?: "anonymous" | "use-credentials" | "";
  lastModifiedDate?: Date;
  filename?: string;
  originFileObj?: File;
  response?: unknown;
  error?: unknown;
}

export interface UploadAcceptConfig {
  format: string;
  filter?: "native" | ((file: File) => boolean);
}

export interface ShowUploadListInterface {
  extra?: JSX.Element | ((file: UploadFile) => JSX.Element);
  showPreviewIcon?: boolean | ((file: UploadFile) => boolean);
  showDownloadIcon?: boolean | ((file: UploadFile) => boolean);
  showRemoveIcon?: boolean | ((file: UploadFile) => boolean);
  previewIcon?: JSX.Element | ((file: UploadFile) => JSX.Element);
  removeIcon?: JSX.Element | ((file: UploadFile) => JSX.Element);
  downloadIcon?: JSX.Element | ((file: UploadFile) => JSX.Element);
}

export interface UploadProgressProps {
  strokeWidth?: number;
  strokeColor?: string | { "0%"?: string; "100%"?: string };
  showInfo?: boolean;
  format?: (percent?: number) => JSX.Element;
}

export interface UploadRequestOption {
  file: File;
  filename?: string;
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

export interface UploadProps extends ParentProps, SemanticProps<UploadSlots, UploadProps> {
  id?: string;
  action?: string | ((file: File) => Promise<string>);
  method?: string;
  headers?: Record<string, string>;
  data?:
    | Record<string, string>
    | ((file: File) => Record<string, string> | Promise<Record<string, string>>);
  name?: string;
  withCredentials?: boolean;
  accept?: string | UploadAcceptConfig;
  multiple?: boolean;
  directory?: boolean;
  disabled?: boolean;
  openFileDialogOnClick?: boolean;
  pastable?: boolean;
  maxCount?: number;
  listType?: UploadListType;
  fileList?: UploadFile[];
  defaultFileList?: UploadFile[];
  showUploadList?: boolean | ShowUploadListInterface;
  progress?: UploadProgressProps;
  previewFile?: (file: File | Blob) => Promise<string>;
  iconRender?: (file: UploadFile, listType?: UploadListType) => JSX.Element;
  isImageUrl?: (file: UploadFile) => boolean;
  itemRender?: (
    originNode: JSX.Element,
    file: UploadFile,
    fileList: UploadFile[],
    actions: { download: () => void; preview: () => void; remove: () => void }
  ) => JSX.Element;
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
  onFocus?: (e: FocusEvent) => void;
}
