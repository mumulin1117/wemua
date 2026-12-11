import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";
export default defineConfig({
  plugins: [vue()],
  base: "./",
  build: { target: "safari17", sourcemap: false, assetsInlineLimit: 0 },
  server: { strictPort: true, port: 5173 },
  preview: { strictPort: true, port: 4173 },
});
