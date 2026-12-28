import { createEffect, createMemo, createSignal, Show, untrack } from "solid-js";
import type { JSX } from "@solidjs/web";
import { isDate, isFiniteNumber, isNumber, isString, resolveSemantic } from "_utils/index";
import { useComponentConfig, useConfig } from "_hooks/useConfig";
import { Skeleton } from "../skeleton";
import type {
  StatisticCountdownProps,
  StatisticProps,
  StatisticTimerProps,
  StatisticTimerType,
} from "./types";
import "./style/index.less";

const TIME_UNITS: readonly (readonly [string, number])[] = [
  ["Y", 1000 * 60 * 60 * 24 * 365],
  ["M", 1000 * 60 * 60 * 24 * 30],
  ["D", 1000 * 60 * 60 * 24],
  ["H", 1000 * 60 * 60],
  ["m", 1000 * 60],
  ["s", 1000],
  ["S", 1],
];

const TOKEN_RE = /\[([^\]]*)\]|Y+|M+|D+|H+|m+|s+|S+/g;

function getTimestamp(val: number | string | Date | undefined): number {
  if (isDate(val)) return val.getTime();
  if (isNumber(val)) return val;
  if (isString(val)) {
    const num = Number(val);
    if (Number.isFinite(num) && val.trim() !== "") return num;
    const parsed = new Date(val).getTime();
    if (Number.isFinite(parsed)) return parsed;
  }
  return Date.now();
}

function formatDuration(durationMs: number, format: string): string {
  let left = Math.max(0, durationMs);
  const unitValues = new Map<string, number>();
  const stripped = format.replace(/\[[^\]]*\]/g, "");

  for (const [unit, unitMs] of TIME_UNITS) {
    if (stripped.includes(unit)) {
      const val = Math.floor(left / unitMs);
      left -= val * unitMs;
      unitValues.set(unit, val);
    }
  }

  return format.replace(TOKEN_RE, (match, escaped: string | undefined) => {
    if (escaped !== undefined) return escaped;
    const ch = match[0];
    const raw = unitValues.get(ch) ?? 0;
    if (ch === "S") {
      if (match.length === 1) return String(Math.floor(raw / 100));
      if (match.length === 2) return String(Math.floor(raw / 10)).padStart(2, "0");
      return String(raw).padStart(match.length, "0").slice(0, match.length);
    }
    return String(raw).padStart(match.length, "0");
  });
}

function formatNumericValue(
  value: string | number,
  decimalSeparator: string,
  groupSeparator: string,
  precision: number | undefined,
  prefixCls: string
): JSX.Element {
  if (isNumber(value) && !isFiniteNumber(value)) {
    return String(value);
  }
  const str = String(value);
  const cells = str.match(/^(-?)(\d*)(\.(\d+))?$/);
  if (!cells || str === "-") {
    return str;
  }

  const negative = cells[1];
  let intPart = cells[2] || "0";
  let decimalPart = cells[4] || "";

  if (groupSeparator) {
    intPart = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, groupSeparator);
  }
  if (isNumber(precision)) {
    const p = Math.max(0, Math.floor(precision));
    decimalPart = decimalPart.padEnd(p, "0").slice(0, p);
  }

  return (
    <>
      <span class={`${prefixCls}-content-value-int`}>
        {negative}
        {intPart}
      </span>
      <Show when={decimalPart.length > 0}>
        <span class={`${prefixCls}-content-value-decimal`}>
          {decimalSeparator}
          {decimalPart}
        </span>
      </Show>
    </>
  );
}

function StatisticBase(props: StatisticProps) {
  const config = useConfig();
  const cfgPart = useComponentConfig("statistic");
  const semantic = resolveSemantic(cfgPart, () => props);
  const prefix = () => config().getPrefixCls("statistic", props.prefixCls);

  const rawValue = () => props.value ?? 0;
  const decimalSep = () => props.decimalSeparator ?? ".";
  const groupSep = () => props.groupSeparator ?? ",";

  const renderedValue = createMemo<JSX.Element>(() => {
    const v = rawValue();
    if (props.formatter) {
      return props.formatter(v);
    }
    return formatNumericValue(v, decimalSep(), groupSep(), props.precision, prefix());
  });

  const valueNode = () => (
    <span class={semantic.cls("value", `${prefix()}-content-value`)} style={semantic.sty("value")}>
      {renderedValue()}
    </span>
  );

  return (
    <div
      class={semantic.cls("root", prefix(), config().direction === "rtl" && `${prefix()}-rtl`)}
      style={semantic.sty("root")}
      onMouseEnter={(e) => props.onMouseEnter?.(e)}
      onMouseLeave={(e) => props.onMouseLeave?.(e)}
    >
      <Show when={props.title !== undefined}>
        <div class={semantic.cls("header", `${prefix()}-header`)} style={semantic.sty("header")}>
          <div class={semantic.cls("title", `${prefix()}-title`)} style={semantic.sty("title")}>
            {props.title}
          </div>
        </div>
      </Show>

      <Show
        when={!props.loading}
        fallback={
          <Skeleton
            class={`${prefix()}-skeleton`}
            active
            title={false}
            paragraph={{ rows: 1, width: 100 }}
          />
        }
      >
        <div
          class={semantic.cls("content", `${prefix()}-content`)}
          style={semantic.sty("content", props.valueStyle)}
        >
          <Show when={props.prefix !== undefined}>
            <span
              class={semantic.cls("prefix", `${prefix()}-content-prefix`)}
              style={semantic.sty("prefix")}
            >
              {props.prefix}
            </span>
          </Show>
          {props.valueRender ? props.valueRender(valueNode()) : valueNode()}
          <Show when={props.suffix !== undefined}>
            <span
              class={semantic.cls("suffix", `${prefix()}-content-suffix`)}
              style={semantic.sty("suffix")}
            >
              {props.suffix}
            </span>
          </Show>
        </div>
      </Show>
    </div>
  );
}

function computeRemaining(target: number, timerType: StatisticTimerType): number {
  const diff = timerType === "countup" ? Date.now() - target : target - Date.now();
  return Math.max(0, diff);
}

export function StatisticTimer(props: StatisticTimerProps) {
  const mode = () => props.type ?? "countdown";
  const format = () => props.format ?? "HH:mm:ss";
  const targetMs = createMemo(() => getTimestamp(props.value));

  const [displayMs, setDisplayMs] = createSignal(
    untrack(() => computeRemaining(targetMs(), mode()))
  );

  createEffect(
    () => ({ target: targetMs(), timerType: mode(), fmt: format() }),
    ({ target, timerType, fmt }) => {
      let finished = false;
      let disposed = false;
      const hasSubSecond = /S/.test(fmt.replace(/\[[^\]]*\]/g, ""));
      const intervalMs = hasSubSecond ? 1000 / 30 : 1000;

      const update = () => {
        if (disposed) return true;
        const next = computeRemaining(target, timerType);
        setDisplayMs(next);
        props.onChange?.(next);
        if (disposed) return true;
        if (timerType === "countdown" && target <= Date.now() && !finished) {
          finished = true;
          props.onFinish?.();
          return true;
        }
        return false;
      };

      const done = update();
      if (done) return;

      const timer = window.setInterval(() => {
        if (update()) {
          window.clearInterval(timer);
        }
      }, intervalMs);

      return () => {
        disposed = true;
        window.clearInterval(timer);
      };
    }
  );

  const timerFormatter = (value: string | number): JSX.Element => {
    if (props.formatter) return props.formatter(value);
    const ms = isNumber(value) ? value : Number(value) || 0;
    return formatDuration(ms, format());
  };

  return (
    <StatisticBase
      prefixCls={props.prefixCls}
      rootClass={props.rootClass}
      class={props.class}
      style={props.style}
      classes={props.classes}
      styles={props.styles}
      title={props.title}
      value={displayMs()}
      valueStyle={props.valueStyle}
      valueRender={props.valueRender}
      precision={props.precision}
      decimalSeparator={props.decimalSeparator}
      groupSeparator={props.groupSeparator}
      prefix={props.prefix}
      suffix={props.suffix}
      loading={props.loading}
      formatter={timerFormatter}
      onMouseEnter={props.onMouseEnter}
      onMouseLeave={props.onMouseLeave}
    />
  );
}

export function StatisticCountdown(props: StatisticCountdownProps) {
  return (
    <StatisticTimer
      prefixCls={props.prefixCls}
      rootClass={props.rootClass}
      class={props.class}
      style={props.style}
      classes={props.classes}
      styles={props.styles}
      title={props.title}
      type={props.type ?? "countdown"}
      value={props.value}
      format={props.format}
      valueStyle={props.valueStyle}
      valueRender={props.valueRender}
      precision={props.precision}
      decimalSeparator={props.decimalSeparator}
      groupSeparator={props.groupSeparator}
      prefix={props.prefix}
      suffix={props.suffix}
      loading={props.loading}
      formatter={props.formatter}
      onChange={props.onChange}
      onFinish={props.onFinish}
      onMouseEnter={props.onMouseEnter}
      onMouseLeave={props.onMouseLeave}
    />
  );
}

export const Statistic = Object.assign(StatisticBase, {
  Timer: StatisticTimer,
  Countdown: StatisticCountdown,
});

export default Statistic;
