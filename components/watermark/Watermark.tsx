import { createEffect, createSignal, type ParentProps } from "solid-js";
import type { JSX } from "@solidjs/web";
import { isBrowser, resolveSemantic, type SemanticProps } from "_utils/index";
import { useComponentConfig, useConfig } from "_hooks/useConfig";
import { useResolvedDark } from "_hooks/useTheme";
import "./style/index.less";

export type WatermarkSlots = "root" | "layer";

export interface WatermarkFont {
  color?: string;
  fontSize?: number;
  fontWeight?: "normal" | "light" | "weight" | number;
  fontFamily?: string;
  fontStyle?: "none" | "normal" | "italic" | "oblique";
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
}

export function Watermark(props: WatermarkProps) {
  const config = useConfig();
  const cfgPart = useComponentConfig("watermark");
  const semantic = resolveSemantic(cfgPart, () => props);
  const isDark = useResolvedDark(() => config().theme?.mode);
  const prefix = () => config().getPrefixCls("watermark", props.prefixCls);

  const [bgInfo, setBgInfo] = createSignal<{ url: string; width: number }>({
    url: "",
    width: 0,
  });

  let containerRef: HTMLDivElement | undefined;
  let layerRef: HTMLDivElement | undefined;

  const drawWatermark = () => {
    if (!isBrowser || typeof document === "undefined") return;
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const ratio = window.devicePixelRatio || 1;
    const gapX = props.gap?.[0] ?? 100;
    const gapY = props.gap?.[1] ?? 100;
    const rotate = props.rotate ?? -22;
    const fontSize = props.font?.fontSize ?? 16;
    const fontFamily = props.font?.fontFamily ?? "sans-serif";
    const fontWeight = props.font?.fontWeight ?? "normal";
    const fontStyle = props.font?.fontStyle ?? "normal";
    const color =
      props.font?.color ?? (isDark() ? "rgba(255, 255, 255, 0.15)" : "rgba(0, 0, 0, 0.15)");

    const lines = Array.isArray(props.content)
      ? props.content
      : props.content
        ? [props.content]
        : [];

    ctx.font = `${fontStyle} ${fontWeight} ${fontSize}px ${fontFamily}`;

    let markW = props.width ?? 120;
    let markH = props.height ?? 64;

    if (!props.image && lines.length > 0 && !props.width) {
      const measured = Math.max(...lines.map((l) => ctx.measureText(l).width), 40);
      markW = Math.ceil(measured);
    }
    if (!props.image && lines.length > 0 && !props.height) {
      markH = Math.ceil(lines.length * (fontSize + 6));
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

    if (props.image) {
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.referrerPolicy = "no-referrer";
      img.onload = () => {
        ctx.drawImage(img, -markW / 2, -markH / 2, markW, markH);
        finalize();
      };
      img.src = props.image;
    } else if (lines.length > 0) {
      ctx.font = `${fontStyle} ${fontWeight} ${fontSize}px ${fontFamily}`;
      ctx.fillStyle = color;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      const lineStep = fontSize + 6;
      const startY = -((lines.length - 1) * lineStep) / 2;
      lines.forEach((line, idx) => {
        ctx.fillText(line, 0, startY + idx * lineStep);
      });
      finalize();
    } else {
      setBgInfo({ url: "", width: 0 });
    }
  };

  createEffect(
    () => ({
      content: props.content,
      image: props.image,
      width: props.width,
      height: props.height,
      rotate: props.rotate,
      gap: props.gap,
      font: props.font,
      dark: isDark(),
    }),
    () => {
      drawWatermark();
    }
  );

  // MutationObserver anti-tamper guard
  createEffect(
    () => ({ url: bgInfo().url }),
    ({ url }) => {
      if (!isBrowser || !containerRef || !url || typeof MutationObserver === "undefined") return;
      const observer = new MutationObserver((mutations) => {
        for (const m of mutations) {
          const removedLayer = Array.from(m.removedNodes).some((n) => n === layerRef);
          const attrTampered =
            m.type === "attributes" && m.target === layerRef && m.attributeName === "style";
          if (removedLayer || attrTampered) {
            drawWatermark();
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
    const s: JSX.CSSProperties = {
      "z-index": props.zIndex ?? 9,
      "background-image": info.url ? `url(${info.url})` : undefined,
      "background-size": info.width ? `${info.width}px` : undefined,
      "background-repeat": "repeat",
    };
    if (props.offset) {
      s["background-position"] = `${props.offset[0]}px ${props.offset[1]}px`;
    }
    return s;
  };

  return (
    <div
      ref={containerRef}
      class={semantic.cls("root", prefix())}
      style={semantic.sty("root")}
    >
      {props.children}
      <div
        ref={layerRef}
        class={semantic.cls("layer", `${prefix()}-layer`)}
        style={semantic.sty("layer", layerStyle())}
        aria-hidden="true"
      />
    </div>
  );
}

export default Watermark;
