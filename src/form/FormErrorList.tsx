import { createEffect, createMemo, createSignal, For, onSettled, Show, untrack } from "solid-js";
import type { JSX } from "@solidjs/web";
import { cx, isBrowser, isNullish, prefersReducedMotion } from "_utils/index";
import { useConfig } from "_hooks/index";
import type { ValidateStatus } from "./context";

export interface ErrorListProps {
  errors?: string[];
  warnings?: string[];
  help?: JSX.Element;
  helpStatus?: ValidateStatus;
  class?: string;
  style?: JSX.CSSProperties;
  itemClass?: string;
  itemStyle?: JSX.CSSProperties;
}

interface ExplainSnapshot {
  errors: string[];
  warnings: string[];
  help?: JSX.Element;
  helpStatus?: ValidateStatus;
  hasHelp: boolean;
  hasErrors: boolean;
}

export function ErrorList(props: ErrorListProps) {
  const config = useConfig();
  const explainCls = () => `${config().getPrefixCls("form")}-item-explain`;
  const hasHelp = () => !isNullish(props.help);
  const hasErrors = () => (props.errors?.length ?? 0) > 0;
  const hasWarnings = () => (props.warnings?.length ?? 0) > 0;
  const hasActive = createMemo(() => hasHelp() || hasErrors() || hasWarnings());

  const [rendered, setRendered] = createSignal(untrack(hasActive));
  const [closing, setClosing] = createSignal(false);
  const [entering, setEntering] = createSignal(false);
  const [cached, setCached] = createSignal<ExplainSnapshot>(
    untrack(() => ({
      errors: props.errors ?? [],
      warnings: props.warnings ?? [],
      help: props.help,
      helpStatus: props.helpStatus,
      hasHelp: hasHelp(),
      hasErrors: hasErrors(),
    }))
  );

  let explainRef: HTMLDivElement | undefined;
  let raf1: number | undefined;
  let raf2: number | undefined;
  let exitTimer: number | undefined;

  const cancelTimers = () => {
    if (raf1 !== undefined) {
      window.cancelAnimationFrame(raf1);
      raf1 = undefined;
    }
    if (raf2 !== undefined) {
      window.cancelAnimationFrame(raf2);
      raf2 = undefined;
    }
    if (exitTimer !== undefined) {
      window.clearTimeout(exitTimer);
      exitTimer = undefined;
    }
  };

  createEffect(
    () => ({
      active: hasActive(),
      errors: props.errors ?? [],
      warnings: props.warnings ?? [],
      help: props.help,
      helpStatus: props.helpStatus,
      hh: hasHelp(),
      he: hasErrors(),
    }),
    (next) => {
      cancelTimers();

      if (next.active) {
        setCached({
          errors: next.errors,
          warnings: next.warnings,
          help: next.help,
          helpStatus: next.helpStatus,
          hasHelp: next.hh,
          hasErrors: next.he,
        });
        const wasRendered = untrack(rendered);
        const wasClosing = untrack(closing);
        setClosing(false);
        setRendered(true);
        const motionOff =
          !isBrowser ||
          prefersReducedMotion() ||
          Boolean(explainRef?.closest('[data-motion="off"]'));
        if (!wasRendered && !wasClosing && !motionOff) {
          setEntering(true);
          raf1 = window.requestAnimationFrame(() => {
            raf1 = undefined;
            raf2 = window.requestAnimationFrame(() => {
              raf2 = undefined;
              if (untrack(hasActive)) setEntering(false);
            });
          });
          return () => cancelTimers();
        }
        setEntering(false);
        return;
      }

      if (!untrack(rendered)) return;
      setEntering(false);
      const motionOff =
        !isBrowser || prefersReducedMotion() || Boolean(explainRef?.closest('[data-motion="off"]'));
      if (motionOff) {
        setClosing(false);
        setRendered(false);
        return;
      }
      setClosing(true);
      exitTimer = window.setTimeout(() => {
        exitTimer = undefined;
        if (!untrack(hasActive)) {
          setClosing(false);
          setRendered(false);
        }
      }, 220);
      return () => cancelTimers();
    }
  );

  onSettled(() => cancelTimers);

  const display = createMemo<ExplainSnapshot>(() => {
    if (hasActive()) {
      return {
        errors: props.errors ?? [],
        warnings: props.warnings ?? [],
        help: props.help,
        helpStatus: props.helpStatus,
        hasHelp: hasHelp(),
        hasErrors: hasErrors(),
      };
    }
    return cached();
  });

  return (
    <Show when={rendered()}>
      <div
        ref={(el) => {
          explainRef = el;
        }}
        class={cx(
          explainCls(),
          !closing() && !entering() && `${explainCls()}-open`,
          closing() && `${explainCls()}-closing`,
          props.class
        )}
        style={props.style}
        data-closing={closing() ? "" : undefined}
        role={closing() ? undefined : display().hasErrors ? "alert" : "status"}
        aria-live={closing() || display().hasErrors ? undefined : "polite"}
        aria-hidden={closing() ? "true" : undefined}
      >
        <div class={`${explainCls()}-inner`}>
          <Show when={display().hasHelp}>
            <div
              class={cx(
                display().helpStatus && `${explainCls()}-${display().helpStatus}`,
                props.itemClass
              )}
              style={props.itemStyle}
            >
              {display().help}
            </div>
          </Show>
          <Show when={!display().hasHelp}>
            <For each={display().errors}>
              {(err) => (
                <div class={cx(`${explainCls()}-error`, props.itemClass)} style={props.itemStyle}>
                  {err}
                </div>
              )}
            </For>
            <For each={display().warnings}>
              {(warn) => (
                <div class={cx(`${explainCls()}-warning`, props.itemClass)} style={props.itemStyle}>
                  {warn}
                </div>
              )}
            </For>
          </Show>
        </div>
      </div>
    </Show>
  );
}

export default ErrorList;
