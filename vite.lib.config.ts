import { defineConfig, type Plugin } from "vite-plus";
import solid from "@solidjs/vite-plugin";
import path from "node:path";
import fs from "node:fs";

const root = import.meta.dirname;
const srcDir = path.resolve(root, "src");
const componentDirs = fs
  .readdirSync(srcDir, { withFileTypes: true })
  .filter(
    (d) => d.isDirectory() && d.name !== "style" && d.name !== "locale" && !d.name.startsWith("_")
  )
  .filter((d) => fs.existsSync(path.join(srcDir, d.name, "index.ts")))
  .map((d) => d.name);

const entries: Record<string, string> = {
  "src/index": path.resolve(srcDir, "index.ts"),
  "src/locale/index": path.resolve(srcDir, "locale/index.ts"),
  "src/locale/zh_CN": path.resolve(srcDir, "locale/zh_CN.ts"),
  "src/locale/en_US": path.resolve(srcDir, "locale/en_US.ts"),
  "src/_utils/index": path.resolve(srcDir, "_utils/index.ts"),
  "src/_hooks/index": path.resolve(srcDir, "_hooks/index.ts"),
  "src/_icon/index": path.resolve(srcDir, "_icon/index.ts"),
};

for (const name of componentDirs) {
  entries[`src/${name}/index`] = path.resolve(srcDir, name, "index.ts");
}

function injectOnDemandCss(): Plugin {
  return {
    name: "sui-inject-on-demand-css",
    writeBundle(options, bundle) {
      const outDir = options.dir ?? path.resolve(root, "es");
      const cssNames = new Set<string>();
      for (const fileName of Object.keys(bundle)) {
        if (fileName.startsWith("assets/") && fileName.endsWith(".css")) {
          cssNames.add(path.basename(fileName, ".css"));
        }
      }

      // Inject per-component CSS import into each entry so `import { Button } from "@s-design/sui/button"` pulls its CSS automatically
      for (const name of componentDirs) {
        if (!cssNames.has(name)) continue;
        const entryPath = path.join(outDir, "src", name, "index.js");
        if (fs.existsSync(entryPath)) {
          const content = fs.readFileSync(entryPath, "utf8");
          const importStmt = `import "../../assets/${name}.css";\n`;
          if (!content.startsWith(importStmt)) {
            fs.writeFileSync(entryPath, importStmt + content, "utf8");
          }
        }
      }

      // Build combined es/style.css for full-library imports (`import "@s-design/sui/style.css"`)
      const baseCssPath = path.join(outDir, "assets", "config-provider.css");
      const chunks: string[] = [];
      if (fs.existsSync(baseCssPath)) {
        chunks.push(fs.readFileSync(baseCssPath, "utf8"));
      }
      for (const name of [...cssNames].toSorted()) {
        if (name === "config-provider") continue;
        const p = path.join(outDir, "assets", `${name}.css`);
        if (fs.existsSync(p)) {
          chunks.push(fs.readFileSync(p, "utf8"));
        }
      }
      fs.writeFileSync(path.join(outDir, "style.css"), chunks.join("\n"), "utf8");
    },
  };
}

export default defineConfig({
  plugins: [solid(), injectOnDemandCss()],
  resolve: {
    alias: {
      "@sui": srcDir,
      _utils: path.resolve(srcDir, "_utils"),
      _hooks: path.resolve(srcDir, "_hooks"),
      _icon: path.resolve(srcDir, "_icon"),
    },
  },
  css: {
    preprocessorOptions: {
      less: {
        javascriptEnabled: true,
        math: "always",
      },
    },
  },
  build: {
    outDir: "es",
    emptyOutDir: true,
    target: "esnext",
    cssCodeSplit: true,
    lib: {
      entry: entries,
      formats: ["es"],
    },
    rolldownOptions: {
      external: [/^solid-js(\/.*)?$/, /^@solidjs\/web(\/.*)?$/, /^@solidjs\/signals(\/.*)?$/],
      output: {
        format: "es",
        entryFileNames: "[name].js",
        chunkFileNames: "chunks/[name]-[hash].js",
        assetFileNames: (assetInfo) => {
          const name = assetInfo.names?.[0] ?? "asset";
          return `assets/${name}`;
        },
      },
    },
  },
});
