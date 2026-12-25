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
  mobileNavOpen,
  parseHash,
  route,
  setMobileNavOpen,
  setRouteSignal,
  t,
  themeMode,
} from "./state";

export function App() {
  onSettled(() => {
    const onHash = () => setRouteSignal(parseHash(window.location.hash));
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  });

  const activeDoc = createMemo(() => {
    const r = route();
    if (r.kind !== "component") return undefined;
    return findComponentDoc(r.name) ?? ALL_COMPONENT_DOCS[0];
  });

  const tocItems = createMemo(() => {
    const doc = activeDoc();
    if (!doc) return [];
    return [
      ...doc.demos.map((d) => ({ id: d.id, label: t(d.title.zh, d.title.en) })),
      { id: "api", label: "API" },
      { id: "semantic-dom", label: t("语义化 DOM", "Semantic DOM") },
    ];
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
                        class="site-toc-link"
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
