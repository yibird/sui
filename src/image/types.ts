import type { ParentProps } from "solid-js";
import type { JSX } from "@solidjs/web";
import type { SemanticProps } from "_utils/index";

export type ImageSlots = "root" | "image" | "cover";

export interface ImageTransformType {
  x: number;
  y: number;
  scale: number;
  rotate: number;
  flipX: boolean;
  flipY: boolean;
}

export type ImageTransformAction =
  | "zoomIn"
  | "zoomOut"
  | "rotateLeft"
  | "rotateRight"
  | "flipX"
  | "flipY"
  | "reset"
  | "move"
  | "wheel"
  | "doubleClick";

export interface ImagePopupSemanticClasses {
  root?: string;
  mask?: string;
  body?: string;
  footer?: string;
  actions?: string;
  close?: string;
}

export interface ImagePopupSemanticStyles {
  root?: JSX.CSSProperties;
  mask?: JSX.CSSProperties;
  body?: JSX.CSSProperties;
  footer?: JSX.CSSProperties;
  actions?: JSX.CSSProperties;
  close?: JSX.CSSProperties;
}

export interface ImagePreviewActionsInfo {
  transform: ImageTransformType;
  actions: {
    onZoomIn: () => void;
    onZoomOut: () => void;
    onRotateLeft: () => void;
    onRotateRight: () => void;
    onFlipX: () => void;
    onFlipY: () => void;
    onReset: () => void;
    onClose?: () => void;
    onActive?: (offset: number) => void;
  };
  icons?: {
    flipYIcon: JSX.Element;
    flipXIcon: JSX.Element;
    rotateLeftIcon: JSX.Element;
    rotateRightIcon: JSX.Element;
    zoomOutIcon: JSX.Element;
    zoomInIcon: JSX.Element;
    prevIcon?: JSX.Element;
    nextIcon?: JSX.Element;
  };
  image?: {
    url: string;
    alt?: string;
    width?: number | string;
    height?: number | string;
  };
  current: number;
  total: number;
}

export type ImagePreviewToolbarRender = (
  originalNode: JSX.Element,
  info: ImagePreviewActionsInfo
) => JSX.Element;

export interface ImagePreviewConfig {
  open?: boolean;
  /** @deprecated Use `open` instead */
  visible?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** @deprecated Use `onOpenChange` instead */
  onVisibleChange?: (open: boolean, prevOpen: boolean) => void;
  src?: string;
  cover?: JSX.Element;
  mask?: JSX.Element | boolean | { enabled?: boolean; blur?: boolean; closable?: boolean };
  maskClassName?: string;
  minScale?: number;
  maxScale?: number;
  scaleStep?: number;
  movable?: boolean;
  wheel?: boolean | { wheelDisabled?: boolean };
  focusTrap?: boolean;
  getContainer?: HTMLElement | (() => HTMLElement) | false;
  zIndex?: number;
  destroyOnHidden?: boolean;
  modalRender?: (node: JSX.Element) => JSX.Element;
  closeIcon?: JSX.Element;
  actionsRender?: ImagePreviewToolbarRender;
  /** @deprecated Use `actionsRender` instead */
  toolbarRender?: ImagePreviewToolbarRender;
  imageRender?: (
    originalNode: JSX.Element,
    info: {
      transform: ImageTransformType;
      image: { url: string; alt?: string; width?: number | string; height?: number | string };
      current: number;
    }
  ) => JSX.Element;
  countRender?: (current: number, total: number) => JSX.Element;
  onTransform?: (info: { transform: ImageTransformType; action: ImageTransformAction }) => void;
  rootClass?: string;
  /** @deprecated Use `rootClass` instead */
  rootClassName?: string;
}

export interface ImageProps extends SemanticProps<
  ImageSlots | "toolbar",
  ImageProps,
  { popup?: string | ImagePopupSemanticClasses },
  { popup?: JSX.CSSProperties | ImagePopupSemanticStyles }
> {
  src?: string;
  alt?: string;
  width?: number | string;
  height?: number | string;
  fallback?: string;
  placeholder?: boolean | JSX.Element;
  preview?: boolean | ImagePreviewConfig;
  loading?: "eager" | "lazy";
  crossorigin?: "anonymous" | "use-credentials" | "";
  /** @deprecated Use `rootClass` instead */
  rootClassName?: string;
  /** @deprecated Use `styles.root` instead */
  wrapperStyle?: JSX.CSSProperties;
  onError?: (e: Event) => void;
  onLoad?: (e: Event) => void;
  onClick?: (e: MouseEvent) => void;
}

export interface PreviewGroupItem {
  id?: string;
  src: string;
  alt?: string;
  width?: number | string;
  height?: number | string;
}

export interface ImagePreviewGroupProps
  extends
    ParentProps,
    SemanticProps<
      ImageSlots | "toolbar",
      ImagePreviewGroupProps,
      { popup?: string | ImagePopupSemanticClasses },
      { popup?: JSX.CSSProperties | ImagePopupSemanticStyles }
    > {
  items?: Array<string | PreviewGroupItem>;
  fallback?: string;
  previewPrefixCls?: string;
  preview?:
    | boolean
    | (Omit<ImagePreviewConfig, "onOpenChange"> & {
        current?: number;
        onChange?: (current: number, prev: number) => void;
        onOpenChange?: (open: boolean, info?: { current: number }) => void;
      });
}
