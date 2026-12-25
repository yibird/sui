import { createEffect, createMemo, createSignal, For, Show, untrack } from "solid-js";
import type { JSX } from "@solidjs/web";
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  DoubleLeftIcon,
  DoubleRightIcon,
  EllipsisIcon,
  isBrowser,
  resolveSemantic,
  type SemanticProps,
} from "_utils/index";
import { useComponentConfig, useConfig } from "_hooks/useConfig";
import { useControlledState } from "_hooks/useControlledState";
import { useLocale } from "_hooks/useLocale";
import { NoFormStyle } from "../form/context";
import { Select } from "../select";
import "./style/index.less";

export type PaginationSlots = "root" | "item";

export interface PaginationProps extends SemanticProps<PaginationSlots> {
  current?: number;
  defaultCurrent?: number;
  total?: number;
  pageSize?: number;
  defaultPageSize?: number;
  pageSizeOptions?: Array<string | number>;
  showSizeChanger?: boolean;
  totalBoundaryShowSizeChanger?: number;
  showQuickJumper?: boolean | { goButton?: JSX.Element };
  showTotal?: (total: number, range: [number, number]) => JSX.Element;
  showLessItems?: boolean;
  simple?: boolean | { readOnly?: boolean };
  size?: "small" | "default" | "medium" | "large";
  align?: "start" | "center" | "end";
  disabled?: boolean;
  hideOnSinglePage?: boolean;
  showTitle?: boolean;
  itemRender?: (
    page: number,
    type: "page" | "prev" | "next" | "jump-prev" | "jump-next",
    originalElement: JSX.Element
  ) => JSX.Element;
  onChange?: (page: number, pageSize: number) => void;
  onShowSizeChange?: (current: number, size: number) => void;
}

export function Pagination(props: PaginationProps) {
  const config = useConfig();
  const cfgPart = useComponentConfig("pagination");
  const locale = useLocale("Pagination");
  const semantic = resolveSemantic(cfgPart, () => props);
  const prefix = () => config().getPrefixCls("pagination");

  const [pageSize, setPageSize] = useControlledState<number>({
    value: () => props.pageSize,
    defaultValue: untrack(() => props.defaultPageSize ?? 10),
  });

  const [current, setCurrent] = useControlledState<number>({
    value: () => props.current,
    defaultValue: untrack(() => props.defaultCurrent ?? 1),
  });

  const [jumpInput, setJumpInput] = createSignal("");
  const [hoverPrev5, setHoverPrev5] = createSignal(false);
  const [hoverNext5, setHoverNext5] = createSignal(false);
  const [sizeOpen, setSizeOpen] = createSignal(false);

  const normalizedSize = () =>
    props.size === "small" ? "small" : props.size === "large" ? "large" : "default";
  const isSimple = () => Boolean(props.simple);
  const simpleReadOnly = () => typeof props.simple === "object" && Boolean(props.simple.readOnly);
  const hasQuickJumper = () => Boolean(props.showQuickJumper);
  const quickJumperGoButton = () =>
    typeof props.showQuickJumper === "object" ? props.showQuickJumper.goButton : undefined;

  const handleSizeEscape = (e: KeyboardEvent) => {
    if (e.key === "Escape") {
      setSizeOpen(false);
    }
  };

  // Ensure showSizeChanger Select always closes cleanly on Escape
  createEffect(
    () => sizeOpen() && !props.disabled,
    (isOpen) => {
      if (!isBrowser || !isOpen) return;
      document.addEventListener("keydown", handleSizeEscape, true);
      return () => document.removeEventListener("keydown", handleSizeEscape, true);
    }
  );

  const total = () => Math.max(0, props.total ?? 0);
  const totalPages = createMemo(() => Math.max(1, Math.ceil(total() / Math.max(1, pageSize()))));
  const safeCurrent = () => Math.min(Math.max(1, current()), totalPages());
  const range = createMemo<[number, number]>(() => {
    if (total() === 0) return [0, 0];
    const start = (safeCurrent() - 1) * pageSize() + 1;
    const end = Math.min(total(), safeCurrent() * pageSize());
    return [start, end];
  });

  const goPage = (p: number) => {
    if (props.disabled) return;
    const target = Math.min(Math.max(1, p), totalPages());
    if (target === safeCurrent()) return;
    setCurrent(target);
    props.onChange?.(target, pageSize());
  };

  const changeSize = (nextSize: number) => {
    if (props.disabled) return;
    const newTotalPages = Math.max(1, Math.ceil(total() / nextSize));
    const nextPage = Math.min(safeCurrent(), newTotalPages);
    setPageSize(nextSize);
    setCurrent(nextPage);
    setSizeOpen(false);
    props.onShowSizeChange?.(nextPage, nextSize);
    props.onChange?.(nextPage, nextSize);
  };

  const pageTokens = createMemo<Array<number | "jump-prev" | "jump-next">>(() => {
    const tp = totalPages();
    const cur = safeCurrent();
    const buffer = props.showLessItems ? 1 : 2;
    if (tp <= 7) {
      return Array.from({ length: tp }, (_, i) => i + 1);
    }
    const items: Array<number | "jump-prev" | "jump-next"> = [1];
    const left = Math.max(2, cur - buffer);
    const right = Math.min(tp - 1, cur + buffer);
    if (left > 2) items.push("jump-prev");
    for (let i = left; i <= right; i++) items.push(i);
    if (right < tp - 1) items.push("jump-next");
    items.push(tp);
    return items;
  });

  const showSizeChanger = () =>
    props.showSizeChanger !== undefined
      ? props.showSizeChanger
      : total() > (props.totalBoundaryShowSizeChanger ?? 50);

  const sizeOptions = createMemo(() =>
    (props.pageSizeOptions ?? [10, 20, 50, 100]).map((sz) => ({
      value: Number(sz),
      label: `${sz} ${locale().itemsPerPage}`,
    }))
  );

  const renderItem = (
    page: number,
    type: "page" | "prev" | "next" | "jump-prev" | "jump-next",
    el: JSX.Element
  ) => (props.itemRender ? props.itemRender(page, type, el) : el);

  const commitJump = (raw: string) => {
    const num = parseInt(raw, 10);
    if (Number.isFinite(num)) goPage(num);
    setJumpInput("");
  };

  return (
    <Show when={!(props.hideOnSinglePage && totalPages() <= 1)}>
      <NoFormStyle override status>
        <ul
          class={semantic.cls(
            "root",
            prefix(),
            `${prefix()}-${props.align ?? "start"}`,
            normalizedSize() === "small" && `${prefix()}-small`,
            normalizedSize() === "large" && `${prefix()}-large`,
            isSimple() && `${prefix()}-simple`,
            props.disabled && `${prefix()}-disabled`
          )}
          style={semantic.sty("root")}
        >
          <Show when={props.showTotal}>
            <li class={`${prefix()}-total-text`}>{props.showTotal!(total(), range())}</li>
          </Show>

          <li>
            <button
              type="button"
              class={semantic.cls("item", `${prefix()}-prev`)}
              style={semantic.sty("item")}
              disabled={props.disabled || safeCurrent() <= 1}
              aria-label={locale().prevPage}
              title={props.showTitle !== false ? locale().prevPage : undefined}
              onClick={() => goPage(safeCurrent() - 1)}
            >
              {renderItem(safeCurrent() - 1, "prev", <ChevronLeftIcon size={14} />)}
            </button>
          </li>

          <Show
            when={!isSimple()}
            fallback={
              <li class={`${prefix()}-simple-pager`}>
                <input
                  type="text"
                  inputmode="numeric"
                  value={String(safeCurrent())}
                  readonly={simpleReadOnly()}
                  disabled={props.disabled}
                  aria-label={locale().page}
                  onKeyDown={(e) => {
                    if (!simpleReadOnly() && e.key === "Enter" && !e.isComposing) {
                      commitJump(e.currentTarget.value);
                    }
                  }}
                />
                <span>/</span>
                <span>{totalPages()}</span>
              </li>
            }
          >
            <For each={pageTokens()}>
              {(tok) => {
                if (tok === "jump-prev") {
                  return (
                    <li>
                      <button
                        type="button"
                        disabled={props.disabled}
                        class={semantic.cls("item", `${prefix()}-jump-prev`)}
                        style={semantic.sty("item")}
                        aria-label={locale().prev5}
                        onMouseEnter={() => setHoverPrev5(true)}
                        onMouseLeave={() => setHoverPrev5(false)}
                        onClick={() => goPage(safeCurrent() - 5)}
                      >
                        {renderItem(
                          Math.max(1, safeCurrent() - 5),
                          "jump-prev",
                          hoverPrev5() ? <DoubleLeftIcon size={14} /> : <EllipsisIcon size={14} />
                        )}
                      </button>
                    </li>
                  );
                }
                if (tok === "jump-next") {
                  return (
                    <li>
                      <button
                        type="button"
                        disabled={props.disabled}
                        class={semantic.cls("item", `${prefix()}-jump-next`)}
                        style={semantic.sty("item")}
                        aria-label={locale().next5}
                        onMouseEnter={() => setHoverNext5(true)}
                        onMouseLeave={() => setHoverNext5(false)}
                        onClick={() => goPage(safeCurrent() + 5)}
                      >
                        {renderItem(
                          Math.min(totalPages(), safeCurrent() + 5),
                          "jump-next",
                          hoverNext5() ? <DoubleRightIcon size={14} /> : <EllipsisIcon size={14} />
                        )}
                      </button>
                    </li>
                  );
                }
                const active = () => tok === safeCurrent();
                return (
                  <li>
                    <button
                      type="button"
                      disabled={props.disabled}
                      class={semantic.cls(
                        "item",
                        `${prefix()}-item`,
                        active() && `${prefix()}-item-active`
                      )}
                      style={semantic.sty("item")}
                      aria-current={active() ? "page" : undefined}
                      onClick={() => goPage(tok)}
                    >
                      {renderItem(tok, "page", tok)}
                    </button>
                  </li>
                );
              }}
            </For>
          </Show>

          <li>
            <button
              type="button"
              class={semantic.cls("item", `${prefix()}-next`)}
              style={semantic.sty("item")}
              disabled={props.disabled || safeCurrent() >= totalPages()}
              aria-label={locale().nextPage}
              title={props.showTitle !== false ? locale().nextPage : undefined}
              onClick={() => goPage(safeCurrent() + 1)}
            >
              {renderItem(safeCurrent() + 1, "next", <ChevronRightIcon size={14} />)}
            </button>
          </li>

          <Show when={!isSimple() && (showSizeChanger() || hasQuickJumper())}>
            <li class={`${prefix()}-options`}>
              <Show when={showSizeChanger()}>
                <div class={`${prefix()}-options-size-changer`}>
                  <Select
                    size={
                      normalizedSize() === "small"
                        ? "small"
                        : normalizedSize() === "large"
                          ? "large"
                          : "middle"
                    }
                    disabled={props.disabled}
                    open={sizeOpen() && !props.disabled}
                    onOpenChange={setSizeOpen}
                    value={pageSize()}
                    options={sizeOptions()}
                    classes={{ popup: `${prefix()}-size-changer-popup` }}
                    onChange={(val) => changeSize(Number(val))}
                  />
                </div>
              </Show>
              <Show when={hasQuickJumper()}>
                <span class={`${prefix()}-options-quick-jumper`}>
                  <span>{locale().jumpTo}</span>
                  <input
                    type="text"
                    inputmode="numeric"
                    value={jumpInput()}
                    disabled={props.disabled}
                    onInput={(e) => setJumpInput(e.currentTarget.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && !e.isComposing) commitJump(e.currentTarget.value);
                    }}
                    onBlur={(e) => {
                      if (!quickJumperGoButton() && e.currentTarget.value) {
                        commitJump(e.currentTarget.value);
                      }
                    }}
                  />
                  <span>{locale().page}</span>
                  <Show when={quickJumperGoButton()}>
                    {(btn) => (
                      <span
                        class={`${prefix()}-options-quick-jumper-go`}
                        onClick={() => {
                          if (!props.disabled) commitJump(jumpInput());
                        }}
                      >
                        {btn()}
                      </span>
                    )}
                  </Show>
                </span>
              </Show>
            </li>
          </Show>
        </ul>
      </NoFormStyle>
    </Show>
  );
}

export default Pagination;
