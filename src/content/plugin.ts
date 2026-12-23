import { readdirSync } from "node:fs";
import { join } from "node:path";
import type { Plugin } from "vite";
import { loadContent } from "./load.ts";

const ID = "virtual:content";
const RESOLVED = `\0${ID}`;

/** Serves packs/*.md, checked, as the virtual module "virtual:content". */
export function contentPlugin(dir: string): Plugin {
  return {
    name: "pack-content",
    resolveId: (id) => (id === ID ? RESOLVED : undefined),
    load(id) {
      if (id !== RESOLVED) return undefined;
      for (const f of readdirSync(dir)) if (f.endsWith(".md")) this.addWatchFile(join(dir, f));
      return `export default ${JSON.stringify(loadContent(dir))};`;
    },
  };
}
