import { createMemo, For, onSettled, Show } from "solid-js";
import { ConfigProvider, Drawer } from "@sui";
import { SiteHeader } from "./components/SiteHeader";
import { SiteSidebar } from "./components/SiteSidebar";
import { CommandSearch } from "./components/CommandSearch";
import { HomePage } from "./pages/HomePage";
import { DocsIntroPage } from "./pages/DocsIntroPage";
import { ThemesPage } from "./pages/ThemesPage";
import { ComponentPage } from "./pages/ComponentPage";
import { ALL_COMPONENT_DOCS, findComponentDoc } from "./demos";
import {
  activeAlgorithms,
  activePrimaryColor,
  borderRadius,
  componentSize,
  currentLocale,
  maskBlur,
  mobileNavOpen,
  motionEnabled,
  parseHash,
  route,
  scrollToPendingAnchorOrTop,
  setMobileNavOpen,
  setRouteSignal,
  t,
  themeMode,
} from "./state";

export function App() {
  onSettled(() => {
    const onHash = () => {
      setRouteSignal(parseHash(window.location.hash));
      scrollToPendingAnchorOrTop();
    };
    const onResize = () => {
      if (window.innerWidth > 820 && mobileNavOpen()) {
        setMobileNavOpen(false);
      }
    };
    window.addEventListener("hashchange", onHash);
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("hashchange", onHash);
      window.removeEventListener("resize", onResize);
    };
  });

  const activeDoc = createMemo(() => {
    const r = route();
    if (r.kind !== "component") return undefined;
    return findComponentDoc(r.name) ?? ALL_COMPONENT_DOCS[0];
  });

  const tocItems = createMemo(() => {
    const doc = activeDoc();
    if (!doc) return [];
    const items: Array<{ id: string; label: string; level: 1 | 2 }> = [];
    if (doc.whenToUse) {
      items.push({ id: "when-to-use", label: t("何时使用", "When To Use"), level: 1 });
    }
    if (doc.howToUse) {
      items.push({ id: "how-to-use", label: t("如何使用", "How To Use"), level: 1 });
    }
    items.push({ id: "examples", label: t("代码演示", "Examples"), level: 1 });
    for (const d of doc.demos) {
      items.push({ id: d.id, label: t(d.title.zh, d.title.en), level: 2 });
    }
    items.push({ id: "api", label: "API", level: 1 });
    if (doc.extraTables) {
      doc.extraTables.forEach((tbl, i) => {
        items.push({
          id: tbl.id ?? `api-sub-${i}`,
          label: t(tbl.title.zh, tbl.title.en),
          level: 2,
        });
      });
    }
    items.push({ id: "semantic-dom", label: t("语义化 DOM", "Semantic DOM"), level: 1 });
    if (doc.designTokens && doc.designTokens.length > 0) {
      items.push({ id: "design-token", label: t("主题变量", "Design Token"), level: 1 });
    }
    if (doc.faq && doc.faq.length > 0) {
      items.push({ id: "faq", label: "FAQ", level: 1 });
    }
    return items;
  });

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <ConfigProvider
      global
      locale={currentLocale()}
      componentSize={componentSize()}
      theme={{
        mode: themeMode(),
        algorithm: activeAlgorithms(),
        token: {
          colorPrimary: activePrimaryColor(),
          borderRadius: borderRadius(),
          motion: motionEnabled(),
          maskBlur: maskBlur(),
        },
      }}
    >
      <div class="site-shell">
        <SiteHeader />

        <Show when={route().kind === "home"}>
          <HomePage />
        </Show>

        <Show when={route().kind !== "home"}>
          <div class={`site-docs-layout ${route().kind !== "component" ? "no-toc" : ""}`}>
            <aside class="site-sidebar">
              <SiteSidebar docs={ALL_COMPONENT_DOCS} />
            </aside>

            <main class="site-main">
              <Show when={route().kind === "docs"}>
                <DocsIntroPage section={(route() as { kind: "docs"; section: string }).section} />
              </Show>
              <Show when={route().kind === "themes"}>
                <ThemesPage />
              </Show>
              <Show when={route().kind === "component" && activeDoc()}>
                {(doc) => <ComponentPage doc={doc()} />}
              </Show>
            </main>

            <Show when={route().kind === "component"}>
              <aside class="site-toc" aria-label={t("本页目录", "On this page")}>
                <p class="site-toc-title">{t("本页目录", "On This Page")}</p>
                <div class="site-toc-list">
                  <For each={tocItems()}>
                    {(item) => (
                      <button
                        type="button"
                        class={{
                          "site-toc-link": true,
                          "site-toc-link-sub": item.level === 2,
                        }}
                        title={item.label}
                        onClick={() => scrollToSection(item.id)}
                      >
                        {item.label}
                      </button>
                    )}
                  </For>
                </div>
              </aside>
            </Show>
          </div>
        </Show>

        <footer class="site-footer">
          {t(
            "sui — 基于 SolidJS 2.0 + Less + CSS 变量构建 · MIT License",
            "sui — Built with SolidJS 2.0, Less, and CSS variables · MIT License"
          )}
        </footer>

        <Drawer
          open={mobileNavOpen()}
          placement="left"
          width={280}
          title="sui"
          onClose={() => setMobileNavOpen(false)}
        >
          <SiteSidebar docs={ALL_COMPONENT_DOCS} onNavigate={() => setMobileNavOpen(false)} />
        </Drawer>

        <CommandSearch docs={ALL_COMPONENT_DOCS} />
      </div>
    </ConfigProvider>
  );
}
