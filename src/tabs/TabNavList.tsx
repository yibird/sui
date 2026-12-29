import { createMemo, For, onSettled, Show, untrack } from "solid-js";
import type { JSX } from "@solidjs/web";
import { type resolveSemantic } from "_utils/index";
import { ChevronDown, ChevronLeft, ChevronRight, ChevronUp, Close, Ellipsis, Plus } from "_icon";
import { observeResize } from "_hooks/useResizeObserver";
import { Popover } from "../popover";
import { getMorePlacement, isExtraPair, type OverflowState } from "./helpers";
import type { TabItemType, TabPlacement, TabsProps, TabsType } from "./types";

export interface TabNavListProps {
  prefix: () => string;
  semantic: ReturnType<typeof resolveSemantic<string>>;
  tabsProps: TabsProps;
  cfgAddIcon: () => JSX.Element | undefined;
  cfgRemoveIcon: () => JSX.Element | undefined;
  cfgMoreIcon: () => JSX.Element | undefined;
  cfgMore: () => TabsProps["more"] | undefined;
  items: () => TabItemType[];
  activeKey: () => string;
  tabType: () => TabsType;
  placement: () => TabPlacement;
  isVertical: () => boolean;
  inkBarAnimated: () => boolean;
  inkBarStyle: () => JSX.CSSProperties;
  overflowState: () => OverflowState;
  moreOpen: () => boolean;
  setMoreOpen: (next: boolean) => void;
  setNavWrapEl: (el: HTMLDivElement | null) => void;
  setNavListEl: (el: HTMLDivElement | null) => void;
  tabRefs: Map<string, HTMLElement>;
  tabId: (key: string) => string;
  panelId: (key: string) => string;
  onNavResize: () => void;
  onUpdateOverflow: () => void;
  onNavWheel: (e: WheelEvent) => void;
  onScrollTabs: (dir: "prev" | "next") => void;
  onTabClick: (key: string, e: MouseEvent | KeyboardEvent) => void;
  onTabKeyDown: (key: string, e: KeyboardEvent) => void;
}

export function TabNavList(p: TabNavListProps) {
  const mergedMore = () => ({ ...p.cfgMore(), ...p.tabsProps.more });
  const moreMenuItems = createMemo(() => {
    const list = p.items();
    const hidden = p.overflowState().hiddenKeys;
    if (hidden.length > 0) {
      const hiddenSet = new Set(hidden);
      return list.filter((item) => hiddenSet.has(item.key));
    }
    return list;
  });

  const renderAddButton = () => (
    <Show when={p.tabType() === "editable-card" && !p.tabsProps.hideAdd}>
      <button
        type="button"
        class={`${p.prefix()}-nav-add`}
        aria-label="Add tab"
        onClick={(e) => p.tabsProps.onEdit?.(e, "add")}
      >
        <Show
          when={p.tabsProps.addIcon !== undefined || p.cfgAddIcon() !== undefined}
          fallback={<Plus size={14} />}
        >
          {p.tabsProps.addIcon ?? p.cfgAddIcon()}
        </Show>
      </button>
    </Show>
  );

  return (
    <div
      role="none"
      class={p.semantic.cls(
        "header",
        `${p.prefix()}-nav`,
        p.tabsProps.centered && `${p.prefix()}-nav-centered`
      )}
      style={p.semantic.sty("header", p.tabsProps.tabBarStyle)}
    >
      <Show
        when={
          isExtraPair(p.tabsProps.tabBarExtraContent) &&
          p.tabsProps.tabBarExtraContent.left !== undefined
        }
      >
        <div class={`${p.prefix()}-extra-content ${p.prefix()}-extra-content-left`}>
          {(p.tabsProps.tabBarExtraContent as { left?: JSX.Element }).left}
        </div>
      </Show>

      <Show when={p.overflowState().hasOverflow}>
        <button
          type="button"
          class={`${p.prefix()}-nav-scroll-btn ${p.prefix()}-nav-scroll-prev`}
          disabled={!p.overflowState().canScrollPrev}
          aria-label="Scroll previous tabs"
          onClick={() => p.onScrollTabs("prev")}
        >
          <Show when={p.isVertical()} fallback={<ChevronLeft size={14} />}>
            <ChevronUp size={14} />
          </Show>
        </button>
      </Show>

      <div
        ref={p.setNavWrapEl}
        class={`${p.prefix()}-nav-wrap`}
        onScroll={p.onUpdateOverflow}
        onWheel={p.onNavWheel}
      >
        <div
          ref={p.setNavListEl}
          role="tablist"
          aria-orientation={p.isVertical() ? "vertical" : "horizontal"}
          class={`${p.prefix()}-nav-list`}
          style={
            p.tabsProps.tabBarGutter !== undefined
              ? { gap: `${p.tabsProps.tabBarGutter}px` }
              : undefined
          }
        >
          <For each={p.items()} keyed={(item) => item.key}>
            {(item, index) => {
              const isActive = createMemo(() => item().key === p.activeKey());
              const isClosable = () =>
                p.tabType() === "editable-card" &&
                item().closable !== false &&
                item().closeIcon !== null &&
                item().closeIcon !== false;

              let tabEl: HTMLElement | undefined;
              onSettled(() => {
                if (!tabEl) return;
                const el = tabEl;
                const k = untrack(() => item().key);
                p.tabRefs.set(k, el);
                const unsub = observeResize(el, p.onNavResize);
                return () => {
                  unsub();
                  if (p.tabRefs.get(k) === el) p.tabRefs.delete(k);
                };
              });

              return (
                <div
                  ref={(el) => {
                    tabEl = el;
                  }}
                  class={p.semantic.cls(
                    "item",
                    `${p.prefix()}-tab`,
                    isActive() && `${p.prefix()}-tab-active`,
                    item().disabled && `${p.prefix()}-tab-disabled`,
                    isClosable() && `${p.prefix()}-tab-with-remove`,
                    item().class
                  )}
                  style={p.semantic.sty("item", item().style)}
                  onClick={(e) => {
                    if (!item().disabled) p.onTabClick(item().key, e);
                  }}
                >
                  <div
                    role="tab"
                    id={p.tabId(item().key)}
                    tabindex={item().disabled ? -1 : isActive() ? 0 : -1}
                    aria-selected={isActive() ? "true" : "false"}
                    aria-disabled={item().disabled ? "true" : undefined}
                    aria-controls={p.panelId(item().key)}
                    class={`${p.prefix()}-tab-btn`}
                    onKeyDown={(e) => {
                      if (!item().disabled) p.onTabKeyDown(item().key, e);
                    }}
                  >
                    <Show when={item().icon !== undefined}>
                      <span class={`${p.prefix()}-tab-icon`}>{item().icon}</span>
                    </Show>
                    <span class={`${p.prefix()}-tab-label`}>
                      {p.tabsProps.labelRender
                        ? p.tabsProps.labelRender({ item: item(), index: index() })
                        : item().label}
                    </span>
                  </div>

                  <Show when={isClosable()}>
                    <button
                      type="button"
                      class={p.semantic.cls("remove", `${p.prefix()}-tab-remove`)}
                      style={p.semantic.sty("remove")}
                      disabled={item().disabled}
                      aria-label="Remove tab"
                      onClick={(e) => {
                        e.stopPropagation();
                        if (!item().disabled) p.tabsProps.onEdit?.(item().key, "remove");
                      }}
                    >
                      <Show
                        when={
                          item().closeIcon !== undefined ||
                          p.tabsProps.removeIcon !== undefined ||
                          p.cfgRemoveIcon() !== undefined
                        }
                        fallback={<Close size={12} />}
                      >
                        {item().closeIcon ?? p.tabsProps.removeIcon ?? p.cfgRemoveIcon()}
                      </Show>
                    </button>
                  </Show>
                </div>
              );
            }}
          </For>

          <Show when={!p.overflowState().hasOverflow}>{renderAddButton()}</Show>

          <Show when={p.tabType() === "line"}>
            <div
              class={p.semantic.cls(
                "indicator",
                `${p.prefix()}-ink-bar`,
                p.inkBarAnimated() && `${p.prefix()}-ink-bar-animated`
              )}
              style={p.semantic.sty("indicator", p.inkBarStyle())}
              aria-hidden="true"
            />
          </Show>
        </div>
      </div>

      <Show when={p.overflowState().hasOverflow}>
        <button
          type="button"
          class={`${p.prefix()}-nav-scroll-btn ${p.prefix()}-nav-scroll-next`}
          disabled={!p.overflowState().canScrollNext}
          aria-label="Scroll next tabs"
          onClick={() => p.onScrollTabs("next")}
        >
          <Show when={p.isVertical()} fallback={<ChevronRight size={14} />}>
            <ChevronDown size={14} />
          </Show>
        </button>

        <Popover
          open={p.moreOpen()}
          onOpenChange={p.setMoreOpen}
          trigger={mergedMore().trigger ?? "click"}
          arrow={false}
          placement={getMorePlacement(p.placement())}
          overlayClassName={p.semantic.cls(
            "popup",
            `${p.prefix()}-dropdown`,
            mergedMore().overlayClassName
          )}
          overlayStyle={p.semantic.sty("popup", mergedMore().overlayStyle)}
          content={() => {
            const menuNode = (
              <div role="menu" class={`${p.prefix()}-dropdown-menu`}>
                <For each={moreMenuItems()} keyed={(item) => item.key}>
                  {(item) => {
                    const isActive = () => item().key === p.activeKey();
                    const isClosable = () =>
                      p.tabType() === "editable-card" &&
                      item().closable !== false &&
                      item().closeIcon !== null &&
                      item().closeIcon !== false;
                    return (
                      <div
                        role="menuitem"
                        tabindex={item().disabled ? -1 : 0}
                        aria-disabled={item().disabled ? "true" : undefined}
                        class={`${p.prefix()}-dropdown-menu-item ${isActive() ? `${p.prefix()}-dropdown-menu-item-active` : ""} ${item().disabled ? `${p.prefix()}-dropdown-menu-item-disabled` : ""}`}
                        onClick={(e) => {
                          if (item().disabled) return;
                          p.onTabClick(item().key, e);
                          p.setMoreOpen(false);
                        }}
                        onKeyDown={(e) => {
                          if (item().disabled) return;
                          if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            p.onTabClick(item().key, e);
                            p.setMoreOpen(false);
                          }
                        }}
                      >
                        <Show when={item().icon !== undefined}>
                          <span class={`${p.prefix()}-tab-icon`}>{item().icon}</span>
                        </Show>
                        <span class={`${p.prefix()}-dropdown-menu-label`}>{item().label}</span>
                        <Show when={isClosable()}>
                          <button
                            type="button"
                            class={`${p.prefix()}-dropdown-menu-remove`}
                            disabled={item().disabled}
                            aria-label="Remove tab"
                            onClick={(e) => {
                              e.stopPropagation();
                              if (!item().disabled) p.tabsProps.onEdit?.(item().key, "remove");
                            }}
                          >
                            <Show
                              when={
                                item().closeIcon !== undefined ||
                                p.tabsProps.removeIcon !== undefined ||
                                p.cfgRemoveIcon() !== undefined
                              }
                              fallback={<Close size={12} />}
                            >
                              {item().closeIcon ?? p.tabsProps.removeIcon ?? p.cfgRemoveIcon()}
                            </Show>
                          </button>
                        </Show>
                      </div>
                    );
                  }}
                </For>
              </div>
            );
            return mergedMore().popupRender
              ? mergedMore().popupRender!(menuNode, {
                  restTabs: moreMenuItems(),
                  onClose: () => p.setMoreOpen(false),
                })
              : menuNode;
          }}
        >
          <button
            type="button"
            class={`${p.prefix()}-nav-more`}
            aria-label="More tabs"
            aria-haspopup="menu"
            aria-expanded={p.moreOpen() ? "true" : "false"}
          >
            <Show
              when={
                mergedMore().icon !== undefined ||
                p.tabsProps.moreIcon !== undefined ||
                p.cfgMoreIcon() !== undefined
              }
              fallback={<Ellipsis size={16} />}
            >
              {mergedMore().icon ?? p.tabsProps.moreIcon ?? p.cfgMoreIcon()}
            </Show>
          </button>
        </Popover>
      </Show>

      <Show when={p.overflowState().hasOverflow}>{renderAddButton()}</Show>

      <Show
        when={
          isExtraPair(p.tabsProps.tabBarExtraContent)
            ? p.tabsProps.tabBarExtraContent.right !== undefined
            : p.tabsProps.tabBarExtraContent !== undefined
        }
      >
        <div class={`${p.prefix()}-extra-content ${p.prefix()}-extra-content-right`}>
          {isExtraPair(p.tabsProps.tabBarExtraContent)
            ? p.tabsProps.tabBarExtraContent.right
            : p.tabsProps.tabBarExtraContent}
        </div>
      </Show>
    </div>
  );
}
