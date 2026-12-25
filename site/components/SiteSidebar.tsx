import { For } from "solid-js";
import { navigate, route, t } from "../state";
import type { ComponentCategory, ComponentDoc } from "../demos/types";

export const CATEGORY_LABELS: Record<ComponentCategory, { zh: string; en: string }> = {
  general: { zh: "通用", en: "General" },
  layout: { zh: "布局", en: "Layout" },
  navigation: { zh: "导航", en: "Navigation" },
  display: { zh: "数据展示", en: "Data Display" },
  feedback: { zh: "反馈", en: "Feedback" },
};

export const DOC_SECTIONS = [
  { id: "introduction", label: { zh: "介绍", en: "Introduction" } },
  { id: "installation", label: { zh: "安装与按需加载", en: "Installation" } },
  { id: "config-provider", label: { zh: "全局配置与主题", en: "ConfigProvider" } },
  { id: "semantic", label: { zh: "语义化样式", en: "Semantic Styling" } },
  { id: "i18n", label: { zh: "国际化", en: "Internationalization" } },
];

export function SiteSidebar(props: {
  docs: ComponentDoc[];
  onNavigate?: () => void;
}) {
  const categories: ComponentCategory[] = [
    "general",
    "layout",
    "navigation",
    "display",
    "feedback",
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
      <div class="site-sidebar-group">
        <div class="site-sidebar-heading">{t("开始使用", "Getting Started")}</div>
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

      <For each={categories}>
        {(cat) => {
          const items = () => props.docs.filter((d) => d.category === cat);
          return (
            <div class="site-sidebar-group">
              <div class="site-sidebar-heading">
                {t(CATEGORY_LABELS[cat].zh, CATEGORY_LABELS[cat].en)}
              </div>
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
          );
        }}
      </For>
    </nav>
  );
}
