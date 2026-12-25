import { createMemo, createUniqueId, For, Match, Show, Switch } from "solid-js";
import type { JSX } from "@solidjs/web";
import {
  CheckCircleFilled,
  CheckIcon,
  clamp,
  CloseCircleFilled,
  CloseIcon,
  resolveSemantic,
  toPx,
  type ComponentStyleConfig,
  type SemanticProps,
} from "_utils/index";
import { useConfig } from "_hooks/useConfig";
import type { SizeType } from "../config-provider/context";
import "./style/index.less";

export type ProgressSlots = "root" | "body" | "rail" | "track" | "indicator";
export type ProgressType = "line" | "circle" | "dashboard";
export type ProgressStatus = "normal" | "exception" | "active" | "success";
export type ProgressGapPlacement = "top" | "bottom" | "start" | "end";
export type ProgressGapPosition = "top" | "bottom" | "left" | "right";
export type ProgressSize = SizeType | number | [number | string, number];

export interface ProgressGradient {
  from?: string;
  to?: string;
  direction?: string;
  [percent: string]: string | undefined;
}

export type StringGradients = Record<string, string | undefined>;
export type ProgressStrokeColor = string | string[] | ProgressGradient;

export interface SuccessProps {
  percent?: number;
  strokeColor?: string;
}

export interface ProgressStepsConfig {
  count: number;
  gap: number;
}

export interface PercentPositionType {
  align?: "start" | "center" | "end";
  type?: "inner" | "outer";
}

export interface ProgressProps extends SemanticProps<ProgressSlots> {
  rootClass?: string;
  type?: ProgressType;
  percent?: number;
  format?: (percent?: number, successPercent?: number) => JSX.Element;
  status?: ProgressStatus;
  showInfo?: boolean;
  strokeWidth?: number;
  strokeLinecap?: "round" | "butt" | "square";
  strokeColor?: ProgressStrokeColor;
  railColor?: string;
  /** Ant Design v5 alias for railColor */
  trailColor?: string;
  success?: SuccessProps;
  size?: ProgressSize;
  steps?: number | ProgressStepsConfig;
  percentPosition?: PercentPositionType;
  gapDegree?: number;
  gapPlacement?: ProgressGapPlacement;
  /** Ant Design v5 alias for gapPlacement */
  gapPosition?: ProgressGapPosition;
  title?: string;
}

interface GradientStop {
  offset: string;
  color: string;
  pct: number;
}

function isGradientColor(color: ProgressStrokeColor | undefined): color is ProgressGradient {
  return typeof color === "object" && color !== null && !Array.isArray(color);
}

function getGradientStops(gradient: ProgressGradient): GradientStop[] {
  const numericStops: GradientStop[] = [];
  for (const [key, value] of Object.entries(gradient)) {
    if (key === "from" || key === "to" || key === "direction" || value === undefined) continue;
    const pct = Number.parseFloat(key.replace("%", ""));
    if (Number.isFinite(pct)) {
      numericStops.push({ offset: `${clamp(pct, 0, 100)}%`, color: value, pct });
    }
  }
  if (numericStops.length > 0) {
    return numericStops.toSorted((a, b) => a.pct - b.pct);
  }
  const stops: GradientStop[] = [];
  if (gradient.from) stops.push({ offset: "0%", color: gradient.from, pct: 0 });
  if (gradient.to) stops.push({ offset: "100%", color: gradient.to, pct: 100 });
  return stops;
}

function buildLinearGradient(gradient: ProgressGradient, isRtl: boolean): string | undefined {
  const direction = gradient.direction ?? (isRtl ? "to left" : "to right");
  const stops = getGradientStops(gradient);
  if (stops.length === 0) return undefined;
  return `linear-gradient(${direction}, ${stops.map((s) => `${s.color} ${s.offset}`).join(", ")})`;
}

function resolveLineDimensions(
  size: ProgressSize | undefined,
  strokeWidth: number | undefined,
  isInner: boolean
): { width?: string; height: number } {
  let width: string | undefined;
  let height = 8;

  if (Array.isArray(size)) {
    width = toPx(size[0]);
    height = size[1];
  } else if (typeof size === "number") {
    height = size;
  } else if (size === "small") {
    height = 6;
  } else if (size === "large") {
    height = 10;
  }

  if (strokeWidth !== undefined) {
    height = strokeWidth;
  }
  if (isInner) {
    height = Math.max(height, 18);
  }
  return { width, height };
}

function resolveCircleSize(size: ProgressSize | undefined): number {
  if (Array.isArray(size)) {
    const first = size[0];
    if (typeof first === "number" && Number.isFinite(first)) return first;
    const parsed = Number.parseFloat(String(first));
    return Number.isFinite(parsed) ? parsed : 120;
  }
  if (typeof size === "number" && Number.isFinite(size)) return size;
  if (size === "small") return 80;
  if (size === "large") return 160;
  return 120;
}

function normalizeGapPosition(
  gapPlacement: ProgressGapPlacement | undefined,
  gapPosition: ProgressGapPosition | undefined,
  isRtl: boolean
): ProgressGapPosition {
  if (gapPlacement === "start") return isRtl ? "right" : "left";
  if (gapPlacement === "end") return isRtl ? "left" : "right";
  if (gapPlacement === "top" || gapPlacement === "bottom") return gapPlacement;
  return gapPosition ?? "bottom";
}

function getStartAngle(gapDegree: number, gapPos: ProgressGapPosition): number {
  if (gapDegree <= 0) return -90;
  const centerAngle: Record<ProgressGapPosition, number> = {
    top: -90,
    bottom: 90,
    left: 180,
    right: 0,
  };
  return centerAngle[gapPos] + gapDegree / 2;
}

export function Progress(props: ProgressProps) {
  const config = useConfig();
  const cfgPart = () =>
    (config().components as Record<string, ComponentStyleConfig<ProgressSlots> | undefined>)
      .progress;
  const semantic = resolveSemantic(cfgPart, () => props);
  const prefix = () => config().getPrefixCls("progress");
  const gradientId = `s-progress-grad-${createUniqueId()}`;

  const isRtl = () => config().direction === "rtl";
  const progressType = (): ProgressType => props.type ?? "line";
  const isCircleLike = () => progressType() === "circle" || progressType() === "dashboard";
  const showInfo = () => props.showInfo ?? true;
  const strokeLinecap = () => props.strokeLinecap ?? "round";
  const railColor = () => props.railColor ?? props.trailColor;

  const validPercent = () => clamp(Number.isFinite(props.percent) ? props.percent! : 0, 0, 100);
  const validSuccessPercent = () => {
    const sp = props.success?.percent;
    if (sp === undefined || !Number.isFinite(sp)) return 0;
    return clamp(sp, 0, 100);
  };

  const progressStatus = (): ProgressStatus => {
    if (props.status) return props.status;
    if (validPercent() >= 100) return "success";
    return "normal";
  };

  const stepsInfo = createMemo(() => {
    const s = props.steps;
    if (s === undefined) return undefined;
    if (typeof s === "number") {
      return s > 0 ? { count: Math.floor(s), gap: 2 } : undefined;
    }
    return s.count > 0 ? { count: Math.floor(s.count), gap: Math.max(0, s.gap) } : undefined;
  });

  const stepIndices = createMemo(() => {
    const info = stepsInfo();
    return info ? Array.from({ length: info.count }, (_, i) => i) : [];
  });

  const percentAlign = () => props.percentPosition?.align ?? "end";
  const percentPosType = () => props.percentPosition?.type ?? "outer";
  const isInnerPercent = () =>
    progressType() === "line" && !stepsInfo() && showInfo() && percentPosType() === "inner";

  const lineDims = createMemo(() =>
    resolveLineDimensions(props.size, props.strokeWidth, isInnerPercent())
  );

  const circleDiameter = createMemo(() => resolveCircleSize(props.size));
  const circleStrokeWidth = () => clamp(props.strokeWidth ?? 6, 1, 40);
  const circleRadius = () => 50 - circleStrokeWidth() / 2;
  const circlePerimeter = () => 2 * Math.PI * circleRadius();

  const gapDegree = () => {
    if (props.gapDegree !== undefined) return clamp(props.gapDegree, 0, 295);
    return progressType() === "dashboard" ? 75 : 0;
  };

  const arcLength = () => circlePerimeter() * ((360 - gapDegree()) / 360);
  const startAngle = () =>
    getStartAngle(
      gapDegree(),
      normalizeGapPosition(props.gapPlacement, props.gapPosition, isRtl())
    );

  const gradientStops = createMemo(() => {
    if (!isGradientColor(props.strokeColor)) return [];
    return getGradientStops(props.strokeColor);
  });

  const solidLineBackground = createMemo<JSX.CSSProperties>(() => {
    const sc = props.strokeColor;
    if (!sc || Array.isArray(sc)) return {};
    if (isGradientColor(sc)) {
      const bg = buildLinearGradient(sc, isRtl());
      return bg ? { background: bg } : {};
    }
    return { background: sc };
  });

  const circleStrokeRef = () => {
    const sc = props.strokeColor;
    if (!sc || Array.isArray(sc)) return undefined;
    if (isGradientColor(sc)) {
      return gradientStops().length > 0 ? `url(#${gradientId})` : undefined;
    }
    return sc;
  };

  const stepStrokeColor = (idx: number): string | undefined => {
    const sc = props.strokeColor;
    if (!sc) return undefined;
    if (Array.isArray(sc)) {
      return sc[idx] ?? sc[sc.length - 1];
    }
    if (typeof sc === "string") return sc;
    return gradientStops()[gradientStops().length - 1]?.color;
  };

  const infoContent = createMemo(() => {
    if (!showInfo()) return undefined;
    if (props.format) {
      return props.format(validPercent(), validSuccessPercent() || undefined);
    }
    const status = progressStatus();
    if (isInnerPercent()) {
      return `${validPercent()}%`;
    }
    if (status === "exception") {
      return isCircleLike() ? <CloseIcon size="1em" /> : <CloseCircleFilled size="1em" />;
    }
    if (status === "success") {
      return isCircleLike() ? <CheckIcon size="1em" /> : <CheckCircleFilled size="1em" />;
    }
    return `${validPercent()}%`;
  });

  const barRadius = () => (strokeLinecap() === "round" ? "var(--s-radius-full)" : "0px");
  const circleRotation = () => `rotate(${startAngle()} 50 50)`;
  const circleLinecap = () => (stepsInfo() ? "butt" : strokeLinecap());

  const renderIndicator = (extraClass?: string, extraStyle?: JSX.CSSProperties) => (
    <Show when={showInfo()}>
      <span
        class={semantic.cls("indicator", `${prefix()}-text`, extraClass)}
        style={semantic.sty("indicator", extraStyle)}
        title={typeof infoContent() === "string" ? (infoContent() as string) : undefined}
      >
        {infoContent()}
      </span>
    </Show>
  );

  const renderLine = () => {
    const trackStyle = (): JSX.CSSProperties => ({
      width: `${validPercent()}%`,
      height: `${lineDims().height}px`,
      "border-radius": barRadius(),
      ...solidLineBackground(),
    });

    const railStyle = (): JSX.CSSProperties => ({
      "background-color": railColor(),
      "border-radius": barRadius(),
      ...(isInnerPercent() ? { height: `${lineDims().height}px` } : {}),
    });

    const successStyle = (): JSX.CSSProperties => ({
      width: `${validSuccessPercent()}%`,
      height: `${lineDims().height}px`,
      "border-radius": barRadius(),
      ...(props.success?.strokeColor ? { "background-color": props.success.strokeColor } : {}),
    });

    const activeStepCount = () => {
      const st = stepsInfo();
      return st ? Math.round(st.count * (validPercent() / 100)) : 0;
    };

    const stepWidth = () => {
      if (lineDims().width) return undefined;
      return props.size === "small" ? "8px" : "14px";
    };

    return (
      <div
        class={semantic.cls(
          "body",
          `${prefix()}-body`,
          `${prefix()}-outer`,
          isInnerPercent() && `${prefix()}-inner-percent`,
          percentPosType() === "outer" && `${prefix()}-align-${percentAlign()}`
        )}
        style={semantic.sty("body", lineDims().width ? { width: lineDims().width } : undefined)}
      >
        <Show
          when={stepsInfo()}
          fallback={
            <div
              class={semantic.cls("rail", `${prefix()}-inner`)}
              style={semantic.sty("rail", railStyle())}
            >
              <div
                class={semantic.cls(
                  "track",
                  `${prefix()}-bg`,
                  isInnerPercent() && `${prefix()}-bg-inner`,
                  isInnerPercent() && `${prefix()}-bg-align-${percentAlign()}`
                )}
                style={semantic.sty("track", trackStyle())}
              >
                <Show when={isInnerPercent() && validPercent() >= 12}>
                  {renderIndicator(`${prefix()}-text-inner`)}
                </Show>
              </div>
              <Show when={validSuccessPercent() > 0}>
                <div class={`${prefix()}-success-bg`} style={successStyle()} />
              </Show>
              <Show when={isInnerPercent() && validPercent() < 12}>
                {renderIndicator(`${prefix()}-text-inner ${prefix()}-text-inner-outer`, {
                  "inset-inline-start": `calc(${validPercent()}% + 6px)`,
                })}
              </Show>
            </div>
          }
        >
          {(st) => (
            <div
              class={semantic.cls("rail", `${prefix()}-steps-outer`)}
              style={semantic.sty("rail", { gap: `${st().gap}px` })}
            >
              <For each={stepIndices()}>
                {(idx) => {
                  const isActive = () => idx < activeStepCount();
                  const color = () => (isActive() ? stepStrokeColor(idx) : railColor());
                  const itemStyle = (): JSX.CSSProperties => ({
                    height: `${lineDims().height}px`,
                    width: stepWidth(),
                    flex: lineDims().width ? "1 1 0" : undefined,
                    "background-color": color(),
                  });
                  return (
                    <div
                      class={
                        isActive()
                          ? semantic.cls(
                              "track",
                              `${prefix()}-steps-item`,
                              `${prefix()}-steps-item-active`
                            )
                          : `${prefix()}-steps-item`
                      }
                      style={isActive() ? semantic.sty("track", itemStyle()) : itemStyle()}
                    />
                  );
                }}
              </For>
            </div>
          )}
        </Show>
        <Show when={!isInnerPercent()}>{renderIndicator()}</Show>
      </div>
    );
  };

  const renderCircle = () => {
    const trackDashLen = () => arcLength() * (validPercent() / 100);
    const successDashLen = () => arcLength() * (validSuccessPercent() / 100);

    const stepGeom = createMemo(() => {
      const info = stepsInfo();
      if (!info) return undefined;
      const count = info.count;
      const isOpen = gapDegree() > 0;
      const rawGap = info.gap;
      const approxSeg = arcLength() / count;
      const gapLen = count > 1 ? Math.min(rawGap, approxSeg * 0.45) : 0;
      const gapCount = isOpen ? Math.max(0, count - 1) : count;
      const dashLen = Math.max(0.5, (arcLength() - gapLen * gapCount) / count);
      const stride = dashLen + gapLen;
      const activeCount = Math.round(count * (validPercent() / 100));
      return { dashLen, stride, activeCount };
    });

    const fontSize = () => `${Math.max(12, Math.round(circleDiameter() * 0.15 + 6))}px`;

    return (
      <div
        class={semantic.cls("body", `${prefix()}-body`, `${prefix()}-inner`)}
        style={semantic.sty("body", {
          width: `${circleDiameter()}px`,
          height: `${circleDiameter()}px`,
          "font-size": fontSize(),
        })}
      >
        <svg class={`${prefix()}-circle`} viewBox="0 0 100 100" role="presentation">
          <Show when={gradientStops().length > 0}>
            <defs>
              <linearGradient id={gradientId} x1="100%" y1="0%" x2="0%" y2="0%">
                <For each={gradientStops()}>
                  {(stop) => <stop offset={stop.offset} stop-color={stop.color} />}
                </For>
              </linearGradient>
            </defs>
          </Show>
          <Show
            when={stepGeom()}
            fallback={
              <>
                <circle
                  class={semantic.cls("rail", `${prefix()}-circle-rail`)}
                  style={semantic.sty("rail", railColor() ? { stroke: railColor() } : undefined)}
                  cx="50"
                  cy="50"
                  r={circleRadius()}
                  fill="none"
                  stroke-width={circleStrokeWidth()}
                  stroke-linecap={circleLinecap()}
                  stroke-dasharray={`${arcLength()} ${circlePerimeter()}`}
                  transform={circleRotation()}
                />
                <circle
                  class={semantic.cls("track", `${prefix()}-circle-track`)}
                  style={semantic.sty(
                    "track",
                    circleStrokeRef() ? { stroke: circleStrokeRef() } : undefined
                  )}
                  cx="50"
                  cy="50"
                  r={circleRadius()}
                  fill="none"
                  stroke-width={circleStrokeWidth()}
                  stroke-linecap={circleLinecap()}
                  stroke-dasharray={`${trackDashLen()} ${circlePerimeter()}`}
                  stroke-opacity={validPercent() <= 0 ? 0 : 1}
                  transform={circleRotation()}
                />
                <Show when={validSuccessPercent() > 0}>
                  <circle
                    class={`${prefix()}-circle-success`}
                    cx="50"
                    cy="50"
                    r={circleRadius()}
                    fill="none"
                    stroke={props.success?.strokeColor ?? "var(--s-success)"}
                    stroke-width={circleStrokeWidth()}
                    stroke-linecap={circleLinecap()}
                    stroke-dasharray={`${successDashLen()} ${circlePerimeter()}`}
                    transform={circleRotation()}
                  />
                </Show>
              </>
            }
          >
            {(geom) => (
              <For each={stepIndices()}>
                {(idx) => {
                  const isActive = () => idx < geom().activeCount;
                  const strokeCol = () => (isActive() ? stepStrokeColor(idx) : railColor());
                  return (
                    <circle
                      class={semantic.cls(
                        isActive() ? "track" : "rail",
                        `${prefix()}-circle-step`,
                        isActive() ? `${prefix()}-circle-track` : `${prefix()}-circle-rail`
                      )}
                      style={semantic.sty(
                        isActive() ? "track" : "rail",
                        strokeCol() ? { stroke: strokeCol() } : undefined
                      )}
                      cx="50"
                      cy="50"
                      r={circleRadius()}
                      fill="none"
                      stroke-width={circleStrokeWidth()}
                      stroke-linecap="butt"
                      stroke-dasharray={`${geom().dashLen} ${circlePerimeter()}`}
                      stroke-dashoffset={-idx * geom().stride}
                      transform={circleRotation()}
                    />
                  );
                }}
              </For>
            )}
          </Show>
        </svg>
        {renderIndicator()}
      </div>
    );
  };

  return (
    <div
      role="progressbar"
      aria-valuenow={validPercent()}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={props.title}
      title={props.title}
      class={semantic.cls(
        "root",
        prefix(),
        `${prefix()}-${progressType()}`,
        `${prefix()}-status-${progressStatus()}`,
        showInfo() && `${prefix()}-show-info`,
        stepsInfo() && `${prefix()}-steps`,
        props.size === "small" && `${prefix()}-small`,
        isRtl() && `${prefix()}-rtl`,
        props.rootClass
      )}
      style={semantic.sty("root")}
    >
      <Switch fallback={renderLine()}>
        <Match when={isCircleLike()}>{renderCircle()}</Match>
      </Switch>
    </div>
  );
}

export default Progress;
