import { createEffect, createMemo, createSignal, For, onSettled, Show, untrack } from "solid-js";
import type { JSX } from "@solidjs/web";
import { cx, isNode, isObject, isString, mergeStyle, resolveSemantic } from "_utils/index";
import { ChevronDown, ChevronLeft, ChevronRight, Search, Trash } from "_icon";
import { useComponentConfig, useConfig } from "_hooks/useConfig";
import { useControlledState } from "_hooks/useControlledState";
import { NoFormStyle } from "../form/context";
import { useFormItemControl } from "../form/useFormItem";
import { useLocale } from "_hooks/useLocale";
import { Button } from "../button";
import { Checkbox } from "../checkbox";
import { Dropdown } from "../dropdown";
import { Input } from "../input";
import { Empty } from "../empty";
import { Pagination } from "../pagination";
import type { TransferDirection, TransferItem, TransferProps, TransferRenderResult } from "./types";
import "./style/index.less";

function isRenderResult(val: unknown): val is TransferRenderResult {
  return isObject(val) && "label" in val && "value" in val && !isNode(val);
}

function TransferCheckbox(p: {
  ariaLabel: () => string;
  checked: boolean;
  indeterminate?: boolean;
  disabled?: boolean;
  onChange: (e: { target: { checked: boolean } }) => void;
}) {
  const [inputEl, setInputEl] = createSignal<HTMLInputElement | undefined>(undefined);
  createEffect(
    () => ({ el: inputEl(), label: p.ariaLabel() }),
    ({ el, label }) => {
      if (!el) return;
      if (label) el.setAttribute("aria-label", label);
      else el.removeAttribute("aria-label");
    }
  );
  onSettled(() => () => {
    setInputEl(undefined);
  });
  return (
    <Checkbox
      ref={(inst) => {
        setInputEl(inst.input);
      }}
      checked={p.checked}
      indeterminate={p.indeterminate}
      disabled={p.disabled}
      onChange={p.onChange}
    />
  );
}

export function Transfer<T extends TransferItem = TransferItem>(props: TransferProps<T>) {
  const config = useConfig();
  const cfgPart = useComponentConfig("transfer");
  const baseLocale = useLocale("Transfer");
  const locale = () => ({ ...baseLocale(), ...props.locale });
  const formItem = useFormItemControl({
    disabled: () => props.disabled,
    status: () => props.status,
  });
  const semantic = resolveSemantic(cfgPart, () => props);
  const prefix = () => config().getPrefixCls("transfer", props.prefixCls);
  const isRTL = () => config().direction === "rtl";
  const isZh = () => Boolean(config().locale?.locale?.toLowerCase().startsWith("zh"));

  const getKey = (item: T): string => (props.rowKey ? props.rowKey(item) : String(item.key ?? ""));

  const [targetKeys, setTargetKeys] = useControlledState<string[]>({
    value: () => formItem.getValue<string[]>(props.targetKeys),
    isControlled: () => formItem.isControlled(props.targetKeys),
    defaultValue: untrack(() => []),
  });

  const [selectedKeys, setSelectedKeys] = useControlledState<string[]>({
    value: () => props.selectedKeys,
    defaultValue: untrack(() => []),
  });

  const searchConfig = () => (isObject(props.showSearch) ? props.showSearch : undefined);
  const [leftQuery, setLeftQuery] = createSignal(untrack(() => searchConfig()?.defaultValue ?? ""));
  const [rightQuery, setRightQuery] = createSignal(
    untrack(() => searchConfig()?.defaultValue ?? "")
  );
  const paginationObj = () => (isObject(props.pagination) ? props.pagination : undefined);
  const defaultPageSize = () => paginationObj()?.pageSize ?? 10;
  const isSimplePagination = () => paginationObj()?.simple ?? !paginationObj()?.showSizeChanger;

  const [leftPage, setLeftPage] = createSignal(1);
  const [rightPage, setRightPage] = createSignal(1);
  const [leftPageSize, setLeftPageSize] = createSignal(untrack(() => defaultPageSize()));
  const [rightPageSize, setRightPageSize] = createSignal(untrack(() => defaultPageSize()));

  createEffect(
    () => paginationObj()?.pageSize,
    (ps) => {
      if (ps !== undefined) {
        setLeftPageSize(ps);
        setRightPageSize(ps);
      }
    },
    { defer: true }
  );

  const targetSet = createMemo(() => new Set(targetKeys() ?? []));
  const selectedSet = createMemo(() => new Set(selectedKeys() ?? []));
  const dataByKey = createMemo(() => {
    const map = new Map<string, T>();
    for (const item of props.dataSource) map.set(getKey(item), item);
    return map;
  });

  const partitioned = createMemo(() => {
    const source: T[] = [];
    const target: T[] = [];
    const set = targetSet();
    const list = props.dataSource;
    for (let i = 0; i < list.length; i++) {
      const it = list[i];
      if (set.has(getKey(it))) target.push(it);
      else source.push(it);
    }
    return { source, target };
  });
  const sourceItems = () => partitioned().source;
  const targetItems = () => partitioned().target;

  const filterList = (list: T[], q: string, dir: TransferDirection) => {
    const trimmed = q.trim();
    if (!trimmed) return list;
    const ql = trimmed.toLowerCase();
    return list.filter((it) =>
      props.filterOption
        ? props.filterOption(trimmed, it, dir)
        : String(it.title ?? getKey(it))
            .toLowerCase()
            .includes(ql) ||
          String(it.description ?? "")
            .toLowerCase()
            .includes(ql)
    );
  };

  const filteredLeft = createMemo(() => filterList(sourceItems(), leftQuery(), "left"));
  const filteredRight = createMemo(() => filterList(targetItems(), rightQuery(), "right"));

  const leftSelected = createMemo(() =>
    sourceItems()
      .filter((it) => selectedSet().has(getKey(it)))
      .map(getKey)
  );
  const rightSelected = createMemo(() =>
    targetItems()
      .filter((it) => selectedSet().has(getKey(it)))
      .map(getKey)
  );
  const movableLeftSelected = createMemo(() => {
    const map = dataByKey();
    return leftSelected().filter((k) => {
      const it = map.get(k);
      return Boolean(it && !it.disabled);
    });
  });
  const movableRightSelected = createMemo(() => {
    const map = dataByKey();
    return rightSelected().filter((k) => {
      const it = map.get(k);
      return Boolean(it && !it.disabled);
    });
  });

  const updateSelected = (nextLeft: string[], nextRight: string[]) => {
    const merged = [...nextLeft, ...nextRight];
    setSelectedKeys(merged);
    props.onSelectChange?.(nextLeft, nextRight);
  };

  const moveKeysToRight = (keys: string[]) => {
    const map = dataByKey();
    const valid = keys.filter((k) => {
      const it = map.get(k);
      return it && !it.disabled;
    });
    if (valid.length === 0) return;
    const validSet = new Set(valid);
    const next = [...(targetKeys() ?? []), ...valid];
    setTargetKeys(next);
    formItem.emitChange(next);
    updateSelected(
      leftSelected().filter((k) => !validSet.has(k)),
      rightSelected()
    );
    props.onChange?.(next, "right", valid);
  };

  const moveKeysToLeft = (keys: string[]) => {
    const map = dataByKey();
    const valid = keys.filter((k) => {
      const it = map.get(k);
      return it && !it.disabled;
    });
    if (valid.length === 0) return;
    const rm = new Set(valid);
    const next = (targetKeys() ?? []).filter((k) => !rm.has(k));
    setTargetKeys(next);
    formItem.emitChange(next);
    updateSelected(
      leftSelected(),
      rightSelected().filter((k) => !rm.has(k))
    );
    props.onChange?.(next, "left", valid);
  };

  const moveToRight = () => moveKeysToRight(leftSelected());
  const moveToLeft = () => moveKeysToLeft(rightSelected());

  const renderItemContent = (item: T): { node: JSX.Element; title?: string } => {
    if (!props.render) return { node: item.title ?? getKey(item), title: item.title };
    const result = props.render(item);
    if (isRenderResult(result)) {
      return { node: result.label, title: result.value };
    }
    return { node: result, title: isString(item.title) ? item.title : undefined };
  };

  const renderPane = (dir: TransferDirection) => {
    const isTarget = dir === "right";
    const isOneWayTarget = () => Boolean(props.oneWay && isTarget);
    const list = () => (dir === "left" ? filteredLeft() : filteredRight());
    const selKeys = () => (dir === "left" ? leftSelected() : rightSelected());
    const otherSel = () => (dir === "left" ? rightSelected() : leftSelected());
    const query = () => (dir === "left" ? leftQuery() : rightQuery());
    const setQuery = (v: string) => {
      if (dir === "left") {
        setLeftQuery(v);
        setLeftPage(1);
      } else {
        setRightQuery(v);
        setRightPage(1);
      }
      props.onSearch?.(dir, v);
    };
    const page = () => (dir === "left" ? leftPage() : rightPage());
    const setPage = (p: number) => (dir === "left" ? setLeftPage(p) : setRightPage(p));
    const panePageSize = () => (dir === "left" ? leftPageSize() : rightPageSize());
    const setPanePageSize = (ps: number) =>
      dir === "left" ? setLeftPageSize(ps) : setRightPageSize(ps);
    const safePage = createMemo(() =>
      Math.min(page(), Math.max(1, Math.ceil(list().length / Math.max(1, panePageSize()))))
    );

    const pagedList = createMemo(() => {
      if (!props.pagination || props.children) return list();
      const ps = panePageSize();
      return list().slice((safePage() - 1) * ps, safePage() * ps);
    });

    const paneStats = createMemo(() => {
      const enabledKeys: string[] = [];
      let filteredSelectedCount = 0;
      let enabledSelectedCount = 0;
      const sel = selectedSet();
      const curList = list();
      for (let i = 0; i < curList.length; i++) {
        const it = curList[i];
        const k = getKey(it);
        const isSel = sel.has(k);
        if (isSel) filteredSelectedCount += 1;
        if (!it.disabled) {
          enabledKeys.push(k);
          if (isSel) enabledSelectedCount += 1;
        }
      }
      const allChecked = enabledKeys.length > 0 && enabledSelectedCount === enabledKeys.length;
      return {
        enabledKeys,
        filteredSelectedCount,
        allChecked,
        someChecked: !allChecked && enabledSelectedCount > 0,
      };
    });
    const filteredSelectedCount = () => paneStats().filteredSelectedCount;
    const allChecked = () => paneStats().allChecked;
    const someChecked = () => paneStats().someChecked;

    const onItemSelect = (key: string, selected: boolean) => {
      if (formItem.disabled()) return;
      const cur = new Set(selKeys());
      if (selected) cur.add(key);
      else cur.delete(key);
      const next = Array.from(cur);
      if (dir === "left") updateSelected(next, otherSel());
      else updateSelected(otherSel(), next);
    };

    const onItemSelectAll = (keys: string[], selected: boolean | "replace") => {
      if (formItem.disabled()) return;
      let next: string[];
      if (selected === "replace") {
        next = keys;
      } else {
        const curSet = new Set(selKeys());
        for (const k of keys) {
          if (selected) curSet.add(k);
          else curSet.delete(k);
        }
        next = Array.from(curSet);
      }
      if (dir === "left") updateSelected(next, otherSel());
      else updateSelected(otherSel(), next);
    };

    const toggleOne = (item: T) => {
      if (formItem.disabled() || item.disabled || isOneWayTarget()) return;
      const key = getKey(item);
      onItemSelect(key, !selectedSet().has(key));
    };

    const toggleAll = (checked: boolean) => {
      onItemSelectAll(paneStats().enabledKeys, checked);
    };

    const invertCurrent = () => {
      if (formItem.disabled()) return;
      const nextSet = new Set(selKeys());
      for (const it of pagedList()) {
        if (it.disabled) continue;
        const k = getKey(it);
        if (nextSet.has(k)) nextSet.delete(k);
        else nextSet.add(k);
      }
      const next = Array.from(nextSet);
      if (dir === "left") updateSelected(next, otherSel());
      else updateSelected(otherSel(), next);
    };

    const removeAllTarget = () => {
      if (formItem.disabled()) return;
      moveKeysToLeft(paneStats().enabledKeys);
    };

    const pageEnabledKeys = () =>
      pagedList()
        .filter((it) => !it.disabled)
        .map(getKey);

    const selectCurrentPage = () => {
      if (formItem.disabled()) return;
      onItemSelectAll(pageEnabledKeys(), true);
    };

    const removeCurrentPage = () => {
      if (formItem.disabled()) return;
      moveKeysToLeft(pageEnabledKeys());
    };

    const title = () =>
      props.titles?.[dir === "left" ? 0 : 1] ?? locale().titles?.[dir === "left" ? 0 : 1] ?? "";

    const dirStyle = () =>
      typeof props.listStyle === "function" ? props.listStyle({ direction: dir }) : props.listStyle;

    const sectionSlot = dir === "left" ? "source" : "target";

    const selectAllLabelNode = () => {
      const custom = props.selectAllLabels?.[dir === "left" ? 0 : 1];
      const filteredSelected = filteredSelectedCount();
      if (custom !== undefined) {
        return typeof custom === "function"
          ? custom({ selectedCount: filteredSelected, totalCount: list().length })
          : custom;
      }
      return `${filteredSelected > 0 ? `${filteredSelected}/` : ""}${list().length} ${list().length > 1 ? locale().itemsUnit : locale().itemUnit}`;
    };

    return (
      <div
        class={semantic.cls(
          "section",
          `${prefix()}-list`,
          `${prefix()}-section`,
          semantic.cls(sectionSlot),
          props.pagination && !props.children && `${prefix()}-list-with-pagination`
        )}
        style={mergeStyle(semantic.sty("section"), semantic.sty(sectionSlot), dirStyle())}
      >
        <div
          class={semantic.cls("header", `${prefix()}-list-header`)}
          style={semantic.sty("header")}
        >
          <div class={`${prefix()}-list-header-left`}>
            <Show when={props.showSelectAll !== false && !isOneWayTarget()}>
              <NoFormStyle override status>
                <TransferCheckbox
                  ariaLabel={() => locale().selectAll || (isZh() ? "全选" : "Select all")}
                  checked={allChecked()}
                  indeterminate={someChecked()}
                  disabled={formItem.disabled() || paneStats().enabledKeys.length === 0}
                  onChange={(e) => toggleAll(e.target.checked)}
                />
              </NoFormStyle>
              <Dropdown
                disabled={formItem.disabled()}
                trigger="click"
                menu={{
                  items: [
                    { key: "all", label: locale().selectAll, onClick: () => toggleAll(true) },
                    ...(props.pagination && !props.children
                      ? [
                          {
                            key: "page",
                            label:
                              locale().selectCurrent ??
                              (isZh() ? "全选当页" : "Select current page"),
                            onClick: selectCurrentPage,
                          },
                        ]
                      : []),
                    { key: "invert", label: locale().selectInvert, onClick: invertCurrent },
                    {
                      key: "none",
                      label: locale().selectNone ?? (isZh() ? "清空所有" : "Clear all"),
                      onClick: () => toggleAll(false),
                    },
                  ],
                }}
              >
                <button
                  type="button"
                  class={`${prefix()}-list-header-dropdown`}
                  aria-label={isZh() ? "选择选项" : "Selection options"}
                >
                  {props.selectionsIcon ?? cfgPart()?.selectionsIcon ?? (
                    <ChevronDown size={18} strokeWidth={1.8} />
                  )}
                </button>
              </Dropdown>
            </Show>
            <Show when={isOneWayTarget() && props.showSelectAll !== false}>
              <Dropdown
                disabled={formItem.disabled() || paneStats().enabledKeys.length === 0}
                trigger="click"
                menu={{
                  items: [
                    ...(props.pagination && !props.children
                      ? [
                          {
                            key: "removeCurrent",
                            label:
                              locale().removeCurrent ??
                              (isZh() ? "删除当页" : "Remove current page"),
                            onClick: removeCurrentPage,
                          },
                        ]
                      : []),
                    {
                      key: "removeAll",
                      label: locale().removeAll ?? (isZh() ? "删除全部" : "Remove all"),
                      onClick: removeAllTarget,
                    },
                  ],
                }}
              >
                <button
                  type="button"
                  class={`${prefix()}-list-header-dropdown`}
                  aria-label={isZh() ? "移除选项" : "Remove options"}
                >
                  {props.selectionsIcon ?? cfgPart()?.selectionsIcon ?? (
                    <ChevronDown size={18} strokeWidth={1.8} />
                  )}
                </button>
              </Dropdown>
            </Show>
            <span class={`${prefix()}-list-header-selected`}>{selectAllLabelNode()}</span>
          </div>
          <span
            class={semantic.cls("title", `${prefix()}-list-header-title`)}
            style={semantic.sty("title")}
          >
            {title()}
          </span>
        </div>

        <div class={semantic.cls("body", `${prefix()}-list-body`)} style={semantic.sty("body")}>
          <Show when={props.showSearch}>
            <div class={`${prefix()}-list-body-search-wrapper`}>
              <NoFormStyle override status>
                <Input
                  allowClear
                  disabled={formItem.disabled()}
                  prefix={<Search size={13} />}
                  placeholder={searchConfig()?.placeholder ?? locale().searchPlaceholder}
                  value={query()}
                  onInput={(e) => setQuery(e.currentTarget.value)}
                  onClear={() => setQuery("")}
                />
              </NoFormStyle>
            </div>
          </Show>

          <Show
            when={props.children}
            fallback={
              <Show
                when={pagedList().length > 0}
                fallback={
                  <div class={`${prefix()}-list-body-not-found`}>
                    <Show
                      when={
                        props.locale?.notFoundContent === undefined
                          ? config().renderEmpty
                          : undefined
                      }
                      fallback={
                        <Empty
                          image={Empty.PRESENTED_IMAGE_SIMPLE}
                          description={locale().notFoundContent}
                        />
                      }
                    >
                      {(renderEmpty) => renderEmpty()("Transfer")}
                    </Show>
                  </div>
                }
              >
                <ul
                  class={semantic.cls("list", `${prefix()}-list-content`)}
                  style={semantic.sty("list")}
                  onScroll={(e) => props.onScroll?.(dir, e)}
                >
                  <For each={pagedList()} keyed={(item) => getKey(item)}>
                    {(item) => {
                      const key = () => getKey(item());
                      const checked = () => selectedSet().has(key());
                      const disabled = () => Boolean(formItem.disabled() || item().disabled);
                      const content = createMemo(() => renderItemContent(item()));
                      return (
                        <li
                          class={semantic.cls(
                            "item",
                            `${prefix()}-list-content-item`,
                            checked() &&
                              !isOneWayTarget() &&
                              `${prefix()}-list-content-item-checked`,
                            disabled() && `${prefix()}-list-content-item-disabled`
                          )}
                          style={semantic.sty("item")}
                          title={content().title}
                          onClick={() => toggleOne(item())}
                        >
                          <Show when={!isOneWayTarget()}>
                            <span
                              class={semantic.cls("itemIcon")}
                              style={semantic.sty("itemIcon")}
                              onClick={(e) => e.stopPropagation()}
                            >
                              <NoFormStyle override status>
                                <TransferCheckbox
                                  ariaLabel={() => {
                                    const labelText =
                                      content().title ||
                                      (isString(item().title) ? item().title : "") ||
                                      key();
                                    return labelText
                                      ? isZh()
                                        ? `选择 ${labelText}`
                                        : `Select ${labelText}`
                                      : isZh()
                                        ? "选择项"
                                        : "Select item";
                                  }}
                                  checked={checked()}
                                  disabled={disabled()}
                                  onChange={() => toggleOne(item())}
                                />
                              </NoFormStyle>
                            </span>
                          </Show>
                          <span
                            class={semantic.cls(
                              "itemContent",
                              `${prefix()}-list-content-item-text`
                            )}
                            style={semantic.sty("itemContent")}
                          >
                            {content().node}
                          </span>
                          <Show when={isOneWayTarget()}>
                            <button
                              type="button"
                              class={`${prefix()}-list-content-item-remove`}
                              disabled={disabled()}
                              aria-label={locale().remove ?? (isZh() ? "删除" : "Remove")}
                              onClick={(e) => {
                                e.stopPropagation();
                                if (!disabled()) moveKeysToLeft([key()]);
                              }}
                            >
                              <Trash size={12} />
                            </button>
                          </Show>
                        </li>
                      );
                    }}
                  </For>
                </ul>
              </Show>
            }
          >
            <div
              class={semantic.cls("list", `${prefix()}-list-content-customized`)}
              style={semantic.sty("list")}
              onScroll={(e) => props.onScroll?.(dir, e)}
            >
              {props.children!({
                direction: dir,
                get disabled() {
                  return formItem.disabled();
                },
                get filteredItems() {
                  return list();
                },
                get selectedKeys() {
                  return selKeys();
                },
                onItemSelect,
                onItemSelectAll,
              })}
            </div>
          </Show>
        </div>

        <Show
          when={
            props.pagination &&
            !props.children &&
            (list().length > panePageSize() ||
              (Boolean(paginationObj()?.showSizeChanger) && list().length > 0))
          }
        >
          <div class={cx(`${prefix()}-list-footer`, `${prefix()}-list-footer-pagination`)}>
            <NoFormStyle override status>
              <Pagination
                simple={isSimplePagination()}
                size="small"
                current={safePage()}
                pageSize={panePageSize()}
                total={list().length}
                showSizeChanger={paginationObj()?.showSizeChanger}
                showLessItems={paginationObj()?.showLessItems}
                onChange={(p, ps) => {
                  setPage(p);
                  if (ps) setPanePageSize(ps);
                }}
              />
            </NoFormStyle>
          </div>
        </Show>

        <Show when={props.footer}>
          <div
            class={semantic.cls("footer", `${prefix()}-list-footer`)}
            style={semantic.sty("footer")}
          >
            {props.footer!({ direction: dir })}
          </div>
        </Show>
      </div>
    );
  };

  const rightAction = () => props.actions?.[0];
  const leftAction = () => props.actions?.[1];
  const rightActionLabel = () => (rightAction() as string | undefined) ?? props.operations?.[0];
  const leftActionLabel = () => (leftAction() as string | undefined) ?? props.operations?.[1];
  const moveRightDisabled = () => formItem.disabled() || movableLeftSelected().length === 0;
  const moveLeftDisabled = () => formItem.disabled() || movableRightSelected().length === 0;

  return (
    <div
      aria-invalid={formItem.ariaInvalid()}
      aria-describedby={formItem.ariaDescribedBy()}
      class={semantic.cls(
        "root",
        prefix(),
        props.children && `${prefix()}-customize-list`,
        formItem.status() && `${prefix()}-status-${formItem.status()}`,
        formItem.disabled() && `${prefix()}-disabled`,
        isRTL() && `${prefix()}-rtl`
      )}
      style={semantic.sty("root")}
    >
      {renderPane("left")}
      <div class={semantic.cls("actions", `${prefix()}-operation`)} style={semantic.sty("actions")}>
        <Show
          when={rightAction() !== undefined && !isString(rightAction())}
          fallback={
            <Button
              type="primary"
              size="small"
              disabled={moveRightDisabled()}
              icon={isRTL() ? <ChevronLeft size={14} /> : <ChevronRight size={14} />}
              aria-label={rightActionLabel() ? undefined : isZh() ? "移至右侧" : "Move to right"}
              onClick={moveToRight}
            >
              {rightActionLabel()}
            </Button>
          }
        >
          <span
            class={cx(
              `${prefix()}-operation-custom`,
              moveRightDisabled() && `${prefix()}-operation-custom-disabled`
            )}
            aria-disabled={moveRightDisabled() ? "true" : undefined}
            style={{
              "pointer-events": moveRightDisabled() ? "none" : undefined,
              opacity: moveRightDisabled() ? 0.5 : undefined,
            }}
            onClick={() => {
              if (!moveRightDisabled()) moveToRight();
            }}
          >
            {rightAction()}
          </span>
        </Show>
        <Show when={!props.oneWay}>
          <Show
            when={leftAction() !== undefined && !isString(leftAction())}
            fallback={
              <Button
                type="primary"
                size="small"
                disabled={moveLeftDisabled()}
                icon={isRTL() ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
                aria-label={leftActionLabel() ? undefined : isZh() ? "移至左侧" : "Move to left"}
                onClick={moveToLeft}
              >
                {leftActionLabel()}
              </Button>
            }
          >
            <span
              class={cx(
                `${prefix()}-operation-custom`,
                moveLeftDisabled() && `${prefix()}-operation-custom-disabled`
              )}
              aria-disabled={moveLeftDisabled() ? "true" : undefined}
              style={{
                "pointer-events": moveLeftDisabled() ? "none" : undefined,
                opacity: moveLeftDisabled() ? 0.5 : undefined,
              }}
              onClick={() => {
                if (!moveLeftDisabled()) moveToLeft();
              }}
            >
              {leftAction()}
            </span>
          </Show>
        </Show>
      </div>
      {renderPane("right")}
    </div>
  );
}

export default Transfer;
