import { createEffect, createMemo, createSignal, For, onSettled, Show } from "solid-js";
import { Modal } from "@s-design/sui";
import { CloseIcon, SearchIcon } from "@icons";
import { lang, navigate, searchOpen, setSearchOpen, t } from "../state";
import {
  buildSnippet,
  createDocsSearchEngine,
  getDefaultBrowseDocs,
  highlightText,
  type DocsSearchEngine,
  type HighlightPart,
  type SearchDocument,
} from "../search";
import type { ComponentDoc } from "../demos/types";

interface DisplayItem {
  id: string;
  doc: SearchDocument;
  terms: string[];
  isSearchResult: boolean;
}

function Highlighted(props: { parts: HighlightPart[] }) {
  return (
    <For each={props.parts}>
      {(part) => (
        <Show when={part.hit} fallback={part.text}>
          <mark class="site-search-mark">{part.text}</mark>
        </Show>
      )}
    </For>
  );
}

function handleGlobalSearchShortcut(e: KeyboardEvent) {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
    e.preventDefault();
    setSearchOpen((prev) => !prev);
  }
}

export function CommandSearch(props: { docs: ComponentDoc[] }) {
  const [query, setQuery] = createSignal("");
  const [activeIndex, setActiveIndex] = createSignal(0);
  let inputRef: HTMLInputElement | undefined;
  let resultsRef: HTMLDivElement | undefined;
  let engine: DocsSearchEngine | undefined;

  const getEngine = () => {
    if (!engine) engine = createDocsSearchEngine(props.docs);
    return engine;
  };

  const defaultBrowse = createMemo(() => getDefaultBrowseDocs(props.docs));

  onSettled(() => {
    window.addEventListener("keydown", handleGlobalSearchShortcut);
    return () => window.removeEventListener("keydown", handleGlobalSearchShortcut);
  });

  createEffect(
    () => searchOpen(),
    (open) => {
      if (!open) return;
      setQuery("");
      setActiveIndex(0);
      const frame = requestAnimationFrame(() => {
        if (searchOpen()) inputRef?.focus();
      });
      return () => cancelAnimationFrame(frame);
    }
  );

  const items = createMemo<DisplayItem[]>(() => {
    const q = query().trim();
    if (!q) {
      return defaultBrowse().map((doc) => ({
        id: doc.id,
        doc,
        terms: [],
        isSearchResult: false,
      }));
    }
    return getEngine()
      .search(q, 30)
      .map((hit) => ({
        id: hit.doc.id,
        doc: hit.doc,
        terms: hit.terms,
        isSearchResult: true,
      }));
  });

  createEffect(
    () => activeIndex(),
    () => {
      const activeEl = resultsRef?.querySelector(".site-search-item.active");
      if (activeEl && typeof activeEl.scrollIntoView === "function") {
        activeEl.scrollIntoView({ block: "nearest" });
      }
    }
  );

  const selectItem = (item: DisplayItem) => {
    navigate(item.doc.route, item.doc.anchorId);
    setSearchOpen(false);
  };

  return (
    <Modal
      open={searchOpen()}
      width="min(620px, 92vw)"
      footer={null}
      closable={false}
      mask={{ blur: true }}
      rootClass="site-search-dialog"
      styles={{ container: { padding: 0, overflow: "hidden" } }}
      aria-label={t("搜索文档和组件", "Search docs and components")}
      onCancel={() => setSearchOpen(false)}
    >
      <div class="site-search-input-row">
        <SearchIcon size={16} />
        <label class="s-sr-only" for="site-command-search-input">
          {t("搜索文档、组件、API 或主题变量", "Search docs, components, APIs, or tokens")}
        </label>
        <input
          id="site-command-search-input"
          ref={inputRef}
          type="text"
          value={query()}
          placeholder={t(
            "搜索文档内容、组件、API、Token...",
            "Search docs content, components, APIs, tokens..."
          )}
          onInput={(e) => {
            setQuery(e.currentTarget.value);
            setActiveIndex(0);
          }}
          onKeyDown={(e) => {
            const list = items();
            if (list.length === 0) return;
            if (e.key === "ArrowDown") {
              e.preventDefault();
              setActiveIndex((idx) => (idx + 1) % list.length);
            } else if (e.key === "ArrowUp") {
              e.preventDefault();
              setActiveIndex((idx) => (idx - 1 + list.length) % list.length);
            } else if (e.key === "Enter") {
              e.preventDefault();
              if (e.isComposing || e.keyCode === 229) return;
              const chosen = list[Math.min(activeIndex(), list.length - 1)];
              if (chosen) selectItem(chosen);
            }
          }}
        />
        <button
          type="button"
          class="site-icon-btn"
          aria-label={t("关闭", "Close")}
          onClick={() => setSearchOpen(false)}
        >
          <CloseIcon size={15} />
        </button>
      </div>
      <div ref={resultsRef} class="site-search-results">
        <For
          each={items()}
          fallback={
            <div class="site-search-empty">
              {t("未找到匹配文档或组件", "No matching docs or components found")}
            </div>
          }
        >
          {(item, idx) => {
            const title = () => (lang() === "zh" ? item.doc.titleZh : item.doc.titleEn);
            const parent = () => (lang() === "zh" ? item.doc.parentZh : item.doc.parentEn);
            const section = () => (lang() === "zh" ? item.doc.sectionZh : item.doc.sectionEn);
            const sub = () => (lang() === "zh" ? item.doc.contentZh : item.doc.contentEn);

            return (
              <button
                type="button"
                class={{
                  "site-search-item": true,
                  "site-search-item-rich": item.isSearchResult,
                  active: idx() === activeIndex(),
                }}
                onMouseEnter={() => setActiveIndex(idx())}
                onClick={() => selectItem(item)}
              >
                <div class="site-search-item-head">
                  <div class="site-search-item-title">
                    <Show when={parent()}>
                      <span class="site-search-parent">{parent()}</span>
                      <span class="site-search-sep" aria-hidden="true">
                        /
                      </span>
                    </Show>
                    <span class="site-search-title-text">
                      <Show when={item.isSearchResult} fallback={title()}>
                        <Highlighted parts={highlightText(title(), query(), item.terms)} />
                      </Show>
                    </span>
                  </div>
                  <Show
                    when={!item.isSearchResult && sub()}
                    fallback={<span class="site-search-badge">{section()}</span>}
                  >
                    <span class="site-search-sub-inline">{sub()}</span>
                  </Show>
                </div>
                <Show when={item.isSearchResult && (item.doc.contentZh || item.doc.contentEn)}>
                  <div class="site-search-snippet">
                    <Highlighted parts={buildSnippet(item.doc, lang(), query(), item.terms)} />
                  </div>
                </Show>
              </button>
            );
          }}
        </For>
      </div>
      <div class="site-search-footer">
        <div class="site-search-hints">
          <span>
            <kbd>↑</kbd>
            <kbd>↓</kbd> {t("切换", "Navigate")}
          </span>
          <span>
            <kbd>↵</kbd> {t("跳转", "Open")}
          </span>
          <span>
            <kbd>Esc</kbd> {t("关闭", "Close")}
          </span>
        </div>
        <Show when={query().trim().length > 0}>
          <span>{t(`共 ${items().length} 条结果`, `${items().length} results`)}</span>
        </Show>
      </div>
    </Modal>
  );
}
