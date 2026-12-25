import { createEffect, createMemo, createSignal, For, onSettled, Show } from "solid-js";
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
import { useConfig } from "_hooks/useConfig";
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
  pauseOnHover?: boolean;
  onClose?: () => void;
  onClick?: (e: MouseEvent) => void;
}

export interface MessageConfigOptions {
  top?: number;
  duration?: number;
  maxCount?: number;
  prefixCls?: string;
  pauseOnHover?: boolean;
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

interface InternalNotice {
  id: string;
  content: () => JSX.Element;
  type: () => MessageType;
  duration: () => number;
  icon: () => JSX.Element | undefined;
  closable: () => boolean | undefined;
  pauseOnHover: () => boolean;
  class: () => string | undefined;
  style: () => MessageArgsProps["style"];
  classes: () => MessageArgsProps["classes"];
  styles: () => MessageArgsProps["styles"];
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
}

const DEFAULT_GAP = 16;
const DEFAULT_ITEM_HEIGHT = 40;

const DEFAULT_CONFIG: Required<Pick<MessageConfigOptions, "top" | "duration" | "pauseOnHover">> & {
  maxCount?: number;
} = {
  top: 8,
  duration: 3,
  maxCount: undefined,
  pauseOnHover: true,
};

let noticeSeed = 0;

function MessageIcon(props: { type: MessageType; custom?: JSX.Element; prefix: string }) {
  return (
    <Show when={props.custom === undefined} fallback={props.custom}>
      {props.type === "success" && <CheckCircleIcon size={16} />}
      {props.type === "error" && <XCircleIcon size={16} />}
      {props.type === "warning" && <AlertTriangleIcon size={16} />}
      {props.type === "info" && <InfoCircleIcon size={16} />}
      {props.type === "loading" && <LoaderIcon size={16} class={`${props.prefix}-spin`} />}
    </Show>
  );
}

function createMessageController(
  getOpts: () => {
    prefixCls: string;
    top: number;
    duration: number;
    maxCount?: number;
    pauseOnHover: boolean;
    regionLabel: string;
    closeLabel: string;
    configClasses?: MessageArgsProps["classes"];
    configStyles?: MessageArgsProps["styles"];
  }
) {
  const [notices, setNotices] = createSignal<InternalNotice[]>([]);
  const [isDecreasing, setIsDecreasing] = createSignal(false);
  const noticeMap = new Map<string, InternalNotice>();
  const timers = new Map<string, number>();
  const resolvers = new Map<string, Array<() => void>>();
  let liveRegionEl: HTMLDivElement | undefined;
  let hostEl: HTMLDivElement | undefined;
  let lastActiveCount = 0;

  // Track exact vertical positions matching Antdv Next: newest at index 0 (y = 0), 16px gap
  const layout = createMemo(() => {
    const list = notices();
    const active: InternalNotice[] = [];
    for (let i = list.length - 1; i >= 0; i--) {
      if (!list[i].closing()) active.push(list[i]);
    }
    const yMap = new Map<string, number>();
    const indexMap = new Map<string, number>();
    let cursor = 0;
    for (let idx = 0; idx < active.length; idx++) {
      const item = active[idx];
      indexMap.set(item.id, idx);
      yMap.set(item.id, cursor);
      const h = item.height() || DEFAULT_ITEM_HEIGHT;
      cursor += h + DEFAULT_GAP;
    }
    const totalHeight = active.length > 0 ? cursor - DEFAULT_GAP : 0;
    return { yMap, indexMap, totalHeight, activeCount: active.length };
  });

  createEffect(
    () => layout().activeCount,
    (count) => {
      if (count < lastActiveCount) setIsDecreasing(true);
      else if (count > lastActiveCount) setIsDecreasing(false);
      lastActiveCount = count;
    }
  );

  const clearTimer = (id: string) => {
    const t = timers.get(id);
    if (t !== undefined) {
      window.clearTimeout(t);
      timers.delete(id);
    }
  };

  const resolveNotice = (id: string) => {
    const list = resolvers.get(id);
    if (!list) return;
    resolvers.delete(id);
    for (const resolve of list) {
      resolve();
    }
  };

  const removeNotice = (id: string) => {
    clearTimer(id);
    const target = noticeMap.get(id);
    if (!target || target.closing()) return;

    // Freeze closing notice's vertical position so it fades/slides up in place while siblings glide up
    target.frozenY = layout().yMap.get(id) ?? 0;
    target.setEntering(false);
    target.setClosing(true);
    window.setTimeout(() => {
      if (noticeMap.get(id) === target && target.closing()) {
        noticeMap.delete(id);
        setNotices((prev) => prev.filter((n) => n !== target));
        target.onClose?.();
        resolveNotice(id);
      }
    }, 200);
  };

  const scheduleTimer = (notice: InternalNotice, ms?: number) => {
    clearTimer(notice.id);
    const dur = ms ?? notice.duration() * 1000;
    if (dur > 0) {
      notice.remaining = dur;
      notice.startedAt = Date.now();
      timers.set(
        notice.id,
        window.setTimeout(() => removeNotice(notice.id), dur)
      );
    }
  };

  const pauseTimer = (notice: InternalNotice) => {
    if (timers.has(notice.id)) {
      const elapsed = Date.now() - notice.startedAt;
      notice.remaining = Math.max(200, notice.remaining - elapsed);
      clearTimer(notice.id);
    }
  };

  const resumeTimer = (notice: InternalNotice) => {
    if (notice.duration() > 0 && !notice.closing()) {
      scheduleTimer(notice, notice.remaining);
    }
  };

  const promotePopover = () => {
    if (!isBrowser || !hostEl || !supportsPopover()) return;
    try {
      hostEl.setAttribute("popover", "manual");
      if (typeof hostEl.showPopover === "function" && !hostEl.matches(":popover-open")) {
        hostEl.showPopover();
      }
    } catch {
      // Fallback: positioned via CSS fixed
    }
  };

  const open = (args: MessageArgsProps): MessageTypeHandle => {
    const opts = getOpts();
    const id = args.key !== undefined ? String(args.key) : `s-msg-${++noticeSeed}`;
    const type: MessageType = args.type ?? "info";
    const duration =
      args.duration !== undefined ? args.duration : type === "loading" ? 0 : opts.duration;
    const pauseOnHover = args.pauseOnHover ?? opts.pauseOnHover;

    const promise = new Promise<void>((resolve) => {
      const list = resolvers.get(id);
      if (list) {
        list.push(resolve);
      } else {
        resolvers.set(id, [resolve]);
      }
    });

    const existing = noticeMap.get(id);
    if (existing) {
      existing.frozenY = null;
      existing.setClosing(false);
      existing.setEntering(false);
      existing.setData(args, type, duration, pauseOnHover);
      existing.onClose = args.onClose;
      existing.onClick = args.onClick;
      scheduleTimer(existing, duration * 1000);
      promotePopover();
    } else {
      const [content, setContent] = createSignal<JSX.Element>(args.content);
      const [noticeType, setNoticeType] = createSignal<MessageType>(type);
      const [noticeDur, setNoticeDur] = createSignal<number>(duration);
      const [icon, setIcon] = createSignal<JSX.Element | undefined>(args.icon);
      const [closable, setClosable] = createSignal<boolean | undefined>(args.closable);
      const [noticePauseOnHover, setNoticePauseOnHover] = createSignal<boolean>(pauseOnHover);
      const [cls, setCls] = createSignal<string | undefined>(args.class);
      const [sty, setSty] = createSignal<MessageArgsProps["style"]>(args.style);
      const [classes, setClasses] = createSignal<MessageArgsProps["classes"]>(args.classes);
      const [styles, setStyles] = createSignal<MessageArgsProps["styles"]>(args.styles);
      const [entering, setEntering] = createSignal(true);
      const [closing, setClosing] = createSignal(false);
      const [height, setHeight] = createSignal(DEFAULT_ITEM_HEIGHT);

      const nextNotice: InternalNotice = {
        id,
        content,
        type: noticeType,
        duration: noticeDur,
        icon,
        closable,
        pauseOnHover: noticePauseOnHover,
        class: cls,
        style: sty,
        classes,
        styles,
        entering,
        setEntering,
        closing,
        setClosing,
        height,
        setHeight,
        frozenY: null,
        setData: (a, t, d, p) => {
          setContent(() => a.content);
          setNoticeType(t);
          setNoticeDur(d);
          setIcon(() => a.icon);
          setClosable(a.closable);
          setNoticePauseOnHover(p);
          setCls(a.class);
          setSty(a.style);
          setClasses(a.classes);
          setStyles(a.styles);
        },
        onClose: args.onClose,
        onClick: args.onClick,
        remaining: duration * 1000,
        startedAt: Date.now(),
      };

      noticeMap.set(id, nextNotice);
      setNotices((prev) => {
        const next = [...prev, nextNotice];
        const max = opts.maxCount;
        if (max !== undefined && max > 0) {
          let activeCount = 0;
          for (const n of next) {
            if (!n.closing()) activeCount++;
          }
          while (activeCount > max) {
            const oldestIdx = next.findIndex((n) => !n.closing());
            if (oldestIdx < 0) break;
            const [dropped] = next.splice(oldestIdx, 1);
            if (noticeMap.get(dropped.id) === dropped) {
              noticeMap.delete(dropped.id);
            }
            clearTimer(dropped.id);
            resolveNotice(dropped.id);
            activeCount--;
          }
        }
        return next;
      });

      if (isBrowser) {
        window.requestAnimationFrame(() => {
          window.requestAnimationFrame(() => {
            if (!nextNotice.closing()) nextNotice.setEntering(false);
          });
        });
      } else {
        setEntering(false);
      }

      scheduleTimer(nextNotice, duration * 1000);
      promotePopover();
    }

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
      for (const id of Array.from(noticeMap.keys())) {
        removeNotice(id);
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

  const srCls = () => {
    const p = getOpts().prefixCls;
    const idx = p.lastIndexOf("-");
    return idx > 0 ? `${p.slice(0, idx)}-sr-only` : "s-sr-only";
  };

  const Holder = () => {
    const opts = () => getOpts();
    return (
      <>
        <p class={srCls()}>{opts().regionLabel}</p>
        <div ref={liveRegionEl} class={srCls()} aria-live="polite" aria-atomic="true" />
        <div
          ref={hostEl}
          role="region"
          aria-label={opts().regionLabel}
          class={cx(`${opts().prefixCls}-container`, `${opts().prefixCls}-list`)}
          style={
            {
              "--s-message-top": `${opts().top}px`,
            } as JSX.CSSProperties
          }
        >
          <div
            class={cx(
              `${opts().prefixCls}-list-content`,
              isDecreasing() && `${opts().prefixCls}-list-content-decrease`
            )}
            style={{
              height: `${layout().totalHeight}px`,
            }}
          >
            <For each={notices()}>
              {(item) => {
                const prefix = () => opts().prefixCls;
                const noticeIndex = () => layout().indexMap.get(item.id);
                const noticeY = () =>
                  item.closing() ? (item.frozenY ?? 0) : (layout().yMap.get(item.id) ?? 0);

                let wrapEl: HTMLDivElement | undefined;
                const measure = () => {
                  if (!wrapEl) return;
                  const h = wrapEl.offsetHeight;
                  if (h > 0 && h !== item.height()) {
                    item.setHeight(h);
                  }
                };

                onSettled(() => {
                  measure();
                  if (!isBrowser || !wrapEl || typeof ResizeObserver === "undefined") return;
                  const ro = new ResizeObserver(measure);
                  ro.observe(wrapEl);
                  return () => ro.disconnect();
                });

                return (
                  <div
                    ref={wrapEl}
                    role="alert"
                    data-notification-index={noticeIndex()}
                    data-entering={item.entering() ? "" : undefined}
                    class={cx(
                      `${prefix()}-notice-wrap`,
                      item.closing() && `${prefix()}-notice-wrap-closing`
                    )}
                    style={
                      {
                        "--s-msg-index": noticeIndex() ?? 0,
                        "--s-msg-y": `${noticeY()}px`,
                      } as JSX.CSSProperties
                    }
                  >
                    <div
                      class={cx(
                        prefix(),
                        `${prefix()}-${item.type()}`,
                        item.closing() && `${prefix()}-closing`,
                        opts().configClasses?.root,
                        item.class(),
                        item.classes()?.root
                      )}
                      style={mergeStyle(
                        opts().configStyles?.root,
                        item.style(),
                        item.styles()?.root
                      )}
                      onMouseEnter={() => {
                        if (item.pauseOnHover()) pauseTimer(item);
                      }}
                      onMouseLeave={() => {
                        if (item.pauseOnHover()) resumeTimer(item);
                      }}
                      onFocusIn={() => pauseTimer(item)}
                      onFocusOut={() => resumeTimer(item)}
                      onClick={(e) => item.onClick?.(e)}
                    >
                      <div
                        class={cx(
                          `${prefix()}-content`,
                          opts().configClasses?.content,
                          item.classes()?.content
                        )}
                        style={mergeStyle(opts().configStyles?.content, item.styles()?.content)}
                      >
                        <span
                          class={cx(
                            `${prefix()}-icon`,
                            opts().configClasses?.icon,
                            item.classes()?.icon
                          )}
                          style={mergeStyle(opts().configStyles?.icon, item.styles()?.icon)}
                        >
                          <MessageIcon type={item.type()} custom={item.icon()} prefix={prefix()} />
                        </span>
                        <span
                          class={cx(
                            `${prefix()}-text`,
                            opts().configClasses?.text,
                            item.classes()?.text
                          )}
                          style={mergeStyle(opts().configStyles?.text, item.styles()?.text)}
                        >
                          {item.content()}
                        </span>
                        <Show when={item.closable()}>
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
                  </div>
                );
              }}
            </For>
          </div>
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

export function useMessage(
  options?: MessageConfigOptions
): readonly [MessageInstance, JSX.Element] {
  const outerConfig = useConfig();
  const outerLocale = useLocale("Message");

  const buildOpts = (cfg: ReturnType<typeof outerConfig>, loc: ReturnType<typeof outerLocale>) => {
    const cfgPart = cfg.components.message;
    return {
      prefixCls: cfg.getPrefixCls("message", options?.prefixCls),
      top: options?.top ?? staticConfig.top ?? DEFAULT_CONFIG.top,
      duration: options?.duration ?? staticConfig.duration ?? DEFAULT_CONFIG.duration,
      maxCount: options?.maxCount ?? staticConfig.maxCount ?? DEFAULT_CONFIG.maxCount,
      pauseOnHover:
        options?.pauseOnHover ?? staticConfig.pauseOnHover ?? DEFAULT_CONFIG.pauseOnHover,
      regionLabel: loc.regionLabel,
      closeLabel: loc.close,
      configClasses: cfgPart?.classes,
      configStyles: cfgPart?.styles,
    };
  };

  let readOpts = () => buildOpts(outerConfig(), outerLocale());
  const [api, InnerHolder] = createMessageController(() => readOpts());

  const Holder = (): JSX.Element => {
    const innerConfig = useConfig();
    const innerLocale = useLocale("Message");
    readOpts = () => buildOpts(innerConfig(), innerLocale());
    return <InnerHolder />;
  };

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
  staticMountEl.setAttribute("data-s-message-root", "");
  document.body.appendChild(staticMountEl);
  let createdApi!: MessageInstance;
  render(() => {
    const [api, Holder] = createMessageController(() => ({
      prefixCls: staticConfig.prefixCls ?? "s-message",
      top: staticConfig.top ?? DEFAULT_CONFIG.top,
      duration: staticConfig.duration ?? DEFAULT_CONFIG.duration,
      maxCount: staticConfig.maxCount ?? DEFAULT_CONFIG.maxCount,
      pauseOnHover: staticConfig.pauseOnHover ?? DEFAULT_CONFIG.pauseOnHover,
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
