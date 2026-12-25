import { For } from "solid-js";
import { THEME_PRESETS } from "_utils/index";
import {
  GlobeIcon,
  MenuIcon,
  MonitorIcon,
  MoonIcon,
  SearchIcon,
  SunIcon,
} from "_utils/icons";
import {
  lang,
  navigate,
  route,
  setLang,
  setMobileNavOpen,
  setSearchOpen,
  setThemeMode,
  setThemePreset,
  t,
  themeMode,
  themePreset,
} from "../state";

export function SiteHeader() {
  const cycleMode = () => {
    const cur = themeMode();
    setThemeMode(cur === "light" ? "dark" : cur === "dark" ? "system" : "light");
  };

  const modeIcon = () => {
    const m = themeMode();
    if (m === "dark") return <MoonIcon size={15} />;
    if (m === "system") return <MonitorIcon size={15} />;
    return <SunIcon size={15} />;
  };

  const modeTitle = () => {
    const m = themeMode();
    if (m === "dark") return t("深色模式", "Dark mode");
    if (m === "system") return t("跟随系统", "System");
    return t("浅色模式", "Light mode");
  };

  return (
    <header class="site-header">
      <div class="site-header-inner">
        <div class="site-header-left">
          <button
            type="button"
            class="site-icon-btn site-mobile-menu-btn"
            aria-label={t("打开菜单", "Open menu")}
            onClick={() => setMobileNavOpen(true)}
          >
            <MenuIcon size={17} />
          </button>

          <button
            type="button"
            class="site-brand"
            onClick={() => navigate({ kind: "home" })}
          >
            <span class="site-brand-mark">s</span>
            <span>sui</span>
          </button>

          <nav class="site-nav" aria-label={t("主导航", "Primary navigation")}>
            <button
              type="button"
              class={{ "site-nav-btn": true, active: route().kind === "docs" }}
              onClick={() => navigate({ kind: "docs", section: "introduction" })}
            >
              {t("文档", "Docs")}
            </button>
            <button
              type="button"
              class={{ "site-nav-btn": true, active: route().kind === "component" }}
              onClick={() => navigate({ kind: "component", name: "button" })}
            >
              {t("组件", "Components")}
            </button>
            <button
              type="button"
              class={{ "site-nav-btn": true, active: route().kind === "themes" }}
              onClick={() => navigate({ kind: "themes" })}
            >
              {t("主题", "Themes")}
            </button>
          </nav>
        </div>

        <div class="site-header-right">
          <button
            type="button"
            class="site-search-trigger"
            onClick={() => setSearchOpen(true)}
          >
            <div style={{ display: "inline-flex", "align-items": "center", gap: "6px" }}>
              <SearchIcon size={13} />
              <span>{t("搜索组件...", "Search docs...")}</span>
            </div>
            <kbd>Ctrl K</kbd>
          </button>

          <div class="site-color-dots" role="group" aria-label={t("主题色", "Theme color")}>
            <For each={THEME_PRESETS}>
              {(preset) => (
                <button
                  type="button"
                  class={{ "site-color-dot": true, active: themePreset() === preset.name }}
                  style={{
                    background: themeMode() === "dark" ? preset.darkColor : preset.color,
                  }}
                  title={t(preset.label.zh, preset.label.en)}
                  aria-label={t(preset.label.zh, preset.label.en)}
                  onClick={() => setThemePreset(preset.name)}
                />
              )}
            </For>
          </div>

          <button
            type="button"
            class="site-icon-btn"
            title={t("切换语言", "Switch language")}
            onClick={() => setLang(lang() === "zh" ? "en" : "zh")}
          >
            <GlobeIcon size={15} />
            <span>{lang() === "zh" ? "EN" : "中"}</span>
          </button>

          <button
            type="button"
            class="site-icon-btn"
            title={modeTitle()}
            aria-label={modeTitle()}
            onClick={cycleMode}
          >
            {modeIcon()}
          </button>
        </div>
      </div>
    </header>
  );
}
