import {
  createContext,
  createEffect,
  createMemo,
  createSignal,
  For,
  Show,
  untrack,
  useContext,
  type ParentProps,
} from "solid-js";
import type { JSX } from "@solidjs/web";
import { ChevronRightIcon, resolveSemantic, type SemanticProps } from "_utils/index";
import { useComponentConfig, useConfig } from "_hooks/useConfig";
import { useControlledState } from "_hooks/useControlledState";
import { normalizeSize } from "../config-provider/context";
import "./style/index.less";

export type CollapseSlots = "root" | "item" | "header" | "title" | "icon" | "extra" | "body";
export type CollapseCollapsibleType = "header" | "icon" | "disabled";

export interface CollapseItemType {
  key: string | number;
  label: JSX.Element;
  children?: JSX.Element;
  extra?: JSX.Element;
  showArrow?: boolean;
  collapsible?: CollapseCollapsibleType;
  class?: string;
  style?: JSX.CSSProperties;
}

export interface CollapseProps extends ParentProps, SemanticProps<CollapseSlots> {
  items?: CollapseItemType[];
  activeKey?: string | number | Array<string | number>;
  defaultActiveKey?: string | number | Array<string | number>;
  accordion?: boolean;
  bordered?: boolean;
  ghost?: boolean;
  size?: "small" | "middle" | "medium" | "large";
  expandIcon?: (panelProps: {
    isActive: boolean;
    collapsible?: CollapseCollapsibleType;
  }) => JSX.Element;
  expandIconPosition?: "start" | "end";
  collapsible?: CollapseCollapsibleType;
  destroyOnHidden?: boolean;
  /** Alias for destroyOnHidden (Antd v4/v5) */
  destroyInactivePanel?: boolean;
  onChange?: (keys: string | string[]) => void;
}

function normalizeKeys(val: string | number | Array<string | number> | undefined): string[] {
  if (val === undefined) return [];
  if (Array.isArray(val)) return val.map(String);
  return [String(val)];
}

let collapseSeq = 0;

interface CollapsePanelRegistry {
  register: (id: number, item: CollapseItemType) => void;
  unregister: (id: number) => void;
}

const CollapseContext = createContext<CollapsePanelRegistry>({
  register: () => {},
  unregister: () => {},
});

let panelSeq = 0;

export interface CollapsePanelProps extends ParentProps, SemanticProps<"root"> {
  key: string | number;
  header: JSX.Element;
  extra?: JSX.Element;
  showArrow?: boolean;
  collapsible?: CollapseCollapsibleType;
}

function CollapsePanel(props: CollapsePanelProps) {
  const ctx = useContext(CollapseContext);
  const id = ++panelSeq;

  createEffect(
    () => ({
      key: props.key,
      label: props.header,
      children: props.children,
      extra: props.extra,
      showArrow: props.showArrow,
      collapsible: props.collapsible,
      class: props.class,
      style: typeof props.style === "string" ? undefined : props.style,
    }),
    (item) => {
      ctx.register(id, item);
      return () => ctx.unregister(id);
    }
  );

  return null;
}

function CollapseBase(props: CollapseProps) {
  const config = useConfig();
  const cfgPart = useComponentConfig("collapse");
  const semantic = resolveSemantic(cfgPart, () => props);
  const prefix = () => config().getPrefixCls("collapse");
  const instanceId = ++collapseSeq;

  const [panelItems, setPanelItems] = createSignal<Array<{ id: number; item: CollapseItemType }>>(
    []
  );

  const registry: CollapsePanelRegistry = {
    register: (id, item) =>
      setPanelItems((prev) => {
        const idx = prev.findIndex((p) => p.id === id);
        if (idx === -1) return [...prev, { id, item }];
        const copy = [...prev];
        copy[idx] = { id, item };
        return copy;
      }),
    unregister: (id) => setPanelItems((prev) => prev.filter((p) => p.id !== id)),
  };

  const [activeKeys, setActiveKeys] = useControlledState<string[]>({
    value: () => (props.activeKey !== undefined ? normalizeKeys(props.activeKey) : undefined),
    defaultValue: untrack(() => normalizeKeys(props.defaultActiveKey)),
    onChange: (next) => {
      if (props.accordion) {
        props.onChange?.(next[0] ?? "");
      } else {
        props.onChange?.(next);
      }
    },
  });

  const bordered = () => props.bordered !== false && !props.ghost;
  const size = () => normalizeSize(props.size ?? config().componentSize);
  const iconPosition = () => props.expandIconPosition ?? "start";
  const destroyHidden = () => Boolean(props.destroyOnHidden || props.destroyInactivePanel);

  const toggleKey = (rawKey: string | number) => {
    const key = String(rawKey);
    const current = activeKeys();
    const exists = current.includes(key);
    let next: string[];
    if (props.accordion) {
      next = exists ? [] : [key];
    } else {
      next = exists ? current.filter((k) => k !== key) : [...current, key];
    }
    setActiveKeys(next);
  };

  const resolvedItems = createMemo(() =>
    props.items !== undefined ? props.items : panelItems().map((p) => p.item)
  );

  return (
    <CollapseContext value={registry}>
      <Show when={props.items === undefined}>
        <div style={{ display: "none" }}>{props.children}</div>
      </Show>
      <div
        class={semantic.cls(
          "root",
          prefix(),
          `${prefix()}-${size()}`,
          !bordered() && `${prefix()}-borderless`,
          props.ghost && `${prefix()}-ghost`,
          `${prefix()}-icon-position-${iconPosition()}`,
          config().direction === "rtl" && `${prefix()}-rtl`
        )}
        style={semantic.sty("root")}
      >
        <For each={resolvedItems()} keyed={(item) => String(item.key)}>
          {(item) => {
            const isActive = () => activeKeys().includes(String(item().key));
            const collapsible = () => item().collapsible ?? props.collapsible;
            const isDisabled = () => collapsible() === "disabled";
            const isIconOnly = () => collapsible() === "icon";
            const showArrow = () => item().showArrow !== false;
            const panelId = () => `${prefix()}-${instanceId}-content-${String(item().key)}`;
            let wrapperRef: HTMLDivElement | undefined;

            const onHeaderClick = () => {
              if (isDisabled() || isIconOnly()) return;
              toggleKey(item().key);
            };

            const onHeaderKeyDown = (e: KeyboardEvent) => {
              if (isDisabled() || isIconOnly()) return;
              if (e.target !== e.currentTarget) return;
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                toggleKey(item().key);
              }
            };

            const onIconClick = (e: MouseEvent) => {
              if (isDisabled()) return;
              if (isIconOnly()) {
                e.stopPropagation();
                toggleKey(item().key);
              }
            };

            const [contentMounted, setContentMounted] = createSignal(untrack(isActive));
            const [visualOpen, setVisualOpen] = createSignal(untrack(isActive));
            createEffect(
              () => isActive(),
              (open) => {
                if (open) {
                  if (destroyHidden() && !untrack(contentMounted)) {
                    setContentMounted(true);
                    const raf = requestAnimationFrame(() => {
                      void wrapperRef?.getBoundingClientRect();
                      if (untrack(isActive)) setVisualOpen(true);
                    });
                    return () => cancelAnimationFrame(raf);
                  }
                  setContentMounted(true);
                  setVisualOpen(true);
                } else {
                  setVisualOpen(false);
                  if (destroyHidden()) {
                    const t = window.setTimeout(() => {
                      if (!untrack(isActive)) setContentMounted(false);
                    }, 240);
                    return () => window.clearTimeout(t);
                  }
                }
              }
            );

            const renderIcon = () => (
              <Show when={showArrow()}>
                <span
                  class={semantic.cls(
                    "icon",
                    `${prefix()}-expand-icon`,
                    !props.expandIcon && isActive() && `${prefix()}-expand-icon-open`,
                    isIconOnly() && `${prefix()}-expand-icon-clickable`
                  )}
                  style={semantic.sty("icon")}
                  role={isIconOnly() ? "button" : undefined}
                  tabindex={isIconOnly() && !isDisabled() ? 0 : undefined}
                  aria-hidden={isIconOnly() ? undefined : "true"}
                  aria-label={
                    isIconOnly()
                      ? typeof item().label === "string"
                        ? (item().label as string)
                        : "Toggle panel"
                      : undefined
                  }
                  onClick={onIconClick}
                  onKeyDown={(e) => {
                    if (isIconOnly() && !isDisabled() && (e.key === "Enter" || e.key === " ")) {
                      e.preventDefault();
                      e.stopPropagation();
                      toggleKey(item().key);
                    }
                  }}
                >
                  <Show when={props.expandIcon} fallback={<ChevronRightIcon size={15} />}>
                    {props.expandIcon!({ isActive: isActive(), collapsible: collapsible() })}
                  </Show>
                </span>
              </Show>
            );

            return (
              <div
                class={semantic.cls(
                  "item",
                  `${prefix()}-item`,
                  isActive() && `${prefix()}-item-active`,
                  isDisabled() && `${prefix()}-item-disabled`,
                  isIconOnly() && `${prefix()}-item-collapsible-icon`,
                  item().class
                )}
                style={semantic.sty("item", item().style)}
              >
                <div
                  role="button"
                  tabindex={isDisabled() || isIconOnly() ? -1 : 0}
                  class={semantic.cls("header", `${prefix()}-header`)}
                  style={semantic.sty("header")}
                  aria-disabled={isDisabled() ? "true" : undefined}
                  aria-expanded={isActive() ? "true" : "false"}
                  aria-controls={panelId()}
                  onClick={onHeaderClick}
                  onKeyDown={onHeaderKeyDown}
                >
                  <Show when={iconPosition() === "start"}>{renderIcon()}</Show>
                  <span
                    class={semantic.cls("title", `${prefix()}-header-text`)}
                    style={semantic.sty("title")}
                  >
                    {item().label}
                  </span>
                  <Show when={item().extra !== undefined}>
                    <span
                      class={semantic.cls("extra", `${prefix()}-extra`)}
                      style={semantic.sty("extra")}
                      onClick={(e) => e.stopPropagation()}
                    >
                      {item().extra}
                    </span>
                  </Show>
                  <Show when={iconPosition() === "end"}>{renderIcon()}</Show>
                </div>

                <div
                  ref={(el) => {
                    wrapperRef = el;
                  }}
                  id={panelId()}
                  role="region"
                  inert={!isActive() ? true : undefined}
                  class={`${prefix()}-content-wrapper ${visualOpen() ? `${prefix()}-content-wrapper-open` : ""}`}
                >
                  <div class={`${prefix()}-content-inner`}>
                    <Show when={!destroyHidden() || contentMounted()}>
                      <div
                        class={semantic.cls("body", `${prefix()}-content-box`)}
                        style={semantic.sty("body")}
                      >
                        {item().children}
                      </div>
                    </Show>
                  </div>
                </div>
              </div>
            );
          }}
        </For>
      </div>
    </CollapseContext>
  );
}

export const Collapse = Object.assign(CollapseBase, { Panel: CollapsePanel });
export { CollapsePanel };
export default Collapse;
