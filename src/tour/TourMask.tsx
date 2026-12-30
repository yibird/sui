import { Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import { cx } from "_utils/index";

export interface TourCutoutRect {
  x: number;
  y: number;
  w: number;
  h: number;
  r: number;
}

export interface TourMaskProps {
  maskId: string;
  prefix: string;
  class?: string;
  style?: JSX.CSSProperties;
  maskColor: string;
  cutoutRect: TourCutoutRect;
  targetRect: DOMRect | null;
  positioned: boolean;
  disabledInteraction?: boolean;
  gapOffsetX: number;
  gapOffsetY: number;
  gapRadius: number;
  onClose: () => void;
}

export function TourMask(props: TourMaskProps) {
  return (
    <svg class={props.class} style={props.style}>
      <defs>
        <mask id={props.maskId}>
          <rect x="0" y="0" width="100%" height="100%" fill="white" />
          <rect
            class={cx(
              `${props.prefix}-mask-cutout`,
              props.positioned && `${props.prefix}-mask-cutout-ready`
            )}
            x={props.cutoutRect.x}
            y={props.cutoutRect.y}
            width={props.cutoutRect.w}
            height={props.cutoutRect.h}
            rx={props.cutoutRect.r}
            ry={props.cutoutRect.r}
            fill="black"
            style={
              {
                x: `${props.cutoutRect.x}px`,
                y: `${props.cutoutRect.y}px`,
                width: `${props.cutoutRect.w}px`,
                height: `${props.cutoutRect.h}px`,
                rx: `${props.cutoutRect.r}px`,
                ry: `${props.cutoutRect.r}px`,
              } as JSX.CSSProperties
            }
          />
        </mask>
      </defs>
      <rect
        x="0"
        y="0"
        width="100%"
        height="100%"
        fill={props.maskColor}
        mask={`url(#${props.maskId})`}
        style={{ "pointer-events": "none" }}
      />
      {/* Hit-test rects around the cutout so clicks pass through to target in Chromium */}
      <Show
        when={props.targetRect}
        fallback={
          <rect
            class={`${props.prefix}-mask-hit`}
            x="0"
            y="0"
            width="100%"
            height="100%"
            fill="transparent"
            style={{ "pointer-events": "auto" }}
            onClick={() => props.onClose?.()}
          />
        }
      >
        <>
          <rect
            class={`${props.prefix}-mask-hit`}
            x="0"
            y="0"
            width="100%"
            height={Math.max(0, props.cutoutRect.y)}
            fill="transparent"
            style={{ "pointer-events": "auto" }}
            onClick={() => props.onClose?.()}
          />
          <rect
            class={`${props.prefix}-mask-hit`}
            x="0"
            y={props.cutoutRect.y + props.cutoutRect.h}
            width="100%"
            height="100%"
            fill="transparent"
            style={{ "pointer-events": "auto" }}
            onClick={() => props.onClose?.()}
          />
          <rect
            class={`${props.prefix}-mask-hit`}
            x="0"
            y={props.cutoutRect.y}
            width={Math.max(0, props.cutoutRect.x)}
            height={props.cutoutRect.h}
            fill="transparent"
            style={{ "pointer-events": "auto" }}
            onClick={() => props.onClose?.()}
          />
          <rect
            class={`${props.prefix}-mask-hit`}
            x={props.cutoutRect.x + props.cutoutRect.w}
            y={props.cutoutRect.y}
            width="100%"
            height={props.cutoutRect.h}
            fill="transparent"
            style={{ "pointer-events": "auto" }}
            onClick={() => props.onClose?.()}
          />
        </>
      </Show>
      <Show when={props.disabledInteraction && props.targetRect}>
        {(r) => (
          <rect
            x={r().left - props.gapOffsetX}
            y={r().top - props.gapOffsetY}
            width={r().width + props.gapOffsetX * 2}
            height={r().height + props.gapOffsetY * 2}
            rx={props.gapRadius}
            ry={props.gapRadius}
            fill="transparent"
            style={{ "pointer-events": "auto" }}
          />
        )}
      </Show>
    </svg>
  );
}
