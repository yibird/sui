import { createEffect, createMemo, createSignal, For, onSettled } from "solid-js";
import { CloseIcon, SearchIcon } from "_utils/icons";
import { navigate, searchOpen, setSearchOpen, t } from "../state";
import { DOC_SECTIONS } from "./SiteSidebar";
import type { ComponentDoc } from "../demos/types";

export function CommandSearch(props: { docs: ComponentDoc[] }) {
  const [query, setQuery] = createSignal("");
  let dialogRef: HTMLDialogElement | undefined;
  let inputRef: HTMLInputElement | undefined;

  onSettled(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  createEffect(
    () => searchOpen(),
    (open) => {
      if (!dialogRef) return;
      if (open) {
        setQuery("");
        if (!dialogRef.open && typeof dialogRef.showModal === "function") {
          dialogRef.showModal();
        }
        requestAnimationFrame(() => inputRef?.focus());
      } else if (dialogRef.open && typeof dialogRef.close === "function") {
        dialogRef.close();
      }
    }
  );

  const entries = createMemo(() => {
    const q = query().trim().toLowerCase();
    const list = [
      ...DOC_SECTIONS.map((s) => ({
        key: `doc-${s.id}`,
        title: t(s.label.zh, s.label.en),
        sub: t("文档", "Docs"),
        action: () => navigate({ kind: "docs", section: s.id }),
      })),
      {
        key: "themes",
        title: t("主题定制器", "Theme Customizer"),
        sub: t("主题", "Themes"),
        action: () => navigate({ kind: "themes" }),
      },
      ...props.docs.map((d) => ({
        key: `comp-${d.slug}`,
        title: `${d.name} ${t(d.title.zh, "")}`.trim(),
        sub: t(d.description.zh, d.description.en),
        action: () => navigate({ kind: "component", name: d.slug }),
      })),
    ];
    if (!q) return list;
    return list.filter(
      (item) => item.title.toLowerCase().includes(q) || item.sub.toLowerCase().includes(q)
    );
  });

  return (
    <dialog
      ref={dialogRef}
      class="site-search-dialog"
      aria-label={t("搜索文档和组件", "Search docs and components")}
      onCancel={(e) => {
        e.preventDefault();
        setSearchOpen(false);
      }}
      onClick={(e) => {
        if (e.target === dialogRef) setSearchOpen(false);
      }}
    >
      <div class="site-search-input-row">
        <SearchIcon size={16} />
        <input
          ref={inputRef}
          type="text"
          value={query()}
          placeholder={t("输入组件名或关键词...", "Type a component or keyword...")}
          onInput={(e) => setQuery(e.currentTarget.value)}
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
      <div class="site-search-results">
        <For
          each={entries()}
          fallback={
            <div style={{ padding: "24px", "text-align": "center", color: "var(--sui-fg-muted)" }}>
              {t("未找到匹配项", "No results found")}
            </div>
          }
        >
          {(entry) => (
            <button
              type="button"
              class="site-search-item"
              onClick={() => {
                entry.action();
                setSearchOpen(false);
              }}
            >
              <span style={{ "font-weight": 500 }}>{entry.title}</span>
              <span
                style={{
                  "font-size": "12px",
                  color: "var(--sui-fg-muted)",
                  "max-width": "260px",
                  overflow: "hidden",
                  "text-overflow": "ellipsis",
                  "white-space": "nowrap",
                }}
              >
                {entry.sub}
              </span>
            </button>
          )}
        </For>
      </div>
    </dialog>
  );
}
