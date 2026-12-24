import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { parseContent } from "./parse.ts";
import type { Content } from "./types";

/** Reads packs/*.md from a directory. Build and test time only. */
export function loadContent(dir: string): Content {
  const packs: Record<string, string> = {};
  for (const f of readdirSync(dir).filter((f) => f.endsWith(".md") && f !== "core_items.md" && f !== "spicy.md").sort())
    packs[`packs/${f}`] = readFileSync(join(dir, f), "utf8");
  const spicy = readFileSync(join(dir, "spicy.md"), "utf8");
  return parseContent({ core: readFileSync(join(dir, "core_items.md"), "utf8"), packs, spicy });
}
