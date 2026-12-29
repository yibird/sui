import { Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import { cx, type resolveSemantic } from "_utils/index";
import { ChevronDown, ChevronLeft, ChevronRight, ChevronUp } from "_icon";
import { isNestedDraggerStyle } from "./helpers";

export interface CollapseFlags {
  start: boolean;
  end: boolean;
  startIcon: boolean | "auto";
  endIcon: boolean | "auto";
}

export interface SplitterBarProps {
  barIdx: number;
  prefix: () => string;
  semantic: ReturnType<typeof resolveSemantic<string>>;
  horiz: () => boolean;
  isRtl: () => boolean;
  pos: () => number;
  total: () => number;
  resizable: () => boolean;
  active: () => boolean;
  lazy?: boolean;
  lazyOffset: () => number;
  flags: () => CollapseFlags;
  startCollapsed: () => boolean;
  endCollapsed: () => boolean;
  ariaBounds: () => { ariaNow: number; ariaMin: number; ariaMax: number };
  resizeLabel: () => string;
  expandLabel: () => string;
  collapseLabel: () => string;
  startAriaLabel?: string;
  endAriaLabel?: string;
  draggerIcon?: JSX.Element;
  collapsibleIconStart?: JSX.Element;
  collapsibleIconEnd?: JSX.Element;
  onPointerDown: (barIdx: number, e: PointerEvent) => void;
  onDoubleClick: (barIdx: number, e: MouseEvent) => void;
  onKeyDown: (barIdx: number, e: KeyboardEvent) => void;
  onToggleCollapse: (barIdx: number, side: "start" | "end") => void;
}

export function SplitterBar(p: SplitterBarProps) {
  const nearStart = () => p.pos() <= 6;
  const nearEnd = () => p.total() - p.pos() <= 6;

  const barStyle = (): JSX.CSSProperties =>
    p.horiz()
      ? p.isRtl()
        ? { right: `${p.pos()}px` }
        : { left: `${p.pos()}px` }
      : { top: `${p.pos()}px` };

  const draggerOffsetStyle = (): JSX.CSSProperties | undefined => {
    if (!p.lazy || !p.active()) return undefined;
    const off = p.isRtl() && p.horiz() ? -p.lazyOffset() : p.lazyOffset();
    return p.horiz()
      ? { transform: `translateX(calc(-50% + ${off}px))` }
      : { transform: `translateY(calc(-50% + ${p.lazyOffset()}px))` };
  };

  return (
    <div
      class={p.semantic.cls(
        "bar",
        `${p.prefix()}-bar`,
        !p.resizable() && `${p.prefix()}-bar-disabled`,
        p.active() && `${p.prefix()}-bar-active`,
        nearStart() && `${p.prefix()}-bar-at-start`,
        nearEnd() && `${p.prefix()}-bar-at-end`
      )}
      style={p.semantic.sty("bar", barStyle())}
      role="separator"
      tabindex={p.resizable() ? 0 : -1}
      aria-disabled={p.resizable() ? "false" : "true"}
      aria-orientation={p.horiz() ? "vertical" : "horizontal"}
      aria-label={p.resizeLabel()}
      aria-valuenow={p.ariaBounds().ariaNow}
      aria-valuemin={p.ariaBounds().ariaMin}
      aria-valuemax={p.ariaBounds().ariaMax}
      onPointerDown={(e) => p.onPointerDown(p.barIdx, e)}
      onDblClick={(e) => p.onDoubleClick(p.barIdx, e)}
      onKeyDown={(e) => p.onKeyDown(p.barIdx, e)}
    >
      <div
        class={p.semantic.cls(
          "dragger",
          `${p.prefix()}-bar-dragger`,
          p.semantic.cls(p.active() ? "dragger.active" : "dragger.default")
        )}
        style={(() => {
          const resolvedRoot = p.semantic.sty("dragger");
          const flatDragger = isNestedDraggerStyle(resolvedRoot) ? undefined : resolvedRoot;
          const activeState = p.semantic.sty(p.active() ? "dragger.active" : "dragger.default");
          return {
            ...flatDragger,
            ...activeState,
            ...draggerOffsetStyle(),
          } as JSX.CSSProperties;
        })()}
      >
        <Show
          when={p.draggerIcon !== undefined}
          fallback={<span class={`${p.prefix()}-bar-grip`} aria-hidden="true" />}
        >
          {p.draggerIcon}
        </Show>
      </div>

      <Show when={p.flags().start && !p.endCollapsed() && p.flags().startIcon !== false}>
        <button
          type="button"
          class={cx(
            `${p.prefix()}-bar-collapse`,
            `${p.prefix()}-bar-collapse-start`,
            p.flags().startIcon === true && `${p.prefix()}-bar-collapse-visible`
          )}
          aria-label={
            p.startAriaLabel ?? (p.startCollapsed() ? p.expandLabel() : p.collapseLabel())
          }
          onClick={() => p.onToggleCollapse(p.barIdx, "start")}
        >
          <Show
            when={p.collapsibleIconStart !== undefined}
            fallback={
              p.horiz() ? (
                (p.isRtl() ? !p.startCollapsed() : p.startCollapsed()) ? (
                  <ChevronRight size={10} />
                ) : (
                  <ChevronLeft size={10} />
                )
              ) : p.startCollapsed() ? (
                <ChevronDown size={10} />
              ) : (
                <ChevronUp size={10} />
              )
            }
          >
            {p.collapsibleIconStart}
          </Show>
        </button>
      </Show>

      <Show when={p.flags().end && !p.startCollapsed() && p.flags().endIcon !== false}>
        <button
          type="button"
          class={cx(
            `${p.prefix()}-bar-collapse`,
            `${p.prefix()}-bar-collapse-end`,
            p.flags().endIcon === true && `${p.prefix()}-bar-collapse-visible`
          )}
          aria-label={p.endAriaLabel ?? (p.endCollapsed() ? p.expandLabel() : p.collapseLabel())}
          onClick={() => p.onToggleCollapse(p.barIdx, "end")}
        >
          <Show
            when={p.collapsibleIconEnd !== undefined}
            fallback={
              p.horiz() ? (
                (p.isRtl() ? !p.endCollapsed() : p.endCollapsed()) ? (
                  <ChevronLeft size={10} />
                ) : (
                  <ChevronRight size={10} />
                )
              ) : p.endCollapsed() ? (
                <ChevronUp size={10} />
              ) : (
                <ChevronDown size={10} />
              )
            }
          >
            {p.collapsibleIconEnd}
          </Show>
        </button>
      </Show>
    </div>
  );
}
