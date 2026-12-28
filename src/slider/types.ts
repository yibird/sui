import type { JSX } from "@solidjs/web";
import type { SemanticProps } from "_utils/index";

export type SliderSlots = "root" | "rail" | "track" | "tracks" | "handle";

export type SliderMarks = Record<
  number,
  JSX.Element | { style?: JSX.CSSProperties; label?: JSX.Element }
>;

export interface SliderRangeConfig {
  draggableTrack?: boolean;
  editable?: boolean;
  minCount?: number;
  maxCount?: number;
}

export interface SliderTooltipProps {
  open?: boolean;
  formatter?: null | ((value?: number) => JSX.Element);
  placement?: "top" | "bottom" | "left" | "right";
  getPopupContainer?: (triggerNode?: HTMLElement) => HTMLElement;
  autoAdjustOverflow?: boolean;
}

export interface SliderRef {
  focus: () => void;
  blur: () => void;
}

export type SliderValue = number | number[];

export interface SliderProps extends SemanticProps<SliderSlots, SliderProps> {
  id?: string;
  ref?: SliderRef | ((instance: SliderRef) => void);
  min?: number;
  max?: number;
  step?: number | null;
  value?: SliderValue;
  defaultValue?: SliderValue;
  range?: boolean | SliderRangeConfig;
  disabled?: boolean | boolean[];
  dots?: boolean;
  included?: boolean;
  marks?: SliderMarks;
  mark?: (info: { point: number; label?: JSX.Element }) => JSX.Element;
  vertical?: boolean;
  orientation?: "horizontal" | "vertical";
  reverse?: boolean;
  keyboard?: boolean;
  autoFocus?: boolean;
  startPoint?: number;
  tabIndex?: number | number[];
  ariaLabelForHandle?: string | string[];
  ariaLabelledByForHandle?: string | string[];
  ariaDescribedByForHandle?: string | string[];
  ariaRequired?: boolean;
  ariaValueTextFormatterForHandle?:
    | ((value: number) => string)
    | Array<((value: number) => string) | undefined>;
  tooltip?: SliderTooltipProps;
  handleRender?: (
    node: JSX.Element,
    info: { value: number; dragging: boolean; index: number }
  ) => JSX.Element;
  onChange?: (value: SliderValue) => void;
  onChangeComplete?: (value: SliderValue) => void;
}
