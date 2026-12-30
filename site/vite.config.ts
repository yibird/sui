import { defineConfig } from "vite-plus";
import solid from "@solidjs/vite-plugin";
import path from "node:path";

const root = import.meta.dirname;

export default defineConfig({
  base: process.env.VITE_BASE ?? "/",
  plugins: [solid()],
  resolve: {
    alias: {
      "@icons": path.resolve(root, "icons"),
    },
    dedupe: ["solid-js", "@solidjs/web", "@solidjs/signals"],
  },
  optimizeDeps: {
    exclude: ["@s-design/sui", "@s-design/sui-icons"],
  },
  css: {
    preprocessorOptions: {
      less: {
        javascriptEnabled: true,
        math: "always",
      },
    },
  },
  server: {
    port: 5179,
  },
  build: {
    target: "esnext",
    outDir: "dist",
  },
  fmt: {
    printWidth: 100,
    tabWidth: 2,
    useTabs: false,
    semi: true,
    singleQuote: false,
    trailingComma: "es5",
    endOfLine: "lf",
    ignorePatterns: ["dist/**", "node_modules/**", "pnpm-lock.yaml"],
  },
  lint: {
    ignorePatterns: ["dist/**", "node_modules/**"],
    categories: {
      correctness: "error",
      suspicious: "warn",
    },
    rules: {
      "no-unused-vars": ["error", { argsIgnorePattern: "^_", varsIgnorePattern: "^_" }],
      "no-debugger": "error",
      "no-console": ["warn", { allow: ["warn", "error"] }],
      "no-unassigned-vars": "off",
    },
  },
  test: {
    environment: "happy-dom",
    globals: true,
    testTimeout: 30000,
    include: ["tests/**/*.test.{ts,tsx}"],
    setupFiles: ["tests/setup.ts"],
    server: {
      deps: {
        inline: [/^@s-design\/sui($|\/)/],
      },
    },
  },
});
