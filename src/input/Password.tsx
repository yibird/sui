import { createSignal, omit, Show } from "solid-js";
import { isObject } from "_utils/index";
import { EyeIcon, EyeOffIcon } from "_icon";
import { useComponentConfig, useConfig } from "_hooks/useConfig";
import { InputBase } from "./InputBase";
import type { PasswordProps } from "./types";

export function Password(props: PasswordProps) {
  const config = useConfig();
  const pwCfg = useComponentConfig("inputPassword");
  const toggleObj = () => (isObject(props.visibilityToggle) ? props.visibilityToggle : undefined);
  const [innerVisible, setInnerVisible] = createSignal(false);
  const visible = () =>
    props.iconVisible !== undefined
      ? props.iconVisible
      : toggleObj()?.visible !== undefined
        ? toggleObj()!.visible!
        : innerVisible();
  const setVisible = (next: boolean) => {
    if (props.iconVisible === undefined && toggleObj()?.visible === undefined) {
      setInnerVisible(next);
    }
    toggleObj()?.onVisibleChange?.(next);
  };
  const toggleEnabled = () => props.visibilityToggle !== false;
  const rest = omit(props, "visibilityToggle", "iconVisible", "iconRender", "type", "suffix");

  return (
    <InputBase
      {...rest}
      variant={props.variant ?? pwCfg()?.variant}
      type={visible() ? "text" : "password"}
      suffix={
        <>
          {props.suffix}
          <Show when={toggleEnabled()}>
            <button
              type="button"
              tabindex={toggleObj()?.tabIndex ?? 0}
              class={`${config().getPrefixCls("input")}-password-icon`}
              aria-pressed={visible() ? "true" : "false"}
              aria-label={visible() ? "Hide password" : "Show password"}
              onMouseDown={(e) => e.preventDefault()}
              onClick={(e) => {
                e.stopPropagation();
                setVisible(!visible());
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
