import { defineConfig } from "vitest/config";
import solid from "@solidjs/vite-plugin";
import path from "node:path";

const root = import.meta.dirname;

export default defineConfig({
  plugins: [solid()],
  resolve: {
    alias: {
      "@sui": path.resolve(root, "components"),
      _utils: path.resolve(root, "components/_utils"),
      _hooks: path.resolve(root, "components/_hooks"),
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
    include: ["tests/**/*.test.{ts,tsx}"],
    setupFiles: ["tests/setup.ts"],
  },
});
