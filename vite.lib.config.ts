import { defineConfig, type Plugin } from "vite-plus";
import solid from "@solidjs/vite-plugin";
import path from "node:path";
import fs from "node:fs";

const root = import.meta.dirname;
const componentsDir = path.resolve(root, "components");
const componentDirs = fs
  .readdirSync(componentsDir, { withFileTypes: true })
  .filter(
    (d) => d.isDirectory() && d.name !== "style" && d.name !== "locale" && !d.name.startsWith("_")
  )
  .filter((d) => fs.existsSync(path.join(componentsDir, d.name, "index.ts")))
  .map((d) => d.name);

const entries: Record<string, string> = {
  "components/index": path.resolve(componentsDir, "index.ts"),
  "components/locale/index": path.resolve(componentsDir, "locale/index.ts"),
  "components/locale/zh_CN": path.resolve(componentsDir, "locale/zh_CN.ts"),
  "components/locale/en_US": path.resolve(componentsDir, "locale/en_US.ts"),
  "components/_utils/index": path.resolve(componentsDir, "_utils/index.ts"),
  "components/_hooks/index": path.resolve(componentsDir, "_hooks/index.ts"),
};

for (const name of componentDirs) {
  entries[`components/${name}/index`] = path.resolve(componentsDir, name, "index.ts");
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

      // Inject per-component CSS import into each entry so `import { Button } from "sui/button"` pulls its CSS automatically
      for (const name of componentDirs) {
        if (!cssNames.has(name)) continue;
        const entryPath = path.join(outDir, "components", name, "index.js");
        if (fs.existsSync(entryPath)) {
          const content = fs.readFileSync(entryPath, "utf8");
          const importStmt = `import "../../assets/${name}.css";\n`;
          if (!content.startsWith(importStmt)) {
            fs.writeFileSync(entryPath, importStmt + content, "utf8");
          }
        }
      }

      // Build combined es/style.css for full-library imports (`import "sui/style.css"`)
      const baseCssPath = path.join(outDir, "assets", "config-provider.css");
      const chunks: string[] = [];
      if (fs.existsSync(baseCssPath)) {
        chunks.push(fs.readFileSync(baseCssPath, "utf8"));
      }
      for (const name of [...cssNames].sort()) {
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
      "@sui": componentsDir,
      _utils: path.resolve(componentsDir, "_utils"),
      _hooks: path.resolve(componentsDir, "_hooks"),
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
