import type { JSX } from "@solidjs/web";
import type { SemanticProps, SuiColor } from "_utils/index";
import type { SizeType } from "../config-provider/types";
import type { InputStatus } from "../form/useFormItem";
import type { PopupPlacement, PopupTrigger } from "../_internal/types";

export type ColorPickerSlots = "root" | "trigger" | "body" | "content" | "description";
export type ColorFormat = "hex" | "rgb" | "hsb";
export type ColorPickerMode = "single" | "gradient";

export interface GradientStop {
  color: string;
  percent: number;
}

export interface ColorPreset {
  label: JSX.Element;
  colors: Array<string | GradientStop[]>;
  defaultOpen?: boolean;
  key?: string | number;
}

export interface ColorPickerProps extends SemanticProps<
  ColorPickerSlots,
  ColorPickerProps,
  { popup?: string | { root?: string; container?: string } },
  { popup?: JSX.CSSProperties | { root?: JSX.CSSProperties; container?: JSX.CSSProperties } }
> {
  id?: string;
  value?: string | SuiColor | GradientStop[] | null;
  defaultValue?: string | SuiColor | GradientStop[] | null;
  mode?: ColorPickerMode | ColorPickerMode[];
  format?: ColorFormat;
  defaultFormat?: ColorFormat;
  valueFormat?: ColorFormat;
  size?: SizeType;
  status?: InputStatus;
  disabled?: boolean;
  disabledAlpha?: boolean;
  disabledFormat?: boolean;
  allowClear?: boolean;
  destroyOnHidden?: boolean;
  autoAdjustOverflow?: boolean;
  getPopupContainer?: (triggerNode?: HTMLElement) => HTMLElement;
  showText?: boolean | ((color: SuiColor) => JSX.Element);
  presets?: ColorPreset[];
  trigger?: PopupTrigger;
  placement?: PopupPlacement;
  arrow?: boolean | { pointAtCenter?: boolean };
  open?: boolean;
  defaultOpen?: boolean;
  children?: JSX.Element;
  panelRender?: (
    panel: JSX.Element,
    extra: { components: { Picker: JSX.Element; Presets: JSX.Element } }
  ) => JSX.Element;
  onChange?: (color: SuiColor, css: string) => void;
  onChangeComplete?: (color: SuiColor) => void;
  onFormatChange?: (format: ColorFormat) => void;
  onModeChange?: (mode: ColorPickerMode) => void;
  onOpenChange?: (open: boolean) => void;
  onClear?: () => void;
}
