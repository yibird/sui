import { For } from "solid-js";
import { cx } from "_utils/index";
import { formatGradientCss } from "./helpers";
import type { GradientStop } from "./types";

export interface GradientBarProps {
  prefix: string;
  stops: GradientStop[];
  activeStopIdx: number;
  onSelectStop: (idx: number, stop: GradientStop) => void;
}

export function GradientBar(props: GradientBarProps) {
  return (
    <div class={`${props.prefix}-gradient-bar-wrap`}>
      <div
        class={`${props.prefix}-gradient-bar`}
        style={{ background: formatGradientCss(props.stops) }}
      >
        <For each={props.stops}>
          {(stop, idx) => (
            <button
              type="button"
              class={cx(
                `${props.prefix}-gradient-stop`,
                props.activeStopIdx === idx() && `${props.prefix}-gradient-stop-active`
              )}
              style={{ left: `${stop.percent}%`, background: stop.color }}
              aria-label={`Stop ${stop.percent}%`}
              aria-pressed={props.activeStopIdx === idx() ? "true" : "false"}
              onClick={() => props.onSelectStop(idx(), stop)}
            />
          )}
        </For>
      </div>
    </div>
  );
}
