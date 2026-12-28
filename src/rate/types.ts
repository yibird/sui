import type { JSX } from "@solidjs/web";
import type { SemanticProps } from "_utils/index";
import type { SizeType } from "../config-provider/types";

import type { TooltipProps } from "../tooltip";

export type RateSlots = "root" | "item";

export interface RateCharacterInfo {
  index: number;
  value?: number;
  disabled?: boolean;
  allowHalf?: boolean;
}

export interface RateRef {
  focus: () => void;
  blur: () => void;
}

export interface RateProps extends SemanticProps<RateSlots, RateProps> {
  id?: string;
  count?: number;
  value?: number;
  defaultValue?: number;
  allowHalf?: boolean;
  allowClear?: boolean;
  keyboard?: boolean;
  character?: JSX.Element | ((info: RateCharacterInfo) => JSX.Element);
  disabled?: boolean;
  tooltips?: Array<string | TooltipProps>;
  size?: SizeType;
  autoFocus?: boolean;
  tabIndex?: number;
  onChange?: (value: number) => void;
  onHoverChange?: (value: number) => void;
  onFocus?: JSX.EventHandler<HTMLUListElement, FocusEvent>;
  onBlur?: JSX.EventHandler<HTMLUListElement, FocusEvent>;
  onKeyDown?: JSX.EventHandler<HTMLUListElement, KeyboardEvent>;
  onMouseLeave?: JSX.EventHandler<HTMLUListElement, MouseEvent>;
  ref?: (instance: RateRef) => void;
}
