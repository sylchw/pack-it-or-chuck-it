import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import type { Plugin } from "vite";
import { PACK_IDS } from "./limits.ts";
import { loadContent } from "./load.ts";

const ID = "virtual:content";
const RESOLVED = `\0${ID}`;

/** Reads ACTIVE_PACK from the owner settings block in tasks.md. */
export function readActivePack(tasksFile: string): string | null {
  const m = /^ACTIVE_PACK:[ \t]*(\S*)/m.exec(readFileSync(tasksFile, "utf8"));
  const id = m?.[1] ?? "";
  if (!id) return null;
  if (!(PACK_IDS as readonly string[]).includes(id))
    throw new Error(`tasks.md: ACTIVE_PACK "${id}" must be one of ${PACK_IDS.join(", ")} or empty`);
  return id;
}

/** Serves packs/*.md, checked, and the active pack id as the virtual module "virtual:content". */
export function contentPlugin(dir: string, tasksFile: string): Plugin {
  return {
    name: "pack-content",
    resolveId: (id) => (id === ID ? RESOLVED : undefined),
    load(id) {
      if (id !== RESOLVED) return undefined;
      for (const f of readdirSync(dir)) if (f.endsWith(".md")) this.addWatchFile(join(dir, f));
      this.addWatchFile(tasksFile);
      const content = JSON.stringify(loadContent(dir));
      return `export default ${content};\nexport const activePack = ${JSON.stringify(readActivePack(tasksFile))};`;
    },
  };
}
