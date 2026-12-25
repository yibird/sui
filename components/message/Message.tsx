import { createEffect, createSignal, For, Show } from "solid-js";
import { render, type JSX } from "@solidjs/web";
import {
  AlertTriangleIcon,
  announceToScreenReader,
  CheckCircleIcon,
  CloseIcon,
  cx,
  InfoCircleIcon,
  isBrowser,
  LoaderIcon,
  mergeStyle,
  supportsPopover,
  XCircleIcon,
  type SemanticProps,
} from "_utils/index";
import { useComponentConfig, useConfig } from "_hooks/useConfig";
import { useLocale } from "_hooks/useLocale";
import "./style/index.less";

export type MessageSlots = "root" | "content" | "icon" | "text";
export type MessageType = "info" | "success" | "warning" | "error" | "loading";

export interface MessageArgsProps extends SemanticProps<MessageSlots> {
  key?: string | number;
  content: JSX.Element;
  duration?: number;
  type?: MessageType;
  icon?: JSX.Element;
  closable?: boolean;
  onClose?: () => void;
  onClick?: (e: MouseEvent) => void;
}

export interface MessageConfigOptions {
  top?: number;
  duration?: number;
  maxCount?: number;
  prefixCls?: string;
}

export interface MessageTypeHandle {
  (): void;
  then: Promise<void>["then"];
}

export interface MessageInstance {
  open: (args: MessageArgsProps) => MessageTypeHandle;
  info: (
    content: JSX.Element | MessageArgsProps,
    duration?: number,
    onClose?: () => void
  ) => MessageTypeHandle;
  success: (
    content: JSX.Element | MessageArgsProps,
    duration?: number,
    onClose?: () => void
  ) => MessageTypeHandle;
  warning: (
    content: JSX.Element | MessageArgsProps,
    duration?: number,
    onClose?: () => void
  ) => MessageTypeHandle;
  error: (
    content: JSX.Element | MessageArgsProps,
    duration?: number,
    onClose?: () => void
  ) => MessageTypeHandle;
  loading: (
    content: JSX.Element | MessageArgsProps,
    duration?: number,
    onClose?: () => void
  ) => MessageTypeHandle;
  destroy: (key?: string | number) => void;
}

interface InternalNotice extends MessageArgsProps {
  id: string;
  type: MessageType;
  duration: number;
  closing?: boolean;
}

const DEFAULT_CONFIG: Required<Pick<MessageConfigOptions, "top" | "duration" | "maxCount">> = {
  top: 8,
  duration: 3,
  maxCount: 6,
};

let noticeSeed = 0;

function MessageIcon(props: { type: MessageType; custom?: JSX.Element; prefix: string }) {
  return (
    <Show
      when={props.custom === undefined}
      fallback={props.custom}
    >
      {props.type === "success" && <CheckCircleIcon size={16} />}
      {props.type === "error" && <XCircleIcon size={16} />}
      {props.type === "warning" && <AlertTriangleIcon size={16} />}
      {props.type === "info" && <InfoCircleIcon size={16} />}
      {props.type === "loading" && <LoaderIcon size={16} class={`${props.prefix}-spin`} />}
    </Show>
  );
}

function createMessageController(getOpts: () => {
  prefixCls: string;
  top: number;
  duration: number;
  maxCount: number;
  regionLabel: string;
  closeLabel: string;
  configClasses?: MessageArgsProps["classes"];
  configStyles?: MessageArgsProps["styles"];
}) {
  const [notices, setNotices] = createSignal<InternalNotice[]>([]);
  const timers = new Map<string, number>();
  const resolvers = new Map<string, () => void>();
  let liveRegionEl: HTMLDivElement | undefined;
  let hostEl: HTMLDivElement | undefined;

  const clearTimer = (id: string) => {
    const t = timers.get(id);
    if (t !== undefined) {
      window.clearTimeout(t);
      timers.delete(id);
    }
  };

  const removeNotice = (id: string) => {
    clearTimer(id);
    const target = notices().find((n) => n.id === id);
    if (!target) return;

    setNotices((prev) => prev.map((n) => (n.id === id ? { ...n, closing: true } : n)));
    window.setTimeout(() => {
      setNotices((prev) => prev.filter((n) => n.id !== id));
      target.onClose?.();
      const resolve = resolvers.get(id);
      if (resolve) {
        resolve();
        resolvers.delete(id);
      }
    }, 180);
  };

  const scheduleTimer = (id: string, durationSec: number) => {
    clearTimer(id);
    if (durationSec > 0) {
      timers.set(
        id,
        window.setTimeout(() => removeNotice(id), durationSec * 1000)
      );
    }
  };

  const open = (args: MessageArgsProps): MessageTypeHandle => {
    const opts = getOpts();
    const id = args.key !== undefined ? String(args.key) : `sui-msg-${++noticeSeed}`;
    const type: MessageType = args.type ?? "info";
    const duration =
      args.duration !== undefined
        ? args.duration
        : type === "loading"
          ? 0
          : opts.duration;

    const promise = new Promise<void>((resolve) => {
      resolvers.set(id, resolve);
    });

    setNotices((prev) => {
      const idx = prev.findIndex((n) => n.id === id);
      const nextNotice: InternalNotice = { ...args, id, type, duration, closing: false };
      if (idx !== -1) {
        const copy = [...prev];
        copy[idx] = nextNotice;
        return copy;
      }
      const next = [...prev, nextNotice];
      if (next.length > opts.maxCount) {
        const dropped = next.shift();
        if (dropped) clearTimer(dropped.id);
      }
      return next;
    });

    scheduleTimer(id, duration);

    if (typeof args.content === "string") {
      announceToScreenReader(args.content, type === "error" ? "high" : "normal", liveRegionEl);
    }

    const closeFn = (() => removeNotice(id)) as MessageTypeHandle;
    closeFn.then = promise.then.bind(promise);
    return closeFn;
  };

  const makeTyped = (type: MessageType) => {
    return (
      contentOrArgs: JSX.Element | MessageArgsProps,
      duration?: number,
      onClose?: () => void
    ): MessageTypeHandle => {
      if (
        typeof contentOrArgs === "object" &&
        contentOrArgs !== null &&
        "content" in contentOrArgs
      ) {
        return open({ ...contentOrArgs, type });
      }
      return open({
        content: contentOrArgs,
        type,
        duration,
        onClose,
      });
    };
  };

  const destroy = (key?: string | number) => {
    if (key !== undefined) {
      removeNotice(String(key));
    } else {
      for (const n of notices()) {
        removeNotice(n.id);
      }
    }
  };

  // Sync top-layer popover="manual" state when notices exist
  createEffect(
    () => notices().length,
    (count) => {
      if (!isBrowser || !hostEl || !supportsPopover()) return;
      try {
        if (count > 0) {
          hostEl.setAttribute("popover", "manual");
          if (typeof hostEl.showPopover === "function" && !hostEl.matches(":popover-open")) {
            hostEl.showPopover();
          }
        } else if (typeof hostEl.hidePopover === "function" && hostEl.matches(":popover-open")) {
          hostEl.hidePopover();
        }
      } catch {
        // Fallback: positioned via CSS fixed
      }
    }
  );

  const Holder = () => {
    const opts = () => getOpts();
    return (
      <>
        <p class="sui-sr-only">{opts().regionLabel}</p>
        <div ref={liveRegionEl} class="sui-sr-only" aria-live="polite" aria-atomic="true" />
        <div
          ref={hostEl}
          role="region"
          aria-label={opts().regionLabel}
          class={`${opts().prefixCls}-container`}
          style={{ top: `${opts().top}px` }}
        >
          <For each={notices()}>
            {(item) => {
              const prefix = () => opts().prefixCls;
              return (
                <div
                  class={cx(
                    prefix(),
                    `${prefix()}-${item.type}`,
                    item.closing && `${prefix()}-closing`,
                    opts().configClasses?.root,
                    item.class,
                    item.classes?.root
                  )}
                  style={mergeStyle(opts().configStyles?.root, item.style, item.styles?.root)}
                  onMouseEnter={() => clearTimer(item.id)}
                  onMouseLeave={() => scheduleTimer(item.id, item.duration)}
                  onFocusIn={() => clearTimer(item.id)}
                  onFocusOut={() => scheduleTimer(item.id, item.duration)}
                  onClick={(e) => item.onClick?.(e)}
                >
                  <div
                    class={cx(
                      `${prefix()}-content`,
                      opts().configClasses?.content,
                      item.classes?.content
                    )}
                    style={mergeStyle(opts().configStyles?.content, item.styles?.content)}
                  >
                    <span
                      class={cx(
                        `${prefix()}-icon`,
                        opts().configClasses?.icon,
                        item.classes?.icon
                      )}
                      style={mergeStyle(opts().configStyles?.icon, item.styles?.icon)}
                    >
                      <MessageIcon type={item.type} custom={item.icon} prefix={prefix()} />
                    </span>
                    <span
                      class={cx(
                        `${prefix()}-text`,
                        opts().configClasses?.text,
                        item.classes?.text
                      )}
                      style={mergeStyle(opts().configStyles?.text, item.styles?.text)}
                    >
                      {item.content}
                    </span>
                    <Show when={item.closable}>
                      <button
                        type="button"
                        class={`${prefix()}-close`}
                        aria-label={opts().closeLabel}
                        onClick={(e) => {
                          e.stopPropagation();
                          removeNotice(item.id);
                        }}
                      >
                        <CloseIcon size={13} />
                      </button>
                    </Show>
                  </div>
                </div>
              );
            }}
          </For>
        </div>
      </>
    );
  };

  const api: MessageInstance = {
    open,
    info: makeTyped("info"),
    success: makeTyped("success"),
    warning: makeTyped("warning"),
    error: makeTyped("error"),
    loading: makeTyped("loading"),
    destroy,
  };

  return [api, Holder] as const;
}

export function useMessage(): readonly [MessageInstance, JSX.Element] {
  const config = useConfig();
  const cfgPart = useComponentConfig("message");
  const locale = useLocale("Message");

  const [api, Holder] = createMessageController(() => ({
    prefixCls: config().getPrefixCls("message"),
    top: staticConfig.top ?? DEFAULT_CONFIG.top,
    duration: staticConfig.duration ?? DEFAULT_CONFIG.duration,
    maxCount: staticConfig.maxCount ?? DEFAULT_CONFIG.maxCount,
    regionLabel: locale().regionLabel,
    closeLabel: locale().close,
    configClasses: cfgPart()?.classes,
    configStyles: cfgPart()?.styles,
  }));

  return [api, <Holder />] as const;
}

// Singleton static imperative API
const staticConfig: MessageConfigOptions = { ...DEFAULT_CONFIG };
let staticApi: MessageInstance | null = null;
let staticMountEl: HTMLDivElement | null = null;

function ensureStaticApi(): MessageInstance {
  if (staticApi) return staticApi;
  if (!isBrowser) {
    const resolved = Promise.resolve();
    const noop: MessageTypeHandle = Object.assign(() => {}, {
      then: resolved.then.bind(resolved),
    });
    return {
      open: () => noop,
      info: () => noop,
      success: () => noop,
      warning: () => noop,
      error: () => noop,
      loading: () => noop,
      destroy: () => {},
    };
  }
  staticMountEl = document.createElement("div");
  staticMountEl.setAttribute("data-sui-message-root", "");
  document.body.appendChild(staticMountEl);
  let createdApi!: MessageInstance;
  render(() => {
    const [api, Holder] = createMessageController(() => ({
      prefixCls: staticConfig.prefixCls ?? "sui-message",
      top: staticConfig.top ?? DEFAULT_CONFIG.top,
      duration: staticConfig.duration ?? DEFAULT_CONFIG.duration,
      maxCount: staticConfig.maxCount ?? DEFAULT_CONFIG.maxCount,
      regionLabel: "Notifications",
      closeLabel: "Dismiss notification",
    }));
    createdApi = api;
    return <Holder />;
  }, staticMountEl);
  staticApi = createdApi;
  return createdApi;
}

export const message: MessageInstance & {
  config: (options: MessageConfigOptions) => void;
  useMessage: typeof useMessage;
} = {
  open: (args) => ensureStaticApi().open(args),
  info: (c, d, cb) => ensureStaticApi().info(c, d, cb),
  success: (c, d, cb) => ensureStaticApi().success(c, d, cb),
  warning: (c, d, cb) => ensureStaticApi().warning(c, d, cb),
  error: (c, d, cb) => ensureStaticApi().error(c, d, cb),
  loading: (c, d, cb) => ensureStaticApi().loading(c, d, cb),
  destroy: (key) => ensureStaticApi().destroy(key),
  config: (options) => {
    Object.assign(staticConfig, options);
  },
  useMessage,
};

export default message;
