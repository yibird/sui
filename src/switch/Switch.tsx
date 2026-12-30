import { Show, untrack } from "solid-js";
import { resolveSemantic, triggerWave } from "_utils/index";
import { Loader } from "_icon";
import { useComponentConfig, useConfig } from "_hooks/useConfig";
import { useControlledState } from "_hooks/useControlledState";
import { useFormItemControl } from "../form/useFormItem";
import { normalizeSize } from "../config-provider/context";
import type { SizeType } from "../config-provider/types";
import type { SwitchCheckedValue, SwitchProps } from "./types";
import "./style/index.less";

export function Switch<T extends SwitchCheckedValue = boolean>(props: SwitchProps<T>) {
  const config = useConfig();
  const cfgPart = useComponentConfig("switch");
  const formItem = useFormItemControl({
    size: () => (props.size === "small" ? "small" : undefined) as SizeType | undefined,
    disabled: () => props.disabled,
    id: () => props.id,
    propName: "checked",
  });
  const semantic = resolveSemantic(
    cfgPart,
    () => props as unknown as SwitchProps<SwitchCheckedValue>
  );
  const prefix = () => config().getPrefixCls("switch", props.prefixCls);

  const isCustomMatch = (v: unknown) =>
    props.checkedValue !== undefined ? v === props.checkedValue : Boolean(v);

  const [checked, setChecked] = useControlledState<boolean>({
    value: () => {
      if (props.checked !== undefined) return isCustomMatch(props.checked);
      if (props.value !== undefined) return isCustomMatch(props.value);
      if (formItem.isBound()) return isCustomMatch(formItem.getValue(undefined));
      return undefined;
    },
    isControlled: () =>
      props.checked !== undefined || props.value !== undefined || formItem.isBound(),
    defaultValue: untrack(() =>
      props.defaultChecked !== undefined
        ? isCustomMatch(props.defaultChecked)
        : props.defaultValue !== undefined
          ? isCustomMatch(props.defaultValue)
          : false
    ),
  });

  const isSmall = () =>
    props.size === "small" || (!props.size && normalizeSize(formItem.size()) === "small");
  const isDisabled = () => Boolean(formItem.disabled() || props.loading);
  let btnRef: HTMLButtonElement | undefined;

  const commitToggle = (next: boolean, e: MouseEvent | KeyboardEvent): T => {
    setChecked(next);
    const outVal = (
      next && props.checkedValue !== undefined
        ? props.checkedValue
        : !next && props.unCheckedValue !== undefined
          ? props.unCheckedValue
          : next
    ) as T;
    formItem.emitChange(outVal);
    props.onChange?.(outVal, e as MouseEvent);
    return outVal;
  };

  const handleClick = (e: MouseEvent) => {
    if (isDisabled()) return;
    if (!config().wave?.disabled && btnRef) {
      triggerWave(btnRef, "var(--s-primary)", config().prefixCls, { quick: true });
    }
    const outVal = commitToggle(!checked(), e);
    props.onClick?.(outVal, e);
  };

  const handleKeyDown = (e: KeyboardEvent) => {
    if (isDisabled()) return;
    const isRtl = config().direction === "rtl";
    if (e.key === "ArrowRight") {
      e.preventDefault();
      const target = !isRtl;
      if (checked() !== target) commitToggle(target, e);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      const target = isRtl;
      if (checked() !== target) commitToggle(target, e);
    }
  };

  return (
    <button
      ref={(el) => {
        btnRef = el;
        props.ref?.({
          nativeElement: el,
          focus: () => el.focus(),
          blur: () => el.blur(),
        });
      }}
      id={formItem.id()}
      type="button"
      role="switch"
      title={props.title}
      tabindex={props.tabIndex}
      aria-checked={checked() ? "true" : "false"}
      aria-busy={props.loading ? "true" : undefined}
      aria-invalid={formItem.ariaInvalid()}
      aria-describedby={formItem.ariaDescribedBy()}
      aria-label={props["aria-label"]}
      disabled={isDisabled()}
      autofocus={props.autoFocus}
      class={semantic.cls(
        "root",
        prefix(),
        checked() && `${prefix()}-checked`,
        isSmall() && `${prefix()}-small`,
        props.loading && `${prefix()}-loading`,
        isDisabled() && `${prefix()}-disabled`,
        config().direction === "rtl" && `${prefix()}-rtl`
      )}
      style={semantic.sty("root")}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      onFocus={(e) => props.onFocus?.(e)}
      onBlur={(e) => {
        formItem.emitBlur();
        (props.onBlur as ((ev: FocusEvent) => void) | undefined)?.(e);
      }}
    >
      <span
        class={semantic.cls("handle", `${prefix()}-handle`, semantic.cls("indicator"))}
        style={semantic.sty("handle", semantic.sty("indicator"))}
      >
        <Show when={props.loading}>
          <Loader size={isSmall() ? 8 : 12} class={`${prefix()}-loading-icon`} />
        </Show>
      </span>
      <span class={semantic.cls("content", `${prefix()}-inner`)} style={semantic.sty("content")}>
        <span class={`${prefix()}-inner-checked`}>{props.checkedChildren}</span>
        <span class={`${prefix()}-inner-unchecked`}>{props.unCheckedChildren}</span>
      </span>
    </button>
  );
}

export default Switch;
