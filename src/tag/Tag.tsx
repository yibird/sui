import { createMemo, createSignal, For, onSettled, Show, untrack } from "solid-js";
import type { JSX } from "@solidjs/web";
import {
  ANTD_PRESET_COLORS,
  computeContrastForeground,
  computeOverlayForeground,
  isArray,
  isFunc,
  isObject,
  prefersReducedMotion,
  resolveSemantic,
  triggerWave,
  type AntdPresetColorKey,
} from "_utils/index";
import { Close } from "_icon";
import { useComponentConfig, useConfig } from "_hooks/useConfig";
import { useControlledState } from "_hooks/useControlledState";
import { useResolvedDarkFromTheme } from "_hooks/useTheme";
import { useFormItemControl } from "../form/useFormItem";
import type {
  CheckableTagGroupOption,
  CheckableTagGroupProps,
  CheckableTagGroupValue,
  CheckableTagProps,
  TagProps,
  TagVariant,
} from "./types";
import "./style/index.less";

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
  const prefix = () => config().getPrefixCls("tag", props.prefixCls);

  const [visible, setVisible] = createSignal(true);
  const [closing, setClosing] = createSignal(false);
  let tagRef: HTMLElement | undefined;
  let closeRaf = 0;
  let closeTimer: number | undefined;
  let disposed = false;

  const finalize = () => {
    if (closeTimer !== undefined) {
      window.clearTimeout(closeTimer);
      closeTimer = undefined;
    }
    if (!disposed) setVisible(false);
  };

  onSettled(() => () => {
    disposed = true;
    if (closeRaf) {
      cancelAnimationFrame(closeRaf);
      closeRaf = 0;
    }
    if (closeTimer !== undefined) {
      window.clearTimeout(closeTimer);
      closeTimer = undefined;
    }
    tagRef = undefined;
  });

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
    return cfgPart()?.variant ?? "filled";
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
        color: computeContrastForeground(pal.solid),
      };
    }

    if (isNamedPreset()) {
      const pal = ANTD_PRESET_COLORS[c as AntdPresetColorKey][dark ? "dark" : "light"];
      if (effectiveVariant() === "solid") {
        return {
          background: pal.solid,
          "border-color": pal.solid,
          color: computeContrastForeground(pal.solid),
        };
      }
      if (effectiveVariant() === "outlined") {
        return {
          background: "var(--s-color-bg-container)",
          "border-color": pal.border,
          color: pal.text,
        };
      }
      return {
        background: pal.bg,
        "border-color": "transparent",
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
        color: computeOverlayForeground(c),
      };
    }

    return undefined;
  });

  const closableObj = () => {
    const c = props.closable !== undefined ? props.closable : cfgPart()?.closable;
    return isObject(c)
      ? (c as {
          closeIcon?: JSX.Element;
          disabled?: boolean;
          onClose?: (e: MouseEvent) => void;
          "aria-label"?: string;
        })
      : undefined;
  };

  const closeDisabled = () => Boolean(props.disabled || closableObj()?.disabled);

  const handleClose = (e: MouseEvent) => {
    e.stopPropagation();
    if (closeDisabled()) return;
    props.onClose?.(e);
    closableObj()?.onClose?.(e);
    if (e.defaultPrevented || closing()) return;

    if (
      !tagRef ||
      prefersReducedMotion() ||
      tagRef.closest('[data-motion="off"]') ||
      !isFunc(tagRef.getAnimations)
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

    closeRaf = requestAnimationFrame(() => {
      closeRaf = 0;
      if (disposed || !tagRef) {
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
        new Promise<void>((resolve) => {
          closeTimer = window.setTimeout(resolve, 260);
        }),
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

  const isClosable = () => {
    const c = props.closable !== undefined ? props.closable : cfgPart()?.closable;
    if (c === false || props.closeIcon === false || props.closeIcon === null) return false;
    return Boolean(c || props.closeIcon || cfgPart()?.closeIcon);
  };
  const closeAriaLabel = () => {
    const c = props.closable !== undefined ? props.closable : cfgPart()?.closable;
    return isObject(c) && c?.["aria-label"] ? c["aria-label"] : "Remove tag";
  };
  const closeIconNode = () => {
    if (props.closeIcon !== undefined) {
      return props.closeIcon === true ? <Close size={10} /> : props.closeIcon;
    }
    if (isObject(props.closable) && props.closable?.closeIcon !== undefined) {
      return props.closable.closeIcon;
    }
    if (cfgPart()?.closeIcon !== undefined) return cfgPart()!.closeIcon;
    if (
      isObject(cfgPart()?.closable) &&
      (cfgPart()!.closable as { closeIcon?: JSX.Element }).closeIcon !== undefined
    ) {
      return (cfgPart()!.closable as { closeIcon?: JSX.Element }).closeIcon;
    }
    return <Close size={10} />;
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
      closing() && `${prefix()}-closing`,
      config().direction === "rtl" && `${prefix()}-rtl`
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
          disabled={closeDisabled()}
          tabindex={closeDisabled() ? -1 : undefined}
          aria-disabled={closeDisabled() ? "true" : undefined}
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
  const basePrefix = () => config().getPrefixCls("tag", props.prefixCls);
  const prefix = () => `${basePrefix()}-checkable`;
  const isDisabled = () => props.disabled ?? config().componentDisabled ?? false;
  let btnRef: HTMLButtonElement | undefined;
  onSettled(() => () => {
    btnRef = undefined;
  });

  return (
    <button
      ref={btnRef}
      type="button"
      role="checkbox"
      aria-checked={props.checked ? "true" : "false"}
      aria-disabled={isDisabled() ? "true" : undefined}
      tabindex={isDisabled() ? -1 : 0}
      disabled={isDisabled()}
      class={semantic.cls(
        "root",
        basePrefix(),
        prefix(),
        props.checked && `${prefix()}-checked`,
        isDisabled() && `${prefix()}-disabled`,
        config().direction === "rtl" && `${prefix()}-rtl`
      )}
      style={semantic.sty("root")}
      onClick={() => {
        if (isDisabled()) return;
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
  if (isObject(opt) && "value" in opt) {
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
  const prefix = () => `${config().getPrefixCls("tag", props.prefixCls)}-checkable-group`;
  const formItem = useFormItemControl({
    disabled: () => props.disabled,
    propName: "value",
  });
  const isDisabled = () => formItem.disabled();

  const [rawValue, setRawValue] = useControlledState<T | T[] | null>({
    value: () => formItem.getValue(props.value),
    defaultValue: untrack(() => props.defaultValue ?? (props.multiple ? [] : null)),
    isControlled: () => formItem.isControlled(props.value),
    onChange: (next) => {
      formItem.emitChange(next);
      props.onChange?.(next);
    },
  });

  const normalizedOptions = createMemo(() => props.options.map(normalizeGroupOption));

  const checkedSet = createMemo(() => {
    const cur = rawValue();
    return props.multiple && Array.isArray(cur) ? new Set<T>(cur) : null;
  });

  const isOptionChecked = (val: T) => {
    const set = checkedSet();
    return set ? set.has(val) : rawValue() === val;
  };

  const handleOptionChange = (val: T, checked: boolean) => {
    if (isDisabled()) return;
    if (props.multiple) {
      const cur = isArray(rawValue()) ? (rawValue() as T[]) : [];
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
      aria-invalid={formItem.ariaInvalid()}
      aria-describedby={formItem.ariaDescribedBy()}
      class={semantic.cls(
        "root",
        prefix(),
        isDisabled() && `${prefix()}-disabled`,
        config().direction === "rtl" && `${prefix()}-rtl`
      )}
      style={semantic.sty("root")}
      onFocusOut={(e) => {
        const nextTarget = e.relatedTarget as Node | null;
        if (!nextTarget || !e.currentTarget.contains(nextTarget)) {
          formItem.emitBlur();
        }
      }}
    >
      <For each={normalizedOptions()} keyed={(opt) => opt.value}>
        {(opt) => (
          <CheckableTag
            prefixCls={props.prefixCls}
            checked={isOptionChecked(opt().value)}
            disabled={Boolean(isDisabled() || opt().disabled)}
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
