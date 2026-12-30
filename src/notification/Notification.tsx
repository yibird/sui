import { createEffect, createMemo, createSignal, For, onSettled, Show, untrack } from "solid-js";
import { Portal, render, type JSX } from "@solidjs/web";
import {
  announceToScreenReader,
  cx,
  isBrowser,
  isFunc,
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
import {
  NoticeItem,
  resolveNotifClasses,
  resolveNotifClosableIcon,
  resolveNotifStyles,
  type InternalNotice,
} from "./NoticeItem";
import type {
  NotificationArgsProps,
  NotificationConfigOptions,
  NotificationInstance,
  NotificationPlacement,
  NotificationSlots,
  NotificationType,
} from "./types";
import "./style/index.less";

const PLACEMENTS: NotificationPlacement[] = [
  "top",
  "topLeft",
  "topRight",
  "bottom",
  "bottomLeft",
  "bottomRight",
];

const DEFAULT_CONFIG = {
  placement: "topRight" as NotificationPlacement,
  top: 24,
  bottom: 24,
  duration: 4.5,
  pauseOnHover: true,
  showProgress: false,
  stack: { threshold: 3 } as boolean | { threshold?: number },
};

const DEFAULT_CARD_HEIGHT = 94;
const CARD_GAP = 16;
const STACK_OFFSET = 8;
const STACK_SCALE_STEP = 0.06;

interface NoticeLayout {
  depth: number;
  offsetY: number;
  scale: number;
  zIndex: number;
  stackedHidden: boolean;
}

const EMPTY_PLACEMENT_LAYOUT: {
  list: InternalNotice[];
  isStacked: boolean;
  isExpanded: boolean;
  containerHeight: number;
  layouts: Map<string, NoticeLayout>;
} = {
  list: [],
  isStacked: false,
  isExpanded: false,
  containerHeight: 0,
  layouts: new Map(),
};

let noticeSeed = 0;

function normalizeDuration(
  val: number | false | null | undefined,
  fallback: number | false | null
): number {
  const raw = val !== undefined ? val : fallback;
  if (raw === false || raw === null || raw <= 0) return 0;
  return raw;
}

function getStackThreshold(stack: boolean | { threshold?: number }): number | null {
  if (stack === false) return null;
  if (stack === true) return 3;
  return stack.threshold ?? 3;
}

function createNotificationController(
  getOpts: () => {
    prefixCls: string;
    placement: NotificationPlacement;
    top: number | string;
    bottom: number | string;
    duration: number | false | null;
    showProgress: boolean;
    maxCount?: number;
    stack: boolean | { threshold?: number };
    pauseOnHover: boolean;
    closeIcon?: JSX.Element;
    rtl: boolean;
    regionLabel: string;
    closeLabel: string;
    configClass?: string;
    configStyle?: NotificationArgsProps["style"];
    configClasses?: NotificationArgsProps["classes"];
    configStyles?: NotificationArgsProps["styles"];
    getContainer?: () => HTMLElement;
    usePortal?: boolean;
    config?: ConfigContextValue;
  },
  onEmpty?: () => void
) {
  const [notices, setNotices] = createSignal<InternalNotice[]>([]);
  const [heights, setHeights] = createSignal<Record<string, number>>({});
  const [hoveredPlacement, setHoveredPlacement] = createSignal<
    Partial<Record<NotificationPlacement, boolean>>
  >({});
  const noticeMap = new Map<string, InternalNotice>();
  const lastLayouts = new Map<string, NoticeLayout>();
  const timers = new Map<string, number>();
  const closeTimers = new Map<string, number>();
  const hostRefs: Partial<Record<NotificationPlacement, HTMLDivElement>> = {};
  let liveRegionEl: HTMLDivElement | undefined;
  let disposed = false;

  const groupedByPlacement = createMemo(() => {
    const map = new Map<NotificationPlacement, InternalNotice[]>();
    for (const p of PLACEMENTS) map.set(p, []);
    for (const n of notices()) {
      map.get(n.placement())?.push(n);
    }
    return map;
  });

  const placementLayouts = createMemo(() => {
    const grouped = groupedByPlacement();
    const hMap = heights();
    const hovered = hoveredPlacement();
    const threshold = getStackThreshold(getOpts().stack);
    const out = new Map<
      NotificationPlacement,
      {
        list: InternalNotice[];
        isStacked: boolean;
        isExpanded: boolean;
        containerHeight: number;
        layouts: Map<string, NoticeLayout>;
      }
    >();

    for (const placement of PLACEMENTS) {
      const list = grouped.get(placement);
      if (!list || list.length === 0) {
        out.set(placement, EMPTY_PLACEMENT_LAYOUT);
        continue;
      }
      const nonClosing = list.filter((n) => !n.closing());
      const canStack = threshold !== null && nonClosing.length > threshold;
      const isHovered = Boolean(hovered[placement]);
      const isStacked = canStack && !isHovered;
      const isExpanded = canStack && isHovered;
      const isBottom = placement.startsWith("bottom");
      const frontH =
        nonClosing.length > 0
          ? (hMap[nonClosing[nonClosing.length - 1].id] ?? DEFAULT_CARD_HEIGHT)
          : 0;

      const layouts = new Map<string, NoticeLayout>();
      let cumY = 0;

      // Iterate newest -> oldest so depth 0 is the front/newest card
      for (let i = nonClosing.length - 1; i >= 0; i--) {
        const item = nonClosing[i];
        const depth = nonClosing.length - 1 - i;
        const cardH = hMap[item.id] ?? DEFAULT_CARD_HEIGHT;
        let layout: NoticeLayout;

        if (isStacked) {
          if (depth === 0) {
            layout = { depth: 0, offsetY: 0, scale: 1, zIndex: 100, stackedHidden: false };
          } else if (depth === 1 || depth === 2) {
            const rawOffset = frontH - cardH + depth * STACK_OFFSET;
            layout = {
              depth,
              offsetY: isBottom ? -rawOffset : rawOffset,
              scale: Number((1 - depth * STACK_SCALE_STEP).toFixed(2)),
              zIndex: 100 - depth,
              stackedHidden: false,
            };
          } else {
            const rawOffset = frontH - cardH + 2 * STACK_OFFSET;
            layout = {
              depth,
              offsetY: isBottom ? -rawOffset : rawOffset,
              scale: 0.88,
              zIndex: 0,
              stackedHidden: true,
            };
          }
        } else {
          layout = {
            depth,
            offsetY: isBottom ? -cumY : cumY,
            scale: 1,
            zIndex: 100 - depth,
            stackedHidden: false,
          };
          cumY += cardH + CARD_GAP;
        }

        layouts.set(item.id, layout);
        lastLayouts.set(item.id, layout);
      }

      // Preserve last position for closing notices so exit animation slides cleanly in place
      for (let i = 0; i < list.length; i++) {
        const item = list[i];
        if (item.closing() && !layouts.has(item.id)) {
          layouts.set(
            item.id,
            lastLayouts.get(item.id) ?? {
              depth: list.length - 1 - i,
              offsetY: 0,
              scale: 1,
              zIndex: 99,
              stackedHidden: false,
            }
          );
        }
      }

      const containerHeight = isStacked
        ? frontH + Math.min(2, Math.max(0, nonClosing.length - 1)) * STACK_OFFSET
        : Math.max(0, cumY - (nonClosing.length > 0 ? CARD_GAP : 0));

      out.set(placement, {
        list,
        isStacked,
        isExpanded,
        containerHeight,
        layouts,
      });
    }

    return out;
  });

  const measureHeight = (id: string, height: number) => {
    if (disposed || height <= 0) return;
    setHeights((prev) => (prev[id] === height ? prev : { ...prev, [id]: height }));
  };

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

  onSettled(() => () => {
    disposed = true;
    for (const t of timers.values()) window.clearTimeout(t);
    for (const t of closeTimers.values()) window.clearTimeout(t);
    timers.clear();
    closeTimers.clear();
    noticeMap.clear();
    lastLayouts.clear();
    for (const p of PLACEMENTS) delete hostRefs[p];
    liveRegionEl = undefined;
  });

  const removeNotice = (id: string, userDismissed = false) => {
    clearTimer(id);
    const target = noticeMap.get(id);
    if (!target || target.closing()) return;

    if (userDismissed && isBrowser) {
      const host = hostRefs[target.placement()];
      if (host && document.activeElement && host.contains(document.activeElement)) {
        const closeBtns = Array.from(
          host.querySelectorAll<HTMLButtonElement>(`.${untrack(getOpts).prefixCls}-close`)
        );
        const curIdx = closeBtns.indexOf(document.activeElement as HTMLButtonElement);
        const nextBtn = closeBtns[curIdx + 1] ?? closeBtns[curIdx - 1];
        nextBtn?.focus();
      }
    }

    target.setClosing(true);
    clearCloseTimer(id);
    const finalizeRemove = () => {
      closeTimers.delete(id);
      if (disposed) return;
      if (noticeMap.get(id) === target) {
        noticeMap.delete(id);
        lastLayouts.delete(id);
        setHeights((prev) => {
          if (!(id in prev)) return prev;
          const { [id]: _, ...rest } = prev;
          return rest;
        });
        setNotices((prev) => prev.filter((n) => n !== target));
        target.onClose?.();
        if (noticeMap.size === 0 && closeTimers.size === 0) {
          onEmpty?.();
        }
      }
    };
    const host = hostRefs[target.placement()];
    const motionOff =
      prefersReducedMotion() ||
      (isBrowser &&
        Boolean(
          host?.closest('[data-motion="off"]') ||
          document.documentElement.closest('[data-motion="off"]')
        ));
    if (motionOff) {
      finalizeRemove();
      return;
    }
    const t = window.setTimeout(finalizeRemove, 200);
    closeTimers.set(id, t);
  };

  const scheduleTimer = (notice: InternalNotice, ms?: number) => {
    clearTimer(notice.id);
    const dur = ms ?? notice.duration() * 1000;
    if (dur > 0) {
      notice.remaining = dur;
      notice.startedAt = Date.now();
      notice.setPaused(false);
      timers.set(
        notice.id,
        window.setTimeout(() => removeNotice(notice.id), dur)
      );
    }
  };

  const pauseTimer = (notice: InternalNotice) => {
    if (!notice.pauseOnHover()) return;
    if (timers.has(notice.id)) {
      const elapsed = Date.now() - notice.startedAt;
      notice.remaining = Math.max(0, notice.remaining - elapsed);
      clearTimer(notice.id);
      notice.setPaused(true);
    }
  };

  const resumeTimer = (notice: InternalNotice) => {
    if (!notice.pauseOnHover()) return;
    if (notice.duration() > 0 && !notice.closing()) {
      if (notice.remaining <= 0) {
        removeNotice(notice.id);
      } else {
        scheduleTimer(notice, notice.remaining);
      }
    }
  };

  const syncPopover = (placement: NotificationPlacement, shouldOpen: boolean) => {
    if (!isBrowser || !supportsPopover()) return;
    const hostEl = hostRefs[placement];
    if (!hostEl || !hostEl.isConnected) return;
    try {
      if (shouldOpen) {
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
  };

  const open = (args: NotificationArgsProps, forcedType?: NotificationType) => {
    const opts = untrack(getOpts);
    const id = args.key !== undefined ? String(args.key) : `s-notif-${++noticeSeed}`;
    const type = forcedType ?? args.type;
    const placement = args.placement ?? opts.placement;
    const duration = normalizeDuration(args.duration, opts.duration);
    const pauseOnHover = args.pauseOnHover ?? opts.pauseOnHover;

    const existing = noticeMap.get(id);
    if (existing) {
      clearCloseTimer(id);
      existing.setClosing(false);
      existing.update(
        args,
        placement,
        type,
        duration,
        pauseOnHover,
        opts.showProgress,
        opts.closeIcon
      );
      existing.onClose = args.onClose;
      existing.onClick = args.onClick;
      if (duration > 0) scheduleTimer(existing, duration * 1000);
      else clearTimer(id);
      syncPopover(placement, true);
    } else {
      const [noticePlacement, setNoticePlacement] = createSignal<NotificationPlacement>(placement);
      const [title, setTitle] = createSignal<JSX.Element>(args.title ?? args.message);
      const [description, setDescription] = createSignal<JSX.Element>(args.description);
      const [actions, setActions] = createSignal<JSX.Element>(args.actions ?? args.btn);
      const [icon, setIcon] = createSignal<JSX.Element | undefined>(args.icon);
      const [noticeType, setNoticeType] = createSignal<NotificationType | undefined>(type);
      const [noticeDur, setNoticeDur] = createSignal<number>(duration);
      const [showProgress, setShowProgress] = createSignal<boolean>(
        Boolean(args.showProgress ?? opts.showProgress)
      );
      const [noticePauseOnHover, setNoticePauseOnHover] = createSignal<boolean>(pauseOnHover);
      const [closable, setClosable] = createSignal<boolean>(args.closable !== false);
      const [closeIcon, setCloseIcon] = createSignal<JSX.Element | undefined>(
        resolveNotifClosableIcon(args, opts.closeIcon)
      );
      const [role, setRole] = createSignal<"alert" | "status">(args.role ?? "alert");
      const [cls, setCls] = createSignal<string | undefined>(args.class);
      const [sty, setSty] = createSignal<NotificationArgsProps["style"]>(args.style);
      const [noticeArgs, setNoticeArgs] = createSignal<NotificationArgsProps>(args);
      const [classes, setClasses] = createSignal<Partial<Record<NotificationSlots, string>>>(
        resolveNotifClasses(args.classes, args)
      );
      const [styles, setStyles] = createSignal<
        Partial<Record<NotificationSlots, JSX.CSSProperties>>
      >(resolveNotifStyles(args.styles, args));
      const [closing, setClosing] = createSignal(false);
      const [paused, setPaused] = createSignal(false);
      const [progressKey, setProgressKey] = createSignal(0);

      const nextNotice: InternalNotice = {
        id,
        placement: noticePlacement,
        title,
        description,
        actions,
        icon,
        type: noticeType,
        duration: noticeDur,
        showProgress,
        pauseOnHover: noticePauseOnHover,
        closable,
        closeIcon,
        role,
        class: cls,
        style: sty,
        classes,
        styles,
        args: noticeArgs,
        closing,
        setClosing,
        paused,
        setPaused,
        progressKey,
        update: (a, pl, t, d, p, defProg, defClose) => {
          setNoticePlacement(pl);
          setTitle(() => a.title ?? a.message);
          setDescription(() => a.description);
          setActions(() => a.actions ?? a.btn);
          setIcon(() => a.icon);
          setNoticeType(t);
          setNoticeDur(d);
          setShowProgress(Boolean(a.showProgress ?? defProg));
          setNoticePauseOnHover(p);
          setClosable(a.closable !== false);
          setCloseIcon(() => resolveNotifClosableIcon(a, defClose));
          setRole(a.role ?? "alert");
          setCls(a.class);
          setSty(a.style);
          setNoticeArgs(a);
          setClasses(resolveNotifClasses(a.classes, a));
          setStyles(resolveNotifStyles(a.styles, a));
          setProgressKey((k) => k + 1);
        },
        onClose: args.onClose,
        onClick: args.onClick,
        remaining: duration * 1000,
        startedAt: Date.now(),
      };

      noticeMap.set(id, nextNotice);
      const evictedIds: string[] = [];
      const evictedCallbacks: Array<() => void> = [];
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
              lastLayouts.delete(dropped.id);
            }
            clearTimer(dropped.id);
            clearCloseTimer(dropped.id);
            evictedIds.push(dropped.id);
            if (dropped.onClose) evictedCallbacks.push(dropped.onClose);
            activeCount--;
          }
        }
        return next;
      });
      if (evictedIds.length > 0) {
        setHeights((prev) => {
          let changed = false;
          const copy = { ...prev };
          for (const eid of evictedIds) {
            if (eid in copy) {
              delete copy[eid];
              changed = true;
            }
          }
          return changed ? copy : prev;
        });
        for (const cb of evictedCallbacks) cb();
      }

      if (duration > 0) scheduleTimer(nextNotice, duration * 1000);
      syncPopover(placement, true);
    }

    const announceText = isString(args.title ?? args.message)
      ? String(args.title ?? args.message)
      : isString(args.description)
        ? args.description
        : "";
    if (announceText) {
      const hasActions = (args.actions ?? args.btn) !== undefined;
      const spoken = hasActions ? `${announceText}. Actions available` : announceText;
      announceToScreenReader(spoken, type === "error" ? "high" : "normal", liveRegionEl);
    }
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
    () => {
      const grouped = groupedByPlacement();
      return PLACEMENTS.map((p) => ({
        placement: p,
        count: grouped.get(p)?.length ?? 0,
      }));
    },
    (entries) => {
      if (!isBrowser || !supportsPopover()) return;
      queueMicrotask(() => {
        if (disposed) return;
        for (const { placement, count } of entries) {
          syncPopover(placement, count > 0);
        }
      });
    }
  );

  const srCls = () => {
    const p = getOpts().prefixCls;
    const idx = p.lastIndexOf("-");
    return idx > 0 ? `${p.slice(0, idx)}-sr-only` : "s-sr-only";
  };

  const setPlacementHover = (placement: NotificationPlacement, active: boolean) => {
    setHoveredPlacement((prev) => ({ ...prev, [placement]: active }));
    for (const item of notices()) {
      if (item.placement() === placement && item.pauseOnHover()) {
        if (active) pauseTimer(item);
        else resumeTimer(item);
      }
    }
  };

  const Holder = (): JSX.Element => {
    const prefix = () => getOpts().prefixCls;
    const content = () => (
      <>
        <p class={srCls()}>{getOpts().regionLabel}</p>
        <div ref={liveRegionEl} class={srCls()} aria-live="polite" aria-atomic="true" />
        <For each={PLACEMENTS} keyed={(p) => p}>
          {(placementAccessor) => {
            const placement = untrack(placementAccessor);
            const info = () => placementLayouts().get(placement)!;
            const listStyle = (): JSX.CSSProperties =>
              ({
                "--s-notif-top": toPx(getOpts().top) ?? "24px",
                "--s-notif-bottom": toPx(getOpts().bottom) ?? "24px",
              }) as JSX.CSSProperties;

            const containerCfgCls = () =>
              resolveNotifClasses(getOpts().configClasses, { placement });
            const containerCfgSty = () => resolveNotifStyles(getOpts().configStyles, { placement });

            return (
              <Show when={info().list.length > 0}>
                <div
                  ref={(el) => {
                    hostRefs[placement] = el;
                    if (supportsPopover()) {
                      queueMicrotask(() => {
                        if (!disposed) syncPopover(placement, true);
                      });
                    }
                  }}
                  {...(getOpts().config ? getPortalScopeAttrs(getOpts().config!) : {})}
                  popover={supportsPopover() ? "manual" : undefined}
                  role="region"
                  aria-label={getOpts().regionLabel}
                  class={cx(
                    `${prefix()}-list`,
                    `${prefix()}-list-${placement}`,
                    info().isExpanded && `${prefix()}-stack-expanded`,
                    containerCfgCls().list
                  )}
                  style={
                    getOpts().config
                      ? mergePortalScopeStyle(
                          getOpts().config!,
                          mergeStyle(listStyle(), containerCfgSty().list)
                        )
                      : mergeStyle(listStyle(), containerCfgSty().list)
                  }
                  onMouseEnter={() => setPlacementHover(placement, true)}
                  onMouseLeave={() => setPlacementHover(placement, false)}
                  onFocusIn={() => setPlacementHover(placement, true)}
                  onFocusOut={(e) => {
                    const rel = e.relatedTarget as Node | null;
                    if (rel && e.currentTarget.contains(rel)) return;
                    setPlacementHover(placement, false);
                  }}
                >
                  <div
                    data-stacked={info().isStacked ? "true" : undefined}
                    data-expanded={info().isExpanded ? "true" : undefined}
                    class={cx(`${prefix()}-list-content`, containerCfgCls().listContent)}
                    style={mergeStyle(
                      { height: `${info().containerHeight}px` },
                      containerCfgSty().listContent
                    )}
                  >
                    <For each={info().list} keyed={(item) => item.id}>
                      {(itemAccessor) => {
                        const item = untrack(itemAccessor);
                        const itemLayout = () =>
                          info().layouts.get(item.id) ?? {
                            depth: 0,
                            offsetY: 0,
                            scale: 1,
                            zIndex: 100,
                            stackedHidden: false,
                          };
                        return (
                          <NoticeItem
                            item={item}
                            prefix={prefix()}
                            rtl={getOpts().rtl}
                            closeLabel={getOpts().closeLabel}
                            isStacked={info().isStacked}
                            depth={itemLayout().depth}
                            offsetY={itemLayout().offsetY}
                            scale={itemLayout().scale}
                            zIndex={itemLayout().zIndex}
                            stackedHidden={itemLayout().stackedHidden}
                            isPlacementHovered={() => Boolean(hoveredPlacement()[placement])}
                            configClass={getOpts().configClass}
                            configStyle={getOpts().configStyle}
                            configClasses={getOpts().configClasses}
                            configStyles={getOpts().configStyles}
                            onMeasureHeight={measureHeight}
                            onPause={pauseTimer}
                            onResume={resumeTimer}
                            onRemove={removeNotice}
                          />
                        );
                      }}
                    </For>
                  </div>
                </div>
              </Show>
            );
          }}
        </For>
      </>
    );

    const mountNode = () => getOpts().getContainer?.() ?? (isBrowser ? document.body : undefined);

    return (
      <Show when={getOpts().usePortal && isBrowser} fallback={content()}>
        <Portal mount={mountNode()}>{content()}</Portal>
      </Show>
    );
  };

  const api: NotificationInstance = {
    open: (args) => open(args),
    info: (args) => open(args, "info"),
    success: (args) => open(args, "success"),
    warning: (args) => open(args, "warning"),
    error: (args) => open(args, "error"),
    destroy,
  };

  return [api, Holder] as const;
}

export function useNotification(
  options?: NotificationConfigOptions | (() => NotificationConfigOptions | undefined)
): [NotificationInstance, () => JSX.Element] {
  const outerConfig = useConfig();
  const outerLocale = useLocale("Notification");

  const buildOpts = (cfg: ReturnType<typeof outerConfig>, loc: ReturnType<typeof outerLocale>) => {
    const resolvedOpts = typeof options === "function" ? options() : options;
    const cfgPart = cfg.components.notification;
    return {
      prefixCls: cfg.getPrefixCls("notification", resolvedOpts?.prefixCls),
      placement: resolvedOpts?.placement ?? staticConfig.placement ?? DEFAULT_CONFIG.placement,
      top: resolvedOpts?.top ?? staticConfig.top ?? DEFAULT_CONFIG.top,
      bottom: resolvedOpts?.bottom ?? staticConfig.bottom ?? DEFAULT_CONFIG.bottom,
      duration:
        resolvedOpts?.duration !== undefined
          ? resolvedOpts.duration
          : (staticConfig.duration ?? DEFAULT_CONFIG.duration),
      showProgress:
        resolvedOpts?.showProgress ?? staticConfig.showProgress ?? DEFAULT_CONFIG.showProgress,
      maxCount: resolvedOpts?.maxCount ?? staticConfig.maxCount,
      stack: resolvedOpts?.stack ?? staticConfig.stack ?? DEFAULT_CONFIG.stack,
      pauseOnHover:
        resolvedOpts?.pauseOnHover ?? staticConfig.pauseOnHover ?? DEFAULT_CONFIG.pauseOnHover,
      closeIcon: resolvedOpts?.closeIcon ?? staticConfig.closeIcon ?? cfgPart?.closeIcon,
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
  const [api, InnerHolder] = createNotificationController(() => readOpts());

  const Holder = (): JSX.Element => {
    const innerConfig = useConfig();
    const innerLocale = useLocale("Notification");
    readOpts = () => buildOpts(innerConfig(), innerLocale());
    return <InnerHolder />;
  };

  return [api, Holder];
}

const staticConfig: NotificationConfigOptions = { ...DEFAULT_CONFIG };
const [staticConfigTick, setStaticConfigTick] = createSignal(0);
let staticApi: NotificationInstance | null = null;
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

function ensureStaticApi(): NotificationInstance {
  if (staticApi) return staticApi;
  if (!isBrowser) {
    return {
      open: () => {},
      info: () => {},
      success: () => {},
      warning: () => {},
      error: () => {},
      destroy: () => {},
    };
  }
  const container = staticConfig.getContainer?.() ?? document.body;
  staticMountEl = document.createElement("div");
  staticMountEl.setAttribute("data-s-notification-root", "");
  container.appendChild(staticMountEl);
  let createdApi!: NotificationInstance;
  disposeStatic = render(() => {
    let readContextConfig: (() => ConfigContextValue) | undefined;

    const [api, InnerHolder] = createNotificationController(() => {
      staticConfigTick();
      const globalCfg = getReactiveGlobalConfig();
      const ctxCfg = readContextConfig?.();
      const defaultPrefix = globalCfg.prefixCls
        ? `${globalCfg.prefixCls}-notification`
        : "s-notification";
      const globalDir = globalCfg.direction;
      return {
        prefixCls: staticConfig.prefixCls ?? defaultPrefix,
        placement: staticConfig.placement ?? DEFAULT_CONFIG.placement,
        top: staticConfig.top ?? DEFAULT_CONFIG.top,
        bottom: staticConfig.bottom ?? DEFAULT_CONFIG.bottom,
        duration: staticConfig.duration ?? DEFAULT_CONFIG.duration,
        showProgress: Boolean(staticConfig.showProgress),
        maxCount: staticConfig.maxCount,
        stack: staticConfig.stack ?? DEFAULT_CONFIG.stack,
        pauseOnHover: staticConfig.pauseOnHover ?? DEFAULT_CONFIG.pauseOnHover,
        closeIcon: staticConfig.closeIcon,
        rtl: Boolean(staticConfig.rtl ?? globalDir === "rtl"),
        regionLabel: globalCfg.locale?.Notification?.regionLabel ?? "Notifications",
        closeLabel: globalCfg.locale?.Notification?.close ?? "Dismiss notification",
        configClasses: staticConfig.classes,
        configStyles: staticConfig.styles,
        usePortal: false,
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

export const notification: NotificationInstance & {
  config: (options: NotificationConfigOptions) => void;
  useNotification: typeof useNotification;
} = {
  open: (args) => ensureStaticApi().open(args),
  info: (args) => ensureStaticApi().info(args),
  success: (args) => ensureStaticApi().success(args),
  warning: (args) => ensureStaticApi().warning(args),
  error: (args) => ensureStaticApi().error(args),
  destroy: (key) => {
    if (!staticApi) return;
    staticApi.destroy(key);
  },
  config: (options) => {
    Object.assign(staticConfig, options);
    setStaticConfigTick((n) => n + 1);
  },
  useNotification,
};

export default notification;
