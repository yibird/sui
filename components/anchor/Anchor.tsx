import {
  createContext,
  createEffect,
  createMemo,
  createSignal,
  For,
  onSettled,
  Show,
  useContext,
  type ParentProps,
} from "solid-js";
import type { JSX } from "@solidjs/web";
import {
  cx,
  getScrollTop,
  isBrowser,
  mergeStyle,
  prefersReducedMotion,
  resolveSemantic,
  type SemanticProps,
} from "_utils/index";
import { useComponentConfig, useConfig } from "_hooks/useConfig";
import "./style/index.less";

export type AnchorSlots = "root" | "link" | "title" | "indicator";

export interface AnchorLinkItemProps {
  key: string | number;
  href: string;
  title: JSX.Element;
  target?: string;
  children?: AnchorLinkItemProps[];
}

export interface AnchorProps extends ParentProps, SemanticProps<AnchorSlots> {
  items?: AnchorLinkItemProps[];
  direction?: "vertical" | "horizontal";
  affix?: boolean;
  bounds?: number;
  offsetTop?: number;
  targetOffset?: number;
  showInkInFixed?: boolean;
  getContainer?: () => HTMLElement | Window;
  getCurrentAnchor?: (activeLink: string) => string;
  replace?: boolean;
  onChange?: (currentActiveLink: string) => void;
  onClick?: (e: MouseEvent, link: { title: JSX.Element; href: string }) => void;
}

interface AnchorCtxValue {
  registerLink: (href: string, el: HTMLAnchorElement) => () => void;
  getActive: () => string;
  onLinkClick: (e: MouseEvent, item: { href: string; title: JSX.Element }) => void;
  prefix: () => string;
  isHorizontal: () => boolean;
  semantic: ReturnType<typeof resolveSemantic<AnchorSlots>>;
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
  const prefix = () => config().getPrefixCls("anchor");

  const [activeLink, setActiveLink] = createSignal("");
  const [inkReady, setInkReady] = createSignal(false);
  const [inkStyle, setInkStyle] = createSignal<JSX.CSSProperties>({ opacity: 0 });
  const linkRefs = new Map<string, HTMLAnchorElement>();
  let rootRef: HTMLDivElement | undefined;
  let animating = false;
  let animTimer: number | undefined;
  let rafId: number | undefined;

  const isHorizontal = () => props.direction === "horizontal";
  const showInk = () => isHorizontal() || props.affix !== false || Boolean(props.showInkInFixed);
  const allHrefs = createMemo(() => {
    if (props.items?.length) return flattenHrefs(props.items);
    return Array.from(linkRefs.keys());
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
    if (isHorizontal()) {
      const tx = lRect.left - rRect.left;
      setInkStyle({
        opacity: 1,
        width: `${lRect.width}px`,
        transform: `translateX(${tx}px)`,
      });
    } else {
      const ty = lRect.top - rRect.top + (lRect.height - 22) / 2;
      setInkStyle({
        opacity: 1,
        transform: `translateY(${ty}px)`,
      });
    }
    if (!inkReady()) {
      requestAnimationFrame(() => setInkReady(true));
    }
  };

  const computedInkStyle = createMemo<JSX.CSSProperties>(() => ({
    ...inkStyle(),
    transition: inkReady() ? undefined : "none",
  }));

  const scheduleInk = () => {
    if (rafId !== undefined) window.cancelAnimationFrame(rafId);
    rafId = window.requestAnimationFrame(() => {
      rafId = undefined;
      updateInk();
    });
  };

  const getScrollContainer = () => (props.getContainer ? props.getContainer() : window);

  const handleScroll = () => {
    if (!isBrowser || animating) return;
    const container = getScrollContainer();
    if (!container) return;
    const offset = props.targetOffset ?? props.offsetTop ?? 0;
    const bounds = props.bounds ?? 5;

    let bestHref = "";
    let bestTop = -Infinity;
    let firstExisting = "";

    for (const href of allHrefs()) {
      const id = href.replace(/^#/, "");
      if (!id) continue;
      const target = document.getElementById(id);
      if (!target) continue;
      if (!firstExisting) firstExisting = href;
      const rect = target.getBoundingClientRect();
      const containerTop =
        container === window ? 0 : (container as HTMLElement).getBoundingClientRect().top;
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

  // React to dynamic getContainer changes
  createEffect(
    () => (props.getContainer ? props.getContainer() : undefined),
    () => {
      if (!isBrowser) return;
      const container = getScrollContainer();
      if (!container) return;
      container.addEventListener("scroll", handleScroll, { passive: true });
      scheduleInk();
      return () => container.removeEventListener("scroll", handleScroll);
    }
  );

  onSettled(() => {
    if (!isBrowser) return;
    let ro: ResizeObserver | undefined;
    if (typeof ResizeObserver !== "undefined" && rootRef) {
      ro = new ResizeObserver(() => scheduleInk());
      ro.observe(rootRef);
    }
    const onResize = () => scheduleInk();
    window.addEventListener("resize", onResize);
    requestAnimationFrame(() => {
      handleScroll();
      updateInk();
    });
    return () => {
      ro?.disconnect();
      window.removeEventListener("resize", onResize);
      if (animTimer !== undefined) window.clearTimeout(animTimer);
      if (rafId !== undefined) window.cancelAnimationFrame(rafId);
    };
  });

  const handleLinkClick = (e: MouseEvent, item: { title: JSX.Element; href: string }) => {
    props.onClick?.(e, { title: item.title, href: item.href });
    const id = item.href.replace(/^#/, "");
    if (!isBrowser || !id) return;
    const prevEffective = currentActive();
    setActiveLink(item.href);
    const nextEffective = currentActive();
    if (nextEffective !== prevEffective) props.onChange?.(nextEffective);
    scheduleInk();

    const target = document.getElementById(id);
    if (!target) {
      if (props.replace && item.href.startsWith("#")) {
        e.preventDefault();
        window.history?.replaceState?.(null, "", item.href);
      }
      return;
    }
    e.preventDefault();

    animating = true;
    if (props.replace) {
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

    const behavior: ScrollBehavior = prefersReducedMotion() ? "auto" : "smooth";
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
        return (
          <div
            class={semantic.cls(
              "link",
              `${prefix()}-link`,
              isActive() && `${prefix()}-link-active`
            )}
            style={semantic.sty("link")}
          >
            <a
              ref={(el) => {
                const href = item().href;
                linkRefs.set(href, el);
                return () => {
                  if (linkRefs.get(href) === el) linkRefs.delete(href);
                };
              }}
              href={item().href}
              target={item().target}
              aria-current={isActive() ? "location" : undefined}
              class={semantic.cls("title", `${prefix()}-link-title`)}
              style={semantic.sty("title")}
              onClick={(e) => handleLinkClick(e, item())}
            >
              {item().title}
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
          props.affix !== false && `${prefix()}-affix`
        )}
        style={semantic.sty(
          "root",
          props.offsetTop !== undefined ? { top: `${props.offsetTop}px` } : undefined
        )}
        aria-label="Anchor navigation"
      >
        <div
          ref={(el) => {
            rootRef = el;
          }}
          class={cx(prefix(), isHorizontal() && `${prefix()}-horizontal`)}
        >
          <Show when={showInk()}>
            <span
              class={semantic.cls("indicator", `${prefix()}-ink`)}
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
    class?: string;
    style?: JSX.CSSProperties;
  }>
) {
  const ctx = useContext(AnchorContext);
  if (!ctx) return null;
  const isActive = () => ctx.getActive() === props.href;
  return (
    <div
      class={ctx.semantic.cls(
        "link",
        `${ctx.prefix()}-link`,
        isActive() && `${ctx.prefix()}-link-active`,
        props.class
      )}
      style={mergeStyle(ctx.semantic.sty("link"), props.style)}
    >
      <a
        ref={(el) => ctx.registerLink(props.href, el)}
        href={props.href}
        target={props.target}
        aria-current={isActive() ? "location" : undefined}
        class={ctx.semantic.cls("title", `${ctx.prefix()}-link-title`)}
        style={ctx.semantic.sty("title")}
        onClick={(e) => ctx.onLinkClick(e, { href: props.href, title: props.title })}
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
