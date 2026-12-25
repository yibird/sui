import fs from "node:fs";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { render } from "@solidjs/web";
import { createSignal, flush } from "solid-js";
import {
  Affix,
  Alert,
  App,
  Badge,
  BorderBeam,
  Button,
  Card,
  Carousel,
  clearRuntimePrefixStyles,
  ConfigProvider,
  ensureRuntimePrefixStyles,
  Input,
  Listy,
  Modal,
  Popconfirm,
  Progress,
  QRCode,
  Result,
  Select,
  Statistic,
  Tabs,
  Tag,
  Timeline,
  type AffixRef,
} from "@sui";

const REPO_ROOT = path.resolve(import.meta.dirname, "..");
const THIS_FILE = path.resolve(import.meta.filename);

const ALLOWED_SUI_TOKENS = new Set([
  "sui-lang",
  "sui-theme-mode",
  "sui-theme-preset",
  "sui-inject-on-demand-css",
]);

const ALLOWED_LESS_MIXINS = new Set([
  ".s-reset",
  ".s-focus-ring",
  ".s-ellipsis",
  ".s-scrollbar",
  ".s-sr-only",
  ".s-visually-hidden",
]);

const cleanups: Array<() => void> = [];

function mount(fn: () => unknown) {
  const container = document.createElement("div");
  document.body.appendChild(container);
  const dispose = render(fn as never, container);
  flush();
  const cleanup = () => {
    dispose();
    container.remove();
  };
  cleanups.push(cleanup);
  return { container, dispose: cleanup };
}

function injectStyle(css: string): HTMLStyleElement {
  const el = document.createElement("style");
  el.textContent = css;
  document.head.appendChild(el);
  cleanups.push(() => el.remove());
  return el;
}

function walkFiles(dir: string, exts: string[]): string[] {
  const results: string[] = [];
  if (!fs.existsSync(dir)) return results;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkFiles(fullPath, exts));
    } else if (exts.some((ext) => entry.name.endsWith(ext))) {
      results.push(fullPath);
    }
  }
  return results;
}

/** Strips CSS/Less comments while preserving line breaks and quoted strings. */
function stripLessComments(source: string): string {
  let out = "";
  let i = 0;
  const len = source.length;
  let quote: string | null = null;

  while (i < len) {
    const ch = source[i];
    const next = source[i + 1];

    if (quote) {
      out += ch;
      if (ch === "\\" && i + 1 < len) {
        out += source[i + 1];
        i += 2;
        continue;
      }
      if (ch === quote) quote = null;
      i += 1;
      continue;
    }

    if (ch === '"' || ch === "'") {
      quote = ch;
      out += ch;
      i += 1;
      continue;
    }

    if (ch === "/" && next === "*") {
      i += 2;
      while (i < len && !(source[i] === "*" && source[i + 1] === "/")) {
        out += source[i] === "\n" ? "\n" : " ";
        i += 1;
      }
      if (i < len) i += 2;
      continue;
    }

    if (ch === "/" && next === "/") {
      i += 2;
      while (i < len && source[i] !== "\n") {
        i += 1;
      }
      continue;
    }

    out += ch;
    i += 1;
  }

  return out;
}

afterEach(() => {
  while (cleanups.length > 0) {
    cleanups.pop()?.();
  }
  clearRuntimePrefixStyles();
});

describe("default s-* prefix", () => {
  it("applies default s-* class prefixes across representative components", () => {
    let affixApi: AffixRef | undefined;

    const app = mount(() => (
      <App>
        <Button type="primary">Action</Button>
        <Input placeholder="Type here" />
        <Tag color="blue">Label</Tag>
        <Alert type="info" title="Notice" />
        <Card title="Card Title">Body</Card>
        <Badge count={5}>
          <span>Inbox</span>
        </Badge>
        <Tabs items={[{ key: "1", label: "Tab 1", children: "Panel 1" }]} />
        <Modal open title="Dialog Title">
          Dialog content
        </Modal>
        <Progress percent={60} />
        <Result status="success" title="Done" />
        <Listy items={[{ id: 1, text: "Row 1" }]} itemRender={(item) => <div>{item.text}</div>} />
        <Timeline items={[{ title: "2026", content: "Event" }]} />
        <Statistic title="Users" value={1024} />
        <QRCode value="https://example.com" type="svg" />
        <Carousel>
          <div>Slide 1</div>
          <div>Slide 2</div>
        </Carousel>
        <BorderBeam />
        <Affix offsetTop={0} ref={(api) => (affixApi = api)}>
          <span>Pinned</span>
        </Affix>
        <Popconfirm open title="Confirm?">
          <span>Trigger</span>
        </Popconfirm>
      </App>
    ));

    // Trigger affixed state on Affix since happy-dom reports zeroed layout rects by default.
    const targetPlaceholder = Array.from(app.container.querySelectorAll("div")).find(
      (el) =>
        el.textContent === "Pinned" &&
        el.children.length === 1 &&
        el.firstElementChild?.tagName === "DIV"
    );
    expect(targetPlaceholder).toBeTruthy();
    Object.defineProperty(targetPlaceholder!, "getBoundingClientRect", {
      configurable: true,
      value: () => ({
        x: 0,
        y: -20,
        top: -20,
        left: 0,
        right: 120,
        bottom: 12,
        width: 120,
        height: 32,
        toJSON: () => ({}),
      }),
    });
    affixApi?.updatePosition();
    flush();

    const expectedInContainer = [
      ".s-app",
      ".s-btn",
      ".s-input",
      ".s-tag",
      ".s-alert",
      ".s-card",
      ".s-badge",
      ".s-tabs",
      ".s-modal",
      ".s-progress",
      ".s-result",
      ".s-listy",
      ".s-timeline",
      ".s-statistic",
      ".s-qrcode",
      ".s-carousel",
      ".s-border-beam",
      ".s-affix",
    ];

    for (const selector of expectedInContainer) {
      expect(app.container.querySelector(selector), `expected ${selector}`).toBeTruthy();
    }

    // Popconfirm renders its overlay via Portal into document.body.
    expect(document.body.querySelector(".s-popconfirm")).toBeTruthy();
  });
});

describe("tokens and prefix static integrity", () => {
  it("contains zero unexpected sui- or --sui- tokens across source directories", () => {
    const dirs = ["components", "site", "tests"];
    const exts = [".ts", ".tsx", ".less", ".css", ".html"];
    const tokenRe = /(?:--)?sui-[a-zA-Z0-9_-]*/g;
    const unexpected: string[] = [];

    for (const dir of dirs) {
      for (const file of walkFiles(path.join(REPO_ROOT, dir), exts)) {
        if (path.resolve(file) === THIS_FILE) continue;
        const content = fs.readFileSync(file, "utf8");
        for (const match of content.matchAll(tokenRe)) {
          const token = match[0];
          if (!ALLOWED_SUI_TOKENS.has(token)) {
            unexpected.push(`${path.relative(REPO_ROOT, file)}: ${token}`);
          }
        }
      }
    }

    expect(unexpected).toEqual([]);
  });

  it("defines --s-error-outline, --s-warning-outline, and every var(--s-*) referenced in components/**/*.less", () => {
    const tokensPath = path.join(REPO_ROOT, "components", "style", "tokens.less");
    const tokensContent = stripLessComments(fs.readFileSync(tokensPath, "utf8"));
    const globalDefs = new Set(
      Array.from(tokensContent.matchAll(/(--s-[a-zA-Z0-9-]+)\s*:/g), (m) => m[1])
    );

    expect(globalDefs.has("--s-error-outline")).toBe(true);
    expect(globalDefs.has("--s-warning-outline")).toBe(true);

    const lessFiles = walkFiles(path.join(REPO_ROOT, "components"), [".less"]);
    const varRefRe = /var\(\s*(--s-[a-zA-Z0-9-]+)(\s*,)?/g;
    const missing: string[] = [];

    for (const file of lessFiles) {
      const stripped = stripLessComments(fs.readFileSync(file, "utf8"));
      const localDefs = new Set(
        Array.from(stripped.matchAll(/(--s-[a-zA-Z0-9-]+)\s*:/g), (m) => m[1])
      );

      for (const match of stripped.matchAll(varRefRe)) {
        const token = match[1];
        const hasFallback = Boolean(match[2]);
        if (!globalDefs.has(token) && !localDefs.has(token) && !hasFallback) {
          missing.push(`${path.relative(REPO_ROOT, file)}: ${token}`);
        }
      }
    }

    expect(missing).toEqual([]);
  });

  it("never hardcodes .s- or .sui- class selectors in components/**/*.less", () => {
    const lessFiles = walkFiles(path.join(REPO_ROOT, "components"), [".less"]);
    const selectorRe = /\.(?:s|sui)-[a-zA-Z0-9_-]*/g;
    const violations: string[] = [];

    for (const file of lessFiles) {
      const stripped = stripLessComments(fs.readFileSync(file, "utf8"));
      const lines = stripped.split(/\r?\n/);

      for (let i = 0; i < lines.length; i++) {
        const line = lines[i];
        if (/^\s*@keyframes\b/.test(line)) continue;
        for (const match of line.matchAll(selectorRe)) {
          const token = match[0];
          const after = line.slice((match.index ?? 0) + token.length);
          if (ALLOWED_LESS_MIXINS.has(token) && /^\s*\(/.test(after)) continue;
          violations.push(`${path.relative(REPO_ROOT, file)}:${i + 1} ${token}`);
        }
      }
    }

    expect(violations).toEqual([]);
  });
});

describe("reactive ConfigProvider prefixCls switching", () => {
  it("updates DOM class prefixes across components when prefixCls changes from s -> my -> acme", () => {
    const [prefix, setPrefix] = createSignal("s");

    const app = mount(() => (
      <ConfigProvider prefixCls={prefix()}>
        <Button type="primary">Save</Button>
        <Input placeholder="Name" />
        <Select options={[{ value: "a", label: "A" }]} />
        <Tabs items={[{ key: "1", label: "Tab", children: "Content" }]} />
        <Tag>Badge</Tag>
        <Alert title="Heads up" />
        <Card title="Panel">Body</Card>
        <Progress percent={40} />
        <Timeline items={[{ title: "T1", content: "C1" }]} />
        <Listy items={[{ id: 1, name: "Item" }]} itemRender={(item) => <span>{item.name}</span>} />
      </ConfigProvider>
    ));

    const suffixes = [
      "btn",
      "input",
      "select",
      "tabs",
      "tag",
      "alert",
      "card",
      "progress",
      "timeline",
      "listy",
    ];

    for (const nextPrefix of ["s", "my", "acme"]) {
      setPrefix(nextPrefix);
      flush();

      for (const suffix of suffixes) {
        expect(
          app.container.querySelector(`.${nextPrefix}-${suffix}`),
          `expected .${nextPrefix}-${suffix}`
        ).toBeTruthy();
      }
    }
  });
});

describe("dynamic stylesheet rewriting", () => {
  const sampleCss = [
    ".s-btn { background: var(--s-primary); animation: s-spin 1s; }",
    ".s-btn-primary { color: #fff; }",
    ".s-other { margin: 0; }",
    '[class^="s-btn"] { box-sizing: border-box; }',
    "@keyframes s-spin { from { opacity: 0; } to { opacity: 1; } }",
    "@media (min-width: 600px) { .s-btn { padding: 8px; } }",
  ].join("\n");

  it("rewrites global rules into <style data-s-prefix='s->my'> while preserving vars and keyframes", () => {
    injectStyle(sampleCss);
    ensureRuntimePrefixStyles("my");

    mount(() => (
      <ConfigProvider prefixCls="my">
        <Button type="primary">Themed</Button>
      </ConfigProvider>
    ));

    const prefixStyle = document.head.querySelector(
      'style[data-s-prefix="s->my"]'
    ) as HTMLStyleElement | null;
    expect(prefixStyle).toBeTruthy();

    const css = prefixStyle!.textContent ?? "";
    expect(css).toContain(".my-btn");
    expect(css).toContain(".my-btn-primary");
    expect(css).toContain('[class^="my-btn"]');
    expect(css).toContain("@media (min-width: 600px)");
    expect(css).toContain("var(--s-primary)");
    expect(css).toContain("animation: s-spin 1s");
    expect(css).not.toContain("@keyframes s-spin");
  });

  it("rewrites component-scoped rules into <style data-s-comp-prefix='s-btn->acme-btn'> without altering .s-other", () => {
    const sourceStyle = injectStyle(sampleCss);

    const app = mount(() => <Button prefixCls="acme-btn">Custom</Button>);
    expect(app.container.querySelector("button")?.classList.contains("acme-btn")).toBe(true);

    const compStyle = document.head.querySelector(
      'style[data-s-comp-prefix="s-btn->acme-btn"]'
    ) as HTMLStyleElement | null;
    expect(compStyle).toBeTruthy();

    const css = compStyle!.textContent ?? "";
    expect(css).toContain(".acme-btn");
    expect(css).toContain(".acme-btn-primary");
    expect(css).not.toContain(".s-other");
    expect(css).not.toContain(".acme-other");
    expect(sourceStyle.textContent).toContain(".s-other { margin: 0; }");
  });

  it("auto-syncs newly appended <style> tags via MutationObserver", async () => {
    ensureRuntimePrefixStyles("my");

    injectStyle(".s-tag { border-radius: 4px; }");

    // Allow MutationObserver microtask / macrotask queue to flush.
    await Promise.resolve();
    await new Promise((resolve) => setTimeout(resolve, 0));

    const prefixStyle = document.head.querySelector(
      'style[data-s-prefix="s->my"]'
    ) as HTMLStyleElement | null;
    expect(prefixStyle).toBeTruthy();
    expect(prefixStyle!.textContent ?? "").toContain(".my-tag");
  });
});
