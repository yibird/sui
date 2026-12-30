import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { render } from "@solidjs/web";
import { flush } from "solid-js";
import { ConfigProvider } from "@s-design/sui";
import { setTwoToneColor } from "@s-design/sui-icons";
import { App } from "../App";
import { SiteSidebar } from "../components/SiteSidebar";
import { ALL_COMPONENT_DOCS } from "../demos";
import { iconDoc } from "../demos/components/icon";
import { ComponentPage } from "../pages/ComponentPage";
import { createDocsSearchEngine } from "../search";
import { route, setLang, setRouteSignal } from "../state";

let dispose: (() => void) | undefined;
let host: HTMLDivElement | undefined;
let warnSpy: ReturnType<typeof vi.spyOn>;

function mount(node: () => unknown) {
  host = document.createElement("div");
  document.body.appendChild(host);
  dispose = render(() => <ConfigProvider>{node() as never}</ConfigProvider>, host);
  flush();
  return host;
}

beforeEach(() => {
  setLang("zh");
  setTwoToneColor("#1677ff");
  warnSpy = vi.spyOn(console, "warn").mockImplementation(() => {});
});

afterEach(() => {
  dispose?.();
  dispose = undefined;
  host?.remove();
  host = undefined;
  document.body.querySelectorAll("[data-s-message-root]").forEach((el) => el.remove());
  setTwoToneColor("#1677ff");
  const strictWarnings = warnSpy.mock.calls.filter((call: unknown[]) =>
    String(call[0]).includes("STRICT_READ_UNTRACKED")
  );
  warnSpy.mockRestore();
  expect(strictWarnings).toEqual([]);
});

describe("Icon documentation section in sui/site", () => {
  it("lists Icon under General in SiteSidebar and navigates to #/components/icon", () => {
    setRouteSignal({ kind: "component", name: "button" });
    const el = mount(() => <SiteSidebar docs={ALL_COMPONENT_DOCS} />);

    const iconLink = Array.from(el.querySelectorAll("a, button")).find((n) =>
      n.textContent?.includes("Icon")
    ) as HTMLElement | undefined;
    expect(iconLink).toBeTruthy();

    iconLink!.click();
    flush();
    expect(route()).toEqual({ kind: "component", name: "icon" });
  });

  it("indexes Icon in CommandSearch for both English and Chinese queries", () => {
    const engine = createDocsSearchEngine(ALL_COMPONENT_DOCS);
    const enHits = engine.search("Icon", 20);
    expect(
      enHits.some((h) => h.doc.route.kind === "component" && h.doc.route.name === "icon")
    ).toBe(true);

    const zhHits = engine.search("图标", 20);
    expect(
      zhHits.some((h) => h.doc.route.kind === "component" && h.doc.route.name === "icon")
    ).toBe(true);
  });

  it("filters IconGalleryDemo by theme, category, search query, empty state, and copies JSX", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText },
      configurable: true,
    });

    const gallery = iconDoc.demos.find((d) => d.id === "icon-gallery")!;
    const el = mount(() => gallery.render());

    // Initial Outlined theme includes HomeOutlined
    expect(el.textContent).toContain("HomeOutlined");
    expect(el.textContent).not.toContain("HomeFilled");

    // Switch to Filled theme
    const filledRadio = Array.from(el.querySelectorAll("label")).find((l) =>
      l.textContent?.includes("实底风格")
    )!;
    filledRadio.click();
    flush();
    expect(el.textContent).toContain("HomeFilled");
    expect(el.textContent).not.toContain("HomeOutlined");

    // Switch to TwoTone theme
    const twoToneRadio = Array.from(el.querySelectorAll("label")).find((l) =>
      l.textContent?.includes("双色风格")
    )!;
    twoToneRadio.click();
    flush();
    expect(el.textContent).toContain("SmileTwoTone");

    // Back to Outlined & filter by Brand category
    const outlinedRadio = Array.from(el.querySelectorAll("label")).find((l) =>
      l.textContent?.includes("线框风格")
    )!;
    outlinedRadio.click();
    flush();
    const brandBtn = Array.from(el.querySelectorAll("button")).find(
      (b) => b.textContent?.trim() === "品牌和标识"
    )!;
    brandBtn.click();
    flush();
    expect(el.textContent).toContain("SuiOutlined");
    expect(el.textContent).not.toContain("HomeOutlined");

    // Search narrowing & copy click
    const input = el.querySelector("input[type='text'], input:not([type])") as HTMLInputElement;
    input.value = "sui";
    input.dispatchEvent(new Event("input", { bubbles: true }));
    flush();
    expect(el.textContent).toContain("SuiOutlined");
    expect(el.textContent).not.toContain("GithubOutlined");

    const copyBtn = Array.from(el.querySelectorAll("button")).find((b) =>
      b.textContent?.includes("SuiOutlined")
    )!;
    copyBtn.click();
    await Promise.resolve();
    expect(writeText).toHaveBeenCalledWith("<SuiOutlined />");

    // No-match shows Empty state
    input.value = "zzzz-not-an-icon";
    input.dispatchEvent(new Event("input", { bubbles: true }));
    flush();
    expect(el.textContent).toContain("未找到匹配图标");
  });

  it("updates unoverridden TwoTone icons reactively in TwoToneDemo", () => {
    const demo = iconDoc.demos.find((d) => d.id === "two-tone")!;
    const el = mount(() => demo.render());

    const pinkBtn = Array.from(el.querySelectorAll("button")).find(
      (b) => b.textContent?.trim() === "#eb2f96"
    )!;
    pinkBtn.click();
    flush();

    expect(el.textContent).toContain("#eb2f96");
    const smilePath = el.querySelector(".anticon-smile svg path");
    expect(smilePath?.getAttribute("fill")).toBe("#eb2f96");

    // Explicit green CheckCircleTwoTone override stays green
    const checkPath = el.querySelector(".anticon-check-circle svg path");
    expect(checkPath?.getAttribute("fill")).toBe("#52c41a");
  });

  it("renders basic, custom, iconfont, context demos and full ComponentPage", () => {
    const el = mount(() => <ComponentPage doc={iconDoc} />);

    expect(el.querySelector(".anticon-loading.anticon-spin")).not.toBeNull();
    expect(el.querySelector(".anticon-sync.anticon-spin")).not.toBeNull();
    expect(el.querySelector(".anticon-sui")).not.toBeNull();
    expect(el.querySelector(".demo-iconfont")).not.toBeNull();
    expect(el.querySelector(".sicon.custom-icon-root.sicon-home")).not.toBeNull();
    expect(el.textContent).toContain("createFromIconfontCN");
    expect(el.textContent).toContain("IconContextProvider");

    // Mount full App at #/components/icon briefly to verify route integration
    dispose?.();
    host?.remove();
    window.location.hash = "#/components/icon";
    setRouteSignal({ kind: "component", name: "icon" });
    const appEl = mount(() => <App />);
    expect(appEl.textContent).toContain("Icon 图标");
  });
});
