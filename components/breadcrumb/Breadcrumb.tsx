import {
  children as resolveChildren,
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
import { Portal, type JSX } from "@solidjs/web";
import { ChevronDownIcon, cx, isBrowser, resolveSemantic, type SemanticProps } from "_utils/index";
import { useComponentConfig, useConfig } from "_hooks/useConfig";
import { useLocale } from "_hooks/useLocale";
import "./style/index.less";

export type BreadcrumbSlots = "root" | "list" | "item" | "link" | "separator";

export interface BreadcrumbMenuItem {
  key?: string | number;
  label: JSX.Element;
  href?: string;
  disabled?: boolean;
  onClick?: () => void;
}

export interface BreadcrumbItemType {
  key?: string | number;
  type?: "separator";
  separator?: JSX.Element;
  title?: JSX.Element;
  href?: string;
  path?: string;
  class?: string;
  menu?: {
    items: BreadcrumbMenuItem[];
  };
  onClick?: (e: MouseEvent) => void;
}

export interface BreadcrumbProps extends ParentProps, SemanticProps<BreadcrumbSlots> {
  prefixCls?: string;
  items?: BreadcrumbItemType[];
  separator?: JSX.Element;
  dropdownIcon?: JSX.Element;
  params?: Record<string, string | number>;
  itemRender?: (
    route: BreadcrumbItemType,
    params: Record<string, string | number>,
    routes: BreadcrumbItemType[],
    paths: string[]
  ) => JSX.Element;
}

interface BreadcrumbContextValue {
  prefix: () => string;
  semantic: ReturnType<typeof resolveSemantic<BreadcrumbSlots>>;
  separator: () => JSX.Element;
}

const BreadcrumbContext = createContext<BreadcrumbContextValue | null>(null);

function interpolateParams(text: string, params?: Record<string, string | number>): string {
  if (!params) return text;
  return text.replace(/:([A-Za-z0-9_]+)/g, (match, key: string) =>
    Object.prototype.hasOwnProperty.call(params, key) ? String(params[key]) : match
  );
}

function isSeparatorNode(node: unknown): boolean {
  if (typeof Element !== "undefined" && node instanceof Element) {
    return node.hasAttribute("data-s-breadcrumb-separator");
  }
  return false;
}

function BreadcrumbItem(
  props: ParentProps<{ href?: string; class?: string; onClick?: (e: MouseEvent) => void }>
) {
  const config = useConfig();
  const ctx = useContext(BreadcrumbContext);
  const prefix = () => ctx?.prefix() ?? config().getPrefixCls("breadcrumb");
  return (
    <li
      class={
        ctx
          ? ctx.semantic.cls("item", `${prefix()}-item`, props.class)
          : cx(`${prefix()}-item`, props.class)
      }
      style={ctx?.semantic.sty("item")}
    >
      <Show
        when={props.href !== undefined}
        fallback={
          <span
            class={ctx ? ctx.semantic.cls("link", `${prefix()}-link`) : `${prefix()}-link`}
            style={ctx?.semantic.sty("link")}
            onClick={(e) => props.onClick?.(e)}
          >
            {props.children}
          </span>
        }
      >
        <a
          href={props.href}
          class={ctx ? ctx.semantic.cls("link", `${prefix()}-link`) : `${prefix()}-link`}
          style={ctx?.semantic.sty("link")}
          onClick={(e) => props.onClick?.(e)}
        >
          {props.children}
        </a>
      </Show>
    </li>
  );
}

function BreadcrumbSeparator(props: ParentProps<{ class?: string }>) {
  const config = useConfig();
  const ctx = useContext(BreadcrumbContext);
  const prefix = () => ctx?.prefix() ?? config().getPrefixCls("breadcrumb");
  return (
    <li
      data-s-breadcrumb-separator="true"
      class={
        ctx
          ? ctx.semantic.cls("separator", `${prefix()}-separator`, props.class)
          : cx(`${prefix()}-separator`, props.class)
      }
      style={ctx?.semantic.sty("separator")}
      aria-hidden="true"
    >
      {props.children ?? ctx?.separator() ?? "/"}
    </li>
  );
}

function BreadcrumbDeclarativeChildren(props: ParentProps) {
  const config = useConfig();
  const ctx = useContext(BreadcrumbContext);
  const resolved = resolveChildren(() => props.children);
  const list = createMemo(() =>
    resolved
      .toArray()
      .filter(
        (node) =>
          node !== null && node !== undefined && node !== false && node !== true && node !== ""
      )
  );

  return (
    <For each={list()}>
      {(child, idx) => (
        <>
          {child}
          <Show
            when={
              !isSeparatorNode(child) &&
              idx() < list().length - 1 &&
              !isSeparatorNode(list()[idx() + 1])
            }
          >
            <li
              class={
                ctx
                  ? ctx.semantic.cls("separator", `${ctx.prefix()}-separator`)
                  : `${config().getPrefixCls("breadcrumb")}-separator`
              }
              style={ctx?.semantic.sty("separator")}
              aria-hidden="true"
            >
              {ctx?.separator() ?? "/"}
            </li>
          </Show>
        </>
      )}
    </For>
  );
}

function BreadcrumbMenuNode(props: {
  item: BreadcrumbItemType;
  prefix: string;
  content: JSX.Element;
  dropdownIcon?: JSX.Element;
}) {
  const [open, setOpen] = createSignal(false);
  const [pos, setPos] = createSignal<{ top: number; left: number }>({ top: 0, left: 0 });
  let triggerRef: HTMLSpanElement | undefined;
  let menuRef: HTMLUListElement | undefined;
  let closeTimer: number | undefined;
  let openedByHover = false;

  const cancelClose = () => {
    if (closeTimer !== undefined) {
      window.clearTimeout(closeTimer);
      closeTimer = undefined;
    }
  };

  const scheduleClose = () => {
    cancelClose();
    closeTimer = window.setTimeout(() => setOpen(false), 120);
  };

  const updatePosition = () => {
    if (!isBrowser || !triggerRef) return;
    const rect = triggerRef.getBoundingClientRect();
    const measuredH =
      menuRef?.getBoundingClientRect().height ||
      Math.min(260, (props.item.menu?.items.length ?? 3) * 34 + 12);
    const measuredW = menuRef?.getBoundingClientRect().width || 160;
    const spaceBelow = window.innerHeight - rect.bottom;
    const top =
      spaceBelow < measuredH && rect.top > measuredH ? rect.top - measuredH - 4 : rect.bottom + 4;
    const left = Math.max(8, Math.min(rect.left - 4, window.innerWidth - measuredW - 8));
    setPos({ top, left });
  };

  const openMenu = (viaHover = false) => {
    cancelClose();
    if (!open()) openedByHover = viaHover;
    else if (!viaHover) openedByHover = false;
    setOpen(true);
    requestAnimationFrame(() => updatePosition());
  };

  createEffect(
    () => open(),
    (isOpen) => {
      if (!isBrowser || !isOpen) return;
      const onDocClick = (e: MouseEvent) => {
        const target = e.target as Node;
        if (triggerRef?.contains(target) || menuRef?.contains(target)) return;
        setOpen(false);
      };
      const onKey = (e: KeyboardEvent) => {
        if (e.key === "Escape") {
          setOpen(false);
          triggerRef?.querySelector<HTMLElement>(`.${props.prefix}-overlay-trigger`)?.focus();
        } else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
          const items = menuRef
            ? Array.from(menuRef.querySelectorAll<HTMLElement>('[role="menuitem"]:not(:disabled)'))
            : [];
          if (items.length === 0) return;
          e.preventDefault();
          const idx = items.indexOf(document.activeElement as HTMLElement);
          const next =
            e.key === "ArrowDown"
              ? (idx + 1) % items.length
              : (idx - 1 + items.length) % items.length;
          items[next]?.focus();
        }
      };
      const onScroll = () => updatePosition();
      document.addEventListener("mousedown", onDocClick);
      document.addEventListener("keydown", onKey);
      window.addEventListener("scroll", onScroll, true);
      window.addEventListener("resize", onScroll);
      return () => {
        cancelClose();
        document.removeEventListener("mousedown", onDocClick);
        document.removeEventListener("keydown", onKey);
        window.removeEventListener("scroll", onScroll, true);
        window.removeEventListener("resize", onScroll);
      };
    }
  );

  onSettled(() => () => cancelClose());

  return (
    <span
      ref={triggerRef}
      class={`${props.prefix}-overlay-link`}
      onMouseEnter={() => openMenu(true)}
      onMouseLeave={scheduleClose}
    >
      <span
        class={`${props.prefix}-overlay-trigger`}
        tabindex={0}
        aria-haspopup="menu"
        aria-expanded={open() ? "true" : "false"}
        onClick={() => {
          if (open() && !openedByHover) {
            setOpen(false);
          } else {
            openMenu(false);
          }
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " " || e.key === "ArrowDown") {
            e.preventDefault();
            openMenu(false);
            requestAnimationFrame(() => {
              menuRef?.querySelector<HTMLElement>('[role="menuitem"]:not(:disabled)')?.focus();
            });
          }
        }}
      >
        {props.content}
        <span
          class={cx(
            `${props.prefix}-overlay-caret`,
            open() && `${props.prefix}-overlay-caret-open`
          )}
          aria-hidden="true"
        >
          {props.dropdownIcon ?? <ChevronDownIcon size={12} />}
        </span>
      </span>
      <Show when={open() && props.item.menu?.items?.length}>
        <Portal>
          <ul
            ref={menuRef}
            class={`${props.prefix}-dropdown ${props.prefix}-dropdown-portal`}
            style={{ top: `${pos().top}px`, left: `${pos().left}px` }}
            role="menu"
            onMouseEnter={cancelClose}
            onMouseLeave={scheduleClose}
          >
            <For each={props.item.menu!.items}>
              {(m) => (
                <li role="none">
                  <Show
                    when={m.href && !m.disabled}
                    fallback={
                      <button
                        type="button"
                        role="menuitem"
                        disabled={m.disabled}
                        class={`${props.prefix}-dropdown-item`}
                        onClick={() => {
                          if (m.disabled) return;
                          m.onClick?.();
                          setOpen(false);
                        }}
                      >
                        {m.label}
                      </button>
                    }
                  >
                    <a
                      href={m.href}
                      role="menuitem"
                      class={`${props.prefix}-dropdown-item`}
                      onClick={() => {
                        m.onClick?.();
                        setOpen(false);
                      }}
                    >
                      {m.label}
                    </a>
                  </Show>
                </li>
              )}
            </For>
          </ul>
        </Portal>
      </Show>
    </span>
  );
}

function BreadcrumbBase(props: BreadcrumbProps) {
  const config = useConfig();
  const cfgPart = useComponentConfig("breadcrumb");
  const locale = useLocale("Breadcrumb");
  const semantic = resolveSemantic(cfgPart, () => props);
  const prefix = () => config().getPrefixCls("breadcrumb", props.prefixCls);

  // Authentic Ant Design 5 default separator is "/"
  const separatorNode = () => props.separator ?? "/";

  const ctxVal: BreadcrumbContextValue = {
    prefix,
    semantic,
    separator: separatorNode,
  };

  return (
    <BreadcrumbContext value={ctxVal}>
      <nav
        class={semantic.cls("root", prefix(), config().direction === "rtl" && `${prefix()}-rtl`)}
        style={semantic.sty("root")}
        aria-label={locale().label}
      >
        <ol class={semantic.cls("list", `${prefix()}-list`)} style={semantic.sty("list")}>
          <Show
            when={props.items}
            fallback={
              <BreadcrumbDeclarativeChildren>{props.children}</BreadcrumbDeclarativeChildren>
            }
          >
            {(items) => (
              <For each={items()}>
                {(item, index) => {
                  const isSep = () => item.type === "separator";
                  const isLast = () =>
                    !items()
                      .slice(index() + 1)
                      .some((x) => x.type !== "separator");
                  const showAutoSeparator = () =>
                    !isSep() &&
                    index() < items().length - 1 &&
                    items()[index() + 1]?.type !== "separator";
                  const paths = () =>
                    items()
                      .slice(0, index() + 1)
                      .filter((r) => r.type !== "separator")
                      .map((r) => interpolateParams(r.path ?? r.href ?? "", props.params));
                  const resolvedTitle = () =>
                    typeof item.title === "string"
                      ? interpolateParams(item.title, props.params)
                      : item.title;
                  const resolvedHref = () =>
                    item.href !== undefined
                      ? interpolateParams(item.href, props.params)
                      : undefined;

                  const baseContent = () => {
                    if (props.itemRender) {
                      return props.itemRender(item, props.params ?? {}, items(), paths());
                    }
                    const href = resolvedHref();
                    if (href && !isLast()) {
                      return (
                        <a
                          href={href}
                          class={semantic.cls("link", `${prefix()}-link`)}
                          style={semantic.sty("link")}
                          onClick={(e) => item.onClick?.(e)}
                        >
                          {resolvedTitle()}
                        </a>
                      );
                    }
                    return (
                      <span
                        class={semantic.cls(
                          "link",
                          `${prefix()}-link`,
                          isLast() && `${prefix()}-link-current`
                        )}
                        style={semantic.sty("link")}
                        aria-current={isLast() ? "page" : undefined}
                        onClick={(e) => item.onClick?.(e)}
                      >
                        {resolvedTitle()}
                      </span>
                    );
                  };

                  return (
                    <Show
                      when={!isSep()}
                      fallback={
                        <li
                          class={semantic.cls("separator", `${prefix()}-separator`, item.class)}
                          style={semantic.sty("separator")}
                          aria-hidden="true"
                        >
                          {item.separator ?? separatorNode()}
                        </li>
                      }
                    >
                      <>
                        <li
                          class={semantic.cls("item", `${prefix()}-item`, item.class)}
                          style={semantic.sty("item")}
                        >
                          <Show when={item.menu?.items?.length} fallback={baseContent()}>
                            <BreadcrumbMenuNode
                              item={item}
                              prefix={prefix()}
                              content={baseContent()}
                              dropdownIcon={props.dropdownIcon}
                            />
                          </Show>
                        </li>
                        <Show when={showAutoSeparator()}>
                          <li
                            class={semantic.cls("separator", `${prefix()}-separator`)}
                            style={semantic.sty("separator")}
                            aria-hidden="true"
                          >
                            {separatorNode()}
                          </li>
                        </Show>
                      </>
                    </Show>
                  );
                }}
              </For>
            )}
          </Show>
        </ol>
      </nav>
    </BreadcrumbContext>
  );
}

export const Breadcrumb = Object.assign(BreadcrumbBase, {
  Item: BreadcrumbItem,
  Separator: BreadcrumbSeparator,
});
export { BreadcrumbItem, BreadcrumbSeparator };
export default Breadcrumb;
