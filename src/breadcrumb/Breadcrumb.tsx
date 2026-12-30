import {
  children as resolveChildren,
  createContext,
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
  isElement,
  isNullish,
  isString,
  markOverlayEscapeHandled,
  nextFrame,
  resolveSemantic,
} from "_utils/index";
import { ChevronDown } from "_icon";
import { useComponentConfig, useConfig } from "_hooks/useConfig";
import { useLocale } from "_hooks/useLocale";
import { Popup } from "../_internal/Popup";
import type { BreadcrumbItemType, BreadcrumbProps } from "./types";
import "./style/index.less";

interface BreadcrumbContextValue {
  prefix: () => string;
  semantic: ReturnType<typeof resolveSemantic<string>>;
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
  return isElement(node) && node.hasAttribute("data-s-breadcrumb-separator");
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
      .filter((node) => !isNullish(node) && node !== false && node !== true && node !== "")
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
  const isDropdownOpen = () => props.item.dropdownProps?.open ?? open();
  let triggerRef: HTMLSpanElement | undefined;
  let menuRef: HTMLUListElement | undefined;
  let cancelFocus: (() => void) | undefined;

  onSettled(() => () => {
    cancelFocus?.();
    cancelFocus = undefined;
  });

  const handleMenuKeyDown = (e: KeyboardEvent) => {
    if (e.key === "Escape") {
      e.preventDefault();
      e.stopPropagation();
      markOverlayEscapeHandled();
      setOpen(false);
      props.item.dropdownProps?.onOpenChange?.(false);
      triggerRef?.focus();
    } else if (
      e.key === "ArrowDown" ||
      e.key === "ArrowUp" ||
      e.key === "Home" ||
      e.key === "End"
    ) {
      const items = menuRef
        ? Array.from(menuRef.querySelectorAll<HTMLElement>('[role="menuitem"]:not(:disabled)'))
        : [];
      if (items.length === 0) return;
      e.preventDefault();
      if (e.key === "Home") {
        items[0]?.focus();
      } else if (e.key === "End") {
        items[items.length - 1]?.focus();
      } else {
        const idx = items.indexOf(document.activeElement as HTMLElement);
        const next =
          e.key === "ArrowDown"
            ? (idx + 1) % items.length
            : (idx - 1 + items.length) % items.length;
        items[next]?.focus();
      }
    }
  };

  return (
    <span class={`${props.prefix}-overlay-link`}>
      <Popup
        open={isDropdownOpen()}
        onOpenChange={(next) => {
          setOpen(next);
          props.item.dropdownProps?.onOpenChange?.(next);
        }}
        motion="slide"
        placement={props.item.dropdownProps?.placement ?? "bottomLeft"}
        trigger={props.item.dropdownProps?.trigger ?? ["hover", "click"]}
        arrow={props.item.dropdownProps?.arrow ?? false}
        offset={props.item.dropdownProps?.offset ?? 4}
        mouseEnterDelay={props.item.dropdownProps?.mouseEnterDelay ?? 0.05}
        mouseLeaveDelay={props.item.dropdownProps?.mouseLeaveDelay ?? 0.12}
        destroyOnHidden
        disabled={props.item.dropdownProps?.disabled || !props.item.menu?.items?.length}
        overlayClass={cx(`${props.prefix}-dropdown-portal`, props.item.dropdownProps?.overlayClass)}
        overlayStyle={props.item.dropdownProps?.overlayStyle}
        overlay={() => (
          <ul
            ref={(el) => {
              menuRef = el;
            }}
            class={`${props.prefix}-dropdown`}
            role="menu"
            onKeyDown={handleMenuKeyDown}
          >
            <For each={props.item.menu?.items ?? []}>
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
                          props.item.menu?.onClick?.({ key: m.key, item: m });
                          setOpen(false);
                          props.item.dropdownProps?.onOpenChange?.(false);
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
                        props.item.menu?.onClick?.({ key: m.key, item: m });
                        setOpen(false);
                        props.item.dropdownProps?.onOpenChange?.(false);
                      }}
                    >
                      {m.label}
                    </a>
                  </Show>
                </li>
              )}
            </For>
          </ul>
        )}
      >
        <span
          ref={(el) => {
            triggerRef = el;
          }}
          class={`${props.prefix}-overlay-trigger`}
          tabindex={0}
          aria-haspopup="menu"
          aria-expanded={isDropdownOpen() ? "true" : "false"}
          onKeyDown={(e) => {
            if (props.item.dropdownProps?.disabled) return;
            if (e.key === "Enter" || e.key === " " || e.key === "ArrowDown") {
              e.preventDefault();
              const wasOpen = isDropdownOpen();
              setOpen(true);
              if (!wasOpen) {
                props.item.dropdownProps?.onOpenChange?.(true);
              }
              cancelFocus?.();
              cancelFocus = nextFrame(() => {
                cancelFocus = undefined;
                menuRef?.querySelector<HTMLElement>('[role="menuitem"]:not(:disabled)')?.focus();
              }, 2);
            }
          }}
        >
          {props.content}
          <span
            class={cx(
              `${props.prefix}-overlay-caret`,
              isDropdownOpen() && `${props.prefix}-overlay-caret-open`
            )}
            aria-hidden="true"
          >
            {props.dropdownIcon ?? <ChevronDown size={12} />}
          </span>
        </span>
      </Popup>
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
  const separatorNode = () => props.separator ?? cfgPart()?.separator ?? "/";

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
            {(items) => {
              const itemsMeta = createMemo(() => {
                const list = items();
                let lastNonSepIndex = -1;
                for (let i = list.length - 1; i >= 0; i--) {
                  if (list[i].type !== "separator") {
                    lastNonSepIndex = i;
                    break;
                  }
                }
                const pathsByIndex: string[][] | undefined = props.itemRender
                  ? (() => {
                      const out: string[][] = [];
                      const acc: string[] = [];
                      for (let i = 0; i < list.length; i++) {
                        const cur = list[i];
                        if (cur.type !== "separator") {
                          acc.push(interpolateParams(cur.path ?? cur.href ?? "", props.params));
                        }
                        out.push(acc.slice());
                      }
                      return out;
                    })()
                  : undefined;
                return { lastNonSepIndex, pathsByIndex };
              });

              return (
                <For each={items()}>
                  {(item, index) => {
                    const isSep = () => item.type === "separator";
                    const isLast = () => index() === itemsMeta().lastNonSepIndex;
                    const showAutoSeparator = () =>
                      !isSep() &&
                      index() < items().length - 1 &&
                      items()[index() + 1]?.type !== "separator";
                    const paths = () => itemsMeta().pathsByIndex?.[index()] ?? [];
                    const resolvedTitle = () =>
                      isString(item.title)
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
                      if (href) {
                        return (
                          <a
                            href={href}
                            class={semantic.cls(
                              "link",
                              `${prefix()}-link`,
                              isLast() && `${prefix()}-link-current`
                            )}
                            style={semantic.sty("link")}
                            aria-current={isLast() ? "page" : undefined}
                            onClick={(e) => {
                              item.onClick?.(e);
                              props.onClickItem?.(item, e);
                            }}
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
                          onClick={(e) => {
                            item.onClick?.(e);
                            props.onClickItem?.(item, e);
                          }}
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
                                dropdownIcon={props.dropdownIcon ?? cfgPart()?.dropdownIcon}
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
              );
            }}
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
