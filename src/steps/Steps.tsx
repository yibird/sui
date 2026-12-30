import { createMemo, For, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import { clamp, isFunc, resolveSemantic, triggerWave } from "_utils/index";
import { Check, ChevronLeft, ChevronRight, Close } from "_icon";
import { useBreakpoint } from "_hooks/useBreakpoint";
import { useComponentConfig, useConfig } from "_hooks/useConfig";
import { useLocale } from "_hooks/useLocale";
import type { StepItem, StepsProps, StepStatus } from "./types";
import "./style/index.less";

interface DisplayStepEntry {
  item: StepItem;
  originIndex: number;
  isEllipsis?: boolean;
}

const ellipsisEntry = (key: string): DisplayStepEntry => ({
  item: { key, title: "...", disabled: true, status: "wait" },
  originIndex: -1,
  isEllipsis: true,
});

export function Steps(props: StepsProps) {
  const config = useConfig();
  const cfgPart = useComponentConfig("steps");
  const locale = useLocale("Steps");
  const screens = useBreakpoint(() => props.responsive !== false);
  const semantic = resolveSemantic(cfgPart, () => props);
  const prefix = () => config().getPrefixCls("steps", props.prefixCls);

  const direction = () => {
    const responsive = props.responsive !== false;
    if (responsive && screens().xs && !screens().sm) return "vertical";
    return props.orientation ?? props.direction ?? "horizontal";
  };
  const initial = () => props.initial ?? 0;
  const current = () => props.current ?? 0;
  const size = () => (props.size === "small" ? "small" : "default");
  const type = () => props.type ?? "default";
  const variant = () => props.variant ?? cfgPart()?.variant ?? "filled";
  const isDotMode = () => Boolean(props.progressDot) || type() === "dot";
  const labelPlacement = () => {
    if (direction() === "vertical") return "horizontal";
    if (isDotMode()) return "vertical";
    return props.titlePlacement ?? props.labelPlacement ?? "horizontal";
  };

  const getItemStatus = (item: StepItem, originIdx: number): StepStatus => {
    if (item.status) return item.status;
    const stepNum = originIdx + initial();
    if (stepNum < current()) return "finish";
    if (stepNum === current()) return props.status ?? "process";
    return "wait";
  };

  const canApplyMaxCount = createMemo(() => {
    const mc = props.maxCount;
    const len = props.items?.length ?? 0;
    return mc !== undefined && mc >= 3 && len > mc;
  });

  const displayEntries = createMemo<DisplayStepEntry[]>(() => {
    const raw = props.items ?? [];
    if (!canApplyMaxCount()) {
      return raw.map((item, i) => ({ item, originIndex: i }));
    }
    const maxCount = props.maxCount!;
    const activeRel = clamp(current() - initial(), 0, raw.length - 1);

    // Keep first, last, and a window around active step
    const keepSlots = maxCount - 1; // 1 slot reserved for ellipsis (or 2 if both sides collapsed)
    if (activeRel <= keepSlots - 2) {
      const head = raw.slice(0, maxCount - 2).map((item, i) => ({ item, originIndex: i }));
      return [
        ...head,
        ellipsisEntry("__ellipsis_end"),
        { item: raw[raw.length - 1]!, originIndex: raw.length - 1 },
      ];
    }
    if (activeRel >= raw.length - (keepSlots - 1)) {
      const tailStart = raw.length - (maxCount - 2);
      const tail = raw.slice(tailStart).map((item, i) => ({ item, originIndex: tailStart + i }));
      return [{ item: raw[0]!, originIndex: 0 }, ellipsisEntry("__ellipsis_start"), ...tail];
    }
    const middleCount = Math.max(1, maxCount - 4);
    const half = Math.floor(middleCount / 2);
    const start = clamp(activeRel - half, 1, raw.length - 1 - middleCount);
    const middle = raw
      .slice(start, start + middleCount)
      .map((item, i) => ({ item, originIndex: start + i }));
    return [
      { item: raw[0]!, originIndex: 0 },
      ellipsisEntry("__ellipsis_start"),
      ...middle,
      ellipsisEntry("__ellipsis_end"),
      { item: raw[raw.length - 1]!, originIndex: raw.length - 1 },
    ];
  });

  const renderIcon = (
    item: StepItem,
    originIdx: number,
    status: StepStatus,
    isActive: boolean,
    isEllipsis: boolean
  ) => {
    let node: JSX.Element;
    if (isEllipsis) {
      node = <span class={`${prefix()}-ellipsis-icon`}>•••</span>;
    } else if (props.progressDot || type() === "inline" || type() === "dot") {
      const dot = <span class={`${prefix()}-dot`} />;
      if (isFunc(props.progressDot)) {
        const dotInfo = {
          index: originIdx,
          status,
          title: item.title,
          content: item.content ?? item.description,
          description: item.description,
        };
        node = props.progressDot(dot, dotInfo);
      } else {
        node = dot;
      }
    } else if (item.icon) {
      node = item.icon;
    } else if (status === "finish") {
      node = <Check size={size() === "small" ? 13 : 15} />;
    } else if (status === "error") {
      node = <Close size={size() === "small" ? 13 : 15} />;
    } else {
      node = <span>{originIdx + initial() + 1}</span>;
    }
    return props.iconRender
      ? props.iconRender(node, { index: originIdx, active: isActive, item })
      : node;
  };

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
        isDotMode() && `${prefix()}-dot-mode`,
        canApplyMaxCount() && `${prefix()}-max-count`,
        props.percent !== undefined && `${prefix()}-with-progress`,
        config().direction === "rtl" && `${prefix()}-rtl`
      )}
      style={semantic.sty(
        "root",
        type() === "inline" && props.offset
          ? ({ "--s-steps-items-offset": `${props.offset}` } as JSX.CSSProperties)
          : undefined
      )}
      role="list"
      aria-label={locale().label}
    >
      <For each={displayEntries()} keyed={(entry) => entry.item.key ?? entry.originIndex}>
        {(entry, idx) => {
          const item = () => entry().item;
          const originIdx = () => entry().originIndex;
          const isEllipsis = () => Boolean(entry().isEllipsis);
          const status = () => (isEllipsis() ? "wait" : getItemStatus(item(), originIdx()));
          const isLast = () => idx() === displayEntries().length - 1;
          const nextEntry = () => (!isLast() ? displayEntries()[idx() + 1] : undefined);
          const nextStatus = () => {
            const ne = nextEntry();
            if (!ne || ne.isEllipsis) return undefined;
            return getItemStatus(ne.item, ne.originIndex);
          };
          const isActiveStep = () => !isEllipsis() && originIdx() + initial() === current();
          const clickable = () =>
            !isEllipsis() && Boolean((props.onChange || item().onClick) && !item().disabled);
          const showProgress = () =>
            !isEllipsis() &&
            props.percent !== undefined &&
            status() === "process" &&
            !isDotMode() &&
            type() !== "inline";

          let iconRef: HTMLDivElement | undefined;
          const handleActivate = (e: MouseEvent | KeyboardEvent) => {
            if (!clickable()) return;
            if (!config().wave?.disabled && type() !== "panel") {
              triggerWave(iconRef, "var(--s-primary)", config().prefixCls);
            }
            item().onClick?.(e as unknown as MouseEvent);
            if (props.onChange) props.onChange(originIdx() + initial());
          };

          return (
            <div
              class={semantic.cls(
                "item",
                `${prefix()}-item`,
                `${prefix()}-item-${status()}`,
                nextStatus() === "error" && `${prefix()}-item-next-error`,
                isEllipsis() && `${prefix()}-item-ellipsis`,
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
                if (!clickable()) return;
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  handleActivate(e);
                  return;
                }
                const isRtl = config().direction === "rtl";
                const nextKey =
                  direction() === "vertical" ? "ArrowDown" : isRtl ? "ArrowLeft" : "ArrowRight";
                const prevKey =
                  direction() === "vertical" ? "ArrowUp" : isRtl ? "ArrowRight" : "ArrowLeft";
                if (e.key === nextKey || e.key === prevKey || e.key === "Home" || e.key === "End") {
                  const parent = e.currentTarget.parentElement;
                  if (!parent) return;
                  const focusable = Array.from(
                    parent.querySelectorAll<HTMLElement>('[role="listitem"][tabindex="0"]')
                  );
                  if (focusable.length === 0) return;
                  e.preventDefault();
                  if (e.key === "Home") {
                    focusable[0]?.focus();
                  } else if (e.key === "End") {
                    focusable[focusable.length - 1]?.focus();
                  } else {
                    const curIdx = focusable.indexOf(e.currentTarget);
                    const step = e.key === nextKey ? 1 : -1;
                    focusable[(curIdx + step + focusable.length) % focusable.length]?.focus();
                  }
                }
              }}
            >
              <div
                class={semantic.cls("itemWrapper", `${prefix()}-item-indicator`)}
                style={semantic.sty("itemWrapper")}
              >
                <div
                  ref={(el) => {
                    iconRef = el;
                  }}
                  class={semantic.cls(
                    "icon",
                    `${prefix()}-item-icon`,
                    semantic.cls("itemIcon"),
                    Boolean(item().icon) && `${prefix()}-item-custom`
                  )}
                  style={semantic.sty("icon", semantic.sty("itemIcon"))}
                >
                  <Show when={showProgress()}>
                    <svg
                      class={`${prefix()}-progress-ring`}
                      viewBox="0 0 42 42"
                      role="progressbar"
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-valuenow={clamp(props.percent ?? 0, 0, 100)}
                    >
                      <circle class={`${prefix()}-progress-track`} cx="21" cy="21" r="19" />
                      <circle
                        class={`${prefix()}-progress-bar`}
                        cx="21"
                        cy="21"
                        r="19"
                        stroke-dasharray="119.38"
                        stroke-dashoffset={
                          119.38 - (clamp(props.percent ?? 0, 0, 100) / 100) * 119.38
                        }
                        stroke-opacity={clamp(props.percent ?? 0, 0, 100) <= 0 ? 0 : undefined}
                      />
                    </svg>
                  </Show>
                  {renderIcon(item(), originIdx(), status(), isActiveStep(), isEllipsis())}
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
                    class={semantic.cls("rail", `${prefix()}-item-rail`, semantic.cls("itemRail"))}
                    style={semantic.sty("rail", semantic.sty("itemRail"))}
                    aria-hidden="true"
                  />
                </Show>
              </div>
              <div
                class={semantic.cls(
                  "content",
                  `${prefix()}-item-content`,
                  semantic.cls("itemSection")
                )}
                style={semantic.sty("content", semantic.sty("itemSection"))}
              >
                <div
                  class={semantic.cls(
                    "itemHeader",
                    `${prefix()}-item-title`,
                    semantic.cls("title"),
                    semantic.cls("itemTitle")
                  )}
                  style={semantic.sty(
                    "itemHeader",
                    semantic.sty("title"),
                    semantic.sty("itemTitle")
                  )}
                >
                  <span class={`${prefix()}-item-title-inner`}>{item().title}</span>
                  <Show when={item().subTitle !== undefined}>
                    <span
                      class={semantic.cls(
                        "subtitle",
                        `${prefix()}-item-subtitle`,
                        semantic.cls("itemSubtitle")
                      )}
                      style={semantic.sty("subtitle", semantic.sty("itemSubtitle"))}
                    >
                      {item().subTitle}
                    </span>
                  </Show>
                </div>
                <Show when={(item().content ?? item().description) !== undefined}>
                  <div
                    class={semantic.cls(
                      "description",
                      `${prefix()}-item-description`,
                      semantic.cls("itemContent")
                    )}
                    style={semantic.sty("description", semantic.sty("itemContent"))}
                  >
                    {item().content ?? item().description}
                  </div>
                </Show>
              </div>
              <Show when={type() === "navigation" && !isLast()}>
                <span class={`${prefix()}-nav-arrow`} aria-hidden="true">
                  {config().direction === "rtl" ? (
                    <ChevronLeft size={14} />
                  ) : (
                    <ChevronRight size={14} />
                  )}
                </span>
              </Show>
              <Show when={type() === "panel" && !isLast()}>
                <svg
                  class={`${prefix()}-panel-arrow`}
                  viewBox="0 0 100 100"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                >
                  <polygon
                    class={`${prefix()}-panel-arrow-fill`}
                    points="0,0 10,0 92,50 10,100 0,100"
                  />
                  <polyline
                    class={`${prefix()}-panel-arrow-stroke`}
                    points="10,-0.8 92,50 10,100.8"
                    fill="none"
                    vector-effect="non-scaling-stroke"
                  />
                </svg>
              </Show>
            </div>
          );
        }}
      </For>
    </div>
  );
}

export default Steps;
