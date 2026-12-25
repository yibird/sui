import {
  createContext,
  createEffect,
  createMemo,
  For,
  Show,
  untrack,
  useContext,
  type ParentProps,
} from "solid-js";
import type { JSX } from "@solidjs/web";
import { CheckIcon, cx, resolveSemantic, triggerWave, type SemanticProps } from "_utils/index";
import { useComponentConfig, useConfig } from "_hooks/useConfig";
import { useControlledState } from "_hooks/useControlledState";
import { useFormItemControl } from "../form/useFormItem";
import "./style/index.less";

export type CheckboxSlots = "root" | "icon" | "label";
export type CheckboxValueType = string | number | boolean;

export interface CheckboxChangeEvent {
  target: { checked: boolean; value?: CheckboxValueType };
  nativeEvent: Event;
}

export interface CheckboxProps extends ParentProps, SemanticProps<CheckboxSlots> {
  id?: string;
  name?: string;
  checked?: boolean;
  defaultChecked?: boolean;
  indeterminate?: boolean;
  disabled?: boolean;
  value?: CheckboxValueType;
  autoFocus?: boolean;
  onChange?: (e: CheckboxChangeEvent) => void;
}

export interface CheckboxOptionType {
  label: JSX.Element;
  value: CheckboxValueType;
  disabled?: boolean;
}

export interface CheckboxGroupProps extends ParentProps, SemanticProps<"root"> {
  name?: string;
  options?: Array<CheckboxOptionType | string | number>;
  value?: CheckboxValueType[];
  defaultValue?: CheckboxValueType[];
  disabled?: boolean;
  onChange?: (checkedValues: CheckboxValueType[]) => void;
}

interface CheckboxGroupContextValue {
  name?: string;
  value: CheckboxValueType[];
  disabled: boolean;
  toggle: (val: CheckboxValueType, checked: boolean) => void;
}

const CheckboxGroupContext = createContext<(() => CheckboxGroupContextValue) | null>(null);

function CheckboxBase(props: CheckboxProps) {
  const config = useConfig();
  const cfgPart = useComponentConfig("checkbox");
  const groupCtx = useContext(CheckboxGroupContext);
  const formItem = useFormItemControl({
    disabled: () => props.disabled,
    id: () => (groupCtx ? undefined : props.id),
    propName: "checked",
  });
  const semantic = resolveSemantic(cfgPart, () => props);
  const prefix = () => config().getPrefixCls("checkbox");

  const [innerChecked, setInnerChecked] = useControlledState<boolean>({
    value: () => {
      if (groupCtx && props.value !== undefined) {
        return groupCtx().value.includes(props.value);
      }
      if (props.checked !== undefined) return props.checked;
      if (!groupCtx && formItem.isBound()) {
        return Boolean(formItem.getValue(undefined));
      }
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
    () => ({ chk: Boolean(innerChecked()), ind: Boolean(props.indeterminate) }),
    ({ chk, ind }) => {
      if (inputRef) {
        if (inputRef.checked !== chk) inputRef.checked = chk;
        inputRef.indeterminate = ind;
      }
    }
  );

  const handleChange = (e: Event & { currentTarget: HTMLInputElement }) => {
    if (isDisabled()) return;
    const next = e.currentTarget.checked;
    if (next && !config().wave?.disabled && innerRef) {
      triggerWave(innerRef, "var(--s-primary)", config().prefixCls, { quick: true });
    }
    if (groupCtx && props.value !== undefined) {
      groupCtx().toggle(props.value, next);
    } else {
      setInnerChecked(next);
      formItem.emitChange(next);
    }
    props.onChange?.({
      target: { checked: next, value: props.value },
      nativeEvent: e,
    });
    if (inputRef) {
      const actual = Boolean(innerChecked());
      if (inputRef.checked !== actual) inputRef.checked = actual;
      inputRef.indeterminate = Boolean(props.indeterminate);
    }
  };

  return (
    <label
      class={semantic.cls(
        "root",
        `${prefix()}-wrapper`,
        isDisabled() && `${prefix()}-wrapper-disabled`,
        innerChecked() && `${prefix()}-wrapper-checked`
      )}
      style={semantic.sty("root")}
    >
      <span
        class={cx(
          prefix(),
          innerChecked() && `${prefix()}-checked`,
          props.indeterminate && `${prefix()}-indeterminate`,
          isDisabled() && `${prefix()}-disabled`
        )}
      >
        <input
          ref={(el) => {
            inputRef = el;
          }}
          id={groupCtx ? props.id : formItem.id()}
          name={props.name ?? groupCtx?.().name}
          type="checkbox"
          class={`${prefix()}-input`}
          checked={Boolean(innerChecked())}
          disabled={isDisabled()}
          autofocus={props.autoFocus}
          aria-checked={props.indeterminate ? "mixed" : innerChecked() ? "true" : "false"}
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
        >
          <Show when={innerChecked() && !props.indeterminate}>
            <CheckIcon size={12} class={`${prefix()}-check-icon`} />
          </Show>
        </span>
      </span>
      <Show when={props.children !== undefined && props.children !== null}>
        <span class={semantic.cls("label", `${prefix()}-label`)} style={semantic.sty("label")}>
          {props.children}
        </span>
      </Show>
    </label>
  );
}

function CheckboxGroup(props: CheckboxGroupProps) {
  const config = useConfig();
  const cfgPart = useComponentConfig("checkbox");
  const formItem = useFormItemControl({ disabled: () => props.disabled });
  const semantic = resolveSemantic(cfgPart as never, () => props);
  const prefix = () => config().getPrefixCls("checkbox-group");

  const [values, setValues] = useControlledState<CheckboxValueType[]>({
    value: () => formItem.getValue<CheckboxValueType[]>(props.value),
    isControlled: () => formItem.isControlled(props.value),
    defaultValue: untrack(() => props.defaultValue ?? []),
    onChange: (next) => props.onChange?.(next),
  });

  const ctx = createMemo<CheckboxGroupContextValue>(() => ({
    name: props.name,
    value: values() ?? [],
    disabled: formItem.disabled(),
    toggle: (val, checked) => {
      const cur = values() ?? [];
      const next = checked
        ? cur.includes(val)
          ? cur
          : [...cur, val]
        : cur.filter((v) => v !== val);
      setValues(next);
      formItem.emitChange(next);
    },
  }));

  const normalizedOptions = createMemo<CheckboxOptionType[]>(() =>
    (props.options ?? []).map((opt) =>
      typeof opt === "object" ? opt : { label: String(opt), value: opt }
    )
  );

  return (
    <CheckboxGroupContext value={ctx}>
      <div
        id={formItem.id()}
        class={semantic.cls("root", prefix())}
        style={semantic.sty("root")}
        role="group"
        aria-invalid={formItem.ariaInvalid()}
        aria-describedby={formItem.ariaDescribedBy()}
      >
        <Show when={props.options && props.options.length > 0} fallback={props.children}>
          <For
            each={normalizedOptions()}
            keyed={(opt) => `${typeof opt.value}:${String(opt.value)}`}
          >
            {(opt) => (
              <CheckboxBase value={opt().value} disabled={opt().disabled}>
                {opt().label}
              </CheckboxBase>
            )}
          </For>
        </Show>
      </div>
    </CheckboxGroupContext>
  );
}

export const Checkbox = Object.assign(CheckboxBase, { Group: CheckboxGroup });
export { CheckboxGroup };
export default Checkbox;
