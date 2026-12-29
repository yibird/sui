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

const MS_YEAR = 1000 * 60 * 60 * 24 * 365;
const MS_MONTH = 1000 * 60 * 60 * 24 * 30;
const MS_DAY = 1000 * 60 * 60 * 24;
const MS_HOUR = 1000 * 60 * 60;
const MS_MIN = 1000 * 60;
const MS_SEC = 1000;

const TOKEN_RE = /\[([^\]]*)\]|Y+|M+|D+|H+|m+|s+|S+/g;
const ESCAPED_TOKEN_RE = /\[[^\]]*\]/g;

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

function formatDuration(durationMs: number, format: string, strippedFormat?: string): string {
  let left = Math.max(0, durationMs);
  const stripped = strippedFormat ?? format.replace(ESCAPED_TOKEN_RE, "");

  let years = 0;
  let months = 0;
  let days = 0;
  let hours = 0;
  let mins = 0;
  let secs = 0;
  let ms = 0;

  if (stripped.includes("Y")) {
    years = Math.floor(left / MS_YEAR);
    left -= years * MS_YEAR;
  }
  if (stripped.includes("M")) {
    months = Math.floor(left / MS_MONTH);
    left -= months * MS_MONTH;
  }
  if (stripped.includes("D")) {
    days = Math.floor(left / MS_DAY);
    left -= days * MS_DAY;
  }
  if (stripped.includes("H")) {
    hours = Math.floor(left / MS_HOUR);
    left -= hours * MS_HOUR;
  }
  if (stripped.includes("m")) {
    mins = Math.floor(left / MS_MIN);
    left -= mins * MS_MIN;
  }
  if (stripped.includes("s")) {
    secs = Math.floor(left / MS_SEC);
    left -= secs * MS_SEC;
  }
  if (stripped.includes("S")) {
    ms = Math.floor(left);
  }

  return format.replace(TOKEN_RE, (match, escaped: string | undefined) => {
    if (escaped !== undefined) return escaped;
    const ch = match[0];
    if (ch === "S") {
      if (match.length === 1) return String(Math.floor(ms / 100));
      if (match.length === 2) return String(Math.floor(ms / 10)).padStart(2, "0");
      return String(ms).padStart(match.length, "0").slice(0, match.length);
    }
    const raw =
      ch === "Y"
        ? years
        : ch === "M"
          ? months
          : ch === "D"
            ? days
            : ch === "H"
              ? hours
              : ch === "m"
                ? mins
                : secs;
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
  const strippedFormat = createMemo(() => format().replace(ESCAPED_TOKEN_RE, ""));
  const targetMs = createMemo(() => getTimestamp(props.value));

  const [displayMs, setDisplayMs] = createSignal(
    untrack(() => computeRemaining(targetMs(), mode()))
  );

  createEffect(
    () => ({ target: targetMs(), timerType: mode(), stripped: strippedFormat() }),
    ({ target, timerType, stripped }) => {
      let finished = false;
      let disposed = false;
      const hasSubSecond = stripped.includes("S");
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
    return formatDuration(ms, format(), strippedFormat());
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
