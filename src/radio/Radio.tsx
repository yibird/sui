import {
  createContext,
  createEffect,
  createMemo,
  createUniqueId,
  For,
  Show,
  untrack,
  useContext,
} from "solid-js";
import { cx, isNullish, isObject, resolveSemantic, triggerWave } from "_utils/index";
import { useComponentConfig, useConfig } from "_hooks/useConfig";
import { useControlledState } from "_hooks/useControlledState";
import { useFormItemControl } from "../form/useFormItem";
import { normalizeSize } from "../config-provider/context";
import type { SizeType } from "../config-provider/types";
import type { RadioGroupProps, RadioOptionType, RadioProps, RadioValueType } from "./types";
import "./style/index.less";

interface RadioGroupContextValue {
  name: string;
  value: RadioValueType | undefined;
  disabled: boolean;
  size: SizeType;
  buttonStyle: "outline" | "solid";
  optionType: "default" | "button";
  select: (val: RadioValueType, ev?: Event) => void;
}

const RadioGroupContext = createContext<(() => RadioGroupContextValue) | null>(null);

function RadioBase(props: RadioProps) {
  const config = useConfig();
  const cfgPart = useComponentConfig("radio");
  const groupCtx = useContext(RadioGroupContext);
  const formItem = useFormItemControl({
    disabled: () => props.disabled,
    id: () => (groupCtx ? undefined : props.id),
  });
  const semantic = resolveSemantic(cfgPart, () => props);
  const prefix = () => config().getPrefixCls("radio", props.prefixCls);

  const [checked, setChecked] = useControlledState<boolean>({
    value: () => {
      if (groupCtx && props.value !== undefined) {
        return groupCtx().value === props.value;
      }
      if (props.checked !== undefined) return props.checked;
      if (!groupCtx && formItem.isBound()) return Boolean(formItem.getValue(undefined));
      return undefined;
    },
    isControlled: () =>
      Boolean(
        (groupCtx && props.value !== undefined) ||
        props.checked !== undefined ||
        (!groupCtx && formItem.isBound())
      ),
    defaultValue: untrack(() => Boolean(props.defaultChecked)),
  });

  const isChecked = createMemo(() => Boolean(checked()));
  const isDisabled = () => Boolean(props.disabled ?? groupCtx?.().disabled ?? formItem.disabled());
  let innerRef: HTMLSpanElement | undefined;
  let inputRef: HTMLInputElement | undefined;

  createEffect(
    () => isChecked(),
    (chk) => {
      if (inputRef && inputRef.checked !== chk) inputRef.checked = chk;
    }
  );

  const handleChange = (e: Event & { currentTarget: HTMLInputElement }) => {
    if (isDisabled()) return;
    if (!config().wave?.disabled && innerRef) {
      triggerWave(innerRef, "var(--s-primary)", config().prefixCls, { quick: true });
    }
    if (groupCtx && props.value !== undefined) {
      props.onChange?.({
        target: { checked: true, value: props.value },
        nativeEvent: e,
      });
      groupCtx().select(props.value, e);
    } else {
      setChecked(true);
      formItem.emitChange(true);
      props.onChange?.({
        target: { checked: true, value: props.value },
        nativeEvent: e,
      });
    }
    if (inputRef && inputRef.checked !== Boolean(checked())) {
      inputRef.checked = Boolean(checked());
    }
  };

  return (
    <label
      title={props.title}
      class={semantic.cls(
        "root",
        `${prefix()}-wrapper`,
        isChecked() && `${prefix()}-wrapper-checked`,
        isDisabled() && `${prefix()}-wrapper-disabled`,
        config().direction === "rtl" && `${prefix()}-wrapper-rtl`
      )}
      style={semantic.sty("root")}
      onMouseEnter={(e) => props.onMouseEnter?.(e)}
      onMouseLeave={(e) => props.onMouseLeave?.(e)}
    >
      <span
        class={cx(
          prefix(),
          isChecked() && `${prefix()}-checked`,
          isDisabled() && `${prefix()}-disabled`
        )}
      >
        <input
          ref={(el) => {
            inputRef = el;
            props.ref?.({
              input: el,
              focus: () => el.focus(),
              blur: () => el.blur(),
            });
          }}
          id={groupCtx ? props.id : formItem.id()}
          name={props.name ?? groupCtx?.().name}
          type="radio"
          required={props.required}
          tabindex={props.tabIndex}
          autofocus={props.autoFocus}
          class={`${prefix()}-input`}
          checked={isChecked()}
          disabled={isDisabled()}
          aria-invalid={groupCtx ? undefined : formItem.ariaInvalid()}
          aria-describedby={groupCtx ? undefined : formItem.ariaDescribedBy()}
          onChange={handleChange}
          onClick={(e) => props.onClick?.(e)}
          onKeyDown={(e) => props.onKeyDown?.(e)}
          onKeyPress={(e) => props.onKeyPress?.(e)}
          onFocus={(e) => props.onFocus?.(e)}
          onBlur={(e) => {
            if (!groupCtx) formItem.emitBlur();
            (props.onBlur as ((ev: FocusEvent) => void) | undefined)?.(e);
          }}
        />
        <span
          ref={(el) => {
            innerRef = el;
          }}
          class={semantic.cls("icon", `${prefix()}-inner`)}
          style={semantic.sty("icon")}
        />
      </span>
      <Show when={!isNullish(props.children)}>
        <span class={semantic.cls("label", `${prefix()}-label`)} style={semantic.sty("label")}>
          {props.children}
        </span>
      </Show>
    </label>
  );
}

function RadioButton(props: RadioProps) {
  const config = useConfig();
  const cfgPart = useComponentConfig("radio");
  const groupCtx = useContext(RadioGroupContext);
  const formItem = useFormItemControl({
    disabled: () => props.disabled,
    id: () => (groupCtx ? undefined : props.id),
  });
  const semantic = resolveSemantic(cfgPart, () => props);
  const radioPrefix = () => config().getPrefixCls("radio", props.prefixCls);
  const prefix = () => `${radioPrefix()}-button`;

  const [isChecked, setIsChecked] = useControlledState<boolean>({
    value: () => {
      if (groupCtx && props.value !== undefined) return groupCtx().value === props.value;
      return props.checked;
    },
    isControlled: () =>
      Boolean((groupCtx && props.value !== undefined) || props.checked !== undefined),
    defaultValue: untrack(() => Boolean(props.defaultChecked)),
  });

  const isCheckedMemo = createMemo(() => Boolean(isChecked()));
  const isDisabled = () => Boolean(props.disabled ?? groupCtx?.().disabled ?? formItem.disabled());
  const size = () => normalizeSize(groupCtx?.().size ?? formItem.size());
  const isSolid = () => groupCtx?.().buttonStyle === "solid";
  let wrapRef: HTMLLabelElement | undefined;
  let inputRef: HTMLInputElement | undefined;

  createEffect(
    () => isCheckedMemo(),
    (chk) => {
      if (inputRef && inputRef.checked !== chk) inputRef.checked = chk;
    }
  );

  return (
    <label
      ref={(el) => {
        wrapRef = el;
      }}
      title={props.title}
      class={semantic.cls(
        "root",
        `${prefix()}-wrapper`,
        `${prefix()}-wrapper-${size()}`,
        isCheckedMemo() && `${prefix()}-wrapper-checked`,
        isSolid() && `${prefix()}-wrapper-solid`,
        isDisabled() && `${prefix()}-wrapper-disabled`,
        config().direction === "rtl" && `${prefix()}-wrapper-rtl`
      )}
      style={semantic.sty("root")}
      onMouseEnter={(e) => props.onMouseEnter?.(e)}
      onMouseLeave={(e) => props.onMouseLeave?.(e)}
    >
      <input
        ref={(el) => {
          inputRef = el;
          props.ref?.({
            input: el,
            focus: () => el.focus(),
            blur: () => el.blur(),
          });
        }}
        id={groupCtx ? props.id : formItem.id()}
        type="radio"
        name={props.name ?? groupCtx?.().name}
        required={props.required}
        tabindex={props.tabIndex}
        autofocus={props.autoFocus}
        class={`${radioPrefix()}-input`}
        checked={isCheckedMemo()}
        disabled={isDisabled()}
        aria-invalid={groupCtx ? undefined : formItem.ariaInvalid()}
        aria-describedby={groupCtx ? undefined : formItem.ariaDescribedBy()}
        onClick={(e) => props.onClick?.(e)}
        onKeyDown={(e) => props.onKeyDown?.(e)}
        onKeyPress={(e) => props.onKeyPress?.(e)}
        onFocus={(e) => props.onFocus?.(e)}
        onBlur={(e) => {
          if (!groupCtx) formItem.emitBlur();
          (props.onBlur as ((ev: FocusEvent) => void) | undefined)?.(e);
        }}
        onChange={(e) => {
          if (isDisabled()) return;
          if (!config().wave?.disabled && wrapRef) {
            triggerWave(wrapRef, "var(--s-primary)", config().prefixCls);
          }
          if (groupCtx && props.value !== undefined) {
            props.onChange?.({
              target: { checked: true, value: props.value },
              nativeEvent: e,
            });
            groupCtx().select(props.value, e);
          } else {
            setIsChecked(true);
            formItem.emitChange(true);
            props.onChange?.({
              target: { checked: true, value: props.value },
              nativeEvent: e,
            });
          }
          if (inputRef && inputRef.checked !== Boolean(isChecked())) {
            inputRef.checked = Boolean(isChecked());
          }
        }}
      />
      <span class={semantic.cls("label", `${prefix()}-label`)} style={semantic.sty("label")}>
        {props.children}
      </span>
    </label>
  );
}

function RadioGroup(props: RadioGroupProps) {
  const config = useConfig();
  const cfgPart = useComponentConfig("radio");
  const formItem = useFormItemControl({
    size: () => props.size,
    disabled: () => props.disabled,
    id: () => props.id,
  });
  const semantic = resolveSemantic(cfgPart, () => props);
  const radioPrefix = () => config().getPrefixCls("radio", props.prefixCls);
  const prefix = () => `${radioPrefix()}-group`;
  const uid = createUniqueId();
  const autoName = () => `${prefix()}-${uid}`;

  const [value, setValue] = useControlledState<RadioValueType | undefined>({
    value: () => formItem.getValue<RadioValueType>(props.value),
    isControlled: () => formItem.isControlled(props.value),
    defaultValue: untrack(() => props.defaultValue),
  });

  const ctx = createMemo<RadioGroupContextValue>(() => ({
    name: props.name ?? autoName(),
    value: value(),
    disabled: formItem.disabled(),
    size: normalizeSize(formItem.size()),
    buttonStyle: props.buttonStyle ?? "outline",
    optionType: props.optionType ?? "default",
    select: (val, ev) => {
      setValue(val);
      formItem.emitChange(val);
      props.onChange?.({ target: { value: val }, nativeEvent: ev });
    },
  }));

  const normalizedOptions = createMemo<RadioOptionType[]>(() =>
    (props.options ?? []).map((opt) => (isObject(opt) ? opt : { label: String(opt), value: opt }))
  );

  const isVertical = () =>
    props.orientation !== undefined ? props.orientation === "vertical" : Boolean(props.vertical);

  return (
    <RadioGroupContext value={ctx}>
      <div
        id={formItem.id()}
        role="radiogroup"
        aria-invalid={formItem.ariaInvalid()}
        aria-describedby={formItem.ariaDescribedBy()}
        class={semantic.cls(
          "root",
          prefix(),
          `${prefix()}-${props.buttonStyle ?? "outline"}`,
          normalizeSize(formItem.size()) === "small" && `${prefix()}-small`,
          normalizeSize(formItem.size()) === "large" && `${prefix()}-large`,
          props.optionType === "button" && `${prefix()}-button`,
          isVertical() && `${prefix()}-vertical`,
          props.block && `${prefix()}-block`,
          config().direction === "rtl" && `${prefix()}-rtl`
        )}
        style={semantic.sty("root")}
        onMouseEnter={(e) => props.onMouseEnter?.(e)}
        onMouseLeave={(e) => props.onMouseLeave?.(e)}
        onFocus={(e) => props.onFocus?.(e)}
        onFocusOut={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
            formItem.emitBlur();
            (props.onBlur as ((ev: FocusEvent) => void) | undefined)?.(e);
          }
        }}
      >
        <Show when={props.options && props.options.length > 0} fallback={props.children}>
          <For
            each={normalizedOptions()}
            keyed={(opt) => `${typeof opt.value}:${String(opt.value)}`}
          >
            {(opt, idx) => (
              <Show
                when={props.optionType === "button"}
                fallback={
                  <RadioBase
                    prefixCls={props.prefixCls}
                    id={opt().id}
                    value={opt().value}
                    disabled={opt().disabled}
                    required={opt().required}
                    title={opt().title}
                    onChange={opt().onChange}
                    class={semantic.cls("item", opt().class)}
                    style={semantic.sty("item", opt().style)}
                    classes={{
                      icon: semantic.cls("itemIcon"),
                      label: semantic.cls("itemLabel"),
                    }}
                    styles={{
                      icon: semantic.sty("itemIcon"),
                      label: semantic.sty("itemLabel"),
                    }}
                  >
                    {props.labelRender
                      ? props.labelRender({ item: opt(), index: idx() })
                      : opt().label}
                  </RadioBase>
                }
              >
                <RadioButton
                  prefixCls={props.prefixCls}
                  id={opt().id}
                  value={opt().value}
                  disabled={opt().disabled}
                  required={opt().required}
                  title={opt().title}
                  onChange={opt().onChange}
                  class={semantic.cls("item", opt().class)}
                  style={semantic.sty("item", opt().style)}
                  classes={{
                    icon: semantic.cls("itemIcon"),
                    label: semantic.cls("itemLabel"),
                  }}
                  styles={{
                    icon: semantic.sty("itemIcon"),
                    label: semantic.sty("itemLabel"),
                  }}
                >
                  {props.labelRender
                    ? props.labelRender({ item: opt(), index: idx() })
                    : opt().label}
                </RadioButton>
              </Show>
            )}
          </For>
        </Show>
      </div>
    </RadioGroupContext>
  );
}

export const Radio = Object.assign(RadioBase, { Group: RadioGroup, Button: RadioButton });
export { RadioGroup, RadioButton };
export default Radio;
