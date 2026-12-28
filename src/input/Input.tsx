import { Show, type ParentProps } from "solid-js";
import { cx } from "_utils/index";
import { useConfig } from "_hooks/useConfig";
import { normalizeSize } from "../config-provider/context";
import type { SizeType } from "../config-provider/types";
import { SpaceCompact } from "../space";
import { InputBase } from "./InputBase";
import { TextArea } from "./TextArea";
import { Password } from "./Password";
import { Search } from "./Search";
import { OTP } from "./OTP";
import "./style/index.less";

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
