import { For, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import {
  CheckIcon,
  ChevronRightIcon,
  CloseIcon,
  resolveSemantic,
  type SemanticProps,
} from "_utils/index";
import { useBreakpoint } from "_hooks/useBreakpoint";
import { useComponentConfig, useConfig } from "_hooks/useConfig";
import { useLocale } from "_hooks/useLocale";
import "./style/index.less";

export type StepsSlots =
  | "root"
  | "item"
  | "icon"
  | "content"
  | "title"
  | "subtitle"
  | "description"
  | "rail";

export type StepStatus = "wait" | "process" | "finish" | "error";

export interface StepItem {
  key?: string | number;
  title?: JSX.Element;
  subTitle?: JSX.Element;
  description?: JSX.Element;
  icon?: JSX.Element;
  status?: StepStatus;
  disabled?: boolean;
}

export interface StepsProps extends SemanticProps<StepsSlots> {
  prefixCls?: string;
  current?: number;
  initial?: number;
  direction?: "horizontal" | "vertical";
  /** Ant Design 6 alias for direction */
  orientation?: "horizontal" | "vertical";
  labelPlacement?: "horizontal" | "vertical";
  /** Ant Design 6 alias for labelPlacement */
  titlePlacement?: "horizontal" | "vertical";
  size?: "default" | "small";
  status?: StepStatus;
  type?: "default" | "navigation" | "inline" | "panel";
  variant?: "filled" | "outlined";
  progressDot?: boolean;
  percent?: number;
  responsive?: boolean;
  items?: StepItem[];
  onChange?: (current: number) => void;
}

export function Steps(props: StepsProps) {
  const config = useConfig();
  const cfgPart = useComponentConfig("steps");
  const locale = useLocale("Steps");
  const screens = useBreakpoint();
  const semantic = resolveSemantic(cfgPart, () => props);
  const prefix = () => config().getPrefixCls("steps", props.prefixCls);

  const direction = () => {
    const responsive = props.responsive !== false;
    if (responsive && screens().xs && !screens().sm) return "vertical";
    return props.orientation ?? props.direction ?? "horizontal";
  };
  const initial = () => props.initial ?? 0;
  const current = () => props.current ?? 0;
  const size = () => props.size ?? "default";
  const type = () => props.type ?? "default";
  const variant = () => props.variant ?? "filled";
  const labelPlacement = () => {
    if (direction() === "vertical") return "horizontal";
    if (props.progressDot) return props.titlePlacement ?? props.labelPlacement ?? "vertical";
    return props.titlePlacement ?? props.labelPlacement ?? "horizontal";
  };

  const getItemStatus = (item: StepItem, idx: number): StepStatus => {
    if (item.status) return item.status;
    const stepNum = idx + initial();
    if (stepNum < current()) return "finish";
    if (stepNum === current()) return props.status ?? "process";
    return "wait";
  };

  const renderIcon = (item: StepItem, idx: number, status: StepStatus) => {
    if (props.progressDot || type() === "inline") {
      return <span class={`${prefix()}-dot`} />;
    }
    if (item.icon) return item.icon;
    if (status === "finish") return <CheckIcon size={size() === "small" ? 13 : 15} />;
    if (status === "error") return <CloseIcon size={size() === "small" ? 13 : 15} />;
    return <span>{idx + initial() + 1}</span>;
  };

  const itemKeys = () => (props.items ?? []).map((it, i) => it.key ?? i);

  return (
    <div
      class={semantic.cls(
        "root",
        prefix(),
        `${prefix()}-${direction()}`,
        `${prefix()}-${size()}`,
        `${prefix()}-type-${type()}`,
        `${prefix()}-variant-${variant()}`,
        `${prefix()}-label-${labelPlacement()}`,
        props.progressDot && `${prefix()}-dot-mode`,
        props.percent !== undefined && `${prefix()}-with-progress`,
        config().direction === "rtl" && `${prefix()}-rtl`
      )}
      style={semantic.sty("root")}
      role="list"
      aria-label={locale().label}
    >
      <For each={itemKeys()}>
        {(_, idx) => {
          const item = () => props.items![idx()]!;
          const status = () => getItemStatus(item(), idx());
          const isLast = () => idx() === (props.items?.length ?? 0) - 1;
          const nextStatus = () =>
            !isLast() ? getItemStatus(props.items![idx() + 1]!, idx() + 1) : undefined;
          const isActiveStep = () => idx() + initial() === current();
          const clickable = () => Boolean(props.onChange && !item().disabled);
          const showProgress = () =>
            props.percent !== undefined &&
            status() === "process" &&
            !props.progressDot &&
            type() !== "inline";

          const handleActivate = () => {
            if (!clickable()) return;
            props.onChange?.(idx() + initial());
          };

          return (
            <div
              class={semantic.cls(
                "item",
                `${prefix()}-item`,
                `${prefix()}-item-${status()}`,
                nextStatus() === "error" && `${prefix()}-item-next-error`,
                clickable() && `${prefix()}-item-clickable`,
                item().disabled && `${prefix()}-item-disabled`
              )}
              style={semantic.sty("item")}
              role="listitem"
              aria-current={isActiveStep() ? "step" : undefined}
              aria-disabled={item().disabled ? "true" : undefined}
              tabindex={clickable() ? 0 : undefined}
              onClick={handleActivate}
              onKeyDown={(e) => {
                if (clickable() && (e.key === "Enter" || e.key === " ")) {
                  e.preventDefault();
                  handleActivate();
                } else if (clickable() && (e.key === "ArrowRight" || e.key === "ArrowDown")) {
                  e.preventDefault();
                  const next = e.currentTarget.nextElementSibling as HTMLElement | null;
                  next?.focus();
                } else if (clickable() && (e.key === "ArrowLeft" || e.key === "ArrowUp")) {
                  e.preventDefault();
                  const prev = e.currentTarget.previousElementSibling as HTMLElement | null;
                  prev?.focus();
                }
              }}
            >
              <div class={`${prefix()}-item-indicator`}>
                <div
                  class={semantic.cls(
                    "icon",
                    `${prefix()}-item-icon`,
                    Boolean(item().icon) && `${prefix()}-item-custom`
                  )}
                  style={semantic.sty("icon")}
                >
                  <Show when={showProgress()}>
                    <svg class={`${prefix()}-progress-ring`} viewBox="0 0 42 42" aria-hidden="true">
                      <circle class={`${prefix()}-progress-track`} cx="21" cy="21" r="19" />
                      <circle
                        class={`${prefix()}-progress-bar`}
                        cx="21"
                        cy="21"
                        r="19"
                        stroke-dasharray="119.38"
                        stroke-dashoffset={
                          119.38 - (Math.min(100, Math.max(0, props.percent ?? 0)) / 100) * 119.38
                        }
                      />
                    </svg>
                  </Show>
                  {renderIcon(item(), idx(), status())}
                </div>
                <Show
                  when={
                    !isLast() &&
                    type() !== "navigation" &&
                    type() !== "inline" &&
                    type() !== "panel"
                  }
                >
                  <div
                    class={semantic.cls("rail", `${prefix()}-item-rail`)}
                    style={semantic.sty("rail")}
                    aria-hidden="true"
                  />
                </Show>
              </div>
              <div
                class={semantic.cls("content", `${prefix()}-item-content`)}
                style={semantic.sty("content")}
              >
                <div
                  class={semantic.cls("title", `${prefix()}-item-title`)}
                  style={semantic.sty("title")}
                >
                  <span class={`${prefix()}-item-title-inner`}>{item().title}</span>
                  <Show when={item().subTitle !== undefined}>
                    <span
                      class={semantic.cls("subtitle", `${prefix()}-item-subtitle`)}
                      style={semantic.sty("subtitle")}
                    >
                      {item().subTitle}
                    </span>
                  </Show>
                </div>
                <Show when={item().description !== undefined}>
                  <div
                    class={semantic.cls("description", `${prefix()}-item-description`)}
                    style={semantic.sty("description")}
                  >
                    {item().description}
                  </div>
                </Show>
              </div>
              <Show when={type() === "navigation" && !isLast()}>
                <span class={`${prefix()}-nav-arrow`} aria-hidden="true">
                  <ChevronRightIcon size={14} />
                </span>
              </Show>
            </div>
          );
        }}
      </For>
    </div>
  );
}

export default Steps;
