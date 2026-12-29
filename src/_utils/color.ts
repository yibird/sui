// Pure zero-dependency color conversion and gradient utilities for sui
import { createLruCache } from "./lruCache";

export interface RGB {
  r: number;
  g: number;
  b: number;
  a: number;
}

export interface HSB {
  h: number;
  s: number;
  b: number;
  a: number;
}

export interface GradientColorStop {
  color: string;
  percent: number;
}

const clampUnit = (v: number, min: number, max: number) => Math.min(Math.max(v, min), max);

export function rgbToHexByte(n: number): string {
  return clampUnit(Math.round(n), 0, 255).toString(16).padStart(2, "0");
}

export function colorRgbToHex(r: number, g: number, b: number, a = 1): string {
  const hex = `#${rgbToHexByte(r)}${rgbToHexByte(g)}${rgbToHexByte(b)}`;
  if (a < 1) {
    return `${hex}${rgbToHexByte(a * 255)}`;
  }
  return hex;
}

export function colorRgbToHsb(r: number, g: number, b: number, a = 1): HSB {
  const rn = clampUnit(r, 0, 255) / 255;
  const gn = clampUnit(g, 0, 255) / 255;
  const bn = clampUnit(b, 0, 255) / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const d = max - min;
  let h = 0;
  const s = max === 0 ? 0 : d / max;
  const br = max;
  if (d !== 0) {
    if (max === rn) h = ((gn - bn) / d + (gn < bn ? 6 : 0)) * 60;
    else if (max === gn) h = ((bn - rn) / d + 2) * 60;
    else h = ((rn - gn) / d + 4) * 60;
  }
  return {
    h,
    s: clampUnit(s, 0, 1),
    b: clampUnit(br, 0, 1),
    a: clampUnit(a, 0, 1),
  };
}

export function colorHsbToRgb(h: number, s: number, b: number, a = 1): RGB {
  const hn = ((h % 360) + 360) % 360;
  const sn = clampUnit(s, 0, 1);
  const bn = clampUnit(b, 0, 1);
  const c = bn * sn;
  const x = c * (1 - Math.abs(((hn / 60) % 2) - 1));
  const m = bn - c;
  let r = 0;
  let g = 0;
  let bl = 0;
  if (hn < 60) [r, g, bl] = [c, x, 0];
  else if (hn < 120) [r, g, bl] = [x, c, 0];
  else if (hn < 180) [r, g, bl] = [0, c, x];
  else if (hn < 240) [r, g, bl] = [0, x, c];
  else if (hn < 300) [r, g, bl] = [x, 0, c];
  else [r, g, bl] = [c, 0, x];
  return {
    r: Math.round((r + m) * 255),
    g: Math.round((g + m) * 255),
    b: Math.round((bl + m) * 255),
    a: clampUnit(a, 0, 1),
  };
}

export function isLightColor(rgb: RGB): boolean {
  const lum = (0.299 * rgb.r + 0.587 * rgb.g + 0.114 * rgb.b) / 255;
  return lum > 0.6 || rgb.a < 0.35;
}

const rgbParseCache = createLruCache<string, Readonly<RGB>>(128);

function parseColorStringToRgb(raw: string): RGB {
  const s = raw.trim().toLowerCase();
  if (s === "transparent") return { r: 0, g: 0, b: 0, a: 0 };

  const cached = rgbParseCache.get(s);
  if (cached) return { r: cached.r, g: cached.g, b: cached.b, a: cached.a };

  let parsed: RGB | null = null;
  const hex = s.replace(/^#/, "");
  if (/^[0-9a-f]{3}$/.test(hex)) {
    parsed = {
      r: parseInt(hex[0] + hex[0], 16),
      g: parseInt(hex[1] + hex[1], 16),
      b: parseInt(hex[2] + hex[2], 16),
      a: 1,
    };
  } else if (/^[0-9a-f]{4}$/.test(hex)) {
    parsed = {
      r: parseInt(hex[0] + hex[0], 16),
      g: parseInt(hex[1] + hex[1], 16),
      b: parseInt(hex[2] + hex[2], 16),
      a: Math.round((parseInt(hex[3] + hex[3], 16) / 255) * 100) / 100,
    };
  } else if (/^[0-9a-f]{6}$/.test(hex)) {
    parsed = {
      r: parseInt(hex.slice(0, 2), 16),
      g: parseInt(hex.slice(2, 4), 16),
      b: parseInt(hex.slice(4, 6), 16),
      a: 1,
    };
  } else if (/^[0-9a-f]{8}$/.test(hex)) {
    parsed = {
      r: parseInt(hex.slice(0, 2), 16),
      g: parseInt(hex.slice(2, 4), 16),
      b: parseInt(hex.slice(4, 6), 16),
      a: Math.round((parseInt(hex.slice(6, 8), 16) / 255) * 100) / 100,
    };
  } else {
    const rgbMatch = s.match(
      /^rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)(?:\s*,\s*([\d.]+))?\s*\)$/
    );
    if (rgbMatch) {
      parsed = {
        r: clampUnit(parseFloat(rgbMatch[1]), 0, 255),
        g: clampUnit(parseFloat(rgbMatch[2]), 0, 255),
        b: clampUnit(parseFloat(rgbMatch[3]), 0, 255),
        a: rgbMatch[4] !== undefined ? clampUnit(parseFloat(rgbMatch[4]), 0, 1) : 1,
      };
    } else {
      const hsbMatch = s.match(
        /^hsba?\(\s*([\d.]+)\s*,\s*([\d.]+)%?\s*,\s*([\d.]+)%?(?:\s*,\s*([\d.]+))?\s*\)$/
      );
      if (hsbMatch) {
        const sat = parseFloat(hsbMatch[2]);
        const bri = parseFloat(hsbMatch[3]);
        parsed = colorHsbToRgb(
          parseFloat(hsbMatch[1]),
          sat > 1 ? sat / 100 : sat,
          bri > 1 ? bri / 100 : bri,
          hsbMatch[4] !== undefined ? parseFloat(hsbMatch[4]) : 1
        );
      }
    }
  }

  const result = parsed ?? { r: 22, g: 119, b: 255, a: 1 };
  rgbParseCache.set(s, result);
  return { r: result.r, g: result.g, b: result.b, a: result.a };
}

export function parseColorToRgb(input: string | RGB | HSB | null | undefined): RGB {
  if (!input) return { r: 22, g: 119, b: 255, a: 1 };
  if (typeof input === "object") {
    if ("r" in input) {
      return {
        r: clampUnit(input.r, 0, 255),
        g: clampUnit(input.g, 0, 255),
        b: clampUnit(input.b, 0, 255),
        a: clampUnit(input.a ?? 1, 0, 1),
      };
    }
    return colorHsbToRgb(input.h, input.s, input.b, input.a ?? 1);
  }
  return parseColorStringToRgb(input);
}

export class SuiColor {
  readonly hsb: HSB;
  readonly cleared: boolean;

  constructor(input: string | RGB | HSB | SuiColor | null | undefined, cleared = false) {
    if (input instanceof SuiColor) {
      this.hsb = { ...input.hsb };
      this.cleared = cleared || input.cleared;
    } else if (input === "") {
      this.hsb = { h: 215, s: 0, b: 1, a: 0 };
      this.cleared = true;
    } else if (input && typeof input === "object" && "h" in input) {
      const rawH = input.h;
      this.hsb = {
        h: rawH === 360 ? 360 : ((rawH % 360) + 360) % 360,
        s: clampUnit(input.s, 0, 1),
        b: clampUnit(input.b, 0, 1),
        a: clampUnit(input.a ?? 1, 0, 1),
      };
      this.cleared = cleared;
    } else {
      const rgb = parseColorToRgb(input);
      this.hsb = colorRgbToHsb(rgb.r, rgb.g, rgb.b, rgb.a);
      this.cleared = cleared;
    }
  }

  toRgb(): RGB {
    return colorHsbToRgb(this.hsb.h, this.hsb.s, this.hsb.b, this.hsb.a);
  }

  toHsb(): HSB {
    return { ...this.hsb };
  }

  toHex(): string {
    const rgb = this.toRgb();
    return `${rgbToHexByte(rgb.r)}${rgbToHexByte(rgb.g)}${rgbToHexByte(rgb.b)}`;
  }

  toHexString(): string {
    if (this.cleared) return "";
    const rgb = this.toRgb();
    return colorRgbToHex(rgb.r, rgb.g, rgb.b, rgb.a);
  }

  toRgbString(): string {
    if (this.cleared) return "";
    const rgb = this.toRgb();
    if (rgb.a < 1) {
      return `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${Math.round(rgb.a * 100) / 100})`;
    }
    return `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`;
  }

  toHsbString(): string {
    if (this.cleared) return "";
    const s = Math.round(this.hsb.s * 100);
    const b = Math.round(this.hsb.b * 100);
    const h = Math.round(this.hsb.h);
    if (this.hsb.a < 1) {
      return `hsba(${h}, ${s}%, ${b}%, ${Math.round(this.hsb.a * 100) / 100})`;
    }
    return `hsb(${h}, ${s}%, ${b}%)`;
  }

  toCssString(format: "hex" | "rgb" | "hsb" = "hex"): string {
    if (this.cleared) return "transparent";
    if (format === "rgb") return this.toRgbString();
    if (format === "hsb") return this.toHsbString();
    return this.toHexString();
  }

  setAlpha(alpha: number): SuiColor {
    return new SuiColor({ ...this.hsb, a: clampUnit(alpha, 0, 1) }, false);
  }

  equals(other: SuiColor): boolean {
    return (
      this.cleared === other.cleared &&
      this.hsb.h === other.hsb.h &&
      Math.abs(this.hsb.s - other.hsb.s) < 0.005 &&
      Math.abs(this.hsb.b - other.hsb.b) < 0.005 &&
      Math.abs(this.hsb.a - other.hsb.a) < 0.005
    );
  }
}

export function formatGradientCss(stops: GradientColorStop[]): string {
  const sorted = stops.toSorted((a, b) => a.percent - b.percent);
  return `linear-gradient(90deg, ${sorted.map((s) => `${s.color} ${s.percent}%`).join(", ")})`;
}
