import { createEffect, createSignal, For, onSettled, Show } from "solid-js";
import { render, type JSX } from "@solidjs/web";
import {
  announceToScreenReader,
  CheckCircleFilled,
  CloseCircleFilled,
  CloseIcon,
  cx,
  ExclamationCircleFilled,
  InfoCircleFilled,
  isBrowser,
  mergeStyle,
  supportsPopover,
  type ComponentStyleConfig,
  type SemanticProps,
} from "_utils/index";
import { useConfig } from "_hooks/useConfig";
import { useLocale } from "_hooks/useLocale";
import "./style/index.less";

export type NotificationSlots =
  | "root"
  | "wrapper"
  | "icon"
  | "section"
  | "title"
  | "description"
  | "close"
  | "actions"
  | "progress"
  | "list"
  | "listContent";

export type NotificationType = "info" | "success" | "warning" | "error";

export type NotificationPlacement =
  | "top"
  | "topLeft"
  | "topRight"
  | "bottom"
  | "bottomLeft"
  | "bottomRight";

export interface NotificationArgsProps extends SemanticProps<NotificationSlots> {
  key?: string | number;
  title?: JSX.Element;
  /** Alias for title */
  message?: JSX.Element;
  description?: JSX.Element;
  actions?: JSX.Element;
  /** Alias for actions */
  btn?: JSX.Element;
  icon?: JSX.Element;
  type?: NotificationType;
  placement?: NotificationPlacement;
  duration?: number | false | null;
  showProgress?: boolean;
  pauseOnHover?: boolean;
  closable?: boolean;
  closeIcon?: JSX.Element;
  role?: "alert" | "status";
  onClose?: () => void;
  onClick?: () => void;
}

export interface NotificationConfigOptions {
  placement?: NotificationPlacement;
  top?: number;
  bottom?: number;
  duration?: number | false | null;
  maxCount?: number;
  stack?: boolean | { threshold?: number };
  pauseOnHover?: boolean;
  rtl?: boolean;
  prefixCls?: string;
  getContainer?: () => HTMLElement;
}

export interface NotificationInstance {
  open: (args: NotificationArgsProps) => void;
  info: (args: NotificationArgsProps) => void;
  success: (args: NotificationArgsProps) => void;
  warning: (args: NotificationArgsProps) => void;
  error: (args: NotificationArgsProps) => void;
  destroy: (key?: string | number) => void;
}

interface InternalNotice {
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
  classes: () => NotificationArgsProps["classes"];
  styles: () => NotificationArgsProps["styles"];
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
    pauseOnHover: boolean
  ) => void;
  onClose?: () => void;
  onClick?: () => void;
  remaining: number;
  startedAt: number;
}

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
  stack: { threshold: 3 } as boolean | { threshold?: number },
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

function NotificationStatusIcon(props: { type?: NotificationType; custom?: JSX.Element }) {
  return (
    <Show when={props.custom === undefined} fallback={props.custom}>
      {props.type === "success" && <CheckCircleFilled size={24} />}
      {props.type === "error" && <CloseCircleFilled size={24} />}
      {props.type === "warning" && <ExclamationCircleFilled size={24} />}
      {props.type === "info" && <InfoCircleFilled size={24} />}
    </Show>
  );
}

function createNotificationController(
  getOpts: () => {
    prefixCls: string;
    placement: NotificationPlacement;
    top: number;
    bottom: number;
    duration: number | false | null;
    maxCount?: number;
    stack: boolean | { threshold?: number };
    pauseOnHover: boolean;
    rtl: boolean;
    regionLabel: string;
    closeLabel: string;
    configClasses?: NotificationArgsProps["classes"];
    configStyles?: NotificationArgsProps["styles"];
  }
) {
  const [notices, setNotices] = createSignal<InternalNotice[]>([]);
  const [hoveredPlacement, setHoveredPlacement] = createSignal<
    Partial<Record<NotificationPlacement, boolean>>
  >({});
  const timers = new Map<string, number>();
  const closeTimers = new Map<string, number>();
  const hostRefs: Partial<Record<NotificationPlacement, HTMLDivElement>> = {};
  let liveRegionEl: HTMLDivElement | undefined;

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
    for (const t of timers.values()) window.clearTimeout(t);
    for (const t of closeTimers.values()) window.clearTimeout(t);
    timers.clear();
    closeTimers.clear();
  });

  const removeNotice = (id: string, userDismissed = false) => {
    clearTimer(id);
    const target = notices().find((n) => n.id === id);
    if (!target || target.closing()) return;

    if (userDismissed && isBrowser) {
      const host = hostRefs[target.placement()];
      if (host && document.activeElement && host.contains(document.activeElement)) {
        const closeBtns = Array.from(
          host.querySelectorAll<HTMLButtonElement>(`.${getOpts().prefixCls}-close`)
        );
        const curIdx = closeBtns.indexOf(document.activeElement as HTMLButtonElement);
        const nextBtn = closeBtns[curIdx + 1] ?? closeBtns[curIdx - 1];
        nextBtn?.focus();
      }
    }

    target.setClosing(true);
    clearCloseTimer(id);
    const t = window.setTimeout(() => {
      closeTimers.delete(id);
      setNotices((prev) => prev.filter((n) => n.id !== id));
      target.onClose?.();
    }, 200);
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
    if (timers.has(notice.id)) {
      const elapsed = Date.now() - notice.startedAt;
      notice.remaining = Math.max(200, notice.remaining - elapsed);
      clearTimer(notice.id);
      notice.setPaused(true);
    }
  };

  const resumeTimer = (notice: InternalNotice) => {
    if (notice.duration() > 0 && !notice.closing()) {
      scheduleTimer(notice, notice.remaining);
    }
  };

  const promotePopover = (placement: NotificationPlacement) => {
    if (!isBrowser || !supportsPopover()) return;
    const hostEl = hostRefs[placement];
    if (!hostEl) return;
    try {
      hostEl.setAttribute("popover", "manual");
      if (typeof hostEl.showPopover === "function" && !hostEl.matches(":popover-open")) {
        hostEl.showPopover();
      }
    } catch {
      // Fallback: positioned via CSS fixed
    }
  };

  const open = (args: NotificationArgsProps, forcedType?: NotificationType) => {
    const opts = getOpts();
    const id = args.key !== undefined ? String(args.key) : `s-notif-${++noticeSeed}`;
    const type = forcedType ?? args.type;
    const placement = args.placement ?? opts.placement;
    const duration = normalizeDuration(args.duration, opts.duration);
    const pauseOnHover = args.pauseOnHover ?? opts.pauseOnHover;

    const existing = notices().find((n) => n.id === id);
    if (existing) {
      clearCloseTimer(id);
      existing.setClosing(false);
      existing.update(args, placement, type, duration, pauseOnHover);
      existing.onClose = args.onClose;
      existing.onClick = args.onClick;
      if (duration > 0) scheduleTimer(existing, duration * 1000);
      else clearTimer(id);
      promotePopover(placement);
    } else {
      const [noticePlacement, setNoticePlacement] = createSignal<NotificationPlacement>(placement);
      const [title, setTitle] = createSignal<JSX.Element>(args.title ?? args.message);
      const [description, setDescription] = createSignal<JSX.Element>(args.description);
      const [actions, setActions] = createSignal<JSX.Element>(args.actions ?? args.btn);
      const [icon, setIcon] = createSignal<JSX.Element | undefined>(args.icon);
      const [noticeType, setNoticeType] = createSignal<NotificationType | undefined>(type);
      const [noticeDur, setNoticeDur] = createSignal<number>(duration);
      const [showProgress, setShowProgress] = createSignal<boolean>(Boolean(args.showProgress));
      const [noticePauseOnHover, setNoticePauseOnHover] = createSignal<boolean>(pauseOnHover);
      const [closable, setClosable] = createSignal<boolean>(args.closable !== false);
      const [closeIcon, setCloseIcon] = createSignal<JSX.Element | undefined>(args.closeIcon);
      const [role, setRole] = createSignal<"alert" | "status">(args.role ?? "alert");
      const [cls, setCls] = createSignal<string | undefined>(args.class);
      const [sty, setSty] = createSignal<NotificationArgsProps["style"]>(args.style);
      const [classes, setClasses] = createSignal<NotificationArgsProps["classes"]>(args.classes);
      const [styles, setStyles] = createSignal<NotificationArgsProps["styles"]>(args.styles);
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
        closing,
        setClosing,
        paused,
        setPaused,
        progressKey,
        update: (a, pl, t, d, p) => {
          setNoticePlacement(pl);
          setTitle(() => a.title ?? a.message);
          setDescription(() => a.description);
          setActions(() => a.actions ?? a.btn);
          setIcon(() => a.icon);
          setNoticeType(t);
          setNoticeDur(d);
          setShowProgress(Boolean(a.showProgress));
          setNoticePauseOnHover(p);
          setClosable(a.closable !== false);
          setCloseIcon(() => a.closeIcon);
          setRole(a.role ?? "alert");
          setCls(a.class);
          setSty(a.style);
          setClasses(a.classes);
          setStyles(a.styles);
          setProgressKey((k) => k + 1);
        },
        onClose: args.onClose,
        onClick: args.onClick,
        remaining: duration * 1000,
        startedAt: Date.now(),
      };

      setNotices((prev) => {
        const next = [...prev, nextNotice];
        if (opts.maxCount && opts.maxCount > 0 && next.length > opts.maxCount) {
          const dropped = next.shift();
          if (dropped) {
            clearTimer(dropped.id);
            clearCloseTimer(dropped.id);
          }
        }
        return next;
      });

      if (duration > 0) scheduleTimer(nextNotice, duration * 1000);
      promotePopover(placement);
    }

    const announceText =
      typeof (args.title ?? args.message) === "string"
        ? String(args.title ?? args.message)
        : typeof args.description === "string"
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
      for (const n of notices()) {
        removeNotice(n.id);
      }
    }
  };

  // Sync top-layer popover="manual" state per placement container
  createEffect(
    () =>
      PLACEMENTS.map((p) => ({
        placement: p,
        count: notices().filter((n) => n.placement() === p).length,
      })),
    (entries) => {
      if (!isBrowser || !supportsPopover()) return;
      for (const { placement, count } of entries) {
        const el = hostRefs[placement];
        if (!el) continue;
        try {
          if (count > 0) {
            el.setAttribute("popover", "manual");
            if (typeof el.showPopover === "function" && !el.matches(":popover-open")) {
              el.showPopover();
            }
          } else if (typeof el.hidePopover === "function" && el.matches(":popover-open")) {
            el.hidePopover();
          }
        } catch {
          // Fallback: positioned via CSS fixed
        }
      }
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

    return (
      <>
        <p class={srCls()}>{getOpts().regionLabel}</p>
        <div ref={liveRegionEl} class={srCls()} aria-live="polite" aria-atomic="true" />
        <For each={PLACEMENTS}>
          {(placement) => {
            const list = () => notices().filter((n) => n.placement() === placement);
            const isStacked = () => {
              const threshold = getStackThreshold(getOpts().stack);
              if (threshold === null) return false;
              return list().length > threshold && !hoveredPlacement()[placement];
            };
            const listStyle = (): JSX.CSSProperties =>
              ({
                "--s-notif-top": `${getOpts().top}px`,
                "--s-notif-bottom": `${getOpts().bottom}px`,
              }) as JSX.CSSProperties;

            return (
              <Show when={list().length > 0}>
                <div
                  ref={(el) => {
                    hostRefs[placement] = el;
                  }}
                  role="region"
                  aria-label={getOpts().regionLabel}
                  class={cx(
                    `${prefix()}-list`,
                    `${prefix()}-list-${placement}`,
                    getOpts().configClasses?.list
                  )}
                  style={mergeStyle(listStyle(), getOpts().configStyles?.list)}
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
                    data-stacked={isStacked() ? "true" : undefined}
                    class={cx(`${prefix()}-list-content`, getOpts().configClasses?.listContent)}
                    style={mergeStyle(getOpts().configStyles?.listContent)}
                  >
                    <For each={list()}>
                      {(item, index) => {
                        const depth = () => Math.max(0, list().length - 1 - index());
                        const hasIcon = () =>
                          item.icon() !== null &&
                          (item.icon() !== undefined || item.type() !== undefined);
                        const hasTitle = () => item.title() !== undefined && item.title() !== null;
                        const hasDescription = () =>
                          item.description() !== undefined && item.description() !== null;
                        const hasActions = () =>
                          item.actions() !== undefined && item.actions() !== null;

                        return (
                          <div
                            data-depth={isStacked() && depth() <= 2 ? String(depth()) : undefined}
                            data-depth-hidden={isStacked() && depth() > 2 ? "true" : undefined}
                            data-closing={item.closing() ? "true" : undefined}
                            class={cx(
                              `${prefix()}-notice-wrapper`,
                              getOpts().configClasses?.wrapper,
                              item.classes()?.wrapper
                            )}
                            style={mergeStyle(
                              getOpts().configStyles?.wrapper,
                              item.styles()?.wrapper
                            )}
                          >
                            <div class={`${prefix()}-notice-motion`}>
                              <div
                                role={item.role()}
                                class={cx(
                                  `${prefix()}-notice`,
                                  item.type() && `${prefix()}-notice-${item.type()}`,
                                  hasIcon() && `${prefix()}-notice-with-icon`,
                                  item.closable() && `${prefix()}-notice-closable`,
                                  item.closing() && `${prefix()}-notice-closing`,
                                  getOpts().rtl && `${prefix()}-notice-rtl`,
                                  getOpts().configClasses?.root,
                                  item.class(),
                                  item.classes()?.root
                                )}
                                style={mergeStyle(
                                  getOpts().configStyles?.root,
                                  item.style(),
                                  item.styles()?.root
                                )}
                                onMouseEnter={() => {
                                  if (item.pauseOnHover()) pauseTimer(item);
                                }}
                                onMouseLeave={() => {
                                  if (item.pauseOnHover() && !hoveredPlacement()[placement]) {
                                    resumeTimer(item);
                                  }
                                }}
                                onFocusIn={() => pauseTimer(item)}
                                onFocusOut={() => resumeTimer(item)}
                                onClick={() => item.onClick?.()}
                              >
                                <Show when={hasIcon()}>
                                  <span
                                    class={cx(
                                      `${prefix()}-icon`,
                                      getOpts().configClasses?.icon,
                                      item.classes()?.icon
                                    )}
                                    style={mergeStyle(
                                      getOpts().configStyles?.icon,
                                      item.styles()?.icon
                                    )}
                                  >
                                    <NotificationStatusIcon
                                      type={item.type()}
                                      custom={item.icon()}
                                    />
                                  </span>
                                </Show>

                                <div
                                  class={cx(
                                    `${prefix()}-section`,
                                    getOpts().configClasses?.section,
                                    item.classes()?.section
                                  )}
                                  style={mergeStyle(
                                    getOpts().configStyles?.section,
                                    item.styles()?.section
                                  )}
                                >
                                  <Show when={hasTitle()}>
                                    <div
                                      class={cx(
                                        `${prefix()}-title`,
                                        getOpts().configClasses?.title,
                                        item.classes()?.title
                                      )}
                                      style={mergeStyle(
                                        getOpts().configStyles?.title,
                                        item.styles()?.title
                                      )}
                                    >
                                      {item.title()}
                                    </div>
                                  </Show>

                                  <Show when={hasDescription()}>
                                    <div
                                      class={cx(
                                        `${prefix()}-description`,
                                        getOpts().configClasses?.description,
                                        item.classes()?.description
                                      )}
                                      style={mergeStyle(
                                        getOpts().configStyles?.description,
                                        item.styles()?.description
                                      )}
                                    >
                                      {item.description()}
                                    </div>
                                  </Show>

                                  <Show when={hasActions()}>
                                    <div
                                      class={cx(
                                        `${prefix()}-actions`,
                                        getOpts().configClasses?.actions,
                                        item.classes()?.actions
                                      )}
                                      style={mergeStyle(
                                        getOpts().configStyles?.actions,
                                        item.styles()?.actions
                                      )}
                                    >
                                      {item.actions()}
                                    </div>
                                  </Show>
                                </div>

                                <Show when={item.closable()}>
                                  <button
                                    type="button"
                                    class={cx(
                                      `${prefix()}-close`,
                                      getOpts().configClasses?.close,
                                      item.classes()?.close
                                    )}
                                    style={mergeStyle(
                                      getOpts().configStyles?.close,
                                      item.styles()?.close
                                    )}
                                    aria-label={getOpts().closeLabel}
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      removeNotice(item.id, true);
                                    }}
                                  >
                                    {item.closeIcon() ?? <CloseIcon size={14} />}
                                  </button>
                                </Show>

                                <For
                                  each={
                                    item.showProgress() && item.duration() > 0 && !item.closing()
                                      ? [item.progressKey()]
                                      : []
                                  }
                                >
                                  {(key) => (
                                    <>
                                      <div
                                        class={`${prefix()}-progress-track`}
                                        aria-hidden="true"
                                      />
                                      <div
                                        data-progress-key={key}
                                        class={cx(
                                          `${prefix()}-progress`,
                                          getOpts().configClasses?.progress,
                                          item.classes()?.progress
                                        )}
                                        style={mergeStyle(
                                          {
                                            "animation-duration": `${item.duration()}s`,
                                            "animation-play-state": item.paused()
                                              ? "paused"
                                              : "running",
                                          },
                                          getOpts().configStyles?.progress,
                                          item.styles()?.progress
                                        )}
                                      />
                                    </>
                                  )}
                                </For>
                              </div>
                            </div>
                          </div>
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
  options?: NotificationConfigOptions
): [NotificationInstance, () => JSX.Element] {
  const outerConfig = useConfig();
  const outerLocale = useLocale("Notification");

  const buildOpts = (cfg: ReturnType<typeof outerConfig>, loc: ReturnType<typeof outerLocale>) => {
    const cfgPart = (
      cfg.components as Partial<Record<string, ComponentStyleConfig<NotificationSlots>>>
    ).notification;
    return {
      prefixCls: cfg.getPrefixCls("notification", options?.prefixCls),
      placement: options?.placement ?? staticConfig.placement ?? DEFAULT_CONFIG.placement,
      top: options?.top ?? staticConfig.top ?? DEFAULT_CONFIG.top,
      bottom: options?.bottom ?? staticConfig.bottom ?? DEFAULT_CONFIG.bottom,
      duration:
        options?.duration !== undefined
          ? options.duration
          : (staticConfig.duration ?? DEFAULT_CONFIG.duration),
      maxCount: options?.maxCount ?? staticConfig.maxCount,
      stack: options?.stack ?? staticConfig.stack ?? DEFAULT_CONFIG.stack,
      pauseOnHover:
        options?.pauseOnHover ?? staticConfig.pauseOnHover ?? DEFAULT_CONFIG.pauseOnHover,
      rtl: options?.rtl ?? staticConfig.rtl ?? cfg.direction === "rtl",
      regionLabel: loc.regionLabel,
      closeLabel: loc.close,
      configClasses: cfgPart?.classes,
      configStyles: cfgPart?.styles,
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
let staticApi: NotificationInstance | null = null;
let staticMountEl: HTMLDivElement | null = null;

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
  render(() => {
    const [api, Holder] = createNotificationController(() => ({
      prefixCls: staticConfig.prefixCls ?? "s-notification",
      placement: staticConfig.placement ?? DEFAULT_CONFIG.placement,
      top: staticConfig.top ?? DEFAULT_CONFIG.top,
      bottom: staticConfig.bottom ?? DEFAULT_CONFIG.bottom,
      duration: staticConfig.duration ?? DEFAULT_CONFIG.duration,
      maxCount: staticConfig.maxCount,
      stack: staticConfig.stack ?? DEFAULT_CONFIG.stack,
      pauseOnHover: staticConfig.pauseOnHover ?? DEFAULT_CONFIG.pauseOnHover,
      rtl: Boolean(staticConfig.rtl),
      regionLabel: "Notifications",
      closeLabel: "Dismiss notification",
    }));
    createdApi = api;
    return <Holder />;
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
  destroy: (key) => ensureStaticApi().destroy(key),
  config: (options) => {
    Object.assign(staticConfig, options);
  },
  useNotification,
};

export default notification;
