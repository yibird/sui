import { describe, expect, it } from "vitest";
import { render } from "@solidjs/web";
import { flush } from "solid-js";
import { ConfigProvider } from "@sui";
import { App } from "../site/App";
import { HighlightedCode } from "../site/components/CodeBlock";
import { ALL_COMPONENT_DOCS } from "../site/demos";
import { DOC_SECTIONS } from "../site/components/SiteSidebar";
import { buildSnippet, createDocsSearchEngine } from "../site/search";
import { ComponentPage } from "../site/pages/ComponentPage";
import {
  lang,
  navigate,
  parseHash,
  route,
  searchOpen,
  setLang,
  setSearchOpen,
  themeMode,
  themePreset,
} from "../site/state";

describe("SiteHeader controls", () => {
  it("toggles lang, themePreset, and themeMode via header buttons", () => {
    const container = document.createElement("div");
    document.body.appendChild(container);
    const dispose = render(() => <App />, container);
    flush();

    expect(lang()).toBe("zh");
    const langBtn = container.querySelector('button[title="切换语言"]') as HTMLButtonElement;
    expect(langBtn).toBeTruthy();
    langBtn.click();
    flush();
    expect(lang()).toBe("en");
    expect(langBtn.textContent).toBe("中");

    const greenDot = container.querySelector(
      'button.site-color-dot[title="Polar Green"]'
    ) as HTMLButtonElement;
    expect(greenDot).toBeTruthy();
    greenDot.click();
    flush();
    expect(themePreset()).toBe("green");
    expect(greenDot.classList.contains("active")).toBe(true);

    const modeBtn = container.querySelector('button[title="Light mode"]') as HTMLButtonElement;
    expect(modeBtn).toBeTruthy();
    modeBtn.click();
    flush();
    expect(themeMode()).toBe("dark");

    dispose();
    container.remove();
  });

  it("navigates to matched component when pressing Enter in CommandSearch", () => {
    const container = document.createElement("div");
    document.body.appendChild(container);
    const dispose = render(() => <App />, container);
    flush();

    setSearchOpen(true);
    flush();
    const dialog = container.querySelector(
      "dialog.site-search-dialog.s-modal-dialog"
    ) as HTMLDialogElement;
    expect(dialog).toBeTruthy();
    expect(dialog.getAttribute("aria-label")).toBeTruthy();
    const mask = dialog.querySelector(".s-modal-mask.s-modal-mask-blur") as HTMLElement;
    expect(mask).toBeTruthy();

    mask.dispatchEvent(new MouseEvent("mousedown", { bubbles: true }));
    mask.click();
    flush();
    expect(searchOpen()).toBe(false);

    setSearchOpen(true);
    flush();
    const input = container.querySelector(".site-search-dialog input") as HTMLInputElement;
    expect(input).toBeTruthy();
    input.value = "Splitter";
    input.dispatchEvent(new Event("input", { bubbles: true }));
    flush();
    input.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
    flush();
    expect(route()).toEqual({ kind: "component", name: "splitter" });

    // IME composition Enter must not prematurely navigate or close search
    setSearchOpen(true);
    flush();
    const input2 = container.querySelector(".site-search-dialog input") as HTMLInputElement;
    input2.value = "毛玻璃";
    input2.dispatchEvent(new Event("input", { bubbles: true }));
    flush();
    expect(
      container.querySelectorAll(".site-search-dialog .site-search-mark").length
    ).toBeGreaterThan(0);
    const composingEnter = new KeyboardEvent("keydown", {
      key: "Enter",
      bubbles: true,
      isComposing: true,
    });
    input2.dispatchEvent(composingEnter);
    flush();
    expect(searchOpen()).toBe(true);

    dispose();
    container.remove();
  });

  it("indexes and searches full documentation content (guides, demos, APIs, tokens, FAQ, CJK & typos)", () => {
    const engine = createDocsSearchEngine(ALL_COMPONENT_DOCS);

    // Guide prose & code content
    const semanticHits = engine.search("resolveSemantic");
    expect(semanticHits[0]?.doc.route).toEqual({ kind: "docs", section: "semantic" });

    const installHits = engine.search("pnpm add");
    expect(
      installHits.some((h) => h.doc.route.kind === "docs" && h.doc.route.section === "installation")
    ).toBe(true);

    // Chinese substring / full-text content search
    const blurHits = engine.search("毛玻璃");
    expect(blurHits.length).toBeGreaterThan(0);
    expect(
      blurHits.some((h) => h.doc.route.kind === "component" && h.doc.route.name === "modal")
    ).toBe(true);

    const partialCjkHits = engine.search("玻璃");
    expect(partialCjkHits.length).toBeGreaterThan(0);

    // API prop & CSS token search with section anchor
    const apiHits = engine.search("maskClosable");
    expect(
      apiHits.some(
        (h) =>
          h.doc.route.kind === "component" &&
          h.doc.route.name === "modal" &&
          Boolean(h.doc.anchorId)
      )
    ).toBe(true);

    const tokenHits = engine.search("mask-blur");
    expect(tokenHits.length).toBeGreaterThan(0);

    // English typo tolerance (1-edit typo with fuzzy: 0.2)
    const fuzzyHits = engine.search("modak");
    expect(
      fuzzyHits.some((h) => h.doc.route.kind === "component" && h.doc.route.name === "modal")
    ).toBe(true);

    // Snippet highlighting produces matched segments
    const snippetParts = buildSnippet(blurHits[0].doc, "zh", "毛玻璃", blurHits[0].terms);
    expect(snippetParts.some((p) => p.hit)).toBe(true);
  });

  it("highlights TSX and bash code blocks without altering text content", () => {
    const sample = `<Divider orientation="left">Left</Divider>\n<Divider orientation="right" plain>Plain Right</Divider>\n<Space split={<Divider type="vertical" />} />`;
    const container = document.createElement("div");
    const dispose = render(() => <HighlightedCode code={sample} />, container);
    flush();

    expect(container.textContent).toBe(sample);
    expect(container.querySelector(".tok-tag")?.textContent).toBe("Divider");
    const attrs = Array.from(container.querySelectorAll(".tok-attr")).map((el) => el.textContent);
    expect(attrs).toContain("orientation");
    expect(attrs).toContain("plain");
    expect(attrs).toContain("split");
    expect(attrs).toContain("type");
    const strings = Array.from(container.querySelectorAll(".tok-string")).map(
      (el) => el.textContent
    );
    expect(strings).toEqual(['"left"', '"right"', '"vertical"']);

    dispose();

    const bash = "pnpm add sui solid-js @solidjs/web";
    const bashEl = document.createElement("div");
    const disposeBash = render(() => <HighlightedCode code={bash} lang="bash" />, bashEl);
    flush();
    expect(bashEl.textContent).toBe(bash);
    expect(bashEl.querySelector(".tok-cmd")?.textContent).toBe("pnpm");
    disposeBash();
  });

  it("toggles sidebar category collapse/expand on heading click", () => {
    setLang("zh");
    navigate({ kind: "component", name: "button" });
    const container = document.createElement("div");
    document.body.appendChild(container);
    const dispose = render(() => <App />, container);
    flush();

    const generalHeading = Array.from(
      container.querySelectorAll("button.site-sidebar-heading")
    ).find((el) => el.textContent?.includes("通用")) as HTMLButtonElement;
    expect(generalHeading).toBeTruthy();
    expect(generalHeading.getAttribute("aria-expanded")).toBe("true");
    generalHeading.click();
    flush();
    expect(generalHeading.getAttribute("aria-expanded")).toBe("false");
    expect(generalHeading.parentElement?.classList.contains("collapsed")).toBe(true);
    generalHeading.click();
    flush();
    expect(generalHeading.getAttribute("aria-expanded")).toBe("true");
    expect(generalHeading.parentElement?.classList.contains("collapsed")).toBe(false);

    dispose();
    container.remove();
  });
});

describe("Component documentation integrity", () => {
  it("exposes 70 unique components across 7 categories with complete metadata and non-stub code snippets", () => {
    expect(DOC_SECTIONS.some((s) => s.id === "introduction")).toBe(false);
    expect(parseHash("#/docs")).toEqual({ kind: "docs", section: "installation" });
    expect(parseHash("#/docs/introduction")).toEqual({ kind: "docs", section: "installation" });

    expect(ALL_COMPONENT_DOCS.length).toBe(70);
    const categories = new Set(ALL_COMPONENT_DOCS.map((d) => d.category));
    expect(categories.size).toBe(7);
    const slugs = new Set<string>();
    const stubRe = /(onFinish|onChange|onClick)=\{\.\.\.\}|options=\{\[\.\.\.\]\}|>\.\.\.</;

    for (const doc of ALL_COMPONENT_DOCS) {
      expect(slugs.has(doc.slug), `duplicate slug: ${doc.slug}`).toBe(false);
      slugs.add(doc.slug);

      expect(doc.whenToUse?.zh.length ?? 0, `${doc.slug} missing whenToUse.zh`).toBeGreaterThan(0);
      expect(doc.whenToUse?.en.length ?? 0, `${doc.slug} missing whenToUse.en`).toBeGreaterThan(0);
      expect(doc.props.length, `${doc.slug} missing props`).toBeGreaterThan(0);
      expect(doc.semanticSlots.length, `${doc.slug} missing semanticSlots`).toBeGreaterThan(0);
      expect(doc.demos.length, `${doc.slug} missing demos`).toBeGreaterThan(0);

      for (const prop of doc.props) {
        expect(prop.name.includes(" / "), `${doc.slug} merged prop: ${prop.name}`).toBe(false);
        if (doc.slug !== "config-provider") {
          expect(prop.name, `${doc.slug} should not document component-level prefixCls`).not.toBe(
            "prefixCls"
          );
        }
      }
      for (const tbl of doc.extraTables ?? []) {
        for (const prop of tbl.props) {
          expect(prop.name.includes(" / "), `${doc.slug} merged extra prop: ${prop.name}`).toBe(
            false
          );
        }
      }
      for (const tok of doc.designTokens ?? []) {
        expect(tok.name.includes(" / "), `${doc.slug} merged token: ${tok.name}`).toBe(false);
      }

      const demoIds = new Set<string>();
      for (const demo of doc.demos) {
        expect(demoIds.has(demo.id), `${doc.slug} duplicate demo id: ${demo.id}`).toBe(false);
        demoIds.add(demo.id);
        expect(
          demo.code.trim().split("\n").length,
          `${doc.slug}#${demo.id} code should be multi-line`
        ).toBeGreaterThan(1);
        expect(
          stubRe.test(demo.code),
          `${doc.slug}#${demo.id} code contains placeholder stub`
        ).toBe(false);
      }

      const extraIds = new Set<string>();
      for (const tbl of doc.extraTables ?? []) {
        if (tbl.id) {
          expect(extraIds.has(tbl.id), `${doc.slug} duplicate extraTable id: ${tbl.id}`).toBe(
            false
          );
          extraIds.add(tbl.id);
        }
      }
    }
  });

  it("mounts ComponentPage for all 70 components and expands code previews cleanly", () => {
    setLang("zh");
    for (const doc of ALL_COMPONENT_DOCS) {
      const container = document.createElement("div");
      document.body.appendChild(container);
      const dispose = render(
        () => (
          <ConfigProvider>
            <ComponentPage doc={doc} />
          </ConfigProvider>
        ),
        container
      );
      flush();

      const text = container.textContent ?? "";
      expect(text, `${doc.slug} missing 何时使用`).toContain("何时使用");
      expect(text, `${doc.slug} missing 代码演示`).toContain("代码演示");
      expect(text, `${doc.slug} missing API`).toContain("API");
      expect(text, `${doc.slug} missing 语义化 DOM`).toContain("语义化 DOM");

      const firstToggle = container.querySelector(
        ".site-demo-actions button[aria-expanded='false']"
      ) as HTMLButtonElement | null;
      expect(firstToggle, `${doc.slug} missing code toggle button`).toBeTruthy();
      firstToggle!.click();
      flush();
      const codeEl = container.querySelector(".site-demo-code");
      expect(codeEl?.textContent, `${doc.slug} expanded code mismatch`).toBe(doc.demos[0].code);

      dispose();
      container.remove();
    }
  }, 30000);
});
