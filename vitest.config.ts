import { defineConfig } from "vitest/config";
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
  test: {
    environment: "happy-dom",
    globals: true,
    testTimeout: 30000,
    include: ["tests/**/*.test.{ts,tsx}"],
    setupFiles: ["tests/setup.ts"],
  },
});
