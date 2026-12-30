import type { ParentProps } from "solid-js";
import type { JSX } from "@solidjs/web";
import type { AntdPresetColorKey, SemanticProps } from "_utils/index";

export type TagSlots = "root" | "icon" | "content" | "close";
export type TagStatusColor =
  | "default"
  | "success"
  | "processing"
  | "error"
  | "warning"
  | "info"
  | "primary";
export type TagInverseColor = `${AntdPresetColorKey}-inverse`;
export type TagPresetColor = TagStatusColor | AntdPresetColorKey | TagInverseColor;
export type TagVariant = "filled" | "outlined" | "solid";

export interface TagProps extends ParentProps, SemanticProps<TagSlots, TagProps> {
  color?: TagPresetColor | (string & {});
  closable?:
    | boolean
    | {
        closeIcon?: JSX.Element;
        disabled?: boolean;
        onClose?: (e: MouseEvent) => void;
        "aria-label"?: string;
      };
  closeIcon?: boolean | JSX.Element | null;
  icon?: JSX.Element;
  bordered?: boolean;
  variant?: TagVariant;
  disabled?: boolean;
  href?: string;
  target?: string;
  onClose?: (e: MouseEvent) => void;
  onClick?: (e: MouseEvent) => void;
}

export interface CheckableTagProps extends ParentProps, SemanticProps<"root", CheckableTagProps> {
  checked: boolean;
  disabled?: boolean;
  icon?: JSX.Element;
  onChange?: (checked: boolean) => void;
}

export type CheckableTagGroupValue = string | number;

export interface CheckableTagGroupOption<
  T extends CheckableTagGroupValue = CheckableTagGroupValue,
> {
  label: JSX.Element;
  value: T;
  icon?: JSX.Element;
  disabled?: boolean;
  class?: string;
  style?: JSX.CSSProperties;
}

export interface CheckableTagGroupProps<
  T extends CheckableTagGroupValue = CheckableTagGroupValue,
> extends SemanticProps<"root" | "item", CheckableTagGroupProps<T>> {
  options: Array<T | CheckableTagGroupOption<T>>;
  multiple?: boolean;
  disabled?: boolean;
  value?: T | T[] | null;
  defaultValue?: T | T[] | null;
  onChange?: (value: T | T[] | null) => void;
}
