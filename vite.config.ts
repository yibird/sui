import { defineConfig } from "vite";
import solid from "@solidjs/vite-plugin";
import path from "node:path";

const root = import.meta.dirname;

export default defineConfig({
  plugins: [solid()],
  resolve: {
    alias: {
      "@sui": path.resolve(root, "components"),
      _utils: path.resolve(root, "_utils"),
      _hooks: path.resolve(root, "_hooks"),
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
});
