import { createEffect, createMemo, For, onSettled, Show } from "solid-js";
import { cx, isFunc, prefersReducedMotion } from "_utils/index";
import { useConfig } from "_hooks/useConfig";
import type { TimePanelProps } from "./types";

const EMPTY_TIME_DATE = new Date(2000, 0, 1, 0, 0, 0, 0);

function buildRange(max: number, step = 1): number[] {
  const out: number[] = [];
  for (let i = 0; i < max; i += Math.max(1, step)) out.push(i);
  return out;
}

export function TimePanel(props: TimePanelProps) {
  const config = useConfig();
  const isZh = () => Boolean(config().locale?.locale?.toLowerCase().startsWith("zh"));
  const pickerPrefix = () => config().getPrefixCls("picker");
  const baseDate = () => props.value ?? EMPTY_TIME_DATE;
  const curHour = () => baseDate().getHours();
  const curMin = () => baseDate().getMinutes();
  const curSec = () => baseDate().getSeconds();
  const isPM = () => curHour() >= 12;

  const hours = createMemo(() =>
    props.use12Hours
      ? [12, ...buildRange(12, props.hourStep ?? 1).filter((h) => h !== 0)]
      : buildRange(24, props.hourStep ?? 1)
  );
  const minutes = createMemo(() => buildRange(60, props.minuteStep ?? 1));
  const seconds = createMemo(() => buildRange(60, props.secondStep ?? 1));

  const disabledCfg = createMemo(() => props.disabledTime?.() ?? {});
  const disHours = createMemo(() => new Set(disabledCfg().disabledHours?.() ?? []));
  const disMins = createMemo(() => new Set(disabledCfg().disabledMinutes?.(curHour()) ?? []));
  const disSecs = createMemo(
    () => new Set(disabledCfg().disabledSeconds?.(curHour(), curMin()) ?? [])
  );

  let didInitialScroll = false;
  let isUserSelection = false;
  let ignoreScrollUntil = 0;
  const scrollTimers = new Map<string, number>();

  onSettled(() => () => {
    for (const id of scrollTimers.values()) window.clearTimeout(id);
    scrollTimers.clear();
  });

  const handleColumnScroll = (
    key: "hour" | "minute" | "second" | "meridiem",
    col: HTMLUListElement
  ) => {
    if (!props.changeOnScroll || Date.now() < ignoreScrollUntil) return;
    const prev = scrollTimers.get(key);
    if (prev !== undefined) window.clearTimeout(prev);
    const timer = window.setTimeout(() => {
      scrollTimers.delete(key);
      const rawIdx = Math.round(col.scrollTop / 28);
      if (key === "hour") {
        const list = props.hideDisabledOptions
          ? hours().filter((h) => {
              const ah = props.use12Hours
                ? isPM()
                  ? h === 12
                    ? 12
                    : h + 12
                  : h === 12
                    ? 0
                    : h
                : h;
              return !disHours().has(ah);
            })
          : hours();
        const picked = list[Math.max(0, Math.min(rawIdx, list.length - 1))];
        if (picked === undefined) return;
        const actual = props.use12Hours
          ? isPM()
            ? picked === 12
              ? 12
              : picked + 12
            : picked === 12
              ? 0
              : picked
          : picked;
        if (!disHours().has(actual) && actual !== curHour()) setPart(actual, curMin(), curSec());
      } else if (key === "minute") {
        const list = props.hideDisabledOptions
          ? minutes().filter((m) => !disMins().has(m))
          : minutes();
        const picked = list[Math.max(0, Math.min(rawIdx, list.length - 1))];
        if (picked !== undefined && !disMins().has(picked) && picked !== curMin()) {
          setPart(curHour(), picked, curSec());
        }
      } else if (key === "second") {
        const list = props.hideDisabledOptions
          ? seconds().filter((s) => !disSecs().has(s))
          : seconds();
        const picked = list[Math.max(0, Math.min(rawIdx, list.length - 1))];
        if (picked !== undefined && !disSecs().has(picked) && picked !== curSec()) {
          setPart(curHour(), curMin(), picked);
        }
      } else {
        const isPmNext = rawIdx >= 1;
        const h = curHour();
        const nextH = isPmNext ? (h < 12 ? h + 12 : h) : h >= 12 ? h - 12 : h;
        if (nextH !== h) setPart(nextH, curMin(), curSec());
      }
    }, 80);
    scrollTimers.set(key, timer);
  };

  const setPart = (h: number, m: number, s: number) => {
    isUserSelection = true;
    const d = props.value ? new Date(props.value.getTime()) : new Date();
    d.setHours(h, m, s, 0);
    props.onChange(d);
  };

  let hourColRef: HTMLUListElement | undefined;
  let minColRef: HTMLUListElement | undefined;
  let secColRef: HTMLUListElement | undefined;

  const scrollColToSelected = (col: HTMLUListElement | undefined, smooth: boolean) => {
    if (!col) return;
    const sel = col.querySelector<HTMLElement>(`.${pickerPrefix()}-time-cell-selected`);
    if (!sel) return;
    const top = Math.max(0, sel.offsetTop - 4);
    ignoreScrollUntil = Date.now() + (smooth ? 350 : 60);
    if (smooth && isFunc(col.scrollTo)) {
      col.scrollTo({ top, behavior: "smooth" });
    } else {
      col.scrollTop = top;
    }
  };

  createEffect(
    () => ({ h: curHour(), m: curMin(), s: curSec(), hasVal: Boolean(props.value) }),
    ({ hasVal }) => {
      if (!hasVal) return;
      const smooth = (didInitialScroll || isUserSelection) && !prefersReducedMotion();
      didInitialScroll = true;
      isUserSelection = false;
      const raf = requestAnimationFrame(() => {
        scrollColToSelected(hourColRef, smooth);
        scrollColToSelected(minColRef, smooth);
        scrollColToSelected(secColRef, smooth);
      });
      return () => cancelAnimationFrame(raf);
    }
  );

  const renderCell = (
    displayValue: number,
    selected: () => boolean,
    disabled: () => boolean,
    subType: "hour" | "minute" | "second",
    onSelect: () => void
  ) => {
    const isSelected = createMemo(selected);
    const isDisabled = createMemo(disabled);
    const origin = () => (
      <li
        role="option"
        data-value={String(displayValue)}
        aria-selected={isSelected() ? "true" : "false"}
        aria-disabled={isDisabled() ? "true" : undefined}
        class={cx(
          `${pickerPrefix()}-time-cell`,
          isSelected() && `${pickerPrefix()}-time-cell-selected`,
          isDisabled() && `${pickerPrefix()}-time-cell-disabled`,
          props.itemCls
        )}
        style={props.itemSty}
        onClick={() => !isDisabled() && onSelect()}
      >
        {String(displayValue).padStart(2, "0")}
      </li>
    );
    return (
      <Show when={!props.hideDisabledOptions || !isDisabled()}>
        {props.cellRender
          ? props.cellRender(displayValue, { originNode: origin(), subType })
          : origin()}
      </Show>
    );
  };

  return (
    <div class={`${pickerPrefix()}-time-columns`}>
      <Show when={props.showHour !== false}>
        <ul
          ref={(el) => {
            hourColRef = el;
          }}
          class={`${pickerPrefix()}-time-column`}
          role="listbox"
          aria-label={isZh() ? "时" : "Hours"}
          onScroll={(e) => handleColumnScroll("hour", e.currentTarget)}
        >
          <For each={hours()}>
            {(h) => {
              const actualHour = () =>
                props.use12Hours ? (isPM() ? (h === 12 ? 12 : h + 12) : h === 12 ? 0 : h) : h;
              return renderCell(
                h,
                () => Boolean(props.value) && curHour() === actualHour(),
                () => disHours().has(actualHour()),
                "hour",
                () => setPart(actualHour(), curMin(), curSec())
              );
            }}
          </For>
        </ul>
      </Show>

      <Show when={props.showMinute !== false}>
        <ul
          ref={(el) => {
            minColRef = el;
          }}
          class={`${pickerPrefix()}-time-column`}
          role="listbox"
          aria-label={isZh() ? "分" : "Minutes"}
          onScroll={(e) => handleColumnScroll("minute", e.currentTarget)}
        >
          <For each={minutes()}>
            {(m) =>
              renderCell(
                m,
                () => Boolean(props.value) && curMin() === m,
                () => disMins().has(m),
                "minute",
                () => setPart(curHour(), m, curSec())
              )
            }
          </For>
        </ul>
      </Show>

      <Show when={props.showSecond !== false}>
        <ul
          ref={(el) => {
            secColRef = el;
          }}
          class={`${pickerPrefix()}-time-column`}
          role="listbox"
          aria-label={isZh() ? "秒" : "Seconds"}
          onScroll={(e) => handleColumnScroll("second", e.currentTarget)}
        >
          <For each={seconds()}>
            {(s) =>
              renderCell(
                s,
                () => Boolean(props.value) && curSec() === s,
                () => disSecs().has(s),
                "second",
                () => setPart(curHour(), curMin(), s)
              )
            }
          </For>
        </ul>
      </Show>

      <Show when={props.use12Hours}>
        <ul
          class={`${pickerPrefix()}-time-column`}
          role="listbox"
          aria-label={isZh() ? "上午/下午" : "AM/PM"}
          onScroll={(e) => handleColumnScroll("meridiem", e.currentTarget)}
        >
          <For each={["AM", "PM"] as const}>
            {(mer) => {
              const selected = () => Boolean(props.value) && (mer === "PM") === isPM();
              const merDisabled = () => {
                const dh = disHours();
                const range =
                  mer === "PM"
                    ? [12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23]
                    : [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
                return range.every((hh) => dh.has(hh));
              };
              return (
                <li
                  role="option"
                  data-value={mer}
                  aria-selected={selected() ? "true" : "false"}
                  aria-disabled={merDisabled() ? "true" : undefined}
                  class={cx(
                    `${pickerPrefix()}-time-cell`,
                    selected() && `${pickerPrefix()}-time-cell-selected`,
                    merDisabled() && `${pickerPrefix()}-time-cell-disabled`,
                    props.itemCls
                  )}
                  style={props.itemSty}
                  onClick={() => {
                    if (merDisabled()) return;
                    const h = curHour();
                    const nextH = mer === "PM" ? (h < 12 ? h + 12 : h) : h >= 12 ? h - 12 : h;
                    setPart(nextH, curMin(), curSec());
                  }}
                >
                  {mer}
                </li>
              );
            }}
          </For>
        </ul>
      </Show>
    </div>
  );
}
