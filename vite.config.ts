import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";
import { contentPlugin } from "./src/content/plugin.ts";

export default defineConfig({
  base: "./",
  plugins: [contentPlugin(fileURLToPath(new URL("./packs", import.meta.url)))],
  test: {
    include: ["tests/**/*.test.ts"],
  },
});
