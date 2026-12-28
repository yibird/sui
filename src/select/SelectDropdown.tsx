import { For, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import { CheckIcon } from "_icon";
import { Empty } from "../empty";
import { Spin } from "../spin";
import type { FlatSelectItem } from "./helpers";
import type { SelectOptionType, SelectValueRaw } from "./types";

export interface SelectDropdownProps {
  listboxId?: string;
  prefix: string;
  loading?: boolean;
  isMultiple: boolean;
  filteredItems: FlatSelectItem[];
  visibleSlice: {
    items: FlatSelectItem[];
    offsetTop: number;
    totalHeight: number | undefined;
  };
  listHeight: number;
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
  useVirtual: boolean;
  onListRef: (el: HTMLDivElement) => void;
  onScroll: (scrollTop: number, e: Event) => void;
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
        <div
          id={props.listboxId}
          ref={props.onListRef}
          role="listbox"
          aria-multiselectable={props.isMultiple ? "true" : undefined}
          class={props.listCls}
          style={{ "max-height": `${props.listHeight}px`, ...props.listSty }}
          onScroll={(e) => {
            props.onScroll(e.currentTarget.scrollTop, e);
          }}
        >
          <div
            style={
              props.visibleSlice.totalHeight !== undefined
                ? { height: `${props.visibleSlice.totalHeight}px`, position: "relative" }
                : undefined
            }
          >
            <div
              style={
                props.visibleSlice.totalHeight !== undefined
                  ? { transform: `translateY(${props.visibleSlice.offsetTop}px)` }
                  : undefined
              }
            >
              <For
                each={props.visibleSlice.items}
                keyed={(item) =>
                  item.kind === "group"
                    ? `g:${String(item.label ?? "")}`
                    : `o:${typeof item.value}:${String(item.value ?? "")}`
                }
              >
                {(item) => {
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
                      fallback={<div class={`${props.prefix}-item-group`}>{item().label}</div>}
                    >
                      <div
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
                        <Show when={props.isMultiple && isSelected()}>
                          <span class={`${props.prefix}-item-option-state`}>
                            {props.menuItemSelectedIcon ?? <CheckIcon size={13} />}
                          </span>
                        </Show>
                      </div>
                    </Show>
                  );
                }}
              </For>
            </div>
          </div>
        </div>
      </Show>
    </Show>
  );

  return (
    <Show when={props.popupRender} fallback={content}>
      {(pr) => <>{pr()(content)}</>}
    </Show>
  );
}
