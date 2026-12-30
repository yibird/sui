import { createMemo, createSignal, For, onSettled, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import { cx, isBrowser, isNullish, isObject, mergeStyle, prefersReducedMotion } from "_utils/index";
import {
  CheckCircleFilled,
  CloseCircleFilled,
  Close,
  ExclamationCircleFilled,
  InfoCircleFilled,
} from "_icon";
import { observeResize } from "_hooks/useResizeObserver";
import type {
  NotificationArgsProps,
  NotificationPlacement,
  NotificationSlots,
  NotificationType,
} from "./types";

export interface InternalNotice {
  id: string;
  placement: () => NotificationPlacement;
  title: () => JSX.Element;
  description: () => JSX.Element;
  actions: () => JSX.Element;
  icon: () => JSX.Element | undefined;
  type: () => NotificationType | undefined;
  duration: () => number;
  showProgress: () => boolean;
  pauseOnHover: () => boolean;
  closable: () => boolean;
  closeIcon: () => JSX.Element | undefined;
  role: () => "alert" | "status";
  class: () => string | undefined;
  style: () => NotificationArgsProps["style"];
  classes: () => Partial<Record<NotificationSlots, string>>;
  styles: () => Partial<Record<NotificationSlots, JSX.CSSProperties>>;
  args: () => NotificationArgsProps;
  closing: () => boolean;
  setClosing: (v: boolean) => void;
  paused: () => boolean;
  setPaused: (v: boolean) => void;
  progressKey: () => number;
  update: (
    args: NotificationArgsProps,
    placement: NotificationPlacement,
    type: NotificationType | undefined,
    duration: number,
    pauseOnHover: boolean,
    defaultShowProgress: boolean,
    defaultCloseIcon?: JSX.Element
  ) => void;
  onClose?: () => void;
  onClick?: () => void;
  remaining: number;
  startedAt: number;
}

export function resolveNotifClosableIcon(
  a: NotificationArgsProps,
  fallback?: JSX.Element
): JSX.Element | undefined {
  return a.closeIcon ?? (isObject(a.closable) ? a.closable.closeIcon : undefined) ?? fallback;
}

export function resolveNotifClasses(
  value: NotificationArgsProps["classes"],
  props: NotificationArgsProps
): Partial<Record<NotificationSlots, string>> {
  if (!value) return {};
  return typeof value === "function" ? value({ props }) : value;
}

export function resolveNotifStyles(
  value: NotificationArgsProps["styles"],
  props: NotificationArgsProps
): Partial<Record<NotificationSlots, JSX.CSSProperties>> {
  if (!value) return {};
  return typeof value === "function" ? value({ props }) : value;
}

export function NotificationStatusIcon(props: { type?: NotificationType; custom?: JSX.Element }) {
  return (
    <Show when={props.custom === undefined} fallback={props.custom}>
      {props.type === "success" && <CheckCircleFilled size={24} />}
      {props.type === "error" && <CloseCircleFilled size={24} />}
      {props.type === "warning" && <ExclamationCircleFilled size={24} />}
      {props.type === "info" && <InfoCircleFilled size={24} />}
    </Show>
  );
}

export interface NoticeItemProps {
  item: InternalNotice;
  prefix: string;
  rtl: boolean;
  closeLabel: string;
  isStacked: boolean;
  depth: number;
  offsetY: number;
  scale: number;
  zIndex: number;
  stackedHidden: boolean;
  isPlacementHovered: () => boolean;
  configClass?: string;
  configStyle?: NotificationArgsProps["style"];
  configClasses?: NotificationArgsProps["classes"];
  configStyles?: NotificationArgsProps["styles"];
  onMeasureHeight: (id: string, height: number) => void;
  onPause: (item: InternalNotice) => void;
  onResume: (item: InternalNotice) => void;
  onRemove: (id: string, userDismissed?: boolean) => void;
}

export function NoticeItem(props: NoticeItemProps) {
  const item = () => props.item;
  const hasIcon = () =>
    item().icon() !== null && (item().icon() !== undefined || item().type() !== undefined);
  const hasTitle = () => !isNullish(item().title());
  const hasDescription = () => !isNullish(item().description());
  const hasActions = () => !isNullish(item().actions());
  const itemCfgCls = createMemo(() => resolveNotifClasses(props.configClasses, item().args()));
  const itemCfgSty = createMemo(() => resolveNotifStyles(props.configStyles, item().args()));
  const isCloseDisabled = () => {
    const c = item().args().closable;
    return isObject(c) && Boolean(c.disabled);
  };

  const [entering, setEntering] = createSignal(
    isBrowser && !prefersReducedMotion() && !document.documentElement.closest('[data-motion="off"]')
  );
  let cardRef: HTMLDivElement | undefined;

  onSettled(() => {
    let raf1: number | undefined;
    let raf2: number | undefined;
    let unobserve: (() => void) | undefined;

    if (cardRef) {
      const report = () => {
        if (!cardRef) return;
        const h = cardRef.offsetHeight;
        if (h > 0) props.onMeasureHeight(item().id, h);
      };
      report();
      unobserve = observeResize(cardRef, report);
    }

    const motionOff =
      prefersReducedMotion() ||
      Boolean(cardRef?.closest('[data-motion="off"]')) ||
      (isBrowser && Boolean(document.documentElement.closest('[data-motion="off"]')));
    if (isBrowser && !motionOff) {
      raf1 = window.requestAnimationFrame(() => {
        raf1 = undefined;
        raf2 = window.requestAnimationFrame(() => {
          raf2 = undefined;
          setEntering(false);
        });
      });
    } else {
      setEntering(false);
    }

    return () => {
      if (raf1 !== undefined) window.cancelAnimationFrame(raf1);
      if (raf2 !== undefined) window.cancelAnimationFrame(raf2);
      unobserve?.();
    };
  });

  return (
    <div
      data-depth={props.isStacked && props.depth <= 2 ? String(props.depth) : undefined}
      data-depth-hidden={props.stackedHidden ? "true" : undefined}
      data-closing={item().closing() ? "true" : undefined}
      class={cx(
        `${props.prefix}-notice-wrapper`,
        props.isStacked && props.depth <= 2 && `${props.prefix}-notice-stack-in-threshold`,
        itemCfgCls().wrapper,
        item().classes().wrapper
      )}
      style={mergeStyle(
        {
          "--s-notif-y": `${props.offsetY}px`,
          "--s-notif-scale": String(props.scale),
          "z-index": props.zIndex,
        } as JSX.CSSProperties,
        itemCfgSty().wrapper,
        item().styles().wrapper
      )}
    >
      <div class={`${props.prefix}-notice-motion`} data-entering={entering() ? "" : undefined}>
        <div
          ref={(el) => {
            cardRef = el;
          }}
          {...(item().args().props ?? {})}
          role={item().role()}
          class={cx(
            `${props.prefix}-notice`,
            item().type() && `${props.prefix}-notice-${item().type()}`,
            hasIcon() && `${props.prefix}-notice-with-icon`,
            item().closable() && `${props.prefix}-notice-closable`,
            item().closing() && `${props.prefix}-notice-closing`,
            props.rtl && `${props.prefix}-notice-rtl`,
            props.configClass,
            itemCfgCls().root,
            item().class(),
            item().classes().root,
            item().args().props?.class
          )}
          style={mergeStyle(
            props.configStyle,
            itemCfgSty().root,
            item().style(),
            item().styles().root,
            item().args().props?.style
          )}
          onMouseEnter={() => {
            if (item().pauseOnHover()) props.onPause(item());
          }}
          onMouseLeave={() => {
            if (item().pauseOnHover() && !props.isPlacementHovered()) {
              props.onResume(item());
            }
          }}
          onFocusIn={() => {
            if (item().pauseOnHover()) props.onPause(item());
          }}
          onFocusOut={() => {
            if (item().pauseOnHover() && !props.isPlacementHovered()) {
              props.onResume(item());
            }
          }}
          onClick={() => item().onClick?.()}
        >
          <Show when={hasIcon()}>
            <span
              class={cx(`${props.prefix}-icon`, itemCfgCls().icon, item().classes().icon)}
              style={mergeStyle(itemCfgSty().icon, item().styles().icon)}
            >
              <NotificationStatusIcon type={item().type()} custom={item().icon()} />
            </span>
          </Show>

          <div
            class={cx(`${props.prefix}-section`, itemCfgCls().section, item().classes().section)}
            style={mergeStyle(itemCfgSty().section, item().styles().section)}
          >
            <Show when={hasTitle()}>
              <div
                class={cx(`${props.prefix}-title`, itemCfgCls().title, item().classes().title)}
                style={mergeStyle(itemCfgSty().title, item().styles().title)}
              >
                {item().title()}
              </div>
            </Show>

            <Show when={hasDescription()}>
              <div
                class={cx(
                  `${props.prefix}-description`,
                  itemCfgCls().description,
                  item().classes().description
                )}
                style={mergeStyle(itemCfgSty().description, item().styles().description)}
              >
                {item().description()}
              </div>
            </Show>

            <Show when={hasActions()}>
              <div
                class={cx(
                  `${props.prefix}-actions`,
                  itemCfgCls().actions,
                  item().classes().actions
                )}
                style={mergeStyle(itemCfgSty().actions, item().styles().actions)}
              >
                {item().actions()}
              </div>
            </Show>
          </div>

          <Show when={item().closable()}>
            <button
              type="button"
              disabled={isCloseDisabled()}
              class={cx(
                `${props.prefix}-close`,
                isCloseDisabled() && `${props.prefix}-close-disabled`,
                itemCfgCls().close,
                item().classes().close
              )}
              style={mergeStyle(itemCfgSty().close, item().styles().close)}
              aria-label={props.closeLabel}
              onClick={(e) => {
                e.stopPropagation();
                if (!isCloseDisabled()) {
                  const c = item().args().closable;
                  if (isObject(c)) c.onClose?.();
                  props.onRemove(item().id, true);
                }
              }}
            >
              {item().closeIcon() ?? <Close size={14} />}
            </button>
          </Show>

          <For
            each={
              item().showProgress() && item().duration() > 0 && !item().closing()
                ? [item().progressKey()]
                : []
            }
          >
            {(key) => (
              <>
                <div class={`${props.prefix}-progress-track`} aria-hidden="true" />
                <div
                  data-progress-key={key}
                  class={cx(
                    `${props.prefix}-progress`,
                    itemCfgCls().progress,
                    item().classes().progress
                  )}
                  style={mergeStyle(
                    {
                      "animation-duration": `${item().duration()}s`,
                      "animation-play-state": item().paused() ? "paused" : "running",
                    },
                    itemCfgSty().progress,
                    item().styles().progress
                  )}
                />
              </>
            )}
          </For>
        </div>
      </div>
    </div>
  );
}
