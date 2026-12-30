import {
  createContext,
  createEffect,
  createMemo,
  createSignal,
  For,
  onSettled,
  Show,
  untrack,
  useContext,
  type ParentProps,
} from "solid-js";
import type { JSX } from "@solidjs/web";
import {
  cx,
  getScrollTop,
  isBrowser,
  isString,
  mergeStyle,
  observeWindowEvent,
  prefersReducedMotion,
  resolveSemantic,
  shallowEqualStyle,
} from "_utils/index";
import { useComponentConfig, useConfig } from "_hooks/useConfig";
import { useRafFn } from "_hooks/useRafFn";
import { observeResize } from "_hooks/useResizeObserver";
import type { AnchorLinkItemProps, AnchorProps } from "./types";
import "./style/index.less";

interface AnchorCtxValue {
  registerLink: (href: string, el: HTMLAnchorElement) => () => void;
  getActive: () => string;
  onLinkClick: (
    e: MouseEvent,
    item: { href: string; title: JSX.Element; replace?: boolean }
  ) => void;
  prefix: () => string;
  isHorizontal: () => boolean;
  semantic: ReturnType<typeof resolveSemantic<string>>;
}

const AnchorContext = createContext<AnchorCtxValue | null>(null);

function flattenHrefs(items: AnchorLinkItemProps[]): string[] {
  const out: string[] = [];
  const walk = (list: AnchorLinkItemProps[]) => {
    for (const item of list) {
      out.push(item.href);
      if (item.children) walk(item.children);
    }
  };
  walk(items);
  return out;
}

function AnchorBase(props: AnchorProps) {
  const config = useConfig();
  const cfgPart = useComponentConfig("anchor");
  const semantic = resolveSemantic(cfgPart, () => props);
  const prefix = () => config().getPrefixCls("anchor", props.prefixCls);
  const isZh = () => Boolean(config().locale?.locale?.toLowerCase().startsWith("zh"));

  const [activeLink, setActiveLink] = createSignal("");
  const [inkReady, setInkReady] = createSignal(false);
  const [inkStyle, setInkStyle] = createSignal<JSX.CSSProperties>({ opacity: 0 });
  const linkRefs = new Map<string, HTMLAnchorElement>();
  let rootRef: HTMLDivElement | undefined;
  let animating = false;
  let animTimer: number | undefined;
  let inkReadyRafId: number | undefined;
  let initRafId: number | undefined;

  const isHorizontal = () => props.direction === "horizontal";
  const showInk = () => isHorizontal() || props.affix !== false || Boolean(props.showInkInFixed);
  const allHrefs = createMemo(() => {
    if (props.items?.length) return flattenHrefs(props.items);
    return undefined;
  });

  const currentActive = () =>
    props.getCurrentAnchor ? props.getCurrentAnchor(activeLink()) : activeLink();

  const updateInk = () => {
    const cur = currentActive();
    const el = linkRefs.get(cur);
    if (!el || !rootRef) {
      setInkStyle({ opacity: 0 });
      return;
    }
    const rRect = rootRef.getBoundingClientRect();
    const lRect = el.getBoundingClientRect();
    let nextInk: JSX.CSSProperties;
    if (isHorizontal()) {
      const tx = lRect.left - rRect.left + rootRef.scrollLeft;
      nextInk = {
        opacity: 1,
        width: `${lRect.width}px`,
        transform: `translateX(${tx}px)`,
      };
    } else {
      const ty = lRect.top - rRect.top + (lRect.height - 22) / 2;
      nextInk = {
        opacity: 1,
        transform: `translateY(${ty}px)`,
      };
    }
    if (!shallowEqualStyle(untrack(inkStyle), nextInk)) {
      setInkStyle(nextInk);
    }
    if (!inkReady()) {
      if (inkReadyRafId !== undefined) window.cancelAnimationFrame(inkReadyRafId);
      inkReadyRafId = window.requestAnimationFrame(() => {
        inkReadyRafId = undefined;
        setInkReady(true);
      });
    }
  };

  const computedInkStyle = createMemo<JSX.CSSProperties>(() => ({
    ...inkStyle(),
    transition: inkReady() ? undefined : "none",
  }));

  const scheduleInk = useRafFn(updateInk);

  const getScrollContainer = () => (props.getContainer ? props.getContainer() : window);

  const handleScroll = () => {
    if (!isBrowser || animating) return;
    const container = getScrollContainer();
    if (!container) return;
    const offset = props.targetOffset ?? props.offsetTop ?? 0;
    const bounds = props.bounds ?? 5;
    const containerTop =
      container === window ? 0 : (container as HTMLElement).getBoundingClientRect().top;
    const hrefList = allHrefs() ?? linkRefs.keys();

    let bestHref = "";
    let bestTop = -Infinity;
    let firstExisting = "";

    for (const href of hrefList) {
      const id = href.replace(/^#/, "");
      if (!id) continue;
      const target = document.getElementById(id);
      if (!target) continue;
      if (!firstExisting) firstExisting = href;
      const rect = target.getBoundingClientRect();
      const dist = rect.top - containerTop;
      if (dist <= offset + bounds && dist > bestTop) {
        bestTop = dist;
        bestHref = href;
      }
    }

    if (!bestHref && firstExisting) {
      bestHref = firstExisting;
    }

    if (bestHref && bestHref !== activeLink()) {
      setActiveLink(bestHref);
      const effective = props.getCurrentAnchor ? props.getCurrentAnchor(bestHref) : bestHref;
      props.onChange?.(effective);
    }
  };

  createEffect(
    () => ({ dir: config().direction, horiz: isHorizontal() }),
    () => {
      setInkReady(false);
      scheduleInk();
    }
  );

  createEffect(
    () => ({
      active: currentActive(),
      dir: config().direction,
      horiz: isHorizontal(),
      showInk: showInk(),
      count: (props.items ?? []).length,
    }),
    () => scheduleInk()
  );

  const scheduleScroll = useRafFn(handleScroll, { leading: true });
  const onContainerScroll = () => scheduleScroll();

  // React to dynamic getContainer changes
  createEffect(
    () => (props.getContainer ? props.getContainer() : undefined),
    (containerFromProp) => {
      if (!isBrowser) return;
      const container = containerFromProp ?? window;
      let unsubScroll: (() => void) | undefined;
      if (container === window) {
        unsubScroll = observeWindowEvent("scroll", onContainerScroll, { passive: true });
      } else {
        container.addEventListener("scroll", onContainerScroll, { passive: true });
      }
      scheduleInk();
      return () => {
        scheduleScroll.cancel();
        if (unsubScroll) unsubScroll();
        else container.removeEventListener("scroll", onContainerScroll);
      };
    }
  );

  const onResize = () => scheduleInk();

  onSettled(() => {
    if (!isBrowser) return;
    const unsubResize = rootRef ? observeResize(rootRef, () => scheduleInk()) : undefined;
    const unsubWinResize = observeWindowEvent("resize", onResize, { passive: true });
    initRafId = window.requestAnimationFrame(() => {
      initRafId = undefined;
      handleScroll();
      updateInk();
    });
    return () => {
      scheduleScroll.cancel();
      unsubResize?.();
      unsubWinResize();
      if (animTimer !== undefined) window.clearTimeout(animTimer);
      if (inkReadyRafId !== undefined) window.cancelAnimationFrame(inkReadyRafId);
      if (initRafId !== undefined) window.cancelAnimationFrame(initRafId);
    };
  });

  const handleLinkClick = (
    e: MouseEvent,
    item: { title: JSX.Element; href: string; replace?: boolean }
  ) => {
    props.onClick?.(e, { title: item.title, href: item.href });
    const id = item.href.replace(/^#/, "");
    if (!isBrowser || !id) return;
    const prevEffective = currentActive();
    setActiveLink(item.href);
    const nextEffective = currentActive();
    if (nextEffective !== prevEffective) props.onChange?.(nextEffective);
    scheduleInk();

    const shouldReplace = item.replace ?? props.replace;
    const target = document.getElementById(id);
    if (!target) {
      if (shouldReplace && item.href.startsWith("#")) {
        e.preventDefault();
        window.history?.replaceState?.(null, "", item.href);
      }
      return;
    }
    e.preventDefault();

    animating = true;
    if (shouldReplace) {
      window.history?.replaceState?.(null, "", item.href);
    }

    const container = getScrollContainer();
    const offset = props.targetOffset ?? props.offsetTop ?? 0;
    const top =
      container === window
        ? target.getBoundingClientRect().top + getScrollTop(window) - offset
        : target.getBoundingClientRect().top -
          (container as HTMLElement).getBoundingClientRect().top +
          getScrollTop(container as HTMLElement) -
          offset;

    const behavior: ScrollBehavior =
      prefersReducedMotion() || Boolean(rootRef?.closest('[data-motion="off"]'))
        ? "auto"
        : "smooth";
    container.scrollTo?.({ top: Math.max(0, top), behavior });
    if (animTimer !== undefined) window.clearTimeout(animTimer);
    animTimer = window.setTimeout(
      () => {
        animating = false;
      },
      behavior === "auto" ? 80 : 900
    );
  };

  const registerLink = (href: string, el: HTMLAnchorElement) => {
    linkRefs.set(href, el);
    scheduleInk();
    return () => {
      if (linkRefs.get(href) === el) linkRefs.delete(href);
    };
  };

  const ctxVal: AnchorCtxValue = {
    registerLink,
    getActive: currentActive,
    onLinkClick: handleLinkClick,
    prefix,
    isHorizontal,
    semantic,
  };

  const renderLinks = (list: AnchorLinkItemProps[]) => (
    <For each={list} keyed={(item) => item.key}>
      {(item) => {
        const isActive = () => currentActive() === item().href;
        let anchorEl: HTMLAnchorElement | undefined;
        createEffect(
          () => item().href,
          (href) => {
            if (!anchorEl) return;
            linkRefs.set(href, anchorEl);
            return () => {
              if (linkRefs.get(href) === anchorEl) linkRefs.delete(href);
            };
          }
        );
        return (
          <div
            class={semantic.cls(
              "link",
              `${prefix()}-link`,
              semantic.cls("item"),
              isActive() && `${prefix()}-link-active`
            )}
            style={semantic.sty("link", semantic.sty("item"))}
          >
            <a
              ref={(el) => {
                anchorEl = el;
              }}
              href={item().href}
              target={item().target}
              title={isString(item().title) ? (item().title as string) : undefined}
              aria-current={isActive() ? "location" : undefined}
              class={semantic.cls("title", `${prefix()}-link-title`, semantic.cls("itemTitle"))}
              style={semantic.sty("title", semantic.sty("itemTitle"))}
              onClick={(e) => handleLinkClick(e, item())}
            >
              {props.itemRender ? props.itemRender(item()) : item().title}
            </a>
            <Show when={!isHorizontal() && item().children && item().children!.length > 0}>
              {renderLinks(item().children!)}
            </Show>
          </div>
        );
      }}
    </For>
  );

  return (
    <AnchorContext value={ctxVal}>
      <nav
        class={semantic.cls(
          "root",
          `${prefix()}-wrapper`,
          config().direction === "rtl" && `${prefix()}-wrapper-rtl`,
          isHorizontal() && `${prefix()}-wrapper-horizontal`,
          props.affix !== false && `${prefix()}-affix`
        )}
        style={semantic.sty(
          "root",
          props.affix !== false && props.offsetTop !== undefined
            ? { top: `${props.offsetTop}px` }
            : undefined
        )}
        aria-label={isZh() ? "锚点导航" : "Anchor navigation"}
      >
        <div
          ref={(el) => {
            rootRef = el;
          }}
          class={cx(prefix(), isHorizontal() && `${prefix()}-horizontal`)}
        >
          <Show when={showInk()}>
            <span
              class={semantic.cls(
                "indicator",
                `${prefix()}-ink`,
                Boolean(currentActive()) && `${prefix()}-ink-visible`
              )}
              style={semantic.sty("indicator", computedInkStyle())}
              aria-hidden="true"
            />
          </Show>
          <Show when={props.items && props.items.length > 0} fallback={props.children}>
            {renderLinks(props.items ?? [])}
          </Show>
        </div>
      </nav>
    </AnchorContext>
  );
}

function AnchorLink(
  props: ParentProps<{
    href: string;
    title: JSX.Element;
    target?: string;
    replace?: boolean;
    class?: string;
    style?: JSX.CSSProperties;
  }>
) {
  const ctx = useContext(AnchorContext);
  if (!ctx) return null;
  const isActive = () => ctx.getActive() === props.href;
  let anchorEl: HTMLAnchorElement | undefined;
  createEffect(
    () => props.href,
    (href) => {
      if (!anchorEl) return;
      return ctx.registerLink(href, anchorEl);
    }
  );
  return (
    <div
      class={ctx.semantic.cls(
        "link",
        `${ctx.prefix()}-link`,
        ctx.semantic.cls("item"),
        isActive() && `${ctx.prefix()}-link-active`,
        props.class
      )}
      style={mergeStyle(ctx.semantic.sty("link"), ctx.semantic.sty("item"), props.style)}
    >
      <a
        ref={(el) => {
          anchorEl = el;
        }}
        href={props.href}
        target={props.target}
        title={isString(props.title) ? props.title : undefined}
        aria-current={isActive() ? "location" : undefined}
        class={ctx.semantic.cls(
          "title",
          `${ctx.prefix()}-link-title`,
          ctx.semantic.cls("itemTitle")
        )}
        style={mergeStyle(ctx.semantic.sty("title"), ctx.semantic.sty("itemTitle"))}
        onClick={(e) =>
          ctx.onLinkClick(e, { href: props.href, title: props.title, replace: props.replace })
        }
      >
        {props.title}
      </a>
      <Show when={!ctx.isHorizontal() && props.children}>{props.children}</Show>
    </div>
  );
}

export const Anchor = Object.assign(AnchorBase, { Link: AnchorLink });
export { AnchorLink };
export default Anchor;
