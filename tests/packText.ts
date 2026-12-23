import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

/** Every cell of every markdown table in packs/, keyed by its column header. */
export function packCells(): { file: string; column: string; value: string }[] {
  const dir = join(__dirname, "..", "packs");
  const out: { file: string; column: string; value: string }[] = [];
  for (const file of readdirSync(dir).filter((f) => f.endsWith(".md"))) {
    let header: string[] | null = null;
    for (const raw of readFileSync(join(dir, file), "utf8").split("\n")) {
      const line = raw.trim();
      if (!line.startsWith("|")) {
        header = null;
        continue;
      }
      const cells = line.slice(1, -1).split("|").map((c) => c.trim());
      if (!header) header = cells;
      else if (!cells.every((c) => /^-+$/.test(c)))
        cells.forEach((value, i) => out.push({ file, column: header![i] ?? "", value }));
    }
  }
  return out;
}
