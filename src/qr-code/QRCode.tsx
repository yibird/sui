import { createEffect, createMemo, Match, onSettled, Show, Switch } from "solid-js";
import { isArray, isNumber, isObject, resolveSemantic } from "_utils/index";
import { CheckCircleFilled } from "_icon";
import { useComponentConfig, useConfig } from "_hooks/useConfig";
import { useLocale } from "_hooks/useLocale";
import { useResolvedDarkFromTheme } from "_hooks/useTheme";
import { Button } from "../button";
import { Spin } from "../spin";
import { encodeQRCode } from "./encoder";
import type { QRCodeProps, QRCodeStatus } from "./types";
import "./style/index.less";

function RefreshIcon() {
  return (
    <svg
      width="1em"
      height="1em"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2"
      stroke-linecap="round"
      stroke-linejoin="round"
      aria-hidden="true"
    >
      <path d="M21 12a9 9 0 1 1-2.64-6.36L21 8" />
      <path d="M21 3v5h-5" />
    </svg>
  );
}

function resolveIconDims(iconSize: QRCodeProps["iconSize"]): { width: number; height: number } {
  if (isNumber(iconSize)) {
    return { width: iconSize, height: iconSize };
  }
  if (isObject(iconSize)) {
    return { width: iconSize.width, height: iconSize.height };
  }
  return { width: 40, height: 40 };
}

export function QRCode(props: QRCodeProps) {
  const config = useConfig();
  const cfgPart = useComponentConfig("qrcode");
  const cfgAlias = useComponentConfig("qrCode");
  const mergedCfg = () => cfgPart() ?? cfgAlias();
  const locale = useLocale("QRCode");
  const isDark = useResolvedDarkFromTheme(() => config().theme);
  const semantic = resolveSemantic(mergedCfg, () => props);
  const prefix = () => config().getPrefixCls("qrcode", props.prefixCls);

  let canvasRef: HTMLCanvasElement | undefined;

  onSettled(() => () => {
    if (canvasRef) {
      let ctx: CanvasRenderingContext2D | null = null;
      try {
        ctx = canvasRef.getContext?.("2d") ?? null;
        if (ctx) {
          ctx.clearRect(0, 0, canvasRef.width, canvasRef.height);
        }
      } finally {
        ctx = null;
      }
      canvasRef.width = 0;
      canvasRef.height = 0;
      canvasRef = undefined;
    }
  });

  const renderType = () => props.type ?? "canvas";
  const qrSize = () => props.size ?? 160;
  const isBordered = () => props.bordered !== false;
  const qrInnerSize = () => (isBordered() ? Math.max(0, qrSize() - 26) : qrSize());
  const fgColor = () => props.color ?? (isDark() ? "rgba(255, 255, 255, 0.85)" : "#000000");
  const bgColor = () => props.bgColor ?? "transparent";
  const margin = () => Math.max(0, props.marginSize ?? 0);
  const errorLevel = () => props.errorLevel ?? "M";
  const boostLevel = () => props.boostLevel !== false;
  const status = () => props.status ?? "active";
  const iconDims = createMemo(() => resolveIconDims(props.iconSize));
  const textValue = createMemo(() => (isArray(props.value) ? props.value.join("\n") : props.value));

  const matrix = createMemo<boolean[][]>(() => {
    try {
      return encodeQRCode(textValue(), errorLevel(), boostLevel());
    } catch {
      return [];
    }
  });

  const numCells = createMemo(() => {
    const m = matrix();
    return m.length > 0 ? m.length + margin() * 2 : 0;
  });

  // Compute icon excavation bounds in module coordinates
  const iconCutout = createMemo(() => {
    const total = numCells();
    if (!props.icon || total === 0) return null;
    const size = qrInnerSize();
    const { width, height } = iconDims();
    const wCells = (width / size) * total;
    const hCells = (height / size) * total;
    const x = (total - wCells) / 2;
    const y = (total - hCells) / 2;
    return { x, y, w: wCells, h: hCells };
  });

  const isInsideCutout = (row: number, col: number, m: number): boolean => {
    const cut = iconCutout();
    if (!cut) return false;
    const cx = col + m;
    const cy = row + m;
    return cx + 1 > cut.x && cx < cut.x + cut.w && cy + 1 > cut.y && cy < cut.y + cut.h;
  };

  // Single SVG <path> string for all dark modules
  const svgPath = createMemo(() => {
    const mod = matrix();
    const m = margin();
    if (mod.length === 0) return "";
    const parts: string[] = [];
    for (let r = 0; r < mod.length; r++) {
      const row = mod[r];
      for (let c = 0; c < row.length; c++) {
        if (row[c] && !isInsideCutout(r, c, m)) {
          parts.push(`M${c + m},${r + m}h1v1h-1z`);
        }
      }
    }
    return parts.join("");
  });

  // Draw crisp HiDPI canvas when in canvas mode (guarded safely for happy-dom)
  createEffect(
    () => ({
      type: renderType(),
      mod: matrix(),
      size: qrInnerSize(),
      fg: fgColor(),
      bg: bgColor(),
      m: margin(),
      cut: iconCutout(),
    }),
    ({ type, mod, size, fg, bg, m, cut }) => {
      if (type !== "canvas" || !canvasRef) return;
      const ctx = canvasRef.getContext?.("2d");
      if (!ctx) return;

      const dpr = typeof window !== "undefined" ? window.devicePixelRatio || 1 : 1;
      const pixelSize = Math.round(size * dpr);
      canvasRef.width = pixelSize;
      canvasRef.height = pixelSize;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, size, size);

      if (bg && bg !== "transparent") {
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, size, size);
      }

      if (mod.length === 0) return;

      const total = mod.length + m * 2;
      const cellSize = size / total;
      ctx.fillStyle = fg;

      for (let r = 0; r < mod.length; r++) {
        const row = mod[r];
        for (let c = 0; c < row.length; c++) {
          if (!row[c]) continue;
          if (cut) {
            const cx = c + m;
            const cy = r + m;
            if (cx + 1 > cut.x && cx < cut.x + cut.w && cy + 1 > cut.y && cy < cut.y + cut.h) {
              continue;
            }
          }
          const x = (c + m) * cellSize;
          const y = (r + m) * cellSize;
          const x0 = Math.floor(x * dpr) / dpr;
          const y0 = Math.floor(y * dpr) / dpr;
          const x1 = Math.ceil((x + cellSize) * dpr) / dpr;
          const y1 = Math.ceil((y + cellSize) * dpr) / dpr;
          ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
        }
      }
    }
  );

  const renderDefaultCover = (cur: Exclude<QRCodeStatus, "active">) => (
    <Switch>
      <Match when={cur === "loading"}>
        <Spin />
      </Match>
      <Match when={cur === "expired"}>
        <>
          <p class={`${prefix()}-expired`}>{locale().expired}</p>
          <Button type="link" icon={<RefreshIcon />} onClick={() => props.onRefresh?.()}>
            {locale().refresh}
          </Button>
        </>
      </Match>
      <Match when={cur === "scanned"}>
        <p class={`${prefix()}-scanned`}>
          <CheckCircleFilled style={{ color: "var(--s-success)" }} />
          <span>{locale().scanned}</span>
        </p>
      </Match>
    </Switch>
  );

  const iconBg = () =>
    bgColor() && bgColor() !== "transparent" ? bgColor() : "var(--s-color-bg-container)";

  return (
    <div
      class={semantic.cls(
        "root",
        prefix(),
        props.bordered !== false && `${prefix()}-border`,
        props.bordered === false && `${prefix()}-borderless`,
        config().direction === "rtl" && `${prefix()}-rtl`
      )}
      style={semantic.sty("root", {
        width: `${qrSize()}px`,
        height: `${qrSize()}px`,
        "background-color": bgColor() !== "transparent" ? bgColor() : undefined,
      })}
    >
      <Show when={status() !== "active"}>
        <div
          class={semantic.cls("cover", `${prefix()}-mask`, `${prefix()}-cover`)}
          style={semantic.sty("cover")}
        >
          {props.statusRender
            ? props.statusRender({
                status: status() as Exclude<QRCodeStatus, "active">,
                locale: locale(),
                onRefresh: props.onRefresh,
              })
            : renderDefaultCover(status() as Exclude<QRCodeStatus, "active">)}
        </div>
      </Show>

      <Show
        when={renderType() === "svg"}
        fallback={
          <>
            <canvas
              ref={(el) => {
                canvasRef = el;
              }}
              class={`${prefix()}-canvas`}
              style={{ width: `${qrInnerSize()}px`, height: `${qrInnerSize()}px` }}
              role="img"
              aria-label={textValue()}
            />
            <Show when={props.icon}>
              <img
                src={props.icon}
                alt=""
                crossorigin="anonymous"
                class={`${prefix()}-icon`}
                style={{
                  width: `${iconDims().width}px`,
                  height: `${iconDims().height}px`,
                  "background-color": iconBg(),
                }}
              />
            </Show>
          </>
        }
      >
        <svg
          class={`${prefix()}-svg`}
          width={qrInnerSize()}
          height={qrInnerSize()}
          viewBox={`0 0 ${numCells() || 1} ${numCells() || 1}`}
          shape-rendering="crispEdges"
          role="img"
          aria-label={textValue()}
        >
          <Show when={bgColor() && bgColor() !== "transparent" && numCells() > 0}>
            <rect width={numCells()} height={numCells()} fill={bgColor()} />
          </Show>
          <Show when={svgPath()}>
            <path d={svgPath()} fill={fgColor()} />
          </Show>
          <Show when={iconCutout()}>
            {(cut) => (
              <image
                href={props.icon}
                x={cut().x}
                y={cut().y}
                width={cut().w}
                height={cut().h}
                preserveAspectRatio="xMidYMid meet"
              />
            )}
          </Show>
        </svg>
      </Show>
    </div>
  );
}

export default QRCode;
