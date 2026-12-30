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
} from "solid-js";
import { isArray, isString, prefersReducedMotion, resolveSemantic } from "_utils/index";
import { ChevronRight } from "_icon";
import { useComponentConfig, useConfig } from "_hooks/useConfig";
import { useControlledState } from "_hooks/useControlledState";
import { useLocale } from "_hooks/useLocale";
import { normalizeSize } from "../config-provider/context";
import type { CollapseItemType, CollapsePanelProps, CollapseProps } from "./types";
import "./style/index.less";

function normalizeKeys(val: string | number | Array<string | number> | undefined): string[] {
  if (val === undefined) return [];
  if (isArray(val)) return val.map(String);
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

function CollapsePanel(props: CollapsePanelProps) {
  const ctx = useContext(CollapseContext);
  const id = ++panelSeq;

  createEffect(
    () => ({
      key: props.key,
      label: props.header ?? props.label,
      children: props.content ?? props.children,
      extra: props.extra,
      showArrow: props.showArrow,
      forceRender: props.forceRender,
      collapsible: props.collapsible,
      class: props.class,
      style: isString(props.style) ? undefined : props.style,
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
  const locale = useLocale("Collapse");
  const semantic = resolveSemantic(cfgPart, () => props);
  const prefix = () => config().getPrefixCls("collapse", props.prefixCls);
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

  const clampKeys = (val: string | number | Array<string | number> | undefined) => {
    const keys = normalizeKeys(val);
    return props.accordion ? keys.slice(0, 1) : keys;
  };

  const [activeKeys, setActiveKeys] = useControlledState<string[]>({
    value: () => (props.activeKey !== undefined ? clampKeys(props.activeKey) : undefined),
    defaultValue: untrack(() => clampKeys(props.defaultActiveKey)),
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
  const iconPosition = () => props.expandIconPlacement ?? props.expandIconPosition ?? "start";
  const effectiveExpandIcon = () => props.expandIcon ?? cfgPart()?.expandIcon;
  const destroyHidden = () => Boolean(props.destroyOnHidden || props.destroyInactivePanel);

  const activeKeySet = createMemo(() => new Set(activeKeys()));

  const toggleKey = (rawKey: string | number) => {
    const key = String(rawKey);
    const current = activeKeys();
    const exists = activeKeySet().has(key);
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
          `${prefix()}-icon-placement-${iconPosition()}`,
          config().direction === "rtl" && `${prefix()}-rtl`
        )}
        style={semantic.sty("root")}
      >
        <For each={resolvedItems()} keyed={(item) => String(item.key)}>
          {(item, index) => {
            const isActive = createMemo(() => activeKeySet().has(String(item().key)));
            const collapsible = () => item().collapsible ?? props.collapsible;
            const isDisabled = () => collapsible() === "disabled";
            const isIconOnly = () => collapsible() === "icon";
            const isHeaderTextOnly = () => collapsible() === "header";
            const isIconToggle = () => isIconOnly() || isHeaderTextOnly();
            const showArrow = () => item().showArrow !== false;
            const itemForceRender = () => Boolean(item().forceRender);
            const resolvedLabel = () =>
              props.labelRender
                ? props.labelRender({ item: item(), index: index() })
                : item().label;
            const resolvedContent = () =>
              props.contentRender
                ? props.contentRender({ item: item(), index: index() })
                : (item().content ?? item().children);
            const headerId = () => `${prefix()}-${instanceId}-header-${String(item().key)}`;
            const panelId = () => `${prefix()}-${instanceId}-content-${String(item().key)}`;
            let wrapperRef: HTMLDivElement | undefined;
            onSettled(() => () => {
              wrapperRef = undefined;
            });

            const onHeaderClick = () => {
              if (isDisabled() || isIconOnly() || isHeaderTextOnly()) return;
              toggleKey(item().key);
            };

            const onHeaderKeyDown = (e: KeyboardEvent) => {
              if (isDisabled() || isIconOnly() || isHeaderTextOnly()) return;
              if (e.target !== e.currentTarget) return;
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                toggleKey(item().key);
              }
            };

            const onIconClick = (e: MouseEvent) => {
              if (isDisabled()) return;
              if (isIconToggle()) {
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
                  if (untrack(destroyHidden) && !untrack(contentMounted)) {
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
                  if (untrack(destroyHidden)) {
                    if (prefersReducedMotion() || wrapperRef?.closest('[data-motion="off"]')) {
                      setContentMounted(false);
                      return;
                    }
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
                    !effectiveExpandIcon() && `${prefix()}-expand-icon-default`,
                    !effectiveExpandIcon() && isActive() && `${prefix()}-expand-icon-open`,
                    isIconToggle() && `${prefix()}-expand-icon-clickable`
                  )}
                  style={semantic.sty("icon")}
                  role={isIconToggle() ? "button" : undefined}
                  tabindex={isIconToggle() && !isDisabled() ? 0 : undefined}
                  aria-hidden={isIconToggle() ? undefined : "true"}
                  aria-expanded={isIconToggle() ? (isActive() ? "true" : "false") : undefined}
                  aria-controls={isIconToggle() ? panelId() : undefined}
                  aria-label={
                    isIconToggle()
                      ? isString(item().label)
                        ? (item().label as string)
                        : isActive()
                          ? locale().collapse
                          : locale().expand
                      : undefined
                  }
                  onClick={onIconClick}
                  onKeyDown={(e) => {
                    if (isIconToggle() && !isDisabled() && (e.key === "Enter" || e.key === " ")) {
                      e.preventDefault();
                      e.stopPropagation();
                      toggleKey(item().key);
                    }
                  }}
                >
                  <Show when={effectiveExpandIcon()} fallback={<ChevronRight size={12} />}>
                    {effectiveExpandIcon()!({ isActive: isActive(), collapsible: collapsible() })}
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
                  isHeaderTextOnly() && `${prefix()}-item-collapsible-header`,
                  item().class,
                  item().classes?.item
                )}
                style={semantic.sty("item", item().style, item().styles?.item)}
              >
                <div
                  id={headerId()}
                  role={isIconToggle() ? undefined : "button"}
                  tabindex={isIconToggle() ? undefined : isDisabled() ? -1 : 0}
                  class={semantic.cls("header", `${prefix()}-header`, item().classes?.header)}
                  style={semantic.sty("header", item().styles?.header)}
                  aria-disabled={isDisabled() ? "true" : undefined}
                  aria-expanded={isIconToggle() ? undefined : isActive() ? "true" : "false"}
                  aria-controls={isIconToggle() ? undefined : panelId()}
                  onClick={onHeaderClick}
                  onKeyDown={onHeaderKeyDown}
                >
                  <Show when={iconPosition() === "start"}>{renderIcon()}</Show>
                  <span
                    class={semantic.cls("title", `${prefix()}-header-text`, item().classes?.title)}
                    style={semantic.sty("title", item().styles?.title)}
                    role={isHeaderTextOnly() ? "button" : undefined}
                    tabindex={isHeaderTextOnly() && !isDisabled() ? 0 : undefined}
                    aria-expanded={isHeaderTextOnly() ? (isActive() ? "true" : "false") : undefined}
                    aria-controls={isHeaderTextOnly() ? panelId() : undefined}
                    onClick={(e) => {
                      if (isHeaderTextOnly() && !isDisabled()) {
                        e.stopPropagation();
                        toggleKey(item().key);
                      }
                    }}
                    onKeyDown={(e) => {
                      if (
                        isHeaderTextOnly() &&
                        !isDisabled() &&
                        (e.key === "Enter" || e.key === " ")
                      ) {
                        e.preventDefault();
                        e.stopPropagation();
                        toggleKey(item().key);
                      }
                    }}
                  >
                    {resolvedLabel()}
                  </span>
                  <Show when={item().extra !== undefined}>
                    <span
                      class={semantic.cls("extra", `${prefix()}-extra`, item().classes?.extra)}
                      style={semantic.sty("extra", item().styles?.extra)}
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
                  aria-labelledby={headerId()}
                  inert={!isActive() ? true : undefined}
                  class={`${prefix()}-content-wrapper ${visualOpen() ? `${prefix()}-content-wrapper-open` : ""}`}
                >
                  <div class={`${prefix()}-content-inner`}>
                    <Show when={itemForceRender() || !destroyHidden() || contentMounted()}>
                      <div
                        class={semantic.cls(
                          "body",
                          `${prefix()}-content-box`,
                          item().classes?.body
                        )}
                        style={semantic.sty("body", item().styles?.body)}
                      >
                        {resolvedContent()}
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
