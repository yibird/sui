import { createMemo, createSignal, For, Show, untrack } from "solid-js";
import type { JSX } from "@solidjs/web";
import {
  ChevronDownIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  cx,
  mergeStyle,
  resolveSemantic,
  SearchIcon,
  type SemanticProps,
} from "_utils/index";
import { useComponentConfig, useConfig } from "_hooks/useConfig";
import { useControlledState } from "_hooks/useControlledState";
import { NoFormStyle } from "../form/context";
import { useFormItemControl, type InputStatus } from "../form/useFormItem";
import { useLocale } from "_hooks/useLocale";
import { Button } from "../button";
import { Checkbox } from "../checkbox";
import { Dropdown } from "../dropdown";
import { Input } from "../input";
import { Empty } from "../empty";
import { Pagination } from "../pagination";
import "./style/index.less";

export type TransferSlots =
  | "root"
  | "section"
  | "header"
  | "body"
  | "list"
  | "item"
  | "footer"
  | "actions";
export type TransferDirection = "left" | "right";

export interface TransferItem {
  key: string;
  title?: string;
  description?: string;
  disabled?: boolean;
  [key: string]: unknown;
}

export interface TransferProps<
  T extends TransferItem = TransferItem,
> extends SemanticProps<TransferSlots> {
  dataSource: T[];
  targetKeys?: string[];
  selectedKeys?: string[];
  titles?: [JSX.Element, JSX.Element];
  operations?: [string, string];
  showSearch?: boolean;
  showSelectAll?: boolean;
  status?: InputStatus;
  listStyle?: JSX.CSSProperties;
  oneWay?: boolean;
  disabled?: boolean;
  pagination?: boolean | { pageSize?: number };
  render?: (item: T) => JSX.Element;
  filterOption?: (inputValue: string, item: T) => boolean;
  footer?: (props: { direction: TransferDirection }) => JSX.Element;
  onChange?: (targetKeys: string[], direction: TransferDirection, moveKeys: string[]) => void;
  onSelectChange?: (sourceSelectedKeys: string[], targetSelectedKeys: string[]) => void;
  onSearch?: (direction: TransferDirection, value: string) => void;
}

export function Transfer<T extends TransferItem = TransferItem>(props: TransferProps<T>) {
  const config = useConfig();
  const cfgPart = useComponentConfig("transfer");
  const locale = useLocale("Transfer");
  const formItem = useFormItemControl({
    disabled: () => props.disabled,
    status: () => props.status,
  });
  const semantic = resolveSemantic(cfgPart, () => props);
  const prefix = () => config().getPrefixCls("transfer");

  const [targetKeys, setTargetKeys] = useControlledState<string[]>({
    value: () => formItem.getValue<string[]>(props.targetKeys),
    defaultValue: untrack(() => []),
  });

  const [selectedKeys, setSelectedKeys] = useControlledState<string[]>({
    value: () => props.selectedKeys,
    defaultValue: untrack(() => []),
  });

  const [leftQuery, setLeftQuery] = createSignal("");
  const [rightQuery, setRightQuery] = createSignal("");
  const [leftPage, setLeftPage] = createSignal(1);
  const [rightPage, setRightPage] = createSignal(1);

  const targetSet = createMemo(() => new Set(targetKeys() ?? []));
  const selectedSet = createMemo(() => new Set(selectedKeys() ?? []));

  const sourceItems = createMemo(() => props.dataSource.filter((it) => !targetSet().has(it.key)));
  const targetItems = createMemo(() => props.dataSource.filter((it) => targetSet().has(it.key)));

  const filterList = (list: T[], q: string) => {
    const trimmed = q.trim();
    if (!trimmed) return list;
    const ql = trimmed.toLowerCase();
    return list.filter((it) =>
      props.filterOption
        ? props.filterOption(trimmed, it)
        : String(it.title ?? it.key)
            .toLowerCase()
            .includes(ql) ||
          String(it.description ?? "")
            .toLowerCase()
            .includes(ql)
    );
  };

  const filteredLeft = createMemo(() => filterList(sourceItems(), leftQuery()));
  const filteredRight = createMemo(() => filterList(targetItems(), rightQuery()));

  const leftSelected = createMemo(() =>
    sourceItems()
      .filter((it) => selectedSet().has(it.key))
      .map((it) => it.key)
  );
  const rightSelected = createMemo(() =>
    targetItems()
      .filter((it) => selectedSet().has(it.key))
      .map((it) => it.key)
  );

  const updateSelected = (nextLeft: string[], nextRight: string[]) => {
    const merged = [...nextLeft, ...nextRight];
    setSelectedKeys(merged);
    props.onSelectChange?.(nextLeft, nextRight);
  };

  const moveToRight = () => {
    const keys = leftSelected().filter((k) => {
      const it = props.dataSource.find((d) => d.key === k);
      return it && !it.disabled;
    });
    if (keys.length === 0) return;
    const next = [...(targetKeys() ?? []), ...keys];
    setTargetKeys(next);
    formItem.emitChange(next);
    updateSelected([], rightSelected());
    props.onChange?.(next, "right", keys);
  };

  const moveToLeft = () => {
    const keys = rightSelected().filter((k) => {
      const it = props.dataSource.find((d) => d.key === k);
      return it && !it.disabled;
    });
    if (keys.length === 0) return;
    const rm = new Set(keys);
    const next = (targetKeys() ?? []).filter((k) => !rm.has(k));
    setTargetKeys(next);
    formItem.emitChange(next);
    updateSelected(leftSelected(), []);
    props.onChange?.(next, "left", keys);
  };

  const pageSize = () =>
    typeof props.pagination === "object" ? (props.pagination.pageSize ?? 10) : 10;

  const renderPane = (dir: TransferDirection) => {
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

    const pagedList = createMemo(() => {
      if (!props.pagination) return list();
      const ps = pageSize();
      return list().slice((page() - 1) * ps, page() * ps);
    });

    const enabledInList = () => list().filter((it) => !it.disabled);
    const allChecked = () =>
      enabledInList().length > 0 && enabledInList().every((it) => selectedSet().has(it.key));
    const someChecked = () =>
      enabledInList().some((it) => selectedSet().has(it.key)) && !allChecked();

    const toggleOne = (item: T) => {
      if (formItem.disabled() || item.disabled) return;
      const cur = selKeys();
      const next = cur.includes(item.key) ? cur.filter((k) => k !== item.key) : [...cur, item.key];
      if (dir === "left") updateSelected(next, otherSel());
      else updateSelected(otherSel(), next);
    };

    const toggleAll = (checked: boolean) => {
      if (formItem.disabled()) return;
      const filteredIds = enabledInList().map((it) => it.key);
      const filteredSet = new Set(filteredIds);
      const curSet = new Set(selKeys());
      if (checked) {
        for (const id of filteredIds) curSet.add(id);
      } else {
        for (const id of filteredSet) curSet.delete(id);
      }
      const next = Array.from(curSet);
      if (dir === "left") updateSelected(next, otherSel());
      else updateSelected(otherSel(), next);
    };

    const invertCurrent = () => {
      if (formItem.disabled()) return;
      const curSet = new Set(selKeys());
      const nextSet = new Set(curSet);
      for (const it of pagedList()) {
        if (it.disabled) continue;
        if (nextSet.has(it.key)) nextSet.delete(it.key);
        else nextSet.add(it.key);
      }
      const next = Array.from(nextSet);
      if (dir === "left") updateSelected(next, otherSel());
      else updateSelected(otherSel(), next);
    };

    const title = () =>
      props.titles?.[dir === "left" ? 0 : 1] ?? locale().titles[dir === "left" ? 0 : 1];

    return (
      <div
        class={semantic.cls("section", `${prefix()}-list`)}
        style={mergeStyle(semantic.sty("section"), props.listStyle)}
      >
        <div
          class={semantic.cls("header", `${prefix()}-list-header`)}
          style={semantic.sty("header")}
        >
          <div class={`${prefix()}-list-header-left`}>
            <Show when={props.showSelectAll !== false}>
              <Checkbox
                checked={allChecked()}
                indeterminate={someChecked()}
                disabled={formItem.disabled() || enabledInList().length === 0}
                onChange={(e) => toggleAll(e.target.checked)}
              />
              <Dropdown
                disabled={formItem.disabled()}
                trigger="click"
                menu={{
                  items: [
                    { key: "all", label: locale().selectAll, onClick: () => toggleAll(true) },
                    { key: "invert", label: locale().selectInvert, onClick: invertCurrent },
                    {
                      key: "none",
                      label: locale().selectCurrent === "全选当页" ? "清空所有" : "Clear all",
                      onClick: () => toggleAll(false),
                    },
                  ],
                }}
              >
                <button
                  type="button"
                  class={`${prefix()}-list-header-dropdown`}
                  aria-label="Selection options"
                >
                  <ChevronDownIcon size={12} />
                </button>
              </Dropdown>
            </Show>
            <span class={`${prefix()}-list-header-selected`}>
              {(() => {
                const filteredSelected = list().filter((it) => selectedSet().has(it.key)).length;
                return `${filteredSelected > 0 ? `${filteredSelected}/` : ""}${list().length} ${list().length > 1 ? locale().itemsUnit : locale().itemUnit}`;
              })()}
            </span>
          </div>
          <span class={`${prefix()}-list-header-title`}>{title()}</span>
        </div>

        <div class={semantic.cls("body", `${prefix()}-list-body`)} style={semantic.sty("body")}>
          <Show when={props.showSearch}>
            <div class={`${prefix()}-list-body-search-wrapper`}>
              <NoFormStyle override status>
                <Input
                  size="small"
                  allowClear
                  disabled={formItem.disabled()}
                  prefix={<SearchIcon size={13} />}
                  placeholder={locale().searchPlaceholder}
                  value={query()}
                  onInput={(e) => setQuery(e.currentTarget.value)}
                  onClear={() => setQuery("")}
                />
              </NoFormStyle>
            </div>
          </Show>

          <ul class={semantic.cls("list", `${prefix()}-list-content`)} style={semantic.sty("list")}>
            <Show
              when={pagedList().length > 0}
              fallback={
                <li style={{ padding: "16px 8px" }}>
                  <Empty
                    image={Empty.PRESENTED_IMAGE_SIMPLE}
                    description={locale().notFoundContent}
                  />
                </li>
              }
            >
              <For each={pagedList()} keyed={(item) => item.key}>
                {(item) => {
                  const checked = () => selectedSet().has(item().key);
                  const disabled = () => Boolean(formItem.disabled() || item().disabled);
                  return (
                    <li
                      class={semantic.cls(
                        "item",
                        `${prefix()}-list-content-item`,
                        checked() && `${prefix()}-list-content-item-checked`,
                        disabled() && `${prefix()}-list-content-item-disabled`
                      )}
                      style={semantic.sty("item")}
                      onClick={() => toggleOne(item())}
                    >
                      <span onClick={(e) => e.stopPropagation()}>
                        <Checkbox
                          checked={checked()}
                          disabled={disabled()}
                          onChange={() => toggleOne(item())}
                        />
                      </span>
                      <span class={`${prefix()}-list-content-item-text`}>
                        {props.render ? props.render(item()) : (item().title ?? item().key)}
                      </span>
                    </li>
                  );
                }}
              </For>
            </Show>
          </ul>
        </div>

        <Show when={props.pagination && list().length > pageSize()}>
          <div class={cx(`${prefix()}-list-footer`, `${prefix()}-list-footer-pagination`)}>
            <NoFormStyle override status>
              <Pagination
                simple
                size="small"
                current={page()}
                pageSize={pageSize()}
                total={list().length}
                onChange={(p) => setPage(p)}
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

  return (
    <div
      class={semantic.cls(
        "root",
        prefix(),
        formItem.status() && `${prefix()}-status-${formItem.status()}`,
        formItem.disabled() && `${prefix()}-disabled`
      )}
      style={semantic.sty("root")}
    >
      {renderPane("left")}
      <div class={semantic.cls("actions", `${prefix()}-operation`)} style={semantic.sty("actions")}>
        <Button
          type="primary"
          size="small"
          disabled={formItem.disabled() || leftSelected().length === 0}
          icon={<ChevronRightIcon size={14} />}
          onClick={moveToRight}
        >
          {props.operations?.[0]}
        </Button>
        <Show when={!props.oneWay}>
          <Button
            type="primary"
            size="small"
            disabled={formItem.disabled() || rightSelected().length === 0}
            icon={<ChevronLeftIcon size={14} />}
            onClick={moveToLeft}
          >
            {props.operations?.[1]}
          </Button>
        </Show>
      </div>
      {renderPane("right")}
    </div>
  );
}

export default Transfer;
