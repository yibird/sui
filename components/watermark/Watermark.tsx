import { createEffect, createSignal, For, type ParentProps } from "solid-js";
import type { JSX } from "@solidjs/web";
import { isBrowser, resolveSemantic, type SemanticProps } from "_utils/index";
import { useComponentConfig, useConfig } from "_hooks/useConfig";
import { useResolvedDarkFromTheme } from "_hooks/useTheme";
import "./style/index.less";

export type WatermarkSlots = "root" | "layer";

export interface WatermarkFont {
  color?: string;
  fontSize?: number | string;
  fontWeight?: "normal" | "light" | "weight" | number;
  fontFamily?: string;
  fontStyle?: "none" | "normal" | "italic" | "oblique";
  textAlign?: CanvasTextAlign;
}

export interface WatermarkProps extends ParentProps, SemanticProps<WatermarkSlots> {
  prefixCls?: string;
  content?: string | string[];
  image?: string;
  width?: number;
  height?: number;
  rotate?: number;
  zIndex?: number;
  font?: WatermarkFont;
  gap?: [number, number];
  offset?: [number, number];
  onRemove?: () => void;
}

function parseFontSizePx(val: number | string | undefined): number {
  if (typeof val === "number") return val;
  if (typeof val === "string") {
    const trimmed = val.trim();
    const n = Number.parseFloat(trimmed);
    if (Number.isFinite(n)) {
      if (trimmed.endsWith("rem") || trimmed.endsWith("em")) return n * 16;
      return n;
    }
  }
  return 16;
}

function toFontSizeCss(val: number | string | undefined): string {
  if (val === undefined) return "16px";
  if (typeof val === "number") return `${val}px`;
  const trimmed = val.trim();
  return /^\d+(\.\d+)?$/.test(trimmed) ? `${trimmed}px` : trimmed;
}

export function Watermark(props: WatermarkProps) {
  const config = useConfig();
  const cfgPart = useComponentConfig("watermark");
  const semantic = resolveSemantic(cfgPart, () => props);
  const isDark = useResolvedDarkFromTheme(() => config().theme);
  const prefix = () => config().getPrefixCls("watermark", props.prefixCls);

  const [bgInfo, setBgInfo] = createSignal<{ url: string; width: number }>({
    url: "",
    width: 0,
  });
  const [layerKey, setLayerKey] = createSignal(0);

  let containerRef: HTMLDivElement | undefined;
  let layerRef: HTMLDivElement | undefined;

  const resolvedGap = (): [number, number] => [props.gap?.[0] ?? 100, props.gap?.[1] ?? 100];
  const resolvedOffset = (): [number, number] => {
    const [gx, gy] = resolvedGap();
    return [props.offset?.[0] ?? gx / 2, props.offset?.[1] ?? gy / 2];
  };

  const drawWatermark = () => {
    if (!isBrowser || typeof document === "undefined") return;
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const ratio = window.devicePixelRatio || 1;
    const [gapX, gapY] = resolvedGap();
    const rotate = props.rotate ?? -22;
    const fontSizeNum = parseFontSizePx(props.font?.fontSize);
    const fontSizeCss = toFontSizeCss(props.font?.fontSize);
    const fontFamily = props.font?.fontFamily ?? "sans-serif";
    const fontWeight = props.font?.fontWeight ?? "normal";
    const fontStyle = props.font?.fontStyle ?? "normal";
    const textAlign = props.font?.textAlign ?? "center";
    const color =
      props.font?.color ?? (isDark() ? "rgba(255, 255, 255, 0.15)" : "rgba(0, 0, 0, 0.15)");

    const lines = Array.isArray(props.content)
      ? props.content
      : props.content
        ? [props.content]
        : [];

    ctx.font = `${fontStyle} ${fontWeight} ${fontSizeCss} ${fontFamily}`;

    let markW = props.width ?? 120;
    let markH = props.height ?? 64;

    if (!props.image && lines.length > 0 && !props.width) {
      const measured = Math.max(...lines.map((l) => ctx.measureText(l).width), 40);
      markW = Math.ceil(measured);
    }
    if (!props.image && lines.length > 0 && !props.height) {
      markH = Math.ceil(lines.length * (fontSizeNum + 6));
    }

    const tileW = markW + gapX;
    const tileH = markH + gapY;

    canvas.width = tileW * ratio;
    canvas.height = tileH * ratio;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.translate(tileW / 2, tileH / 2);
    ctx.rotate((Math.PI / 180) * rotate);

    const finalize = () => {
      try {
        setBgInfo({ url: canvas.toDataURL(), width: tileW });
      } catch {
        setBgInfo({ url: "", width: 0 });
      }
    };

    const drawTextLines = () => {
      if (lines.length > 0) {
        ctx.font = `${fontStyle} ${fontWeight} ${fontSizeCss} ${fontFamily}`;
        ctx.fillStyle = color;
        ctx.textAlign = textAlign;
        ctx.textBaseline = "middle";
        const textX =
          textAlign === "left" || textAlign === "start"
            ? -markW / 2
            : textAlign === "right" || textAlign === "end"
              ? markW / 2
              : 0;
        const lineStep = fontSizeNum + 6;
        const startY = -((lines.length - 1) * lineStep) / 2;
        lines.forEach((line, idx) => {
          ctx.fillText(line, textX, startY + idx * lineStep);
        });
        finalize();
      } else {
        setBgInfo({ url: "", width: 0 });
      }
    };

    if (props.image) {
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.referrerPolicy = "no-referrer";
      img.onload = () => {
        ctx.drawImage(img, -markW / 2, -markH / 2, markW, markH);
        finalize();
      };
      img.onerror = () => {
        drawTextLines();
      };
      img.src = props.image;
    } else {
      drawTextLines();
    }
  };

  createEffect(
    () => ({
      content: Array.isArray(props.content) ? props.content.join("\n") : props.content,
      image: props.image,
      width: props.width,
      height: props.height,
      rotate: props.rotate,
      gapX: props.gap?.[0],
      gapY: props.gap?.[1],
      offsetX: props.offset?.[0],
      offsetY: props.offset?.[1],
      zIndex: props.zIndex,
      fontColor: props.font?.color,
      fontSize: props.font?.fontSize,
      fontWeight: props.font?.fontWeight,
      fontFamily: props.font?.fontFamily,
      fontStyle: props.font?.fontStyle,
      fontTextAlign: props.font?.textAlign,
      dark: isDark(),
    }),
    () => {
      drawWatermark();
    }
  );

  // MutationObserver anti-tamper guard: fires onRemove, remounts deleted layer & restores tampered style
  createEffect(
    () => ({ url: bgInfo().url, key: layerKey() }),
    ({ url }) => {
      if (!isBrowser || !containerRef || typeof MutationObserver === "undefined") return;
      const observer = new MutationObserver((mutations) => {
        for (const m of mutations) {
          const removedLayer = Array.from(m.removedNodes).some((n) => n === layerRef);
          const attrTampered =
            Boolean(url) &&
            m.type === "attributes" &&
            m.target === layerRef &&
            m.attributeName === "style";
          if (removedLayer) {
            props.onRemove?.();
            setLayerKey((k) => k + 1);
            drawWatermark();
            break;
          }
          if (attrTampered && layerRef) {
            const info = bgInfo();
            const expectedBg = info.url ? `url("${info.url}")` : "";
            const isClean =
              layerRef.style.display !== "none" &&
              layerRef.style.visibility !== "hidden" &&
              layerRef.style.opacity !== "0" &&
              layerRef.style.pointerEvents === "none" &&
              Boolean(layerRef.style.backgroundImage);
            if (!isClean) {
              observer.disconnect();
              const [ox, oy] = resolvedOffset();
              layerRef.style.zIndex = String(props.zIndex ?? 9);
              layerRef.style.backgroundImage = info.url ? `url(${info.url})` : expectedBg;
              layerRef.style.backgroundSize = info.width ? `${info.width}px` : "";
              layerRef.style.backgroundRepeat = "repeat";
              layerRef.style.backgroundPosition = `${ox}px ${oy}px`;
              layerRef.style.pointerEvents = "none";
              layerRef.style.display = "";
              layerRef.style.opacity = "";
              layerRef.style.visibility = "";
              observer.observe(containerRef, {
                childList: true,
                attributes: true,
                subtree: true,
                attributeFilter: ["style", "class"],
              });
            }
            break;
          }
        }
      });
      observer.observe(containerRef, {
        childList: true,
        attributes: true,
        subtree: true,
        attributeFilter: ["style", "class"],
      });
      return () => observer.disconnect();
    }
  );

  const layerStyle = (): JSX.CSSProperties => {
    const info = bgInfo();
    const [ox, oy] = resolvedOffset();
    return {
      "z-index": props.zIndex ?? 9,
      "background-image": info.url ? `url(${info.url})` : undefined,
      "background-size": info.width ? `${info.width}px` : undefined,
      "background-repeat": "repeat",
      "background-position": `${ox}px ${oy}px`,
    };
  };

  return (
    <div ref={containerRef} class={semantic.cls("root", prefix())} style={semantic.sty("root")}>
      {props.children}
      <For each={[layerKey()]}>
        {() => (
          <div
            ref={(el) => {
              layerRef = el;
            }}
            class={semantic.cls("layer", `${prefix()}-layer`)}
            style={semantic.sty("layer", layerStyle())}
            aria-hidden="true"
          />
        )}
      </For>
    </div>
  );
}

export default Watermark;
