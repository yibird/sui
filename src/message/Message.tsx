import { createEffect, createMemo, createSignal, For, onSettled, untrack } from "solid-js";
import { Portal, render, type JSX } from "@solidjs/web";
import {
  announceToScreenReader,
  cx,
  isBrowser,
  isFunc,
  isObject,
  isString,
  mergeStyle,
  prefersReducedMotion,
  supportsPopover,
  toPx,
} from "_utils/index";
import { useConfig } from "_hooks/useConfig";
import { useLocale } from "_hooks/useLocale";
import {
  getPortalScopeAttrs,
  mergePortalScopeStyle,
  type ConfigContextValue,
  type DirectionType,
} from "../config-provider/context";
import { ConfigProvider, getReactiveGlobalConfig } from "../config-provider/ConfigProvider";
import { MessageItem, resolveMessageMap, type InternalMessageNotice } from "./MessageItem";
import type {
  MessageArgsProps,
  MessageConfigOptions,
  MessageInstance,
  MessageSlots,
  MessageType,
  MessageTypeHandle,
} from "./types";
import "./style/index.less";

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

function cancelEnterRafs(notice: InternalMessageNotice) {
  if (notice.enterRaf1 !== undefined) {
    window.cancelAnimationFrame(notice.enterRaf1);
    notice.enterRaf1 = undefined;
  }
  if (notice.enterRaf2 !== undefined) {
    window.cancelAnimationFrame(notice.enterRaf2);
    notice.enterRaf2 = undefined;
  }
}

function createMessageController(
  getOpts: () => {
    prefixCls: string;
    top: number | string;
    duration: number;
    maxCount?: number;
    pauseOnHover: boolean;
    rtl?: boolean;
    regionLabel: string;
    closeLabel: string;
    configClass?: string;
    configStyle?: MessageArgsProps["style"];
    configClasses?: MessageArgsProps["classes"];
    configStyles?: MessageArgsProps["styles"];
    getContainer?: () => HTMLElement;
    usePortal?: boolean;
    config?: ConfigContextValue;
  },
  onEmpty?: () => void
) {
  const [notices, setNotices] = createSignal<InternalMessageNotice[]>([]);
  const [isDecreasing, setIsDecreasing] = createSignal(false);
  const noticeMap = new Map<string, InternalMessageNotice>();
  const timers = new Map<string, number>();
  const closeTimers = new Map<string, number>();
  const resolvers = new Map<string, Array<() => void>>();
  let liveRegionEl: HTMLDivElement | undefined;
  let hostEl: HTMLDivElement | undefined;
  let lastActiveCount = 0;
  let disposed = false;

  const layout = createMemo(() => {
    const list = notices();
    const active: InternalMessageNotice[] = [];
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

  const clearCloseTimer = (id: string) => {
    const t = closeTimers.get(id);
    if (t !== undefined) {
      window.clearTimeout(t);
      closeTimers.delete(id);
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

  onSettled(() => () => {
    disposed = true;
    for (const t of timers.values()) window.clearTimeout(t);
    for (const t of closeTimers.values()) window.clearTimeout(t);
    for (const n of noticeMap.values()) cancelEnterRafs(n);
    timers.clear();
    closeTimers.clear();
    for (const id of Array.from(resolvers.keys())) resolveNotice(id);
    noticeMap.clear();
    liveRegionEl = undefined;
    hostEl = undefined;
  });

  const removeNotice = (id: string) => {
    clearTimer(id);
    const target = noticeMap.get(id);
    if (!target || target.closing()) return;

    cancelEnterRafs(target);
    target.frozenY = layout().yMap.get(id) ?? 0;
    target.setEntering(false);
    target.setClosing(true);
    clearCloseTimer(id);
    const motionOff = prefersReducedMotion() || Boolean(hostEl?.closest('[data-motion="off"]'));
    const t = window.setTimeout(
      () => {
        closeTimers.delete(id);
        if (disposed) return;
        if (noticeMap.get(id) === target && target.closing()) {
          noticeMap.delete(id);
          setNotices((prev) => prev.filter((n) => n !== target));
          target.onClose?.();
          resolveNotice(id);
          if (noticeMap.size === 0 && closeTimers.size === 0) {
            onEmpty?.();
          }
        }
      },
      motionOff ? 0 : 200
    );
    closeTimers.set(id, t);
  };

  const scheduleTimer = (notice: InternalMessageNotice, ms?: number) => {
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

  const pauseTimer = (notice: InternalMessageNotice) => {
    if (timers.has(notice.id)) {
      const elapsed = Date.now() - notice.startedAt;
      notice.remaining = Math.max(200, notice.remaining - elapsed);
      clearTimer(notice.id);
    }
  };

  const resumeTimer = (notice: InternalMessageNotice) => {
    if (notice.duration() > 0 && !notice.closing()) {
      scheduleTimer(notice, notice.remaining);
    }
  };

  const promotePopover = () => {
    if (
      disposed ||
      noticeMap.size === 0 ||
      !isBrowser ||
      !hostEl ||
      !hostEl.isConnected ||
      !supportsPopover()
    ) {
      return;
    }
    try {
      hostEl.setAttribute("popover", "manual");
      if (isFunc(hostEl.showPopover) && !hostEl.matches(":popover-open")) {
        hostEl.showPopover();
      }
    } catch {
      // Fallback: positioned via CSS fixed
    }
  };

  const open = (args: MessageArgsProps): MessageTypeHandle => {
    const opts = untrack(getOpts);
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
      clearCloseTimer(id);
      cancelEnterRafs(existing);
      existing.frozenY = null;
      existing.setClosing(false);
      existing.setEntering(false);
      existing.setData(args, type, duration, pauseOnHover);
      existing.onClose = args.onClose;
      existing.onClick = args.onClick;
      scheduleTimer(existing, duration * 1000);
      if (hostEl && hostEl.isConnected) promotePopover();
      else queueMicrotask(promotePopover);
    } else {
      const [content, setContent] = createSignal<JSX.Element>(args.content);
      const [noticeType, setNoticeType] = createSignal<MessageType>(type);
      const [noticeDur, setNoticeDur] = createSignal<number>(duration);
      const [icon, setIcon] = createSignal<JSX.Element | undefined>(args.icon);
      const [closable, setClosable] = createSignal<boolean | undefined>(args.closable);
      const [noticePauseOnHover, setNoticePauseOnHover] = createSignal<boolean>(pauseOnHover);
      const [cls, setCls] = createSignal<string | undefined>(args.class);
      const [sty, setSty] = createSignal<MessageArgsProps["style"]>(args.style);
      const [noticeArgs, setNoticeArgs] = createSignal<MessageArgsProps>(args);
      const [classes, setClasses] = createSignal<Partial<Record<MessageSlots, string>> | undefined>(
        resolveMessageMap(args.classes, args) as Partial<Record<MessageSlots, string>> | undefined
      );
      const [styles, setStyles] = createSignal<
        Partial<Record<MessageSlots, JSX.CSSProperties>> | undefined
      >(
        resolveMessageMap(args.styles, args) as
          | Partial<Record<MessageSlots, JSX.CSSProperties>>
          | undefined
      );
      const motionOff =
        prefersReducedMotion() ||
        Boolean(hostEl?.closest('[data-motion="off"]')) ||
        opts.config?.portalAttrs?.["data-motion"] === "off" ||
        (isBrowser && Boolean(document.documentElement.closest('[data-motion="off"]')));
      const [entering, setEntering] = createSignal(isBrowser && !motionOff);
      const [closing, setClosing] = createSignal(false);
      const [height, setHeight] = createSignal(DEFAULT_ITEM_HEIGHT);

      const nextNotice: InternalMessageNotice = {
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
        args: noticeArgs,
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
          setNoticeArgs(a);
          setClasses(
            resolveMessageMap(a.classes, a) as Partial<Record<MessageSlots, string>> | undefined
          );
          setStyles(
            resolveMessageMap(a.styles, a) as
              | Partial<Record<MessageSlots, JSX.CSSProperties>>
              | undefined
          );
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
            clearCloseTimer(dropped.id);
            cancelEnterRafs(dropped);
            dropped.onClose?.();
            resolveNotice(dropped.id);
            activeCount--;
          }
        }
        return next;
      });

      if (isBrowser && !motionOff) {
        nextNotice.enterRaf1 = window.requestAnimationFrame(() => {
          nextNotice.enterRaf1 = undefined;
          nextNotice.enterRaf2 = window.requestAnimationFrame(() => {
            nextNotice.enterRaf2 = undefined;
            if (!disposed && !nextNotice.closing()) nextNotice.setEntering(false);
          });
        });
      } else {
        setEntering(false);
      }

      scheduleTimer(nextNotice, duration * 1000);
      if (hostEl && hostEl.isConnected) promotePopover();
      else queueMicrotask(promotePopover);
    }

    if (isString(args.content)) {
      announceToScreenReader(args.content, type === "error" ? "high" : "normal", liveRegionEl);
    }

    const closeFn = (() => removeNotice(id)) as MessageTypeHandle;
    closeFn.then = promise.then.bind(promise);
    return closeFn;
  };

  const makeTyped = (type: MessageType) => {
    return (
      contentOrArgs: JSX.Element | MessageArgsProps,
      duration?: number | (() => void),
      onClose?: () => void
    ): MessageTypeHandle => {
      if (isObject(contentOrArgs) && "content" in contentOrArgs) {
        return open({ ...contentOrArgs, type });
      }
      const resolvedDuration = isFunc(duration) ? undefined : duration;
      const resolvedOnClose = isFunc(duration) ? duration : onClose;
      return open({
        content: contentOrArgs,
        type,
        duration: resolvedDuration,
        onClose: resolvedOnClose,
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

  createEffect(
    () => notices().length,
    (count) => {
      if (!isBrowser || !hostEl || !hostEl.isConnected || !supportsPopover()) return;
      try {
        if (count > 0) {
          hostEl.setAttribute("popover", "manual");
          if (isFunc(hostEl.showPopover) && !hostEl.matches(":popover-open")) {
            hostEl.showPopover();
          }
        } else if (isFunc(hostEl.hidePopover) && hostEl.matches(":popover-open")) {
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

  const opts = () => getOpts();
  const Holder = () => {
    const firstArgs = () => notices()[notices().length - 1]?.args();
    const cfgCls = () =>
      (firstArgs() ? resolveMessageMap(opts().configClasses, firstArgs()!) : {}) as Partial<
        Record<MessageSlots, string>
      >;
    const cfgSty = () =>
      (firstArgs() ? resolveMessageMap(opts().configStyles, firstArgs()!) : {}) as Partial<
        Record<MessageSlots, JSX.CSSProperties>
      >;
    const content = (
      <>
        <p class={srCls()}>{opts().regionLabel}</p>
        <div ref={liveRegionEl} class={srCls()} aria-live="polite" aria-atomic="true" />
        <div
          ref={(el) => {
            hostEl = el;
            if (notices().length > 0) {
              queueMicrotask(promotePopover);
            }
          }}
          {...(opts().config ? getPortalScopeAttrs(opts().config!) : {})}
          data-empty={notices().length === 0 ? "true" : undefined}
          popover={supportsPopover() ? "manual" : undefined}
          role="region"
          aria-label={opts().regionLabel}
          class={cx(
            `${opts().prefixCls}-container`,
            `${opts().prefixCls}-list`,
            opts().rtl && `${opts().prefixCls}-rtl`,
            cfgCls().list
          )}
          style={
            opts().config
              ? mergePortalScopeStyle(
                  opts().config!,
                  mergeStyle(
                    {
                      "--s-message-top": toPx(opts().top) ?? "8px",
                    } as JSX.CSSProperties,
                    cfgSty().list
                  )
                )
              : mergeStyle(
                  {
                    "--s-message-top": toPx(opts().top) ?? "8px",
                  } as JSX.CSSProperties,
                  cfgSty().list
                )
          }
        >
          <div
            class={cx(
              `${opts().prefixCls}-list-content`,
              isDecreasing() && `${opts().prefixCls}-list-content-decrease`,
              cfgCls().listContent
            )}
            style={mergeStyle(
              {
                height: `${layout().totalHeight}px`,
              },
              cfgSty().listContent
            )}
          >
            <For each={notices()} keyed={(item) => item.id}>
              {(itemAccessor) => {
                const item = untrack(itemAccessor);
                return (
                  <MessageItem
                    item={item}
                    prefix={opts().prefixCls}
                    closeLabel={opts().closeLabel}
                    noticeIndex={() => layout().indexMap.get(item.id)}
                    noticeY={() =>
                      item.closing() ? (item.frozenY ?? 0) : (layout().yMap.get(item.id) ?? 0)
                    }
                    configClass={opts().configClass}
                    configStyle={opts().configStyle}
                    configClasses={opts().configClasses}
                    configStyles={opts().configStyles}
                    onPause={pauseTimer}
                    onResume={resumeTimer}
                    onRemove={removeNotice}
                  />
                );
              }}
            </For>
          </div>
        </div>
      </>
    );
    if (isBrowser && untrack(() => opts().usePortal)) {
      return <Portal mount={opts().getContainer?.() ?? document.body}>{content}</Portal>;
    }
    return content;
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
  options?: MessageConfigOptions | (() => MessageConfigOptions | undefined)
): readonly [MessageInstance, JSX.Element] {
  const outerConfig = useConfig();
  const outerLocale = useLocale("Message");

  const buildOpts = (cfg: ReturnType<typeof outerConfig>, loc: ReturnType<typeof outerLocale>) => {
    const resolvedOpts = typeof options === "function" ? options() : options;
    const cfgPart = cfg.components.message;
    return {
      prefixCls: cfg.getPrefixCls("message", resolvedOpts?.prefixCls),
      top: resolvedOpts?.top ?? staticConfig.top ?? DEFAULT_CONFIG.top,
      duration: resolvedOpts?.duration ?? staticConfig.duration ?? DEFAULT_CONFIG.duration,
      maxCount: resolvedOpts?.maxCount ?? staticConfig.maxCount ?? DEFAULT_CONFIG.maxCount,
      pauseOnHover:
        resolvedOpts?.pauseOnHover ?? staticConfig.pauseOnHover ?? DEFAULT_CONFIG.pauseOnHover,
      rtl: resolvedOpts?.rtl ?? staticConfig.rtl ?? cfg.direction === "rtl",
      regionLabel: loc.regionLabel,
      closeLabel: loc.close,
      configClass: cfgPart?.class,
      configStyle: cfgPart?.style,
      configClasses: resolvedOpts?.classes ?? staticConfig.classes ?? cfgPart?.classes,
      configStyles: resolvedOpts?.styles ?? staticConfig.styles ?? cfgPart?.styles,
      getContainer: resolvedOpts?.getContainer ?? staticConfig.getContainer,
      usePortal: true,
      config: cfg,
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

const staticConfig: MessageConfigOptions = { ...DEFAULT_CONFIG };
const [staticConfigTick, setStaticConfigTick] = createSignal(0);
let staticApi: MessageInstance | null = null;
let staticMountEl: HTMLDivElement | null = null;
let disposeStatic: (() => void) | null = null;

function teardownStaticApi() {
  disposeStatic?.();
  disposeStatic = null;
  staticMountEl?.remove();
  staticMountEl = null;
  staticApi = null;
}

function resolveStaticDirection(): DirectionType | undefined {
  staticConfigTick();
  const globalDir = getReactiveGlobalConfig().direction;
  if (staticConfig.rtl === undefined) return globalDir;
  if (staticConfig.rtl) return "rtl";
  return globalDir === "rtl" ? "ltr" : undefined;
}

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
  const container = staticConfig.getContainer?.() ?? document.body;
  staticMountEl = document.createElement("div");
  staticMountEl.setAttribute("data-s-message-root", "");
  container.appendChild(staticMountEl);
  let createdApi!: MessageInstance;
  disposeStatic = render(() => {
    let readContextConfig: (() => ConfigContextValue) | undefined;

    const [api, InnerHolder] = createMessageController(() => {
      staticConfigTick();
      const globalCfg = getReactiveGlobalConfig();
      const ctxCfg = readContextConfig?.();
      const defaultPrefix = globalCfg.prefixCls ? `${globalCfg.prefixCls}-message` : "s-message";
      const globalDir = globalCfg.direction;
      return {
        prefixCls: staticConfig.prefixCls ?? defaultPrefix,
        top: staticConfig.top ?? DEFAULT_CONFIG.top,
        duration: staticConfig.duration ?? DEFAULT_CONFIG.duration,
        maxCount: staticConfig.maxCount ?? DEFAULT_CONFIG.maxCount,
        pauseOnHover: staticConfig.pauseOnHover ?? DEFAULT_CONFIG.pauseOnHover,
        rtl: staticConfig.rtl ?? globalDir === "rtl",
        regionLabel: globalCfg.locale?.Message?.regionLabel ?? "Notifications",
        closeLabel: globalCfg.locale?.Message?.close ?? "Dismiss notification",
        configClasses: staticConfig.classes,
        configStyles: staticConfig.styles,
        config: ctxCfg,
      };
    }, teardownStaticApi);
    createdApi = api;

    const StaticHolder = (): JSX.Element => {
      readContextConfig = useConfig();
      return <InnerHolder />;
    };

    const content = (
      <ConfigProvider
        prefixCls={getReactiveGlobalConfig().prefixCls}
        iconPrefixCls={getReactiveGlobalConfig().iconPrefixCls}
        theme={getReactiveGlobalConfig().theme}
        locale={getReactiveGlobalConfig().locale}
        direction={resolveStaticDirection()}
      >
        <StaticHolder />
      </ConfigProvider>
    );
    const holderRender = untrack(() => getReactiveGlobalConfig().holderRender);
    return holderRender ? holderRender(content) : content;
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
  destroy: (key) => {
    if (!staticApi) return;
    staticApi.destroy(key);
  },
  config: (options) => {
    Object.assign(staticConfig, options);
    setStaticConfigTick((n) => n + 1);
  },
  useMessage,
};

export default message;
