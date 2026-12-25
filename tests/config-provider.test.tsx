import { describe, expect, it } from "vitest";
import { render } from "@solidjs/web";
import { createSignal, flush } from "solid-js";
import { Button, ConfigProvider, Empty, enUS, generateAntdPalette, zhCN } from "@sui";

function mount(fn: () => unknown) {
  const container = document.createElement("div");
  document.body.appendChild(container);
  const dispose = render(fn as never, container);
  flush();
  return {
    container,
    dispose: () => {
      dispose();
      container.remove();
    },
  };
}

describe("ConfigProvider", () => {
  it("applies custom prefixCls, theme CSS vars, dark mode, and global component semantic defaults", () => {
    const app = mount(() => (
      <ConfigProvider
        prefixCls="my"
        theme={{
          mode: "dark",
          token: { colorPrimary: "#2563eb", borderRadius: 12 },
        }}
        button={{
          classes: { root: "cfg-btn-root", content: "cfg-btn-content" },
          styles: { content: { "letter-spacing": "1px" } },
        }}
      >
        <Button type="primary" classes={{ root: "local-btn" }}>
          Save
        </Button>
      </ConfigProvider>
    ));

    const wrapper = app.container.querySelector(".my-config-provider") as HTMLElement;
    expect(wrapper).toBeTruthy();
    expect(wrapper.getAttribute("data-theme")).toBe("dark");
    expect(wrapper.style.getPropertyValue("--sui-primary-light")).toBe("#2563eb");
    expect(wrapper.style.getPropertyValue("--sui-primary")).toBe(
      generateAntdPalette("#2563eb", true)[5]
    );
    expect(wrapper.style.getPropertyValue("--sui-radius")).toBe("12px");

    const btn = app.container.querySelector("button")!;
    expect(btn.classList.contains("my-btn")).toBe(true);
    expect(btn.classList.contains("cfg-btn-root")).toBe(true);
    expect(btn.classList.contains("local-btn")).toBe(true);

    const content = btn.querySelector(".my-btn-content") as HTMLElement;
    expect(content.classList.contains("cfg-btn-content")).toBe(true);
    expect(content.style.letterSpacing).toBe("1px");

    app.dispose();
  });

  it("switches locale reactively between zhCN and enUS", () => {
    const [locale, setLocale] = createSignal(zhCN);
    const app = mount(() => (
      <ConfigProvider locale={locale()}>
        <Empty />
      </ConfigProvider>
    ));

    expect(app.container.textContent).toContain("暂无数据");
    setLocale(enUS);
    flush();
    expect(app.container.textContent).toContain("No data");
    app.dispose();
  });

  it("supports nested ConfigProvider merging", () => {
    const app = mount(() => (
      <ConfigProvider prefixCls="outer" componentSize="small">
        <ConfigProvider theme={{ mode: "light" }}>
          <Button>Nested</Button>
        </ConfigProvider>
      </ConfigProvider>
    ));

    const btn = app.container.querySelector("button")!;
    expect(btn.classList.contains("outer-btn")).toBe(true);
    expect(btn.classList.contains("outer-btn-small")).toBe(true);
    app.dispose();
  });

  it("supports Antd 5 algorithm: ['dark', 'compact'] and HSV palette derivation", () => {
    const app = mount(() => (
      <ConfigProvider
        theme={{
          algorithm: ["dark", "compact"],
          token: { colorPrimary: "#722ed1" },
        }}
      >
        <Button type="primary">确定</Button>
      </ConfigProvider>
    ));

    const wrapper = app.container.querySelector(".sui-config-provider") as HTMLElement;
    expect(wrapper.getAttribute("data-theme")).toBe("dark");
    expect(wrapper.getAttribute("data-compact")).toBe("true");
    expect(wrapper.style.getPropertyValue("--sui-primary-hover")).toBeTruthy();
    expect(wrapper.style.getPropertyValue("--sui-primary-bg")).toBeTruthy();
    // autoInsertSpace between 2 Chinese characters
    expect(app.container.querySelector("button")?.textContent).toBe("确 定");
    app.dispose();
  });
});
