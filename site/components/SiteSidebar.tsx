import { createSignal, For } from "solid-js";
import { ChevronDownIcon } from "_utils/icons";
import { navigate, route, t } from "../state";
import type { ComponentCategory, ComponentDoc } from "../demos/types";

export const CATEGORY_LABELS: Record<ComponentCategory, { zh: string; en: string }> = {
  general: { zh: "通用", en: "General" },
  layout: { zh: "布局", en: "Layout" },
  navigation: { zh: "导航", en: "Navigation" },
  "data-entry": { zh: "数据录入", en: "Data Entry" },
  display: { zh: "数据展示", en: "Data Display" },
  feedback: { zh: "反馈", en: "Feedback" },
  other: { zh: "其他", en: "Other" },
};

export const DOC_SECTIONS = [
  { id: "introduction", label: { zh: "介绍", en: "Introduction" } },
  { id: "installation", label: { zh: "安装与按需加载", en: "Installation" } },
  { id: "config-provider", label: { zh: "全局配置与主题", en: "ConfigProvider" } },
  { id: "semantic", label: { zh: "语义化样式", en: "Semantic Styling" } },
  { id: "i18n", label: { zh: "国际化", en: "Internationalization" } },
];

export function SiteSidebar(props: { docs: ComponentDoc[]; onNavigate?: () => void }) {
  const [collapsed, setCollapsed] = createSignal<Record<string, boolean>>({});
  const isCollapsed = (key: string) => Boolean(collapsed()[key]);
  const toggleGroup = (key: string) => setCollapsed((prev) => ({ ...prev, [key]: !prev[key] }));

  const categories: ComponentCategory[] = [
    "general",
    "layout",
    "navigation",
    "data-entry",
    "display",
    "feedback",
    "other",
  ];

  const isDocActive = (id: string) => {
    const r = route();
    return r.kind === "docs" && r.section === id;
  };

  const isCompActive = (slug: string) => {
    const r = route();
    return r.kind === "component" && r.name === slug;
  };

  return (
    <nav aria-label={t("文档侧栏", "Sidebar navigation")}>
      <div class={{ "site-sidebar-group": true, collapsed: isCollapsed("docs") }}>
        <button
          type="button"
          class="site-sidebar-heading"
          aria-expanded={isCollapsed("docs") ? "false" : "true"}
          onClick={() => toggleGroup("docs")}
        >
          <span>{t("开始使用", "Getting Started")}</span>
          <ChevronDownIcon size={13} class="site-sidebar-arrow" />
        </button>
        <div class="site-sidebar-items" aria-hidden={isCollapsed("docs") ? "true" : undefined}>
          <div class="site-sidebar-items-inner">
            <For each={DOC_SECTIONS}>
              {(sec) => (
                <button
                  type="button"
                  class={{ "site-sidebar-link": true, active: isDocActive(sec.id) }}
                  onClick={() => {
                    navigate({ kind: "docs", section: sec.id });
                    props.onNavigate?.();
                  }}
                >
                  <span>{t(sec.label.zh, sec.label.en)}</span>
                </button>
              )}
            </For>
            <button
              type="button"
              class={{ "site-sidebar-link": true, active: route().kind === "themes" }}
              onClick={() => {
                navigate({ kind: "themes" });
                props.onNavigate?.();
              }}
            >
              <span>{t("主题定制器", "Theme Customizer")}</span>
            </button>
          </div>
        </div>
      </div>

      <For each={categories}>
        {(cat) => {
          const items = () => props.docs.filter((d) => d.category === cat);
          return (
            <div class={{ "site-sidebar-group": true, collapsed: isCollapsed(cat) }}>
              <button
                type="button"
                class="site-sidebar-heading"
                aria-expanded={isCollapsed(cat) ? "false" : "true"}
                onClick={() => toggleGroup(cat)}
              >
                <span>{t(CATEGORY_LABELS[cat].zh, CATEGORY_LABELS[cat].en)}</span>
                <ChevronDownIcon size={13} class="site-sidebar-arrow" />
              </button>
              <div class="site-sidebar-items" aria-hidden={isCollapsed(cat) ? "true" : undefined}>
                <div class="site-sidebar-items-inner">
                  <For each={items()}>
                    {(doc) => (
                      <button
                        type="button"
                        class={{ "site-sidebar-link": true, active: isCompActive(doc.slug) }}
                        onClick={() => {
                          navigate({ kind: "component", name: doc.slug });
                          props.onNavigate?.();
                        }}
                      >
                        <span>{doc.name}</span>
                        <span class="site-sidebar-sub">{t(doc.title.zh, "")}</span>
                      </button>
                    )}
                  </For>
                </div>
              </div>
            </div>
          );
        }}
      </For>
    </nav>
  );
}
