import {
  createContext,
  createEffect,
  createMemo,
  createUniqueId,
  For,
  Show,
  untrack,
  useContext,
  type ParentProps,
} from "solid-js";
import type { JSX } from "@solidjs/web";
import { cx, resolveSemantic, triggerWave, type SemanticProps } from "_utils/index";
import { useComponentConfig, useConfig } from "_hooks/useConfig";
import { useControlledState } from "_hooks/useControlledState";
import { useFormItemControl } from "../form/useFormItem";
import { normalizeSize, type SizeType } from "../config-provider/context";
import "./style/index.less";

export type RadioSlots = "root" | "icon" | "label";
export type RadioValueType = string | number | boolean;

export interface RadioOptionType {
  label: JSX.Element;
  value: RadioValueType;
  disabled?: boolean;
}

export interface RadioProps extends ParentProps, SemanticProps<RadioSlots> {
  id?: string;
  name?: string;
  checked?: boolean;
  defaultChecked?: boolean;
  disabled?: boolean;
  value?: RadioValueType;
  onChange?: (e: {
    target: { checked: boolean; value?: RadioValueType };
    nativeEvent: Event;
  }) => void;
}

export interface RadioGroupProps extends ParentProps, SemanticProps<"root"> {
  name?: string;
  options?: Array<RadioOptionType | string | number>;
  optionType?: "default" | "button";
  buttonStyle?: "outline" | "solid";
  size?: SizeType;
  block?: boolean;
  disabled?: boolean;
  value?: RadioValueType;
  defaultValue?: RadioValueType;
  onChange?: (e: { target: { value: RadioValueType }; nativeEvent?: Event }) => void;
}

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
  const prefix = () => config().getPrefixCls("radio");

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

  const isDisabled = () => Boolean(props.disabled ?? groupCtx?.().disabled ?? formItem.disabled());
  let innerRef: HTMLSpanElement | undefined;
  let inputRef: HTMLInputElement | undefined;

  createEffect(
    () => Boolean(checked()),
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
      groupCtx().select(props.value, e);
    } else {
      setChecked(true);
      formItem.emitChange(true);
    }
    props.onChange?.({
      target: { checked: true, value: props.value },
      nativeEvent: e,
    });
    if (inputRef && inputRef.checked !== Boolean(checked())) {
      inputRef.checked = Boolean(checked());
    }
  };

  return (
    <label
      class={semantic.cls(
        "root",
        `${prefix()}-wrapper`,
        checked() && `${prefix()}-wrapper-checked`,
        isDisabled() && `${prefix()}-wrapper-disabled`
      )}
      style={semantic.sty("root")}
    >
      <span
        class={cx(
          prefix(),
          checked() && `${prefix()}-checked`,
          isDisabled() && `${prefix()}-disabled`
        )}
      >
        <input
          ref={(el) => {
            inputRef = el;
          }}
          id={groupCtx ? props.id : formItem.id()}
          name={props.name ?? groupCtx?.().name}
          type="radio"
          class={`${prefix()}-input`}
          checked={Boolean(checked())}
          disabled={isDisabled()}
          aria-invalid={groupCtx ? undefined : formItem.ariaInvalid()}
          aria-describedby={groupCtx ? undefined : formItem.ariaDescribedBy()}
          onChange={handleChange}
          onBlur={() => !groupCtx && formItem.emitBlur()}
        />
        <span
          ref={(el) => {
            innerRef = el;
          }}
          class={semantic.cls("icon", `${prefix()}-inner`)}
          style={semantic.sty("icon")}
        />
      </span>
      <Show when={props.children !== undefined && props.children !== null}>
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
  const radioPrefix = () => config().getPrefixCls("radio");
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

  const isDisabled = () => Boolean(props.disabled ?? groupCtx?.().disabled ?? formItem.disabled());
  const size = () => normalizeSize(groupCtx?.().size ?? formItem.size());
  const isSolid = () => groupCtx?.().buttonStyle === "solid";
  let wrapRef: HTMLLabelElement | undefined;
  let inputRef: HTMLInputElement | undefined;

  createEffect(
    () => Boolean(isChecked()),
    (chk) => {
      if (inputRef && inputRef.checked !== chk) inputRef.checked = chk;
    }
  );

  return (
    <label
      ref={(el) => {
        wrapRef = el;
      }}
      class={semantic.cls(
        "root",
        `${prefix()}-wrapper`,
        `${prefix()}-wrapper-${size()}`,
        isChecked() && `${prefix()}-wrapper-checked`,
        isSolid() && `${prefix()}-wrapper-solid`,
        isDisabled() && `${prefix()}-wrapper-disabled`
      )}
      style={semantic.sty("root")}
    >
      <input
        ref={(el) => {
          inputRef = el;
        }}
        id={groupCtx ? props.id : formItem.id()}
        type="radio"
        name={props.name ?? groupCtx?.().name}
        class={`${radioPrefix()}-input`}
        checked={Boolean(isChecked())}
        disabled={isDisabled()}
        onChange={(e) => {
          if (isDisabled()) return;
          if (!config().wave?.disabled && wrapRef) {
            triggerWave(wrapRef, "var(--s-primary)", config().prefixCls);
          }
          if (groupCtx && props.value !== undefined) {
            groupCtx().select(props.value, e);
          } else {
            setIsChecked(true);
            formItem.emitChange(true);
          }
          props.onChange?.({
            target: { checked: true, value: props.value },
            nativeEvent: e,
          });
          if (inputRef && inputRef.checked !== Boolean(isChecked())) {
            inputRef.checked = Boolean(isChecked());
          }
        }}
      />
      <span>{props.children}</span>
    </label>
  );
}

function RadioGroup(props: RadioGroupProps) {
  const config = useConfig();
  const cfgPart = useComponentConfig("radio");
  const formItem = useFormItemControl({
    size: () => props.size,
    disabled: () => props.disabled,
  });
  const semantic = resolveSemantic(cfgPart as never, () => props);
  const prefix = () => config().getPrefixCls("radio-group");
  const autoName = `s-radio-group-${createUniqueId()}`;

  const [value, setValue] = useControlledState<RadioValueType | undefined>({
    value: () => formItem.getValue<RadioValueType>(props.value),
    isControlled: () => formItem.isControlled(props.value),
    defaultValue: untrack(() => props.defaultValue),
  });

  const ctx = createMemo<RadioGroupContextValue>(() => ({
    name: props.name ?? autoName,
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
    (props.options ?? []).map((opt) =>
      typeof opt === "object" ? opt : { label: String(opt), value: opt }
    )
  );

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
          props.optionType === "button" && `${prefix()}-button`,
          props.block && `${prefix()}-block`
        )}
        style={semantic.sty("root")}
      >
        <Show when={props.options && props.options.length > 0} fallback={props.children}>
          <For
            each={normalizedOptions()}
            keyed={(opt) => `${typeof opt.value}:${String(opt.value)}`}
          >
            {(opt) => (
              <Show
                when={props.optionType === "button"}
                fallback={
                  <RadioBase value={opt().value} disabled={opt().disabled}>
                    {opt().label}
                  </RadioBase>
                }
              >
                <RadioButton value={opt().value} disabled={opt().disabled}>
                  {opt().label}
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
