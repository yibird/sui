import type { JSX } from "@solidjs/web";
import { cx, type ClassValue } from "./classNames";

export type SemanticClassNames<Slots extends string> = Partial<Record<Slots, string>>;
export type SemanticStyles<Slots extends string> = Partial<Record<Slots, JSX.CSSProperties>>;

export interface SemanticProps<Slots extends string> {
  class?: string;
  style?: JSX.CSSProperties | string;
  classes?: SemanticClassNames<Slots>;
  styles?: SemanticStyles<Slots>;
}

export interface ComponentStyleConfig<Slots extends string = string> {
  class?: string;
  style?: JSX.CSSProperties | string;
  classes?: SemanticClassNames<Slots>;
  styles?: SemanticStyles<Slots>;
}

function parseStyleString(style: string): JSX.CSSProperties {
  const result: Record<string, string> = {};
  for (const decl of style.split(";")) {
    const idx = decl.indexOf(":");
    if (idx === -1) continue;
    const key = decl.slice(0, idx).trim();
    const val = decl.slice(idx + 1).trim();
    if (key && val) {
      result[key] = val;
    }
  }
  return result as JSX.CSSProperties;
}

export function mergeStyle(
  ...styles: Array<JSX.CSSProperties | string | undefined | null | false>
): JSX.CSSProperties | undefined {
  let hasAny = false;
  const out: Record<string, string | number | undefined> = {};
  for (const s of styles) {
    if (!s) continue;
    hasAny = true;
    const obj = typeof s === "string" ? parseStyleString(s) : s;
    for (const [k, v] of Object.entries(obj)) {
      if (v !== undefined && v !== null) {
        out[k] = v as string | number;
      }
    }
  }
  return hasAny ? (out as JSX.CSSProperties) : undefined;
}

export function resolveSemantic<Slots extends string>(
  configPart: () => ComponentStyleConfig<Slots> | undefined,
  props: () => SemanticProps<Slots>
) {
  return {
    cls(slot: Slots, ...extra: ClassValue[]): string {
      const cfg = configPart();
      const p = props();
      if (slot === "root") {
        const cfgRoot = (cfg?.classes as Partial<Record<string, string>> | undefined)?.root;
        const pRoot = (p.classes as Partial<Record<string, string>> | undefined)?.root;
        return cx(...extra, cfg?.class, cfgRoot, p.class, pRoot);
      }
      return cx(...extra, cfg?.classes?.[slot], p.classes?.[slot]);
    },
    sty(
      slot: Slots,
      ...extra: Array<JSX.CSSProperties | string | undefined | null | false>
    ): JSX.CSSProperties | undefined {
      const cfg = configPart();
      const p = props();
      if (slot === "root") {
        const cfgRoot = (cfg?.styles as Partial<Record<string, JSX.CSSProperties>> | undefined)
          ?.root;
        const pRoot = (p.styles as Partial<Record<string, JSX.CSSProperties>> | undefined)?.root;
        return mergeStyle(...extra, cfg?.style, cfgRoot, p.style, pRoot);
      }
      return mergeStyle(...extra, cfg?.styles?.[slot], p.styles?.[slot]);
    },
  };
}
