import {
  createContext,
  createEffect,
  createMemo,
  createSignal,
  For,
  Show,
  useContext,
} from "solid-js";
import type { JSX } from "@solidjs/web";
import { isNullish, resolveSemantic, toPx } from "_utils/index";
import { LoaderIcon } from "_icon";
import { useComponentConfig, useConfig } from "_hooks/useConfig";
import type { TimelineItemType, TimelineMode, TimelineProps } from "./types";
import "./style/index.less";

const PRESET_COLOR_MAP: Record<string, string> = {
  blue: "var(--s-primary)",
  red: "var(--s-error)",
  green: "var(--s-success)",
  gray: "var(--s-color-text-disabled)",
  grey: "var(--s-color-text-disabled)",
  orange: "var(--s-warning)",
};

function resolveDotColor(color?: string): string {
  if (!color) return "var(--s-primary)";
  return PRESET_COLOR_MAP[color.toLowerCase()] ?? color;
}

function normalizePlacement(val?: "start" | "end" | "left" | "right"): "start" | "end" | undefined {
  if (val === "left" || val === "start") return "start";
  if (val === "right" || val === "end") return "end";
  return undefined;
}

function normalizeMode(mode?: TimelineMode): "start" | "end" | "alternate" {
  if (mode === "right" || mode === "end") return "end";
  if (mode === "alternate") return "alternate";
  return "start";
}

interface TimelineItemRegistry {
  register: (id: number, item: TimelineItemType) => void;
  unregister: (id: number) => void;
}

const TimelineContext = createContext<TimelineItemRegistry>({
  register: () => {},
  unregister: () => {},
});

let itemSeq = 0;

export function TimelineItem(props: TimelineItemType) {
  const ctx = useContext(TimelineContext);
  const id = ++itemSeq;

  createEffect(
    () => ({
      key: props.key,
      color: props.color,
      content: props.content,
      children: props.children,
      title: props.title,
      label: props.label,
      icon: props.icon,
      dot: props.dot,
      loading: props.loading,
      pending: props.pending,
      placement: props.placement,
      position: props.position,
      class: props.class,
      className: props.className,
      style: props.style,
      classes: props.classes,
      styles: props.styles,
    }),
    (item) => {
      ctx.register(id, item);
      return () => ctx.unregister(id);
    }
  );

  return null;
}

function TimelineBase(props: TimelineProps) {
  const config = useConfig();
  const cfgPart = useComponentConfig("timeline");
  const semantic = resolveSemantic(cfgPart, () => props);
  const prefix = () => config().getPrefixCls("timeline", props.prefixCls);

  const [registeredItems, setRegisteredItems] = createSignal<
    Array<{ id: number; item: TimelineItemType }>
  >([]);

  const registry: TimelineItemRegistry = {
    register: (id, item) =>
      setRegisteredItems((prev) => {
        const idx = prev.findIndex((entry) => entry.id === id);
        if (idx === -1) return [...prev, { id, item }];
        const copy = [...prev];
        copy[idx] = { id, item };
        return copy;
      }),
    unregister: (id) => setRegisteredItems((prev) => prev.filter((entry) => entry.id !== id)),
  };

  const orientation = () => props.orientation ?? "vertical";
  const variant = () => props.variant ?? cfgPart()?.variant ?? "outlined";
  const mode = () => normalizeMode(props.mode);
  const hasPending = () => !isNullish(props.pending) && props.pending !== false;

  const displayItems = createMemo<Array<{ item: TimelineItemType; originalIndex: number }>>(() => {
    const base =
      props.items !== undefined ? props.items : registeredItems().map((entry) => entry.item);
    const list: Array<{ item: TimelineItemType; originalIndex: number }> = base.map(
      (item, idx) => ({
        item,
        originalIndex: idx,
      })
    );
    if (hasPending()) {
      list.push({
        item: {
          key: "__pending__",
          pending: true,
          loading: true,
          content: props.pending === true ? null : props.pending,
          icon: props.pendingDot,
        },
        originalIndex: list.length,
      });
    }
    return props.reverse ? list.toReversed() : list;
  });

  const renderedTitleCache = createMemo(() => {
    const items = displayItems();
    if (!props.labelRender) return null;
    return items.map((entry) => {
      const res = props.labelRender!({ item: entry.item, index: entry.originalIndex });
      return !isNullish(res) && res !== false ? res : (entry.item.title ?? entry.item.label);
    });
  });

  const hasAnyTitle = createMemo(() => {
    const cached = renderedTitleCache();
    if (cached) {
      return cached.some((raw) => !isNullish(raw) && raw !== false);
    }
    return displayItems().some((entry) => {
      const raw = entry.item.title ?? entry.item.label;
      return !isNullish(raw) && raw !== false;
    });
  });

  const rootStyle = () => {
    const span = toPx(props.titleSpan);
    return semantic.sty(
      "root",
      span !== undefined ? ({ "--s-timeline-title-span": span } as JSX.CSSProperties) : undefined
    );
  };

  return (
    <TimelineContext value={registry}>
      <Show when={props.items === undefined}>
        <div style={{ display: "none" }} aria-hidden="true">
          {props.children}
        </div>
      </Show>
      <ol
        class={semantic.cls(
          "root",
          prefix(),
          `${prefix()}-${orientation()}`,
          `${prefix()}-${variant()}`,
          `${prefix()}-mode-${mode()}`,
          hasAnyTitle() && `${prefix()}-has-title`,
          hasPending() && `${prefix()}-pending`,
          props.reverse && `${prefix()}-reverse`,
          config().direction === "rtl" && `${prefix()}-rtl`
        )}
        style={rootStyle()}
      >
        <For each={displayItems()} keyed={(entry) => entry.item.key ?? entry.originalIndex}>
          {(entry, idx) => {
            const item = () => entry().item;
            const itemIndex = () => entry().originalIndex;
            const isLast = () => idx() === displayItems().length - 1;
            const isPending = () => Boolean(item().pending);
            const isNextPending = () => Boolean(displayItems()[idx() + 1]?.item.pending);

            const placement = () => {
              const explicit = normalizePlacement(item().placement ?? item().position);
              if (explicit) return explicit;
              if (mode() === "alternate") return idx() % 2 === 0 ? "start" : "end";
              return mode();
            };

            const titleNode = () => {
              const cached = renderedTitleCache();
              if (cached) return cached[idx()];
              const it = item();
              return it.title ?? it.label;
            };

            const hasTitle = () => {
              const val = titleNode();
              return !isNullish(val) && val !== false;
            };

            const contentNode = () => {
              const it = item();
              if (props.contentRender) {
                const res = props.contentRender({ item: it, index: itemIndex() });
                if (!isNullish(res) && res !== false) return res;
              }
              return it.content ?? it.children;
            };

            const customIcon = () => {
              const it = item();
              if (props.dotRender) {
                const res = props.dotRender({ item: it, index: itemIndex() });
                if (!isNullish(res) && res !== false) return res;
              }
              return it.icon ?? it.dot;
            };

            const hasCustomIcon = () => {
              const val = customIcon();
              return !isNullish(val) && val !== false;
            };

            const showLoading = () => Boolean(item().loading) && !hasCustomIcon();

            const itemStyle = () =>
              semantic.sty(
                "item",
                { "--s-timeline-dot-color": resolveDotColor(item().color) } as JSX.CSSProperties,
                item().styles?.root,
                item().styles?.item,
                item().style
              );

            return (
              <li
                class={semantic.cls(
                  "item",
                  `${prefix()}-item`,
                  `${prefix()}-item-${placement()}`,
                  isLast() && `${prefix()}-item-last`,
                  isPending() && `${prefix()}-item-pending`,
                  isNextPending() && `${prefix()}-item-pending-prev`,
                  showLoading() && `${prefix()}-item-loading`,
                  (hasCustomIcon() || showLoading()) && `${prefix()}-item-has-icon`,
                  item().class,
                  item().className,
                  item().classes?.root,
                  item().classes?.item
                )}
                style={itemStyle()}
              >
                <div
                  class={semantic.cls(
                    "itemWrapper",
                    `${prefix()}-item-wrapper`,
                    item().classes?.itemWrapper
                  )}
                  style={semantic.sty("itemWrapper", item().styles?.itemWrapper)}
                >
                  <Show when={!isLast()}>
                    <div
                      class={semantic.cls(
                        "itemRail",
                        `${prefix()}-item-rail`,
                        item().classes?.rail,
                        item().classes?.itemRail
                      )}
                      style={semantic.sty("itemRail", item().styles?.rail, item().styles?.itemRail)}
                      aria-hidden="true"
                    />
                  </Show>
                  <div
                    class={semantic.cls(
                      "itemIcon",
                      `${prefix()}-item-icon`,
                      item().classes?.itemIcon
                    )}
                    style={semantic.sty("itemIcon", item().styles?.itemIcon)}
                  >
                    <Show
                      when={hasCustomIcon()}
                      fallback={
                        <Show when={showLoading()}>
                          <LoaderIcon size={14} class={`${prefix()}-item-loading-icon`} />
                        </Show>
                      }
                    >
                      {customIcon()}
                    </Show>
                  </div>
                  <div
                    class={semantic.cls(
                      "itemSection",
                      `${prefix()}-item-section`,
                      item().classes?.itemSection
                    )}
                    style={semantic.sty("itemSection", item().styles?.itemSection)}
                  >
                    <Show when={hasTitle()}>
                      <div
                        class={semantic.cls(
                          "itemHeader",
                          `${prefix()}-item-header`,
                          item().classes?.itemHeader
                        )}
                        style={semantic.sty("itemHeader", item().styles?.itemHeader)}
                      >
                        <div
                          class={semantic.cls(
                            "itemTitle",
                            `${prefix()}-item-title`,
                            item().classes?.itemTitle
                          )}
                          style={semantic.sty("itemTitle", item().styles?.itemTitle)}
                        >
                          {titleNode()}
                        </div>
                      </div>
                    </Show>
                    <div
                      class={semantic.cls(
                        "itemContent",
                        `${prefix()}-item-content`,
                        item().classes?.content,
                        item().classes?.itemContent
                      )}
                      style={semantic.sty(
                        "itemContent",
                        item().styles?.content,
                        item().styles?.itemContent
                      )}
                    >
                      {contentNode()}
                    </div>
                  </div>
                </div>
              </li>
            );
          }}
        </For>
      </ol>
    </TimelineContext>
  );
}

export const Timeline = Object.assign(TimelineBase, {
  Item: TimelineItem,
});

export default Timeline;
