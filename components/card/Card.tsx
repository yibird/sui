import {
  createEffect,
  createMemo,
  createSignal,
  For,
  onSettled,
  Show,
  untrack,
  type ParentProps,
} from "solid-js";
import type { JSX } from "@solidjs/web";
import { resolveSemantic, type SemanticProps } from "_utils/index";
import { useComponentConfig, useConfig } from "_hooks/useConfig";
import { useControlledState } from "_hooks/useControlledState";
import { useResizeObserver } from "_hooks/useResizeObserver";
import "./style/index.less";

export type CardSlots =
  | "root"
  | "header"
  | "title"
  | "extra"
  | "cover"
  | "body"
  | "actions"
  | "tabs";

export interface CardTabListType {
  key: string;
  label: JSX.Element;
  disabled?: boolean;
}

export type CardTabBarExtraContent = JSX.Element | { left?: JSX.Element; right?: JSX.Element };

export interface CardProps extends ParentProps, SemanticProps<CardSlots> {
  title?: JSX.Element;
  extra?: JSX.Element;
  cover?: JSX.Element;
  actions?: JSX.Element[];
  size?: "default" | "medium" | "small";
  variant?: "outlined" | "borderless";
  bordered?: boolean;
  hoverable?: boolean;
  loading?: boolean;
  type?: "inner";
  tabList?: CardTabListType[];
  activeTabKey?: string;
  defaultActiveTabKey?: string;
  tabBarExtraContent?: CardTabBarExtraContent;
  onTabChange?: (key: string) => void;
}

function isTabBarExtraPair(
  val: CardTabBarExtraContent | undefined
): val is { left?: JSX.Element; right?: JSX.Element } {
  return (
    typeof val === "object" &&
    val !== null &&
    !Array.isArray(val) &&
    !(typeof Node !== "undefined" && val instanceof Node) &&
    ("left" in val || "right" in val)
  );
}

export interface CardMetaProps extends SemanticProps<
  "root" | "avatar" | "detail" | "title" | "description"
> {
  avatar?: JSX.Element;
  title?: JSX.Element;
  description?: JSX.Element;
}

export interface CardGridProps extends ParentProps, SemanticProps<"root"> {
  hoverable?: boolean;
}

function CardBase(props: CardProps) {
  const config = useConfig();
  const cfgPart = useComponentConfig("card");
  const semantic = resolveSemantic(cfgPart, () => props);
  const prefix = () => config().getPrefixCls("card");

  const [activeTab, setActiveTab] = useControlledState<string>({
    value: () => props.activeTabKey,
    defaultValue: untrack(() => props.defaultActiveTabKey ?? props.tabList?.[0]?.key ?? ""),
    onChange: (k) => props.onTabChange?.(k),
  });

  const [tabsListEl, setTabsListEl] = createSignal<HTMLDivElement | null>(null);
  const [inkRect, setInkRect] = createSignal({ left: 0, width: 0, ready: false, animate: false });
  const tabRefs = new Map<string, HTMLButtonElement>();
  let hasMeasuredInk = false;

  const updateInkBar = (key?: string) => {
    const targetKey = key !== undefined ? key : untrack(activeTab);
    const el = tabRefs.get(targetKey);
    if (!el) {
      hasMeasuredInk = false;
      setInkRect((prev) => ({ ...prev, ready: false, animate: false }));
      return;
    }
    const left = el.offsetLeft;
    const width = el.offsetWidth;
    const hasSize = width > 0;
    const prev = untrack(inkRect);
    const sameRect = prev.ready === hasSize && prev.left === left && prev.width === width;
    const shouldAnimate = hasMeasuredInk && hasSize;
    if (sameRect && prev.animate === shouldAnimate) return;
    if (hasSize) hasMeasuredInk = true;
    setInkRect({ left, width, ready: hasSize, animate: shouldAnimate });
  };

  const variant = () => (props.bordered === false ? "borderless" : (props.variant ?? "outlined"));
  const size = () => props.size ?? "default";
  const hasHeader = () =>
    props.title !== undefined ||
    props.extra !== undefined ||
    Boolean(props.tabList && props.tabList.length > 0);

  createEffect(
    () => ({
      tab: activeTab(),
      keys: (props.tabList ?? []).map((t) => t.key).join("|"),
      size: size(),
      dir: config().direction,
      extra: Boolean(props.tabBarExtraContent),
    }),
    ({ tab }) => {
      updateInkBar(tab);
      const raf = requestAnimationFrame(() => updateInkBar(tab));
      return () => cancelAnimationFrame(raf);
    }
  );

  createEffect(
    () => (props.tabList ?? []).map((t) => t.key),
    (keys) => {
      const keep = new Set(keys);
      for (const k of tabRefs.keys()) {
        if (!keep.has(k)) tabRefs.delete(k);
      }
    }
  );

  useResizeObserver(tabsListEl, () => updateInkBar());
  onSettled(() => {
    updateInkBar();
    return () => tabRefs.clear();
  });

  const actionEntries = createMemo(() =>
    (props.actions ?? []).map((node, idx) => ({ key: idx, node }))
  );

  return (
    <div
      class={semantic.cls(
        "root",
        prefix(),
        `${prefix()}-${variant()}`,
        size() === "small" && `${prefix()}-small`,
        props.type === "inner" && `${prefix()}-type-inner`,
        props.hoverable && `${prefix()}-hoverable`
      )}
      style={semantic.sty("root")}
    >
      <Show when={hasHeader()}>
        <div
          class={semantic.cls(
            "header",
            `${prefix()}-head`,
            props.tabList && props.tabList.length > 0 && `${prefix()}-head-with-tabs`
          )}
          style={semantic.sty("header")}
        >
          <Show when={props.title !== undefined || props.extra !== undefined}>
            <div class={`${prefix()}-head-wrapper`}>
              <Show when={props.title !== undefined}>
                <div
                  class={semantic.cls("title", `${prefix()}-head-title`)}
                  style={semantic.sty("title")}
                >
                  {props.title}
                </div>
              </Show>
              <Show when={props.extra !== undefined}>
                <div
                  class={semantic.cls("extra", `${prefix()}-extra`)}
                  style={semantic.sty("extra")}
                >
                  {props.extra}
                </div>
              </Show>
            </div>
          </Show>
          <Show when={props.tabList && props.tabList.length > 0}>
            <div
              class={semantic.cls("tabs", `${prefix()}-tabs`)}
              style={semantic.sty("tabs")}
              role="tablist"
            >
              <Show
                when={
                  isTabBarExtraPair(props.tabBarExtraContent) &&
                  props.tabBarExtraContent.left !== undefined
                }
              >
                <div class={`${prefix()}-tabs-extra ${prefix()}-tabs-extra-left`}>
                  {(props.tabBarExtraContent as { left?: JSX.Element }).left}
                </div>
              </Show>
              <div ref={setTabsListEl} class={`${prefix()}-tabs-list`}>
                <For each={props.tabList} keyed={(tab) => tab.key}>
                  {(tab) => (
                    <button
                      ref={(el) => {
                        tabRefs.set(tab().key, el);
                      }}
                      type="button"
                      role="tab"
                      disabled={tab().disabled}
                      aria-selected={activeTab() === tab().key ? "true" : "false"}
                      class={`${prefix()}-tab-item ${activeTab() === tab().key ? `${prefix()}-tab-item-active` : ""}`}
                      onClick={() => {
                        if (!tab().disabled) setActiveTab(tab().key);
                      }}
                    >
                      {tab().label}
                    </button>
                  )}
                </For>
                <div
                  class={`${prefix()}-tabs-ink-bar`}
                  aria-hidden="true"
                  style={{
                    opacity: inkRect().ready ? 1 : 0,
                    width: `${inkRect().width}px`,
                    transform: `translateX(${inkRect().left}px)`,
                    transition: inkRect().animate ? undefined : "none",
                  }}
                />
              </div>
              <Show
                when={
                  isTabBarExtraPair(props.tabBarExtraContent)
                    ? props.tabBarExtraContent.right !== undefined
                    : props.tabBarExtraContent !== undefined
                }
              >
                <div class={`${prefix()}-tabs-extra ${prefix()}-tabs-extra-right`}>
                  {isTabBarExtraPair(props.tabBarExtraContent)
                    ? props.tabBarExtraContent.right
                    : props.tabBarExtraContent}
                </div>
              </Show>
            </div>
          </Show>
        </div>
      </Show>

      <Show when={props.cover !== undefined}>
        <div class={semantic.cls("cover", `${prefix()}-cover`)} style={semantic.sty("cover")}>
          {props.cover}
        </div>
      </Show>

      <div class={semantic.cls("body", `${prefix()}-body`)} style={semantic.sty("body")}>
        <Show
          when={!props.loading}
          fallback={
            <div class={`${prefix()}-loading-content`} aria-busy="true">
              <div class={`${prefix()}-skeleton-line`} style={{ width: "42%" }} />
              <div class={`${prefix()}-skeleton-line`} style={{ width: "92%" }} />
              <div class={`${prefix()}-skeleton-line`} style={{ width: "76%" }} />
              <div class={`${prefix()}-skeleton-line`} style={{ width: "60%" }} />
            </div>
          }
        >
          {props.children}
        </Show>
      </div>

      <Show when={props.actions && props.actions.length > 0}>
        <ul class={semantic.cls("actions", `${prefix()}-actions`)} style={semantic.sty("actions")}>
          <For each={actionEntries()} keyed={(entry) => entry.key}>
            {(entry) => <li class={`${prefix()}-action-item`}>{entry().node}</li>}
          </For>
        </ul>
      </Show>
    </div>
  );
}

function CardMeta(props: CardMetaProps) {
  const config = useConfig();
  const semantic = resolveSemantic(
    () => undefined,
    () => props
  );
  const prefix = () => config().getPrefixCls("card-meta");

  return (
    <div class={semantic.cls("root", prefix())} style={semantic.sty("root")}>
      <Show when={props.avatar !== undefined}>
        <div class={semantic.cls("avatar", `${prefix()}-avatar`)} style={semantic.sty("avatar")}>
          {props.avatar}
        </div>
      </Show>
      <div class={semantic.cls("detail", `${prefix()}-detail`)} style={semantic.sty("detail")}>
        <Show when={props.title !== undefined}>
          <div class={semantic.cls("title", `${prefix()}-title`)} style={semantic.sty("title")}>
            {props.title}
          </div>
        </Show>
        <Show when={props.description !== undefined}>
          <div
            class={semantic.cls("description", `${prefix()}-description`)}
            style={semantic.sty("description")}
          >
            {props.description}
          </div>
        </Show>
      </div>
    </div>
  );
}

function CardGrid(props: CardGridProps) {
  const config = useConfig();
  const semantic = resolveSemantic(
    () => undefined,
    () => props
  );
  const prefix = () => config().getPrefixCls("card-grid");

  return (
    <div
      class={semantic.cls("root", prefix(), props.hoverable !== false && `${prefix()}-hoverable`)}
      style={semantic.sty("root")}
    >
      {props.children}
    </div>
  );
}

export const Card = Object.assign(CardBase, { Meta: CardMeta, Grid: CardGrid });
export { CardMeta, CardGrid };
export default Card;
