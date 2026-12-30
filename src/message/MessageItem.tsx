import { createMemo, onSettled, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import { cx, isBrowser, isFunc, mergeStyle } from "_utils/index";
import {
  CheckCircleFilled,
  Close,
  CloseCircleFilled,
  ExclamationCircleFilled,
  InfoCircleFilled,
  Loader,
} from "_icon";
import { observeResize } from "_hooks/useResizeObserver";
import type { MessageArgsProps, MessageSlots, MessageType } from "./types";

export function resolveMessageMap<T extends object, P>(
  value: T | ((info: { props: P }) => T) | undefined,
  props: P
): Partial<Record<MessageSlots, string>> &
  Partial<Record<MessageSlots, JSX.CSSProperties>> &
  object {
  if (!value) return {};
  return isFunc(value)
    ? ((value as (info: { props: P }) => T)({ props }) as object)
    : (value as object);
}

export interface InternalMessageNotice {
  id: string;
  content: () => JSX.Element;
  type: () => MessageType;
  duration: () => number;
  icon: () => JSX.Element | undefined;
  closable: () => boolean | undefined;
  pauseOnHover: () => boolean;
  class: () => string | undefined;
  style: () => MessageArgsProps["style"];
  classes: () => Partial<Record<MessageSlots, string>> | undefined;
  styles: () => Partial<Record<MessageSlots, JSX.CSSProperties>> | undefined;
  args: () => MessageArgsProps;
  entering: () => boolean;
  setEntering: (v: boolean) => void;
  closing: () => boolean;
  setClosing: (v: boolean) => void;
  height: () => number;
  setHeight: (h: number) => void;
  frozenY: number | null;
  setData: (
    args: MessageArgsProps,
    type: MessageType,
    duration: number,
    pauseOnHover: boolean
  ) => void;
  onClose?: () => void;
  onClick?: (e: MouseEvent) => void;
  remaining: number;
  startedAt: number;
  enterRaf1?: number;
  enterRaf2?: number;
}

export function MessageIcon(props: { type: MessageType; custom?: JSX.Element; prefix: string }) {
  return (
    <Show when={props.custom === undefined} fallback={props.custom}>
      {props.type === "success" && <CheckCircleFilled size={16} />}
      {props.type === "error" && <CloseCircleFilled size={16} />}
      {props.type === "warning" && <ExclamationCircleFilled size={16} />}
      {props.type === "info" && <InfoCircleFilled size={16} />}
      {props.type === "loading" && <Loader size={16} class={`${props.prefix}-spin`} />}
    </Show>
  );
}

export interface MessageItemProps {
  item: InternalMessageNotice;
  prefix: string;
  closeLabel: string;
  noticeIndex: () => number | undefined;
  noticeY: () => number;
  configClass?: string;
  configStyle?: MessageArgsProps["style"];
  configClasses?: MessageArgsProps["classes"];
  configStyles?: MessageArgsProps["styles"];
  onPause: (item: InternalMessageNotice) => void;
  onResume: (item: InternalMessageNotice) => void;
  onRemove: (id: string) => void;
}

export function MessageItem(props: MessageItemProps) {
  const item = () => props.item;
  const itemCfgCls = createMemo(
    () =>
      resolveMessageMap(props.configClasses, item().args()) as Partial<Record<MessageSlots, string>>
  );
  const itemCfgSty = createMemo(
    () =>
      resolveMessageMap(props.configStyles, item().args()) as Partial<
        Record<MessageSlots, JSX.CSSProperties>
      >
  );

  let wrapEl: HTMLDivElement | undefined;
  const measure = () => {
    if (!wrapEl) return;
    const h = wrapEl.offsetHeight;
    if (h > 0 && h !== item().height()) {
      item().setHeight(h);
    }
  };

  onSettled(() => {
    measure();
    if (!isBrowser || !wrapEl) return;
    return observeResize(wrapEl, measure);
  });

  return (
    <div
      ref={wrapEl}
      role="alert"
      data-notification-index={props.noticeIndex()}
      data-entering={item().entering() ? "" : undefined}
      class={cx(
        `${props.prefix}-notice-wrap`,
        `${props.prefix}-wrapper`,
        item().closing() && `${props.prefix}-notice-wrap-closing`,
        itemCfgCls().wrapper,
        item().classes()?.wrapper
      )}
      style={mergeStyle(
        {
          "--s-msg-index": props.noticeIndex() ?? 0,
          "--s-msg-y": `${props.noticeY()}px`,
        } as JSX.CSSProperties,
        itemCfgSty().wrapper,
        item().styles()?.wrapper
      )}
    >
      <div
        class={cx(
          props.prefix,
          `${props.prefix}-${item().type()}`,
          item().closing() && `${props.prefix}-closing`,
          props.configClass,
          itemCfgCls().root,
          item().class(),
          item().classes()?.root
        )}
        style={mergeStyle(
          props.configStyle,
          itemCfgSty().root,
          item().style(),
          item().styles()?.root
        )}
        onMouseEnter={() => {
          if (item().pauseOnHover()) props.onPause(item());
        }}
        onMouseLeave={() => {
          if (item().pauseOnHover()) props.onResume(item());
        }}
        onFocusIn={() => props.onPause(item())}
        onFocusOut={(e) => {
          if (e.currentTarget.contains(e.relatedTarget as Node | null)) return;
          props.onResume(item());
        }}
        onClick={(e) => item().onClick?.(e)}
      >
        <div
          class={cx(`${props.prefix}-content`, itemCfgCls().content, item().classes()?.content)}
          style={mergeStyle(itemCfgSty().content, item().styles()?.content)}
        >
          <span
            class={cx(`${props.prefix}-icon`, itemCfgCls().icon, item().classes()?.icon)}
            style={mergeStyle(itemCfgSty().icon, item().styles()?.icon)}
          >
            <MessageIcon type={item().type()} custom={item().icon()} prefix={props.prefix} />
          </span>
          <span
            class={cx(
              `${props.prefix}-text`,
              `${props.prefix}-title`,
              itemCfgCls().text,
              itemCfgCls().title,
              item().classes()?.text,
              item().classes()?.title
            )}
            style={mergeStyle(
              itemCfgSty().text,
              itemCfgSty().title,
              item().styles()?.text,
              item().styles()?.title
            )}
          >
            {item().content()}
          </span>
          <Show when={item().closable()}>
            <button
              type="button"
              class={`${props.prefix}-close`}
              aria-label={props.closeLabel}
              onClick={(e) => {
                e.stopPropagation();
                props.onRemove(item().id);
              }}
            >
              {item().args().closeIcon ?? <Close size={13} />}
            </button>
          </Show>
        </div>
      </div>
    </div>
  );
}
