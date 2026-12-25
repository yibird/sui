import { createMemo, createSignal, For, Show, untrack, type ParentProps } from "solid-js";
import type { JSX } from "@solidjs/web";
import {
  ANTD_PRESET_COLORS,
  CloseIcon,
  computeContrastForeground,
  prefersReducedMotion,
  resolveSemantic,
  triggerWave,
  type AntdPresetColorKey,
  type SemanticProps,
} from "_utils/index";
import { useComponentConfig, useConfig } from "_hooks/useConfig";
import { useControlledState } from "_hooks/useControlledState";
import { useResolvedDarkFromTheme } from "_hooks/useTheme";
import "./style/index.less";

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

export interface TagProps extends ParentProps, SemanticProps<TagSlots> {
  color?: TagPresetColor | (string & {});
  closable?: boolean | { closeIcon?: JSX.Element; "aria-label"?: string };
  closeIcon?: JSX.Element;
  icon?: JSX.Element;
  bordered?: boolean;
  variant?: TagVariant;
  disabled?: boolean;
  href?: string;
  target?: string;
  onClose?: (e: MouseEvent) => void;
  onClick?: (e: MouseEvent) => void;
}

export interface CheckableTagProps extends ParentProps, SemanticProps<"root"> {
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
> extends SemanticProps<"root" | "item"> {
  options: Array<T | CheckableTagGroupOption<T>>;
  multiple?: boolean;
  disabled?: boolean;
  value?: T | T[] | null;
  defaultValue?: T | T[] | null;
  onChange?: (value: T | T[] | null) => void;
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
  const isDark = useResolvedDarkFromTheme(() => config().theme);
  const semantic = resolveSemantic(cfgPart, () => props);
  const prefix = () => config().getPrefixCls("tag");

  const [visible, setVisible] = createSignal(true);
  const [closing, setClosing] = createSignal(false);
  let tagRef: HTMLElement | undefined;

  const color = () => props.color ?? "default";
  const isStatus = () => STATUS_COLORS.has(color());
  const isInversePreset = () =>
    color().endsWith("-inverse") && color().slice(0, -8) in ANTD_PRESET_COLORS;
  const isNamedPreset = () => color() in ANTD_PRESET_COLORS;
  const isCustomColor = () => !isStatus() && !isNamedPreset() && !isInversePreset();

  // Ant Design 6 default variant is "filled"; custom hex & inverse presets default to "solid"; explicit bordered={true} renders "outlined"
  const effectiveVariant = createMemo<TagVariant>(() => {
    if (props.variant) return props.variant;
    if (isInversePreset() || isCustomColor()) return "solid";
    if (props.bordered === true) return "outlined";
    return "filled";
  });

  const colorStyle = createMemo<JSX.CSSProperties | undefined>(() => {
    if (props.disabled) return undefined;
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
        color: c.startsWith("#") ? computeContrastForeground(c) : "#ffffff",
      };
    }

    return undefined;
  });

  const handleClose = (e: MouseEvent) => {
    e.stopPropagation();
    if (props.disabled) return;
    props.onClose?.(e);
    if (e.defaultPrevented || closing()) return;

    const finalize = () => setVisible(false);

    if (
      !tagRef ||
      prefersReducedMotion() ||
      tagRef.closest('[data-motion="off"]') ||
      typeof tagRef.getAnimations !== "function"
    ) {
      setClosing(true);
      finalize();
      return;
    }

    const rect = tagRef.getBoundingClientRect();
    tagRef.style.width = `${rect.width}px`;
    tagRef.style.maxWidth = `${rect.width}px`;
    void tagRef.offsetWidth;
    setClosing(true);

    requestAnimationFrame(() => {
      if (!tagRef) {
        finalize();
        return;
      }
      const anims = tagRef.getAnimations().filter((a) => a instanceof CSSTransition);
      if (anims.length === 0) {
        finalize();
        return;
      }
      Promise.race([
        Promise.allSettled(anims.map((a) => a.finished)),
        new Promise((r) => setTimeout(r, 260)),
      ]).then(finalize);
    });
  };

  const handleClick = (e: MouseEvent) => {
    if (props.disabled) {
      e.preventDefault();
      return;
    }
    props.onClick?.(e);
  };

  const isClosable = () => props.closable !== false && Boolean(props.closable || props.closeIcon);
  const closeAriaLabel = () =>
    typeof props.closable === "object" && props.closable?.["aria-label"]
      ? props.closable["aria-label"]
      : "Remove tag";
  const closeIconNode = () => {
    if (props.closeIcon !== undefined) return props.closeIcon;
    if (typeof props.closable === "object" && props.closable?.closeIcon !== undefined) {
      return props.closable.closeIcon;
    }
    return <CloseIcon size={10} />;
  };

  const tagClass = () =>
    semantic.cls(
      "root",
      prefix(),
      `${prefix()}-variant-${effectiveVariant()}`,
      isStatus() && `${prefix()}-color-${color()}`,
      props.bordered === false && `${prefix()}-borderless`,
      props.disabled && `${prefix()}-disabled`,
      props.href !== undefined && `${prefix()}-link`,
      closing() && `${prefix()}-closing`
    );

  const renderContent = () => (
    <>
      <Show when={props.icon !== undefined}>
        <span class={semantic.cls("icon", `${prefix()}-icon`)} style={semantic.sty("icon")}>
          {props.icon}
        </span>
      </Show>
      <span class={semantic.cls("content", `${prefix()}-content`)} style={semantic.sty("content")}>
        {props.children}
      </span>
      <Show when={isClosable()}>
        <button
          type="button"
          disabled={props.disabled}
          class={semantic.cls("close", `${prefix()}-close-icon`)}
          style={semantic.sty("close")}
          aria-label={closeAriaLabel()}
          onClick={handleClose}
        >
          {closeIconNode()}
        </button>
      </Show>
    </>
  );

  return (
    <Show when={visible()}>
      <Show
        when={props.href !== undefined}
        fallback={
          <span
            ref={(el) => {
              tagRef = el;
            }}
            class={tagClass()}
            style={semantic.sty("root", colorStyle())}
            aria-disabled={props.disabled ? "true" : undefined}
            onClick={handleClick}
          >
            {renderContent()}
          </span>
        }
      >
        <a
          ref={(el) => {
            tagRef = el;
          }}
          href={props.disabled ? undefined : props.href}
          target={props.target}
          rel={props.target === "_blank" ? "noopener noreferrer" : undefined}
          class={tagClass()}
          style={semantic.sty("root", colorStyle())}
          aria-disabled={props.disabled ? "true" : undefined}
          tabindex={props.disabled ? -1 : undefined}
          onClick={handleClick}
        >
          {renderContent()}
        </a>
      </Show>
    </Show>
  );
}

function CheckableTag(props: CheckableTagProps) {
  const config = useConfig();
  const semantic = resolveSemantic(
    () => undefined,
    () => props
  );
  const basePrefix = () => config().getPrefixCls("tag");
  const prefix = () => config().getPrefixCls("tag-checkable");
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
        basePrefix(),
        prefix(),
        props.checked && `${prefix()}-checked`,
        props.disabled && `${prefix()}-disabled`
      )}
      style={semantic.sty("root")}
      onClick={() => {
        if (props.disabled) return;
        if (!config().wave?.disabled && btnRef) {
          triggerWave(btnRef, "var(--s-primary)", config().prefixCls);
        }
        props.onChange?.(!props.checked);
      }}
    >
      <Show when={props.icon !== undefined}>
        <span class={`${prefix()}-icon`}>{props.icon}</span>
      </Show>
      {props.children}
    </button>
  );
}

function normalizeGroupOption<T extends CheckableTagGroupValue>(
  opt: T | CheckableTagGroupOption<T>
): CheckableTagGroupOption<T> {
  if (typeof opt === "object" && opt !== null && "value" in opt) {
    return opt;
  }
  return { label: String(opt), value: opt };
}

function CheckableTagGroup<T extends CheckableTagGroupValue = CheckableTagGroupValue>(
  props: CheckableTagGroupProps<T>
) {
  const config = useConfig();
  const semantic = resolveSemantic(
    () => undefined,
    () => props
  );
  const prefix = () => `${config().getPrefixCls("tag")}-checkable-group`;

  const [rawValue, setRawValue] = useControlledState<T | T[] | null>({
    value: () => props.value,
    defaultValue: untrack(() => props.defaultValue ?? (props.multiple ? [] : null)),
    onChange: (next) => props.onChange?.(next),
  });

  const normalizedOptions = createMemo(() => props.options.map(normalizeGroupOption));

  const isOptionChecked = (val: T) => {
    const cur = rawValue();
    if (props.multiple) {
      return Array.isArray(cur) && cur.includes(val);
    }
    return cur === val;
  };

  const handleOptionChange = (val: T, checked: boolean) => {
    if (props.disabled) return;
    if (props.multiple) {
      const cur = Array.isArray(rawValue()) ? (rawValue() as T[]) : [];
      const next = checked
        ? cur.includes(val)
          ? cur
          : [...cur, val]
        : cur.filter((item) => item !== val);
      setRawValue(next);
    } else {
      setRawValue(checked ? val : null);
    }
  };

  return (
    <div
      role="group"
      class={semantic.cls("root", prefix(), props.disabled && `${prefix()}-disabled`)}
      style={semantic.sty("root")}
    >
      <For each={normalizedOptions()} keyed={(opt) => opt.value}>
        {(opt) => (
          <CheckableTag
            checked={isOptionChecked(opt().value)}
            disabled={Boolean(props.disabled || opt().disabled)}
            icon={opt().icon}
            class={semantic.cls("item", opt().class)}
            style={semantic.sty("item", opt().style)}
            onChange={(checked) => handleOptionChange(opt().value, checked)}
          >
            {opt().label}
          </CheckableTag>
        )}
      </For>
    </div>
  );
}

export const Tag = Object.assign(TagBase, { CheckableTag, CheckableTagGroup });
export { CheckableTag, CheckableTagGroup };
export default Tag;
