import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { build } from "vite";
import { describe, expect, it } from "vitest";
import { decodePng } from "../e2e/png";

describe("link preview", () => {
  it("the built page has a title, a description and a build-generated picture", async () => {
    const outDir = mkdtempSync(join(tmpdir(), "pick-build-"));
    await build({ root: join(__dirname, ".."), logLevel: "silent", build: { outDir, emptyOutDir: true } });
    const html = readFileSync(join(outDir, "index.html"), "utf8");
    expect(html).toMatch(/<title>Pack It or Chuck It<\/title>/);
    expect(html).toMatch(/<meta name="description" content="[^"]{40,}"/);
    expect(html).toMatch(/<meta property="og:title" content="Pack It or Chuck It"/);
    expect(html).toMatch(/<meta property="og:image" content="[^"]*preview\.png"/);
    const png = decodePng(readFileSync(join(outDir, "preview.png")));
    expect([png.width, png.height]).toEqual([1200, 630]);
  }, 30000);
});
