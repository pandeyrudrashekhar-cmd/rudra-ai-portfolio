import { defineConfig } from "vite";
import { fileURLToPath } from "node:url";
export default defineConfig({
  base: "./",
  server: {
    fs: {
      allow: [
        fileURLToPath(new URL(".", import.meta.url)),
        fileURLToPath(new URL("../backend/profile.json", import.meta.url)),
      ],
    },
  },
  build: { assetsInlineLimit: 100000, cssCodeSplit: false },
});
