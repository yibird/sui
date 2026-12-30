import { Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import { Check } from "_icon";
import { Empty } from "../empty";
import { Spin } from "../spin";
import { VirtualList, type VirtualListRef } from "../_internal/virtual-list";
import { SELECT_ITEM_HEIGHT, type FlatSelectItem } from "./helpers";
import type { SelectOptionType, SelectValueRaw } from "./types";

export interface SelectDropdownProps {
  listboxId?: string;
  prefix: string;
  loading?: boolean;
  isMultiple: boolean;
  filteredItems: FlatSelectItem[];
  listHeight: number;
  listItemHeight?: number;
  listCls: string;
  listSty?: JSX.CSSProperties;
  itemCls: (extra: Array<string | false | undefined>) => string;
  itemSty?: JSX.CSSProperties;
  selectedValueSet: Set<SelectValueRaw>;
  selectableIndexByValue: Map<SelectValueRaw, number>;
  activeIdx: number;
  notFoundContent?: JSX.Element;
  defaultNotFoundText: string;
  menuItemSelectedIcon?: JSX.Element;
  optionRender?: (option: SelectOptionType, info: { index: number }) => JSX.Element;
  popupRender?: (menu: JSX.Element) => JSX.Element;
  virtualEnabled: boolean;
  onListRef: (api: VirtualListRef) => void;
  onPopupScroll?: (e: Event) => void;
  onHoverOption: (idx: number, value: SelectValueRaw | undefined) => void;
  onSelectOption: (value: SelectValueRaw, raw: SelectOptionType) => void;
}

export function SelectDropdown(props: SelectDropdownProps) {
  const content = (
    <Show
      when={!props.loading}
      fallback={
        <div style={{ padding: "16px", "text-align": "center" }}>
          <Spin size="small" />
        </div>
      }
    >
      <Show
        when={props.filteredItems.length > 0}
        fallback={
          <div style={{ padding: "8px" }}>
            {props.notFoundContent ?? (
              <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description={props.defaultNotFoundText} />
            )}
          </div>
        }
      >
        <VirtualList<FlatSelectItem>
          ref={props.onListRef}
          id={props.listboxId}
          role="listbox"
          aria-multiselectable={props.isMultiple ? "true" : undefined}
          class={props.listCls}
          style={props.listSty}
          items={props.filteredItems}
          itemKey={(item) =>
            item.kind === "group"
              ? `g:${String(item.label ?? "")}`
              : `o:${typeof item.value}:${String(item.value ?? "")}`
          }
          itemHeight={props.listItemHeight ?? SELECT_ITEM_HEIGHT}
          maxHeight={props.listHeight}
          virtual={props.virtualEnabled}
          threshold={80}
          overscan={4}
          onScroll={(e) => props.onPopupScroll?.(e)}
        >
          {(item, _idx, itemRef) => {
            const isGroup = () => item().kind === "group";
            const isSelected = () => {
              const it = item();
              return it.value !== undefined && props.selectedValueSet.has(it.value);
            };
            const optIdx = () => {
              const it = item();
              return it.value !== undefined
                ? props.selectableIndexByValue.get(it.value)
                : undefined;
            };
            const isActive = () => {
              const i = optIdx();
              return i !== undefined && props.activeIdx === i;
            };
            return (
              <Show
                when={!isGroup()}
                fallback={
                  <div ref={itemRef} class={`${props.prefix}-item-group`}>
                    {item().label}
                  </div>
                }
              >
                <div
                  ref={itemRef}
                  id={
                    props.listboxId && optIdx() !== undefined
                      ? `${props.listboxId}_${optIdx()}`
                      : undefined
                  }
                  role="option"
                  data-option-index={optIdx()}
                  aria-selected={isSelected() ? "true" : "false"}
                  aria-disabled={item().disabled ? "true" : undefined}
                  title={item().raw.title}
                  class={props.itemCls([
                    `${props.prefix}-item`,
                    isSelected() && `${props.prefix}-item-option-selected`,
                    isActive() && `${props.prefix}-item-option-active`,
                    item().disabled && `${props.prefix}-item-option-disabled`,
                  ])}
                  style={props.itemSty}
                  onMouseEnter={() => {
                    const i = optIdx();
                    if (!item().disabled && i !== undefined) {
                      props.onHoverOption(i, item().value);
                    }
                  }}
                  onMouseDown={(e) => {
                    e.preventDefault();
                    const it = item();
                    if (it.value !== undefined) {
                      props.onSelectOption(it.value, it.raw);
                    }
                  }}
                >
                  <span class={`${props.prefix}-item-option-content`}>
                    {props.optionRender
                      ? props.optionRender(item().raw, { index: optIdx() ?? 0 })
                      : (item().label ?? item().value)}
                  </span>
                  <Show
                    when={
                      isSelected() &&
                      (props.menuItemSelectedIcon !== undefined
                        ? props.menuItemSelectedIcon !== null &&
                          props.menuItemSelectedIcon !== false
                        : props.isMultiple)
                    }
                  >
                    <span class={`${props.prefix}-item-option-state`}>
                      {props.menuItemSelectedIcon ?? <Check size={13} />}
                    </span>
                  </Show>
                </div>
              </Show>
            );
          }}
        </VirtualList>
      </Show>
    </Show>
  );

  return (
    <Show when={props.popupRender} fallback={content}>
      {(pr) => <>{pr()(content)}</>}
    </Show>
  );
}
