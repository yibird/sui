import { createContext, createEffect, createMemo, For, Show, untrack, useContext } from "solid-js";
import { cx, isNullish, isObject, resolveSemantic, triggerWave } from "_utils/index";
import { Check } from "_icon";
import { useComponentConfig, useConfig } from "_hooks/useConfig";
import { useControlledState } from "_hooks/useControlledState";
import { useFormItemControl } from "../form/useFormItem";
import type {
  CheckboxGroupProps,
  CheckboxOptionType,
  CheckboxProps,
  CheckboxValueType,
} from "./types";
import "./style/index.less";

interface CheckboxGroupContextValue {
  name?: string;
  value: CheckboxValueType[];
  valueSet: ReadonlySet<CheckboxValueType>;
  disabled: boolean;
  toggle: (val: CheckboxValueType, checked: boolean) => void;
}

const CheckboxGroupContext = createContext<(() => CheckboxGroupContextValue) | null>(null);

function CheckboxBase(props: CheckboxProps) {
  const config = useConfig();
  const cfgPart = useComponentConfig("checkbox");
  const groupCtx = useContext(CheckboxGroupContext);
  const activeGroup = () => (props.skipGroup ? null : groupCtx);
  const formItem = useFormItemControl({
    disabled: () => props.disabled,
    id: () => (activeGroup() ? undefined : props.id),
    propName: "checked",
  });
  const semantic = resolveSemantic(cfgPart, () => props);
  const prefix = () => config().getPrefixCls("checkbox", props.prefixCls);

  const [innerChecked, setInnerChecked] = useControlledState<boolean>({
    value: () => {
      const grp = activeGroup();
      if (grp && props.value !== undefined) {
        return grp().valueSet.has(props.value);
      }
      if (props.checked !== undefined) return props.checked;
      if (!grp && formItem.isBound()) {
        const raw = formItem.getValue(undefined);
        if (props.checkedValue !== undefined) return raw === props.checkedValue;
        return Boolean(raw);
      }
      return undefined;
    },
    isControlled: () =>
      Boolean(
        (activeGroup() && props.value !== undefined) ||
        props.checked !== undefined ||
        (!activeGroup() && formItem.isBound())
      ),
    defaultValue: untrack(() => Boolean(props.defaultChecked)),
  });

  const isChecked = createMemo(() => Boolean(innerChecked()));
  const isDisabled = () =>
    Boolean(props.disabled ?? activeGroup()?.().disabled ?? formItem.disabled());
  let innerRef: HTMLSpanElement | undefined;
  let inputRef: HTMLInputElement | undefined;

  createEffect(
    () => ({ chk: isChecked(), ind: Boolean(props.indeterminate) }),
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
    if (!config().wave?.disabled && innerRef) {
      triggerWave(innerRef, "var(--s-primary)", config().prefixCls, { quick: true });
    }
    const grp = activeGroup();
    if (grp && props.value !== undefined) {
      props.onChange?.({
        target: { checked: next, value: props.value },
        nativeEvent: e,
      });
      grp().toggle(props.value, next);
    } else {
      setInnerChecked(next);
      const formVal =
        next && props.checkedValue !== undefined
          ? props.checkedValue
          : !next && props.unCheckedValue !== undefined
            ? props.unCheckedValue
            : next;
      formItem.emitChange(formVal);
      props.onChange?.({
        target: { checked: next, value: props.value },
        nativeEvent: e,
      });
    }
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
        isChecked() && `${prefix()}-wrapper-checked`,
        config().direction === "rtl" && `${prefix()}-rtl`
      )}
      style={semantic.sty("root")}
      onMouseEnter={(e) => props.onMouseEnter?.(e)}
      onMouseLeave={(e) => props.onMouseLeave?.(e)}
    >
      <span
        class={cx(
          prefix(),
          isChecked() && `${prefix()}-checked`,
          props.indeterminate && `${prefix()}-indeterminate`,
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
          id={activeGroup() ? props.id : formItem.id()}
          name={props.name ?? activeGroup()?.().name}
          type="checkbox"
          title={props.title}
          tabindex={props.tabIndex}
          required={props.required}
          class={`${prefix()}-input`}
          checked={isChecked()}
          disabled={isDisabled()}
          autofocus={props.autoFocus}
          aria-checked={props.indeterminate ? "mixed" : isChecked() ? "true" : "false"}
          aria-invalid={activeGroup() ? undefined : formItem.ariaInvalid()}
          aria-describedby={activeGroup() ? undefined : formItem.ariaDescribedBy()}
          onChange={handleChange}
          onFocus={(e) => props.onFocus?.(e)}
          onClick={(e) => props.onClick?.(e)}
          onKeyDown={(e) => props.onKeyDown?.(e)}
          onKeyPress={(e) => props.onKeyPress?.(e)}
          onBlur={(e) => {
            if (!activeGroup()) formItem.emitBlur();
            (props.onBlur as ((ev: FocusEvent) => void) | undefined)?.(e);
          }}
        />
        <span
          ref={(el) => {
            innerRef = el;
          }}
          class={semantic.cls("icon", `${prefix()}-inner`)}
          style={semantic.sty("icon")}
        >
          <Show when={isChecked() && !props.indeterminate}>
            <Check size={12} class={`${prefix()}-check-icon`} />
          </Show>
        </span>
      </span>
      <Show when={!isNullish(props.children)}>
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
  const semantic = resolveSemantic(cfgPart, () => props);
  const checkboxPrefix = () => config().getPrefixCls("checkbox", props.prefixCls);
  const prefix = () => `${checkboxPrefix()}-group`;

  const [values, setValues] = useControlledState<CheckboxValueType[]>({
    value: () => formItem.getValue<CheckboxValueType[]>(props.value),
    isControlled: () => formItem.isControlled(props.value),
    defaultValue: untrack(() => props.defaultValue ?? []),
    onChange: (next) => props.onChange?.(next),
  });

  const valueSet = createMemo(() => new Set<CheckboxValueType>(values() ?? []));

  const ctx = createMemo<CheckboxGroupContextValue>(() => ({
    name: props.name,
    value: values() ?? [],
    valueSet: valueSet(),
    disabled: formItem.disabled(),
    toggle: (val, checked) => {
      const cur = values() ?? [];
      const has = valueSet().has(val);
      const next = checked ? (has ? cur : [...cur, val]) : cur.filter((v) => v !== val);
      setValues(next);
      formItem.emitChange(next);
    },
  }));

  const normalizedOptions = createMemo<CheckboxOptionType[]>(() =>
    (props.options ?? []).map((opt) => (isObject(opt) ? opt : { label: String(opt), value: opt }))
  );

  return (
    <CheckboxGroupContext value={ctx}>
      <div
        id={formItem.id()}
        class={semantic.cls("root", prefix(), config().direction === "rtl" && `${prefix()}-rtl`)}
        style={semantic.sty("root")}
        role={(props.role ?? "group") as "group"}
        aria-invalid={formItem.ariaInvalid()}
        aria-describedby={formItem.ariaDescribedBy()}
        onFocusOut={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
            formItem.emitBlur();
          }
        }}
      >
        <Show when={props.options && props.options.length > 0} fallback={props.children}>
          <For
            each={normalizedOptions()}
            keyed={(opt) => `${typeof opt.value}:${String(opt.value)}`}
          >
            {(opt, idx) => (
              <CheckboxBase
                prefixCls={props.prefixCls}
                id={opt().id}
                value={opt().value}
                disabled={opt().disabled}
                required={opt().required}
                title={opt().title}
                onChange={opt().onChange}
                class={semantic.cls("item", `${prefix()}-item`, opt().class)}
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
                {props.labelRender ? props.labelRender({ item: opt(), index: idx() }) : opt().label}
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
