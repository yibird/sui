import {
  createEffect,
  createMemo,
  createSignal,
  For,
  omit,
  Show,
  untrack,
  type ParentProps,
} from "solid-js";
import type { JSX } from "@solidjs/web";
import {
  CloseCircleFilled,
  cx,
  EyeIcon,
  EyeOffIcon,
  resolveSemantic,
  SearchIcon,
  type SemanticProps,
} from "_utils/index";
import { useComponentConfig, useConfig } from "_hooks/useConfig";
import { useControlledState } from "_hooks/useControlledState";
import { useFormItemControl, type InputStatus } from "../form/useFormItem";
import { normalizeSize, type SizeType, type VariantType } from "../config-provider/context";
import { Button } from "../button";
import { SpaceCompact } from "../space";
import "./style/index.less";

export type InputSlots = "root" | "input" | "prefix" | "suffix" | "count";

export interface InputProps extends SemanticProps<InputSlots> {
  prefixCls?: string;
  id?: string;
  name?: string;
  type?: string;
  value?: string;
  defaultValue?: string;
  placeholder?: string;
  size?: SizeType;
  variant?: VariantType;
  status?: InputStatus;
  disabled?: boolean;
  readOnly?: boolean;
  maxLength?: number;
  allowClear?: boolean | { clearIcon?: JSX.Element };
  showCount?:
    | boolean
    | { formatter?: (info: { value: string; count: number; maxLength?: number }) => JSX.Element };
  prefix?: JSX.Element;
  suffix?: JSX.Element;
  addonBefore?: JSX.Element;
  addonAfter?: JSX.Element;
  autoComplete?: string;
  inputMode?: JSX.HTMLAttributes<HTMLInputElement>["inputmode"];
  autoFocus?: boolean;
  tabindex?: number;
  "aria-label"?: string;
  onChange?: (e: Event & { currentTarget: HTMLInputElement }) => void;
  onInput?: (e: InputEvent & { currentTarget: HTMLInputElement }) => void;
  onPressEnter?: (e: KeyboardEvent & { currentTarget: HTMLInputElement }) => void;
  onClear?: () => void;
  onFocus?: (e: FocusEvent & { currentTarget: HTMLInputElement }) => void;
  onBlur?: (e: FocusEvent & { currentTarget: HTMLInputElement }) => void;
  onKeyDown?: (e: KeyboardEvent & { currentTarget: HTMLInputElement }) => void;
  onCompositionStart?: (e: CompositionEvent & { currentTarget: HTMLInputElement }) => void;
  onCompositionEnd?: (e: CompositionEvent & { currentTarget: HTMLInputElement }) => void;
  ref?: (el: HTMLInputElement) => void;
}

function InputBase(props: InputProps) {
  const config = useConfig();
  const cfgPart = useComponentConfig("input");
  const formItem = useFormItemControl({
    size: () => props.size,
    disabled: () => props.disabled,
    variant: () => props.variant,
    status: () => props.status,
    id: () => props.id,
  });
  const semantic = resolveSemantic(cfgPart, () => props);
  const prefix = () => config().getPrefixCls("input", props.prefixCls);

  const [value, setValue] = useControlledState<string>({
    value: () => formItem.getValue<string>(props.value),
    isControlled: () => formItem.isControlled(props.value),
    defaultValue: untrack(() => props.defaultValue ?? ""),
  });

  const [focused, setFocused] = createSignal(false);
  let inputRef: HTMLInputElement | undefined;
  let composing = false;

  // Keep wrapper mounted whenever hasFeedback is enabled so toggling feedback icon never unmounts <input> and loses focus
  const hasAffix = createMemo(
    () =>
      props.prefix !== undefined ||
      props.suffix !== undefined ||
      Boolean(props.allowClear) ||
      Boolean(props.showCount) ||
      formItem.hasFeedback()
  );

  // Resync DOM .value when controlled parent rejects or resets input
  createEffect(
    () => value() ?? "",
    (v) => {
      if (inputRef && !composing && inputRef.value !== v) {
        inputRef.value = v;
      }
    }
  );

  const countText = createMemo(() => {
    const val = value() ?? "";
    if (typeof props.showCount === "object" && props.showCount.formatter) {
      return props.showCount.formatter({
        value: val,
        count: val.length,
        maxLength: props.maxLength,
      });
    }
    return props.maxLength !== undefined ? `${val.length} / ${props.maxLength}` : `${val.length}`;
  });

  const handleInput = (e: InputEvent & { currentTarget: HTMLInputElement }) => {
    const next = e.currentTarget.value;
    setValue(next);
    if (!composing) {
      formItem.emitChange(next);
    }
    props.onInput?.(e);
    props.onChange?.(e);
    if (!composing && inputRef && inputRef.value !== (value() ?? "")) {
      inputRef.value = value() ?? "";
    }
  };

  const handleClear = (e: MouseEvent) => {
    e.stopPropagation();
    if (inputRef) inputRef.value = "";
    setValue("");
    formItem.emitChange("");
    props.onClear?.();
    if (inputRef) {
      const ev = new Event("input", { bubbles: true });
      Object.defineProperty(ev, "currentTarget", { value: inputRef });
      Object.defineProperty(ev, "target", { value: inputRef });
      props.onChange?.(ev as unknown as Event & { currentTarget: HTMLInputElement });
      inputRef.focus();
    }
  };

  const rest = omit(
    props,
    "prefixCls",
    "id",
    "name",
    "type",
    "value",
    "defaultValue",
    "placeholder",
    "size",
    "variant",
    "status",
    "disabled",
    "readOnly",
    "maxLength",
    "allowClear",
    "showCount",
    "prefix",
    "suffix",
    "addonBefore",
    "addonAfter",
    "autoComplete",
    "inputMode",
    "autoFocus",
    "tabindex",
    "aria-label",
    "onChange",
    "onInput",
    "onPressEnter",
    "onClear",
    "onFocus",
    "onBlur",
    "onKeyDown",
    "onCompositionStart",
    "onCompositionEnd",
    "class",
    "style",
    "classes",
    "styles",
    "ref"
  );

  const variantCls = () => `${prefix()}-variant-${formItem.variant()}`;
  const statusCls = () => formItem.status() && `${prefix()}-status-${formItem.status()}`;
  const sizeCls = () => `${prefix()}-${normalizeSize(formItem.size())}`;

  const handleCompositionStart = (e: CompositionEvent & { currentTarget: HTMLInputElement }) => {
    composing = true;
    props.onCompositionStart?.(e);
  };

  const handleCompositionEnd = (e: CompositionEvent & { currentTarget: HTMLInputElement }) => {
    composing = false;
    const next = e.currentTarget.value;
    setValue(next);
    formItem.emitChange(next);
    props.onCompositionEnd?.(e);
    if (inputRef && inputRef.value !== (value() ?? "")) {
      inputRef.value = value() ?? "";
    }
  };

  const renderInput = () => (
    <Show
      when={hasAffix()}
      fallback={
        <input
          {...(rest as JSX.InputHTMLAttributes<HTMLInputElement>)}
          id={formItem.id()}
          name={props.name}
          type={props.type ?? "text"}
          value={value() ?? ""}
          placeholder={props.placeholder}
          disabled={formItem.disabled()}
          readonly={props.readOnly}
          maxlength={props.maxLength}
          autocomplete={props.autoComplete}
          inputmode={props.inputMode}
          autofocus={props.autoFocus}
          tabindex={props.tabindex}
          aria-label={props["aria-label"]}
          aria-invalid={formItem.ariaInvalid()}
          aria-describedby={formItem.ariaDescribedBy()}
          ref={(el) => {
            inputRef = el;
            props.ref?.(el);
          }}
          class={semantic.cls(
            "root",
            prefix(),
            sizeCls(),
            variantCls(),
            statusCls(),
            formItem.disabled() && `${prefix()}-disabled`
          )}
          style={semantic.sty("root")}
          onCompositionStart={handleCompositionStart}
          onCompositionEnd={handleCompositionEnd}
          onInput={handleInput}
          onFocus={(e) => {
            setFocused(true);
            props.onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            formItem.emitBlur();
            props.onBlur?.(e);
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.isComposing) {
              props.onPressEnter?.(e);
            }
            props.onKeyDown?.(e);
          }}
        />
      }
    >
      <span
        class={semantic.cls(
          "root",
          `${prefix()}-affix-wrapper`,
          sizeCls(),
          variantCls(),
          statusCls(),
          focused() && `${prefix()}-affix-wrapper-focused`,
          formItem.disabled() && `${prefix()}-affix-wrapper-disabled`
        )}
        style={semantic.sty("root")}
        onClick={(e) => {
          if (e.target === e.currentTarget) inputRef?.focus();
        }}
      >
        <Show when={props.prefix !== undefined}>
          <span class={semantic.cls("prefix", `${prefix()}-prefix`)} style={semantic.sty("prefix")}>
            {props.prefix}
          </span>
        </Show>

        <input
          {...(rest as JSX.InputHTMLAttributes<HTMLInputElement>)}
          id={formItem.id()}
          name={props.name}
          type={props.type ?? "text"}
          value={value() ?? ""}
          placeholder={props.placeholder}
          disabled={formItem.disabled()}
          readonly={props.readOnly}
          maxlength={props.maxLength}
          autocomplete={props.autoComplete}
          inputmode={props.inputMode}
          autofocus={props.autoFocus}
          tabindex={props.tabindex}
          aria-label={props["aria-label"]}
          aria-invalid={formItem.ariaInvalid()}
          aria-describedby={formItem.ariaDescribedBy()}
          ref={(el) => {
            inputRef = el;
            props.ref?.(el);
          }}
          class={semantic.cls("input", `${prefix()}-inner`)}
          style={semantic.sty("input")}
          onCompositionStart={handleCompositionStart}
          onCompositionEnd={handleCompositionEnd}
          onInput={handleInput}
          onFocus={(e) => {
            setFocused(true);
            props.onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            formItem.emitBlur();
            props.onBlur?.(e);
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.isComposing) {
              props.onPressEnter?.(e);
            }
            props.onKeyDown?.(e);
          }}
        />

        <Show
          when={
            props.allowClear ||
            props.showCount ||
            props.suffix !== undefined ||
            (formItem.hasFeedback() && formItem.feedbackIcon())
          }
        >
          <span class={semantic.cls("suffix", `${prefix()}-suffix`)} style={semantic.sty("suffix")}>
            <Show
              when={props.allowClear && Boolean(value()) && !formItem.disabled() && !props.readOnly}
            >
              <button
                type="button"
                class={`${prefix()}-clear-icon`}
                aria-label={config().locale?.locale?.startsWith("zh") ? "清空" : "Clear"}
                onMouseDown={(e) => e.preventDefault()}
                onClick={handleClear}
              >
                {typeof props.allowClear === "object" && props.allowClear.clearIcon ? (
                  props.allowClear.clearIcon
                ) : (
                  <CloseCircleFilled size={13} />
                )}
              </button>
            </Show>
            <Show when={props.showCount}>
              <span
                class={semantic.cls("count", `${prefix()}-show-count-suffix`)}
                style={semantic.sty("count")}
              >
                {countText()}
              </span>
            </Show>
            {props.suffix}
            <Show when={formItem.hasFeedback() && formItem.feedbackIcon()}>
              {formItem.feedbackIcon()}
            </Show>
          </span>
        </Show>
      </span>
    </Show>
  );

  return (
    <Show
      when={props.addonBefore !== undefined || props.addonAfter !== undefined}
      fallback={renderInput()}
    >
      <span class={`${prefix()}-group-wrapper`}>
        <Show when={props.addonBefore !== undefined}>
          <span class={`${prefix()}-addon`}>{props.addonBefore}</span>
        </Show>
        {renderInput()}
        <Show when={props.addonAfter !== undefined}>
          <span class={`${prefix()}-addon`}>{props.addonAfter}</span>
        </Show>
      </span>
    </Show>
  );
}

// === TextArea ===
export interface TextAreaProps extends SemanticProps<"root" | "count"> {
  prefixCls?: string;
  id?: string;
  name?: string;
  value?: string;
  defaultValue?: string;
  placeholder?: string;
  rows?: number;
  autoSize?: boolean | { minRows?: number; maxRows?: number };
  maxLength?: number;
  showCount?:
    | boolean
    | { formatter?: (info: { value: string; count: number; maxLength?: number }) => JSX.Element };
  allowClear?: boolean | { clearIcon?: JSX.Element };
  size?: SizeType;
  variant?: VariantType;
  status?: InputStatus;
  disabled?: boolean;
  readOnly?: boolean;
  onChange?: (e: Event & { currentTarget: HTMLTextAreaElement }) => void;
  onInput?: (e: InputEvent & { currentTarget: HTMLTextAreaElement }) => void;
  onPressEnter?: (e: KeyboardEvent & { currentTarget: HTMLTextAreaElement }) => void;
  onBlur?: (e: FocusEvent & { currentTarget: HTMLTextAreaElement }) => void;
  onFocus?: (e: FocusEvent & { currentTarget: HTMLTextAreaElement }) => void;
}

function TextArea(props: TextAreaProps) {
  const config = useConfig();
  const formItem = useFormItemControl({
    size: () => props.size,
    disabled: () => props.disabled,
    variant: () => props.variant,
    status: () => props.status,
    id: () => props.id,
  });
  const semantic = resolveSemantic(
    () => undefined,
    () => props
  );
  const prefix = () => config().getPrefixCls("input", props.prefixCls);

  const [value, setValue] = useControlledState<string>({
    value: () => formItem.getValue<string>(props.value),
    isControlled: () => formItem.isControlled(props.value),
    defaultValue: untrack(() => props.defaultValue ?? ""),
  });

  let ref: HTMLTextAreaElement | undefined;
  let composing = false;

  createEffect(
    () => value() ?? "",
    (v) => {
      if (ref && !composing && ref.value !== v) ref.value = v;
    }
  );

  createEffect(
    () => ({ val: value(), auto: props.autoSize }),
    ({ auto }) => {
      if (!auto || !ref) return;
      ref.style.height = "auto";
      const cs = typeof getComputedStyle === "function" ? getComputedStyle(ref) : null;
      const lineHeight = cs ? parseFloat(cs.lineHeight) || 22 : 22;
      const minH = typeof auto === "object" && auto.minRows ? auto.minRows * lineHeight + 10 : 32;
      const maxH =
        typeof auto === "object" && auto.maxRows ? auto.maxRows * lineHeight + 10 : Infinity;
      ref.style.height = `${Math.max(minH, Math.min(ref.scrollHeight, maxH))}px`;
    }
  );

  const countText = createMemo(() => {
    const v = value() ?? "";
    if (typeof props.showCount === "object" && props.showCount.formatter) {
      return props.showCount.formatter({
        value: v,
        count: v.length,
        maxLength: props.maxLength,
      });
    }
    return props.maxLength !== undefined ? `${v.length} / ${props.maxLength}` : `${v.length}`;
  });

  return (
    <div
      class={cx(
        `${prefix()}-textarea-wrapper`,
        Boolean(props.allowClear) && `${prefix()}-textarea-allow-clear`
      )}
    >
      <textarea
        ref={(el) => {
          ref = el;
        }}
        id={formItem.id()}
        name={props.name}
        rows={props.rows ?? 3}
        value={value() ?? ""}
        placeholder={props.placeholder}
        disabled={formItem.disabled()}
        readonly={props.readOnly}
        maxlength={props.maxLength}
        aria-invalid={formItem.ariaInvalid()}
        aria-describedby={formItem.ariaDescribedBy()}
        class={semantic.cls(
          "root",
          prefix(),
          `${prefix()}-${normalizeSize(formItem.size())}`,
          `${prefix()}-variant-${formItem.variant()}`,
          formItem.status() && `${prefix()}-status-${formItem.status()}`,
          formItem.disabled() && `${prefix()}-disabled`
        )}
        style={semantic.sty("root")}
        onCompositionStart={() => {
          composing = true;
        }}
        onCompositionEnd={(e) => {
          composing = false;
          const next = e.currentTarget.value;
          setValue(next);
          formItem.emitChange(next);
        }}
        onInput={(e) => {
          const next = e.currentTarget.value;
          setValue(next);
          if (!composing) formItem.emitChange(next);
          props.onInput?.(e);
          props.onChange?.(e);
        }}
        onFocus={(e) => props.onFocus?.(e)}
        onBlur={(e) => {
          formItem.emitBlur();
          props.onBlur?.(e);
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter" && !e.shiftKey && !e.isComposing) {
            props.onPressEnter?.(e);
          }
        }}
      />
      <Show when={props.allowClear && Boolean(value()) && !formItem.disabled() && !props.readOnly}>
        <button
          type="button"
          class={`${prefix()}-clear-icon`}
          style={{ position: "absolute", top: "8px", "inset-inline-end": "8px" }}
          aria-label={config().locale?.locale?.startsWith("zh") ? "清空" : "Clear"}
          onMouseDown={(e) => e.preventDefault()}
          onClick={(e) => {
            e.stopPropagation();
            if (ref) ref.value = "";
            setValue("");
            formItem.emitChange("");
            if (ref) {
              const ev = new Event("input", { bubbles: true });
              Object.defineProperty(ev, "currentTarget", { value: ref });
              Object.defineProperty(ev, "target", { value: ref });
              props.onChange?.(ev as unknown as Event & { currentTarget: HTMLTextAreaElement });
              ref.focus();
            }
          }}
        >
          {typeof props.allowClear === "object" && props.allowClear.clearIcon ? (
            props.allowClear.clearIcon
          ) : (
            <CloseCircleFilled size={13} />
          )}
        </button>
      </Show>
      <Show when={props.showCount}>
        <span
          class={semantic.cls("count", `${prefix()}-textarea-count`)}
          style={semantic.sty("count")}
        >
          {countText()}
        </span>
      </Show>
    </div>
  );
}

// === Password ===
export interface PasswordProps extends InputProps {
  visibilityToggle?: boolean;
  iconRender?: (visible: boolean) => JSX.Element;
}

function Password(props: PasswordProps) {
  const config = useConfig();
  const [visible, setVisible] = createSignal(false);
  const toggleEnabled = () => props.visibilityToggle !== false;
  const rest = omit(props, "visibilityToggle", "iconRender", "type", "suffix");

  return (
    <InputBase
      {...rest}
      type={visible() ? "text" : "password"}
      suffix={
        <>
          {props.suffix}
          <Show when={toggleEnabled()}>
            <button
              type="button"
              class={`${config().getPrefixCls("input")}-password-icon`}
              aria-pressed={visible() ? "true" : "false"}
              aria-label={visible() ? "Hide password" : "Show password"}
              onMouseDown={(e) => e.preventDefault()}
              onClick={(e) => {
                e.stopPropagation();
                setVisible((v) => !v);
              }}
            >
              {props.iconRender ? (
                props.iconRender(visible())
              ) : visible() ? (
                <EyeIcon size={15} />
              ) : (
                <EyeOffIcon size={15} />
              )}
            </button>
          </Show>
        </>
      }
    />
  );
}

// === Search ===
export interface SearchProps extends InputProps {
  enterButton?: boolean | JSX.Element;
  loading?: boolean;
  onSearch?: (value: string, e?: MouseEvent | KeyboardEvent) => void;
}

function Search(props: SearchProps) {
  const config = useConfig();
  const formItem = useFormItemControl({ size: () => props.size, disabled: () => props.disabled });
  const [innerVal, setInnerVal] = createSignal(
    untrack(() => props.value ?? props.defaultValue ?? "")
  );
  const rest = omit(props, "enterButton", "loading", "onSearch");

  const currentVal = () => {
    if (props.value !== undefined) return props.value;
    if (formItem.isBound()) return formItem.getValue<string>(undefined) ?? "";
    return innerVal();
  };

  return (
    <SpaceCompact
      class={`${config().getPrefixCls("input")}-search`}
      size={normalizeSize(formItem.size())}
    >
      <InputBase
        {...rest}
        onInput={(e) => {
          setInnerVal(e.currentTarget.value);
          props.onInput?.(e);
        }}
        onClear={() => {
          setInnerVal("");
          props.onClear?.();
          props.onSearch?.("");
        }}
        onPressEnter={(e) => {
          props.onPressEnter?.(e);
          props.onSearch?.(e.currentTarget.value, e);
        }}
      />
      <Button
        type={props.enterButton ? "primary" : "default"}
        size={normalizeSize(formItem.size())}
        loading={props.loading}
        disabled={formItem.disabled()}
        icon={
          props.enterButton && typeof props.enterButton !== "boolean" ? undefined : (
            <SearchIcon size={15} />
          )
        }
        aria-label="Search"
        onClick={(e) => props.onSearch?.(currentVal(), e)}
      >
        {props.enterButton && typeof props.enterButton !== "boolean"
          ? props.enterButton
          : undefined}
      </Button>
    </SpaceCompact>
  );
}

// === OTP ===
export interface OTPProps extends SemanticProps<"root" | "input"> {
  prefixCls?: string;
  length?: number;
  value?: string;
  defaultValue?: string;
  mask?: boolean | string;
  formatter?: (val: string) => string;
  separator?: JSX.Element | ((index: number) => JSX.Element);
  size?: SizeType;
  variant?: VariantType;
  status?: InputStatus;
  disabled?: boolean;
  onChange?: (val: string) => void;
}

function OTP(props: OTPProps) {
  const config = useConfig();
  const formItem = useFormItemControl({
    size: () => props.size,
    disabled: () => props.disabled,
    variant: () => props.variant,
    status: () => props.status,
  });
  const semantic = resolveSemantic(
    () => undefined,
    () => props
  );
  const prefix = () => config().getPrefixCls("otp", props.prefixCls);

  const len = () => props.length ?? 6;
  const [value, setValue] = useControlledState<string>({
    value: () => formItem.getValue<string>(props.value),
    defaultValue: untrack(() => props.defaultValue ?? ""),
    onChange: (next) => props.onChange?.(next),
  });

  const refs: HTMLInputElement[] = [];
  let otpComposing = false;

  const updateAt = (index: number, raw: string) => {
    const formatted = props.formatter ? props.formatter(raw) : raw;
    const chars = (value() ?? "").split("");
    while (chars.length < len()) chars.push("");
    chars[index] = formatted.slice(-1);
    const next = chars.join("").slice(0, len());
    setValue(next);
    formItem.emitChange(next);
    if (formatted && index < len() - 1) {
      refs[index + 1]?.focus();
    }
  };

  return (
    <div class={semantic.cls("root", prefix())} style={semantic.sty("root")}>
      <For each={Array.from({ length: len() }, (_, i) => i)}>
        {(idx) => (
          <>
            <input
              ref={(el) => {
                refs[idx] = el;
              }}
              type={props.mask === true ? "password" : "text"}
              inputmode="text"
              maxlength={1}
              disabled={formItem.disabled()}
              value={
                props.mask && typeof props.mask === "string" && (value() ?? "")[idx]
                  ? props.mask
                  : ((value() ?? "")[idx] ?? "")
              }
              aria-label={`Character ${idx + 1}`}
              class={semantic.cls(
                "input",
                config().getPrefixCls("input"),
                `${prefix()}-input`,
                `${config().getPrefixCls("input")}-${normalizeSize(formItem.size())}`,
                `${config().getPrefixCls("input")}-variant-${formItem.variant()}`,
                formItem.status() && `${config().getPrefixCls("input")}-status-${formItem.status()}`
              )}
              style={semantic.sty("input")}
              onCompositionStart={() => {
                otpComposing = true;
              }}
              onCompositionEnd={(e) => {
                otpComposing = false;
                updateAt(idx, e.currentTarget.value);
              }}
              onInput={(e) => {
                if (otpComposing) return;
                updateAt(idx, e.currentTarget.value);
              }}
              onPaste={(e) => {
                e.preventDefault();
                const text = e.clipboardData?.getData("text") ?? "";
                const formatted = props.formatter ? props.formatter(text) : text;
                const next = formatted.slice(0, len());
                setValue(next);
                formItem.emitChange(next);
                refs[Math.min(next.length, len() - 1)]?.focus();
              }}
              onKeyDown={(e) => {
                if (e.key === "Backspace") {
                  if ((value() ?? "")[idx]) {
                    e.preventDefault();
                    updateAt(idx, "");
                  } else if (idx > 0) {
                    e.preventDefault();
                    refs[idx - 1]?.focus();
                  }
                } else if (e.key === "ArrowLeft" && idx > 0) {
                  refs[idx - 1]?.focus();
                } else if (e.key === "ArrowRight" && idx < len() - 1) {
                  refs[idx + 1]?.focus();
                }
              }}
            />
            <Show when={props.separator && idx < len() - 1}>
              <span class={`${prefix()}-separator`}>
                {typeof props.separator === "function" ? props.separator(idx) : props.separator}
              </span>
            </Show>
          </>
        )}
      </For>
    </div>
  );
}

function InputGroup(props: ParentProps<{ class?: string; size?: SizeType; compact?: boolean }>) {
  const config = useConfig();
  return (
    <Show
      when={props.compact}
      fallback={
        <div class={cx(`${config().getPrefixCls("input")}-group`, props.class)}>
          {props.children}
        </div>
      }
    >
      <SpaceCompact class={props.class} size={props.size ? normalizeSize(props.size) : undefined}>
        {props.children}
      </SpaceCompact>
    </Show>
  );
}

export const Input = Object.assign(InputBase, {
  TextArea,
  Password,
  Search,
  OTP,
  Group: InputGroup,
});

export { TextArea, Password, Search, OTP, InputGroup };
export default Input;
