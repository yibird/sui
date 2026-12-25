import { createMemo, For, Repeat, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import { resolveSemantic, toPx, type SemanticProps } from "_utils/index";
import { useConfig } from "_hooks/useConfig";
import "./style/index.less";

export type BorderBeamSlots = "root" | "track";

export interface BorderBeamColorStop {
  color: string;
  percent: number;
}

export interface BorderBeamItem {
  color?: string | BorderBeamColorStop[];
  count?: number;
  duration?: number;
  lineWidth?: string | number;
  outset?: string | number;
  size?: number;
}

export interface BorderBeamProps extends SemanticProps<BorderBeamSlots> {
  prefixCls?: string;
  color?: string | BorderBeamColorStop[];
  count?: number;
  duration?: number;
  items?: BorderBeamItem[];
  lineWidth?: string | number;
  outset?: string | number;
  size?: number;
}

const DEFAULT_COLOR: BorderBeamColorStop[] = [
  { color: "#1677ff", percent: 0 },
  { color: "#722ed1", percent: 100 },
];
const DEFAULT_COUNT = 1;
const DEFAULT_DURATION = 6;
const DEFAULT_LINE_WIDTH = "1px";
const DEFAULT_OUTSET = "-1px";
const DEFAULT_SIZE = 100;

function resolveBeamGradient(color?: string | BorderBeamColorStop[]): string {
  if (typeof color === "string" && color.trim()) {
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
  size: number;
  hasOwnMask: boolean;
}

export function BorderBeam(props: BorderBeamProps) {
  const config = useConfig();
  const semantic = resolveSemantic(
    () => undefined,
    () => props
  );
  const prefix = () => config().getPrefixCls("border-beam", props.prefixCls);

  const rootLineWidth = () => toPx(props.lineWidth) ?? DEFAULT_LINE_WIDTH;
  const rootOutset = () => toPx(props.outset) ?? DEFAULT_OUTSET;
  const rootSize = () => props.size ?? DEFAULT_SIZE;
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
      return props.items.map((item) => {
        const lw = toPx(item.lineWidth) ?? baseLineWidth;
        const outset = toPx(item.outset) ?? baseOutset;
        const dur = item.duration ?? baseDuration;
        return {
          background: resolveBeamGradient(item.color ?? baseColor),
          count: Math.max(0, Math.floor(item.count ?? baseCount)),
          duration: dur > 0 ? dur : DEFAULT_DURATION,
          lineWidth: lw,
          outset,
          size: item.size ?? baseSize,
          hasOwnMask:
            (item.lineWidth !== undefined && lw !== baseLineWidth) ||
            (item.outset !== undefined && outset !== baseOutset),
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
      "--s-border-beam-size": `${rootSize()}px`,
      "--s-border-beam-duration": `${rootDuration()}s`,
    }) as JSX.CSSProperties;

  const renderTracks = (item: NormalizedBeamItem) => (
    <Repeat count={item.count}>
      {(i) => (
        <span
          class={semantic.cls("track", `${prefix()}-track`)}
          style={semantic.sty("track", {
            background: item.background,
            "--s-border-beam-size": `${item.size}px`,
            "--s-border-beam-duration": `${item.duration}s`,
            "animation-delay": `-${(i * item.duration) / item.count}s`,
          } as JSX.CSSProperties)}
        />
      )}
    </Repeat>
  );

  return (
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
}

export default BorderBeam;
