import { describe, expect, it } from "vitest";
import { render } from "@solidjs/web";
import { flush } from "solid-js";
import { App } from "../site/App";
import { lang, themeMode, themePreset } from "../site/state";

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

    const greenDot = container.querySelector('button.site-color-dot[title="Polar Green"]') as HTMLButtonElement;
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
});
