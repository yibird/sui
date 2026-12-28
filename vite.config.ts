import { defineConfig } from "vite-plus";
import solid from "@solidjs/vite-plugin";
import path from "node:path";

const root = import.meta.dirname;

export default defineConfig({
  plugins: [solid()],
  resolve: {
    alias: {
      "@sui": path.resolve(root, "src"),
      _utils: path.resolve(root, "src/_utils"),
      _hooks: path.resolve(root, "src/_hooks"),
      _icon: path.resolve(root, "src/_icon"),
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
    ignorePatterns: ["dist/**", "es/**", "site/**", "node_modules/**", "pnpm-lock.yaml"],
  },
  lint: {
    ignorePatterns: ["dist/**", "es/**", "site/**", "node_modules/**"],
    categories: {
      correctness: "error",
      suspicious: "warn",
    },
    rules: {
      "no-unused-vars": ["error", { argsIgnorePattern: "^_", varsIgnorePattern: "^_" }],
      "no-debugger": "error",
      "no-console": ["warn", { allow: ["warn", "error"] }],
      // SolidJS assigns `let el` via JSX `ref={el}` which oxlint cannot track statically.
      "no-unassigned-vars": "off",
      // Ant Design message API intentionally returns a thenable close handle.
      "unicorn/no-thenable": "off",
    },
  },
  staged: {
    "*.{ts,tsx,js,mjs,cjs}": "vp check --fix",
    "*.{json,md,css,less}": "vp fmt",
  },
  test: {
    environment: "happy-dom",
    globals: true,
    include: ["tests/**/*.test.{ts,tsx}"],
    setupFiles: ["tests/setup.ts"],
  },
});
