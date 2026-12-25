import { For, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import { cx } from "_utils/index";
import { useConfig } from "_hooks/index";
import type { ValidateStatus } from "./context";

export interface ErrorListProps {
  errors?: string[];
  warnings?: string[];
  help?: JSX.Element;
  helpStatus?: ValidateStatus;
  class?: string;
}

export function ErrorList(props: ErrorListProps) {
  const config = useConfig();
  const explainCls = () => `${config().getPrefixCls("form")}-item-explain`;
  const hasHelp = () => props.help !== undefined && props.help !== null;
  const hasErrors = () => (props.errors?.length ?? 0) > 0;
  const hasWarnings = () => (props.warnings?.length ?? 0) > 0;

  return (
    <Show when={hasHelp() || hasErrors() || hasWarnings()}>
      <div
        class={cx(explainCls(), props.class)}
        role={hasErrors() ? "alert" : "status"}
        aria-live={hasErrors() ? undefined : "polite"}
      >
        <Show when={hasHelp()}>
          <div class={props.helpStatus ? `${explainCls()}-${props.helpStatus}` : undefined}>
            {props.help}
          </div>
        </Show>
        <Show when={!hasHelp()}>
          <For each={props.errors ?? []}>
            {(err) => <div class={`${explainCls()}-error`}>{err}</div>}
          </For>
          <For each={props.warnings ?? []}>
            {(warn) => <div class={`${explainCls()}-warning`}>{warn}</div>}
          </For>
        </Show>
      </div>
    </Show>
  );
}

export default ErrorList;
