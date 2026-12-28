import { createMemo, For, Repeat, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import { isString, resolveSemantic, toPx } from "_utils/index";
import { useComponentConfig, useConfig } from "_hooks/useConfig";
import type { BorderBeamColorStop, BorderBeamProps } from "./types";
import "./style/index.less";

const DEFAULT_COLOR: BorderBeamColorStop[] = [
  { color: "#1677ff", percent: 0 },
  { color: "#722ed1", percent: 100 },
];
const DEFAULT_COUNT = 1;
const DEFAULT_DURATION = 6;
const DEFAULT_LINE_WIDTH = "1px";
const DEFAULT_OUTSET = "0px";
const DEFAULT_SIZE = 100;

function resolveBeamGradient(color?: string | BorderBeamColorStop[]): string {
  if (isString(color) && color.trim()) {
    return `linear-gradient(to left, ${color} 0%, transparent 70%, transparent 100%)`;
  }
  const stops = Array.isArray(color) && color.length > 0 ? color : DEFAULT_COLOR;
  const mapped = stops.map((stop) => `${stop.color} ${stop.percent * 0.7}%`);
  return `linear-gradient(to left, ${mapped.join(", ")}, transparent)`;
}

interface NormalizedBeamItem {
  background: string;
  count: number;
  duration: number;
  lineWidth: string;
  outset: string;
  size: string;
  hasOwnMask: boolean;
  phaseOffset?: number;
}

export function BorderBeam(props: BorderBeamProps) {
  const config = useConfig();
  const cfgPart = useComponentConfig("borderBeam");
  const semantic = resolveSemantic(cfgPart, () => props);
  const prefix = () => config().getPrefixCls("border-beam", props.prefixCls);

  const rootLineWidth = () => toPx(props.lineWidth) ?? DEFAULT_LINE_WIDTH;
  const rootOutset = () => toPx(props.outset) ?? DEFAULT_OUTSET;
  const rootSize = () => toPx(props.size) ?? `${DEFAULT_SIZE}px`;
  const rootDuration = () => props.duration ?? DEFAULT_DURATION;
  const rootCount = () => Math.max(0, Math.floor(props.count ?? DEFAULT_COUNT));

  const normalizedItems = createMemo<NormalizedBeamItem[]>(() => {
    const baseLineWidth = rootLineWidth();
    const baseOutset = rootOutset();
    const baseSize = rootSize();
    const baseDuration = rootDuration();
    const baseCount = rootCount();
    const baseColor = props.color;

    if (props.items !== undefined) {
      const hasExplicitCount = props.items.some((item) => item.count !== undefined);
      const totalItems = props.items.length;
      return props.items.map((item, idx) => {
        const lw = toPx(item.lineWidth) ?? baseLineWidth;
        const outset = toPx(item.outset) ?? baseOutset;
        const dur = item.duration ?? baseDuration;
        const durSafe = dur > 0 ? dur : DEFAULT_DURATION;
        return {
          background: resolveBeamGradient(item.color ?? baseColor),
          count: Math.max(0, Math.floor(item.count ?? 1)),
          duration: durSafe,
          lineWidth: lw,
          outset,
          size: toPx(item.size) ?? baseSize,
          hasOwnMask:
            (item.lineWidth !== undefined && lw !== baseLineWidth) ||
            (item.outset !== undefined && outset !== baseOutset),
          phaseOffset:
            !hasExplicitCount && totalItems > 1 ? (idx * durSafe) / totalItems : undefined,
        };
      });
    }

    return [
      {
        background: resolveBeamGradient(baseColor),
        count: baseCount,
        duration: baseDuration > 0 ? baseDuration : DEFAULT_DURATION,
        lineWidth: baseLineWidth,
        outset: baseOutset,
        size: baseSize,
        hasOwnMask: false,
      },
    ];
  });

  const useMultiLayers = createMemo(() => normalizedItems().some((item) => item.hasOwnMask));

  const rootStyle = (): JSX.CSSProperties =>
    ({
      "--s-border-beam-line-width": rootLineWidth(),
      "--s-border-beam-outset": rootOutset(),
      "--s-border-beam-size": rootSize(),
      "--s-border-beam-duration": `${rootDuration()}s`,
    }) as JSX.CSSProperties;

  const renderTracks = (item: NormalizedBeamItem) => (
    <Repeat count={item.count}>
      {(i) => {
        const delayVal =
          item.phaseOffset !== undefined ? item.phaseOffset : (i * item.duration) / item.count;
        return (
          <span
            class={semantic.cls("track", `${prefix()}-track`)}
            style={semantic.sty("track", {
              background: item.background,
              "--s-border-beam-size": item.size,
              "--s-border-beam-duration": `${item.duration}s`,
              "animation-delay": `-${delayVal}s`,
            } as JSX.CSSProperties)}
          />
        );
      }}
    </Repeat>
  );

  const overlay = (
    <div
      class={semantic.cls("root", prefix(), useMultiLayers() && `${prefix()}-multi`)}
      style={semantic.sty("root", rootStyle())}
      aria-hidden="true"
    >
      <For each={normalizedItems()}>
        {(item) => (
          <Show when={useMultiLayers()} fallback={renderTracks(item)}>
            <div
              class={`${prefix()}-layer`}
              style={
                {
                  "--s-border-beam-line-width": item.lineWidth,
                  "--s-border-beam-outset": item.outset,
                } as JSX.CSSProperties
              }
            >
              {renderTracks(item)}
            </div>
          </Show>
        )}
      </For>
    </div>
  );

  return (
    <Show when={props.children !== undefined} fallback={overlay}>
      <div class={`${prefix()}-wrapper`}>
        {props.children}
        {overlay}
      </div>
    </Show>
  );
}

export default BorderBeam;
