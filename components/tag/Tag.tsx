import { createMemo, createSignal, Show, type ParentProps } from "solid-js";
import type { JSX } from "@solidjs/web";
import {
  ANTD_PRESET_COLORS,
  CloseIcon,
  resolveSemantic,
  triggerWave,
  type AntdPresetColorKey,
  type SemanticProps,
} from "_utils/index";
import { useComponentConfig, useConfig } from "_hooks/useConfig";
import { useResolvedDark } from "_hooks/useTheme";
import "./style/index.less";

export type TagSlots = "root" | "icon" | "content" | "close";
export type TagStatusColor = "default" | "success" | "processing" | "error" | "warning" | "info" | "primary";
export type TagInverseColor = `${AntdPresetColorKey}-inverse`;
export type TagPresetColor = TagStatusColor | AntdPresetColorKey | TagInverseColor;
export type TagVariant = "filled" | "outlined" | "solid";

export interface TagProps extends ParentProps, SemanticProps<TagSlots> {
  prefixCls?: string;
  color?: TagPresetColor | (string & {});
  closable?: boolean;
  closeIcon?: JSX.Element;
  icon?: JSX.Element;
  bordered?: boolean;
  variant?: TagVariant;
  onClose?: (e: MouseEvent) => void;
  onClick?: (e: MouseEvent) => void;
}

export interface CheckableTagProps extends ParentProps, SemanticProps<"root"> {
  prefixCls?: string;
  checked: boolean;
  disabled?: boolean;
  onChange?: (checked: boolean) => void;
}

const STATUS_COLORS = new Set<string>([
  "default",
  "success",
  "processing",
  "error",
  "warning",
  "info",
  "primary",
]);

function TagBase(props: TagProps) {
  const config = useConfig();
  const cfgPart = useComponentConfig("tag");
  const isDark = useResolvedDark(() => config().theme?.mode);
  const semantic = resolveSemantic(cfgPart, () => props);
  const prefix = () => config().getPrefixCls("tag", props.prefixCls);

  const [visible, setVisible] = createSignal(true);

  const color = () => props.color ?? "default";
  const isStatus = () => STATUS_COLORS.has(color());
  const isInversePreset = () =>
    color().endsWith("-inverse") && color().slice(0, -8) in ANTD_PRESET_COLORS;
  const isNamedPreset = () => color() in ANTD_PRESET_COLORS;
  const isCustomColor = () => !isStatus() && !isNamedPreset() && !isInversePreset();

  // Exact Antd 5 behavior: custom hex colors default to solid filled with white text!
  const effectiveVariant = createMemo<TagVariant>(() => {
    if (props.variant) return props.variant;
    if (isInversePreset() || isCustomColor()) return "solid";
    if (props.bordered === false) return "filled";
    return "outlined";
  });

  const colorStyle = createMemo<JSX.CSSProperties | undefined>(() => {
    const c = color();
    const dark = isDark();

    if (isInversePreset()) {
      const key = c.slice(0, -8) as AntdPresetColorKey;
      const pal = ANTD_PRESET_COLORS[key][dark ? "dark" : "light"];
      return {
        background: pal.solid,
        "border-color": pal.solid,
        color: "#ffffff",
      };
    }

    if (isNamedPreset()) {
      const pal = ANTD_PRESET_COLORS[c as AntdPresetColorKey][dark ? "dark" : "light"];
      if (effectiveVariant() === "solid") {
        return {
          background: pal.solid,
          "border-color": pal.solid,
          color: "#ffffff",
        };
      }
      return {
        background: pal.bg,
        "border-color": effectiveVariant() === "filled" ? "transparent" : pal.border,
        color: pal.text,
      };
    }

    if (isCustomColor()) {
      if (effectiveVariant() === "outlined") {
        return {
          color: c,
          "border-color": c,
          background: "transparent",
        };
      }
      if (effectiveVariant() === "filled") {
        return {
          color: c,
          background: `color-mix(in srgb, ${c} 12%, transparent)`,
          "border-color": "transparent",
        };
      }
      // Solid custom color (Antd default for #f50, #2db7f5, #87d068, #108ee9, etc.)
      return {
        background: c,
        "border-color": "transparent",
        color: "#ffffff",
      };
    }

    return undefined;
  });

  const handleClose = (e: MouseEvent) => {
    e.stopPropagation();
    props.onClose?.(e);
    if (e.defaultPrevented) return;
    setVisible(false);
  };

  return (
    <Show when={visible()}>
      <span
        class={semantic.cls(
          "root",
          prefix(),
          `${prefix()}-variant-${effectiveVariant()}`,
          isStatus() && `${prefix()}-color-${color()}`,
          props.bordered === false && `${prefix()}-borderless`
        )}
        style={semantic.sty("root", colorStyle())}
        onClick={(e) => props.onClick?.(e)}
      >
        <Show when={props.icon !== undefined}>
          <span class={semantic.cls("icon", `${prefix()}-icon`)} style={semantic.sty("icon")}>
            {props.icon}
          </span>
        </Show>
        <span class={semantic.cls("content", `${prefix()}-content`)} style={semantic.sty("content")}>
          {props.children}
        </span>
        <Show when={props.closable}>
          <button
            type="button"
            class={semantic.cls("close", `${prefix()}-close-icon`)}
            style={semantic.sty("close")}
            aria-label="Remove tag"
            onClick={handleClose}
          >
            {props.closeIcon ?? <CloseIcon size={10} />}
          </button>
        </Show>
      </span>
    </Show>
  );
}

function CheckableTag(props: CheckableTagProps) {
  const config = useConfig();
  const semantic = resolveSemantic(() => undefined, () => props);
  const prefix = () => config().getPrefixCls("tag-checkable", props.prefixCls);
  let btnRef: HTMLButtonElement | undefined;

  return (
    <button
      ref={btnRef}
      type="button"
      role="checkbox"
      aria-checked={props.checked ? "true" : "false"}
      disabled={props.disabled}
      class={semantic.cls(
        "root",
        prefix(),
        props.checked && `${prefix()}-checked`,
        props.disabled && `${prefix()}-disabled`
      )}
      style={semantic.sty("root")}
      onClick={() => {
        if (props.disabled) return;
        if (!config().wave?.disabled && btnRef) {
          triggerWave(btnRef, "var(--sui-primary)");
        }
        props.onChange?.(!props.checked);
      }}
    >
      {props.children}
    </button>
  );
}

export const Tag = Object.assign(TagBase, { CheckableTag });
export { CheckableTag };
export default Tag;
