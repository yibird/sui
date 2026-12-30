import {
  createContext,
  createEffect,
  createSignal,
  For,
  onSettled,
  untrack,
  type Accessor,
} from "solid-js";
import type { JSX } from "@solidjs/web";
import {
  createLruCache,
  isBrowser,
  isFiniteNumber,
  isNullish,
  isNumber,
  isString,
  resolveSemantic,
} from "_utils/index";
import { useComponentConfig, useConfig } from "_hooks/useConfig";
import { useResolvedDarkFromTheme } from "_hooks/useTheme";
import type { WatermarkContent, WatermarkFont, WatermarkProps } from "./types";
import "./style/index.less";

export interface WatermarkContextValue {
  content?: WatermarkContent | WatermarkContent[];
  image?: string;
  width?: number;
  height?: number;
  rotate?: number;
  zIndex?: number;
  font?: WatermarkFont;
  gap?: [number, number];
  offset?: [number, number];
}

export const WatermarkContext = createContext<Accessor<WatermarkContextValue | null>>(() => null);

const watermarkTileCache = createLruCache<string, { url: string; width: number }>(32);
let cachedToDataUrlFn: unknown = null;

function parseFontSizePx(val: number | string | undefined): number {
  if (isNumber(val)) return val;
  if (isString(val)) {
    const trimmed = val.trim();
    const n = Number.parseFloat(trimmed);
    if (isFiniteNumber(n)) {
      if (trimmed.endsWith("rem") || trimmed.endsWith("em")) return n * 16;
      return n;
    }
  }
  return 16;
}

function toFontSizeCss(val: number | string | undefined): string {
  if (val === undefined) return "16px";
  if (isNumber(val)) return `${val}px`;
  const trimmed = val.trim();
  return /^\d+(\.\d+)?$/.test(trimmed) ? `${trimmed}px` : trimmed;
}

interface ResolvedLine {
  text: string;
  font?: WatermarkFont;
}

function normalizeLines(
  content: WatermarkContent | WatermarkContent[] | undefined
): ResolvedLine[] {
  if (isNullish(content)) return [];
  const arr = Array.isArray(content) ? content : [content];
  return arr
    .filter((item): item is WatermarkContent => !isNullish(item) && item !== "")
    .map((item) => (isString(item) ? { text: item } : item));
}

function normalizeFontStyle(style: WatermarkFont["fontStyle"]): string {
  if (!style || style === "none") return "normal";
  return style;
}

function buildLinesSignature(lines: ResolvedLine[]): string {
  let lineSig = "";
  for (let i = 0; i < lines.length; i++) {
    const l = lines[i];
    const f = l.font;
    const part = `${l.text}|${f?.fontSize ?? ""}|${f?.fontFamily ?? ""}|${f?.fontWeight ?? ""}|${f?.fontStyle ?? ""}|${f?.textAlign ?? ""}|${f?.color ?? ""}`;
    lineSig = i === 0 ? part : `${lineSig}\n${part}`;
  }
  return lineSig;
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
  const [layerEl, setLayerEl] = createSignal<HTMLDivElement | undefined>();

  let containerRef: HTMLDivElement | undefined;
  let drawGen = 0;
  let disposed = false;

  onSettled(() => () => {
    disposed = true;
    drawGen++;
    containerRef = undefined;
  });

  const setContainerRef = (el: HTMLDivElement | undefined) => {
    containerRef = el;
    props.ref?.({ nativeElement: el });
  };

  const resolvedGap = (): [number, number] => [props.gap?.[0] ?? 100, props.gap?.[1] ?? 100];
  const resolvedBgPosition = (): [number, number] => {
    const [gx, gy] = resolvedGap();
    const ox = props.offset?.[0] ?? gx / 2;
    const oy = props.offset?.[1] ?? gy / 2;
    return [ox - gx / 2, oy - gy / 2];
  };

  const drawWatermark = () => {
    if (!isBrowser || typeof document === "undefined" || disposed) return;
    const gen = ++drawGen;
    const currentToDataUrl = HTMLCanvasElement.prototype.toDataURL;
    if (currentToDataUrl !== cachedToDataUrlFn) {
      watermarkTileCache.clear();
      cachedToDataUrlFn = currentToDataUrl;
    }

    const ratio = window.devicePixelRatio || 1;
    const [gapX, gapY] = resolvedGap();
    const rotate = props.rotate ?? -22;
    const baseFontSizeNum = parseFontSizePx(props.font?.fontSize);
    const baseFontSizeCss = toFontSizeCss(props.font?.fontSize);
    const baseFontFamily = props.font?.fontFamily ?? "sans-serif";
    const baseFontWeight = props.font?.fontWeight ?? "normal";
    const baseFontStyle = normalizeFontStyle(props.font?.fontStyle);
    const baseTextAlign = props.font?.textAlign ?? "center";
    const dark = isDark();
    const baseColor =
      props.font?.color ?? (dark ? "rgba(255, 255, 255, 0.15)" : "rgba(0, 0, 0, 0.15)");

    const lines = normalizeLines(props.content);
    let textCacheKey: string | null = null;
    if (!props.image && lines.length > 0) {
      const lineSig = buildLinesSignature(lines);
      textCacheKey = `${ratio}|${props.width ?? ""}|${props.height ?? ""}|${gapX}|${gapY}|${rotate}|${baseFontSizeCss}|${baseFontFamily}|${baseFontWeight}|${baseFontStyle}|${baseTextAlign}|${baseColor}|${dark ? 1 : 0}|${lineSig}`;
      const cached = watermarkTileCache.get(textCacheKey);
      if (cached) {
        setBgInfo(cached);
        return;
      }
    }

    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const resolveLineStyle = (line: ResolvedLine) => ({
      fontSizeNum: parseFontSizePx(line.font?.fontSize ?? props.font?.fontSize),
      fontSizeCss: toFontSizeCss(line.font?.fontSize ?? props.font?.fontSize),
      fontFamily: line.font?.fontFamily ?? baseFontFamily,
      fontWeight: line.font?.fontWeight ?? baseFontWeight,
      fontStyle: normalizeFontStyle(line.font?.fontStyle ?? props.font?.fontStyle),
      textAlign: line.font?.textAlign ?? baseTextAlign,
      color: line.font?.color ?? baseColor,
    });

    ctx.font = `${baseFontStyle} ${baseFontWeight} ${baseFontSizeCss} ${baseFontFamily}`;

    let markW = props.width ?? 120;
    let markH = props.height ?? 64;

    if (!props.image && lines.length > 0 && !props.width) {
      const measured = Math.max(
        ...lines.map((l) => {
          const s = resolveLineStyle(l);
          ctx.font = `${s.fontStyle} ${s.fontWeight} ${s.fontSizeCss} ${s.fontFamily}`;
          return ctx.measureText(l.text).width;
        }),
        40
      );
      markW = Math.ceil(measured);
    }
    if (!props.image && lines.length > 0 && !props.height) {
      const totalH = lines.reduce((sum, l) => sum + resolveLineStyle(l).fontSizeNum + 6, 0);
      markH = Math.ceil(Math.max(totalH, baseFontSizeNum + 6));
    }

    const cellW = markW + gapX;
    const cellH = markH + gapY;
    const tileW = cellW * 2;
    const tileH = cellH * 2;

    canvas.width = tileW * ratio;
    canvas.height = tileH * ratio;

    // 2x2 staggered tile matching Ant Design / Antdv Next
    const centers: Array<[number, number]> = [
      [cellW / 2, cellH / 2],
      [cellW + cellW / 2, cellH + cellH / 2],
    ];

    const finalize = () => {
      if (disposed || gen !== drawGen) {
        canvas.width = 0;
        canvas.height = 0;
        return;
      }
      try {
        const url = canvas.toDataURL();
        const info = { url, width: tileW };
        if (textCacheKey && url) {
          watermarkTileCache.set(textCacheKey, info);
        }
        setBgInfo(info);
      } catch {
        setBgInfo({ url: "", width: 0 });
      } finally {
        // Release GPU/RAM canvas backing store immediately after encoding tile
        canvas.width = 0;
        canvas.height = 0;
      }
    };

    const drawTextLines = () => {
      if (disposed || gen !== drawGen) return;
      if (lines.length > 0) {
        ctx.textBaseline = "middle";
        const resolvedStyles = lines.map((l) => resolveLineStyle(l));
        const lineHeights = resolvedStyles.map((s) => s.fontSizeNum + 6);
        const totalLineH = lineHeights.reduce((sum, h) => sum + h, 0);
        for (const [cx, cy] of centers) {
          ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
          ctx.translate(cx, cy);
          ctx.rotate((Math.PI / 180) * rotate);
          let cursorY = -totalLineH / 2;
          lines.forEach((line, idx) => {
            const s = resolvedStyles[idx];
            const lh = lineHeights[idx];
            ctx.font = `${s.fontStyle} ${s.fontWeight} ${s.fontSizeCss} ${s.fontFamily}`;
            ctx.fillStyle = s.color;
            ctx.textAlign = s.textAlign;
            const textX =
              s.textAlign === "left" || s.textAlign === "start"
                ? -markW / 2
                : s.textAlign === "right" || s.textAlign === "end"
                  ? markW / 2
                  : 0;
            ctx.fillText(line.text, textX, cursorY + lh / 2);
            cursorY += lh;
          });
        }
        finalize();
      } else {
        setBgInfo({ url: "", width: 0 });
      }
    };

    if (props.image) {
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.referrerPolicy = "no-referrer";
      const onLoad = () => {
        img.removeEventListener("load", onLoad);
        img.removeEventListener("error", onError);
        if (disposed || gen !== drawGen) return;
        let drawW = markW;
        let drawH = markH;
        if (img.naturalWidth > 0 && img.naturalHeight > 0) {
          const aspect = img.naturalWidth / img.naturalHeight;
          if (props.width && !props.height) {
            drawH = Math.max(1, Math.round(drawW / aspect));
          } else if (!props.width && props.height) {
            drawW = Math.max(1, Math.round(drawH * aspect));
          } else if (!props.width && !props.height) {
            drawH = Math.max(1, Math.round(drawW / aspect));
          }
        }
        for (const [cx, cy] of centers) {
          ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
          ctx.translate(cx, cy);
          ctx.rotate((Math.PI / 180) * rotate);
          ctx.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH);
        }
        finalize();
      };
      const onError = () => {
        img.removeEventListener("load", onLoad);
        img.removeEventListener("error", onError);
        drawTextLines();
      };
      img.addEventListener("load", onLoad);
      img.addEventListener("error", onError);
      img.src = props.image;
    } else {
      drawTextLines();
    }
  };

  createEffect(
    () => ({
      content: buildLinesSignature(normalizeLines(props.content)),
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
      untrack(() => drawWatermark());
    }
  );

  // MutationObserver anti-tamper guard: fires onRemove, remounts deleted layer & restores tampered style/class
  // Observes container childList (no subtree) and layer attributes directly so child UI updates never trigger callbacks.
  createEffect(
    () => ({ url: bgInfo().url, key: layerKey(), layer: layerEl() }),
    ({ url, layer }) => {
      if (!isBrowser || !containerRef || typeof MutationObserver === "undefined") return;
      let isRestoring = false;
      const targetContainer = containerRef;
      const observeTargets = () => {
        observer.observe(targetContainer, { childList: true });
        if (layer) {
          observer.observe(layer, {
            attributes: true,
            attributeFilter: ["style", "class"],
          });
        }
      };
      const observer = new MutationObserver((mutations) => {
        if (disposed || isRestoring) return;
        let restoredStyle = false;
        let restoredClass = false;
        for (const m of mutations) {
          let removedLayer = false;
          if (m.type === "childList" && m.removedNodes.length > 0 && layer) {
            for (let i = 0; i < m.removedNodes.length; i++) {
              if (m.removedNodes[i] === layer) {
                removedLayer = true;
                break;
              }
            }
          }
          if (removedLayer) {
            observer.disconnect();
            props.onRemove?.();
            setLayerKey((k) => k + 1);
            untrack(() => drawWatermark());
            return;
          }
          const styleTampered =
            !restoredStyle &&
            Boolean(url) &&
            m.type === "attributes" &&
            m.target === layer &&
            m.attributeName === "style";
          if (styleTampered && layer) {
            restoredStyle = true;
            const info = untrack(bgInfo);
            const expectedBg = info.url ? `url("${info.url}")` : "";
            const isClean =
              layer.style.display !== "none" &&
              layer.style.visibility !== "hidden" &&
              layer.style.opacity !== "0" &&
              layer.style.pointerEvents === "none" &&
              Boolean(layer.style.backgroundImage);
            if (!isClean) {
              isRestoring = true;
              observer.disconnect();
              try {
                const [px, py] = untrack(resolvedBgPosition);
                layer.style.zIndex = String(untrack(() => props.zIndex) ?? 9);
                layer.style.backgroundImage = info.url ? `url(${info.url})` : expectedBg;
                layer.style.backgroundSize = info.width ? `${info.width}px` : "";
                layer.style.backgroundRepeat = "repeat";
                layer.style.backgroundPosition = `${px}px ${py}px`;
                layer.style.pointerEvents = "none";
                layer.style.display = "";
                layer.style.opacity = "";
                layer.style.visibility = "";
              } finally {
                if (!disposed) {
                  observeTargets();
                }
                isRestoring = false;
              }
            }
          }
          const classTampered =
            !restoredClass &&
            m.type === "attributes" &&
            m.target === layer &&
            m.attributeName === "class";
          if (classTampered && layer) {
            restoredClass = true;
            const expectedClass = untrack(() => semantic.cls("layer", `${prefix()}-layer`));
            if (layer.getAttribute("class") !== expectedClass) {
              isRestoring = true;
              observer.disconnect();
              try {
                layer.setAttribute("class", expectedClass);
              } finally {
                if (!disposed) {
                  observeTargets();
                }
                isRestoring = false;
              }
            }
          }
        }
      });
      observeTargets();
      return () => observer.disconnect();
    }
  );

  const layerStyle = (): JSX.CSSProperties => {
    const info = bgInfo();
    const [px, py] = resolvedBgPosition();
    return {
      "z-index": props.zIndex ?? 9,
      "pointer-events": "none",
      "background-image": info.url ? `url(${info.url})` : undefined,
      "background-size": info.width ? `${info.width}px` : undefined,
      "background-repeat": "repeat",
      "background-position": `${px}px ${py}px`,
    };
  };

  const contextValue = (): WatermarkContextValue | null => {
    if (props.inherit === false) return null;
    return {
      content: props.content,
      image: props.image,
      width: props.width,
      height: props.height,
      rotate: props.rotate,
      zIndex: props.zIndex,
      font: props.font,
      gap: props.gap,
      offset: props.offset,
    };
  };

  return (
    <WatermarkContext value={contextValue}>
      <div
        ref={setContainerRef}
        class={semantic.cls("root", prefix())}
        style={semantic.sty("root")}
      >
        {props.children}
        <For each={[layerKey()]}>
          {() => (
            <div
              ref={setLayerEl}
              class={semantic.cls("layer", `${prefix()}-layer`)}
              style={semantic.sty("layer", layerStyle())}
              aria-hidden="true"
            />
          )}
        </For>
      </div>
    </WatermarkContext>
  );
}

export default Watermark;
