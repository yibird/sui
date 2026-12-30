import { Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import { Download, Eye, Loader, Paperclip, Trash } from "_icon";
import { Tooltip } from "../tooltip";
import { defaultIsImageUrl, getUploadProgressBarStyle, resolveUploadListBool } from "./helpers";
import type {
  ShowUploadListInterface,
  UploadFile,
  UploadListType,
  UploadProgressProps,
} from "./types";

function UploadItemIcon(props: { render: () => unknown }) {
  return <>{props.render()}</>;
}

export interface UploadListItemProps {
  prefix: string;
  file: () => UploadFile;
  fileList: () => UploadFile[];
  listType: UploadListType;
  isCard: boolean;
  disabled: boolean;
  closing: boolean;
  itemCls: string;
  itemSty?: JSX.CSSProperties;
  listCfg: ShowUploadListInterface;
  progress?: UploadProgressProps;
  hasOnDownload: boolean;
  previewLabel: string;
  downloadLabel: string;
  removeLabel: string;
  uploadingLabel: string;
  uploadErrorLabel: string;
  iconRender?: (file: UploadFile, listType?: UploadListType) => JSX.Element;
  isImageUrl?: (file: UploadFile) => boolean;
  itemRender?: (
    originNode: JSX.Element,
    file: UploadFile,
    fileList: UploadFile[],
    actions: { download: () => void; preview: () => void; remove: () => void }
  ) => JSX.Element;
  onPreview: (file: UploadFile) => void;
  onDownload: (file: UploadFile) => void;
  onRemove: (file: UploadFile) => void;
}

export function UploadListItem(props: UploadListItemProps) {
  const { file } = props;
  const actions = {
    download: () => props.onDownload(file()),
    preview: () => props.onPreview(file()),
    remove: () => props.onRemove(file()),
  };

  const checkIsImage = (f: UploadFile) =>
    props.isImageUrl ? props.isImageUrl(f) : defaultIsImageUrl(f);

  const renderIconNode = (f: UploadFile, size: number) => {
    if (props.iconRender) return props.iconRender(f, props.listType);
    if (f.status === "uploading") {
      return <Loader size={size} class={`${props.prefix}-loading-icon`} />;
    }
    return <Paperclip size={size} />;
  };

  const progressWrapStyle = () =>
    props.progress?.strokeWidth ? { height: `${props.progress.strokeWidth}px` } : undefined;

  const showPreview = () =>
    resolveUploadListBool(
      props.listCfg.showPreviewIcon,
      file(),
      Boolean(file().url || file().thumbUrl)
    );
  const showDownload = () =>
    resolveUploadListBool(props.listCfg.showDownloadIcon, file(), props.hasOnDownload);
  const showRemove = () =>
    resolveUploadListBool(props.listCfg.showRemoveIcon, file(), !props.disabled);

  const previewIconNode = () => {
    const custom = props.listCfg.previewIcon;
    return typeof custom === "function"
      ? custom(file())
      : (custom ?? <Eye size={props.isCard ? 16 : 13} />);
  };
  const downloadIconNode = () => {
    const custom = props.listCfg.downloadIcon;
    return typeof custom === "function"
      ? custom(file())
      : (custom ?? <Download size={props.isCard ? 16 : props.listType === "picture" ? 14 : 13} />);
  };
  const removeIconNode = () => {
    const custom = props.listCfg.removeIcon;
    return typeof custom === "function"
      ? custom(file())
      : (custom ?? <Trash size={props.isCard ? 16 : props.listType === "text" ? 13 : 14} />);
  };
  const errorTitle = () => {
    const f = file();
    if (f.status !== "error") return undefined;
    if (typeof f.response === "string" && f.response) return f.response;
    if (f.error instanceof Error && f.error.message) return f.error.message;
    if (typeof f.error === "string" && f.error) return f.error;
    return props.uploadErrorLabel;
  };
  const extraNode = () => {
    const ex = props.listCfg.extra;
    return typeof ex === "function" ? ex(file()) : ex;
  };

  const renderProgress = () => (
    <Show when={file().status === "uploading"}>
      <div class={`${props.prefix}-progress`} style={progressWrapStyle()}>
        <div
          class={`${props.prefix}-progress-bar`}
          style={getUploadProgressBarStyle(file().percent, props.progress)}
        />
      </div>
    </Show>
  );

  const renderRowActions = () => (
    <span class={`${props.prefix}-list-item-actions`}>
      <Show when={showPreview()}>
        <Tooltip title={props.previewLabel}>
          <button
            type="button"
            class={`${props.prefix}-action-btn`}
            aria-label={props.previewLabel}
            onClick={actions.preview}
          >
            {previewIconNode()}
          </button>
        </Tooltip>
      </Show>
      <Show when={showDownload()}>
        <Tooltip title={props.downloadLabel}>
          <button
            type="button"
            class={`${props.prefix}-action-btn`}
            aria-label={props.downloadLabel}
            onClick={actions.download}
          >
            {downloadIconNode()}
          </button>
        </Tooltip>
      </Show>
      <Show when={showRemove()}>
        <Tooltip title={props.removeLabel}>
          <button
            type="button"
            class={`${props.prefix}-action-btn`}
            aria-label={props.removeLabel}
            onClick={actions.remove}
          >
            {removeIconNode()}
          </button>
        </Tooltip>
      </Show>
    </span>
  );

  const wrapErrorTooltip = (node: JSX.Element) => (
    <Show when={file().status === "error"} fallback={node}>
      <Tooltip
        title={errorTitle()}
        wrapperStyle={props.isCard ? undefined : { display: "flex", width: "100%" }}
      >
        {node}
      </Tooltip>
    </Show>
  );

  const originNode = (
    <Show
      when={!props.isCard}
      fallback={wrapErrorTooltip(
        <div
          data-closing={props.closing ? "" : undefined}
          class={`${props.itemCls} ${props.prefix}-card-item${
            file().status === "uploading" ? ` ${props.prefix}-card-item-uploading` : ""
          }${file().status === "error" ? ` ${props.prefix}-card-item-error` : ""}${
            props.listType === "picture-circle" ? ` ${props.prefix}-card-circle` : ""
          }`}
          style={props.itemSty}
        >
          <Show
            when={file().status !== "uploading"}
            fallback={
              <>
                <div class={`${props.prefix}-card-uploading-text`}>{props.uploadingLabel}</div>
                {renderProgress()}
              </>
            }
          >
            <Show
              when={(file().thumbUrl || file().url) && checkIsImage(file())}
              fallback={
                <div class={`${props.prefix}-card-item-file`}>
                  <UploadItemIcon render={() => renderIconNode(file(), 20)} />
                  <Show when={file().status === "error"}>
                    <span class={`${props.prefix}-card-item-name`} title={file().name}>
                      {file().name}
                    </span>
                  </Show>
                </div>
              }
            >
              <img
                src={file().url ?? file().thumbUrl}
                alt={file().name}
                crossorigin={file().crossOrigin}
                onClick={actions.preview}
              />
            </Show>
            <div class={`${props.prefix}-card-actions`}>
              <Show when={showPreview()}>
                <button
                  type="button"
                  class={`${props.prefix}-action-btn`}
                  aria-label={props.previewLabel}
                  onClick={actions.preview}
                >
                  {previewIconNode()}
                </button>
              </Show>
              <Show when={showDownload()}>
                <button
                  type="button"
                  class={`${props.prefix}-action-btn`}
                  aria-label={props.downloadLabel}
                  onClick={actions.download}
                >
                  {downloadIconNode()}
                </button>
              </Show>
              <Show when={showRemove()}>
                <button
                  type="button"
                  class={`${props.prefix}-action-btn`}
                  aria-label={props.removeLabel}
                  onClick={actions.remove}
                >
                  {removeIconNode()}
                </button>
              </Show>
            </div>
          </Show>
        </div>
      )}
    >
      <Show
        when={props.listType === "picture"}
        fallback={wrapErrorTooltip(
          <div
            data-closing={props.closing ? "" : undefined}
            class={`${props.itemCls} ${props.prefix}-list-item ${props.prefix}-text-item${
              file().status === "uploading" ? ` ${props.prefix}-list-item-uploading` : ""
            }${file().status === "error" ? ` ${props.prefix}-list-item-error` : ""}`}
            style={props.itemSty}
          >
            <span class={`${props.prefix}-list-item-icon`}>
              <UploadItemIcon render={() => renderIconNode(file(), 13)} />
            </span>
            <span
              class={`${props.prefix}-list-item-name`}
              title={file().name}
              onClick={() => {
                if (showPreview()) actions.preview();
              }}
            >
              {file().name}
              {extraNode()}
            </span>
            {renderRowActions()}
            {renderProgress()}
          </div>
        )}
      >
        {wrapErrorTooltip(
          <div
            data-closing={props.closing ? "" : undefined}
            class={`${props.itemCls} ${props.prefix}-list-item ${props.prefix}-picture-item${
              file().status === "uploading" ? ` ${props.prefix}-list-item-uploading` : ""
            }${file().status === "error" ? ` ${props.prefix}-list-item-error` : ""}`}
            style={props.itemSty}
          >
            <div class={`${props.prefix}-picture-thumb`}>
              <Show
                when={file().status !== "uploading" || file().thumbUrl || file().url}
                fallback={<UploadItemIcon render={() => renderIconNode(file(), 18)} />}
              >
                <Show
                  when={(file().thumbUrl || file().url) && checkIsImage(file())}
                  fallback={<UploadItemIcon render={() => renderIconNode(file(), 18)} />}
                >
                  <img
                    src={file().url ?? file().thumbUrl}
                    alt={file().name}
                    crossorigin={file().crossOrigin}
                    onClick={() => {
                      if (showPreview()) actions.preview();
                    }}
                  />
                </Show>
              </Show>
            </div>
            <div class={`${props.prefix}-picture-info`}>
              <span
                class={`${props.prefix}-list-item-name`}
                title={file().name}
                onClick={() => {
                  if (showPreview()) actions.preview();
                }}
              >
                {file().name}
                {extraNode()}
              </span>
              {renderProgress()}
            </div>
            {renderRowActions()}
          </div>
        )}
      </Show>
    </Show>
  );

  return (
    <Show when={props.itemRender} fallback={originNode}>
      {(ir) => <>{() => ir()(originNode, file(), props.fileList(), actions)}</>}
    </Show>
  );
}
