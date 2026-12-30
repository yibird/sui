import { createEffect, createMemo, createSignal, For, onSettled, Show, untrack } from "solid-js";
import type { JSX } from "@solidjs/web";
import {
  clamp,
  computeContrastForeground,
  cx,
  isArray,
  resolveSemantic,
  SuiColor,
} from "_utils/index";
import { ChevronRight } from "_icon";
import { useComponentConfig, useConfig } from "_hooks/useConfig";
import { useControlledState } from "_hooks/useControlledState";
import { NoFormStyle } from "../form/context";
import { useFormItemControl } from "../form/useFormItem";
import { useLocale } from "_hooks/useLocale";
import { normalizeSize } from "../config-provider/context";
import { Popup } from "../_internal/Popup";
import { Input } from "../input";
import { InputNumber } from "../input-number";
import { Select } from "../select";
import { Segmented } from "../segmented";
import { bindColorPickerDrag, formatGradientCss, parseGradientInput } from "./helpers";
import { GradientBar } from "./GradientBar";
import type { ColorFormat, ColorPickerMode, ColorPickerProps, GradientStop } from "./types";
import "./style/index.less";

export function ColorPicker(props: ColorPickerProps) {
  const config = useConfig();
  const cfgPart = useComponentConfig("colorPicker");
  const locale = useLocale("ColorPicker");
  const isZh = () => Boolean(config().locale?.locale?.toLowerCase().startsWith("zh"));
  const formItem = useFormItemControl({
    size: () => props.size,
    disabled: () => props.disabled,
    status: () => props.status,
    id: () => props.id,
  });
  const semantic = resolveSemantic(cfgPart, () => props);
  const prefix = () => config().getPrefixCls("color-picker", props.prefixCls);
  const size = () => normalizeSize(formItem.size());

  const [format, setFormat] = useControlledState<ColorFormat>({
    value: () => props.format,
    defaultValue: untrack(() => props.defaultFormat ?? "hex"),
    onChange: (f) => props.onFormatChange?.(f),
  });

  const allowedModes = (): ColorPickerMode[] =>
    Array.isArray(props.mode) ? props.mode : [props.mode ?? "single"];
  const [activeMode, setActiveMode] = createSignal<ColorPickerMode>(
    untrack(() => {
      const modes = allowedModes();
      if (
        modes.includes("gradient") &&
        parseGradientInput(formItem.getValue(props.value) ?? props.defaultValue)
      ) {
        return "gradient";
      }
      return modes[0] ?? "single";
    })
  );
  const [gradientStops, setGradientStops] = createSignal<GradientStop[]>(
    untrack(() => {
      const fromVal = parseGradientInput(formItem.getValue(props.value) ?? props.defaultValue);
      return (
        fromVal ?? [
          { color: "rgb(16, 142, 233)", percent: 0 },
          { color: "rgb(135, 208, 104)", percent: 100 },
        ]
      );
    })
  );
  const [activeStopIdx, setActiveStopIdx] = createSignal(0);

  createEffect(
    () => parseGradientInput(formItem.getValue(props.value)),
    (parsed) => {
      if (!parsed) return;
      setGradientStops(parsed);
      const curIdx = untrack(activeStopIdx);
      if (curIdx >= parsed.length) setActiveStopIdx(parsed.length - 1);
    }
  );

  const [color, setColor] = useControlledState<SuiColor>({
    value: () => {
      const raw = formItem.getValue<string | SuiColor | GradientStop[] | null>(props.value);
      if (raw === undefined) return undefined;
      if (raw === null) return new SuiColor("#1677ff", true);
      const parsedGrad = parseGradientInput(raw);
      if (parsedGrad) {
        return new SuiColor(
          parsedGrad[activeStopIdx()]?.color ?? parsedGrad[0]?.color ?? "#1677ff"
        );
      }
      return raw instanceof SuiColor ? raw : new SuiColor(Array.isArray(raw) ? "#1677ff" : raw);
    },
    isControlled: () => formItem.isControlled(props.value),
    defaultValue: untrack(() => {
      const def = props.defaultValue;
      if (def === null) return new SuiColor("#1677ff", true);
      const parsedGrad = parseGradientInput(def);
      if (parsedGrad) return new SuiColor(parsedGrad[0]?.color ?? "#1677ff");
      return def instanceof SuiColor
        ? def
        : new SuiColor(Array.isArray(def) ? "#1677ff" : (def ?? "#1677ff"));
    }),
  });

  const [open, setOpen] = useControlledState<boolean>({
    value: () => props.open,
    defaultValue: untrack(() => Boolean(props.defaultOpen)),
    onChange: (n) => props.onOpenChange?.(n),
  });

  const commitStops = (nextStops: GradientStop[], complete = false) => {
    setGradientStops(nextStops);
    const gradCss = formatGradientCss(nextStops);
    formItem.emitChange(gradCss);
    props.onChange?.(color(), gradCss);
    if (complete) props.onChangeComplete?.(color());
  };

  const outFormat = () => props.valueFormat ?? format();

  const updateColor = (next: SuiColor, complete = false) => {
    setColor(next);
    if (activeMode() === "gradient") {
      const cssStr = next.toCssString(outFormat());
      const nextStops = gradientStops().map((st, idx) =>
        idx === activeStopIdx() ? { ...st, color: cssStr } : st
      );
      setGradientStops(nextStops);
      const gradCss = formatGradientCss(nextStops);
      formItem.emitChange(next.cleared ? "" : gradCss);
      props.onChange?.(next, gradCss);
      if (complete) props.onChangeComplete?.(next);
      return;
    }
    const css = next.toCssString(outFormat());
    formItem.emitChange(next.cleared ? "" : css);
    props.onChange?.(next, css);
    if (complete) props.onChangeComplete?.(next);
  };

  const swatchBackground = () => {
    if (color().cleared) return "transparent";
    if (activeMode() === "gradient") return formatGradientCss(gradientStops());
    return color().toCssString("rgb");
  };

  const hsb = createMemo(() => color().toHsb());
  const rgb = createMemo(() => color().toRgb());
  const hueCss = () => `hsl(${hsb().h}, 100%, 50%)`;

  const [hexDraft, setHexDraft] = createSignal(
    untrack(() => (color().cleared ? "" : color().toHex().toUpperCase()))
  );
  let hexFocused = false;
  createEffect(
    () => (color().cleared ? "" : color().toHex().toUpperCase()),
    (hex) => {
      if (!hexFocused) setHexDraft(hex);
    }
  );

  const dragCleanups = new Set<() => void>();
  onSettled(() => () => {
    for (const fn of dragCleanups) fn();
    dragCleanups.clear();
  });

  const bindDrag = (
    el: HTMLElement,
    onMove: (xRatio: number, yRatio: number) => void,
    onEnd: () => void,
    scopeCleanups?: Set<() => void>
  ) => bindColorPickerDrag(el, onMove, onEnd, scopeCleanups ?? dragCleanups);

  const displayText = () => {
    if (typeof props.showText === "function") return props.showText(color());
    if (color().cleared) return locale().transparent;
    if (activeMode() === "gradient") return formatGradientCss(gradientStops());
    return color().toCssString(format());
  };

  const renderPresetsBlock = () => (
    <Show when={props.presets && props.presets.length > 0}>
      <div class={`${prefix()}-presets`}>
        <For each={props.presets}>
          {(group) => {
            const [expanded, setExpanded] = createSignal(
              untrack(() => group.defaultOpen !== false)
            );
            return (
              <div class={`${prefix()}-preset-group`}>
                <button
                  type="button"
                  class={`${prefix()}-preset-header`}
                  aria-expanded={expanded() ? "true" : "false"}
                  onClick={() => setExpanded((prev) => !prev)}
                >
                  <span
                    class={cx(
                      `${prefix()}-preset-chevron`,
                      expanded() && `${prefix()}-preset-chevron-open`
                    )}
                  >
                    <ChevronRight size={12} />
                  </span>
                  <span class={`${prefix()}-preset-label`}>{group.label}</span>
                </button>
                <div
                  class={cx(
                    `${prefix()}-preset-collapse`,
                    expanded() && `${prefix()}-preset-collapse-open`
                  )}
                  aria-hidden={!expanded() ? "true" : undefined}
                >
                  <div class={`${prefix()}-preset-collapse-inner`}>
                    <div class={`${prefix()}-preset-grid`}>
                      <For each={group.colors}>
                        {(sw) => {
                          const isGrad = () => isArray(sw);
                          const bgCss = () =>
                            isGrad() ? formatGradientCss(sw as GradientStop[]) : (sw as string);
                          const swatchColor = () =>
                            new SuiColor(
                              isGrad()
                                ? ((sw as GradientStop[])[0]?.color ?? "#1677ff")
                                : (sw as string)
                            );
                          const isActive = () =>
                            !isGrad() &&
                            !color().cleared &&
                            color().toHexString().toLowerCase() ===
                              swatchColor().toHexString().toLowerCase();
                          return (
                            <button
                              type="button"
                              tabindex={expanded() ? 0 : -1}
                              class={cx(
                                `${prefix()}-swatch`,
                                isActive() && `${prefix()}-swatch-active`
                              )}
                              style={
                                {
                                  background: bgCss(),
                                  "--s-swatch-check": computeContrastForeground(
                                    swatchColor().toHexString()
                                  ),
                                } as JSX.CSSProperties
                              }
                              aria-label={bgCss()}
                              aria-pressed={isActive() ? "true" : "false"}
                              onClick={() => {
                                if (isGrad()) {
                                  setActiveMode("gradient");
                                  setGradientStops(sw as GradientStop[]);
                                  setActiveStopIdx(0);
                                  const first = new SuiColor(
                                    (sw as GradientStop[])[0]?.color ?? "#1677ff"
                                  );
                                  updateColor(first, true);
                                  return;
                                }
                                const next = swatchColor();
                                updateColor(props.disabledAlpha ? next.setAlpha(1) : next, true);
                              }}
                            />
                          );
                        }}
                      </For>
                    </div>
                  </div>
                </div>
              </div>
            );
          }}
        </For>
      </div>
    </Show>
  );

  const renderPanel = () => {
    const panelCleanups = new Set<() => void>();
    onSettled(() => () => {
      for (const fn of Array.from(panelCleanups)) fn();
      panelCleanups.clear();
    });
    const pickerEl = (
      <>
        <Show when={props.allowClear || allowedModes().length > 1}>
          <div class={`${prefix()}-panel-header`}>
            <Show when={allowedModes().length > 1} fallback={<span />}>
              <Segmented
                size="small"
                value={activeMode()}
                options={allowedModes().map((m) => ({
                  value: m,
                  label: m === "gradient" ? locale().gradientColor : locale().singleColor,
                }))}
                onChange={(v) => {
                  const m = v as ColorPickerMode;
                  setActiveMode(m);
                  props.onModeChange?.(m);
                }}
              />
            </Show>
            <Show when={props.allowClear}>
              <button
                type="button"
                class={`${prefix()}-clear`}
                aria-label={isZh() ? "清除颜色" : "Clear color"}
                title={locale().transparent}
                onClick={() => {
                  updateColor(new SuiColor(color().hsb, true), true);
                  props.onClear?.();
                }}
              />
            </Show>
          </div>
        </Show>
        <Show when={activeMode() === "gradient"}>
          <GradientBar
            prefix={prefix()}
            stops={gradientStops()}
            activeStopIdx={activeStopIdx()}
            onSelectStop={(idx, stop) => {
              setActiveStopIdx(idx);
              setColor(new SuiColor(stop.color));
            }}
            onMoveStop={(idx, percent) => {
              const nextStops = gradientStops().map((st, i) =>
                i === idx ? { ...st, percent } : st
              );
              commitStops(nextStops, false);
            }}
            onAddStop={(percent) => {
              const curStops = gradientStops();
              const nextColor = color().cleared ? "#1677ff" : color().toCssString(outFormat());
              const nextStops = [...curStops, { color: nextColor, percent }];
              setActiveStopIdx(nextStops.length - 1);
              commitStops(nextStops, true);
            }}
            onRemoveStop={(idx) => {
              const curStops = gradientStops();
              if (curStops.length <= 2) return;
              const nextStops = curStops.filter((_, i) => i !== idx);
              const nextIdx = Math.min(idx, nextStops.length - 1);
              setActiveStopIdx(nextIdx);
              setColor(new SuiColor(nextStops[nextIdx].color));
              commitStops(nextStops, true);
            }}
            onDragComplete={() => props.onChangeComplete?.(color())}
          />
        </Show>
        <div
          class={`${prefix()}-sat-area`}
          tabindex={0}
          role="application"
          aria-label={isZh() ? "饱和度和亮度" : "Saturation and brightness"}
          onKeyDown={(e) => {
            const step = e.shiftKey ? 0.1 : 0.02;
            const cur = hsb();
            if (e.key === "ArrowLeft") {
              e.preventDefault();
              updateColor(new SuiColor({ ...cur, s: clamp(cur.s - step, 0, 1) }), true);
            } else if (e.key === "ArrowRight") {
              e.preventDefault();
              updateColor(new SuiColor({ ...cur, s: clamp(cur.s + step, 0, 1) }), true);
            } else if (e.key === "ArrowUp") {
              e.preventDefault();
              updateColor(new SuiColor({ ...cur, b: clamp(cur.b + step, 0, 1) }), true);
            } else if (e.key === "ArrowDown") {
              e.preventDefault();
              updateColor(new SuiColor({ ...cur, b: clamp(cur.b - step, 0, 1) }), true);
            }
          }}
          ref={(el) =>
            bindDrag(
              el,
              (xr, yr) => {
                updateColor(
                  new SuiColor({
                    h: hsb().h,
                    s: xr,
                    b: 1 - yr,
                    a: props.disabledAlpha ? 1 : hsb().a,
                  })
                );
              },
              () => props.onChangeComplete?.(color()),
              panelCleanups
            )
          }
        >
          <div class={`${prefix()}-sat-inner`} style={{ background: hueCss() }}>
            <div class={`${prefix()}-sat-white`} />
            <div class={`${prefix()}-sat-black`} />
          </div>
          <div
            class={`${prefix()}-handler`}
            style={{
              left: `${hsb().s * 100}%`,
              top: `${(1 - hsb().b) * 100}%`,
              background: color().toHexString() || "#fff",
            }}
          />
        </div>

        <div class={semantic.cls("content", `${prefix()}-sliders`)} style={semantic.sty("content")}>
          <div class={`${prefix()}-slider-col`}>
            <div
              role="slider"
              tabindex={0}
              aria-label={isZh() ? "色相" : "Hue"}
              aria-valuemin={0}
              aria-valuemax={360}
              aria-valuenow={Math.round(hsb().h)}
              class={cx(`${prefix()}-slider-track`, `${prefix()}-slider-track-hue`)}
              onKeyDown={(e) => {
                const step = e.shiftKey ? 10 : 1;
                if (e.key === "ArrowLeft" || e.key === "ArrowDown") {
                  e.preventDefault();
                  updateColor(new SuiColor({ ...hsb(), h: clamp(hsb().h - step, 0, 360) }), true);
                } else if (e.key === "ArrowRight" || e.key === "ArrowUp") {
                  e.preventDefault();
                  updateColor(new SuiColor({ ...hsb(), h: clamp(hsb().h + step, 0, 360) }), true);
                }
              }}
              ref={(el) =>
                bindDrag(
                  el,
                  (xr) => {
                    updateColor(
                      new SuiColor({
                        ...hsb(),
                        h: Math.round(xr * 360),
                        a: props.disabledAlpha ? 1 : hsb().a,
                      })
                    );
                  },
                  () => props.onChangeComplete?.(color()),
                  panelCleanups
                )
              }
            >
              <div
                class={`${prefix()}-slider-thumb`}
                style={{ left: `${(hsb().h / 360) * 100}%`, background: hueCss() }}
              />
            </div>

            <Show when={!props.disabledAlpha}>
              <div
                role="slider"
                tabindex={0}
                aria-label={isZh() ? "不透明度" : "Opacity"}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={Math.round(hsb().a * 100)}
                class={cx(`${prefix()}-slider-track`, `${prefix()}-slider-track-alpha`)}
                onKeyDown={(e) => {
                  const step = e.shiftKey ? 0.1 : 0.01;
                  if (e.key === "ArrowLeft" || e.key === "ArrowDown") {
                    e.preventDefault();
                    updateColor(new SuiColor({ ...hsb(), a: clamp(hsb().a - step, 0, 1) }), true);
                  } else if (e.key === "ArrowRight" || e.key === "ArrowUp") {
                    e.preventDefault();
                    updateColor(new SuiColor({ ...hsb(), a: clamp(hsb().a + step, 0, 1) }), true);
                  }
                }}
                ref={(el) =>
                  bindDrag(
                    el,
                    (xr) => {
                      updateColor(new SuiColor({ ...hsb(), a: Math.round(xr * 100) / 100 }));
                    },
                    () => props.onChangeComplete?.(color()),
                    panelCleanups
                  )
                }
              >
                <div
                  style={{
                    position: "absolute",
                    inset: "0",
                    "border-radius": "9999px",
                    background: `linear-gradient(90deg, transparent, #${color().toHex()})`,
                  }}
                />
                <div
                  class={`${prefix()}-slider-thumb`}
                  style={{ left: `${hsb().a * 100}%`, background: color().toCssString("rgb") }}
                />
              </div>
            </Show>
          </div>

          <div
            class={cx(
              `${prefix()}-color-block`,
              color().cleared && `${prefix()}-color-block-cleared`
            )}
          >
            <div
              class={`${prefix()}-color-block-inner`}
              style={{ background: color().cleared ? "transparent" : color().toCssString("rgb") }}
            />
          </div>
        </div>

        <div class={`${prefix()}-inputs`}>
          <div class={`${prefix()}-format-select`}>
            <Select
              size="small"
              variant="borderless"
              disabled={props.disabledFormat}
              popupMatchSelectWidth={false}
              value={format()}
              options={[
                { value: "hex", label: "HEX" },
                { value: "rgb", label: "RGB" },
                { value: "hsb", label: "HSB" },
              ]}
              onChange={(val) => setFormat(val as ColorFormat)}
            />
          </div>
          <Show when={format() === "hex"}>
            <Input
              size="small"
              class={`${prefix()}-hex-input`}
              prefix={<span class={`${prefix()}-hex-prefix`}>#</span>}
              value={hexDraft()}
              onFocus={() => {
                hexFocused = true;
              }}
              onInput={(e) => {
                const clean = e.currentTarget.value.trim().replace(/^#/, "").toUpperCase();
                setHexDraft(clean);
                if (/^[0-9A-F]{3}$/.test(clean) || /^[0-9A-F]{6}$/.test(clean)) {
                  const parsed = new SuiColor(`#${clean}`);
                  const nextA = props.disabledAlpha ? 1 : hsb().a;
                  updateColor(parsed.setAlpha(nextA), true);
                } else if (/^[0-9A-F]{4}$/.test(clean) || /^[0-9A-F]{8}$/.test(clean)) {
                  const parsed = new SuiColor(`#${clean}`);
                  updateColor(props.disabledAlpha ? parsed.setAlpha(1) : parsed, true);
                }
              }}
              onBlur={() => {
                hexFocused = false;
                setHexDraft(color().cleared ? "" : color().toHex().toUpperCase());
              }}
            />
          </Show>
          <Show when={format() === "rgb"}>
            <InputNumber
              size="small"
              min={0}
              max={255}
              controls={false}
              value={rgb().r}
              onChange={(v) => {
                const next = new SuiColor({ ...rgb(), r: Number(v ?? 0) });
                updateColor(props.disabledAlpha ? next.setAlpha(1) : next, true);
              }}
            />
            <InputNumber
              size="small"
              min={0}
              max={255}
              controls={false}
              value={rgb().g}
              onChange={(v) => {
                const next = new SuiColor({ ...rgb(), g: Number(v ?? 0) });
                updateColor(props.disabledAlpha ? next.setAlpha(1) : next, true);
              }}
            />
            <InputNumber
              size="small"
              min={0}
              max={255}
              controls={false}
              value={rgb().b}
              onChange={(v) => {
                const next = new SuiColor({ ...rgb(), b: Number(v ?? 0) });
                updateColor(props.disabledAlpha ? next.setAlpha(1) : next, true);
              }}
            />
          </Show>
          <Show when={format() === "hsb"}>
            <InputNumber
              size="small"
              min={0}
              max={360}
              controls={false}
              value={Math.round(hsb().h)}
              onChange={(v) => {
                const next = new SuiColor({ ...hsb(), h: Number(v ?? 0) });
                updateColor(props.disabledAlpha ? next.setAlpha(1) : next, true);
              }}
            />
            <InputNumber
              size="small"
              min={0}
              max={100}
              controls={false}
              value={Math.round(hsb().s * 100)}
              onChange={(v) => {
                const next = new SuiColor({ ...hsb(), s: Number(v ?? 0) / 100 });
                updateColor(props.disabledAlpha ? next.setAlpha(1) : next, true);
              }}
            />
            <InputNumber
              size="small"
              min={0}
              max={100}
              controls={false}
              value={Math.round(hsb().b * 100)}
              onChange={(v) => {
                const next = new SuiColor({ ...hsb(), b: Number(v ?? 0) / 100 });
                updateColor(props.disabledAlpha ? next.setAlpha(1) : next, true);
              }}
            />
          </Show>
          <Show when={!props.disabledAlpha}>
            <div class={`${prefix()}-alpha-input`}>
              <InputNumber
                size="small"
                min={0}
                max={100}
                controls={false}
                suffix="%"
                value={Math.round(hsb().a * 100)}
                onChange={(v) =>
                  updateColor(
                    new SuiColor({ ...hsb(), a: clamp(Number(v ?? 100), 0, 100) / 100 }),
                    true
                  )
                }
              />
            </div>
          </Show>
        </div>
      </>
    );

    const presetsEl = renderPresetsBlock();
    const panel = (
      <div
        class={semantic.cls(
          "body",
          `${prefix()}-panel`,
          config().direction === "rtl" && `${prefix()}-rtl`
        )}
        style={semantic.sty("body")}
      >
        {pickerEl}
        {presetsEl}
      </div>
    );
    return (
      <NoFormStyle override status>
        <div class={semantic.cls("popup.container")} style={semantic.sty("popup.container")}>
          {props.panelRender
            ? props.panelRender(panel, { components: { Picker: pickerEl, Presets: presetsEl } })
            : panel}
        </div>
      </NoFormStyle>
    );
  };

  return (
    <Popup
      open={open() && !formItem.disabled()}
      onOpenChange={(n) => setOpen(n)}
      placement={props.placement ?? "bottomLeft"}
      trigger={props.trigger ?? "click"}
      arrow={props.arrow ?? cfgPart()?.arrow ?? true}
      autoAdjustOverflow={props.autoAdjustOverflow}
      destroyOnHidden={props.destroyOnHidden}
      getPopupContainer={props.getPopupContainer}
      disabled={formItem.disabled()}
      wrapperClass={semantic.cls("root")}
      wrapperStyle={semantic.sty("root")}
      overlayClass={cx(
        semantic.cls("popup.root"),
        config().direction === "rtl" && `${prefix()}-rtl`
      )}
      overlayStyle={semantic.sty("popup.root")}
      overlay={renderPanel}
    >
      <Show
        when={!props.children}
        fallback={<span class={semantic.cls("trigger")}>{props.children}</span>}
      >
        <button
          id={formItem.id()}
          type="button"
          disabled={formItem.disabled()}
          aria-expanded={open() && !formItem.disabled() ? "true" : "false"}
          aria-invalid={formItem.ariaInvalid()}
          aria-describedby={formItem.ariaDescribedBy()}
          class={semantic.cls(
            "trigger",
            `${prefix()}-trigger`,
            `${prefix()}-trigger-${size()}`,
            `${prefix()}-trigger-variant-${formItem.variant()}`,
            Boolean(props.showText) && `${prefix()}-trigger-text`,
            formItem.hasFeedback() && `${prefix()}-trigger-has-feedback`,
            open() && `${prefix()}-trigger-active`,
            formItem.status() && `${prefix()}-trigger-status-${formItem.status()}`,
            formItem.disabled() && `${prefix()}-trigger-disabled`,
            config().direction === "rtl" && `${prefix()}-rtl`
          )}
          style={semantic.sty("trigger")}
          onBlur={() => formItem.emitBlur()}
        >
          <span
            class={cx(
              `${prefix()}-color-block`,
              color().cleared && `${prefix()}-color-block-cleared`
            )}
          >
            <span
              class={`${prefix()}-color-block-inner`}
              style={{ background: swatchBackground() }}
            />
          </span>
          <Show when={props.showText}>
            <span
              class={semantic.cls(
                "description",
                `${prefix()}-trigger-text-val`,
                format() === "hex" &&
                  activeMode() !== "gradient" &&
                  !color().cleared &&
                  typeof props.showText !== "function" &&
                  `${prefix()}-trigger-text-hex`
              )}
              style={semantic.sty("description")}
            >
              {displayText()}
            </span>
          </Show>
          <Show when={formItem.hasFeedback() && formItem.feedbackIcon()}>
            <span class={`${prefix()}-feedback-icon`}>{formItem.feedbackIcon()}</span>
          </Show>
        </button>
      </Show>
    </Popup>
  );
}

export default ColorPicker;
