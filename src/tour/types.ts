import type { JSX } from "@solidjs/web";
import type { SemanticProps } from "_utils/index";

export type TourSlots =
  | "root"
  | "mask"
  | "section"
  | "header"
  | "title"
  | "description"
  | "cover"
  | "footer"
  | "indicators"
  | "indicator"
  | "actions"
  | "close";

export type TourPlacement =
  | "top"
  | "topLeft"
  | "topRight"
  | "bottom"
  | "bottomLeft"
  | "bottomRight"
  | "left"
  | "leftTop"
  | "leftBottom"
  | "right"
  | "rightTop"
  | "rightBottom"
  | "center";

export interface TourStepProps {
  target?: (() => HTMLElement | null | undefined) | null;
  title?: JSX.Element;
  description?: JSX.Element;
  cover?: JSX.Element;
  placement?: TourPlacement;
  type?: "default" | "primary";
  mask?: boolean | { style?: JSX.CSSProperties; color?: string };
  arrow?: boolean | { pointAtCenter?: boolean };
  gap?: { offset?: number | [number, number]; radius?: number };
  scrollIntoViewOptions?: boolean | ScrollIntoViewOptions;
  nextButtonProps?: {
    children?: JSX.Element;
    onClick?: () => void;
    disabled?: boolean;
    class?: string;
    style?: JSX.CSSProperties;
  };
  prevButtonProps?: {
    children?: JSX.Element;
    onClick?: () => void;
    disabled?: boolean;
    class?: string;
    style?: JSX.CSSProperties;
  };
  closeIcon?: boolean | JSX.Element;
  class?: string;
  style?: JSX.CSSProperties;
  classes?: Partial<Record<TourSlots, string>>;
  styles?: Partial<Record<TourSlots, JSX.CSSProperties>>;
}

export interface TourProps extends SemanticProps<TourSlots, TourProps> {
  open?: boolean;
  current?: number;
  defaultCurrent?: number;
  steps?: TourStepProps[];
  type?: "default" | "primary";
  mask?: boolean | { style?: JSX.CSSProperties; color?: string };
  placement?: TourPlacement;
  arrow?: boolean | { pointAtCenter?: boolean };
  gap?: { offset?: number | [number, number]; radius?: number };
  keyboard?: boolean;
  getPopupContainer?: (triggerNode?: HTMLElement) => HTMLElement;
  scrollIntoViewOptions?: boolean | ScrollIntoViewOptions;
  indicatorsRender?: (current: number, total: number) => JSX.Element;
  actionsRender?: (
    originNode: JSX.Element,
    info: { current: number; total: number }
  ) => JSX.Element;
  closeIcon?: boolean | JSX.Element;
  disabledInteraction?: boolean;
  zIndex?: number;
  onChange?: (current: number) => void;
  onClose?: (current: number) => void;
  onFinish?: () => void;
}
