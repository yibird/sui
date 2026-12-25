import { createEffect, createMemo, createSignal, For, onSettled, Show, untrack } from "solid-js";
import type { JSX } from "@solidjs/web";
import {
  ChevronRightIcon,
  clamp,
  computeContrastForeground,
  cx,
  resolveSemantic,
  SuiColor,
  type SemanticProps,
} from "_utils/index";
import { useComponentConfig, useConfig } from "_hooks/useConfig";
import { useControlledState } from "_hooks/useControlledState";
import { NoFormStyle } from "../form/context";
import { useFormItemControl } from "../form/useFormItem";
import { useLocale } from "_hooks/useLocale";
import { normalizeSize, type SizeType } from "../config-provider/context";
import { Popup, type PopupPlacement, type PopupTrigger } from "../_internal/Popup";
import { Input } from "../input";
import { InputNumber } from "../input-number";
import { Select } from "../select";
import { Button } from "../button";
import "./style/index.less";

export type ColorPickerSlots = "root" | "trigger" | "popup";
export type ColorFormat = "hex" | "rgb" | "hsb";

export interface ColorPreset {
  label: JSX.Element;
  colors: string[];
  defaultOpen?: boolean;
}

export interface ColorPickerProps extends SemanticProps<ColorPickerSlots> {
  id?: string;
  value?: string | SuiColor;
  defaultValue?: string | SuiColor;
  format?: ColorFormat;
  defaultFormat?: ColorFormat;
  size?: SizeType;
  disabled?: boolean;
  disabledAlpha?: boolean;
  allowClear?: boolean;
  showText?: boolean | ((color: SuiColor) => JSX.Element);
  presets?: ColorPreset[];
  trigger?: PopupTrigger;
  placement?: PopupPlacement;
  arrow?: boolean;
  open?: boolean;
  defaultOpen?: boolean;
  panelRender?: (panel: JSX.Element) => JSX.Element;
  onChange?: (color: SuiColor, css: string) => void;
  onChangeComplete?: (color: SuiColor) => void;
  onFormatChange?: (format: ColorFormat) => void;
  onOpenChange?: (open: boolean) => void;
  onClear?: () => void;
}

export function ColorPicker(props: ColorPickerProps) {
  const config = useConfig();
  const cfgPart = useComponentConfig("colorPicker");
  const locale = useLocale("ColorPicker");
  const formItem = useFormItemControl({
    size: () => props.size,
    disabled: () => props.disabled,
    id: () => props.id,
  });
  const semantic = resolveSemantic(cfgPart, () => props);
  const prefix = () => config().getPrefixCls("color-picker");
  const size = () => normalizeSize(formItem.size());

  const [format, setFormat] = useControlledState<ColorFormat>({
    value: () => props.format,
    defaultValue: untrack(() => props.defaultFormat ?? "hex"),
    onChange: (f) => props.onFormatChange?.(f),
  });

  const [color, setColor] = useControlledState<SuiColor>({
    value: () => {
      const raw = formItem.getValue<string | SuiColor>(props.value);
      if (raw === undefined) return undefined;
      return raw instanceof SuiColor ? raw : new SuiColor(raw);
    },
    defaultValue: untrack(() =>
      props.defaultValue instanceof SuiColor
        ? props.defaultValue
        : new SuiColor(props.defaultValue ?? "#1677ff")
    ),
  });

  const [open, setOpen] = useControlledState<boolean>({
    value: () => props.open,
    defaultValue: untrack(() => Boolean(props.defaultOpen)),
    onChange: (n) => props.onOpenChange?.(n),
  });

  const updateColor = (next: SuiColor, complete = false) => {
    setColor(next);
    const css = next.toCssString(format());
    formItem.emitChange(next.cleared ? "" : css);
    props.onChange?.(next, css);
    if (complete) props.onChangeComplete?.(next);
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
    onEnd: () => void
  ) => {
    let lastPointerTime = 0;
    const calc = (e: PointerEvent | MouseEvent) => {
      const rect = el.getBoundingClientRect();
      const xr = rect.width > 0 ? clamp((e.clientX - rect.left) / rect.width, 0, 1) : 0;
      const yr = rect.height > 0 ? clamp((e.clientY - rect.top) / rect.height, 0, 1) : 0;
      onMove(xr, yr);
    };
    const startDrag = (e: PointerEvent | MouseEvent, isPointer: boolean) => {
      e.preventDefault();
      el.focus({ preventScroll: true });
      const pointerId = isPointer && "pointerId" in e ? e.pointerId : undefined;
      if (pointerId !== undefined && typeof el.setPointerCapture === "function") {
        try {
          el.setPointerCapture(pointerId);
        } catch {
          // Ignore capture errors in synthetic test environments
        }
      }
      calc(e);
      let ended = false;
      const moveEvent = isPointer ? "pointermove" : "mousemove";
      const upEvent = isPointer ? "pointerup" : "mouseup";
      const move = (ev: Event) => calc(ev as PointerEvent | MouseEvent);
      const cleanup = () => {
        window.removeEventListener(moveEvent, move);
        window.removeEventListener(upEvent, finish);
        window.removeEventListener("pointercancel", finish);
        window.removeEventListener("blur", finish);
        dragCleanups.delete(cleanup);
      };
      const finish = () => {
        if (ended) return;
        ended = true;
        if (pointerId !== undefined && typeof el.releasePointerCapture === "function") {
          try {
            el.releasePointerCapture(pointerId);
          } catch {
            // Ignore release errors
          }
        }
        cleanup();
        onEnd();
      };
      window.addEventListener(moveEvent, move);
      window.addEventListener(upEvent, finish);
      if (isPointer) window.addEventListener("pointercancel", finish);
      window.addEventListener("blur", finish);
      dragCleanups.add(cleanup);
    };
    const handlePointerDown = (e: PointerEvent) => {
      lastPointerTime = Date.now();
      startDrag(e, true);
    };
    const handleMouseDown = (e: MouseEvent) => {
      if (Date.now() - lastPointerTime < 500) return;
      startDrag(e, false);
    };
    el.addEventListener("pointerdown", handlePointerDown);
    el.addEventListener("mousedown", handleMouseDown);
    const unbindEl = () => {
      el.removeEventListener("pointerdown", handlePointerDown);
      el.removeEventListener("mousedown", handleMouseDown);
      dragCleanups.delete(unbindEl);
    };
    dragCleanups.add(unbindEl);
  };

  const displayText = () => {
    if (typeof props.showText === "function") return props.showText(color());
    if (color().cleared) return locale().transparent;
    return color().toCssString(format());
  };

  const renderPanel = () => {
    const panel = (
      <div class={`${prefix()}-panel`}>
        <Show when={props.allowClear}>
          <div class={`${prefix()}-panel-header`}>
            <span />
            <Button
              size="small"
              type="text"
              onClick={() => {
                updateColor(new SuiColor(color().hsb, true), true);
                props.onClear?.();
              }}
            >
              {locale().transparent}
            </Button>
          </div>
        </Show>
        <div
          class={`${prefix()}-sat-area`}
          tabindex={0}
          role="application"
          aria-label="Saturation and brightness"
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
              () => props.onChangeComplete?.(color())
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

        <div class={`${prefix()}-sliders`}>
          <div class={`${prefix()}-slider-col`}>
            <div
              role="slider"
              tabindex={0}
              aria-label="Hue"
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
                  () => props.onChangeComplete?.(color())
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
                aria-label="Opacity"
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
                    () => props.onChangeComplete?.(color())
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
              onChange={(v) => updateColor(new SuiColor({ ...rgb(), r: Number(v ?? 0) }), true)}
            />
            <InputNumber
              size="small"
              min={0}
              max={255}
              controls={false}
              value={rgb().g}
              onChange={(v) => updateColor(new SuiColor({ ...rgb(), g: Number(v ?? 0) }), true)}
            />
            <InputNumber
              size="small"
              min={0}
              max={255}
              controls={false}
              value={rgb().b}
              onChange={(v) => updateColor(new SuiColor({ ...rgb(), b: Number(v ?? 0) }), true)}
            />
          </Show>
          <Show when={format() === "hsb"}>
            <InputNumber
              size="small"
              min={0}
              max={360}
              controls={false}
              value={hsb().h}
              onChange={(v) => updateColor(new SuiColor({ ...hsb(), h: Number(v ?? 0) }), true)}
            />
            <InputNumber
              size="small"
              min={0}
              max={100}
              controls={false}
              value={Math.round(hsb().s * 100)}
              onChange={(v) =>
                updateColor(new SuiColor({ ...hsb(), s: Number(v ?? 0) / 100 }), true)
              }
            />
            <InputNumber
              size="small"
              min={0}
              max={100}
              controls={false}
              value={Math.round(hsb().b * 100)}
              onChange={(v) =>
                updateColor(new SuiColor({ ...hsb(), b: Number(v ?? 0) / 100 }), true)
              }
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
                        <ChevronRightIcon size={12} />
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
                              const swatchColor = () => new SuiColor(sw);
                              const isActive = () =>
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
                                      background: sw,
                                      "--s-swatch-check": computeContrastForeground(
                                        swatchColor().toHexString()
                                      ),
                                    } as JSX.CSSProperties
                                  }
                                  aria-label={sw}
                                  aria-pressed={isActive() ? "true" : "false"}
                                  onClick={() => {
                                    const next = swatchColor();
                                    updateColor(
                                      props.disabledAlpha ? next.setAlpha(1) : next,
                                      true
                                    );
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
      </div>
    );
    return (
      <NoFormStyle override status>
        {props.panelRender ? props.panelRender(panel) : panel}
      </NoFormStyle>
    );
  };

  return (
    <Popup
      open={open() && !formItem.disabled()}
      onOpenChange={(n) => setOpen(n)}
      placement={props.placement ?? "bottomLeft"}
      trigger={props.trigger ?? "click"}
      arrow={props.arrow}
      disabled={formItem.disabled()}
      wrapperClass={semantic.cls("root")}
      wrapperStyle={semantic.sty("root")}
      overlayClass={semantic.cls("popup")}
      overlayStyle={semantic.sty("popup")}
      overlay={renderPanel}
    >
      <button
        id={formItem.id()}
        type="button"
        disabled={formItem.disabled()}
        class={semantic.cls(
          "trigger",
          `${prefix()}-trigger`,
          `${prefix()}-trigger-${size()}`,
          Boolean(props.showText) && `${prefix()}-trigger-text`,
          open() && `${prefix()}-trigger-active`,
          formItem.disabled() && `${prefix()}-trigger-disabled`
        )}
        style={semantic.sty("trigger")}
      >
        <span
          class={cx(
            `${prefix()}-color-block`,
            color().cleared && `${prefix()}-color-block-cleared`
          )}
        >
          <span
            class={`${prefix()}-color-block-inner`}
            style={{ background: color().cleared ? "transparent" : color().toCssString("rgb") }}
          />
        </span>
        <Show when={props.showText}>
          <span
            class={cx(
              `${prefix()}-trigger-text-val`,
              format() === "hex" &&
                !color().cleared &&
                typeof props.showText !== "function" &&
                `${prefix()}-trigger-text-hex`
            )}
          >
            {displayText()}
          </span>
        </Show>
      </button>
    </Popup>
  );
}

export default ColorPicker;
