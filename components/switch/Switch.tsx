import { Show, untrack } from "solid-js";
import type { JSX } from "@solidjs/web";
import { LoaderIcon, resolveSemantic, triggerWave, type SemanticProps } from "_utils/index";
import { useComponentConfig, useConfig } from "_hooks/useConfig";
import { useControlledState } from "_hooks/useControlledState";
import { useFormItemControl } from "../form/useFormItem";
import { normalizeSize, type SizeType } from "../config-provider/context";
import "./style/index.less";

export type SwitchSlots = "root" | "handle" | "content";

export interface SwitchProps extends SemanticProps<SwitchSlots> {
  prefixCls?: string;
  id?: string;
  checked?: boolean;
  defaultChecked?: boolean;
  value?: boolean;
  defaultValue?: boolean;
  loading?: boolean;
  disabled?: boolean;
  size?: "default" | "small" | "middle" | "medium";
  checkedChildren?: JSX.Element;
  unCheckedChildren?: JSX.Element;
  autoFocus?: boolean;
  "aria-label"?: string;
  onChange?: (checked: boolean, event: MouseEvent) => void;
  onClick?: (checked: boolean, event: MouseEvent) => void;
}

export function Switch(props: SwitchProps) {
  const config = useConfig();
  const cfgPart = useComponentConfig("switch");
  const formItem = useFormItemControl({
    size: () => (props.size === "small" ? "small" : undefined) as SizeType | undefined,
    disabled: () => props.disabled,
    id: () => props.id,
    propName: "checked",
  });
  const semantic = resolveSemantic(cfgPart, () => props);
  const prefix = () => config().getPrefixCls("switch", props.prefixCls);

  const [checked, setChecked] = useControlledState<boolean>({
    value: () => {
      if (props.checked !== undefined) return props.checked;
      if (props.value !== undefined) return props.value;
      if (formItem.isBound()) return Boolean(formItem.getValue(undefined));
      return undefined;
    },
    isControlled: () =>
      props.checked !== undefined || props.value !== undefined || formItem.isBound(),
    defaultValue: untrack(() => Boolean(props.defaultChecked ?? props.defaultValue)),
  });

  const isSmall = () =>
    props.size === "small" || (!props.size && normalizeSize(formItem.size()) === "small");
  const isDisabled = () => Boolean(formItem.disabled() || props.loading);
  let btnRef: HTMLButtonElement | undefined;

  const handleClick = (e: MouseEvent) => {
    if (isDisabled()) return;
    const next = !checked();
    if (next && !config().wave?.disabled && btnRef) {
      triggerWave(btnRef, "var(--s-primary)", config().prefixCls, { quick: true });
    }
    setChecked(next);
    formItem.emitChange(next);
    props.onChange?.(next, e);
    props.onClick?.(next, e);
  };

  return (
    <button
      ref={(el) => {
        btnRef = el;
      }}
      id={formItem.id()}
      type="button"
      role="switch"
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
        isDisabled() && `${prefix()}-disabled`
      )}
      style={semantic.sty("root")}
      onClick={handleClick}
      onBlur={() => formItem.emitBlur()}
    >
      <span class={semantic.cls("handle", `${prefix()}-handle`)} style={semantic.sty("handle")}>
        <Show when={props.loading}>
          <LoaderIcon size={isSmall() ? 8 : 12} class={`${prefix()}-loading-icon`} />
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
