import { isBrowser } from "./dom";

export const DEFAULT_PREFIX = "s";

const PREFIX_ATTR = "data-s-prefix";
const COMPONENT_PREFIX_ATTR = "data-s-comp-prefix";

interface PrefixStyleBucket {
  styleEl: HTMLStyleElement;
  seenSheets: WeakMap<StyleSheet, number>;
  seenRawText: WeakMap<HTMLStyleElement, number>;
  sync: () => void;
}

const runtimeBuckets = new Map<string, PrefixStyleBucket>();
const componentBuckets = new Map<string, PrefixStyleBucket>();
let headObserver: MutationObserver | null = null;

function resyncAllBuckets(): void {
  for (const bucket of runtimeBuckets.values()) bucket.sync();
  for (const bucket of componentBuckets.values()) bucket.sync();
}

function ensureHeadObserver(): void {
  if (!isBrowser || headObserver || typeof MutationObserver === "undefined" || !document.head) {
    return;
  }
  headObserver = new MutationObserver((mutations) => {
    let shouldSync = false;
    for (const mutation of mutations) {
      for (const node of mutation.addedNodes) {
        if (!(node instanceof HTMLElement)) continue;
        if (isGeneratedStyleElement(node)) continue;
        if (node.tagName === "STYLE") {
          shouldSync = true;
        } else if (
          node.tagName === "LINK" &&
          (node as HTMLLinkElement).rel.toLowerCase().includes("stylesheet")
        ) {
          shouldSync = true;
          node.addEventListener("load", () => resyncAllBuckets(), { once: true });
        }
      }
    }
    if (shouldSync) resyncAllBuckets();
  });
  headObserver.observe(document.head, { childList: true });
}

function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function getOrCreateBucket(
  map: Map<string, PrefixStyleBucket>,
  key: string,
  attrName: string,
  rewriter: (seg: string) => string,
  matchRe: RegExp
): PrefixStyleBucket {
  const existing = map.get(key);
  if (existing && existing.styleEl.isConnected) return existing;

  const styleEl = document.createElement("style");
  styleEl.setAttribute(attrName, key);
  document.head.appendChild(styleEl);

  const bucket: PrefixStyleBucket = {
    styleEl,
    seenSheets: new WeakMap(),
    seenRawText: new WeakMap(),
    sync: () => syncBucket(bucket, rewriter, matchRe),
  };
  map.set(key, bucket);
  return bucket;
}

function rewriteSelectorText(selector: string, rewriter: (seg: string) => string): string {
  // Preserve bracketed attribute selectors and rewrite only class/class-attr tokens carefully.
  let out = "";
  let i = 0;
  while (i < selector.length) {
    const ch = selector[i];
    if (ch === "[") {
      let end = i + 1;
      let quote: string | null = null;
      while (end < selector.length) {
        const c = selector[end];
        if (quote) {
          if (c === "\\") end += 1;
          else if (c === quote) quote = null;
        } else if (c === '"' || c === "'") {
          quote = c;
        } else if (c === "]") {
          break;
        }
        end += 1;
      }
      const attr = selector.slice(i, Math.min(end + 1, selector.length));
      if (/^\[\s*class\b/.test(attr)) {
        out += rewriter(attr);
      } else {
        out += attr;
      }
      i = end + 1;
    } else {
      let end = i;
      while (end < selector.length && selector[end] !== "[") end += 1;
      out += rewriter(selector.slice(i, end));
      i = end;
    }
  }
  return out;
}

function makeGlobalRewriter(fromPrefix: string, toPrefix: string) {
  const esc = escapeRegExp(fromPrefix);
  const classRe = new RegExp(`\\.${esc}-`, "g");
  const attrRe = new RegExp(`([\\s"'^|*~=])${esc}-`, "g");
  return (segment: string) => {
    if (segment.startsWith("[")) {
      return segment.replace(attrRe, `$1${toPrefix}-`);
    }
    return segment.replace(classRe, `.${toPrefix}-`);
  };
}

function makeComponentRewriter(basePrefix: string, suffixCls: string, toPrefixCls: string) {
  const escBase = escapeRegExp(`${basePrefix}-${suffixCls}`);
  const classRe = new RegExp(`\\.${escBase}(?=(?:-[a-zA-Z0-9_-]*|(?![a-zA-Z0-9_-])))`, "g");
  const attrRe = new RegExp(
    `([\\s"'^|*~=])${escBase}(?=(?:-[a-zA-Z0-9_-]*|(?![a-zA-Z0-9_-])))`,
    "g"
  );
  return (segment: string) => {
    if (segment.startsWith("[")) {
      return segment.replace(attrRe, `$1${toPrefixCls}`);
    }
    return segment.replace(classRe, `.${toPrefixCls}`);
  };
}

function rewriteRuleObject(
  rule: CSSRule,
  rewriter: (seg: string) => string,
  matchRe: RegExp
): string {
  // CSSStyleRule = 1
  if (rule.type === 1) {
    const styleRule = rule as CSSStyleRule;
    const sel = styleRule.selectorText;
    const hasMatch = matchRe.test(sel);
    matchRe.lastIndex = 0;

    let nestedCss = "";
    const maybeNested = (styleRule as CSSStyleRule & { cssRules?: CSSRuleList }).cssRules;
    if (maybeNested && maybeNested.length > 0) {
      for (let i = 0; i < maybeNested.length; i++) {
        nestedCss += rewriteRuleObject(maybeNested[i], rewriter, matchRe);
      }
    }

    if (!hasMatch && !nestedCss) return "";
    const newSel = hasMatch ? rewriteSelectorText(sel, rewriter) : sel;
    const body = styleRule.style.cssText;
    if (!body && !nestedCss) return "";
    return `${newSel}{${body}${nestedCss}}`;
  }

  // Skip @keyframes (7), @font-face (5), @property, etc.
  if (rule.type === 5 || rule.type === 7 || rule.type === 8) {
    return "";
  }

  // Grouping rules (@media = 4, @supports = 12, @layer, @container, @scope, @starting-style)
  const grouping = rule as CSSGroupingRule;
  if (grouping.cssRules && grouping.cssRules.length > 0) {
    let inner = "";
    for (let i = 0; i < grouping.cssRules.length; i++) {
      inner += rewriteRuleObject(grouping.cssRules[i], rewriter, matchRe);
    }
    if (!inner) return "";
    const text = grouping.cssText;
    const braceIdx = text.indexOf("{");
    if (braceIdx === -1) return "";
    const header = text.slice(0, braceIdx).trim();
    return `${header}{${inner}}`;
  }

  return "";
}

function rewriteRawCssText(
  css: string,
  rewriter: (seg: string) => string,
  matchRe: RegExp
): string {
  // Strip block comments first
  const clean = css.replace(/\/\*[\s\S]*?\*\//g, "");
  let out = "";
  let i = 0;
  const len = clean.length;

  while (i < len) {
    while (i < len && /\s/.test(clean[i])) i += 1;
    if (i >= len) break;

    // Find next '{' or ';' at this level
    let j = i;
    let quote: string | null = null;
    while (j < len) {
      const c = clean[j];
      if (quote) {
        if (c === "\\") j += 1;
        else if (c === quote) quote = null;
      } else if (c === '"' || c === "'") {
        quote = c;
      } else if (c === "{" || c === ";") {
        break;
      }
      j += 1;
    }
    if (j >= len) break;
    if (clean[j] === ";") {
      i = j + 1;
      continue;
    }

    const header = clean.slice(i, j).trim();
    // Match closing '}'
    let depth = 1;
    let k = j + 1;
    quote = null;
    while (k < len && depth > 0) {
      const c = clean[k];
      if (quote) {
        if (c === "\\") k += 1;
        else if (c === quote) quote = null;
      } else if (c === '"' || c === "'") {
        quote = c;
      } else if (c === "{") {
        depth += 1;
      } else if (c === "}") {
        depth -= 1;
      }
      k += 1;
    }
    const body = clean.slice(j + 1, k - 1);
    i = k;

    if (header.startsWith("@")) {
      if (/^@(?:keyframes|font-face|property|counter-style|font-palette-values)\b/i.test(header)) {
        continue;
      }
      const rewrittenInner = rewriteRawCssText(body, rewriter, matchRe);
      if (rewrittenInner) {
        out += `${header}{${rewrittenInner}}`;
      }
      continue;
    }

    const hasMatch = matchRe.test(header);
    matchRe.lastIndex = 0;
    if (hasMatch) {
      out += `${rewriteSelectorText(header, rewriter)}{${body}}`;
    }
  }

  return out;
}

function isGeneratedStyleElement(node: Element | ProcessingInstruction | null): boolean {
  if (!(node instanceof HTMLStyleElement)) return false;
  return node.hasAttribute(PREFIX_ATTR) || node.hasAttribute(COMPONENT_PREFIX_ATTR);
}

function syncBucket(
  bucket: PrefixStyleBucket,
  rewriter: (seg: string) => string,
  matchRe: RegExp
): void {
  const chunks: string[] = [];

  for (let s = 0; s < document.styleSheets.length; s++) {
    const sheet = document.styleSheets[s];
    if (isGeneratedStyleElement(sheet.ownerNode)) continue;

    let rules: CSSRuleList | null = null;
    try {
      rules = sheet.cssRules;
    } catch {
      rules = null;
    }

    if (rules && rules.length > 0) {
      const prevCount = bucket.seenSheets.get(sheet) ?? 0;
      if (rules.length === prevCount) continue;
      const start = rules.length < prevCount ? 0 : prevCount;
      for (let r = start; r < rules.length; r++) {
        const piece = rewriteRuleObject(rules[r], rewriter, matchRe);
        if (piece) chunks.push(piece);
      }
      bucket.seenSheets.set(sheet, rules.length);
      continue;
    }

    // Fallback for test environments (e.g. happy-dom) where <style> textContent isn't parsed into cssRules
    if (sheet.ownerNode instanceof HTMLStyleElement) {
      const raw = sheet.ownerNode.textContent ?? "";
      const prevLen = bucket.seenRawText.get(sheet.ownerNode) ?? 0;
      if (!raw || raw.length === prevLen) continue;
      const rewritten = rewriteRawCssText(raw, rewriter, matchRe);
      if (rewritten) chunks.push(rewritten);
      bucket.seenRawText.set(sheet.ownerNode, raw.length);
    }
  }

  if (chunks.length > 0) {
    bucket.styleEl.textContent = (bucket.styleEl.textContent ?? "") + chunks.join("\n");
  }
}

/**
 * Rewrites loaded stylesheet rules from `fromPrefix` (default `"s"`) to `toPrefix`
 * into a managed `<style data-s-prefix="...">` tag so dynamic `<ConfigProvider prefixCls="...">`
 * keeps full visual styling without touching `--s-*` variables or `@keyframes`.
 */
export function ensureRuntimePrefixStyles(
  toPrefix: string,
  fromPrefix: string = DEFAULT_PREFIX
): void {
  if (!isBrowser || !toPrefix || toPrefix === fromPrefix) return;
  const key = `${fromPrefix}->${toPrefix}`;
  const esc = escapeRegExp(fromPrefix);
  const matchRe = new RegExp(`(?:\\.|[\\s"'^|*~=])${esc}-`, "g");
  const bucket = getOrCreateBucket(
    runtimeBuckets,
    key,
    PREFIX_ATTR,
    makeGlobalRewriter(fromPrefix, toPrefix),
    matchRe
  );
  bucket.sync();
  ensureHeadObserver();
}

/**
 * Rewrites component-scoped stylesheet rules (e.g. `.s-btn*` -> `.acme-btn*`)
 * when a component receives an explicit `prefixCls` prop.
 */
export function ensureComponentPrefixStyles(
  suffixCls: string,
  customizePrefixCls: string,
  basePrefix: string = DEFAULT_PREFIX
): void {
  if (!isBrowser || !suffixCls || !customizePrefixCls) return;
  const defaultCls = `${basePrefix}-${suffixCls}`;
  if (customizePrefixCls === defaultCls) return;
  const key = `${defaultCls}->${customizePrefixCls}`;
  const escBase = escapeRegExp(defaultCls);
  const matchRe = new RegExp(
    `(?:\\.|[\\s"'^|*~=])${escBase}(?=(?:-[a-zA-Z0-9_-]*|(?![a-zA-Z0-9_-])))`,
    "g"
  );
  const bucket = getOrCreateBucket(
    componentBuckets,
    key,
    COMPONENT_PREFIX_ATTR,
    makeComponentRewriter(basePrefix, suffixCls, customizePrefixCls),
    matchRe
  );
  bucket.sync();
  ensureHeadObserver();
}

/** Removes all runtime-generated prefix stylesheets (useful for tests/cleanup). */
export function clearRuntimePrefixStyles(): void {
  if (headObserver) {
    headObserver.disconnect();
    headObserver = null;
  }
  for (const bucket of runtimeBuckets.values()) {
    bucket.styleEl.remove();
  }
  runtimeBuckets.clear();
  for (const bucket of componentBuckets.values()) {
    bucket.styleEl.remove();
  }
  componentBuckets.clear();
}
