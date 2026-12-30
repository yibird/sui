import { createEffect, createMemo, createSignal, For, Show, untrack } from "solid-js";
import { Dynamic, type JSX } from "@solidjs/web";
import { clamp, isFiniteNumber, isObject, resolveSemantic, triggerWave } from "_utils/index";
import { ChevronLeft, ChevronRight, DoubleLeft, DoubleRight, Ellipsis } from "_icon";
import { useBreakpoint } from "_hooks/useBreakpoint";
import { useComponentConfig, useConfig } from "_hooks/useConfig";
import { useControlledState } from "_hooks/useControlledState";
import { useLocale } from "_hooks/useLocale";
import { NoFormStyle } from "../form/context";
import { Select } from "../select";
import type { PaginationProps } from "./types";
import "./style/index.less";

export function Pagination(props: PaginationProps) {
  const config = useConfig();
  const cfgPart = useComponentConfig("pagination");
  const baseLocale = useLocale("Pagination");
  const locale = createMemo(() =>
    props.locale ? { ...baseLocale(), ...props.locale } : baseLocale()
  );
  const screens = useBreakpoint(() => Boolean(props.responsive && !props.size));
  const semantic = resolveSemantic(cfgPart, () => props);
  const prefix = () => config().getPrefixCls("pagination", props.prefixCls);

  const [pageSize, setPageSize] = useControlledState<number>({
    value: () => props.pageSize,
    defaultValue: untrack(() => props.defaultPageSize ?? 10),
  });

  const [current, setCurrent] = useControlledState<number>({
    value: () => props.current,
    defaultValue: untrack(() => props.defaultCurrent ?? 1),
  });

  const [jumpInput, setJumpInput] = createSignal("");
  const [simpleDraft, setSimpleDraft] = createSignal(
    String(
      Math.min(
        Math.max(1, untrack(current)),
        Math.max(
          1,
          Math.ceil(
            Math.max(
              0,
              untrack(() => props.total ?? 0)
            ) / Math.max(1, untrack(pageSize))
          )
        )
      )
    )
  );
  let simpleInputRef: HTMLInputElement | undefined;
  const [hoverPrev5, setHoverPrev5] = createSignal(false);
  const [hoverNext5, setHoverNext5] = createSignal(false);
  const [sizeOpen, setSizeOpen] = createSignal(false);

  const normalizedSize = () => {
    if (props.size) {
      return props.size === "small" ? "small" : props.size === "large" ? "large" : "default";
    }
    if (props.responsive && screens().xs) return "small";
    return "default";
  };
  const isSimple = () => Boolean(props.simple);
  const simpleReadOnly = () => isObject(props.simple) && Boolean(props.simple.readOnly);
  const hasQuickJumper = () => Boolean(props.showQuickJumper);
  const quickJumperGoButton = () =>
    isObject(props.showQuickJumper) ? props.showQuickJumper.goButton : undefined;
  const isDisabled = () => Boolean(props.disabled ?? config().componentDisabled);

  const total = () => Math.max(0, props.total ?? 0);
  const totalPages = createMemo(() => Math.max(1, Math.ceil(total() / Math.max(1, pageSize()))));
  const safeCurrent = () => clamp(current(), 1, totalPages());

  createEffect(
    () => safeCurrent(),
    (cur) => {
      const next = String(cur);
      setSimpleDraft(next);
      if (simpleInputRef && simpleInputRef.value !== next) {
        simpleInputRef.value = next;
      }
    }
  );
  const range = createMemo<[number, number]>(() => {
    if (total() === 0) return [0, 0];
    const start = (safeCurrent() - 1) * pageSize() + 1;
    const end = Math.min(total(), safeCurrent() * pageSize());
    return [start, end];
  });

  const goPage = (p: number) => {
    if (isDisabled()) return;
    const target = clamp(p, 1, totalPages());
    if (target === safeCurrent()) return;
    setCurrent(target);
    props.onChange?.(target, pageSize());
  };

  const changeSize = (nextSize: number) => {
    if (isDisabled()) return;
    const prevSize = pageSize();
    const prevPage = safeCurrent();
    const newTotalPages = Math.max(1, Math.ceil(total() / nextSize));
    const nextPage = Math.min(prevPage, newTotalPages);
    const recommendPage = Math.max(
      1,
      Math.min(newTotalPages, Math.floor(((prevPage - 1) * prevSize) / nextSize) + 1)
    );
    setPageSize(nextSize);
    setCurrent(nextPage);
    setSizeOpen(false);
    props.onShowSizeChange?.(nextPage, nextSize);
    props.onChange?.(nextPage, nextSize, { recommendPage });
  };

  const pageTokens = createMemo<Array<number | "jump-prev" | "jump-next">>(() => {
    if (total() === 0) return [];
    const tp = totalPages();
    const cur = safeCurrent();
    const buffer = props.showLessItems ? 1 : 2;
    if (tp <= 7) {
      return Array.from({ length: tp }, (_, i) => i + 1);
    }
    let left = Math.max(1, cur - buffer);
    let right = Math.min(tp, cur + buffer);
    if (cur - 1 <= buffer) right = Math.min(tp, 1 + buffer * 2);
    if (tp - cur <= buffer) left = Math.max(1, tp - buffer * 2);
    const items: Array<number | "jump-prev" | "jump-next"> = [];
    if (left > 1) items.push(1);
    if (left > 2) items.push("jump-prev");
    for (let i = left; i <= right; i++) items.push(i);
    if (right < tp - 1) items.push("jump-next");
    if (right < tp) items.push(tp);
    return items;
  });

  const showSizeChanger = () =>
    props.showSizeChanger !== undefined
      ? props.showSizeChanger
      : cfgPart()?.showSizeChanger !== undefined
        ? Boolean(cfgPart()!.showSizeChanger)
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
    if (isFiniteNumber(num)) goPage(num);
    setJumpInput("");
  };

  const commitSimple = (raw: string) => {
    if (simpleReadOnly()) return;
    const num = parseInt(raw, 10);
    if (isFiniteNumber(num)) goPage(num);
    const synced = String(safeCurrent());
    setSimpleDraft(synced);
    if (simpleInputRef) simpleInputRef.value = synced;
  };

  const isRtl = () => config().direction === "rtl";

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
            isDisabled() && `${prefix()}-disabled`,
            isRtl() && `${prefix()}-rtl`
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
              disabled={isDisabled() || safeCurrent() <= 1}
              aria-label={locale().prevPage}
              title={props.showTitle !== false ? locale().prevPage : undefined}
              onClick={(e) => {
                if (!isDisabled() && safeCurrent() > 1 && !config().wave?.disabled) {
                  triggerWave(e.currentTarget, "var(--s-primary)", config().prefixCls);
                }
                goPage(safeCurrent() - 1);
              }}
            >
              {renderItem(
                safeCurrent() - 1,
                "prev",
                props.prevIcon ?? (isRtl() ? <ChevronRight size={14} /> : <ChevronLeft size={14} />)
              )}
            </button>
          </li>

          <Show
            when={!isSimple()}
            fallback={
              <li class={`${prefix()}-simple-pager`}>
                <input
                  ref={(el) => {
                    simpleInputRef = el;
                  }}
                  type="text"
                  inputmode="numeric"
                  value={simpleDraft()}
                  readonly={simpleReadOnly()}
                  disabled={isDisabled()}
                  aria-label={locale().page}
                  onInput={(e) => {
                    if (!simpleReadOnly()) setSimpleDraft(e.currentTarget.value);
                  }}
                  onBlur={(e) => {
                    if (!simpleReadOnly()) commitSimple(e.currentTarget.value);
                  }}
                  onKeyDown={(e) => {
                    if (simpleReadOnly() || e.isComposing) return;
                    if (e.key === "Enter") {
                      commitSimple(e.currentTarget.value);
                    } else if (e.key === "ArrowUp") {
                      e.preventDefault();
                      goPage(safeCurrent() + 1);
                    } else if (e.key === "ArrowDown") {
                      e.preventDefault();
                      goPage(safeCurrent() - 1);
                    }
                  }}
                />
                <span>/</span>
                <span>{totalPages()}</span>
              </li>
            }
          >
            <For each={pageTokens()} keyed>
              {(tok) => {
                if (tok === "jump-prev") {
                  return (
                    <li>
                      <button
                        type="button"
                        disabled={isDisabled()}
                        class={semantic.cls("item", `${prefix()}-jump-prev`)}
                        style={semantic.sty("item")}
                        aria-label={locale().prev5}
                        title={props.showTitle !== false ? locale().prev5 : undefined}
                        onMouseEnter={() => setHoverPrev5(true)}
                        onMouseLeave={() => setHoverPrev5(false)}
                        onFocus={() => setHoverPrev5(true)}
                        onBlur={() => setHoverPrev5(false)}
                        onClick={(e) => {
                          if (!isDisabled() && !config().wave?.disabled) {
                            triggerWave(e.currentTarget, "var(--s-primary)", config().prefixCls);
                          }
                          setHoverPrev5(false);
                          goPage(safeCurrent() - 5);
                        }}
                      >
                        {renderItem(
                          Math.max(1, safeCurrent() - 5),
                          "jump-prev",
                          hoverPrev5() ? (
                            (props.jumpPrevIcon ??
                              (isRtl() ? <DoubleRight size={14} /> : <DoubleLeft size={14} />))
                          ) : (
                            <Ellipsis size={14} />
                          )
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
                        disabled={isDisabled()}
                        class={semantic.cls("item", `${prefix()}-jump-next`)}
                        style={semantic.sty("item")}
                        aria-label={locale().next5}
                        title={props.showTitle !== false ? locale().next5 : undefined}
                        onMouseEnter={() => setHoverNext5(true)}
                        onMouseLeave={() => setHoverNext5(false)}
                        onFocus={() => setHoverNext5(true)}
                        onBlur={() => setHoverNext5(false)}
                        onClick={(e) => {
                          if (!isDisabled() && !config().wave?.disabled) {
                            triggerWave(e.currentTarget, "var(--s-primary)", config().prefixCls);
                          }
                          setHoverNext5(false);
                          goPage(safeCurrent() + 5);
                        }}
                      >
                        {renderItem(
                          Math.min(totalPages(), safeCurrent() + 5),
                          "jump-next",
                          hoverNext5() ? (
                            (props.jumpNextIcon ??
                              (isRtl() ? <DoubleLeft size={14} /> : <DoubleRight size={14} />))
                          ) : (
                            <Ellipsis size={14} />
                          )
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
                      disabled={isDisabled()}
                      class={semantic.cls(
                        "item",
                        `${prefix()}-item`,
                        active() && `${prefix()}-item-active`
                      )}
                      style={semantic.sty("item")}
                      title={props.showTitle !== false ? String(tok) : undefined}
                      aria-current={active() ? "page" : undefined}
                      onClick={(e) => {
                        if (!isDisabled() && !config().wave?.disabled) {
                          triggerWave(e.currentTarget, "var(--s-primary)", config().prefixCls);
                        }
                        goPage(tok);
                      }}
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
              disabled={isDisabled() || safeCurrent() >= totalPages()}
              aria-label={locale().nextPage}
              title={props.showTitle !== false ? locale().nextPage : undefined}
              onClick={(e) => {
                if (!isDisabled() && safeCurrent() < totalPages() && !config().wave?.disabled) {
                  triggerWave(e.currentTarget, "var(--s-primary)", config().prefixCls);
                }
                goPage(safeCurrent() + 1);
              }}
            >
              {renderItem(
                safeCurrent() + 1,
                "next",
                props.nextIcon ?? (isRtl() ? <ChevronLeft size={14} /> : <ChevronRight size={14} />)
              )}
            </button>
          </li>

          <Show when={!isSimple() && (showSizeChanger() || hasQuickJumper())}>
            <li class={`${prefix()}-options`}>
              <Show when={showSizeChanger()}>
                <div class={`${prefix()}-options-size-changer`}>
                  <Show
                    when={props.components?.sizeChanger}
                    fallback={
                      <Select
                        {...(isObject(showSizeChanger())
                          ? (showSizeChanger() as Record<string, any>)
                          : {})}
                        size={
                          normalizedSize() === "small"
                            ? "small"
                            : normalizedSize() === "large"
                              ? "large"
                              : "middle"
                        }
                        disabled={isDisabled()}
                        open={sizeOpen() && !isDisabled()}
                        onOpenChange={setSizeOpen}
                        value={pageSize()}
                        options={sizeOptions()}
                        classes={{ popup: { root: `${prefix()}-size-changer-popup` } }}
                        onChange={(val) => changeSize(Number(val))}
                      />
                    }
                  >
                    {(CustomSizeChanger) => (
                      <Dynamic
                        component={CustomSizeChanger()}
                        value={pageSize()}
                        disabled={isDisabled()}
                        size={
                          normalizedSize() === "small"
                            ? "small"
                            : normalizedSize() === "large"
                              ? "large"
                              : "middle"
                        }
                        options={sizeOptions()}
                        onChange={(val: number) => changeSize(Number(val))}
                      />
                    )}
                  </Show>
                </div>
              </Show>
              <Show when={hasQuickJumper()}>
                <span class={`${prefix()}-options-quick-jumper`}>
                  <span>{locale().jumpTo}</span>
                  <input
                    type="text"
                    inputmode="numeric"
                    aria-label={locale().page}
                    value={jumpInput()}
                    disabled={isDisabled()}
                    onInput={(e) => setJumpInput(e.currentTarget.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && !e.isComposing && e.keyCode !== 229) {
                        commitJump(e.currentTarget.value);
                      }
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
                          if (!isDisabled()) commitJump(jumpInput());
                        }}
                      >
                        {btn() === true ? (
                          <button
                            type="button"
                            disabled={isDisabled()}
                            class={`${prefix()}-options-quick-jumper-button`}
                          >
                            {config().locale?.locale?.toLowerCase().startsWith("zh")
                              ? "确定"
                              : "Go"}
                          </button>
                        ) : (
                          btn()
                        )}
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
