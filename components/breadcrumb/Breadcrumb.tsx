import { createSignal, For, Show, type ParentProps } from "solid-js";
import type { JSX } from "@solidjs/web";
import { ChevronDownIcon, resolveSemantic, type SemanticProps } from "_utils/index";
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
  params?: Record<string, string | number>;
  itemRender?: (
    route: BreadcrumbItemType,
    params: Record<string, string | number>,
    routes: BreadcrumbItemType[],
    paths: string[]
  ) => JSX.Element;
}

function BreadcrumbItem(props: ParentProps<{ href?: string; class?: string; onClick?: (e: MouseEvent) => void }>) {
  const config = useConfig();
  const prefix = () => config().getPrefixCls("breadcrumb");
  return (
    <li class={`${prefix()}-item ${props.class ?? ""}`.trim()}>
      <Show
        when={props.href !== undefined}
        fallback={
          <span class={`${prefix()}-link`} onClick={(e) => props.onClick?.(e)}>
            {props.children}
          </span>
        }
      >
        <a href={props.href} class={`${prefix()}-link`} onClick={(e) => props.onClick?.(e)}>
          {props.children}
        </a>
      </Show>
    </li>
  );
}

function BreadcrumbSeparator(props: ParentProps<{ class?: string }>) {
  const config = useConfig();
  const prefix = () => config().getPrefixCls("breadcrumb");
  return (
    <li class={`${prefix()}-separator ${props.class ?? ""}`.trim()} aria-hidden="true">
      {props.children ?? "/"}
    </li>
  );
}

function BreadcrumbMenuNode(props: {
  item: BreadcrumbItemType;
  prefix: string;
  content: JSX.Element;
}) {
  const [open, setOpen] = createSignal(false);
  return (
    <span
      class={`${props.prefix}-overlay-link`}
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <span class={`${props.prefix}-overlay-trigger`} onClick={() => setOpen((v) => !v)}>
        {props.content}
        <ChevronDownIcon size={12} class={`${props.prefix}-overlay-caret`} />
      </span>
      <Show when={open() && props.item.menu?.items?.length}>
        <ul class={`${props.prefix}-dropdown`} role="menu">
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

  return (
    <nav
      class={semantic.cls(
        "root",
        prefix(),
        config().direction === "rtl" && `${prefix()}-rtl`
      )}
      style={semantic.sty("root")}
      aria-label={locale().label}
    >
      <ol class={semantic.cls("list", `${prefix()}-list`)} style={semantic.sty("list")}>
        <Show when={props.items} fallback={props.children}>
          {(items) => (
            <For each={items()}>
              {(item, index) => {
                const isLast = () => index() === items().length - 1;
                const paths = () =>
                  items()
                    .slice(0, index() + 1)
                    .map((r) => r.path ?? r.href ?? "");

                const baseContent = () => {
                  if (props.itemRender) {
                    return props.itemRender(item, props.params ?? {}, items(), paths());
                  }
                  if (item.href && !isLast()) {
                    return (
                      <a
                        href={item.href}
                        class={semantic.cls("link", `${prefix()}-link`)}
                        style={semantic.sty("link")}
                        onClick={(e) => item.onClick?.(e)}
                      >
                        {item.title}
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
                      {item.title}
                    </span>
                  );
                };

                return (
                  <>
                    <li
                      class={semantic.cls("item", `${prefix()}-item`, item.class)}
                      style={semantic.sty("item")}
                    >
                      <Show when={item.menu?.items?.length} fallback={baseContent()}>
                        <BreadcrumbMenuNode item={item} prefix={prefix()} content={baseContent()} />
                      </Show>
                    </li>
                    <Show when={!isLast()}>
                      <li
                        class={semantic.cls("separator", `${prefix()}-separator`)}
                        style={semantic.sty("separator")}
                        aria-hidden="true"
                      >
                        {separatorNode()}
                      </li>
                    </Show>
                  </>
                );
              }}
            </For>
          )}
        </Show>
      </ol>
    </nav>
  );
}

export const Breadcrumb = Object.assign(BreadcrumbBase, {
  Item: BreadcrumbItem,
  Separator: BreadcrumbSeparator,
});
export { BreadcrumbItem, BreadcrumbSeparator };
export default Breadcrumb;
