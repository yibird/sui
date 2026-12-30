import { defineConfig } from "vitest/config";
import solid from "@solidjs/vite-plugin";
import path from "node:path";

const root = import.meta.dirname;

export default defineConfig({
  plugins: [solid()],
  resolve: {
    alias: {
      "@icons": path.resolve(root, "icons"),
    },
    dedupe: ["solid-js", "@solidjs/web", "@solidjs/signals"],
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
    server: {
      deps: {
        inline: [/^@s-design\/sui($|\/)/],
      },
    },
  },
});
