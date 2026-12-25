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
import {
  LoaderIcon,
  resolveSemantic,
  toPx,
  type ComponentStyleConfig,
  type SemanticProps,
} from "_utils/index";
import { useConfig } from "_hooks/useConfig";
import "./style/index.less";

export type TimelineSlots =
  | "root"
  | "item"
  | "itemWrapper"
  | "itemIcon"
  | "itemSection"
  | "itemHeader"
  | "itemTitle"
  | "itemContent"
  | "itemRail";

export type TimelineMode = "left" | "alternate" | "right" | "start" | "end";
export type TimelineOrientation = "vertical" | "horizontal";
export type TimelineVariant = "outlined" | "filled";

export interface TimelineItemType {
  key?: string | number;
  color?: string;
  content?: JSX.Element;
  children?: JSX.Element;
  title?: JSX.Element;
  label?: JSX.Element;
  icon?: JSX.Element;
  dot?: JSX.Element;
  loading?: boolean;
  pending?: boolean;
  placement?: "start" | "end" | "left" | "right";
  position?: "start" | "end" | "left" | "right";
  class?: string;
  style?: JSX.CSSProperties;
}

export interface TimelineProps extends SemanticProps<TimelineSlots> {
  items?: TimelineItemType[];
  mode?: TimelineMode;
  orientation?: TimelineOrientation;
  variant?: TimelineVariant;
  reverse?: boolean;
  titleSpan?: string | number;
  pending?: JSX.Element | boolean;
  pendingDot?: JSX.Element;
  dotRender?: (item: TimelineItemType, index: number) => JSX.Element;
  labelRender?: (item: TimelineItemType, index: number) => JSX.Element;
  contentRender?: (item: TimelineItemType, index: number) => JSX.Element;
  children?: JSX.Element;
}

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
      style: props.style,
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
  const cfgPart = () =>
    (config().components as Partial<Record<string, ComponentStyleConfig<TimelineSlots>>>).timeline;
  const semantic = resolveSemantic(cfgPart, () => props);
  const prefix = () => config().getPrefixCls("timeline");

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
  const variant = () => props.variant ?? "outlined";
  const mode = () => normalizeMode(props.mode);
  const hasPending = () =>
    props.pending !== undefined && props.pending !== false && props.pending !== null;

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

  const hasAnyTitle = createMemo(() => {
    const items = displayItems();
    return items.some((entry) => {
      const it = entry.item;
      const raw = props.labelRender
        ? props.labelRender(it, entry.originalIndex)
        : (it.title ?? it.label);
      return raw !== undefined && raw !== null && raw !== false;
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
              const it = item();
              if (props.labelRender) return props.labelRender(it, itemIndex());
              return it.title ?? it.label;
            };

            const hasTitle = () => {
              const val = titleNode();
              return val !== undefined && val !== null && val !== false;
            };

            const contentNode = () => {
              const it = item();
              if (props.contentRender) return props.contentRender(it, itemIndex());
              return it.content ?? it.children;
            };

            const customIcon = () => {
              const it = item();
              if (props.dotRender) return props.dotRender(it, itemIndex());
              return it.icon ?? it.dot;
            };

            const hasCustomIcon = () => {
              const val = customIcon();
              return val !== undefined && val !== null && val !== false;
            };

            const showLoading = () => Boolean(item().loading) && !hasCustomIcon();

            const itemStyle = () =>
              semantic.sty(
                "item",
                { "--s-timeline-dot-color": resolveDotColor(item().color) } as JSX.CSSProperties,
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
                  item().class
                )}
                style={itemStyle()}
              >
                <div
                  class={semantic.cls("itemWrapper", `${prefix()}-item-wrapper`)}
                  style={semantic.sty("itemWrapper")}
                >
                  <Show when={!isLast()}>
                    <div
                      class={semantic.cls("itemRail", `${prefix()}-item-rail`)}
                      style={semantic.sty("itemRail")}
                      aria-hidden="true"
                    />
                  </Show>
                  <div
                    class={semantic.cls("itemIcon", `${prefix()}-item-icon`)}
                    style={semantic.sty("itemIcon")}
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
                    class={semantic.cls("itemSection", `${prefix()}-item-section`)}
                    style={semantic.sty("itemSection")}
                  >
                    <Show when={hasTitle()}>
                      <div
                        class={semantic.cls("itemHeader", `${prefix()}-item-header`)}
                        style={semantic.sty("itemHeader")}
                      >
                        <div
                          class={semantic.cls("itemTitle", `${prefix()}-item-title`)}
                          style={semantic.sty("itemTitle")}
                        >
                          {titleNode()}
                        </div>
                      </div>
                    </Show>
                    <div
                      class={semantic.cls("itemContent", `${prefix()}-item-content`)}
                      style={semantic.sty("itemContent")}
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
