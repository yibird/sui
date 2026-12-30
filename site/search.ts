import MiniSearch from "minisearch";
import { CATEGORY_LABELS, DOC_SECTIONS } from "./components/SiteSidebar";
import type { ComponentDoc } from "./demos/types";
import type { SiteLang, SiteRoute } from "./state";

export type SearchRecordKind =
  | "doc"
  | "theme"
  | "component"
  | "demo"
  | "api"
  | "semantic"
  | "token"
  | "faq";

export interface SearchDocument {
  id: string;
  kind: SearchRecordKind;
  route: SiteRoute;
  anchorId?: string;
  titleZh: string;
  titleEn: string;
  parentZh?: string;
  parentEn?: string;
  sectionZh?: string;
  sectionEn?: string;
  contentZh: string;
  contentEn: string;
  keywords: string;
}

export interface HighlightPart {
  text: string;
  hit: boolean;
}

export interface SearchHit {
  doc: SearchDocument;
  score: number;
  terms: string[];
}

interface GuideDocSeed {
  section: string;
  anchorId?: string;
  titleZh: string;
  titleEn: string;
  parentZh?: string;
  parentEn?: string;
  contentZh: string;
  contentEn: string;
  keywords?: string;
}

const GUIDE_SEEDS: GuideDocSeed[] = [
  {
    section: "installation",
    anchorId: "install-deps",
    parentZh: "安装与按需加载",
    parentEn: "Installation & Tree-Shaking",
    titleZh: "安装依赖",
    titleEn: "Install",
    contentZh: "使用 pnpm 安装 sui 组件库与 SolidJS 2.x 依赖：pnpm add @s-design/sui solid-js @solidjs/web",
    contentEn: "Install sui and SolidJS 2.x dependencies: pnpm add @s-design/sui solid-js @solidjs/web",
    keywords: "pnpm add npm install solid-js @solidjs/web",
  },
  {
    section: "installation",
    anchorId: "standard-import",
    parentZh: "安装与按需加载",
    parentEn: "Installation & Tree-Shaking",
    titleZh: "全量引入",
    titleEn: "Standard Import",
    contentZh:
      '全量引入组件与样式：import { Button, Card, ConfigProvider, zhCN } from "@s-design/sui"; import "@s-design/sui/style.css";',
    contentEn:
      'Import components and combined stylesheet: import { Button, Card, ConfigProvider, zhCN } from "@s-design/sui"; import "@s-design/sui/style.css";',
    keywords: "@s-design/sui/style.css standard import bundle",
  },
  {
    section: "installation",
    anchorId: "on-demand",
    parentZh: "安装与按需加载",
    parentEn: "Installation & Tree-Shaking",
    titleZh: "按需加载",
    titleEn: "On-Demand Import",
    contentZh:
      '每个组件入口会自动引入对应拆分后的 CSS 文件，实现开箱即用按需加载。import Button from "@s-design/sui/button"; import Card from "@s-design/sui/card"; import zhCN from "@s-design/sui/locale/zh_CN";',
    contentEn:
      'Every component entry auto-imports its own split stylesheet for zero-config tree-shaking. import Button from "@s-design/sui/button"; import Card from "@s-design/sui/card"; import zhCN from "@s-design/sui/locale/zh_CN";',
    keywords: "tree-shaking on-demand @s-design/sui/button @s-design/sui/locale/zh_CN",
  },
  {
    section: "config-provider",
    titleZh: "ConfigProvider 全局配置与主题",
    titleEn: "ConfigProvider & Theming",
    contentZh:
      "支持 Antd 6 同款 algorithm（default / dark / compact）、HSV token、--s-* CSS 变量、动态 prefixCls（默认 s-，运行时自动同步样式规则）、wave 开关及组件级 autoInsertSpace / classes / styles。可配置 colorPrimary、borderRadius、locale、theme。",
    contentEn:
      "Supports Antd 6 algorithms (default / dark / compact), HSV tokens, --s-* CSS variables, dynamic prefixCls (default s-, auto-rewriting stylesheet rules at runtime), wave config, and per-component autoInsertSpace / classes / styles defaults. Configure colorPrimary, borderRadius, locale, theme.",
    keywords:
      "ConfigProvider algorithm default dark compact prefixCls colorPrimary borderRadius wave autoInsertSpace --s-",
  },
  {
    section: "semantic",
    titleZh: "语义化 classes / styles",
    titleEn: "Semantic Classes & Styles",
    contentZh:
      "每个组件均通过 resolveSemantic() 合并 ConfigProvider 全局默认样式与组件局部 class / style / classes / styles。合并优先级：ConfigProvider class/style → ConfigProvider classes/styles → props.class/style → props.classes/styles。",
    contentEn:
      "Every component merges global ConfigProvider defaults with local class, style, classes, and styles via resolveSemantic(). Merge precedence: ConfigProvider class/style -> ConfigProvider classes/styles -> props.class/style -> props.classes/styles.",
    keywords: "resolveSemantic semantic classes styles precedence override",
  },
  {
    section: "i18n",
    titleZh: "国际化 (zh_CN / en_US)",
    titleEn: "Internationalization",
    contentZh:
      "内置简体中文（zhCN）与英文（enUS）语言包，通过 ConfigProvider locale 实时切换所有内置文案与无障碍标签。",
    contentEn:
      "Built-in Simplified Chinese (zhCN) and English (enUS) locale packs covering visible text and ARIA labels via ConfigProvider locale.",
    keywords: "i18n locale zhCN enUS zh_CN en_US aria",
  },
];

const CJK_CHAR_RE = /[\u4e00-\u9fff\u3400-\u4dbf]/;
const TOKEN_CHUNK_RE = /[\u4e00-\u9fff\u3400-\u4dbf]+|[a-zA-Z0-9][a-zA-Z0-9._/-]*/g;
const ASCII_TERM_RE = /^[a-z0-9-]+$/i;

const zhSegmenter =
  typeof Intl !== "undefined" && typeof Intl.Segmenter === "function"
    ? new Intl.Segmenter("zh", { granularity: "word" })
    : undefined;

function segmentCjkRun(run: string): string[] {
  if (!zhSegmenter) return [];
  const words: string[] = [];
  for (const seg of zhSegmenter.segment(run)) {
    if (seg.isWordLike && seg.segment.length > 0) {
      words.push(seg.segment);
    }
  }
  return words;
}

function splitCamelAndSeparators(raw: string): string[] {
  const normalized = raw.replace(/^-+/, "");
  if (!normalized) return [];
  const parts: string[] = [];
  const fullLower = normalized.toLowerCase();
  parts.push(fullLower);

  const camelExpanded = normalized.replace(/([a-z0-9])([A-Z])/g, "$1 $2");
  for (const piece of camelExpanded.split(/[.\s_/-]+/)) {
    const low = piece.toLowerCase();
    if (low && low !== fullLower) {
      parts.push(low);
    }
  }
  return parts;
}

export function tokenizeIndex(text: string): string[] {
  const tokens: string[] = [];
  const matches = text.match(TOKEN_CHUNK_RE);
  if (!matches) return tokens;

  for (const chunk of matches) {
    if (CJK_CHAR_RE.test(chunk)) {
      const seen = new Set<string>();
      for (const word of segmentCjkRun(chunk)) {
        if (!seen.has(word)) {
          seen.add(word);
          tokens.push(word);
        }
      }
      for (let i = 0; i < chunk.length; i++) {
        const ch = chunk[i];
        if (!seen.has(ch)) {
          seen.add(ch);
          tokens.push(ch);
        }
        if (i + 1 < chunk.length) {
          const bi = chunk.slice(i, i + 2);
          if (!seen.has(bi)) {
            seen.add(bi);
            tokens.push(bi);
          }
        }
      }
    } else {
      for (const part of splitCamelAndSeparators(chunk)) {
        tokens.push(part);
      }
    }
  }
  return tokens;
}

export function tokenizeQuery(text: string): string[] {
  const tokens: string[] = [];
  const matches = text.match(TOKEN_CHUNK_RE);
  if (!matches) return tokens;

  for (const chunk of matches) {
    if (CJK_CHAR_RE.test(chunk)) {
      if (chunk.length === 1) {
        tokens.push(chunk);
        continue;
      }
      const seen = new Set<string>();
      for (const word of segmentCjkRun(chunk)) {
        if (word.length >= 2 && !seen.has(word)) {
          seen.add(word);
          tokens.push(word);
        }
      }
      for (let i = 0; i < chunk.length - 1; i++) {
        const bi = chunk.slice(i, i + 2);
        if (!seen.has(bi)) {
          seen.add(bi);
          tokens.push(bi);
        }
      }
    } else {
      const normalized = chunk.replace(/^-+/, "").toLowerCase();
      if (!normalized) continue;
      if (/[./_-]/.test(normalized)) {
        for (const piece of normalized.split(/[./_-]+/)) {
          if (piece) tokens.push(piece);
        }
      } else {
        tokens.push(normalized);
      }
    }
  }
  return tokens;
}

function compactCode(code: string, maxLen = 600): string {
  const clean = code.replace(/\s+/g, " ").trim();
  return clean.length > maxLen ? clean.slice(0, maxLen) : clean;
}

export function buildSearchDocuments(docs: ComponentDoc[]): SearchDocument[] {
  const records: SearchDocument[] = [];

  for (const guide of GUIDE_SEEDS) {
    records.push({
      id: `doc:${guide.section}:${guide.anchorId ?? "root"}`,
      kind: "doc",
      route: { kind: "docs", section: guide.section },
      anchorId: guide.anchorId,
      titleZh: guide.titleZh,
      titleEn: guide.titleEn,
      parentZh: guide.parentZh,
      parentEn: guide.parentEn,
      sectionZh: "文档",
      sectionEn: "Docs",
      contentZh: guide.contentZh,
      contentEn: guide.contentEn,
      keywords: guide.keywords ?? "",
    });
  }

  records.push({
    id: "theme:customizer",
    kind: "theme",
    route: { kind: "themes" },
    titleZh: "Antd 6 主题定制器",
    titleEn: "Antd 6 Theme Customizer",
    sectionZh: "主题",
    sectionEn: "Themes",
    contentZh:
      "实时调整主色（HSV 10 阶色板）、明暗与紧凑算法（default / dark / compact）、圆角半径（borderRadius）、全局动效开关（motion）、毛玻璃遮罩模糊半径（maskBlur）、全局尺寸（componentSize）与语言，并导出 ConfigProvider 配置代码。",
    contentEn:
      "Tune primary color (HSV 10-step palette), dark and compact algorithms (default / dark / compact), borderRadius, global motion toggle, frosted-glass maskBlur radius, componentSize, and locale, then copy ConfigProvider config.",
    keywords:
      "theme customizer colorPrimary borderRadius motion maskBlur compact dark hsv preset hex",
  });

  for (const comp of docs) {
    const cat = CATEGORY_LABELS[comp.category];
    const compTitleZh = `${comp.name} ${comp.title.zh}`.trim();
    const compTitleEn = comp.name;
    const baseKeywords = [
      comp.name,
      comp.slug,
      comp.importName ?? "",
      ...(comp.subComponents ?? []),
    ]
      .filter(Boolean)
      .join(" ");

    const overviewZh = [
      comp.description.zh,
      ...(comp.whenToUse?.zh ?? []),
      comp.howToUse?.description.zh ?? "",
    ]
      .filter(Boolean)
      .join(" ");
    const overviewEn = [
      comp.description.en,
      ...(comp.whenToUse?.en ?? []),
      comp.howToUse?.description.en ?? "",
    ]
      .filter(Boolean)
      .join(" ");

    records.push({
      id: `comp:${comp.slug}`,
      kind: "component",
      route: { kind: "component", name: comp.slug },
      titleZh: compTitleZh,
      titleEn: compTitleEn,
      sectionZh: cat.zh,
      sectionEn: cat.en,
      contentZh: overviewZh,
      contentEn: overviewEn,
      keywords: `${baseKeywords} ${comp.howToUse ? compactCode(comp.howToUse.code, 300) : ""}`,
    });

    for (const demo of comp.demos) {
      records.push({
        id: `demo:${comp.slug}:${demo.id}`,
        kind: "demo",
        route: { kind: "component", name: comp.slug },
        anchorId: demo.id,
        titleZh: demo.title.zh,
        titleEn: demo.title.en,
        parentZh: compTitleZh,
        parentEn: compTitleEn,
        sectionZh: "示例",
        sectionEn: "Demo",
        contentZh: demo.description.zh,
        contentEn: demo.description.en,
        keywords: `${comp.name} ${demo.id} ${compactCode(demo.code, 400)}`,
      });
    }

    if (comp.props.length > 0) {
      records.push({
        id: `api:${comp.slug}:main`,
        kind: "api",
        route: { kind: "component", name: comp.slug },
        anchorId: "api",
        titleZh: `${comp.name} API 属性`,
        titleEn: `${comp.name} API Props`,
        parentZh: compTitleZh,
        parentEn: compTitleEn,
        sectionZh: "API",
        sectionEn: "API",
        contentZh: comp.props.map((p) => `${p.name}: ${p.description.zh}`).join(" · "),
        contentEn: comp.props.map((p) => `${p.name}: ${p.description.en}`).join(" · "),
        keywords: comp.props.map((p) => `${p.name} ${p.type}`).join(" "),
      });
    }

    for (let i = 0; i < (comp.extraTables?.length ?? 0); i++) {
      const tbl = comp.extraTables![i];
      const anchorId = tbl.id ?? `api-sub-${i}`;
      records.push({
        id: `api:${comp.slug}:${anchorId}`,
        kind: "api",
        route: { kind: "component", name: comp.slug },
        anchorId,
        titleZh: tbl.title.zh,
        titleEn: tbl.title.en,
        parentZh: compTitleZh,
        parentEn: compTitleEn,
        sectionZh: "API",
        sectionEn: "API",
        contentZh: [
          tbl.description?.zh ?? "",
          ...tbl.props.map((p) => `${p.name}: ${p.description.zh}`),
        ]
          .filter(Boolean)
          .join(" · "),
        contentEn: [
          tbl.description?.en ?? "",
          ...tbl.props.map((p) => `${p.name}: ${p.description.en}`),
        ]
          .filter(Boolean)
          .join(" · "),
        keywords: `${comp.name} ${tbl.props.map((p) => `${p.name} ${p.type}`).join(" ")}`,
      });
    }

    if (comp.semanticSlots.length > 0) {
      records.push({
        id: `semantic:${comp.slug}`,
        kind: "semantic",
        route: { kind: "component", name: comp.slug },
        anchorId: "semantic-dom",
        titleZh: `${comp.name} 语义化 DOM`,
        titleEn: `${comp.name} Semantic DOM`,
        parentZh: compTitleZh,
        parentEn: compTitleEn,
        sectionZh: "插槽",
        sectionEn: "Slots",
        contentZh: comp.semanticSlots.map((s) => `${s.slot}: ${s.description.zh}`).join(" · "),
        contentEn: comp.semanticSlots.map((s) => `${s.slot}: ${s.description.en}`).join(" · "),
        keywords: `${comp.name} classes styles ${comp.semanticSlots.map((s) => s.slot).join(" ")}`,
      });
    }

    if (comp.designTokens && comp.designTokens.length > 0) {
      records.push({
        id: `token:${comp.slug}`,
        kind: "token",
        route: { kind: "component", name: comp.slug },
        anchorId: "design-token",
        titleZh: `${comp.name} 主题变量`,
        titleEn: `${comp.name} Design Tokens`,
        parentZh: compTitleZh,
        parentEn: compTitleEn,
        sectionZh: "Token",
        sectionEn: "Token",
        contentZh: comp.designTokens
          .map((tok) => `${tok.name}: ${tok.description.zh} (${tok.default})`)
          .join(" · "),
        contentEn: comp.designTokens
          .map((tok) => `${tok.name}: ${tok.description.en} (${tok.default})`)
          .join(" · "),
        keywords: `${comp.name} token css ${comp.designTokens.map((tok) => tok.name).join(" ")}`,
      });
    }

    if (comp.faq && comp.faq.length > 0) {
      for (let i = 0; i < comp.faq.length; i++) {
        const item = comp.faq[i];
        records.push({
          id: `faq:${comp.slug}:${i}`,
          kind: "faq",
          route: { kind: "component", name: comp.slug },
          anchorId: "faq",
          titleZh: item.question.zh,
          titleEn: item.question.en,
          parentZh: compTitleZh,
          parentEn: compTitleEn,
          sectionZh: "FAQ",
          sectionEn: "FAQ",
          contentZh: item.answer.zh,
          contentEn: item.answer.en,
          keywords: `${comp.name} faq`,
        });
      }
    }
  }

  return records;
}

const KIND_BOOST: Record<SearchRecordKind, number> = {
  component: 1.5,
  doc: 1.35,
  theme: 1.3,
  demo: 1.05,
  api: 1.0,
  token: 1.0,
  faq: 0.95,
  semantic: 0.9,
};

export interface DocsSearchEngine {
  search: (query: string, limit?: number) => SearchHit[];
}

export function createDocsSearchEngine(docs: ComponentDoc[]): DocsSearchEngine {
  const records = buildSearchDocuments(docs);
  const byId = new Map<string, SearchDocument>();
  for (const r of records) byId.set(r.id, r);

  const miniSearch = new MiniSearch<SearchDocument>({
    fields: ["titleZh", "titleEn", "sectionZh", "sectionEn", "keywords", "contentZh", "contentEn"],
    storeFields: ["id"],
    tokenize: tokenizeIndex,
    searchOptions: {
      tokenize: tokenizeQuery,
      boost: {
        titleZh: 6,
        titleEn: 6,
        keywords: 4.5,
        sectionZh: 2.5,
        sectionEn: 2.5,
        contentZh: 1.2,
        contentEn: 1.2,
      },
      boostDocument: (id) => {
        const rec = byId.get(String(id));
        return rec ? KIND_BOOST[rec.kind] : 1;
      },
      prefix: (term) => ASCII_TERM_RE.test(term),
      fuzzy: (term) => (term.length > 3 && ASCII_TERM_RE.test(term) ? 0.2 : false),
      combineWith: "AND",
    },
  });

  miniSearch.addAll(records);

  return {
    search(rawQuery: string, limit = 30): SearchHit[] {
      const q = rawQuery.trim();
      if (!q) return [];
      let rawHits = miniSearch.search(q);
      if (rawHits.length === 0 && tokenizeQuery(q).length > 1) {
        rawHits = miniSearch.search(q, { combineWith: "OR" });
      }
      const hits: SearchHit[] = [];
      for (const hit of rawHits) {
        const doc = byId.get(String(hit.id));
        if (!doc) continue;
        hits.push({
          doc,
          score: hit.score,
          terms: hit.terms,
        });
        if (hits.length >= limit) break;
      }
      return hits;
    },
  };
}

function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function collectHighlightTerms(rawQuery: string, matchedTerms: string[]): string[] {
  const rawPieces = rawQuery
    .trim()
    .split(/\s+/)
    .filter((p) => p.length > 0);
  const merged = [...rawPieces, ...matchedTerms].filter((t) => t.length > 0);
  const unique = Array.from(new Set(merged)).toSorted((a, b) => b.length - a.length);
  return unique.slice(0, 12);
}

export function highlightText(
  text: string,
  rawQuery: string,
  matchedTerms: string[]
): HighlightPart[] {
  const terms = collectHighlightTerms(rawQuery, matchedTerms);
  if (!text || terms.length === 0) return [{ text, hit: false }];

  const re = new RegExp(`(${terms.map(escapeRegExp).join("|")})`, "gi");
  const parts: HighlightPart[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  while ((match = re.exec(text)) !== null) {
    if (match[0].length === 0) {
      re.lastIndex++;
      continue;
    }
    if (match.index > lastIndex) {
      parts.push({ text: text.slice(lastIndex, match.index), hit: false });
    }
    parts.push({ text: match[0], hit: true });
    lastIndex = match.index + match[0].length;
  }
  if (lastIndex < text.length) {
    parts.push({ text: text.slice(lastIndex), hit: false });
  }
  return parts.length > 0 ? parts : [{ text, hit: false }];
}

export function buildSnippet(
  doc: SearchDocument,
  lang: SiteLang,
  rawQuery: string,
  matchedTerms: string[],
  maxLen = 110
): HighlightPart[] {
  const primary = lang === "zh" ? doc.contentZh : doc.contentEn;
  const secondary = lang === "zh" ? doc.contentEn : doc.contentZh;
  const terms = collectHighlightTerms(rawQuery, matchedTerms);

  const findFirstMatchIndex = (src: string): number => {
    const low = src.toLowerCase();
    for (const term of terms) {
      const idx = low.indexOf(term.toLowerCase());
      if (idx !== -1) return idx;
    }
    return -1;
  };

  let source = primary || secondary;
  let matchIdx = findFirstMatchIndex(source);
  if (matchIdx === -1 && secondary) {
    const altIdx = findFirstMatchIndex(secondary);
    if (altIdx !== -1) {
      source = secondary;
      matchIdx = altIdx;
    }
  }

  let excerpt = source;
  if (source.length > maxLen) {
    if (matchIdx > 28) {
      const start = Math.max(0, matchIdx - 24);
      const end = Math.min(source.length, start + maxLen);
      excerpt = `${start > 0 ? "…" : ""}${source.slice(start, end)}${end < source.length ? "…" : ""}`;
    } else {
      excerpt = `${source.slice(0, maxLen)}…`;
    }
  }

  return highlightText(excerpt, rawQuery, matchedTerms);
}

export function getDefaultBrowseDocs(docs: ComponentDoc[]): SearchDocument[] {
  const list: SearchDocument[] = [
    ...DOC_SECTIONS.map((s) => ({
      id: `browse:doc:${s.id}`,
      kind: "doc" as const,
      route: { kind: "docs" as const, section: s.id },
      titleZh: s.label.zh,
      titleEn: s.label.en,
      sectionZh: "文档",
      sectionEn: "Docs",
      contentZh: "",
      contentEn: "",
      keywords: "",
    })),
    {
      id: "browse:themes",
      kind: "theme",
      route: { kind: "themes" },
      titleZh: "主题定制器",
      titleEn: "Theme Customizer",
      sectionZh: "主题",
      sectionEn: "Themes",
      contentZh: "",
      contentEn: "",
      keywords: "",
    },
    ...docs.map((d) => ({
      id: `browse:comp:${d.slug}`,
      kind: "component" as const,
      route: { kind: "component" as const, name: d.slug },
      titleZh: `${d.name} ${d.title.zh}`.trim(),
      titleEn: d.name,
      sectionZh: CATEGORY_LABELS[d.category].zh,
      sectionEn: CATEGORY_LABELS[d.category].en,
      contentZh: d.description.zh,
      contentEn: d.description.en,
      keywords: "",
    })),
  ];
  return list;
}
