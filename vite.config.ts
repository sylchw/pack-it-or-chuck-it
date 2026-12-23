import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";
import { contentPlugin } from "./src/content/plugin.ts";

const here = (p: string) => fileURLToPath(new URL(p, import.meta.url));

export default defineConfig({
  base: "./",
  plugins: [contentPlugin(here("./packs"), here("./tasks.md"))],
  test: {
    include: ["tests/**/*.test.ts"],
  },
});
