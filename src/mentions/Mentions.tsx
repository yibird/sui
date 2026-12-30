import { createEffect, createMemo, createSignal, For, onSettled, Show, untrack } from "solid-js";
import {
  cx,
  getTextareaMetrics,
  isObject,
  isString,
  markOverlayEscapeHandled,
  resolveSemantic,
} from "_utils/index";
import { CloseCircleFilled } from "_icon";
import { useComponentConfig, useConfig } from "_hooks/useConfig";
import { useControlledState } from "_hooks/useControlledState";
import { observeResize } from "_hooks/useResizeObserver";
import { useFormItemControl } from "../form/useFormItem";
import { normalizeSize } from "../config-provider/context";
import { Popup } from "../_internal/Popup";
import { Empty } from "../empty";
import { Spin } from "../spin";
import type { MentionsConfig, MentionsEntity, MentionsOptionProps, MentionsProps } from "./types";
import "./style/index.less";

function defaultValidateSearch(text: string, splitChar: string) {
  return splitChar === "" ? true : !text.includes(splitChar);
}

function getMentions(value = "", config: MentionsConfig = {}): MentionsEntity[] {
  const { prefix = "@", split = " " } = config;
  const prefixList = Array.isArray(prefix) ? prefix : [prefix];
  const separator = split === " " ? /[ \r\n]+/ : split;
  return value.split(separator).reduce<MentionsEntity[]>((list, str = "") => {
    let hitPrefix: string | null = null;
    prefixList.some((prefixStr) => {
      if (str.slice(0, prefixStr.length) === prefixStr) {
        hitPrefix = prefixStr;
        return true;
      }
      return false;
    });
    if (hitPrefix !== null) {
      const entity = { prefix: hitPrefix, value: str.slice((hitPrefix as string).length) };
      if (entity.value) list.push(entity);
    }
    return list;
  }, []);
}

function MentionsBase(props: MentionsProps) {
  const config = useConfig();
  const cfgPart = useComponentConfig("mentions");
  const formItem = useFormItemControl({
    size: () => props.size,
    disabled: () => props.disabled,
    variant: () => props.variant ?? cfgPart()?.variant,
    status: () => props.status,
    id: () => props.id,
  });
  const semantic = resolveSemantic(cfgPart, () => props);
  const prefixCls = () => config().getPrefixCls("mentions", props.prefixCls);

  const [value, setValue] = useControlledState<string>({
    value: () => formItem.getValue<string>(props.value),
    isControlled: () => formItem.isControlled(props.value),
    defaultValue: untrack(() => props.defaultValue ?? ""),
    onChange: (next) => props.onChange?.(next),
  });

  const [measuring, setMeasuring] = createSignal(false);
  const [activePrefix, setActivePrefix] = createSignal("@");
  const [query, setQuery] = createSignal("");
  const [measureStart, setMeasureStart] = createSignal(-1);
  const [activeIdx, setActiveIdx] = createSignal(0);
  const [focused, setFocused] = createSignal(false);
  const [syncTick, setSyncTick] = createSignal(0);

  let rootRef: HTMLDivElement | undefined;
  let textareaRef: HTMLTextAreaElement | undefined;
  let listboxRef: HTMLDivElement | undefined;
  let selectRaf: number | undefined;
  let blurTimer: number | undefined;
  let suppressEnterTimer: number | undefined;
  let pendingEnterSelection: { value: string; pos: number } | null = null;
  const size = () => normalizeSize(formItem.size());
  const isZh = () => Boolean(config().locale?.locale?.toLowerCase().startsWith("zh"));

  const clearBlurTimer = () => {
    if (blurTimer !== undefined) {
      window.clearTimeout(blurTimer);
      blurTimer = undefined;
    }
  };

  const clearSuppressEnter = () => {
    if (suppressEnterTimer !== undefined) {
      window.clearTimeout(suppressEnterTimer);
      suppressEnterTimer = undefined;
    }
    pendingEnterSelection = null;
  };

  const cancelSelectRaf = () => {
    if (selectRaf !== undefined) {
      window.cancelAnimationFrame(selectRaf);
      selectRaf = undefined;
    }
  };

  createEffect(
    () => Boolean(props.onResize),
    (hasOnResize) => {
      if (!hasOnResize || !textareaRef) return;
      let lastW = 0;
      let lastH = 0;
      return observeResize(textareaRef, (entry) => {
        const w = entry.contentRect.width;
        const h = entry.contentRect.height;
        if (w !== lastW || h !== lastH) {
          lastW = w;
          lastH = h;
          props.onResize?.({ width: w, height: h });
        }
      });
    }
  );

  onSettled(() => () => {
    cancelSelectRaf();
    clearBlurTimer();
    clearSuppressEnter();
    rootRef = undefined;
    textareaRef = undefined;
  });

  createEffect(
    () => ({ val: value(), _sync: syncTick() }),
    ({ val }) => {
      const next = val ?? "";
      if (textareaRef && textareaRef.value !== next) {
        textareaRef.value = next;
        if (untrack(measuring)) {
          untrack(() => checkTrigger(next, textareaRef!.selectionStart ?? next.length));
        }
      }
    }
  );

  createEffect(
    () => ({ val: value(), auto: props.autoSize, sz: size() }),
    ({ auto, sz }, prev) => {
      if (!textareaRef) return;
      if (!auto) {
        if (prev?.auto) textareaRef.style.height = "";
        return;
      }
      textareaRef.style.height = "auto";
      const metrics = getTextareaMetrics(textareaRef, sz);
      const lineHeight = metrics.lineHeight;
      const padV = metrics.hasComputedStyle ? metrics.padY : 8;
      const fallbackMinH = sz === "small" ? 22 : sz === "large" ? 38 : 30;
      const computedMinH =
        typeof getComputedStyle === "function"
          ? parseFloat(getComputedStyle(textareaRef).minHeight)
          : Number.NaN;
      const baseMinH =
        Number.isFinite(computedMinH) && computedMinH > 0 ? computedMinH : fallbackMinH;
      const minH = isObject(auto) && auto.minRows ? auto.minRows * lineHeight + padV : baseMinH;
      const maxH = isObject(auto) && auto.maxRows ? auto.maxRows * lineHeight + padV : Infinity;
      textareaRef.style.height = `${Math.max(minH, Math.min(textareaRef.scrollHeight, maxH))}px`;
    }
  );

  const prefixes = createMemo(() => {
    const p = props.prefix ?? "@";
    return Array.isArray(p) ? p : [p];
  });

  const splitChar = () => props.split ?? " ";

  const resolvedAllowClear = () => {
    const raw = props.allowClear ?? cfgPart()?.allowClear;
    if (!raw) return false;
    return raw;
  };
  const clearCfg = () => {
    const raw = resolvedAllowClear();
    return isObject(raw) ? raw : undefined;
  };

  const resolvedClearIcon = () => {
    const raw = resolvedAllowClear();
    if (props.clearIcon) return props.clearIcon;
    if (isObject(raw) && raw.clearIcon) return raw.clearIcon;
    return <CloseCircleFilled size={13} />;
  };

  const filteredOptions = createMemo<MentionsOptionProps[]>(() => {
    const list = props.options ?? [];
    if (props.loading) return list;
    if (props.filterOption === false) return list;
    const q = query().toLowerCase();
    return list.filter((opt) => {
      if (props.filterOption) return props.filterOption(query(), opt);
      return (
        opt.value.toLowerCase().includes(q) ||
        (isString(opt.label) && opt.label.toLowerCase().includes(q))
      );
    });
  });

  const findEnabled = (start: number, step: 1 | -1): number => {
    const list = filteredOptions();
    if (list.length === 0) return -1;
    for (let i = 0; i < list.length; i++) {
      const idx = (start + i * step + list.length) % list.length;
      if (!list[idx].disabled) return idx;
    }
    return -1;
  };

  const checkTrigger = (text: string, cursor: number) => {
    if (props.readOnly || formItem.disabled()) return;
    const before = text.slice(0, cursor);
    const sp = splitChar();
    let foundIdx = -1;
    let foundPrefix = "";
    for (const p of prefixes()) {
      const idx = before.lastIndexOf(p);
      if (idx > foundIdx) {
        const prevChar = idx > 0 ? before[idx - 1] : " ";
        const isValidBoundary = idx === 0 || /\s/.test(prevChar) || (sp !== "" && prevChar === sp);
        const segment = before.slice(idx + p.length);
        const valid = props.validateSearch
          ? props.validateSearch(segment, props)
          : defaultValidateSearch(segment, sp);
        if (isValidBoundary && valid && !segment.includes("\n")) {
          foundIdx = idx;
          foundPrefix = p;
        }
      }
    }
    if (foundIdx !== -1) {
      const q = before.slice(foundIdx + foundPrefix.length);
      setMeasuring(true);
      setActivePrefix(foundPrefix);
      setMeasureStart(foundIdx);
      setQuery(q);
      props.onSearch?.(q, foundPrefix);
      setActiveIdx(findEnabled(0, 1));
    } else {
      setMeasuring(false);
    }
  };

  const selectOption = (opt: MentionsOptionProps): { value: string; pos: number } | null => {
    if (opt.disabled || props.readOnly || formItem.disabled()) return null;
    const controlled = formItem.isControlled(props.value);
    const rawVal = value() ?? "";
    const cur = controlled ? rawVal : (textareaRef?.value ?? rawVal);
    const start = measureStart();
    const prefixStr = activePrefix();
    const cursor = textareaRef?.selectionStart ?? cur.length;
    if (start < 0 || cursor < start + prefixStr.length) {
      setMeasuring(false);
      return null;
    }
    const before = cur.slice(0, start + prefixStr.length);
    const after = cur.slice(cursor);
    const inserted = `${opt.value}${splitChar()}`;
    const next = `${before}${inserted}${after}`;
    const pos = before.length + inserted.length;
    setValue(next);
    formItem.emitChange(next);
    if (controlled) {
      setSyncTick((n) => n + 1);
    }
    if (textareaRef) {
      textareaRef.value = next;
      textareaRef.setSelectionRange(pos, pos);
    }
    clearBlurTimer();
    setMeasuring(false);
    props.onSelect?.(opt, prefixStr);
    cancelSelectRaf();
    selectRaf = window.requestAnimationFrame(() => {
      selectRaf = undefined;
      if (textareaRef) {
        const rafSynced = formItem.isControlled(props.value) ? (untrack(value) ?? "") : next;
        const rafPos = Math.min(pos, rafSynced.length);
        if (textareaRef.value !== rafSynced) textareaRef.value = rafSynced;
        textareaRef.focus();
        textareaRef.setSelectionRange(rafPos, rafPos);
      }
    });
    return { value: next, pos };
  };

  const renderMenu = () => {
    const body = (
      <Show
        when={!props.loading}
        fallback={
          <div style={{ padding: "12px", "text-align": "center" }}>
            <Spin size="small" />
          </div>
        }
      >
        <Show
          when={filteredOptions().length > 0}
          fallback={
            <div style={{ padding: "8px" }}>
              {props.notFoundContent ?? <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} />}
            </div>
          }
        >
          <div
            ref={(el) => {
              listboxRef = el;
            }}
            role="listbox"
            onScroll={(e) => props.onPopupScroll?.(e)}
          >
            <For each={filteredOptions()}>
              {(opt, idx) => (
                <div
                  role="option"
                  data-mention-idx={idx()}
                  aria-selected={idx() === activeIdx() ? "true" : "false"}
                  aria-disabled={opt.disabled ? "true" : undefined}
                  class={cx(
                    `${prefixCls()}-menu-item`,
                    idx() === activeIdx() && `${prefixCls()}-menu-item-active`,
                    opt.disabled && `${prefixCls()}-menu-item-disabled`,
                    opt.class
                  )}
                  style={opt.style}
                  onMouseEnter={() => {
                    if (!opt.disabled) setActiveIdx(idx());
                  }}
                  onMouseDown={(e) => {
                    e.preventDefault();
                    selectOption(opt);
                  }}
                >
                  {props.labelRender
                    ? props.labelRender({ option: opt, index: idx() })
                    : (opt.label ?? opt.value)}
                </div>
              )}
            </For>
          </div>
        </Show>
      </Show>
    );
    return props.popupRender ? props.popupRender(body) : body;
  };

  const hasSuffix = () =>
    props.suffix !== undefined || (formItem.hasFeedback() && Boolean(formItem.feedbackIcon()));

  return (
    <Popup
      open={measuring() && !formItem.disabled()}
      onOpenChange={(next) => {
        if (!next) setMeasuring(false);
      }}
      placement={props.placement ?? "bottomLeft"}
      trigger={[]}
      motion="slide"
      getPopupContainer={props.getPopupContainer}
      block
      overlayClass={cx(
        semantic.cls("popup", `${prefixCls()}-dropdown`),
        props.popupClassName,
        config().direction === "rtl" && `${prefixCls()}-dropdown-rtl`
      )}
      overlayStyle={semantic.sty("popup")}
      overlay={renderMenu}
    >
      <div
        ref={(el) => {
          rootRef = el;
          props.ref?.({
            focus: () => textareaRef?.focus(),
            blur: () => textareaRef?.blur(),
            textarea: textareaRef,
            nativeElement: el,
          });
        }}
        class={semantic.cls(
          "root",
          prefixCls(),
          `${prefixCls()}-${size()}`,
          `${prefixCls()}-variant-${formItem.variant()}`,
          focused() && `${prefixCls()}-focused`,
          (props.rows ?? 1) <= 1 && !props.autoSize && `${prefixCls()}-single-line`,
          formItem.status() && `${prefixCls()}-status-${formItem.status()}`,
          Boolean(resolvedAllowClear()) && `${prefixCls()}-allow-clear`,
          hasSuffix() && `${prefixCls()}-has-suffix`,
          formItem.disabled() && `${prefixCls()}-disabled`,
          config().direction === "rtl" && `${prefixCls()}-rtl`
        )}
        style={semantic.sty("root")}
      >
        <textarea
          ref={(el) => {
            textareaRef = el;
            props.ref?.({
              focus: () => el.focus(),
              blur: () => el.blur(),
              textarea: el,
              nativeElement: rootRef,
            });
          }}
          id={formItem.id()}
          rows={props.rows ?? 1}
          tabindex={props.tabIndex}
          autofocus={props.autoFocus}
          value={value() ?? ""}
          placeholder={props.placeholder}
          disabled={formItem.disabled()}
          readonly={props.readOnly}
          aria-invalid={formItem.ariaInvalid()}
          aria-describedby={formItem.ariaDescribedBy()}
          class={semantic.cls("textarea", `${prefixCls()}-textarea`)}
          style={semantic.sty("textarea")}
          onBeforeInput={(e) => {
            if (
              pendingEnterSelection &&
              (e.inputType === "insertLineBreak" ||
                e.inputType === "insertParagraph" ||
                e.data === "\n" ||
                e.data === "\r")
            ) {
              e.preventDefault();
            }
          }}
          onInput={(e) => {
            clearBlurTimer();
            if (pendingEnterSelection) {
              const { value: expected, pos } = pendingEnterSelection;
              const rawInput = e.currentTarget.value;
              const isLineBreakEvent =
                "inputType" in e &&
                ((e as InputEvent).inputType === "insertLineBreak" ||
                  (e as InputEvent).inputType === "insertParagraph");
              const hasInsertedNewline =
                rawInput === `${expected.slice(0, pos)}\n${expected.slice(pos)}` ||
                rawInput === `${expected}\n`;
              if (isLineBreakEvent || hasInsertedNewline) {
                clearSuppressEnter();
                e.currentTarget.value = expected;
                e.currentTarget.setSelectionRange(pos, pos);
                return;
              }
              clearSuppressEnter();
            }
            const next = e.currentTarget.value;
            const cursor = e.currentTarget.selectionStart ?? next.length;
            setValue(next);
            formItem.emitChange(next);
            if (formItem.isControlled(props.value)) {
              setSyncTick((n) => n + 1);
            }
            checkTrigger(next, cursor);
          }}
          onClick={(e) => {
            checkTrigger(
              e.currentTarget.value,
              e.currentTarget.selectionStart ?? e.currentTarget.value.length
            );
          }}
          onKeyUp={(e) => {
            if (e.key === "Enter" && pendingEnterSelection) {
              clearSuppressEnter();
            }
            props.onKeyUp?.(e);
            if (
              e.key === "ArrowLeft" ||
              e.key === "ArrowRight" ||
              e.key === "Home" ||
              e.key === "End"
            ) {
              checkTrigger(
                e.currentTarget.value,
                e.currentTarget.selectionStart ?? e.currentTarget.value.length
              );
            }
          }}
          onKeyPress={(e) => {
            if (pendingEnterSelection && e.key === "Enter") {
              e.preventDefault();
              e.stopPropagation();
            }
          }}
          onKeyDown={(e) => {
            clearSuppressEnter();
            props.onKeyDown?.(e);
            if (e.isComposing) return;
            if (!measuring()) {
              if (e.key === "Enter") props.onPressEnter?.(e);
              return;
            }
            const list = filteredOptions();
            if (e.key === "ArrowDown") {
              e.preventDefault();
              const next = findEnabled(activeIdx() + 1, 1);
              if (next !== -1) {
                setActiveIdx(next);
                listboxRef
                  ?.querySelector<HTMLElement>(`[data-mention-idx="${next}"]`)
                  ?.scrollIntoView?.({ block: "nearest" });
              }
            } else if (e.key === "ArrowUp") {
              e.preventDefault();
              const next = findEnabled(activeIdx() - 1, -1);
              if (next !== -1) {
                setActiveIdx(next);
                listboxRef
                  ?.querySelector<HTMLElement>(`[data-mention-idx="${next}"]`)
                  ?.scrollIntoView?.({ block: "nearest" });
              }
            } else if (e.key === "Enter") {
              const curIdx = activeIdx();
              const targetIdx =
                curIdx >= 0 && list[curIdx] && !list[curIdx].disabled ? curIdx : findEnabled(0, 1);
              if (targetIdx !== -1) {
                e.preventDefault();
                e.stopPropagation();
                const applied = selectOption(list[targetIdx]);
                if (applied) {
                  pendingEnterSelection = applied;
                  suppressEnterTimer = window.setTimeout(() => {
                    suppressEnterTimer = undefined;
                    pendingEnterSelection = null;
                  }, 100);
                }
              }
            } else if (e.key === "Escape" && measuring()) {
              e.preventDefault();
              e.stopPropagation();
              markOverlayEscapeHandled();
              setMeasuring(false);
            }
          }}
          onFocus={(e) => {
            clearBlurTimer();
            setFocused(true);
            props.onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            formItem.emitBlur();
            props.onBlur?.(e);
            clearBlurTimer();
            blurTimer = window.setTimeout(() => {
              blurTimer = undefined;
              setMeasuring(false);
            }, 120);
          }}
        />
        <Show
          when={
            Boolean(resolvedAllowClear()) &&
            !clearCfg()?.disabled &&
            Boolean(value()) &&
            !formItem.disabled() &&
            !props.readOnly
          }
        >
          <button
            type="button"
            tabindex={clearCfg()?.tabIndex}
            class={`${prefixCls()}-clear`}
            aria-label={clearCfg()?.label ?? (isZh() ? "清除" : "Clear")}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => {
              clearBlurTimer();
              setValue("");
              formItem.emitChange("");
              setMeasuring(false);
              props.onClear?.();
              textareaRef?.focus();
            }}
          >
            {resolvedClearIcon()}
          </button>
        </Show>
        <Show when={hasSuffix()}>
          <span
            class={semantic.cls("suffix", `${prefixCls()}-suffix`)}
            style={semantic.sty("suffix")}
          >
            {props.suffix}
            <Show when={formItem.hasFeedback() && formItem.feedbackIcon()}>
              {formItem.feedbackIcon()}
            </Show>
          </span>
        </Show>
      </div>
    </Popup>
  );
}

export function MentionsOption(_props: MentionsOptionProps) {
  return null;
}

export const Mentions = Object.assign(MentionsBase, {
  Option: MentionsOption,
  getMentions,
});
export default Mentions;
